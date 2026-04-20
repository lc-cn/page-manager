export function createInMemoryEntryStore() {
    const entries = [];
    return {
        add(entry) {
            entries.push(entry);
        },
        list() {
            return [...entries];
        }
    };
}
//# sourceMappingURL=entryStore.js.map