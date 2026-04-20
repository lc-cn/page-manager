import * as os from "node:os";
const boot = Date.now();
export function buildServerStatusPayload(activePluginEntries) {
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
        activePluginEntries,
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
//# sourceMappingURL=serverStatusPayload.js.map