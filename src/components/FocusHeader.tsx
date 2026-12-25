import React from 'react';
import { ArrowLeft, Check, Volume2, VolumeX } from 'lucide-react';

interface FocusHeaderProps {
  /** Libellé de la session (ex. « Série du jour », « Brevet Blanc ») */
  sessionLabel: string;
  /** Numéro de la question en cours (à partir de 1) */
  current: number;
  total: number;
  /** Nombre de réussites du 1er coup (indicateur discret) */
  successCount: number;
  autoSpeech: boolean;
  onToggleAutoSpeech: () => void;
  /** Le parent gère la confirmation éventuelle avant de quitter */
  onQuit: () => void;
}

export const FocusHeader: React.FC<FocusHeaderProps> = ({
  sessionLabel,
  current,
  total,
  successCount,
  autoSpeech,
  onToggleAutoSpeech,
  onQuit,
}) => {
  const safeTotal = Math.max(1, total);
  const safeCurrent = Math.min(Math.max(1, current), safeTotal);
  const percent = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <header className="sticky top-0 z-40 h-14 border-b-2 border-line bg-surface/95 backdrop-blur-md shadow-sm px-3 sm:px-6">
      <div className="max-w-6xl mx-auto h-full flex flex-nowrap items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onQuit}
          className="min-h-[44px] px-3 rounded-control border-2 border-line bg-surface hover:border-accent text-ink font-bold text-sm flex items-center gap-1.5 flex-shrink-0 transition-colors"
          title="Quitter la série"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quitter</span>
        </button>

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-ink">
            <span className="truncate">{sessionLabel}</span>
            <span className="whitespace-nowrap text-muted">
              Question {safeCurrent} / {safeTotal}
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full bg-line overflow-hidden"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={safeTotal}
            aria-valuenow={safeCurrent}
            aria-label="Progression de la série"
          >
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <span
          className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 px-3 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-extrabold flex-shrink-0"
          title="Réussites du 1er coup"
        >
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{successCount}</span>
        </span>

        <button
          type="button"
          onClick={onToggleAutoSpeech}
          aria-pressed={autoSpeech}
          className={`min-h-[44px] min-w-[44px] px-3 rounded-control border-2 flex items-center justify-center gap-1.5 font-bold text-xs flex-shrink-0 transition-colors ${
            autoSpeech
              ? 'border-accent bg-accent-soft text-ink'
              : 'border-line bg-surface text-muted hover:bg-canvas'
          }`}
          title={autoSpeech ? 'Couper la voix automatique' : 'Activer la voix automatique'}
        >
          {autoSpeech ? (
            <Volume2 className="w-4 h-4" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4" aria-hidden="true" />
          )}
          <span className="hidden md:inline">Voix</span>
        </button>
      </div>
    </header>
  );
};
