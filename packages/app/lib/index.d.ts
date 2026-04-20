export { loadPageManagerEntries, fetchPageManagerEntries, registerPageManagerPluginsFromEntries, type PageManagerEntriesResponse, type FetchPageManagerEntriesOptions } from "./bootstrap/loadPageManagerEntries";
export { installDefaultPageManagerChrome } from "./host/defaultChrome";
export { PageManagerWebHost } from "./host/PageManagerWebHost";
export { PageManagerView } from "./page-manager-app/PageManagerView";
export { usePageManagerRouteElements } from "./page-manager-app/PageManagerRoutes";
export { app, type PageManagerApp, type AddRouteInput, type AddToolInput, type PageManagerRouteRenderer } from "./page-manager-app/pageManagerApp";
export type { RouteTreeNode, ToolTreeNode, PageManagerRouteRecord } from "./page-manager-app/trees";
export { DashboardPage, AccessDeniedPage, NotFoundPage } from "./builtin";
import { app } from "./page-manager-app/pageManagerApp";
export default app;
//# sourceMappingURL=index.d.ts.map