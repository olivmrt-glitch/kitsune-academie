/// <reference types="vite/client" />
/**
 * Moteur déterministe « Surprise du Jour » pour la mascotte Kitsune (Primaire CE1-CM2)
 * - Tirage 100% automatique basé sur la date locale (YYYY-MM-DD)
 * - 7 tenues cartoon + 3 mises en scène d'accueil + saison + moment de la journée
 * - Aperçu développeur invisible en mode DEV uniquement (?kitsune=...&scene=...)
 */

import { getProfileItem } from './profileStorage';

export type KitsuneDailyOutfit =
  | 'soccer'
  | 'wizard'
  | 'astronaut'
  | 'artist'
  | 'chef'
  | 'dj'
  | 'superhero';

export type KitsuneHomeScene = 'showcase' | 'swing' | 'hide_and_seek';

export type KitsuneSeason = 'winter' | 'spring' | 'summer' | 'autumn';

export type KitsuneDayPeriod = 'morning' | 'day' | 'evening';

export type KitsuneCelebrationType = 'jump' | 'soccer' | 'magic' | 'superjump';

export interface KitsuneDailyState {
  dateKey: string;
  outfit: KitsuneDailyOutfit;
  outfitLabel: string;
  scene: KitsuneHomeScene;
  season: KitsuneSeason;
  isDecember: boolean;
  period: KitsuneDayPeriod;
  greeting: string;
  isDevOverride: boolean;
  devForcedCelebration?: KitsuneCelebrationType;
  devForcedDetective?: boolean;
}

export const ALL_KITSUNE_OUTFITS: KitsuneDailyOutfit[] = [
  'soccer',
  'wizard',
  'astronaut',
  'artist',
  'chef',
  'dj',
  'superhero',
];

export const ALL_KITSUNE_SCENES: KitsuneHomeScene[] = [
  'showcase',
  'swing',
  'hide_and_seek',
];

const OUTFIT_LABELS: Record<KitsuneDailyOutfit, string> = {
  soccer: 'Kitsune Footballeur',
  wizard: 'Kitsune Magicien',
  astronaut: 'Kitsune Astronaute',
  artist: 'Kitsune Artiste',
  chef: 'Kitsune Pâtissier',
  dj: 'Kitsune DJ',
  superhero: 'Super-Kitsune',
};

const OUTFIT_WINKS: Record<KitsuneDailyOutfit, string> = {
  soccer: 'Prêt à marquer un super but du savoir aujourd’hui ?',
  wizard: 'Abracadabra ! On fait apparaître des bonnes réponses ?',
  astronaut: 'Décollage imminent vers la planète des champions !',
  artist: 'À nos pinceaux : on va peindre une super série !',
  chef: 'Ma recette du jour : un peu de calme et plein d’astuces !',
  dj: 'Monte le rythme des neurones, c’est parti !',
  superhero: 'Cape prête ! Ensemble, aucun piège ne nous résiste !',
};

const PERIOD_GREETINGS: Record<KitsuneDayPeriod, string[]> = {
  morning: [
    'Bonjour champion !',
    'Coucou du matin !',
    'Bien réveillé ?',
  ],
  day: [
    'Coucou ! Ravi de te revoir !',
    'Salut l’explorateur !',
    'Prêt pour le défi du jour ?',
  ],
  evening: [
    'Bonsoir ! Petite séance tranquille avant de se reposer ?',
    'Coucou du soir ! On termine la journée en beauté ?',
    'Bonsoir champion !',
  ],
};

const SEASON_WINKS: Record<KitsuneSeason, string> = {
  winter: '❄️',
  spring: '🌸',
  summer: '☀️',
  autumn: '🍂',
};

/**
 * Hash FNV-1a 32-bit simple et déterministe
 */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function getLocalDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getKitsuneSeason(now: Date = new Date()): { season: KitsuneSeason; isDecember: boolean } {
  const m = now.getMonth(); // 0..11
  const isDecember = m === 11;
  if (m === 11 || m <= 1) return { season: 'winter', isDecember };
  if (m >= 2 && m <= 4) return { season: 'spring', isDecember: false };
  if (m >= 5 && m <= 7) return { season: 'summer', isDecember: false };
  return { season: 'autumn', isDecember: false };
}

export function getKitsuneDayPeriod(now: Date = new Date()): KitsuneDayPeriod {
  const h = now.getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 18) return 'day';
  return 'evening';
}

/**
 * Vérifie si l'utilisateur préfère les animations apaisées (préférence OS ou localStorage)
 */
export function isCalmMascotEnabled(profileId?: string | null): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (getProfileItem('calm_mascot', profileId) === 'true') {
      return true;
    }
  } catch {
    // ignore storage errors
  }
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

/**
 * Calcule la surprise du jour (déterministe par date locale YYYY-MM-DD).
 * En mode DEV uniquement (import.meta.env.DEV), autorise les paramètres d'URL :
 *   ?kitsune=soccer|wizard|astronaut|artist|chef|dj|superhero
 *   &scene=showcase|swing|hide_and_seek
 *   &season=winter|spring|summer|autumn
 *   &celebration=jump|soccer|magic|superjump
 *   &detective=1
 */
export function getKitsuneDailyState(now: Date = new Date()): KitsuneDailyState {
  const dateKey = getLocalDateKey(now);
  const outfitIdx = hashString(`kitsune-outfit-${dateKey}`) % ALL_KITSUNE_OUTFITS.length;
  const sceneIdx = hashString(`kitsune-scene-${dateKey}-v2`) % ALL_KITSUNE_SCENES.length;
  const greetingIdx = hashString(`kitsune-greet-${dateKey}`) % 3;

  let outfit: KitsuneDailyOutfit = ALL_KITSUNE_OUTFITS[outfitIdx];
  let scene: KitsuneHomeScene = ALL_KITSUNE_SCENES[sceneIdx];
  let { season, isDecember } = getKitsuneSeason(now);
  const period = getKitsuneDayPeriod(now);
  let isDevOverride = false;
  let devForcedCelebration: KitsuneCelebrationType | undefined;
  let devForcedDetective = false;

  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramOutfit = params.get('kitsune') as KitsuneDailyOutfit | null;
    const paramScene = params.get('scene') as KitsuneHomeScene | null;
    const paramSeason = params.get('season') as KitsuneSeason | null;
    const paramCelebration = params.get('celebration') as KitsuneCelebrationType | null;
    const paramDetective = params.get('detective');

    if (paramOutfit && ALL_KITSUNE_OUTFITS.includes(paramOutfit)) {
      outfit = paramOutfit;
      isDevOverride = true;
    }
    if (paramScene && ALL_KITSUNE_SCENES.includes(paramScene)) {
      scene = paramScene;
      isDevOverride = true;
    }
    if (paramSeason && (['winter', 'spring', 'summer', 'autumn'] as KitsuneSeason[]).includes(paramSeason)) {
      season = paramSeason;
      isDecember = paramSeason === 'winter';
      isDevOverride = true;
    }
    if (
      paramCelebration &&
      (['jump', 'soccer', 'magic', 'superjump'] as KitsuneCelebrationType[]).includes(paramCelebration)
    ) {
      devForcedCelebration = paramCelebration;
      isDevOverride = true;
    }
    if (paramDetective === '1' || paramDetective === 'true') {
      devForcedDetective = true;
      isDevOverride = true;
    }
  }

  const periodPrefix = PERIOD_GREETINGS[period][greetingIdx % PERIOD_GREETINGS[period].length];
  const seasonEmoji = SEASON_WINKS[season];
  const greeting = `${periodPrefix} ${seasonEmoji} ${OUTFIT_WINKS[outfit]}`;

  return {
    dateKey,
    outfit,
    outfitLabel: OUTFIT_LABELS[outfit],
    scene,
    season,
    isDecember,
    period,
    greeting,
    isDevOverride,
    devForcedCelebration,
    devForcedDetective,
  };
}
