import * as React from "react";
import { NavLink } from "react-router-dom";
import { cn } from "@page-manager/core";
import { app } from "../page-manager-app/pageManagerApp";
import type { RouteTreeNode, ToolTreeNode } from "../page-manager-app/trees";

function RouteTreeNav({ nodes, depth = 0 }: { nodes: RouteTreeNode[]; depth?: number }) {
  return (
    <ul className={cn("space-y-0.5", depth > 0 && "mt-1 border-l border-white/10 pl-3")}>
      {nodes.map((n) => (
        <li key={n.path}>
          <NavLink
            to={n.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-white/10 text-white shadow-inner shadow-black/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full",
                    isActive ? "bg-indigo-400 shadow-[0_0_10px] shadow-indigo-400/70" : "bg-slate-600"
                  )}
                  aria-hidden
                />
                <span className="truncate">{n.name}</span>
              </>
            )}
          </NavLink>
          {n.children.length > 0 ? <RouteTreeNav nodes={n.children} depth={depth + 1} /> : null}
        </li>
      ))}
    </ul>
  );
}

function ToolTreeNav({ nodes }: { nodes: ToolTreeNode[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-2">
      {nodes.map((t) => (
        <li key={t.id} className="inline-flex items-center gap-1.5">
          {t.path ? (
            <NavLink
              to={t.path}
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                )
              }
            >
              {t.icon}
              {t.name}
            </NavLink>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-50 px-3 py-1.5 text-sm text-zinc-600 ring-1 ring-inset ring-zinc-200/80">
              {t.icon}
              {t.name}
            </span>
          )}
          {t.children.length > 0 ? (
            <span className="ml-1">
              <ToolTreeNav nodes={t.children} />
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** 内置侧栏 / 工具栏 / 路由直通；宿主或插件可后续再次 `define*` 覆盖。 */
export function installDefaultPageManagerChrome(): void {
  app.defineSidebar(({ routes }) => (
    <div className="px-2 pb-4 pt-1">
      <div className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">菜单</div>
      <RouteTreeNav nodes={routes} />
    </div>
  ));

  app.defineToolbar(({ tools }) => (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">工具</span>
      <ToolTreeNav nodes={tools} />
    </div>
  ));

  app.defineRouter((route) => route.element);
}
