export { DEFAULT_PAGE_MANAGER_BASE_PATH, PAGE_MANAGER_HOST_REACT_NAMESPACE_KEY } from "./constants.js";
export type RuntimeEnv = "development" | "production";
export type PageManagerUser = {
    id: string;
    name: string;
    roles?: string[];
    permissions: string[];
};
export type PageManagerAuthContext = unknown;
export type PageManagerAuthAdapter = {
    getUser(ctx: PageManagerAuthContext): Promise<PageManagerUser | null> | PageManagerUser | null;
    hasPermission(user: PageManagerUser, permission: string): boolean;
};
export type EntryModuleSpec = string | {
    dev: string;
    /**
     * 生产环境模块地址；可省略并由 server 侧自动改写/生成可 import 的 URL。
     */
    prod?: string;
};
/** 插件在 server 侧注册的浏览器入口（绝对路径），由 server 按 NODE_ENV 选择并（按需）打包/直出 */
export type PageManagerEntryPaths = {
    development: string;
    production: string;
};
export type PageManagerEntry = {
    id: string;
    /**
     * 文件系统入口：与 `module` 二选一（推荐插件包使用）。
     * `development` 一般为 TSX 源码；`production` 一般为构建后的 ESM（`.mjs`/`.js`）。
     */
    paths?: PageManagerEntryPaths;
    /**
     * 插件 Node 端 `register({ router, ... })` 的构建产物（绝对路径）；不向浏览器 `/entries` 暴露。
     * 由 `PageManager.start()` 内 `import()` 并调用模块的 `register`（或 `default.register`）。
     */
    serverPaths?: {
        development: string;
        production: string;
    };
    /** 旧版：npm specifier / URL 等 */
    module?: EntryModuleSpec;
    /**
     * 当启用 server 侧自动打包（plugin bundler）且使用 `module` 形式时，用于定位 npm 包入口。
     */
    packageEntry?: string;
    order?: number;
    enabled?: boolean;
    meta?: {
        name?: string;
        version?: string;
    };
    requiredPermissions?: string[];
};
/**
 * 静态 `PageManager.addEntry` 的入参：只需提供 dev/prod 两个入口文件的绝对或相对路径（相对 process.cwd()）。
 */
export type PageManagerFileAddEntryInput = {
    /** 省略时由 production 路径派生稳定 id */
    id?: string;
    development: string;
    production: string;
    /**
     * 可选：与 `development` / `production` 对称的 **Node 端** 插件入口（一般为 `tsc` 产出的 `.js`）。
     * 模块须导出 **`register(api)`**（或 `default.register`），在 `PageManager.start()` 阶段执行。
     */
    serverDevelopment?: string;
    serverProduction?: string;
    order?: number;
    enabled?: boolean;
    meta?: {
        name?: string;
        version?: string;
    };
    requiredPermissions?: string[];
};
/**
 * `/entries` 返回给浏览器的数据结构：在 server 侧根据运行环境解析出最终 import specifier。
 * 不含 `serverPaths`，避免把服务端路径暴露给浏览器。
 */
export type PageManagerClientEntry = Omit<PageManagerEntry, "serverPaths"> & {
    resolvedModule: string;
};
export type PluginAddRouteInput = {
    path: string;
    name: string;
    element: unknown;
    parent?: string | null;
    requiredPermissions?: string[];
    requiredRoles?: string[];
};
export type PluginAddToolInput = {
    id?: string;
    name: string;
    icon?: unknown;
    parent?: string | null;
    path?: string;
};
/**
 * 宿主在调用 `register()` 时注入的单例：插件经 Koa 独立 ESM 加载时，须通过此对象与宿主侧 `app` 通信。
 */
export type PluginRegisterHostApi = {
    React: typeof import("react");
    addRoute(input: PluginAddRouteInput): void;
    addTool(input: PluginAddToolInput): string;
};
export type PageManagerPluginRegister = (api: PluginRegisterHostApi) => void | Promise<void>;
//# sourceMappingURL=index.d.ts.map