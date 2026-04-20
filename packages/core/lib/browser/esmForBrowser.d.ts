export declare function isRewritableBrowserDependency(spec: string): boolean;
export declare const ALLOWED_ESM_CANONICAL: Set<string>;
export declare const PM_ORIGIN_PLACEHOLDER = "__PAGE_MANAGER_PUBLIC_ORIGIN__";
export declare function joinPublicUrl(origin: string, pathname: string): string;
export declare function finalizeBrowserModuleSource(code: string, requestOrigin: string): string;
export declare function encodeSpecifierSegment(spec: string): string;
export declare function decodeSpecifierSegment(enc: string): string;
/**
 * 将 bare import 改为浏览器可加载的 `/page-manager/esm/<base64url>.mjs`。
 * `publicOrigin` 省略时用占位符，在响应 `/esm/` 时再 `finalizeBrowserModuleSource`。
 */
export declare function rewriteBareImportsForBrowser(source: string, basePath: string, publicOrigin?: string): string;
export declare function getOrBuildCanonicalEsmBundle(canonical: string, resolveDir: string, basePath: string): Promise<string>;
//# sourceMappingURL=esmForBrowser.d.ts.map