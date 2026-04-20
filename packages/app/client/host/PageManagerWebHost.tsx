import * as React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { loadPageManagerEntries } from "../bootstrap/loadPageManagerEntries";
import { PageManagerView } from "../page-manager-app/PageManagerView";
import { usePageManagerRouteElements } from "../page-manager-app/PageManagerRoutes";
import { installDefaultPageManagerChrome } from "./defaultChrome";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";

const NotFoundPage = React.lazy(async () => {
  const m = await import("../builtin/NotFoundPage");
  return { default: m.NotFoundPage };
});

const routeSuspenseFallback = (
  <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 p-8" aria-busy="true">
    <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
    <p className="text-sm font-medium text-zinc-500">页面加载中</p>
  </div>
);

let defaultChromeInstalled = false;

const dashboardPath = `${DEFAULT_PAGE_MANAGER_BASE_PATH}/dashboard`;

function ShellLoading() {
  return (
    <div className="flex min-h-dvh flex-col bg-zinc-100">
      <header className="h-14 shrink-0 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md" />
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-2xl border border-zinc-200/80 bg-white p-8 shadow-xl shadow-zinc-900/[0.04]">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 opacity-80" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 animate-pulse rounded-full bg-zinc-200" />
              <div className="h-2 w-36 animate-pulse rounded-full bg-zinc-100" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-2 animate-pulse rounded-full bg-zinc-100" />
            <div className="h-2 w-[92%] animate-pulse rounded-full bg-zinc-100" />
            <div className="h-2 w-4/5 animate-pulse rounded-full bg-zinc-100" />
          </div>
          <p className="mt-6 text-center text-xs font-medium text-zinc-400">正在加载扩展与资源…</p>
        </div>
      </div>
    </div>
  );
}

function ShellError({ message }: { message: string }) {
  return (
    <div className="flex min-h-dvh flex-col bg-zinc-100">
      <header className="h-14 shrink-0 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md" />
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-red-200/80 bg-white p-8 shadow-xl shadow-red-900/[0.06]">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-red-600/90">加载失败</div>
          <p className="text-sm leading-relaxed text-zinc-700">{message}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * 默认浏览器壳：首屏通过 `loadPageManagerEntries()` 请求 `/entries` 获取插件入口，
 * 再按 `resolvedModule` 自动动态加载并调用各插件的 `register`；完成后渲染路由与布局。
 * API 路径默认与 `DEFAULT_PAGE_MANAGER_BASE_PATH` 一致；复杂鉴权或自定义编排可改用
 * `fetchPageManagerEntries` / `registerPageManagerPluginsFromEntries` 自行组合。
 */
export function PageManagerWebHost() {
  const [ready, setReady] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const registeredRoutes = usePageManagerRouteElements();

  React.useLayoutEffect(() => {
    if (!defaultChromeInstalled) {
      defaultChromeInstalled = true;
      installDefaultPageManagerChrome();
    }
  }, []);

  React.useEffect(() => {
    loadPageManagerEntries()
      .then(() => {
        React.startTransition(() => setReady(true));
      })
      .catch((e) => setError(String(e)));
  }, []);


  if (error) return <ShellError message={error} />;
  if (!ready) return <ShellLoading />;

  return (
    <div className="flex min-h-dvh flex-col bg-zinc-100 text-zinc-900">
      <header className="relative z-20 flex h-14 shrink-0 items-center justify-between border-b border-zinc-200/80 bg-white/90 px-4 shadow-sm shadow-zinc-900/[0.03] backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-md shadow-indigo-600/20"
            aria-hidden
          >
            PM
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold tracking-tight text-zinc-900">Page Manager</div>
            <div className="truncate text-[11px] font-medium text-zinc-500">统一扩展与页面宿主</div>
          </div>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 ring-1 ring-inset ring-zinc-200/80">
            {import.meta.env?.MODE === "production" ? "Production" : "Development"}
          </span>
        </div>
      </header>

      <main className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
        <React.Suspense fallback={routeSuspenseFallback}>
          <Routes>
            <Route element={<PageManagerView />}>
              <Route path="/" element={<Navigate to={dashboardPath} replace />} />
              <Route path={DEFAULT_PAGE_MANAGER_BASE_PATH} element={<Navigate to={dashboardPath} replace />} />
              <Route path={`${DEFAULT_PAGE_MANAGER_BASE_PATH}/`} element={<Navigate to={dashboardPath} replace />} />
              {registeredRoutes}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </React.Suspense>
      </main>
    </div>
  );
}
