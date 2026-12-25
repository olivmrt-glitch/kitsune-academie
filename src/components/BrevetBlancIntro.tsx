import React, { useState } from 'react';
import { BREVET_EXAM_SPECS } from '../utils/brevetExamConfig';
import { FoxMascot } from './FoxMascot';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Square,
  FileEdit,
  Calculator,
  Clock,
  Award,
  GraduationCap,
} from 'lucide-react';

interface BrevetBlancIntroProps {
  onStartExam: () => void;
  onBack: () => void;
}

export const BrevetBlancIntro: React.FC<BrevetBlancIntroProps> = ({
  onStartExam,
  onBack,
}) => {
  const [checkedDraft, setCheckedDraft] = useState(false);
  const [checkedCalc, setCheckedCalc] = useState(false);
  const [checkedQuiet, setCheckedQuiet] = useState(false);

  const totalQuestions = BREVET_EXAM_SPECS.reduce((acc, s) => acc + s.brevetBlancQuota40, 0);
  const totalCoeffs = BREVET_EXAM_SPECS.reduce((acc, s) => acc + s.coefficient, 0);

  return (
    <div className="flex flex-col gap-4 animate-fade-in max-w-6xl mx-auto w-full">
      {/* BARRE SUPÉRIEURE COMPACTE */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-sm flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au tableau de bord 3ème</span>
        </button>

        <span className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-extrabold px-3 py-1.5 rounded-lg">
          <GraduationCap className="w-4 h-4 text-indigo-700" />
          <span>
            Conditions d’examen · {totalQuestions} questions · Somme des coefficients = {totalCoeffs}
          </span>
        </span>
      </div>

      {/* GRILLE 2 COLONNES COMPACTE SUR LG+ (VISIBLE SANS SCROLL EN 1024x768 ET 1440x900) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* COLONNE GAUCHE (5/12) : CONSIGNES + CHECK-LIST + BOUTON DE DÉMARRAGE IMMÉDIAT */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          {/* En-tête éditorial sobre */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-xl p-5 shadow-md flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-300">
                Diplôme National du Brevet (DNB)
              </span>
              <h2 className="text-xl sm:text-2xl font-black leading-tight">
                Brevet Blanc complet ({totalQuestions} questions)
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed">
                6 pôles enchaînés dans l’ordre des épreuves, avec note sur 20 par matière, moyenne
                coefficientée et mention finale.
              </p>
            </div>
            <div className="hidden sm:block flex-shrink-0">
              <FoxMascot
                level="3EME"
                mood="idle"
                accessory="exam"
                size="sm"
                showSpeechBubble={false}
              />
            </div>
          </div>

          {/* Check-list matérielle compacte */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-2.5 flex-1">
            <div className="flex items-center gap-2 text-slate-900">
              <FileEdit className="w-4 h-4 text-indigo-700 flex-shrink-0" />
              <h3 className="text-sm font-black">Check-list avant de démarrer</h3>
            </div>

            <button
              type="button"
              onClick={() => setCheckedDraft((v) => !v)}
              className={`p-3 rounded-lg border text-left transition-all flex items-start gap-2.5 ${
                checkedDraft
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300 text-slate-800'
              }`}
            >
              {checkedDraft ? (
                <CheckSquare className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : (
                <Square className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-extrabold text-xs sm:text-sm">Feuilles de brouillon &amp; stylo</div>
                <div className="text-[11px] text-slate-500">
                  Pour poser calculs littéraux, théorèmes et réécritures.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCheckedCalc((v) => !v)}
              className={`p-3 rounded-lg border text-left transition-all flex items-start gap-2.5 ${
                checkedCalc
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300 text-slate-800'
              }`}
            >
              {checkedCalc ? (
                <CheckSquare className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : (
                <Calculator className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-extrabold text-xs sm:text-sm">Calculatrice collège prête</div>
                <div className="text-[11px] text-slate-500">
                  Autorisée en Mathématiques et en Sciences.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCheckedQuiet((v) => !v)}
              className={`p-3 rounded-lg border text-left transition-all flex items-start gap-2.5 ${
                checkedQuiet
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300 text-slate-800'
              }`}
            >
              {checkedQuiet ? (
                <CheckSquare className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : (
                <Clock className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-extrabold text-xs sm:text-sm">Concentration continue</div>
                <div className="text-[11px] text-slate-500">
                  1 seule tentative comptabilisée par question pour la note finale.
                </div>
              </div>
            </button>
          </div>

          {/* BOUTON DE DÉMARRAGE IMMÉDIATEMENT VISIBLE */}
          <button
            type="button"
            onClick={onStartExam}
            className="w-full bg-indigo-700 hover:bg-indigo-800 active:scale-[0.99] text-white font-black text-sm sm:text-base px-6 py-4 rounded-xl shadow-md flex items-center justify-center gap-2.5 transition-all"
          >
            <span>Lancer le Brevet Blanc ({totalQuestions} questions)</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {/* COLONNE DROITE (7/12) : TABLEAU RÉCAPITULATIF DES ÉPREUVES & COEFFICIENTS */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-700" />
              <span>Organisation des 6 épreuves &amp; barème des coefficients</span>
            </h3>
            <span className="text-[11px] font-bold text-slate-500">
              Démarrage : Français (12 q) → Maths (8 q)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500 font-black">
                  <th className="py-2 pr-2">Épreuve</th>
                  <th className="py-2 px-2 text-center">Durée DNB</th>
                  <th className="py-2 px-2 text-center">Questions</th>
                  <th className="py-2 pl-2 text-right">Coeff.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {BREVET_EXAM_SPECS.map((spec) => (
                  <tr key={spec.category} className="hover:bg-slate-50/80">
                    <td className="py-2.5 pr-2 font-extrabold text-slate-900">
                      <div>
                        {spec.order}. {spec.shortName}
                      </div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {spec.officialPointsInfo}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-center font-bold text-slate-600 whitespace-nowrap">
                      {spec.officialDurationLabel}
                    </td>
                    <td className="py-2.5 px-2 text-center whitespace-nowrap">
                      <span className="bg-indigo-50 text-indigo-800 border border-indigo-200 font-extrabold px-2.5 py-0.5 rounded-lg text-xs">
                        {spec.brevetBlancQuota40} q
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                      <span
                        className={`font-black px-2.5 py-0.5 rounded-lg text-xs ${
                          spec.coefficient >= 2
                            ? 'bg-amber-50 text-amber-900 border border-amber-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        Coeff. {spec.coefficient}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Notation individuelle : / 20 par matière</span>
            <span>Mention calculée sur la moyenne générale coefficientée</span>
          </div>
        </div>
      </div>
    </div>
  );
};
