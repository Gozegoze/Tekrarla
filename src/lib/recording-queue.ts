// Recordings waiting to be sent, kept on the device (IndexedDB) so none is ever lost.

export type PendingRecording = {
  /** One waiting take per contributor and card. */
  key: string;
  cardId: string;
  name: string;
  bytes: ArrayBuffer;
  type: string;
  /** Why the last attempt to send it failed, kept for diagnosis. */
  lastError?: string;
};

export function pendingKey(name: string, cardId: string): string {
  return `${name}\n${cardId}`;
}

const DB = "tekrarla-recorder";
const OLD_STORE = "pending";
const STORE = "pending-by-person";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      const store = db.createObjectStore(STORE, { keyPath: "key" });
      // Takes kept by the first version of the page (one per card) move over, none is lost.
      if (db.objectStoreNames.contains(OLD_STORE) && request.transaction) {
        const old = request.transaction.objectStore(OLD_STORE).getAll();
        old.onsuccess = () => {
          for (const item of old.result as Omit<PendingRecording, "key">[]) {
            store.put({ ...item, key: pendingKey(item.name, item.cardId) });
          }
          db.deleteObjectStore(OLD_STORE);
        };
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("storage"));
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error ?? new Error("storage"));
      tx.onabort = () => reject(tx.error ?? new Error("storage"));
    });
  } finally {
    db.close();
  }
}

export function putPending(item: PendingRecording): Promise<unknown> {
  return run("readwrite", (store) => store.put(item));
}
export function allPending(): Promise<PendingRecording[]> {
  return run<PendingRecording[]>("readonly", (store) => store.getAll());
}
export function removePending(key: string): Promise<unknown> {
  return run("readwrite", (store) => store.delete(key));
}
