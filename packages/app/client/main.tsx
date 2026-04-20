import * as React from "react";
import * as ReactJsxDevRuntime from "react/jsx-dev-runtime";
import * as ReactJsxRuntime from "react/jsx-runtime";
import * as ReactDOM from "react-dom/client";
import { PAGE_MANAGER_HOST_REACT_NAMESPACE_KEY } from "@page-manager/types";
import { BrowserRouter } from "react-router-dom";
import { PageManagerWebHost } from "./host/PageManagerWebHost";
import "./styles/pm-host.css";

/** 供 `/page-manager/esm/...react.mjs` 与动态插件中的 `@page-manager/core`（browser）与壳层共享同一套 React dispatcher。 */
const pageManagerHostReactNamespace = Object.assign(Object.create(null), React, ReactJsxRuntime, ReactJsxDevRuntime);
(globalThis as Record<string, unknown>)[PAGE_MANAGER_HOST_REACT_NAMESPACE_KEY] = pageManagerHostReactNamespace;

const shell = (
  <BrowserRouter>
    <PageManagerWebHost />
  </BrowserRouter>
);

ReactDOM.createRoot(document.getElementById("root")!).render(
  import.meta.env?.MODE === "development" ? <React.StrictMode>{shell}</React.StrictMode> : shell
);
