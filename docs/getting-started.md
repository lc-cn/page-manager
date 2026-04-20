# 快速开始

## 环境

- **Node.js** 18 及以上  
- **pnpm** 10.x（与仓库根目录 `packageManager` 字段一致）

## 安装依赖

在仓库根目录执行：

```bash
pnpm install
```

## 本地开发（示例宿主）

示例应用在 **`apps/web`**，会拉起 Koa、挂载 `PageManager`，并在开发态嵌入 **Farm**（浏览器壳为 **`@page-manager/app`**）。

```bash
cd apps/web && pnpm dev
```

默认监听 **`http://localhost:3001`**（可通过环境变量 **`PORT`** 修改）。

首次或修改过 **`@page-manager/app` 服务端** 时，`dev` 脚本会执行 **`@page-manager/app` 的 `build:lib`**，以生成 **`packages/app/lib/register.js`**（来自 **`src/register.ts`**，内置壳注册 **`GET /page-manager/entries`** 等）。若启动报错提示缺少该文件，可手动执行：

```bash
pnpm --filter @page-manager/app build:lib
```

## 生产预览

```bash
cd apps/web && pnpm preview
```

会先执行完整 **`pnpm build`**（含插件与浏览器壳），再以 **`NODE_ENV=production`** 启动 Node 服务并托管 **`packages/app/dist`** 静态资源。

## 全仓构建与类型检查

在仓库根目录：

```bash
pnpm build      # 各 workspace 按依赖构建
pnpm typecheck  # 各包 tsc --noEmit（建议先 build 过 core，以便解析最新 lib 类型）
```

## 下一步

- 理解数据流与包边界：[核心概念](./concepts.md)  
- 把能力接到自有 Koa 应用：[宿主集成](./host-integration.md)  
- 开发第一个插件：[插件开发](./plugins.md)
