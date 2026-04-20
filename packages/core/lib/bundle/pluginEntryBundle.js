import { createHash } from "node:crypto";
import { unlinkSync } from "node:fs";
import * as path from "node:path";
import { loadEsbuild } from "../node/esbuildLazy.js";
/** 有界缓存，避免多入口 / 多工作目录组合下 Map 与 /tmp 文件无限增长 */
const BUNDLE_CACHE_MAX = 48;
const bundleCache = new Map();
function rememberBundleOutput(key, outfile) {
    while (bundleCache.size >= BUNDLE_CACHE_MAX) {
        const oldest = bundleCache.keys().next().value;
        if (oldest === undefined)
            break;
        const oldPath = bundleCache.get(oldest);
        bundleCache.delete(oldest);
        if (oldPath?.startsWith("/tmp/page-manager-plugin-")) {
            try {
                unlinkSync(oldPath);
            }
            catch {
                /* ignore */
            }
        }
    }
    bundleCache.set(key, outfile);
}
/** 将插件入口（如 .tsx）打成浏览器 ESM，外部化 react 族与 `@page-manager/core`（browser）。 */
export async function bundleEntryToTempFile(cacheKey, absEntryFile, absWorkingDir) {
    const fullKey = `${cacheKey}::${absWorkingDir}`;
    const cached = bundleCache.get(fullKey);
    if (cached) {
        bundleCache.delete(fullKey);
        bundleCache.set(fullKey, cached);
        return cached;
    }
    const esbuild = await loadEsbuild();
    const outfile = path.join("/tmp", `page-manager-plugin-${createHash("sha256").update(fullKey).digest("hex").slice(0, 16)}.mjs`);
    await esbuild.build({
        absWorkingDir,
        entryPoints: [absEntryFile],
        outfile,
        platform: "browser",
        format: "esm",
        target: ["es2022"],
        bundle: true,
        sourcemap: false,
        logLevel: "silent",
        external: [
            "react",
            "react/jsx-runtime",
            "react/jsx-dev-runtime",
            "react-dom",
            "react-dom/client",
            "react-router",
            "react-router-dom",
            "@page-manager/core"
        ]
    });
    rememberBundleOutput(fullKey, outfile);
    return outfile;
}
//# sourceMappingURL=pluginEntryBundle.js.map