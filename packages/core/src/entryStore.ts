import type { PageManagerEntry } from "@page-manager/types";

export type EntryStore = {
  add(entry: PageManagerEntry): void;
  list(): PageManagerEntry[];
};

export function createInMemoryEntryStore(): EntryStore {
  const entries: PageManagerEntry[] = [];
  return {
    add(entry) {
      entries.push(entry);
    },
    list() {
      return [...entries];
    }
  };
}
