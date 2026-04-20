import type Koa from "koa";
import type { PageManagerUser } from "@page-manager/types";
/** 无 `ctx.state.user` 时用匿名用户（`*` 权限）；宿主鉴权可自写中间件注入 `ctx.state.user`。 */
export declare function effectiveUser(ctx: Koa.Context): PageManagerUser;
export declare function hasPermission(user: PageManagerUser, permission: string): boolean;
//# sourceMappingURL=requestUser.d.ts.map