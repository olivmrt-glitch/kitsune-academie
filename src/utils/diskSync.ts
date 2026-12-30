/**
 * Synchronisation multi-appareils temps réel entre localStorage et le coffre-fort disque du PC
 * exposé par KitsuneLauncher.cs (/api/storage).
 *
 * Principes clés (PC + Tablette(s) utilisés simultanément par plusieurs enfants) :
 * - Le PC serveur est la seule source de vérité (numéro de révision monotone + horodatage UTC serveur).
 * - Les clés propres à chaque appareil (`kitsune_active_profile_id`, `kitsune_active_level`,
 *   `kitsune_preferred_voice`, `kitsune_last_updated_at`) ne sont JAMAIS synchronisées :
 *   un enfant peut travailler sur son profil sur le PC pendant qu'un autre travaille sur la tablette.
 * - Toutes les écritures sont envoyées en mode delta granulaire (`mode: "patch"`, clé par clé) :
 *   aucun appareil n'écrase les données ou statistiques d'un autre profil ou d'une autre clé.
 * - Resynchronisation automatique légère (`GET /api/storage?rev=N` -> `304 Not Modified` si inchangé)
 *   au démarrage, au retour sur l'onglet (`visibilitychange` / `focus`), sur changement de profil
 *   et toutes les 5 secondes tant que l'onglet est visible.
 */

export const LAST_UPDATED_AT_KEY = 'kitsune_last_updated_at';
const STORAGE_API_URL = '/api/storage';
const HYDRATE_TIMEOUT_MS = 4000;
const PULL_TIMEOUT_MS = 4000;
const PATCH_DEBOUNCE_MS = 150;
const POLL_INTERVAL_MS = 5000;
const RETRY_DELAY_MS = 3000;
const MIN_PULL_GAP_MS = 1000;

/**
 * Clés strictement locales à chaque appareil (jamais envoyées ni écrasées par le serveur).
 */
export const DEVICE_LOCAL_KEYS = new Set<string>([
  'kitsune_active_profile_id',
  'kitsune_active_level',
  'kitsune_preferred_voice',
  LAST_UPDATED_AT_KEY,
]);

export function isSyncableKitsuneKey(key: string): boolean {
  return key.startsWith('kitsune_') && !DEVICE_LOCAL_KEYS.has(key);
}

export interface DiskSnapshot {
  schemaVersion: 1;
  revision?: number;
  updatedAt: string;
  entries: Record<string, string>;
}

export type DiskSyncStatus = 'synced' | 'saving' | 'browser-only' | 'error';

export interface DiskSyncState {
  status: DiskSyncStatus;
  lastSyncedAt: string | null;
  hydrated: boolean;
  revision: number | null;
}

type SyncListener = (state: DiskSyncState) => void;
type RemoteDataListener = (changedKeys: string[]) => void;

let currentState: DiskSyncState = {
  status: 'browser-only',
  lastSyncedAt: null,
  hydrated: false,
  revision: null,
};

let serverAvailable = false;
let serverUnsupported = false; // vrai uniquement sur 404 ou réponse non JSON (ex: Vite sans /api/storage)
let lastKnownRevision: number | null = null;
let lastPullAtMs = 0;

let debounceTimer: number | null = null;
let retryTimer: number | null = null;
let pollTimer: number | null = null;
let lifecycleInstalled = false;

let inflightFlush: Promise<void> | null = null;
let inflightPull: Promise<boolean> | null = null;

const pendingSet = new Map<string, string>();
const pendingRemove = new Set<string>();
const inflightSet = new Map<string, string>();
const inflightRemove = new Set<string>();

const listeners = new Set<SyncListener>();
const remoteDataListeners = new Set<RemoteDataListener>();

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

function emitRemoteDataChanged(changedKeys: string[]): void {
  if (changedKeys.length === 0) return;
  remoteDataListeners.forEach((listener) => {
    try {
      listener(changedKeys);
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
 * S'abonne aux mises à jour reçues depuis le PC serveur (ex: mots de dictée ajoutés sur le PC,
 * statistiques enregistrées depuis la tablette, création/édition de profil).
 */
export function subscribeRemoteSync(listener: RemoteDataListener): () => void {
  remoteDataListeners.add(listener);
  return () => {
    remoteDataListeners.delete(listener);
  };
}

/**
 * Collecte toutes les clés `kitsune_*` synchronisables présentes dans localStorage
 * (exclut les clés locales par appareil comme le profil actif ou la voix TTS).
 */
export function collectKitsuneEntries(): Record<string, string> {
  const entries: Record<string, string> = {};
  if (typeof localStorage === 'undefined') return entries;

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && isSyncableKitsuneKey(key)) {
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

function isKeyProtectedLocally(key: string): boolean {
  return (
    pendingSet.has(key) ||
    pendingRemove.has(key) ||
    inflightSet.has(key) ||
    inflightRemove.has(key)
  );
}

/**
 * Applique un snapshot serveur dans localStorage tout en :
 * - préservant intégralement les clés locales par appareil (profil actif, niveau actif, voix) ;
 * - préservant les clés qui ont une écriture locale en attente d'envoi vers le serveur.
 * Retourne la liste des clés réellement modifiées dans localStorage.
 */
function applySnapshotToLocalStorage(snapshot: DiskSnapshot, protectPending: boolean): string[] {
  if (typeof localStorage === 'undefined') return [];

  const changedKeys: string[] = [];

  // 1. Supprimer les anciennes clés synchronisables absentes du snapshot serveur
  const existingKeys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && isSyncableKitsuneKey(k)) {
      existingKeys.push(k);
    }
  }
  for (const k of existingKeys) {
    if (!(k in snapshot.entries)) {
      if (protectPending && isKeyProtectedLocally(k)) continue;
      localStorage.removeItem(k);
      changedKeys.push(k);
    }
  }

  // 2. Écrire ou mettre à jour toutes les clés synchronisables du snapshot serveur
  for (const [k, v] of Object.entries(snapshot.entries)) {
    if (!isSyncableKitsuneKey(k) || typeof v !== 'string') continue;
    if (protectPending && isKeyProtectedLocally(k)) continue;
    const prev = localStorage.getItem(k);
    if (prev !== v) {
      localStorage.setItem(k, v);
      changedKeys.push(k);
    }
  }

  try {
    localStorage.setItem(LAST_UPDATED_AT_KEY, snapshot.updatedAt);
  } catch {
    // ignore
  }

  return changedKeys;
}

function scheduleRetry(): void {
  if (typeof window === 'undefined' || serverUnsupported) return;
  if (retryTimer !== null) return;
  retryTimer = window.setTimeout(() => {
    retryTimer = null;
    if (pendingSet.size > 0 || pendingRemove.size > 0) {
      void flushDiskSyncNow();
    } else if (!serverAvailable) {
      void syncFromDisk(true);
    }
  }, RETRY_DELAY_MS);
}

function installRealtimeLifecycle(): void {
  if (lifecycleInstalled || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  lifecycleInstalled = true;

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushPendingWithKeepalive();
    } else if (document.visibilityState === 'visible') {
      if (pendingSet.size > 0 || pendingRemove.size > 0) {
        void flushDiskSyncNow();
      }
      void syncFromDisk(false);
    }
  });

  window.addEventListener('focus', () => {
    if (document.visibilityState === 'visible') {
      void syncFromDisk(false);
    }
  });

  window.addEventListener('online', () => {
    if (pendingSet.size > 0 || pendingRemove.size > 0) {
      void flushDiskSyncNow();
    }
    void syncFromDisk(false);
  });

  window.addEventListener('pagehide', () => {
    flushPendingWithKeepalive();
  });

  if (pollTimer === null) {
    pollTimer = window.setInterval(() => {
      if (serverUnsupported) return;
      if (document.visibilityState !== 'visible') return;
      if (pendingSet.size > 0 || pendingRemove.size > 0) {
        void flushDiskSyncNow();
        return;
      }
      void syncFromDisk(false);
    }, POLL_INTERVAL_MS);
  }
}

/**
 * Hydratation prioritaire au démarrage avant le premier rendu React.
 * Le coffre-fort du PC serveur fait toujours autorité dès qu'il contient des données.
 */
export async function hydrateFromDisk(): Promise<DiskSyncState> {
  if (
    typeof window === 'undefined' ||
    typeof fetch === 'undefined' ||
    typeof localStorage === 'undefined'
  ) {
    serverAvailable = false;
    serverUnsupported = true;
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
      headers: { Accept: 'application/json' },
    });
    window.clearTimeout(timeoutId);
    lastPullAtMs = Date.now();

    if (resp.status === 204) {
      // Serveur PC joignable, mais coffre-fort disque encore vide : amorcer si des données locales existent
      serverAvailable = true;
      serverUnsupported = false;
      lastKnownRevision = 0;
      updateState({ status: 'synced', lastSyncedAt: null, hydrated: true, revision: 0 });
      installRealtimeLifecycle();

      const localEntries = collectKitsuneEntries();
      if (Object.keys(localEntries).length > 0) {
        await replaceDiskSnapshotNow();
      }
      return getDiskSyncState();
    }

    if (resp.status === 404) {
      serverAvailable = false;
      serverUnsupported = true;
      updateState({ status: 'browser-only', hydrated: true });
      return getDiskSyncState();
    }

    if (!resp.ok) {
      serverAvailable = false;
      updateState({ status: 'error', hydrated: true });
      installRealtimeLifecycle();
      scheduleRetry();
      return getDiskSyncState();
    }

    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      // Ex: serveur dev statique renvoyant index.html en fallback SPA
      serverAvailable = false;
      serverUnsupported = true;
      updateState({ status: 'browser-only', hydrated: true });
      return getDiskSyncState();
    }

    const data: unknown = await resp.json();
    if (!isValidDiskSnapshot(data)) {
      serverAvailable = true;
      serverUnsupported = false;
      updateState({ status: 'error', hydrated: true });
      installRealtimeLifecycle();
      return getDiskSyncState();
    }

    serverAvailable = true;
    serverUnsupported = false;
    const rev = typeof data.revision === 'number' ? data.revision : 1;
    lastKnownRevision = rev;

    if (Object.keys(data.entries).length > 0) {
      applySnapshotToLocalStorage(data, false);
    }

    updateState({
      status: 'synced',
      lastSyncedAt: data.updatedAt,
      hydrated: true,
      revision: rev,
    });
    installRealtimeLifecycle();

    return getDiskSyncState();
  } catch {
    window.clearTimeout(timeoutId);
    // Timeout ou micro-coupure Wi-Fi au démarrage : on autorise la reconnexion automatique ensuite
    serverAvailable = false;
    updateState({ status: 'error', hydrated: true });
    installRealtimeLifecycle();
    scheduleRetry();
    return getDiskSyncState();
  }
}

/**
 * Interroge le PC serveur pour récupérer les éventuelles modifications faites par un autre appareil.
 * Utilise `?rev=N` (réponse ultra-légère `304 Not Modified` si rien n'a changé).
 * Retourne `true` si des clés locales ont été mises à jour.
 */
export async function syncFromDisk(force: boolean = false): Promise<boolean> {
  if (serverUnsupported || typeof window === 'undefined' || typeof fetch === 'undefined') {
    return false;
  }
  if (!currentState.hydrated) return false;

  const now = Date.now();
  if (!force && now - lastPullAtMs < MIN_PULL_GAP_MS) {
    return false;
  }

  if (inflightPull) {
    return inflightPull;
  }

  const runPull = async (): Promise<boolean> => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), PULL_TIMEOUT_MS);

    try {
      const url =
        !force && lastKnownRevision !== null
          ? `${STORAGE_API_URL}?rev=${encodeURIComponent(String(lastKnownRevision))}`
          : STORAGE_API_URL;

      const resp = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      window.clearTimeout(timeoutId);
      lastPullAtMs = Date.now();

      if (resp.status === 304) {
        serverAvailable = true;
        if (currentState.status !== 'saving' && currentState.status !== 'synced') {
          updateState({ status: 'synced' });
        }
        return false;
      }

      if (resp.status === 204) {
        serverAvailable = true;
        lastKnownRevision = 0;
        if (currentState.status !== 'saving') {
          updateState({ status: 'synced', revision: 0 });
        }
        return false;
      }

      if (resp.status === 404) {
        serverAvailable = false;
        serverUnsupported = true;
        updateState({ status: 'browser-only' });
        return false;
      }

      if (!resp.ok) {
        updateState({ status: 'error' });
        return false;
      }

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        serverAvailable = false;
        serverUnsupported = true;
        updateState({ status: 'browser-only' });
        return false;
      }

      const data: unknown = await resp.json();
      if (!isValidDiskSnapshot(data)) {
        updateState({ status: 'error' });
        return false;
      }

      serverAvailable = true;
      const rev = typeof data.revision === 'number' ? data.revision : (lastKnownRevision ?? 0);
      lastKnownRevision = rev;

      const changedKeys = applySnapshotToLocalStorage(data, true);

      updateState({
        status: pendingSet.size > 0 || pendingRemove.size > 0 ? 'saving' : 'synced',
        lastSyncedAt: data.updatedAt,
        revision: rev,
      });

      if (changedKeys.length > 0) {
        emitRemoteDataChanged(changedKeys);
      }

      // Si des modifications locales étaient en attente pendant une coupure, les pousser maintenant
      if (pendingSet.size > 0 || pendingRemove.size > 0) {
        void flushDiskSyncNow();
      }

      return changedKeys.length > 0;
    } catch {
      window.clearTimeout(timeoutId);
      if (serverAvailable || currentState.status === 'synced') {
        updateState({ status: 'error' });
      }
      return false;
    }
  };

  inflightPull = runPull().finally(() => {
    inflightPull = null;
  });

  return inflightPull;
}

async function performPatchPost(): Promise<void> {
  if (!currentState.hydrated || serverUnsupported) return;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return;
  if (pendingSet.size === 0 && pendingRemove.size === 0) return;

  const batchSet = new Map(pendingSet);
  const batchRemove = new Set(pendingRemove);
  pendingSet.clear();
  pendingRemove.clear();

  batchSet.forEach((v, k) => inflightSet.set(k, v));
  batchRemove.forEach((k) => inflightRemove.add(k));

  const setObj: Record<string, string> = {};
  batchSet.forEach((v, k) => {
    setObj[k] = v;
  });
  const removeArr = Array.from(batchRemove);

  updateState({ status: 'saving' });

  try {
    const resp = await fetch(STORAGE_API_URL, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        mode: 'patch',
        set: setObj,
        remove: removeArr,
      }),
    });

    if (resp.status === 404) {
      serverAvailable = false;
      serverUnsupported = true;
      inflightSet.clear();
      inflightRemove.clear();
      updateState({ status: 'browser-only' });
      return;
    }

    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }

    let respRev: number | null = null;
    let respUpdatedAt: string = new Date().toISOString();
    try {
      const json = (await resp.json()) as {
        ok?: boolean;
        revision?: number;
        updatedAt?: string;
      };
      if (typeof json.revision === 'number') {
        respRev = json.revision;
      }
      if (typeof json.updatedAt === 'string' && json.updatedAt) {
        respUpdatedAt = json.updatedAt;
      }
    } catch {
      // ignore parse errors on legacy 200 OK
    }

    batchSet.forEach((_, k) => inflightSet.delete(k));
    batchRemove.forEach((k) => inflightRemove.delete(k));

    serverAvailable = true;

    const hadConcurrentRemoteWrite =
      respRev !== null &&
      lastKnownRevision !== null &&
      respRev > lastKnownRevision + 1;

    if (respRev !== null && !hadConcurrentRemoteWrite) {
      lastKnownRevision = respRev;
    }

    try {
      localStorage.setItem(LAST_UPDATED_AT_KEY, respUpdatedAt);
    } catch {
      // ignore
    }

    updateState({
      status: pendingSet.size > 0 || pendingRemove.size > 0 ? 'saving' : 'synced',
      lastSyncedAt: respUpdatedAt,
      revision: respRev ?? currentState.revision,
    });

    if (hadConcurrentRemoteWrite) {
      // Un autre appareil a modifié le serveur entre-temps : rapatrier immédiatement ses changements
      void syncFromDisk(true);
    }
  } catch {
    // Remettre le lot en file d'attente sans écraser de nouvelles modifications plus récentes
    batchSet.forEach((v, k) => {
      inflightSet.delete(k);
      if (!pendingSet.has(k) && !pendingRemove.has(k)) {
        pendingSet.set(k, v);
      }
    });
    batchRemove.forEach((k) => {
      inflightRemove.delete(k);
      if (!pendingSet.has(k) && !pendingRemove.has(k)) {
        pendingRemove.add(k);
      }
    });
    updateState({ status: 'error' });
    scheduleRetry();
  }
}

function flushPendingWithKeepalive(): void {
  if (!currentState.hydrated || serverUnsupported) return;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return;
  if (debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (pendingSet.size === 0 && pendingRemove.size === 0) return;

  const setObj: Record<string, string> = {};
  pendingSet.forEach((v, k) => {
    setObj[k] = v;
  });
  const removeArr = Array.from(pendingRemove);
  pendingSet.clear();
  pendingRemove.clear();

  try {
    void fetch(STORAGE_API_URL, {
      method: 'POST',
      keepalive: true,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        mode: 'patch',
        set: setObj,
        remove: removeArr,
      }),
    });
  } catch {
    // ignore on unload
  }
}

function schedulePatchFlush(): void {
  if (!currentState.hydrated || serverUnsupported) return;
  if (typeof window === 'undefined') return;

  if (debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
  }
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    void flushDiskSyncNow();
  }, PATCH_DEBOUNCE_MS);
}

/**
 * Enregistre une modification granulaire d'une clé synchronisable et déclenche l'envoi temps réel.
 */
export function recordKeySet(key: string, value: string): void {
  if (!isSyncableKitsuneKey(key)) return;
  pendingRemove.delete(key);
  pendingSet.set(key, value);
  schedulePatchFlush();
}

/**
 * Enregistre la suppression granulaire d'une clé synchronisable et déclenche l'envoi temps réel.
 */
export function recordKeyRemove(key: string): void {
  if (!isSyncableKitsuneKey(key)) return;
  pendingSet.delete(key);
  pendingRemove.add(key);
  schedulePatchFlush();
}

/**
 * Compatibilité : déclenche un flush des deltas en attente.
 */
export function scheduleDiskSync(): void {
  if (pendingSet.size > 0 || pendingRemove.size > 0) {
    schedulePatchFlush();
  }
}

/**
 * Force l'envoi immédiat de toutes les modifications granulaires en attente vers le PC serveur.
 */
export async function flushDiskSyncNow(): Promise<void> {
  if (typeof window !== 'undefined' && debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (!currentState.hydrated || serverUnsupported) return;

  if (inflightFlush) {
    try {
      await inflightFlush;
    } catch {
      // ignore
    }
  }

  while (pendingSet.size > 0 || pendingRemove.size > 0) {
    const prevPendingSize = pendingSet.size + pendingRemove.size;
    inflightFlush = performPatchPost();
    await inflightFlush;
    inflightFlush = null;
    // En cas d'échec réseau (les clés ont été remises dans pending), stopper la boucle (retry planifié)
    if (currentState.status === 'error' && pendingSet.size + pendingRemove.size >= prevPendingSize) {
      break;
    }
  }
}

/**
 * Remplace intégralement le coffre-fort disque par l'état local actuel
 * (réservé à l'import manuel d'une sauvegarde JSON complète ou à l'initialisation d'un serveur vide).
 */
export async function replaceDiskSnapshotNow(): Promise<void> {
  if (typeof window !== 'undefined' && debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (!currentState.hydrated || serverUnsupported) return;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return;

  if (inflightFlush) {
    try {
      await inflightFlush;
    } catch {
      // ignore
    }
  }

  const entries = collectKitsuneEntries();
  if (Object.keys(entries).length === 0) return;

  pendingSet.clear();
  pendingRemove.clear();
  updateState({ status: 'saving' });

  try {
    const resp = await fetch(STORAGE_API_URL, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        mode: 'replace',
        schemaVersion: 1,
        entries,
      }),
    });

    if (resp.status === 404) {
      serverAvailable = false;
      serverUnsupported = true;
      updateState({ status: 'browser-only' });
      return;
    }

    if (!resp.ok) {
      updateState({ status: 'error' });
      return;
    }

    let respRev: number | null = null;
    let respUpdatedAt = new Date().toISOString();
    try {
      const json = (await resp.json()) as { revision?: number; updatedAt?: string };
      if (typeof json.revision === 'number') respRev = json.revision;
      if (typeof json.updatedAt === 'string' && json.updatedAt) respUpdatedAt = json.updatedAt;
    } catch {
      // ignore
    }

    serverAvailable = true;
    if (respRev !== null) lastKnownRevision = respRev;
    try {
      localStorage.setItem(LAST_UPDATED_AT_KEY, respUpdatedAt);
    } catch {
      // ignore
    }

    updateState({
      status: 'synced',
      lastSyncedAt: respUpdatedAt,
      revision: respRev ?? currentState.revision,
    });
  } catch {
    updateState({ status: 'error' });
  }
}
