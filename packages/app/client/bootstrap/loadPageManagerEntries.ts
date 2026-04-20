import * as React from "react";
import { configurePageManager } from "@page-manager/core";
import type { PageManagerClientEntry, PageManagerPluginRegister, PluginRegisterHostApi } from "@page-manager/types";
import { DEFAULT_PAGE_MANAGER_BASE_PATH } from "@page-manager/types";
import { app } from "../page-manager-app/pageManagerApp";

/** `/entries` JSON 体（与 Koa `PageManager` 约定一致）。 */
export type PageManagerEntriesResponse = {
  entries: PageManagerClientEntry[];
  runtimeEnvHint: "development" | "production" | null;
};

export type FetchPageManagerEntriesOptions = {
  /**
   * 插件清单接口：绝对 URL，或与当前页同源的路径片段。
   * 默认 `${DEFAULT_PAGE_MANAGER_BASE_PATH}/entries`（须与服务端 `basePath` 一致）。
   */
  entriesUrl?: string;
  signal?: AbortSignal;
};

const defaultHostRegisterApi: PluginRegisterHostApi = {
  React,
  addRoute: app.addRoute.bind(app),
  addTool: app.addTool.bind(app)
};

function resolveRequestUrl(pathOrUrl: string): string {
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  if (typeof window === "undefined") return pathOrUrl;
  return new URL(pathOrUrl, window.location.origin).href;
}

/**
 * 请求服务端 `/entries`，返回当前用户可见的插件浏览器入口列表（含 `resolvedModule`）。
 * 不负责 `import`；与 `registerPageManagerPluginsFromEntries` 组合可自定义加载策略。
 */
export async function fetchPageManagerEntries(
  options?: FetchPageManagerEntriesOptions
): Promise<PageManagerEntriesResponse> {
  const pathOrUrl = options?.entriesUrl ?? `${DEFAULT_PAGE_MANAGER_BASE_PATH}/entries`;
  const url = resolveRequestUrl(pathOrUrl);
  const res = await fetch(url, {
    credentials: "include",
    signal: options?.signal,
    ...(typeof Request !== "undefined" && "priority" in Request.prototype ? { priority: "high" as const } : {})
  } as RequestInit);
  if (!res.ok) throw new Error(`load entries failed: ${res.status}`);
  return (await res.json()) as PageManagerEntriesResponse;
}

function getRegisterFn(mod: Record<string, unknown> | null | undefined): PageManagerPluginRegister | null {
  if (!mod) return null;
  const r = mod["register"];
  if (typeof r === "function") return r as PageManagerPluginRegister;
  const d = mod["default"] as Record<string, unknown> | undefined;
  if (d && typeof d["register"] === "function") return d["register"] as PageManagerPluginRegister;
  return null;
}

function resolvePluginImportUrl(resolvedModule: string): string {
  if (resolvedModule.startsWith("http://") || resolvedModule.startsWith("https://")) {
    return resolvedModule;
  }
  if (typeof window === "undefined") return resolvedModule;
  return new URL(resolvedModule, window.location.origin).href;
}

async function importEntryModule(entry: PageManagerClientEntry) {
  const specifier = resolvePluginImportUrl(entry.resolvedModule);
  return (await import(/* @vite-ignore */ specifier)) as Record<string, unknown>;
}

/**
 * 对每条 `resolvedModule` 动态 `import`，并调用导出的 `register(hostApi)`（或 `default.register`）。
 */
export async function registerPageManagerPluginsFromEntries(
  entries: PageManagerClientEntry[],
  hostApi: PluginRegisterHostApi = defaultHostRegisterApi
): Promise<void> {
  if (!entries.length) return;
  await Promise.all(
    entries.map(async (e) => {
      try {
        const mod = await importEntryModule(e);
        const register = getRegisterFn(mod);
        if (register) {
          await register(hostApi);
        } else {
          console.error(`[page-manager] entry "${e.id}" 模块无 register 导出，keys=`, mod && Object.keys(mod));
        }
      } catch (err) {
        console.error(`[page-manager] 加载插件 "${e.id}" 失败:`, err);
      }
    })
  );
}

/** 仅合并并发请求；完成后置空，便于 HMR / 严格模式二次挂载时重新拉 entries 与 register。 */
let entriesLoadInflight: Promise<void> | null = null;

/**
 * 壳程序默认编排：`configurePageManager` → `fetchPageManagerEntries` → `registerPageManagerPluginsFromEntries`。
 * 与 `PageManagerWebHost` 首屏逻辑一致。
 */
export function loadPageManagerEntries(options?: FetchPageManagerEntriesOptions): Promise<void> {
  if (entriesLoadInflight) return entriesLoadInflight;
  entriesLoadInflight = runLoadPageManagerEntries(options).finally(() => {
    entriesLoadInflight = null;
  });
  return entriesLoadInflight;
}

async function runLoadPageManagerEntries(options?: FetchPageManagerEntriesOptions) {
  configurePageManager({
    getRuntimeEnv: () => (import.meta.env?.MODE === "development" ? "development" : "production")
  });

  const data = await fetchPageManagerEntries(options);

  if (import.meta.env?.MODE !== "production") {
    console.debug(
      "[page-manager] /entries:",
      data.entries?.length ?? 0,
      "条",
      data.entries?.map((e) => ({ id: e.id, resolvedModule: e.resolvedModule }))
    );
  }

  if (!data.entries?.length) {
    if (import.meta.env?.MODE !== "production") {
      console.warn("[page-manager] /entries 返回空列表，请确认 Koa 已 PageManager.addEntry 且权限通过。");
    }
    return;
  }

  await registerPageManagerPluginsFromEntries(data.entries, defaultHostRegisterApi);
}
