// FILE: src/utils/storageHelpers.ts

export const saveToLocal = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving to localStorage [${key}]:`, error);
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      alert("Storage full! Please export your data and clear some space.");
    }
  }
};

export const loadFromLocal = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error loading from localStorage [${key}]:`, error);
    return defaultValue;
  }
};
