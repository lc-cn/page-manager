/**
 * 默认浏览器壳：首屏通过 `loadPageManagerEntries()` 请求 `/entries` 获取插件入口，
 * 再按 `resolvedModule` 自动动态加载并调用各插件的 `register`；完成后渲染路由与布局。
 * API 路径默认与 `DEFAULT_PAGE_MANAGER_BASE_PATH` 一致；复杂鉴权或自定义编排可改用
 * `fetchPageManagerEntries` / `registerPageManagerPluginsFromEntries` 自行组合。
 */
export declare function PageManagerWebHost(): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=PageManagerWebHost.d.ts.map