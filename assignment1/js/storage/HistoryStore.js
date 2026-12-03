class HistoryStore {
  constructor() {
    this.key = "country-explorer-recent";
    this.names = [];
    try {
      const stored = JSON.parse(localStorage.getItem(this.key));
      if (Array.isArray(stored)) {
        this.names = stored.filter((name) => typeof name === "string").slice(0, 5);
      }
    } catch {
      // Search remains available when browser storage is disabled.
    }
  }

  getAll() {
    return this.names.slice();
  }

  add(name) {
    this.names = [name, ...this.names.filter((entry) =>
      entry.toLowerCase() !== name.toLowerCase())].slice(0, 5);
    this.save();
  }

  clear() {
    this.names = [];
    this.save();
  }

  save() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.names));
    } catch {
      // Keep the recent list in memory for this page.
    }
  }
}
