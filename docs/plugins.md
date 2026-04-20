# 插件开发

## 浏览器入口契约

每个在 **`PageManager.addEntry`** 中登记的浏览器入口模块须导出：

```ts
export function register(api: PluginRegisterHostApi): void | Promise<void>;
// 或 default.register
```

**`PluginRegisterHostApi`**（见 **`@page-manager/types`**）提供：

- **`api.React`**：与宿主同构的 React，应用 **`createElement`** 或把 **`hostReact`** 传给子组件；**不要**在插件内单独 `import react` 再与宿主混用 Hooks，除非你明确知道自己在做什么。  
- **`api.addRoute`**：注册带 `element` 的路由。  
- **`api.addTool`**：注册侧栏工具项。

### 不要直接依赖宿主单例

**不要** `import { app } from '宿主内部路径'` 再 `addRoute`。动态 `import` 的插件与宿主可能不是同一模块实例，应**只使用** `register(api)` 注入的 **`api`**。

### 使用 `@page-manager/core`（browser）中带 Hooks 的组件

若插件使用 core **browser** 产物中的组件（如 **`Tabs`**），宿主必须在**首屏 React 渲染前**把 `react`、`react/jsx-runtime`、`react/jsx-dev-runtime` 合并挂到 **`globalThis[PAGE_MANAGER_HOST_REACT_NAMESPACE_KEY]`**（常量见 **`@page-manager/types`**）。**`@page-manager/app`** 的 **`client/main.tsx`** 已按此处理；自建宿主请对照实现。

参考示例：**`packages/example-plugin/client/entry.tsx`**。

## 服务端入口（可选）

在 **`addEntry`** 中同时配置：

- **`serverDevelopment`** / **`serverProduction`**：指向编译后的 **Node** 入口（如 **`lib/index.js`**），模块须导出：

```ts
import type { PluginServerRegisterHostApi } from "@page-manager/core";

export function register(api: PluginServerRegisterHostApi): void | Promise<void>;
```

**`api.router`** 与 **`PageManager`** 内部 API 子路由为**同一实例**（已带 **`path` 前缀**），可 **`api.router.get('/my-api', …)`** 挂到与 **`/entries`** 相同前缀下。

参考示例：**`packages/example-plugin/src/register.ts`**（注册 **`/server-status`** 等）。

## 权限字段

**`requiredPermissions`** 会用于：

- **`/entries`** 返回的列表过滤；  
- **`/@assets/:id.mjs`** 等资源的访问控制。

服务端通过 **`ctx.state.user`**（见 **`PageManagerUser`**）与 **`hasPermission`** 判定。未注入用户时，开发默认行为见 [安全与鉴权](./security.md)。

## 构建与路径

- **开发**：浏览器入口常为 **`.tsx`**，由 **`/page-manager/@dev/:id.mjs`** 经 esbuild 动态产出。  
- **生产**：应提供可 **`import`** 的 **ESM**（常为单文件 **`entry.js`**），由 **`/page-manager/@assets/:id.mjs`** 提供；多 chunk 直出在插件资源路径下往往无法加载，**请打成单文件**（本仓库生产路径会用 esbuild 再包一层）。
