import * as React from "react";
import { Outlet } from "react-router-dom";
import { app } from "./pageManagerApp";

/**
 * 布局：左侧 `sidebar`，右侧上 `toolbar`、下 `content`（`<Outlet />`）。
 * 放在 `<Routes><Route element={<PageManagerView />}>…</Route></Routes>` 中。
 */
function PageManagerViewInner() {
  const v = React.useSyncExternalStore(app.subscribe, app.getVersion, app.getVersion);
  void v;

  const sidebarFn = app._getSidebarRenderer();
  const toolbarFn = app._getToolbarRenderer();
  const routeTree = app.getRouteTree();
  const toolTree = app.getToolTree();

  return (
    <div className="pm-root flex min-h-0 flex-1 flex-row">
      {sidebarFn ? (
        <aside
          className="pm-sidebar flex w-[var(--pm-shell-sidebar,15rem)] shrink-0 flex-col border-r border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-200 shadow-xl shadow-black/20"
          aria-label="主导航"
        >
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden py-3">{sidebarFn({ routes: routeTree })}</div>
        </aside>
      ) : null}
      <div className="pm-right flex min-h-0 min-w-0 flex-1 flex-col bg-zinc-100/90">
        {toolbarFn ? (
          <div className="pm-toolbar shrink-0 border-b border-zinc-200/90 bg-white/95 px-4 py-3 shadow-sm shadow-zinc-900/[0.02] backdrop-blur sm:px-6">
            {toolbarFn({ tools: toolTree })}
          </div>
        ) : null}
        <div className="pm-content min-h-0 flex-1 overflow-auto">
          <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export const PageManagerView = React.memo(PageManagerViewInner);
