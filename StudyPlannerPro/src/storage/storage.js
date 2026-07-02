// ─────────────────────────────────────────────────────────────
// storage.js
// A thin wrapper around AsyncStorage.
//
// WHY a wrapper?
//   AsyncStorage stores only strings, so we JSON.stringify on
//   write and JSON.parse on read.  All error handling lives here
//   so every other file can call storage functions without
//   try/catch boilerplate.
//
// Every function is async and returns null on failure.
// ─────────────────────────────────────────────────────────────

import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Generic read/write ────────────────────────────────────────

/**
 * Save any JS value under `key`.
 * The value is serialised to JSON automatically.
 */
export const saveData = async (key, value) => {
  try {
    const json = JSON.stringify(value);
    await AsyncStorage.setItem(key, json);
    return true;
  } catch (error) {
    console.error(`[Storage] saveData(${key}) error:`, error);
    return false;
  }
};

/**
 * Load data stored under `key`.
 * Returns the parsed JS value, or `defaultValue` if nothing is stored.
 */
export const loadData = async (key, defaultValue = null) => {
  try {
    const json = await AsyncStorage.getItem(key);
    if (json === null) return defaultValue;
    return JSON.parse(json);
  } catch (error) {
    console.error(`[Storage] loadData(${key}) error:`, error);
    return defaultValue;
  }
};

/**
 * Remove the value stored under `key`.
 */
export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`[Storage] removeData(${key}) error:`, error);
    return false;
  }
};

/**
 * Wipe every key in the app (used on logout / reset).
 * Accepts an optional array of keys; wipes all keys if omitted.
 */
export const clearAllData = async (keys = []) => {
  try {
    if (keys.length > 0) {
      await AsyncStorage.multiRemove(keys);
    } else {
      await AsyncStorage.clear();
    }
    return true;
  } catch (error) {
    console.error('[Storage] clearAllData error:', error);
    return false;
  }
};

// ── Array helpers (common pattern: load → mutate → save) ─────

/**
 * Add an item to an array stored under `key`.
 */
export const addItem = async (key, item) => {
  const existing = await loadData(key, []);
  const updated = [...existing, item];
  await saveData(key, updated);
  return updated;
};

/**
 * Update one item in an array by its `id` field.
 */
export const updateItem = async (key, updatedItem) => {
  const existing = await loadData(key, []);
  const updated = existing.map((item) =>
    item.id === updatedItem.id ? updatedItem : item
  );
  await saveData(key, updated);
  return updated;
};

/**
 * Delete one item from an array by its `id` field.
 */
export const deleteItem = async (key, id) => {
  const existing = await loadData(key, []);
  const updated = existing.filter((item) => item.id !== id);
  await saveData(key, updated);
  return updated;
};
