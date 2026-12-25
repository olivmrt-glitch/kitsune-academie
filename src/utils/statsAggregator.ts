/**
 * Agrégateur analytique pur pour l'onglet « Statistiques & Suivi » de l'Espace Parents.
 * Lecture seule sur sessionHistory, spacedRepetition, curriculumReferentiel et cm1LessonSheets.
 */

import { ChildProfile, Level, QuestionCategory } from '../types';
import {
  COMPETENCE_BY_CODE,
  CURRICULUM_COMPETENCES,
  LEVEL_CURRICULUM_META,
  getCategoryDisplayForLevel,
  resolveQuestionCompetence,
} from '../data/curriculumReferentiel';
import { CM1_LESSON_SHEETS, Cm1LessonSheet } from '../data/cm1LessonSheets';
import { CATEGORY_LABELS } from '../data/questionsBank';
import {
  SessionHistoryMode,
  SessionRecord,
  getCompetencyStats,
  getSessionLog,
} from './sessionHistory';
import {
  getActiveRemediationQuestions,
  getSpacedRepetitionQueue,
} from './spacedRepetition';

export type MasteryStatus = 'to_work' | 'in_progress' | 'mastered' | 'not_evaluated';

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
  cm1Sheet?: Cm1LessonSheet;
}

export interface SubjectMasteryItem {
  category: QuestionCategory;
  label: string;
  attempts: number;
  firstTryCorrect: number;
  successRate: number | null;
  activeLacunesCount: number;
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
  priorities: PriorityRecommendation[];
  subjects: SubjectMasteryItem[];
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

function computeMasteryStatus(
  attempts: number,
  successRate: number | null,
  activeLacunesCount: number,
  consecutiveFirstTry: number
): MasteryStatus {
  if (attempts === 0 && activeLacunesCount === 0) {
    return 'not_evaluated';
  }
  if (activeLacunesCount >= 2) {
    return 'to_work';
  }
  if (successRate !== null && successRate < 60) {
    return 'to_work';
  }
  if (activeLacunesCount > 0 && (successRate === null || successRate < 75)) {
    return 'to_work';
  }
  if (
    successRate !== null &&
    successRate >= 85 &&
    activeLacunesCount === 0 &&
    (attempts >= 2 || consecutiveFirstTry >= 2)
  ) {
    return 'mastered';
  }
  return 'in_progress';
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
  const activeLacuneQuestions = getActiveRemediationQuestions(undefined, profile.id);
  const spacedDict = getSpacedRepetitionQueue(profile.id);

  // Compter les lacunes actives par code compétence
  const lacunesByCode = new Map<string, number>();
  for (const q of activeLacuneQuestions) {
    const resolved = q.competenceCode || resolveQuestionCompetence(q).code;
    const weight = Math.max(1, spacedDict[q.id]?.failuresCount ? 1 : 1);
    lacunesByCode.set(resolved, (lacunesByCode.get(resolved) || 0) + weight);
  }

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
    const activeLacunesCount = lacunesByCode.get(comp.code) || 0;
    const recentFailuresCount = recentFailsByCode.get(comp.code) || 0;
    const status = computeMasteryStatus(
      attempts,
      successRate,
      activeLacunesCount,
      consecutiveFirstTry
    );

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
      lastSeenIso: st?.lastSeenIso || null,
      activeLacunesCount,
      recentFailuresCount,
      status,
      cm1Sheet: findCm1SheetForCompetence(level, comp.code, comp.category),
    };
  });

  // Regrouper par matière active du niveau
  const activeCategories = LEVEL_CURRICULUM_META[level].activeCategories;
  const subjects: SubjectMasteryItem[] = activeCategories.map((cat) => {
    const catComps = compItems.filter((c) => c.category === cat);
    const attempts = catComps.reduce((sum, c) => sum + c.attempts, 0);
    const firstTryCorrect = catComps.reduce((sum, c) => sum + c.firstTryCorrect, 0);
    const activeLacunesCount = catComps.reduce((sum, c) => sum + c.activeLacunesCount, 0);
    const successRate = attempts > 0 ? Math.round((firstTryCorrect / attempts) * 100) : null;
    const maxConsecutive = catComps.reduce(
      (max, c) => Math.max(max, c.consecutiveFirstTry),
      0
    );

    const status = computeMasteryStatus(
      attempts,
      successRate,
      activeLacunesCount,
      maxConsecutive
    );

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
      status,
      competencies: catComps,
      cm1Sheet,
    };
  });

  // Top 3 des priorités à travailler (compétences les plus fragiles)
  const priorityCandidates: PriorityRecommendation[] = compItems
    .filter(
      (c) =>
        c.status === 'to_work' ||
        c.activeLacunesCount > 0 ||
        (c.status === 'in_progress' && c.successRate !== null && c.successRate < 85)
    )
    .map((c) => {
      const ratePenalty = c.successRate !== null ? (100 - c.successRate) * 0.85 : 40;
      const score =
        c.activeLacunesCount * 40 +
        c.recentFailuresCount * 22 +
        ratePenalty +
        (c.status === 'to_work' ? 25 : 0);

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

  const thirtyDaysAgoMs = Date.now() - 30 * 24 * 60 * 60 * 1000;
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
    activeLacuneQuestions.length > 0;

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
      activeLacunesCount: activeLacuneQuestions.length,
      masteredCompetenciesCount,
      evaluatedCompetenciesCount,
      totalLevelCompetenciesCount: compItems.length,
    },
    priorities: priorityCandidates,
    subjects,
  };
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
