import type { DayLog } from '../types/dinbhar';

const DB_NAME = 'dinbhar_idb';
const DB_VERSION = 1;
const STORE_HISTORY = 'history';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        db.createObjectStore(STORE_HISTORY);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDaysToIdb(days: Record<string, DayLog>): Promise<void> {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE_HISTORY, 'readwrite');
    const store = tx.objectStore(STORE_HISTORY);
    store.put(days, 'all_days');
    await new Promise<void>((res, rej) => {
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  } catch {
    // Fallback gracefully if IndexedDB is blocked
  }
}

export async function loadDaysFromIdb(): Promise<Record<string, DayLog> | null> {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE_HISTORY, 'readonly');
    const store = tx.objectStore(STORE_HISTORY);
    const req = store.get('all_days');
    const result = await new Promise<Record<string, DayLog> | null>((res, rej) => {
      req.onsuccess = () => res((req.result as Record<string, DayLog>) ?? null);
      req.onerror = () => rej(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}
