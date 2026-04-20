import type { PageManagerServerOptions } from "../pageManagerServerOptions.js";
/**
 * 与 esbuild 解析 `react` 一致：必须落在安装了 peer 依赖的目录，不能单靠 `process.cwd()`。
 */
export declare function findDependencyResolveDirectory(): string;
export declare function effectiveDependencyResolveDirectory(options: PageManagerServerOptions): string;
//# sourceMappingURL=dependencyRoot.d.ts.map