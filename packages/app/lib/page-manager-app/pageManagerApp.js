import { buildRouteTree, buildToolTree } from "./trees";
const listeners = new Set();
let version = 0;
function bump() {
    version++;
    for (const l of listeners)
        l();
}
function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}
function getVersion() {
    return version;
}
let routes = [];
let tools = [];
let sidebarRenderer = null;
let toolbarRenderer = null;
let routeRenderer = null;
function slugId(name) {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "tool";
}
function renderRouteElement(route) {
    if (routeRenderer)
        return routeRenderer(route);
    return route.element;
}
function createPageManagerApp() {
    return {
        subscribe,
        getVersion,
        defineSidebar(render) {
            sidebarRenderer = render;
            bump();
        },
        /** 与 `defineSidebar` 对称；亦提供 `toolbar` 别名以贴近口语。 */
        defineToolbar(render) {
            toolbarRenderer = render;
            bump();
        },
        toolbar(render) {
            toolbarRenderer = render;
            bump();
        },
        /**
         * 每条 `addRoute` 在 `<Route element={…} />` 中的呈现方式。
         * 未设置时等价于 `(r) => r.element`；鉴权、布局包装等由插件或宿主自行实现。
         */
        defineRouter(render) {
            routeRenderer = render;
            bump();
        },
        addRoute(input) {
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
        addTool(input) {
            const id = input.id ?? `${slugId(input.name)}-${Math.random().toString(36).slice(2, 8)}`;
            if (tools.some((t) => t.id === id)) {
                throw new Error(`[page-manager] addTool: id 已存在: ${id}`);
            }
            tools = [...tools, { id, name: input.name, icon: input.icon, parent: input.parent ?? null, path: input.path }];
            bump();
            return id;
        },
        getRouteTree() {
            return buildRouteTree(routes);
        },
        getToolTree() {
            return buildToolTree(tools);
        },
        _getRoutes() {
            return routes;
        },
        _getSidebarRenderer() {
            return sidebarRenderer;
        },
        _getToolbarRenderer() {
            return toolbarRenderer;
        },
        _renderRouteElement(route) {
            return renderRouteElement(route);
        }
    };
}
export const app = createPageManagerApp();
//# sourceMappingURL=pageManagerApp.js.map