/**
 * Synchronisation résiliente entre localStorage et le coffre-fort disque local
 * exposé par KitsuneLauncher.cs (/api/storage).
 *
 * - Hydratation prioritaire au démarrage (timeout court 1500 ms) avant le rendu métier.
 * - Fallback transparent en mode 'browser-only' sous `npm run dev` (404 ou réponse non JSON).
 * - Sauvegarde automatique debouncée (500 ms) avec verrou anti-écrasement :
 *   aucun POST tant que l'hydratation initiale n'est pas terminée, et jamais de snapshot vide.
 */

export const LAST_UPDATED_AT_KEY = 'kitsune_last_updated_at';
const STORAGE_API_URL = '/api/storage';
const HYDRATE_TIMEOUT_MS = 1500;
const DEBOUNCE_MS = 500;

export interface DiskSnapshot {
  schemaVersion: 1;
  updatedAt: string;
  entries: Record<string, string>;
}

export type DiskSyncStatus = 'synced' | 'saving' | 'browser-only' | 'error';

export interface DiskSyncState {
  status: DiskSyncStatus;
  lastSyncedAt: string | null;
  hydrated: boolean;
}

type SyncListener = (state: DiskSyncState) => void;

let currentState: DiskSyncState = {
  status: 'browser-only',
  lastSyncedAt: null,
  hydrated: false,
};

let serverAvailable = false;
let debounceTimer: number | null = null;
let inflightSave: Promise<void> | null = null;
const listeners = new Set<SyncListener>();

function emitState(): void {
  const snapshot: DiskSyncState = { ...currentState };
  listeners.forEach((listener) => {
    try {
      listener(snapshot);
    } catch {
      // ignore listener errors
    }
  });
}

function updateState(patch: Partial<DiskSyncState>): void {
  currentState = { ...currentState, ...patch };
  emitState();
}

export function getDiskSyncState(): DiskSyncState {
  return { ...currentState };
}

export function subscribeDiskSyncState(listener: SyncListener): () => void {
  listeners.add(listener);
  listener({ ...currentState });
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Collecte toutes les clés `kitsune_*` présentes dans localStorage.
 */
export function collectKitsuneEntries(): Record<string, string> {
  const entries: Record<string, string> = {};
  if (typeof localStorage === 'undefined') return entries;

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('kitsune_')) {
        const val = localStorage.getItem(key);
        if (val !== null) {
          entries[key] = val;
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  return entries;
}

function isValidDiskSnapshot(raw: unknown): raw is DiskSnapshot {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1) return false;
  if (typeof obj.updatedAt !== 'string' || !obj.updatedAt) return false;
  if (!obj.entries || typeof obj.entries !== 'object' || Array.isArray(obj.entries)) return false;
  return true;
}

function parseTimestampMs(iso: string | null): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function applySnapshotToLocalStorage(snapshot: DiskSnapshot): void {
  if (typeof localStorage === 'undefined') return;

  // Supprimer les anciennes clés kitsune_* absentes du snapshot disque pour éviter les clés fantômes
  const existingKeys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('kitsune_')) {
      existingKeys.push(k);
    }
  }
  for (const k of existingKeys) {
    if (!(k in snapshot.entries)) {
      localStorage.removeItem(k);
    }
  }

  // Écrire toutes les entrées kitsune_* du snapshot disque
  for (const [k, v] of Object.entries(snapshot.entries)) {
    if (k.startsWith('kitsune_') && typeof v === 'string') {
      localStorage.setItem(k, v);
    }
  }
  localStorage.setItem(LAST_UPDATED_AT_KEY, snapshot.updatedAt);
}

/**
 * Hydratation prioritaire au démarrage avant le rendu métier.
 * Ne lève jamais d'exception : bascule en mode 'browser-only' si le serveur natif n'est pas joignable.
 */
export async function hydrateFromDisk(): Promise<DiskSyncState> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined' || typeof localStorage === 'undefined') {
    serverAvailable = false;
    updateState({ status: 'browser-only', hydrated: true });
    return getDiskSyncState();
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), HYDRATE_TIMEOUT_MS);

  try {
    const resp = await fetch(STORAGE_API_URL, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    window.clearTimeout(timeoutId);

    if (resp.status === 204) {
      // Serveur natif joignable, mais aucun snapshot disque enregistré pour l'instant
      serverAvailable = true;
      updateState({ status: 'synced', lastSyncedAt: null, hydrated: true });
      const localEntries = collectKitsuneEntries();
      if (Object.keys(localEntries).length > 0) {
        scheduleDiskSync();
      }
      return getDiskSyncState();
    }

    if (resp.status === 404 || !resp.ok) {
      serverAvailable = false;
      updateState({ status: 'browser-only', hydrated: true });
      return getDiskSyncState();
    }

    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      // Ex: Vite dev server renvoyant index.html en fallback SPA
      serverAvailable = false;
      updateState({ status: 'browser-only', hydrated: true });
      return getDiskSyncState();
    }

    const data: unknown = await resp.json();
    if (!isValidDiskSnapshot(data)) {
      serverAvailable = true;
      updateState({ status: 'error', hydrated: true });
      return getDiskSyncState();
    }

    serverAvailable = true;

    const diskEntryCount = Object.keys(data.entries).length;
    const localEntries = collectKitsuneEntries();
    const localKeyCount = Object.keys(localEntries).length;
    const localUpdatedMs = parseTimestampMs(localStorage.getItem(LAST_UPDATED_AT_KEY));
    const diskUpdatedMs = parseTimestampMs(data.updatedAt);

    if (diskEntryCount > 0 && (localKeyCount === 0 || diskUpdatedMs > localUpdatedMs)) {
      applySnapshotToLocalStorage(data);
      updateState({
        status: 'synced',
        lastSyncedAt: data.updatedAt,
        hydrated: true,
      });
    } else {
      updateState({
        status: 'synced',
        lastSyncedAt: data.updatedAt,
        hydrated: true,
      });
      // Si le localStorage local est plus récent que le disque, pousser la version locale sur disque
      if (localKeyCount > 0 && localUpdatedMs > diskUpdatedMs) {
        scheduleDiskSync();
      }
    }

    return getDiskSyncState();
  } catch {
    window.clearTimeout(timeoutId);
    serverAvailable = false;
    updateState({ status: 'browser-only', hydrated: true });
    return getDiskSyncState();
  }
}

async function performDiskPost(): Promise<void> {
  if (!currentState.hydrated || !serverAvailable) return;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return;

  const entries = collectKitsuneEntries();
  // Garde-fou anti-écrasement : ne jamais envoyer un snapshot vide
  const meaningfulKeys = Object.keys(entries).filter((k) => k !== LAST_UPDATED_AT_KEY);
  if (meaningfulKeys.length === 0) return;

  const updatedAt = entries[LAST_UPDATED_AT_KEY] || new Date().toISOString();
  entries[LAST_UPDATED_AT_KEY] = updatedAt;

  const payload: DiskSnapshot = {
    schemaVersion: 1,
    updatedAt,
    entries,
  };

  updateState({ status: 'saving' });

  try {
    const resp = await fetch(STORAGE_API_URL, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (resp.status === 404) {
      serverAvailable = false;
      updateState({ status: 'browser-only' });
      return;
    }

    if (!resp.ok) {
      updateState({ status: 'error' });
      return;
    }

    updateState({
      status: 'synced',
      lastSyncedAt: updatedAt,
    });
  } catch {
    updateState({ status: 'error' });
  }
}

/**
 * Programme une sauvegarde disque automatique debouncée (500 ms).
 * Met à jour `kitsune_last_updated_at` immédiatement.
 */
export function scheduleDiskSync(): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(LAST_UPDATED_AT_KEY, new Date().toISOString());
    } catch {
      // ignore
    }
  }

  // Interdire tout POST tant que l'hydratation initiale n'est pas terminée
  if (!currentState.hydrated || !serverAvailable) return;
  if (typeof window === 'undefined') return;

  if (debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
  }
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    inflightSave = performDiskPost();
  }, DEBOUNCE_MS);
}

/**
 * Force l'envoi immédiat vers le disque (ex: après import JSON ou suppression de profil).
 */
export async function flushDiskSyncNow(): Promise<void> {
  if (typeof window !== 'undefined' && debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(LAST_UPDATED_AT_KEY, new Date().toISOString());
    } catch {
      // ignore
    }
  }
  if (!currentState.hydrated || !serverAvailable) return;
  if (inflightSave) {
    try {
      await inflightSave;
    } catch {
      // ignore
    }
  }
  inflightSave = performDiskPost();
  await inflightSave;
}
