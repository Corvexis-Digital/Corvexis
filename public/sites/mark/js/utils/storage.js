// ============================================
// mARK LocalStorage Abstraction
// ============================================

const STORAGE_PREFIX = 'mark_';

export const storage = {
  /**
   * Get item from localStorage (parsed from JSON)
   */
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(STORAGE_PREFIX + key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  /**
   * Set item in localStorage (serialized to JSON)
   */
  set(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      console.warn(`Failed to save ${key} to localStorage`);
      return false;
    }
  },

  /**
   * Remove item from localStorage
   */
  remove(key) {
    localStorage.removeItem(STORAGE_PREFIX + key);
  },

  /**
   * Get all items with the mARK prefix
   */
  getAll() {
    const items = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(STORAGE_PREFIX)) {
        items[key.replace(STORAGE_PREFIX, '')] = this.get(key.replace(STORAGE_PREFIX, ''));
      }
    }
    return items;
  },

  /**
   * Clear all mARK data from localStorage
   */
  clear() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(STORAGE_PREFIX)) {
        keys.push(key);
      }
    }
    keys.forEach(key => localStorage.removeItem(key));
  },

  /**
   * Initialize default data if not already stored
   */
  initDefaults(key, defaultData) {
    if (!this.get(key)) {
      this.set(key, defaultData);
    }
    return this.get(key);
  }
};

export default storage;
