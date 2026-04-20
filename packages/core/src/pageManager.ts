import Router from "@koa/router";
import type Koa from "koa";
import compose from "koa-compose";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import * as path from "node:path";
import type { PageManagerEntry, PageManagerFileAddEntryInput } from "@page-manager/types";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";
import { Logger } from "@farmfe/core";
import { createInMemoryEntryStore, type EntryStore } from "./entryStore.js";
import type {
  PageManagerServerOptions,
  PluginServerRegisterHostApi
} from "./pageManagerServerOptions.js";
import { registerPageManagerApiRoutes } from "./router/pageManagerApiRouter.js";
import {
  attachPageManagerClientHost,
  type PageManagerClientHostAttachOptions,
  type PageManagerClientHostAttachment
} from "./startHost.js";

/** `PageManager.start(app, options)` 第二参；字段均可从构造器 `clientHost` / `dependencyResolveDirectory` 回退。 */
export type PageManagerAppStartOptions = PageManagerClientHostAttachOptions;

/** 将 PageManager 使用的 `Router` 挂到 Koa：`app.use(mountPageManagerRouter(router))`。等价于 `routes` + `allowedMethods`。 */
export function mountPageManagerRouter(router: Router): Koa.Middleware {
  return compose([router.routes(), router.allowedMethods()]);
}

export type PageManagerPlugin =
  | (() => void | Promise<void>)
  | { setup?: (pm: typeof PageManager) => void | Promise<void> };

export class PageManager {
  readonly router: Router;
  /** 带 `prefix: basePath` 的核心 API 子路由；与插件 `register({ router })` 为同一实例。 */
  private readonly _apiRouter: Router;
  private readonly serverOptions: PageManagerServerOptions;
  static entryStore: EntryStore = createInMemoryEntryStore();

  constructor(options: PageManagerServerOptions) {
    this.serverOptions = options;
    const basePath = options.path ?? DEFAULT_PAGE_MANAGER_BASE_PATH;
    const api = new Router({ prefix: basePath });
    this._apiRouter = api;
    registerPageManagerApiRoutes(api, PageManager.entryStore, options);
    if (options.router) {
      // 注意：@koa/router 对 `use(nested.routes())` 会克隆子 Router.stack；start() 里插件再 register 的路由无法进入该快照。
      // 需要外层 Router 时，请用 `serverRouteRegistrars` 挂到 `api`，或省略 `router` 仅用内置 `this.router`（api）。
      options.router.use(api.routes());
      options.router.use(api.allowedMethods());
      this.router = options.router;
    } else {
      this.router = api;
    }
  }

  private pluginServerRouteContext(): PluginServerRegisterHostApi {
    const basePath = this.serverOptions.path ?? DEFAULT_PAGE_MANAGER_BASE_PATH;
    return {
      router: this._apiRouter,
      entryStore: PageManager.entryStore,
      basePath,
      runtimeEnvHint: this.serverOptions.runtimeEnvHint
    };
  }

  /** 加载 `clientPackageRoot/lib/register.js`（`@page-manager/app` 内置壳服务端插件，含 `GET /entries`）。 */
  private async registerBuiltinAppShellServer(): Promise<void> {
    const clientRoot = this.serverOptions.clientPackageRoot;
    const registerAbs = path.join(clientRoot, "lib", "register.js");
    const { pathToFileURL } = await import("node:url");

    if (!existsSync(registerAbs)) {
      throw new Error(
        `[page-manager] 未找到内置壳服务端入口：${registerAbs}。请先执行 pnpm --filter @page-manager/app build:lib（或完整 pnpm build）。`
      );
    }

    const href = pathToFileURL(registerAbs).href;
    const mod = (await import(href)) as {
      register?: (api: PluginServerRegisterHostApi) => void | Promise<void>;
      default?: { register?: (api: PluginServerRegisterHostApi) => void | Promise<void> };
    };
    const register = mod.register ?? mod.default?.register;
    if (typeof register !== "function") {
      throw new Error(
        `[page-manager] 内置壳服务端模块须导出 register(api)：${registerAbs}`
      );
    }
    await Promise.resolve(register(this.pluginServerRouteContext()));
  }

  private async registerEntryServerPlugins(): Promise<void> {
    await this.registerBuiltinAppShellServer();

    const runtimeMode =
      this.serverOptions.mode ??
      (process.env.NODE_ENV === "production" ? "production" : "development");
    const mode: "development" | "production" =
      runtimeMode === "production" ? "production" : "development";
    const { pathToFileURL } = await import("node:url");
    for (const e of PageManager.entryStore.list()) {
      if (!e.serverPaths) continue;
      const abs =
        mode === "production" ? e.serverPaths.production : e.serverPaths.development;
      const href = pathToFileURL(abs).href;
      const mod = (await import(href)) as {
        register?: (api: PluginServerRegisterHostApi) => void | Promise<void>;
        default?: { register?: (api: PluginServerRegisterHostApi) => void | Promise<void> };
      };
      const register = mod.register ?? mod.default?.register;
      if (typeof register !== "function") {
        throw new Error(
          `[page-manager] Entry "${e.id}" server module must export register(api) or default.register (${abs})`
        );
      }
      await Promise.resolve(register(this.pluginServerRouteContext()));
    }
  }

  private async runServerRouteRegistrars(): Promise<void> {
    const ctx = this.pluginServerRouteContext();
    for (const reg of this.serverOptions.serverRouteRegistrars ?? []) {
      await Promise.resolve(reg(ctx));
    }
  }

  async start(): Promise<PageManagerClientHostAttachment> {
    await this.registerEntryServerPlugins();
    await this.runServerRouteRegistrars();
    const clientPackageRoot = this.serverOptions.clientPackageRoot;
    const pageManagerBasePath = this.serverOptions.path ?? DEFAULT_PAGE_MANAGER_BASE_PATH;
    const mode =
      this.serverOptions.mode ??
      (process.env.NODE_ENV === "production" ? "production" : "development");
    const farmConfigPath =
      this.serverOptions.farmConfigPath ?? path.join(clientPackageRoot, "farm.config.ts");
    const farmLogger = this.serverOptions.logger ?? new Logger();
    const port = this.serverOptions.port ?? Number(process.env.PORT ?? 3001);

    return attachPageManagerClientHost(this.serverOptions.koa, {
      clientPackageRoot,
      farmConfigPath,
      mode,
      farmLogger,
      pageManagerBasePath,
      port,
      farmServerPort: this.serverOptions.farmServerPort,
      farmStrictPort: this.serverOptions.farmStrictPort
    });
  }

  static addEntry(input: PageManagerFileAddEntryInput) {
    const id =
      input.id ??
      `${path.basename(input.production, path.extname(input.production))}-${createHash("sha256").update(input.production).digest("hex").slice(0, 8)}`;

    const entry: PageManagerEntry = {
      id,
      paths: { development: input.development, production: input.production },
      order: input.order,
      enabled: input.enabled,
      meta: input.meta,
      requiredPermissions: input.requiredPermissions
    };
    if (input.serverDevelopment != null && input.serverProduction != null) {
      entry.serverPaths = {
        development: input.serverDevelopment,
        production: input.serverProduction
      };
    }
    PageManager.entryStore.add(entry);
  }
}

export function createPageManagerRouter(options: PageManagerServerOptions): Router {
  return new PageManager(options).router;
}
