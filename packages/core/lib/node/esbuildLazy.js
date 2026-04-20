let esbuildPromise = null;
/** 首次调用 `/esm` 或插件 dev 打包时才加载 esbuild，降低进程冷启动堆占用。 */
export function loadEsbuild() {
    if (!esbuildPromise) {
        esbuildPromise = import("esbuild");
    }
    return esbuildPromise;
}
//# sourceMappingURL=esbuildLazy.js.map