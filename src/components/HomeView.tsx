import React, { useState, useMemo } from 'react';
import {
  Level,
  QuestionCategory,
  PS5DayState,
  AppMode,
  isCollegeLevel,
} from '../types';
import {
  LEVEL_CURRICULUM_META,
  getCategoryDisplayForLevel,
} from '../data/curriculumReferentiel';
import {
  LessonSheet,
  getLessonSheetsForLevel,
  getViewedLessonSheetIds,
} from '../utils/lessonSheetResolver';
import { PRIMARY_TABLES_CURRICULUM } from '../utils/multiplicationWorkshop';
import {
  formatMinutes,
  formatDeltaDuration,
  getDayName,
} from '../utils/ps5Calculator';
import { FoxMascot, FoxAccessory } from './FoxMascot';
import { KitsuneHomeStage } from './KitsuneStage';
import { KitsuneDailyState } from '../utils/kitsuneDaily';
import {
  MasteryBadgeTier,
  SubjectBadge,
  getSubjectBadgesForProfile,
} from '../utils/statsAggregator';
import {
  ArrowRight,
  Monitor,
  BookOpen,
  BookMarked,
  Headphones,
  Settings,
  GraduationCap,
  Star,
  FileEdit,
  Zap,
  Sparkles,
  Target,
  ShieldAlert,
  Calculator,
  Compass,
  Layers,
  CheckCircle2,
  Award,
  HelpCircle,
} from 'lucide-react';
import { getStudentTutorialTriggerLabel } from '../data/tutorialsContent';

export interface RecommendedCm1Entry {
  sheet: LessonSheet;
}

export interface HomeViewProps {
  level: Level;
  activeProfileId?: string | null;
  sheetProgressTick?: number;
  appMode: AppMode;
  screenTimeEnabled: boolean;
  sessionQuestionCount: number;
  gentleScoring: boolean;
  ps5State: PS5DayState;
  starsEarned: number;
  screenRules: {
    baseMinutes: number;
    minMinutes: number;
    maxMinutes: number;
    bonusFirstTry: number;
    penaltyError: number;
    catchupMinutesPerCorrect: number;
    catchupQuestionsCount: number;
  };
  weeklyWordsCount: number;
  recommendedCm1Entries: RecommendedCm1Entry[];
  kitsuneDaily: KitsuneDailyState;
  currentAccessory: FoxAccessory;
  autoSpeech: boolean;
  allowChronoMode: boolean;
  chronoEnabled: boolean;
  onToggleChronoEnabled: () => void;
  onStartSeries: (mode: 'mixed' | 'targeted' | 'redemption', category?: QuestionCategory) => void;
  onStartPlayStationSession: (minutes: number) => void;
  onStartWeeklyWordsDictation: () => void;
  onOpenParentWeeklyWords: () => void;
  onOpenMultiplicationHub: () => void;
  onOpenBrevetBlancIntro: () => void;
  onOpenCm1Library: () => void;
  onOpenCm1Sheet: (sheet: LessonSheet) => void;
  onStartCm1FlashQuiz: (sheet: LessonSheet) => void;
  onOpenStudentTutorial: () => void;
}

type PrimaryPole = 'francais' | 'maths' | 'decouverte';
type C3Filter = 'all' | 'francais' | 'maths' | 'autres';

function classifyPrimaryPole(cat: QuestionCategory, subject: string): PrimaryPole {
  const c = cat.toLowerCase();
  const s = subject.toLowerCase();
  if (
    c.startsWith('orthographe') ||
    c.startsWith('grammaire') ||
    c.startsWith('conjugaison') ||
    c.startsWith('vocabulaire') ||
    c.startsWith('francais') ||
    c.startsWith('lecture') ||
    s.includes('fran') ||
    s.includes('orth') ||
    s.includes('gram') ||
    s.includes('conj') ||
    s.includes('vocab') ||
    s.includes('lect')
  ) {
    return 'francais';
  }
  if (
    c.startsWith('maths') ||
    c.startsWith('calcul') ||
    c.startsWith('geometrie') ||
    c.startsWith('mesure') ||
    c.startsWith('numeration') ||
    c.startsWith('probleme') ||
    s.includes('math') ||
    s.includes('calc') ||
    s.includes('géom') ||
    s.includes('geom') ||
    s.includes('mesur') ||
    s.includes('nombr')
  ) {
    return 'maths';
  }
  return 'decouverte';
}

export const HomeView: React.FC<HomeViewProps> = ({
  level,
  activeProfileId,
  sheetProgressTick = 0,
  appMode,
  screenTimeEnabled,
  sessionQuestionCount,
  gentleScoring,
  ps5State,
  starsEarned,
  screenRules,
  weeklyWordsCount,
  recommendedCm1Entries,
  kitsuneDaily,
  currentAccessory,
  autoSpeech,
  allowChronoMode,
  chronoEnabled,
  onToggleChronoEnabled,
  onStartSeries,
  onStartPlayStationSession,
  onStartWeeklyWordsDictation,
  onOpenParentWeeklyWords,
  onOpenMultiplicationHub,
  onOpenBrevetBlancIntro,
  onOpenCm1Library,
  onOpenCm1Sheet,
  onStartCm1FlashQuiz,
  onOpenStudentTutorial,
}) => {
  const isCollege = isCollegeLevel(level);
  const isCycle2 = level === 'CE1' || level === 'CE2';
  const isCycle3Primary = level === 'CM1' || level === 'CM2';
  const isScreenTimeEval = screenTimeEnabled && appMode === 'evaluation';
  const isFirstOfficialDone = Boolean(ps5State.firstOfficialSeriesCompleted);

  const [activeC2Pole, setActiveC2Pole] = useState<PrimaryPole>('francais');
  const [activeC3Filter, setActiveC3Filter] = useState<C3Filter>('all');
  const [selectedBadgeCat, setSelectedBadgeCat] = useState<QuestionCategory | null>(null);

  const activeCategories = LEVEL_CURRICULUM_META[level].activeCategories;
  const studentTutorialLabel = getStudentTutorialTriggerLabel(level);

  // Badges de maîtrise SRS (Bronze / Argent / Or) calculés purement à la lecture
  const subjectBadges = useMemo(
    () => getSubjectBadgesForProfile(level, activeProfileId),
    [level, activeProfileId, sheetProgressTick]
  );

  // Commutateur opt-in « ⚡ Défi Chrono » (visible uniquement si autorisé par le parent, jamais en Brevet Blanc)
  const renderChronoToggle = () => {
    if (!allowChronoMode) return null;
    return (
      <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-0.5">
        <button
          type="button"
          role="switch"
          aria-checked={chronoEnabled}
          onClick={onToggleChronoEnabled}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-extrabold transition-all active:scale-95 ${
            chronoEnabled
              ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-sm'
              : 'bg-white/90 border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-900'
          }`}
          title="Mode rapide optionnel : +1 ⭐ ⚡ par bonne réponse dans le temps, aucune pénalité à expiration"
        >
          <Zap className={`w-3.5 h-3.5 ${chronoEnabled ? 'text-amber-600 fill-amber-500' : 'text-slate-400'}`} />
          <span>Défi Chrono</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-black uppercase ${
              chronoEnabled ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {chronoEnabled ? 'ON' : 'OFF'}
          </span>
        </button>
        {chronoEnabled && (
          <span className="text-[11px] font-semibold text-amber-800">
            +1 ⭐ ⚡ si juste dans le temps (0 malus à 0 s)
          </span>
        )}
      </div>
    );
  };

  // Bandeau compact « Mes badges de maîtrise » (Bronze / Argent / Or)
  const renderMasteryBadgesStrip = () => {
    if (subjectBadges.length === 0) return null;
    const earned = subjectBadges.filter((b) => b.tier !== 'none');
    const goldCount = earned.filter((b) => b.tier === 'gold').length;
    const silverCount = earned.filter((b) => b.tier === 'silver').length;
    const bronzeCount = earned.filter((b) => b.tier === 'bronze').length;

    const activeBadge: SubjectBadge | undefined =
      subjectBadges.find((b) => b.category === selectedBadgeCat) ||
      earned[0] ||
      subjectBadges[0];

    const getTierVisual = (tier: MasteryBadgeTier) => {
      switch (tier) {
        case 'gold':
          return {
            medal: '🥇',
            name: 'Or',
            pill: 'bg-amber-50 border-amber-300 text-amber-950',
          };
        case 'silver':
          return {
            medal: '🥈',
            name: 'Argent',
            pill: 'bg-slate-100 border-slate-300 text-slate-800',
          };
        case 'bronze':
          return {
            medal: '🥉',
            name: 'Bronze',
            pill: 'bg-orange-50 border-orange-200 text-orange-900',
          };
        default:
          return {
            medal: '⚪',
            name: 'À débloquer',
            pill: 'bg-slate-50 border-slate-200 text-slate-500',
          };
      }
    };

    return (
      <div
        className={
          isCollege
            ? 'bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3'
            : 'bg-gradient-to-br from-amber-50/70 via-white to-orange-50/60 border-2 border-amber-200/90 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className={`w-4 h-4 ${isCollege ? 'text-indigo-600' : 'text-amber-600'}`} />
            <h3 className={`font-black text-slate-900 ${isCollege ? 'text-sm sm:text-base' : 'text-base sm:text-lg'}`}>
              Mes badges de maîtrise
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">🥇 {goldCount}</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">🥈 {silverCount}</span>
            <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200">🥉 {bronzeCount}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(earned.length > 0 ? subjectBadges : subjectBadges.slice(0, 6)).map((b) => {
            const vis = getTierVisual(b.tier);
            const isSelected = activeBadge?.category === b.category;
            return (
              <button
                key={b.category}
                type="button"
                onClick={() => setSelectedBadgeCat(b.category)}
                title={`${b.label} (${vis.name}) — ${b.nextStepHint}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-extrabold transition-all ${
                  vis.pill
                } ${isSelected ? 'ring-2 ring-indigo-400 shadow-sm' : 'hover:opacity-90'}`}
              >
                <span>{vis.medal}</span>
                <span className="max-w-[160px] truncate">{b.label}</span>
              </button>
            );
          })}
        </div>

        {activeBadge && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs">
            <div className="text-slate-600 leading-snug">
              <strong className="font-extrabold text-slate-900">{activeBadge.label} :</strong>{' '}
              {activeBadge.nextStepHint}
            </div>
            {activeBadge.tier !== 'gold' && (
              <button
                type="button"
                onClick={() => onStartSeries('targeted', activeBadge.category)}
                className="self-start sm:self-auto px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 font-extrabold text-[11px] whitespace-nowrap transition-colors"
              >
                S&apos;entraîner →
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  // Fiches Mémo / Fiches Méthode pour tous les niveaux (CM1 : 20 fiches, autres niveaux : 8 fiches piliers)
  const levelSheets = useMemo(() => getLessonSheetsForLevel(level), [level]);
  const totalLevelSheets = levelSheets.length;
  const viewedSheetIds = useMemo(
    () => getViewedLessonSheetIds(activeProfileId),
    [activeProfileId, sheetProgressTick]
  );
  const recommendedSheetIdSet = useMemo(
    () => new Set(recommendedCm1Entries.map((e) => e.sheet.id)),
    [recommendedCm1Entries]
  );
  const completedSheetsCount = useMemo(() => {
    if (level === 'CM1') {
      return Math.max(0, totalLevelSheets - recommendedCm1Entries.length);
    }
    return levelSheets.filter(
      (s) => viewedSheetIds.has(s.id) && !recommendedSheetIdSet.has(s.id)
    ).length;
  }, [level, totalLevelSheets, recommendedCm1Entries.length, levelSheets, viewedSheetIds, recommendedSheetIdSet]);
  const topRecommendedSheet = recommendedCm1Entries[0]?.sheet;

  const categorizedItems = useMemo(
    () =>
      activeCategories.map((cat) => {
        const meta = getCategoryDisplayForLevel(cat, level);
        const pole = classifyPrimaryPole(cat, meta.subject);
        return { cat, meta, pole };
      }),
    [activeCategories, level]
  );

  // Jauge réutilisable (Écran vs Étoiles) adaptée au cycle
  const renderDailyGauge = (compact = false) => {
    if (isScreenTimeEval) {
      const pct = Math.min(
        100,
        Math.max(10, Math.round((ps5State.minutes / Math.max(1, screenRules.maxMinutes)) * 100))
      );
      return (
        <div
          className={`w-full bg-slate-50 border border-slate-200 flex flex-col gap-1.5 ${
            isCollege ? 'rounded-lg p-2.5' : compact ? 'rounded-xl p-2.5' : 'rounded-xl p-3'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-slate-600 flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-indigo-600" />
              <span>{isCollege ? 'Temps d’écran du jour' : 'Mon temps d’écran'}</span>
            </span>
            <span className="text-indigo-700 font-black text-sm">
              {formatMinutes(ps5State.minutes)} / {formatMinutes(screenRules.maxMinutes)}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                ps5State.minutes >= screenRules.baseMinutes
                  ? 'bg-emerald-500'
                  : 'bg-indigo-600'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
            <span>Min {formatMinutes(screenRules.minMinutes)}</span>
            <span>Base {formatMinutes(screenRules.baseMinutes)}</span>
            <span>Max {formatMinutes(screenRules.maxMinutes)}</span>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`w-full bg-emerald-50/70 border border-emerald-200 flex flex-col gap-1.5 ${
          isCollege ? 'rounded-lg p-2.5' : 'rounded-xl p-3'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span className="text-emerald-800 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            <span>{isCollege ? 'Étoiles cumulées' : 'Mes étoiles'}</span>
          </span>
          <span className="text-emerald-900 font-black text-sm">{starsEarned}</span>
        </div>
        <div className="w-full h-2 bg-emerald-200/60 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
            style={{ width: `${Math.max(12, ((starsEarned % 20) / 20) * 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-700/80">
          <span>{screenTimeEnabled ? 'Entraînement sans malus' : 'Apprentissage & Assiduité'}</span>
          <span>Prochain palier : {Math.ceil((starsEarned + 1) / 20) * 20}</span>
        </div>
      </div>
    );
  };

  // =========================================================================
  // VUE 1 : PRIMAIRE CYCLE 2 (CE1 & CE2) — ULTRA-ÉPURÉ & TACTILE
  // Zéro jargon institutionnel, Lexend 18px, cibles >= 56px, 3 grands pôles
  // =========================================================================
  if (isCycle2) {
    const poleItems = categorizedItems.filter((item) => item.pole === activeC2Pole);
    const tablesRange = PRIMARY_TABLES_CURRICULUM[level].recommendedTables;

    const c2Poles: { id: PrimaryPole; label: string; emoji: string; count: number }[] = [
      {
        id: 'francais',
        label: 'Français',
        emoji: '📖',
        count: categorizedItems.filter((i) => i.pole === 'francais').length,
      },
      {
        id: 'maths',
        label: 'Maths',
        emoji: '🔢',
        count: categorizedItems.filter((i) => i.pole === 'maths').length,
      },
      {
        id: 'decouverte',
        label: 'Découverte',
        emoji: '🌍',
        count: categorizedItems.filter((i) => i.pole === 'decouverte').length,
      },
    ];

    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        {/* CARTE HERO DOUCE & AÉRÉE */}
        <div
          className={`border-2 rounded-3xl overflow-hidden shadow-md ${
            !isScreenTimeEval
              ? 'bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/60 border-emerald-200'
              : 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60 border-amber-200'
          }`}
        >
          {/* Ruban simple sans jargon */}
          <div
            className={`px-5 sm:px-7 py-2.5 text-white flex flex-wrap items-center justify-between gap-2 ${
              !isScreenTimeEval
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600'
                : 'bg-gradient-to-r from-orange-600 to-amber-600'
            }`}
          >
            <span className="text-xs sm:text-sm font-black tracking-wide">
              {!screenTimeEnabled
                ? `⭐ Apprentissage du ${getDayName()} — À ton rythme`
                : !isScreenTimeEval
                ? `📚 Entraînement du ${getDayName()} — Zéro stress`
                : `🖥️ Défi du ${getDayName()} — Temps d’écran`}
            </span>
            <span className="text-xs font-extrabold bg-white/20 px-3 py-0.5 rounded-full">
              {!isScreenTimeEval
                ? '+1 ⭐ par bonne réponse'
                : isFirstOfficialDone
                ? `Temps acquis : ${formatMinutes(ps5State.minutes)} • Séries bonus ⭐`
                : `Actuel : ${formatMinutes(ps5State.minutes)}`}
            </span>
          </div>

          <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Gauche : message court + gros bouton tactile 18px */}
            <div className="lg:col-span-7 flex flex-col gap-4 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-black uppercase px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-800">
                  <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                  <span>Classe de {level}</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenStudentTutorial}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-orange-50 active:scale-95 border-2 border-orange-200 hover:border-orange-400 text-orange-800 text-xs sm:text-sm font-black shadow-sm transition-all"
                >
                  <HelpCircle className="w-4 h-4 text-orange-600 flex-shrink-0" />
                  <span>{studentTutorialLabel}</span>
                </button>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                Prêt pour ton défi avec Kitsune ?
              </h2>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                {isScreenTimeEval && !isFirstOfficialDone
                  ? `${sessionQuestionCount} petites questions pour gagner ton temps d’écran du jour. Prends bien ton temps pour lire !`
                  : `${sessionQuestionCount} petites questions pour t’entraîner tranquillement et gagner plein d’étoiles !`}
              </p>

              {/* Boutons tactiles min-h-[56px] et texte 18px */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onStartSeries('mixed')}
                  className={`flex-1 min-h-[58px] active:scale-95 text-white font-black text-[18px] px-6 py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2.5 ${
                    !isScreenTimeEval
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-orange-600 hover:bg-orange-700'
                  }`}
                >
                  <span>🚀 C’est parti ! ({sessionQuestionCount} questions)</span>
                  <ArrowRight className="w-5 h-5 flex-shrink-0" />
                </button>

                {isScreenTimeEval && ps5State.minutes > 0 && (
                  <button
                    type="button"
                    onClick={() => onStartPlayStationSession(ps5State.minutes)}
                    className="min-h-[58px] bg-white hover:bg-indigo-50 active:scale-95 text-indigo-700 border-2 border-indigo-200 font-extrabold text-base px-5 py-3.5 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Monitor className="w-5 h-5 text-indigo-600" />
                    <span>{formatMinutes(ps5State.minutes)}</span>
                  </button>
                )}
              </div>
              {renderChronoToggle()}
            </div>

            {/* Droite : Kitsune animé + jauge */}
            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-2xl border-2 border-orange-200/80 bg-white/95 p-4 flex flex-col justify-between items-center gap-3 shadow-sm">
                <KitsuneHomeStage
                  dailyState={kitsuneDaily}
                  isRedemptionUnlocked={isScreenTimeEval && ps5State.isRedemptionUnlocked}
                  muted={!autoSpeech}
                />
                {renderDailyGauge(true)}
              </div>
            </div>
          </div>
        </div>

        {/* BANNIÈRE RATTRAPAGE EXPRESS (SI ÉLIGIBLE) */}
        {isScreenTimeEval && ps5State.isRedemptionUnlocked && (
          <div className="bg-gradient-to-r from-rose-500 to-red-600 text-white rounded-3xl p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl flex-shrink-0">
                🦸‍♂️
              </span>
              <div>
                <h3 className="text-lg font-black">Rattrapage Super-Kitsune (2 questions) !</h3>
                <p className="text-sm text-rose-100">
                  Récupère {formatDeltaDuration(screenRules.catchupMinutesPerCorrect)} par bonne réponse.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartSeries('redemption')}
              className="w-full sm:w-auto min-h-[56px] bg-white text-rose-700 hover:bg-rose-50 active:scale-95 font-black text-base px-6 py-3 rounded-2xl shadow-md transition-all whitespace-nowrap"
            >
              Tenter les 2 questions ⚡
            </button>
          </div>
        )}

        {/* MES BADGES DE MAÎTRISE (BRONZE / ARGENT / OR) */}
        {renderMasteryBadgesStrip()}

        {/* ATELIERS PRIMAIRE : RANGÉE COMPACTE 3 COLONNES (DICTÉE, TABLES, FICHES MÉMO) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Mon classeur de Fiches Mémo */}
          <div className="bg-white border-2 border-indigo-200 rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-black text-indigo-950 leading-tight">
                    Mes Fiches Mémo
                  </h3>
                  <span className="text-xs font-extrabold text-emerald-700">
                    {completedSheetsCount} / {totalLevelSheets} fiches vues
                  </span>
                </div>
              </div>

              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${totalLevelSheets > 0 ? Math.round((completedSheetsCount / totalLevelSheets) * 100) : 0}%`,
                  }}
                />
              </div>

              {topRecommendedSheet ? (
                <button
                  type="button"
                  onClick={() => onOpenCm1Sheet(topRecommendedSheet)}
                  className="text-left bg-amber-50 hover:bg-amber-100/80 border border-amber-200 rounded-xl p-2 transition-colors"
                >
                  <span className="text-[10px] font-black uppercase text-amber-800 block">
                    🎯 À revoir ({recommendedCm1Entries.length})
                  </span>
                  <span className="text-xs font-black text-slate-900 truncate block">
                    {topRecommendedSheet.icon} {topRecommendedSheet.title}
                  </span>
                </button>
              ) : (
                <p className="text-xs text-slate-600">
                  {totalLevelSheets} petites fiches illustrées pour retenir les règles du {level}.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenCm1Library}
              className="w-full min-h-[52px] bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-sm sm:text-base px-4 py-3 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>Ouvrir le classeur ({totalLevelSheets})</span>
            </button>
          </div>

          {/* Mots de la semaine */}
          <div className="bg-indigo-50/80 border-2 border-indigo-200 rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
                <BookMarked className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-indigo-950">Mots de la semaine</h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  {weeklyWordsCount} mot{weeklyWordsCount > 1 ? 's' : ''} à écouter et écrire au clavier.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onStartWeeklyWordsDictation}
                className="flex-1 min-h-[56px] bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-base px-4 py-3 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                <Headphones className="w-5 h-5" />
                <span>Faire la dictée</span>
              </button>
              <button
                type="button"
                onClick={onOpenParentWeeklyWords}
                className="min-h-[56px] px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-indigo-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-1.5 transition-all"
                title="Gérer les mots de la semaine"
              >
                <Settings className="w-4 h-4 text-slate-500" />
                <span className="hidden sm:inline">Mots</span>
              </button>
            </div>
          </div>

          {/* Dojo des Tables */}
          <div className="bg-amber-50/90 border-2 border-orange-200 rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white font-black text-xl flex items-center justify-center shadow-sm flex-shrink-0">
                ✖️
              </div>
              <div>
                <h3 className="text-lg font-black text-orange-950">Dojo des Tables</h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Tables de {tablesRange[0]} à {tablesRange[tablesRange.length - 1]} avec 6 petits jeux.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenMultiplicationHub}
              className="w-full min-h-[56px] bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 active:scale-95 text-white font-black text-base px-5 py-3 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all"
            >
              <span>Jouer avec les tables</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CHOISIR UNE MATIÈRE : 3 GRANDS PÔLES TACTILES (MAX 2 COLONNES) */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-orange-600" />
            <span>Choisir un sujet pour s’entraîner</span>
          </h3>

          {/* 3 onglets larges et tactiles */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {c2Poles.map((pole) => {
              const isActive = activeC2Pole === pole.id;
              return (
                <button
                  key={pole.id}
                  type="button"
                  onClick={() => setActiveC2Pole(pole.id)}
                  className={`min-h-[56px] px-3 sm:px-5 py-3 rounded-2xl border-2 font-black text-sm sm:text-lg transition-all flex items-center justify-center gap-2 ${
                    isActive
                      ? 'bg-orange-600 text-white border-orange-700 shadow-md scale-[1.01]'
                      : 'bg-white text-slate-700 border-amber-200 hover:border-orange-400 hover:bg-amber-50/50'
                  }`}
                >
                  <span className="text-xl">{pole.emoji}</span>
                  <span>{pole.label}</span>
                  <span
                    className={`hidden sm:inline-flex text-xs font-extrabold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-white/25 text-white' : 'bg-amber-100 text-orange-800'
                    }`}
                  >
                    {pole.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Grille max 2 colonnes, cartes tactiles généreuses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {poleItems.map(({ cat, meta }) => (
              <button
                key={cat}
                type="button"
                onClick={() => onStartSeries('targeted', cat)}
                className="min-h-[68px] bg-white border-2 border-amber-200/90 hover:border-orange-500 hover:bg-orange-50/50 active:scale-[0.98] p-4 rounded-2xl shadow-sm text-left transition-all flex items-center gap-4 group"
              >
                <span className="text-3xl p-2.5 bg-amber-50 rounded-xl group-hover:scale-110 transition-transform flex-shrink-0">
                  {meta.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-black text-slate-900 text-base sm:text-lg group-hover:text-orange-700 transition-colors leading-snug">
                    {meta.label}
                  </h4>
                  <span className="text-xs font-bold text-slate-500 block mt-0.5">
                    {sessionQuestionCount} questions ciblées
                  </span>
                </div>
                <ArrowRight className="w-5 h-5 text-orange-400 group-hover:translate-x-1 transition-transform flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VUE 2 : PRIMAIRE CYCLE 3 (CM1 & CM2) — AUTONOMIE & SCROLL RÉDUIT (-40%)
  // Barre d'outils rapide 2-3 colonnes + synthèse Fiches Mémo + filtre domaine
  // =========================================================================
  if (isCycle3Primary) {
    const tablesRange = PRIMARY_TABLES_CURRICULUM[level].recommendedTables;

    const filteredC3Items =
      activeC3Filter === 'all'
        ? categorizedItems
        : categorizedItems.filter((item) =>
            activeC3Filter === 'autres' ? item.pole === 'decouverte' : item.pole === activeC3Filter
          );

    const c3Filters: { id: C3Filter; label: string }[] = [
      { id: 'all', label: `Tout (${categorizedItems.length})` },
      { id: 'francais', label: 'Français' },
      { id: 'maths', label: 'Maths' },
      { id: 'autres', label: 'Autres' },
    ];

    return (
      <div className="flex flex-col gap-5 animate-fade-in">
        {/* CARTE HERO COMPACTE SANS JARGON ADMINISTRATIF */}
        <div
          className={`border-2 rounded-3xl overflow-hidden shadow-md ${
            !isScreenTimeEval
              ? 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/60 border-emerald-200'
              : 'bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/60 border-indigo-200'
          }`}
        >
          <div
            className={`px-5 sm:px-6 py-2.5 text-white flex flex-wrap items-center justify-between gap-2 ${
              !isScreenTimeEval
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600'
                : 'bg-gradient-to-r from-indigo-700 to-purple-700'
            }`}
          >
            <span className="text-xs sm:text-sm font-black tracking-wide">
              {!screenTimeEnabled
                ? `⭐ Apprentissage & Assiduité — ${getDayName()}`
                : !isScreenTimeEval
                ? `📚 Entraînement — ${getDayName()}`
                : `🖥️ Défi Temps d’écran — ${getDayName()}`}
            </span>
            <span className="text-xs font-extrabold bg-white/20 px-3 py-0.5 rounded-full">
              {!isScreenTimeEval
                ? 'Objectif du jour • +1 ⭐ par réussite'
                : isFirstOfficialDone
                ? `1re série validée • Séries suivantes : +1 ⭐ sans malus`
                : `Base ${formatMinutes(screenRules.baseMinutes)} • Bornes ${formatMinutes(screenRules.minMinutes)} à ${formatMinutes(screenRules.maxMinutes)}`}
            </span>
          </div>

          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-4 text-center lg:text-left">
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-black uppercase px-3 py-1 rounded-full bg-indigo-100 text-indigo-800">
                    <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                    <span>Classe de {level}</span>
                  </span>
                  <button
                    type="button"
                    onClick={onOpenStudentTutorial}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-indigo-50 active:scale-95 border border-indigo-200 hover:border-indigo-400 text-indigo-800 text-xs font-extrabold shadow-sm transition-all"
                  >
                    <HelpCircle className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>{studentTutorialLabel}</span>
                  </button>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  Prêt à relever le défi du jour ?
                </h2>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {isScreenTimeEval && !isFirstOfficialDone
                    ? `${sessionQuestionCount} questions variées pour débloquer et optimiser ton temps d’écran. Lis bien chaque consigne avant de répondre !`
                    : `${sessionQuestionCount} questions variées en français, maths, histoire-géo, sciences et anglais pour progresser à ton rythme.`}
                </p>
              </div>

              {/* 3 repères compacts */}
              <div className="grid grid-cols-3 gap-2.5 text-left">
                <div className="bg-white/90 border border-slate-200 rounded-xl p-2.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Format</span>
                  <span className="text-sm font-black text-slate-900">{sessionQuestionCount} questions</span>
                </div>
                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-2.5">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">1er essai</span>
                  <span className="text-sm font-black text-emerald-900">
                    {isScreenTimeEval && !isFirstOfficialDone
                      ? formatDeltaDuration(screenRules.bonusFirstTry)
                      : '+1 étoile'}
                  </span>
                </div>
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-2.5">
                  <span className="text-[10px] font-bold uppercase text-amber-800 block">
                    {isScreenTimeEval && !isFirstOfficialDone ? 'Sur erreur' : 'Accompagnement'}
                  </span>
                  <span className="text-sm font-black text-amber-950">
                    {isScreenTimeEval && !isFirstOfficialDone
                      ? gentleScoring
                        ? '0 malus (doux)'
                        : formatDeltaDuration(screenRules.penaltyError)
                      : 'Fiche Mémo'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onStartSeries('mixed')}
                  className={`flex-1 active:scale-95 text-white font-black text-base px-6 py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 ${
                    !isScreenTimeEval
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  <span>🚀 Lancer ma série du jour ({sessionQuestionCount})</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                {isScreenTimeEval && ps5State.minutes > 0 && (
                  <button
                    type="button"
                    onClick={() => onStartPlayStationSession(ps5State.minutes)}
                    className="bg-white hover:bg-indigo-50 active:scale-95 text-indigo-700 border-2 border-indigo-200 font-extrabold text-sm px-4 py-3.5 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Monitor className="w-4 h-4 text-indigo-600" />
                    <span>Écran ({formatMinutes(ps5State.minutes)})</span>
                  </button>
                )}
              </div>
              {renderChronoToggle()}
            </div>

            {/* Droite : Kitsune animé + jauge */}
            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-2xl border-2 border-indigo-200/80 bg-white/95 p-4 flex flex-col justify-between items-center gap-3 shadow-sm">
                <KitsuneHomeStage
                  dailyState={kitsuneDaily}
                  isRedemptionUnlocked={isScreenTimeEval && ps5State.isRedemptionUnlocked}
                  muted={!autoSpeech}
                />
                {renderDailyGauge(true)}
              </div>
            </div>
          </div>
        </div>

        {/* BANNIÈRE RATTRAPAGE EXPRESS (SI ÉLIGIBLE) */}
        {isScreenTimeEval && ps5State.isRedemptionUnlocked && (
          <div className="bg-gradient-to-r from-rose-600 to-red-600 text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center text-2xl flex-shrink-0">
                🦸‍♂️
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black">
                  Rattrapage express Super-Kitsune (2 questions)
                </h3>
                <p className="text-xs sm:text-sm text-rose-100">
                  Récupère {formatDeltaDuration(screenRules.catchupMinutesPerCorrect)} par bonne réponse (1 seul essai par question).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartSeries('redemption')}
              className="bg-white text-rose-700 hover:bg-rose-50 active:scale-95 font-black text-sm px-5 py-3 rounded-xl shadow-sm transition-all whitespace-nowrap"
            >
              Tenter les 2 questions ⚡
            </button>
          </div>
        )}

        {/* MES BADGES DE MAÎTRISE (BRONZE / ARGENT / OR) */}
        {renderMasteryBadgesStrip()}

        {/* GRILLE D'OUTILS RAPIDES (3 COLONNES POUR CM1 & CM2) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Outil 1 : Fiches Mémo avec progression synthétique X / N */}
          <div className="bg-white border-2 border-indigo-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-indigo-950 leading-tight">
                      Fiches Mémo {level}
                    </h3>
                    <span className="text-xs font-extrabold text-emerald-700">
                      {completedSheetsCount} / {totalLevelSheets}{' '}
                      {level === 'CM1' ? 'fiches maîtrisées' : 'fiches vues/maîtrisées'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Barre de progression synthétique */}
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${totalLevelSheets > 0 ? Math.round((completedSheetsCount / totalLevelSheets) * 100) : 0}%`,
                  }}
                />
              </div>

              {topRecommendedSheet ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-black uppercase text-amber-800 block">
                      🎯 Prioritaire ({recommendedCm1Entries.length} à revoir)
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenCm1Sheet(topRecommendedSheet)}
                      className="text-xs font-black text-slate-900 hover:text-indigo-700 truncate block max-w-full text-left"
                    >
                      {topRecommendedSheet.icon} {topRecommendedSheet.title}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartCm1FlashQuiz(topRecommendedSheet)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] flex items-center gap-1 flex-shrink-0"
                    title="Mini-test flash de 3 questions"
                  >
                    <Zap className="w-3 h-3" />
                    <span>3 q</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-600">
                  Toutes les notions sont au vert ! Consulte les {totalLevelSheets} fiches synthétiques avec lecture vocale.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenCm1Library}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>Ouvrir le classeur ({totalLevelSheets})</span>
            </button>
          </div>

          {/* Outil 2 : Dictée Mots de la semaine */}
          <div className="bg-white border-2 border-blue-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                    <BookMarked className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                      Mots de la semaine
                    </h3>
                    <span className="text-xs font-bold text-blue-700">
                      {weeklyWordsCount} mot{weeklyWordsCount > 1 ? 's' : ''} • Voix auto
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenParentWeeklyWords}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors"
                  title="Gérer les mots de la semaine"
                  aria-label="Gérer les mots de la semaine"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600">
                Écoute les mots dictés automatiquement, écris-les au clavier et vérifie ta correction.
              </p>
            </div>

            <button
              type="button"
              onClick={onStartWeeklyWordsDictation}
              className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <Headphones className="w-4 h-4" />
              <span>Lancer la dictée ({weeklyWordsCount})</span>
            </button>
          </div>

          {/* Outil 3 : Dojo des Tables */}
          <div className="bg-white border-2 border-orange-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-sm">
                  <Calculator className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                    Dojo des Tables
                  </h3>
                  <span className="text-xs font-bold text-orange-700">
                    Tables {tablesRange[0]} à {tablesRange[tablesRange.length - 1]} • 6 jeux
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-600">
                Quadrillages, multiplications à trous, mémo-paires et table de Pythagore interactive.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenMultiplicationHub}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 active:scale-95 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <span>Ouvrir l’atelier des tables</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ENTRAÎNEMENT PAR MATIÈRE AVEC FILTRE PAR GRAND DOMAINE (3 COLONNES) */}
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              <span>Entraînement ciblé par matière ({level})</span>
            </h3>

            <div className="flex flex-wrap items-center gap-1.5">
              {c3Filters.map((f) => {
                const isActive = activeC3Filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveC3Filter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredC3Items.map(({ cat, meta }) => (
              <button
                key={cat}
                type="button"
                onClick={() => onStartSeries('targeted', cat)}
                className="bg-white border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 p-4 rounded-2xl shadow-sm text-left transition-all active:scale-[0.98] flex items-center gap-3.5 group"
              >
                <span className="text-2xl p-2 bg-slate-50 rounded-xl group-hover:scale-105 transition-transform flex-shrink-0">
                  {meta.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-indigo-600 block">
                    {meta.subject}
                  </span>
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base group-hover:text-indigo-700 transition-colors truncate">
                    {meta.label}
                  </h4>
                  <span className="text-[11px] text-slate-500">Série ciblée • {sessionQuestionCount} questions</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VUE 3 : COLLÈGE (6ème, 5ème, 4ème, 3ème DNB) — COCKPIT SOBRE & MATURE
  // Rayons modérés, zéro animate-pulse-glow, icônes Lucide, 3ème 2-colonnes above-the-fold
  // =========================================================================
  const is3eme = level === '3EME';
  const levelLabel = LEVEL_CURRICULUM_META[level].label;

  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      {/* BANDEAU DE STATUT SOBRE */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700">
          <Compass className="w-4 h-4 text-indigo-600 flex-shrink-0" />
          <span>
            {is3eme
              ? `Cockpit Objectif Brevet (DNB) · ${getDayName()}`
              : `Espace Collège — ${levelLabel} · ${getDayName()}`}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-slate-500">
          <span>
            {!screenTimeEnabled
              ? `Apprentissage & Assiduité · ${starsEarned} ⭐`
              : !isScreenTimeEval
              ? 'Mode Entraînement (sans malus)'
              : `Mode Évaluation · Base ${formatMinutes(screenRules.baseMinutes)}`}
          </span>
          <button
            type="button"
            onClick={onOpenStudentTutorial}
            className="min-h-[44px] inline-flex items-center gap-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-800 border border-slate-200 hover:border-indigo-300 font-extrabold px-3 py-1.5 rounded-lg transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
            <span>{studentTutorialLabel}</span>
          </button>
          {isScreenTimeEval && ps5State.minutes > 0 && (
            <button
              type="button"
              onClick={() => onStartPlayStationSession(ps5State.minutes)}
              className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-extrabold px-3 py-1 rounded-lg transition-colors"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Chrono ({formatMinutes(ps5State.minutes)})</span>
            </button>
          )}
        </div>
      </div>

      {/* COCKPIT PRINCIPAL ABOVE-THE-FOLD */}
      {is3eme ? (
        /* SPÉCIFIQUE 3ÈME DNB : 2 ENTRÉES MAJEURES CÔTE À CÔTE DÈS LA LIGNE DE FLOTTAISON */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Entrée 1 : Série quotidienne DNB */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg">
                  <Target className="w-3.5 h-3.5" />
                  <span>Entraînement quotidien</span>
                </span>
                <span className="text-xs font-bold text-slate-500">{sessionQuestionCount} questions</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Série quotidienne DNB
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed">
                Révision transversale pondérée selon les épreuves du Brevet : Français, Maths,
                Histoire-Géo-EMC, Sciences, Anglais LV1 et Espagnol LV2.
              </p>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Format</span>
                  <span className="text-xs sm:text-sm font-black text-slate-900">{sessionQuestionCount} q · 6 matières</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">1er essai</span>
                  <span className="text-xs sm:text-sm font-black text-emerald-700">
                    {isScreenTimeEval && !isFirstOfficialDone
                      ? formatDeltaDuration(screenRules.bonusFirstTry)
                      : '+1 étoile'}
                  </span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Corrigé</span>
                  <span className="text-xs sm:text-sm font-black text-slate-800">
                    {isScreenTimeEval && !isFirstOfficialDone
                      ? gentleScoring
                        ? '0 malus (doux)'
                        : formatDeltaDuration(screenRules.penaltyError)
                      : 'Méthode DNB'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onStartSeries('mixed')}
                className="w-full bg-indigo-700 hover:bg-indigo-800 active:scale-[0.99] text-white font-extrabold text-sm sm:text-base px-5 py-3.5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Lancer la série quotidienne ({sessionQuestionCount})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {renderChronoToggle()}
            </div>
          </div>

          {/* Entrée 2 : Brevet Blanc complet (40 questions) */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-800/70 rounded-xl p-5 sm:p-6 shadow-md flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300 bg-white/10 border border-white/15 px-2.5 py-1 rounded-lg">
                  <FileEdit className="w-3.5 h-3.5" />
                  <span>Simulation d’examen</span>
                </span>
                <span className="text-xs font-bold text-indigo-200">40 questions · Coeff. 8</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Brevet Blanc complet
              </h2>

              <p className="text-sm text-indigo-100/90 leading-relaxed">
                Enchaîne les 6 épreuves dans l’ordre officiel avec brouillon et calculatrice :
                relevé de notes sur 20 par matière, moyenne coefficientée et mention DNB.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold text-indigo-200">
                <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Brouillon requis
                </span>
                <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Notes /20 &amp; Mention
                </span>
                <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  {screenTimeEnabled ? 'Sans malus écran' : 'Entraînement complet'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenBrevetBlancIntro}
              className="w-full bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-black text-sm sm:text-base px-5 py-3.5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>Préparer le Brevet Blanc (40)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* COLLÈGE 6ÈME / 5ÈME / 4ÈME : COCKPIT SOBRE 2 COLONNES */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg self-start">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>
                  {LEVEL_CURRICULUM_META[level].cycleLabel} · {levelLabel}
                </span>
              </span>

              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Exercice quotidien — Classe de {levelLabel}
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed">
                {level === '6EME'
                  ? `${sessionQuestionCount} questions transversales alignées sur les attendus de 6ème : Français, Maths, Histoire-Géo-EMC, Sciences & Technologie et Anglais LV1.`
                  : `${sessionQuestionCount} questions transversales alignées sur les repères annuels de ${levelLabel} : Français, Maths, Histoire-Géo-EMC, Sciences, Anglais LV1 et Espagnol LV2.`}
              </p>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Format</span>
                  <span className="text-sm font-black text-slate-900">{sessionQuestionCount} questions</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">1er essai</span>
                  <span className="text-sm font-black text-emerald-700">
                    {isScreenTimeEval && !isFirstOfficialDone
                      ? formatDeltaDuration(screenRules.bonusFirstTry)
                      : '+1 étoile'}
                  </span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Méthode</span>
                  <span className="text-sm font-black text-slate-800">
                    {isScreenTimeEval && !isFirstOfficialDone
                      ? gentleScoring
                        ? '0 malus (doux)'
                        : formatDeltaDuration(screenRules.penaltyError)
                      : 'Corrigé détaillé'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => onStartSeries('mixed')}
                className="flex-1 bg-indigo-700 hover:bg-indigo-800 active:scale-[0.99] text-white font-extrabold text-sm sm:text-base px-5 py-3.5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Lancer la série du jour ({sessionQuestionCount})</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {isScreenTimeEval && ps5State.minutes > 0 && (
                <button
                  type="button"
                  onClick={() => onStartPlayStationSession(ps5State.minutes)}
                  className="bg-white hover:bg-slate-50 text-indigo-700 border border-indigo-200 font-extrabold text-sm px-4 py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Monitor className="w-4 h-4" />
                  <span>Temps d’écran ({formatMinutes(ps5State.minutes)})</span>
                </button>
              )}
            </div>
            {renderChronoToggle()}
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between items-center gap-3">
            <FoxMascot
              level={level}
              mood={isScreenTimeEval && ps5State.isRedemptionUnlocked ? 'redemption' : 'idle'}
              accessory={currentAccessory}
              size="md"
              layout="vertical"
              showSpeechBubble={true}
            />
            {renderDailyGauge(true)}
          </div>
        </div>
      )}

      {/* BARRE COACH & JAUGE COMPACTE POUR 3ÈME (SOUS LES 2 ENTRÉES MAJEURES) */}
      {is3eme && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-8">
            <FoxMascot
              level={level}
              mood={isScreenTimeEval && ps5State.isRedemptionUnlocked ? 'redemption' : 'idle'}
              accessory={currentAccessory}
              size="sm"
              layout="horizontal"
              showSpeechBubble={true}
            />
          </div>
          <div className="lg:col-span-4">{renderDailyGauge(true)}</div>
        </div>
      )}

      {/* BANNIÈRE RATTRAPAGE EXPRESS COLLÈGE (SOBRE, SANS ANIMATION ENFANTINE) */}
      {isScreenTimeEval && ps5State.isRedemptionUnlocked && (
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-rose-950">
                Session de rattrapage express ({levelLabel} · 2 questions)
              </h3>
              <p className="text-xs text-rose-800">
                1 seule tentative par question pour récupérer{' '}
                {formatDeltaDuration(screenRules.catchupMinutesPerCorrect)} par bonne réponse.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onStartSeries('redemption')}
            className="bg-rose-700 hover:bg-rose-800 active:scale-[0.99] text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-lg transition-all whitespace-nowrap"
          >
            Lancer les 2 questions
          </button>
        </div>
      )}

      {/* MES BADGES DE MAÎTRISE COLLÈGE (SOBRE) */}
      {renderMasteryBadgesStrip()}

      {/* FICHES MÉTHODE & RÉVISION COLLÈGE (COMPACT & SOBRE) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1 flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                Fiches Méthode &amp; Révision — {levelLabel}
              </h3>
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                {completedSheetsCount} / {totalLevelSheets} vues/maîtrisées
              </span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="w-36 h-1.5 bg-slate-100 rounded-full overflow-hidden flex-shrink-0">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{
                    width: `${totalLevelSheets > 0 ? Math.round((completedSheetsCount / totalLevelSheets) * 100) : 0}%`,
                  }}
                />
              </div>
              {topRecommendedSheet ? (
                <button
                  type="button"
                  onClick={() => onOpenCm1Sheet(topRecommendedSheet)}
                  className="text-xs font-bold text-amber-800 hover:text-indigo-700 truncate"
                >
                  🎯 Prioritaire : {topRecommendedSheet.title}
                </button>
              ) : (
                <span className="text-xs text-slate-500">
                  Synthèses clés du programme ({LEVEL_CURRICULUM_META[level].cycleLabel})
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {topRecommendedSheet && (
            <button
              type="button"
              onClick={() => onStartCm1FlashQuiz(topRecommendedSheet)}
              className="px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-extrabold text-xs flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>3 q flash</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCm1Library}
            className="px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 active:scale-[0.99] text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition-all whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>Ouvrir les fiches ({totalLevelSheets})</span>
          </button>
        </div>
      </div>

      {/* RÉVISIONS CIBLÉES PAR MATIÈRE (SOBRE, 3 COLONNES) */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-black text-slate-800 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-700" />
            <span>
              {is3eme
                ? 'Révisions ciblées par épreuve — 3ème (DNB)'
                : `Révisions ciblées par matière — ${levelLabel}`}
            </span>
          </h3>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg self-start sm:self-auto">
            {LEVEL_CURRICULUM_META[level].boReference}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categorizedItems.map(({ cat, meta }) => (
            <button
              key={cat}
              type="button"
              onClick={() => onStartSeries('targeted', cat)}
              className="bg-white border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/30 p-4 rounded-xl shadow-sm text-left transition-all active:scale-[0.99] flex items-center justify-between gap-3 group"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 block">
                  {meta.subject}
                </span>
                <h4 className="font-extrabold text-slate-900 text-sm sm:text-base group-hover:text-indigo-800 transition-colors truncate mt-0.5">
                  {meta.label}
                </h4>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Série ciblée · {sessionQuestionCount} questions
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
