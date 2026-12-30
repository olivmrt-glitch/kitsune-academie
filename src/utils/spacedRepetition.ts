import {
  DifficultyTier,
  LeitnerBox,
  Question,
  SpacedItemData,
  Level,
  QuestionCategory,
  ALL_LEVELS,
  isCollegeLevel,
} from '../types';
import { ALL_QUESTIONS } from '../data/questionsBank';
import {
  generateProceduralQuestion,
  generateProceduralForCompetence,
  isProceduralCategory,
} from './proceduralGenerators';
import { BREVET_EXAM_SPECS } from './brevetExamConfig';
import {
  COMPETENCE_BY_CODE,
  LEVEL_CURRICULUM_META,
  resolveQuestionCompetence,
} from '../data/curriculumReferentiel';
import { getProfileItem, setProfileItem, removeProfileItem } from './profileStorage';

const SPACED_STORAGE_SUFFIX = 'spaced_repetition_queue';

export const LEITNER_INTERVALS_DAYS: Record<LeitnerBox, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 21,
};

/**
 * Retourne la date calendaire locale au format YYYY-MM-DD
 * (une révision faite mardi 18h est due dès mercredi 00h01 / 16h, pas 24h pile après).
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Ajoute `days` jours calendaires locaux à une date YYYY-MM-DD.
 */
export function addLocalDays(baseDateKey: string, days: number): string {
  const parts = baseDateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + days);
    return getLocalDateKey(fallback);
  }
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + days);
  return getLocalDateKey(d);
}

/**
 * Indique si une carte SRS est arrivée à échéance aujourd'hui.
 */
export function isReviewDue(
  nextReviewDate?: string,
  todayKey: string = getLocalDateKey()
): boolean {
  if (!nextReviewDate) return true;
  return todayKey >= nextReviewDate;
}

/**
 * Construit la clé SRS canonique stable pour une question procédurale.
 */
export function getProceduralSrsKey(
  level: Level,
  category: QuestionCategory,
  competenceCode: string
): string {
  return `proc::${level}::${category}::${competenceCode}`;
}

/**
 * Parse une clé canonique `proc::level::category::competenceCode`.
 */
export function parseProceduralSrsKey(
  key: string
): { level: Level; category: QuestionCategory; competenceCode: string } | null {
  if (!key.startsWith('proc::')) return null;
  const parts = key.split('::');
  if (parts.length < 4) return null;
  const [, rawLevel, rawCategory, ...rest] = parts;
  const competenceCode = rest.join('::');
  if (!ALL_LEVELS.includes(rawLevel as Level) || !rawCategory || !competenceCode) {
    return null;
  }
  return {
    level: rawLevel as Level,
    category: rawCategory as QuestionCategory,
    competenceCode,
  };
}

/**
 * Résout la clé SRS stable d'une question runtime (statique ou procédurale).
 */
export function resolveQuestionSrsKey(q: Question): string {
  if (q.srsKey) return q.srsKey;
  if (q.isProcedural || q.id.startsWith('proc_')) {
    const code = q.competenceCode || resolveQuestionCompetence(q).code;
    return getProceduralSrsKey(q.level, q.category, code);
  }
  return q.id;
}

/**
 * Mélange aléatoire (Fisher-Yates) d'un tableau
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Prépare une question avant affichage :
 * Si c'est un choix multiple, on mélange aléatoirement les options
 * pour que la bonne réponse ne soit jamais toujours en première position !
 * Attache aussi `competenceCode` et `srsKey` canonique pour les questions procédurales.
 */
export function prepareQuestion(q: Question): Question {
  const resolvedCode = q.competenceCode || resolveQuestionCompetence(q).code;
  const srsKey =
    q.srsKey ||
    (q.isProcedural || q.id.startsWith('proc_')
      ? getProceduralSrsKey(q.level, q.category, resolvedCode)
      : undefined);

  if ((q.type === 'multiple_choice' || q.type === 'geometry_identification') && q.options && q.options.length > 1) {
    return {
      ...q,
      competenceCode: resolvedCode,
      ...(srsKey ? { srsKey } : {}),
      options: shuffleArray(q.options),
    };
  }
  return {
    ...q,
    competenceCode: resolvedCode,
    ...(srsKey ? { srsKey } : {}),
  };
}

function clampLeitnerBox(value: unknown): LeitnerBox {
  if (value === 2 || value === 3 || value === 4) return value;
  return 1;
}

/**
 * Récupère le dictionnaire des éléments de répétition espacée.
 * - Migre silencieusement les anciens objets sans `box` ni `nextReviewDate` vers Boîte 1 due immédiatement.
 * - Purge automatiquement les anciens IDs procéduraux orphelins (`proc_*` sans métadonnées).
 */
export function getSpacedRepetitionQueue(profileId?: string | null): Record<string, SpacedItemData> {
  try {
    const raw = getProfileItem(SPACED_STORAGE_SUFFIX, profileId);
    if (!raw) return {};

    const parsed = JSON.parse(raw) as Record<string, SpacedItemData>;
    if (!parsed || typeof parsed !== 'object') return {};

    const todayKey = getLocalDateKey();
    const migrated: Record<string, SpacedItemData> = {};
    let dirty = false;

    for (const [key, item] of Object.entries(parsed)) {
      if (!item || typeof item !== 'object') {
        dirty = true;
        continue;
      }

      // Purge ou migration des anciens IDs procéduraux éphémères (`proc_*` non canoniques)
      if (key.startsWith('proc_') && !key.startsWith('proc::')) {
        dirty = true;
        if (item.level && item.category && item.competenceCode) {
          const canonicalKey = getProceduralSrsKey(item.level, item.category, item.competenceCode);
          const existingCanonical = migrated[canonicalKey];
          migrated[canonicalKey] = {
            ...item,
            questionId: canonicalKey,
            box: clampLeitnerBox(item.box ?? 1),
            nextReviewDate: item.nextReviewDate || todayKey,
            failuresCount: Math.max(item.failuresCount || 0, existingCanonical?.failuresCount || 0),
            consecutiveSuccesses: item.consecutiveSuccesses || 0,
            lastTestedAt: item.lastTestedAt || new Date().toISOString(),
            isProcedural: true,
          };
        }
        // Sinon : orphelin purgé silencieusement
        continue;
      }

      const parsedProc = parseProceduralSrsKey(key);
      if (parsedProc) {
        const needsUpdate =
          !item.box ||
          !item.nextReviewDate ||
          !item.isProcedural ||
          !item.level ||
          !item.category ||
          !item.competenceCode;
        if (needsUpdate) dirty = true;
        migrated[key] = {
          ...item,
          questionId: key,
          box: clampLeitnerBox(item.box ?? 1),
          nextReviewDate: item.nextReviewDate || todayKey,
          level: item.level || parsedProc.level,
          category: item.category || parsedProc.category,
          competenceCode: item.competenceCode || parsedProc.competenceCode,
          isProcedural: true,
        };
        continue;
      }

      // Question statique
      const staticQ = ALL_QUESTIONS.find((q) => q.id === key);
      const needsUpdate =
        !item.box ||
        !item.nextReviewDate ||
        (Boolean(staticQ) && (!item.level || !item.category || !item.competenceCode));
      if (needsUpdate) dirty = true;

      migrated[key] = {
        ...item,
        questionId: key,
        box: clampLeitnerBox(item.box ?? 1),
        nextReviewDate: item.nextReviewDate || todayKey,
        level: item.level || staticQ?.level,
        category: item.category || staticQ?.category,
        competenceCode:
          item.competenceCode ||
          (staticQ ? staticQ.competenceCode || resolveQuestionCompetence(staticQ).code : undefined),
        isProcedural: Boolean(item.isProcedural),
      };
    }

    if (dirty) {
      saveSpacedRepetitionQueue(migrated, profileId);
    }
    return migrated;
  } catch (e) {
    console.error('Erreur lecture spacedRepetitionQueue:', e);
  }
  return {};
}

/**
 * Sauvegarde la file de répétition espacée
 */
export function saveSpacedRepetitionQueue(
  queue: Record<string, SpacedItemData>,
  profileId?: string | null
): void {
  try {
    setProfileItem(SPACED_STORAGE_SUFFIX, JSON.stringify(queue), profileId);
  } catch (e) {
    console.error('Erreur sauvegarde spacedRepetitionQueue:', e);
  }
}

function extractSrsMetadata(questionOrId: string | Question): {
  srsKey: string;
  level?: Level;
  category?: QuestionCategory;
  competenceCode?: string;
  isProcedural: boolean;
} {
  if (typeof questionOrId !== 'string') {
    const resolvedCode =
      questionOrId.competenceCode || resolveQuestionCompetence(questionOrId).code;
    const isProc = Boolean(questionOrId.isProcedural || questionOrId.id.startsWith('proc_'));
    const srsKey = resolveQuestionSrsKey({
      ...questionOrId,
      competenceCode: resolvedCode,
      isProcedural: isProc,
    });
    return {
      srsKey,
      level: questionOrId.level,
      category: questionOrId.category,
      competenceCode: resolvedCode,
      isProcedural: isProc || srsKey.startsWith('proc::'),
    };
  }

  const parsedProc = parseProceduralSrsKey(questionOrId);
  if (parsedProc) {
    return {
      srsKey: questionOrId,
      level: parsedProc.level,
      category: parsedProc.category,
      competenceCode: parsedProc.competenceCode,
      isProcedural: true,
    };
  }

  const staticQ = ALL_QUESTIONS.find((q) => q.id === questionOrId);
  return {
    srsKey: questionOrId,
    level: staticQ?.level,
    category: staticQ?.category,
    competenceCode: staticQ
      ? staticQ.competenceCode || resolveQuestionCompetence(staticQ).code
      : undefined,
    isProcedural: false,
  };
}

/**
 * Enregistre le résultat d'une question dans le moteur SRS calendaire Leitner (J+1 / J+3 / J+7 / J+21).
 * - Échec : Boîte 1, nextReviewDate = J+1, failuresCount + 1, consecutiveSuccesses = 0.
 * - Réussite avec indice (`usedHint === true`) : maintient/inscrit en Boîte 1 à J+1 sans incrémenter `failuresCount`.
 * - Réussite autonome (sans indice) :
 *   - Si en file et due (et pas déjà promue aujourd'hui) : monte d'une boîte (`1→2` J+3, `2→3` J+7, `3→4` J+21, `4→sortie`).
 *   - Si recroisée avant son `nextReviewDate` ou déjà promue aujourd'hui : ne saute pas de boîte.
 */
export function recordQuestionOutcome(
  questionOrId: string | Question,
  initialSuccess: boolean,
  profileId?: string | null,
  options?: { usedHint?: boolean }
): void {
  const meta = extractSrsMetadata(questionOrId);
  // Ne jamais stocker un ancien ID procédural horodaté orphelin
  if (meta.srsKey.startsWith('proc_') && !meta.srsKey.startsWith('proc::')) {
    return;
  }

  const queue = getSpacedRepetitionQueue(profileId);
  const existing = queue[meta.srsKey];
  const todayKey = getLocalDateKey();
  const nowIso = new Date().toISOString();
  const usedHint = Boolean(options?.usedHint);

  const mergedMeta = {
    level: meta.level || existing?.level,
    category: meta.category || existing?.category,
    competenceCode: meta.competenceCode || existing?.competenceCode,
    isProcedural: meta.isProcedural || Boolean(existing?.isProcedural),
  };

  if (!initialSuccess) {
    queue[meta.srsKey] = {
      questionId: meta.srsKey,
      box: 1,
      nextReviewDate: addLocalDays(todayKey, LEITNER_INTERVALS_DAYS[1]),
      consecutiveSuccesses: 0,
      failuresCount: (existing?.failuresCount || 0) + 1,
      lastTestedAt: nowIso,
      lastPromotedDate: undefined,
      ...mergedMeta,
    };
  } else if (usedHint) {
    queue[meta.srsKey] = {
      questionId: meta.srsKey,
      box: 1,
      nextReviewDate: addLocalDays(todayKey, LEITNER_INTERVALS_DAYS[1]),
      consecutiveSuccesses: 0,
      failuresCount: existing?.failuresCount || 0,
      lastTestedAt: nowIso,
      lastPromotedDate: existing?.lastPromotedDate,
      ...mergedMeta,
    };
  } else if (existing) {
    const alreadyPromotedToday = existing.lastPromotedDate === todayKey;
    const isDueNow = isReviewDue(existing.nextReviewDate, todayKey);

    if (alreadyPromotedToday || !isDueNow) {
      queue[meta.srsKey] = {
        ...existing,
        lastTestedAt: nowIso,
        ...mergedMeta,
      };
    } else {
      const currentBox = clampLeitnerBox(existing.box ?? 1);
      if (currentBox >= 4) {
        delete queue[meta.srsKey];
      } else {
        const nextBox = (currentBox + 1) as LeitnerBox;
        queue[meta.srsKey] = {
          ...existing,
          box: nextBox,
          nextReviewDate: addLocalDays(todayKey, LEITNER_INTERVALS_DAYS[nextBox]),
          consecutiveSuccesses: (existing.consecutiveSuccesses || 0) + 1,
          lastTestedAt: nowIso,
          lastPromotedDate: todayKey,
          ...mergedMeta,
        };
      }
    }
  }

  saveSpacedRepetitionQueue(queue, profileId);
}

/**
 * Enregistre une réussite obtenue avec un indice (étayage) :
 * - Ne valide pas la montée de boîte (maintient/inscrit en Boîte 1 à J+1)
 * - N'incrémente pas `failuresCount` (aucun échec punitif)
 */
export function recordHintedSuccess(
  questionOrId: string | Question,
  profileId?: string | null
): void {
  recordQuestionOutcome(questionOrId, true, profileId, { usedHint: true });
}

export interface SrsQueueSummary {
  totalActive: number;
  dueTodayCount: number;
  scheduledFutureCount: number;
  nextScheduledDate: string | null;
}

/**
 * Retourne le résumé SRS du profil : cartes dues aujourd'hui, cartes en consolidation future et date suivante.
 */
export function getSrsSummary(
  profileId?: string | null,
  level?: Level
): SrsQueueSummary {
  const queue = getSpacedRepetitionQueue(profileId);
  const todayKey = getLocalDateKey();
  let totalActive = 0;
  let dueTodayCount = 0;
  let scheduledFutureCount = 0;
  let nextScheduledDate: string | null = null;

  for (const item of Object.values(queue)) {
    if (level && item.level && item.level !== level) continue;
    totalActive++;
    if (isReviewDue(item.nextReviewDate, todayKey)) {
      dueTodayCount++;
    } else {
      scheduledFutureCount++;
      if (
        item.nextReviewDate &&
        (!nextScheduledDate || item.nextReviewDate < nextScheduledDate)
      ) {
        nextScheduledDate = item.nextReviewDate;
      }
    }
  }

  return {
    totalActive,
    dueTodayCount,
    scheduledFutureCount,
    nextScheduledDate,
  };
}

/**
 * Récupère les questions de la file de répétition espacée.
 * - Par défaut, ne retourne que les items **arrivés à échéance (`today >= nextReviewDate`)**, triés par urgence.
 * - Pour les items procéduraux (`isProcedural === true`), re-génère une variante fraîche portant le `srsKey` canonique.
 * - Pour les questions statiques en Boîte 3 ou 4, applique le **transfert de compétence** (tire une autre variante
 *   statique du même `competenceCode` et du même niveau si disponible, tout en attachant le `srsKey` d'origine).
 */
export function getActiveRemediationQuestions(
  level?: Level,
  profileId?: string | null,
  options?: { includeNotDue?: boolean; difficultyTier?: DifficultyTier }
): Question[] {
  const queue = getSpacedRepetitionQueue(profileId);
  const todayKey = getLocalDateKey();
  const includeNotDue = Boolean(options?.includeNotDue);
  const difficultyTier: DifficultyTier = options?.difficultyTier ?? 'standard';

  const entries = Object.entries(queue).filter(([, item]) => {
    if (level && item.level && item.level !== level) return false;
    if (!includeNotDue && !isReviewDue(item.nextReviewDate, todayKey)) return false;
    return true;
  });

  // Tri par urgence : plus en retard d'abord, puis failuresCount décroissant, puis boîte la plus basse
  entries.sort(([, a], [, b]) => {
    const dateA = a.nextReviewDate || '0000-00-00';
    const dateB = b.nextReviewDate || '0000-00-00';
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    if ((b.failuresCount || 0) !== (a.failuresCount || 0)) {
      return (b.failuresCount || 0) - (a.failuresCount || 0);
    }
    return (a.box ?? 1) - (b.box ?? 1);
  });

  const matched: Question[] = [];
  for (const [key, item] of entries) {
    const parsedProc = parseProceduralSrsKey(key);
    if (item.isProcedural || parsedProc) {
      const itemLevel = item.level || parsedProc?.level;
      const itemCategory = item.category || parsedProc?.category;
      const itemCode = item.competenceCode || parsedProc?.competenceCode;
      if (!itemLevel || !itemCategory) continue;
      if (level && itemLevel !== level) continue;

      const freshVariant = generateProceduralForCompetence(
        itemLevel,
        itemCategory,
        itemCode,
        difficultyTier
      );
      if (freshVariant) {
        matched.push({
          ...freshVariant,
          competenceCode: itemCode || freshVariant.competenceCode,
          srsKey: key,
          isProcedural: true,
        });
        continue;
      }

      if (itemCode) {
        const staticFallbackPool = ALL_QUESTIONS.filter(
          (q) =>
            q.level === itemLevel &&
            (q.competenceCode || resolveQuestionCompetence(q).code) === itemCode
        );
        if (staticFallbackPool.length > 0) {
          const pickedStatic = shuffleArray(staticFallbackPool)[0];
          matched.push({
            ...pickedStatic,
            competenceCode: itemCode,
            srsKey: key,
          });
        }
      }
      continue;
    }

    const found = ALL_QUESTIONS.find((q) => q.id === key);
    if (!found) continue;
    if (level && found.level !== level) continue;

    // Transfert de compétence sur les boîtes avancées (Boîtes 3 et 4)
    const box = clampLeitnerBox(item.box ?? 1);
    if (box >= 3) {
      const compCode =
        item.competenceCode || found.competenceCode || resolveQuestionCompetence(found).code;
      const targetNotionId = item.notionId || found.notionId;
      const isomorphicSiblings = targetNotionId
        ? ALL_QUESTIONS.filter(
            (q) =>
              q.id !== found.id &&
              q.level === found.level &&
              q.notionId === targetNotionId
          )
        : ALL_QUESTIONS.filter(
            (q) =>
              q.id !== found.id &&
              q.level === found.level &&
              (q.competenceCode || resolveQuestionCompetence(q).code) === compCode
          );
      if (isomorphicSiblings.length > 0) {
        const pickedVariant = shuffleArray(isomorphicSiblings)[0];
        matched.push({
          ...pickedVariant,
          competenceCode: compCode,
          srsKey: key,
        });
        continue;
      }
    }

    matched.push({
      ...found,
      srsKey: key,
    });
  }

  return matched;
}

/**
 * Supprime manuellement une question de la file de révision (par les parents)
 */
export function removeQuestionFromQueue(questionId: string, profileId?: string | null): void {
  const queue = getSpacedRepetitionQueue(profileId);
  if (queue[questionId]) {
    delete queue[questionId];
    saveSpacedRepetitionQueue(queue, profileId);
  }
}

/**
 * Réinitialise complètement la file de révision
 */
export function clearSpacedRepetitionQueue(profileId?: string | null): void {
  removeProfileItem(SPACED_STORAGE_SUFFIX, profileId);
}

/**
 * Construit une série de 10 questions équilibrée :
 * - Mode 'mixed' (Série Complète du Jour) :
 *   1. Assure 40 % de questions d'orthographe ciblée
 *   2. Pioche en priorité 2 à 3 questions dans la file de répétition espacée du niveau
 *   3. Complète avec les autres matières (Conjugaison, Grammaire, Maths, Histoire, Géométrie)
 * - Toutes les questions ont leurs options aléatoirement mélangées !
 */
/**
 * Renvoie le niveau scolaire immédiatement inférieur au sein du même cycle d'enseignement
 * (cloisonnement strict entre Primaire CE1-CM2 et Collège 6EME-3EME)
 */
export function getLowerLevel(level: Level): Level {
  switch (level) {
    case '3EME':
      return '3EME';
    case '4EME':
      return '5EME';
    case '5EME':
      return '6EME';
    case '6EME':
      return '6EME';
    case 'CM2':
      return 'CM1';
    case 'CM1':
      return 'CE2';
    case 'CE2':
      return 'CE1';
    case 'CE1':
    default:
      return 'CE1';
  }
}

/**
 * Renvoie le niveau scolaire immédiatement supérieur (de CE1 à 4ème).
 * Retourne `null` en 3ème (pas de niveau 2nde).
 */
export function getUpperLevel(level: Level): Level | null {
  switch (level) {
    case 'CE1':
      return 'CE2';
    case 'CE2':
      return 'CM1';
    case 'CM1':
      return 'CM2';
    case 'CM2':
      return '6EME';
    case '6EME':
      return '5EME';
    case '5EME':
      return '4EME';
    case '4EME':
      return '3EME';
    case '3EME':
    default:
      return null;
  }
}

/**
 * Traduit une catégorie du niveau courant vers les catégories équivalentes du niveau N+1
 * (notamment pour la passerelle CM2 → 6ème où les catégories passent du primaire au collège).
 */
function mapCategoryToUpperLevel(
  category: QuestionCategory,
  currentLevel: Level,
  upperLevel: Level
): QuestionCategory[] {
  if (currentLevel === 'CM2' && upperLevel === '6EME') {
    if (
      category.startsWith('orthographe_') ||
      category.startsWith('conjugaison_') ||
      category.startsWith('grammaire_') ||
      category.startsWith('lexique_')
    ) {
      return ['brevet_francais'];
    }
    if (category.startsWith('maths_')) {
      return ['brevet_maths'];
    }
    if (category === 'histoire_frise' || category === 'geographie_europe') {
      return ['brevet_histoire_geo_emc'];
    }
    if (category === 'anglais_initiation') {
      return ['brevet_anglais'];
    }
    if (category === 'savoirs_generaux') {
      return ['brevet_sciences', 'brevet_histoire_geo_emc'];
    }
    return ['brevet_francais', 'brevet_maths'];
  }
  return [category];
}

/**
 * Dépriorise les questions dont le `competenceCode` est dans `freshMasteredSet` :
 * elles ne sont piochées qu'en dernier recours s'il manque d'autres questions.
 */
function prioritizeUnmastered(
  pool: Question[],
  freshMasteredSet?: Set<string>
): Question[] {
  if (!freshMasteredSet || freshMasteredSet.size === 0) {
    return shuffleArray(pool);
  }
  const fresh: Question[] = [];
  const others: Question[] = [];
  for (const q of pool) {
    const code = q.competenceCode || resolveQuestionCompetence(q).code;
    if (freshMasteredSet.has(code)) {
      fresh.push(q);
    } else {
      others.push(q);
    }
  }
  return [...shuffleArray(others), ...shuffleArray(fresh)];
}

/**
 * Sélectionne dynamiquement 1 question « Remise en confiance » en cours de séance
 * (compétence déjà réussie à >= 80 % par ce profil ou question du niveau inférieur si disponible).
 */
export function pickConfidenceBoosterQuestion(
  level: Level,
  usedIds: Set<string>,
  confidentCompetenceCodes: string[] = [],
  preferredCategory?: QuestionCategory
): Question | null {
  const confidentSet = new Set(confidentCompetenceCodes);

  // 1. Priorité : question du niveau actif sur une compétence déjà réussie >= 80 %
  if (confidentSet.size > 0) {
    const levelConfident = ALL_QUESTIONS.filter((q) => {
      if (q.level !== level || usedIds.has(q.id)) return false;
      if (q.type === 'dictation_input') return false;
      const code = q.competenceCode || resolveQuestionCompetence(q).code;
      return confidentSet.has(code);
    });
    const preferred = preferredCategory
      ? levelConfident.filter((q) => q.category === preferredCategory)
      : levelConfident;
    const pool = preferred.length > 0 ? preferred : levelConfident;
    if (pool.length > 0) {
      const picked = shuffleArray(pool)[0];
      return prepareQuestion({ ...picked, isConfidenceBooster: true });
    }
  }

  // 2. Repli : question du niveau immédiatement inférieur (si distinct)
  const lowerLevel = getLowerLevel(level);
  if (lowerLevel !== level) {
    const lowerPoolAll = ALL_QUESTIONS.filter(
      (q) => q.level === lowerLevel && !usedIds.has(q.id) && q.type !== 'dictation_input'
    );
    const preferred = preferredCategory
      ? lowerPoolAll.filter((q) => q.category === preferredCategory)
      : lowerPoolAll;
    const pool = preferred.length > 0 ? preferred : lowerPoolAll;
    if (pool.length > 0) {
      const picked = shuffleArray(pool)[0];
      return prepareQuestion({ ...picked, isConfidenceBooster: true });
    }
  }

  // 3. Dernier recours (ex: CE1 sans historique) : QCM accessible du niveau actif
  const fallbackPool = ALL_QUESTIONS.filter(
    (q) => q.level === level && !usedIds.has(q.id) && q.type === 'multiple_choice'
  );
  if (fallbackPool.length > 0) {
    const picked = shuffleArray(fallbackPool)[0];
    return prepareQuestion({ ...picked, isConfidenceBooster: true });
  }

  return null;
}

/**
 * Sélectionne 1 à 2 questions « Défi Passerelle (N+1) » sur les matières fortes de l'élève
 * (uniquement de CE1 à 4ème ; jamais en 3ème ni en Brevet Blanc).
 */
function pickBridgeChallengeQuestions(
  level: Level,
  mode: 'mixed' | 'targeted',
  category: QuestionCategory | undefined,
  targetCount: number,
  usedIds: Set<string>,
  strongCategories: QuestionCategory[],
  recentFirstTryAvg: number | null,
  reduceDictationQuota: boolean
): Question[] {
  const upperLevel = getUpperLevel(level);
  if (!upperLevel) return [];

  const hasHighAvg = recentFirstTryAvg !== null && recentFirstTryAvg >= 90;
  if (mode === 'targeted' && category) {
    if (!strongCategories.includes(category) && !hasHighAvg) return [];
  } else {
    if (strongCategories.length === 0 && !hasHighAvg) return [];
  }

  const desiredCount = targetCount >= 15 ? 2 : 1;

  // Déterminer les catégories cibles dans le niveau N+1
  const targetUpperCategories = new Set<QuestionCategory>();
  if (mode === 'targeted' && category) {
    for (const mapped of mapCategoryToUpperLevel(category, level, upperLevel)) {
      targetUpperCategories.add(mapped);
    }
  } else if (strongCategories.length > 0) {
    for (const sc of strongCategories) {
      for (const mapped of mapCategoryToUpperLevel(sc, level, upperLevel)) {
        targetUpperCategories.add(mapped);
      }
    }
  }

  let candidates = ALL_QUESTIONS.filter((q) => {
    if (q.level !== upperLevel || usedIds.has(q.id)) return false;
    if (reduceDictationQuota && isDictationCategory(q.category)) return false;
    if (targetUpperCategories.size > 0 && !targetUpperCategories.has(q.category)) {
      return false;
    }
    return true;
  });

  // Si aucune question sur les catégories mappées mais moyenne >= 90 %, élargir au niveau N+1
  if (candidates.length === 0 && hasHighAvg && mode === 'mixed') {
    candidates = ALL_QUESTIONS.filter((q) => {
      if (q.level !== upperLevel || usedIds.has(q.id)) return false;
      if (reduceDictationQuota && isDictationCategory(q.category)) return false;
      return true;
    });
  }

  const shuffled = shuffleArray(candidates);
  const picked: Question[] = [];
  for (const q of shuffled) {
    if (picked.length >= desiredCount) break;
    usedIds.add(q.id);
    picked.push({ ...q, isBridgeChallenge: true });
  }
  return picked;
}

/**
 * Sélectionne `quota` questions pour une matière du Collège (6ème, 5ème, 4ème, 3ème / DNB) en garantissant :
 * - la prise en compte prioritaire d'une lacune active éventuelle dans cette matière,
 * - en Français 3ème : la présence d'extraits d'annales sur les figures de style,
 * - en Maths Collège : la présence de questions de géométrie avec figure SVG + un automatisme procédural calibré,
 * - en Sciences : l'équilibre Physique-Chimie / SVT / Technologie + un calcul procédural si quota >= 3.
 */
function pickCollegeSubjectQuestions(
  level: '6EME' | '5EME' | '4EME' | '3EME',
  category: QuestionCategory,
  quota: number,
  usedIds: Set<string>,
  spacedQueueCollege: Question[],
  useSpacedRepetition: boolean,
  freshMasteredSet?: Set<string>,
  difficultyTier: DifficultyTier = 'standard'
): Question[] {
  const picked: Question[] = [];

  const addIfValid = (q?: Question) => {
    if (!q || picked.length >= quota || usedIds.has(q.id)) return;
    picked.push(q);
    usedIds.add(q.id);
  };

  if (useSpacedRepetition) {
    const spacedForCat = shuffleArray(spacedQueueCollege.filter(q => q.category === category));
    if (spacedForCat.length > 0) {
      addIfValid(spacedForCat[0]);
    }
  }

  const catBank = ALL_QUESTIONS.filter(
    q => q.level === level && q.category === category && !usedIds.has(q.id)
  );

  if (category === 'brevet_francais') {
    if (level === '3EME') {
      const annalesExcerpts = prioritizeUnmastered(
        catBank.filter(q => q.prompt.startsWith('EXTRAIT D’ANNALE DNB')),
        freshMasteredSet
      );
      const minExcerpts = quota >= 10 ? 3 : 1;
      for (let i = 0; i < minExcerpts && i < annalesExcerpts.length; i++) {
        addIfValid(annalesExcerpts[i]);
      }
    } else if (quota >= 5 && picked.length < quota) {
      addIfValid(generateProceduralQuestion(level, 'brevet_francais'));
    }
  } else if (category === 'brevet_maths') {
    const withFigures = prioritizeUnmastered(
      catBank.filter(q => Boolean(q.geometryPayload)),
      freshMasteredSet
    );
    const minFigures = quota >= 8 ? 2 : 1;
    for (let i = 0; i < minFigures && i < withFigures.length; i++) {
      addIfValid(withFigures[i]);
    }
    const procCount = quota >= 12 ? 3 : difficultyTier !== 'standard' ? Math.min(quota, 2) : 1;
    for (let p = 0; p < procCount && picked.length < quota; p++) {
      addIfValid(generateProceduralQuestion(level, 'brevet_maths', difficultyTier));
    }
  } else if (category === 'brevet_sciences') {
    if (quota >= 3) {
      const pc = prioritizeUnmastered(catBank.filter(q => /physique|chimie|ohm|circuit|atome|matière|énergie/i.test(q.ruleTitle || '')), freshMasteredSet);
      const svt = prioritizeUnmastered(catBank.filter(q => /svt|vivant|cellule|corps|séisme|génétique|digestion/i.test(q.ruleTitle || '')), freshMasteredSet);
      const tech = prioritizeUnmastered(catBank.filter(q => /techno|réseau|capteur|algorithme|objet/i.test(q.ruleTitle || '')), freshMasteredSet);
      addIfValid(pc[0]);
      addIfValid(svt[0]);
      addIfValid(tech[0]);
    }
    if (quota >= 6 && picked.length < quota) {
      addIfValid(generateProceduralQuestion(level, 'brevet_sciences', difficultyTier));
    }
  } else if (
    category === 'brevet_anglais' ||
    (category === 'brevet_espagnol' && level !== '6EME')
  ) {
    const langProcCount = quota >= 10 ? 3 : quota >= 4 ? 2 : quota >= 2 ? 1 : 0;
    for (let p = 0; p < langProcCount && picked.length < quota; p++) {
      addIfValid(generateProceduralQuestion(level, category, difficultyTier));
    }
  }

  // En 5ème et 4ème, consolider éventuellement avec 1 question du niveau collège inférieur
  const lowerCol = getLowerLevel(level);
  if (
    useSpacedRepetition &&
    lowerCol !== level &&
    quota >= 5 &&
    !(level === '5EME' && category === 'brevet_espagnol')
  ) {
    const lowerCandidates = shuffleArray(
      ALL_QUESTIONS.filter(
        q => q.level === lowerCol && q.category === category && !usedIds.has(q.id)
      )
    );
    if (lowerCandidates.length > 0 && picked.length < quota) {
      addIfValid(lowerCandidates[0]);
    }
  }

  const remainingPool = prioritizeUnmastered(
    ALL_QUESTIONS.filter(
      q => q.level === level && q.category === category && !usedIds.has(q.id)
    ),
    freshMasteredSet
  );
  for (const q of remainingPool) {
    if (picked.length >= quota) break;
    addIfValid(q);
  }

  while (picked.length < quota) {
    const procFallback = generateProceduralQuestion(level, category, difficultyTier);
    addIfValid(procFallback);
  }

  return shuffleArray(picked).map(q => prepareQuestion(q));
}

/**
 * Construit une épreuve complète de BREVET BLANC de 40 questions :
 * - Organisée séquentiellement par thèmes / épreuves (PAS mélangée entre les matières)
 * - En stricte proportion de la durée des épreuves du DNB :
 *   1. Français (3h00) : 12 questions
 *   2. Mathématiques (2h00) : 8 questions
 *   3. Histoire-Géographie & EMC (2h00) : 8 questions
 *   4. Sciences (1h00) : 4 questions
 *   5. Anglais LV1 : 4 questions
 *   6. Espagnol LV2 : 4 questions
 */
export function buildBrevetBlancSeries(): Question[] {
  const usedIds = new Set<string>();
  const spacedQueue3eme = getActiveRemediationQuestions('3EME');
  const orderedExamQuestions: Question[] = [];

  for (const spec of BREVET_EXAM_SPECS) {
    const subjectBlock = pickCollegeSubjectQuestions(
      '3EME',
      spec.category,
      spec.brevetBlancQuota40,
      usedIds,
      spacedQueue3eme,
      false
    );
    orderedExamQuestions.push(...subjectBlock);
  }

  return orderedExamQuestions;
}
/**
 * Ajuste proportionnellement les quotas de matières Collège pour une série de `targetCount` questions
 * (méthode des plus forts restes, tout en garantissant au moins 1 question par matière si possible).
 */
function scaleCollegeQuotas(
  baseQuotas: Partial<Record<QuestionCategory, number>>,
  targetCount: number
): [QuestionCategory, number][] {
  const entries = (Object.entries(baseQuotas) as [QuestionCategory, number][]).filter(
    ([, q]) => Boolean(q) && q > 0
  );
  const baseSum = entries.reduce((sum, [, q]) => sum + q, 0);
  if (baseSum === 0 || targetCount === baseSum) {
    return entries;
  }

  const scaled = entries.map(([cat, q]) => {
    const exact = (q / baseSum) * targetCount;
    const baseAlloc = targetCount >= entries.length ? Math.max(1, Math.floor(exact)) : Math.floor(exact);
    return { cat, exact, alloc: baseAlloc, remainder: exact - Math.floor(exact) };
  });

  let currentSum = scaled.reduce((sum, s) => sum + s.alloc, 0);

  if (currentSum < targetCount) {
    const byRemainderDesc = [...scaled].sort((a, b) => b.remainder - a.remainder);
    let idx = 0;
    while (currentSum < targetCount && byRemainderDesc.length > 0) {
      byRemainderDesc[idx % byRemainderDesc.length].alloc += 1;
      currentSum += 1;
      idx += 1;
    }
  } else if (currentSum > targetCount) {
    const byAllocDesc = [...scaled].sort((a, b) => b.alloc - a.alloc || a.remainder - b.remainder);
    let idx = 0;
    while (currentSum > targetCount && byAllocDesc.length > 0) {
      const candidate = byAllocDesc[idx % byAllocDesc.length];
      if (candidate.alloc > 1 || (targetCount < entries.length && candidate.alloc > 0)) {
        candidate.alloc -= 1;
        currentSum -= 1;
      }
      idx += 1;
      if (idx > byAllocDesc.length * 4) break;
    }
  }

  return scaled.filter((s) => s.alloc > 0).map((s) => [s.cat, s.alloc]);
}

export interface BuildQuestionSeriesPerformanceProfile {
  recentFirstTryAvg: number | null;
  freshMasteredCodes?: string[];
  strongCategories?: QuestionCategory[];
}

export interface BuildQuestionSeriesOptions {
  /** Si true, limite à 1 dictée maximum par série mixte primaire */
  reduceDictationQuota?: boolean;
  /** Profil de performance récente (strictement optionnel pour préserver le comportement standard d'audit) */
  performanceProfile?: BuildQuestionSeriesPerformanceProfile;
  /** Active les questions « Défi Passerelle (N+1) » (CE1 à 4ème ; défaut true si performanceProfile fourni) */
  enableBridgeChallenges?: boolean;
  /** Palier de difficulté procédural ('standard' par défaut) */
  difficultyTier?: DifficultyTier;
  /** Code compétence précis à cibler en priorité lors d'une séance ciblée (ex: 'C3-CM1-MA-CALC') */
  targetCompetenceCode?: string;
  /** Identifiant du profil enfant pour lire sa file SRS dédiée */
  profileId?: string | null;
}

const isDictationCategory = (cat: QuestionCategory): boolean =>
  cat === 'orthographe_dictee' || cat === 'orthographe_dictee_phrases';

/**
 * Construit une mini-séance ciblée sur un `competenceCode` précis :
 * 1. Réinjecte d'abord les cartes SRS dues sur cette compétence,
 * 2. Remplit avec les questions statiques de ce `competenceCode` au niveau actif,
 * 3. Complète avec des variantes procédurales fraîches de ce `competenceCode` si la catégorie est procédurale,
 * 4. Ne complète avec d'autres questions de la même catégorie que s'il manque encore des items.
 */
function buildCompetenceTargetedSeries(
  level: Level,
  targetCompetenceCode: string,
  category: QuestionCategory | undefined,
  targetCount: number,
  difficultyTier: DifficultyTier,
  profileId?: string | null
): Question[] {
  const TARGET_COUNT = Math.max(1, Math.round(targetCount || 8));
  const compMeta = COMPETENCE_BY_CODE[targetCompetenceCode];
  const resolvedCategory: QuestionCategory | undefined = category || compMeta?.category;
  const rawSeries: Question[] = [];
  const usedIds = new Set<string>();
  const usedPrompts = new Set<string>();

  const pushUnique = (q: Question) => {
    if (rawSeries.length >= TARGET_COUNT) return;
    if (usedIds.has(q.id)) return;
    rawSeries.push(q);
    usedIds.add(q.id);
    usedPrompts.add(q.prompt);
  };

  // 1. Cartes SRS dues sur cette compétence précise
  const dueSrs = getActiveRemediationQuestions(level, profileId, { difficultyTier }).filter(
    (q) => (q.competenceCode || resolveQuestionCompetence(q).code) === targetCompetenceCode
  );
  for (const q of dueSrs.slice(0, Math.min(3, TARGET_COUNT))) {
    pushUnique(q);
  }

  // 2. Questions statiques de ce competenceCode exact au niveau actif
  const exactStaticPool = shuffleArray(
    ALL_QUESTIONS.filter(
      (q) =>
        q.level === level &&
        !usedIds.has(q.id) &&
        (q.competenceCode || resolveQuestionCompetence(q).code) === targetCompetenceCode
    )
  );
  for (const q of exactStaticPool) {
    if (rawSeries.length >= TARGET_COUNT) break;
    pushUnique(q);
  }

  // 3. Variantes procédurales fraîches sur ce competenceCode si la catégorie est procédurale
  if (rawSeries.length < TARGET_COUNT && resolvedCategory && isProceduralCategory(resolvedCategory)) {
    let guard = 0;
    while (rawSeries.length < TARGET_COUNT && guard < TARGET_COUNT * 4) {
      guard++;
      const procQ = generateProceduralForCompetence(
        level,
        resolvedCategory,
        targetCompetenceCode,
        difficultyTier
      );
      if (!procQ) {
        break;
      }
      if (usedPrompts.has(procQ.prompt) && guard < TARGET_COUNT * 2) {
        continue;
      }
      pushUnique(procQ);
    }
  }

  // 4. Repli uniquement s'il manque des items : autres questions de la même catégorie au niveau actif
  if (rawSeries.length < TARGET_COUNT && resolvedCategory) {
    const sameCategoryPool = shuffleArray(
      ALL_QUESTIONS.filter(
        (q) => q.level === level && q.category === resolvedCategory && !usedIds.has(q.id)
      )
    );
    for (const q of sameCategoryPool) {
      if (rawSeries.length >= TARGET_COUNT) break;
      pushUnique(q);
    }
  }

  // 5. Dernier repli si banque primaire courte : même catégorie sur d'autres niveaux primaires ou procédural
  if (rawSeries.length < TARGET_COUNT && resolvedCategory && !isCollegeLevel(level)) {
    const otherLevelsPool = shuffleArray(
      ALL_QUESTIONS.filter(
        (q) => !isCollegeLevel(q.level) && q.category === resolvedCategory && !usedIds.has(q.id)
      )
    );
    for (const q of otherLevelsPool) {
      if (rawSeries.length >= TARGET_COUNT) break;
      pushUnique(q);
    }
  }

  let finalProcGuard = 0;
  while (rawSeries.length < TARGET_COUNT && resolvedCategory && finalProcGuard < TARGET_COUNT * 2) {
    finalProcGuard++;
    const procFallback =
      generateProceduralForCompetence(
        level,
        resolvedCategory,
        targetCompetenceCode,
        difficultyTier
      ) ||
      (isProceduralCategory(resolvedCategory)
        ? generateProceduralQuestion(level, resolvedCategory, difficultyTier)
        : null);
    if (!procFallback) break;
    pushUnique(procFallback);
  }

  return shuffleArray(rawSeries).map((q) => prepareQuestion(q));
}

/**
 * Construit une série de questions équilibrée (par défaut 20 questions pour compatibilité audit).
 * Accepte `targetCount` (8, 10, 15, 20) en adaptant proportionnellement les quotas.
 */
export function buildQuestionSeries(
  level: Level,
  mode: 'mixed' | 'targeted' | 'redemption',
  category?: QuestionCategory,
  targetCount: number = 20,
  options?: BuildQuestionSeriesOptions
): Question[] {
  const reduceDictationQuota = Boolean(options?.reduceDictationQuota);
  const difficultyTier: DifficultyTier = options?.difficultyTier ?? 'standard';
  const targetCompetenceCode = options?.targetCompetenceCode;
  const profileId = options?.profileId;
  const perfProfile = options?.performanceProfile;
  const recentFirstTryAvg = perfProfile?.recentFirstTryAvg ?? null;
  const freshMasteredSet =
    perfProfile?.freshMasteredCodes && perfProfile.freshMasteredCodes.length > 0
      ? new Set(perfProfile.freshMasteredCodes)
      : undefined;
  const strongCategories = perfProfile?.strongCategories || [];
  const enableBridgeChallenges =
    perfProfile !== undefined && options?.enableBridgeChallenges !== false;

  // En mode rattrapage ('redemption'), seulement 2 questions !
  if (mode === 'redemption') {
    return buildPostGameCatchupSeries(level);
  }

  // Séance ciblée par compétence exacte (`competenceCode`)
  if (mode === 'targeted' && targetCompetenceCode) {
    return buildCompetenceTargetedSeries(
      level,
      targetCompetenceCode,
      category,
      targetCount,
      difficultyTier,
      profileId
    );
  }

  const countDictationsInSeries = () =>
    rawSeries.filter((q) => isDictationCategory(q.category)).length;

  const TARGET_COUNT = Math.max(1, Math.round(targetCount || 20));
  const scale = TARGET_COUNT / 20;
  const rawSeries: Question[] = [];
  const usedIds = new Set<string>();

  // Pré-sélection optionnelle des questions « Défi Passerelle (N+1) » (CE1 à 4ème)
  const bridgeQuestions = enableBridgeChallenges
    ? pickBridgeChallengeQuestions(
        level,
        mode,
        category,
        TARGET_COUNT,
        usedIds,
        strongCategories,
        recentFirstTryAvg,
        reduceDictationQuota
      )
    : [];
  const REGULAR_TARGET = Math.max(1, TARGET_COUNT - bridgeQuestions.length);

  // Mode Collège (6ème, 5ème, 4ème, 3ème – Préparation au Brevet DNB) :
  // - Série ciblée : TARGET_COUNT questions de la matière choisie (avec figures SVG & automatismes procéduraux calibrés)
  // - Exercice Quotidien ('mixed') : répartition équilibrée selon les quotas horaires officiels du niveau
  if (isCollegeLevel(level)) {
    const spacedQueueCollege = getActiveRemediationQuestions(level, profileId, { difficultyTier });

    if (mode === 'targeted' && category) {
      const collegeTargeted = pickCollegeSubjectQuestions(
        level,
        category,
        REGULAR_TARGET,
        usedIds,
        spacedQueueCollege,
        true,
        freshMasteredSet,
        difficultyTier
      );
      return shuffleArray([...collegeTargeted, ...bridgeQuestions]).map(q => prepareQuestion(q));
    }

    const baseQuotas = LEVEL_CURRICULUM_META[level].collegeDailyQuotas || {
      brevet_francais: 6,
      brevet_maths: 4,
      brevet_histoire_geo_emc: 4,
      brevet_sciences: 2,
      brevet_anglais: 2,
      brevet_espagnol: 2,
    };

    const scaledQuotas = scaleCollegeQuotas(baseQuotas, REGULAR_TARGET);

    for (const [catKey, quota] of scaledQuotas) {
      if (!quota || quota <= 0) continue;
      const subjectQuestions = pickCollegeSubjectQuestions(
        level,
        catKey,
        quota,
        usedIds,
        spacedQueueCollege,
        true,
        freshMasteredSet,
        difficultyTier
      );
      rawSeries.push(...subjectQuestions);
    }

    rawSeries.push(...bridgeQuestions);
    return shuffleArray(rawSeries).map(q => prepareQuestion(q));
  }

  // 0. Primaire : modulation dynamique du quota N-1 selon la performance récente
  const lowerLevel = getLowerLevel(level);
  const defaultLowerQuota =
    TARGET_COUNT === 20
      ? 3 + Math.floor(Math.random() * 3) // 3, 4 ou 5 questions
      : Math.max(1, Math.round(4 * scale));
  let lowerQuota = defaultLowerQuota;
  if (recentFirstTryAvg !== null) {
    if (recentFirstTryAvg >= 85) {
      lowerQuota = 0;
    } else if (recentFirstTryAvg >= 70) {
      lowerQuota = Math.max(1, Math.floor(defaultLowerQuota / 2));
    }
  }
  lowerQuota = Math.min(lowerQuota, REGULAR_TARGET);

  if (lowerLevel !== level && lowerQuota > 0) {
    let lowerPool = ALL_QUESTIONS.filter(q => q.level === lowerLevel && !usedIds.has(q.id));
    if (category) {
      lowerPool = lowerPool.filter(q => q.category === category);
    } else {
      // En mode 'mixed', échantillonner au plus 1 question par catégorie afin d'équilibrer les matières
      // et éviter que les grandes banques (dictées, calcul mental, anglais) n'écrasent les autres
      const byCategory = new Map<QuestionCategory, Question[]>();
      for (const q of shuffleArray(lowerPool)) {
        const list = byCategory.get(q.category) || [];
        list.push(q);
        byCategory.set(q.category, list);
      }
      const onePerCat: Question[] = [];
      const leftovers: Question[] = [];
      for (const [, list] of shuffleArray(Array.from(byCategory.entries()))) {
        if (list.length > 0) onePerCat.push(list[0]);
        if (list.length > 1) leftovers.push(...list.slice(1));
      }
      lowerPool = [...onePerCat, ...shuffleArray(leftovers)];
    }
    const shuffledLower = category ? shuffleArray(lowerPool) : lowerPool;

    for (let i = 0; i < shuffledLower.length && rawSeries.length < lowerQuota; i++) {
      const candidate = shuffledLower[i];
      if (
        mode === 'mixed' &&
        reduceDictationQuota &&
        isDictationCategory(candidate.category) &&
        countDictationsInSeries() >= 1
      ) {
        continue;
      }
      rawSeries.push(candidate);
      usedIds.add(candidate.id);
    }

    // Si la catégorie est procédurale (tables, horloge, mesures) et a moins de questions statiques au niveau inférieur
    while (rawSeries.length < lowerQuota) {
      let procCat: QuestionCategory = category || 'maths_multiplication';
      if (
        procCat !== 'maths_multiplication' &&
        procCat !== 'maths_heure' &&
        procCat !== 'maths_grandeurs_mesures'
      ) {
        // Fallback sur le pool général du niveau inférieur si une catégorie purement statique en manque
        const fallbackLower = shuffleArray(
          ALL_QUESTIONS.filter(q => q.level === lowerLevel && !usedIds.has(q.id))
        );
        if (fallbackLower.length > 0) {
          rawSeries.push(fallbackLower[0]);
          usedIds.add(fallbackLower[0].id);
          continue;
        }
        procCat = 'maths_multiplication';
      }
      rawSeries.push(generateProceduralQuestion(lowerLevel, procCat));
    }
  }

  const spacedQueue = getActiveRemediationQuestions(level, profileId, { difficultyTier });

  // 1. Ajouter les questions prioritaires de la file de révision (déjà triées par urgence)
  if (mode === 'mixed') {
    const maxFromSpaced = Math.max(1, Math.round(4 * scale));
    const fromSpaced = spacedQueue
      .filter(q => !category || q.category === category)
      .slice(0, maxFromSpaced);

    for (const q of fromSpaced) {
      if (rawSeries.length >= REGULAR_TARGET) break;
      if (
        reduceDictationQuota &&
        isDictationCategory(q.category) &&
        countDictationsInSeries() >= 1
      ) {
        continue;
      }
      if (!usedIds.has(q.id)) {
        rawSeries.push(q);
        usedIds.add(q.id);
      }
    }
  }

  // 2. Si mode 'mixed', garantir ~40% d'orthographe (Accords + Mots & Phrases Dubois-Buyse) + Géographie & Savoirs généraux
  if (mode === 'mixed') {
    const existingDictations = countDictationsInSeries();
    const dicteeWordsQuota = reduceDictationQuota
      ? Math.max(0, 1 - existingDictations)
      : TARGET_COUNT >= 15
      ? 2
      : 1;
    const dicteeSentencesQuota = reduceDictationQuota
      ? 0
      : TARGET_COUNT >= 10
      ? 1
      : 0;
    const totalOrthoTarget = Math.max(2, Math.round(8 * scale));

    // Inclure dictées de mots Dubois-Buyse + dictée de phrase Dubois-Buyse du niveau courant
    const dicteeWordsPool = prioritizeUnmastered(
      ALL_QUESTIONS.filter(
        q => q.level === level && q.category === 'orthographe_dictee' && !usedIds.has(q.id)
      ),
      freshMasteredSet
    );
    for (let i = 0; i < dicteeWordsQuota && i < dicteeWordsPool.length && rawSeries.length < REGULAR_TARGET; i++) {
      rawSeries.push(dicteeWordsPool[i]);
      usedIds.add(dicteeWordsPool[i].id);
    }

    const dicteeSentencesPool = prioritizeUnmastered(
      ALL_QUESTIONS.filter(
        q => q.level === level && q.category === 'orthographe_dictee_phrases' && !usedIds.has(q.id)
      ),
      freshMasteredSet
    );
    for (let i = 0; i < dicteeSentencesQuota && i < dicteeSentencesPool.length && rawSeries.length < REGULAR_TARGET; i++) {
      rawSeries.push(dicteeSentencesPool[i]);
      usedIds.add(dicteeSentencesPool[i].id);
    }

    const orthoPool = prioritizeUnmastered(
      ALL_QUESTIONS.filter(
        q => q.level === level && q.category === 'orthographe_accords' && !usedIds.has(q.id)
      ),
      freshMasteredSet
    );

    const neededOrtho =
      totalOrthoTarget -
      rawSeries.filter(
        q =>
          q.category === 'orthographe_accords' ||
          q.category === 'orthographe_dictee' ||
          q.category === 'orthographe_dictee_phrases'
      ).length;
    for (let i = 0; i < neededOrtho && i < orthoPool.length && rawSeries.length < REGULAR_TARGET; i++) {
      rawSeries.push(orthoPool[i]);
      usedIds.add(orthoPool[i].id);
    }

      // Garantir la présence des domaines clés variés + automatismes procéduraux calibrés au niveau
      const guaranteedCategories: QuestionCategory[] = [
        'geographie_europe',
        'savoirs_generaux',
        'maths_calcul_mental',
        'anglais_initiation',
      ];
      for (const guaranteedCat of guaranteedCategories) {
        if (rawSeries.length >= REGULAR_TARGET) break;
        if (rawSeries.some(q => q.category === guaranteedCat)) continue;
        const catPool = prioritizeUnmastered(
          ALL_QUESTIONS.filter(
            q => q.level === level && q.category === guaranteedCat && !usedIds.has(q.id)
          ),
          freshMasteredSet
        );
        if (catPool.length > 0 && rawSeries.length < REGULAR_TARGET) {
          rawSeries.push(catPool[0]);
          usedIds.add(catPool[0].id);
        }
      }

      const mixedProcCount = TARGET_COUNT >= 15 ? 2 : 1;
      const mixedProcCats = shuffleArray<QuestionCategory>(
        difficultyTier !== 'standard'
          ? ['maths_calcul_mental', 'maths_grandeurs_mesures', 'maths_multiplication']
          : [
              'maths_calcul_mental',
              'maths_grandeurs_mesures',
              'conjugaison_present_general',
              'maths_heure',
              'maths_multiplication',
            ]
      ).slice(0, mixedProcCount);
      for (const pCat of mixedProcCats) {
        if (rawSeries.length < REGULAR_TARGET) {
          const pq = generateProceduralQuestion(level, pCat, difficultyTier);
          rawSeries.push(pq);
          usedIds.add(pq.id);
        }
      }
    } else if (
      category &&
      (category === 'maths_multiplication' ||
        category === 'maths_calcul_mental' ||
        category === 'maths_grandeurs_mesures' ||
        category === 'maths_heure' ||
        category === 'conjugaison_present_general' ||
        category === 'conjugaison_imparfait')
    ) {
      const targetedProcCount = Math.max(1, Math.round(4 * scale));
      for (let p = 0; p < targetedProcCount && rawSeries.length < REGULAR_TARGET; p++) {
        const pq = generateProceduralQuestion(level, category, difficultyTier);
        rawSeries.push(pq);
        usedIds.add(pq.id);
      }
    }

  // 3. Questions de la banque selon le niveau et la catégorie
  let candidatePool = ALL_QUESTIONS.filter(q => q.level === level && !usedIds.has(q.id));
  if (category) {
    candidatePool = candidatePool.filter(q => q.category === category);
  } else if (mode === 'mixed') {
    // Le quota d'orthographe/dictée étant déjà servi à l'étape 2, remplir équitablement par catégorie
    // (Français, Géométrie, Mesures, Calcul mental, Histoire, Géographie, Savoirs, Anglais)
    candidatePool = candidatePool.filter(
      q =>
        q.category !== 'orthographe_dictee' &&
        q.category !== 'orthographe_dictee_phrases' &&
        q.category !== 'orthographe_accords'
    );
  }

  let shuffledCandidates: Question[];
  if (!category && mode === 'mixed') {
    // Échantillonnage tournant (round-robin) par catégorie en dépriorisant les notions fraîchement maîtrisées
    const byCat = new Map<QuestionCategory, Question[]>();
    for (const q of prioritizeUnmastered(candidatePool, freshMasteredSet)) {
      const list = byCat.get(q.category) || [];
      list.push(q);
      byCat.set(q.category, list);
    }
    const catQueues = shuffleArray(Array.from(byCat.values()));
    shuffledCandidates = [];
    let addedInPass = true;
    let passIdx = 0;
    while (addedInPass) {
      addedInPass = false;
      for (const queue of catQueues) {
        if (passIdx < queue.length) {
          shuffledCandidates.push(queue[passIdx]);
          addedInPass = true;
        }
      }
      passIdx++;
    }
  } else {
    shuffledCandidates = prioritizeUnmastered(candidatePool, freshMasteredSet);
  }

  for (const q of shuffledCandidates) {
    if (rawSeries.length >= REGULAR_TARGET) break;
    rawSeries.push(q);
    usedIds.add(q.id);
  }

  // Si mode ciblé et pas encore REGULAR_TARGET questions dans ce niveau, compléter avec d'autres niveaux primaires de la même catégorie
  if (category && rawSeries.length < REGULAR_TARGET) {
    const otherLevelsPool = shuffleArray(
      ALL_QUESTIONS.filter(
        q => !isCollegeLevel(q.level) && q.category === category && !usedIds.has(q.id)
      )
    );

    for (const q of otherLevelsPool) {
      if (rawSeries.length >= REGULAR_TARGET) break;
      rawSeries.push(q);
      usedIds.add(q.id);
    }
  }

  // 4. Si on n'a pas encore REGULAR_TARGET questions, injecter des questions procédurales
  while (rawSeries.length < REGULAR_TARGET) {
    let proceduralCat: QuestionCategory = category || 'maths_multiplication';
    if (category === 'savoirs_generaux') {
      proceduralCat = 'maths_heure';
    } else if (!category) {
      const procs: QuestionCategory[] = ['maths_multiplication', 'maths_heure', 'maths_grandeurs_mesures'];
      proceduralCat = procs[Math.floor(Math.random() * procs.length)];
    }
    const procQuestion = generateProceduralQuestion(level, proceduralCat, difficultyTier);
    rawSeries.push(procQuestion);
  }

  // Ajouter les éventuelles questions Défi Passerelle (N+1)
  rawSeries.push(...bridgeQuestions);

  // Mélange de l'ordre des questions ET mélange des options de chaque question
  return shuffleArray(rawSeries).map(q => prepareQuestion(q));
}

/**
 * Construit la série de rattrapage (2 questions seulement, 1 seule tentative par question)
 * Options systématiquement mélangées !
 */
export function buildPostGameCatchupSeries(level: Level): Question[] {
  const TARGET_COUNT = 2;
  const rawSeries: Question[] = [];
  const usedIds = new Set<string>();

  // 1. Lacunes actives en premier
  const spacedQueue = shuffleArray(getActiveRemediationQuestions(level));
  for (const q of spacedQueue.slice(0, TARGET_COUNT)) {
    rawSeries.push(q);
    usedIds.add(q.id);
  }

  // 2. Compléter avec les matières prioritaires du niveau
  if (rawSeries.length < TARGET_COUNT) {
    const priorityPool = shuffleArray(
      ALL_QUESTIONS.filter(
        q =>
          q.level === level &&
          (isCollegeLevel(level)
            ? q.category === 'brevet_francais' ||
              q.category === 'brevet_maths' ||
              q.category === 'brevet_histoire_geo_emc' ||
              q.category === 'brevet_sciences'
            : q.category === 'orthographe_accords' || q.category === 'geographie_europe') &&
          !usedIds.has(q.id)
      )
    );

    for (const q of priorityPool) {
      if (rawSeries.length >= TARGET_COUNT) break;
      rawSeries.push(q);
      usedIds.add(q.id);
    }
  }

  // 3. Compléter si besoin
  if (rawSeries.length < TARGET_COUNT) {
    const generalPool = shuffleArray(ALL_QUESTIONS.filter(q => q.level === level && !usedIds.has(q.id)));
    for (const q of generalPool) {
      if (rawSeries.length >= TARGET_COUNT) break;
      rawSeries.push(q);
      usedIds.add(q.id);
    }
  }

  return shuffleArray(rawSeries.slice(0, TARGET_COUNT)).map(q => prepareQuestion(q));
}
