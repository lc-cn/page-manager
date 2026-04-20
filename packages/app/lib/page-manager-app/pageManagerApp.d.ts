import * as React from "react";
import { type PageManagerRouteRecord } from "./trees";
import type { RouteTreeNode, ToolTreeNode } from "./trees";
export type { RouteTreeNode, ToolTreeNode, PageManagerRouteRecord } from "./trees";
export type AddRouteInput = {
    path: string;
    name: string;
    element: React.ReactNode;
    parent?: string | null;
    requiredPermissions?: string[];
    requiredRoles?: string[];
};
export type AddToolInput = {
    /** 省略时自动生成，供 `parent` 引用 */
    id?: string;
    name: string;
    icon?: React.ReactNode;
    /** 父工具的 `id` */
    parent?: string | null;
    /** 可选：在工具栏渲染为指向该路径的链接 */
    path?: string;
};
type SidebarRenderer = (options: {
    routes: RouteTreeNode[];
}) => React.ReactNode;
type ToolbarRenderer = (options: {
    tools: ToolTreeNode[];
}) => React.ReactNode;
/** 宿主决定每条 `app` 路由如何渲染（鉴权、布局包装等）；未调用时等价于 `(r) => r.element`。 */
export type PageManagerRouteRenderer = (route: PageManagerRouteRecord) => React.ReactNode;
declare function subscribe(listener: () => void): () => boolean;
declare function getVersion(): number;
declare function createPageManagerApp(): {
    subscribe: typeof subscribe;
    getVersion: typeof getVersion;
    defineSidebar(render: SidebarRenderer): void;
    /** 与 `defineSidebar` 对称；亦提供 `toolbar` 别名以贴近口语。 */
    defineToolbar(render: ToolbarRenderer): void;
    toolbar(render: ToolbarRenderer): void;
    /**
     * 每条 `addRoute` 在 `<Route element={…} />` 中的呈现方式。
     * 未设置时等价于 `(r) => r.element`；鉴权、布局包装等由插件或宿主自行实现。
     */
    defineRouter(render: PageManagerRouteRenderer): void;
    addRoute(input: AddRouteInput): void;
    /** @returns 工具 id，供后续 `parent` 引用 */
    addTool(input: AddToolInput): string;
    getRouteTree(): RouteTreeNode[];
    getToolTree(): ToolTreeNode[];
    _getRoutes(): readonly PageManagerRouteRecord[];
    _getSidebarRenderer(): SidebarRenderer | null;
    _getToolbarRenderer(): ToolbarRenderer | null;
    _renderRouteElement(route: PageManagerRouteRecord): React.ReactNode;
};
export type PageManagerApp = ReturnType<typeof createPageManagerApp>;
export declare const app: {
    subscribe: typeof subscribe;
    getVersion: typeof getVersion;
    defineSidebar(render: SidebarRenderer): void;
    /** 与 `defineSidebar` 对称；亦提供 `toolbar` 别名以贴近口语。 */
    defineToolbar(render: ToolbarRenderer): void;
    toolbar(render: ToolbarRenderer): void;
    /**
     * 每条 `addRoute` 在 `<Route element={…} />` 中的呈现方式。
     * 未设置时等价于 `(r) => r.element`；鉴权、布局包装等由插件或宿主自行实现。
     */
    defineRouter(render: PageManagerRouteRenderer): void;
    addRoute(input: AddRouteInput): void;
    /** @returns 工具 id，供后续 `parent` 引用 */
    addTool(input: AddToolInput): string;
    getRouteTree(): RouteTreeNode[];
    getToolTree(): ToolTreeNode[];
    _getRoutes(): readonly PageManagerRouteRecord[];
    _getSidebarRenderer(): SidebarRenderer | null;
    _getToolbarRenderer(): ToolbarRenderer | null;
    _renderRouteElement(route: PageManagerRouteRecord): React.ReactNode;
};
//# sourceMappingURL=pageManagerApp.d.ts.map