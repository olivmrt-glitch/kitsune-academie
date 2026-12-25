import React from 'react';
import { GeometryPayload } from '../../types';

interface GeometryFigureProps {
  payload: GeometryPayload;
  compact?: boolean;
}

export const GeometryFigure: React.FC<GeometryFigureProps> = ({ payload, compact = false }) => {
  const { shapeType, labels, sideA, sideB, hasRightAngleMarker, caption } = payload;

  return (
    <div
      className={`flex flex-col items-center justify-center bg-white border-slate-200 shadow-sm w-full mx-auto ${
        compact
          ? 'p-2.5 rounded-xl border max-w-full'
          : 'p-4 rounded-2xl border-2 max-w-md'
      }`}
    >
      <svg
        viewBox="0 0 280 215"
        className={`${
          compact ? 'h-40 max-h-40 max-w-full w-auto' : 'w-72 h-52'
        } overflow-visible select-none`}
      >
        <defs>
          <linearGradient id="shapeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EEF2FF" />
            <stop offset="100%" stopColor="#C7D2FE" />
          </linearGradient>
          <linearGradient id="amberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
        </defs>

        {/* CARRÉ */}
        {shapeType === 'square' && (
          <g transform="translate(20, 5)">
            <rect
              x="50"
              y="30"
              width="140"
              height="140"
              fill="url(#shapeGrad)"
              stroke="#2563EB"
              strokeWidth="3.5"
              rx="2"
            />
            {hasRightAngleMarker && (
              <>
                <rect x="50" y="30" width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" />
                <rect x="174" y="30" width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" />
                <rect x="50" y="154" width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" />
                <rect x="174" y="154" width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" />
              </>
            )}
            {sideA && (
              <text x="120" y="190" textAnchor="middle" className="fill-blue-900 font-bold text-sm">
                côté = {sideA} cm
              </text>
            )}
            {labels?.bottom && (
              <text x="120" y="192" textAnchor="middle" className="fill-blue-900 font-bold text-xs">
                {labels.bottom}
              </text>
            )}
          </g>
        )}

        {/* RECTANGLE */}
        {shapeType === 'rectangle' && (
          <g transform="translate(20, 5)">
            <rect
              x="30"
              y="50"
              width="180"
              height="100"
              fill="url(#shapeGrad)"
              stroke="#2563EB"
              strokeWidth="3.5"
              rx="2"
            />
            {hasRightAngleMarker && (
              <>
                <rect x="30" y="50" width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" />
                <rect x="194" y="50" width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" />
                <rect x="30" y="134" width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" />
                <rect x="194" y="134" width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" />
              </>
            )}
            {sideA && (
              <text x="120" y="40" textAnchor="middle" className="fill-blue-900 font-bold text-sm">
                Longueur = {sideA} cm
              </text>
            )}
            {sideB && (
              <text x="216" y="105" textAnchor="start" className="fill-blue-900 font-bold text-sm">
                l = {sideB} cm
              </text>
            )}
            {labels?.length && (
              <text x="120" y="42" textAnchor="middle" className="fill-blue-900 font-bold text-xs">
                {labels.length}
              </text>
            )}
            {labels?.width && (
              <text x="216" y="105" textAnchor="start" className="fill-blue-900 font-bold text-xs">
                {labels.width}
              </text>
            )}
          </g>
        )}

        {/* TRIANGLE QUELCONQUE */}
        {shapeType === 'triangle' && (
          <polygon
            points="140,30 50,175 230,175"
            fill="url(#shapeGrad)"
            stroke="#2563EB"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        )}

        {/* TRIANGLE RECTANGLE CLASSIQUE */}
        {shapeType === 'right_triangle' && (
          <g transform="translate(20, 5)">
            <polygon
              points="40,30 40,170 200,170"
              fill="url(#shapeGrad)"
              stroke="#2563EB"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <rect x="40" y="152" width="18" height="18" fill="none" stroke="#EF4444" strokeWidth="2.5" />
            <circle cx="49" cy="161" r="2" fill="#EF4444" />
          </g>
        )}

        {/* TRIANGLE DE PYTHAGORE COTÉ AVEC SOMMETS (BREVET DNB) */}
        {shapeType === 'pythagore_triangle' && (
          <g>
            <polygon
              points="62,36 62,172 224,172"
              fill="url(#accentGrad)"
              stroke="#3730A3"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Codage angle droit */}
            {hasRightAngleMarker !== false && (
              <>
                <rect x="62" y="154" width="18" height="18" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
                <circle cx="71" cy="163" r="2" fill="#DC2626" />
              </>
            )}
            {/* Sommets */}
            <text x="48" y="34" textAnchor="end" className="fill-slate-900 font-black text-sm">
              {labels?.top || 'B'}
            </text>
            <text x="48" y="182" textAnchor="end" className="fill-red-700 font-black text-sm">
              {labels?.right || 'A'}
            </text>
            <text x="234" y="182" textAnchor="start" className="fill-slate-900 font-black text-sm">
              {labels?.bottomRight || 'C'}
            </text>
            {/* Longueurs des 3 côtés */}
            {labels?.adj1 && (
              <text x="52" y="108" textAnchor="end" className="fill-indigo-900 font-extrabold text-xs">
                {labels.adj1}
              </text>
            )}
            {labels?.adj2 && (
              <text x="143" y="194" textAnchor="middle" className="fill-indigo-900 font-extrabold text-xs">
                {labels.adj2}
              </text>
            )}
            {labels?.hyp && (
              <text x="154" y="94" textAnchor="start" className="fill-rose-700 font-black text-xs">
                {labels.hyp}
              </text>
            )}
          </g>
        )}

        {/* TRIANGLE DE TRIGONOMÉTRIE AVEC ARC D'ANGLE AIGU (BREVET DNB) */}
        {shapeType === 'trigo_triangle' && (
          <g>
            <polygon
              points="56,40 56,172 228,172"
              fill="url(#accentGrad)"
              stroke="#3730A3"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Angle droit en bas à gauche */}
            <rect x="56" y="154" width="18" height="18" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
            {/* Arc d'angle aigu au sommet de droite */}
            <path
              d="M 190 172 A 38 38 0 0 1 198 149 L 228 172 Z"
              fill="#FDE68A"
              fillOpacity="0.8"
              stroke="#D97706"
              strokeWidth="2.2"
            />
            {labels?.angle && (
              <text x="180" y="164" textAnchor="end" className="fill-amber-900 font-black text-xs">
                {labels.angle}
              </text>
            )}
            {/* Sommets */}
            <text x="44" y="38" textAnchor="end" className="fill-slate-900 font-black text-sm">
              {labels?.top || 'B'}
            </text>
            <text x="44" y="182" textAnchor="end" className="fill-red-700 font-black text-sm">
              {labels?.right || 'A'}
            </text>
            <text x="236" y="182" textAnchor="start" className="fill-amber-800 font-black text-sm">
              {labels?.angleVertex || 'C'}
            </text>
            {/* Côtés */}
            {labels?.opp && (
              <text x="46" y="110" textAnchor="end" className="fill-indigo-900 font-extrabold text-xs">
                {labels.opp}
              </text>
            )}
            {labels?.adj && (
              <text x="138" y="194" textAnchor="middle" className="fill-indigo-900 font-extrabold text-xs">
                {labels.adj}
              </text>
            )}
            {labels?.hyp && (
              <text x="150" y="94" textAnchor="start" className="fill-rose-700 font-black text-xs">
                {labels.hyp}
              </text>
            )}
          </g>
        )}

        {/* CONFIGURATION DE THALÈS — TRIANGLES EMBOÎTÉS */}
        {shapeType === 'thales_triangles' && (
          <g>
            {/* Grand triangle ABC */}
            <polygon
              points="135,24 44,178 236,178"
              fill="url(#shapeGrad)"
              stroke="#1E40AF"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Droite parallèle (MN) // (BC) */}
            <line
              x1="82"
              y1="106"
              x2="193"
              y2="106"
              stroke="#059669"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="90" cy="106" r="3.5" fill="#059669" />
            <circle cx="185" cy="106" r="3.5" fill="#059669" />

            {/* Sommets */}
            <text x="135" y="17" textAnchor="middle" className="fill-slate-900 font-black text-sm">
              {labels?.A || 'A'}
            </text>
            <text x="74" y="102" textAnchor="end" className="fill-emerald-800 font-black text-sm">
              {labels?.M || 'M'}
            </text>
            <text x="200" y="102" textAnchor="start" className="fill-emerald-800 font-black text-sm">
              {labels?.N || 'N'}
            </text>
            <text x="34" y="186" textAnchor="end" className="fill-blue-900 font-black text-sm">
              {labels?.B || 'B'}
            </text>
            <text x="245" y="186" textAnchor="start" className="fill-blue-900 font-black text-sm">
              {labels?.C || 'C'}
            </text>

            {/* Cotes optionnelles */}
            {labels?.MN && (
              <text x="137" y="122" textAnchor="middle" className="fill-emerald-800 font-extrabold text-xs">
                {labels.MN}
              </text>
            )}
            {labels?.BC && (
              <text x="140" y="196" textAnchor="middle" className="fill-blue-900 font-extrabold text-xs">
                {labels.BC}
              </text>
            )}
            {labels?.left && (
              <text x="64" y="66" textAnchor="end" className="fill-slate-700 font-bold text-[11px]">
                {labels.left}
              </text>
            )}
            {labels?.right && (
              <text x="208" y="66" textAnchor="start" className="fill-slate-700 font-bold text-[11px]">
                {labels.right}
              </text>
            )}
          </g>
        )}

        {/* CONFIGURATION DE THALÈS — PAPILLON (SABLIER) */}
        {shapeType === 'thales_butterfly' && (
          <g>
            {/* Triangle haut et triangle bas croisés en A */}
            <polygon
              points="76,34 204,34 140,104"
              fill="url(#amberGrad)"
              fillOpacity="0.65"
              stroke="#B45309"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon
              points="140,104 52,184 228,184"
              fill="url(#accentGrad)"
              fillOpacity="0.8"
              stroke="#3730A3"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Sécantes prolongées */}
            <line x1="76" y1="34" x2="228" y2="184" stroke="#1E293B" strokeWidth="2.4" />
            <line x1="204" y1="34" x2="52" y2="184" stroke="#1E293B" strokeWidth="2.4" />
            <circle cx="140" cy="104" r="4" fill="#DC2626" />

            {/* Sommets */}
            <text x="153" y="107" textAnchor="start" className="fill-red-700 font-black text-sm">
              {labels?.A || 'A'}
            </text>
            <text x="66" y="34" textAnchor="end" className="fill-amber-900 font-black text-sm">
              {labels?.M || 'M'}
            </text>
            <text x="214" y="34" textAnchor="start" className="fill-amber-900 font-black text-sm">
              {labels?.N || 'N'}
            </text>
            <text x="42" y="190" textAnchor="end" className="fill-indigo-900 font-black text-sm">
              {labels?.C || 'C'}
            </text>
            <text x="238" y="190" textAnchor="start" className="fill-indigo-900 font-black text-sm">
              {labels?.B || 'B'}
            </text>

            {labels?.top && (
              <text x="140" y="24" textAnchor="middle" className="fill-amber-900 font-extrabold text-xs">
                {labels.top}
              </text>
            )}
            {labels?.bottom && (
              <text x="140" y="202" textAnchor="middle" className="fill-indigo-900 font-extrabold text-xs">
                {labels.bottom}
              </text>
            )}
          </g>
        )}

        {/* HOMOTHÉTIE DE CENTRE O (RAPPORT POSITIF OU NÉGATIF) */}
        {shapeType === 'homothetie_figure' && (
          <g>
            {labels?.sign === 'neg' ? (
              <>
                {/* Rayons pointillés se croisant en O (rapport k < 0 : inversion de l'autre côté de O) */}
                <line x1="56" y1="54" x2="236" y2="168" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />
                <line x1="96" y1="42" x2="176" y2="186" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />
                <line x1="56" y1="98" x2="236" y2="104" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />
                {/* Figure initiale F */}
                <polygon
                  points="56,54 96,42 56,98"
                  fill="url(#shapeGrad)"
                  stroke="#2563EB"
                  strokeWidth="2.6"
                />
                <text x="68" y="74" textAnchor="middle" className="fill-blue-900 font-black text-xs">
                  {labels?.F1 || 'F'}
                </text>
                {/* Centre O */}
                <circle cx="132" cy="102" r="4" fill="#DC2626" />
                <text x="132" y="91" textAnchor="middle" className="fill-red-700 font-black text-sm">
                  {labels?.O || 'O'}
                </text>
                {/* Figure image F' agrandie et retournée */}
                <polygon
                  points="236,168 176,186 236,104"
                  fill="url(#amberGrad)"
                  fillOpacity="0.85"
                  stroke="#D97706"
                  strokeWidth="2.8"
                />
                <text x="216" y="156" textAnchor="middle" className="fill-amber-900 font-black text-xs">
                  {labels?.F2 || "F'"}
                </text>
              </>
            ) : (
              <>
                {/* Rayons pointillés depuis O (rapport k > 0 : du même côté de O) */}
                <line x1="32" y1="120" x2="226" y2="40" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />
                <line x1="32" y1="120" x2="244" y2="132" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />
                <line x1="32" y1="120" x2="192" y2="182" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />
                {/* Centre O */}
                <circle cx="32" cy="120" r="4" fill="#DC2626" />
                <text x="22" y="125" textAnchor="end" className="fill-red-700 font-black text-sm">
                  {labels?.O || 'O'}
                </text>
                {/* Figure initiale F */}
                <polygon
                  points="110,88 118,125 96,145"
                  fill="url(#shapeGrad)"
                  stroke="#2563EB"
                  strokeWidth="2.6"
                />
                <text x="108" y="122" textAnchor="middle" className="fill-blue-900 font-black text-xs">
                  {labels?.F1 || 'F'}
                </text>
                {/* Figure image F' */}
                <polygon
                  points="226,40 244,132 192,182"
                  fill="url(#amberGrad)"
                  fillOpacity="0.8"
                  stroke="#D97706"
                  strokeWidth="2.8"
                />
                <text x="218" y="126" textAnchor="middle" className="fill-amber-900 font-black text-sm">
                  {labels?.F2 || "F'"}
                </text>
              </>
            )}
          </g>
        )}

        {/* CERCLE */}
        {shapeType === 'circle' && (
          <g>
            <circle
              cx="140"
              cy="105"
              r="72"
              fill="url(#shapeGrad)"
              stroke="#2563EB"
              strokeWidth="3.5"
            />
            <circle cx="140" cy="105" r="4" fill="#1E293B" />
            {labels?.r && (
              <>
                <line x1="140" y1="105" x2="212" y2="105" stroke="#DC2626" strokeWidth="2.4" />
                <text x="176" y="97" textAnchor="middle" className="fill-red-700 font-black text-xs">
                  {labels.r}
                </text>
              </>
            )}
          </g>
        )}

        {/* CUBE 3D ISOMÉTRIQUE */}
        {shapeType === 'cube' && (
          <g transform="translate(38, 12)">
            <polygon points="50,70 120,70 120,140 50,140" fill="#BFDBFE" stroke="#1D4ED8" strokeWidth="3" />
            <polygon points="50,70 90,30 160,30 120,70" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="3" />
            <polygon points="120,70 160,30 160,100 120,140" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="3" />
            {labels?.edge && (
              <text x="85" y="160" textAnchor="middle" className="fill-blue-900 font-extrabold text-xs">
                {labels.edge}
              </text>
            )}
          </g>
        )}

        {/* CYLINDRE DE RÉVOLUTION 3D (BREVET DNB) */}
        {shapeType === 'cylinder_3d' && (
          <g>
            {/* Corps du cylindre */}
            <path
              d="M 80 52 L 80 162 A 60 18 0 0 0 200 162 L 200 52 Z"
              fill="url(#shapeGrad)"
              stroke="none"
            />
            {/* Demi-ellipse arrière cachée en pointillés */}
            <path
              d="M 80 162 A 60 18 0 0 1 200 162"
              fill="none"
              stroke="#64748B"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            {/* Demi-ellipse avant pleine */}
            <path
              d="M 80 162 A 60 18 0 0 0 200 162"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="3"
            />
            {/* Génératrices verticales */}
            <line x1="80" y1="52" x2="80" y2="162" stroke="#1D4ED8" strokeWidth="3" />
            <line x1="200" y1="52" x2="200" y2="162" stroke="#1D4ED8" strokeWidth="3" />
            {/* Disque supérieur */}
            <ellipse cx="140" cy="52" rx="60" ry="18" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="3" />
            {/* Rayon r */}
            <circle cx="140" cy="52" r="3" fill="#DC2626" />
            <line x1="140" y1="52" x2="200" y2="52" stroke="#DC2626" strokeWidth="2.4" />
            {labels?.r && (
              <text x="170" y="45" textAnchor="middle" className="fill-red-700 font-black text-xs">
                {labels.r}
              </text>
            )}
            {/* Hauteur h */}
            {labels?.h && (
              <>
                <line x1="214" y1="52" x2="214" y2="162" stroke="#0F172A" strokeWidth="1.8" strokeDasharray="3 3" />
                <text x="222" y="112" textAnchor="start" className="fill-slate-900 font-black text-xs">
                  {labels.h}
                </text>
              </>
            )}
          </g>
        )}

        {/* CÔNE DE RÉVOLUTION 3D (BREVET DNB) */}
        {shapeType === 'cone_3d' && (
          <g>
            {/* Triangle enveloppe du cône */}
            <path
              d="M 140 26 L 76 166 A 64 18 0 0 0 204 166 Z"
              fill="url(#accentGrad)"
            />
            {/* Arrière de la base en pointillés */}
            <path
              d="M 76 166 A 64 18 0 0 1 204 166"
              fill="none"
              stroke="#64748B"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            {/* Avant de la base & génératrices */}
            <path d="M 76 166 A 64 18 0 0 0 204 166" fill="none" stroke="#3730A3" strokeWidth="3" />
            <line x1="140" y1="26" x2="76" y2="166" stroke="#3730A3" strokeWidth="3" />
            <line x1="140" y1="26" x2="204" y2="166" stroke="#3730A3" strokeWidth="3" />
            {/* Hauteur [SO] perpendiculaire au rayon [OA] */}
            <line x1="140" y1="26" x2="140" y2="166" stroke="#059669" strokeWidth="2.2" strokeDasharray="4 3" />
            <line x1="140" y1="166" x2="204" y2="166" stroke="#DC2626" strokeWidth="2.4" />
            <rect x="140" y="155" width="11" height="11" fill="none" stroke="#059669" strokeWidth="1.8" />
            <circle cx="140" cy="166" r="3" fill="#1E293B" />
            <text x="140" y="19" textAnchor="middle" className="fill-slate-900 font-black text-xs">
              {labels?.S || 'S'}
            </text>
            <text x="131" y="172" textAnchor="end" className="fill-slate-800 font-black text-xs">
              {labels?.O || 'O'}
            </text>
            {labels?.h && (
              <text x="133" y="106" textAnchor="end" className="fill-emerald-800 font-black text-xs">
                {labels.h}
              </text>
            )}
            {labels?.r && (
              <text x="172" y="160" textAnchor="middle" className="fill-red-700 font-black text-xs">
                {labels.r}
              </text>
            )}
          </g>
        )}

        {/* SPHÈRE / BOULE 3D (BREVET DNB) */}
        {shapeType === 'sphere_3d' && (
          <g>
            <circle cx="140" cy="106" r="72" fill="url(#shapeGrad)" stroke="#1D4ED8" strokeWidth="3" />
            {/* Grand cercle équatorial en perspective */}
            <path
              d="M 68 106 A 72 22 0 0 1 212 106"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />
            <path
              d="M 68 106 A 72 22 0 0 0 212 106"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2.6"
            />
            <circle cx="140" cy="106" r="3.5" fill="#DC2626" />
            <line x1="140" y1="106" x2="212" y2="106" stroke="#DC2626" strokeWidth="2.4" />
            <text x="132" y="103" textAnchor="end" className="fill-slate-900 font-black text-xs">
              O
            </text>
            {labels?.r && (
              <text x="176" y="99" textAnchor="middle" className="fill-red-700 font-black text-xs">
                {labels.r}
              </text>
            )}
          </g>
        )}

        {/* DROITES PERPENDICULAIRES */}
        {shapeType === 'perpendicular_lines' && (
          <g transform="translate(20, 5)">
            <line x1="30" y1="100" x2="210" y2="100" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="120" y1="20" x2="120" y2="180" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
            {hasRightAngleMarker && (
              <rect x="120" y="82" width="18" height="18" fill="none" stroke="#EF4444" strokeWidth="2.5" />
            )}
            <text x="215" y="95" className="fill-blue-700 font-bold text-xs">(d1)</text>
            <text x="125" y="25" className="fill-blue-700 font-bold text-xs">(d2)</text>
          </g>
        )}

        {/* DROITES PARALLÈLES */}
        {shapeType === 'parallel_lines' && (
          <g transform="translate(20, 5)">
            <line x1="30" y1="65" x2="210" y2="65" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="30" y1="135" x2="210" y2="135" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
            <text x="215" y="60" className="fill-blue-700 font-bold text-xs">(d1)</text>
            <text x="215" y="130" className="fill-blue-700 font-bold text-xs">(d2)</text>
          </g>
        )}
      </svg>

      {caption && (
        <span className="text-xs font-bold text-slate-500 mt-1 text-center">{caption}</span>
      )}
    </div>
  );
};
