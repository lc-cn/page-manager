import type { RuntimeEnv } from "@page-manager/types";

export function serverRuntimeEnv(): RuntimeEnv {
  return process.env.NODE_ENV === "production" ? "production" : "development";
}
