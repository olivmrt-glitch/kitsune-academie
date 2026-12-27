import React, { useState } from 'react';
import { X, RotateCcw } from 'lucide-react';

interface MathToolboxProps {
  onClose: () => void;
}

type ToolboxTab = 'pythagore' | 'number_line' | 'place_value';
type LineStep = 1 | 10 | 0.1;

function formatStepVal(val: number, step: LineStep): string {
  if (step === 0.1) {
    const rounded = Math.round(val * 10) / 10;
    return String(rounded).replace('.', ',');
  }
  const rounded = Math.round(val);
  const absStr = String(Math.abs(rounded));
  const grouped =
    absStr.length >= 4
      ? absStr.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F')
      : absStr;
  return rounded < 0 ? `−${grouped}` : grouped;
}

interface PlaceColumn {
  key: 'm' | 'c' | 'd' | 'u' | 'dix' | 'cent';
  label: string;
  short: string;
  bg: string;
  border: string;
  text: string;
  isDecimal?: boolean;
}

const PLACE_COLUMNS: PlaceColumn[] = [
  {
    key: 'm',
    label: 'Milliers',
    short: 'M',
    bg: 'bg-violet-50',
    border: 'border-violet-300',
    text: 'text-violet-900',
  },
  {
    key: 'c',
    label: 'Centaines',
    short: 'C',
    bg: 'bg-sky-50',
    border: 'border-sky-300',
    text: 'text-sky-900',
  },
  {
    key: 'd',
    label: 'Dizaines',
    short: 'D',
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    text: 'text-emerald-900',
  },
  {
    key: 'u',
    label: 'Unités',
    short: 'U',
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    text: 'text-amber-900',
  },
  {
    key: 'dix',
    label: 'Dixièmes',
    short: '1/10',
    bg: 'bg-rose-50',
    border: 'border-rose-300',
    text: 'text-rose-900',
    isDecimal: true,
  },
  {
    key: 'cent',
    label: 'Centièmes',
    short: '1/100',
    bg: 'bg-orange-50',
    border: 'border-orange-300',
    text: 'text-orange-900',
    isDecimal: true,
  },
];

export const MathToolbox: React.FC<MathToolboxProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<ToolboxTab>('pythagore');

  // --- Onglet 1 : Table de Pythagore (1 à 10) ---
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [selectedCol, setSelectedCol] = useState<number | null>(null);

  // --- Onglet 2 : Droite numérique graduée ---
  const [lineStep, setLineStep] = useState<LineStep>(1);
  const [cursorIndex, setCursorIndex] = useState<number>(0); // valeur = cursorIndex * lineStep
  const [anchorIndex, setAnchorIndex] = useState<number>(0);

  const cursorValue = cursorIndex * lineStep;
  const anchorValue = anchorIndex * lineStep;
  const deltaValue = (cursorIndex - anchorIndex) * lineStep;

  // Fenêtre de 11 graduations centrée autour d'un multiple de 5 proche du curseur
  const windowCenter = Math.round(cursorIndex / 5) * 5;
  const tickIndices = Array.from({ length: 11 }, (_, i) => windowCenter - 5 + i);

  // --- Onglet 3 : Tableau de numération C/D/U ---
  const [showDecimals, setShowDecimals] = useState<boolean>(false);
  const [digits, setDigits] = useState<Record<PlaceColumn['key'], string>>({
    m: '',
    c: '',
    d: '',
    u: '',
    dix: '',
    cent: '',
  });
  const [focusedCol, setFocusedCol] = useState<PlaceColumn['key']>('u');

  const visibleColumns = showDecimals
    ? PLACE_COLUMNS
    : PLACE_COLUMNS.filter((c) => !c.isDecimal);

  const handleDigitChange = (key: PlaceColumn['key'], value: string) => {
    const onlyDigit = value.replace(/\D/g, '').slice(-1);
    setDigits((prev) => ({ ...prev, [key]: onlyDigit }));
  };

  const clearPlaceValue = () => {
    setDigits({ m: '', c: '', d: '', u: '', dix: '', cent: '' });
  };

  const composedPlaceValue = (() => {
    const intRaw = `${digits.m}${digits.c}${digits.d}${digits.u}`;
    const hasInt = intRaw.length > 0;
    const intNum = hasInt
      ? (Number(digits.m || 0) * 1000 +
          Number(digits.c || 0) * 100 +
          Number(digits.d || 0) * 10 +
          Number(digits.u || 0))
      : 0;
    const decPart = showDecimals ? `${digits.dix}${digits.cent}` : '';
    if (!hasInt && !decPart) return null;
    const intFormatted =
      intNum >= 1000
        ? String(intNum).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F')
        : String(intNum);
    if (showDecimals && decPart.length > 0) {
      const d1 = digits.dix || '0';
      const d2 = digits.cent;
      return `${intFormatted},${d1}${d2}`;
    }
    return intFormatted;
  })();

  return (
    <div
      className="w-full rounded-2xl bg-sky-50/90 border-2 border-sky-200 p-4 sm:p-5 flex flex-col gap-4 shadow-sm animate-fade-in"
      role="region"
      aria-label="Boîte à outils mathématiques"
    >
      {/* EN-TÊTE BOÎTE À OUTILS */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-black text-sm sm:text-base text-sky-950 flex items-center gap-1.5">
            <span>🧮 Boîte à outils Maths</span>
          </span>
          <span className="text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            Aide libre • 0 malus
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-sky-100 border border-sky-200 text-sky-900 font-bold text-xs flex items-center gap-1 transition-colors"
        >
          <X className="w-4 h-4" />
          <span>Replier</span>
        </button>
      </div>

      {/* 3 ONGLETS INTERACTIFS TACTILES */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'pythagore', label: '✖️ Table de Pythagore' },
            { id: 'number_line', label: '📏 Droite numérique' },
            { id: 'place_value', label: '🔢 Tableau C/D/U' },
          ] as { id: ToolboxTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[44px] px-2.5 py-2 rounded-xl font-extrabold text-xs sm:text-sm border-2 transition-all ${
              activeTab === tab.id
                ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                : 'bg-white text-slate-700 border-sky-200 hover:border-sky-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ONGLET 1 : TABLE DE PYTHAGORE (1 À 10) */}
      {activeTab === 'pythagore' && (
        <div className="bg-white rounded-xl border border-sky-200 p-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-extrabold text-slate-700">
              {selectedRow && selectedCol ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-100 text-sky-950 font-black text-sm sm:text-base">
                  <span>{selectedRow}</span>
                  <span>×</span>
                  <span>{selectedCol}</span>
                  <span>=</span>
                  <span className="text-sky-700">{selectedRow * selectedCol}</span>
                </span>
              ) : selectedRow ? (
                <span>Ligne de la table de {selectedRow} sélectionnée — clique sur une colonne ou une case.</span>
              ) : selectedCol ? (
                <span>Colonne de la table de {selectedCol} sélectionnée — clique sur une ligne ou une case.</span>
              ) : (
                <span>Clique sur une ligne, une colonne ou une case pour croiser les facteurs.</span>
              )}
            </div>
            {(selectedRow || selectedCol) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedRow(null);
                  setSelectedCol(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Effacer
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-center select-none text-xs sm:text-sm">
              <thead>
                <tr>
                  <th className="p-1.5 bg-sky-100 border border-sky-200 font-black text-sky-900 rounded-tl-lg">
                    ×
                  </th>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((col) => {
                    const isColActive = selectedCol === col;
                    return (
                      <th key={col} className="p-0 border border-sky-200">
                        <button
                          type="button"
                          onClick={() => setSelectedCol((prev) => (prev === col ? null : col))}
                          className={`w-full min-h-[34px] font-black transition-colors ${
                            isColActive
                              ? 'bg-sky-600 text-white'
                              : 'bg-sky-100 hover:bg-sky-200 text-sky-950'
                          }`}
                        >
                          {col}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((row) => {
                  const isRowActive = selectedRow === row;
                  return (
                    <tr key={row}>
                      <th className="p-0 border border-sky-200">
                        <button
                          type="button"
                          onClick={() => setSelectedRow((prev) => (prev === row ? null : row))}
                          className={`w-full min-h-[34px] font-black transition-colors ${
                            isRowActive
                              ? 'bg-sky-600 text-white'
                              : 'bg-sky-100 hover:bg-sky-200 text-sky-950'
                          }`}
                        >
                          {row}
                        </button>
                      </th>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((col) => {
                        const isIntersection = selectedRow === row && selectedCol === col;
                        const isCrossBand =
                          (selectedRow === row && (selectedCol === null || col <= selectedCol)) ||
                          (selectedCol === col && (selectedRow === null || row <= selectedRow));
                        return (
                          <td key={col} className="p-0 border border-slate-200">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRow(row);
                                setSelectedCol(col);
                              }}
                              className={`w-full min-h-[34px] font-bold transition-colors ${
                                isIntersection
                                  ? 'bg-orange-500 text-white font-black ring-2 ring-orange-300'
                                  : isCrossBand
                                  ? 'bg-sky-100 text-sky-950 font-extrabold'
                                  : 'bg-white hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              {row * col}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ONGLET 2 : DROITE NUMÉRIQUE GRADUÉE */}
      {activeTab === 'number_line' && (
        <div className="bg-white rounded-xl border border-sky-200 p-4 flex flex-col gap-4">
          {/* SÉLECTEUR DE PAS + INDICATEUR CURSEUR & ÉCART */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-extrabold text-slate-500 mr-1">Pas :</span>
              {([1, 10, 0.1] as LineStep[]).map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => {
                    setLineStep(step);
                    setCursorIndex(0);
                    setAnchorIndex(0);
                  }}
                  className={`min-h-[36px] px-3 py-1 rounded-lg font-black text-xs border-2 transition-colors ${
                    lineStep === step
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                  }`}
                >
                  {step === 0.1 ? '0,1' : String(step)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-lg bg-sky-100 text-sky-950 font-black text-sm">
                Position : {formatStepVal(cursorValue, lineStep)}
              </span>
              {cursorIndex !== anchorIndex && (
                <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-950 font-black text-sm">
                  Écart : {deltaValue > 0 ? '+' : ''}
                  {formatStepVal(deltaValue, lineStep)}
                </span>
              )}
              <button
                type="button"
                onClick={() => setAnchorIndex(cursorIndex)}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Marquer départ ({formatStepVal(anchorValue, lineStep)})
              </button>
            </div>
          </div>

          {/* GRADUATIONS CLIQUABLES */}
          <div className="relative pt-4 pb-2 px-1">
            <div className="h-1.5 bg-slate-200 rounded-full w-full mb-3" />
            <div className="grid grid-cols-11 gap-1">
              {tickIndices.map((idx) => {
                const isCurrent = idx === cursorIndex;
                const isAnchor = idx === anchorIndex;
                const isBetween =
                  (idx > Math.min(cursorIndex, anchorIndex) &&
                    idx < Math.max(cursorIndex, anchorIndex));
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCursorIndex(idx)}
                    className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 border-2 transition-all active:scale-95 ${
                      isCurrent
                        ? 'bg-orange-500 text-white border-orange-600 font-black shadow-md scale-105'
                        : isAnchor
                        ? 'bg-sky-100 text-sky-950 border-sky-400 font-black'
                        : isBetween
                        ? 'bg-amber-50 text-amber-900 border-amber-300 font-bold'
                        : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border-slate-200 font-bold'
                    }`}
                  >
                    <span className="text-[11px] sm:text-xs leading-none">
                      {formatStepVal(idx * lineStep, lineStep)}
                    </span>
                    {isCurrent && <span className="text-[9px] leading-none">▲</span>}
                    {!isCurrent && isAnchor && <span className="text-[9px] leading-none">●</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* BOUTONS DE SAUTS (-10, -5, -1, +1, +5, +10) */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {[-10, -5, -1, 1, 5, 10].map((jump) => {
              const labelVal = formatStepVal(Math.abs(jump) * lineStep, lineStep);
              const isPos = jump > 0;
              return (
                <button
                  key={jump}
                  type="button"
                  onClick={() => setCursorIndex((prev) => prev + jump)}
                  className={`min-h-[44px] rounded-xl font-black text-xs sm:text-sm border-2 transition-all active:scale-95 ${
                    isPos
                      ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900'
                      : 'bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-900'
                  }`}
                >
                  {isPos ? `+${labelVal}` : `−${labelVal}`}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ONGLET 3 : TABLEAU DE NUMÉRATION C/D/U */}
      {activeTab === 'place_value' && (
        <div className="bg-white rounded-xl border border-sky-200 p-4 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showDecimals}
                onChange={(e) => setShowDecimals(e.target.checked)}
                className="w-4 h-4 accent-sky-600 rounded"
              />
              <span className="text-xs sm:text-sm font-extrabold text-slate-700">
                + partie décimale (dixièmes / centièmes)
              </span>
            </label>

            <div className="flex items-center gap-2">
              {composedPlaceValue && (
                <span className="px-3 py-1 rounded-lg bg-sky-100 text-sky-950 font-black text-sm sm:text-base">
                  = {composedPlaceValue}
                </span>
              )}
              <button
                type="button"
                onClick={clearPlaceValue}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Effacer
              </button>
            </div>
          </div>

          {/* COLONNES COLORÉES M / C / D / U (+ , / 1/10 / 1/100) */}
          <div className="flex items-stretch justify-center gap-1.5 sm:gap-2 overflow-x-auto pb-1">
            {visibleColumns.map((col) => (
              <React.Fragment key={col.key}>
                {col.key === 'dix' && (
                  <div className="flex flex-col justify-end pb-2 px-0.5 font-black text-2xl sm:text-3xl text-rose-600 select-none">
                    ,
                  </div>
                )}
                <div
                  className={`flex-1 min-w-[64px] max-w-[110px] rounded-xl border-2 ${col.bg} ${col.border} p-2 flex flex-col items-center gap-1.5 ${
                    focusedCol === col.key ? 'ring-2 ring-sky-400' : ''
                  }`}
                >
                  <span className={`text-[10px] sm:text-xs font-black uppercase ${col.text}`}>
                    {col.short}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 hidden sm:block leading-none">
                    {col.label}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digits[col.key]}
                    onFocus={() => setFocusedCol(col.key)}
                    onChange={(e) => handleDigitChange(col.key, e.target.value)}
                    aria-label={col.label}
                    placeholder="·"
                    className="w-12 h-12 rounded-xl bg-white border-2 border-slate-200 focus:border-sky-500 text-center font-black text-2xl text-slate-900 outline-none"
                  />
                </div>
              </React.Fragment>
            ))}
          </div>

          {/* BARRE TACTILE RAPIDE 0–9 POUR LA COLONNE ACTIVE */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
            {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigitChange(focusedCol, d)}
                className="min-h-[38px] rounded-lg bg-slate-50 hover:bg-sky-100 border border-slate-200 hover:border-sky-400 font-black text-sm text-slate-800 active:scale-95 transition-all"
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
