import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Award,
  Target,
  Play,
  BookOpen,
  ChevronDown,
  ChevronUp,
  History,
  CheckCircle2,
  BarChart3,
  Sparkles,
  CalendarClock,
  RefreshCw,
  Compass,
} from 'lucide-react';
import { ChildProfile, QuestionCategory } from '../types';
import {
  LessonSheet,
  findLessonSheetByCompetence,
} from '../utils/lessonSheetResolver';
import { LEVEL_CURRICULUM_META } from '../data/curriculumReferentiel';
import { getLocalDateKey, addLocalDays } from '../utils/spacedRepetition';
import {
  MasteryBadgeTier,
  MasteryStatus,
  SubjectBadge,
  buildChildStatsSnapshot,
  buildEvolutionChartSeries,
  getSessionModeLabel,
  resolveCompetenceHumanLabel,
} from '../utils/statsAggregator';

interface ParentStatsViewProps {
  profile: ChildProfile;
  syncTick?: number;
  onLaunchTargetedSubject: (
    profile: ChildProfile,
    category: QuestionCategory,
    competenceCode?: string
  ) => void;
  onStartFirstSeries: (profile: ChildProfile) => void;
  onOpenCm1Sheet?: (profile: ChildProfile, sheet: LessonSheet) => void;
}

type SubjectFilter = 'all' | 'to_work' | 'watch' | 'in_progress' | 'mastered';

function getStatusBadgeMeta(status: MasteryStatus): {
  label: string;
  dot: string;
  pillClass: string;
  barClass: string;
} {
  switch (status) {
    case 'to_work':
      return {
        label: 'Lacune confirmée',
        dot: '🔴',
        pillClass: 'bg-red-50 text-red-800 border-red-200',
        barClass: 'bg-red-500',
      };
    case 'watch':
      return {
        label: 'À surveiller',
        dot: '🟡',
        pillClass: 'bg-yellow-50 text-yellow-800 border-yellow-300',
        barClass: 'bg-yellow-400',
      };
    case 'in_progress':
      return {
        label: 'En cours',
        dot: '🟠',
        pillClass: 'bg-amber-50 text-amber-800 border-amber-200',
        barClass: 'bg-amber-500',
      };
    case 'mastered':
      return {
        label: 'Maîtrisé',
        dot: '🟢',
        pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        barClass: 'bg-emerald-500',
      };
    case 'not_evaluated':
    default:
      return {
        label: 'Non évalué',
        dot: '⚪',
        pillClass: 'bg-slate-100 text-slate-600 border-slate-200',
        barClass: 'bg-slate-300',
      };
  }
}

function getMasteryMedalMeta(tier: MasteryBadgeTier): {
  emoji: string;
  label: string;
  pillClass: string;
} | null {
  switch (tier) {
    case 'gold':
      return {
        emoji: '🥇',
        label: 'Or',
        pillClass: 'bg-amber-50 text-amber-950 border-amber-300',
      };
    case 'silver':
      return {
        emoji: '🥈',
        label: 'Argent',
        pillClass: 'bg-slate-100 text-slate-800 border-slate-300',
      };
    case 'bronze':
      return {
        emoji: '🥉',
        label: 'Bronze',
        pillClass: 'bg-orange-50 text-orange-900 border-orange-200',
      };
    default:
      return null;
  }
}

function formatLocalDateKeyFr(dateKey: string | null): string {
  if (!dateKey) return 'bientôt';
  const todayKey = getLocalDateKey();
  if (dateKey <= todayKey) return "aujourd'hui";
  if (dateKey === addLocalDays(todayKey, 1)) return 'demain';
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3) return dateKey;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(d.getTime())) return dateKey;
  return `le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`;
}

function formatDateFr(iso: string | null): string {
  if (!iso) return 'Jamais';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
  });
}

function formatDateTimeFr(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ParentStatsView: React.FC<ParentStatsViewProps> = ({
  profile,
  syncTick = 0,
  onLaunchTargetedSubject,
  onStartFirstSeries,
  onOpenCm1Sheet,
}) => {
  const snapshot = useMemo(() => buildChildStatsSnapshot(profile), [profile, syncTick]);

  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('all');
  const [expandedCategory, setExpandedCategory] = useState<QuestionCategory | null>(null);

  // Contrôles de la courbe SVG
  const [chartRange, setChartRange] = useState<10 | 30>(10);
  const [chartCategory, setChartCategory] = useState<QuestionCategory | 'all'>('all');
  const [selectedPointIdx, setSelectedPointIdx] = useState<number | null>(null);

  // Contrôles du journal chronologique
  const [journalExpanded, setJournalExpanded] = useState<boolean>(true);
  const [journalVisibleCount, setJournalVisibleCount] = useState<number>(15);

  const chartPoints = useMemo(
    () => buildEvolutionChartSeries(snapshot.sessions, chartRange, chartCategory),
    [snapshot.sessions, chartRange, chartCategory]
  );

  const activePoint =
    selectedPointIdx !== null && chartPoints[selectedPointIdx]
      ? chartPoints[selectedPointIdx]
      : chartPoints.length > 0
      ? chartPoints[chartPoints.length - 1]
      : null;

  const filteredSubjects = useMemo(() => {
    if (subjectFilter === 'all') return snapshot.subjects;
    return snapshot.subjects.filter((s) => s.status === subjectFilter);
  }, [snapshot.subjects, subjectFilter]);

  const subjectBadgeByCategory = useMemo(() => {
    const map = new Map<QuestionCategory, SubjectBadge>();
    for (const b of snapshot.subjectBadges) {
      map.set(b.category, b);
    }
    return map;
  }, [snapshot.subjectBadges]);

  const subjectCounts = useMemo(() => {
    let toWork = 0;
    let watch = 0;
    let inProgress = 0;
    let mastered = 0;
    for (const s of snapshot.subjects) {
      if (s.status === 'to_work') toWork++;
      else if (s.status === 'watch') watch++;
      else if (s.status === 'in_progress') inProgress++;
      else if (s.status === 'mastered') mastered++;
    }
    return { total: snapshot.subjects.length, toWork, watch, inProgress, mastered };
  }, [snapshot.subjects]);

  // Actions concrètes pour le bloc « Plan d'action de la semaine » (2 à 3 max, langage simple parent)
  const weeklyPlanActions = useMemo(() => {
    const actions: Array<{
      id: string;
      badge: string;
      badgeClass: string;
      text: string;
      ctaLabel?: string;
      onCta?: () => void;
    }> = [];

    const allComps = snapshot.subjects.flatMap((s) => s.competencies);
    const topConfirmed = snapshot.priorities.find((p) => p.status === 'to_work');
    const topWatch = snapshot.priorities.find((p) => p.status === 'watch');
    const staleMastered = allComps.find((c) => c.needsRefresh);
    const unevaluatedSubject = snapshot.subjects.find((s) => s.status === 'not_evaluated');

    // Action 1 : Priorité pédagogique principale
    if (topConfirmed) {
      actions.push({
        id: 'priority-confirmed',
        badge: 'Priorité n°1',
        badgeClass: 'bg-red-100 text-red-800 border-red-200',
        text: `Consolidons « ${topConfirmed.notionTitle} » (${topConfirmed.subjectLabel}) : une petite série ciblée de 8 questions suffira à débloquer cette notion.`,
        ctaLabel: 'Lancer 8 questions ciblées',
        onCta: () =>
          onLaunchTargetedSubject(profile, topConfirmed.category, topConfirmed.code),
      });
    } else if (staleMastered) {
      actions.push({
        id: 'refresh-mastered',
        badge: 'À réactiver',
        badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        text: `Tout est au vert ! « ${staleMastered.domain} » (${staleMastered.subjectLabel}) est maîtrisée mais n'a pas été revue depuis plus de 30 jours.`,
        ctaLabel: 'Réactiver (8 q.)',
        onCta: () =>
          onLaunchTargetedSubject(profile, staleMastered.category, staleMastered.code),
      });
    } else if (topWatch) {
      actions.push({
        id: 'check-watch',
        badge: 'À vérifier',
        badgeClass: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        text: `Une seule petite erreur repérée en « ${topWatch.notionTitle} » (${topWatch.subjectLabel}) : probablement une simple étourderie, à confirmer en douceur.`,
        ctaLabel: 'Vérifier cette notion',
        onCta: () =>
          onLaunchTargetedSubject(profile, topWatch.category, topWatch.code),
      });
    } else {
      actions.push({
        id: 'all-green',
        badge: 'Bravo !',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        text: `Aucune lacune confirmée pour ${profile.firstName} ! Gardez le rythme avec 2 ou 3 séries courtes cette semaine pour entretenir les acquis.`,
        ctaLabel: 'Lancer une série du jour',
        onCta: () => onStartFirstSeries(profile),
      });
    }

    // Action 2 : État du calendrier de répétition espacée (SRS Leitner)
    if (snapshot.srsSummary.dueTodayCount > 0) {
      actions.push({
        id: 'srs-due',
        badge: 'Mémoire active',
        badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
        text: `${snapshot.srsSummary.dueTodayCount} carte${
          snapshot.srsSummary.dueTodayCount > 1 ? 's' : ''
        } de révision espacée ${
          snapshot.srsSummary.dueTodayCount > 1 ? 'sont prêtes' : 'est prête'
        } aujourd'hui${
          snapshot.srsSummary.scheduledFutureCount > 0
            ? ` (et ${snapshot.srsSummary.scheduledFutureCount} autre${
                snapshot.srsSummary.scheduledFutureCount > 1 ? 's' : ''
              } planifiée${snapshot.srsSummary.scheduledFutureCount > 1 ? 's' : ''} pour plus tard)`
            : ''
        }. Elles seront glissées automatiquement dans la prochaine série du jour.`,
      });
    } else if (snapshot.srsSummary.scheduledFutureCount > 0) {
      actions.push({
        id: 'srs-scheduled',
        badge: 'Révisions planifiées',
        badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
        text: `Aucune révision urgente aujourd'hui : ${snapshot.srsSummary.scheduledFutureCount} notion${
          snapshot.srsSummary.scheduledFutureCount > 1 ? 's sont' : ' est'
        } en cours de mémorisation long terme (prochaine révision ${formatLocalDateKeyFr(
          snapshot.srsSummary.nextScheduledDate
        )}).`,
      });
    }

    // Action 3 : Régularité, réactivation secondaire ou découverte d'une matière non encore évaluée
    if (actions.length < 3) {
      if (topConfirmed && staleMastered) {
        actions.push({
          id: 'secondary-refresh',
          badge: 'Entretien (>30 j)',
          badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
          text: `Pensez aussi à réactiver « ${staleMastered.domain} » (${staleMastered.subjectLabel}), non pratiquée depuis plus d'un mois.`,
          ctaLabel: 'Réactiver',
          onCta: () =>
            onLaunchTargetedSubject(profile, staleMastered.category, staleMastered.code),
        });
      } else if (snapshot.kpis.activeDaysLast30Days < 4) {
        actions.push({
          id: 'routine-tip',
          badge: 'Régularité',
          badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
          text: `Mieux vaut 10 minutes 3 fois par semaine qu'une longue séance isolée : visez 3 petits rendez-vous réguliers cette semaine.`,
        });
      } else if (unevaluatedSubject) {
        actions.push({
          id: 'explore-subject',
          badge: 'Découverte',
          badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
          text: `La matière « ${unevaluatedSubject.label} » n'a pas encore été évaluée : une courte séance permettra de dresser un bilan complet.`,
          ctaLabel: 'Explorer',
          onCta: () => onLaunchTargetedSubject(profile, unevaluatedSubject.category),
        });
      }
    }

    return actions.slice(0, 3);
  }, [snapshot, profile, onLaunchTargetedSubject, onStartFirstSeries]);

  // =========================================================================
  // ÉTAT VIDE BIENVEILLANT (PROFIL SANS SÉANCE ENCORE ENREGISTRÉE)
  // =========================================================================
  if (!snapshot.hasAnyData) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-10 px-4 sm:px-8 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 gap-4">
        <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
          <BarChart3 className="w-8 h-8" />
        </div>
        <div className="max-w-md flex flex-col gap-1.5">
          <h3 className="text-lg sm:text-xl font-black text-slate-900">
            Pas encore de statistiques pour {profile.firstName}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Dès que {profile.firstName} aura terminé une première série en{' '}
            <strong>{LEVEL_CURRICULUM_META[profile.level].shortBadge}</strong>, cet espace
            affichera automatiquement son taux de réussite, ses priorités à retravailler, sa
            cartographie de maîtrise par matière et sa courbe de progression.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onStartFirstSeries(profile)}
          className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-sm shadow-md transition-all flex items-center gap-2"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Lancer une 1re série avec {profile.firstName}</span>
        </button>
      </div>
    );
  }

  // Coordonnées de la courbe SVG native
  const svgW = 640;
  const svgH = 220;
  const padL = 42;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const getX = (idx: number, total: number) => {
    if (total <= 1) return padL + plotW / 2;
    return padL + (idx / (total - 1)) * plotW;
  };
  const getY = (pct: number) => {
    const clamped = Math.max(0, Math.min(100, pct));
    return padT + plotH - (clamped / 100) * plotH;
  };

  const polylinePoints = chartPoints
    .map((pt, idx) => `${getX(idx, chartPoints.length).toFixed(1)},${getY(pt.ratePct).toFixed(1)}`)
    .join(' ');

  const areaPoints =
    chartPoints.length > 0
      ? `${getX(0, chartPoints.length).toFixed(1)},${(padT + plotH).toFixed(1)} ${polylinePoints} ${getX(
          chartPoints.length - 1,
          chartPoints.length
        ).toFixed(1)},${(padT + plotH).toFixed(1)}`
      : '';

  const reversedSessions = [...snapshot.sessions].reverse();
  const displayedSessions = reversedSessions.slice(0, journalVisibleCount);

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* ========================================================= */}
      {/* 1. BANDEAU DE 4 KPIs (GRID-COLS-2 LG:GRID-COLS-4)         */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* KPI 1 : Taux de réussite 1er essai + tendance */}
        <div className="bg-orange-50/80 border border-orange-200 p-3.5 sm:p-4 rounded-2xl flex flex-col justify-between gap-1.5 min-w-0">
          <span className="text-[11px] font-extrabold text-orange-800 uppercase tracking-wide">
            Réussite 1er essai
          </span>
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <span className="text-2xl sm:text-3xl font-black text-orange-950">
              {snapshot.kpis.firstTryRatePct !== null ? `${snapshot.kpis.firstTryRatePct}%` : '—'}
            </span>
            {snapshot.kpis.trendDeltaPts !== null && (
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-black px-2 py-0.5 rounded-full ${
                  snapshot.kpis.trendDeltaPts > 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : snapshot.kpis.trendDeltaPts < 0
                    ? 'bg-red-100 text-red-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
                title="Évolution entre les 5 dernières séances et les 5 précédentes"
              >
                {snapshot.kpis.trendDeltaPts > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : snapshot.kpis.trendDeltaPts < 0 ? (
                  <TrendingDown className="w-3 h-3" />
                ) : (
                  <Minus className="w-3 h-3" />
                )}
                {snapshot.kpis.trendDeltaPts > 0
                  ? `+${snapshot.kpis.trendDeltaPts} pts`
                  : `${snapshot.kpis.trendDeltaPts} pts`}
              </span>
            )}
          </div>
          <span className="text-[11px] text-orange-700/90">
            Moyenne sur les séances récentes
          </span>
        </div>

        {/* KPI 2 : Volume & régularité (30 derniers jours) */}
        <div className="bg-blue-50/80 border border-blue-200 p-3.5 sm:p-4 rounded-2xl flex flex-col justify-between gap-1.5 min-w-0">
          <span className="text-[11px] font-extrabold text-blue-800 uppercase tracking-wide flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">30 derniers jours</span>
          </span>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-black text-blue-950">
              {snapshot.kpis.sessionsLast30Days}
            </span>
            <span className="text-xs font-bold text-blue-800">
              séance{snapshot.kpis.sessionsLast30Days > 1 ? 's' : ''}
            </span>
          </div>
          <span className="text-[11px] text-blue-700/90">
            {snapshot.kpis.questionsLast30Days} q. • {snapshot.kpis.activeDaysLast30Days} jour
            {snapshot.kpis.activeDaysLast30Days > 1 ? 's' : ''} actif
            {snapshot.kpis.activeDaysLast30Days > 1 ? 's' : ''}
          </span>
        </div>

        {/* KPI 3 : Révisions espacées SRS (dues aujourd'hui vs planifiées) */}
        <div className="bg-amber-50/80 border border-amber-200 p-3.5 sm:p-4 rounded-2xl flex flex-col justify-between gap-1.5 min-w-0">
          <span className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wide flex items-center gap-1">
            <CalendarClock className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">Révisions SRS</span>
          </span>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-black text-amber-950">
              {snapshot.srsSummary.dueTodayCount}
            </span>
            <span className="text-xs font-bold text-amber-800">
              due{snapshot.srsSummary.dueTodayCount > 1 ? 's' : ''} aujourd&apos;hui
            </span>
          </div>
          <span className="text-[11px] text-amber-700/90">
            {snapshot.srsSummary.scheduledFutureCount > 0
              ? `${snapshot.srsSummary.scheduledFutureCount} planifiée${
                  snapshot.srsSummary.scheduledFutureCount > 1 ? 's' : ''
                } (${formatLocalDateKeyFr(snapshot.srsSummary.nextScheduledDate)})`
              : snapshot.srsSummary.dueTodayCount > 0
              ? 'Boîtes Leitner J+1 / J+3 / J+7 / J+21'
              : 'Aucune carte en attente'}
          </span>
        </div>

        {/* KPI 4 : Compétences maîtrisées */}
        <div className="bg-emerald-50/80 border border-emerald-200 p-3.5 sm:p-4 rounded-2xl flex flex-col justify-between gap-1.5 min-w-0">
          <span className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wide flex items-center gap-1">
            <Award className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">Maîtrisées</span>
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-emerald-950">
              {snapshot.kpis.masteredCompetenciesCount}
            </span>
            <span className="text-sm font-extrabold text-emerald-700">
              / {snapshot.kpis.evaluatedCompetenciesCount}
            </span>
          </div>
          <span className="text-[11px] text-emerald-700/90">
            évaluées ({snapshot.kpis.totalLevelCompetenciesCount} au programme{' '}
            {LEVEL_CURRICULUM_META[profile.level].shortBadge})
          </span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1 BIS. ENCADRÉ « PLAN D'ACTION DE LA SEMAINE »            */}
      {/* ========================================================= */}
      <section className="p-4 sm:p-5 bg-gradient-to-br from-indigo-50/80 via-white to-orange-50/60 rounded-2xl border-2 border-indigo-200/80 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600 flex-shrink-0" />
            <div>
              <h4 className="font-black text-slate-900 text-sm sm:text-base">
                Plan d&apos;action de la semaine pour {profile.firstName}
              </h4>
              <p className="text-xs text-slate-500">
                Synthèse simple et concrète générée automatiquement à partir des derniers résultats.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-white border border-indigo-200 text-indigo-800">
            {snapshot.srsSummary.dueTodayCount} due{snapshot.srsSummary.dueTodayCount > 1 ? 's' : ''} •{' '}
            {snapshot.srsSummary.scheduledFutureCount} planifiée{snapshot.srsSummary.scheduledFutureCount > 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {weeklyPlanActions.map((act) => (
            <div
              key={act.id}
              className="p-3 bg-white/95 rounded-xl border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className={`text-[10px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full border whitespace-nowrap mt-0.5 flex-shrink-0 ${act.badgeClass}`}
                >
                  {act.badge}
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{act.text}</p>
              </div>
              {act.ctaLabel && act.onCta && (
                <button
                  type="button"
                  onClick={act.onCta}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-black text-xs whitespace-nowrap shadow-sm transition-all flex items-center justify-center gap-1.5 flex-shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{act.ctaLabel}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. BLOC « PRIORITÉS À TRAVAILLER » (TOP 3 ACTIONNABLES)   */}
      {/* ========================================================= */}
      <section className="p-4 sm:p-5 bg-slate-50 rounded-2xl border-2 border-slate-200 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-red-600 flex-shrink-0" />
            <div>
              <h4 className="font-black text-slate-900 text-sm sm:text-base">
                Priorités à travailler
              </h4>
              <p className="text-xs text-slate-500">
                Top 3 des notions les plus fragiles croisant taux d&apos;échec, séances récentes et file de révision.
              </p>
            </div>
          </div>
        </div>

        {snapshot.priorities.length === 0 ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-900">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <div className="text-xs sm:text-sm">
              <strong className="font-extrabold">Aucune lacune prioritaire détectée !</strong>{' '}
              Les notions travaillées par {profile.firstName} sont en bonne voie de maîtrise.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {snapshot.priorities.map((item, idx) => {
              const badge = getStatusBadgeMeta(item.status);
              return (
                <div
                  key={item.code}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3 min-w-0"
                >
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wide text-orange-700 truncate">
                        #{idx + 1} · {item.subjectLabel}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border flex-shrink-0 ${badge.pillClass}`}
                      >
                        {badge.dot} {badge.label}
                      </span>
                    </div>

                    <div className="font-black text-slate-900 text-sm leading-snug">
                      {item.notionTitle}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {item.officialAttendu}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold text-slate-600">
                      <span>
                        {item.errorCount} erreur{item.errorCount > 1 ? 's' : ''} / {item.attempts} essai
                        {item.attempts > 1 ? 's' : ''}
                        {item.successRate !== null ? ` (${item.successRate}%)` : ''}
                      </span>
                      {item.srsBox !== null && (
                        <span className="text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                          Boîte {item.srsBox}/4 • {formatLocalDateKeyFr(item.srsNextReviewDate)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onLaunchTargetedSubject(profile, item.category, item.code)}
                      className="min-h-[40px] w-full px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-black text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Travailler ce sujet</span>
                    </button>

                    {(() => {
                      const resolvedSheet =
                        item.cm1Sheet ||
                        findLessonSheetByCompetence(profile.level, item.code, item.category);
                      if (!resolvedSheet || !onOpenCm1Sheet) return null;
                      return (
                        <button
                          type="button"
                          onClick={() => onOpenCm1Sheet(profile, resolvedSheet)}
                          className="min-h-[34px] w-full px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 font-bold text-[11px] transition-colors flex items-center justify-center gap-1.5 truncate"
                          title={resolvedSheet.title}
                        >
                          <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">Voir la fiche</span>
                        </button>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================= */}
      {/* 3. CARTOGRAPHIE DE MAÎTRISE (MATIÈRE & NOTION)            */}
      {/* ========================================================= */}
      <section className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-500" />
              Cartographie de maîtrise — {LEVEL_CURRICULUM_META[profile.level].shortBadge}
            </h4>
            <p className="text-xs text-slate-500">
              Cliquez sur une matière pour afficher le détail compétence par compétence.
            </p>
          </div>

          {/* FILTRES RAPIDES */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `Toutes (${subjectCounts.total})` },
                { id: 'to_work', label: `🔴 Lacunes (${subjectCounts.toWork})` },
                { id: 'watch', label: `🟡 À surveiller (${subjectCounts.watch})` },
                { id: 'in_progress', label: `🟠 En cours (${subjectCounts.inProgress})` },
                { id: 'mastered', label: `🟢 Maîtrisées (${subjectCounts.mastered})` },
              ] as const
            ).map((f) => {
              const active = subjectFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSubjectFilter(f.id)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-extrabold border transition-all ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredSubjects.length === 0 ? (
          <div className="text-center py-6 bg-slate-50 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-500">
            Aucune matière ne correspond à ce filtre pour le moment.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filteredSubjects.map((subj) => {
              const badge = getStatusBadgeMeta(subj.status);
              const srsBadge = subjectBadgeByCategory.get(subj.category);
              const medal = srsBadge ? getMasteryMedalMeta(srsBadge.tier) : null;
              const isOpen = expandedCategory === subj.category;
              const pct = subj.successRate ?? 0;

              return (
                <div
                  key={subj.category}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCategory(isOpen ? null : subj.category)
                    }
                    aria-expanded={isOpen}
                    className="w-full p-3.5 sm:p-4 text-left hover:bg-slate-50/70 transition-colors flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 min-w-0 flex-wrap">
                        <span className="font-black text-slate-900 text-sm truncate">
                          {subj.label}
                        </span>
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full border whitespace-nowrap ${badge.pillClass}`}
                        >
                          {badge.dot} {badge.label}
                        </span>
                        {medal && (
                          <span
                            title={srsBadge?.nextStepHint}
                            className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full border whitespace-nowrap ${medal.pillClass}`}
                          >
                            {medal.emoji} {medal.label}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 flex-shrink-0">
                        <span className="text-xs font-black text-slate-700">
                          {subj.successRate !== null ? `${subj.successRate}%` : '—'}
                          <span className="text-[11px] font-semibold text-slate-400 ml-1">
                            ({subj.attempts} q.)
                          </span>
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* BARRE DE PROGRESSION COLORÉE */}
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${badge.barClass}`}
                        style={{ width: subj.successRate !== null ? `${pct}%` : '0%' }}
                      />
                    </div>
                  </button>

                  {/* ACCORDÉON : DÉTAIL COMPÉTENCE PAR COMPÉTENCE */}
                  {isOpen && (
                    <div className="px-3.5 sm:px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/60 flex flex-col gap-2.5">
                      {srsBadge && (
                        <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 flex items-center justify-between gap-2 flex-wrap">
                          <span>
                            <strong className="font-extrabold text-slate-800">
                              {medal ? `${medal.emoji} Badge ${medal.label}` : '🎯 Prochain badge (Bronze)'} :
                            </strong>{' '}
                            {srsBadge.nextStepHint}
                          </span>
                        </div>
                      )}
                      {subj.competencies.map((comp) => {
                        const cBadge = getStatusBadgeMeta(comp.status);
                        return (
                          <div
                            key={comp.code}
                            className="p-3 bg-white rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-slate-900 text-xs sm:text-sm">
                                  {comp.domain}
                                </span>
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${cBadge.pillClass}`}
                                >
                                  {cBadge.dot} {cBadge.label}
                                </span>
                                {comp.needsRefresh && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                                    <RefreshCw className="w-2.5 h-2.5" />
                                    À réactiver (&gt;30 j)
                                  </span>
                                )}
                                {comp.srsBox !== null && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                                    Boîte {comp.srsBox}/4 • prochaine révision{' '}
                                    {formatLocalDateKeyFr(comp.srsNextReviewDate)}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                                {comp.officialAttendu}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap text-xs flex-shrink-0">
                              <div className="text-right">
                                <div className="font-black text-slate-800">
                                  {comp.successRate !== null ? `${comp.successRate}%` : '—'}
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {comp.attempts} essai{comp.attempts > 1 ? 's' : ''} •{' '}
                                  {formatDateFr(comp.lastSeenIso)}
                                </div>
                              </div>
                              {(() => {
                                const compSheet = findLessonSheetByCompetence(
                                  profile.level,
                                  comp.code,
                                  comp.category
                                );
                                if (!compSheet || !onOpenCm1Sheet) return null;
                                return (
                                  <button
                                    type="button"
                                    onClick={() => onOpenCm1Sheet(profile, compSheet)}
                                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 font-bold text-[11px] flex items-center gap-1 transition-colors whitespace-nowrap"
                                    title={`Voir la fiche : ${compSheet.title}`}
                                  >
                                    <BookOpen className="w-3 h-3 flex-shrink-0" />
                                    <span>Voir la fiche</span>
                                  </button>
                                );
                              })()}
                              <button
                                type="button"
                                onClick={() =>
                                  onLaunchTargetedSubject(profile, comp.category, comp.code)
                                }
                                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 font-extrabold text-[11px] flex items-center gap-1 transition-colors whitespace-nowrap"
                                title={`Travailler précisément « ${comp.domain} »`}
                              >
                                <Play className="w-3 h-3 fill-orange-600 text-orange-600" />
                                <span>Travailler</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        {(() => {
                          const subjSheet =
                            subj.cm1Sheet ||
                            findLessonSheetByCompetence(
                              profile.level,
                              subj.competencies[0]?.code || '',
                              subj.category
                            );
                          if (!subjSheet || !onOpenCm1Sheet) return null;
                          return (
                            <button
                              type="button"
                              onClick={() => onOpenCm1Sheet(profile, subjSheet)}
                              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 font-bold text-xs flex items-center gap-1.5"
                              title={subjSheet.title}
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Voir la fiche</span>
                            </button>
                          );
                        })()}
                        <button
                          type="button"
                          onClick={() => onLaunchTargetedSubject(profile, subj.category)}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-black text-xs flex items-center gap-1.5 shadow-sm"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>Lancer une série ciblée</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================= */}
      {/* 4. COURBE D'ÉVOLUTION SVG NATIVE + JOURNAL CHRONOLOGIQUE  */}
      {/* ========================================================= */}
      <section className="p-4 sm:p-5 bg-white rounded-2xl border-2 border-slate-200 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              Évolution du taux de réussite (1er essai)
            </h4>
            <p className="text-xs text-slate-500">
              Survolez ou cliquez sur un point pour voir le détail de la séance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={chartCategory}
              onChange={(e) => {
                setChartCategory(e.target.value as QuestionCategory | 'all');
                setSelectedPointIdx(null);
              }}
              aria-label="Filtrer la courbe par matière"
              className="min-h-[36px] px-2.5 py-1 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 max-w-[200px]"
            >
              <option value="all">Toutes matières</option>
              {snapshot.subjects.map((s) => (
                <option key={s.category} value={s.category}>
                  {s.label}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5">
              {([10, 30] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setChartRange(r);
                    setSelectedPointIdx(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all ${
                    chartRange === r
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {r} séances
                </button>
              ))}
            </div>
          </div>
        </div>

        {chartPoints.length === 0 ? (
          <div className="py-8 text-center text-xs sm:text-sm text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Aucune séance enregistrée pour ce filtre de matière.
          </div>
        ) : (
          <>
            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Courbe d'évolution du taux de réussite au premier essai"
              >
                <defs>
                  <linearGradient id="kitsuneStatsArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Lignes repères Y (0%, 60%, 85%, 100%) */}
                {[
                  { pct: 100, stroke: '#e2e8f0', dash: '', labelColor: '#94a3b8' },
                  { pct: 85, stroke: '#10b981', dash: '4 4', labelColor: '#059669' },
                  { pct: 60, stroke: '#f59e0b', dash: '4 4', labelColor: '#d97706' },
                  { pct: 0, stroke: '#cbd5e1', dash: '', labelColor: '#94a3b8' },
                ].map((line) => {
                  const y = getY(line.pct);
                  return (
                    <g key={line.pct}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={svgW - padR}
                        y2={y}
                        stroke={line.stroke}
                        strokeWidth={line.pct === 0 ? 1.5 : 1}
                        strokeDasharray={line.dash || undefined}
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fontWeight="700"
                        fill={line.labelColor}
                      >
                        {line.pct}%
                      </text>
                    </g>
                  );
                })}

                {/* Aire remplie sous la courbe */}
                {chartPoints.length > 1 && (
                  <polygon points={areaPoints} fill="url(#kitsuneStatsArea)" />
                )}

                {/* Courbe principale */}
                {chartPoints.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />
                )}

                {/* Points interactifs + labels X */}
                {chartPoints.map((pt, idx) => {
                  const cx = getX(idx, chartPoints.length);
                  const cy = getY(pt.ratePct);
                  const isActive = activePoint?.id === pt.id;
                  const showXLabel =
                    chartPoints.length <= 10 ||
                    idx === 0 ||
                    idx === chartPoints.length - 1 ||
                    idx % Math.ceil(chartPoints.length / 6) === 0;

                  const pointColor =
                    pt.ratePct >= 85
                      ? '#10b981'
                      : pt.ratePct >= 60
                      ? '#f59e0b'
                      : '#ef4444';

                  return (
                    <g key={pt.id}>
                      {showXLabel && (
                        <text
                          x={cx}
                          y={svgH - 10}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill="#64748b"
                        >
                          {pt.dateShort}
                        </text>
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 7 : 5}
                        fill={pointColor}
                        stroke="#ffffff"
                        strokeWidth="2.2"
                        className="cursor-pointer transition-all"
                        onMouseEnter={() => setSelectedPointIdx(idx)}
                        onClick={() => setSelectedPointIdx(idx)}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* ENCADRÉ DÉTAIL DU POINT SÉLECTIONNÉ */}
            {activePoint && (
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-slate-900">{activePoint.dateFull}</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-extrabold text-[11px]">
                    {activePoint.modeLabel}
                  </span>
                  <span className="font-black text-slate-800">
                    {activePoint.firstTryCorrect}/{activePoint.totalQuestions} ({activePoint.ratePct}%)
                  </span>
                </div>
                {activePoint.failedLabels.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-slate-500 font-semibold">À revoir :</span>
                    {activePoint.failedLabels.slice(0, 3).map((lbl) => (
                      <span
                        key={lbl}
                        className="px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 font-bold text-[11px]"
                      >
                        {lbl}
                      </span>
                    ))}
                    {activePoint.failedLabels.length > 3 && (
                      <span className="text-[11px] font-bold text-slate-500">
                        +{activePoint.failedLabels.length - 3}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-emerald-700 font-extrabold">
                    Sans faute au 1er essai !
                  </span>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* ========================================================= */}
      {/* 5. JOURNAL CHRONOLOGIQUE DES SÉANCES                      */}
      {/* ========================================================= */}
      <section className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setJournalExpanded((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-100/70 transition-colors"
        >
          <span className="font-black text-slate-800 text-sm flex items-center gap-2">
            <History className="w-4 h-4 text-slate-500" />
            Journal chronologique des séances ({snapshot.sessions.length})
          </span>
          {journalExpanded ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {journalExpanded && (
          <div className="px-4 pb-4 flex flex-col gap-2">
            {displayedSessions.map((sess) => {
              const rate =
                sess.totalQuestions > 0
                  ? Math.round((sess.firstTryCorrect / sess.totalQuestions) * 100)
                  : 0;
              const failedCodes: string[] = [];
              for (const st of Object.values(sess.subjectStats || {})) {
                for (const c of st.failedCodes || []) {
                  if (!failedCodes.includes(c)) failedCodes.push(c);
                }
              }
              const failedNames = failedCodes.map(resolveCompetenceHumanLabel);

              return (
                <div
                  key={sess.id}
                  className="p-3 bg-white rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-600">
                      {formatDateTimeFr(sess.dateIso)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-extrabold text-[11px]">
                      {getSessionModeLabel(sess.mode)}
                    </span>
                    <span
                      className={`font-black px-2 py-0.5 rounded-md ${
                        rate >= 85
                          ? 'bg-emerald-50 text-emerald-800'
                          : rate >= 60
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-red-50 text-red-800'
                      }`}
                    >
                      {sess.firstTryCorrect}/{sess.totalQuestions} ({rate}%)
                    </span>
                  </div>

                  {failedNames.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      {failedNames.slice(0, 3).map((name) => (
                        <span
                          key={name}
                          className="px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-100 font-semibold text-[11px]"
                        >
                          {name}
                        </span>
                      ))}
                      {failedNames.length > 3 && (
                        <span className="text-[11px] text-slate-400 font-bold">
                          +{failedNames.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {reversedSessions.length > journalVisibleCount && (
              <button
                type="button"
                onClick={() => setJournalVisibleCount((c) => c + 15)}
                className="self-center mt-1 min-h-[38px] px-4 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 font-bold text-xs transition-colors"
              >
                Voir plus ({reversedSessions.length - journalVisibleCount} restantes)
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
