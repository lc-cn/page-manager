import type { PluginServerRegisterHostApi } from "@page-manager/core";
/**
 * 默认浏览器壳内置服务端插件：在 PageManager API `router` 上注册 `GET /entries`。
 * 由 `PageManager.start()` 在加载各 `addEntry` 插件的 server 模块之前动态 `import` 本文件。
 */
export declare function register(api: PluginServerRegisterHostApi): void;
//# sourceMappingURL=register.d.ts.map