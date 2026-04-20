/**
 * 跨文档加载 ESM 时：`localhost` / `127.0.0.1` 不同源需 ACAO；COEP/CORP 场景需 CORP。
 */
export function setCrossOriginModuleHeaders(ctx) {
    const requestOrigin = ctx.get("origin");
    if (requestOrigin) {
        ctx.set("Access-Control-Allow-Origin", requestOrigin);
        ctx.vary("Origin");
    }
    else {
        ctx.set("Access-Control-Allow-Origin", "*");
    }
    ctx.set("Cross-Origin-Resource-Policy", "cross-origin");
}
//# sourceMappingURL=esmScriptHeaders.js.map