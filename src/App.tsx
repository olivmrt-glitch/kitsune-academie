import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  ChildProfile,
  Level,
  Question,
  QuestionCategory,
  PS5DayState,
  AppMode,
  ForcedModeSetting,
  MultiplicationChallengeMode,
  DysAccommodationsConfig,
  ScreenTimeConfig,
  isCollegeLevel,
} from './types';
import {
  LEVEL_CURRICULUM_META,
  getCategoryDisplayForLevel,
} from './data/curriculumReferentiel';
import { FoxMascot, FoxMood, FoxAccessory } from './components/FoxMascot';
import {
  KitsunePeekStage,
  KitsuneCelebrationEvent,
} from './components/KitsuneStage';
import { HomeView } from './components/HomeView';
import { RemediationView } from './components/RemediationView';
import { getKitsuneDailyState, KitsuneCelebrationType } from './utils/kitsuneDaily';
import { InteractiveClock } from './components/exercises/InteractiveClock';
import { HistoryTimeline } from './components/exercises/HistoryTimeline';
import { GrammarAnalyzer } from './components/exercises/GrammarAnalyzer';
import { SentenceReorder } from './components/exercises/SentenceReorder';
import { GeometryFigure } from './components/exercises/GeometryFigure';
import { ConversionTable } from './components/exercises/ConversionTable';
import { EuropeMap } from './components/exercises/EuropeMap';
import { DictationExercise } from './components/exercises/DictationExercise';
import { MultiplicationExercise } from './components/exercises/MultiplicationExercise';
import {
  NumericInputExercise,
  isNumericAnswerCorrect,
} from './components/exercises/NumericInputExercise';
import { MathToolbox } from './components/exercises/MathToolbox';
import { MultiplicationSpecialHub } from './components/MultiplicationSpecialHub';
import { BrevetBlancIntro } from './components/BrevetBlancIntro';
import { BrevetBlancSummary } from './components/BrevetBlancSummary';
import { ParentDashboard, ParentTab } from './components/ParentDashboard';
import { TutorialModal } from './components/TutorialModal';
import { AboutModal } from './components/AboutModal';
import { PlayStationTimer } from './components/PlayStationTimer';
import {
  speakText,
  speakSequence,
  stopSpeech,
} from './utils/speech';
import {
  getDysAccommodations,
  resolveSessionLength,
  updateDysAccommodations,
} from './utils/dysAccommodations';
import { playSuccessChime } from './utils/soundEffects';
import { detectFoxTipSpoiler } from './utils/hintSanitizer';
import {
  getCurrentAppMode,
  getOrCreateTodayPS5State,
  getScreenTimeConfig,
  applyMinutesDelta,
  applyRedemptionResult,
  applyPostGameCatchupResult,
  recordInitialDayEvaluationMinutes,
  formatMinutes,
  formatDeltaDuration,
  getDayName,
  getScreenTimeRules,
} from './utils/ps5Calculator';
import {
  getWeeklyWords,
  buildWeeklyWordsSeries,
  evaluateDictationAnswer,
} from './utils/weeklyWords';
import {
  isPrimaryLevel,
  buildMultiplicationWorkshopSeries,
} from './utils/multiplicationWorkshop';
import {
  buildQuestionSeries,
  buildBrevetBlancSeries,
  buildPostGameCatchupSeries,
  recordQuestionOutcome,
  recordHintedSuccess,
  getSpacedRepetitionQueue,
  pickConfidenceBoosterQuestion,
  prepareQuestion,
  resolveQuestionSrsKey,
  shuffleArray,
} from './utils/spacedRepetition';
import {
  getAdaptivePerformanceProfile,
  getRecentFirstTryAverage,
} from './utils/statsAggregator';
import {
  BREVET_EXAM_SPECS,
  getBrevetSpecForCategory,
  computeBrevetBlancReport,
} from './utils/brevetExamConfig';
import { CATEGORY_LABELS } from './data/questionsBank';
import {
  LessonSheet,
  buildFlashQuizForLessonSheet,
  getLessonSheetsForLevel,
  getRecommendedLessonSheets,
  isQuestionRepeatedLacune,
  recordLessonSheetOutcome,
} from './utils/lessonSheetResolver';
import {
  LessonSheetModal,
  Cm1LessonLibraryModal,
} from './components/LessonSheetModal';
import { APP_VERSION } from './version';
import { AppHeader, HeaderModeBadge } from './components/AppHeader';
import { FocusHeader } from './components/FocusHeader';
import { ProfileSelector } from './components/ProfileSelector';
import {
  getProfiles,
  getActiveProfileId,
  setActiveProfileId,
  createProfile,
  hasLegacySingleProfileData,
  migrateLegacyDataToProfile,
  getProfileItem,
  setProfileItem,
} from './utils/profileStorage';
import { subscribeRemoteSync, syncFromDisk } from './utils/diskSync';
import {
  SessionQuestionAttempt,
  SessionHistoryMode,
  appendSessionRecord,
  recordCompetencyAttempt,
  buildSubjectStatsFromAttempts,
} from './utils/sessionHistory';
import {
  Volume2,
  BookOpen,
  Play,
  Clock,
  Zap,
  Lightbulb,
  Sparkles,
} from 'lucide-react';

type AppTheme = 'primaire-c2' | 'primaire-c3' | 'college';

const MATH_TOOLBOX_CATEGORIES = new Set<QuestionCategory>([
  'maths_multiplication',
  'maths_calcul_mental',
  'maths_grandeurs_mesures',
  'maths_heure',
  'maths_geometrie',
  'brevet_maths',
  'brevet_sciences',
]);

/** Durée calibrée du mode « Défi Chrono » (en secondes) selon le type d'exercice */
function getChronoDurationForQuestion(q: Question): number {
  switch (q.type) {
    case 'reorder_sentence':
    case 'dictation_input':
    case 'clic_mots_grammaire':
    case 'europe_map':
    case 'interactive_timeline':
      return 30;
    default:
      return 20;
  }
}

/** Thème visuel adaptatif selon la maturité de l'élève (cohérent avec FoxMascot) */
function getThemeForLevel(lvl: Level): AppTheme {
  if (isCollegeLevel(lvl)) return 'college';
  return lvl === 'CE1' || lvl === 'CE2' ? 'primaire-c2' : 'primaire-c3';
}

/**
 * Retourne les options QCM à afficher (réduit de 4 à 3 de manière stable si `reducedDistractors` est actif hors Brevet Blanc).
 */
function getDisplayedMcqOptions(
  question: Question,
  reducedDistractors: boolean,
  isBrevetBlanc: boolean
): string[] {
  if (!question.options || question.options.length === 0) return [];
  if (!reducedDistractors || isBrevetBlanc || question.options.length !== 4) {
    return question.options;
  }
  const distractors = question.options.filter((opt) => opt !== question.correctAnswer);
  if (distractors.length < 3) {
    return question.options;
  }
  const keptDistractors = new Set(distractors.slice(0, 2));
  return question.options.filter(
    (opt) => opt === question.correctAnswer || keptDistractors.has(opt)
  );
}

export const App: React.FC = () => {
  // Multi-profils enfants
  const [profiles, setProfiles] = useState<ChildProfile[]>(() => getProfiles());
  const [activeProfileId, setActiveProfileIdState] = useState<string | null>(() =>
    getActiveProfileId()
  );
  const [isSwitchingProfile, setIsSwitchingProfile] = useState<boolean>(false);
  const [legacyMigration, setLegacyMigration] = useState(() =>
    hasLegacySingleProfileData()
  );

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || null;

  // Niveau scolaire actif (rattaché au profil enfant)
  const [level, setLevel] = useState<Level>(() => {
    const active = getProfiles().find((p) => p.id === getActiveProfileId());
    if (active) return active.level;
    return (localStorage.getItem('kitsune_active_level') as Level) || 'CE2';
  });

  // Configuration temps d'écran & Aménagements Dys du profil actif
  const [screenTimeConfig, setScreenTimeConfig] = useState<ScreenTimeConfig>(() =>
    getScreenTimeConfig()
  );
  const [dysConfig, setDysConfig] = useState<DysAccommodationsConfig>(() =>
    getDysAccommodations()
  );

  // Détection du mode d'application : 'training' vs 'evaluation' (toujours 'training' si screenTimeEnabled === false)
  const [appMode, setAppMode] = useState<AppMode>(() => getCurrentAppMode());

  // État PlayStation du jour
  const [ps5State, setPs5State] = useState<PS5DayState>(() => getOrCreateTodayPS5State());

  // Vrai uniquement pendant la 1re série quotidienne officielle en mode Évaluation
  const [isOfficialScoringSession, setIsOfficialScoringSession] = useState<boolean>(false);

  // Écran actif de l'application :
  // 'home' | 'multiplication_hub' | 'brevet_blanc_intro' | 'playing' | 'remediation' | 'summary' | 'brevet_blanc_summary' | 'post_game_summary'
  const [appScreen, setAppScreen] = useState<
    | 'home'
    | 'multiplication_hub'
    | 'brevet_blanc_intro'
    | 'playing'
    | 'remediation'
    | 'summary'
    | 'brevet_blanc_summary'
    | 'post_game_summary'
  >('home');

  // Affichage du chronomètre PlayStation pleine page
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [timerDurationMinutes, setTimerDurationMinutes] = useState(60);

  // Mode de la session : 'mixed' | 'targeted' | 'redemption' | 'post_game_catchup' | 'weekly_words' | 'multiplication_special' | 'brevet_blanc' | 'memo_flash'
  const [sessionMode, setSessionMode] = useState<
    | 'mixed'
    | 'targeted'
    | 'redemption'
    | 'post_game_catchup'
    | 'weekly_words'
    | 'multiplication_special'
    | 'brevet_blanc'
    | 'memo_flash'
  >('mixed');
  const [activeFlashSheet, setActiveFlashSheet] = useState<LessonSheet | null>(null);
  const [modalLessonSheet, setModalLessonSheet] = useState<{
    sheet: LessonSheet;
    allowFlashQuiz: boolean;
  } | null>(null);
  const [isCm1LibraryOpen, setIsCm1LibraryOpen] = useState(false);
  const [cm1SheetTick, setCm1SheetTick] = useState(0);
  const [brevetCorrectByCat, setBrevetCorrectByCat] = useState<
    Partial<Record<QuestionCategory, number>>
  >({});
  const [brevetElapsedSeconds, setBrevetElapsedSeconds] = useState<number>(0);
  const [lastMultConfig, setLastMultConfig] = useState<{
    tables: number[];
    count: number;
    focusMode: MultiplicationChallengeMode | 'all';
  }>({
    tables: [2, 3, 4, 5],
    count: 12,
    focusMode: 'all',
  });
  const [activeCategory, setActiveCategory] = useState<QuestionCategory | undefined>(undefined);
  const [activeCompetenceCode, setActiveCompetenceCode] = useState<string | undefined>(undefined);

  // Longueur de séance résolue et règles dynamiques de temps d'écran
  const sessionQuestionCount = resolveSessionLength(level, dysConfig.sessionLength);
  const screenRules = getScreenTimeRules(screenTimeConfig, {
    questionCount: sessionQuestionCount,
    gentleScoring: dysConfig.gentleScoring,
  });
  const [weeklyWordsCount, setWeeklyWordsCount] = useState<number>(() => getWeeklyWords().length);

  // Questions de la série en cours
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Tour de rattrapage (fin de série)
  const [failedQuestionsQueue, setFailedQuestionsQueue] = useState<Question[]>([]);
  const [isRemediationPhase, setIsRemediationPhase] = useState(false);

  // Statistiques de la série
  const [initialSuccessCount, setInitialSuccessCount] = useState(0);
  const sessionAttemptsRef = useRef<SessionQuestionAttempt[]>([]);
  const [starsEarned, setStarsEarned] = useState<number>(() => {
    const raw = getProfileItem('stars_earned');
    return raw !== null ? parseInt(raw, 10) || 0 : 0;
  });

  // Données de remédiation bloquante
  const [remediationData, setRemediationData] = useState<{
    question: Question;
    userAnswer: any;
    wasRepeatedCm1Lacune?: boolean;
  } | null>(null);

  // État de sélection d'une réponse pour feedback immédiat & anti-focus résiduel
  const [selectedAnswer, setSelectedAnswer] = useState<any>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [attemptKey, setAttemptKey] = useState(0);

  // Étayage avant l'échec (foxTip + élimination douce d'1 distracteur) & retours bienveillants
  const [hintRevealed, setHintRevealed] = useState(false);
  const [eliminatedOption, setEliminatedOption] = useState<string | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [isMathToolboxOpen, setIsMathToolboxOpen] = useState(false);
  const [softFeedbackMessage, setSoftFeedbackMessage] = useState<string | null>(null);
  const [dictationAccentReminder, setDictationAccentReminder] = useState<string | null>(null);

  // Moteur adaptatif temps réel en séance (anti-décrochage, micro-pause, micro-victoires & progrès relatifs)
  const [consecutiveErrors, setConsecutiveErrors] = useState(0);
  const [confidenceBoostersInjected, setConfidenceBoostersInjected] = useState(0);
  const [showMicroBreak, setShowMicroBreak] = useState(false);
  const pendingMicroBreakRef = useRef(false);
  const confidentCodesRef = useRef<string[]>([]);
  const initialSpacedIdsRef = useRef<Set<string>>(new Set());
  const [hintedSuccessCount, setHintedSuccessCount] = useState(0);
  const [lacunesReviewedCount, setLacunesReviewedCount] = useState(0);
  const [lacunesUnlockedCount, setLacunesUnlockedCount] = useState(0);
  const [summaryMetrics, setSummaryMetrics] = useState<{
    answeredCount: number;
    currentPct: number;
    previousAvgPct: number | null;
    deltaPts: number | null;
  } | null>(null);

  // Mode « Défi Chrono » strictement opt-in et bienveillant (0 pénalité à expiration)
  const [chronoEnabled, setChronoEnabled] = useState<boolean>(false);
  const [chronoTotalSec, setChronoTotalSec] = useState<number>(20);
  const [chronoRemainingMs, setChronoRemainingMs] = useState<number>(20000);
  const [chronoExpired, setChronoExpired] = useState<boolean>(false);
  const [chronoPaused, setChronoPaused] = useState<boolean>(false);
  const [chronoLightningCount, setChronoLightningCount] = useState<number>(0);

  // Désactiver automatiquement le commutateur élève si le parent retire l'autorisation
  useEffect(() => {
    if (!dysConfig.allowChronoMode && chronoEnabled) {
      setChronoEnabled(false);
    }
  }, [dysConfig.allowChronoMode, chronoEnabled]);

  const resetQuestionScaffolding = () => {
    setHintRevealed(false);
    setEliminatedOption(null);
    setUsedHint(false);
    setIsMathToolboxOpen(false);
    setSoftFeedbackMessage(null);
    setDictationAccentReminder(null);
  };

  const resetAdaptiveSessionState = () => {
    setConsecutiveErrors(0);
    setConfidenceBoostersInjected(0);
    setShowMicroBreak(false);
    pendingMicroBreakRef.current = false;
    setHintedSuccessCount(0);
    setLacunesReviewedCount(0);
    setLacunesUnlockedCount(0);
    setSummaryMetrics(null);
    setChronoLightningCount(0);
  };

  // Mascotte Fox & Kitsune Primaire
  const [foxMood, setFoxMood] = useState<FoxMood>('idle');
  const [foxCustomMessage, setFoxCustomMessage] = useState<string | undefined>(undefined);
  const [kitsuneDaily] = useState(() => getKitsuneDailyState());
  const [correctStreak, setCorrectStreak] = useState(0);
  const [comboToggle, setComboToggle] = useState(0);
  const [kitsuneCelebration, setKitsuneCelebration] = useState<KitsuneCelebrationEvent | null>(null);

  const triggerPrimaryCelebration = () => {
    if (isCollegeLevel(level)) return;
    const nextStreak = correctStreak + 1;
    setCorrectStreak(nextStreak);
    let type: KitsuneCelebrationType = 'jump';
    if (nextStreak >= 5) {
      type = 'superjump';
    } else if (nextStreak >= 3) {
      type = comboToggle % 2 === 0 ? 'soccer' : 'magic';
      setComboToggle((t) => t + 1);
    }
    setKitsuneCelebration({ id: Date.now(), type });
  };

  // Espace Parent, Didacticiel Élève & À propos
  const [isParentOpen, setIsParentOpen] = useState(false);
  const [parentInitialTab, setParentInitialTab] = useState<ParentTab>('screen_time');
  const [isStudentTutorialOpen, setIsStudentTutorialOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const openParentModal = (tab: ParentTab = 'screen_time') => {
    setParentInitialTab(tab);
    setIsParentOpen(true);
    void syncFromDisk(true);
  };

  const refreshActiveProfileState = (profile: ChildProfile | null) => {
    if (!profile) return;
    setLevel(profile.level);
    setScreenTimeConfig(getScreenTimeConfig(profile.id));
    setDysConfig(getDysAccommodations(profile.id));
    setAppMode(getCurrentAppMode(undefined, profile.id));
    setPs5State(getOrCreateTodayPS5State(undefined, profile.id));
    setWeeklyWordsCount(getWeeklyWords(profile.id).length);
    const rawStars = getProfileItem('stars_earned', profile.id);
    setStarsEarned(rawStars !== null ? parseInt(rawStars, 10) || 0 : 0);
    setCm1SheetTick((t) => t + 1);
    if (profile.level !== 'CM1') {
      setModalLessonSheet(null);
      setIsCm1LibraryOpen(false);
    }
  };

  // Synchronisation temps réel depuis le PC serveur (sans interrompre une série en cours)
  const syncViewRef = useRef({
    activeProfileId,
    appScreen,
    isSwitchingProfile,
  });
  syncViewRef.current = {
    activeProfileId,
    appScreen,
    isSwitchingProfile,
  };

  useEffect(() => {
    return subscribeRemoteSync(() => {
      const freshProfiles = getProfiles();
      setProfiles(freshProfiles);
      setLegacyMigration(hasLegacySingleProfileData());

      const {
        activeProfileId: currentActiveId,
        appScreen: currentScreen,
        isSwitchingProfile: switching,
      } = syncViewRef.current;

      if (!currentActiveId) return;
      const freshActive = freshProfiles.find((p) => p.id === currentActiveId) || null;
      if (!freshActive) {
        setActiveProfileId(null);
        setActiveProfileIdState(null);
        return;
      }

      if (
        switching ||
        currentScreen === 'home' ||
        currentScreen === 'multiplication_hub' ||
        currentScreen === 'brevet_blanc_intro'
      ) {
        refreshActiveProfileState(freshActive);
      } else {
        // En cours de séance : mettre à jour les compteurs non intrusifs sans perturber l'exercice
        setWeeklyWordsCount(getWeeklyWords(freshActive.id).length);
      }
    });
  }, []);

  // Rafraîchir depuis le PC au retour sur l'accueil ou sur le sélecteur de profils
  useEffect(() => {
    if (appScreen === 'home' || isSwitchingProfile) {
      void syncFromDisk(false);
    }
  }, [appScreen, isSwitchingProfile]);

  const handleSelectProfile = (profile: ChildProfile) => {
    stopSpeech();
    setActiveProfileId(profile.id);
    setActiveProfileIdState(profile.id);
    setIsSwitchingProfile(false);
    setAppScreen('home');
    setRemediationData(null);
    setSelectedAnswer(null);
    setIsAnswering(false);
    setChronoEnabled(false);
    resetQuestionScaffolding();
    resetAdaptiveSessionState();
    refreshActiveProfileState(profile);

    // Rapatrier immédiatement les dernières données de ce profil depuis le PC serveur
    void syncFromDisk(true).then(() => {
      const freshProfiles = getProfiles();
      setProfiles(freshProfiles);
      const latest = freshProfiles.find((p) => p.id === profile.id);
      if (latest) {
        refreshActiveProfileState(latest);
      }
    });
  };

  const handleCreateAndSelectProfile = (data: {
    firstName: string;
    level: Level;
    avatarColor: string;
  }) => {
    const created = createProfile(data);
    setProfiles(getProfiles());
    setLegacyMigration(hasLegacySingleProfileData());
    handleSelectProfile(created);
  };

  const handleMigrateLegacyProfile = (data: {
    firstName: string;
    level: Level;
    avatarColor: string;
  }) => {
    const migrated = migrateLegacyDataToProfile(data);
    setProfiles(getProfiles());
    setLegacyMigration(hasLegacySingleProfileData());
    handleSelectProfile(migrated);
  };

  const handleProfilesChangedFromParent = () => {
    const freshProfiles = getProfiles();
    const freshActiveId = getActiveProfileId();
    setProfiles(freshProfiles);
    setActiveProfileIdState(freshActiveId);
    setLegacyMigration(hasLegacySingleProfileData());
    const freshActive = freshProfiles.find((p) => p.id === freshActiveId) || null;
    if (freshActive) {
      refreshActiveProfileState(freshActive);
      if (
        appScreen === 'multiplication_hub' ||
        appScreen === 'brevet_blanc_intro' ||
        appScreen === 'brevet_blanc_summary'
      ) {
        setAppScreen('home');
      }
    }
  };

  const handleParentConfigUpdated = () => {
    setScreenTimeConfig(getScreenTimeConfig(activeProfile?.id));
    setDysConfig(getDysAccommodations(activeProfile?.id));
    setAppMode(getCurrentAppMode(undefined, activeProfile?.id));
    setPs5State(getOrCreateTodayPS5State(undefined, activeProfile?.id));
    setWeeklyWordsCount(getWeeklyWords(activeProfile?.id).length);
    setCm1SheetTick((t) => t + 1);
  };

  // Lecture vocale automatique pilotée par le profil Dys actif
  const autoSpeech = dysConfig.autoReadPrompt;

  const toggleAutoSpeech = () => {
    const next = !dysConfig.autoReadPrompt;
    const updated = updateDysAccommodations({ autoReadPrompt: next }, activeProfile?.id);
    setDysConfig(updated);
    if (!next) stopSpeech();
  };

  const handleForcedModeChange = (_newForced: ForcedModeSetting) => {
    setAppMode(getCurrentAppMode(undefined, activeProfile?.id));
  };

  // Lancement d'une série normale (longueur adaptative du profil actif, 8 questions en ciblage par compétence, ou 2 en rattrapage)
  const startSeries = (
    mode: 'mixed' | 'targeted' | 'redemption',
    category?: QuestionCategory,
    overrideLevel?: Level,
    targetCompetenceCode?: string
  ) => {
    stopSpeech();
    sessionAttemptsRef.current = [];
    const targetLevel = overrideLevel || level;
    const currentScreenCfg = getScreenTimeConfig(activeProfile?.id);
    const currentDys = getDysAccommodations(activeProfile?.id);
    const currentMode = getCurrentAppMode(undefined, activeProfile?.id);
    const currentPs5 = getOrCreateTodayPS5State(undefined, activeProfile?.id);
    const resolvedCount =
      mode === 'targeted' && targetCompetenceCode
        ? Math.min(resolveSessionLength(targetLevel, currentDys.sessionLength), 8)
        : resolveSessionLength(targetLevel, currentDys.sessionLength);

    // Protection de l'entraînement volontaire : seul le 1er exercice quotidien officiel impacte le temps d'écran
    const isOfficial =
      mode === 'mixed' &&
      currentScreenCfg.screenTimeEnabled &&
      currentMode === 'evaluation' &&
      !currentPs5.firstOfficialSeriesCompleted;
    setIsOfficialScoringSession(isOfficial);

    resetAdaptiveSessionState();
    initialSpacedIdsRef.current = new Set(
      Object.keys(getSpacedRepetitionQueue(activeProfile?.id))
    );
    const perfProfile = activeProfile
      ? getAdaptivePerformanceProfile(targetLevel, activeProfile.id)
      : undefined;
    confidentCodesRef.current = perfProfile?.confidentCompetenceCodes || [];

    const newQuestions = buildQuestionSeries(
      targetLevel,
      mode,
      category,
      resolvedCount,
      {
        reduceDictationQuota: currentDys.reduceDictationQuota,
        performanceProfile: perfProfile,
        enableBridgeChallenges: currentDys.enableBridgeChallenges,
        difficultyTier: currentDys.difficultyTier,
        targetCompetenceCode,
        profileId: activeProfile?.id,
      }
    ).map(prepareQuestion);
    setQuestions(newQuestions);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
    resetQuestionScaffolding();
    setCorrectStreak(0);
    setKitsuneCelebration(null);
    setSessionMode(mode);
    setActiveCategory(category);
    setActiveCompetenceCode(targetCompetenceCode);
    setAppScreen('playing');

    if (mode === 'redemption') {
      setFoxMood('redemption');
      setFoxCustomMessage(
        `Rattrapage express : 2 questions, 1 seul essai par question (${formatDeltaDuration(screenRules.catchupMinutesPerCorrect)} par bonne réponse) !`
      );
    } else {
      setFoxMood('idle');
      setFoxCustomMessage(undefined);
    }
  };

  // Lancement du mode dictée spécifique « Mots de la semaine » (avec voix automatique !)
  const startWeeklyWordsDictation = async () => {
    stopSpeech();
    await syncFromDisk(true);
    const targetProfileId = activeProfile?.id;
    const refreshedWords = getWeeklyWords(targetProfileId);
    setWeeklyWordsCount(refreshedWords.length);
    sessionAttemptsRef.current = [];
    const wordSeries = buildWeeklyWordsSeries(level, targetProfileId);
    if (wordSeries.length === 0) {
      openParentModal('weekly_words');
      return;
    }
    setQuestions(wordSeries);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
    resetQuestionScaffolding();
    resetAdaptiveSessionState();
    setSessionMode('weekly_words');
    setActiveCategory('orthographe_dictee');
    setAppScreen('playing');
    setFoxMood('thinking');
    setFoxCustomMessage(
      'Écoute bien le mot dicté automatiquement, puis écris-le au clavier ! Tu peux cliquer pour le faire répéter.'
    );
  };

  // Lancement d'une séance depuis la section spéciale Tables de multiplication (classes primaires uniquement)
  const startMultiplicationWorkshop = (
    selectedTables: number[],
    questionCount: number,
    focusMode: MultiplicationChallengeMode | 'all'
  ) => {
    if (!isPrimaryLevel(level)) return;
    stopSpeech();
    sessionAttemptsRef.current = [];
    setLastMultConfig({ tables: selectedTables, count: questionCount, focusMode });
    const multSeries = buildMultiplicationWorkshopSeries(
      level,
      selectedTables,
      questionCount,
      focusMode
    ).map(prepareQuestion);
    setQuestions(multSeries);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
    resetQuestionScaffolding();
    resetAdaptiveSessionState();
    setSessionMode('multiplication_special');
    setActiveCategory('maths_multiplication');
    setAppScreen('playing');
    setFoxMood('thinking');
    setFoxCustomMessage(
      selectedTables.length === 1
        ? `C'est parti pour mémoriser la table de ${selectedTables[0]} avec des jeux variés !`
        : `C'est parti pour ${questionCount} exercices variés sur les tables (${selectedTables.join(', ')}) !`
    );
  };

  // Lancement d'un mini-test flash formatif de 3 questions ciblées sur une Fiche Mémo CM1
  const startCm1FlashQuiz = (sheet: LessonSheet) => {
    stopSpeech();
    sessionAttemptsRef.current = [];
    const flashQuestions = buildFlashQuizForLessonSheet(
      level,
      sheet,
      3,
      dysConfig.difficultyTier
    );
    setQuestions(flashQuestions);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
    resetQuestionScaffolding();
    resetAdaptiveSessionState();
    setSessionMode('memo_flash');
    setActiveFlashSheet(sheet);
    setActiveCategory(sheet.categories[0]);
    setModalLessonSheet(null);
    setIsCm1LibraryOpen(false);
    setAppScreen('playing');
    setFoxMood('thinking');
    setFoxCustomMessage(
      `Mini-test flash (3 questions sans malus) pour vérifier la fiche « ${sheet.title} » !`
    );
  };

  // Lancement d'un Brevet Blanc complet de 40 questions organisées par épreuves
  const startBrevetBlancExam = () => {
    stopSpeech();
    sessionAttemptsRef.current = [];
    const examQuestions = buildBrevetBlancSeries();
    setQuestions(examQuestions);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setBrevetCorrectByCat({});
    setBrevetElapsedSeconds(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
    resetQuestionScaffolding();
    resetAdaptiveSessionState();
    setSessionMode('brevet_blanc');
    setActiveCategory(undefined);
    setAppScreen('playing');
    setFoxMood('thinking');
    setFoxCustomMessage(
      'Épreuve 1/6 : Français (12 questions, coeff. 2). Utilise bien ton brouillon avant de valider !'
    );
  };

  // Chronomètre de durée écoulée pendant le Brevet Blanc
  useEffect(() => {
    if (
      sessionMode !== 'brevet_blanc' ||
      (appScreen !== 'playing' && appScreen !== 'remediation')
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      setBrevetElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sessionMode, appScreen]);

  // Lancement de la série de rattrapage post-session (2 questions, 1 seul essai chacune)
  const startPostGameCatchup = () => {
    stopSpeech();
    sessionAttemptsRef.current = [];
    setIsTimerOpen(false);
    const catchupQuestions = buildPostGameCatchupSeries(level).map(prepareQuestion);
    setQuestions(catchupQuestions);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
    resetQuestionScaffolding();
    resetAdaptiveSessionState();
    setSessionMode('post_game_catchup');
    setActiveCategory('orthographe_accords');
    setAppScreen('playing');
    setFoxMood('thinking');
    setFoxCustomMessage(
      `2 questions de rattrapage (1 seul essai chacune) ! ${formatDeltaDuration(screenRules.catchupMinutesPerCorrect)} par bonne réponse !`
    );
  };

  const currentQuestion: Question | undefined = isRemediationPhase
    ? failedQuestionsQueue[currentIndex]
    : questions[currentIndex];

  const isChronoActiveForSession =
    dysConfig.allowChronoMode &&
    chronoEnabled &&
    sessionMode !== 'brevet_blanc' &&
    sessionMode !== 'redemption' &&
    sessionMode !== 'post_game_catchup' &&
    !isRemediationPhase;

  // Initialisation du Défi Chrono à chaque nouvelle question
  useEffect(() => {
    if (!isChronoActiveForSession || appScreen !== 'playing' || !currentQuestion) {
      return;
    }
    const dur = getChronoDurationForQuestion(currentQuestion);
    setChronoTotalSec(dur);
    setChronoRemainingMs(dur * 1000);
    setChronoExpired(false);
    setChronoPaused(false);
  }, [isChronoActiveForSession, appScreen, currentQuestion?.id, attemptKey]);

  // Décompte fluide et bienveillant (pause auto pendant MathToolbox, modale ou lecture audio)
  useEffect(() => {
    if (
      !isChronoActiveForSession ||
      appScreen !== 'playing' ||
      !currentQuestion ||
      chronoExpired
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      const isSpeaking =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        window.speechSynthesis.speaking;
      const shouldPause =
        isAnswering ||
        isMathToolboxOpen ||
        showMicroBreak ||
        Boolean(modalLessonSheet) ||
        isSpeaking;

      setChronoPaused(shouldPause);
      if (shouldPause) return;

      setChronoRemainingMs((prev) => {
        const next = Math.max(0, prev - 250);
        if (next === 0) {
          setChronoExpired(true);
        }
        return next;
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, [
    isChronoActiveForSession,
    appScreen,
    currentQuestion?.id,
    attemptKey,
    chronoExpired,
    isAnswering,
    isMathToolboxOpen,
    showMicroBreak,
    modalLessonSheet,
  ]);

  const speakRemediation = (q: Question) => {
    if (q.type === 'dictation_input') {
      const rulePart = `${q.ruleTitle || 'Orthographe à retenir'} : ${q.explanation}`;
      speakSequence([
        `La bonne écriture est : ${String(q.correctAnswer)}`,
        rulePart,
      ]);
      return;
    }

    const promptText = q.textToSpeak || q.prompt;
    let formattedCorrect = '';
    if (typeof q.correctAnswer === 'object') {
      if (Array.isArray(q.correctAnswer)) {
        formattedCorrect = q.correctAnswer.join(' ');
      } else if (q.clockPayload) {
        formattedCorrect = `${q.clockPayload.targetHours} heures ${
          q.clockPayload.targetMinutes > 0 ? q.clockPayload.targetMinutes : ''
        }`;
      } else {
        formattedCorrect = 'la bonne configuration';
      }
    } else {
      formattedCorrect = String(q.correctAnswer);
    }

    const rulePart = `${q.ruleTitle || 'Règle à retenir'} : ${q.explanation}`;
    speakSequence([
      `Énoncé : ${promptText}`,
      `La bonne réponse est : ${formattedCorrect}`,
      rulePart,
    ]);
  };

  // Lecture automatique de la question selon le délai configuré du profil actif (hors dictées qui ont leur propre lecteur)
  useEffect(() => {
    if (
      appScreen !== 'playing' ||
      !currentQuestion ||
      !dysConfig.autoReadPrompt ||
      isAnswering ||
      currentQuestion.type === 'dictation_input'
    ) {
      return;
    }

    const delayMs = dysConfig.autoReadDelayMs;
    const timer = window.setTimeout(() => {
      const toSpeak = currentQuestion.textToSpeak || currentQuestion.prompt;
      speakText(toSpeak, undefined, dysConfig.speechRate);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    appScreen,
    currentQuestion?.id,
    attemptKey,
    dysConfig.autoReadPrompt,
    dysConfig.autoReadDelayMs,
    dysConfig.speechRate,
    isAnswering,
    currentQuestion,
  ]);

  // Lecture automatique sur l'écran de correction (si Voix Auto activée OU en mode Mots de la semaine)
  useEffect(() => {
    const shouldAutoSpeakCorrection = autoSpeech || sessionMode === 'weekly_words';
    if (appScreen !== 'remediation' || !remediationData || !shouldAutoSpeakCorrection) {
      return;
    }

    const timer = window.setTimeout(() => {
      speakRemediation(remediationData.question);
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [appScreen, remediationData, autoSpeech, sessionMode]);

  const handleSpeakQuestion = () => {
    if (!currentQuestion) return;
    if (currentQuestion.type === 'dictation_input' && currentQuestion.dictationPayload) {
      speakText(currentQuestion.dictationPayload.targetText, undefined, Math.min(0.92, dysConfig.speechRate));
      return;
    }
    const toSpeak = currentQuestion.textToSpeak || currentQuestion.prompt;
    speakText(toSpeak, undefined, dysConfig.speechRate);
  };

  // Validation d'une réponse
  const handleAnswer = (userAnswer: any) => {
    if (!currentQuestion || isAnswering) return;

    stopSpeech();
    setIsAnswering(true);
    setSelectedAnswer(userAnswer);

    let isCorrect = false;
    let matchedWithAccentTolerance = false;

    if (currentQuestion.type === 'multiple_choice') {
      isCorrect = userAnswer === currentQuestion.correctAnswer;
    } else if (currentQuestion.type === 'reorder_sentence') {
      const correctList: string[] = currentQuestion.correctAnswer;
      isCorrect =
        Array.isArray(userAnswer) &&
        userAnswer.length === correctList.length &&
        userAnswer.every((w, i) => w.trim() === correctList[i].trim());
    } else if (currentQuestion.type === 'clic_mots_grammaire') {
      const correctExpected = currentQuestion.correctAnswer;
      const assigned: Record<string, string> = userAnswer;
      let allGood = true;

      ['sujet', 'verbe', 'complement'].forEach((role) => {
        const expectedWordIds: string[] = correctExpected[role] || [];
        expectedWordIds.forEach((id) => {
          if (assigned[id] !== role) allGood = false;
        });
      });
      Object.keys(assigned).forEach((wordId) => {
        const assignedRole = assigned[wordId];
        const expectedList = correctExpected[assignedRole] || [];
        if (!expectedList.includes(wordId)) {
          allGood = false;
        }
      });
      isCorrect = allGood;
    } else if (currentQuestion.type === 'interactive_clock') {
      const target = currentQuestion.correctAnswer as { hours: number; minutes: number };
      const ans = userAnswer as { hours: number; minutes: number };
      isCorrect = (ans.hours % 12) === (target.hours % 12) && ans.minutes === target.minutes;
    } else if (currentQuestion.type === 'interactive_timeline') {
      const targetPlacements = currentQuestion.correctAnswer as Record<string, string>;
      const userPlacements = userAnswer as Record<string, string>;
      isCorrect = Object.keys(targetPlacements).every(
        (evId) => userPlacements[evId] === targetPlacements[evId]
      );
    } else if (currentQuestion.type === 'europe_map') {
      const targetPlacements = currentQuestion.correctAnswer as Record<string, string>;
      const userPlacements = userAnswer as Record<string, string>;
      isCorrect = Object.keys(targetPlacements).every(
        (countryCode) => userPlacements[countryCode] === targetPlacements[countryCode]
      );
    } else if (currentQuestion.type === 'dictation_input') {
      const evalResult = evaluateDictationAnswer(
        String(userAnswer),
        String(currentQuestion.correctAnswer),
        { accentTolerant: dysConfig.dictationMode === 'accent_tolerant' }
      );
      isCorrect = evalResult.isCorrect;
      matchedWithAccentTolerance = evalResult.matchedWithAccentTolerance;
      if (matchedWithAccentTolerance) {
        setDictationAccentReminder(
          `Bravo ! Pense juste à l'accent : « ${String(currentQuestion.correctAnswer)} »`
        );
      }
    } else if (currentQuestion.type === 'multiplication_challenge') {
      isCorrect = String(userAnswer).trim() === String(currentQuestion.correctAnswer).trim();
    } else if (currentQuestion.type === 'numeric_input') {
      isCorrect = isNumericAnswerCorrect(
        String(userAnswer),
        String(currentQuestion.correctAnswer),
        currentQuestion.numericUnit
      );
    } else {
      isCorrect = userAnswer === currentQuestion.correctAnswer;
    }

    const isFreePracticeSession =
      sessionMode === 'weekly_words' ||
      sessionMode === 'multiplication_special' ||
      sessionMode === 'brevet_blanc' ||
      sessionMode === 'memo_flash';

    const isScoringSession =
      isOfficialScoringSession &&
      screenTimeConfig.screenTimeEnabled &&
      appMode === 'evaluation' &&
      sessionMode !== 'redemption' &&
      sessionMode !== 'post_game_catchup' &&
      !isFreePracticeSession;

    if (!isRemediationPhase) {
      const isBridgeChallenge = Boolean(currentQuestion.isBridgeChallenge);
      const isDropoutTrackingEnabled =
        sessionMode !== 'brevet_blanc' &&
        sessionMode !== 'redemption' &&
        sessionMode !== 'post_game_catchup';
      const wasAlreadyCm1Lacune = !isBridgeChallenge
        ? isQuestionRepeatedLacune(currentQuestion, activeProfile?.id).isRepeated
        : false;

      // Une réussite avec coup de pouce n'est pas comptée comme réussite autonome du 1er coup
      const isAutonomousFirstTrySuccess = isCorrect && !usedHint;

      // Enregistrer l'issue dans l'agrégateur de maîtrise (sur erreur Passerelle N+1, ne pas pénaliser les stats du niveau courant)
      if (!isBridgeChallenge || isCorrect) {
        const resolvedCompetenceCode = recordCompetencyAttempt(
          currentQuestion,
          isAutonomousFirstTrySuccess,
          activeProfile?.id
        );
        sessionAttemptsRef.current.push({
          category: currentQuestion.category,
          competenceCode: resolvedCompetenceCode,
          isFirstTryCorrect: isAutonomousFirstTrySuccess,
        });
      }

      const currentSrsKey = resolveQuestionSrsKey(currentQuestion);
      const wasInInitialSpacedQueue = initialSpacedIdsRef.current.has(currentSrsKey);

      if (
        !isBridgeChallenge &&
        sessionMode !== 'weekly_words' &&
        sessionMode !== 'multiplication_special'
      ) {
        if (isCorrect && usedHint) {
          // Maintenir ou planifier en file de révision sans échec punitif (Boîte 1 à J+1)
          recordHintedSuccess(currentQuestion, activeProfile?.id);
        } else {
          recordQuestionOutcome(currentQuestion, isCorrect, activeProfile?.id);
          recordLessonSheetOutcome(currentQuestion, isCorrect, activeProfile?.id);
          setCm1SheetTick((t) => t + 1);
        }
      }

      if (isCorrect) {
        setConsecutiveErrors(0);
        if (usedHint) {
          setHintedSuccessCount((prev) => prev + 1);
        }
        if (wasInInitialSpacedQueue) {
          setLacunesReviewedCount((prev) => prev + 1);
          if (
            isAutonomousFirstTrySuccess &&
            !getSpacedRepetitionQueue(activeProfile?.id)[currentSrsKey]
          ) {
            setLacunesUnlockedCount((prev) => prev + 1);
          }
        }
        if (isAutonomousFirstTrySuccess) {
          setInitialSuccessCount((prev) => prev + 1);
        }
        if (sessionMode === 'brevet_blanc') {
          const cat = currentQuestion.category;
          setBrevetCorrectByCat((prev) => ({
            ...prev,
            [cat]: (prev[cat] || 0) + 1,
          }));
        }
        setFoxMood('happy');
        playSuccessChime();
        triggerPrimaryCelebration();

        // Prime de rapidité Défi Chrono : +1 étoile ⚡ si réponse juste sans indice avant la fin du chrono
        const earnedChronoBonus =
          isChronoActiveForSession && !chronoExpired && isAutonomousFirstTrySuccess;
        if (earnedChronoBonus) {
          setChronoLightningCount((prev) => prev + 1);
          setStarsEarned((prev) => {
            const next = prev + 1;
            setProfileItem('stars_earned', String(next), activeProfile?.id);
            return next;
          });
        }

        // Gain d'étoiles : +2 étoiles bonus pour un Défi Passerelle réussi, sinon +1 sur séance hors temps d'écran officiel
        if (isBridgeChallenge) {
          setStarsEarned((prev) => {
            const next = prev + 2;
            setProfileItem('stars_earned', String(next), activeProfile?.id);
            return next;
          });
        } else if (
          !isScoringSession &&
          sessionMode !== 'redemption' &&
          sessionMode !== 'post_game_catchup'
        ) {
          setStarsEarned((prev) => {
            const next = prev + 1;
            setProfileItem('stars_earned', String(next), activeProfile?.id);
            return next;
          });
        }

        // En mode Évaluation (1re série quotidienne officielle uniquement) : bonus uniquement sans aide, jamais de malus avec aide
        if (isScoringSession && isAutonomousFirstTrySuccess) {
          const updatedPS5 = applyMinutesDelta(
            ps5State,
            screenRules.bonusFirstTry,
            `Bonne réponse du 1er coup (${formatDeltaDuration(screenRules.bonusFirstTry)})`
          );
          setPs5State(updatedPS5);
        }

        if (isBridgeChallenge) {
          const msg = `🚀 Défi Passerelle (${LEVEL_CURRICULUM_META[currentQuestion.level].label}) réussi ! +2 étoiles bonus !${
            earnedChronoBonus ? ' (+1 ⭐ ⚡ chrono)' : ''
          }`;
          setSoftFeedbackMessage(msg);
          setFoxCustomMessage(msg);
        } else if (usedHint) {
          const msg = matchedWithAccentTolerance
            ? `Bien joué avec le coup de pouce ! Pense juste à l'accent : « ${String(
                currentQuestion.correctAnswer
              )} ». On la reverra plus tard sans aide.`
            : 'Bien joué avec le coup de pouce ! On la reverra plus tard sans aide.';
          setSoftFeedbackMessage(msg);
          setFoxCustomMessage(msg);
        } else if (matchedWithAccentTolerance) {
          const msg = `Bravo ! Pense juste à l'accent : « ${String(
            currentQuestion.correctAnswer
          )} »${earnedChronoBonus ? ' · ⚡ +1 ⭐ chrono !' : ''}`;
          setSoftFeedbackMessage(msg);
          setFoxCustomMessage(msg);
        } else if (earnedChronoBonus) {
          const msg = '⚡ Réponse éclair ! +1 étoile bonus !';
          setSoftFeedbackMessage(msg);
          setFoxCustomMessage(msg);
        }

        const nextDelayMs = isBridgeChallenge || usedHint || matchedWithAccentTolerance ? 2200 : 1100;
        setTimeout(() => {
          goToNextQuestion();
        }, nextDelayMs);
      } else {
        // Sur un Défi Passerelle (N+1) : zéro malus temps d'écran, pas d'inscription en file de lacunes ni rattrapage
        if (!isBridgeChallenge) {
          if (wasInInitialSpacedQueue) {
            setLacunesReviewedCount((prev) => prev + 1);
          }

          // En mode Évaluation (1re série officielle, hors mode bienveillant) : malus sur erreur
          if (isScoringSession && screenRules.penaltyError < 0) {
            const updatedPS5 = applyMinutesDelta(
              ps5State,
              screenRules.penaltyError,
              `Erreur initiale (${formatDeltaDuration(screenRules.penaltyError)})`
            );
            setPs5State(updatedPS5);
          }

          // Ajouter à la file de rattrapage uniquement sur les séries quotidiennes/ciblées (pas en rattrapage, mini-test flash ni Brevet Blanc noté)
          if (
            sessionMode !== 'redemption' &&
            sessionMode !== 'post_game_catchup' &&
            sessionMode !== 'brevet_blanc' &&
            sessionMode !== 'memo_flash'
          ) {
            setFailedQuestionsQueue((prev) => [...prev, prepareQuestion(currentQuestion)]);
          }

          // Détection de décrochage en temps réel (hors Brevet Blanc et rattrapages)
          if (isDropoutTrackingEnabled) {
            const nextConsecutive = consecutiveErrors + 1;
            setConsecutiveErrors(nextConsecutive);

            // À 2 erreurs consécutives : injecter 1 question « Remise en confiance » en remplaçant une question non jouée (max 2 / série)
            if (
              nextConsecutive === 2 &&
              confidenceBoostersInjected < 2 &&
              currentIndex + 1 < questions.length
            ) {
              const usedInSeries = new Set(questions.map((q) => q.id));
              const booster = pickConfidenceBoosterQuestion(
                level,
                usedInSeries,
                confidentCodesRef.current,
                sessionMode === 'targeted' ? activeCategory : undefined
              );
              if (booster) {
                setQuestions((prev) => {
                  if (currentIndex + 1 >= prev.length) return prev;
                  const next = [...prev];
                  next.splice(currentIndex + 1, 0, booster);
                  return next.slice(0, prev.length);
                });
                setConfidenceBoostersInjected((prev) => prev + 1);
              }
            }

            // Dès 4 erreurs consécutives : proposer une micro-pause optionnelle avant la question suivante
            if (nextConsecutive >= 4 && currentIndex + 1 < questions.length) {
              pendingMicroBreakRef.current = true;
            }
          }
        }

        // Afficher l'écran de remédiation bloquant avec la règle (+ Fiche Mémo CM1 si niveau CM1 hors passerelle)
        setCorrectStreak(0);
        setKitsuneCelebration(null);
        setFoxMood('encouraging');
        setRemediationData({
          question: currentQuestion,
          userAnswer,
          wasRepeatedCm1Lacune: wasAlreadyCm1Lacune,
        });
        setAppScreen('remediation');
      }
    } else {
      // Phase de tour de rattrapage (max 2 questions, 1 seule tentative par question !)
      if (isCorrect) {
        setFoxMood('happy');
        playSuccessChime();
        triggerPrimaryCelebration();
        setTimeout(() => {
          goToNextQuestion();
        }, 1100);
      } else {
        // Une seule tentative : on affiche la règle puis goToNextQuestion passera directement à la suite / au bilan
        setCorrectStreak(0);
        setKitsuneCelebration(null);
        setFoxMood('encouraging');
        setRemediationData({
          question: currentQuestion,
          userAnswer,
          wasRepeatedCm1Lacune: true,
        });
        setAppScreen('remediation');
      }
    }
  };

  const goToNextQuestion = () => {
    setSelectedAnswer(null);
    setIsAnswering(false);
    resetQuestionScaffolding();
    setAttemptKey((k) => k + 1);
    if (typeof document !== 'undefined') {
      (document.activeElement as HTMLElement)?.blur();
    }

    setFoxMood(sessionMode === 'redemption' ? 'redemption' : 'idle');
    setFoxCustomMessage(undefined);

    if (!isRemediationPhase) {
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((prev) => prev + 1);
        if (pendingMicroBreakRef.current) {
          pendingMicroBreakRef.current = false;
          setShowMicroBreak(true);
        }
      } else {
        if (failedQuestionsQueue.length > 0 && sessionMode !== 'redemption' && sessionMode !== 'post_game_catchup') {
          // Limiter strictement le tour de rattrapage à 2 questions maximum (1 seul essai chacune)
          const cappedCatchup = shuffleArray(failedQuestionsQueue).slice(
            0,
            screenRules.catchupQuestionsCount
          );
          setFailedQuestionsQueue(cappedCatchup);
          setIsRemediationPhase(true);
          setCurrentIndex(0);
          setFoxMood('encouraging');
          setFoxCustomMessage(
            `Rattrapage express (${cappedCatchup.length} question${
              cappedCatchup.length > 1 ? 's' : ''
            }, 1 seul essai chacune) !`
          );
        } else {
          finishSeries();
        }
      }
    } else {
      // En rattrapage : 1 seule tentative par question, jamais de rebouclage !
      if (currentIndex + 1 < failedQuestionsQueue.length) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        finishSeries();
      }
    }
  };

  // Fin de série
  const finishSeries = () => {
    stopSpeech();
    setShowMicroBreak(false);
    pendingMicroBreakRef.current = false;

    // Calcul du progrès relatif par rapport aux 5 séances précédentes (avant d'enregistrer la séance courante)
    const prevRecent = activeProfile
      ? getRecentFirstTryAverage(activeProfile.id, { windowSize: 5 })
      : { averagePct: null, sessionCount: 0 };
    const answeredCount =
      sessionAttemptsRef.current.length > 0
        ? sessionAttemptsRef.current.length
        : questions.length;
    const currentPct =
      answeredCount > 0 ? Math.round((initialSuccessCount / answeredCount) * 100) : 0;
    const deltaPts =
      prevRecent.averagePct !== null ? currentPct - prevRecent.averagePct : null;
    setSummaryMetrics({
      answeredCount,
      currentPct,
      previousAvgPct: prevRecent.averagePct,
      deltaPts,
    });

    // Journalisation automatique de la séance dans le profil actif (hors rattrapage vide)
    if (sessionAttemptsRef.current.length > 0 && activeProfile) {
      const historyMode: SessionHistoryMode =
        sessionMode === 'brevet_blanc'
          ? 'brevet'
          : sessionMode === 'targeted' ||
            sessionMode === 'weekly_words' ||
            sessionMode === 'multiplication_special' ||
            sessionMode === 'memo_flash'
          ? 'targeted'
          : appMode === 'evaluation'
          ? 'evaluation'
          : 'training';

      const subjectStats = buildSubjectStatsFromAttempts(sessionAttemptsRef.current);
      const firstTryTotal = sessionAttemptsRef.current.filter((a) => a.isFirstTryCorrect).length;
      appendSessionRecord(
        {
          level,
          mode: historyMode,
          totalQuestions: sessionAttemptsRef.current.length,
          firstTryCorrect: firstTryTotal,
          subjectStats,
        },
        activeProfile.id
      );
      sessionAttemptsRef.current = [];
    }

    if (sessionMode === 'brevet_blanc') {
      const totalByCat: Partial<Record<QuestionCategory, number>> = {};
      for (const q of questions) {
        totalByCat[q.category] = (totalByCat[q.category] || 0) + 1;
      }
      const report = computeBrevetBlancReport(brevetCorrectByCat, totalByCat);
      setAppScreen('brevet_blanc_summary');
      if (report.admitted) {
        setFoxMood('victory');
        triggerConfetti();
      } else {
        setFoxMood('encouraging');
      }
      return;
    }

    if (sessionMode === 'post_game_catchup') {
      // Bilan du rattrapage post-jeu (2 questions = +0 à +10 min)
      const { state: updatedState, bonusMinutes } = applyPostGameCatchupResult(
        ps5State,
        initialSuccessCount
      );
      setPs5State(updatedState);
      setAppScreen('post_game_summary');
      if (bonusMinutes > 0) {
        setFoxMood('victory');
        triggerConfetti();
      } else {
        setFoxMood('encouraging');
      }
      return;
    }

    setAppScreen('summary');

    if (sessionMode === 'redemption') {
      const { state: updatedState, succeeded } = applyRedemptionResult(ps5State, initialSuccessCount);
      setPs5State(updatedState);
      if (succeeded) {
        setFoxMood('victory');
        triggerConfetti();
      } else {
        setFoxMood('encouraging');
      }
    } else {
      if (
        isOfficialScoringSession &&
        screenTimeConfig.screenTimeEnabled &&
        appMode === 'evaluation' &&
        sessionMode === 'mixed'
      ) {
        // Mémoriser le temps initial obtenu et verrouiller la protection de l'entraînement volontaire
        const updated = recordInitialDayEvaluationMinutes(ps5State, ps5State.minutes);
        setPs5State(updated);
      }

      const isRelativeProgressWin = deltaPts !== null && deltaPts >= 3;
      if (initialSuccessCount >= Math.ceil(answeredCount * 0.8) || isRelativeProgressWin) {
        setFoxMood('victory');
        triggerConfetti();
      } else {
        setFoxMood('encouraging');
      }
    }
  };

  const triggerConfetti = () => {
    if (dysConfig.zenAnimations) return;
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  // Lancement du timer PlayStation pleine page
  const handleStartPlayStationSession = (minutesToPlay: number) => {
    stopSpeech();
    setTimerDurationMinutes(minutesToPlay);
    setIsTimerOpen(true);
  };

  // Détermination de l'accessoire du renard selon le mode et le niveau
  const currentAccessory: FoxAccessory =
    isCollegeLevel(level)
      ? 'exam'
      : appMode === 'training'
      ? 'school'
      : appMode === 'evaluation'
      ? 'exam'
      : 'none';

  const recommendedCm1Entries = getRecommendedLessonSheets(level, activeProfile?.id);
  const recommendedCm1Ids = new Set(recommendedCm1Entries.map((entry) => entry.sheet.id));
  const totalLevelLessonSheets = getLessonSheetsForLevel(level).length;

  // Thème adaptatif + confort de lecture + mode Zen appliqués sur <html>
  const appTheme = getThemeForLevel(level);
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appTheme);
  }, [appTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-reading-comfort', dysConfig.readingComfort);
    document.documentElement.classList.toggle('kitsune-calm-mode', dysConfig.zenAnimations);
  }, [dysConfig.readingComfort, dysConfig.zenAnimations]);

  const headerModeBadge: HeaderModeBadge = !screenTimeConfig.screenTimeEnabled
    ? {
        kind: 'learning',
        label: `Apprentissage · ${getDayName()}`,
        value: `${starsEarned} étoile${starsEarned > 1 ? 's' : ''}`,
      }
    : appMode === 'training'
    ? {
        kind: 'training',
        label: `Entraînement · ${getDayName()}`,
        value: `${starsEarned} ⭐`,
      }
    : {
        kind: 'evaluation',
        label: `Écran · ${getDayName()}`,
        value: formatMinutes(ps5State.minutes),
        isAtOrAboveBase: ps5State.minutes >= screenRules.baseMinutes,
      };

  // Mode Focus : libellé de session, compteur et sortie confirmée
  const focusSessionLabel =
    sessionMode === 'brevet_blanc'
      ? 'Brevet Blanc'
      : sessionMode === 'memo_flash'
      ? 'Mini-test flash'
      : sessionMode === 'weekly_words'
      ? 'Mots de la semaine'
      : sessionMode === 'multiplication_special'
      ? 'Dojo des Tables'
      : sessionMode === 'redemption' || sessionMode === 'post_game_catchup'
      ? 'Rattrapage express'
      : isRemediationPhase
      ? 'Tour de rattrapage'
      : sessionMode === 'targeted'
      ? 'Série ciblée'
      : 'Série du jour';
  const focusTotal = isRemediationPhase ? failedQuestionsQueue.length : questions.length;

  const handleQuitSeries = () => {
    if (!window.confirm('Quitter la série en cours ? Ta progression de cette série sera perdue.')) {
      return;
    }
    stopSpeech();
    setModalLessonSheet(null);
    setRemediationData(null);
    setSelectedAnswer(null);
    setIsAnswering(false);
    resetQuestionScaffolding();
    resetAdaptiveSessionState();
    setAppScreen(
      sessionMode === 'multiplication_special'
        ? 'multiplication_hub'
        : sessionMode === 'brevet_blanc'
        ? 'brevet_blanc_intro'
        : 'home'
    );
  };

  const handleLaunchTargetedFromParent = (
    profile: ChildProfile,
    category: QuestionCategory,
    competenceCode?: string
  ) => {
    if (profile.id !== activeProfileId) {
      setActiveProfileId(profile.id);
      setActiveProfileIdState(profile.id);
      refreshActiveProfileState(profile);
    }
    setIsSwitchingProfile(false);
    setIsParentOpen(false);
    startSeries('targeted', category, profile.level, competenceCode);
  };

  const handleStartFirstSeriesFromParent = (profile: ChildProfile) => {
    if (profile.id !== activeProfileId) {
      setActiveProfileId(profile.id);
      setActiveProfileIdState(profile.id);
      refreshActiveProfileState(profile);
    }
    setIsSwitchingProfile(false);
    setIsParentOpen(false);
    startSeries('mixed', undefined, profile.level);
  };

  const handleOpenCm1SheetFromParent = (
    profile: ChildProfile,
    sheet: LessonSheet
  ) => {
    if (profile.id !== activeProfileId) {
      setActiveProfileId(profile.id);
      setActiveProfileIdState(profile.id);
      refreshActiveProfileState(profile);
    }
    setIsSwitchingProfile(false);
    setIsParentOpen(false);
    setAppScreen('home');
    setModalLessonSheet({ sheet, allowFlashQuiz: true });
  };

  // Écran « Qui révise aujourd'hui ? » si aucun profil actif ou changement de profil demandé
  if (!activeProfile || isSwitchingProfile) {
    return (
      <>
        <ProfileSelector
          profiles={profiles}
          legacyMigration={legacyMigration}
          onSelectProfile={handleSelectProfile}
          onCreateProfile={handleCreateAndSelectProfile}
          onMigrateLegacyProfile={handleMigrateLegacyProfile}
          onOpenParent={() => openParentModal('settings')}
        />
        {isParentOpen && (
          <ParentDashboard
            profiles={profiles}
            activeProfileId={activeProfileId}
            onProfilesChanged={handleProfilesChangedFromParent}
            onForcedModeChange={handleForcedModeChange}
            onConfigUpdated={handleParentConfigUpdated}
            onLaunchTargetedSubject={handleLaunchTargetedFromParent}
            onStartFirstSeries={handleStartFirstSeriesFromParent}
            onOpenCm1Sheet={handleOpenCm1SheetFromParent}
            initialTab={parentInitialTab}
            onClose={() => setIsParentOpen(false)}
          />
        )}
      </>
    );
  }

  return (
    <div
      data-theme={appTheme}
      data-reading-comfort={dysConfig.readingComfort}
      className={`min-h-screen text-slate-800 flex flex-col justify-between selection:bg-orange-200 transition-colors duration-500 ${
        dysConfig.zenAnimations ? 'kitsune-calm-mode ' : ''
      }${appMode === 'training' ? 'bg-[#F4FBF7]' : 'bg-[#FFFDF9]'}`}
    >
      {/* ========================================================= */}
      {/* EN-TÊTE : Mode Focus pendant une série, sinon header principal */}
      {/* ========================================================= */}
      {appScreen === 'playing' || appScreen === 'remediation' ? (
        <FocusHeader
          sessionLabel={focusSessionLabel}
          current={currentIndex + 1}
          total={focusTotal}
          successCount={initialSuccessCount}
          autoSpeech={autoSpeech}
          onToggleAutoSpeech={toggleAutoSpeech}
          onQuit={handleQuitSeries}
        />
      ) : (
        <AppHeader
          activeProfile={activeProfile}
          onSwitchProfile={() => {
            stopSpeech();
            setIsSwitchingProfile(true);
          }}
          modeBadge={headerModeBadge}
          autoSpeech={autoSpeech}
          onToggleAutoSpeech={toggleAutoSpeech}
          onOpenParent={() => openParentModal('screen_time')}
          onLogoClick={() => {
            if (appScreen !== 'home') {
              if (window.confirm("Revenir à l'accueil ? Ta série en cours sera interrompue.")) {
                setAppScreen('home');
              }
            }
          }}
        />
      )}

      {/* ========================================================= */}
      {/* CORPS PRINCIPAL DE L'APPLICATION                           */}
      {/* ========================================================= */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-center">
        {/* ========================================================= */}
        {/* ÉCRAN 1 : ACCUEIL / TABLEAU DE BORD                        */}
        {/* ========================================================= */}
        {appScreen === 'home' && (
          <HomeView
            level={level}
            activeProfileId={activeProfile?.id}
            sheetProgressTick={cm1SheetTick}
            appMode={appMode}
            screenTimeEnabled={screenTimeConfig.screenTimeEnabled}
            sessionQuestionCount={sessionQuestionCount}
            gentleScoring={dysConfig.gentleScoring}
            ps5State={ps5State}
            starsEarned={starsEarned}
            screenRules={screenRules}
            weeklyWordsCount={weeklyWordsCount}
            recommendedCm1Entries={recommendedCm1Entries}
            kitsuneDaily={kitsuneDaily}
            currentAccessory={currentAccessory}
            autoSpeech={autoSpeech}
            allowChronoMode={dysConfig.allowChronoMode}
            chronoEnabled={chronoEnabled}
            onToggleChronoEnabled={() => setChronoEnabled((prev) => !prev)}
            onStartSeries={startSeries}
            onStartPlayStationSession={handleStartPlayStationSession}
            onStartWeeklyWordsDictation={startWeeklyWordsDictation}
            onOpenParentWeeklyWords={() => openParentModal('weekly_words')}
            onOpenMultiplicationHub={() => setAppScreen('multiplication_hub')}
            onOpenBrevetBlancIntro={() => setAppScreen('brevet_blanc_intro')}
            onOpenCm1Library={() => setIsCm1LibraryOpen(true)}
            onOpenCm1Sheet={(sheet) => setModalLessonSheet({ sheet, allowFlashQuiz: true })}
            onStartCm1FlashQuiz={startCm1FlashQuiz}
            onOpenStudentTutorial={() => setIsStudentTutorialOpen(true)}
          />
        )}

        {/* ========================================================= */}
        {/* ÉCRAN SPÉCIAL : DOJO DES TABLES DE MULTIPLICATION (PRIMAIRE) */}
        {/* ========================================================= */}
        {appScreen === 'multiplication_hub' && isPrimaryLevel(level) && (
          <MultiplicationSpecialHub
            level={level}
            onStartTraining={startMultiplicationWorkshop}
            onBack={() => setAppScreen('home')}
          />
        )}

        {/* ========================================================= */}
        {/* ÉCRAN PRÉPARATION : SALLE D'EXAMEN BREVET BLANC (40 Q)     */}
        {/* ========================================================= */}
        {appScreen === 'brevet_blanc_intro' && level === '3EME' && (
          <BrevetBlancIntro
            onStartExam={startBrevetBlancExam}
            onBack={() => setAppScreen('home')}
          />
        )}

        {/* ========================================================= */}
        {/* ÉCRAN 2 : EN JEU (Question Active — Plein Confort 100%)    */}
        {/* ========================================================= */}
        {appScreen === 'playing' && showMicroBreak && (
          <div className="max-w-xl mx-auto w-full bg-white rounded-3xl border-2 border-amber-200 shadow-xl p-6 sm:p-10 flex flex-col items-center text-center gap-6 animate-fade-in">
            <FoxMascot
              level={level}
              mood="encouraging"
              accessory={currentAccessory}
              size="lg"
              showSpeechBubble={false}
            />
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs uppercase tracking-wide">
                🌿 Petite pause respiration
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                Tu as déjà fourni un bel effort, on fait une pause de quelques secondes ?
              </h3>
              <p className="text-sm sm:text-base text-slate-600">
                Prends le temps de souffler. Tu peux reprendre à ton rythme ou t&apos;arrêter ici en gardant tous tes progrès !
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full pt-1">
              <button
                type="button"
                onClick={() => {
                  setConsecutiveErrors(0);
                  setShowMicroBreak(false);
                }}
                className="w-full sm:w-1/2 min-h-[52px] py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-sm sm:text-base shadow-md transition-all"
              >
                Je reprends tranquillement
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMicroBreak(false);
                  finishSeries();
                }}
                className="w-full sm:w-1/2 min-h-[52px] py-3.5 px-4 rounded-2xl border-2 border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 text-slate-800 font-extrabold text-sm sm:text-base transition-colors"
              >
                Terminer ici et sauvegarder mes progrès
              </button>
            </div>
          </div>
        )}

        {appScreen === 'playing' && !showMicroBreak && currentQuestion && (
          <div className="flex flex-col gap-5 animate-fade-in max-w-5xl mx-auto w-full">
            {/* BARRE DE PROGRESSION DE LA SÉRIE */}
            <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-slate-600">
                <span className="flex items-center gap-2">
                  {sessionMode === 'post_game_catchup' ? (
                    <span className="bg-purple-100 text-purple-900 px-3 py-1 rounded-lg">
                      ⭐ Rattrapage fin de session : {currentIndex + 1} / {questions.length} ({formatDeltaDuration(screenRules.catchupMinutesPerCorrect)} / bonne réponse, 1 seul essai)
                    </span>
                  ) : sessionMode === 'redemption' ? (
                    <span className="bg-rose-100 text-rose-900 px-3 py-1 rounded-lg">
                      ⚡ Rattrapage Super-Renard : {currentIndex + 1} / {questions.length} ({formatDeltaDuration(screenRules.catchupMinutesPerCorrect)} / bonne réponse, 1 seul essai)
                    </span>
                  ) : sessionMode === 'weekly_words' ? (
                    <span className="bg-indigo-100 text-indigo-900 px-3 py-1 rounded-lg">
                      📝 Dictée des Mots de la semaine : {currentIndex + 1} / {questions.length}
                    </span>
                  ) : sessionMode === 'multiplication_special' ? (
                    <span className="bg-orange-100 text-orange-950 px-3 py-1 rounded-lg">
                      ✖️ Dojo des Tables ({level}) : {currentIndex + 1} / {questions.length}
                    </span>
                  ) : sessionMode === 'memo_flash' ? (
                    <span className="bg-emerald-100 text-emerald-950 px-3 py-1 rounded-lg flex items-center gap-1.5 flex-wrap">
                      <Zap className="w-3.5 h-3.5 text-emerald-700" />
                      <span>
                        Mini-test Flash CM1 ({activeFlashSheet?.title || 'Fiche Mémo'}) : {currentIndex + 1} / {questions.length}
                      </span>
                    </span>
                  ) : sessionMode === 'brevet_blanc' ? (
                    <span className="bg-indigo-100 text-indigo-950 px-3 py-1 rounded-lg flex items-center gap-2 flex-wrap">
                      <span>
                        🎓 Brevet Blanc —{' '}
                        {getBrevetSpecForCategory(currentQuestion.category)?.shortName || 'Épreuve'}{' '}
                        (Coeff. {getBrevetSpecForCategory(currentQuestion.category)?.coefficient ?? 1})
                      </span>
                      <span className="text-indigo-700">• Question {currentIndex + 1} / {questions.length}</span>
                    </span>
                  ) : isRemediationPhase ? (
                    <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg">
                      🔁 Tour de rattrapage (1 seul essai) : {currentIndex + 1} / {failedQuestionsQueue.length}
                    </span>
                  ) : (
                    <span>
                      Question {currentIndex + 1} sur {questions.length}
                    </span>
                  )}
                </span>

                <span className="text-orange-600 font-bold flex items-center gap-3">
                  {sessionMode === 'brevet_blanc' && (
                    <span className="text-slate-500 font-extrabold flex items-center gap-1 text-xs">
                      <Clock className="w-3.5 h-3.5" />
                      {Math.floor(brevetElapsedSeconds / 60)}:
                      {String(brevetElapsedSeconds % 60).padStart(2, '0')}
                    </span>
                  )}
                  <span>
                    {initialSuccessCount} réussie{initialSuccessCount > 1 ? 's' : ''} du 1er coup
                  </span>
                </span>
              </div>

              {/* FRISES DES 6 ÉPREUVES EN MODE BREVET BLANC */}
              {sessionMode === 'brevet_blanc' && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {BREVET_EXAM_SPECS.map((spec) => {
                    const isCurrentPole = currentQuestion.category === spec.category;
                    const firstIdx = questions.findIndex((q) => q.category === spec.category);
                    const isPassedPole = firstIdx >= 0 && firstIdx < currentIndex && !isCurrentPole;
                    return (
                      <span
                        key={spec.category}
                        className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg border transition-all ${
                          isCurrentPole
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                            : isPassedPole
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-50 text-slate-400 border-slate-200'
                        }`}
                      >
                        {spec.order}. {spec.shortName} ({spec.brevetBlancQuota40})
                      </span>
                    );
                  })}
                </div>
              )}

              {/* JAUGE DE PROGRESSION */}
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    sessionMode === 'brevet_blanc'
                      ? 'bg-indigo-600'
                      : sessionMode === 'post_game_catchup'
                      ? 'bg-purple-600'
                      : isRemediationPhase
                      ? 'bg-amber-500'
                      : 'bg-orange-500'
                  }`}
                  style={{
                    width: isRemediationPhase
                      ? `${((currentIndex + 1) / failedQuestionsQueue.length) * 100}%`
                      : `${((currentIndex + 1) / questions.length) * 100}%`,
                  }}
                ></div>
              </div>
            </div>

            {/* CADRE CENTRAL DE LA QUESTION PLEIN-CONFORT (100% LARGEUR SUR TABLETTE & DESKTOP) */}
            {(() => {
              const optionMinHeight =
                appTheme === 'primaire-c2'
                  ? 'min-h-[56px]'
                  : appTheme === 'primaire-c3'
                  ? 'min-h-[48px]'
                  : 'min-h-[44px]';

              const isBrevetBlanc = sessionMode === 'brevet_blanc';
              const canShowMathToolbox =
                dysConfig.mathToolboxEnabled &&
                !isBrevetBlanc &&
                MATH_TOOLBOX_CATEGORIES.has(currentQuestion.category);
              const isMcq =
                currentQuestion.type === 'multiple_choice' ||
                currentQuestion.type === 'geometry_identification';
              const displayedMcqOptions = isMcq
                ? getDisplayedMcqOptions(
                    currentQuestion,
                    dysConfig.reducedDistractors,
                    isBrevetBlanc
                  )
                : [];
              const hintCheck = !isBrevetBlanc
                ? detectFoxTipSpoiler(currentQuestion)
                : { isSpoiler: false };
              const safePreAnswerHint =
                !isBrevetBlanc && currentQuestion.foxTip
                  ? hintCheck.isSpoiler
                    ? hintCheck.safeFallbackHint
                    : currentQuestion.foxTip
                  : undefined;
              const canOfferFoxTip = !isBrevetBlanc && Boolean(safePreAnswerHint);
              const canEliminateDistractor =
                !isBrevetBlanc &&
                isMcq &&
                displayedMcqOptions.length >= 4 &&
                !eliminatedOption;

              const handleEliminateOneDistractor = () => {
                const distractors = displayedMcqOptions.filter(
                  (opt) => opt !== currentQuestion.correctAnswer
                );
                if (distractors.length === 0) return;
                const picked = distractors[Math.floor(Math.random() * distractors.length)];
                setEliminatedOption(picked);
                setUsedHint(true);
              };

              const handleHintClick = () => {
                if (!hintRevealed && canOfferFoxTip) {
                  setHintRevealed(true);
                  setUsedHint(true);
                } else if (canEliminateDistractor) {
                  handleEliminateOneDistractor();
                }
              };

              const showHintButton =
                !isBrevetBlanc &&
                !isAnswering &&
                ((!hintRevealed && (canOfferFoxTip || canEliminateDistractor)) ||
                  (hintRevealed && canEliminateDistractor));

              const shouldHighlightHint =
                !isBrevetBlanc &&
                !isRemediationPhase &&
                consecutiveErrors >= 2 &&
                showHintButton &&
                !hintRevealed;

              const questionCard = (
                <div
                  className={`w-full bg-white p-5 sm:p-8 shadow-sm flex flex-col gap-5 sm:gap-6 ${
                    currentQuestion.isBridgeChallenge
                      ? 'rounded-3xl border-2 border-violet-300 ring-2 ring-violet-100'
                      : isCollegeLevel(level)
                      ? 'rounded-2xl border border-slate-200'
                      : 'rounded-3xl border-2 border-slate-200'
                  }`}
                >
                {/* BARRE DISCRÈTE DÉFI CHRONO (OPT-IN, NON PUNITIVE) */}
                {isChronoActiveForSession && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                      {chronoExpired ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                          <span>🌿 Prends ton temps</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900">
                          <Zap className="w-3.5 h-3.5 text-amber-500" />
                          <span>
                            Défi Chrono · {Math.ceil(chronoRemainingMs / 1000)} s
                            {chronoPaused ? ' (⏸ pause)' : ''}
                          </span>
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-slate-400">
                        {chronoExpired
                          ? 'Aucun malus — réponds sereinement'
                          : '+1 ⭐ ⚡ si juste dans le temps'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          chronoExpired
                            ? 'bg-emerald-300'
                            : chronoRemainingMs <= 5000
                            ? 'bg-amber-500'
                            : 'bg-sky-500'
                        }`}
                        style={{
                          width: chronoExpired
                            ? '100%'
                            : `${Math.max(
                                0,
                                Math.min(100, (chronoRemainingMs / (chronoTotalSec * 1000)) * 100)
                              )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* BADGE DÉFI PASSERELLE (N+1) */}
                {currentQuestion.isBridgeChallenge && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm">
                    <span className="font-black text-xs sm:text-sm tracking-wide flex items-center gap-2">
                      <span>🚀 Défi Passerelle (niveau {LEVEL_CURRICULUM_META[currentQuestion.level].label})</span>
                    </span>
                    <span className="text-[11px] sm:text-xs font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full">
                      0 malus • +2 ⭐ bonus
                    </span>
                  </div>
                )}

                {/* ÉNONCÉ, MINI-AVATAR COLLÈGE (SI COLLÈGE) & BOUTON AUDIO */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {isCollegeLevel(level) && (
                      <div
                        className="w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0 overflow-hidden rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center [&>div]:scale-[0.54] sm:[&>div]:scale-[0.6]"
                        title={foxCustomMessage || 'Coach Collège'}
                      >
                        <FoxMascot
                          level={level}
                          mood={foxMood}
                          accessory={currentAccessory}
                          customMessage={foxCustomMessage}
                          size="sm"
                          showSpeechBubble={false}
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs font-black uppercase tracking-widest ${
                            isCollegeLevel(level) ? 'text-indigo-700' : 'text-orange-600'
                          }`}
                        >
                          {getCategoryDisplayForLevel(currentQuestion.category, currentQuestion.level)?.label ||
                            CATEGORY_LABELS[currentQuestion.category]?.label ||
                            'Exercice'}
                        </span>
                        {!currentQuestion.isBridgeChallenge && currentQuestion.level !== level && (
                          <span className="text-[10px] font-extrabold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full uppercase">
                            Révision {LEVEL_CURRICULUM_META[currentQuestion.level].label}
                          </span>
                        )}
                        {currentQuestion.isConfidenceBooster && (
                          <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase">
                            ✨ Remise en confiance
                          </span>
                        )}
                        {currentQuestion.difficultyTier === 'challenge' && (
                          <span className="text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full uppercase">
                            ⚡ Défi
                          </span>
                        )}
                        {currentQuestion.difficultyTier === 'expert' && (
                          <span className="text-[10px] font-extrabold bg-rose-100 text-rose-900 border border-rose-200 px-2 py-0.5 rounded-full uppercase">
                            🔥 Expert
                          </span>
                        )}
                      </div>
                      <h3
                        className={`dys-reading-prompt text-lg sm:text-2xl font-black text-slate-900 mt-1 leading-snug whitespace-pre-line ${
                          dysConfig.readingRuler ? 'dys-reading-ruler' : ''
                        }`}
                      >
                        {currentQuestion.prompt}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                    {canShowMathToolbox && (
                      <button
                        type="button"
                        onClick={() => setIsMathToolboxOpen((prev) => !prev)}
                        className={`min-h-[44px] px-3 sm:px-3.5 py-2 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition-all active:scale-95 shadow-sm border ${
                          isMathToolboxOpen
                            ? 'bg-sky-600 text-white border-sky-700'
                            : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-900'
                        }`}
                        title="Ouvrir la boîte à outils maths (aucun malus)"
                      >
                        <span>Boîte à outils 🧮</span>
                      </button>
                    )}

                    {showHintButton && (
                      <button
                        type="button"
                        onClick={handleHintClick}
                        className={`min-h-[44px] px-3 sm:px-4 py-2 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition-all active:scale-95 shadow-sm ${
                          shouldHighlightHint
                            ? `bg-amber-200 hover:bg-amber-300 border-2 border-amber-500 text-amber-950 ring-4 ring-amber-200/80 ${
                                dysConfig.zenAnimations ? '' : 'animate-pulse'
                              }`
                            : 'bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900'
                        }`}
                        title={
                          hintRevealed
                            ? 'Griser 1 mauvais choix'
                            : 'Afficher un coup de pouce'
                        }
                      >
                        <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0" />
                        <span>
                          {hintRevealed && canEliminateDistractor
                            ? 'Éliminer 1 mauvais choix'
                            : 'Indice 💡'}
                        </span>
                      </button>
                    )}

                    <button
                      onClick={handleSpeakQuestion}
                      className={`p-3 rounded-2xl shadow-sm transition-transform active:scale-95 flex-shrink-0 ${
                        isCollegeLevel(level)
                          ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700'
                          : 'bg-orange-100 hover:bg-orange-200 text-orange-700'
                      }`}
                      title="Écouter la consigne"
                    >
                      <Volume2 className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* INVITATION BIENVEILLANTE À UTILISER L'INDICE APRÈS 2 ERREURS CONSÉCUTIVES */}
                {shouldHighlightHint && (
                  <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      <span>Prends un petit coup de pouce si tu hésites !</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleHintClick}
                      className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs flex-shrink-0 transition-colors"
                    >
                      Voir l&apos;indice
                    </button>
                  </div>
                )}

                {/* ENCADRÉ D'ASTUCE (ÉTAYAGE AVANT L'ÉCHEC — FILTRÉ ANTI-SPOILER) */}
                {hintRevealed && safePreAnswerHint && !isBrevetBlanc && (
                  <div className="px-4 py-3 rounded-2xl bg-amber-50/90 border-2 border-amber-200 text-amber-950 flex items-start gap-2.5 animate-fade-in">
                    <Lightbulb className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm sm:text-base leading-snug">
                      <span className="font-black mr-1.5">
                        {isCollegeLevel(level) ? 'Coup de pouce :' : 'Astuce de Kitsune :'}
                      </span>
                      <span className="font-semibold">{safePreAnswerHint}</span>
                    </div>
                  </div>
                )}

                {/* RETOUR BIENVEILLANT (COUP DE POUCE / TOLÉRANCE ACCENTS) */}
                {softFeedbackMessage && (
                  <div className="px-4 py-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 font-extrabold text-sm sm:text-base flex items-center gap-2.5 animate-fade-in">
                    <Sparkles className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>{softFeedbackMessage}</span>
                  </div>
                )}

                {/* ZONE D'INTERACTION SELON LE TYPE D'EXERCICE */}
                <div className="pt-2">
                  {currentQuestion.type === 'multiple_choice' && (
                    <div className="flex flex-col gap-4">
                      {currentQuestion.clockPayload && (
                        <InteractiveClock
                          payload={currentQuestion.clockPayload}
                          onAnswerSubmit={() => {}}
                          disabled={true}
                        />
                      )}
                      {currentQuestion.geometryPayload && (
                        <GeometryFigure payload={currentQuestion.geometryPayload} />
                      )}
                      {currentQuestion.conversionPayload && (
                        <ConversionTable payload={currentQuestion.conversionPayload} />
                      )}
                      {currentQuestion.europeMapPayload && (
                        <EuropeMap payload={currentQuestion.europeMapPayload} disabled={true} />
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                        {displayedMcqOptions.map((opt, idx) => {
                          const isSelected = selectedAnswer === opt;
                          const isEliminated = eliminatedOption === opt;
                          let btnStyle = isEliminated
                            ? 'bg-slate-100 border-2 border-slate-200 text-slate-400 line-through opacity-45'
                            : 'bg-slate-50 hover:bg-orange-50 border-2 border-slate-200 hover:border-orange-400 text-slate-800';

                          if (isSelected) {
                            if (opt === currentQuestion.correctAnswer) {
                              btnStyle =
                                'bg-emerald-100 border-2 border-emerald-500 text-emerald-950 shadow-md ring-2 ring-emerald-300';
                            } else {
                              btnStyle =
                                'bg-red-100 border-2 border-red-500 text-red-950 shadow-md ring-2 ring-red-300';
                            }
                          }

                          if (dysConfig.readOptionsAloud) {
                            return (
                              <div
                                key={`${currentQuestion.id}_${attemptKey}_mc_${idx}_${opt}`}
                                className="flex items-stretch gap-2"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleAnswer(opt)}
                                  disabled={isAnswering || isEliminated}
                                  className={`${btnStyle} ${optionMinHeight} dys-reading-option flex-1 active:scale-95 font-extrabold text-base sm:text-xl p-3.5 sm:p-5 rounded-2xl shadow-sm transition-all text-center flex items-center justify-center outline-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed`}
                                >
                                  {opt}
                                </button>
                                <button
                                  type="button"
                                  disabled={isEliminated}
                                  onClick={() => speakText(opt, undefined, dysConfig.speechRate)}
                                  aria-label={`Écouter le choix : ${opt}`}
                                  title="Écouter ce choix"
                                  className="min-w-[48px] px-3 rounded-2xl border-2 border-indigo-200 bg-indigo-50 hover:bg-indigo-100 active:scale-95 text-indigo-700 flex items-center justify-center transition-all flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <Volume2 className="w-5 h-5" />
                                </button>
                              </div>
                            );
                          }

                          return (
                            <button
                              key={`${currentQuestion.id}_${attemptKey}_mc_${idx}_${opt}`}
                              onClick={() => handleAnswer(opt)}
                              disabled={isAnswering || isEliminated}
                              className={`${btnStyle} ${optionMinHeight} dys-reading-option active:scale-95 font-extrabold text-base sm:text-xl p-3.5 sm:p-5 rounded-2xl shadow-sm transition-all text-center flex items-center justify-center outline-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {currentQuestion.type === 'interactive_clock' && currentQuestion.clockPayload && (
                    <InteractiveClock
                      key={`${currentQuestion.id}_${attemptKey}`}
                      payload={currentQuestion.clockPayload}
                      onAnswerSubmit={handleAnswer}
                    />
                  )}

                  {currentQuestion.type === 'clic_mots_grammaire' && currentQuestion.grammarWords && (
                    <GrammarAnalyzer
                      key={`${currentQuestion.id}_${attemptKey}`}
                      words={currentQuestion.grammarWords}
                      onAnswerSubmit={handleAnswer}
                    />
                  )}

                  {currentQuestion.type === 'reorder_sentence' && currentQuestion.options && (
                    <SentenceReorder
                      key={`${currentQuestion.id}_${attemptKey}`}
                      words={currentQuestion.options}
                      onAnswerSubmit={handleAnswer}
                    />
                  )}

                  {currentQuestion.type === 'interactive_timeline' && currentQuestion.timelinePayload && (
                    <HistoryTimeline
                      key={`${currentQuestion.id}_${attemptKey}`}
                      payload={currentQuestion.timelinePayload}
                      verticalLayout={dysConfig.verticalTimeline}
                      onAnswerSubmit={handleAnswer}
                    />
                  )}

                  {currentQuestion.type === 'europe_map' && currentQuestion.europeMapPayload && (
                    <EuropeMap
                      key={`${currentQuestion.id}_${attemptKey}`}
                      payload={currentQuestion.europeMapPayload}
                      onAnswerSubmit={handleAnswer}
                    />
                  )}

                  {currentQuestion.type === 'dictation_input' && currentQuestion.dictationPayload && (
                    <DictationExercise
                      key={`${currentQuestion.id}_${attemptKey}`}
                      payload={currentQuestion.dictationPayload}
                      allowHint={!isBrevetBlanc}
                      onUseHint={() => setUsedHint(true)}
                      accentReminder={dictationAccentReminder}
                      onAnswerSubmit={handleAnswer}
                    />
                  )}

                  {currentQuestion.type === 'multiplication_challenge' &&
                    currentQuestion.multiplicationPayload && (
                      <MultiplicationExercise
                        key={`${currentQuestion.id}_${attemptKey}`}
                        payload={currentQuestion.multiplicationPayload}
                        onAnswerSubmit={handleAnswer}
                      />
                    )}

                  {currentQuestion.type === 'numeric_input' && (
                    <div className="flex flex-col gap-4">
                      {currentQuestion.geometryPayload && (
                        <GeometryFigure payload={currentQuestion.geometryPayload} />
                      )}
                      {currentQuestion.conversionPayload && (
                        <ConversionTable payload={currentQuestion.conversionPayload} />
                      )}
                      <NumericInputExercise
                        key={`${currentQuestion.id}_${attemptKey}`}
                        numericUnit={currentQuestion.numericUnit}
                        allowDecimal={currentQuestion.allowDecimal !== false}
                        allowNegative={currentQuestion.allowNegative === true}
                        disabled={isAnswering}
                        isCollege={isCollegeLevel(level)}
                        onAnswerSubmit={handleAnswer}
                      />
                    </div>
                  )}

                  {currentQuestion.type === 'geometry_identification' && currentQuestion.geometryPayload && (
                    <div className="flex flex-col gap-4">
                      <GeometryFigure payload={currentQuestion.geometryPayload} />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                        {displayedMcqOptions.map((opt, idx) => {
                          const isSelected = selectedAnswer === opt;
                          const isEliminated = eliminatedOption === opt;
                          let btnStyle = isEliminated
                            ? 'bg-slate-100 border-2 border-slate-200 text-slate-400 line-through opacity-45'
                            : 'bg-slate-50 hover:bg-orange-50 border-2 border-slate-200 hover:border-orange-400 text-slate-800';

                          if (isSelected) {
                            if (opt === currentQuestion.correctAnswer) {
                              btnStyle =
                                'bg-emerald-100 border-2 border-emerald-500 text-emerald-950 shadow-md ring-2 ring-emerald-300';
                            } else {
                              btnStyle =
                                'bg-red-100 border-2 border-red-500 text-red-950 shadow-md ring-2 ring-red-300';
                            }
                          }

                          if (dysConfig.readOptionsAloud) {
                            return (
                              <div
                                key={`${currentQuestion.id}_${attemptKey}_geom_${idx}_${opt}`}
                                className="flex items-stretch gap-2"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleAnswer(opt)}
                                  disabled={isAnswering || isEliminated}
                                  className={`${btnStyle} ${optionMinHeight} dys-reading-option flex-1 active:scale-95 font-extrabold text-base sm:text-lg p-3.5 sm:p-4 rounded-2xl shadow-sm transition-all text-center flex items-center justify-center outline-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed`}
                                >
                                  {opt}
                                </button>
                                <button
                                  type="button"
                                  disabled={isEliminated}
                                  onClick={() => speakText(opt, undefined, dysConfig.speechRate)}
                                  aria-label={`Écouter le choix : ${opt}`}
                                  title="Écouter ce choix"
                                  className="min-w-[48px] px-3 rounded-2xl border-2 border-indigo-200 bg-indigo-50 hover:bg-indigo-100 active:scale-95 text-indigo-700 flex items-center justify-center transition-all flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <Volume2 className="w-5 h-5" />
                                </button>
                              </div>
                            );
                          }

                          return (
                            <button
                              key={`${currentQuestion.id}_${attemptKey}_geom_${idx}_${opt}`}
                              onClick={() => handleAnswer(opt)}
                              disabled={isAnswering || isEliminated}
                              className={`${btnStyle} ${optionMinHeight} dys-reading-option active:scale-95 font-extrabold text-base sm:text-lg p-3.5 sm:p-4 rounded-2xl shadow-sm transition-all text-center flex items-center justify-center outline-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* BOÎTE À OUTILS DYSCALCULIE (NON PÉNALISÉE, NE MASQUE PAS L'ÉNONCÉ) */}
                {canShowMathToolbox && isMathToolboxOpen && (
                  <MathToolbox onClose={() => setIsMathToolboxOpen(false)} />
                )}
              </div>
              );

              if (!isCollegeLevel(level)) {
                return (
                  <KitsunePeekStage
                    mode="playing"
                    dailyState={kitsuneDaily}
                    celebration={kitsuneCelebration}
                    muted={!autoSpeech}
                    isRedemption={sessionMode === 'redemption'}
                  >
                    {questionCard}
                  </KitsunePeekStage>
                );
              }

              return questionCard;
            })()}
          </div>
        )}

        {/* ========================================================= */}
        {/* ÉCRAN 3 : BOUCLE DE REMÉDIATION OBLIGATOIRE (RÈGLE & ASTUCE) */}
        {/* ========================================================= */}
        {appScreen === 'remediation' && remediationData && (
          <RemediationView
            level={level}
            question={remediationData.question}
            userAnswer={remediationData.userAnswer}
            wasRepeatedCm1Lacune={remediationData.wasRepeatedCm1Lacune}
            isBrevetBlanc={sessionMode === 'brevet_blanc'}
            difficultyTier={dysConfig.difficultyTier}
            reducedDistractors={dysConfig.reducedDistractors}
            zenAnimations={dysConfig.zenAnimations}
            showDictationDiff={dysConfig.showDictationDiff}
            kitsuneDaily={kitsuneDaily}
            autoSpeech={autoSpeech}
            isRedemption={sessionMode === 'redemption'}
            onSpeakRemediation={speakRemediation}
            onOpenCm1SheetModal={(sheet) =>
              setModalLessonSheet({ sheet, allowFlashQuiz: false })
            }
            onMiniCheckSuccess={() => {
              setStarsEarned((prev) => {
                const next = prev + 1;
                setProfileItem('stars_earned', String(next), activeProfile?.id);
                return next;
              });
            }}
            onContinue={() => {
              stopSpeech();
              setAppScreen('playing');
              goToNextQuestion();
            }}
          />
        )}

        {/* ========================================================= */}
        {/* ÉCRAN 4 : BILAN DE FIN DE SÉRIE STANDARD                   */}
        {/* ========================================================= */}
        {appScreen === 'summary' && (() => {
          const summaryTotal = summaryMetrics?.answeredCount ?? questions.length;
          const isHighScore = initialSuccessCount >= Math.ceil(summaryTotal * 0.8);
          const relativeDeltaPts = summaryMetrics?.deltaPts ?? null;
          const isRelativeProgressWin =
            sessionMode !== 'redemption' &&
            relativeDeltaPts !== null &&
            relativeDeltaPts >= 3;
          const showMicroVictories =
            lacunesReviewedCount > 0 ||
            lacunesUnlockedCount > 0 ||
            hintedSuccessCount > 0 ||
            chronoLightningCount > 0;

          return (
          <div className="max-w-2xl mx-auto w-full bg-white rounded-3xl border-2 border-slate-200 shadow-xl p-6 sm:p-10 flex flex-col items-center text-center gap-6 animate-scale-up">
            <FoxMascot
              level={level}
              mood={
                sessionMode === 'redemption'
                  ? initialSuccessCount > 0
                    ? 'victory'
                    : 'encouraging'
                  : isHighScore || isRelativeProgressWin
                  ? 'victory'
                  : 'encouraging'
              }
              accessory={currentAccessory}
              size="lg"
              showSpeechBubble={true}
            />

            <div>
              <h3 className="text-3xl font-black text-slate-900">
                {sessionMode === 'redemption'
                  ? initialSuccessCount > 0
                    ? '🎉 Rattrapage réussi !'
                    : '👏 Bien essayé !'
                  : sessionMode === 'memo_flash'
                  ? initialSuccessCount === summaryTotal
                    ? '⚡ Fiche Mémo maîtrisée !'
                    : '📖 Bon entraînement sur la fiche !'
                  : isHighScore
                  ? level === '3EME'
                    ? '🎉 Excellente session Brevet !'
                    : isCollegeLevel(level)
                    ? `🎉 Excellente session ${LEVEL_CURRICULUM_META[level].label} !`
                    : '🎉 Félicitations !'
                  : isRelativeProgressWin
                  ? '🌟 Super progrès aujourd’hui !'
                  : '👏 Belle persévérance !'}
              </h3>
              <p className="text-slate-600 mt-1">
                {sessionMode === 'redemption'
                  ? 'Tu as terminé tes 2 questions de rattrapage !'
                  : sessionMode === 'memo_flash'
                  ? `Mini-test flash terminé sur « ${activeFlashSheet?.title || 'Fiche Mémo CM1'} » !`
                  : isRelativeProgressWin && !isHighScore
                  ? `Tu as fait mieux que tes dernières séances sur ${summaryTotal} question${summaryTotal > 1 ? 's' : ''} — continue sur cette lancée !`
                  : `Tu as terminé ta série de ${summaryTotal} question${summaryTotal > 1 ? 's' : ''} !`}
              </p>

              {/* BADGE PROGRÈS RELATIF (+X PTS PAR RAPPORT À LA MOYENNE RÉCENTE) */}
              {isRelativeProgressWin && summaryMetrics && summaryMetrics.previousAvgPct !== null && (
                <div className="mt-3 inline-flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 px-4 py-2 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-950 font-black text-sm shadow-sm">
                  <span>📈 +{relativeDeltaPts} pts par rapport à ta moyenne !</span>
                  <span className="text-xs font-bold text-emerald-800">
                    ({summaryMetrics.previousAvgPct} % → {summaryMetrics.currentPct} %)
                  </span>
                </div>
              )}
            </div>

            {/* CARTES DE STATISTIQUES */}
            <div className="grid grid-cols-2 gap-4 w-full">
              <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-2xl flex flex-col items-center">
                <span className="text-xs font-bold text-orange-700 uppercase">Score du 1er coup</span>
                <span className="text-3xl font-black text-orange-950 mt-1">
                  {initialSuccessCount} / {summaryTotal}
                </span>
                <span className="text-xs text-orange-600 mt-1">
                  {isHighScore
                    ? '⭐⭐⭐ Maîtrise'
                    : isRelativeProgressWin
                    ? '⭐⭐⭐ En nette progression !'
                    : '⭐⭐ En progrès'}
                </span>
              </div>

              <div
                className={`p-4 border-2 rounded-2xl flex flex-col items-center ${
                  !screenTimeConfig.screenTimeEnabled ||
                  appMode === 'training' ||
                  (!isOfficialScoringSession && sessionMode !== 'redemption') ||
                  sessionMode === 'weekly_words' ||
                  sessionMode === 'multiplication_special' ||
                  sessionMode === 'memo_flash'
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-blue-50 border-blue-200'
                }`}
              >
                <span className="text-xs font-bold uppercase text-slate-700">
                  {!screenTimeConfig.screenTimeEnabled ||
                  appMode === 'training' ||
                  (!isOfficialScoringSession && sessionMode !== 'redemption') ||
                  sessionMode === 'weekly_words' ||
                  sessionMode === 'multiplication_special' ||
                  sessionMode === 'memo_flash'
                    ? 'Étoiles cumulées'
                    : "Temps d'écran"}
                </span>
                <span className="text-3xl font-black mt-1 text-slate-900">
                  {!screenTimeConfig.screenTimeEnabled ||
                  appMode === 'training' ||
                  (!isOfficialScoringSession && sessionMode !== 'redemption') ||
                  sessionMode === 'weekly_words' ||
                  sessionMode === 'multiplication_special' ||
                  sessionMode === 'memo_flash'
                    ? `${starsEarned} ⭐`
                    : formatMinutes(ps5State.minutes)}
                </span>
                <span className="text-xs mt-1 text-slate-500">
                  {!screenTimeConfig.screenTimeEnabled
                    ? 'Apprentissage & Assiduité'
                    : appMode === 'training' ||
                      sessionMode === 'weekly_words' ||
                      sessionMode === 'multiplication_special' ||
                      sessionMode === 'memo_flash'
                    ? 'Entraînement sans malus'
                    : !isOfficialScoringSession && sessionMode !== 'redemption'
                    ? 'Entraînement bonus (temps acquis protégé)'
                    : "Débloqué pour aujourd'hui"}
                </span>
              </div>
            </div>

            {/* MICRO-VICTOIRES CONCRÈTES DE LA SÉANCE */}
            {showMicroVictories && (
              <div className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm font-extrabold text-slate-700">
                {lacunesReviewedCount > 0 && (
                  <span className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900">
                    🎯 {lacunesReviewedCount} lacune{lacunesReviewedCount > 1 ? 's' : ''} révisée{lacunesReviewedCount > 1 ? 's' : ''}
                    {lacunesUnlockedCount > 0
                      ? ` (${lacunesUnlockedCount} débloquée${lacunesUnlockedCount > 1 ? 's' : ''} !)`
                      : ''}
                  </span>
                )}
                {hintedSuccessCount > 0 && (
                  <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                    💡 {hintedSuccessCount} réussite{hintedSuccessCount > 1 ? 's' : ''} avec coup de pouce
                  </span>
                )}
                {chronoLightningCount > 0 && (
                  <span className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900">
                    ⚡ {chronoLightningCount} réponse{chronoLightningCount > 1 ? 's' : ''} éclair{chronoLightningCount > 1 ? 's' : ''} (+{chronoLightningCount} ⭐)
                  </span>
                )}
              </div>
            )}

            {/* BOUTON SPÉCIAL LANCER LA SESSION TEMPS D'ÉCRAN (UNIQUEMENT SI CONTRAT ACTIF ET MODE ÉVALUATION) */}
            {screenTimeConfig.screenTimeEnabled &&
              appMode === 'evaluation' &&
              sessionMode !== 'weekly_words' &&
              sessionMode !== 'multiplication_special' &&
              sessionMode !== 'memo_flash' &&
              ps5State.minutes > 0 && (
                <button
                  onClick={() => handleStartPlayStationSession(ps5State.minutes)}
                  className={`w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-black text-lg py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 ${
                    dysConfig.zenAnimations ? '' : 'animate-pulse-glow'
                  }`}
                >
                  <Play className="w-6 h-6 fill-white" />
                  <span>Démarrer mon temps d&apos;écran ({formatMinutes(ps5State.minutes)})</span>
                </button>
              )}

            {/* RACCOURCI FICHES MÉMO / MÉTHODE TOUS NIVEAUX */}
            <button
              type="button"
              onClick={() => {
                if (sessionMode === 'memo_flash' && activeFlashSheet) {
                  setModalLessonSheet({ sheet: activeFlashSheet, allowFlashQuiz: true });
                } else {
                  setIsCm1LibraryOpen(true);
                }
              }}
              className="w-full py-3 px-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-200 text-indigo-900 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>
                {sessionMode === 'memo_flash' && activeFlashSheet
                  ? `Relire la fiche « ${activeFlashSheet.title} »`
                  : recommendedCm1Entries.length > 0
                  ? `Consulter mes ${recommendedCm1Entries.length} ${
                      isCollegeLevel(level) ? 'Fiche' : 'Fiche'
                    }${recommendedCm1Entries.length > 1 ? 's' : ''} ${
                      isCollegeLevel(level) ? 'Méthode' : 'Mémo'
                    } recommandée${recommendedCm1Entries.length > 1 ? 's' : ''}`
                  : isCollegeLevel(level)
                  ? `Ouvrir mes ${totalLevelLessonSheets} Fiches Méthode (${LEVEL_CURRICULUM_META[level].label})`
                  : `Ouvrir le classeur des ${totalLevelLessonSheets} Fiches Mémo (${LEVEL_CURRICULUM_META[level].label})`}
              </span>
            </button>

            {/* BOUTONS RETOUR / REJOUER */}
            <div className="flex flex-col sm:flex-row gap-4 w-full pt-2">
              <button
                onClick={() =>
                  setAppScreen(
                    sessionMode === 'multiplication_special' ? 'multiplication_hub' : 'home'
                  )
                }
                className="w-full sm:w-1/2 py-3.5 rounded-2xl border-2 border-slate-300 hover:border-slate-400 text-slate-700 font-extrabold text-base transition-colors"
              >
                {sessionMode === 'multiplication_special'
                  ? 'Retour au Dojo des Tables ✖️'
                  : "Retour à l'Académie"}
              </button>
              <button
                onClick={() => {
                  if (sessionMode === 'weekly_words') {
                    startWeeklyWordsDictation();
                  } else if (sessionMode === 'multiplication_special') {
                    startMultiplicationWorkshop(
                      lastMultConfig.tables,
                      lastMultConfig.count,
                      lastMultConfig.focusMode
                    );
                  } else if (sessionMode === 'memo_flash' && activeFlashSheet) {
                    startCm1FlashQuiz(activeFlashSheet);
                  } else {
                    startSeries(
                      sessionMode === 'post_game_catchup' ||
                        sessionMode === 'brevet_blanc' ||
                        sessionMode === 'memo_flash'
                        ? 'mixed'
                        : sessionMode,
                      activeCategory,
                      undefined,
                      sessionMode === 'targeted' ? activeCompetenceCode : undefined
                    );
                  }
                }}
                className="w-full sm:w-1/2 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-base shadow-lg transition-all"
              >
                {sessionMode === 'weekly_words'
                  ? 'Refaire les mots de la semaine 🎧'
                  : sessionMode === 'multiplication_special'
                  ? 'Nouveaux exercices de ces tables ✖️'
                  : sessionMode === 'memo_flash'
                  ? 'Refaire 3 questions flash ⚡'
                  : 'Rejouer une série 🚀'}
              </button>
            </div>
          </div>
          );
        })()}

        {/* ========================================================= */}
        {/* ÉCRAN 4 BIS : RELEVÉ DE NOTES OFFICIEL BREVET BLANC (40 Q) */}
        {/* ========================================================= */}
        {appScreen === 'brevet_blanc_summary' && (
          <BrevetBlancSummary
            report={computeBrevetBlancReport(
              brevetCorrectByCat,
              questions.reduce<Partial<Record<QuestionCategory, number>>>((acc, q) => {
                acc[q.category] = (acc[q.category] || 0) + 1;
                return acc;
              }, {})
            )}
            durationSeconds={brevetElapsedSeconds}
            onRetakeExam={() => setAppScreen('brevet_blanc_intro')}
            onTrainCategory={(cat) => startSeries('targeted', cat)}
            onBackHome={() => setAppScreen('home')}
          />
        )}

        {/* ========================================================= */}
        {/* ÉCRAN 5 : BILAN DU RATTRAPAGE FIN DE SESSION               */}
        {/* ========================================================= */}
        {appScreen === 'post_game_summary' && (
          <div className="max-w-2xl mx-auto w-full bg-white rounded-3xl border-2 border-purple-200 shadow-xl p-6 sm:p-10 flex flex-col items-center text-center gap-6 animate-scale-up">
            <FoxMascot
              level={level}
              mood={initialSuccessCount > 0 ? 'victory' : 'encouraging'}
              size="lg"
              showSpeechBubble={true}
            />

            <div>
              <h3 className="text-3xl font-black text-slate-900">
                {initialSuccessCount > 0 ? '🎉 Bonus débloqué !' : 'Bilan du rattrapage'}
              </h3>
              <p className="text-slate-600 mt-1">
                Tu as répondu aux 2 questions de rattrapage (1 seule tentative par question).
              </p>
            </div>

            {/* CARTE DES MINUTES GAGNÉES */}
            <div className="p-6 bg-purple-50 border-2 border-purple-200 rounded-2xl flex flex-col items-center w-full">
              <span className="text-xs font-bold text-purple-700 uppercase">
                Temps d&apos;écran supplémentaire gagné
              </span>
              <span className="text-5xl font-black text-purple-900 mt-2">
                +{initialSuccessCount * screenRules.catchupMinutesPerCorrect} min
              </span>
              <span className="text-xs text-purple-600 mt-1">
                ({initialSuccessCount} bonne{initialSuccessCount > 1 ? 's' : ''} réponse{initialSuccessCount > 1 ? 's' : ''} sur {screenRules.catchupQuestionsCount})
              </span>
            </div>

            {/* RELANCE DU CHRONOMÈTRE SI BONUS > 0 */}
            {initialSuccessCount > 0 ? (
              <button
                onClick={() => handleStartPlayStationSession(initialSuccessCount * screenRules.catchupMinutesPerCorrect)}
                className={`w-full bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-black text-lg py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 ${
                  dysConfig.zenAnimations ? '' : 'animate-pulse-glow'
                }`}
              >
                <Play className="w-6 h-6 fill-white" />
                <span>Profiter de mes {formatDeltaDuration(initialSuccessCount * screenRules.catchupMinutesPerCorrect)} maintenant !</span>
              </button>
            ) : null}

            <button
              onClick={() => setAppScreen('home')}
              className="w-full py-3.5 rounded-2xl border-2 border-slate-300 text-slate-700 font-extrabold text-base hover:bg-slate-50 transition-colors"
            >
              Retour à l&apos;accueil
            </button>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* COMPTEUR DE TEMPS D'ÉCRAN PLEINE PAGE                      */}
      {/* ========================================================= */}
      {isTimerOpen && (
        <PlayStationTimer
          level={level}
          initialMinutes={timerDurationMinutes}
          initialDayMinutes={ps5State.initialDayMinutes ?? ps5State.minutes}
          postGameCatchupAttempted={ps5State.postGameCatchupAttempted}
          onLaunchPostGameCatchup={startPostGameCatchup}
          onClose={() => setIsTimerOpen(false)}
        />
      )}

      {/* ========================================================= */}
      {/* CLASSEUR & MODALE DES FICHES MÉMO / MÉTHODE (TOUS NIVEAUX) */}
      {/* ========================================================= */}
      {isCm1LibraryOpen && (
        <Cm1LessonLibraryModal
          level={level}
          profileId={activeProfile?.id}
          recommendedEntries={recommendedCm1Entries}
          onSelectSheet={(sheet) =>
            setModalLessonSheet({ sheet, allowFlashQuiz: true })
          }
          onStartFlashQuiz={(sheet) => startCm1FlashQuiz(sheet)}
          onClose={() => setIsCm1LibraryOpen(false)}
        />
      )}

      {modalLessonSheet && (
        <LessonSheetModal
          sheet={modalLessonSheet.sheet}
          level={level}
          profileId={activeProfile?.id}
          isRecommendedLacune={recommendedCm1Ids.has(modalLessonSheet.sheet.id)}
          onSheetViewed={() => setCm1SheetTick((t) => t + 1)}
          onStartFlashQuiz={
            modalLessonSheet.allowFlashQuiz
              ? (sheet) => startCm1FlashQuiz(sheet)
              : undefined
          }
          onClose={() => setModalLessonSheet(null)}
        />
      )}

      {/* ========================================================= */}
      {/* MODALE ESPACE PARENT                                      */}
      {/* ========================================================= */}
      {isParentOpen && (
        <ParentDashboard
          profiles={profiles}
          activeProfileId={activeProfileId}
          onProfilesChanged={handleProfilesChangedFromParent}
          onForcedModeChange={handleForcedModeChange}
          onConfigUpdated={handleParentConfigUpdated}
          onLaunchTargetedSubject={handleLaunchTargetedFromParent}
          onStartFirstSeries={handleStartFirstSeriesFromParent}
          onOpenCm1Sheet={handleOpenCm1SheetFromParent}
          initialTab={parentInitialTab}
          onClose={() => setIsParentOpen(false)}
        />
      )}

      {/* ========================================================= */}
      {/* DIDACTICIEL ÉLÈVE & MODALE À PROPOS                        */}
      {/* ========================================================= */}
      {isStudentTutorialOpen && (
        <TutorialModal
          mode="student"
          level={level}
          screenTimeEnabled={screenTimeConfig.screenTimeEnabled}
          mathToolboxEnabled={dysConfig.mathToolboxEnabled}
          speechRate={dysConfig.speechRate}
          zenAnimations={dysConfig.zenAnimations}
          onClose={() => setIsStudentTutorialOpen(false)}
        />
      )}

      {isAboutOpen && (
        <AboutModal
          zenAnimations={dysConfig.zenAnimations}
          onClose={() => setIsAboutOpen(false)}
        />
      )}

      {/* ========================================================= */}
      {/* PIED DE PAGE DISCRET                                       */}
      {/* ========================================================= */}
      <footer className="text-center py-3 px-4 text-xs text-slate-400 border-t border-slate-100 flex items-center justify-center">
        <button
          type="button"
          onClick={() => setIsAboutOpen(true)}
          className="min-h-[44px] px-3 py-1.5 rounded-xl hover:bg-slate-100/80 hover:text-slate-700 transition-colors inline-flex items-center gap-1.5"
        >
          <span>
            Kitsune Académie <span className="font-bold text-slate-500">v{APP_VERSION}</span>
          </span>
          <span aria-hidden="true">•</span>
          <span className="font-semibold underline decoration-slate-300 underline-offset-2">
            À propos &amp; Méthodologie
          </span>
        </button>
      </footer>
    </div>
  );
};

export default App;
