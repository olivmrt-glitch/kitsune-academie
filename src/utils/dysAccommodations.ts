/**
 * Socle Aménagements & Profil Dys par enfant (`kitsune_p_${profileId}_dys_profile`).
 * Propose 5 présets en 1 clic (Standard, Dyslexie, Dysorthographie, Dyscalculie, Attention/TDA-H)
 * et des réglages unitaires cloisonnés par profil enfant avec synchro disque automatique.
 */

import {
  AutoReadDelayMs,
  DictationMode,
  DifficultyTier,
  DysAccommodationsConfig,
  DysPresetId,
  Level,
  ReadingComfortLevel,
  SessionLengthSetting,
} from '../types';
import { getGlobalItem, getProfileItem, setProfileItem } from './profileStorage';

export const DYS_PROFILE_SUFFIX = 'dys_profile';

export const DYS_PRESETS: Record<Exclude<DysPresetId, 'custom'>, DysAccommodationsConfig> = {
  standard: {
    preset: 'standard',
    autoReadPrompt: false,
    autoReadDelayMs: 3000,
    readOptionsAloud: false,
    speechRate: 0.95,
    readingComfort: 'standard',
    readingRuler: false,
    sessionLength: 'auto',
    zenAnimations: false,
    gentleScoring: false,
    dictationMode: 'strict',
    showDictationDiff: true,
    reduceDictationQuota: false,
    verticalTimeline: false,
    reducedDistractors: false,
    enableBridgeChallenges: true,
    mathToolboxEnabled: false,
    difficultyTier: 'standard',
    allowChronoMode: false,
  },
  dyslexia: {
    preset: 'dyslexia',
    autoReadPrompt: true,
    autoReadDelayMs: 0,
    readOptionsAloud: true,
    speechRate: 0.85,
    readingComfort: 'large',
    readingRuler: true,
    sessionLength: 'auto',
    zenAnimations: false,
    gentleScoring: true,
    dictationMode: 'accent_tolerant',
    showDictationDiff: true,
    reduceDictationQuota: false,
    verticalTimeline: false,
    reducedDistractors: false,
    enableBridgeChallenges: true,
    mathToolboxEnabled: false,
    difficultyTier: 'standard',
    allowChronoMode: false,
  },
  dysorthographia: {
    preset: 'dysorthographia',
    autoReadPrompt: false,
    autoReadDelayMs: 3000,
    readOptionsAloud: false,
    speechRate: 0.8,
    readingComfort: 'standard',
    readingRuler: false,
    sessionLength: 'auto',
    zenAnimations: false,
    gentleScoring: true,
    dictationMode: 'accent_tolerant',
    showDictationDiff: true,
    reduceDictationQuota: true,
    verticalTimeline: false,
    reducedDistractors: false,
    enableBridgeChallenges: true,
    mathToolboxEnabled: false,
    difficultyTier: 'standard',
    allowChronoMode: false,
  },
  dyscalculia: {
    preset: 'dyscalculia',
    autoReadPrompt: true,
    autoReadDelayMs: 1500,
    readOptionsAloud: false,
    speechRate: 0.9,
    readingComfort: 'large',
    readingRuler: false,
    sessionLength: 10,
    zenAnimations: false,
    gentleScoring: true,
    dictationMode: 'strict',
    showDictationDiff: true,
    reduceDictationQuota: false,
    verticalTimeline: false,
    reducedDistractors: false,
    enableBridgeChallenges: true,
    mathToolboxEnabled: true,
    difficultyTier: 'standard',
    allowChronoMode: false,
  },
  attention: {
    preset: 'attention',
    autoReadPrompt: false,
    autoReadDelayMs: 1500,
    readOptionsAloud: false,
    speechRate: 0.95,
    readingComfort: 'standard',
    readingRuler: true,
    sessionLength: 10,
    zenAnimations: true,
    gentleScoring: true,
    dictationMode: 'strict',
    showDictationDiff: true,
    reduceDictationQuota: false,
    verticalTimeline: true,
    reducedDistractors: true,
    enableBridgeChallenges: true,
    mathToolboxEnabled: false,
    difficultyTier: 'standard',
    allowChronoMode: false,
  },
};

export interface DysPresetCardMeta {
  id: Exclude<DysPresetId, 'custom'>;
  title: string;
  emoji: string;
  summary: string;
  highlights: string[];
}

export const DYS_PRESET_CARDS: DysPresetCardMeta[] = [
  {
    id: 'standard',
    title: 'Standard',
    emoji: '✨',
    summary: 'Réglages équilibrés par défaut, longueur adaptée au niveau.',
    highlights: ['Longueur auto', 'Voix manuelle', 'Animations normales'],
  },
  {
    id: 'dyslexia',
    title: 'Confort Lecture / Dyslexie',
    emoji: '📖',
    summary: 'Décodage & lecture : voix auto + options QCM parlées, police aérée et guide visuel.',
    highlights: ['Voix auto + QCM 🔊', 'Police Large + Guide', 'Débit 0,85× • Barème doux'],
  },
  {
    id: 'dysorthographia',
    title: 'Confort Écriture / Dysorthographie',
    emoji: '✍️',
    summary:
      'Tolérance accents, diff lettre-par-lettre, 1 dictée max/série, débit dictée 0,8×, barème bienveillant.',
    highlights: ['Tolérance accents + Diff', '1 dictée max/série • 0,8×', 'Lecture standard • Barème doux'],
  },
  {
    id: 'dyscalculia',
    title: 'Confort Calcul / Dyscalculie',
    emoji: '🔢',
    summary: 'Séances courtes (10 q.), boîte à outils maths non pénalisée et énoncés lus à rythme posé.',
    highlights: ['Boîte à outils 🧮 (0 malus)', 'Séances 10 questions', 'Voix auto (1,5 s) • Barème doux'],
  },
  {
    id: 'attention',
    title: 'Confort Attention / Sérénité (TDA/H)',
    emoji: '🧘',
    summary: 'Séances courtes, animations apaisées (zéro confettis) et guide de lecture.',
    highlights: ['Séances 10 questions', 'Mode Zen (sans confettis)', 'Guide visuel • Barème doux'],
  },
];

function sanitizeDelay(value: unknown): AutoReadDelayMs {
  if (value === 0 || value === 1500 || value === 3000) return value;
  return 3000;
}

function sanitizeReadingComfort(value: unknown): ReadingComfortLevel {
  if (value === 'standard' || value === 'large' || value === 'xl') return value;
  return 'standard';
}

function sanitizeSessionLength(value: unknown): SessionLengthSetting {
  if (value === 'auto' || value === 8 || value === 10 || value === 15 || value === 20) {
    return value;
  }
  return 'auto';
}

function sanitizeSpeechRate(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0.95;
  return Math.round(Math.min(1.05, Math.max(0.75, value)) * 100) / 100;
}

function sanitizeDictationMode(value: unknown): DictationMode {
  if (value === 'strict' || value === 'accent_tolerant') return value;
  return 'strict';
}

function sanitizeDifficultyTier(value: unknown): DifficultyTier {
  if (value === 'standard' || value === 'challenge' || value === 'expert') return value;
  return 'standard';
}

function sanitizePreset(value: unknown): DysPresetId {
  if (
    value === 'standard' ||
    value === 'dyslexia' ||
    value === 'dysorthographia' ||
    value === 'dyscalculia' ||
    value === 'attention' ||
    value === 'custom'
  ) {
    return value;
  }
  return 'standard';
}

function matchesPreset(
  config: Omit<DysAccommodationsConfig, 'preset'>,
  preset: DysAccommodationsConfig
): boolean {
  return (
    config.autoReadPrompt === preset.autoReadPrompt &&
    config.autoReadDelayMs === preset.autoReadDelayMs &&
    config.readOptionsAloud === preset.readOptionsAloud &&
    Math.abs(config.speechRate - preset.speechRate) < 0.005 &&
    config.readingComfort === preset.readingComfort &&
    config.readingRuler === preset.readingRuler &&
    config.sessionLength === preset.sessionLength &&
    config.zenAnimations === preset.zenAnimations &&
    config.gentleScoring === preset.gentleScoring &&
    config.dictationMode === preset.dictationMode &&
    config.showDictationDiff === preset.showDictationDiff &&
    config.reduceDictationQuota === preset.reduceDictationQuota &&
    config.verticalTimeline === preset.verticalTimeline &&
    config.reducedDistractors === preset.reducedDistractors &&
    config.enableBridgeChallenges === preset.enableBridgeChallenges &&
    config.mathToolboxEnabled === preset.mathToolboxEnabled &&
    config.allowChronoMode === preset.allowChronoMode
  );
}

export function detectMatchingPreset(
  config: Omit<DysAccommodationsConfig, 'preset'>
): DysPresetId {
  for (const id of [
    'standard',
    'dyslexia',
    'dysorthographia',
    'dyscalculia',
    'attention',
  ] as const) {
    if (matchesPreset(config, DYS_PRESETS[id])) {
      return id;
    }
  }
  return 'custom';
}

export function sanitizeDysAccommodations(
  input: Partial<DysAccommodationsConfig>
): DysAccommodationsConfig {
  const base = DYS_PRESETS.standard;
  const cleanedWithoutPreset: Omit<DysAccommodationsConfig, 'preset'> = {
    autoReadPrompt:
      typeof input.autoReadPrompt === 'boolean' ? input.autoReadPrompt : base.autoReadPrompt,
    autoReadDelayMs: sanitizeDelay(input.autoReadDelayMs ?? base.autoReadDelayMs),
    readOptionsAloud:
      typeof input.readOptionsAloud === 'boolean'
        ? input.readOptionsAloud
        : base.readOptionsAloud,
    speechRate: sanitizeSpeechRate(input.speechRate ?? base.speechRate),
    readingComfort: sanitizeReadingComfort(input.readingComfort ?? base.readingComfort),
    readingRuler:
      typeof input.readingRuler === 'boolean' ? input.readingRuler : base.readingRuler,
    sessionLength: sanitizeSessionLength(input.sessionLength ?? base.sessionLength),
    zenAnimations:
      typeof input.zenAnimations === 'boolean' ? input.zenAnimations : base.zenAnimations,
    gentleScoring:
      typeof input.gentleScoring === 'boolean' ? input.gentleScoring : base.gentleScoring,
    dictationMode: sanitizeDictationMode(input.dictationMode ?? base.dictationMode),
    showDictationDiff:
      typeof input.showDictationDiff === 'boolean'
        ? input.showDictationDiff
        : base.showDictationDiff,
    reduceDictationQuota:
      typeof input.reduceDictationQuota === 'boolean'
        ? input.reduceDictationQuota
        : base.reduceDictationQuota,
    verticalTimeline:
      typeof input.verticalTimeline === 'boolean'
        ? input.verticalTimeline
        : base.verticalTimeline,
    reducedDistractors:
      typeof input.reducedDistractors === 'boolean'
        ? input.reducedDistractors
        : base.reducedDistractors,
    enableBridgeChallenges:
      typeof input.enableBridgeChallenges === 'boolean'
        ? input.enableBridgeChallenges
        : base.enableBridgeChallenges,
    mathToolboxEnabled:
      typeof input.mathToolboxEnabled === 'boolean'
        ? input.mathToolboxEnabled
        : base.mathToolboxEnabled,
    difficultyTier: sanitizeDifficultyTier(input.difficultyTier ?? base.difficultyTier),
    allowChronoMode:
      typeof input.allowChronoMode === 'boolean'
        ? input.allowChronoMode
        : base.allowChronoMode,
  };

  const preset =
    input.preset !== undefined
      ? sanitizePreset(input.preset)
      : detectMatchingPreset(cleanedWithoutPreset);

  return {
    preset,
    ...cleanedWithoutPreset,
  };
}

/**
 * Récupère la configuration d'aménagements Dys du profil enfant.
 * Reprend automatiquement les anciens réglages `kitsune_auto_tts_v2` et `calm_mascot`
 * si aucun profil Dys dédié n'a encore été sauvegardé.
 */
export function getDysAccommodations(profileId?: string | null): DysAccommodationsConfig {
  try {
    const raw = getProfileItem(DYS_PROFILE_SUFFIX, profileId);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DysAccommodationsConfig>;
      return sanitizeDysAccommodations(parsed);
    }
  } catch (e) {
    console.error('Erreur lecture dysAccommodations:', e);
  }

  // Migration douce des anciens réglages (Voix auto globale + Animations douces profil)
  const legacyAutoTts = getGlobalItem('kitsune_auto_tts_v2') === 'true';
  const legacyCalmMascot = getProfileItem('calm_mascot', profileId) === 'true';
  if (legacyAutoTts || legacyCalmMascot) {
    const migrated: Omit<DysAccommodationsConfig, 'preset'> = {
      ...DYS_PRESETS.standard,
      autoReadPrompt: legacyAutoTts,
      zenAnimations: legacyCalmMascot,
    };
    return {
      preset: detectMatchingPreset(migrated),
      ...migrated,
    };
  }

  return { ...DYS_PRESETS.standard };
}

/**
 * Sauvegarde la configuration d'aménagements Dys du profil enfant
 * et synchronise `calm_mascot` pour les composants qui lisent directement cette clé.
 */
export function saveDysAccommodations(
  config: Partial<DysAccommodationsConfig>,
  profileId?: string | null
): DysAccommodationsConfig {
  const sanitized = sanitizeDysAccommodations(config);
  try {
    setProfileItem(DYS_PROFILE_SUFFIX, JSON.stringify(sanitized), profileId);
    setProfileItem('calm_mascot', String(sanitized.zenAnimations), profileId);
  } catch (e) {
    console.error('Erreur sauvegarde dysAccommodations:', e);
  }
  return sanitized;
}

/**
 * Applique l'un des 5 présets en 1 clic pour un profil enfant.
 * Préserve le palier de difficulté (`difficultyTier`) sur les présets Dys,
 * et le remet à `'standard'` sur le préset Standard.
 */
export function applyDysPreset(
  presetId: Exclude<DysPresetId, 'custom'>,
  profileId?: string | null
): DysAccommodationsConfig {
  const current = getDysAccommodations(profileId);
  const nextTier: DifficultyTier =
    presetId === 'standard' ? 'standard' : current.difficultyTier;
  return saveDysAccommodations(
    { ...DYS_PRESETS[presetId], difficultyTier: nextTier },
    profileId
  );
}

/**
 * Met à jour un ou plusieurs réglages unitaires et recalcule automatiquement le préset ('custom' si modifié).
 */
export function updateDysAccommodations(
  patch: Partial<Omit<DysAccommodationsConfig, 'preset'>>,
  profileId?: string | null
): DysAccommodationsConfig {
  const current = getDysAccommodations(profileId);
  const mergedWithoutPreset: Omit<DysAccommodationsConfig, 'preset'> = {
    autoReadPrompt: patch.autoReadPrompt ?? current.autoReadPrompt,
    autoReadDelayMs: patch.autoReadDelayMs ?? current.autoReadDelayMs,
    readOptionsAloud: patch.readOptionsAloud ?? current.readOptionsAloud,
    speechRate: patch.speechRate ?? current.speechRate,
    readingComfort: patch.readingComfort ?? current.readingComfort,
    readingRuler: patch.readingRuler ?? current.readingRuler,
    sessionLength: patch.sessionLength ?? current.sessionLength,
    zenAnimations: patch.zenAnimations ?? current.zenAnimations,
    gentleScoring: patch.gentleScoring ?? current.gentleScoring,
    dictationMode: patch.dictationMode ?? current.dictationMode,
    showDictationDiff: patch.showDictationDiff ?? current.showDictationDiff,
    reduceDictationQuota: patch.reduceDictationQuota ?? current.reduceDictationQuota,
    verticalTimeline: patch.verticalTimeline ?? current.verticalTimeline,
    reducedDistractors: patch.reducedDistractors ?? current.reducedDistractors,
    enableBridgeChallenges: patch.enableBridgeChallenges ?? current.enableBridgeChallenges,
    mathToolboxEnabled: patch.mathToolboxEnabled ?? current.mathToolboxEnabled,
    difficultyTier: patch.difficultyTier ?? current.difficultyTier,
    allowChronoMode: patch.allowChronoMode ?? current.allowChronoMode,
  };
  const nextPreset = detectMatchingPreset(mergedWithoutPreset);
  return saveDysAccommodations({ preset: nextPreset, ...mergedWithoutPreset }, profileId);
}

/**
 * Résout la longueur d'une série quotidienne/ciblée selon le réglage du profil et le niveau.
 * En mode 'auto' : 10 en CE1, 15 en CE2/CM1, 20 en CM2 et Collège.
 */
export function resolveSessionLength(
  level: Level,
  setting: SessionLengthSetting
): number {
  if (setting !== 'auto') {
    return setting;
  }
  switch (level) {
    case 'CE1':
      return 10;
    case 'CE2':
    case 'CM1':
      return 15;
    case 'CM2':
    case '6EME':
    case '5EME':
    case '4EME':
    case '3EME':
    default:
      return 20;
  }
}
