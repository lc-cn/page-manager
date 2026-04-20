# 核心概念

## 产品解决什么问题

**Page Manager** 在 **Koa** 上提供一套「插件入口清单 + 浏览器动态加载」的扩展机制：服务端维护 **`/entries`** 等 API，浏览器宿主拉取清单后对每条入口 **`import()`** 并调用插件的 **`register(hostApi)`**，由插件通过 **Host API** 向壳注册路由与侧栏工具，而**不要求**插件与宿主共享同一构建产物或同一模块图中的单例 `app`。

这样可避免：

- 插件与宿主各绑一份 **React** 导致的 **Invalid hook call**（需按文档合并 `globalThis` 上的 React 命名空间，默认壳已处理）；  
- 插件错误 **`import` 宿主内部 `app`** 与运行时实际实例不一致。

## 角色划分

| 角色 | 职责 |
|------|------|
| **宿主（Node）** | 创建 `PageManager`、`PageManager.addEntry`、挂载 `pageManager.router`、调用 `start()`、提供 `http.Server` 与端口。 |
| **默认浏览器壳（`@page-manager/app`）** | Farm + React Router + Tailwind；首屏拉 **`/entries`** 并执行各插件 `register`；**服务端**另有内置 **`src/register.ts`**（编译为 **`lib/register.js`**）注册 **`GET …/entries`**（实现位于 app，依赖 core 导出的工具函数）。 |
| **插件（浏览器）** | 导出 **`register(api: PluginRegisterHostApi)`**，仅用 **`api`** 注册路由/工具，使用 **`api.React`** 与宿主同构。 |
| **插件（Node，可选）** | 在 `addEntry` 中配置 `serverDevelopment` / `serverProduction` 时，由 `PageManager.start()` 动态加载并调用 **`register(PluginServerRegisterHostApi)`**，可向同一 API `router` 挂 Koa 路由。 |

## 数据流（简图）

```mermaid
sequenceDiagram
  participant Browser as 浏览器壳
  participant Koa as Koa / PageManager
  participant Plugin as 插件 ESM

  Browser->>Koa: GET /page-manager/entries
  Koa-->>Browser: JSON entries + resolvedModule
  loop 每条入口
    Browser->>Plugin: dynamic import(resolvedModule)
    Plugin-->>Browser: register(hostApi)
    Browser->>Browser: addRoute / addTool
  end
```

## Monorepo 包一览

| 包 | 说明 |
|----|------|
| **`@page-manager/types`** | 共享类型与常量（如 **`DEFAULT_PAGE_MANAGER_BASE_PATH`**）。 |
| **`@page-manager/core`** | Node：`PageManager`、Koa 路由、插件 ESM 管线等（**`lib/`**）；浏览器：UI 与运行时（**`dist/`**）。`exports` 使用 **`node` / `browser`** 条件。 |
| **`@page-manager/app`** | 默认壳：前端在 **`client/`**；服务端内置插件 **`src/register.ts`** → **`lib/register.js`**。 |
| **`@page-manager/example-plugin`** | 最小插件示例，便于对照实现。 |
| **`apps/web`** | 可运行的参考宿主，演示如何把上述包拼在一起。 |

## 与「微前端」的类比

可以把 **`/entries` + 动态 `import`** 理解为**由服务端配置驱动的客户端插件加载表**；与 iframe 微前端不同，插件与宿主**共享同一页面与（在约定下）同一 React**，适合扩展型管理后台或工具台。
