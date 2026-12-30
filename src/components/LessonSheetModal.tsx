import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Lightbulb,
  Wrench,
  AlertTriangle,
  Brain,
  Volume2,
  X,
  Zap,
  CheckCircle2,
  XCircle,
  Sparkles,
  Clock,
  GraduationCap,
  ChevronRight,
} from 'lucide-react';
import { Level, isCollegeLevel } from '../types';
import { LEVEL_CURRICULUM_META } from '../data/curriculumReferentiel';
import {
  LessonSheet,
  LessonSheetSubjectGroup,
  buildLessonSheetSpeechText,
  getLessonSheetsForLevel,
  getViewedLessonSheetIds,
  markLessonSheetViewed,
} from '../utils/lessonSheetResolver';
import { speakText, stopSpeech } from '../utils/speech';

interface Cm1LessonSheetBodyProps {
  sheet: LessonSheet;
  compact?: boolean;
  layout?: 'single' | 'two-col';
}

/**
 * Contenu cognitif standardisé en 4 blocs d'une Fiche Mémo
 * - `layout="single"` (défaut) : empilement vertical pour la modale plein écran
 * - `layout="two-col"` : grille 2 colonnes « zéro-scroll » pour la remédiation embarquée,
 *   avec gabarit allégé dédié Cycle 2 (CE1/CE2) en 3 mini-blocs aérés.
 */
export const Cm1LessonSheetBody: React.FC<Cm1LessonSheetBodyProps> = ({
  sheet,
  compact = false,
  layout = 'single',
}) => {
  const isCycle2Sheet =
    sheet.cycle === 'CYCLE_2' ||
    (Array.isArray(sheet.levels) &&
      sheet.levels.length > 0 &&
      sheet.levels.every((lvl) => lvl === 'CE1' || lvl === 'CE2'));

  const showShortVisualTable =
    Boolean(sheet.visualTable) && (sheet.visualTable?.rows.length ?? 0) <= 4;

  const renderCompactVisualTable = () => {
    if (!sheet.visualTable || !showShortVisualTable) return null;
    return (
      <div className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50/70">
        <div className="px-2.5 py-1 bg-slate-100 border-b border-slate-200 text-[11px] font-extrabold text-slate-700">
          📊 {sheet.visualTable.caption}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px] sm:text-xs">
            <thead>
              <tr className="bg-white border-b border-slate-200">
                {sheet.visualTable.headers.map((h, i) => (
                  <th
                    key={i}
                    className="px-2 py-1 font-black text-slate-700 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sheet.visualTable.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={rIdx % 2 === 0 ? 'bg-slate-50/60' : 'bg-white'}
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-2 py-1 border-t border-slate-100 ${
                        cIdx === 0
                          ? 'font-extrabold text-indigo-950'
                          : 'font-medium text-slate-700'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // GABARIT ALLÉGÉ CYCLE 2 (CE1 / CE2) EN MODE REMÉDIATION COMPACT 2 COLONNES
  if (compact && layout === 'two-col' && isCycle2Sheet) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-left items-stretch">
        {/* COLONNE GAUCHE : LA RÈGLE + EXEMPLE ILLUSTRÉ */}
        <div className="p-3 rounded-xl bg-indigo-50/90 border border-indigo-200 flex flex-col justify-between gap-2.5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-indigo-900 font-black text-xs uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 text-indigo-600 flex-shrink-0" />
              <span>La règle</span>
            </div>
            <p className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
              {sheet.keyRule}
            </p>
          </div>

          {renderCompactVisualTable()}

          <div className="p-2.5 rounded-xl bg-white/95 border border-indigo-100 flex flex-col gap-0.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              🔍 Exemple illustré
            </span>
            <p className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
              {sheet.workedExample.situation}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-emerald-800 leading-snug">
              ➔ {sheet.workedExample.resolution}
            </p>
          </div>
        </div>

        {/* COLONNE DROITE : PIÈGE / BON RÉFLEXE + ASTUCE DE KITSUNE */}
        <div className="flex flex-col justify-between gap-2.5">
          <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-slate-800 font-black text-xs uppercase tracking-wider">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
              <span>Piège / Bon réflexe</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col gap-0.5">
                <span className="text-[11px] font-black text-rose-700 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  Piège
                </span>
                <p className="text-xs sm:text-sm font-semibold text-rose-950 leading-snug">
                  {sheet.trap.wrong}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-col gap-0.5">
                <span className="text-[11px] font-black text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                  Bon réflexe
                </span>
                <p className="text-xs sm:text-sm font-bold text-emerald-950 leading-snug">
                  {sheet.trap.right}
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-300 flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-200/80 text-amber-900 flex-shrink-0">
              <Brain className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-black text-amber-900 uppercase tracking-wider">
                Astuce de Kitsune
              </span>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                {sheet.mnemonic}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // GRILLE 2 COLONNES COMPACTE POUR CYCLE 3 & CYCLE 4 (REMÉDIATION ZÉRO-SCROLL)
  if (layout === 'two-col') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-left items-start">
        {/* COLONNE GAUCHE : 1. L'ESSENTIEL + 2. LA MÉTHODE PAS-À-PAS */}
        <div className="flex flex-col gap-2.5">
          <div className="p-3 rounded-xl bg-indigo-50/90 border border-indigo-200 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-indigo-900 font-black text-xs uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 text-indigo-600 flex-shrink-0" />
              <span>1. L&apos;essentiel</span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
              {sheet.keyRule}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col gap-2 shadow-sm">
            <div className="flex items-center gap-1.5 text-slate-900 font-black text-xs uppercase tracking-wider">
              <Wrench className="w-4 h-4 text-orange-500 flex-shrink-0" />
              <span>2. La méthode pas-à-pas</span>
            </div>
            <ol className="flex flex-col gap-1.5">
              {sheet.methodSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-800 border border-orange-300 font-black text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-800 font-medium leading-snug">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
            {renderCompactVisualTable()}
          </div>
        </div>

        {/* COLONNE DROITE : EXEMPLE RÉSOLU + 3. PIÈGE / BON RÉFLEXE + 4. ASTUCE MÉMO */}
        <div className="flex flex-col gap-2.5">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              🔍 Exemple résolu
            </span>
            <p className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
              {sheet.workedExample.situation}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-emerald-800 leading-snug">
              ➔ {sheet.workedExample.resolution}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-slate-800 font-black text-xs uppercase tracking-wider">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
              <span>3. Piège / Bon réflexe</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col gap-0.5">
                <span className="text-[11px] font-black text-rose-700 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  Piège fréquent
                </span>
                <p className="text-xs font-semibold text-rose-950 leading-snug">
                  {sheet.trap.wrong}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-col gap-0.5">
                <span className="text-[11px] font-black text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                  Bon réflexe
                </span>
                <p className="text-xs font-bold text-emerald-950 leading-snug">
                  {sheet.trap.right}
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-300 flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-200/80 text-amber-900 flex-shrink-0">
              <Brain className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-black text-amber-900 uppercase tracking-wider">
                4. Astuce mémo
              </span>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                {sheet.mnemonic}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const blockPad = compact ? 'p-3 sm:p-3.5 rounded-xl' : 'p-4 sm:p-5 rounded-2xl';
  return (
    <div className={`flex flex-col ${compact ? 'gap-2.5' : 'gap-4'} text-left`}>
      {/* BLOC 1 : L'ESSENTIEL À RETENIR */}
      <div className={`${blockPad} bg-indigo-50/90 border border-indigo-200 flex flex-col gap-1.5`}>
        <div className="flex items-center gap-2 text-indigo-900 font-black text-xs uppercase tracking-wider">
          <Lightbulb className="w-4 h-4 text-indigo-600 flex-shrink-0" />
          <span>1. L&apos;essentiel à retenir</span>
        </div>
        <p className={`${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} font-bold text-slate-900 leading-relaxed`}>
          {sheet.keyRule}
        </p>
      </div>

      {/* BLOC 2 : LA MÉTHODE PAS-À-PAS + TABLEAU VISUEL + EXEMPLE RÉSOLU */}
      <div className={`${blockPad} bg-white border border-slate-200 flex flex-col ${compact ? 'gap-2.5' : 'gap-3.5'} shadow-sm`}>
        <div className="flex items-center gap-2 text-slate-900 font-black text-xs uppercase tracking-wider">
          <Wrench className="w-4 h-4 text-orange-500 flex-shrink-0" />
          <span>2. La méthode pas-à-pas</span>
        </div>

        <ol className={`flex flex-col ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
          {sheet.methodSteps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-orange-100 text-orange-800 border border-orange-300 font-black text-[11px] flex items-center justify-center flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span className={`${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} text-slate-800 font-medium leading-relaxed`}>
                {step}
              </span>
            </li>
          ))}
        </ol>

        {/* TABLEAU VISUEL DE REPÈRES */}
        {sheet.visualTable && !compact && (
          <div className="mt-1 rounded-xl border border-slate-200 overflow-hidden bg-slate-50/70">
            <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 text-xs font-extrabold text-slate-700">
              📊 {sheet.visualTable.caption}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-white border-b border-slate-200">
                    {sheet.visualTable.headers.map((h, i) => (
                      <th
                        key={i}
                        className="px-3 py-2 font-black text-slate-700 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sheet.visualTable.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={rIdx % 2 === 0 ? 'bg-slate-50/60' : 'bg-white'}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3 py-2 border-t border-slate-100 ${
                            cIdx === 0 ? 'font-extrabold text-indigo-950' : 'font-medium text-slate-700'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* EXEMPLE RÉSOLU ("WORKED EXAMPLE") */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-1">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            🔍 Exemple résolu
          </span>
          <p className="text-xs sm:text-sm font-bold text-slate-800">
            {sheet.workedExample.situation}
          </p>
          <p className="text-xs sm:text-sm font-semibold text-emerald-800">
            ➔ {sheet.workedExample.resolution}
          </p>
        </div>
      </div>

      {/* BLOC 3 : LE PIÈGE CLASSIQUE (ERREUR VS BON RÉFLEXE) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-slate-800 font-black text-xs sm:text-sm uppercase tracking-wider px-1">
          <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
          <span>3. Le piège classique à éviter</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 flex flex-col gap-1">
            <span className="text-xs font-black text-rose-700 flex items-center gap-1.5">
              <XCircle className="w-4 h-4 flex-shrink-0" />
              Piège fréquent
            </span>
            <p className="text-xs sm:text-sm font-semibold text-rose-950 leading-relaxed">
              {sheet.trap.wrong}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex flex-col gap-1">
            <span className="text-xs font-black text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              Bon réflexe
            </span>
            <p className="text-xs sm:text-sm font-bold text-emerald-950 leading-relaxed">
              {sheet.trap.right}
            </p>
          </div>
        </div>
      </div>

      {/* BLOC 4 : L'ASTUCE MÉMO */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border-2 border-amber-300 flex items-start gap-3 shadow-sm">
        <div className="p-2 rounded-xl bg-amber-200/80 text-amber-900 flex-shrink-0">
          <Brain className="w-5 h-5" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-black text-amber-900 uppercase tracking-wider">
            4. L&apos;astuce mémo pour s&apos;en souvenir à coup sûr
          </span>
          <p className="text-sm sm:text-base font-extrabold text-slate-900 leading-relaxed">
            {sheet.mnemonic}
          </p>
        </div>
      </div>
    </div>
  );
};

interface LessonSheetModalProps {
  sheet: LessonSheet;
  level?: Level;
  profileId?: string | null;
  onClose: () => void;
  /** Affiché lorsqu'on ouvre la fiche depuis l'accueil / le classeur (hors série en cours) */
  onStartFlashQuiz?: (sheet: LessonSheet) => void;
  onSheetViewed?: () => void;
  isRecommendedLacune?: boolean;
}

export const LessonSheetModal: React.FC<LessonSheetModalProps> = ({
  sheet,
  level = 'CM1',
  profileId,
  onClose,
  onStartFlashQuiz,
  onSheetViewed,
  isRecommendedLacune = false,
}) => {
  const isCollege = isCollegeLevel(level);
  const levelLabel = LEVEL_CURRICULUM_META[level].label;

  useEffect(() => {
    markLessonSheetViewed(sheet.id, profileId);
    if (onSheetViewed) onSheetViewed();
  }, [sheet.id, profileId]);

  const handleClose = () => {
    stopSpeech();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-sheet-modal-title"
    >
      <div className="bg-[#FFFDF9] border-3 border-indigo-200 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-up">
        {/* EN-TÊTE DE LA FICHE MÉMO */}
        <div
          className={`text-white px-5 sm:px-7 py-5 flex items-start justify-between gap-4 ${
            isCollege
              ? 'bg-gradient-to-r from-slate-800 via-indigo-900 to-slate-900'
              : 'bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">
              {sheet.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                  {isCollege ? `Fiche Méthode ${levelLabel}` : `Fiche Mémo ${levelLabel}`} • {sheet.subjectGroup}
                </span>
                <span className="text-[11px] font-bold bg-indigo-950/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Lecture ~{sheet.readingSeconds} s
                </span>
                {sheet.isAutoSynthesized && (
                  <span className="text-[11px] font-bold bg-sky-400/25 border border-sky-300/40 px-2.5 py-0.5 rounded-full">
                    Synthèse ciblée
                  </span>
                )}
                {isRecommendedLacune && (
                  <span className="text-[11px] font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    À consolider
                  </span>
                )}
              </div>
              <h3
                id="lesson-sheet-modal-title"
                className="text-lg sm:text-2xl font-black text-white mt-1 leading-snug"
              >
                {sheet.title}
              </h3>
              <p className="text-xs sm:text-sm text-indigo-100 mt-0.5 font-medium">
                {sheet.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors flex-shrink-0"
            title="Fermer la fiche"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BARRE RÉFÉRENTIEL & BOUTON LECTURE VOCALE */}
        <div className="px-5 sm:px-7 py-2.5 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between flex-wrap gap-2">
          <span className="text-[11px] sm:text-xs font-bold text-indigo-900 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-indigo-600 flex-shrink-0" />
            <span>Référentiel : {sheet.referentielSource}</span>
          </span>

          <button
            type="button"
            onClick={() => speakText(buildLessonSheetSpeechText(sheet))}
            className="text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
          >
            <Volume2 className="w-4 h-4" />
            <span>Écouter toute la fiche 🔊</span>
          </button>
        </div>

        {/* CORPS EN 4 BLOCS DÉFILABLE */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1">
          <Cm1LessonSheetBody sheet={sheet} />
        </div>

        {/* PIED D'ACTION */}
        <div className="px-5 sm:px-7 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          {onStartFlashQuiz ? (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl border-2 border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-sm transition-colors"
              >
                Fermer la fiche
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onStartFlashQuiz(sheet);
                }}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 active:scale-95 text-white font-black text-sm sm:text-base shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <Zap className="w-5 h-5 text-amber-200" />
                <span>Vérifier si j&apos;ai compris (3 questions flash)</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-black text-base shadow-md flex items-center justify-center gap-2 transition-all"
            >
              <BookOpen className="w-5 h-5" />
              <span>J&apos;ai retenu la fiche, revenir à mon exercice</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface LessonLibraryModalProps {
  level?: Level;
  profileId?: string | null;
  recommendedEntries: Array<{
    sheet: LessonSheet;
    lacuneCount: number;
    lastErrorAt: string;
  }>;
  onSelectSheet: (sheet: LessonSheet) => void;
  onStartFlashQuiz: (sheet: LessonSheet) => void;
  onClose: () => void;
}

const ALL_SUBJECT_ORDER: LessonSheetSubjectGroup[] = [
  'Orthographe',
  'Français',
  'Mathématiques',
  'Sciences',
  'Histoire-Géo & Culture',
  'Anglais',
  'Langues',
];

/**
 * Classeur multi-niveaux des Fiches Mémo / Fiches Méthode (CE1 → 3ème),
 * avec filtre par matière, suivi des fiches vues et mise en avant des lacunes actives.
 */
export const Cm1LessonLibraryModal: React.FC<LessonLibraryModalProps> = ({
  level = 'CM1',
  profileId,
  recommendedEntries,
  onSelectSheet,
  onStartFlashQuiz,
  onClose,
}) => {
  const isCollege = isCollegeLevel(level);
  const levelLabel = LEVEL_CURRICULUM_META[level].label;
  const levelSheets = useMemo(() => getLessonSheetsForLevel(level), [level]);
  const viewedIds = useMemo(() => getViewedLessonSheetIds(profileId), [profileId]);

  const subjectFilters = useMemo(() => {
    const presentGroups = new Set(levelSheets.map((s) => s.subjectGroup));
    const orderedGroups = ALL_SUBJECT_ORDER.filter((g) => presentGroups.has(g));
    return ['Toutes', 'À réviser', ...orderedGroups] as Array<
      'Toutes' | 'À réviser' | LessonSheetSubjectGroup
    >;
  }, [levelSheets]);

  const [activeFilter, setActiveFilter] = useState<
    'Toutes' | 'À réviser' | LessonSheetSubjectGroup
  >(recommendedEntries.length > 0 ? 'À réviser' : 'Toutes');

  const recommendedMap = new Map(
    recommendedEntries.map((entry) => [entry.sheet.id, entry.lacuneCount])
  );

  const filteredSheets = levelSheets.filter((sheet) => {
    if (activeFilter === 'Toutes') return true;
    if (activeFilter === 'À réviser') return recommendedMap.has(sheet.id);
    return sheet.subjectGroup === activeFilter;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FFFDF9] border-3 border-indigo-200 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-up">
        {/* EN-TÊTE */}
        <div
          className={`text-white px-6 py-5 flex items-center justify-between gap-4 ${
            isCollege
              ? 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900'
              : 'bg-gradient-to-r from-indigo-700 via-indigo-800 to-slate-900'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-md flex-shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-black">
                {isCollege
                  ? `Fiches Méthode & Révision — ${levelLabel}`
                  : `Mon classeur de Fiches Mémo — ${levelLabel}`}
              </h3>
              <p className="text-xs sm:text-sm text-indigo-200">
                {levelSheets.length} fiches synthétiques alignées sur les attendus Éduscol / BO ({LEVEL_CURRICULUM_META[level].cycleLabel})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors"
            title="Fermer le classeur"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* FILTRES PAR MATIÈRE & LACUNES (avec indicateur discret de défilement latéral) */}
        <div className="relative bg-slate-50 border-b border-slate-200">
          <div className="px-6 pr-12 py-3 flex items-center gap-2 overflow-x-auto">
            {subjectFilters.map((filter) => {
              if (filter === 'À réviser' && recommendedEntries.length === 0) return null;
              const isSelected = activeFilter === filter;
              const count =
                filter === 'Toutes'
                  ? levelSheets.length
                  : filter === 'À réviser'
                  ? recommendedEntries.length
                  : levelSheets.filter((s) => s.subjectGroup === filter).length;

              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-black whitespace-nowrap transition-all border ${
                    isSelected
                      ? filter === 'À réviser'
                        ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                        : 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                      : filter === 'À réviser'
                      ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {filter === 'À réviser' ? `🎯 À réviser (${count})` : `${filter} (${count})`}
                </button>
              );
            })}
          </div>
          {/* Fondu latéral droit + flèche subtile sur petits écrans */}
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-50 via-slate-50/90 to-transparent flex items-center justify-end pr-2 md:hidden"
            aria-hidden="true"
          >
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
        </div>

        {/* GRILLE DES FICHES */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSheets.map((sheet) => {
              const lacuneWeight = recommendedMap.get(sheet.id) || 0;
              const isViewed = viewedIds.has(sheet.id);
              return (
                <div
                  key={sheet.id}
                  className={`p-4 rounded-2xl border-2 bg-white flex flex-col justify-between gap-3 transition-all shadow-sm hover:shadow-md ${
                    lacuneWeight > 0
                      ? 'border-amber-300 ring-2 ring-amber-100'
                      : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl p-2.5 bg-slate-50 border border-slate-100 rounded-xl flex-shrink-0">
                      {sheet.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600">
                          {sheet.subjectGroup}
                        </span>
                        {lacuneWeight > 0 ? (
                          <span className="text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full">
                            🎯 Recommandée suite à tes erreurs
                          </span>
                        ) : isViewed ? (
                          <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                            ✓ Consultée
                          </span>
                        ) : null}
                      </div>
                      <h4 className="font-black text-slate-900 text-sm sm:text-base mt-0.5 leading-snug">
                        {sheet.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                        {sheet.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onSelectSheet(sheet)}
                      className="flex-1 py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Lire la fiche (~{sheet.readingSeconds} s)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartFlashQuiz(sheet)}
                      className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-extrabold text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                      title="Lancer 3 questions flash sur cette fiche"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>3 questions ⚡</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
