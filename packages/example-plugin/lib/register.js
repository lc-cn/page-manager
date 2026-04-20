import { registerServerStatusRoute } from "./registerServerStatusRoute.js";
/**
 * 示例插件 Node 端入口：`PageManager.start()` 会 `import()` 本模块并调用 `register(api)`。
 */
export function register(api) {
    registerServerStatusRoute(api.router, api.entryStore);
}
//# sourceMappingURL=register.js.map