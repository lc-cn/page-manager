import { existsSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
function hasReactInstall(dir) {
    return existsSync(path.join(dir, "node_modules", "react", "package.json"));
}
/**
 * 与 esbuild 解析 `react` 一致：必须落在安装了 peer 依赖的目录，不能单靠 `process.cwd()`。
 */
export function findDependencyResolveDirectory() {
    const walk = (start) => {
        let cur = path.resolve(start);
        for (let i = 0; i < 24; i++) {
            if (hasReactInstall(cur))
                return cur;
            const appWeb = path.join(cur, "apps", "web");
            if (hasReactInstall(appWeb))
                return appWeb;
            const parent = path.dirname(cur);
            if (parent === cur)
                break;
            cur = parent;
        }
        return null;
    };
    const fromCwd = walk(process.cwd());
    if (fromCwd)
        return fromCwd;
    try {
        const fromThis = walk(path.dirname(fileURLToPath(import.meta.url)));
        if (fromThis)
            return fromThis;
    }
    catch {
        // ignore
    }
    return process.cwd();
}
export function effectiveDependencyResolveDirectory(options) {
    return options.clientPackageRoot ?? findDependencyResolveDirectory();
}
//# sourceMappingURL=dependencyRoot.js.map