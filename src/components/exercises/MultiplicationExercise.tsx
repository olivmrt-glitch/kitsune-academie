import React, { useState, useEffect, useCallback } from 'react';
import { MultiplicationChallengePayload } from '../../types';
import { Delete, Check, RotateCcw, Sparkles } from 'lucide-react';

interface MultiplicationExerciseProps {
  payload: MultiplicationChallengePayload;
  onAnswerSubmit: (answer: string) => void;
  disabled?: boolean;
}

const PAIR_COLORS = [
  {
    bg: 'bg-sky-100',
    border: 'border-sky-500',
    text: 'text-sky-950',
    badge: 'bg-sky-600 text-white',
  },
  {
    bg: 'bg-emerald-100',
    border: 'border-emerald-500',
    text: 'text-emerald-950',
    badge: 'bg-emerald-600 text-white',
  },
  {
    bg: 'bg-purple-100',
    border: 'border-purple-500',
    text: 'text-purple-950',
    badge: 'bg-purple-600 text-white',
  },
  {
    bg: 'bg-amber-100',
    border: 'border-amber-500',
    text: 'text-amber-950',
    badge: 'bg-amber-600 text-white',
  },
];

export const MultiplicationExercise: React.FC<MultiplicationExerciseProps> = ({
  payload,
  onAnswerSubmit,
  disabled = false,
}) => {
  // État pour les modes à saisie numérique (visual_array, keypad_direct, missing_factor)
  const [typedValue, setTypedValue] = useState<string>('');

  // État pour match_pairs : selectedPairId à gauche, et map pairId -> product
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [linkedPairs, setLinkedPairs] = useState<Record<string, number>>({});

  // État pour skip_counting : valeurs placées dans les 2 cases cachées (clé = multiplier)
  const [filledMultiples, setFilledMultiples] = useState<Record<number, number>>({});
  const [usedTokenIndices, setUsedTokenIndices] = useState<Record<number, number>>({}); // multiplier -> tokenIdx

  // État pour target_expressions : IDs sélectionnés
  const [selectedExprIds, setSelectedExprIds] = useState<string[]>([]);

  const isKeypadMode =
    payload.mode === 'visual_array' ||
    payload.mode === 'keypad_direct' ||
    payload.mode === 'missing_factor';

  const handleKeypadSubmit = useCallback(() => {
    if (disabled || typedValue.trim() === '') return;
    onAnswerSubmit(String(parseInt(typedValue, 10)));
  }, [disabled, typedValue, onAnswerSubmit]);

  // Support du clavier physique pour les modes à pavé numérique
  useEffect(() => {
    if (!isKeypadMode || disabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        setTypedValue((prev) => (prev.length < 3 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setTypedValue((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (typedValue.trim() !== '') {
          handleKeypadSubmit();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isKeypadMode, disabled, typedValue, handleKeypadSubmit]);

  const appendDigit = (digit: string) => {
    if (disabled) return;
    setTypedValue((prev) => (prev.length < 3 ? prev + digit : prev));
  };

  const backspaceDigit = () => {
    if (disabled) return;
    setTypedValue((prev) => prev.slice(0, -1));
  };

  // Rendu du pavé numérique tactile réutilisable
  const renderNumericKeypad = () => (
    <div className="flex flex-col items-center gap-3 w-full max-w-xs mx-auto pt-2">
      <div className="grid grid-cols-3 gap-2.5 w-full">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            disabled={disabled}
            onClick={() => appendDigit(digit)}
            className="bg-white hover:bg-orange-50 active:scale-95 border-2 border-slate-200 hover:border-orange-400 text-slate-900 font-black text-2xl py-3 rounded-2xl shadow-sm transition-all"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          disabled={disabled || typedValue.length === 0}
          onClick={backspaceDigit}
          className="bg-slate-100 hover:bg-red-50 active:scale-95 border-2 border-slate-200 hover:border-red-300 text-slate-700 font-bold py-3 rounded-2xl flex items-center justify-center transition-all disabled:opacity-40"
          title="Effacer"
        >
          <Delete className="w-6 h-6" />
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => appendDigit('0')}
          className="bg-white hover:bg-orange-50 active:scale-95 border-2 border-slate-200 hover:border-orange-400 text-slate-900 font-black text-2xl py-3 rounded-2xl shadow-sm transition-all"
        >
          0
        </button>
        <button
          type="button"
          disabled={disabled || typedValue.trim() === ''}
          onClick={handleKeypadSubmit}
          className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black text-base py-3 rounded-2xl shadow-md flex items-center justify-center gap-1 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Check className="w-5 h-5" />
          <span>OK</span>
        </button>
      </div>
      <span className="text-[11px] font-semibold text-slate-400">
        Astuce : tu peux cliquer sur les chiffres ou taper au clavier puis Entrée ⏎
      </span>
    </div>
  );

  // =========================================================
  // MODE 1 : QUADRILLAGE VISUEL (visual_array) — 2 COLONNES SUR MD+
  // =========================================================
  if (payload.mode === 'visual_array') {
    const rows = payload.factorA || 3;
    const cols = payload.factorB || 4;
    const isDenseGrid = rows >= 7 || cols >= 8;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4 w-full">
        {/* Colonne gauche : Grille visuelle de rangées x colonnes */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-3xl p-3 sm:p-4 shadow-inner flex flex-col items-center gap-1.5 overflow-x-auto">
          <div className="text-xs font-extrabold text-amber-800 uppercase tracking-wider mb-0.5">
            {rows} rangées × {cols} colonnes
          </div>
          <div className={`flex flex-col ${isDenseGrid ? 'gap-1' : 'gap-1.5'}`}>
            {Array.from({ length: rows }, (_, rIdx) => (
              <div
                key={rIdx}
                className={`flex items-center bg-white/80 rounded-lg border border-amber-200/80 ${
                  isDenseGrid ? 'gap-1 px-1.5 py-0.5' : 'gap-1.5 px-2 py-1'
                }`}
              >
                <span className="text-[10px] font-black text-amber-700 w-4 text-right mr-0.5">
                  {rIdx + 1}
                </span>
                {Array.from({ length: cols }, (_, cIdx) => (
                  <div
                    key={cIdx}
                    className={`${
                      isDenseGrid
                        ? 'w-5 h-5 text-[10px] rounded-md'
                        : 'w-6 h-6 sm:w-7 sm:h-7 text-xs rounded-lg'
                    } bg-gradient-to-br from-orange-400 to-amber-500 shadow-sm border border-orange-600/20 flex items-center justify-center text-white font-black`}
                  >
                    ★
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Colonne droite : Équation + Pavé numérique côte à côte */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center justify-center gap-3 text-3xl sm:text-4xl font-black text-slate-900">
            <span>{rows}</span>
            <span className="text-orange-500">×</span>
            <span>{cols}</span>
            <span className="text-slate-400">=</span>
            <div className="min-w-[84px] h-14 px-4 rounded-2xl border-[3px] border-orange-400 bg-orange-50 text-orange-950 flex items-center justify-center shadow-inner">
              {typedValue || <span className="text-orange-300">?</span>}
            </div>
          </div>

          {renderNumericKeypad()}
        </div>
      </div>
    );
  }

  // =========================================================
  // MODE 2 : DÉFI MÉMOIRE DIRECT AU PAVÉ (keypad_direct)
  // =========================================================
  if (payload.mode === 'keypad_direct') {
    const a = payload.factorA || 6;
    const b = payload.factorB || 7;

    return (
      <div className="flex flex-col items-center gap-5">
        <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-orange-50 border-2 border-indigo-200 rounded-3xl px-8 py-6 shadow-sm flex items-center justify-center gap-3 sm:gap-4 text-3xl sm:text-5xl font-black text-slate-900">
          <span>{a}</span>
          <span className="text-orange-500">×</span>
          <span>{b}</span>
          <span className="text-slate-400">=</span>
          <div className="min-w-[96px] h-16 px-4 rounded-2xl border-[3px] border-indigo-500 bg-white text-indigo-950 flex items-center justify-center shadow-inner">
            {typedValue || <span className="text-indigo-200">?</span>}
          </div>
        </div>

        {renderNumericKeypad()}
      </div>
    );
  }

  // =========================================================
  // MODE 3 : MULTIPLICATION À TROU (missing_factor)
  // =========================================================
  if (payload.mode === 'missing_factor') {
    const a = payload.factorA || 6;
    const b = payload.factorB || 7;
    const prod = payload.product || a * b;
    const missingLeft = payload.missingPosition === 'left';

    return (
      <div className="flex flex-col items-center gap-5">
        <div className="bg-gradient-to-r from-teal-50 via-emerald-50 to-cyan-50 border-2 border-teal-200 rounded-3xl px-8 py-6 shadow-sm flex items-center justify-center gap-3 sm:gap-4 text-3xl sm:text-5xl font-black text-slate-900">
          {missingLeft ? (
            <div className="min-w-[88px] h-16 px-4 rounded-2xl border-[3px] border-teal-500 bg-white text-teal-950 flex items-center justify-center shadow-inner">
              {typedValue || <span className="text-teal-200">?</span>}
            </div>
          ) : (
            <span>{a}</span>
          )}
          <span className="text-teal-600">×</span>
          {!missingLeft ? (
            <div className="min-w-[88px] h-16 px-4 rounded-2xl border-[3px] border-teal-500 bg-white text-teal-950 flex items-center justify-center shadow-inner">
              {typedValue || <span className="text-teal-200">?</span>}
            </div>
          ) : (
            <span>{b}</span>
          )}
          <span className="text-slate-400">=</span>
          <span className="text-teal-800">{prod}</span>
        </div>

        {renderNumericKeypad()}
      </div>
    );
  }

  // =========================================================
  // MODE 4 : JEU D'ASSOCIATION MÉMO-PAIRES (match_pairs)
  // =========================================================
  if (payload.mode === 'match_pairs' && payload.pairs && payload.shuffledProducts) {
    const pairs = payload.pairs;
    const products = payload.shuffledProducts;

    const getColorIndexForPairId = (pairId: string): number => {
      return pairs.findIndex((p) => p.id === pairId) % PAIR_COLORS.length;
    };

    const findPairIdLinkedToProduct = (prod: number): string | undefined => {
      return Object.keys(linkedPairs).find((id) => linkedPairs[id] === prod);
    };

    const handleLeftClick = (pairId: string) => {
      if (disabled) return;
      // Si déjà relié, on délie et on sélectionne pour modifier facilement
      if (linkedPairs[pairId] !== undefined) {
        setLinkedPairs((prev) => {
          const copy = { ...prev };
          delete copy[pairId];
          return copy;
        });
      }
      setActiveLeftId((prev) => (prev === pairId ? null : pairId));
    };

    const handleRightClick = (prod: number) => {
      if (disabled) return;
      const existingPairId = findPairIdLinkedToProduct(prod);

      if (!activeLeftId) {
        // Si on clique sur une réponse déjà reliée sans calcul actif, on la libère
        if (existingPairId) {
          setLinkedPairs((prev) => {
            const copy = { ...prev };
            delete copy[existingPairId];
            return copy;
          });
        }
        return;
      }

      setLinkedPairs((prev) => {
        const copy = { ...prev };
        if (existingPairId) {
          delete copy[existingPairId];
        }
        copy[activeLeftId] = prod;
        return copy;
      });
      setActiveLeftId(null);
    };

    const allLinked = Object.keys(linkedPairs).length === pairs.length;

    const handleValidatePairs = () => {
      if (disabled || !allLinked) return;
      // Construire la chaîne dans le même ordre canonique que payload.pairs
      const userSummary = pairs.map((p) => `${p.label} = ${linkedPairs[p.id]}`).join(' • ');
      onAnswerSubmit(userSummary);
    };

    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-600 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
          <span>1. Clique sur un calcul à gauche → 2. Clique sur son résultat à droite</span>
          {Object.keys(linkedPairs).length > 0 && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                setLinkedPairs({});
                setActiveLeftId(null);
              }}
              className="text-xs font-extrabold text-slate-500 hover:text-red-600 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-8">
          {/* Colonne de gauche : Multiplications */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-black uppercase text-slate-400 text-center">
              Multiplications
            </span>
            {pairs.map((p, idx) => {
              const isLinked = linkedPairs[p.id] !== undefined;
              const isActive = activeLeftId === p.id;
              const color = PAIR_COLORS[idx % PAIR_COLORS.length];

              let cls =
                'bg-white hover:bg-orange-50 border-2 border-slate-200 text-slate-900';
              if (isActive) {
                cls =
                  'bg-orange-100 border-2 border-orange-500 text-orange-950 ring-2 ring-orange-300 scale-[1.02]';
              } else if (isLinked) {
                cls = `${color.bg} border-2 ${color.border} ${color.text}`;
              }

              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleLeftClick(p.id)}
                  className={`${cls} font-black text-lg sm:text-xl py-3.5 px-4 rounded-2xl shadow-sm transition-all flex items-center justify-between`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${
                      isLinked ? color.badge : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{p.label}</span>
                  <span className="text-xs font-bold opacity-70">
                    {isLinked ? `= ${linkedPairs[p.id]}` : '→'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Colonne de droite : Produits */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-black uppercase text-slate-400 text-center">
              Résultats
            </span>
            {products.map((prod) => {
              const ownerId = findPairIdLinkedToProduct(prod);
              const ownerIdx = ownerId ? getColorIndexForPairId(ownerId) : -1;
              const color = ownerIdx >= 0 ? PAIR_COLORS[ownerIdx] : null;

              let cls =
                'bg-slate-50 hover:bg-indigo-50 border-2 border-slate-200 text-slate-900';
              if (activeLeftId && !color) {
                cls =
                  'bg-white hover:bg-orange-50 border-2 border-dashed border-orange-400 text-slate-900 animate-pulse';
              } else if (color) {
                cls = `${color.bg} border-2 ${color.border} ${color.text}`;
              }

              return (
                <button
                  key={prod}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleRightClick(prod)}
                  className={`${cls} font-black text-xl sm:text-2xl py-3.5 px-4 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2`}
                >
                  {color && (
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${color.badge}`}
                    >
                      {ownerIdx + 1}
                    </span>
                  )}
                  <span>{prod}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={disabled || !allLinked}
          onClick={handleValidatePairs}
          className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-black text-lg py-4 rounded-2xl shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          <span>Valider mes 4 paires !</span>
        </button>
      </div>
    );
  }

  // =========================================================
  // MODE 5 : CHEMIN DES MULTIPLES (skip_counting)
  // =========================================================
  if (payload.mode === 'skip_counting' && payload.sequence && payload.tokenChoices) {
    const sequence = payload.sequence;
    const tokens = payload.tokenChoices;
    const tableNum = payload.tableNumber || 2;
    const hiddenSteps = sequence.filter((s) => s.isHidden);

    const handleTokenClick = (val: number, tokenIdx: number) => {
      if (disabled) return;
      // Si ce jeton est déjà utilisé, on le retire
      const existingMultStr = Object.keys(usedTokenIndices).find(
        (m) => usedTokenIndices[Number(m)] === tokenIdx
      );
      if (existingMultStr) {
        const mult = Number(existingMultStr);
        setFilledMultiples((prev) => {
          const c = { ...prev };
          delete c[mult];
          return c;
        });
        setUsedTokenIndices((prev) => {
          const c = { ...prev };
          delete c[mult];
          return c;
        });
        return;
      }

      // Trouver la première case cachée encore vide
      const nextEmpty = hiddenSteps.find((s) => filledMultiples[s.multiplier] === undefined);
      if (!nextEmpty) return;

      setFilledMultiples((prev) => ({ ...prev, [nextEmpty.multiplier]: val }));
      setUsedTokenIndices((prev) => ({ ...prev, [nextEmpty.multiplier]: tokenIdx }));
    };

    const handleClearSlot = (multiplier: number) => {
      if (disabled) return;
      setFilledMultiples((prev) => {
        const c = { ...prev };
        delete c[multiplier];
        return c;
      });
      setUsedTokenIndices((prev) => {
        const c = { ...prev };
        delete c[multiplier];
        return c;
      });
    };

    const allFilled = hiddenSteps.every((s) => filledMultiples[s.multiplier] !== undefined);

    const handleValidateSequence = () => {
      if (disabled || !allFilled) return;
      const ansStr = hiddenSteps.map((s) => filledMultiples[s.multiplier]).join(' puis ');
      onAnswerSubmit(ansStr);
    };

    return (
      <div className="flex flex-col gap-5">
        {/* Frise des multiples */}
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border-2 border-emerald-200 rounded-3xl p-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {sequence.map((step, idx) => {
            const placedValue = filledMultiples[step.multiplier];
            return (
              <React.Fragment key={step.multiplier}>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11px] font-extrabold text-slate-500">
                    {tableNum} × {step.multiplier}
                  </span>
                  {step.isHidden ? (
                    <button
                      type="button"
                      disabled={disabled || placedValue === undefined}
                      onClick={() => handleClearSlot(step.multiplier)}
                      className={`min-w-[68px] h-14 px-3 rounded-2xl font-black text-xl sm:text-2xl border-[3px] transition-all flex items-center justify-center ${
                        placedValue !== undefined
                          ? 'bg-orange-100 border-orange-500 text-orange-950 shadow-md hover:bg-red-50'
                          : 'bg-white border-dashed border-emerald-400 text-emerald-300'
                      }`}
                      title={placedValue !== undefined ? 'Cliquer pour retirer' : 'Case à compléter'}
                    >
                      {placedValue !== undefined ? placedValue : '?'}
                    </button>
                  ) : (
                    <div className="min-w-[68px] h-14 px-3 rounded-2xl bg-white border-2 border-emerald-300 text-emerald-950 font-black text-xl sm:text-2xl flex items-center justify-center shadow-sm">
                      {step.value}
                    </div>
                  )}
                </div>

                {idx < sequence.length - 1 && (
                  <div className="flex flex-col items-center text-emerald-600 font-black text-xs pt-4">
                    <span>+{tableNum}</span>
                    <span>→</span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Jetons propositions */}
        <div className="flex flex-col items-center gap-2.5">
          <span className="text-xs font-extrabold text-slate-500 uppercase">
            Clique sur les bons jetons pour remplir les 2 cases « ? » dans l’ordre :
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {tokens.map((val, tIdx) => {
              const isUsed = Object.values(usedTokenIndices).includes(tIdx);
              return (
                <button
                  key={`${val}_${tIdx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleTokenClick(val, tIdx)}
                  className={`min-w-[68px] py-3 px-4 rounded-2xl font-black text-xl border-2 transition-all active:scale-95 ${
                    isUsed
                      ? 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                      : 'bg-white hover:bg-orange-50 border-slate-300 hover:border-orange-400 text-slate-900 shadow-sm'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={disabled || !allFilled}
          onClick={handleValidateSequence}
          className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-black text-lg py-4 rounded-2xl shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          <span>Valider le chemin des multiples !</span>
        </button>
      </div>
    );
  }

  // =========================================================
  // MODE 6 : CHASSE AU PRODUIT CIBLE (target_expressions)
  // =========================================================
  if (payload.mode === 'target_expressions' && payload.expressions) {
    const expressions = payload.expressions;
    const targetProduct = payload.targetProduct || 24;
    const expectedCount = payload.expectedCount || 2;

    const toggleExpression = (id: string) => {
      if (disabled) return;
      setSelectedExprIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    };

    const handleValidateTarget = () => {
      if (disabled || selectedExprIds.length === 0) return;
      const chosenLabels = expressions
        .filter((e) => selectedExprIds.includes(e.id))
        .map((e) => e.label)
        .sort();
      onAnswerSubmit(chosenLabels.join(' et '));
    };

    return (
      <div className="flex flex-col gap-5">
        {/* Badge Cible */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-3xl p-4 sm:p-5 shadow-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase text-purple-200">
                Nombre cible à fabriquer
              </span>
              <div className="text-lg sm:text-xl font-black">
                Trouve {expectedCount} cartes égales à {targetProduct} ({selectedExprIds.length}/
                {expectedCount} sélectionnée{selectedExprIds.length > 1 ? 's' : ''})
              </div>
            </div>
          </div>
          <div className="bg-white text-indigo-900 font-black text-3xl sm:text-4xl px-5 py-2 rounded-2xl shadow-inner">
            {targetProduct}
          </div>
        </div>

        {/* Grille des 6 étiquettes */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {expressions.map((expr) => {
            const isSelected = selectedExprIds.includes(expr.id);
            return (
              <button
                key={expr.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleExpression(expr.id)}
                className={`p-4 sm:p-5 rounded-2xl font-black text-xl sm:text-2xl border-2 transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  isSelected
                    ? 'bg-indigo-100 border-indigo-600 text-indigo-950 ring-2 ring-indigo-300 shadow-md'
                    : 'bg-slate-50 hover:bg-orange-50 border-slate-200 hover:border-orange-400 text-slate-800'
                }`}
              >
                <span>{expr.label}</span>
                {isSelected && <Check className="w-5 h-5 text-indigo-600" />}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={disabled || selectedExprIds.length === 0}
          onClick={handleValidateTarget}
          className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-black text-lg py-4 rounded-2xl shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          <span>Valider mes cartes ({selectedExprIds.length}) !</span>
        </button>
      </div>
    );
  }

  return null;
};
