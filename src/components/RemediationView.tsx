import React, { useState, useEffect } from 'react';
import { Level, Question, isCollegeLevel } from '../types';
import { resolveQuestionCompetence } from '../data/curriculumReferentiel';
import {
  Cm1LessonSheet,
  resolveCm1LessonSheet,
  buildCm1SheetSpeechText,
} from '../data/cm1LessonSheets';
import { Cm1LessonSheetBody } from './LessonSheetModal';
import { GeometryFigure } from './exercises/GeometryFigure';
import { EuropeMap } from './exercises/EuropeMap';
import { KitsunePeekStage } from './KitsuneStage';
import { KitsuneDailyState } from '../utils/kitsuneDaily';
import { speakText, stopSpeech } from '../utils/speech';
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
} from 'lucide-react';

export interface RemediationViewProps {
  level: Level;
  question: Question;
  userAnswer: any;
  wasRepeatedCm1Lacune?: boolean;
  kitsuneDaily: KitsuneDailyState;
  autoSpeech: boolean;
  isRedemption?: boolean;
  onSpeakRemediation: (question: Question) => void;
  onOpenCm1SheetModal: (sheet: Cm1LessonSheet) => void;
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

export const RemediationView: React.FC<RemediationViewProps> = ({
  level,
  question,
  userAnswer,
  wasRepeatedCm1Lacune = false,
  kitsuneDaily,
  autoSpeech,
  isRedemption = false,
  onSpeakRemediation,
  onOpenCm1SheetModal,
  onContinue,
}) => {
  const isCollege = isCollegeLevel(level);
  const cm1Sheet: Cm1LessonSheet | null =
    level === 'CM1' ? resolveCm1LessonSheet(question) : null;

  // Commutateur d'onglets CM1 : auto sur 'memo' si erreur répétée, sinon 'rule'
  const [activeTab, setActiveTab] = useState<'rule' | 'memo'>(
    cm1Sheet && wasRepeatedCm1Lacune ? 'memo' : 'rule'
  );

  useEffect(() => {
    setActiveTab(cm1Sheet && wasRepeatedCm1Lacune ? 'memo' : 'rule');
  }, [question.id, wasRepeatedCm1Lacune, cm1Sheet]);

  const comp = resolveQuestionCompetence(question);

  const card = (
    <div
      className={`w-full bg-white shadow-xl flex flex-col overflow-hidden animate-scale-up ${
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

          {/* COLONNE DROITE (7/12) : RÈGLE À RETENIR / ONGLET FICHE MÉMO CM1 */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Commutateur d'onglets uniquement pour CM1 avec Fiche Mémo */}
            {cm1Sheet && (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div
                  className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 gap-1"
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
                    <span>Fiche Mémo</span>
                    {wasRepeatedCm1Lacune && (
                      <span className="text-[10px] bg-amber-300 text-slate-950 px-1.5 py-0.5 rounded-full font-black">
                        Prioritaire
                      </span>
                    )}
                  </button>
                </div>

                {activeTab === 'memo' && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakText(buildCm1SheetSpeechText(cm1Sheet))}
                      className="text-xs font-extrabold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Écouter</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        onOpenCm1SheetModal(cm1Sheet);
                      }}
                      className="text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                      title="Ouvrir la fiche en grand"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* CONTENU ONGLET : RÈGLE RAPIDE (OU CAS GÉNÉRAL HORS CM1) */}
            {(!cm1Sheet || activeTab === 'rule') && (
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

                {question.foxTip && (
                  <div
                    className={`pt-2.5 border-t text-xs sm:text-sm font-extrabold flex items-start gap-2 ${
                      isCollege
                        ? 'border-indigo-200/80 text-indigo-900'
                        : 'border-amber-200 text-orange-800'
                    }`}
                  >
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

                {cm1Sheet && (
                  <div className="pt-2 border-t border-amber-200/70 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-600 truncate">
                      {cm1Sheet.icon} Fiche liée : <strong>{cm1Sheet.title}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('memo')}
                      className="text-xs font-extrabold text-indigo-700 hover:text-indigo-900 whitespace-nowrap underline"
                    >
                      Voir la fiche →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* CONTENU ONGLET : FICHE MÉMO CM1 EMBARQUÉE */}
            {cm1Sheet && activeTab === 'memo' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-1">
                  <span className="text-lg">{cm1Sheet.icon}</span>
                  <h4 className="text-sm sm:text-base font-black text-indigo-950 truncate">
                    {cm1Sheet.title}
                  </h4>
                </div>
                <Cm1LessonSheetBody sheet={cm1Sheet} compact={true} />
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
