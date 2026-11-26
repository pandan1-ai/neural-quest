/* Neural Quest — localStorage wrapper + JSON export/import.
   No backend exists for this project; all student progress/survey data
   lives in the browser and is moved between machines via JSON export/paste. */

const NQ_STORAGE_PREFIX = 'neuralquest:';

const NQStorage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(NQ_STORAGE_PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      console.warn('NQStorage.get failed for', key, e);
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(NQ_STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('NQStorage.set failed for', key, e);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(NQ_STORAGE_PREFIX + key);
    } catch (e) {
      console.warn('NQStorage.remove failed for', key, e);
    }
  },

  /** Collects everything Neural Quest has stored for this browser into one object. */
  exportAll() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const fullKey = localStorage.key(i);
        if (fullKey && fullKey.indexOf(NQ_STORAGE_PREFIX) === 0) {
          const shortKey = fullKey.slice(NQ_STORAGE_PREFIX.length);
          out[shortKey] = this.get(shortKey, null);
        }
      }
    } catch (e) {
      console.warn('NQStorage.exportAll failed', e);
    }
    return out;
  },

  /** Triggers a download of the given object as a named JSON file. */
  downloadJSON(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};
