import React, { useState, useRef, useEffect } from 'react';
import { ClockPayload } from '../../types';

interface InteractiveClockProps {
  payload: ClockPayload;
  onAnswerSubmit: (answer: { hours: number; minutes: number }) => void;
  disabled?: boolean;
}

export const InteractiveClock: React.FC<InteractiveClockProps> = ({
  payload,
  onAnswerSubmit,
  disabled = false,
}) => {
  const isSetMode = payload.mode === 'set';

  // Pour le mode réglage, on commence avec initialHours/Minutes ou 12h00
  const [currentHours, setCurrentHours] = useState<number>(
    isSetMode ? (payload.initialHours ?? 12) : payload.targetHours
  );
  const [currentMinutes, setCurrentMinutes] = useState<number>(
    isSetMode ? (payload.initialMinutes ?? 0) : payload.targetMinutes
  );

  // Quel élément l'enfant est en train de régler : 'hours' ou 'minutes'
  const [activeNeedle, setActiveNeedle] = useState<'hours' | 'minutes'>('minutes');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    if (!isSetMode) {
      setCurrentHours(payload.targetHours);
      setCurrentMinutes(payload.targetMinutes);
    }
  }, [payload, isSetMode]);

  // Calcul des angles des aiguilles (0° = 12h tout en haut)
  const minuteAngle = (currentMinutes / 60) * 360;
  const hourAngle = ((currentHours % 12) / 12) * 360 + (currentMinutes / 60) * 30;

  // Gestion du clic / glisser sur le cadran de l'horloge
  const handleClockInteraction = (clientX: number, clientY: number) => {
    if (!isSetMode || disabled || !svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;

    // Angle en degrés avec 0° en haut (12h)
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (angle < 0) angle += 360;

    if (activeNeedle === 'minutes') {
      // Arrondi aux 5 minutes les plus proches pour confort de jeu
      const step = 5;
      const rawMins = Math.round((angle / 360) * 60);
      const roundedMins = (Math.round(rawMins / step) * step) % 60;
      setCurrentMinutes(roundedMins);
    } else {
      // Réglage des heures (1 à 12)
      let rawHours = Math.round((angle / 360) * 12);
      if (rawHours === 0) rawHours = 12;
      setCurrentHours(rawHours);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isSetMode || disabled) return;
    isDraggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore pointer capture issues on synthetic events
    }
    handleClockInteraction(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingRef.current || !isSetMode || disabled) return;
    handleClockInteraction(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  };

  const handleSubmit = () => {
    onAnswerSubmit({ hours: currentHours, minutes: currentMinutes });
  };

  const formattedTime = `${currentHours}h${String(currentMinutes).padStart(2, '0')}`;

  return (
    <div className="flex flex-col items-center gap-6 p-4 bg-amber-50/50 rounded-2xl border-2 border-amber-200/80 shadow-sm">
      {/* Cadran SVG Interactif */}
      <div className="relative w-64 h-64 sm:w-80 sm:h-80 select-none">
        <svg
          ref={svgRef}
          viewBox="0 0 300 300"
          className={`w-full h-full drop-shadow-md touch-none select-none ${
            isSetMode && !disabled ? 'cursor-pointer active:scale-[0.99]' : ''
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <defs>
            <radialGradient id="clockFace" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="90%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </radialGradient>
            <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Bordure extérieure & Fond de l'horloge */}
          <circle cx="150" cy="150" r="142" fill="#F59E0B" />
          <circle cx="150" cy="150" r="136" fill="#D97706" />
          <circle cx="150" cy="150" r="130" fill="url(#clockFace)" stroke="#FDE68A" strokeWidth="4" />

          {/* Graduations des 60 minutes */}
          {Array.from({ length: 60 }).map((_, i) => {
            const isHourTick = i % 5 === 0;
            const tickAngle = (i / 60) * 360;
            const r1 = isHourTick ? 116 : 123;
            const r2 = 128;
            const rad = ((tickAngle - 90) * Math.PI) / 180;
            const x1 = 150 + r1 * Math.cos(rad);
            const y1 = 150 + r1 * Math.sin(rad);
            const x2 = 150 + r2 * Math.cos(rad);
            const y2 = 150 + r2 * Math.sin(rad);

            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isHourTick ? '#78350F' : '#D97706'}
                strokeWidth={isHourTick ? 3 : 1.2}
                strokeLinecap="round"
              />
            );
          })}

          {/* Chiffres des heures 1 à 12 */}
          {Array.from({ length: 12 }).map((_, i) => {
            const num = i + 1;
            const angle = (num / 12) * 360;
            const rad = ((angle - 90) * Math.PI) / 180;
            const x = 150 + 98 * Math.cos(rad);
            const y = 150 + 98 * Math.sin(rad);

            return (
              <g key={num}>
                <text
                  x={x}
                  y={y + 7}
                  textAnchor="middle"
                  className="font-bold fill-slate-800 text-xl font-sans"
                  style={{ fontSize: '22px', fontWeight: 800 }}
                >
                  {num}
                </text>
              </g>
            );
          })}

          {/* Repères des minutes (00, 15, 30, 45) en bordure subtile */}
          {[0, 15, 30, 45].map((m) => {
            const rad = (((m / 60) * 360 - 90) * Math.PI) / 180;
            const x = 150 + 138 * Math.cos(rad);
            const y = 150 + 138 * Math.sin(rad);
            return (
              <text
                key={m}
                x={x}
                y={y + 4}
                textAnchor="middle"
                className="fill-amber-900 text-xs font-bold"
                style={{ fontSize: '11px', fontWeight: 700 }}
              >
                {String(m).padStart(2, '0')}
              </text>
            );
          })}

          {/* PETITE AIGUILLE (HEURES) - ROUGE */}
          <g
            transform={`rotate(${hourAngle} 150 150)`}
            className="transition-transform duration-200"
            filter="url(#shadow)"
          >
            {/* Corps aiguille des heures */}
            <line
              x1="150"
              y1="165"
              x2="150"
              y2="82"
              stroke="#EF4444"
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Flèche pointe */}
            <polygon points="144,86 156,86 150,70" fill="#EF4444" />
          </g>

          {/* GRANDE AIGUILLE (MINUTES) - BLEUE */}
          <g
            transform={`rotate(${minuteAngle} 150 150)`}
            className="transition-transform duration-200"
            filter="url(#shadow)"
          >
            {/* Corps aiguille des minutes */}
            <line
              x1="150"
              y1="172"
              x2="150"
              y2="48"
              stroke="#2563EB"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Flèche pointe */}
            <polygon points="145,54 155,54 150,38" fill="#2563EB" />
          </g>

          {/* Centre décoratif en laiton */}
          <circle cx="150" cy="150" r="10" fill="#1E293B" />
          <circle cx="150" cy="150" r="6" fill="#FBBF24" />
        </svg>
      </div>

      {/* COMMANDES DE RÉGLAGE SI MODE 'SET' */}
      {isSetMode && (
        <div className="w-full max-w-md flex flex-col items-center gap-4">
          {/* Sélecteur de l'aiguille active */}
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveNeedle('hours')}
              className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeNeedle === 'hours'
                  ? 'bg-red-500 text-white shadow-md scale-105'
                  : 'bg-white border-2 border-red-200 text-red-700 hover:bg-red-50'
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-red-400 inline-block"></span>
              Heures ({currentHours}h)
            </button>
            <button
              type="button"
              onClick={() => setActiveNeedle('minutes')}
              className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeNeedle === 'minutes'
                  ? 'bg-blue-600 text-white shadow-md scale-105'
                  : 'bg-white border-2 border-blue-200 text-blue-700 hover:bg-blue-50'
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-blue-400 inline-block"></span>
              Minutes ({currentMinutes} min)
            </button>
          </div>

          {/* Boutons tactiles de secours (min 44px) */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => setCurrentHours((h) => (h === 1 ? 12 : h - 1))}
              className="min-h-[44px] min-w-[54px] px-3.5 py-2 bg-red-100 hover:bg-red-200 active:scale-95 text-red-800 rounded-xl text-sm font-extrabold transition-all"
            >
              -1 h
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => setCurrentHours((h) => (h === 12 ? 1 : h + 1))}
              className="min-h-[44px] min-w-[54px] px-3.5 py-2 bg-red-100 hover:bg-red-200 active:scale-95 text-red-800 rounded-xl text-sm font-extrabold transition-all"
            >
              +1 h
            </button>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => setCurrentMinutes((m) => (m === 0 ? 55 : m - 5))}
              className="min-h-[44px] min-w-[68px] px-3.5 py-2 bg-blue-100 hover:bg-blue-200 active:scale-95 text-blue-800 rounded-xl text-sm font-extrabold transition-all"
            >
              -5 min
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => setCurrentMinutes((m) => (m === 55 ? 0 : m + 5))}
              className="min-h-[44px] min-w-[68px] px-3.5 py-2 bg-blue-100 hover:bg-blue-200 active:scale-95 text-blue-800 rounded-xl text-sm font-extrabold transition-all"
            >
              +5 min
            </button>
          </div>

          {/* Affichage de l'heure réglée & Validation */}
          <div className="flex items-center gap-4 mt-2">
            <div className="text-xl font-bold text-slate-800 bg-white px-4 py-2 rounded-xl border-2 border-slate-200">
              Heure affichée : <span className="text-orange-600">{formattedTime}</span>
            </div>
            <button
              onClick={handleSubmit}
              disabled={disabled}
              className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all text-base disabled:opacity-50"
            >
              Valider cette heure ⏰
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
