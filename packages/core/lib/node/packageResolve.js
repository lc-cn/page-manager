import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import * as path from "node:path";
export function isBareSpecifier(spec) {
    return !(spec.startsWith(".") || spec.startsWith("/") || spec.startsWith("http://") || spec.startsWith("https://"));
}
function parseBarePackageSpecifier(specifier) {
    if (!isBareSpecifier(specifier))
        return null;
    if (specifier.startsWith("@")) {
        const rest = specifier.slice(1);
        const parts = rest.split("/").filter(Boolean);
        if (parts.length < 2) {
            return { packageName: specifier, subpath: "" };
        }
        const packageName = `@${parts[0]}/${parts[1]}`;
        const subpath = parts.slice(2).join("/");
        return { packageName, subpath };
    }
    const idx = specifier.indexOf("/");
    if (idx === -1)
        return { packageName: specifier, subpath: "" };
    return { packageName: specifier.slice(0, idx), subpath: specifier.slice(idx + 1) };
}
function resolveInstalledPackageDir(packageName) {
    const req = createRequire(path.join(process.cwd(), "package.json"));
    const direct = path.join(process.cwd(), "node_modules", ...packageName.split("/"));
    if (existsSync(path.join(direct, "package.json")))
        return direct;
    try {
        const entry = req.resolve(packageName);
        let cur = path.dirname(entry);
        for (let i = 0; i < 8; i++) {
            if (existsSync(path.join(cur, "package.json"))) {
                const pkg = JSON.parse(readFileSync(path.join(cur, "package.json"), "utf8"));
                if (pkg?.name === packageName)
                    return cur;
            }
            const parent = path.dirname(cur);
            if (parent === cur)
                break;
            cur = parent;
        }
    }
    catch {
        // ignore
    }
    throw new Error(`Cannot locate installed package directory for "${packageName}" from cwd=${process.cwd()}`);
}
function pickExportTarget(exportsField, subpath) {
    const exportKey = `./${subpath}`;
    if (!exportsField || typeof exportsField !== "object")
        return null;
    const field = exportsField;
    const v = field[exportKey];
    if (!v)
        return null;
    if (typeof v === "string")
        return v;
    if (typeof v === "object" && v) {
        const o = v;
        return (o.import ?? o.default ?? o.require);
    }
    return null;
}
/** 将 npm bare specifier 解析为磁盘上的入口文件（供服务端 esbuild 打包插件用）。 */
export function resolvePackageEntryFile(specifier) {
    const parsed = parseBarePackageSpecifier(specifier);
    if (!parsed) {
        throw new Error(`Unsupported module specifier for server bundler: "${specifier}"`);
    }
    const pkgRoot = resolveInstalledPackageDir(parsed.packageName);
    const manifest = JSON.parse(readFileSync(path.join(pkgRoot, "package.json"), "utf8"));
    const sub = parsed.subpath || "entry";
    const exportTarget = pickExportTarget(manifest.exports, sub);
    if (exportTarget) {
        const exportedFile = path.join(pkgRoot, exportTarget);
        if (existsSync(exportedFile))
            return exportedFile;
    }
    const candidates = [
        path.join(pkgRoot, "src", "entry.tsx"),
        path.join(pkgRoot, "src", "entry.ts"),
        path.join(pkgRoot, "src", `${sub}.tsx`),
        path.join(pkgRoot, "src", `${sub}.ts`)
    ];
    for (const c of candidates) {
        if (existsSync(c))
            return c;
    }
    throw new Error(`Cannot resolve package entry: "${specifier}" (pkgRoot=${pkgRoot})`);
}
//# sourceMappingURL=packageResolve.js.map