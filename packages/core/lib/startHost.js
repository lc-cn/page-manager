import { existsSync, readFileSync } from "node:fs";
import * as path from "node:path";
import KoaApp from "koa";
import compose from "koa-compose";
import serve from "koa-static";
import { createCompiler, createDevServer, resolveConfig, Logger } from "@farmfe/core";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";
function pageManagerRouterMiddleware(host) {
    return compose([host.router.routes(), host.router.allowedMethods()]);
}
/** 仅这些路径由 PageManager Koa 路由处理；其余 `/page-manager/*` 多为前端路由，需 SPA 回退到 index.html。 */
function isPageManagerApiPath(ctxPath, basePath) {
    const base = basePath.endsWith("/") ? basePath.slice(0, -1) : basePath;
    if (!ctxPath.startsWith(`${base}/`) && ctxPath !== base)
        return false;
    const rest = ctxPath === base ? "/" : ctxPath.slice(base.length);
    return (rest === "/entries" ||
        rest.startsWith("/entries/") ||
        rest === "/me" ||
        rest.startsWith("/me/") ||
        rest.startsWith("/@dev/") ||
        rest.startsWith("/@assets/") ||
        rest.startsWith("/esm/") ||
        rest === "/server-status" ||
        rest.startsWith("/server-status/"));
}
function createSpaFallbackMiddleware(browserDist, pageManagerBasePath) {
    return async (ctx, next) => {
        await next();
        if (ctx.status !== 404)
            return;
        if (ctx.method !== "GET" && ctx.method !== "HEAD")
            return;
        if (isPageManagerApiPath(ctx.path, pageManagerBasePath))
            return;
        const ext = path.extname(ctx.path);
        if (ext && ext !== ".html")
            return;
        ctx.type = "html";
        ctx.status = 200;
        ctx.body = readFileSync(path.join(browserDist, "index.html"), "utf8");
    };
}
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
export async function attachPageManagerClientHost(koaApp, options) {
    const { clientPackageRoot, port = Number(process.env.PORT ?? 3001), farmServerPort, farmStrictPort, farmConfigPath = path.join(clientPackageRoot, "farm.config.ts"), mode = process.env.NODE_ENV === "production" ? "production" : "development", farmLogger = new Logger(), pageManagerBasePath = DEFAULT_PAGE_MANAGER_BASE_PATH } = options;
    if (mode === "production") {
        await attachProductionClientHost(koaApp, clientPackageRoot, farmLogger, pageManagerBasePath);
        return {
            bindDevWebSocket() { },
            prepareListen: async () => { },
            close: async () => { }
        };
    }
    return attachDevelopmentClientHost(koaApp, clientPackageRoot, {
        port,
        farmServerPort,
        farmStrictPort,
        farmConfigPath,
        farmLogger
    });
}
async function attachProductionClientHost(koaApp, clientRoot, logger, pageManagerBasePath) {
    const browserDist = path.join(clientRoot, "dist");
    if (!existsSync(path.join(browserDist, "index.html"))) {
        logger.error(`缺少静态目录：${path.join(browserDist, "index.html")}。请先对浏览器宿主包执行包含 farm build 的构建（如 pnpm --filter @page-manager/app build）。`, { exit: true });
        return;
    }
    const spaMw = createSpaFallbackMiddleware(browserDist, pageManagerBasePath);
    koaApp.middleware.unshift(spaMw);
    koaApp.use(serve(browserDist, { index: "index.html" }));
}
async function attachDevelopmentClientHost(koaApp, clientRoot, farmDev) {
    const { port, farmServerPort, farmStrictPort, farmConfigPath, farmLogger: logger } = farmDev;
    const farmResolvePort = farmServerPort ?? port;
    const strictPort = farmStrictPort ?? farmResolvePort === port;
    /**
     * Farm 作为 Koa 中间件挂载时，与 API 同源；若仍启用 farm.config 里对 127.0.0.1:PORT 的 dev proxy，
     * 浏览器请求 `/page-manager/server-status` 等会误进代理（自连或后端未起），表现为 proxy 报错。
     */
    process.env.PAGE_MANAGER_FARM_EMBEDDED_IN_KOA = "1";
    process.chdir(clientRoot);
    const farmLight = process.env.PAGE_MANAGER_FARM_LIGHT === "1";
    const resolved = await resolveConfig({
        root: clientRoot,
        configPath: farmConfigPath,
        clearScreen: false,
        server: {
            port: farmResolvePort,
            strictPort
        },
        ...(farmLight ? { compilation: { persistentCache: false } } : {})
    }, "development", logger);
    if (farmResolvePort !== port && resolved.server) {
        resolved.server.port = port;
    }
    const compiler = await createCompiler(resolved, logger);
    const farmServer = await createDevServer(compiler, resolved, logger);
    await farmServer.ws.close();
    const farmMiddlewareSnapshot = [...farmServer.app().middleware];
    for (const mw of farmMiddlewareSnapshot) {
        koaApp.use(mw);
    }
    const internalHttpServer = farmServer.server;
    if (internalHttpServer && !internalHttpServer.listening) {
        internalHttpServer.close();
    }
    farmServer.server = undefined;
    let wsBound = false;
    return {
        farmDevServer: farmServer,
        bindDevWebSocket(server) {
            if (wsBound) {
                throw new Error("[page-manager] bindDevWebSocket：同一附件不可重复绑定 WebSocket");
            }
            wsBound = true;
            farmServer.server = server;
            farmServer.createWebSocket();
            farmServer.invalidateVite();
        },
        prepareListen: async () => {
            await farmServer.compile();
            farmServer.watcher?.watchExtraFiles?.();
        },
        close: async () => {
            await farmServer.close();
        }
    };
}
export async function startPageManagerIntegratedHost(pageManager, options) {
    const { clientPackageRoot, port = Number(process.env.PORT ?? 3001), farmServerPort, farmStrictPort, farmConfigPath = path.join(clientPackageRoot, "farm.config.ts"), mode = process.env.NODE_ENV === "production" ? "production" : "development", farmLogger = new Logger() } = options;
    if (mode === "production") {
        await startProductionStaticHost(pageManager, clientPackageRoot, port, farmLogger);
        return;
    }
    await startDevelopmentFarmHost(pageManager, clientPackageRoot, {
        port,
        farmServerPort,
        farmStrictPort,
        farmConfigPath,
        farmLogger
    });
}
async function startDevelopmentFarmHost(pageManager, clientRoot, farmDev) {
    const { port, farmServerPort, farmStrictPort, farmConfigPath, farmLogger: logger } = farmDev;
    const farmResolvePort = farmServerPort ?? port;
    const strictPort = farmStrictPort ?? farmResolvePort === port;
    process.chdir(clientRoot);
    const farmLight = process.env.PAGE_MANAGER_FARM_LIGHT === "1";
    const resolved = await resolveConfig({
        root: clientRoot,
        configPath: farmConfigPath,
        clearScreen: false,
        server: {
            port: farmResolvePort,
            strictPort
        },
        ...(farmLight ? { compilation: { persistentCache: false } } : {})
    }, "development", logger);
    if (farmResolvePort !== port && resolved.server) {
        resolved.server.port = port;
    }
    const compiler = await createCompiler(resolved, logger);
    const farmServer = await createDevServer(compiler, resolved, logger);
    farmServer.app().middleware.unshift(pageManagerRouterMiddleware(pageManager));
    await farmServer.listen();
    console.log(`[page-manager] dev: Farm + PageManager on http://localhost:${port}`);
}
async function startProductionStaticHost(pageManager, clientRoot, port, logger) {
    const app = new KoaApp();
    await attachProductionClientHost(app, clientRoot, logger, DEFAULT_PAGE_MANAGER_BASE_PATH);
    app.use(pageManagerRouterMiddleware(pageManager));
    await new Promise((resolve, reject) => {
        const server = app.listen(port, () => {
            console.log(`[page-manager] prod: static + PageManager on http://localhost:${port}`);
            resolve();
        });
        server.on("error", reject);
    });
}
//# sourceMappingURL=startHost.js.map