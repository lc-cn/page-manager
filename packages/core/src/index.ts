
export type {
  PageManagerAuthAdapter,
  PageManagerClientEntry,
  PageManagerEntry,
  PageManagerFileAddEntryInput,
  RuntimeEnv
} from "@page-manager/types";

export type {
  PageManagerClientHostOverride,
  PageManagerServerOptions,
  PageManagerServerRouteContext,
  PageManagerServerRouteRegistrar,
  PluginServerRegister,
  PluginServerRegisterHostApi
} from "./pageManagerServerOptions.js";
export { rewriteEntriesForClient } from "./entries/resolveClientEntries.js";
export { serverRuntimeEnv } from "./runtime/env.js";
export type {
  PageManagerClientHostAttachOptions,
  PageManagerClientHostAttachment,
  PageManagerStartOptions
} from "./startHost.js";
export { attachPageManagerClientHost } from "./startHost.js";

export type { EntryStore } from "./entryStore.js";
export { createInMemoryEntryStore } from "./entryStore.js";

export {
  PageManager,
  createPageManagerRouter,
  mountPageManagerRouter,
  type PageManagerAppStartOptions,
  type PageManagerPlugin
} from "./pageManager.js";

export type { PageManagerCallbackHost } from "./startHost.js";
