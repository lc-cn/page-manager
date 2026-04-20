import * as os from "node:os";
const boot = Date.now();
export function buildServerStatusPayload() {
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
export function registerServerStatusRoute(router, entryStore) {
    router.get("/server-status", async (ctx) => {
        ctx.set("cache-control", "no-store");
        ctx.body = buildServerStatusPayload();
    });
}
//# sourceMappingURL=registerServerStatusRoute.js.map