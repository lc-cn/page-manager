/** 经反向代理时用 `x-forwarded-*` 还原浏览器地址栏上的公网 origin，用于插件内绝对 import URL。 */
export function effectivePublicOrigin(ctx) {
    const direct = ctx.origin || `${ctx.protocol}://${ctx.host}`;
    const xfHost = (ctx.get("x-forwarded-host") || "")
        .split(",")
        .map((s) => s.trim())
        .find(Boolean);
    if (!xfHost)
        return direct;
    const rawProto = (ctx.get("x-forwarded-proto") || "")
        .split(",")
        .map((s) => s.trim())
        .find(Boolean);
    const proto = rawProto === "https" ? "https" : "http";
    return `${proto}://${xfHost}`;
}
//# sourceMappingURL=publicOrigin.js.map