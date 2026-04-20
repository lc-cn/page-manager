export { loadPageManagerEntries, fetchPageManagerEntries, registerPageManagerPluginsFromEntries } from "./bootstrap/loadPageManagerEntries";
export { installDefaultPageManagerChrome } from "./host/defaultChrome";
export { PageManagerWebHost } from "./host/PageManagerWebHost";
export { PageManagerView } from "./page-manager-app/PageManagerView";
export { usePageManagerRouteElements } from "./page-manager-app/PageManagerRoutes";
export { app } from "./page-manager-app/pageManagerApp";
export { DashboardPage, AccessDeniedPage, NotFoundPage } from "./builtin";
import { app } from "./page-manager-app/pageManagerApp";
export default app;
//# sourceMappingURL=index.js.map