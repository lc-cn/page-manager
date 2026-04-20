import type * as React from "react";

/** 路由元数据（如服务端条目权限）；包内不做鉴权，由插件或 `defineRouter` 自行处理。 */
export type RouteAccessMeta = {
  requiredPermissions?: string[];
  requiredRoles?: string[];
};

export type RouteTreeNode = {
  path: string;
  name: string;
  children: RouteTreeNode[];
} & RouteAccessMeta;

export type ToolTreeNode = {
  id: string;
  name: string;
  icon?: React.ReactNode;
  path?: string;
  children: ToolTreeNode[];
};

/** 单条注册路由（含 `element`），供 `app.defineRouter` 与侧栏建树使用。 */
export type PageManagerRouteRecord = {
  path: string;
  name: string;
  element: React.ReactNode;
  parent?: string | null;
} & RouteAccessMeta;

export type InternalToolRecord = {
  id: string;
  name: string;
  icon?: React.ReactNode;
  parent?: string | null;
  path?: string;
};

export function buildRouteTree(routes: readonly PageManagerRouteRecord[]): RouteTreeNode[] {
  const map = new Map<string, RouteTreeNode>();
  for (const r of routes) {
    map.set(r.path, {
      path: r.path,
      name: r.name,
      requiredPermissions: r.requiredPermissions,
      requiredRoles: r.requiredRoles,
      children: []
    });
  }
  const roots: RouteTreeNode[] = [];
  for (const r of routes) {
    const n = map.get(r.path)!;
    if (r.parent && map.has(r.parent)) map.get(r.parent)!.children.push(n);
    else roots.push(n);
  }
  return roots;
}

export function buildToolTree(tools: readonly InternalToolRecord[]): ToolTreeNode[] {
  const map = new Map<string, ToolTreeNode>();
  for (const t of tools) {
    map.set(t.id, { id: t.id, name: t.name, icon: t.icon, path: t.path, children: [] });
  }
  const roots: ToolTreeNode[] = [];
  for (const t of tools) {
    const n = map.get(t.id)!;
    if (t.parent && map.has(t.parent)) map.get(t.parent)!.children.push(n);
    else roots.push(n);
  }
  return roots;
}
