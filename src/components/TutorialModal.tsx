import React, { useState, useEffect, useCallback } from 'react';
import { Level, isCollegeLevel } from '../types';
import {
  TutorialStep,
  TutorialUiPill,
  TutorialVisualIcon,
  getStudentTutorialCycle,
  getStudentTutorialHeaderMeta,
  getStudentTutorialSteps,
  PARENT_TUTORIAL_HEADER,
  PARENT_TUTORIAL_STEPS,
} from '../data/tutorialsContent';
import { FoxMascot } from './FoxMascot';
import { speakText, stopSpeech } from '../utils/speech';
import {
  Sparkles,
  Lightbulb,
  RefreshCw,
  Award,
  Rocket,
  Compass,
  Target,
  BookOpen,
  ShieldCheck,
  Brain,
  Sliders,
  ClipboardCheck,
  Heart,
  HardDrive,
  GraduationCap,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
} from 'lucide-react';

export interface TutorialModalProps {
  mode: 'student' | 'parent';
  level?: Level;
  screenTimeEnabled?: boolean;
  mathToolboxEnabled?: boolean;
  speechRate?: number;
  zenAnimations?: boolean;
  onClose: () => void;
}

const PILL_TONE_CLASSES: Record<TutorialUiPill['tone'], string> = {
  amber: 'bg-amber-50 border-amber-200 text-amber-900',
  indigo: 'bg-indigo-50 border-indigo-200 text-indigo-900',
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  slate: 'bg-slate-100 border-slate-200 text-slate-800',
  orange: 'bg-orange-50 border-orange-200 text-orange-900',
  teal: 'bg-teal-50 border-teal-200 text-teal-900',
};

function renderVisualIcon(icon: TutorialVisualIcon, className: string) {
  switch (icon) {
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'lightbulb':
      return <Lightbulb className={className} />;
    case 'refresh':
      return <RefreshCw className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'target':
      return <Target className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'sliders':
      return <Sliders className={className} />;
    case 'clipboard':
      return <ClipboardCheck className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'harddrive':
      return <HardDrive className={className} />;
  }
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  mode,
  level = 'CE2',
  screenTimeEnabled = false,
  mathToolboxEnabled = false,
  speechRate,
  zenAnimations = false,
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isReading, setIsReading] = useState(false);

  const steps: TutorialStep[] =
    mode === 'parent'
      ? PARENT_TUTORIAL_STEPS
      : getStudentTutorialSteps({
          level,
          screenTimeEnabled,
          mathToolboxEnabled,
        });

  const headerMeta =
    mode === 'parent'
      ? PARENT_TUTORIAL_HEADER
      : getStudentTutorialHeaderMeta(level);

  const studentCycle = getStudentTutorialCycle(level);
  const isPrimaryStudent = mode === 'student' && !isCollegeLevel(level);
  const isCycle2 = mode === 'student' && studentCycle === 'primaire-c2';

  const currentStep = steps[stepIndex] || steps[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  const stopReadingNow = useCallback(() => {
    stopSpeech();
    setIsReading(false);
  }, []);

  const handleClose = useCallback(() => {
    stopReadingNow();
    onClose();
  }, [stopReadingNow, onClose]);

  const goToStep = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= steps.length) return;
      stopReadingNow();
      setStepIndex(nextIndex);
    },
    [steps.length, stopReadingNow]
  );

  // Arrêt automatique de la synthèse vocale au démontage
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  // Navigation clavier accessible : Échap, Flèche gauche, Flèche droite
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (stepIndex < steps.length - 1) {
          goToStep(stepIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (stepIndex > 0) {
          goToStep(stepIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [handleClose, goToStep, stepIndex, steps.length]);

  const handleToggleSpeak = () => {
    if (isReading) {
      stopReadingNow();
      return;
    }
    if (!currentStep.speechText) return;
    setIsReading(true);
    speakText(
      currentStep.speechText,
      () => {
        setIsReading(false);
      },
      speechRate
    );
  };

  const headerGradient =
    mode === 'parent'
      ? 'bg-gradient-to-r from-slate-900 to-slate-800 text-white'
      : isCycle2
      ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white'
      : studentCycle === 'primaire-c3'
      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
      : 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white';

  const accentBadgeBg =
    mode === 'parent'
      ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
      : isCycle2
      ? 'bg-orange-100 text-orange-900 border-orange-200'
      : 'bg-indigo-50 text-indigo-800 border-indigo-200';

  const iconBoxClasses =
    mode === 'parent'
      ? 'bg-slate-100 text-indigo-700 border-slate-200'
      : isCycle2
      ? 'bg-orange-100 text-orange-700 border-orange-200'
      : 'bg-indigo-100 text-indigo-700 border-indigo-200';

  const primaryBtnClasses =
    mode === 'parent'
      ? 'bg-slate-900 hover:bg-slate-800 text-white'
      : isCycle2
      ? 'bg-orange-600 hover:bg-orange-700 text-white'
      : 'bg-indigo-600 hover:bg-indigo-700 text-white';

  const dotActiveClass =
    mode === 'parent'
      ? 'bg-slate-900 w-7'
      : isCycle2
      ? 'bg-orange-600 w-7'
      : 'bg-indigo-600 w-7';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      className="fixed inset-0 z-[60] bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className={`bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-h-[92dvh] ${
          zenAnimations ? '' : 'animate-scale-up'
        }`}
      >
        {/* EN-TÊTE */}
        <div className={`px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0 ${headerGradient}`}>
          <div className="flex items-center gap-3 min-w-0">
            {isPrimaryStudent ? (
              <div className="w-11 h-11 rounded-2xl bg-white/95 border border-white/50 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
                <FoxMascot
                  level={level}
                  mood={isLast ? 'victory' : 'happy'}
                  size="sm"
                  showSpeechBubble={false}
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-5 h-5 text-amber-300" />
              </div>
            )}
            <div className="min-w-0">
              <h2
                id="tutorial-modal-title"
                className="text-base sm:text-lg font-black leading-tight truncate"
              >
                {headerMeta.title}
              </h2>
              <p className="text-xs text-white/80 truncate">{headerMeta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-3 rounded-xl text-xs font-extrabold text-white/85 hover:text-white hover:bg-white/15 transition-colors"
            >
              Passer
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Fermer le didacticiel"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CORPS STRUCTURÉ (CALÉ SANS SCROLL SUR 1024×768) */}
        <div className="p-4 sm:p-6 flex-1 overflow-y-auto flex flex-col gap-4">
          {/* Ligne repère + bouton Écouter (mode élève) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-black uppercase tracking-wide ${accentBadgeBg}`}
            >
              <span>{currentStep.badge}</span>
              <span className="opacity-60">/ {steps.length}</span>
            </span>

            {mode === 'student' && (
              <button
                type="button"
                onClick={handleToggleSpeak}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border-2 font-extrabold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95 ${
                  isReading
                    ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm'
                    : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-900'
                }`}
              >
                {isReading ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>Arrêter la lecture</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>🔊 Écouter cette étape</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Encadré principal illustré */}
          <div className="rounded-2xl border-2 border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 flex flex-col gap-3.5">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center flex-shrink-0 ${iconBoxClasses}`}
              >
                {renderVisualIcon(currentStep.visualIcon, 'w-6 h-6')}
              </div>
              <div className="min-w-0 flex-1">
                <h3
                  className={`font-black text-slate-900 leading-snug ${
                    isCycle2 ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                  }`}
                >
                  {currentStep.title}
                </h3>
                <p
                  className={`text-slate-600 mt-1 leading-relaxed ${
                    isCycle2 ? 'text-sm sm:text-base font-medium' : 'text-sm'
                  }`}
                >
                  {currentStep.summary}
                </p>
              </div>
            </div>

            {/* Badges visuels réalistes de l'application */}
            {currentStep.uiPills.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {currentStep.uiPills.map((pill) => (
                  <span
                    key={pill.label}
                    className={`inline-flex items-center px-3 py-1 rounded-xl border text-xs font-extrabold shadow-sm ${
                      PILL_TONE_CLASSES[pill.tone]
                    }`}
                  >
                    {pill.label}
                  </span>
                ))}
              </div>
            )}

            {/* Points clés (2 à 3 max) */}
            <ul className="flex flex-col gap-2 pt-1">
              {currentStep.points.map((point, idx) => (
                <li
                  key={idx}
                  className={`flex items-start gap-2.5 text-slate-800 leading-relaxed ${
                    isCycle2 ? 'text-sm sm:text-base' : 'text-sm'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 mt-1 flex-shrink-0 ${
                      isCycle2 ? 'text-orange-600' : 'text-emerald-600'
                    }`}
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* PIED DE MODALE : PROGRESSION + NAVIGATION */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Indicateur d'étape + pastilles cliquables */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-extrabold text-slate-500 whitespace-nowrap">
              Étape {stepIndex + 1} / {steps.length}
            </span>
            <div className="flex items-center gap-1" role="tablist" aria-label="Étapes du didacticiel">
              {steps.map((s, idx) => {
                const active = idx === stepIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Aller à l'étape ${idx + 1} : ${s.title}`}
                    onClick={() => goToStep(idx)}
                    className="min-h-[44px] px-1 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
                  >
                    <span
                      className={`h-2.5 rounded-full transition-all ${
                        active ? dotActiveClass : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Boutons Précédent / Suivant */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => goToStep(stepIndex - 1)}
              disabled={isFirst}
              className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-extrabold text-sm flex items-center justify-center gap-1.5 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Précédent</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  handleClose();
                } else {
                  goToStep(stepIndex + 1);
                }
              }}
              className={`min-h-[44px] flex-1 sm:flex-initial px-5 py-2 rounded-xl font-black text-sm shadow-sm active:scale-95 flex items-center justify-center gap-1.5 transition-all ${primaryBtnClasses}`}
            >
              <span>{isLast ? headerMeta.finishLabel : 'Suivant'}</span>
              {!isLast && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
