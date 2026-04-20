import http from "node:http";
import type Router from "@koa/router";
import KoaApp from "koa";
import { Logger } from "@farmfe/core";
import type { Server as FarmDevServer } from "@farmfe/core";
import type { PageManagerServerOptions } from "./pageManagerServerOptions.js";
export type PageManagerStartOptions = PageManagerServerOptions & {
    /**
     * 浏览器宿主包根（如 `@page-manager/app`：含 `farm.config.ts`、`client/index.html`、构建产物 `dist/`）。
     */
    clientPackageRoot: string;
    /** 监听端口，默认 `process.env.PORT` 或 3001 */
    port?: number;
    /** 默认 `clientPackageRoot/farm.config.ts` */
    farmConfigPath?: string;
    /**
     * `production`：托管 `dist` 静态资源 + SPA 回退；
     * `development`：Farm dev server + 同栈 PageManager。
     * 省略时按 `process.env.NODE_ENV === "production"` 判断。
     */
    mode?: "development" | "production";
    /** Farm 日志；省略则新建 `Logger()` */
    farmLogger?: Logger;
};
export type PageManagerCallbackHost = {
    readonly router: Router;
};
export type PageManagerClientHostAttachOptions = {
    clientPackageRoot: string;
    farmConfigPath?: string;
    mode?: "development" | "production";
    farmLogger?: Logger;
    /**
     * 浏览器访问 / 宿主 `listen` 的端口；会写入 Farm 解析后的 `server.port`（HMR、lazy compile）。
     * 默认 `process.env.PORT` 或 3001。
     */
    port?: number;
    /**
     * Farm `resolveConfig` 合并的 `server.port`，可与 `port` 不同；省略时与 `port` 相同。
     * 同栈挂载时库会在 `createCompiler` 前将 `resolved.server.port` 修正为 `port`。
     */
    farmServerPort?: number;
    /** Farm `strictPort`；`farmServerPort` 与 `port` 不同时默认 `false` */
    farmStrictPort?: boolean;
    /**
     * 与 `PageManager` 构造参数中的 `basePath` 一致；用于生产环境 SPA 回退时跳过 API 前缀路径。
     * 默认 `DEFAULT_PAGE_MANAGER_BASE_PATH`；由 `PageManager.start` 注入时与路由前缀保持一致。
     */
    pageManagerBasePath?: string;
};
export type PageManagerClientHostAttachment = {
    /**
     * development：把 Farm HMR WebSocket 绑到与宿主共用的 `http.Server` 上（须在 `listen` 之前调用）。
     * production：空操作。
     */
    bindDevWebSocket(server: http.Server): void;
    /**
     * development：完成 Farm 首轮编译（须在开始处理请求前调用）。
     * production：空操作。
     */
    prepareListen(): Promise<void>;
    /** 关闭 Farm 与相关资源（development）；production 下为空操作。 */
    close(): Promise<void>;
    /** development 下为底层 Farm Server，便于高级场景。 */
    farmDevServer?: FarmDevServer;
};
/**
 * 把浏览器宿主（Farm dev 中间件栈，或 `dist` 静态 + SPA 回退）挂到**已有** Koa 实例上。
 *
 * 推荐顺序：`app.use(mountPageManagerRouter(pageManager.router))`（或 `router.routes()` + `allowedMethods()`）→ `await pageManager.start()` 或 `await attachPageManagerClientHost(app, …)`（`start` **不**负责 `listen`）。
 *
 * **development**：Farm 的 HTTP 由宿主提供。请使用 `http.createServer(app.callback())`（勿直接用 `app.listen`，否则 HMR WebSocket 无法挂载），再依次调用 `bindDevWebSocket(server)`、`await prepareListen()`、`server.listen(…)`。
 *
 * **`port` / `farmServerPort`**：`port` 为浏览器访问与 HMR 对外端口；`farmServerPort` 仅用于 Farm `resolveConfig` 的初始 `server.port`（可与 `port` 不同），库会在 `createCompiler` 前把解析结果中的对外 `server.port` 改回 `port`。两者不同时默认 `strictPort: false`。
 *
 * **内存**：设 `PAGE_MANAGER_FARM_LIGHT=1` 可关闭 Farm `persistentCache`（略损二次编译速度，换更低常驻占用）。`/esm` 与插件打包使用延迟加载的 esbuild，并带有界缓存。
 */
export declare function attachPageManagerClientHost(koaApp: KoaApp, options: PageManagerClientHostAttachOptions): Promise<PageManagerClientHostAttachment>;
export declare function startPageManagerIntegratedHost(pageManager: PageManagerCallbackHost, options: PageManagerStartOptions): Promise<void>;
//# sourceMappingURL=startHost.d.ts.map