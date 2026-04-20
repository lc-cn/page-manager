import * as path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import Koa from "koa";
import { PageManager } from "@page-manager/core";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** 浏览器宿主（Farm + 默认壳），见 `@page-manager/app` */
const clientPackageRoot = path.resolve(__dirname, "../../../packages/app");
const port = Number(process.env.PORT ?? 3001);
const isProd = process.env.NODE_ENV === "production";

PageManager.addEntry({
  id: "example-plugin",
  development: path.relative(process.cwd(), path.resolve(__dirname, "../../../packages/example-plugin/client/entry.tsx")),
  production: path.relative(process.cwd(), path.resolve(__dirname, "../../../packages/example-plugin/dist/entry.js")),
  serverDevelopment: path.resolve(__dirname, "../../../packages/example-plugin/lib/index.js"),
  serverProduction: path.resolve(__dirname, "../../../packages/example-plugin/lib/index.js"),
  meta: { name: "Example Plugin", version: "0.1.0" }
});

const koa = new Koa();
const pageManager = new PageManager({
  koa,
  path: DEFAULT_PAGE_MANAGER_BASE_PATH,
  clientPackageRoot: clientPackageRoot,
  mode: isProd ? "production" : "development",
});

koa.use(pageManager.router.routes()).use(pageManager.router.allowedMethods());

const attachment = await pageManager.start();

const server = http.createServer(koa.callback());
if (!isProd) {
  attachment.bindDevWebSocket(server);
}
await attachment.prepareListen();
await new Promise<void>((resolve, reject) => {
  server.listen(port, () => resolve()).on("error", reject);
});

console.log(
  `[page-manager-web-host] ${isProd ? "production" : "development"} http://localhost:${port} (pid ${process.pid})`
);

server.on("close", () => {
  console.log("[page-manager-web-host] server closed");
});
