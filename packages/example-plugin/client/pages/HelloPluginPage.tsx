import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";
import type { ReactNode } from "react";
import * as React from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Separator,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea
} from "@page-manager/core";

export type HelloPluginPageProps = {
  /** 由宿主 `register(hostApi)` 传入宿主的 `React`，避免插件 ESM 与 Farm 宿主各绑一份 React 导致 hooks 失效。 */
  hostReact?: typeof import("react");
};

const statusUrl = `${DEFAULT_PAGE_MANAGER_BASE_PATH}/server-status`;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function formatUptime(sec: number): string {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const parts: string[] = [];
  if (d) parts.push(`${d} 天`);
  if (h || d) parts.push(`${h} 小时`);
  parts.push(`${m} 分 ${s} 秒`);
  return parts.join(" ");
}

function StatCard({
  title,
  value,
  hint
}: {
  title: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <Card className="border-zinc-200/90 bg-white/90 shadow-sm shadow-zinc-900/[0.03]">
      <CardHeader className="pb-2">
        <CardDescription className="text-xs font-medium uppercase tracking-wide text-zinc-500">{title}</CardDescription>
        <CardTitle className="text-lg font-semibold tabular-nums text-zinc-900">{value}</CardTitle>
      </CardHeader>
      {hint ? (
        <CardContent className="pt-0">
          <p className="text-xs text-zinc-500">{hint}</p>
        </CardContent>
      ) : null}
    </Card>
  );
}

function ServerStatusPanel({ R }: { R: typeof React }) {
  const [snap, setSnap] = R.useState<any | null>(null);
  const [err, setErr] = R.useState<string | null>(null);
  const prevCpu = R.useRef<any["cpuUsage"] | null>(null);
  const [cpuDeltaMs, setCpuDeltaMs] = R.useState<{ user: number; system: number } | null>(null);

  const fetchOnce = R.useCallback(async () => {
    try {
      const res = await fetch(statusUrl, { credentials: "include" });
      if (!res.ok) {
        setErr(res.status === 403 ? "无权限查看 server-status（需 plugin:example）" : `HTTP ${res.status}`);
        return;
      }
      const data = (await res.json());
      if (prevCpu.current) {
        const du = data.cpuUsage.user - prevCpu.current.user;
        const ds = data.cpuUsage.system - prevCpu.current.system;
        setCpuDeltaMs({ user: du / 1000, system: ds / 1000 });
      }
      prevCpu.current = data.cpuUsage;
      setSnap(data);
      setErr(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "请求失败");
    }
  }, []);

  R.useEffect(() => {
    void fetchOnce();
    const id = window.setInterval(() => void fetchOnce(), 1000);
    return () => window.clearInterval(id);
  }, [fetchOnce]);

  if (err && !snap) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-800">
        {err}
        <Button variant="secondary" size="sm" className="ml-3 align-middle" type="button" onClick={() => void fetchOnce()}>
          重试
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          每秒从 <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">{statusUrl}</code> 拉取快照。
        </p>
        {snap ? (
          <Badge variant="secondary" className="font-mono text-[10px]">
            上次 {new Date(snap.fetchedAt).toLocaleTimeString()}
          </Badge>
        ) : (
          <Skeleton className="h-5 w-32" />
        )}
      </div>

      {!snap ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard title="运行时间" value={formatUptime(snap.uptimeSec)} hint={`PID ${snap.pid} · ${snap.runtimeEnv}`} />
          <StatCard title="堆已用 / 堆上限" value={`${formatBytes(snap.memory.heapUsed)} / ${formatBytes(snap.memory.heapTotal)}`} />
          <StatCard title="RSS" value={formatBytes(snap.memory.rss)} hint="进程常驻集" />
          <StatCard title="External" value={formatBytes(snap.memory.external)} hint="原生绑定等" />
          <StatCard title="ArrayBuffers" value={formatBytes(snap.memory.arrayBuffers)} />
          <StatCard
            title="CPU（约每秒增量）"
            value={
              cpuDeltaMs ? `${cpuDeltaMs.user.toFixed(1)} / ${cpuDeltaMs.system.toFixed(1)} ms` : "—"
            }
            hint="user / system，由相邻两次 cpuUsage 差分"
          />
          <StatCard title="已启用插件入口" value={snap.activePluginEntries} hint="与当前用户权限过滤后一致" />
          <StatCard
            title="系统负载 (1m)"
            value={snap.loadavg[0]?.toFixed(2) ?? "—"}
            hint={`${snap.loadavg.map((x: number) => x.toFixed(2)).join(" / ")} · 1/5/15m`}
          />
          <StatCard
            title="可用内存"
            value={`${formatBytes(snap.freemem)} / ${formatBytes(snap.totalmem)}`}
            hint={`${((100 * snap.freemem) / snap.totalmem).toFixed(1)}% 空闲`}
          />
          <StatCard title="Node" value={snap.nodeVersion} hint={`${snap.platform} ${snap.arch}`} />
        </div>
      )}

      {err && snap ? <p className="text-xs text-amber-700">轮询警告：{err}</p> : null}
    </div>
  );
}

export const HelloPluginPage: React.FC<HelloPluginPageProps> = (props = {}) => {
  const R = props.hostReact ?? React;
  const [count, setCount] = R.useState(0);
  const [tab, setTab] = R.useState("demo");
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Example Plugin Page</CardTitle>
            <Badge variant="secondary">@page-manager/core</Badge>
          </div>
          <CardDescription>展示壳层提供的 shadcn 风格组件（Tailwind + cn，无 Radix）。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="demo">交互</TabsTrigger>
              <TabsTrigger value="form">表单</TabsTrigger>
              <TabsTrigger value="server">Server 状态</TabsTrigger>
            </TabsList>
            <TabsContent value="demo" className="space-y-3">
              <p className="text-sm text-slate-600">由插件注入的路由页面；计数状态使用宿主传入的 React。</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={() => setCount((c) => c + 1)}>点击计数：{count}</Button>
                <Button variant="secondary" size="sm">
                  Secondary
                </Button>
                <Button variant="ghost" size="sm">
                  Ghost
                </Button>
              </div>
            </TabsContent>
            <TabsContent value="form" className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="pm-demo-name">名称</Label>
                <Input id="pm-demo-name" placeholder="输入名称" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pm-demo-note">备注</Label>
                <Textarea id="pm-demo-note" placeholder="多行文本" rows={3} />
              </div>
            </TabsContent>
            <TabsContent value="server" className="space-y-4">
              <ServerStatusPanel R={R} />
            </TabsContent>
          </Tabs>
          <Separator />
          <p className="text-xs text-slate-500">另含：Alert、Avatar、Checkbox、Dialog、Progress、ScrollArea、Select、Separator、Skeleton、Slider、Switch、Table、Tooltip 等，见包入口导出。</p>
        </CardContent>
      </Card>
    </div>
  );
};
