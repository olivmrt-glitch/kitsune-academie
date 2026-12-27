import { PS5DayState, AppMode, ForcedModeSetting, ScreenTimeConfig } from '../types';
import { getProfileItem, setProfileItem } from './profileStorage';

export const SCREEN_TIME_CONFIG_SUFFIX = 'screen_time_config';
export const SCREEN_TIME_CONFIG_KEY = 'kitsune_screen_time_config';

export const DEFAULT_SCREEN_TIME_CONFIG: ScreenTimeConfig = {
  screenTimeEnabled: false, // Désactivé par défaut pour tout nouveau profil
  baseMinutes: 60, // 1 heure par défaut
  allowedDays: [4, 5, 6, 0], // Jeudi (4), Vendredi (5), Samedi (6), Dimanche (0)
};

export const PS5_CONSTANTS = {
  BASE_MINUTES: 60,
  MIN_MINUTES: 15,
  MAX_MINUTES: 75,
  BONUS_FIRST_TRY: 0.75,
  PENALTY_ERROR: -1.75,
  REMEDIATION_BONUS: 0,
  CATCHUP_QUESTIONS_COUNT: 2,
  REDEMPTION_MINUTES_PER_CORRECT: 5,
  POST_GAME_CATCHUP_THRESHOLD: 45,
  POST_GAME_MINUTES_PER_CORRECT: 5,
  STORAGE_KEY_PREFIX: 'kitsune_ps5_state_',
  STORAGE_SUFFIX_PREFIX: 'ps5_state_',
  FORCED_MODE_KEY: 'kitsune_forced_mode',
  FORCED_MODE_SUFFIX: 'forced_mode',
};

export interface ScreenTimeRules {
  screenTimeEnabled: boolean;
  gentleScoring: boolean;
  questionCount: number;
  baseMinutes: number;
  minMinutes: number;
  maxMinutes: number;
  bonusFirstTry: number;
  penaltyError: number;
  catchupQuestionsCount: number;
  catchupMinutesPerCorrect: number;
  postGameCatchupThreshold: number;
  allowedDays: number[];
}

/**
 * Récupère la configuration personnalisable du temps d'écran et des jours d'écran.
 * Rétrocompatibilité : une config déjà sauvegardée sans `screenTimeEnabled` est considérée active (`true`).
 */
export function getScreenTimeConfig(profileId?: string | null): ScreenTimeConfig {
  try {
    const raw = getProfileItem(SCREEN_TIME_CONFIG_SUFFIX, profileId);
    if (raw) {
      const parsed = JSON.parse(raw);
      const screenTimeEnabled =
        typeof parsed.screenTimeEnabled === 'boolean' ? parsed.screenTimeEnabled : true;
      const baseMinutes =
        typeof parsed.baseMinutes === 'number' && parsed.baseMinutes >= 10 && parsed.baseMinutes <= 240
          ? Math.round(parsed.baseMinutes)
          : DEFAULT_SCREEN_TIME_CONFIG.baseMinutes;
      const allowedDays = Array.isArray(parsed.allowedDays)
        ? parsed.allowedDays.filter((d: unknown) => typeof d === 'number' && d >= 0 && d <= 6)
        : DEFAULT_SCREEN_TIME_CONFIG.allowedDays;
      return { screenTimeEnabled, baseMinutes, allowedDays };
    }
  } catch (e) {
    console.error('Erreur lecture screenTimeConfig:', e);
  }
  return { ...DEFAULT_SCREEN_TIME_CONFIG };
}

export function isScreenTimeEnabled(profileId?: string | null): boolean {
  return getScreenTimeConfig(profileId).screenTimeEnabled;
}

/**
 * Sauvegarde la configuration du temps d'écran et des jours d'écran
 */
export function saveScreenTimeConfig(
  config: ScreenTimeConfig,
  profileId?: string | null
): ScreenTimeConfig {
  const sanitized: ScreenTimeConfig = {
    screenTimeEnabled: Boolean(config.screenTimeEnabled),
    baseMinutes: Math.min(240, Math.max(10, Math.round(config.baseMinutes))),
    allowedDays: Array.from(new Set(config.allowedDays.filter((d) => d >= 0 && d <= 6))),
  };
  try {
    setProfileItem(SCREEN_TIME_CONFIG_SUFFIX, JSON.stringify(sanitized), profileId);
  } catch (e) {
    console.error('Erreur sauvegarde screenTimeConfig:', e);
  }
  return sanitized;
}

/**
 * Calcule dynamiquement tout le barème proportionnellement à la durée de base et à la longueur de série :
 * Ratio bienveillant ~1:2,33 (seuil neutre à 70 % : pour 60 min / 20 q => +0.75 min par réussite, -1.75 min par erreur).
 * En mode `gentleScoring === true` : zéro malus sur erreur (uniquement bonus d'effort sur les réussites).
 */
export function getScreenTimeRules(
  config: ScreenTimeConfig = getScreenTimeConfig(),
  options?: { questionCount?: number; gentleScoring?: boolean }
): ScreenTimeRules {
  const base = config.baseMinutes;
  const questionCount = Math.max(1, Math.round(options?.questionCount ?? 20));
  const gentleScoring = Boolean(options?.gentleScoring);
  const minMinutes = Math.max(5, Math.round(base * 0.25));
  const maxMinutes = Math.round(base * 1.25);
  const bonusFirstTry = Math.round(((maxMinutes - base) / questionCount) * 100) / 100;
  const penaltyError = gentleScoring
    ? 0
    : -Math.round(bonusFirstTry * (7 / 3) * 100) / 100;
  const postGameCatchupThreshold = Math.round(base * 0.75);
  const catchupMinutesPerCorrect = Math.max(2, Math.round(base / 12));

  return {
    screenTimeEnabled: config.screenTimeEnabled,
    gentleScoring,
    questionCount,
    baseMinutes: base,
    minMinutes,
    maxMinutes,
    bonusFirstTry,
    penaltyError,
    catchupQuestionsCount: PS5_CONSTANTS.CATCHUP_QUESTIONS_COUNT,
    catchupMinutesPerCorrect,
    postGameCatchupThreshold,
    allowedDays: config.allowedDays,
  };
}

/**
 * Récupère le réglage de mode forcé ('auto', 'training', 'evaluation')
 */
export function getForcedModeSetting(profileId?: string | null): ForcedModeSetting {
  try {
    const val = getProfileItem(PS5_CONSTANTS.FORCED_MODE_SUFFIX, profileId);
    if (val === 'training' || val === 'evaluation' || val === 'auto') {
      return val;
    }
  } catch (e) {
    console.error('Erreur lecture forcedMode:', e);
  }
  return 'auto';
}

export function setForcedModeSetting(mode: ForcedModeSetting, profileId?: string | null): void {
  try {
    setProfileItem(PS5_CONSTANTS.FORCED_MODE_SUFFIX, mode, profileId);
  } catch (e) {
    console.error('Erreur sauvegarde forcedMode:', e);
  }
}

/**
 * Détermine le mode actif ('training' vs 'evaluation') :
 * - Si le contrat Temps d'écran est désactivé pour ce profil : toujours 'training' (Apprentissage & Assiduité).
 * - Sinon, si forcé par les parents : applique le choix forcé.
 * - Sinon automatique selon les jours d'écran définis dans le menu Parent !
 */
export function getCurrentAppMode(date: Date = new Date(), profileId?: string | null): AppMode {
  const config = getScreenTimeConfig(profileId);
  if (!config.screenTimeEnabled) {
    return 'training';
  }
  const forced = getForcedModeSetting(profileId);
  if (forced === 'training' || forced === 'evaluation') {
    return forced;
  }
  const day = date.getDay();
  if (config.allowedDays.includes(day)) {
    return 'evaluation';
  }
  return 'training';
}

export function isPS5Day(date: Date = new Date()): boolean {
  return getCurrentAppMode(date) === 'evaluation';
}

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayName(date: Date = new Date()): string {
  const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  return days[date.getDay()];
}

export function formatAllowedDaysLabel(allowedDays: number[]): string {
  if (allowedDays.length === 0) return 'Aucun jour sélectionné';
  if (allowedDays.length === 7) return 'Tous les jours';
  const ordered = [1, 2, 3, 4, 5, 6, 0]; // Lun -> Dim
  const names: Record<number, string> = {
    1: 'Lun',
    2: 'Mar',
    3: 'Mer',
    4: 'Jeu',
    5: 'Ven',
    6: 'Sam',
    0: 'Dim',
  };
  return ordered
    .filter((d) => allowedDays.includes(d))
    .map((d) => names[d])
    .join(', ');
}

/**
 * Récupère l'état du temps d'écran du jour depuis le localStorage ou initialise avec la durée de base configurée
 */
export function getOrCreateTodayPS5State(
  customDate?: Date,
  profileId?: string | null
): PS5DayState {
  const dateKey = getTodayKey(customDate);
  const storageSuffix = `${PS5_CONSTANTS.STORAGE_SUFFIX_PREFIX}${dateKey}`;
  const rules = getScreenTimeRules(getScreenTimeConfig(profileId));

  try {
    const raw = getProfileItem(storageSuffix, profileId);
    if (raw) {
      const parsed: PS5DayState = JSON.parse(raw);
      if (parsed.initialDayMinutes === undefined) {
        parsed.initialDayMinutes = parsed.minutes;
      }
      if (parsed.firstOfficialSeriesCompleted === undefined) {
        parsed.firstOfficialSeriesCompleted = false;
      }
      if (parsed.postGameCatchupAttempted === undefined) {
        parsed.postGameCatchupAttempted = false;
      }
      if (parsed.postGameBonusMinutes === undefined) {
        parsed.postGameBonusMinutes = 0;
      }
      return parsed;
    }
  } catch (e) {
    console.error('Erreur lecture localStorage ScreenTime:', e);
  }

  const newState: PS5DayState = {
    date: dateKey,
    minutes: rules.baseMinutes,
    initialDayMinutes: rules.baseMinutes,
    firstOfficialSeriesCompleted: false,
    logs: [
      {
        timestamp: new Date().toISOString(),
        reason: `Dotation quotidienne de départ (${formatMinutes(rules.baseMinutes)})`,
        deltaMinutes: 0,
        currentTotal: rules.baseMinutes,
      },
    ],
    redemptionAttempted: false,
    isRedemptionUnlocked: false,
    postGameCatchupAttempted: false,
    postGameBonusMinutes: 0,
  };

  savePS5State(newState, profileId);
  return newState;
}

export function savePS5State(state: PS5DayState, profileId?: string | null): void {
  try {
    const storageSuffix = `${PS5_CONSTANTS.STORAGE_SUFFIX_PREFIX}${state.date}`;
    setProfileItem(storageSuffix, JSON.stringify(state), profileId);
  } catch (e) {
    console.error('Erreur sauvegarde localStorage ScreenTime:', e);
  }
}

/**
 * Enregistre le temps initial après la fin de la 1re série quotidienne officielle
 */
export function recordInitialDayEvaluationMinutes(state: PS5DayState, minutes: number): PS5DayState {
  const updated: PS5DayState = {
    ...state,
    initialDayMinutes: minutes,
    firstOfficialSeriesCompleted: true,
  };
  savePS5State(updated);
  return updated;
}

/**
 * Applique un delta de minutes avec maintien strict dans les bornes [minMinutes, maxMinutes]
 */
export function applyMinutesDelta(state: PS5DayState, delta: number, reason: string): PS5DayState {
  const rules = getScreenTimeRules();
  const newMinutesUnclamped = state.minutes + delta;
  const clampedMinutes = Math.min(
    rules.maxMinutes,
    Math.max(rules.minMinutes, Math.round(newMinutesUnclamped * 100) / 100)
  );

  const updated: PS5DayState = {
    ...state,
    minutes: clampedMinutes,
    logs: [
      ...state.logs,
      {
        timestamp: new Date().toISOString(),
        reason,
        deltaMinutes: delta,
        currentTotal: clampedMinutes,
      },
    ],
    isRedemptionUnlocked: clampedMinutes < rules.baseMinutes && !state.redemptionAttempted,
  };

  savePS5State(updated);
  return updated;
}

/**
 * Applique le Rattrapage Temps d'écran (2 questions, 1 seule tentative par question)
 */
export function applyRedemptionResult(
  state: PS5DayState,
  correctCount: number
): { state: PS5DayState; succeeded: boolean; gainedMinutes: number } {
  const rules = getScreenTimeRules();
  const rawGain = correctCount * rules.catchupMinutesPerCorrect;
  const newMinutes = Math.min(rules.baseMinutes, Math.round((state.minutes + rawGain) * 100) / 100);
  const gainedMinutes = Math.max(0, Math.round((newMinutes - state.minutes) * 100) / 100);
  const succeeded = gainedMinutes > 0;

  const logReason = succeeded
    ? `Rattrapage (${correctCount}/${rules.catchupQuestionsCount}) : +${gainedMinutes} min (total ${formatMinutes(newMinutes)})`
    : `Rattrapage (0/${rules.catchupQuestionsCount}) : +0 min, maintien à ${formatMinutes(state.minutes)}`;

  const updated: PS5DayState = {
    ...state,
    minutes: newMinutes,
    redemptionAttempted: true,
    isRedemptionUnlocked: false,
    logs: [
      ...state.logs,
      {
        timestamp: new Date().toISOString(),
        reason: logReason,
        deltaMinutes: gainedMinutes,
        currentTotal: newMinutes,
      },
    ],
  };

  savePS5State(updated);
  return { state: updated, succeeded, gainedMinutes };
}

/**
 * Applique le résultat du rattrapage post-session (2 questions, 1 seule tentative par question)
 * Additionne effectivement le bonus à `state.minutes` (borné à `rules.maxMinutes`).
 */
export function applyPostGameCatchupResult(
  state: PS5DayState,
  correctCount: number
): { state: PS5DayState; bonusMinutes: number } {
  const rules = getScreenTimeRules();
  const rawGain = correctCount * rules.catchupMinutesPerCorrect;
  const newMinutes = Math.min(
    rules.maxMinutes,
    Math.round((state.minutes + rawGain) * 100) / 100
  );
  const bonusMinutes = Math.max(0, Math.round((newMinutes - state.minutes) * 100) / 100);

  const updated: PS5DayState = {
    ...state,
    minutes: newMinutes,
    postGameCatchupAttempted: true,
    postGameBonusMinutes: bonusMinutes,
    logs: [
      ...state.logs,
      {
        timestamp: new Date().toISOString(),
        reason: `Rattrapage fin de session (${correctCount}/${rules.catchupQuestionsCount} réussies) : +${bonusMinutes} min (total ${formatMinutes(newMinutes)})`,
        deltaMinutes: bonusMinutes,
        currentTotal: newMinutes,
      },
    ],
  };

  savePS5State(updated);
  return { state: updated, bonusMinutes };
}

/**
 * Réinitialise le temps du jour à la durée de base configurée par le parent
 */
export function resetTodayPS5Time(profileId?: string | null): PS5DayState {
  const today = getTodayKey();
  const rules = getScreenTimeRules(getScreenTimeConfig(profileId));
  const resetState: PS5DayState = {
    date: today,
    minutes: rules.baseMinutes,
    initialDayMinutes: rules.baseMinutes,
    firstOfficialSeriesCompleted: false,
    logs: [
      {
        timestamp: new Date().toISOString(),
        reason: `Réinitialisation par les parents (${formatMinutes(rules.baseMinutes)})`,
        deltaMinutes: 0,
        currentTotal: rules.baseMinutes,
      },
    ],
    redemptionAttempted: false,
    isRedemptionUnlocked: false,
    postGameCatchupAttempted: false,
    postGameBonusMinutes: 0,
  };
  savePS5State(resetState, profileId);
  return resetState;
}

/**
 * Formatage lisible du temps : "1h15", "1h00", "45 min", etc.
 */
/**
 * Formate une variation de duree (exprimee en minutes, decimales possibles) en texte lisible.
 * Ex. : 0.75 \u2192 "+45 s" ; -3.75 \u2192 "-3 min 45" ; -3 \u2192 "-3 min" ; 1.5 \u2192 "+1 min 30".
 */
export function formatDeltaDuration(minutes: number): string {
  const totalSeconds = Math.round(Math.abs(minutes) * 60);
  if (totalSeconds === 0) return '0 s';

  const sign = minutes < 0 ? '-' : '+';
  if (totalSeconds < 60) return `${sign}${totalSeconds} s`;

  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return secs === 0 ? `${sign}${mins} min` : `${sign}${mins} min ${secs}`;
}

export function formatMinutes(totalMinutes: number): string {
  const rounded = Math.round(totalMinutes);
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;

  if (hours === 0) {
    return `${mins} min`;
  }
  if (mins === 0) {
    return `${hours}h00`;
  }
  return `${hours}h${String(mins).padStart(2, '0')}`;
}
