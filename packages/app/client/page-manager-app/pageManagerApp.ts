import * as React from "react";
import { buildRouteTree, buildToolTree, type InternalToolRecord, type PageManagerRouteRecord } from "./trees";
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

type SidebarRenderer = (options: { routes: RouteTreeNode[] }) => React.ReactNode;
type ToolbarRenderer = (options: { tools: ToolTreeNode[] }) => React.ReactNode;
/** 宿主决定每条 `app` 路由如何渲染（鉴权、布局包装等）；未调用时等价于 `(r) => r.element`。 */
export type PageManagerRouteRenderer = (route: PageManagerRouteRecord) => React.ReactNode;

const listeners = new Set<() => void>();
let version = 0;

function bump() {
  version++;
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getVersion() {
  return version;
}

let routes: PageManagerRouteRecord[] = [];
let tools: InternalToolRecord[] = [];
let sidebarRenderer: SidebarRenderer | null = null;
let toolbarRenderer: ToolbarRenderer | null = null;
let routeRenderer: PageManagerRouteRenderer | null = null;

function slugId(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "tool";
}

function renderRouteElement(route: PageManagerRouteRecord): React.ReactNode {
  if (routeRenderer) return routeRenderer(route);
  return route.element;
}

function createPageManagerApp() {
  return {
    subscribe,
    getVersion,

    defineSidebar(render: SidebarRenderer) {
      sidebarRenderer = render;
      bump();
    },

    /** 与 `defineSidebar` 对称；亦提供 `toolbar` 别名以贴近口语。 */
    defineToolbar(render: ToolbarRenderer) {
      toolbarRenderer = render;
      bump();
    },

    toolbar(render: ToolbarRenderer) {
      toolbarRenderer = render;
      bump();
    },

    /**
     * 每条 `addRoute` 在 `<Route element={…} />` 中的呈现方式。
     * 未设置时等价于 `(r) => r.element`；鉴权、布局包装等由插件或宿主自行实现。
     */
    defineRouter(render: PageManagerRouteRenderer) {
      routeRenderer = render;
      bump();
    },

    addRoute(input: AddRouteInput) {
      const next = routes.filter((r) => r.path !== input.path);
      next.push({
        path: input.path,
        name: input.name,
        element: input.element,
        parent: input.parent ?? null,
        requiredPermissions: input.requiredPermissions,
        requiredRoles: input.requiredRoles
      });
      routes = next;
      bump();
    },

    /** @returns 工具 id，供后续 `parent` 引用 */
    addTool(input: AddToolInput): string {
      const id = input.id ?? `${slugId(input.name)}-${Math.random().toString(36).slice(2, 8)}`;
      if (tools.some((t) => t.id === id)) {
        throw new Error(`[page-manager] addTool: id 已存在: ${id}`);
      }
      tools = [...tools, { id, name: input.name, icon: input.icon, parent: input.parent ?? null, path: input.path }];
      bump();
      return id;
    },

    getRouteTree(): RouteTreeNode[] {
      return buildRouteTree(routes);
    },

    getToolTree(): ToolTreeNode[] {
      return buildToolTree(tools);
    },

    _getRoutes(): readonly PageManagerRouteRecord[] {
      return routes;
    },

    _getSidebarRenderer(): SidebarRenderer | null {
      return sidebarRenderer;
    },

    _getToolbarRenderer(): ToolbarRenderer | null {
      return toolbarRenderer;
    },

    _renderRouteElement(route: PageManagerRouteRecord): React.ReactNode {
      return renderRouteElement(route);
    }
  };
}

export type PageManagerApp = ReturnType<typeof createPageManagerApp>;

export const app = createPageManagerApp();
