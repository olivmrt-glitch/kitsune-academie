import { Question, Level, PrimaryLevel, WeeklyDictationWord, isCollegeLevel } from '../types';
import { shuffleArray } from './spacedRepetition';
import { DUBOIS_BUYSE_WORDS, DUBOIS_BUYSE_SENTENCES } from '../data/duboisBuyseData';
import { getProfileItem, setProfileItem } from './profileStorage';

export const WEEKLY_WORDS_STORAGE_SUFFIX = 'weekly_dictation_words';
export const WEEKLY_WORDS_STORAGE_KEY = 'kitsune_weekly_dictation_words';

const DEFAULT_SAMPLE_WORDS: WeeklyDictationWord[] = [
  {
    id: 'ww_default_1',
    word: 'aujourd\'hui',
    sentence: 'Aujourd\'hui, nous faisons une dictée en classe.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ww_default_2',
    word: 'toujours',
    sentence: 'Le renard trouve toujours son chemin dans la forêt.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ww_default_3',
    word: 'une chambre',
    sentence: 'Il range ses livres dans une chambre bien éclairée.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ww_default_4',
    word: 'impossible',
    sentence: 'Rien n\'est impossible quand on s\'entraîne régulièrement.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ww_default_5',
    word: 'beaucoup',
    sentence: 'Il y a beaucoup d\'étoiles dans le ciel ce soir.',
    createdAt: new Date().toISOString(),
  },
];

/**
 * Normalise une chaîne saisie en dictée pour comparer l'orthographe et les accents
 * sans pénaliser les doubles espaces, les apostrophes typographiques ou un point final optionnel.
 */
export function normalizeDictationText(input: string): string {
  return input
    .trim()
    .replace(/[’`´]/g, "'")
    .replace(/œ/gi, (m) => (m === 'Œ' ? 'oe' : 'oe'))
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/g, '')
    .trim()
    .toLowerCase();
}

export function isDictationAnswerCorrect(userInput: string, targetText: string): boolean {
  if (!userInput || !userInput.trim()) return false;
  return normalizeDictationText(userInput) === normalizeDictationText(targetText);
}

/**
 * Récupère la liste des mots de la semaine enregistrés
 */
export function getWeeklyWords(profileId?: string | null): WeeklyDictationWord[] {
  try {
    const raw = getProfileItem(WEEKLY_WORDS_STORAGE_SUFFIX, profileId);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Erreur lecture weeklyWords:', e);
  }
  return [...DEFAULT_SAMPLE_WORDS];
}

export function saveWeeklyWords(
  words: WeeklyDictationWord[],
  profileId?: string | null
): void {
  try {
    setProfileItem(WEEKLY_WORDS_STORAGE_SUFFIX, JSON.stringify(words), profileId);
  } catch (e) {
    console.error('Erreur sauvegarde weeklyWords:', e);
  }
}

export function addWeeklyWord(
  word: string,
  sentence?: string,
  profileId?: string | null
): WeeklyDictationWord[] {
  const cleanWord = word.trim();
  if (!cleanWord) return getWeeklyWords(profileId);

  const current = getWeeklyWords(profileId);
  const newItem: WeeklyDictationWord = {
    id: `ww_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    word: cleanWord,
    sentence: sentence?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  const updated = [...current, newItem];
  saveWeeklyWords(updated, profileId);
  return updated;
}

/**
 * Ajoute plusieurs mots d'un coup (séparés par retours à la ligne, virgules ou points-virgules).
 * Format accepté par ligne : "mot" ou "mot | phrase d'exemple"
 */
export function addBulkWeeklyWords(
  rawText: string,
  profileId?: string | null
): WeeklyDictationWord[] {
  const lines = rawText
    .split(/[\n,;]+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return getWeeklyWords(profileId);

  const current = getWeeklyWords(profileId);
  const existingNormalized = new Set(current.map((w) => normalizeDictationText(w.word)));
  const added: WeeklyDictationWord[] = [];

  lines.forEach((entry, idx) => {
    const [wordPart, sentencePart] = entry.split('|').map((s) => s.trim());
    if (!wordPart) return;
    const norm = normalizeDictationText(wordPart);
    if (existingNormalized.has(norm)) return;
    existingNormalized.add(norm);

    added.push({
      id: `ww_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      word: wordPart,
      sentence: sentencePart || undefined,
      createdAt: new Date().toISOString(),
    });
  });

  const updated = [...current, ...added];
  saveWeeklyWords(updated, profileId);
  return updated;
}

export function removeWeeklyWord(
  id: string,
  profileId?: string | null
): WeeklyDictationWord[] {
  const updated = getWeeklyWords(profileId).filter((w) => w.id !== id);
  saveWeeklyWords(updated, profileId);
  return updated;
}

export function clearWeeklyWords(profileId?: string | null): WeeklyDictationWord[] {
  saveWeeklyWords([], profileId);
  return [];
}

/**
 * Ajoute automatiquement un échantillon de N mots Dubois-Buyse du niveau choisi
 * (avec leur phrase de contexte issue des 100 phrases du niveau si disponible)
 */
const BREVET_DICTATION_SAMPLE: { word: string; sentence: string }[] = [
  { word: 'néanmoins', sentence: 'La démonstration est complexe ; néanmoins, elle reste parfaitement rigoureuse.' },
  { word: 'vraisemblablement', sentence: 'Ce phénomène s’explique vraisemblablement par une réaction chimique exothermique.' },
  { word: 'un armistice', sentence: 'L’armistice du 11 novembre 1918 met fin aux combats de la Première Guerre mondiale.' },
  { word: 'la souveraineté', sentence: 'La souveraineté nationale appartient au peuple qui l’exerce par ses représentants.' },
  { word: 'un écosystème', sentence: 'Le réchauffement climatique bouleverse durablement cet écosystème fragile.' },
  { word: 'une métaphore', sentence: 'Le poète emploie une métaphore filée pour évoquer la fuite du temps.' },
  { word: 'parallèlement', sentence: 'Parallèlement à l’industrialisation, les métropoles se développent rapidement.' },
  { word: 'l’hypoténuse', sentence: 'Dans un triangle rectangle, l’hypoténuse est le côté opposé à l’angle droit.' },
  { word: 'irrémédiablement', sentence: 'Sans action rapide, certaines ressources seraient irrémédiablement épuisées.' },
  { word: 'un référendum', sentence: 'La Constitution de la Ve République a été adoptée par référendum en 1958.' },
  { word: 'un hémisphère', sentence: 'Les saisons sont inversées entre l’hémisphère Nord et l’hémisphère Sud.' },
  { word: 'courageusement', sentence: 'Les résistants ont lutté courageusement contre l’occupation.' },
];

export function addDuboisBuyseSampleToWeeklyWords(
  level: Level,
  count: number = 8,
  profileId?: string | null
): WeeklyDictationWord[] {
  const current = getWeeklyWords(profileId);
  const existingNorm = new Set(current.map((w) => normalizeDictationText(w.word)));

  if (isCollegeLevel(level)) {
    const brevetCandidates = shuffleArray(BREVET_DICTATION_SAMPLE).filter(
      (item) => !existingNorm.has(normalizeDictationText(item.word))
    );
    const pickedBrevet = brevetCandidates.slice(0, count).map((item, idx) => ({
      id: `ww_dnb_${Date.now()}_${idx}`,
      word: item.word,
      sentence: item.sentence,
      createdAt: new Date().toISOString(),
    }));
    const updatedBrevet = [...current, ...pickedBrevet];
    saveWeeklyWords(updatedBrevet, profileId);
    return updatedBrevet;
  }

  const primaryLevel: PrimaryLevel = level;
  const candidateWords = shuffleArray(DUBOIS_BUYSE_WORDS[primaryLevel]).filter(
    (w) => !existingNorm.has(normalizeDictationText(w))
  );
  const sentences = DUBOIS_BUYSE_SENTENCES[primaryLevel];

  const picked = candidateWords.slice(0, count).map((word, idx) => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-ZÀ-ÿœŒ])${escaped}([^a-zA-ZÀ-ÿœŒ]|$)`, 'i');
    const matchedSentence = sentences.find((s) => regex.test(s));

    return {
      id: `ww_db_${level}_${Date.now()}_${idx}`,
      word,
      sentence: matchedSentence,
      createdAt: new Date().toISOString(),
    };
  });

  const updated = [...current, ...picked];
  saveWeeklyWords(updated, profileId);
  return updated;
}

/**
 * Génère la série d'entraînement spécifique « Mots de la semaine » (avec voix automatique !)
 */
export function buildWeeklyWordsSeries(level: Level): Question[] {
  const words = shuffleArray(getWeeklyWords());

  return words.map((item, idx) => {
    const instructionSpeech = 'Écoute attentivement et écris le mot de la semaine au clavier.';
    const epelledLetters = item.word.split('').join(' - ');

    return {
      id: `weekly_dict_${item.id}_${idx}`,
      level,
      category: isCollegeLevel(level) ? 'brevet_francais' : 'orthographe_dictee',
      type: 'dictation_input',
      prompt: '📝 Mot de la semaine : écoute bien puis écris le mot au clavier.',
      textToSpeak: item.sentence
        ? `${instructionSpeech} Dans la phrase : ${item.sentence} Écris : ${item.word}`
        : `${instructionSpeech} Écris : ${item.word}`,
      dictationPayload: {
        targetText: item.word,
        contextSentence: item.sentence,
        instructionSpeech,
        mode: 'weekly_words',
      },
      correctAnswer: item.word,
      ruleTitle: 'Orthographe du mot de la semaine',
      explanation: item.sentence
        ? `Le mot s'écrit « ${item.word} » (${epelledLetters}). Exemple : « ${item.sentence} »`
        : `Le mot à retenir s'écrit « ${item.word} » (${epelledLetters}).`,
      foxTip: 'Observe bien chaque lettre et les accents du mot pour le photographier dans ta mémoire !',
    };
  });
}
