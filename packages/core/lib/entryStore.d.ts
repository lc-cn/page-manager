import type { PageManagerEntry } from "@page-manager/types";
export type EntryStore = {
    add(entry: PageManagerEntry): void;
    list(): PageManagerEntry[];
};
export declare function createInMemoryEntryStore(): EntryStore;
//# sourceMappingURL=entryStore.d.ts.map