const DB = "scholarship-keep";
const STORE = "workspace";
let generation = 0;
async function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(new Error("Local storage is unavailable."));
  });
}
export async function saveLocal(value: unknown) {
  const currentGeneration = generation;
  const db = await open();
  try {
    if (currentGeneration !== generation) return;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put({ version: 1, data: value }, "current");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(new Error("Could not save on this device."));
    });
  } finally {
    db.close();
  }
}
export async function restoreLocal(): Promise<unknown> {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).get("current");
      request.onsuccess = () =>
        resolve(request.result?.version === 1 ? request.result.data : null);
      request.onerror = () =>
        reject(new Error("Could not restore the saved workspace."));
    });
  } finally {
    db.close();
  }
}
export async function clearLocal() {
  generation++;
  const db = await open();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(new Error("Could not clear saved local data."));
    });
  } finally {
    db.close();
  }
}
