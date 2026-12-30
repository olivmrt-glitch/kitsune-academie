/**
 * Gestion multi-profils enfants avec cloisonnement strict des clés localStorage
 * (`kitsune_p_${profileId}_*`) et synchronisation automatique sur disque.
 */

import { ALL_LEVELS, ChildProfile, Level } from '../types';
import { recordKeySet, recordKeyRemove } from './diskSync';

export const PROFILES_KEY = 'kitsune_profiles';
export const ACTIVE_PROFILE_ID_KEY = 'kitsune_active_profile_id';
export const PARENT_PIN_KEY = 'kitsune_parent_pin';
export const PARENT_TOUR_SEEN_KEY = 'kitsune_parent_tour_seen_v1';

export const PROFILE_AVATAR_COLORS: string[] = [
  '#f97316', // Orange renard
  '#6366f1', // Indigo collège
  '#10b981', // Émeraude
  '#0ea5e9', // Bleu ciel
  '#ec4899', // Rose framboise
  '#8b5cf6', // Violet
  '#eab308', // Soleil doré
  '#14b8a6', // Turquoise
];

const LEGACY_SINGLE_KEYS = [
  'kitsune_spaced_repetition_queue',
  'kitsune_cm1_sheet_lacunes_v1',
  'kitsune_screen_time_config',
  'kitsune_forced_mode',
  'kitsune_stars_earned',
  'kitsune_weekly_dictation_words',
  'kitsune_calm_mascot',
] as const;

const LEGACY_TO_SUFFIX_MAP: Record<string, string> = {
  kitsune_spaced_repetition_queue: 'spaced_repetition_queue',
  kitsune_cm1_sheet_lacunes_v1: 'cm1_sheet_lacunes_v1',
  kitsune_screen_time_config: 'screen_time_config',
  kitsune_forced_mode: 'forced_mode',
  kitsune_stars_earned: 'stars_earned',
  kitsune_weekly_dictation_words: 'weekly_dictation_words',
  kitsune_calm_mascot: 'calm_mascot',
};

function safeGetRaw(key: string): string | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetRaw(key: string, value: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore quota errors
  }
}

function safeRemoveRaw(key: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function getGlobalItem(key: string): string | null {
  return safeGetRaw(key);
}

export function setGlobalItem(key: string, value: string): void {
  safeSetRaw(key, value);
  recordKeySet(key, value);
}

export function removeGlobalItem(key: string): void {
  safeRemoveRaw(key);
  recordKeyRemove(key);
}

export function getProfiles(): ChildProfile[] {
  const raw = safeGetRaw(PROFILES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is ChildProfile =>
        Boolean(p) &&
        typeof p.id === 'string' &&
        typeof p.firstName === 'string' &&
        ALL_LEVELS.includes(p.level) &&
        typeof p.avatarColor === 'string'
    );
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: ChildProfile[]): void {
  const serialized = JSON.stringify(profiles);
  safeSetRaw(PROFILES_KEY, serialized);
  recordKeySet(PROFILES_KEY, serialized);
}

export function getActiveProfileId(): string | null {
  const id = safeGetRaw(ACTIVE_PROFILE_ID_KEY);
  if (!id) return null;
  const profiles = getProfiles();
  if (profiles.some((p) => p.id === id)) {
    return id;
  }
  return null;
}

export function setActiveProfileId(id: string | null): void {
  // Strictement local à l'appareil : un enfant peut utiliser le PC pendant qu'un autre utilise la tablette.
  if (!id) {
    safeRemoveRaw(ACTIVE_PROFILE_ID_KEY);
    return;
  }
  safeSetRaw(ACTIVE_PROFILE_ID_KEY, id);
  const profile = getProfiles().find((p) => p.id === id);
  if (profile) {
    // Maintenir kitsune_active_level pour les composants non modifiables (ex. FoxMascot fallback)
    safeSetRaw('kitsune_active_level', profile.level);
  }
}

export function getActiveProfile(): ChildProfile | null {
  const id = getActiveProfileId();
  if (!id) return null;
  return getProfiles().find((p) => p.id === id) || null;
}

function generateProfileId(): string {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createProfile(data: {
  firstName: string;
  level: Level;
  avatarColor?: string;
}): ChildProfile {
  const profiles = getProfiles();
  const cleanName = data.firstName.trim().slice(0, 28) || 'Élève';
  const color =
    data.avatarColor ||
    PROFILE_AVATAR_COLORS[profiles.length % PROFILE_AVATAR_COLORS.length];

  const newProfile: ChildProfile = {
    id: generateProfileId(),
    firstName: cleanName,
    level: ALL_LEVELS.includes(data.level) ? data.level : 'CE2',
    avatarColor: color,
    createdAt: new Date().toISOString(),
  };

  saveProfiles([...profiles, newProfile]);

  // Tout nouveau profil démarre sans contrat temps d'écran par défaut (activable en 1 clic dans l'Espace Parents)
  const screenTimeKey = `kitsune_p_${newProfile.id}_screen_time_config`;
  const screenTimeVal = JSON.stringify({
    screenTimeEnabled: false,
    baseMinutes: 60,
    allowedDays: [4, 5, 6, 0],
  });
  safeSetRaw(screenTimeKey, screenTimeVal);
  recordKeySet(screenTimeKey, screenTimeVal);

  return newProfile;
}

export function updateProfile(
  id: string,
  patch: Partial<Pick<ChildProfile, 'firstName' | 'level' | 'avatarColor'>>
): ChildProfile | null {
  const profiles = getProfiles();
  let updatedProfile: ChildProfile | null = null;
  const next = profiles.map((p) => {
    if (p.id !== id) return p;
    updatedProfile = {
      ...p,
      firstName:
        patch.firstName !== undefined
          ? patch.firstName.trim().slice(0, 28) || p.firstName
          : p.firstName,
      level: patch.level && ALL_LEVELS.includes(patch.level) ? patch.level : p.level,
      avatarColor: patch.avatarColor || p.avatarColor,
    };
    return updatedProfile;
  });

  if (updatedProfile) {
    saveProfiles(next);
    if (getActiveProfileId() === id) {
      safeSetRaw('kitsune_active_level', (updatedProfile as ChildProfile).level);
    }
  }
  return updatedProfile;
}

export function deleteProfile(id: string): ChildProfile[] {
  const profiles = getProfiles();
  const remaining = profiles.filter((p) => p.id !== id);

  // Purger toutes les clés isolées de ce profil
  if (typeof localStorage !== 'undefined') {
    const prefix = `kitsune_p_${id}_`;
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => {
      safeRemoveRaw(k);
      recordKeyRemove(k);
    });
  }

  saveProfiles(remaining);

  if (safeGetRaw(ACTIVE_PROFILE_ID_KEY) === id) {
    if (remaining.length > 0) {
      setActiveProfileId(remaining[0].id);
    } else {
      setActiveProfileId(null);
    }
  }

  return remaining;
}

/**
 * Construit la clé isolée pour un enfant : `kitsune_p_${profileId}_${suffix}`.
 * Fallback sur `kitsune_${suffix}` uniquement si aucun profil actif n'existe (ex. tests Node/audit).
 */
export function getProfileStorageKey(suffix: string, profileId?: string | null): string {
  const resolvedId = profileId !== undefined ? profileId : getActiveProfileId();
  if (resolvedId) {
    return `kitsune_p_${resolvedId}_${suffix}`;
  }
  return `kitsune_${suffix}`;
}

export function getProfileItem(suffix: string, profileId?: string | null): string | null {
  return safeGetRaw(getProfileStorageKey(suffix, profileId));
}

export function setProfileItem(
  suffix: string,
  value: string,
  profileId?: string | null
): void {
  const key = getProfileStorageKey(suffix, profileId);
  safeSetRaw(key, value);
  recordKeySet(key, value);
}

export function removeProfileItem(suffix: string, profileId?: string | null): void {
  const key = getProfileStorageKey(suffix, profileId);
  safeRemoveRaw(key);
  recordKeyRemove(key);
}

/**
 * Détecte s'il existe d'anciennes données mono-profil (avant la mise en place de kitsune_profiles).
 */
export function hasLegacySingleProfileData(): {
  hasLegacy: boolean;
  detectedLevel: Level;
} {
  const profiles = getProfiles();
  const savedLevel = safeGetRaw('kitsune_active_level') as Level | null;
  const detectedLevel: Level =
    savedLevel && ALL_LEVELS.includes(savedLevel) ? savedLevel : 'CE2';

  if (profiles.length > 0 || typeof localStorage === 'undefined') {
    return { hasLegacy: false, detectedLevel };
  }

  for (const key of LEGACY_SINGLE_KEYS) {
    if (safeGetRaw(key) !== null) {
      return { hasLegacy: true, detectedLevel };
    }
  }

  if (savedLevel && ALL_LEVELS.includes(savedLevel)) {
    return { hasLegacy: true, detectedLevel };
  }

  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('kitsune_ps5_state_')) {
      return { hasLegacy: true, detectedLevel };
    }
  }

  return { hasLegacy: false, detectedLevel };
}

/**
 * Crée le premier profil enfant et copie sans perte toutes les anciennes clés mono-profil
 * vers l'espace cloisonné `kitsune_p_${profile.id}_*`.
 */
export function migrateLegacyDataToProfile(data: {
  firstName: string;
  level: Level;
  avatarColor?: string;
}): ChildProfile {
  const profile = createProfile(data);

  if (typeof localStorage !== 'undefined') {
    const keysToMigrate: Array<{ oldKey: string; suffix: string; value: string }> = [];

    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (k in LEGACY_TO_SUFFIX_MAP) {
        const val = safeGetRaw(k);
        if (val !== null) {
          keysToMigrate.push({ oldKey: k, suffix: LEGACY_TO_SUFFIX_MAP[k], value: val });
        }
      } else if (k.startsWith('kitsune_ps5_state_')) {
        const val = safeGetRaw(k);
        if (val !== null) {
          keysToMigrate.push({
            oldKey: k,
            suffix: k.slice('kitsune_'.length),
            value: val,
          });
        }
      }
    }

    for (const item of keysToMigrate) {
      const targetKey = `kitsune_p_${profile.id}_${item.suffix}`;
      safeSetRaw(targetKey, item.value);
      recordKeySet(targetKey, item.value);
      safeRemoveRaw(item.oldKey);
      recordKeyRemove(item.oldKey);
    }
  }

  setActiveProfileId(profile.id);
  return profile;
}

/**
 * Importe un ancien fichier de sauvegarde mono-profil (v1.1) dans un profil enfant cible
 * tout en préservant les autres profils existants.
 */
export function importLegacyEntriesIntoProfile(
  entries: Record<string, string>,
  targetProfileId: string
): void {
  for (const [k, v] of Object.entries(entries)) {
    if (typeof v !== 'string') continue;
    if (k in LEGACY_TO_SUFFIX_MAP) {
      const targetKey = `kitsune_p_${targetProfileId}_${LEGACY_TO_SUFFIX_MAP[k]}`;
      safeSetRaw(targetKey, v);
      recordKeySet(targetKey, v);
    } else if (k.startsWith('kitsune_ps5_state_')) {
      const suffix = k.slice('kitsune_'.length);
      const targetKey = `kitsune_p_${targetProfileId}_${suffix}`;
      safeSetRaw(targetKey, v);
      recordKeySet(targetKey, v);
    } else if (
      k === PARENT_PIN_KEY ||
      k === PARENT_TOUR_SEEN_KEY ||
      k === 'kitsune_auto_tts_v2'
    ) {
      safeSetRaw(k, v);
      recordKeySet(k, v);
    } else if (k === 'kitsune_preferred_voice') {
      safeSetRaw(k, v);
    }
  }
}
