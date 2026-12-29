import React, { useState, useEffect, useMemo } from 'react';
import { DifficultyTier, Level, Question, isCollegeLevel } from '../types';
import { resolveQuestionCompetence } from '../data/curriculumReferentiel';
import {
  LessonSheet,
  buildLessonSheetSpeechText,
  findLessonSheetForQuestion,
  getMiniCheckVariant,
} from '../utils/lessonSheetResolver';
import { Cm1LessonSheetBody } from './LessonSheetModal';
import { GeometryFigure } from './exercises/GeometryFigure';
import { EuropeMap } from './exercises/EuropeMap';
import { isNumericAnswerCorrect } from './exercises/NumericInputExercise';
import { KitsunePeekStage } from './KitsuneStage';
import { KitsuneDailyState } from '../utils/kitsuneDaily';
import { speakText, stopSpeech } from '../utils/speech';
import { computeCharDiff } from '../utils/weeklyWords';
import { playSuccessChime } from '../utils/soundEffects';
import {
  ShieldAlert,
  Volume2,
  XCircle,
  CheckCircle2,
  GraduationCap,
  BookOpen,
  ArrowRight,
  Maximize2,
  Sparkles,
  Zap,
  Star,
} from 'lucide-react';

export interface RemediationViewProps {
  level: Level;
  question: Question;
  userAnswer: any;
  wasRepeatedCm1Lacune?: boolean;
  isBrevetBlanc?: boolean;
  difficultyTier?: DifficultyTier;
  reducedDistractors?: boolean;
  zenAnimations?: boolean;
  showDictationDiff?: boolean;
  kitsuneDaily: KitsuneDailyState;
  autoSpeech: boolean;
  isRedemption?: boolean;
  onSpeakRemediation: (question: Question) => void;
  onOpenCm1SheetModal: (sheet: LessonSheet) => void;
  onMiniCheckSuccess?: () => void;
  onContinue: () => void;
}

function formatAnswerDisplay(answer: any, question: Question, isCorrectSide: boolean): string {
  if (typeof answer === 'object' && answer !== null) {
    if (Array.isArray(answer)) return answer.join(' ');
    if (question.type === 'europe_map') {
      return isCorrectSide
        ? 'Voir la carte corrigée ci-dessous'
        : 'Placement incorrect sur la carte';
    }
    return isCorrectSide ? 'Configuration correcte' : 'Configuration incorrecte';
  }
  return String(answer);
}

function getCompactMcqOptions(question: Question, reducedDistractors: boolean): string[] {
  if (!question.options || question.options.length === 0) return [];
  if (!reducedDistractors || question.options.length !== 4) {
    return question.options;
  }
  const distractors = question.options.filter((opt) => opt !== question.correctAnswer);
  if (distractors.length < 3) return question.options;
  const kept = new Set(distractors.slice(0, 2));
  return question.options.filter((opt) => opt === question.correctAnswer || kept.has(opt));
}

export const RemediationView: React.FC<RemediationViewProps> = ({
  level,
  question,
  userAnswer,
  wasRepeatedCm1Lacune = false,
  isBrevetBlanc = false,
  difficultyTier = 'standard',
  reducedDistractors = false,
  zenAnimations = false,
  showDictationDiff = true,
  kitsuneDaily,
  autoSpeech,
  isRedemption = false,
  onSpeakRemediation,
  onOpenCm1SheetModal,
  onMiniCheckSuccess,
  onContinue,
}) => {
  const isCollege = isCollegeLevel(level);
  const lessonSheet: LessonSheet = useMemo(
    () => findLessonSheetForQuestion(question),
    [question]
  );

  // Variante proche compacte (« zéro scroll ») hors Brevet Blanc
  const miniCheckQuestion: Question | null = useMemo(() => {
    if (isBrevetBlanc) return null;
    return getMiniCheckVariant(question, difficultyTier);
  }, [question.id, isBrevetBlanc, difficultyTier]);

  const miniCheckMcqOptions = useMemo(() => {
    if (!miniCheckQuestion || miniCheckQuestion.type !== 'multiple_choice') return [];
    return getCompactMcqOptions(miniCheckQuestion, reducedDistractors);
  }, [miniCheckQuestion, reducedDistractors]);

  // Commutateur d'onglets tous niveaux : auto sur 'memo' si erreur répétée, sinon 'rule'
  const [activeTab, setActiveTab] = useState<'rule' | 'memo' | 'minicheck'>(
    wasRepeatedCm1Lacune ? 'memo' : 'rule'
  );

  // État du mini-test actif immédiat (en place, zéro malus, zéro impact SRS)
  const [miniNumericInput, setMiniNumericInput] = useState('');
  const [miniSelectedAnswer, setMiniSelectedAnswer] = useState<string | null>(null);
  const [miniResult, setMiniResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [miniStarAwarded, setMiniStarAwarded] = useState(false);

  useEffect(() => {
    setActiveTab(wasRepeatedCm1Lacune ? 'memo' : 'rule');
    setMiniNumericInput('');
    setMiniSelectedAnswer(null);
    setMiniResult('idle');
    setMiniStarAwarded(false);
  }, [question.id, wasRepeatedCm1Lacune]);

  const handleMiniCheckSubmit = (submitted: string) => {
    if (!miniCheckQuestion || miniResult !== 'idle') return;
    const trimmed = submitted.trim();
    if (!trimmed) return;

    const isCorrect =
      miniCheckQuestion.type === 'numeric_input'
        ? isNumericAnswerCorrect(trimmed, String(miniCheckQuestion.correctAnswer))
        : trimmed === String(miniCheckQuestion.correctAnswer);

    setMiniSelectedAnswer(trimmed);
    if (isCorrect) {
      setMiniResult('correct');
      if (!zenAnimations) {
        playSuccessChime();
      }
      if (!miniStarAwarded) {
        setMiniStarAwarded(true);
        onMiniCheckSuccess?.();
      }
    } else {
      setMiniResult('wrong');
    }
  };

  const comp = resolveQuestionCompetence(question);
  const dictationDiff =
    question.type === 'dictation_input' && showDictationDiff
      ? computeCharDiff(String(userAnswer ?? ''), String(question.correctAnswer ?? ''))
      : null;

  const card = (
    <div
      className={`w-full bg-white shadow-xl flex flex-col overflow-hidden ${
        zenAnimations ? '' : 'animate-scale-up'
      } ${
        isCollege
          ? 'max-h-[calc(100dvh-96px)] rounded-xl border border-slate-300'
          : 'max-h-[calc(100dvh-164px)] rounded-3xl border-2 border-rose-200'
      }`}
    >
      {/* ================================================================
          ZONE 1 : EN-TÊTE COMPACT (~56 px) + RAPPEL CONCIS DE L'ÉNONCÉ
         ================================================================ */}
      <div
        className={`shrink-0 px-4 sm:px-6 py-3 border-b flex flex-col gap-2 ${
          isCollege
            ? 'bg-slate-50 border-slate-200'
            : 'bg-rose-50/70 border-rose-100'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`p-2 rounded-xl flex-shrink-0 ${
                isCollege
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-rose-100 text-rose-600'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                className={`text-base sm:text-lg font-black leading-tight truncate ${
                  isCollege ? 'text-slate-900' : 'text-rose-700'
                }`}
              >
                {isCollege ? 'Point méthode' : 'Oups, petit piège !'}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {isCollege
                  ? 'Analyse la correction et la règle ci-dessous avant de poursuivre.'
                  : 'Regarde bien la correction pour ne plus tomber dans le panneau.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSpeakRemediation(question)}
            className={`shrink-0 flex items-center gap-1.5 text-xs font-extrabold px-3 py-2 rounded-xl transition-all active:scale-95 shadow-sm ${
              isCollege
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                : 'bg-white hover:bg-rose-50 text-slate-800 border border-slate-200'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span className="hidden sm:inline">Tout réécouter</span>
          </button>
        </div>

        {/* Rappel compact de l'énoncé (1 à 2 lignes max) */}
        <div
          className="bg-white/90 px-3 py-1.5 rounded-xl border border-slate-200/80 text-xs sm:text-sm font-bold text-slate-800 line-clamp-2"
          title={question.prompt}
        >
          <span className="text-[10px] font-black uppercase text-slate-400 mr-2">Énoncé</span>
          {question.prompt}
        </div>
      </div>

      {/* ================================================================
          ZONE 2 : CORPS EN 2 COLONNES SUR LG+ (DÉFILABLE SI CONTENU RICHE)
         ================================================================ */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* COLONNE GAUCHE (5/12) : COMPARAISON + FIGURE / CARTE BORNÉE */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {dictationDiff ? (
              <div className="flex flex-col gap-2.5">
                {/* Ta saisie (diff lettre-par-lettre) */}
                <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 flex flex-col gap-1.5">
                  <span className="text-[11px] font-extrabold text-rose-700 flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    Ta saisie (comparaison lettre par lettre)
                  </span>
                  <div className="flex flex-wrap items-center gap-0.5 font-mono text-base sm:text-lg font-black leading-snug">
                    {dictationDiff.userSegments.map((seg, idx) => {
                      if (seg.char === ' ') {
                        return (
                          <span key={`u_${idx}`} className="inline-block w-2.5" aria-hidden="true">
                            &nbsp;
                          </span>
                        );
                      }
                      const cls =
                        seg.status === 'equal'
                          ? 'bg-emerald-100 text-emerald-900 px-1 rounded'
                          : seg.status === 'accent'
                          ? 'bg-amber-200 text-amber-950 px-1 rounded underline decoration-amber-600'
                          : 'bg-rose-200 text-rose-950 px-1 rounded line-through';
                      return (
                        <span key={`u_${idx}`} className={cls}>
                          {seg.char}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Bonne réponse (repères des lettres manquantes / accents) */}
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-col gap-1.5">
                  <span className="text-[11px] font-extrabold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                    Bonne orthographe
                  </span>
                  <div className="flex flex-wrap items-center gap-0.5 font-mono text-base sm:text-lg font-black leading-snug">
                    {dictationDiff.expectedSegments.map((seg, idx) => {
                      if (seg.char === ' ') {
                        return (
                          <span key={`e_${idx}`} className="inline-block w-2.5" aria-hidden="true">
                            &nbsp;
                          </span>
                        );
                      }
                      const cls =
                        seg.status === 'equal'
                          ? 'text-emerald-900 px-0.5'
                          : seg.status === 'accent'
                          ? 'bg-amber-200 text-amber-950 px-1 rounded ring-1 ring-amber-400'
                          : 'bg-emerald-200 text-emerald-950 px-1 rounded ring-1 ring-emerald-500 underline';
                      return (
                        <span key={`e_${idx}`} className={cls}>
                          {seg.char}
                        </span>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-bold text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded bg-emerald-200 border border-emerald-500 inline-block" />
                      Lettre oubliée / à corriger
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded bg-amber-200 border border-amber-500 inline-block" />
                      Accent
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {/* Ta réponse */}
                <div className="p-3 rounded-xl bg-rose-50/90 border border-rose-200 flex flex-col gap-0.5">
                  <span className="text-[11px] font-extrabold text-rose-700 flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    Ta réponse
                  </span>
                  <span className="text-sm sm:text-base font-bold text-rose-950 line-through break-words">
                    {formatAnswerDisplay(userAnswer, question, false)}
                  </span>
                </div>

                {/* Bonne réponse */}
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-col gap-0.5">
                  <span className="text-[11px] font-extrabold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                    Bonne réponse
                  </span>
                  <span className="text-base sm:text-lg font-black text-emerald-950 break-words">
                    {formatAnswerDisplay(question.correctAnswer, question, true)}
                  </span>
                </div>
              </div>
            )}

            {/* Figure géométrique compacte si présente */}
            {question.geometryPayload && (
              <div className="w-full">
                <GeometryFigure payload={question.geometryPayload} compact={true} />
              </div>
            )}

            {/* Carte d'Europe corrigée bornée en hauteur si présente */}
            {question.europeMapPayload && (
              <div className="w-full max-h-[240px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1">
                <EuropeMap
                  payload={question.europeMapPayload}
                  disabled={true}
                  showSolution={true}
                />
              </div>
            )}
          </div>

          {/* COLONNE DROITE (7/12) : RÈGLE RAPIDE / FICHE MÉMO / MINI-TEST ACTIF */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Commutateur d'onglets disponible pour TOUS les niveaux */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div
                className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 border border-slate-200 gap-1"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'rule'}
                  onClick={() => setActiveTab('rule')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                    activeTab === 'rule'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
                  <span>Règle rapide</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'memo'}
                  onClick={() => setActiveTab('memo')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                    activeTab === 'memo'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-indigo-700 hover:bg-indigo-50'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isCollege ? 'Fiche Méthode' : 'Fiche Mémo'}</span>
                  {wasRepeatedCm1Lacune && (
                    <span className="text-[10px] bg-amber-300 text-slate-950 px-1.5 py-0.5 rounded-full font-black">
                      Prioritaire
                    </span>
                  )}
                </button>

                {miniCheckQuestion && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'minicheck'}
                    onClick={() => setActiveTab('minicheck')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                      activeTab === 'minicheck'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : wasRepeatedCm1Lacune
                        ? 'bg-amber-100 text-amber-950 border border-amber-300 hover:bg-amber-200'
                        : 'text-emerald-800 hover:bg-emerald-50'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Tester sur un exemple proche</span>
                    {miniResult === 'correct' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                    )}
                  </button>
                )}
              </div>

              {activeTab === 'memo' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakText(buildLessonSheetSpeechText(lessonSheet))}
                    className="text-xs font-extrabold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Écouter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      onOpenCm1SheetModal(lessonSheet);
                    }}
                    className="text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                    title="Ouvrir la fiche en grand"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* CONTENU ONGLET 1 : RÈGLE RAPIDE */}
            {activeTab === 'rule' && (
              <div
                className={`p-4 sm:p-5 rounded-2xl border flex flex-col gap-3 ${
                  isCollege
                    ? 'bg-indigo-50/40 border-indigo-200'
                    : 'bg-amber-50/75 border-amber-200'
                }`}
                title={`${comp.sourceRef} (${comp.code})`}
              >
                <div className="flex items-center gap-2">
                  <GraduationCap
                    className={`w-4 h-4 flex-shrink-0 ${
                      isCollege ? 'text-indigo-700' : 'text-amber-700'
                    }`}
                  />
                  <span
                    className={`text-xs font-black uppercase tracking-wider ${
                      isCollege ? 'text-indigo-900' : 'text-amber-900'
                    }`}
                  >
                    {question.ruleTitle || 'Règle à retenir'}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-slate-900 font-semibold leading-relaxed">
                  {question.explanation}
                </p>

                {(question.postAnswerMnemonic || question.foxTip) && (
                  <div
                    className={`pt-2.5 border-t text-xs sm:text-sm font-extrabold flex flex-col gap-2 ${
                      isCollege
                        ? 'border-indigo-200/80 text-indigo-900'
                        : 'border-amber-200 text-orange-800'
                    }`}
                  >
                    {question.postAnswerMnemonic && (
                      <div className="flex items-start gap-2">
                        <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="mr-1">Moyen mnémotechnique :</span>
                          <span className="font-bold">{question.postAnswerMnemonic}</span>
                        </div>
                      </div>
                    )}
                    {question.foxTip && (
                      <div className="flex items-start gap-2">
                        <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="mr-1">
                            {level === '3EME'
                              ? 'Point méthode Brevet :'
                              : isCollege
                              ? 'Point méthode :'
                              : 'Astuce de Kitsune :'}
                          </span>
                          <span className="font-bold">{question.foxTip}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={`pt-2 border-t flex items-center justify-between gap-2 flex-wrap ${
                    isCollege ? 'border-indigo-200/70' : 'border-amber-200/70'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-600 truncate">
                    {lessonSheet.icon} Fiche liée : <strong>{lessonSheet.title}</strong>
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('memo')}
                      className="text-xs font-extrabold text-indigo-700 hover:text-indigo-900 whitespace-nowrap underline"
                    >
                      Voir la fiche →
                    </button>
                    {miniCheckQuestion && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('minicheck')}
                        className="text-xs font-extrabold text-emerald-700 hover:text-emerald-900 whitespace-nowrap flex items-center gap-1"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Tester (optionnel)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* CONTENU ONGLET 2 : FICHE MÉMO EMBARQUÉE (TOUS NIVEAUX) */}
            {activeTab === 'memo' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg flex-shrink-0">{lessonSheet.icon}</span>
                    <h4 className="text-sm sm:text-base font-black text-indigo-950 truncate">
                      {lessonSheet.title}
                    </h4>
                  </div>
                  {lessonSheet.isAutoSynthesized && (
                    <span className="text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full flex-shrink-0">
                      Synthèse rapide
                    </span>
                  )}
                </div>
                <Cm1LessonSheetBody sheet={lessonSheet} compact={true} />
              </div>
            )}

            {/* CONTENU ONGLET 3 : MINI-VÉRIFICATION ACTIVE IMMÉDIATE (ZÉRO SCROLL, ZÉRO MALUS) */}
            {activeTab === 'minicheck' && miniCheckQuestion && (
              <div className="p-3.5 sm:p-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <Zap className="w-3 h-3" />
                      Exemple proche • Sans malus
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(miniCheckQuestion.textToSpeak || miniCheckQuestion.prompt)
                    }
                    className="text-xs font-extrabold bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors flex-shrink-0"
                    title="Écouter l'exemple proche"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Écouter</span>
                  </button>
                </div>

                <p className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {miniCheckQuestion.prompt}
                </p>

                {/* FORMAT COMPACT 1 : QCM EN GRILLE 2 COLONNES */}
                {miniCheckQuestion.type === 'multiple_choice' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {miniCheckMcqOptions.map((opt) => {
                      const isCorrectOpt = opt === String(miniCheckQuestion.correctAnswer);
                      const isPicked = miniSelectedAnswer === opt;
                      let btnClass =
                        'bg-white hover:bg-emerald-50 border-slate-200 hover:border-emerald-400 text-slate-900';

                      if (miniResult !== 'idle') {
                        if (isCorrectOpt) {
                          btnClass =
                            'bg-emerald-100 border-emerald-500 text-emerald-950 ring-1 ring-emerald-400';
                        } else if (isPicked) {
                          btnClass = 'bg-rose-100 border-rose-400 text-rose-950 line-through';
                        } else {
                          btnClass = 'bg-slate-50 border-slate-200 text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={miniResult !== 'idle'}
                          onClick={() => handleMiniCheckSubmit(opt)}
                          className={`min-h-[44px] px-3 py-2 rounded-xl border-2 text-left text-xs sm:text-sm font-bold transition-all active:scale-[0.98] ${btnClass}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* FORMAT COMPACT 2 : SAISIE NUMÉRIQUE SUR UNE LIGNE */}
                {miniCheckQuestion.type === 'numeric_input' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleMiniCheckSubmit(miniNumericInput);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      inputMode={miniCheckQuestion.allowDecimal === false ? 'numeric' : 'decimal'}
                      value={miniNumericInput}
                      disabled={miniResult !== 'idle'}
                      onChange={(e) => setMiniNumericInput(e.target.value)}
                      placeholder="Ta réponse..."
                      className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border-2 border-slate-300 focus:border-emerald-500 bg-white text-base font-black text-slate-900 outline-none disabled:bg-slate-100"
                    />
                    {miniCheckQuestion.numericUnit && (
                      <span className="text-sm font-black text-slate-700 px-1">
                        {miniCheckQuestion.numericUnit}
                      </span>
                    )}
                    <button
                      type="submit"
                      disabled={miniResult !== 'idle' || !miniNumericInput.trim()}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-black text-sm transition-colors whitespace-nowrap"
                    >
                      Vérifier
                    </button>
                  </form>
                )}

                {/* RETOUR IMMÉDIAT BIENVEILLANT */}
                {miniResult === 'correct' && (
                  <div className="p-3 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-950 flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-0.5 text-xs sm:text-sm">
                      <div className="font-black flex items-center gap-1.5 flex-wrap">
                        <span>Bravo, tu viens d&apos;appliquer la règle !</span>
                        <span className="inline-flex items-center gap-1 text-[11px] bg-amber-300 text-slate-950 px-2 py-0.5 rounded-full font-black">
                          <Star className="w-3 h-3 fill-slate-950" />
                          +1 étoile d&apos;effort
                        </span>
                      </div>
                      <span className="text-emerald-900/90 font-medium">
                        On la reverra tranquillement demain pour valider la mémorisation.
                      </span>
                    </div>
                  </div>
                )}

                {miniResult === 'wrong' && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-slate-900 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-0.5 text-xs sm:text-sm">
                      <span className="font-black text-amber-950">
                        Pas de souci (zéro malus) ! Bonne réponse :{' '}
                        <span className="text-emerald-800">
                          {String(miniCheckQuestion.correctAnswer)}
                          {miniCheckQuestion.numericUnit ? ` ${miniCheckQuestion.numericUnit}` : ''}
                        </span>
                      </span>
                      <span className="text-slate-700 font-medium line-clamp-2">
                        {miniCheckQuestion.explanation}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================================================================
          ZONE 3 : PIED DE CARTE TOUJOURS VISIBLE (ZÉRO SCROLL OBLIGATOIRE)
         ================================================================ */}
      <div className="shrink-0 sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-slate-200 px-4 sm:px-6 py-3">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onContinue();
          }}
          className={`w-full min-h-[52px] active:scale-[0.99] text-white font-black text-base sm:text-lg py-3 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 ${
            isCollege
              ? 'bg-indigo-700 hover:bg-indigo-800 rounded-xl'
              : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          <span>J&apos;ai compris, question suivante</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  if (!isCollege) {
    return (
      <div className="max-w-5xl mx-auto w-full">
        <KitsunePeekStage
          mode="remediation"
          dailyState={kitsuneDaily}
          muted={!autoSpeech}
          isRedemption={isRedemption}
        >
          {card}
        </KitsunePeekStage>
      </div>
    );
  }

  return <div className="max-w-5xl mx-auto w-full">{card}</div>;
};
