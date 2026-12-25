import React, { useState } from 'react';
import { RotateCcw, CheckCircle2, MapPin, ZoomIn, ZoomOut } from 'lucide-react';
import { EuropeMapPayload, EuropeanCountryCode } from '../../types';
import {
  EUROPE_INTERACTIVE_VECTORS,
  EUROPE_BACKGROUND_VECTORS,
  EUROPE_SEA_LABELS,
  EuropeCountryVector,
} from '../../data/europeMapPaths';

interface EuropeMapProps {
  payload: EuropeMapPayload;
  onAnswerSubmit?: (placements: Record<string, string>) => void;
  disabled?: boolean;
  showSolution?: boolean;
}

export const EuropeMap: React.FC<EuropeMapProps> = ({
  payload,
  onAnswerSubmit,
  disabled = false,
  showSolution = false,
}) => {
  const isPlaceMode = payload.mode === 'place_countries';
  const countriesToPlace = payload.countriesToPlace || [];

  // Étiquette actuellement sélectionnée par l'élève
  const [selectedLabelCode, setSelectedLabelCode] = useState<EuropeanCountryCode | null>(
    countriesToPlace[0]?.code || null
  );

  // Dictionnaire : code zone sur la carte -> code de l'étiquette déposée dessus
  const [placements, setPlacements] = useState<Record<string, EuropeanCountryCode>>({});

  // Pays survolé pour retour visuel net
  const [hoveredCode, setHoveredCode] = useState<EuropeanCountryCode | null>(null);

  // Option de zoom sur le cœur de l'Europe pour mieux voir les petits pays (Benelux, Suisse, Danemark, Autriche...)
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  const targetSlotCodes = new Set(countriesToPlace.map((c) => c.code));
  const placedCodes = new Set(Object.values(placements));

  const handleCountryClick = (clickedSlotCode: EuropeanCountryCode) => {
    if (!isPlaceMode || disabled) return;
    if (!targetSlotCodes.has(clickedSlotCode)) return;

    // Si la zone est déjà remplie et qu'aucune étiquette n'est sélectionnée -> retirer l'étiquette
    if (placements[clickedSlotCode] && !selectedLabelCode) {
      const removed = placements[clickedSlotCode];
      const next = { ...placements };
      delete next[clickedSlotCode];
      setPlacements(next);
      setSelectedLabelCode(removed);
      return;
    }

    if (selectedLabelCode) {
      const next = { ...placements };
      Object.keys(next).forEach((slot) => {
        if (next[slot] === selectedLabelCode) {
          delete next[slot];
        }
      });
      next[clickedSlotCode] = selectedLabelCode;
      setPlacements(next);

      const nextUnplaced = countriesToPlace.find(
        (c) => c.code !== selectedLabelCode && !Object.values(next).includes(c.code)
      );
      setSelectedLabelCode(nextUnplaced ? nextUnplaced.code : null);
    }
  };

  const handleReset = () => {
    if (disabled) return;
    setPlacements({});
    setSelectedLabelCode(countriesToPlace[0]?.code || null);
  };

  const getNameByCode = (code: EuropeanCountryCode): string => {
    const fromPayload = countriesToPlace.find((c) => c.code === code);
    if (fromPayload) return fromPayload.name;
    return EUROPE_INTERACTIVE_VECTORS.find((c) => c.code === code)?.name || code;
  };

  const allPlaced =
    isPlaceMode &&
    countriesToPlace.length > 0 &&
    countriesToPlace.every((c) => Boolean(placements[c.code]));

  // ViewBox complet Europe vs Zoom Europe centrale/occidentale
  const activeViewBox = isZoomed ? '145 215 415 340' : '105 10 590 565';

  // Position de l'étiquette (avec décalage propre + trait de rappel pour les petits pays)
  const getMarkerPosition = (country: EuropeCountryVector): {
    markerX: number;
    markerY: number;
    anchorX: number;
    anchorY: number;
    hasLeaderLine: boolean;
  } => {
    const [anchorX, anchorY] = country.labelPos;
    if (country.small && country.calloutOffset) {
      return {
        markerX: anchorX + country.calloutOffset[0],
        markerY: anchorY + country.calloutOffset[1],
        anchorX,
        anchorY,
        hasLeaderLine: true,
      };
    }
    return {
      markerX: anchorX,
      markerY: anchorY,
      anchorX,
      anchorY,
      hasLeaderLine: false,
    };
  };

  return (
    <div
      className={
        isPlaceMode && !showSolution
          ? 'grid grid-cols-1 lg:grid-cols-12 gap-4 w-full items-start'
          : 'flex flex-col gap-4 w-full'
      }
    >
      {/* CADRE ATLAS GÉOGRAPHIQUE D'EUROPE */}
      <div
        className={`${
          isPlaceMode && !showSolution ? 'lg:col-span-8' : 'w-full'
        } relative rounded-3xl border-2 shadow-md overflow-hidden bg-sky-200 ${
          showSolution ? 'border-emerald-400' : 'border-sky-300'
        }`}
      >
        {/* Barre d'outils flottante en haut de la carte */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-10">
          <div
            className={`backdrop-blur-sm px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 shadow-sm pointer-events-auto ${
              showSolution
                ? 'bg-emerald-600/95 border-emerald-400 text-white'
                : 'bg-white/90 border-sky-200 text-sky-950'
            }`}
          >
            <span>{showSolution ? '✅ Bonne réponse sur la carte' : '🗺️ Atlas d’Europe'}</span>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsZoomed((z) => !z)}
              className="bg-white/90 hover:bg-sky-50 text-sky-900 border border-sky-200 px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-sm transition-colors"
              title={isZoomed ? 'Voir toute l’Europe' : 'Zoomer sur l’Europe centrale et de l’Ouest'}
            >
              {isZoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              <span>{isZoomed ? 'Vue entière' : 'Zoomer'}</span>
            </button>

            {isPlaceMode && !showSolution && Object.keys(placements).length > 0 && !disabled && (
              <button
                type="button"
                onClick={handleReset}
                className="bg-white/90 hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-sm transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Effacer</span>
              </button>
            )}
          </div>
        </div>

        <svg
          viewBox={activeViewBox}
          className="w-full h-auto max-h-[360px] lg:max-h-[340px] block select-none transition-all duration-300"
          role="img"
          aria-label="Carte géographique de l'Europe"
        >
          <defs>
            {/* Dégradé marin de style atlas */}
            <radialGradient id="europeSeaGrad" cx="45%" cy="48%" r="65%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="55%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#38BDF8" />
            </radialGradient>

            {/* Ombre côtière douce pour détacher les continents de l'eau */}
            <filter id="landCoastShadow" x="-5%" y="-5%" width="110%" height="110%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="2.2" floodColor="#0369A1" floodOpacity="0.28" />
            </filter>

            {/* Halo pour le pays mis en avant */}
            <filter id="highlightGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#EA580C" floodOpacity="0.65" />
            </filter>

            <clipPath id="mapViewportClip">
              <rect x="95" y="0" width="615" height="585" />
            </clipPath>
          </defs>

          {/* FOND OCÉANIQUE */}
          <rect x="80" y="-20" width="660" height="640" fill="url(#europeSeaGrad)" />

          {/* GRILLE DE MÉRIDIENS & PARALLÈLES DISCRETS */}
          <g stroke="rgba(255,255,255,0.35)" strokeWidth="0.9" strokeDasharray="4 5" fill="none">
            <path d="M 110,165 Q 395,205 695,155" />
            <path d="M 110,320 Q 395,355 695,305" />
            <path d="M 110,475 Q 395,505 695,460" />
            <line x1="255" y1="10" x2="195" y2="575" />
            <line x1="395" y1="10" x2="395" y2="575" />
            <line x1="535" y1="10" x2="595" y2="575" />
          </g>

          {/* CONTENU CONTINENTAL CLIPPÉ PROPREMENT */}
          <g clipPath="url(#mapViewportClip)">
            {/* GROUPE DES TERRES AVEC RELIEF CÔTIER */}
            <g filter="url(#landCoastShadow)">
              {/* 1. Pays voisins / continentaux en fond d'atlas (zéro trou d'eau en Europe centrale/Balkans/Est) */}
              {EUROPE_BACKGROUND_VECTORS.map((bg) => (
                <path
                  key={bg.id}
                  d={bg.path}
                  fill={bg.id === 'NORTH_AFRICA' || bg.id === 'TR' ? '#E7E5E4' : '#E2E8F0'}
                  stroke="#94A3B8"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              ))}

              {/* 2. Les 18 pays européens principaux */}
              {EUROPE_INTERACTIVE_VECTORS.map((country) => {
                const isHighlighted =
                  payload.mode === 'highlight' && payload.highlightedCountry === country.code;
                const isTargetSlot = isPlaceMode && targetSlotCodes.has(country.code);
                const assignedCode = showSolution
                  ? isTargetSlot
                    ? country.code
                    : undefined
                  : placements[country.code];
                const isHovered =
                  hoveredCode === country.code && isTargetSlot && !disabled && !showSolution;

                let fill = '#F8FAFC';
                let stroke = '#64748B';
                let strokeWidth = 1.25;

                if (isHighlighted) {
                  fill = showSolution ? '#4ADE80' : '#F97316';
                  stroke = showSolution ? '#14532D' : '#7C2D12';
                  strokeWidth = 2.2;
                } else if (isTargetSlot) {
                  if (assignedCode) {
                    fill = showSolution ? '#86EFAC' : isHovered ? '#86EFAC' : '#BBF7D0';
                    stroke = '#15803D';
                    strokeWidth = 2.2;
                  } else {
                    fill = isHovered ? '#FDE047' : '#FEF08A';
                    stroke = '#D97706';
                    strokeWidth = 2;
                  }
                }

                return (
                  <g
                    key={country.code}
                    filter={isHighlighted && !showSolution ? 'url(#highlightGlow)' : undefined}
                    onClick={() => handleCountryClick(country.code)}
                    onMouseEnter={() => setHoveredCode(country.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    className={
                      isTargetSlot && !disabled && !showSolution
                        ? 'cursor-pointer transition-colors'
                        : ''
                    }
                  >
                    {country.paths.map((d, idx) => (
                      <path
                        key={`${country.code}_p_${idx}`}
                        d={d}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                      />
                    ))}
                    {/* Zone de clic tactile élargie (r=18) pour les petits pays */}
                    {isTargetSlot && country.small && !disabled && !showSolution && (
                      <circle
                        cx={country.labelPos[0]}
                        cy={country.labelPos[1]}
                        r="18"
                        fill="transparent"
                        pointerEvents="all"
                      />
                    )}
                  </g>
                );
              })}
            </g>

            {/* NOMS DES MERS ET OCÉANS */}
            {EUROPE_SEA_LABELS.map((sea) => (
              <text
                key={sea.text}
                x={sea.pos[0]}
                y={sea.pos[1]}
                transform={`rotate(${sea.rotate}, ${sea.pos[0]}, ${sea.pos[1]})`}
                textAnchor="middle"
                fill="#0369A1"
                fillOpacity="0.62"
                fontSize="9.5"
                fontStyle="italic"
                fontWeight="700"
                letterSpacing="1.6"
                pointerEvents="none"
              >
                {sea.text}
              </text>
            ))}

            {/* ROSE DES VENTS EN BAS À GAUCHE */}
            {!isZoomed && (
              <g transform="translate(142, 535)" pointerEvents="none">
                <circle cx="0" cy="0" r="18" fill="rgba(255,255,255,0.82)" stroke="#0284C7" strokeWidth="1.2" />
                <polygon points="0,-14 3.5,-3 0,-5.5 -3.5,-3" fill="#DC2626" />
                <polygon points="0,14 3,-3 0,-1 -3,-3" fill="#0284C7" />
                <line x1="-12" y1="0" x2="12" y2="0" stroke="#0284C7" strokeWidth="1.2" />
                <text x="0" y="-19" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0C4A6E">
                  N
                </text>
              </g>
            )}

            {/* MARQUEURS DE CAPITALE / ÉTIQUETTES INTERACTIVES PAR-DESSUS */}
            {EUROPE_INTERACTIVE_VECTORS.map((country) => {
              const isHighlighted =
                payload.mode === 'highlight' && payload.highlightedCountry === country.code;
              const isTargetSlot = isPlaceMode && targetSlotCodes.has(country.code);
              const assignedCode = showSolution
                ? isTargetSlot
                  ? country.code
                  : undefined
                : placements[country.code];

              if (isHighlighted) {
                const [capX, capY] = country.capitalPos;
                const solutionLabel = `${country.name} • ★ ${country.capital}`;
                const badgeText = showSolution ? solutionLabel : country.name;
                const badgeWidth = Math.max(96, badgeText.length * 7.4 + 20);
                // Garder le badge bien à l'intérieur du cadre horizontal [115, 685]
                const clampedBadgeX = Math.min(
                  685 - badgeWidth / 2,
                  Math.max(115 + badgeWidth / 2, capX)
                );

                return (
                  <g key={`hl_${country.code}`} pointerEvents="none">
                    {/* Point de la capitale */}
                    <circle
                      cx={capX}
                      cy={capY}
                      r="6.5"
                      fill="#FFFFFF"
                      stroke={showSolution ? '#14532D' : '#7C2D12'}
                      strokeWidth="2.2"
                    />
                    <circle cx={capX} cy={capY} r="2.8" fill="#DC2626" />

                    {/* Nom du pays (et capitale en mode solution !) */}
                    {(payload.showHighlightedName || showSolution) && (
                      <g transform={`translate(${clampedBadgeX}, ${capY - 20})`}>
                        <rect
                          x={-badgeWidth / 2}
                          y="-12"
                          width={badgeWidth}
                          height="23"
                          rx="8"
                          fill={showSolution ? '#15803D' : '#7C2D12'}
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                        <text
                          x="0"
                          y="3.5"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="11"
                          fontWeight="800"
                        >
                          {badgeText}
                        </text>
                      </g>
                    )}
                  </g>
                );
              }

              if (isTargetSlot) {
                const { markerX, markerY, anchorX, anchorY, hasLeaderLine } =
                  getMarkerPosition(country);
                const labelText = assignedCode
                  ? showSolution
                    ? `✓ ${getNameByCode(assignedCode)}`
                    : getNameByCode(assignedCode)
                  : '?';
                const boxWidth = assignedCode ? Math.max(82, labelText.length * 7.8 + 18) : 28;

                return (
                  <g
                    key={`slot_${country.code}`}
                    onClick={() => handleCountryClick(country.code)}
                    onMouseEnter={() => setHoveredCode(country.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    className={!disabled && !showSolution ? 'cursor-pointer' : ''}
                  >
                    {/* Trait de rappel pour les petits pays (Belgique, Suisse, Pays-Bas, Danemark, Autriche) */}
                    {hasLeaderLine && (
                      <>
                        <line
                          x1={anchorX}
                          y1={anchorY}
                          x2={markerX}
                          y2={markerY}
                          stroke={assignedCode ? '#15803D' : '#B45309'}
                          strokeWidth="1.8"
                          strokeDasharray="2 2"
                        />
                        <circle
                          cx={anchorX}
                          cy={anchorY}
                          r="3.5"
                          fill={assignedCode ? '#15803D' : '#D97706'}
                          stroke="#FFFFFF"
                          strokeWidth="1.2"
                        />
                      </>
                    )}

                    {assignedCode ? (
                      <g transform={`translate(${markerX}, ${markerY})`}>
                        <rect
                          x={-boxWidth / 2}
                          y="-12"
                          width={boxWidth}
                          height="24"
                          rx="8"
                          fill="#15803D"
                          stroke="#FFFFFF"
                          strokeWidth="1.8"
                        />
                        <text
                          x="0"
                          y="4"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="11"
                          fontWeight="800"
                        >
                          {labelText}
                        </text>
                      </g>
                    ) : (
                      <g transform={`translate(${markerX}, ${markerY})`}>
                        <circle cx="0" cy="0" r="18" fill="transparent" pointerEvents="all" />
                        <circle
                          cx="0"
                          cy="0"
                          r="13"
                          fill="#F59E0B"
                          stroke="#FFFFFF"
                          strokeWidth="2.2"
                        />
                        <text
                          x="0"
                          y="4.5"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="14"
                          fontWeight="900"
                        >
                          ?
                        </text>
                      </g>
                    )}
                  </g>
                );
              }

              return null;
            })}
          </g>
        </svg>
      </div>

      {/* PANNEAU D'ÉTIQUETTES À PLACER EN MODE INTERACTIF (COLONNE LATÉRALE SUR LG+) */}
      {isPlaceMode && !showSolution && (
        <div className="lg:col-span-4 bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
          <div className="text-xs sm:text-sm font-bold text-slate-600 flex items-start gap-1.5">
            <MapPin className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
            <span>
              1. Choisis un pays • 2. Touche sa zone jaune ou son point <strong>?</strong> sur la carte :
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {countriesToPlace.map((item) => {
              const isSelected = selectedLabelCode === item.code;
              const isAlreadyPlaced = placedCodes.has(item.code);

              return (
                <button
                  key={item.code}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSelectedLabelCode(item.code)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl font-extrabold text-sm sm:text-base transition-all border-2 ${
                    isSelected
                      ? 'bg-orange-500 text-white border-orange-600 shadow-md scale-[1.03]'
                      : isAlreadyPlaced
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 opacity-85'
                      : 'bg-white text-slate-800 border-slate-300 hover:border-orange-400'
                  }`}
                >
                  {isAlreadyPlaced ? `✓ ${item.name}` : item.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={disabled || !allPlaced}
            onClick={() => onAnswerSubmit && onAnswerSubmit(placements)}
            className="mt-1 w-full min-h-[48px] bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 active:scale-98 text-white font-black text-base py-3 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Valider mes pays</span>
          </button>
        </div>
      )}
    </div>
  );
};
