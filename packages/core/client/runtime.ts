import type { RuntimeEnv } from "@page-manager/types";

let getRuntimeEnvFn: (() => RuntimeEnv) | null = null;

export function configurePageManager(options: { getRuntimeEnv?: () => RuntimeEnv }) {
  getRuntimeEnvFn = options.getRuntimeEnv ?? null;
}

export function getRuntimeEnv(): RuntimeEnv {
  if (getRuntimeEnvFn) return getRuntimeEnvFn();

  const nodeEnv = (globalThis as any)?.process?.env?.NODE_ENV;
  if (nodeEnv === "development" || nodeEnv === "production") return nodeEnv;

  const mode = (import.meta as any)?.env?.MODE;
  if (mode === "development") return "development";
  if (mode === "production") return "production";

  return "production";
}

