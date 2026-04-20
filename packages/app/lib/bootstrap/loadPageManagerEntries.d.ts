import type { PageManagerClientEntry, PluginRegisterHostApi } from "@page-manager/types";
/** `/entries` JSON 体（与 Koa `PageManager` 约定一致）。 */
export type PageManagerEntriesResponse = {
    entries: PageManagerClientEntry[];
    runtimeEnvHint: "development" | "production" | null;
};
export type FetchPageManagerEntriesOptions = {
    /**
     * 插件清单接口：绝对 URL，或与当前页同源的路径片段。
     * 默认 `${DEFAULT_PAGE_MANAGER_BASE_PATH}/entries`（须与服务端 `basePath` 一致）。
     */
    entriesUrl?: string;
    signal?: AbortSignal;
};
/**
 * 请求服务端 `/entries`，返回当前用户可见的插件浏览器入口列表（含 `resolvedModule`）。
 * 不负责 `import`；与 `registerPageManagerPluginsFromEntries` 组合可自定义加载策略。
 */
export declare function fetchPageManagerEntries(options?: FetchPageManagerEntriesOptions): Promise<PageManagerEntriesResponse>;
/**
 * 对每条 `resolvedModule` 动态 `import`，并调用导出的 `register(hostApi)`（或 `default.register`）。
 */
export declare function registerPageManagerPluginsFromEntries(entries: PageManagerClientEntry[], hostApi?: PluginRegisterHostApi): Promise<void>;
/**
 * 壳程序默认编排：`configurePageManager` → `fetchPageManagerEntries` → `registerPageManagerPluginsFromEntries`。
 * 与 `PageManagerWebHost` 首屏逻辑一致。
 */
export declare function loadPageManagerEntries(options?: FetchPageManagerEntriesOptions): Promise<void>;
//# sourceMappingURL=loadPageManagerEntries.d.ts.map