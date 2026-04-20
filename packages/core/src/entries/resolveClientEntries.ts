import type { PageManagerClientEntry, PageManagerEntry, RuntimeEnv } from "@page-manager/types";
import * as path from "node:path";
import { isBareSpecifier } from "../node/packageResolve.js";

export function chooseModule(spec: PageManagerEntry["module"], runtime: RuntimeEnv) {
  if (!spec) throw new Error("module is required for legacy entries");
  if (typeof spec === "string") return spec;
  if (runtime === "development") return spec.dev;
  return spec.prod ?? spec.dev;
}

export function chooseProdModule(spec: PageManagerEntry["module"]) {
  if (!spec) throw new Error("module is required");
  return chooseModule(spec, "production");
}

export function chooseFsPath(paths: NonNullable<PageManagerEntry["paths"]>, runtime: RuntimeEnv) {
  return runtime === "development" ? paths.development : paths.production;
}

export function isLikelyPrebuiltJs(abs: string) {
  const ext = path.extname(abs).toLowerCase();
  return ext === ".mjs" || ext === ".js";
}

export function rewriteEntriesForClient(options: {
  entries: PageManagerEntry[];
  serverEnv: RuntimeEnv;
  basePath: string;
}): PageManagerClientEntry[] {
  const { entries, serverEnv, basePath } = options;

  return entries.map((e) => {
    const { serverPaths: _serverPaths, ...eForClient } = e;
    if (e.paths) {
      let resolvedModule: string;
      if (serverEnv === "development") {
        resolvedModule = `${basePath}/@dev/${e.id}.mjs`;
      } else {
        resolvedModule = `${basePath}/@assets/${e.id}.mjs`;
      }
      const out: PageManagerClientEntry = {
        ...eForClient,
        packageEntry: undefined,
        resolvedModule
      };
      return out;
    }

    const chosen = chooseModule(e.module!, serverEnv);
    const prodChosen = chooseProdModule(e.module!);
    let resolvedModule = chosen;

    if (serverEnv === "production" && isBareSpecifier(resolvedModule)) {
      resolvedModule = `${basePath}/@assets/${e.id}.mjs`;
    }

    const out: PageManagerClientEntry = {
      ...eForClient,
      packageEntry: e.packageEntry ?? (isBareSpecifier(prodChosen) ? prodChosen : undefined),
      resolvedModule
    };
    return out;
  });
}
