import Router from "@koa/router";
import type Koa from "koa";
import type { PageManagerFileAddEntryInput } from "@page-manager/types";
import { type EntryStore } from "./entryStore.js";
import type { PageManagerServerOptions } from "./pageManagerServerOptions.js";
import { type PageManagerClientHostAttachOptions, type PageManagerClientHostAttachment } from "./startHost.js";
/** `PageManager.start(app, options)` 第二参；字段均可从构造器 `clientHost` / `dependencyResolveDirectory` 回退。 */
export type PageManagerAppStartOptions = PageManagerClientHostAttachOptions;
/** 将 PageManager 使用的 `Router` 挂到 Koa：`app.use(mountPageManagerRouter(router))`。等价于 `routes` + `allowedMethods`。 */
export declare function mountPageManagerRouter(router: Router): Koa.Middleware;
export type PageManagerPlugin = (() => void | Promise<void>) | {
    setup?: (pm: typeof PageManager) => void | Promise<void>;
};
export declare class PageManager {
    readonly router: Router;
    /** 带 `prefix: basePath` 的核心 API 子路由；与插件 `register({ router })` 为同一实例。 */
    private readonly _apiRouter;
    private readonly serverOptions;
    static entryStore: EntryStore;
    constructor(options: PageManagerServerOptions);
    private pluginServerRouteContext;
    /** 加载 `clientPackageRoot/lib/register.js`（`@page-manager/app` 内置壳服务端插件，含 `GET /entries`）。 */
    private registerBuiltinAppShellServer;
    private registerEntryServerPlugins;
    private runServerRouteRegistrars;
    start(): Promise<PageManagerClientHostAttachment>;
    static addEntry(input: PageManagerFileAddEntryInput): void;
}
export declare function createPageManagerRouter(options: PageManagerServerOptions): Router;
//# sourceMappingURL=pageManager.d.ts.map