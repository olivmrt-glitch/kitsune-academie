import React, { useState, useEffect, useRef } from 'react';
import { Volume2, CheckCircle2, Turtle, MessageSquareQuote, Megaphone, Lightbulb, Sparkles } from 'lucide-react';
import { DictationPayload } from '../../types';
import { speakText, speakSequence, stopSpeech } from '../../utils/speech';
import { buildWordSkeleton } from '../../utils/weeklyWords';

interface DictationExerciseProps {
  payload: DictationPayload;
  onAnswerSubmit: (typedText: string) => void;
  disabled?: boolean;
  allowHint?: boolean;
  onUseHint?: () => void;
  accentReminder?: string | null;
}

const FRENCH_ACCENTS = ['é', 'è', 'ê', 'à', 'ù', 'ç', 'î', 'ô', 'ï', 'œ', "'"];

export const DictationExercise: React.FC<DictationExerciseProps> = ({
  payload,
  onAnswerSubmit,
  disabled = false,
  allowHint = true,
  onUseHint,
  accentReminder = null,
}) => {
  const [typedText, setTypedText] = useState('');
  const [hasListenedOnce, setHasListenedOnce] = useState(payload.mode === 'weekly_words');
  const [showSkeletonHint, setShowSkeletonHint] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isWeeklyMode = payload.mode === 'weekly_words';

  const isFinePointer = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

  // En mode "Mots de la semaine", lecture vocale automatique à l'arrivée sur le mot !
  useEffect(() => {
    setTypedText('');
    setHasListenedOnce(isWeeklyMode);
    setShowSkeletonHint(false);

    // Focus automatique UNIQUEMENT sur appareil à pointeur fin (PC), pas sur tablette tactile
    let focusTimer: number | undefined;
    if (isFinePointer()) {
      focusTimer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
    }

    let speechTimer: number | undefined;
    if (isWeeklyMode && !disabled) {
      speechTimer = window.setTimeout(() => {
        const parts: string[] = [];
        if (payload.instructionSpeech) {
          parts.push(payload.instructionSpeech);
        }
        if (payload.contextSentence) {
          parts.push(`Phrase de la dictée : ${payload.contextSentence}`);
        }
        parts.push(`Mot à écrire : ${payload.targetText}`);
        speakSequence(parts, 0.92);
      }, 450);
    }

    return () => {
      if (focusTimer !== undefined) {
        window.clearTimeout(focusTimer);
      }
      if (speechTimer !== undefined) {
        window.clearTimeout(speechTimer);
      }
    };
  }, [payload.targetText, payload.contextSentence, payload.mode, disabled, isWeeklyMode, payload.instructionSpeech]);

  const handlePlayWord = (rate: number = 0.92) => {
    setHasListenedOnce(true);
    speakText(payload.targetText, undefined, rate);
    if (isFinePointer()) inputRef.current?.focus();
  };

  const handlePlaySentence = () => {
    if (!payload.contextSentence) return;
    setHasListenedOnce(true);
    speakText(payload.contextSentence, undefined, 0.92);
    if (isFinePointer()) inputRef.current?.focus();
  };

  const handlePlayInstruction = () => {
    const instr =
      payload.instructionSpeech ||
      'Écoute attentivement le mot ou la phrase, puis écris ta réponse dans la zone de texte au clavier.';
    speakText(instr, undefined, 0.95);
    if (isFinePointer()) inputRef.current?.focus();
  };

  const handleInsertChar = (ch: string) => {
    if (disabled) return;
    const el = inputRef.current;
    if (el && el.selectionStart !== null && el.selectionEnd !== null) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = typedText.slice(0, start) + ch + typedText.slice(end);
      setTypedText(next);
      window.setTimeout(() => {
        el.focus();
        el.setSelectionRange(start + ch.length, start + ch.length);
      }, 0);
    } else {
      setTypedText((prev) => prev + ch);
      el?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || !typedText.trim()) return;
    stopSpeech();
    onAnswerSubmit(typedText.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full">
      {/* PANNEAU D'ÉCOUTE AUDIO */}
      <div
        className={`rounded-3xl border-2 p-5 flex flex-col items-center text-center gap-4 ${
          isWeeklyMode
            ? 'bg-indigo-50/80 border-indigo-200'
            : 'bg-orange-50/80 border-orange-200'
        }`}
      >
        {isWeeklyMode ? (
          <>
            <div className="text-xs sm:text-sm font-extrabold text-indigo-900">
              🔊 La dictée est lue automatiquement. Utilise les boutons ci-dessous pour faire répéter :
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {/* Répéter le mot */}
              <button
                type="button"
                onClick={() => handlePlayWord(0.92)}
                className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black px-5 py-3 rounded-2xl shadow-md flex items-center gap-2 text-base transition-all"
              >
                <Volume2 className="w-5 h-5" />
                <span>Répéter le mot</span>
              </button>

              {/* Écouter le mot lentement */}
              <button
                type="button"
                onClick={() => handlePlayWord(0.68)}
                className="bg-white hover:bg-indigo-100 active:scale-95 text-indigo-800 border-2 border-indigo-300 font-extrabold px-4 py-3 rounded-2xl shadow-sm flex items-center gap-2 text-sm transition-all"
              >
                <Turtle className="w-4 h-4" />
                <span>Lentement</span>
              </button>

              {/* Répéter la phrase si disponible */}
              {payload.contextSentence && (
                <button
                  type="button"
                  onClick={handlePlaySentence}
                  className="bg-white hover:bg-indigo-100 active:scale-95 text-indigo-900 border-2 border-indigo-300 font-extrabold px-4 py-3 rounded-2xl shadow-sm flex items-center gap-2 text-sm transition-all"
                >
                  <MessageSquareQuote className="w-4 h-4 text-indigo-600" />
                  <span>Répéter la phrase</span>
                </button>
              )}

              {/* Répéter la consigne */}
              <button
                type="button"
                onClick={handlePlayInstruction}
                className="bg-white hover:bg-slate-100 active:scale-95 text-slate-700 border-2 border-slate-300 font-bold px-3.5 py-3 rounded-2xl shadow-sm flex items-center gap-1.5 text-xs sm:text-sm transition-all"
              >
                <Megaphone className="w-4 h-4 text-slate-500" />
                <span>Répéter la consigne</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="text-sm sm:text-base font-extrabold text-orange-950">
              🎧 Appuie sur le haut-parleur pour écouter ce que tu dois écrire :
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handlePlayWord(0.92)}
                className={`bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black px-6 py-4 rounded-2xl shadow-lg flex items-center gap-2.5 text-lg transition-all ${
                  !hasListenedOnce ? 'animate-bounce-soft ring-4 ring-orange-200' : ''
                }`}
              >
                <Volume2 className="w-6 h-6" />
                <span>Écouter la dictée</span>
              </button>

              <button
                type="button"
                onClick={() => handlePlayWord(0.68)}
                className="bg-white hover:bg-orange-100 active:scale-95 text-orange-800 border-2 border-orange-300 font-extrabold px-4 py-4 rounded-2xl shadow-sm flex items-center gap-2 text-base transition-all"
              >
                <Turtle className="w-5 h-5" />
                <span>Écouter lentement</span>
              </button>

              {payload.contextSentence && (
                <button
                  type="button"
                  onClick={handlePlaySentence}
                  className="bg-white hover:bg-amber-100 active:scale-95 text-amber-900 border-2 border-amber-300 font-bold px-4 py-4 rounded-2xl shadow-sm flex items-center gap-2 text-sm transition-all"
                >
                  <MessageSquareQuote className="w-5 h-5 text-amber-600" />
                  <span>Écouter en contexte</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* ZONE DE SAISIE AU CLAVIER */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label className="text-xs font-black uppercase tracking-wider text-slate-500">
            ✍️ Tape ta réponse au clavier :
          </label>
          {allowHint && !disabled && !showSkeletonHint && (
            <button
              type="button"
              onClick={() => {
                setShowSkeletonHint(true);
                onUseHint?.();
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition-colors active:scale-95"
            >
              <Lightbulb className="w-4 h-4 text-amber-600" />
              <span>Aide lettres 💡</span>
            </button>
          )}
        </div>

        {showSkeletonHint && (
          <div className="px-4 py-3 rounded-2xl bg-amber-50/90 border-2 border-amber-200 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 animate-fade-in">
            <span className="text-xs font-black uppercase tracking-wider text-amber-800 flex items-center gap-1.5 shrink-0">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              Squelette du mot :
            </span>
            <span className="font-mono text-base sm:text-lg font-black text-slate-900 tracking-wider break-words">
              {buildWordSkeleton(payload.targetText)}
            </span>
          </div>
        )}

        {accentReminder && (
          <div className="px-4 py-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 font-extrabold text-sm sm:text-base flex items-center gap-2.5 animate-fade-in">
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{accentReminder}</span>
          </div>
        )}

        <input
          ref={inputRef}
          type="text"
          value={typedText}
          onChange={(e) => setTypedText(e.target.value)}
          disabled={disabled}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          placeholder="Écris ici le mot ou la phrase..."
          className="w-full px-5 py-4 rounded-2xl border-2 border-slate-300 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 outline-none text-xl sm:text-2xl font-bold text-slate-900 bg-white shadow-inner tracking-wide transition-all"
        />

        {/* BARRE D'AIDE RAPIDE AUX ACCENTS FRANÇAIS (CIBLES TACTILES >= 44px) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-bold text-slate-400 mr-1">Accents rapides :</span>
          {FRENCH_ACCENTS.map((acc) => (
            <button
              key={acc}
              type="button"
              disabled={disabled}
              onClick={() => handleInsertChar(acc)}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 hover:bg-orange-100 hover:text-orange-800 border border-slate-200 font-black text-base text-slate-700 transition-colors active:scale-95 flex items-center justify-center"
            >
              {acc}
            </button>
          ))}
        </div>
      </div>

      {/* BOUTON DE VALIDATION */}
      <button
        type="submit"
        disabled={disabled || !typedText.trim()}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 active:scale-98 text-white font-black text-lg py-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
      >
        <CheckCircle2 className="w-6 h-6" />
        <span>Valider mon orthographe</span>
      </button>
    </form>
  );
};
