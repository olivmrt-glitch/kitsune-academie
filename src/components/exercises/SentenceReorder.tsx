import React, { useState } from 'react';
import { Volume2, RotateCcw, ArrowRight } from 'lucide-react';
import { speakText } from '../../utils/speech';

interface SentenceReorderProps {
  words: string[];
  onAnswerSubmit: (orderedWords: string[]) => void;
  disabled?: boolean;
}

export const SentenceReorder: React.FC<SentenceReorderProps> = ({
  words,
  onAnswerSubmit,
  disabled = false,
}) => {
  // Banque de mots disponibles (non encore placés)
  const [availableWords, setAvailableWords] = useState<{ id: string; text: string }[]>(
    words.map((w, idx) => ({ id: `word_${idx}_${w}`, text: w }))
  );
  // Mots placés dans la phrase en cours de construction
  const [placedWords, setPlacedWords] = useState<{ id: string; text: string }[]>([]);

  const handleSelectWord = (item: { id: string; text: string }) => {
    if (disabled) return;
    setAvailableWords((prev) => prev.filter((w) => w.id !== item.id));
    setPlacedWords((prev) => [...prev, item]);
  };

  const handleRemoveWord = (item: { id: string; text: string }) => {
    if (disabled) return;
    setPlacedWords((prev) => prev.filter((w) => w.id !== item.id));
    setAvailableWords((prev) => [...prev, item]);
  };

  const handleReset = () => {
    if (disabled) return;
    setAvailableWords(words.map((w, idx) => ({ id: `word_${idx}_${w}`, text: w })));
    setPlacedWords([]);
  };

  const currentSentence = placedWords.map((w) => w.text).join(' ');

  const handleSubmit = () => {
    onAnswerSubmit(placedWords.map((w) => w.text));
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto p-5 bg-white rounded-3xl border-2 border-slate-200 shadow-sm">
      {/* ZONE DE CONSTRUCTION DE LA PHRASE */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">
            Ta phrase (clique sur un mot placé pour le retirer) :
          </span>
          {placedWords.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              disabled={disabled}
              className="min-h-[44px] px-3 py-2 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Recommencer
            </button>
          )}
        </div>

        <div className="min-h-[76px] p-4 bg-orange-50/50 rounded-2xl border-2 border-dashed border-orange-200 flex flex-wrap items-center gap-2">
          {placedWords.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleRemoveWord(item)}
              disabled={disabled}
              className="min-h-[48px] bg-white border-2 border-orange-400 text-orange-950 font-bold px-4 py-2 rounded-xl text-lg sm:text-xl shadow-sm hover:bg-red-50 hover:border-red-400 transition-all active:scale-95 animate-fade-in"
            >
              {item.text}
            </button>
          ))}

          {placedWords.length === 0 && (
            <span className="text-slate-400 text-sm italic">
              Clique sur les étiquettes ci-dessous dans le bon ordre...
            </span>
          )}
        </div>

        {placedWords.length > 0 && (
          <div className="flex items-center gap-2 self-start mt-1">
            <button
              type="button"
              onClick={() => speakText(currentSentence)}
              className="min-h-[44px] flex items-center gap-1.5 text-xs sm:text-sm font-bold text-orange-700 bg-orange-100 hover:bg-orange-200 px-3.5 py-2 rounded-xl transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              Écouter ma phrase
            </button>
          </div>
        )}
      </div>

      {/* BANQUE DE MOTS DISPONIBLES */}
      <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Étiquettes disponibles :
        </span>

        <div className="flex flex-wrap gap-2.5 p-3 bg-slate-50 rounded-2xl min-h-[60px]">
          {availableWords.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectWord(item)}
              disabled={disabled}
              className="min-h-[48px] bg-white border-2 border-slate-300 hover:border-orange-400 hover:bg-orange-50 active:scale-95 text-slate-800 font-bold px-4 py-2.5 rounded-xl text-lg sm:text-xl shadow-sm transition-all"
            >
              {item.text}
            </button>
          ))}

          {availableWords.length === 0 && (
            <span className="text-emerald-600 text-xs font-bold flex items-center gap-1">
              Tous les mots sont placés ! Vérifie bien puis valide.
            </span>
          )}
        </div>
      </div>

      {/* VALIDATION */}
      <div className="flex justify-end pt-2">
        <button
          onClick={handleSubmit}
          disabled={availableWords.length > 0 || disabled}
          className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold px-8 py-3.5 rounded-2xl shadow-md transition-all text-base disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
        >
          Valider ma phrase
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
