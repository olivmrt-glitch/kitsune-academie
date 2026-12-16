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
    <div className="flex flex-col gap-6 animate-fade-in max-w-5xl mx-auto w-full">
      {/* BARRE RETOUR */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-700 font-extrabold text-sm px-4 py-2.5 rounded-2xl shadow-sm flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au tableau de bord 3ème</span>
        </button>

        <span className="inline-flex items-center gap-2 bg-indigo-100 border border-indigo-300 text-indigo-950 text-xs font-black uppercase px-3.5 py-1.5 rounded-full">
          <GraduationCap className="w-4 h-4 text-indigo-700" />
          <span>Conditions d’examen • {totalQuestions} questions organisées par épreuve</span>
        </span>
      </div>

      {/* EN-TÊTE SALLE D'EXAMEN BREVET BLANC */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex flex-col gap-3 text-center lg:text-left">
          <span className="text-xs font-black uppercase tracking-widest text-indigo-300">
            Diplôme National du Brevet (DNB) — Épreuve Blanche Complète
          </span>
          <h2 className="text-2xl sm:text-4xl font-black leading-tight">
            🎓 Mode Brevet Blanc ({totalQuestions} questions)
          </h2>
          <p className="text-sm sm:text-base text-indigo-100 max-w-2xl leading-relaxed">
            Contrairement à l’exercice quotidien de 20 questions, ce Brevet Blanc enchaîne les{' '}
            <strong>6 pôles thématiques dans l’ordre des épreuves</strong>, avec un nombre de
            questions proportionnel à la durée officielle de chaque épreuve. À l’issue du sujet, tu
            obtiendras une <strong>note sur 20 dans chaque matière</strong> ainsi que ta{' '}
            <strong>moyenne générale coefficientée</strong> et ta mention.
          </p>
        </div>

        <div className="flex-shrink-0">
          <FoxMascot
            level="3EME"
            mood="idle"
            accessory="exam"
            size="md"
            showSpeechBubble={false}
          />
        </div>
      </div>

      {/* ÉTAPE 1 : PRÉPARATION DU MATÉRIEL & DU BROUILLON */}
      <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-2.5 text-amber-950">
          <FileEdit className="w-6 h-6 text-amber-600 flex-shrink-0" />
          <h3 className="text-lg sm:text-xl font-black">
            Avant de commencer : prépare ton espace de travail et ton brouillon !
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-amber-900 font-medium">
          Plusieurs questions de Mathématiques (équations, Pythagore, Thalès, fonctions), de
          Sciences (loi d’Ohm, énergie cinétique) et de Français (réécriture, analyse d’extraits)
          nécessitent de poser tes calculs ou repères par écrit. Coche ta check-list :
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setCheckedDraft((v) => !v)}
            className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-3 ${
              checkedDraft
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                : 'bg-white border-amber-200 hover:border-amber-400 text-slate-800'
            }`}
          >
            {checkedDraft ? (
              <CheckSquare className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <Square className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-black text-sm">Feuilles de brouillon & stylo</div>
              <div className="text-xs text-slate-600 mt-0.5">
                Indispensable pour poser les calculs littéraux, schémas et théorèmes.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCheckedCalc((v) => !v)}
            className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-3 ${
              checkedCalc
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                : 'bg-white border-amber-200 hover:border-amber-400 text-slate-800'
            }`}
          >
            {checkedCalc ? (
              <CheckSquare className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <Calculator className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-black text-sm">Calculatrice collège prête</div>
              <div className="text-xs text-slate-600 mt-0.5">
                Autorisée sur les épreuves de Mathématiques et de Sciences.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCheckedQuiet((v) => !v)}
            className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-3 ${
              checkedQuiet
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                : 'bg-white border-amber-200 hover:border-amber-400 text-slate-800'
            }`}
          >
            {checkedQuiet ? (
              <CheckSquare className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-black text-sm">Concentration continue</div>
              <div className="text-xs text-slate-600 mt-0.5">
                1 seule tentative comptabilisée par question pour la note officielle.
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* ÉTAPE 2 : TABLEAU OFFICIEL DES ÉPREUVES, DURÉES & COEFFICIENTS */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            <span>Organisation du sujet par épreuve &amp; barème des coefficients</span>
          </h3>
          <span className="text-xs font-extrabold text-slate-500">
            Total : {totalQuestions} questions • Somme des coefficients = {totalCoeffs}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 text-xs uppercase text-slate-500 font-black">
                <th className="py-2.5 pr-3">Ordre &amp; Épreuve</th>
                <th className="py-2.5 px-3 text-center">Durée officielle</th>
                <th className="py-2.5 px-3 text-center">Questions</th>
                <th className="py-2.5 px-3 text-center">Notation</th>
                <th className="py-2.5 pl-3 text-right">Coefficient DNB</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {BREVET_EXAM_SPECS.map((spec) => (
                <tr key={spec.category} className="hover:bg-indigo-50/40">
                  <td className="py-3 pr-3 font-extrabold text-slate-900 flex items-center gap-2.5">
                    <span className="text-xl">{spec.icon}</span>
                    <div>
                      <div>
                        Pôle {spec.order} — {spec.shortName}
                      </div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {spec.officialPointsInfo}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-slate-700">
                    {spec.officialDurationLabel}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="bg-indigo-100 text-indigo-900 font-black px-3 py-1 rounded-full text-xs">
                      {spec.brevetBlancQuota40} questions
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-slate-700">Note / 20</td>
                  <td className="py-3 pl-3 text-right">
                    <span
                      className={`font-black px-3 py-1 rounded-xl text-xs ${
                        spec.coefficient >= 2
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-slate-100 text-slate-800'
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

        {/* BOUTON DE LANCEMENT DE L'ÉPREUVE */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500">
            💡 Le sujet démarre par l’épreuve de Français (12 questions), suivie des Mathématiques (8 questions).
          </span>

          <button
            type="button"
            onClick={onStartExam}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-base sm:text-lg px-8 py-4 rounded-2xl shadow-lg flex items-center justify-center gap-3 transition-all"
          >
            <span>✍️ J’ai mon brouillon — Lancer le Brevet Blanc (40 questions)</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
