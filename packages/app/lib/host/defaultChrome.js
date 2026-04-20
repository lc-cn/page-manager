import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink } from "react-router-dom";
import { cn } from "@page-manager/core";
import { app } from "../page-manager-app/pageManagerApp";
function RouteTreeNav({ nodes, depth = 0 }) {
    return (_jsx("ul", { className: cn("space-y-0.5", depth > 0 && "mt-1 border-l border-white/10 pl-3"), children: nodes.map((n) => (_jsxs("li", { children: [_jsx(NavLink, { to: n.path, className: ({ isActive }) => cn("flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors", isActive
                        ? "bg-white/10 text-white shadow-inner shadow-black/20"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"), children: ({ isActive }) => (_jsxs(_Fragment, { children: [_jsx("span", { className: cn("h-1.5 w-1.5 shrink-0 rounded-full", isActive ? "bg-indigo-400 shadow-[0_0_10px] shadow-indigo-400/70" : "bg-slate-600"), "aria-hidden": true }), _jsx("span", { className: "truncate", children: n.name })] })) }), n.children.length > 0 ? _jsx(RouteTreeNav, { nodes: n.children, depth: depth + 1 }) : null] }, n.path))) }));
}
function ToolTreeNav({ nodes }) {
    return (_jsx("ul", { className: "flex flex-wrap items-center gap-2", children: nodes.map((t) => (_jsxs("li", { className: "inline-flex items-center gap-1.5", children: [t.path ? (_jsxs(NavLink, { to: t.path, className: ({ isActive }) => cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors", isActive
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                        : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"), children: [t.icon, t.name] })) : (_jsxs("span", { className: "inline-flex items-center gap-1.5 rounded-full bg-zinc-50 px-3 py-1.5 text-sm text-zinc-600 ring-1 ring-inset ring-zinc-200/80", children: [t.icon, t.name] })), t.children.length > 0 ? (_jsx("span", { className: "ml-1", children: _jsx(ToolTreeNav, { nodes: t.children }) })) : null] }, t.id))) }));
}
/** 内置侧栏 / 工具栏 / 路由直通；宿主或插件可后续再次 `define*` 覆盖。 */
export function installDefaultPageManagerChrome() {
    app.defineSidebar(({ routes }) => (_jsxs("div", { className: "px-2 pb-4 pt-1", children: [_jsx("div", { className: "mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500", children: "\u83DC\u5355" }), _jsx(RouteTreeNav, { nodes: routes })] })));
    app.defineToolbar(({ tools }) => (_jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx("span", { className: "text-[11px] font-semibold uppercase tracking-wider text-zinc-400", children: "\u5DE5\u5177" }), _jsx(ToolTreeNav, { nodes: tools })] })));
    app.defineRouter((route) => route.element);
}
//# sourceMappingURL=defaultChrome.js.map