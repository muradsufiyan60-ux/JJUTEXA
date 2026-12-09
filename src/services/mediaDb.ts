const DB_NAME = 'jjutexa_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media_blobs';
const IDB_PREFIX = 'idb://';

interface MediaRecord {
  id: string;
  name: string;
  type: string;
  blob: Blob;
  createdAt: string;
}

const urlCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export function isIndexedDbMediaRef(url?: string): boolean {
  return Boolean(url && url.startsWith(IDB_PREFIX));
}

export async function saveMediaFile(file: File): Promise<string> {
  const db = await openMediaDb();
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: MediaRecord = {
    id,
    name: file.name,
    type: file.type,
    blob: file,
    createdAt: new Date().toISOString(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to store media in IndexedDB.'));
  });

  const ref = `${IDB_PREFIX}${id}`;
  const objectUrl = URL.createObjectURL(file);
  urlCache.set(ref, objectUrl);
  return ref;
}

export async function resolveMediaUrl(ref?: string): Promise<string> {
  if (!ref) return '';
  if (!ref.startsWith(IDB_PREFIX)) return ref;

  const cached = urlCache.get(ref);
  if (cached) return cached;

  const id = ref.slice(IDB_PREFIX.length);
  const db = await openMediaDb();

  const record = await new Promise<MediaRecord | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result as MediaRecord | undefined);
    req.onerror = () => reject(req.error ?? new Error('Failed to read media from IndexedDB.'));
  });

  if (!record?.blob) return '';
  const objectUrl = URL.createObjectURL(record.blob);
  urlCache.set(ref, objectUrl);
  return objectUrl;
}

export async function deleteMediaFile(ref?: string): Promise<void> {
  if (!ref || !ref.startsWith(IDB_PREFIX)) return;
  const cached = urlCache.get(ref);
  if (cached) {
    URL.revokeObjectURL(cached);
    urlCache.delete(ref);
  }
  const id = ref.slice(IDB_PREFIX.length);
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore cleanup errors if DB is unavailable
  }
}

export async function clearAllMediaFiles(): Promise<void> {
  for (const url of urlCache.values()) {
    URL.revokeObjectURL(url);
  }
  urlCache.clear();
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore cleanup errors
  }
}
