import type { GuildWorkspace } from '../types/workspace';

export const DB_NAME = 'guildly-workspace-db';
export const DB_VERSION = 1;
const STORE_NAME = 'workspaces';

function ensureIndexedDb(): IDBFactory {
  if (typeof indexedDB === 'undefined') {
    throw new Error('IndexedDB is not available in this environment.');
  }
  return indexedDB;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = ensureIndexedDb().open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open local Guildly database.'));
  });
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const request = executor(store);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () =>
          reject(request.error ?? new Error('IndexedDB request failed.'));

        tx.oncomplete = () => db.close();
        tx.onerror = () => {
          db.close();
          reject(tx.error ?? new Error('IndexedDB transaction failed.'));
        };
      })
  );
}

export async function listWorkspaces(): Promise<GuildWorkspace[]> {
  const rows = await runTransaction<GuildWorkspace[]>('readonly', (store) => store.getAll());
  return [...rows].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function saveWorkspace(workspace: GuildWorkspace): Promise<GuildWorkspace> {
  const stamped: GuildWorkspace = {
    ...workspace,
    updatedAt: new Date().toISOString(),
  };
  await runTransaction<IDBValidKey>('readwrite', (store) => store.put(stamped));
  return stamped;
}

export async function deleteWorkspace(id: string): Promise<void> {
  await runTransaction<undefined>('readwrite', (store) => store.delete(id));
}

export async function replaceAllWorkspaces(workspaces: GuildWorkspace[]): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    for (const workspace of workspaces) {
      store.put(workspace);
    }
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to replace workspaces in IndexedDB.'));
    };
  });
}

export async function seedIfEmpty(createSample: () => GuildWorkspace): Promise<GuildWorkspace[]> {
  const existing = await listWorkspaces();
  if (existing.length > 0) {
    return existing;
  }
  const sample = createSample();
  await saveWorkspace(sample);
  return [sample];
}
