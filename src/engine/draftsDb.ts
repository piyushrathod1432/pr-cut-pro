import { DraftRecord, EditorProject } from '../types/editor';

const DB_NAME = 'vibecut-pro-db';
const DB_VERSION = 2;
const STORE_NAME = 'drafts';
const ASSETS_STORE = 'assets';
const SPLASH_PHOTO_KEY = 'sant-sevalal-splash-photo';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(ASSETS_STORE)) {
        db.createObjectStore(ASSETS_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
      };
      resolve(db);
    };
    req.onerror = () => reject(req.error || new Error('Failed to open drafts DB'));
  });
}

// Strip transient blob: URLs so restored drafts never hold dead object URLs across sessions
function sanitizeProjectForStorage(project: EditorProject): EditorProject {
  const copy = structuredClone(project);
  copy.videoClips = copy.videoClips.map((clip) => {
    if (clip.mediaUrl?.startsWith('blob:')) {
      return {
        ...clip,
        mediaUrl: undefined,
        sourceType: 'procedural',
        proceduralScene: clip.proceduralScene || 'kinetic',
      };
    }
    return clip;
  });
  copy.audioClips = copy.audioClips.map((aud) => {
    if (aud.mediaUrl?.startsWith('blob:')) {
      return {
        ...aud,
        mediaUrl: undefined,
        sourceType: 'procedural',
      };
    }
    return aud;
  });
  return copy;
}

export async function listDrafts(): Promise<DraftRecord[]> {
  try {
    const db = await openDb();
    return await new Promise<DraftRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as DraftRecord[]) || [];
        items.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function saveDraft(draft: DraftRecord): Promise<void> {
  try {
    const db = await openDb();
    const cleanDraft: DraftRecord = {
      id: draft.id,
      name: draft.name.trim() || 'Untitled Project',
      updatedAt: draft.updatedAt || Date.now(),
      project: sanitizeProjectForStorage(draft.project),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(cleanDraft);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    // Graceful no-op in restricted storage environments
  }
}

export async function renameDraft(id: string, name: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const existing = getReq.result as DraftRecord | undefined;
        if (existing) {
          store.put({
            ...existing,
            name: name.trim() || existing.name,
            updatedAt: Date.now(),
          });
        }
        resolve();
      };
      getReq.onerror = () => reject(getReq.error);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    // Ignore storage errors
  }
}

export async function deleteDraft(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    // Ignore storage errors
  }
}

export async function getSplashPhoto(): Promise<string | null> {
  try {
    const db = await openDb();
    return await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(ASSETS_STORE, 'readonly');
      const store = tx.objectStore(ASSETS_STORE);
      const req = store.get(SPLASH_PHOTO_KEY);
      req.onsuccess = () => {
        const res = req.result as { id: string; dataUrl?: string } | undefined;
        resolve(res?.dataUrl || null);
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function saveSplashPhoto(dataUrl: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ASSETS_STORE, 'readwrite');
      const store = tx.objectStore(ASSETS_STORE);
      const req = store.put({ id: SPLASH_PHOTO_KEY, dataUrl, updatedAt: Date.now() });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    // Ignore storage errors
  }
}

export async function clearSplashPhoto(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ASSETS_STORE, 'readwrite');
      const store = tx.objectStore(ASSETS_STORE);
      const req = store.delete(SPLASH_PHOTO_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    // Ignore storage errors
  }
}

