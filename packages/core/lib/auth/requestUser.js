const ANONYMOUS_USER = {
    id: "anonymous",
    name: "Anonymous",
    permissions: ["*"]
};
/** 无 `ctx.state.user` 时用匿名用户（`*` 权限）；宿主鉴权可自写中间件注入 `ctx.state.user`。 */
export function effectiveUser(ctx) {
    const u = ctx.state.user;
    if (u && typeof u === "object" && typeof u.id === "string" && Array.isArray(u.permissions)) {
        return u;
    }
    return ANONYMOUS_USER;
}
export function hasPermission(user, permission) {
    if (user.permissions.includes("*"))
        return true;
    return user.permissions.includes(permission);
}
//# sourceMappingURL=requestUser.js.map