import Router from "@koa/router";
import { readFile } from "node:fs/promises";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";
import { ALLOWED_ESM_CANONICAL, decodeSpecifierSegment, finalizeBrowserModuleSource, getOrBuildCanonicalEsmBundle, rewriteBareImportsForBrowser } from "../browser/esmForBrowser.js";
import { bundleEntryToTempFile } from "../bundle/pluginEntryBundle.js";
import { chooseProdModule } from "../entries/resolveClientEntries.js";
import { setCrossOriginModuleHeaders } from "../http/esmScriptHeaders.js";
import { effectivePublicOrigin } from "../http/publicOrigin.js";
import { effectiveDependencyResolveDirectory } from "../node/dependencyRoot.js";
import { isBareSpecifier, resolvePackageEntryFile } from "../node/packageResolve.js";
/** 在已有 `Router`（须已设置 `prefix: basePath`）上注册 PageManager API。 */
export function registerPageManagerApiRoutes(router, entryStore, options) {
    const basePath = options.path ?? DEFAULT_PAGE_MANAGER_BASE_PATH;
    const dependencyResolveDirectory = effectiveDependencyResolveDirectory(options);
    router.get("/esm/:enc.mjs", async (ctx) => {
        let canonical;
        try {
            canonical = decodeSpecifierSegment(String(ctx.params.enc ?? ""));
        }
        catch {
            ctx.status = 400;
            ctx.body = { message: "Invalid esm enc" };
            return;
        }
        if (!ALLOWED_ESM_CANONICAL.has(canonical)) {
            ctx.status = 403;
            ctx.body = { message: "ESM canonical not allowed" };
            return;
        }
        try {
            const codeRaw = await getOrBuildCanonicalEsmBundle(canonical, dependencyResolveDirectory, basePath);
            const origin = effectivePublicOrigin(ctx);
            const code = finalizeBrowserModuleSource(codeRaw, origin);
            ctx.set("content-type", "text/javascript; charset=utf-8");
            ctx.set("cache-control", "public, max-age=3600");
            setCrossOriginModuleHeaders(ctx);
            ctx.body = code;
        }
        catch (err) {
            ctx.status = 500;
            ctx.body = { message: err instanceof Error ? err.message : "Failed to build ESM dependency" };
        }
    });
    /**
     * 插件入口一律经 esbuild 打成单文件 ESM。
     * 若对预置 `.js` 仅直出源码，浏览器从 `/@assets/:id.mjs` 加载时无法解析同目录下的 `./chunks`（tsc 多文件产物），动态 import 会静默失败。
     */
    const sendPluginBody = async (ctx, absSource, cacheKey) => {
        const origin = effectivePublicOrigin(ctx);
        const outfile = await bundleEntryToTempFile(cacheKey, absSource, dependencyResolveDirectory);
        const raw = await readFile(outfile, "utf8");
        const code = rewriteBareImportsForBrowser(raw, basePath, origin);
        ctx.set("content-type", "text/javascript; charset=utf-8");
        ctx.set("cache-control", "no-store");
        setCrossOriginModuleHeaders(ctx);
        ctx.body = code;
    };
    router.get("/@dev/:id.mjs", async (ctx) => {
        const id = String(ctx.params.id ?? "");
        const entry = entryStore.list().find((e) => e.id === id);
        if (!entry?.paths) {
            ctx.status = 404;
            ctx.body = { message: "Unknown entry or not a filesystem entry" };
            return;
        }
        const abs = entry.paths.development;
        try {
            await sendPluginBody(ctx, abs, `dev:${id}:${abs}`);
        }
        catch (err) {
            ctx.status = 500;
            ctx.body = { message: err instanceof Error ? err.message : "Failed to serve dev plugin" };
        }
    });
    router.get("/@assets/:id.mjs", async (ctx) => {
        const id = String(ctx.params.id ?? "");
        const entry = entryStore.list().find((e) => e.id === id);
        if (!entry) {
            ctx.status = 404;
            ctx.body = { message: "Unknown entry" };
            return;
        }
        try {
            if (entry.paths) {
                const abs = entry.paths.production;
                await sendPluginBody(ctx, abs, `prod:${id}:${abs}`);
                return;
            }
            const prodChosen = chooseProdModule(entry.module);
            const packageEntry = entry.packageEntry ?? prodChosen;
            if (!packageEntry || !isBareSpecifier(packageEntry)) {
                ctx.status = 500;
                ctx.body = { message: "Invalid packageEntry for bundling" };
                return;
            }
            const resolved = resolvePackageEntryFile(packageEntry);
            const resolvedPath = resolved.startsWith("file:") ? new URL(resolved).pathname : resolved;
            await sendPluginBody(ctx, resolvedPath, `legacy:${id}:${resolvedPath}`);
        }
        catch (err) {
            ctx.status = 500;
            ctx.body = { message: err instanceof Error ? err.message : "Failed to serve plugin asset" };
        }
    });
}
export function createPageManagerApiRouter(entryStore, options) {
    const basePath = options.path ?? DEFAULT_PAGE_MANAGER_BASE_PATH;
    const router = new Router({ prefix: basePath });
    registerPageManagerApiRoutes(router, entryStore, options);
    return router;
}
//# sourceMappingURL=pageManagerApiRouter.js.map