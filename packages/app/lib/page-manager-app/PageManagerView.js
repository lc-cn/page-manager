import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
    return (_jsxs("div", { className: "pm-root flex min-h-0 flex-1 flex-row", children: [sidebarFn ? (_jsx("aside", { className: "pm-sidebar flex w-[var(--pm-shell-sidebar,15rem)] shrink-0 flex-col border-r border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-200 shadow-xl shadow-black/20", "aria-label": "\u4E3B\u5BFC\u822A", children: _jsx("div", { className: "min-h-0 flex-1 overflow-y-auto overflow-x-hidden py-3", children: sidebarFn({ routes: routeTree }) }) })) : null, _jsxs("div", { className: "pm-right flex min-h-0 min-w-0 flex-1 flex-col bg-zinc-100/90", children: [toolbarFn ? (_jsx("div", { className: "pm-toolbar shrink-0 border-b border-zinc-200/90 bg-white/95 px-4 py-3 shadow-sm shadow-zinc-900/[0.02] backdrop-blur sm:px-6", children: toolbarFn({ tools: toolTree }) })) : null, _jsx("div", { className: "pm-content min-h-0 flex-1 overflow-auto", children: _jsx("div", { className: "mx-auto max-w-[1600px] px-4 py-6 sm:px-6", children: _jsx(Outlet, {}) }) })] })] }));
}
export const PageManagerView = React.memo(PageManagerViewInner);
//# sourceMappingURL=PageManagerView.js.map