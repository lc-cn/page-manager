import type Router from "@koa/router";
import { type EntryStore } from "@page-manager/core";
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
    cpuUsage: {
        user: number;
        system: number;
    };
};
export declare function buildServerStatusPayload(): PageManagerServerStatusSnapshot;
/** 在已带 `prefix: basePath` 的 API `router` 上注册 `GET /server-status`（示例插件专用逻辑）。 */
export declare function registerServerStatusRoute(router: Router, entryStore: EntryStore): void;
//# sourceMappingURL=registerServerStatusRoute.d.ts.map