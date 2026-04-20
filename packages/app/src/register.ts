import type { Context } from "koa";
import type { PluginServerRegisterHostApi } from "@page-manager/core";
import {
  rewriteEntriesForClient,
  serverRuntimeEnv
} from "@page-manager/core";
import type { PageManagerClientEntry } from "@page-manager/types";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";

/**
 * 默认浏览器壳内置服务端插件：在 PageManager API `router` 上注册 `GET /entries`。
 * 由 `PageManager.start()` 在加载各 `addEntry` 插件的 server 模块之前动态 `import` 本文件。
 */
export function register(api: PluginServerRegisterHostApi): void {
  const { router, entryStore } = api;
  const basePath = api.basePath ?? DEFAULT_PAGE_MANAGER_BASE_PATH;
  const serverEnv = serverRuntimeEnv();

  router.get("/entries", async (ctx: Context) => {
    const list = entryStore
      .list()
      .filter((e) => e.enabled !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    let clientEntries: PageManagerClientEntry[];
    try {
      clientEntries = rewriteEntriesForClient({ entries: list, serverEnv, basePath });
    } catch (err) {
      ctx.status = 500;
      ctx.body = { message: err instanceof Error ? err.message : "Failed to prepare entries" };
      return;
    }

    ctx.body = {
      entries: clientEntries,
      runtimeEnvHint: api.runtimeEnvHint ?? serverEnv
    };
  });
}
