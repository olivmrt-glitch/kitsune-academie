/**
 * Agrégateur analytique pur pour l'onglet « Statistiques & Suivi » de l'Espace Parents.
 * Lecture seule sur sessionHistory, spacedRepetition, curriculumReferentiel et cm1LessonSheets.
 */

import { ChildProfile, LeitnerBox, Level, QuestionCategory, SpacedItemData } from '../types';
import {
  COMPETENCE_BY_CODE,
  CURRICULUM_COMPETENCES,
  LEVEL_CURRICULUM_META,
  getCategoryDisplayForLevel,
  resolveQuestionCompetence,
} from '../data/curriculumReferentiel';
import { CM1_LESSON_SHEETS, Cm1LessonSheet } from '../data/cm1LessonSheets';
import { ALL_QUESTIONS, CATEGORY_LABELS } from '../data/questionsBank';
import {
  SessionHistoryMode,
  SessionRecord,
  getCompetencyStats,
  getSessionLog,
} from './sessionHistory';
import {
  SrsQueueSummary,
  getLocalDateKey,
  getSpacedRepetitionQueue,
  getSrsSummary,
  isReviewDue,
  parseProceduralSrsKey,
} from './spacedRepetition';

export type MasteryStatus = 'not_evaluated' | 'watch' | 'to_work' | 'in_progress' | 'mastered';

export type MasteryBadgeTier = 'none' | 'bronze' | 'silver' | 'gold';

export interface SubjectBadge {
  category: QuestionCategory;
  label: string;
  subject: string;
  icon: string;
  tier: MasteryBadgeTier;
  evaluatedCount: number;
  masteredCount: number;
  totalCount: number;
  activeLacunesCount: number;
  confirmedLacunesCount: number;
  successRate: number | null;
  nextStepHint: string;
}

export interface CompetencyProgressItem {
  code: string;
  category: QuestionCategory;
  subjectLabel: string;
  domain: string;
  officialAttendu: string;
  attempts: number;
  firstTryCorrect: number;
  errorCount: number;
  successRate: number | null;
  consecutiveFirstTry: number;
  lastSeenIso: string | null;
  activeLacunesCount: number;
  recentFailuresCount: number;
  status: MasteryStatus;
  /** Vrai si compétence maîtrisée mais non revue depuis plus de 30 jours */
  needsRefresh: boolean;
  /** Nombre de cartes SRS actives (dues + planifiées) pour cette compétence */
  srsActiveCount: number;
  /** Nombre de cartes SRS dues aujourd'hui pour cette compétence */
  srsDueCount: number;
  /** Boîte Leitner la plus basse parmi les cartes SRS actives de cette compétence */
  srsBox: LeitnerBox | null;
  /** Date calendaire YYYY-MM-DD de la prochaine révision SRS sur cette compétence */
  srsNextReviewDate: string | null;
  cm1Sheet?: Cm1LessonSheet;
}

export interface SubjectMasteryItem {
  category: QuestionCategory;
  label: string;
  attempts: number;
  firstTryCorrect: number;
  successRate: number | null;
  activeLacunesCount: number;
  needsRefreshCount: number;
  status: MasteryStatus;
  competencies: CompetencyProgressItem[];
  cm1Sheet?: Cm1LessonSheet;
}

export interface PriorityRecommendation {
  code: string;
  category: QuestionCategory;
  subjectLabel: string;
  notionTitle: string;
  officialAttendu: string;
  successRate: number | null;
  attempts: number;
  errorCount: number;
  activeLacunesCount: number;
  srsBox: LeitnerBox | null;
  srsNextReviewDate: string | null;
  status: MasteryStatus;
  score: number;
  cm1Sheet?: Cm1LessonSheet;
}

export interface ChildKpiSummary {
  firstTryRatePct: number | null;
  trendDeltaPts: number | null;
  sessionsLast30Days: number;
  questionsLast30Days: number;
  activeDaysLast30Days: number;
  activeLacunesCount: number;
  masteredCompetenciesCount: number;
  evaluatedCompetenciesCount: number;
  totalLevelCompetenciesCount: number;
}

export interface EvolutionChartPoint {
  id: string;
  dateIso: string;
  dateShort: string;
  dateFull: string;
  mode: SessionHistoryMode;
  modeLabel: string;
  totalQuestions: number;
  firstTryCorrect: number;
  ratePct: number;
  failedLabels: string[];
}

export interface ChildStatsSnapshot {
  profile: ChildProfile;
  sessions: SessionRecord[];
  hasAnyData: boolean;
  kpis: ChildKpiSummary;
  srsSummary: SrsQueueSummary;
  priorities: PriorityRecommendation[];
  subjects: SubjectMasteryItem[];
  subjectBadges: SubjectBadge[];
}

export function getSessionModeLabel(mode: SessionHistoryMode): string {
  switch (mode) {
    case 'training':
      return 'Entraînement';
    case 'evaluation':
      return 'Évaluation';
    case 'brevet':
      return 'Brevet Blanc';
    case 'targeted':
      return 'Ciblé';
    default:
      return 'Séance';
  }
}

export function getCategoryHumanLabel(category: QuestionCategory, level: Level): string {
  return (
    getCategoryDisplayForLevel(category, level)?.label ||
    CATEGORY_LABELS[category]?.label ||
    category
  );
}

export function resolveCompetenceHumanLabel(code: string): string {
  const comp = COMPETENCE_BY_CODE[code];
  if (comp) return comp.domain;
  return 'Notion du programme';
}

function findCm1SheetForCompetence(
  level: Level,
  code: string,
  category: QuestionCategory
): Cm1LessonSheet | undefined {
  if (level !== 'CM1') return undefined;
  return (
    CM1_LESSON_SHEETS.find((s) => s.competenceCodes.includes(code)) ||
    CM1_LESSON_SHEETS.find((s) => s.categories.includes(category))
  );
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

interface SrsCompetenceAggregate {
  activeCount: number;
  dueCount: number;
  totalFailures: number;
  minBox: LeitnerBox | null;
  earliestReviewDate: string | null;
}

function aggregateSrsByCompetence(
  spacedDict: Record<string, SpacedItemData>,
  todayKey: string
): Map<string, SrsCompetenceAggregate> {
  const byCode = new Map<string, SrsCompetenceAggregate>();

  for (const [key, item] of Object.entries(spacedDict)) {
    let code = item.competenceCode;
    if (!code) {
      const parsed = parseProceduralSrsKey(key);
      if (parsed) {
        code = parsed.competenceCode;
      } else {
        const staticQ = ALL_QUESTIONS.find((q) => q.id === key);
        if (staticQ) {
          code = staticQ.competenceCode || resolveQuestionCompetence(staticQ).code;
        }
      }
    }
    if (!code) continue;

    const prev = byCode.get(code) || {
      activeCount: 0,
      dueCount: 0,
      totalFailures: 0,
      minBox: null,
      earliestReviewDate: null,
    };

    const box = (item.box === 2 || item.box === 3 || item.box === 4 ? item.box : 1) as LeitnerBox;
    const due = isReviewDue(item.nextReviewDate, todayKey);
    const nextDate = item.nextReviewDate || todayKey;

    byCode.set(code, {
      activeCount: prev.activeCount + 1,
      dueCount: prev.dueCount + (due ? 1 : 0),
      totalFailures: prev.totalFailures + (item.failuresCount || 0),
      minBox: prev.minBox === null ? box : (Math.min(prev.minBox, box) as LeitnerBox),
      earliestReviewDate:
        !prev.earliestReviewDate || nextDate < prev.earliestReviewDate
          ? nextDate
          : prev.earliestReviewDate,
    });
  }

  return byCode;
}

/**
 * Statut de maîtrise fiabilisé distinguant Étourderie (`watch`) vs Lacune confirmée (`to_work`) :
 * - `not_evaluated` : 0 tentative et aucune carte SRS.
 * - `to_work` (🔴 Lacune confirmée) : failuresCount >= 2 OU taux < 60 % sur >= 2 tentatives (avec >= 2 erreurs).
 * - `watch` (🟡 À surveiller / Étourderie) : 1 seule erreur sur 1–2 tentatives sans échec répété (`failuresCount <= 1`).
 * - `in_progress` (🟠 En cours) : 60 %–84 % ou notion encore en consolidation SRS (Boîtes 1–4).
 * - `mastered` (🟢 Maîtrisé) : >= 85 % sur >= 2 tentatives sans carte SRS active.
 */
function computeMasteryStatus(
  attempts: number,
  errorCount: number,
  successRate: number | null,
  srsActiveCount: number,
  srsFailuresCount: number,
  consecutiveFirstTry: number
): MasteryStatus {
  if (attempts === 0 && srsActiveCount === 0) {
    return 'not_evaluated';
  }
  if (
    srsFailuresCount >= 2 ||
    (attempts >= 2 && errorCount >= 2 && successRate !== null && successRate < 60)
  ) {
    return 'to_work';
  }
  if (
    (errorCount === 1 && attempts <= 2 && srsFailuresCount <= 1) ||
    (attempts === 0 && srsActiveCount > 0 && srsFailuresCount <= 1)
  ) {
    return 'watch';
  }
  if (attempts >= 2 && successRate !== null && successRate < 60) {
    return 'to_work';
  }
  if (srsActiveCount > 0) {
    return 'in_progress';
  }
  if (
    successRate !== null &&
    successRate >= 85 &&
    (attempts >= 2 || consecutiveFirstTry >= 2)
  ) {
    return 'mastered';
  }
  return 'in_progress';
}

function isMasteryStale(status: MasteryStatus, lastSeenIso: string | null): boolean {
  if (status !== 'mastered' || !lastSeenIso) return false;
  const lastMs = Date.parse(lastSeenIso);
  if (!Number.isFinite(lastMs)) return false;
  return Date.now() - lastMs > THIRTY_DAYS_MS;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}

function formatFullDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function avgSessionRate(sessions: SessionRecord[]): number | null {
  const valid = sessions.filter((s) => s.totalQuestions > 0);
  if (valid.length === 0) return null;
  const totalQ = valid.reduce((sum, s) => sum + s.totalQuestions, 0);
  const totalOk = valid.reduce((sum, s) => sum + s.firstTryCorrect, 0);
  if (totalQ === 0) return null;
  return Math.round((totalOk / totalQ) * 100);
}

export function buildChildStatsSnapshot(profile: ChildProfile): ChildStatsSnapshot {
  const level = profile.level;
  const sessions = getSessionLog(profile.id);
  const compStats = getCompetencyStats(profile.id);
  const spacedDict = getSpacedRepetitionQueue(profile.id);
  const todayKey = getLocalDateKey();
  const srsSummary = getSrsSummary(profile.id, level);
  const srsByCode = aggregateSrsByCompetence(spacedDict, todayKey);

  // Compter la récurrence d'échecs dans les 10 dernières séances par code compétence
  const recentSessions = sessions.slice(-10);
  const recentFailsByCode = new Map<string, number>();
  for (const s of recentSessions) {
    for (const stat of Object.values(s.subjectStats || {})) {
      for (const code of stat.failedCodes || []) {
        recentFailsByCode.set(code, (recentFailsByCode.get(code) || 0) + 1);
      }
    }
  }

  // Construire la liste des compétences du niveau de l'enfant
  const levelCompetences = CURRICULUM_COMPETENCES.filter((c) => c.level === level);
  const compItems: CompetencyProgressItem[] = levelCompetences.map((comp) => {
    const st = compStats[comp.code];
    const attempts = st?.attempts || 0;
    const firstTryCorrect = st?.firstTryCorrect || 0;
    const errorCount = Math.max(0, attempts - firstTryCorrect);
    const successRate = attempts > 0 ? Math.round((firstTryCorrect / attempts) * 100) : null;
    const consecutiveFirstTry = st?.consecutiveFirstTry || 0;
    const srsAgg = srsByCode.get(comp.code);
    const srsActiveCount = srsAgg?.activeCount || 0;
    const srsDueCount = srsAgg?.dueCount || 0;
    const srsFailuresCount = srsAgg?.totalFailures || 0;
    const activeLacunesCount = srsActiveCount;
    const recentFailuresCount = recentFailsByCode.get(comp.code) || 0;
    const status = computeMasteryStatus(
      attempts,
      errorCount,
      successRate,
      srsActiveCount,
      srsFailuresCount,
      consecutiveFirstTry
    );
    const lastSeenIso = st?.lastSeenIso || null;
    const needsRefresh = isMasteryStale(status, lastSeenIso);

    return {
      code: comp.code,
      category: comp.category,
      subjectLabel: getCategoryHumanLabel(comp.category, level),
      domain: comp.domain,
      officialAttendu: comp.officialAttendu,
      attempts,
      firstTryCorrect,
      errorCount,
      successRate,
      consecutiveFirstTry,
      lastSeenIso,
      activeLacunesCount,
      recentFailuresCount,
      status,
      needsRefresh,
      srsActiveCount,
      srsDueCount,
      srsBox: srsAgg?.minBox ?? null,
      srsNextReviewDate: srsAgg?.earliestReviewDate ?? null,
      cm1Sheet: findCm1SheetForCompetence(level, comp.code, comp.category),
    };
  });

  // Regrouper par matière active du niveau
  const activeCategories = LEVEL_CURRICULUM_META[level].activeCategories;
  const subjects: SubjectMasteryItem[] = activeCategories.map((cat) => {
    const catComps = compItems.filter((c) => c.category === cat);
    const attempts = catComps.reduce((sum, c) => sum + c.attempts, 0);
    const firstTryCorrect = catComps.reduce((sum, c) => sum + c.firstTryCorrect, 0);
    const errorCount = Math.max(0, attempts - firstTryCorrect);
    const activeLacunesCount = catComps.reduce((sum, c) => sum + c.activeLacunesCount, 0);
    const srsFailuresCount = catComps.reduce(
      (sum, c) => sum + (srsByCode.get(c.code)?.totalFailures || 0),
      0
    );
    const needsRefreshCount = catComps.filter((c) => c.needsRefresh).length;
    const successRate = attempts > 0 ? Math.round((firstTryCorrect / attempts) * 100) : null;
    const maxConsecutive = catComps.reduce(
      (max, c) => Math.max(max, c.consecutiveFirstTry),
      0
    );

    let status = computeMasteryStatus(
      attempts,
      errorCount,
      successRate,
      activeLacunesCount,
      srsFailuresCount,
      maxConsecutive
    );
    // Si une compétence de la matière est en lacune confirmée, refléter la priorité sur la matière
    if (catComps.some((c) => c.status === 'to_work') && status !== 'to_work') {
      status = 'to_work';
    } else if (
      status === 'in_progress' &&
      catComps.some((c) => c.status === 'watch') &&
      !catComps.some((c) => c.status === 'to_work') &&
      attempts <= 2
    ) {
      status = 'watch';
    }

    const cm1Sheet =
      level === 'CM1'
        ? CM1_LESSON_SHEETS.find((s) => s.categories.includes(cat))
        : undefined;

    return {
      category: cat,
      label: getCategoryHumanLabel(cat, level),
      attempts,
      firstTryCorrect,
      successRate,
      activeLacunesCount,
      needsRefreshCount,
      status,
      competencies: catComps,
      cm1Sheet,
    };
  });

  // Top 3 des priorités à travailler (lacunes confirmées d'abord, puis consolidation / étourderies à vérifier)
  const priorityCandidates: PriorityRecommendation[] = compItems
    .filter(
      (c) =>
        c.status === 'to_work' ||
        c.status === 'watch' ||
        c.activeLacunesCount > 0 ||
        (c.status === 'in_progress' && c.successRate !== null && c.successRate < 85)
    )
    .map((c) => {
      const ratePenalty = c.successRate !== null ? (100 - c.successRate) * 0.85 : 40;
      const statusWeight =
        c.status === 'to_work' ? 50 : c.status === 'watch' ? 12 : 0;
      const score =
        statusWeight +
        c.srsDueCount * 35 +
        c.activeLacunesCount * 20 +
        c.recentFailuresCount * 22 +
        ratePenalty;

      return {
        code: c.code,
        category: c.category,
        subjectLabel: c.subjectLabel,
        notionTitle: c.domain,
        officialAttendu: c.officialAttendu,
        successRate: c.successRate,
        attempts: c.attempts,
        errorCount: c.errorCount,
        activeLacunesCount: c.activeLacunesCount,
        srsBox: c.srsBox,
        srsNextReviewDate: c.srsNextReviewDate,
        status: c.status,
        score,
        cm1Sheet: c.cm1Sheet,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  // KPIs
  const recentForKpi = sessions.slice(-10);
  const firstTryRatePct = avgSessionRate(recentForKpi);

  let trendDeltaPts: number | null = null;
  if (sessions.length >= 6) {
    const last5 = sessions.slice(-5);
    const prev5 = sessions.slice(-10, -5);
    const rLast = avgSessionRate(last5);
    const rPrev = avgSessionRate(prev5);
    if (rLast !== null && rPrev !== null) {
      trendDeltaPts = rLast - rPrev;
    }
  }

  const thirtyDaysAgoMs = Date.now() - THIRTY_DAYS_MS;
  const sessions30d = sessions.filter((s) => {
    const t = Date.parse(s.dateIso);
    return Number.isFinite(t) && t >= thirtyDaysAgoMs;
  });
  const questionsLast30Days = sessions30d.reduce((sum, s) => sum + s.totalQuestions, 0);
  const distinctDays = new Set(
    sessions30d.map((s) => s.dateIso.slice(0, 10))
  );

  const evaluatedCompetenciesCount = compItems.filter((c) => c.attempts > 0).length;
  const masteredCompetenciesCount = compItems.filter((c) => c.status === 'mastered').length;

  const hasAnyData =
    sessions.length > 0 ||
    evaluatedCompetenciesCount > 0 ||
    srsSummary.totalActive > 0;

  // Calcul pur à la lecture des badges de maîtrise SRS (Bronze / Argent / Or) par matière
  const subjectBadges = computeSubjectBadges(level, subjects, sessions);

  return {
    profile,
    sessions,
    hasAnyData,
    kpis: {
      firstTryRatePct,
      trendDeltaPts,
      sessionsLast30Days: sessions30d.length,
      questionsLast30Days,
      activeDaysLast30Days: distinctDays.size,
      activeLacunesCount: srsSummary.totalActive,
      masteredCompetenciesCount,
      evaluatedCompetenciesCount,
      totalLevelCompetenciesCount: compItems.length,
    },
    srsSummary,
    priorities: priorityCandidates,
    subjects,
    subjectBadges,
  };
}

/**
 * Calcule purement à la lecture les badges de maîtrise SRS (Bronze / Argent / Or) par matière :
 * - 🥉 Bronze (En route) : ≥ 3 compétences évaluées (ou ≥ 40 % des compétences de la matière) avec taux moyen ≥ 60 %.
 * - 🥈 Argent (Solide) : ≥ 50 % des compétences évaluées au statut `mastered` et 0 lacune confirmée (`to_work`).
 * - 🥇 Or (Mémoire longue) : ≥ 80 % des compétences évaluées au statut `mastered` (min(3, total) maîtrisées),
 *   0 lacune active, aucun `needsRefresh` et rétention consolidée (plusieurs jours distincts ou série consolidée).
 */
function computeSubjectBadges(
  level: Level,
  subjects: SubjectMasteryItem[],
  sessions: SessionRecord[]
): SubjectBadge[] {
  const distinctDaysByCategory = new Map<QuestionCategory, Set<string>>();
  for (const s of sessions) {
    const dayKey = s.dateIso?.slice(0, 10);
    if (!dayKey) continue;
    for (const [catKey, st] of Object.entries(s.subjectStats || {})) {
      if (st && st.total > 0) {
        const cat = catKey as QuestionCategory;
        const set = distinctDaysByCategory.get(cat) || new Set<string>();
        set.add(dayKey);
        distinctDaysByCategory.set(cat, set);
      }
    }
  }

  return subjects.map((subj) => {
    const display = getCategoryDisplayForLevel(subj.category, level);
    const comps = subj.competencies;
    const totalCount = comps.length;
    const evaluatedComps = comps.filter((c) => c.attempts > 0);
    const evaluatedCount = evaluatedComps.length;
    const masteredComps = comps.filter((c) => c.status === 'mastered');
    const masteredCount = masteredComps.length;
    const confirmedLacunesCount = comps.filter((c) => c.status === 'to_work').length;
    const activeLacunesCount = subj.activeLacunesCount;
    const successRate = subj.successRate;

    const minGoldMastered = Math.min(3, Math.max(1, totalCount));
    const distinctDaysCount = distinctDaysByCategory.get(subj.category)?.size || 0;
    const hasNeedsRefresh = masteredComps.some((c) => c.needsRefresh);
    const hasConsolidatedRetention =
      !hasNeedsRefresh &&
      (distinctDaysCount >= 2 ||
        masteredComps.some((c) => c.consecutiveFirstTry >= 3 && c.attempts >= 4));

    const qualifiesBronze =
      evaluatedCount > 0 &&
      (evaluatedCount >= 3 || (totalCount > 0 && evaluatedCount / totalCount >= 0.4)) &&
      successRate !== null &&
      successRate >= 60;

    const qualifiesSilver =
      qualifiesBronze &&
      evaluatedCount > 0 &&
      masteredCount / evaluatedCount >= 0.5 &&
      confirmedLacunesCount === 0;

    const qualifiesGold =
      qualifiesSilver &&
      evaluatedCount > 0 &&
      masteredCount / evaluatedCount >= 0.8 &&
      masteredCount >= minGoldMastered &&
      (totalCount >= 3 || subj.attempts >= 4) &&
      activeLacunesCount === 0 &&
      hasConsolidatedRetention;

    let tier: MasteryBadgeTier = 'none';
    if (qualifiesGold) tier = 'gold';
    else if (qualifiesSilver) tier = 'silver';
    else if (qualifiesBronze) tier = 'bronze';

    let nextStepHint = '';
    if (tier === 'gold') {
      nextStepHint = 'Mémoire longue validée ! Entretiens cette maîtrise de temps en temps.';
    } else if (tier === 'silver') {
      if (activeLacunesCount > 0) {
        nextStepHint = `Plus qu'${
          activeLacunesCount === 1 ? '1 révision SRS' : `${activeLacunesCount} révisions SRS`
        } à valider pour le badge Or.`;
      } else if (hasNeedsRefresh) {
        nextStepHint = 'Réactive cette matière (>30 j) pour décrocher le badge Or.';
      } else if (masteredCount < minGoldMastered || masteredCount / evaluatedCount < 0.8) {
        const needed = Math.max(
          minGoldMastered - masteredCount,
          Math.ceil(evaluatedCount * 0.8) - masteredCount
        );
        nextStepHint = `Maîtrise encore ${needed} notion${needed > 1 ? 's' : ''} (≥ 85 %) pour le badge Or.`;
      } else if (totalCount < 3 && subj.attempts < 4) {
        nextStepHint = 'Confirme ta maîtrise sur une nouvelle séance pour le badge Or.';
      } else {
        nextStepHint = 'Valide cette matière sur un autre jour pour décrocher le badge Or (Mémoire longue).';
      }
    } else if (tier === 'bronze') {
      if (confirmedLacunesCount > 0) {
        nextStepHint = `Plus qu'${
          confirmedLacunesCount === 1 ? '1 lacune' : `${confirmedLacunesCount} lacunes`
        } à débloquer pour le badge Argent.`;
      } else {
        const needed = Math.max(1, Math.ceil(evaluatedCount * 0.5) - masteredCount);
        nextStepHint = `Atteins 85 % sur encore ${needed} notion${needed > 1 ? 's' : ''} pour le badge Argent.`;
      }
    } else {
      if (evaluatedCount === 0) {
        nextStepHint = 'Fais une première séance dans cette matière pour lancer le badge Bronze.';
      } else if (successRate !== null && successRate < 60) {
        nextStepHint = `Passe au-dessus de 60 % de réussite (actuellement ${successRate} %) pour le badge Bronze.`;
      } else {
        nextStepHint = 'Explore encore une notion de cette matière pour décrocher le badge Bronze.';
      }
    }

    return {
      category: subj.category,
      label: subj.label,
      subject: display.subject,
      icon: display.icon,
      tier,
      evaluatedCount,
      masteredCount,
      totalCount,
      activeLacunesCount,
      confirmedLacunesCount,
      successRate,
      nextStepHint,
    };
  });
}

/**
 * Raccourci léger pour récupérer les badges SRS (Bronze / Argent / Or) d'un profil enfant
 * depuis l'écran d'accueil (`HomeView.tsx`) sans dupliquer la logique d'agrégation.
 */
export function getSubjectBadgesForProfile(
  level: Level,
  profileId?: string | null
): SubjectBadge[] {
  if (!profileId) return [];
  const dummyProfile: ChildProfile = {
    id: profileId,
    firstName: '',
    level,
    avatarColor: '#f97316',
    createdAt: '',
  };
  return buildChildStatsSnapshot(dummyProfile).subjectBadges;
}

export function buildEvolutionChartSeries(
  sessions: SessionRecord[],
  limit: 10 | 30,
  categoryFilter: QuestionCategory | 'all'
): EvolutionChartPoint[] {
  const points: EvolutionChartPoint[] = [];

  for (const s of sessions) {
    let total = 0;
    let correct = 0;
    const failedCodes: string[] = [];

    if (categoryFilter === 'all') {
      total = s.totalQuestions;
      correct = s.firstTryCorrect;
      for (const st of Object.values(s.subjectStats || {})) {
        for (const code of st.failedCodes || []) {
          if (!failedCodes.includes(code)) failedCodes.push(code);
        }
      }
    } else {
      const catStat = s.subjectStats?.[categoryFilter];
      if (!catStat || catStat.total <= 0) continue;
      total = catStat.total;
      correct = catStat.firstTryCorrect;
      for (const code of catStat.failedCodes || []) {
        if (!failedCodes.includes(code)) failedCodes.push(code);
      }
    }

    if (total <= 0) continue;
    const ratePct = Math.round((correct / total) * 100);
    const failedLabels = failedCodes.map(resolveCompetenceHumanLabel);

    points.push({
      id: s.id,
      dateIso: s.dateIso,
      dateShort: formatShortDate(s.dateIso),
      dateFull: formatFullDateTime(s.dateIso),
      mode: s.mode,
      modeLabel: getSessionModeLabel(s.mode),
      totalQuestions: total,
      firstTryCorrect: correct,
      ratePct,
      failedLabels,
    });
  }

  return points.slice(-limit);
}

/**
 * Calcule la moyenne au 1er essai sur les N séances précédentes (par défaut 5)
 * pour valoriser les progrès relatifs d'un élève sur l'écran de bilan.
 */
export function getRecentFirstTryAverage(
  profileId?: string | null,
  options?: { excludeLatestSession?: boolean; windowSize?: number }
): { averagePct: number | null; sessionCount: number } {
  const windowSize = options?.windowSize ?? 5;
  const sessions = getSessionLog(profileId).filter((s) => s.totalQuestions > 0);
  const pool = options?.excludeLatestSession ? sessions.slice(0, -1) : sessions;
  const slice = pool.slice(-windowSize);
  return {
    averagePct: avgSessionRate(slice),
    sessionCount: slice.length,
  };
}

export interface AdaptivePerformanceProfile {
  /** Moyenne au 1er essai sur les 5 dernières séances (null si moins de 3 séances dans l'historique) */
  recentFirstTryAvg: number | null;
  /** Nombre total de séances valides dans l'historique */
  sessionsCount: number;
  /** Codes compétences maîtrisés vus depuis moins de 14 jours (à déprioriser dans le tirage) */
  freshMasteredCodes: string[];
  /** Matières du niveau avec >= 90 % de réussite au 1er essai et au moins 5 tentatives */
  strongCategories: QuestionCategory[];
  /** Codes compétences réussis à >= 80 % (pour la question « Remise en confiance ») */
  confidentCompetenceCodes: string[];
}

/**
 * Retourne le profil de performance récente d'un élève pour piloter le moteur adaptatif :
 * - Modulation du quota N-1 (recentFirstTryAvg sur 5 séances si >= 3 séances existent)
 * - Évitement des notions fraîchement maîtrisées (< 14 jours)
 * - Détection des matières fortes (>= 90 % sur >= 5 tentatives) pour les Défis Passerelle (N+1)
 * - Compétences sécurisantes (>= 80 %) pour les questions « Remise en confiance »
 */
export function getAdaptivePerformanceProfile(
  level: Level,
  profileId?: string | null
): AdaptivePerformanceProfile {
  const sessions = getSessionLog(profileId).filter((s) => s.totalQuestions > 0);
  const recentFirstTryAvg =
    sessions.length >= 3 ? avgSessionRate(sessions.slice(-5)) : null;

  const compStats = getCompetencyStats(profileId);
  const spacedDict = getSpacedRepetitionQueue(profileId);
  const srsByCode = aggregateSrsByCompetence(spacedDict, getLocalDateKey());

  const fourteenDaysAgoMs = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const levelCompetences = CURRICULUM_COMPETENCES.filter((c) => c.level === level);

  const freshMasteredCodes: string[] = [];
  const confidentCompetenceCodes: string[] = [];
  const categoryAgg = new Map<QuestionCategory, { attempts: number; firstTryCorrect: number }>();

  for (const comp of levelCompetences) {
    const st = compStats[comp.code];
    const attempts = st?.attempts || 0;
    const firstTryCorrect = st?.firstTryCorrect || 0;
    const errorCount = Math.max(0, attempts - firstTryCorrect);
    const successRate = attempts > 0 ? Math.round((firstTryCorrect / attempts) * 100) : null;
    const consecutiveFirstTry = st?.consecutiveFirstTry || 0;
    const srsAgg = srsByCode.get(comp.code);
    const status = computeMasteryStatus(
      attempts,
      errorCount,
      successRate,
      srsAgg?.activeCount || 0,
      srsAgg?.totalFailures || 0,
      consecutiveFirstTry
    );

    if (status === 'mastered' && st?.lastSeenIso) {
      const lastSeenMs = Date.parse(st.lastSeenIso);
      if (Number.isFinite(lastSeenMs) && lastSeenMs >= fourteenDaysAgoMs) {
        freshMasteredCodes.push(comp.code);
      }
    }

    if (successRate !== null && successRate >= 80 && attempts >= 1) {
      confidentCompetenceCodes.push(comp.code);
    }

    const prevCat = categoryAgg.get(comp.category) || { attempts: 0, firstTryCorrect: 0 };
    categoryAgg.set(comp.category, {
      attempts: prevCat.attempts + attempts,
      firstTryCorrect: prevCat.firstTryCorrect + firstTryCorrect,
    });
  }

  const activeCategories = LEVEL_CURRICULUM_META[level].activeCategories;
  const strongCategories: QuestionCategory[] = [];
  for (const cat of activeCategories) {
    const agg = categoryAgg.get(cat);
    if (agg && agg.attempts >= 5) {
      const rate = Math.round((agg.firstTryCorrect / agg.attempts) * 100);
      if (rate >= 90) {
        strongCategories.push(cat);
      }
    }
  }

  return {
    recentFirstTryAvg,
    sessionsCount: sessions.length,
    freshMasteredCodes,
    strongCategories,
    confidentCompetenceCodes,
  };
}
