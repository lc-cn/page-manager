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
export declare function buildRouteTree(routes: readonly PageManagerRouteRecord[]): RouteTreeNode[];
export declare function buildToolTree(tools: readonly InternalToolRecord[]): ToolTreeNode[];
//# sourceMappingURL=trees.d.ts.map