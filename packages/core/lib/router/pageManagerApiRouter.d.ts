import Router from "@koa/router";
import type { EntryStore } from "../entryStore.js";
import type { PageManagerServerOptions } from "../pageManagerServerOptions.js";
/** 在已有 `Router`（须已设置 `prefix: basePath`）上注册 PageManager API。 */
export declare function registerPageManagerApiRoutes(router: Router, entryStore: EntryStore, options: PageManagerServerOptions): void;
export declare function createPageManagerApiRouter(entryStore: EntryStore, options: PageManagerServerOptions): Router;
//# sourceMappingURL=pageManagerApiRouter.d.ts.map