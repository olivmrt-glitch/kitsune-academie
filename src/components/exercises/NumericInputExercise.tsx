import React, { useState, useEffect, useCallback } from 'react';
import { Check, Delete } from 'lucide-react';

interface NumericInputExerciseProps {
  numericUnit?: string;
  allowDecimal?: boolean;
  allowNegative?: boolean;
  disabled?: boolean;
  isCollege?: boolean;
  onAnswerSubmit: (value: string) => void;
}

const KNOWN_UNIT_SUFFIX_RE =
  /(?:cm³|cm²|m³|m²|km\/h|g\/cm³|kwh|mm|cm|dm|dam|hm|km|min|ms|kg|mg|cl|dl|ml|m|g|l|s|h|€|%|°|ω|Ω|v|a|n|w|billes|cahiers|livres|minutes|secondes|heures)$/i;

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripNumericDecorations(raw: string, unit?: string): string {
  let cleaned = raw
    .replace(/[\s\u00A0\u202F\u2009]+/g, '')
    .replace(/\u2212/g, '-')
    .replace(/,/g, '.');

  // Tolère un préfixe d'équation du type "x="
  cleaned = cleaned.replace(/^x=/i, '');

  if (unit) {
    const cleanUnit = unit.replace(/[\s\u00A0\u202F\u2009]+/g, '');
    if (cleanUnit.length > 0) {
      const unitRe = new RegExp(`${escapeRegex(cleanUnit)}$`, 'i');
      cleaned = cleaned.replace(unitRe, '');
    }
  }

  cleaned = cleaned.replace(KNOWN_UNIT_SUFFIX_RE, '');
  return cleaned;
}

function parseNormalizedNumber(raw: string | number, unit?: string): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  const stripped = stripNumericDecorations(String(raw ?? ''), unit);
  if (!stripped) return null;
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(stripped)) {
    return null;
  }
  const value = Number(stripped);
  return Number.isFinite(value) ? value : null;
}

/**
 * Validation numérique tolérante :
 * - supprime tous les espaces (y compris insécables \u202F / \u00A0)
 * - unifie '.' et ','
 * - ignore les zéros inutiles en début/fin décimale (04 = 4, 12,50 = 12,5)
 * - tolère une unité éventuellement recopiée par l'élève
 * - compare numériquement avec une micro-tolérance flottante de 1e-6
 */
export function isNumericAnswerCorrect(
  userInput: string | number,
  expected: string | number,
  numericUnit?: string
): boolean {
  const expectedVal = parseNormalizedNumber(expected, numericUnit);
  const userVal = parseNormalizedNumber(userInput, numericUnit);
  if (expectedVal === null || userVal === null) {
    return false;
  }
  return Math.abs(userVal - expectedVal) <= 1e-6;
}

function formatDisplayWithSpaces(raw: string): string {
  if (!raw) return '';
  const isNeg = raw.startsWith('-');
  const unsigned = isNeg ? raw.slice(1) : raw;
  const [intPart, decPart] = unsigned.split(',');
  const groupedInt =
    intPart.length >= 4
      ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F')
      : intPart;
  const sign = isNeg ? '−' : '';
  return decPart !== undefined ? `${sign}${groupedInt},${decPart}` : `${sign}${groupedInt}`;
}

export const NumericInputExercise: React.FC<NumericInputExerciseProps> = ({
  numericUnit,
  allowDecimal = true,
  allowNegative = false,
  disabled = false,
  isCollege = false,
  onAnswerSubmit,
}) => {
  const [rawValue, setRawValue] = useState<string>('');

  const hasDigit = /\d/.test(rawValue);

  const appendDigit = useCallback(
    (digit: string) => {
      if (disabled) return;
      setRawValue((prev) => {
        if (prev.length >= 12) return prev;
        return prev + digit;
      });
    },
    [disabled]
  );

  const appendComma = useCallback(() => {
    if (disabled || !allowDecimal) return;
    setRawValue((prev) => {
      if (prev.includes(',')) return prev;
      if (prev === '' || prev === '-') return `${prev}0,`;
      if (prev.length >= 11) return prev;
      return `${prev},`;
    });
  }, [disabled, allowDecimal]);

  const toggleNegative = useCallback(() => {
    if (disabled || !allowNegative) return;
    setRawValue((prev) => {
      if (prev.startsWith('-')) return prev.slice(1);
      return `-${prev}`;
    });
  }, [disabled, allowNegative]);

  const handleBackspace = useCallback(() => {
    if (disabled) return;
    setRawValue((prev) => prev.slice(0, -1));
  }, [disabled]);

  const handleClear = useCallback(() => {
    if (disabled) return;
    setRawValue('');
  }, [disabled]);

  const handleSubmit = useCallback(() => {
    if (disabled || !hasDigit) return;
    onAnswerSubmit(rawValue);
  }, [disabled, hasDigit, onAnswerSubmit, rawValue]);

  // Support clavier physique complet sans déclencher de clavier virtuel parasite sur tablette
  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable) &&
        !target.dataset?.numericExerciseDisplay
      ) {
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === ',' || e.key === '.') {
        if (allowDecimal) {
          e.preventDefault();
          appendComma();
        }
      } else if (e.key === '-') {
        if (allowNegative) {
          e.preventDefault();
          toggleNegative();
        }
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter') {
        if (/\d/.test(rawValue)) {
          e.preventDefault();
          onAnswerSubmit(rawValue);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    disabled,
    allowDecimal,
    allowNegative,
    appendDigit,
    appendComma,
    toggleNegative,
    handleBackspace,
    handleClear,
    rawValue,
    onAnswerSubmit,
  ]);

  const accentBorder = isCollege ? 'border-indigo-300' : 'border-orange-300';
  const accentBtn = isCollege
    ? 'bg-indigo-600 hover:bg-indigo-700'
    : 'bg-orange-500 hover:bg-orange-600';
  const accentKeyHover = isCollege
    ? 'hover:bg-indigo-50 hover:border-indigo-400'
    : 'hover:bg-orange-50 hover:border-orange-400';

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-md mx-auto">
      {/* ZONE D'AFFICHAGE GRAND FORMAT + UNITÉ ATTENDUE */}
      <div className="w-full flex items-stretch gap-2.5">
        <input
          type="text"
          readOnly
          inputMode="none"
          data-numeric-exercise-display="true"
          value={formatDisplayWithSpaces(rawValue)}
          placeholder="Tape ta réponse…"
          aria-label="Réponse numérique"
          className={`flex-1 min-h-[60px] px-4 py-3 rounded-2xl bg-slate-50 border-2 ${accentBorder} text-center font-black text-2xl sm:text-3xl tracking-wider text-slate-900 placeholder:text-slate-400 placeholder:text-lg placeholder:font-bold outline-none shadow-inner select-none`}
        />
        {numericUnit && (
          <div className="min-w-[60px] px-4 rounded-2xl bg-slate-100 border-2 border-slate-200 flex items-center justify-center font-black text-xl sm:text-2xl text-slate-700 shrink-0">
            {numericUnit}
          </div>
        )}
      </div>

      {/* PAVÉ NUMÉRIQUE TACTILE INTÉGRÉ */}
      <div className="w-full grid grid-cols-3 gap-2.5">
        {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((digit) => (
          <button
            key={digit}
            type="button"
            disabled={disabled}
            onClick={() => appendDigit(digit)}
            className={`min-h-[52px] min-w-[52px] rounded-2xl bg-white border-2 border-slate-200 ${accentKeyHover} active:scale-95 text-slate-900 font-black text-xl sm:text-2xl shadow-sm transition-all flex items-center justify-center disabled:opacity-50`}
          >
            {digit}
          </button>
        ))}

        {/* LIGNE DU BAS : VIRGULE (ou vide/signe) | 0 | EFFACER */}
        {allowDecimal ? (
          <button
            type="button"
            disabled={disabled || rawValue.includes(',')}
            onClick={appendComma}
            aria-label="Virgule décimale"
            className={`min-h-[52px] min-w-[52px] rounded-2xl bg-slate-50 border-2 border-slate-200 ${accentKeyHover} active:scale-95 text-slate-800 font-black text-2xl shadow-sm transition-all flex items-center justify-center disabled:opacity-40`}
          >
            ,
          </button>
        ) : allowNegative ? (
          <button
            type="button"
            disabled={disabled}
            onClick={toggleNegative}
            aria-label="Signe moins"
            className={`min-h-[52px] min-w-[52px] rounded-2xl border-2 active:scale-95 font-black text-2xl shadow-sm transition-all flex items-center justify-center disabled:opacity-40 ${
              rawValue.startsWith('-')
                ? 'bg-indigo-100 border-indigo-400 text-indigo-900'
                : `bg-slate-50 border-slate-200 text-slate-800 ${accentKeyHover}`
            }`}
          >
            −
          </button>
        ) : (
          <button
            type="button"
            disabled={disabled || !rawValue}
            onClick={handleClear}
            className="min-h-[52px] min-w-[52px] rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-95 border-2 border-slate-200 text-slate-600 font-extrabold text-sm shadow-sm transition-all flex items-center justify-center disabled:opacity-40"
          >
            Effacer
          </button>
        )}

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendDigit('0')}
          className={`min-h-[52px] min-w-[52px] rounded-2xl bg-white border-2 border-slate-200 ${accentKeyHover} active:scale-95 text-slate-900 font-black text-xl sm:text-2xl shadow-sm transition-all flex items-center justify-center disabled:opacity-50`}
        >
          0
        </button>

        <button
          type="button"
          disabled={disabled || !rawValue}
          onClick={handleBackspace}
          aria-label="Effacer le dernier caractère"
          title="Effacer"
          className="min-h-[52px] min-w-[52px] rounded-2xl bg-slate-100 hover:bg-red-50 border-2 border-slate-200 hover:border-red-300 active:scale-95 text-slate-700 hover:text-red-700 font-black shadow-sm transition-all flex items-center justify-center disabled:opacity-40"
        >
          <Delete className="w-6 h-6" />
        </button>
      </div>

      {/* BARRE D'ACTION : SIGNE MOINS (SI DÉCIMAL + NÉGATIF) & BOUTON VALIDER */}
      <div className="w-full flex items-center gap-2.5">
        {allowDecimal && allowNegative && (
          <button
            type="button"
            disabled={disabled}
            onClick={toggleNegative}
            aria-label="Inverser le signe plus ou moins"
            className={`min-h-[52px] min-w-[64px] px-4 rounded-2xl border-2 active:scale-95 font-black text-xl shadow-sm transition-all flex items-center justify-center disabled:opacity-40 ${
              rawValue.startsWith('-')
                ? 'bg-indigo-100 border-indigo-400 text-indigo-900'
                : 'bg-slate-50 border-slate-200 hover:border-indigo-300 text-slate-800'
            }`}
          >
            +/−
          </button>
        )}

        <button
          type="button"
          disabled={disabled || !hasDigit}
          onClick={handleSubmit}
          className={`flex-1 min-h-[52px] py-3 px-6 rounded-2xl ${accentBtn} active:scale-95 text-white font-black text-base sm:text-lg shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed`}
        >
          <Check className="w-5 h-5" />
          <span>Valider</span>
        </button>
      </div>

      <p className="text-[11px] font-semibold text-slate-400 text-center">
        Tu peux utiliser le pavé ci-dessus ou le clavier de ton ordinateur (Entrée pour valider).
      </p>
    </div>
  );
};
