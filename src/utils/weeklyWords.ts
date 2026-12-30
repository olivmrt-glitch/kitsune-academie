import { Question, Level, PrimaryLevel, WeeklyDictationWord, isCollegeLevel } from '../types';
import { shuffleArray } from './spacedRepetition';
import { DUBOIS_BUYSE_WORDS, DUBOIS_BUYSE_SENTENCES } from '../data/duboisBuyseData';
import { getProfileItem, setProfileItem } from './profileStorage';
import { buildBlindWordOrthoHint } from './hintSanitizer';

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

export interface DictationEvaluationResult {
  isCorrect: boolean;
  matchedWithAccentTolerance: boolean;
  normalizedExpected: string;
}

export interface CharDiffSegment {
  char: string;
  status: 'equal' | 'accent' | 'missing' | 'extra';
}

export interface DictationCharDiff {
  userSegments: CharDiffSegment[];
  expectedSegments: CharDiffSegment[];
}

/**
 * Supprime les accents, trémas et cédilles (é -> e, ç -> c, ï -> i, etc.).
 */
export function stripFrenchDiacritics(input: string): string {
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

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

/**
 * Évalue une réponse de dictée avec support optionnel de la tolérance aux accents.
 */
export function evaluateDictationAnswer(
  userInput: string,
  targetText: string,
  options?: { accentTolerant?: boolean }
): DictationEvaluationResult {
  const normalizedExpected = normalizeDictationText(targetText);
  if (!userInput || !userInput.trim()) {
    return {
      isCorrect: false,
      matchedWithAccentTolerance: false,
      normalizedExpected,
    };
  }

  const normalizedInput = normalizeDictationText(userInput);
  if (normalizedInput === normalizedExpected) {
    return {
      isCorrect: true,
      matchedWithAccentTolerance: false,
      normalizedExpected,
    };
  }

  if (
    options?.accentTolerant &&
    stripFrenchDiacritics(normalizedInput) === stripFrenchDiacritics(normalizedExpected)
  ) {
    return {
      isCorrect: true,
      matchedWithAccentTolerance: true,
      normalizedExpected,
    };
  }

  return {
    isCorrect: false,
    matchedWithAccentTolerance: false,
    normalizedExpected,
  };
}

export function isDictationAnswerCorrect(
  userInput: string,
  targetText: string,
  options?: { accentTolerant?: boolean }
): boolean {
  return evaluateDictationAnswer(userInput, targetText, options).isCorrect;
}

/**
 * Construit un indice « squelette » pour la dictée :
 * - Mot simple : ex. "bonjour" -> "b _ _ _ _ _ r (7 lettres)"
 * - Phrase / plusieurs mots : affiche la 1re lettre et les tirets de chaque mot.
 */
export function buildWordSkeleton(expected: string): string {
  const cleaned = expected.trim();
  if (!cleaned) return '';

  const words = cleaned.split(/\s+/);
  const isLetter = (ch: string) => /[a-zA-ZÀ-ÿœŒ]/.test(ch);

  if (words.length === 1) {
    const chars = Array.from(words[0]);
    const letterCount = chars.filter(isLetter).length;
    const unitLabel = letterCount > 1 ? 'lettres' : 'lettre';

    if (chars.length <= 1) {
      return `_ (${letterCount} ${unitLabel})`;
    }
    if (chars.length === 2) {
      return `${chars[0]} _ (${letterCount} ${unitLabel})`;
    }

    const skeletonChars = chars.map((ch, idx) => {
      if (idx === 0 || idx === chars.length - 1 || !isLetter(ch)) {
        return ch;
      }
      return '_';
    });
    return `${skeletonChars.join(' ')} (${letterCount} ${unitLabel})`;
  }

  const skeletonWords = words.map((word) => {
    const chars = Array.from(word);
    let revealedFirst = false;
    return chars
      .map((ch) => {
        if (!isLetter(ch)) return ch;
        if (!revealedFirst) {
          revealedFirst = true;
          return ch;
        }
        return '_';
      })
      .join('');
  });

  return `${skeletonWords.join('  ')} (${words.length} mots)`;
}

/**
 * Calcule un diff visuel lettre-par-lettre entre la saisie de l'élève et la graphie attendue.
 */
export function computeCharDiff(userInput: string, expected: string): DictationCharDiff {
  const u = Array.from(normalizeDictationText(userInput));
  const e = Array.from(normalizeDictationText(expected));
  const m = u.length;
  const n = e.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const exactMatch = u[i - 1] === e[j - 1];
      const accentMatch =
        !exactMatch && stripFrenchDiacritics(u[i - 1]) === stripFrenchDiacritics(e[j - 1]);

      let best = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1);
      if (exactMatch) {
        best = Math.min(best, dp[i - 1][j - 1]);
      } else if (accentMatch) {
        best = Math.min(best, dp[i - 1][j - 1] + 0.5);
      }
      dp[i][j] = best;
    }
  }

  const userSegments: CharDiffSegment[] = [];
  const expectedSegments: CharDiffSegment[] = [];

  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const exactMatch = u[i - 1] === e[j - 1];
      const accentMatch =
        !exactMatch && stripFrenchDiacritics(u[i - 1]) === stripFrenchDiacritics(e[j - 1]);

      if (exactMatch && dp[i][j] === dp[i - 1][j - 1]) {
        userSegments.push({ char: u[i - 1], status: 'equal' });
        expectedSegments.push({ char: e[j - 1], status: 'equal' });
        i--;
        j--;
        continue;
      }
      if (accentMatch && Math.abs(dp[i][j] - (dp[i - 1][j - 1] + 0.5)) < 1e-6) {
        userSegments.push({ char: u[i - 1], status: 'accent' });
        expectedSegments.push({ char: e[j - 1], status: 'accent' });
        i--;
        j--;
        continue;
      }
    }

    if (i > 0 && Math.abs(dp[i][j] - (dp[i - 1][j] + 1)) < 1e-6) {
      userSegments.push({ char: u[i - 1], status: 'extra' });
      i--;
    } else if (j > 0) {
      expectedSegments.push({ char: e[j - 1], status: 'missing' });
      j--;
    } else {
      break;
    }
  }

  userSegments.reverse();
  expectedSegments.reverse();

  return { userSegments, expectedSegments };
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
export function buildWeeklyWordsSeries(level: Level, profileId?: string | null): Question[] {
  const words = shuffleArray(getWeeklyWords(profileId));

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
      foxTip: buildBlindWordOrthoHint(item.word),
      postAnswerMnemonic: `Épellation à photographier : ${epelledLetters}`,
    };
  });
}
