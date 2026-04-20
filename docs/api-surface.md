# HTTP 与路径

以下路径均相对于你在 **`PageManager`** 构造参数中设置的 **`path`**（默认与 **`DEFAULT_PAGE_MANAGER_BASE_PATH`** 一致，一般为 **`/page-manager`**）。下文以 **`/page-manager`** 为例。

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | **`/page-manager/entries`** | 返回当前用户可见的插件清单 JSON（`entries`、`runtimeEnvHint`）。由 **`@page-manager/app`** 内置 **`src/register.ts`**（产物 **`lib/register.js`**）注册；须先 **`build:lib`**。 |
| GET | **`/page-manager/me`** | 返回当前 **`effectiveUser`**。 |
| GET | **`/page-manager/@dev/:id.mjs`** | 开发态插件入口（esbuild 打包）。 |
| GET | **`/page-manager/@assets/:id.mjs`** | 生产态插件入口（含权限检查）。 |
| GET | **`/page-manager/esm/:enc.mjs`** | 受限的 canonical 依赖 ESM（如 React 族）。 |

示例插件另注册：

- **`GET /page-manager/server-status`**（需 **`plugin:example`** 权限，见示例实现）。

## 浏览器壳请求 API

默认 **`@page-manager/app`** 在开发态通过 **Farm `server.proxy`** 将 **`/page-manager/*`** 代理到 Koa（见 **`packages/app/farm.config.ts`**）。当 **`PAGE_MANAGER_FARM_EMBEDDED_IN_KOA=1`**（由 **`attachPageManagerClientHost` 开发路径** 设置）时，Farm 与 API 同源，**不应**再代理回本机端口，避免自连错误。

## 环境变量（节选）

| 变量 | 说明 |
|------|------|
| **`PORT`** | 监听端口，默认 **`3001`**（多处默认值一致）。 |
| **`NODE_ENV`** | **`production`** 时使用静态 **`dist/`** 与生产插件路径逻辑。 |
| **`PAGE_MANAGER_FARM_EMBEDDED_IN_KOA`** | 由库在开发态设置；一般无需手改。 |
| **`VITE_DEV_API`** / **`import.meta.env.VITE_DEV_API`** | Farm 开发代理上游 API 基址（见 app 内 Farm 配置）。 |
