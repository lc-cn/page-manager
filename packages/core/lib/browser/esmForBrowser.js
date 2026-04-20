import { statSync } from "node:fs";
import { createRequire } from "node:module";
import * as path from "node:path";
import { PAGE_MANAGER_HOST_REACT_NAMESPACE_KEY } from "@page-manager/types";
import { loadEsbuild } from "../node/esbuildLazy.js";
export function isRewritableBrowserDependency(spec) {
    if (spec === "react-router-dom" || spec.startsWith("react-router-dom/"))
        return true;
    if (spec === "react-router" || spec.startsWith("react-router/"))
        return true;
    if (spec === "react-dom" || spec.startsWith("react-dom/"))
        return true;
    if (spec === "react" || spec.startsWith("react/"))
        return true;
    if (spec === "@page-manager/core" || spec.startsWith("@page-manager/core/"))
        return true;
    return false;
}
const ESM_CANON_REACT = "__pm_esm__/react";
const ESM_CANON_REACT_DOM = "__pm_esm__/react-dom";
const ESM_CANON_RRD = "__pm_esm__/react-router-dom";
const ESM_CANON_CLIENT = "__pm_esm__/client";
export const ALLOWED_ESM_CANONICAL = new Set([
    ESM_CANON_REACT,
    ESM_CANON_REACT_DOM,
    ESM_CANON_RRD,
    ESM_CANON_CLIENT
]);
function canonicalEsmSpecifier(spec) {
    if (spec === "@page-manager/core" || spec.startsWith("@page-manager/core/"))
        return ESM_CANON_CLIENT;
    if (spec === "react" || spec.startsWith("react/"))
        return ESM_CANON_REACT;
    if (spec === "react-dom" || spec.startsWith("react-dom/"))
        return ESM_CANON_REACT_DOM;
    if (spec === "react-router-dom" || spec.startsWith("react-router-dom/"))
        return ESM_CANON_RRD;
    if (spec === "react-router" || spec.startsWith("react-router/"))
        return ESM_CANON_RRD;
    return spec;
}
const REACT_FAMILY_EXPORT_NAMES = [
    "Children",
    "Component",
    "Fragment",
    "Profiler",
    "PureComponent",
    "StrictMode",
    "Suspense",
    "__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED",
    "act",
    "cloneElement",
    "createContext",
    "createElement",
    "createFactory",
    "createRef",
    "forwardRef",
    "isValidElement",
    "lazy",
    "memo",
    "startTransition",
    "unstable_act",
    "useCallback",
    "useContext",
    "useDebugValue",
    "useDeferredValue",
    "useEffect",
    "useId",
    "useImperativeHandle",
    "useInsertionEffect",
    "useLayoutEffect",
    "useMemo",
    "useReducer",
    "useRef",
    "useState",
    "useSyncExternalStore",
    "useTransition",
    "version",
    "jsx",
    "jsxs",
    "jsxDEV"
];
const REACT_DOM_FAMILY_EXPORT_NAMES = [
    "__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED",
    "createPortal",
    "createRoot",
    "findDOMNode",
    "flushSync",
    "hydrate",
    "hydrateRoot",
    "render",
    "unmountComponentAtNode",
    "unstable_batchedUpdates",
    "unstable_renderSubtreeIntoContainer",
    "version"
];
function buildReactFamilyVirtualSource() {
    const keyLit = JSON.stringify(PAGE_MANAGER_HOST_REACT_NAMESPACE_KEY);
    const lines = [
        `const __pmGetHostReactNs = () => {`,
        `  const g = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : null;`,
        `  if (!g) throw new Error("[page-manager] canonical react ESM: 无 globalThis");`,
        `  const ns = g[${keyLit}];`,
        `  if (!ns || typeof ns !== "object") {`,
        `    throw new Error("[page-manager] 宿主须在入口（如 packages/app/client/main.tsx）在首屏渲染前设置 globalThis[" + ${keyLit} + "]，合并 react / jsx-runtime / jsx-dev-runtime，使动态插件与壳共享同一 React。");`,
        `  }`,
        `  return ns;`,
        `};`,
        `const __pmNS = Object.assign(Object.create(null), __pmGetHostReactNs());`,
        `export default __pmNS;`,
        ...REACT_FAMILY_EXPORT_NAMES.map((n) => `export const ${n} = __pmNS.${n};`)
    ];
    return lines.join("\n");
}
function buildReactDomFamilyVirtualSource() {
    const lines = [
        `import * as __RD from "react-dom";`,
        `import * as __RDC from "react-dom/client";`,
        `const __pmNS = Object.assign(Object.create(null), __RD, __RDC);`,
        `export default __pmNS;`,
        ...REACT_DOM_FAMILY_EXPORT_NAMES.map((n) => `export const ${n} = __pmNS.${n};`)
    ];
    return lines.join("\n");
}
function virtualSourceForEsmCanonical(canonical) {
    switch (canonical) {
        case ESM_CANON_REACT:
            return buildReactFamilyVirtualSource();
        case ESM_CANON_REACT_DOM:
            return buildReactDomFamilyVirtualSource();
        case ESM_CANON_RRD:
            return `export * from "react-router-dom";\n`;
        case ESM_CANON_CLIENT:
            return `export * from "@page-manager/core";\n`;
        default:
            throw new Error(`Unknown ESM canonical: ${canonical}`);
    }
}
const ESM_CANONICAL_BUNDLE_CACHE_REVISION = 8;
/** canonical ESM 条目有限；有界防止异常 key 膨胀 */
const ESM_CANONICAL_CACHE_MAX = 24;
const esmCanonicalBundleCache = new Map();
function rememberCanonicalPromise(key, p) {
    while (esmCanonicalBundleCache.size >= ESM_CANONICAL_CACHE_MAX) {
        const oldest = esmCanonicalBundleCache.keys().next().value;
        if (oldest === undefined)
            break;
        esmCanonicalBundleCache.delete(oldest);
    }
    esmCanonicalBundleCache.set(key, p);
}
/** `@page-manager/core`（browser 入口）变更后须使 canonical bundle 失效，否则会长期返回缺导出（如新增 Badge）的旧 ESM。 */
function clientPackageEntryFingerprint(resolveDir) {
    try {
        const req = createRequire(path.join(resolveDir, "package.json"));
        const entry = req.resolve("@page-manager/core");
        return String(statSync(entry).mtimeMs);
    }
    catch {
        return `r${ESM_CANONICAL_BUNDLE_CACHE_REVISION}`;
    }
}
export const PM_ORIGIN_PLACEHOLDER = "__PAGE_MANAGER_PUBLIC_ORIGIN__";
export function joinPublicUrl(origin, pathname) {
    const o = origin.replace(/\/+$/, "");
    const p = pathname.startsWith("/") ? pathname : `/${pathname}`;
    return `${o}${p}`;
}
export function finalizeBrowserModuleSource(code, requestOrigin) {
    if (!code.includes(PM_ORIGIN_PLACEHOLDER))
        return code;
    return code.split(PM_ORIGIN_PLACEHOLDER).join(requestOrigin);
}
export function encodeSpecifierSegment(spec) {
    return Buffer.from(spec, "utf8").toString("base64url");
}
export function decodeSpecifierSegment(enc) {
    return Buffer.from(enc, "base64url").toString("utf8");
}
/**
 * 将 bare import 改为浏览器可加载的 `/page-manager/esm/<base64url>.mjs`。
 * `publicOrigin` 省略时用占位符，在响应 `/esm/` 时再 `finalizeBrowserModuleSource`。
 */
export function rewriteBareImportsForBrowser(source, basePath, publicOrigin) {
    const root = publicOrigin ? joinPublicUrl(publicOrigin, basePath) : `${PM_ORIGIN_PLACEHOLDER}${basePath}`;
    const toUrl = (spec) => {
        if (!isRewritableBrowserDependency(spec))
            return null;
        const enc = encodeSpecifierSegment(canonicalEsmSpecifier(spec));
        return `${root}/esm/${enc}.mjs`;
    };
    let out = source.replace(/\bfrom\s*(["'])([^'"]+?)\1/g, (full, quote, spec) => {
        const url = toUrl(spec);
        return url ? `from ${quote}${url}${quote}` : full;
    });
    out = out.replace(/\bimport\s*\(\s*(["'])([^'"]+?)\1\s*\)/g, (full, quote, spec) => {
        const url = toUrl(spec);
        return url ? `import(${quote}${url}${quote})` : full;
    });
    return out;
}
export async function getOrBuildCanonicalEsmBundle(canonical, resolveDir, basePath) {
    const cacheKey = canonical === ESM_CANON_CLIENT
        ? `${resolveDir}::${canonical}::client:${clientPackageEntryFingerprint(resolveDir)}`
        : `${resolveDir}::${canonical}::r${ESM_CANONICAL_BUNDLE_CACHE_REVISION}`;
    const hit = esmCanonicalBundleCache.get(cacheKey);
    if (hit) {
        esmCanonicalBundleCache.delete(cacheKey);
        esmCanonicalBundleCache.set(cacheKey, hit);
        return hit;
    }
    const p = (async () => {
        const esbuild = await loadEsbuild();
        const stdin = virtualSourceForEsmCanonical(canonical);
        const isClient = canonical === ESM_CANON_CLIENT;
        const result = await esbuild.build({
            stdin: {
                contents: stdin,
                resolveDir,
                sourcefile: `virtual-${canonical.replace(/[^a-z0-9]/gi, "_")}.mjs`,
                loader: "js"
            },
            absWorkingDir: resolveDir,
            bundle: true,
            format: "esm",
            platform: "browser",
            target: ["es2022"],
            write: false,
            logLevel: "silent",
            legalComments: "none",
            external: isClient
                ? [
                    "react",
                    "react/jsx-runtime",
                    "react/jsx-dev-runtime",
                    "react-dom",
                    "react-dom/client",
                    "react-router-dom",
                    "react-router"
                ]
                : undefined
        });
        const out = result.outputFiles?.[0]?.text;
        if (!out) {
            throw new Error(`[page-manager/server] esm bundle produced no output for ${canonical}`);
        }
        return isClient ? rewriteBareImportsForBrowser(out, basePath) : out;
    })();
    rememberCanonicalPromise(cacheKey, p);
    return p;
}
//# sourceMappingURL=esmForBrowser.js.map