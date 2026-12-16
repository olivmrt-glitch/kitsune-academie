import React from 'react';
import { QuestionCategory } from '../types';
import {
  BrevetBlancReport,
  formatNoteFr,
} from '../utils/brevetExamConfig';
import { FoxMascot } from './FoxMascot';
import {
  Award,
  Clock,
  RotateCcw,
  Home,
  Target,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface BrevetBlancSummaryProps {
  report: BrevetBlancReport;
  durationSeconds: number;
  onRetakeExam: () => void;
  onTrainCategory: (category: QuestionCategory) => void;
  onBackHome: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} s`;
  return `${mins} min ${String(secs).padStart(2, '0')} s`;
}

export const BrevetBlancSummary: React.FC<BrevetBlancSummaryProps> = ({
  report,
  durationSeconds,
  onRetakeExam,
  onTrainCategory,
  onBackHome,
}) => {
  // Identifier la matière ayant obtenu la note sur 20 la plus basse pour proposer une révision ciblée
  const sortedByLowest = [...report.subjectResults].sort(
    (a, b) => a.noteSur20 - b.noteSur20
  );
  const prioritySubject = sortedByLowest[0];

  const equivalentPoints400 = Math.round((report.globalNoteSur20 / 20) * 400);

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 animate-scale-up">
      {/* CARTE PRINCIPALE : VERDICT, NOTE GLOBALE SUR 20 & MENTION */}
      <div className="bg-white rounded-3xl border-2 border-indigo-200 shadow-xl p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2.5">
            <span className="text-xs font-black uppercase tracking-widest text-indigo-600">
              Relevé de notes officiel — Brevet Blanc ({report.totalQuestions} questions)
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              {report.admitted
                ? '🎓 Félicitations, Brevet Blanc validé !'
                : '📚 Brevet Blanc terminé — Poursuis tes révisions !'}
            </h2>

            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-2 font-black text-xs sm:text-sm ${report.mentionBadgeClass}`}
            >
              <Award className="w-4 h-4" />
              <span>{report.mentionLabel}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500 pt-1">
              <span className="flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-lg">
                <Clock className="w-3.5 h-3.5 text-slate-600" />
                Temps passé : {formatDuration(durationSeconds)}
              </span>
              <span className="bg-slate-100 px-3 py-1 rounded-lg">
                Réponses justes : {report.totalCorrect} / {report.totalQuestions}
              </span>
            </div>
          </div>

          {/* BLOC NOTE GLOBALE COEFFICIENTÉE SUR 20 */}
          <div className="bg-gradient-to-br from-indigo-600 to-slate-900 text-white rounded-3xl px-7 py-5 shadow-lg flex flex-col items-center text-center min-w-[210px]">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-200">
              Moyenne Générale (Coeffs)
            </span>
            <div className="text-4xl sm:text-5xl font-black mt-1">
              {formatNoteFr(report.globalNoteSur20)}
              <span className="text-xl text-indigo-300 font-bold"> / 20</span>
            </div>
            <span className="text-[11px] text-indigo-200 font-semibold mt-1.5">
              Total pondéré : {formatNoteFr(report.totalWeightedScore)} / {report.maxWeightedScore} pts
            </span>
            <span className="text-[10px] text-indigo-300">
              (Équivalent {equivalentPoints400} / 400 pts)
            </span>
          </div>
        </div>

        {/* RETOUR DU COACH BREVET */}
        <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 flex justify-center">
          <FoxMascot
            level="3EME"
            mood={report.globalNoteSur20 >= 14 ? 'victory' : 'encouraging'}
            accessory="exam"
            size="sm"
            customMessage={
              report.globalNoteSur20 >= 16
                ? `Moyenne pondérée de ${formatNoteFr(report.globalNoteSur20)}/20 : niveau Mention Très Bien ! Tes automatismes sur les épreuves à fort coefficient sont solides.`
                : report.globalNoteSur20 >= 12
                ? `Belle copie avec ${formatNoteFr(report.globalNoteSur20)}/20 de moyenne coefficientée ! Consolide ${prioritySubject.spec.shortName} pour viser la mention supérieure.`
                : report.globalNoteSur20 >= 10
                ? `Tu es admis avec ${formatNoteFr(report.globalNoteSur20)}/20 ! Travaille en priorité ${prioritySubject.spec.shortName} (coeff. ${prioritySubject.spec.coefficient}) pour gagner une marge confortable.`
                : `Moyenne actuelle de ${formatNoteFr(report.globalNoteSur20)}/20 : concentre-toi d’abord sur les épreuves à coefficient 2 (Français et Maths) et sur ${prioritySubject.spec.shortName}.`
            }
            showSpeechBubble={true}
          />
        </div>
      </div>

      {/* DÉTAIL DES NOTES SUR 20 PAR MATIÈRE & COEFFICIENTS */}
      <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg sm:text-xl font-black text-slate-900">
            Détail des notes sur 20 par matière (avec coefficients de l’examen)
          </h3>
          <span className="text-xs font-bold text-slate-500">
            Français &amp; Maths : Coeff. 2 • Autres épreuves : Coeff. 1
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.subjectResults.map((res) => {
            const pct = Math.round((res.noteSur20 / 20) * 100);
            const barColor =
              res.noteSur20 >= 14
                ? 'bg-emerald-500'
                : res.noteSur20 >= 10
                ? 'bg-indigo-500'
                : 'bg-amber-500';
            const badgeColor =
              res.noteSur20 >= 14
                ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                : res.noteSur20 >= 10
                ? 'bg-indigo-50 text-indigo-900 border-indigo-300'
                : 'bg-amber-50 text-amber-900 border-amber-300';

            return (
              <div
                key={res.spec.category}
                className="p-4 rounded-2xl border-2 border-slate-200 bg-slate-50/60 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl bg-white p-2 rounded-xl shadow-sm">
                      {res.spec.icon}
                    </span>
                    <div>
                      <div className="font-black text-slate-900 text-base flex items-center gap-2">
                        <span>{res.spec.shortName}</span>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">
                          Coeff. {res.spec.coefficient}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-500">
                        Durée réf. {res.spec.officialDurationLabel} • {res.correctCount} /{' '}
                        {res.totalQuestions} bonnes réponses
                      </div>
                    </div>
                  </div>

                  <div
                    className={`px-3 py-1.5 rounded-xl border-2 font-black text-lg whitespace-nowrap ${badgeColor}`}
                  >
                    {formatNoteFr(res.noteSur20)} <span className="text-xs font-bold">/ 20</span>
                  </div>
                </div>

                {/* Barre de progression sur 20 */}
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span className="flex items-center gap-1">
                    {res.noteSur20 >= 10 ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    )}
                    {res.noteSur20 >= 14
                      ? 'Très solide'
                      : res.noteSur20 >= 10
                      ? 'Acquis'
                      : 'À retravailler'}
                  </span>
                  <span>
                    Points coeff. : {formatNoteFr(res.weightedScore)} / {res.maxWeightedScore}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* RECOMMANDATION D'ENTRAÎNEMENT CIBLÉ */}
        {prioritySubject && (
          <div className="mt-2 p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Target className="w-6 h-6 text-indigo-600 flex-shrink-0" />
              <div>
                <div className="font-black text-indigo-950 text-sm sm:text-base">
                  Axe de progression prioritaire : {prioritySubject.spec.shortName} (
                  {formatNoteFr(prioritySubject.noteSur20)}/20)
                </div>
                <div className="text-xs text-slate-600">
                  Lance une série thématique de 20 questions sur cette matière pour renforcer tes points faibles.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onTrainCategory(prioritySubject.spec.category)}
              className="bg-white hover:bg-indigo-100 text-indigo-800 border-2 border-indigo-300 font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors"
            >
              Travailler {prioritySubject.spec.shortName} →
            </button>
          </div>
        )}

        {/* ACTIONS FINALES */}
        <div className="flex flex-col sm:flex-row gap-4 pt-2">
          <button
            type="button"
            onClick={onBackHome}
            className="w-full sm:w-1/2 py-3.5 rounded-2xl border-2 border-slate-300 hover:border-slate-400 text-slate-700 font-extrabold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-5 h-5" />
            <span>Retour à l’accueil 3ème</span>
          </button>

          <button
            type="button"
            onClick={onRetakeExam}
            className="w-full sm:w-1/2 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-base shadow-lg flex items-center justify-center gap-2 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Nouveau Brevet Blanc (40 questions)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
