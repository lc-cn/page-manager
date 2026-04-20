import type { IncomingMessage } from "node:http";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@farmfe/core";
import farmPostcss from "@farmfe/js-plugin-postcss";
import react from "@farmfe/plugin-react";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";

/** 与进程 cwd 无关，避免从 `apps/web` 起 Farm 时 `root: "."` 指错目录。 */
const packageRoot = path.dirname(fileURLToPath(import.meta.url));

const pageManagerApiTarget = process.env.VITE_DEV_API ?? "http://127.0.0.1:3001";

function forwardDevHostToApi(proxyReq: { setHeader: (n: string, v: string) => void }, req: IncomingMessage) {
  const host = req.headers.host;
  if (host) proxyReq.setHeader("x-forwarded-host", host);
  const raw = req.headers["x-forwarded-proto"];
  const first = Array.isArray(raw) ? raw[0] : typeof raw === "string" ? raw.split(",")[0]?.trim() : "";
  proxyReq.setHeader("x-forwarded-proto", first === "https" ? "https" : "http");
}

const pageManagerApiProxy = {
  target: pageManagerApiTarget,
  changeOrigin: true,
  onProxyReq(proxyReq: { setHeader: (n: string, v: string) => void }, req: IncomingMessage) {
    forwardDevHostToApi(proxyReq, req);
  }
} as const;

const pageManagerDevProxy = {
  [`${DEFAULT_PAGE_MANAGER_BASE_PATH}/entries`]: pageManagerApiProxy,
  [`${DEFAULT_PAGE_MANAGER_BASE_PATH}/me`]: pageManagerApiProxy,
  [`${DEFAULT_PAGE_MANAGER_BASE_PATH}/server-status`]: pageManagerApiProxy,
  [`${DEFAULT_PAGE_MANAGER_BASE_PATH}/@dev`]: pageManagerApiProxy,
  [`${DEFAULT_PAGE_MANAGER_BASE_PATH}/@assets`]: pageManagerApiProxy,
  [`${DEFAULT_PAGE_MANAGER_BASE_PATH}/esm`]: pageManagerApiProxy
} as const;

/** 由 `attachPageManagerClientHost` 在 `resolveConfig` 前设置：Farm 中间件与 Koa API 同栈，勿再代理回本机端口。 */
const farmEmbeddedInKoa = process.env.PAGE_MANAGER_FARM_EMBEDDED_IN_KOA === "1";

export default defineConfig({
  root: packageRoot,
  plugins: [react({ runtime: "automatic" }), farmPostcss()],
  compilation: {
    presetEnv: false,
    input: {
      index: "./client/index.html"
    },
    define: {
      "import.meta.env.VITE_DEV_API": JSON.stringify(pageManagerApiTarget)
    },
    output: {
      path: "dist",
      publicPath: "/"
    }
  },
  server: {
    spa: true,
    ...(farmEmbeddedInKoa ? {} : { proxy: pageManagerDevProxy })
  }
});
