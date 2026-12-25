import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Level,
  Question,
  QuestionCategory,
  PS5DayState,
  AppMode,
  ForcedModeSetting,
  MultiplicationChallengeMode,
  PRIMARY_LEVELS,
  COLLEGE_LEVELS,
  isCollegeLevel,
} from './types';
import {
  LEVEL_CURRICULUM_META,
  getCategoryDisplayForLevel,
  resolveQuestionCompetence,
} from './data/curriculumReferentiel';
import { FoxMascot, FoxMood, FoxAccessory } from './components/FoxMascot';
import { InteractiveClock } from './components/exercises/InteractiveClock';
import { HistoryTimeline } from './components/exercises/HistoryTimeline';
import { GrammarAnalyzer } from './components/exercises/GrammarAnalyzer';
import { SentenceReorder } from './components/exercises/SentenceReorder';
import { GeometryFigure } from './components/exercises/GeometryFigure';
import { ConversionTable } from './components/exercises/ConversionTable';
import { EuropeMap } from './components/exercises/EuropeMap';
import { DictationExercise } from './components/exercises/DictationExercise';
import { MultiplicationExercise } from './components/exercises/MultiplicationExercise';
import { MultiplicationSpecialHub } from './components/MultiplicationSpecialHub';
import { BrevetBlancIntro } from './components/BrevetBlancIntro';
import { BrevetBlancSummary } from './components/BrevetBlancSummary';
import { ParentDashboard, ParentTab } from './components/ParentDashboard';
import { PlayStationTimer } from './components/PlayStationTimer';
import {
  speakText,
  speakSequence,
  stopSpeech,
  isAutoSpeechEnabled,
  setAutoSpeechEnabled,
} from './utils/speech';
import { playSuccessChime } from './utils/soundEffects';
import {
  getCurrentAppMode,
  getOrCreateTodayPS5State,
  applyMinutesDelta,
  applyRedemptionResult,
  applyPostGameCatchupResult,
  recordInitialDayEvaluationMinutes,
  formatMinutes,
  getDayName,
  getScreenTimeRules,
} from './utils/ps5Calculator';
import {
  getWeeklyWords,
  buildWeeklyWordsSeries,
  isDictationAnswerCorrect,
} from './utils/weeklyWords';
import {
  isPrimaryLevel,
  PRIMARY_TABLES_CURRICULUM,
  buildMultiplicationWorkshopSeries,
} from './utils/multiplicationWorkshop';
import {
  buildQuestionSeries,
  buildBrevetBlancSeries,
  buildPostGameCatchupSeries,
  recordQuestionOutcome,
  prepareQuestion,
  shuffleArray,
} from './utils/spacedRepetition';
import {
  BREVET_EXAM_SPECS,
  getBrevetSpecForCategory,
  computeBrevetBlancReport,
} from './utils/brevetExamConfig';
import { CATEGORY_LABELS } from './data/questionsBank';
import {
  CM1_SHEET_BY_ID,
  Cm1LessonSheet,
  resolveCm1LessonSheet,
  isQuestionAlreadyCm1Lacune,
  recordCm1SheetOutcome,
  getRecommendedCm1Sheets,
  buildCm1FlashQuizForSheet,
  buildCm1SheetSpeechText,
} from './data/cm1LessonSheets';
import {
  Cm1LessonSheetBody,
  LessonSheetModal,
  Cm1LessonLibraryModal,
} from './components/LessonSheetModal';
import { APP_VERSION } from './version';
import {
  Volume2,
  VolumeX,
  Monitor,
  Lock,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  BookOpen,
  GraduationCap,
  Star,
  Play,
  BookMarked,
  Headphones,
  Settings,
  FileEdit,
  Clock,
  Zap,
} from 'lucide-react';

export const App: React.FC = () => {
  // Niveau scolaire actif
  const [level, setLevel] = useState<Level>(() => {
    return (localStorage.getItem('kitsune_active_level') as Level) || 'CE2';
  });

  // Détection du mode d'application : 'training' (Lun-Mer) vs 'evaluation' (Jeu-Dim)
  const [appMode, setAppMode] = useState<AppMode>(() => getCurrentAppMode());

  // État PlayStation du jour
  const [ps5State, setPs5State] = useState<PS5DayState>(() => getOrCreateTodayPS5State());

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
  const [activeFlashSheet, setActiveFlashSheet] = useState<Cm1LessonSheet | null>(null);
  const [modalLessonSheet, setModalLessonSheet] = useState<{
    sheet: Cm1LessonSheet;
    allowFlashQuiz: boolean;
  } | null>(null);
  const [isCm1LibraryOpen, setIsCm1LibraryOpen] = useState(false);
  const [, setCm1SheetTick] = useState(0);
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

  // Règles dynamiques de temps d'écran et compteur de mots de la semaine
  const [screenRules, setScreenRules] = useState(() => getScreenTimeRules());
  const [weeklyWordsCount, setWeeklyWordsCount] = useState<number>(() => getWeeklyWords().length);

  // Questions de la série en cours
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Tour de rattrapage (fin de série)
  const [failedQuestionsQueue, setFailedQuestionsQueue] = useState<Question[]>([]);
  const [isRemediationPhase, setIsRemediationPhase] = useState(false);

  // Statistiques de la série
  const [initialSuccessCount, setInitialSuccessCount] = useState(0);
  const [starsEarned, setStarsEarned] = useState<number>(() => {
    const raw = localStorage.getItem('kitsune_stars_earned');
    return raw ? parseInt(raw, 10) : 12;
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

  // Mascotte Fox
  const [foxMood, setFoxMood] = useState<FoxMood>('idle');
  const [foxCustomMessage, setFoxCustomMessage] = useState<string | undefined>(undefined);

  // Espace Parent
  const [isParentOpen, setIsParentOpen] = useState(false);
  const [parentInitialTab, setParentInitialTab] = useState<ParentTab>('screen_time');

  const openParentModal = (tab: ParentTab = 'screen_time') => {
    setParentInitialTab(tab);
    setIsParentOpen(true);
  };

  const handleParentConfigUpdated = () => {
    setScreenRules(getScreenTimeRules());
    setAppMode(getCurrentAppMode());
    setWeeklyWordsCount(getWeeklyWords().length);
  };

  // Lecture vocale automatique (3s après affichage question + auto sur correction)
  const [autoSpeech, setAutoSpeech] = useState<boolean>(() => isAutoSpeechEnabled());

  const toggleAutoSpeech = () => {
    setAutoSpeech((prev) => {
      const next = !prev;
      setAutoSpeechEnabled(next);
      if (!next) stopSpeech();
      return next;
    });
  };

  const handleLevelChange = (newLevel: Level) => {
    stopSpeech();
    setLevel(newLevel);
    localStorage.setItem('kitsune_active_level', newLevel);
    if (newLevel !== 'CM1') {
      setModalLessonSheet(null);
      setIsCm1LibraryOpen(false);
    }
    if (
      appScreen === 'multiplication_hub' ||
      appScreen === 'brevet_blanc_intro' ||
      appScreen === 'brevet_blanc_summary'
    ) {
      setAppScreen('home');
    }
  };

  const handleForcedModeChange = (_newForced: ForcedModeSetting) => {
    setAppMode(getCurrentAppMode());
  };

  // Lancement d'une série normale (10 questions)
  const startSeries = (mode: 'mixed' | 'targeted' | 'redemption', category?: QuestionCategory) => {
    stopSpeech();
    const newQuestions = buildQuestionSeries(level, mode, category).map(prepareQuestion);
    setQuestions(newQuestions);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
    setSessionMode(mode);
    setActiveCategory(category);
    setAppScreen('playing');

    if (mode === 'redemption') {
      setFoxMood('redemption');
      setFoxCustomMessage(
        `Rattrapage express : 2 questions, 1 seul essai par question (+${screenRules.catchupMinutesPerCorrect} min par bonne réponse) !`
      );
    } else {
      setFoxMood('idle');
      setFoxCustomMessage(undefined);
    }
  };

  // Lancement du mode dictée spécifique « Mots de la semaine » (avec voix automatique !)
  const startWeeklyWordsDictation = () => {
    stopSpeech();
    const wordSeries = buildWeeklyWordsSeries(level);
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
  const startCm1FlashQuiz = (sheet: Cm1LessonSheet) => {
    stopSpeech();
    const flashQuestions = buildCm1FlashQuizForSheet(sheet, 3);
    setQuestions(flashQuestions);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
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
    setIsTimerOpen(false);
    const catchupQuestions = buildPostGameCatchupSeries(level).map(prepareQuestion);
    setQuestions(catchupQuestions);
    setCurrentIndex(0);
    setFailedQuestionsQueue([]);
    setIsRemediationPhase(false);
    setInitialSuccessCount(0);
    setSelectedAnswer(null);
    setIsAnswering(false);
    setSessionMode('post_game_catchup');
    setActiveCategory('orthographe_accords');
    setAppScreen('playing');
    setFoxMood('thinking');
    setFoxCustomMessage(
      `2 questions de rattrapage (1 seul essai chacune) ! +${screenRules.catchupMinutesPerCorrect} minutes par bonne réponse !`
    );
  };

  const currentQuestion: Question | undefined = isRemediationPhase
    ? failedQuestionsQueue[currentIndex]
    : questions[currentIndex];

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

  // Lecture automatique de la question 3 secondes après son affichage (uniquement si Voix Auto activée, hors dictées qui ont leur propre lecteur)
  useEffect(() => {
    if (
      appScreen !== 'playing' ||
      !currentQuestion ||
      !autoSpeech ||
      isAnswering ||
      currentQuestion.type === 'dictation_input'
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      const toSpeak = currentQuestion.textToSpeak || currentQuestion.prompt;
      speakText(toSpeak);
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [appScreen, currentQuestion?.id, attemptKey, autoSpeech, isAnswering, currentQuestion]);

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
      speakText(currentQuestion.dictationPayload.targetText, undefined, 0.92);
      return;
    }
    const toSpeak = currentQuestion.textToSpeak || currentQuestion.prompt;
    speakText(toSpeak);
  };

  // Validation d'une réponse
  const handleAnswer = (userAnswer: any) => {
    if (!currentQuestion || isAnswering) return;

    stopSpeech();
    setIsAnswering(true);
    setSelectedAnswer(userAnswer);

    let isCorrect = false;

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
      isCorrect = isDictationAnswerCorrect(
        String(userAnswer),
        String(currentQuestion.correctAnswer)
      );
    } else if (currentQuestion.type === 'multiplication_challenge') {
      isCorrect = String(userAnswer).trim() === String(currentQuestion.correctAnswer).trim();
    } else {
      isCorrect = userAnswer === currentQuestion.correctAnswer;
    }

    const isFreePracticeSession =
      sessionMode === 'weekly_words' ||
      sessionMode === 'multiplication_special' ||
      sessionMode === 'brevet_blanc' ||
      sessionMode === 'memo_flash';

    const isScoringSession =
      appMode === 'evaluation' &&
      sessionMode !== 'redemption' &&
      sessionMode !== 'post_game_catchup' &&
      !isFreePracticeSession;

    if (!isRemediationPhase) {
      const wasAlreadyCm1Lacune =
        level === 'CM1' ? isQuestionAlreadyCm1Lacune(currentQuestion) : false;

      // Enregistrer l'issue en répétition espacée (y compris pendant le Brevet Blanc et les mini-tests flash CM1)
      if (sessionMode !== 'weekly_words' && sessionMode !== 'multiplication_special') {
        recordQuestionOutcome(currentQuestion.id, isCorrect);
        if (level === 'CM1') {
          recordCm1SheetOutcome(currentQuestion, isCorrect);
          setCm1SheetTick((t) => t + 1);
        }
      }

      if (isCorrect) {
        setInitialSuccessCount((prev) => prev + 1);
        if (sessionMode === 'brevet_blanc') {
          const cat = currentQuestion.category;
          setBrevetCorrectByCat((prev) => ({
            ...prev,
            [cat]: (prev[cat] || 0) + 1,
          }));
        }
        setFoxMood('happy');
        playSuccessChime();

        // En mode Entraînement, Mots de la semaine, Dojo des Tables, Mini-test Flash ou Brevet Blanc : gain d'étoiles
        if (appMode === 'training' || isFreePracticeSession) {
          setStarsEarned((prev) => {
            const next = prev + 1;
            localStorage.setItem('kitsune_stars_earned', String(next));
            return next;
          });
        }

        // En mode Évaluation (série standard/ciblée) : bonus de temps d'écran
        if (isScoringSession) {
          const updatedPS5 = applyMinutesDelta(
            ps5State,
            screenRules.bonusFirstTry,
            `Bonne réponse du 1er coup (+${screenRules.bonusFirstTry} min)`
          );
          setPs5State(updatedPS5);
        }

        setTimeout(() => {
          goToNextQuestion();
        }, 1100);
      } else {
        // En mode Évaluation : malus sur erreur
        if (isScoringSession) {
          const updatedPS5 = applyMinutesDelta(
            ps5State,
            screenRules.penaltyError,
            `Erreur initiale (${screenRules.penaltyError} min)`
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

        // Afficher l'écran de remédiation bloquant avec la règle (+ Fiche Mémo CM1 si niveau CM1)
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
        setTimeout(() => {
          goToNextQuestion();
        }, 1100);
      } else {
        // Une seule tentative : on affiche la règle puis goToNextQuestion passera directement à la suite / au bilan
        setFoxMood('encouraging');
        setRemediationData({
          question: currentQuestion,
          userAnswer,
          wasRepeatedCm1Lacune: level === 'CM1',
        });
        setAppScreen('remediation');
      }
    }
  };

  const goToNextQuestion = () => {
    setSelectedAnswer(null);
    setIsAnswering(false);
    setAttemptKey((k) => k + 1);
    if (typeof document !== 'undefined') {
      (document.activeElement as HTMLElement)?.blur();
    }

    setFoxMood(sessionMode === 'redemption' ? 'redemption' : 'idle');
    setFoxCustomMessage(undefined);

    if (!isRemediationPhase) {
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((prev) => prev + 1);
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
        appMode === 'evaluation' &&
        sessionMode !== 'weekly_words' &&
        sessionMode !== 'multiplication_special' &&
        sessionMode !== 'memo_flash'
      ) {
        // Mémoriser le temps initial obtenu
        const updated = recordInitialDayEvaluationMinutes(ps5State, ps5State.minutes);
        setPs5State(updated);
      }

      if (initialSuccessCount >= Math.ceil(questions.length * 0.8)) {
        setFoxMood('victory');
        triggerConfetti();
      } else {
        setFoxMood('encouraging');
      }
    }
  };

  const triggerConfetti = () => {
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

  const recommendedCm1Entries = level === 'CM1' ? getRecommendedCm1Sheets() : [];
  const recommendedCm1Ids = new Set(recommendedCm1Entries.map((entry) => entry.sheet.id));

  return (
    <div
      className={`min-h-screen text-slate-800 flex flex-col justify-between selection:bg-orange-200 transition-colors duration-500 ${
        appMode === 'training' ? 'bg-[#F4FBF7]' : 'bg-[#FFFDF9]'
      }`}
    >
      {/* ========================================================= */}
      {/* BANDEAU SUPÉRIEUR (Header Permanent)                       */}
      {/* ========================================================= */}
      <header
        className={`border-b-2 px-4 sm:px-8 py-3 sticky top-0 z-40 shadow-sm backdrop-blur-md ${
          appMode === 'training'
            ? 'bg-emerald-50/90 border-emerald-200'
            : 'bg-white/95 border-amber-200'
        }`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Titre */}
          <div
            onClick={() => {
              if (appScreen !== 'home') {
                if (window.confirm('Revenir à l\'accueil ? Ta série en cours sera interrompue.')) {
                  setAppScreen('home');
                }
              }
            }}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shadow-md group-hover:scale-105 transition-transform ${
                isCollegeLevel(level)
                  ? 'bg-gradient-to-br from-indigo-500 to-slate-800'
                  : appMode === 'training'
                  ? 'bg-gradient-to-br from-emerald-400 to-teal-600'
                  : 'bg-gradient-to-br from-orange-400 to-amber-600'
              }`}
            >
              {isCollegeLevel(level) ? '🎓' : '🦊'}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                Kitsune Académie
              </h1>
              <p className="text-xs font-semibold hidden sm:block text-slate-500">
                {LEVEL_CURRICULUM_META[level].fullTitle}
              </p>
            </div>
          </div>

          {/* SÉLECTEUR DE NIVEAU (CE1 → 3ème) & BADGE MODE */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            {/* Sélecteur des 8 niveaux (Primaire | Collège) */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 items-center flex-wrap gap-0.5">
              {PRIMARY_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => handleLevelChange(lvl)}
                  className={`px-2 sm:px-2.5 py-1 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                    level === lvl
                      ? appMode === 'training'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title={LEVEL_CURRICULUM_META[lvl].fullTitle}
                >
                  {lvl}
                </button>
              ))}
              <span className="h-4 w-px bg-slate-300 mx-1 hidden sm:inline-block" aria-hidden="true" />
              {COLLEGE_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => handleLevelChange(lvl)}
                  className={`px-2 sm:px-2.5 py-1 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                    level === lvl
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-indigo-700 hover:text-indigo-950 font-black'
                  }`}
                  title={LEVEL_CURRICULUM_META[lvl].fullTitle}
                >
                  {LEVEL_CURRICULUM_META[lvl].shortBadge}
                </button>
              ))}
            </div>

            {/* BADGE DU MODE OU COMPTEUR PS5 */}
            {appMode === 'training' ? (
              /* Mode Entraînement : Badge École & Étoiles */
              <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-2xl bg-emerald-100/80 border-2 border-emerald-300 text-emerald-950 shadow-sm">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Entraînement ({getDayName()})
                  </span>
                  <span className="text-xs sm:text-sm font-black">
                    {starsEarned} étoiles ⭐
                  </span>
                </div>
              </div>
            ) : (
              /* Mode Évaluation : Jauge Temps d'écran */
              <div
                className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-2xl border-2 transition-all shadow-sm ${
                  ps5State.minutes >= screenRules.baseMinutes
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-blue-50 border-blue-300 text-blue-900'
                }`}
              >
                <Monitor className="w-5 h-5 text-blue-600" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Écran ({getDayName()})
                  </span>
                  <span className="text-sm sm:text-base font-black">
                    {formatMinutes(ps5State.minutes)}
                  </span>
                </div>
              </div>
            )}

            {/* Bouton Lecture Vocale Auto */}
            <button
              onClick={toggleAutoSpeech}
              className={`p-2 sm:px-3 sm:py-2 rounded-2xl border-2 transition-all flex items-center gap-1.5 font-bold text-xs ${
                autoSpeech
                  ? 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                  : 'border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100'
              }`}
              title={
                autoSpeech
                  ? 'Lecture vocale automatique activée (cliquer pour couper)'
                  : 'Lecture vocale automatique désactivée par défaut (cliquer pour activer)'
              }
            >
              {autoSpeech ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden md:inline">{autoSpeech ? 'Voix Auto' : 'Voix Off'}</span>
            </button>

            {/* Bouton Espace Parent */}
            <button
              onClick={() => openParentModal('screen_time')}
              className="p-2 sm:px-3 sm:py-2 rounded-2xl border-2 border-slate-200 text-slate-600 hover:border-slate-400 hover:bg-slate-50 transition-all flex items-center gap-1.5 font-bold text-xs"
              title="Ouvrir l'Espace Parent"
            >
              <Lock className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Parents</span>
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* CORPS PRINCIPAL DE L'APPLICATION                           */}
      {/* ========================================================= */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-center">
        {/* ========================================================= */}
        {/* ÉCRAN 1 : ACCUEIL / TABLEAU DE BORD                        */}
        {/* ========================================================= */}
        {appScreen === 'home' && (
          <div className="flex flex-col gap-7 animate-fade-in">
            {/* CARTE HERO UNIFIÉE (62% / 38%) : BANDEAU DE MODE INTÉGRÉ + DÉFI DU JOUR + CARTE COMPAGNON & JAUGE */}
            <div
              className={`border-2 rounded-3xl overflow-hidden shadow-md ${
                appMode === 'training'
                  ? 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 border-emerald-200'
                  : 'bg-gradient-to-br from-amber-50/80 via-white to-indigo-50/60 border-amber-200'
              }`}
            >
              {/* RUBAN SUPÉRIEUR FUSIONNÉ DU MODE ACTIF (ENTRAÎNEMENT VS ÉVALUATION) */}
              {appMode === 'training' ? (
                <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white px-5 sm:px-7 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">📚</span>
                    <span className="text-xs sm:text-sm font-black tracking-wide">
                      Mode Entraînement — Exercices comme à l&apos;école ({getDayName()})
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full font-extrabold text-[11px] sm:text-xs">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Zéro malus • +1 étoile par réussite</span>
                  </span>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-800 text-white px-5 sm:px-7 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">🖥️</span>
                    <span className="text-xs sm:text-sm font-black tracking-wide">
                      Mode Évaluation — Défi Temps d&apos;écran ({getDayName()})
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full font-extrabold text-[11px] sm:text-xs">
                    <Monitor className="w-3.5 h-3.5 text-blue-200" />
                    <span>
                      Base {formatMinutes(screenRules.baseMinutes)} • Bornes {formatMinutes(screenRules.minMinutes)} à {formatMinutes(screenRules.maxMinutes)}
                    </span>
                  </span>
                </div>
              )}

              {/* GRILLE PRINCIPALE 62% (7/12) / 38% (5/12) */}
              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                {/* COLONNE GAUCHE (62%) : TITRE AÉRÉ, REPÈRES CLÉS & BOUTONS D'ACTION ALIGNÉS */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-5 text-center lg:text-left">
                  <div className="flex flex-col gap-3.5">
                    <div
                      className={`inline-flex items-center gap-2 text-xs font-black uppercase px-3.5 py-1.5 rounded-full self-center lg:self-start ${
                        isCollegeLevel(level)
                          ? 'bg-indigo-100 text-indigo-900'
                          : appMode === 'training'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                      <span>
                        {level === '3EME'
                          ? '3ème • Objectif Brevet (DNB) • Éduscol & CECRL A2/B1'
                          : isCollegeLevel(level)
                          ? `${LEVEL_CURRICULUM_META[level].cycleLabel} • ${LEVEL_CURRICULUM_META[level].label} • Programme Éduscol`
                          : `${LEVEL_CURRICULUM_META[level].cycle.replace('_', ' ')} • Classe de ${level} • Éduscol & Dubois-Buyse`}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight tracking-tight">
                      {level === '3EME'
                        ? 'Exercice quotidien du Brevet'
                        : isCollegeLevel(level)
                        ? `Exercice quotidien — Classe de ${LEVEL_CURRICULUM_META[level].label}`
                        : 'Prêt à relever le défi du jour\u00A0?'}
                    </h2>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {level === '3EME'
                        ? 'Ta série quotidienne de 20 questions réparties proportionnellement aux épreuves du DNB : 6 Français, 4 Maths, 4 Histoire-Géo-EMC, 2 Sciences, 2 Anglais LV1 et 2 Espagnol LV2.'
                        : level === '6EME'
                        ? '20 questions alignées sur les attendus de fin de Cycle 3 (6ème) : 6 Français, 5 Maths, 4 Histoire-Géo-EMC, 3 Sciences & Technologie et 2 Anglais LV1.'
                        : isCollegeLevel(level)
                        ? `20 questions alignées sur les repères annuels Éduscol de ${LEVEL_CURRICULUM_META[level].label} : 5 Français, 5 Maths, 4 Histoire-Géo-EMC, 2 Sciences, 2 Anglais LV1 et 2 Espagnol LV2.`
                        : appMode === 'evaluation'
                        ? `Réponds aux 20 questions du jour en prenant le temps de bien lire chaque consigne. Une fois ta série terminée, lance directement ton chronomètre de temps d’écran !`
                        : `Entraîne-toi au calme en orthographe, grammaire, calcul, mesures, histoire-géographie et anglais sur le programme officiel de ${level}.`}
                    </p>
                  </div>

                  {/* 3 REPÈRES VISUELS RAPIDES DE LA SÉANCE */}
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-left">
                    <div className="bg-white/90 border border-slate-200 rounded-2xl p-3 shadow-sm">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                        📋 Format
                      </span>
                      <span className="text-sm sm:text-base font-black text-slate-900 block mt-0.5">
                        20 questions
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium hidden sm:block">
                        Séance complète
                      </span>
                    </div>

                    {appMode === 'evaluation' ? (
                      <>
                        <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3 shadow-sm">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
                            ✅ 1er essai
                          </span>
                          <span className="text-sm sm:text-base font-black text-emerald-900 block mt-0.5">
                            +{screenRules.bonusFirstTry} min
                          </span>
                          <span className="text-[11px] text-emerald-700/80 font-medium hidden sm:block">
                            Par réussite
                          </span>
                        </div>

                        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3 shadow-sm">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
                            📖 Sur erreur
                          </span>
                          <span className="text-sm sm:text-base font-black text-amber-950 block mt-0.5">
                            {screenRules.penaltyError} min
                          </span>
                          <span className="text-[11px] text-amber-800/80 font-medium hidden sm:block">
                            {level === 'CM1' ? '+ Fiche Mémo' : '+ Règle expliquée'}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3 shadow-sm">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
                            ⭐ Réussite
                          </span>
                          <span className="text-sm sm:text-base font-black text-emerald-900 block mt-0.5">
                            +1 étoile
                          </span>
                          <span className="text-[11px] text-emerald-700/80 font-medium hidden sm:block">
                            Dès le 1er essai
                          </span>
                        </div>

                        <div className="bg-indigo-50/80 border border-indigo-200 rounded-2xl p-3 shadow-sm">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 block">
                            🛡️ Révision
                          </span>
                          <span className="text-sm sm:text-base font-black text-indigo-950 block mt-0.5">
                            Sans chrono
                          </span>
                          <span className="text-[11px] text-indigo-700/80 font-medium hidden sm:block">
                            {level === 'CM1' ? 'Fiches Mémo actives' : 'Règles & astuces'}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* BOUTONS D'ACTION CÔTE À CÔTE SUR UNE SEULE LIGNE */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                    <button
                      onClick={() => startSeries('mixed')}
                      className={`flex-1 active:scale-95 text-white font-black text-base sm:text-lg px-6 py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2.5 ${
                        isCollegeLevel(level)
                          ? 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200'
                          : appMode === 'training'
                          ? 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-200'
                          : 'bg-orange-500 hover:bg-orange-600 hover:shadow-orange-200'
                      }`}
                    >
                      <span>
                        {isCollegeLevel(level)
                          ? '📅 Lancer l’exercice du jour (20)'
                          : '🚀 Lancer ma série du jour (20)'}
                      </span>
                      <ArrowRight className="w-5 h-5 flex-shrink-0" />
                    </button>

                    {appMode === 'evaluation' && ps5State.minutes > 0 && (
                      <button
                        onClick={() => handleStartPlayStationSession(ps5State.minutes)}
                        className="bg-white hover:bg-indigo-50 active:scale-95 text-indigo-700 border-2 border-indigo-200 hover:border-indigo-400 font-extrabold text-sm sm:text-base px-5 py-4 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <Monitor className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                        <span>Temps d&apos;écran ({formatMinutes(ps5State.minutes)})</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* COLONNE DROITE (38%) : CARTE MASCOTTE VERTICALE + JAUGE DU JOUR (ZÉRO VIDE) */}
                <div className="lg:col-span-5 flex">
                  <div
                    className={`w-full rounded-2xl border-2 p-4 sm:p-5 flex flex-col justify-between items-center gap-3 shadow-sm ${
                      isCollegeLevel(level)
                        ? 'bg-white/90 border-indigo-200/80'
                        : appMode === 'training'
                        ? 'bg-white/90 border-emerald-200/80'
                        : 'bg-white/90 border-orange-200/80'
                    }`}
                  >
                    <FoxMascot
                      level={level}
                      mood={ps5State.isRedemptionUnlocked ? 'redemption' : 'idle'}
                      accessory={currentAccessory}
                      size="hero"
                      layout="vertical"
                      showSpeechBubble={true}
                    />

                    {/* JAUGE VISUELLE DU JOUR EN PIED DE CARTE COMPAGNON */}
                    {appMode === 'evaluation' ? (
                      <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span className="text-slate-600 flex items-center gap-1.5">
                            <Monitor className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Compteur d&apos;écran du jour</span>
                          </span>
                          <span className="text-indigo-700 font-black text-sm">
                            {formatMinutes(ps5State.minutes)} / {formatMinutes(screenRules.maxMinutes)}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              ps5State.minutes >= screenRules.baseMinutes
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(
                                  10,
                                  Math.round((ps5State.minutes / Math.max(1, screenRules.maxMinutes)) * 100)
                                )
                              )}%`,
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                          <span>Min {formatMinutes(screenRules.minMinutes)}</span>
                          <span>Base {formatMinutes(screenRules.baseMinutes)}</span>
                          <span>Max {formatMinutes(screenRules.maxMinutes)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs font-extrabold">
                          <span className="text-emerald-800 flex items-center gap-1.5">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                            <span>Progression d&apos;étoiles</span>
                          </span>
                          <span className="text-emerald-900 font-black text-sm">
                            {starsEarned} ⭐
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-emerald-200/60 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
                            style={{
                              width: `${Math.max(12, ((starsEarned % 20) / 20) * 100)}%`,
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-700/80">
                          <span>Palier actuel</span>
                          <span>
                            Prochain trophée : {Math.ceil((starsEarned + 1) / 20) * 20} ⭐
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* CARTE INTELLIGENTE : FICHES MÉMO DE COURS & REMÉDIATION DES LACUNES (SPÉCIAL CM1) */}
            {level === 'CM1' && (
              <div className="bg-gradient-to-br from-indigo-50 via-white to-amber-50/70 border-2 border-indigo-200 rounded-3xl p-6 shadow-sm flex flex-col gap-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white flex items-center justify-center shadow-md flex-shrink-0 text-2xl">
                      📖
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg sm:text-xl font-black text-indigo-950">
                          Mes Fiches Mémo de cours — CM1
                        </h3>
                        {recommendedCm1Entries.length > 0 ? (
                          <span className="text-xs font-black bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full">
                            🎯 {recommendedCm1Entries.length} fiche{recommendedCm1Entries.length > 1 ? 's' : ''} recommandée{recommendedCm1Entries.length > 1 ? 's' : ''} selon tes erreurs
                          </span>
                        ) : (
                          <span className="text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            ✨ 20 fiches synthétiques • Lecture &amp; Voix 🔊
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1">
                        {recommendedCm1Entries.length > 0
                          ? 'Ces fiches correspondent aux notions sur lesquelles tu t’es trompé récemment : relis la méthode et l’astuce mémo, puis teste-toi en 3 questions flash !'
                          : 'Retrouve pour chaque leçon de CM1 l’essentiel à retenir, la méthode pas-à-pas, le piège à éviter, l’astuce mémo et un mini-test de 3 questions flash sans malus.'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsCm1LibraryOpen(true)}
                    className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-sm px-5 py-3.5 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Ouvrir le classeur des 20 fiches CM1</span>
                  </button>
                </div>

                {/* FICHES PRIORITAIRES RECOMMANDÉES (OU SÉLECTION DÉCOUVERTE SI AUCUNE LACUNE ACTIVE) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {(recommendedCm1Entries.length > 0
                    ? recommendedCm1Entries.slice(0, 3).map((e) => ({
                        sheet: e.sheet,
                        isLacune: true,
                      }))
                    : [
                        CM1_SHEET_BY_ID['cm1_orth_inf_part'],
                        CM1_SHEET_BY_ID['cm1_ma_calc'],
                        CM1_SHEET_BY_ID['cm1_fr_gram_sv'],
                      ]
                        .filter(Boolean)
                        .map((s) => ({ sheet: s, isLacune: false }))
                  ).map(({ sheet, isLacune }) => (
                    <div
                      key={sheet.id}
                      className={`p-4 rounded-2xl bg-white border-2 flex flex-col justify-between gap-3 shadow-sm transition-all ${
                        isLacune
                          ? 'border-amber-300 ring-2 ring-amber-100/80'
                          : 'border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="text-xl p-2 bg-slate-50 border border-slate-100 rounded-xl flex-shrink-0">
                          {sheet.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600">
                              {sheet.subjectGroup}
                            </span>
                            {isLacune && (
                              <span className="text-[10px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                                🎯 À réviser
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-black text-slate-900 mt-0.5 leading-snug">
                            {sheet.title}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                            {sheet.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() =>
                            setModalLessonSheet({ sheet, allowFlashQuiz: true })
                          }
                          className="flex-1 py-2 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-extrabold text-xs flex items-center justify-center gap-1 transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Lire la fiche</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startCm1FlashQuiz(sheet)}
                          className="py-2 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-extrabold text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                          title="Vérifier ma compréhension en 3 questions flash"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>3 questions ⚡</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODE EXAMEN COMPLET : BREVET BLANC 40 QUESTIONS (UNIQUEMENT 3ÈME) */}
            {level === '3EME' && (
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 text-white border-2 border-indigo-400/40 rounded-3xl p-6 sm:p-7 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-5">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/30 border border-indigo-300/30 text-white flex items-center justify-center shadow-md flex-shrink-0">
                    <FileEdit className="w-7 h-7 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-xl sm:text-2xl font-black text-white">
                        🎓 Mode Examen : Brevet Blanc Complet (40 questions)
                      </h3>
                      <span className="text-xs font-extrabold bg-amber-400 text-slate-950 px-3 py-0.5 rounded-full">
                        Brouillon requis • Notes /20 &amp; Coefficients officiels
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-indigo-100 mt-1.5 max-w-2xl leading-relaxed">
                      Prépare ton brouillon et ta calculatrice : 40 questions organisées par thèmes en proportion des durées d’épreuves (12 Français, 8 Maths, 8 Histoire-Géo-EMC, 4 Sciences, 4 Anglais LV1, 4 Espagnol LV2), avec relevé de notes sur 20 par matière, moyenne générale coefficientée et mention DNB !
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAppScreen('brevet_blanc_intro')}
                  className="w-full lg:w-auto bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-base px-7 py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2.5 transition-all whitespace-nowrap"
                >
                  <span>Préparer mon Brevet Blanc (40 questions)</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* CARTE DÉDIÉE : DICTÉE DES MOTS DE LA SEMAINE (UNIQUEMENT PRIMAIRE CE1 à CM2) */}
            {isPrimaryLevel(level) && (
              <div className="bg-gradient-to-r from-indigo-50 via-blue-50 to-purple-50 border-2 border-indigo-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md flex-shrink-0">
                    <BookMarked className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg sm:text-xl font-black text-indigo-950">
                        Dictée : Mots de la semaine à apprendre à l&apos;école
                      </h3>
                      <span className="text-xs font-extrabold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                        {weeklyWordsCount} mot{weeklyWordsCount > 1 ? 's' : ''} • Voix auto activée
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      Écoute chaque mot dicté automatiquement (avec boutons pour faire répéter la consigne, la phrase ou le mot), écris-le au clavier et vérifie immédiatement ta correction !
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => openParentModal('weekly_words')}
                    className="bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-300 font-bold text-xs sm:text-sm px-4 py-3 rounded-2xl flex items-center gap-1.5 transition-all"
                  >
                    <Settings className="w-4 h-4 text-slate-500" />
                    <span>Gérer les mots</span>
                  </button>
                  <button
                    type="button"
                    onClick={startWeeklyWordsDictation}
                    className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-sm sm:text-base px-5 py-3 rounded-2xl shadow-md flex items-center gap-2 transition-all"
                  >
                    <Headphones className="w-5 h-5" />
                    <span>S&apos;entraîner aux mots ({weeklyWordsCount})</span>
                  </button>
                </div>
              </div>
            )}

            {/* SECTION SPÉCIALE : TABLES DE MULTIPLICATION (UNIQUEMENT CLASSES PRIMAIRES CE1 à CM2) */}
            {isPrimaryLevel(level) && (
              <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 border-2 border-orange-300 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white font-black text-2xl flex items-center justify-center shadow-md flex-shrink-0">
                    ✖️
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg sm:text-xl font-black text-orange-950">
                        Spécial Classes Primaires : Dojo des Tables de Multiplication ({level})
                      </h3>
                      <span className="text-xs font-extrabold bg-orange-100 text-orange-900 border border-orange-200 px-2.5 py-0.5 rounded-full">
                        Tables {PRIMARY_TABLES_CURRICULUM[level].recommendedTables[0]} à{' '}
                        {
                          PRIMARY_TABLES_CURRICULUM[level].recommendedTables[
                            PRIMARY_TABLES_CURRICULUM[level].recommendedTables.length - 1
                          ]
                        }{' '}
                        • 6 jeux variés &amp; Fiches Mémo
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1">
                      Quadrillages visuels, pavé mémoire, multiplications à trous, mémo-paires, chemin des multiples, mode cache-cache vocal et table de Pythagore interactive pour retenir facilement toutes tes tables !
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setAppScreen('multiplication_hub')}
                    className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 active:scale-95 text-white font-black text-sm sm:text-base px-6 py-3.5 rounded-2xl shadow-md flex items-center gap-2 transition-all whitespace-nowrap"
                  >
                    <span>Ouvrir l&apos;atelier des tables ✖️</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* BANNIÈRE RATTRAPAGE EXPRESS (SI ÉLIGIBLE) */}
            {appMode === 'evaluation' && ps5State.isRedemptionUnlocked && (
              <div className="bg-gradient-to-r from-red-500 via-rose-600 to-red-700 text-white rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-pulse-glow">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl">
                    {isCollegeLevel(level) ? '⚡' : '🦸‍♂️'}
                  </div>
                  <div>
                    <h3 className="text-xl font-black flex items-center gap-2">
                      {isCollegeLevel(level)
                        ? `Session de rattrapage express ${LEVEL_CURRICULUM_META[level].label} (2 questions)`
                        : 'Rattrapage express avec Super-Kitsune (2 questions) !'}
                    </h3>
                    <p className="text-sm text-red-100">
                      Ton temps d&apos;écran est à {formatMinutes(ps5State.minutes)}. Réponds à 2 questions (1 seule tentative par question) pour récupérer +{screenRules.catchupMinutesPerCorrect} min par bonne réponse (sans obligation de remonter à {formatMinutes(screenRules.baseMinutes)}) !
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => startSeries('redemption')}
                  className="bg-white text-red-600 hover:bg-red-50 active:scale-95 font-black text-base px-6 py-3.5 rounded-2xl shadow-md transition-all whitespace-nowrap"
                >
                  Tenter les 2 questions ⚡
                </button>
              </div>
            )}

            {/* ENTRAÎNEMENT THÉMATIQUE PAR DOMAINES */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                  {isCollegeLevel(level) ? (
                    <>
                      <GraduationCap className="w-6 h-6 text-indigo-600" />
                      <span>
                        {level === '3EME'
                          ? 'Révisions par épreuve & matière — 3ème Brevet (DNB)'
                          : `Révisions par matière — Collège ${LEVEL_CURRICULUM_META[level].label} (${LEVEL_CURRICULUM_META[level].cycle === 'CYCLE_3' ? 'Fin Cycle 3' : 'Cycle 4'})`}
                      </span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="w-5 h-5 text-orange-500" />
                      <span>Entraînements thématiques ciblés ({level})</span>
                    </>
                  )}
                </h3>
                <span className="text-xs font-bold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full self-start sm:self-auto">
                  Réf. : {LEVEL_CURRICULUM_META[level].boReference}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {LEVEL_CURRICULUM_META[level].activeCategories.map((cat) => {
                  const meta = getCategoryDisplayForLevel(cat, level);
                  const isCollegeCard = isCollegeLevel(level);
                  return (
                    <button
                      key={cat}
                      onClick={() => startSeries('targeted', cat)}
                      className={`bg-white border-2 p-5 rounded-2xl shadow-sm text-left transition-all active:scale-[0.98] flex items-start gap-4 group ${
                        isCollegeCard
                          ? 'border-indigo-100 hover:border-indigo-500 hover:bg-indigo-50/40'
                          : 'border-slate-200 hover:border-orange-400 hover:bg-orange-50/50'
                      }`}
                    >
                      <span className="text-3xl p-2 bg-slate-50 rounded-xl group-hover:scale-110 transition-transform">
                        {meta.icon}
                      </span>
                      <div className="flex-1">
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wide ${
                            isCollegeCard ? 'text-indigo-600' : 'text-orange-600'
                          }`}
                        >
                          {meta.subject}
                        </span>
                        <h4
                          className={`font-extrabold text-slate-900 text-base transition-colors ${
                            isCollegeCard
                              ? 'group-hover:text-indigo-700'
                              : 'group-hover:text-orange-600'
                          }`}
                        >
                          {meta.label}
                        </h4>
                        <span className="text-xs text-slate-500 mt-1 block">
                          {level === '3EME'
                            ? 'Série DNB de 20 questions (banque + automatismes)'
                            : isCollegeCard
                            ? `Série ${LEVEL_CURRICULUM_META[level].label} de 20 questions (attendus Éduscol)`
                            : 'Série ciblée de 20 questions (attendus Éduscol)'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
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
        {/* ÉCRAN 2 : EN JEU (Question Active)                         */}
        {/* ========================================================= */}
        {appScreen === 'playing' && currentQuestion && (
          <div className="flex flex-col gap-6 animate-fade-in max-w-4xl mx-auto w-full">
            {/* BARRE DE PROGRESSION DE LA SÉRIE */}
            <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-slate-600">
                <span className="flex items-center gap-2">
                  {sessionMode === 'post_game_catchup' ? (
                    <span className="bg-purple-100 text-purple-900 px-3 py-1 rounded-lg">
                      ⭐ Rattrapage fin de session : {currentIndex + 1} / {questions.length} (+{screenRules.catchupMinutesPerCorrect} min / bonne réponse, 1 seul essai)
                    </span>
                  ) : sessionMode === 'redemption' ? (
                    <span className="bg-rose-100 text-rose-900 px-3 py-1 rounded-lg">
                      ⚡ Rattrapage Super-Renard : {currentIndex + 1} / {questions.length} (+{screenRules.catchupMinutesPerCorrect} min / bonne réponse, 1 seul essai)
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

            {/* CADRE CENTRAL DE LA QUESTION & RENARD COMPAGNON */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              {/* ESPACE DE LA QUESTION (3 COLONNES) */}
              <div className="lg:col-span-3 bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200 shadow-sm flex flex-col gap-6">
                {/* ÉNONCÉ & BOUTON AUDIO */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black text-orange-600 uppercase tracking-widest">
                        {getCategoryDisplayForLevel(currentQuestion.category, currentQuestion.level)?.label ||
                          CATEGORY_LABELS[currentQuestion.category]?.label ||
                          'Exercice'}
                      </span>
                      {(() => {
                        const comp = resolveQuestionCompetence(currentQuestion);
                        return (
                          <span
                            className="text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full"
                            title={comp.officialAttendu}
                          >
                            {comp.externalCode || comp.code}
                          </span>
                        );
                      })()}
                      {currentQuestion.level !== level && (
                        <span className="text-[10px] font-extrabold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full uppercase">
                          Révision {LEVEL_CURRICULUM_META[currentQuestion.level].label}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-2xl font-black text-slate-900 mt-1 leading-snug whitespace-pre-line">
                      {currentQuestion.prompt}
                    </h3>
                  </div>

                  <button
                    onClick={handleSpeakQuestion}
                    className="bg-orange-100 hover:bg-orange-200 text-orange-700 p-3 rounded-2xl shadow-sm transition-transform active:scale-95 flex-shrink-0"
                    title="Écouter la consigne"
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>
                </div>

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
                        {currentQuestion.options?.map((opt, idx) => {
                          const isSelected = selectedAnswer === opt;
                          let btnStyle =
                            'bg-slate-50 hover:bg-orange-50 border-2 border-slate-200 hover:border-orange-400 text-slate-800';

                          if (isSelected) {
                            if (opt === currentQuestion.correctAnswer) {
                              btnStyle =
                                'bg-emerald-100 border-2 border-emerald-500 text-emerald-950 shadow-md ring-2 ring-emerald-300';
                            } else {
                              btnStyle =
                                'bg-red-100 border-2 border-red-500 text-red-950 shadow-md ring-2 ring-red-300';
                            }
                          }

                          return (
                            <button
                              key={`${currentQuestion.id}_${attemptKey}_mc_${idx}_${opt}`}
                              onClick={() => handleAnswer(opt)}
                              disabled={isAnswering}
                              className={`${btnStyle} active:scale-95 font-extrabold text-lg sm:text-xl p-4 sm:p-5 rounded-2xl shadow-sm transition-all text-center min-h-[58px] flex items-center justify-center outline-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed`}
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

                  {currentQuestion.type === 'geometry_identification' && currentQuestion.geometryPayload && (
                    <div className="flex flex-col gap-4">
                      <GeometryFigure payload={currentQuestion.geometryPayload} />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                        {currentQuestion.options?.map((opt, idx) => {
                          const isSelected = selectedAnswer === opt;
                          let btnStyle =
                            'bg-slate-50 hover:bg-orange-50 border-2 border-slate-200 hover:border-orange-400 text-slate-800';

                          if (isSelected) {
                            if (opt === currentQuestion.correctAnswer) {
                              btnStyle =
                                'bg-emerald-100 border-2 border-emerald-500 text-emerald-950 shadow-md ring-2 ring-emerald-300';
                            } else {
                              btnStyle =
                                'bg-red-100 border-2 border-red-500 text-red-950 shadow-md ring-2 ring-red-300';
                            }
                          }

                          return (
                            <button
                              key={`${currentQuestion.id}_${attemptKey}_geom_${idx}_${opt}`}
                              onClick={() => handleAnswer(opt)}
                              disabled={isAnswering}
                              className={`${btnStyle} active:scale-95 font-extrabold text-lg p-4 rounded-2xl shadow-sm transition-all text-center outline-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* COMPAGNON / COACH D'ÉTUDE */}
              <div
                className={`lg:col-span-1 border-2 rounded-3xl p-4 flex flex-col items-center text-center ${
                  isCollegeLevel(level)
                    ? 'bg-indigo-50/70 border-indigo-200'
                    : 'bg-amber-50/70 border-amber-200'
                }`}
              >
                <FoxMascot
                  level={level}
                  mood={foxMood}
                  accessory={currentAccessory}
                  customMessage={foxCustomMessage}
                  size="md"
                  layout="vertical"
                  showSpeechBubble={true}
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* ÉCRAN 3 : BOUCLE DE REMÉDIATION OBLIGATOIRE (RÈGLE & ASTUCE) */}
        {/* ========================================================= */}
        {appScreen === 'remediation' && remediationData && (
          <div className="max-w-3xl mx-auto w-full bg-white rounded-3xl border-3 border-red-300 shadow-2xl p-6 sm:p-10 flex flex-col gap-6 animate-scale-up">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-3 bg-red-100 rounded-2xl">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-black">
                  {isCollegeLevel(level) ? 'Point à corriger' : 'Oups, petit piège !'}
                </h3>
                <p className="text-sm text-slate-500">
                  {isCollegeLevel(level)
                    ? 'Analyse le corrigé et le rappel de méthode ci-dessous avant de continuer.'
                    : 'Prends le temps de bien lire la règle ci-dessous pour ne plus te faire avoir.'}
                </p>
              </div>
            </div>

            {/* ÉNONCÉ RAPPELE */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-xs font-bold text-slate-400 uppercase">Énoncé :</span>
              <p className="text-base sm:text-lg font-bold text-slate-800 mt-1 whitespace-pre-line">
                {remediationData.question.prompt}
              </p>
            </div>

            {/* COMPARAISON TA RÉPONSE VS BONNE RÉPONSE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-200 flex flex-col gap-1">
                <span className="text-xs font-bold text-red-700 flex items-center gap-1">
                  <XCircle className="w-4 h-4" />
                  Ta réponse :
                </span>
                <span className="text-lg font-bold text-red-950 line-through">
                  {typeof remediationData.userAnswer === 'object'
                    ? Array.isArray(remediationData.userAnswer)
                      ? remediationData.userAnswer.join(' ')
                      : remediationData.question.type === 'europe_map'
                      ? 'Placement incorrect sur la carte'
                      : 'Configuration incorrecte'
                    : String(remediationData.userAnswer)}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex flex-col gap-1">
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Bonne réponse :
                </span>
                <span className="text-xl font-black text-emerald-950">
                  {typeof remediationData.question.correctAnswer === 'object'
                    ? Array.isArray(remediationData.question.correctAnswer)
                      ? remediationData.question.correctAnswer.join(' ')
                      : remediationData.question.type === 'europe_map'
                      ? 'Voir la carte corrigée ci-dessous 👇'
                      : 'Configuration correcte'
                    : String(remediationData.question.correctAnswer)}
                </span>
              </div>
            </div>

            {/* ENCADRÉ « RÈGLE À RETENIR » RENFORCÉ AVEC BOUTON AUDIO & CARTE CORRIGÉE */}
            <div className="p-5 bg-amber-50 rounded-2xl border-2 border-amber-300 flex flex-col gap-4 shadow-inner">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-black text-amber-900 uppercase tracking-wider flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-amber-600" />
                    {remediationData.question.ruleTitle || 'Règle à retenir'}
                  </span>
                  {(() => {
                    const comp = resolveQuestionCompetence(remediationData.question);
                    return (
                      <span className="text-[11px] font-semibold text-amber-800/80">
                        Référentiel : {comp.sourceRef} ({comp.code})
                      </span>
                    );
                  })()}
                </div>
                <button
                  onClick={() => speakRemediation(remediationData.question)}
                  className="flex items-center gap-1.5 text-xs font-bold bg-amber-200 hover:bg-amber-300 text-amber-900 px-3 py-1.5 rounded-xl transition-colors shadow-sm"
                >
                  <Volume2 className="w-4 h-4" />
                  Tout réécouter 🔊
                </button>
              </div>

              <p className="text-base text-slate-900 font-semibold leading-relaxed">
                {remediationData.question.explanation}
              </p>

              {/* FIGURE GÉOMÉTRIQUE RAPPELÉE LORS D'UNE ERREUR EN GÉOMÉTRIE */}
              {remediationData.question.geometryPayload && (
                <div className="pt-1">
                  <GeometryFigure payload={remediationData.question.geometryPayload} />
                </div>
              )}

              {/* CARTE D'EUROPE CORRIGÉE LORS D'UNE ERREUR EN GÉOGRAPHIE (PRIMAIRE OU BREVET) */}
              {remediationData.question.europeMapPayload && (
                <div className="pt-1">
                  <EuropeMap
                    payload={remediationData.question.europeMapPayload}
                    disabled={true}
                    showSolution={true}
                  />
                </div>
              )}

              {remediationData.question.foxTip && (
                <div
                  className={`mt-1 pt-2 border-t border-amber-200 text-xs font-extrabold flex items-start gap-2 ${
                    isCollegeLevel(level) ? 'text-indigo-800' : 'text-orange-700'
                  }`}
                >
                  <span className="whitespace-nowrap">
                    {level === '3EME'
                      ? '🎓 Point Méthode Brevet :'
                      : isCollegeLevel(level)
                      ? '🎓 Point Méthode Collège :'
                      : '🦊 Astuce de Kitsune :'}
                  </span>
                  <span>{remediationData.question.foxTip}</span>
                </div>
              )}
            </div>

            {/* REMÉDIATION PAR FICHE MÉMO DE COURS (SPÉCIAL CM1) */}
            {level === 'CM1' &&
              (() => {
                const cm1RemediationSheet = resolveCm1LessonSheet(remediationData.question);
                if (remediationData.wasRepeatedCm1Lacune) {
                  return (
                    <div className="p-5 sm:p-6 rounded-3xl bg-indigo-50/70 border-2 border-indigo-300 flex flex-col gap-4 shadow-sm">
                      <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap border-b border-indigo-200 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl p-2 bg-white rounded-xl border border-indigo-200 shadow-sm">
                            {cm1RemediationSheet.icon}
                          </span>
                          <div>
                            <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full">
                              📖 Fiche Mémo dépliée automatiquement (notion à consolider)
                            </span>
                            <h4 className="text-base sm:text-lg font-black text-indigo-950 mt-0.5">
                              {cm1RemediationSheet.title}
                            </h4>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            speakText(buildCm1SheetSpeechText(cm1RemediationSheet))
                          }
                          className="text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span>Écouter la fiche 🔊</span>
                        </button>
                      </div>

                      <Cm1LessonSheetBody sheet={cm1RemediationSheet} />
                    </div>
                  );
                }

                return (
                  <div className="p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-2 bg-white rounded-xl border border-indigo-100 shadow-sm flex-shrink-0">
                        {cm1RemediationSheet.icon}
                      </span>
                      <div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700">
                          Besoin des clés du cours pour retenir la règle ?
                        </span>
                        <h4 className="text-sm sm:text-base font-black text-slate-900">
                          {cm1RemediationSheet.title}
                        </h4>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        setModalLessonSheet({
                          sheet: cm1RemediationSheet,
                          allowFlashQuiz: false,
                        });
                      }}
                      className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold text-xs sm:text-sm px-4 py-3 rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>
                        Voir la Fiche Mémo du cours (~{cm1RemediationSheet.readingSeconds} s)
                      </span>
                    </button>
                  </div>
                );
              })()}

            {/* BOUTON OBLIGATOIRE « J'AI COMPRIS » */}
            <button
              onClick={() => {
                stopSpeech();
                setAppScreen('playing');
                goToNextQuestion();
              }}
              className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-black text-lg py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <span>J'ai compris, question suivante !</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* ÉCRAN 4 : BILAN DE FIN DE SÉRIE STANDARD                   */}
        {/* ========================================================= */}
        {appScreen === 'summary' && (
          <div className="max-w-2xl mx-auto w-full bg-white rounded-3xl border-2 border-slate-200 shadow-xl p-6 sm:p-10 flex flex-col items-center text-center gap-6 animate-scale-up">
            <FoxMascot
              level={level}
              mood={
                sessionMode === 'redemption'
                  ? initialSuccessCount > 0
                    ? 'victory'
                    : 'encouraging'
                  : initialSuccessCount >= Math.ceil(questions.length * 0.8)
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
                  ? initialSuccessCount === questions.length
                    ? '⚡ Fiche Mémo maîtrisée !'
                    : '📖 Bon entraînement sur la fiche !'
                  : initialSuccessCount >= Math.ceil(questions.length * 0.8)
                  ? level === '3EME'
                    ? '🎉 Excellente session Brevet !'
                    : isCollegeLevel(level)
                    ? `🎉 Excellente session ${LEVEL_CURRICULUM_META[level].label} !`
                    : '🎉 Félicitations !'
                  : '👏 Belle persévérance !'}
              </h3>
              <p className="text-slate-600 mt-1">
                {sessionMode === 'redemption'
                  ? 'Tu as terminé tes 2 questions de rattrapage !'
                  : sessionMode === 'memo_flash'
                  ? `Mini-test flash terminé sur « ${activeFlashSheet?.title || 'Fiche Mémo CM1'} » !`
                  : `Tu as terminé ta série de ${questions.length} questions !`}
              </p>
            </div>

            {/* CARTES DE STATISTIQUES */}
            <div className="grid grid-cols-2 gap-4 w-full">
              <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-2xl flex flex-col items-center">
                <span className="text-xs font-bold text-orange-700 uppercase">Score du 1er coup</span>
                <span className="text-3xl font-black text-orange-950 mt-1">
                  {initialSuccessCount} / {questions.length}
                </span>
                <span className="text-xs text-orange-600 mt-1">
                  {initialSuccessCount >= Math.ceil(questions.length * 0.8) ? '⭐⭐⭐ Maîtrise' : '⭐⭐ En progrès'}
                </span>
              </div>

              <div
                className={`p-4 border-2 rounded-2xl flex flex-col items-center ${
                  appMode === 'training' ||
                  sessionMode === 'weekly_words' ||
                  sessionMode === 'multiplication_special' ||
                  sessionMode === 'memo_flash'
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-blue-50 border-blue-200'
                }`}
              >
                <span className="text-xs font-bold uppercase text-slate-700">
                  {appMode === 'training' ||
                  sessionMode === 'weekly_words' ||
                  sessionMode === 'multiplication_special' ||
                  sessionMode === 'memo_flash'
                    ? 'Étoiles cumulées'
                    : "Temps d'écran"}
                </span>
                <span className="text-3xl font-black mt-1 text-slate-900">
                  {appMode === 'training' ||
                  sessionMode === 'weekly_words' ||
                  sessionMode === 'multiplication_special' ||
                  sessionMode === 'memo_flash'
                    ? `${starsEarned} ⭐`
                    : formatMinutes(ps5State.minutes)}
                </span>
                <span className="text-xs mt-1 text-slate-500">
                  {appMode === 'training' ||
                  sessionMode === 'weekly_words' ||
                  sessionMode === 'multiplication_special' ||
                  sessionMode === 'memo_flash'
                    ? "Entraînement sans malus"
                    : "Débloqué pour aujourd'hui"}
                </span>
              </div>
            </div>

            {/* BOUTON SPÉCIAL LANCER LA SESSION TEMPS D'ÉCRAN (EN MODE ÉVALUATION) */}
            {appMode === 'evaluation' &&
              sessionMode !== 'weekly_words' &&
              sessionMode !== 'multiplication_special' &&
              sessionMode !== 'memo_flash' &&
              ps5State.minutes > 0 && (
                <button
                  onClick={() => handleStartPlayStationSession(ps5State.minutes)}
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-black text-lg py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 animate-pulse-glow"
                >
                  <Play className="w-6 h-6 fill-white" />
                  <span>Démarrer mon temps d&apos;écran ({formatMinutes(ps5State.minutes)})</span>
                </button>
              )}

            {/* RACCOURCI FICHES MÉMO CM1 SI DES LACUNES SONT ACTIVES */}
            {level === 'CM1' && (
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
                    ? `Consulter mes ${recommendedCm1Entries.length} Fiche${recommendedCm1Entries.length > 1 ? 's' : ''} Mémo CM1 recommandée${recommendedCm1Entries.length > 1 ? 's' : ''}`
                    : 'Ouvrir le classeur des 20 Fiches Mémo de cours CM1'}
                </span>
              </button>
            )}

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
                      activeCategory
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
        )}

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
                className="w-full bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-black text-lg py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 animate-pulse-glow"
              >
                <Play className="w-6 h-6 fill-white" />
                <span>Profiter de mes +{initialSuccessCount * screenRules.catchupMinutesPerCorrect} minutes maintenant !</span>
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
          initialMinutes={timerDurationMinutes}
          initialDayMinutes={ps5State.initialDayMinutes ?? ps5State.minutes}
          postGameCatchupAttempted={ps5State.postGameCatchupAttempted}
          onLaunchPostGameCatchup={startPostGameCatchup}
          onClose={() => setIsTimerOpen(false)}
        />
      )}

      {/* ========================================================= */}
      {/* CLASSEUR & MODALE DES FICHES MÉMO DE COURS (SPÉCIAL CM1)  */}
      {/* ========================================================= */}
      {isCm1LibraryOpen && level === 'CM1' && (
        <Cm1LessonLibraryModal
          recommendedEntries={recommendedCm1Entries}
          onSelectSheet={(sheet) =>
            setModalLessonSheet({ sheet, allowFlashQuiz: true })
          }
          onStartFlashQuiz={(sheet) => startCm1FlashQuiz(sheet)}
          onClose={() => setIsCm1LibraryOpen(false)}
        />
      )}

      {modalLessonSheet && level === 'CM1' && (
        <LessonSheetModal
          sheet={modalLessonSheet.sheet}
          isRecommendedLacune={recommendedCm1Ids.has(modalLessonSheet.sheet.id)}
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
          currentLevel={level}
          onLevelChange={handleLevelChange}
          ps5State={ps5State}
          onPS5StateChange={setPs5State}
          onForcedModeChange={handleForcedModeChange}
          onConfigUpdated={handleParentConfigUpdated}
          initialTab={parentInitialTab}
          onClose={() => setIsParentOpen(false)}
        />
      )}

      {/* ========================================================= */}
      {/* PIED DE PAGE DISCRET                                       */}
      {/* ========================================================= */}
      <footer className="text-center py-4 text-xs text-slate-400 border-t border-slate-100">
        Kitsune Académie <span className="font-bold text-slate-500">v{APP_VERSION}</span> • Apprentissage interactif &amp; Gestion du temps d&apos;écran
      </footer>
    </div>
  );
};

export default App;
