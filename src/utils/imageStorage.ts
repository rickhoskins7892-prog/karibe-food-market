const DB_NAME = 'karibe_food_market_media';
const DB_VERSION = 1;
const STORE_NAME = 'images';
const STORAGE_PREFIX = 'karibe_image_slot_';

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open media DB'));
  });
}

export function loadSlotImageSync(slotId: string): string | null {
  try {
    return localStorage.getItem(`${STORAGE_PREFIX}${slotId}`);
  } catch {
    return null;
  }
}

export async function loadSlotImage(slotId: string): Promise<string | null> {
  try {
    const db = await openMediaDb();
    const idbValue = await new Promise<string | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(slotId);
      req.onsuccess = () =>
        resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => resolve(null);
    });
    if (idbValue) return idbValue;
  } catch {
    // Fall back to localStorage
  }
  return loadSlotImageSync(slotId);
}

export async function saveSlotImage(slotId: string, dataUrl: string): Promise<boolean> {
  let saved = false;

  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(dataUrl, slotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
    });
    saved = true;
  } catch {
    // Fall back to localStorage below
  }

  try {
    localStorage.setItem(`${STORAGE_PREFIX}${slotId}`, dataUrl);
    saved = true;
  } catch {
    // If localStorage is full, remove old cached copy for this slot so stale image doesn't appear
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${slotId}`);
    } catch {
      // Ignore cleanup errors
    }
  }

  return saved;
}

export async function removeSlotImage(slotId: string): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(slotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IndexedDB errors
  }

  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${slotId}`);
  } catch {
    // Ignore localStorage errors
  }
}

export function compressImageIfNeeded(
  dataUrl: string,
  mimeType: string
): Promise<string> {
  return new Promise((resolve) => {
    if (
      mimeType === 'image/svg+xml' ||
      mimeType === 'image/gif' ||
      dataUrl.length < 350_000
    ) {
      resolve(dataUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

