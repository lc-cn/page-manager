# 宿主集成（Koa）

## 最小依赖

在自有项目的 `package.json` 中至少安装：

- `@page-manager/core`
- `@page-manager/types`
- `koa`

若使用默认浏览器壳，再安装 **`@page-manager/app`**，并将 **`clientPackageRoot`** 指向该包根目录（且需已 **`build:lib`**，见 [快速开始](./getting-started.md)）。

## 创建 PageManager

```ts
import Koa from "koa";
import { PageManager, mountPageManagerRouter } from "@page-manager/core";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";
import * as path from "node:path";

const koa = new Koa();
const clientPackageRoot = path.resolve("path/to/@page-manager/app");

const pageManager = new PageManager({
  koa,
  path: DEFAULT_PAGE_MANAGER_BASE_PATH,
  clientPackageRoot,
  mode: process.env.NODE_ENV === "production" ? "production" : "development"
});

koa.use(pageManager.router.routes()).use(pageManager.router.allowedMethods());
```

### 不要包一层「外层 Router」再传给 PageManager

**推荐不传**构造参数里的 **`router`**，直接对 **`pageManager.router`** 使用 `mountPageManagerRouter`（或 `routes` + `allowedMethods`）。

若把内层 API Router 用 **`outer.use(inner.routes())`** 方式挂到另一个 Router 上，`@koa/router` 会在挂载时**拷贝子路由栈**；之后 **`PageManager.start()`** 里插件服务端 `register` 新加的路由**不会出现在拷贝里**，表现为部分 API（如示例的 **`/server-status`**）永远 404 或被 SPA 吞掉。

## 注册插件入口

```ts
PageManager.addEntry({
  id: "my-plugin",
  development: "/abs/path/to/dev/entry.tsx",
  production: "/abs/path/to/dist/entry.js",
  serverDevelopment: "/abs/path/to/server/lib/register.js", // 可选
  serverProduction: "/abs/path/to/server/lib/register.js",
  requiredPermissions: ["plugin:mine"],
  meta: { name: "My Plugin", version: "1.0.0" }
});
```

浏览器侧使用 **`development` / `production`** 路径；若提供 **`serverDevelopment` / `serverProduction`**，会在 **`start()`** 时加载对应 Node 模块并调用其 **`register(api)`**。

## 启动与 HTTP 服务

```ts
import http from "node:http";

const attachment = await pageManager.start();

const server = http.createServer(koa.callback());
if (process.env.NODE_ENV !== "production") {
  attachment.bindDevWebSocket(server);
}
await attachment.prepareListen();
server.listen(Number(process.env.PORT ?? 3001));
```

要点：

- **`start()`** 不会替你 **`listen`**；需自建 **`http.Server`** 并 **`listen`**。  
- **开发态**需 **`bindDevWebSocket(server)`** 再 **`listen`**，Farm HMR 才能挂在同一端口。  
- **`prepareListen()`** 在开发态会触发 Farm 首轮编译，宜在对外接受请求前 **`await`**。  
- **`clientPackageRoot`** 必须指向含 **`farm.config.ts`**、**`client/index.html`** 的包根；生产环境还需存在 **`dist/`**（Farm 构建产物）。

完整可参考仓库 **`apps/web/server/index.ts`**。

## 依赖解析目录（esbuild）

插件入口打包与 canonical ESM 解析时，工作目录默认取 **`clientPackageRoot`**；若未设置则回退为从 **`process.cwd()`** 向上查找含 **`node_modules/react`** 的目录。Monorepo 下若 `cwd` 不在应用根，请**显式设置 `clientPackageRoot`** 指向安装了 React 的浏览器宿主包根（通常为 **`@page-manager/app`** 包路径）。
