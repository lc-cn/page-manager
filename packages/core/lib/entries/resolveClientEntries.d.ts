import type { PageManagerClientEntry, PageManagerEntry, RuntimeEnv } from "@page-manager/types";
export declare function chooseModule(spec: PageManagerEntry["module"], runtime: RuntimeEnv): string;
export declare function chooseProdModule(spec: PageManagerEntry["module"]): string;
export declare function chooseFsPath(paths: NonNullable<PageManagerEntry["paths"]>, runtime: RuntimeEnv): string;
export declare function isLikelyPrebuiltJs(abs: string): boolean;
export declare function rewriteEntriesForClient(options: {
    entries: PageManagerEntry[];
    serverEnv: RuntimeEnv;
    basePath: string;
}): PageManagerClientEntry[];
//# sourceMappingURL=resolveClientEntries.d.ts.map