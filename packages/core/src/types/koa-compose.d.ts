declare module "koa-compose" {
  import type { Context, Middleware, Next } from "koa";
  function compose(middleware: Middleware<Context, Next>[]): Middleware<Context, Next>;
  export default compose;
}
