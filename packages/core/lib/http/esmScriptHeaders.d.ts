import type Koa from "koa";
/**
 * 跨文档加载 ESM 时：`localhost` / `127.0.0.1` 不同源需 ACAO；COEP/CORP 场景需 CORP。
 */
export declare function setCrossOriginModuleHeaders(ctx: Koa.Context): void;
//# sourceMappingURL=esmScriptHeaders.d.ts.map