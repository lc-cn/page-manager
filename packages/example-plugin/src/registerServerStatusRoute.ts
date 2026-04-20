import type Router from "@koa/router";
import type Koa from "koa";
import {
  type EntryStore
} from "@page-manager/core";
import * as os from "node:os";

/** `GET …/server-status` 返回的快照；供插件仪表盘等秒级轮询展示。 */
export type PageManagerServerStatusSnapshot = {
  fetchedAt: string;
  uptimeSec: number;
  bootedAtMs: number;
  pid: number;
  nodeVersion: string;
  platform: string;
  arch: string;
  runtimeEnv: string;
  loadavg: number[];
  freemem: number;
  totalmem: number;
  memory: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
    arrayBuffers: number;
  };
  /** `process.cpuUsage()` 累计值（微秒），用于相邻两次快照差分估算占用 */
  cpuUsage: { user: number; system: number };
};

const boot = Date.now();

export function buildServerStatusPayload(): PageManagerServerStatusSnapshot {
  const mem = process.memoryUsage();
  const cpu = process.cpuUsage();
  return {
    fetchedAt: new Date().toISOString(),
    uptimeSec: Math.floor(process.uptime()),
    bootedAtMs: boot,
    pid: process.pid,
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    runtimeEnv: process.env.NODE_ENV ?? "development",
    loadavg: os.loadavg(),
    freemem: os.freemem(),
    totalmem: os.totalmem(),
    memory: {
      rss: mem.rss,
      heapTotal: mem.heapTotal,
      heapUsed: mem.heapUsed,
      external: mem.external,
      arrayBuffers: mem.arrayBuffers
    },
    cpuUsage: {
      user: cpu.user,
      system: cpu.system
    }
  };
}

/** 在已带 `prefix: basePath` 的 API `router` 上注册 `GET /server-status`（示例插件专用逻辑）。 */
export function registerServerStatusRoute(router: Router, entryStore: EntryStore): void {
  router.get("/server-status", async (ctx: Koa.Context) => {
    ctx.set("cache-control", "no-store");
    ctx.body = buildServerStatusPayload();
  });
}
