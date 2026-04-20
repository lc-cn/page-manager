# Page Manager

在 **Koa** 上扩展「页面 / 工具」的插件式宿主：**服务端**维护入口清单与 ESM 管线，**浏览器壳**拉取 **`/entries`** 后动态 **`import`** 各插件并调用 **`register(hostApi)`**，由插件向壳注册路由与侧栏，而无需与宿主共享同一构建图里的单例 `app`。

**[完整文档索引 →](./docs/README.md)**｜[快速开始](./docs/getting-started.md)｜[宿主集成](./docs/host-integration.md)｜[插件开发](./docs/plugins.md)｜[生产部署](./docs/production.md)｜[安全](./docs/security.md)

---

## 五分钟跑起来

```bash
pnpm install
cd apps/web && pnpm dev
```

浏览器打开 **`http://localhost:3001`**（端口可用 **`PORT`** 修改）。开发脚本会构建示例插件与 **`@page-manager/app` 的 `lib/`**（含内置 **`lib/register.js`**，注册 **`GET /entries`**），无需额外步骤。

生产预览：

```bash
cd apps/web && pnpm preview
```

更多说明见 **[docs/getting-started.md](./docs/getting-started.md)**。

---

## 架构一图

```mermaid
flowchart LR
  subgraph server [Node / Koa]
    PM[PageManager]
    API["/entries（app lib/register）/ me / plugin-* / esm"]
    PM --> API
  end
  subgraph browser [默认壳 @page-manager/app]
    Load[拉取 /entries]
    Reg[register 各插件]
    Shell[PageManagerWebHost + Router]
    Load --> Reg --> Shell
  end
  API -->|"JSON + ESM URL"| Load
```

---

## 仓库包一览

| 包 | 作用 |
|----|------|
| [**`@page-manager/types`**](./packages/types) | 共享类型与常量（如 **`DEFAULT_PAGE_MANAGER_BASE_PATH`**）。 |
| [**`@page-manager/core`**](./packages/core) | Node：**`PageManager`**、Koa API、esbuild 管线（**`lib/`**）；浏览器：UI 与运行时（**`dist/`**），`exports` 区分 **`node` / `browser`**。 |
| [**`@page-manager/app`**](./packages/app) | 默认 Farm + React 壳：前端 **`client/`**；内置服务端插件源码 **`src/register.ts`**（**`GET …/entries`**），经 **`tsconfig.server.json`** 编译为 **`lib/register.js`**。 |
| [**`@page-manager/example-plugin`**](./packages/example-plugin) | 最小插件示例。 |
| [**`apps/web`**](./apps/web) | 可运行参考宿主（Koa + 上述包）。 |

---

## 集成到自己的项目（摘要）

1. 依赖 **`@page-manager/core`**、**`@page-manager/types`**，按需 **`@page-manager/app`**。  
2. **`PageManager.addEntry(...)`** 登记浏览器（及可选 Node）入口。  
3. **`new PageManager({ koa, path, clientPackageRoot, mode })`**，**`koa.use(mountPageManagerRouter(pageManager.router))`**，**`await pageManager.start()`**，自建 **`http.Server`** 与 **`listen`**（开发态见 **`bindDevWebSocket` / `prepareListen`**）。  
4. 插件浏览器入口实现 **`register(api)`**，只用 **`api`** 注册路由与工具。

**不要**把内层 API Router 再 **`use` 进另一层外层 Router** 后才开始 `start()` 里挂插件路由（`@koa/router` 会快照子栈，导致插件 API 不生效）。详见 **[docs/host-integration.md](./docs/host-integration.md)**。

完整契约、TypeScript 双入口、鉴权与 React 同构说明见 **[docs/plugins.md](./docs/plugins.md)** 与 **[docs/api-surface.md](./docs/api-surface.md)**。

---

## 常用命令

| 命令 | 说明 |
|------|------|
| `pnpm install` | 安装依赖 |
| `pnpm build` | 构建全部 workspace |
| `pnpm typecheck` | 各包 `tsc --noEmit`（建议本地先执行过一次 **`pnpm build`** 或至少 **`pnpm --filter @page-manager/core build`**，以便类型与 **`lib/`** 一致） |
| `cd apps/web && pnpm dev` | 本地开发 |
| `cd apps/web && pnpm preview` | 生产构建并启动 |

---

## 目录结构（节选）

```
packages/
  types/
  core/          # Node: src → lib；Browser: client → dist
  app/           # client/ + src/register.ts → lib/register.js + dist
  example-plugin/
apps/
  web/
docs/            # 用户与集成文档
```

---

## 许可证

私有 monorepo 示例；拷贝到你方项目后请自行选择许可证与合规策略。
