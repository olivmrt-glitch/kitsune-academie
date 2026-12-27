import React, { useState } from 'react';
import { GrammarWord } from '../../types';
import { Volume2, Eraser } from 'lucide-react';
import { speakText } from '../../utils/speech';

interface GrammarAnalyzerProps {
  words: GrammarWord[];
  onAnswerSubmit: (assignedRoles: Record<string, 'sujet' | 'verbe' | 'complement'>) => void;
  disabled?: boolean;
}

type RoleType = 'sujet' | 'verbe' | 'complement';

export const GrammarAnalyzer: React.FC<GrammarAnalyzerProps> = ({
  words,
  onAnswerSubmit,
  disabled = false,
}) => {
  // Rôle actuellement sélectionné comme "pinceau"
  const [activeBrush, setActiveBrush] = useState<RoleType | 'eraser'>('sujet');
  // Rôles assignés à chaque mot : id du mot -> rôle
  const [assignedRoles, setAssignedRoles] = useState<Record<string, RoleType>>({});

  const handleWordClick = (wordId: string) => {
    if (disabled) return;

    if (activeBrush === 'eraser' || assignedRoles[wordId] === activeBrush) {
      const next = { ...assignedRoles };
      delete next[wordId];
      setAssignedRoles(next);
    } else {
      setAssignedRoles((prev) => ({
        ...prev,
        [wordId]: activeBrush,
      }));
    }
  };

  const fullSentence = words.map((w) => w.word).join(' ');

  const handleSubmit = () => {
    onAnswerSubmit(assignedRoles);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto p-5 bg-white rounded-3xl border-2 border-slate-200 shadow-sm">
      {/* Phrase complète avec bouton audio */}
      <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">
          Phrase à analyser :
        </span>
        <button
          type="button"
          onClick={() => speakText(fullSentence)}
          className="min-h-[44px] flex items-center gap-2 bg-orange-100 hover:bg-orange-200 text-orange-800 px-3.5 py-2 rounded-xl font-bold text-sm transition-colors"
          title="Écouter la phrase"
        >
          <Volume2 className="w-4 h-4 text-orange-600" />
          Écouter 🔊
        </button>
      </div>

      {/* BOÎTE À OUTILS (PINCEAUX DE COULEUR GRAMMATICALE) */}
      <div className="flex flex-wrap items-center justify-center gap-3 py-2 border-y border-slate-100">
        <span className="text-xs font-bold text-slate-400 uppercase mr-1">Choisis ton outil :</span>

        {/* Pinceau Sujet (Bleu ●) */}
        <button
          type="button"
          onClick={() => setActiveBrush('sujet')}
          className={`min-h-[46px] flex items-center gap-2 px-4 py-2.5 rounded-2xl font-extrabold text-sm transition-all ${
            activeBrush === 'sujet'
              ? 'bg-blue-600 text-white shadow-lg ring-4 ring-blue-200 scale-105'
              : 'bg-blue-50 text-blue-700 border-2 border-blue-200 hover:bg-blue-100'
          }`}
        >
          <span
            aria-hidden="true"
            className="text-base leading-none font-black"
          >
            ●
          </span>
          Sujet (Bleu)
        </button>

        {/* Pinceau Verbe (Rouge ▲) */}
        <button
          type="button"
          onClick={() => setActiveBrush('verbe')}
          className={`min-h-[46px] flex items-center gap-2 px-4 py-2.5 rounded-2xl font-extrabold text-sm transition-all ${
            activeBrush === 'verbe'
              ? 'bg-red-500 text-white shadow-lg ring-4 ring-red-200 scale-105'
              : 'bg-red-50 text-red-700 border-2 border-red-200 hover:bg-red-100'
          }`}
        >
          <span
            aria-hidden="true"
            className="text-sm leading-none font-black"
          >
            ▲
          </span>
          Verbe (Rouge)
        </button>

        {/* Pinceau Complément (Vert ■) */}
        <button
          type="button"
          onClick={() => setActiveBrush('complement')}
          className={`min-h-[46px] flex items-center gap-2 px-4 py-2.5 rounded-2xl font-extrabold text-sm transition-all ${
            activeBrush === 'complement'
              ? 'bg-emerald-600 text-white shadow-lg ring-4 ring-emerald-200 scale-105'
              : 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200 hover:bg-emerald-100'
          }`}
        >
          <span
            aria-hidden="true"
            className="text-sm leading-none font-black"
          >
            ■
          </span>
          Complément (Vert)
        </button>

        {/* Outil Gomme */}
        <button
          type="button"
          onClick={() => setActiveBrush('eraser')}
          className={`min-h-[46px] flex items-center gap-2 px-3.5 py-2.5 rounded-2xl font-bold text-sm transition-all ${
            activeBrush === 'eraser'
              ? 'bg-slate-700 text-white shadow-md ring-4 ring-slate-200 scale-105'
              : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
          }`}
          title="Effacer la couleur d'un mot"
        >
          <Eraser className="w-4 h-4" />
          Gomme
        </button>
      </div>

      {/* ZONE D'AFFICHAGE DES MOTS CLIQUABLES */}
      <div className="flex flex-wrap items-center justify-center gap-3 p-6 bg-slate-50/70 rounded-2xl min-h-[140px]">
        {words.map((w) => {
          const role = assignedRoles[w.id];

          let styleClasses = 'bg-white text-slate-800 border-2 border-slate-300 hover:border-slate-400';
          let labelText = '';
          let roleSymbol = '';

          if (role === 'sujet') {
            styleClasses = 'bg-[#DBEAFE] text-[#1E3A8A] border-[3px] border-[#3B82F6] shadow-md scale-105';
            labelText = 'Sujet';
            roleSymbol = '●';
          } else if (role === 'verbe') {
            styleClasses = 'bg-[#FEE2E2] text-[#991B1B] border-[3px] border-[#EF4444] shadow-md scale-105';
            labelText = 'Verbe';
            roleSymbol = '▲';
          } else if (role === 'complement') {
            styleClasses = 'bg-[#D1FAE5] text-[#065F46] border-[3px] border-[#10B981] shadow-md scale-105';
            labelText = 'Complément';
            roleSymbol = '■';
          }

          return (
            <button
              key={w.id}
              type="button"
              disabled={disabled}
              onClick={() => handleWordClick(w.id)}
              className={`flex flex-col items-center justify-center px-4 py-2.5 min-h-[56px] rounded-2xl font-extrabold text-xl sm:text-2xl transition-all cursor-pointer select-none active:scale-95 ${styleClasses}`}
            >
              <span>{w.word}</span>
              {labelText && (
                <span className="text-[11px] uppercase tracking-wider font-black opacity-85 flex items-center gap-1">
                  <span aria-hidden="true">{roleSymbol}</span>
                  <span>{labelText}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* RAPPEL PÉDAGOGIQUE ET SOUMISSION */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <p className="text-xs text-slate-500 font-medium">
          💡 Astuce : Choisis une couleur puis touche les mots (retouche un mot colorié pour l’effacer).
        </p>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={Object.keys(assignedRoles).length === 0 || disabled}
          className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold px-8 py-3.5 rounded-2xl shadow-md transition-all text-base disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Valider mon analyse 🎯
        </button>
      </div>
    </div>
  );
};
