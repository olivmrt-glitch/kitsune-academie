import { DifficultyTier, Level, Question, QuestionCategory } from '../types';
import {
  CM1_LESSON_SHEETS,
  CM1_SHEET_BY_ID,
  buildCm1FlashQuizForSheet,
  getRecommendedCm1Sheets,
  isQuestionAlreadyCm1Lacune,
  recordCm1SheetOutcome,
  resolveCm1LessonSheet,
} from '../data/cm1LessonSheets';
import {
  CYCLE_LESSON_SHEETS,
  CYCLE_SHEET_BY_ID,
  LessonSheet,
  LessonSheetSubjectGroup,
} from '../data/cycleLessonSheets';
import {
  COMPETENCE_BY_CODE,
  LEVEL_CURRICULUM_META,
  getCategoryDisplayForLevel,
  resolveQuestionCompetence,
} from '../data/curriculumReferentiel';
import { ALL_QUESTIONS } from '../data/questionsBank';
import {
  generateProceduralForCompetence,
  isProceduralCategory,
} from './proceduralGenerators';
import {
  getActiveRemediationQuestions,
  getSpacedRepetitionQueue,
  prepareQuestion,
  resolveQuestionSrsKey,
  shuffleArray,
} from './spacedRepetition';
import { getProfileItem, setProfileItem } from './profileStorage';

export type { LessonSheet, LessonSheetSubjectGroup };

const SHEET_VIEWED_SUFFIX = 'lesson_sheets_viewed_v1';
const SHEET_LACUNES_SUFFIX = 'lesson_sheets_lacunes_v1';

interface SheetLacuneEntry {
  sheetId: string;
  activeErrors: number;
  consecutivePasses: number;
  lastErrorAt: string;
}

/**
 * Retourne toutes les Fiches Mémo disponibles pour un niveau donné :
 * - Les 20 fiches dédiées CM1 pour 'CM1'
 * - Les 8 fiches piliers du cycle correspondant pour CE1, CE2, CM2, 6EME, 5EME, 4EME, 3EME
 */
export function getLessonSheetsForLevel(level: Level): LessonSheet[] {
  if (level === 'CM1') {
    return CM1_LESSON_SHEETS;
  }
  return CYCLE_LESSON_SHEETS.filter((s) => s.levels?.includes(level));
}

export function getLessonSheetById(sheetId: string): LessonSheet | null {
  return CM1_SHEET_BY_ID[sheetId] || CYCLE_SHEET_BY_ID[sheetId] || null;
}

function mapCategoryToSubjectGroup(category: QuestionCategory, level: Level): LessonSheetSubjectGroup {
  if (category.startsWith('orthographe_')) return 'Orthographe';
  if (
    category.startsWith('conjugaison_') ||
    category.startsWith('grammaire_') ||
    category === 'lexique_synonymes' ||
    category === 'brevet_francais'
  ) {
    return 'Français';
  }
  if (category.startsWith('maths_') || category === 'brevet_maths') {
    return 'Mathématiques';
  }
  if (category === 'brevet_sciences') return 'Sciences';
  if (
    category === 'anglais_initiation' ||
    category === 'brevet_anglais' ||
    category === 'brevet_espagnol'
  ) {
    return level === 'CM1' ? 'Anglais' : 'Langues';
  }
  return 'Histoire-Géo & Culture';
}

/**
 * Assemble une micro-fiche pédagogique en 4 blocs à la volée à partir du référentiel
 * et des métadonnées de la question lorsqu'aucune fiche pilier ne couvre exactement la notion.
 */
function buildAutoSynthesizedSheet(question: Question): LessonSheet {
  const comp = resolveQuestionCompetence(question);
  const catDisplay = getCategoryDisplayForLevel(question.category, question.level);
  const levelLabel = LEVEL_CURRICULUM_META[question.level].label;
  const answerStr =
    typeof question.correctAnswer === 'object' && question.correctAnswer !== null
      ? Array.isArray(question.correctAnswer)
        ? question.correctAnswer.join(' ')
        : 'Voir la correction guidée'
      : String(question.correctAnswer);

  return {
    id: `auto_${comp.code.toLowerCase()}`,
    title: question.ruleTitle || `${catDisplay.subject} — ${comp.domain}`,
    subtitle: `Synthèse rapide • Niveau ${levelLabel}`,
    subjectGroup: mapCategoryToSubjectGroup(question.category, question.level),
    icon: catDisplay.icon || '📘',
    levels: [question.level],
    competenceCodes: [comp.code],
    categories: [question.category],
    referentielSource: comp.sourceRef,
    readingSeconds: 20,
    keyRule: question.explanation || comp.officialAttendu,
    methodSteps: [
      `Attendu officiel (${levelLabel}) : ${comp.officialAttendu}`,
      'Relis attentivement la consigne et repère les indices clés avant de choisir ou saisir ta réponse.',
      question.hint
        ? `Repère méthode : ${question.hint}`
        : 'Vérifie la cohérence de ta réponse en relisant la phrase ou le calcul complet.',
    ],
    workedExample: {
      situation: question.prompt,
      resolution: `Réponse attendue : ${answerStr}.`,
    },
    trap: {
      wrong: 'Répondre trop vite sans vérifier les indices de la consigne ni relire la règle.',
      right: 'Prends 5 secondes pour appliquer la règle étape par étape avant de valider.',
    },
    mnemonic:
      question.foxTip ||
      `Retiens l'idée centrale de « ${question.ruleTitle || comp.domain} » et vérifie toujours ta réponse !`,
    isAutoSynthesized: true,
  };
}

/**
 * Trouve la meilleure Fiche Mémo pour une question donnée (tous niveaux CE1 → 3ème).
 * 1. CM1 : utilise les 20 fiches CM1 existantes sans modification.
 * 2. Autres niveaux : score les 8 fiches piliers du cycle (subType, mots-clés, code compétence, catégorie).
 * 3. Secours : synthèse auto-assemblée en 4 blocs (`isAutoSynthesized: true`).
 */
export function findLessonSheetForQuestion(question: Question): LessonSheet {
  if (question.level === 'CM1') {
    return resolveCm1LessonSheet(question);
  }

  const candidates = getLessonSheetsForLevel(question.level);
  const comp = resolveQuestionCompetence(question);
  const compCode = question.competenceCode || comp.code;
  const searchText = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`.toLowerCase();

  let bestSheet: LessonSheet | null = null;
  let bestScore = 0;

  for (const sheet of candidates) {
    let score = 0;

    // 1. Correspondance explicite orthoSubTypes (très discriminante en orthographe)
    if (question.subType && sheet.orthoSubTypes?.includes(question.subType)) {
      score += 45;
    }

    // 2. Correspondance par mots-clés discriminants (crucial pour brevet_maths / brevet_francais)
    if (sheet.keywords && sheet.keywords.length > 0) {
      let kwHits = 0;
      for (const kw of sheet.keywords) {
        if (searchText.includes(kw.toLowerCase())) {
          kwHits++;
        }
      }
      if (kwHits > 0) {
        score += 25 + Math.min(kwHits, 3) * 10;
      }
    }

    // 3. Correspondance exacte de code compétence ou préfixe
    if (sheet.competenceCodes.includes(compCode)) {
      score += 30;
    } else if (sheet.competencePrefixes?.some((p) => compCode.startsWith(p))) {
      score += 22;
    }

    // 4. Correspondance de catégorie
    if (sheet.categories.includes(question.category)) {
      score += 15;
    }

    // Ne retenir une fiche pilier que si elle correspond réellement au domaine/catégorie de la question
    const matchesDomain =
      sheet.categories.includes(question.category) ||
      sheet.competenceCodes.includes(compCode) ||
      Boolean(sheet.competencePrefixes?.some((p) => compCode.startsWith(p)));

    if (matchesDomain && score > bestScore) {
      bestScore = score;
      bestSheet = sheet;
    }
  }

  if (bestSheet && bestScore >= 15) {
    return bestSheet;
  }

  return buildAutoSynthesizedSheet(question);
}

/**
 * Trouve une Fiche Mémo existante (CM1 ou pilier Cycle 2/3/4) pour un couple (level, competenceCode, category).
 * Retourne `null` si aucune fiche pilier ne couvre cette compétence (ex. LV1/LV2, Sciences 6ème).
 */
export function findLessonSheetByCompetence(
  level: Level,
  competenceCode: string,
  category?: QuestionCategory
): LessonSheet | null {
  const sheets = getLessonSheetsForLevel(level);

  // 1. Correspondance exacte sur competenceCodes
  const exact = sheets.find((s) => s.competenceCodes.includes(competenceCode));
  if (exact) return exact;

  // 2. Correspondance sur préfixe
  const byPrefix = sheets.find((s) =>
    s.competencePrefixes?.some((p) => competenceCode.startsWith(p))
  );
  if (byPrefix) return byPrefix;

  // 3. Correspondance sur catégorie (en vérifiant le référentiel si category omise)
  const resolvedCategory = category || COMPETENCE_BY_CODE[competenceCode]?.category;
  if (resolvedCategory) {
    const byCat = sheets.find((s) => s.categories.includes(resolvedCategory));
    if (byCat) return byCat;
  }

  return null;
}

/**
 * Texte de synthèse vocale complet pour n'importe quelle Fiche Mémo (CM1, Cycle 2/3/4 ou auto-assemblée).
 */
export function buildLessonSheetSpeechText(sheet: LessonSheet): string {
  const stepsText = sheet.methodSteps
    .map((s, idx) => `Étape ${idx + 1} : ${s}`)
    .join(' ');
  return [
    `Fiche mémo : ${sheet.title}.`,
    `L'essentiel à retenir : ${sheet.keyRule}`,
    `La méthode : ${stepsText}`,
    `Exemple : ${sheet.workedExample.situation} ${sheet.workedExample.resolution}`,
    `Attention au piège : évite de ${sheet.trap.wrong} Bon réflexe : ${sheet.trap.right}`,
    `Astuce mémo : ${sheet.mnemonic}`,
  ].join(' ');
}

// ============================================================================
// SUIVI DE PROGRESSION DES FICHES PAR PROFIL ENFANT (TOUS NIVEAUX)
// ============================================================================

export function getViewedLessonSheetIds(profileId?: string | null): Set<string> {
  try {
    const raw = getProfileItem(SHEET_VIEWED_SUFFIX, profileId);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function markLessonSheetViewed(sheetId: string, profileId?: string | null): void {
  if (!sheetId || sheetId.startsWith('auto_')) return;
  try {
    const set = getViewedLessonSheetIds(profileId);
    if (!set.has(sheetId)) {
      set.add(sheetId);
      setProfileItem(SHEET_VIEWED_SUFFIX, JSON.stringify(Array.from(set)), profileId);
    }
  } catch {
    // ignore storage quota errors
  }
}

function getSheetLacuneStats(profileId?: string | null): Record<string, SheetLacuneEntry> {
  try {
    const raw = getProfileItem(SHEET_LACUNES_SUFFIX, profileId);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveSheetLacuneStats(
  stats: Record<string, SheetLacuneEntry>,
  profileId?: string | null
): void {
  try {
    setProfileItem(SHEET_LACUNES_SUFFIX, JSON.stringify(stats), profileId);
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Enregistre l'issue d'une question pour le suivi des Fiches Mémo (CM1 + Cycles 2/3/4).
 */
export function recordLessonSheetOutcome(
  question: Question,
  initialSuccess: boolean,
  profileId?: string | null
): void {
  if (question.level === 'CM1') {
    recordCm1SheetOutcome(question, initialSuccess);
    return;
  }

  const sheet = findLessonSheetForQuestion(question);
  if (sheet.isAutoSynthesized) return;

  const stats = getSheetLacuneStats(profileId);
  const existing = stats[sheet.id];

  if (!initialSuccess) {
    stats[sheet.id] = {
      sheetId: sheet.id,
      activeErrors: (existing?.activeErrors || 0) + 1,
      consecutivePasses: 0,
      lastErrorAt: new Date().toISOString(),
    };
    saveSheetLacuneStats(stats, profileId);
  } else if (existing) {
    const nextPasses = (existing.consecutivePasses || 0) + 1;
    if (nextPasses >= 2) {
      delete stats[sheet.id];
    } else {
      stats[sheet.id] = {
        ...existing,
        consecutivePasses: nextPasses,
      };
    }
    saveSheetLacuneStats(stats, profileId);
  }
}

/**
 * Détermine si une question correspond à une erreur répétée (failuresCount >= 2 en SRS ou lacune déjà active).
 */
export function isQuestionRepeatedLacune(
  question: Question,
  profileId?: string | null
): { isRepeated: boolean; failuresCount: number } {
  const spaced = getSpacedRepetitionQueue(profileId);
  const srsKey = resolveQuestionSrsKey(question);
  const meta = spaced[srsKey] || spaced[question.id];
  const failuresCount = meta?.failuresCount || 0;

  if (failuresCount >= 2) {
    return { isRepeated: true, failuresCount };
  }

  if (question.level === 'CM1') {
    const alreadyCm1 = isQuestionAlreadyCm1Lacune(question);
    return { isRepeated: alreadyCm1, failuresCount: Math.max(failuresCount, alreadyCm1 ? 2 : 0) };
  }

  const sheet = findLessonSheetForQuestion(question);
  if (!sheet.isAutoSynthesized) {
    const stats = getSheetLacuneStats(profileId);
    const activeErr = stats[sheet.id]?.activeErrors || 0;
    if (activeErr >= 2) {
      return { isRepeated: true, failuresCount: Math.max(failuresCount, activeErr) };
    }
  }

  return { isRepeated: false, failuresCount };
}

/**
 * Liste ordonnée des Fiches Mémo recommandées en priorité pour un niveau donné.
 */
export function getRecommendedLessonSheets(
  level: Level,
  profileId?: string | null
): Array<{
  sheet: LessonSheet;
  lacuneCount: number;
  lastErrorAt: string;
}> {
  if (level === 'CM1') {
    return getRecommendedCm1Sheets();
  }

  const levelSheets = getLessonSheetsForLevel(level);
  const levelSheetById = new Map(levelSheets.map((s) => [s.id, s]));
  const map = new Map<string, { sheet: LessonSheet; lacuneCount: number; lastErrorAt: string }>();

  const spacedDict = getSpacedRepetitionQueue(profileId);
  const activeQuestions = getActiveRemediationQuestions(level, profileId);
  for (const q of activeQuestions) {
    const sheet = findLessonSheetForQuestion(q);
    if (sheet.isAutoSynthesized || !levelSheetById.has(sheet.id)) continue;
    const srsKey = resolveQuestionSrsKey(q);
    const meta = spacedDict[srsKey] || spacedDict[q.id];
    const failWeight = meta?.failuresCount || 1;
    const ts = meta?.lastTestedAt || '';
    const prev = map.get(sheet.id);
    if (!prev) {
      map.set(sheet.id, { sheet, lacuneCount: failWeight, lastErrorAt: ts });
    } else {
      prev.lacuneCount += failWeight;
      if (ts > prev.lastErrorAt) prev.lastErrorAt = ts;
    }
  }

  const stats = getSheetLacuneStats(profileId);
  for (const entry of Object.values(stats)) {
    const sheet = levelSheetById.get(entry.sheetId);
    if (!sheet || entry.activeErrors <= 0) continue;
    const prev = map.get(sheet.id);
    if (!prev) {
      map.set(sheet.id, {
        sheet,
        lacuneCount: entry.activeErrors,
        lastErrorAt: entry.lastErrorAt,
      });
    } else {
      prev.lacuneCount = Math.max(prev.lacuneCount, entry.activeErrors);
      if (entry.lastErrorAt > prev.lastErrorAt) prev.lastErrorAt = entry.lastErrorAt;
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.lacuneCount !== a.lacuneCount) return b.lacuneCount - a.lacuneCount;
    return b.lastErrorAt.localeCompare(a.lastErrorAt);
  });
}

/**
 * Construit un mini-test flash de 3 questions ciblées sur une Fiche Mémo (tous niveaux).
 */
export function buildFlashQuizForLessonSheet(
  level: Level,
  sheet: LessonSheet,
  count: number = 3,
  difficultyTier: DifficultyTier = 'standard'
): Question[] {
  if (level === 'CM1' && CM1_SHEET_BY_ID[sheet.id]) {
    return buildCm1FlashQuizForSheet(CM1_SHEET_BY_ID[sheet.id], count);
  }

  const picked: Question[] = [];
  const usedIds = new Set<string>();

  const matchesSheet = (q: Question) => {
    if (q.level !== level) return false;
    const resolved = findLessonSheetForQuestion(q);
    return resolved.id === sheet.id;
  };

  // 1. Lacunes actives correspondant à la fiche
  const activeLacunes = shuffleArray(
    getActiveRemediationQuestions(level).filter(matchesSheet)
  );
  for (const lq of activeLacunes) {
    if (picked.length >= count) break;
    picked.push(lq);
    usedIds.add(lq.id);
  }

  // 2. Questions statiques du niveau correspondant à la fiche
  const exactStaticPool = shuffleArray(
    ALL_QUESTIONS.filter((q) => matchesSheet(q) && !usedIds.has(q.id))
  );
  const primaryCat = sheet.categories[0];
  const hasProc = Boolean(primaryCat && isProceduralCategory(primaryCat));
  const staticLimit = hasProc ? Math.max(1, count - 1) : count;

  for (const sq of exactStaticPool) {
    if (picked.length >= staticLimit) break;
    picked.push(sq);
    usedIds.add(sq.id);
  }

  // 3. Compléter par procédural ciblé si disponible
  if (hasProc && primaryCat && picked.length < count) {
    const targetCode = sheet.competenceCodes.find((c) => COMPETENCE_BY_CODE[c]?.level === level);
    let safety = 0;
    while (picked.length < count && safety < 8) {
      safety++;
      const pq = generateProceduralForCompetence(level, primaryCat, targetCode, difficultyTier);
      if (!usedIds.has(pq.id)) {
        picked.push(pq);
        usedIds.add(pq.id);
      }
    }
  }

  // 4. Compléter avec le reste du pool statique de la fiche ou de la même catégorie
  if (picked.length < count) {
    const broadPool = shuffleArray(
      ALL_QUESTIONS.filter(
        (q) =>
          q.level === level &&
          sheet.categories.includes(q.category) &&
          !usedIds.has(q.id)
      )
    );
    for (const sq of broadPool) {
      if (picked.length >= count) break;
      picked.push(sq);
      usedIds.add(sq.id);
    }
  }

  return shuffleArray(picked).map((q) => prepareQuestion(q));
}

// ============================================================================
// MINI-VÉRIFICATION ACTIVE IMMÉDIATE (« TESTER SUR UN EXEMPLE PROCHE »)
// ============================================================================

function normalizePromptForCompare(prompt: string): string {
  return prompt.toLowerCase().replace(/\s+/g, ' ').trim();
}

function isCompactMiniCheckType(q: Question): boolean {
  if (q.type === 'multiple_choice') {
    return Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 4;
  }
  return q.type === 'numeric_input';
}

/**
 * Fournit 1 variante proche du même (level, competenceCode) ou de la même catégorie,
 * au format compact compatible « zéro scroll » (`multiple_choice` ou `numeric_input`),
 * avec un énoncé garanti différent de la question ratée.
 */
export function getMiniCheckVariant(
  question: Question,
  difficultyTier: DifficultyTier = 'standard'
): Question | null {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const origPromptNorm = normalizePromptForCompare(question.prompt);
  const tierToUse = difficultyTier || question.difficultyTier || 'standard';

  // 1. Priorité au générateur procédural si la question est procédurale ou la catégorie dispose d'un générateur
  if (question.isProcedural || isProceduralCategory(question.category)) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = generateProceduralForCompetence(
        question.level,
        question.category,
        compCode,
        tierToUse
      );
      if (
        isCompactMiniCheckType(candidate) &&
        normalizePromptForCompare(candidate.prompt) !== origPromptNorm
      ) {
        return prepareQuestion(candidate);
      }
    }
  }

  // 2. Sinon, piocher une autre question statique du même (level, competenceCode) au format compact
  const exactStaticCandidates = ALL_QUESTIONS.filter((q) => {
    if (q.id === question.id || q.level !== question.level) return false;
    if (!isCompactMiniCheckType(q)) return false;
    if (normalizePromptForCompare(q.prompt) === origPromptNorm) return false;
    const qCode = q.competenceCode || resolveQuestionCompetence(q).code;
    return qCode === compCode;
  });

  if (exactStaticCandidates.length > 0) {
    const picked = exactStaticCandidates[Math.floor(Math.random() * exactStaticCandidates.length)];
    return prepareQuestion(picked);
  }

  // 3. Repli : même (level, category) au format compact
  const categoryStaticCandidates = ALL_QUESTIONS.filter((q) => {
    if (q.id === question.id || q.level !== question.level) return false;
    if (q.category !== question.category) return false;
    if (!isCompactMiniCheckType(q)) return false;
    return normalizePromptForCompare(q.prompt) !== origPromptNorm;
  });

  if (categoryStaticCandidates.length > 0) {
    const picked =
      categoryStaticCandidates[Math.floor(Math.random() * categoryStaticCandidates.length)];
    return prepareQuestion(picked);
  }

  return null;
}
