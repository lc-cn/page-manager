import type { PluginRegisterHostApi } from "@page-manager/types";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";
import { HelloPluginPage } from "./pages/HelloPluginPage";

/** 由 Koa esbuild 打成 ESM；宿主（如 `@page-manager/app` 的 `loadPageManagerEntries`）动态 import 后调用 `register(hostApi)`（须用 hostApi，勿在入口里直接 import 宿主 `app` 注册，否则与运行中实例非同模块）。 */
export function register(api: PluginRegisterHostApi) {
  console.log("Example Plugin Entry");
  const pluginPath = `${DEFAULT_PAGE_MANAGER_BASE_PATH}/plugins/example`;
  api.addRoute({
    name: "插件示例",
    path: pluginPath,
    element: api.React.createElement(HelloPluginPage, { hostReact: api.React })
  });
  api.addTool({
    id: "example-plugin-toolbar",
    name: "Example",
    path: pluginPath
  });
}
