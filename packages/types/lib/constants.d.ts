/**
 * 与 `PageManagerServerOptions.basePath` 的默认值一致。
 * 修改宿主 Koa 上的 `basePath` 时，浏览器侧请求、Farm 代理与路由前缀应与此保持同步。
 */
export declare const DEFAULT_PAGE_MANAGER_BASE_PATH = "/page-manager";
/**
 * 宿主在 `globalThis` 上挂载的 React 单例命名空间键（合并 `react` + `react/jsx-runtime` + `react/jsx-dev-runtime`）。
 * 须与 `@page-manager/core`（Node）生成的 canonical `/page-manager/esm/...react.mjs` 内读取的键一致，否则动态插件内 `@page-manager/core`（browser）会触发 Hooks 双实例错误。
 */
export declare const PAGE_MANAGER_HOST_REACT_NAMESPACE_KEY = "__PAGE_MANAGER_HOST_REACT_NAMESPACE__";
//# sourceMappingURL=constants.d.ts.map