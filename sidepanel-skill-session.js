export function createSkillSessionStore(storage, key) {
  let queue = Promise.resolve();
  return {
    async read() {
      const value = (await storage.get(key))[key];
      return value && value.version === 1 && Array.isArray(value.steps) ? value : null;
    },
    write(value) {
      const snapshot = value ? { ...value, ...(value.draft && { draft: { ...value.draft, steps: undefined } }) } : null;
      queue = queue.catch(() => {}).then(() => snapshot ? storage.set({ [key]: { version: 1, ...snapshot, updatedAt: Date.now() } }) : storage.remove(key));
      return queue;
    }
  };
}
