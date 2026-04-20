export function buildRouteTree(routes) {
    const map = new Map();
    for (const r of routes) {
        map.set(r.path, {
            path: r.path,
            name: r.name,
            requiredPermissions: r.requiredPermissions,
            requiredRoles: r.requiredRoles,
            children: []
        });
    }
    const roots = [];
    for (const r of routes) {
        const n = map.get(r.path);
        if (r.parent && map.has(r.parent))
            map.get(r.parent).children.push(n);
        else
            roots.push(n);
    }
    return roots;
}
export function buildToolTree(tools) {
    const map = new Map();
    for (const t of tools) {
        map.set(t.id, { id: t.id, name: t.name, icon: t.icon, path: t.path, children: [] });
    }
    const roots = [];
    for (const t of tools) {
        const n = map.get(t.id);
        if (t.parent && map.has(t.parent))
            map.get(t.parent).children.push(n);
        else
            roots.push(n);
    }
    return roots;
}
//# sourceMappingURL=trees.js.map