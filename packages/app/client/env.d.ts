/** 供宿主打包器（Farm/Vite 等）注入；纯 tsc 编译时字段可选。 */
interface ImportMeta {
  readonly env?: {
    readonly MODE?: string;
  };
}
