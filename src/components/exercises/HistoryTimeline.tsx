import React, { useState } from 'react';
import { TimelinePayload, TimelinePeriod, TimelineEvent } from '../../types';
import { Volume2, CheckCircle2 } from 'lucide-react';
import { speakText } from '../../utils/speech';

interface HistoryTimelineProps {
  payload: TimelinePayload;
  onAnswerSubmit: (placements: Record<string, string>) => void;
  disabled?: boolean;
  verticalLayout?: boolean;
}

export const HistoryTimeline: React.FC<HistoryTimelineProps> = ({
  payload,
  onAnswerSubmit,
  disabled = false,
  verticalLayout = false,
}) => {
  const { periods, events } = payload;

  // Stocke pour chaque eventId l'id de la période où il est placé
  const [placements, setPlacements] = useState<Record<string, string>>({});
  // Événement actuellement sélectionné pour le mode "Clic pour sélectionner -> Clic pour placer"
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const handleSelectEvent = (eventId: string) => {
    if (disabled) return;
    setSelectedEventId(eventId === selectedEventId ? null : eventId);
  };

  const handlePlaceInPeriod = (periodId: string) => {
    if (disabled) return;
    if (selectedEventId) {
      setPlacements((prev) => ({
        ...prev,
        [selectedEventId]: periodId,
      }));
      setSelectedEventId(null);
    }
  };

  const handleDragStart = (e: React.DragEvent, eventId: string) => {
    if (disabled) return;
    e.dataTransfer.setData('text/plain', eventId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, periodId: string) => {
    e.preventDefault();
    if (disabled) return;
    const eventId = e.dataTransfer.getData('text/plain');
    if (eventId) {
      setPlacements((prev) => ({
        ...prev,
        [eventId]: periodId,
      }));
    }
  };

  const allEventsPlaced = events.every((ev) => !!placements[ev.id]);

  const handleSubmit = () => {
    onAnswerSubmit(placements);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto p-4 bg-slate-50 rounded-2xl border-2 border-slate-200">
      {/* FRISE CHRONOLOGIQUE SVG & HTML */}
      {verticalLayout ? (
        <div className="w-full flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase px-1">
            <span>Passé lointain (-100 000) ↓</span>
            <span>Frise verticale</span>
          </div>

          <div className="flex flex-col gap-2.5 w-full">
            {periods.map((period: TimelinePeriod) => {
              const placedHere = events.filter((ev) => placements[ev.id] === period.id);
              const isTargetActive = selectedEventId !== null;

              return (
                <div
                  key={period.id}
                  onClick={() => handlePlaceInPeriod(period.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, period.id)}
                  className={`w-full min-h-[76px] rounded-xl border-2 transition-all cursor-pointer p-3 flex flex-col gap-2 ${
                    isTargetActive
                      ? 'border-orange-500 bg-orange-50/70 shadow-md ring-2 ring-orange-200'
                      : 'border-slate-300 bg-white hover:border-slate-400'
                  }`}
                  style={{
                    borderLeft: `6px solid ${period.color}`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className="text-sm sm:text-base font-extrabold uppercase tracking-wide"
                      style={{ color: period.color }}
                    >
                      {period.name}
                    </span>
                    {period.startYear !== undefined && (
                      <span className="text-xs text-slate-500 font-semibold">
                        {period.startYear < 0 ? `${Math.abs(period.startYear)} av. JC` : period.startYear} à{' '}
                        {period.endYear ?? '...'}
                      </span>
                    )}
                  </div>

                  {placedHere.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {placedHere.map((ev) => (
                        <div
                          key={ev.id}
                          className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5 animate-fade-in"
                        >
                          <span>{ev.title}</span>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 italic">
                      {isTargetActive ? '👉 Touche ici pour déposer la carte sélectionnée' : 'Aucun événement placé'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-xs font-bold text-slate-500 uppercase px-1">
            ↓ Aujourd&apos;hui (2026)
          </div>
        </div>
      ) : (
        <div className="w-full overflow-x-auto pb-2">
          <div className="min-w-[650px] flex flex-col gap-2">
            {/* Flèche du temps décorative */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase px-2">
              <span>Passé lointain (-100 000)</span>
              <span className="flex items-center gap-1">Ligne du Temps ➔</span>
              <span>Aujourd'hui (2026)</span>
            </div>

            {/* Les 5 Périodes comme blocs interactifs sur la frise */}
            <div className="grid grid-cols-5 gap-2 min-h-[160px]">
              {periods.map((period: TimelinePeriod) => {
                const placedHere = events.filter((ev) => placements[ev.id] === period.id);
                const isTargetActive = selectedEventId !== null;

                return (
                  <div
                    key={period.id}
                    onClick={() => handlePlaceInPeriod(period.id)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, period.id)}
                    className={`flex flex-col min-h-[160px] rounded-xl border-[3px] transition-all relative overflow-hidden cursor-pointer ${
                      isTargetActive
                        ? 'border-orange-500 bg-orange-50/70 shadow-lg scale-[1.02] ring-4 ring-orange-200'
                        : 'border-slate-300 bg-white hover:border-slate-400'
                    }`}
                    style={{
                      borderTop: `6px solid ${period.color}`,
                    }}
                  >
                    {/* En-tête de la période */}
                    <div className="p-2 border-b border-slate-100 flex flex-col items-center text-center">
                      <span
                        className="text-xs sm:text-sm font-extrabold uppercase tracking-wide"
                        style={{ color: period.color }}
                      >
                        {period.name}
                      </span>
                      {period.startYear !== undefined && (
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {period.startYear < 0 ? `${Math.abs(period.startYear)} av. JC` : period.startYear} à{' '}
                          {period.endYear ?? '...'}
                        </span>
                      )}
                    </div>

                    {/* Zone de dépôt des événements */}
                    <div className="flex-1 p-2 flex flex-col gap-1.5 overflow-y-auto">
                      {placedHere.map((ev) => (
                        <div
                          key={ev.id}
                          className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm text-xs font-bold text-slate-800 flex items-center justify-between animate-fade-in"
                        >
                          <span className="line-clamp-2">{ev.title}</span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 ml-1" />
                        </div>
                      ))}

                      {placedHere.length === 0 && (
                        <div className="h-full flex items-center justify-center text-center text-slate-300 text-xs italic">
                          {isTargetActive ? '👉 Dépose ici' : 'Vide'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ÉVÉNEMENTS / REPÈRES À PLACER */}
      <div className="flex flex-col gap-3">
        <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2 flex-wrap">
          <span>Événements à placer :</span>
          <span className="text-xs text-orange-700 font-extrabold bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
            Touche une carte puis sa période
          </span>
        </h4>

        <div className="flex flex-wrap gap-3">
          {events.map((ev: TimelineEvent) => {
            const isPlaced = !!placements[ev.id];
            const isSelected = selectedEventId === ev.id;

            return (
              <div
                key={ev.id}
                draggable={!disabled}
                onDragStart={(e) => handleDragStart(e, ev.id)}
                onClick={() => handleSelectEvent(ev.id)}
                className={`p-3 rounded-xl border-2 flex items-center gap-3 cursor-grab active:cursor-grabbing transition-all select-none ${
                  isSelected
                    ? 'border-orange-500 bg-orange-100 shadow-md ring-2 ring-orange-300 scale-105'
                    : isPlaced
                    ? 'border-emerald-300 bg-emerald-50 text-slate-700'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-orange-300 hover:shadow-sm'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(ev.title);
                  }}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-colors flex-shrink-0"
                  title="Écouter l'événement"
                >
                  <Volume2 className="w-5 h-5" />
                </button>

                <div className="flex flex-col">
                  <span className="font-bold text-sm">{ev.title}</span>
                  {ev.hint && <span className="text-xs text-slate-500">{ev.hint}</span>}
                </div>

                {isPlaced && (
                  <span className="text-xs bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                    Placé ✓
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* BOUTON DE VALIDATION */}
      <div className="flex justify-end pt-2">
        <button
          onClick={handleSubmit}
          disabled={!allEventsPlaced || disabled}
          className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all text-base disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Valider la frise historique 🏰
        </button>
      </div>
    </div>
  );
};
