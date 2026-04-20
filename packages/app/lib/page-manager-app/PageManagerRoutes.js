import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { Route } from "react-router-dom";
import { app } from "./pageManagerApp";
/**
 * 由 `app.addRoute` 注册的路由片段；**必须**作为 `<Route>` 的同级子节点插入，例如：
 * `<Routes><Route element={…} />{usePageManagerRouteElements()}<Route path="*" /></Routes>`。
 * 勿写成 `<PageManager… />` 自定义组件：React Router 6 要求 `Routes` 的直接子节点只能是 `Route` 或 `Fragment`。
 */
export function usePageManagerRouteElements() {
    const v = React.useSyncExternalStore(app.subscribe, app.getVersion, app.getVersion);
    void v;
    const routeRecords = app._getRoutes();
    return (_jsx(_Fragment, { children: routeRecords.map((r) => (_jsx(Route, { path: r.path, element: _jsx(_Fragment, { children: app._renderRouteElement(r) }) }, r.path))) }));
}
//# sourceMappingURL=PageManagerRoutes.js.map