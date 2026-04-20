import type Koa from "koa";
/** 经反向代理时用 `x-forwarded-*` 还原浏览器地址栏上的公网 origin，用于插件内绝对 import URL。 */
export declare function effectivePublicOrigin(ctx: Koa.Context): string;
//# sourceMappingURL=publicOrigin.d.ts.map