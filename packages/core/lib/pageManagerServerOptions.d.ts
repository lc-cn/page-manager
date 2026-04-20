import type { Logger } from "@farmfe/core";
import type Router from "@koa/router";
import type Koa from "koa";
import type { RuntimeEnv } from "@page-manager/types";
import type { EntryStore } from "./entryStore.js";
/**
 * 插件 Node 端 `register(api)` 与宿主 `serverRouteRegistrars` 收到的上下文。
 * `router` 为带 `prefix: basePath` 的 Koa Router，与核心 API（如 `/me`、`/plugin-*`）及内置壳注册的 `/entries` 同实例。
 */
export type PluginServerRegisterHostApi = {
    router: Router;
    entryStore: EntryStore;
    basePath: string;
    /** 与 `PageManagerServerOptions.runtimeEnvHint` 一致；`/entries` 响应体 `runtimeEnvHint` 字段 */
    runtimeEnvHint?: RuntimeEnv;
};
/** 插件服务端入口模块契约：`export function register(api) { ... }` */
export type PluginServerRegister = (api: PluginServerRegisterHostApi) => void | Promise<void>;
/** @deprecated 请使用 `PluginServerRegisterHostApi`（字段 `router` 替代 `api`） */
export type PageManagerServerRouteContext = PluginServerRegisterHostApi;
export type PageManagerServerRouteRegistrar = (ctx: PluginServerRegisterHostApi) => void | Promise<void>;
/** 与 `attachPageManagerClientHost` / `PageManager.start` 对齐的可选字段，用于构造器 `clientHost` 或无参 `start()` 合并。 */
export type PageManagerClientHostOverride = {
    clientPackageRoot?: string;
    farmConfigPath?: string;
    mode?: "development" | "production";
    farmLogger?: Logger;
    /** 浏览器访问 / Koa `listen` 的端口，并写入 Farm 解析结果中的对外 `server.port`（HMR、lazy compile URL）；默认 `process.env.PORT` 或 3001 */
    port?: number;
    /**
     * 传给 Farm `resolveConfig` 的 `server.port`（端口占用检测等），可与 `port` 不同。
     * 同栈挂载时若与 `port` 不一致，会在 `createCompiler` 前把 `resolved.server.port` 改回 `port`，避免客户端连错端口。
     */
    farmServerPort?: number;
    /** Farm `strictPort`；未指定且 `farmServerPort` 与 `port` 不同时默认为 `false` */
    farmStrictPort?: boolean;
    pageManagerBasePath?: string;
};
export type PageManagerServerOptions = {
    path?: string;
    /**
     * 可选。若传入「外层」Router 并 `use(api.routes())` 挂载子路由，`@koa/router` 会在挂载时**快照**子路由栈，
     * `PageManager.start()` 里异步执行的插件 `register({ router })` 所增路由**不会**出现在该快照中（例如 `/server-status` 永远不命中）。
     * **推荐省略本字段**，使用 `PageManager` 内置的带 `path` 前缀的 API Router（即 `pageManager.router`）并直接 `koa.use(pageManager.router.routes())`。
     */
    router?: Router;
    runtimeEnvHint?: RuntimeEnv;
    clientPackageRoot: string;
    koa: Koa;
    farmConfigPath?: string;
    mode?: "development" | "production";
    logger?: Logger;
    /**
     * 在核心 `registerPageManagerApiRoutes` 与各 entry 的 `serverModule.register` 之后执行，用于宿主追加路由。
     * 使用 `ctx.router`（与 `PageManager` 内层 API 子路由为同一实例）。
     */
    serverRouteRegistrars?: PageManagerServerRouteRegistrar[];
} & Pick<PageManagerClientHostOverride, "port" | "farmServerPort" | "farmStrictPort">;
//# sourceMappingURL=pageManagerServerOptions.d.ts.map