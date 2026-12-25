import React, { useState, useEffect } from 'react';
import { Eraser, HelpCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { ConversionTablePayload, DistanceUnit } from '../../types';

interface ConversionTableProps {
  payload?: ConversionTablePayload;
}

const UNITS: { code: DistanceUnit; fullName: string }[] = [
  { code: 'km', fullName: 'kilomètre' },
  { code: 'hm', fullName: 'hectomètre' },
  { code: 'dam', fullName: 'décamètre' },
  { code: 'm', fullName: 'mètre' },
  { code: 'dm', fullName: 'décimètre' },
  { code: 'cm', fullName: 'centimètre' },
  { code: 'mm', fullName: 'millimètre' },
];

export const ConversionTable: React.FC<ConversionTableProps> = ({ payload }) => {
  const [cells, setCells] = useState<Record<DistanceUnit, string>>({
    km: '',
    hm: '',
    dam: '',
    m: '',
    dm: '',
    cm: '',
    mm: '',
  });

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Réinitialiser le brouillon à chaque nouvelle question
  useEffect(() => {
    setCells({
      km: '',
      hm: '',
      dam: '',
      m: '',
      dm: '',
      cm: '',
      mm: '',
    });
    setIsCollapsed(false);
  }, [payload?.sourceValue, payload?.sourceUnit, payload?.targetUnit]);

  const handleCellChange = (unit: DistanceUnit, val: string) => {
    // Autoriser 1 ou 2 caractères (chiffre + éventuelle virgule) pour rester lisible
    const sanitized = val.replace(/[^0-9.,]/g, '').slice(0, 3);
    setCells((prev) => ({ ...prev, [unit]: sanitized }));
  };

  const clearTable = () => {
    setCells({
      km: '',
      hm: '',
      dam: '',
      m: '',
      dm: '',
      cm: '',
      mm: '',
    });
  };

  const isInteractive = payload?.showInteractiveHelper !== false;

  return (
    <div className="bg-blue-50/70 border-2 border-blue-200 rounded-2xl p-3 sm:p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-blue-900 font-bold text-xs sm:text-sm">
          <HelpCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
          <span>
            Tableau de conversion des longueurs{' '}
            {isInteractive ? '(brouillon interactif : tu peux taper tes chiffres dedans !)' : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isInteractive && !isCollapsed && (
            <button
              type="button"
              onClick={clearTable}
              className="min-h-[44px] text-xs font-bold text-slate-600 hover:text-red-600 bg-white border border-slate-200 hover:border-red-200 px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Eraser className="w-4 h-4" />
              Effacer
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsCollapsed((c) => !c)}
            className="min-h-[44px] text-xs font-bold text-blue-800 hover:bg-blue-100 bg-white border border-blue-200 px-3 py-2 rounded-xl flex items-center gap-1 transition-colors"
            title={isCollapsed ? 'Déplier le tableau brouillon' : 'Replier le tableau brouillon'}
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            <span>{isCollapsed ? 'Déplier' : 'Replier'}</span>
          </button>
        </div>
      </div>

      {/* Tableau responsive */}
      {!isCollapsed && (
      <div className="overflow-x-auto">
        <div className="grid grid-cols-7 min-w-[460px] rounded-xl overflow-hidden border-2 border-blue-300 bg-white shadow-sm">
          {UNITS.map((u) => {
            const isSource = payload?.sourceUnit === u.code;
            const isTarget = payload?.targetUnit === u.code;

            let headerClass = 'bg-slate-100 text-slate-800 border-b-2 border-blue-200';
            if (isSource && isTarget) {
              headerClass = 'bg-purple-200 text-purple-950 border-b-2 border-purple-400';
            } else if (isSource) {
              headerClass = 'bg-blue-500 text-white border-b-2 border-blue-600';
            } else if (isTarget) {
              headerClass = 'bg-emerald-500 text-white border-b-2 border-emerald-600';
            } else if (u.code === 'm') {
              headerClass = 'bg-amber-100 text-amber-950 border-b-2 border-amber-300';
            }

            return (
              <div
                key={u.code}
                className="flex flex-col border-r last:border-r-0 border-blue-200"
              >
                {/* En-tête de colonne */}
                <div className={`p-1.5 sm:p-2 text-center ${headerClass}`}>
                  <div className="font-black text-sm sm:text-base leading-tight">
                    {u.code}
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-semibold opacity-90 truncate">
                    {u.fullName}
                  </div>
                  {isSource && (
                    <span className="inline-block mt-0.5 text-[9px] font-black uppercase bg-white/25 px-1.5 rounded">
                      Départ
                    </span>
                  )}
                  {isTarget && !isSource && (
                    <span className="inline-block mt-0.5 text-[9px] font-black uppercase bg-white/25 px-1.5 rounded">
                      Arrivée
                    </span>
                  )}
                </div>

                {/* Case de saisie */}
                {isInteractive ? (
                  <input
                    type="text"
                    inputMode="decimal"
                    enterKeyHint="done"
                    aria-label={`Colonne ${u.code}`}
                    value={cells[u.code]}
                    onChange={(e) => handleCellChange(u.code, e.target.value)}
                    placeholder="·"
                    className={`w-full h-12 sm:h-14 text-center font-black text-xl sm:text-2xl outline-none transition-colors ${
                      isTarget
                        ? 'bg-emerald-50/60 focus:bg-emerald-100 text-emerald-900'
                        : isSource
                        ? 'bg-blue-50/60 focus:bg-blue-100 text-blue-900'
                        : 'bg-white focus:bg-amber-50 text-slate-800'
                    }`}
                  />
                ) : (
                  <div className="h-10 flex items-center justify-center text-slate-300 font-bold text-sm">
                    ·
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      )}

      {isInteractive && !isCollapsed && (
        <p className="text-[11px] sm:text-xs text-blue-800/90 font-medium">
          💡 <strong>Astuce :</strong> Place d&apos;abord le chiffre des unités dans la colonne de départ
          {payload?.sourceUnit ? ` (${payload.sourceUnit})` : ''}, puis ajoute des zéros (ou déplace la virgule) jusqu&apos;à la colonne d&apos;arrivée
          {payload?.targetUnit ? ` (${payload.targetUnit})` : ''}.
        </p>
      )}
    </div>
  );
};
