# 生产部署

## 构建顺序

在 monorepo 根目录执行 **`pnpm build`**，会按 workspace 依赖构建各包。参考 **`apps/web`** 时，请至少保证：

1. **`@page-manager/types`**、**`@page-manager/core`** 已编译；  
2. **`@page-manager/app`** 执行过 **`tsc`（含 `src/register.ts` → `lib/register.js`）** 与 **Farm `build`**，存在 **`packages/app/dist/index.html`** 与静态资源；  
3. 各插件浏览器 **`production`** 路径指向的文件已存在（示例为 **`packages/example-plugin/dist/entry.js`**）；  
4. 若使用插件 **Node** 端，**`serverProduction`** 指向的文件已存在。

**`apps/web` 的 `pnpm build`** 已串联 **`example-plugin` 与 `app` 的构建**，请勿在 CI 中省略。

## Koa 与静态资源

生产环境下 **`attachPageManagerClientHost`** 会：

- 校验 **`clientPackageRoot/dist/index.html`** 存在；  
- 挂载 **`koa-static`** 服务 **`dist/`**；  
- 对 **`/page-manager/*`** 中非 API 的路径做 **SPA 回退**（避免前端路由 404）。

因此 **`clientPackageRoot`** 必须指向**已 Farm 构建**的 **`@page-manager/app`** 包根。

## 监听与进程

**`PageManager.start()`** 不负责 **`listen`**。生产环境通常：

```ts
const server = http.createServer(koa.callback());
await attachment.prepareListen();
server.listen(process.env.PORT ?? 3001);
```

无需 **`bindDevWebSocket`**；**`prepareListen`** 在生产为空操作。

## 运维提示

- **`apps/web/lib/`** 在 **`.gitignore`** 中：部署机需在仓库上 **`pnpm build`** 生成可执行 **`lib/index.js`**，或改为发布构建产物。  
- 插件 **`/@assets`** 会在服务端用 **esbuild** 写入临时文件；运行用户需对 **`/tmp`**（或当前实现所用目录）有写权限。  
- 多实例部署时 **`PageManager.entryStore`** 为**进程内内存**，各节点需各自 **`addEntry`** 或改为你的集中配置源（若未来扩展）。
