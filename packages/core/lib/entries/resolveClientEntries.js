import * as path from "node:path";
import { isBareSpecifier } from "../node/packageResolve.js";
export function chooseModule(spec, runtime) {
    if (!spec)
        throw new Error("module is required for legacy entries");
    if (typeof spec === "string")
        return spec;
    if (runtime === "development")
        return spec.dev;
    return spec.prod ?? spec.dev;
}
export function chooseProdModule(spec) {
    if (!spec)
        throw new Error("module is required");
    return chooseModule(spec, "production");
}
export function chooseFsPath(paths, runtime) {
    return runtime === "development" ? paths.development : paths.production;
}
export function isLikelyPrebuiltJs(abs) {
    const ext = path.extname(abs).toLowerCase();
    return ext === ".mjs" || ext === ".js";
}
export function rewriteEntriesForClient(options) {
    const { entries, serverEnv, basePath } = options;
    return entries.map((e) => {
        const { serverPaths: _serverPaths, ...eForClient } = e;
        if (e.paths) {
            let resolvedModule;
            if (serverEnv === "development") {
                resolvedModule = `${basePath}/@dev/${e.id}.mjs`;
            }
            else {
                resolvedModule = `${basePath}/@assets/${e.id}.mjs`;
            }
            const out = {
                ...eForClient,
                packageEntry: undefined,
                resolvedModule
            };
            return out;
        }
        const chosen = chooseModule(e.module, serverEnv);
        const prodChosen = chooseProdModule(e.module);
        let resolvedModule = chosen;
        if (serverEnv === "production" && isBareSpecifier(resolvedModule)) {
            resolvedModule = `${basePath}/@assets/${e.id}.mjs`;
        }
        const out = {
            ...eForClient,
            packageEntry: e.packageEntry ?? (isBareSpecifier(prodChosen) ? prodChosen : undefined),
            resolvedModule
        };
        return out;
    });
}
//# sourceMappingURL=resolveClientEntries.js.map