import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check, Lock, Volume2, VolumeX, Star, Monitor } from 'lucide-react';
import { Level, PRIMARY_LEVELS, COLLEGE_LEVELS, isCollegeLevel } from '../types';
import { LEVEL_CURRICULUM_META } from '../data/curriculumReferentiel';

export interface HeaderModeBadge {
  kind: 'training' | 'evaluation';
  /** Petit libellé (ex. « Entraînement · Lundi ») */
  label: string;
  /** Valeur mise en avant (ex. « 12 ⭐ » ou « 1h00 ») */
  value: string;
  /** Vrai si le temps d'écran du jour est au moins égal à la base */
  isAtOrAboveBase?: boolean;
}

interface AppHeaderProps {
  level: Level;
  onLevelChange: (level: Level) => void;
  modeBadge: HeaderModeBadge;
  autoSpeech: boolean;
  onToggleAutoSpeech: () => void;
  onOpenParent: () => void;
  /** Clic sur le logo (retour à l'accueil) */
  onLogoClick: () => void;
}

const ClassSelector: React.FC<{
  level: Level;
  onLevelChange: (level: Level) => void;
}> = ({ level, onLevelChange }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const select = (lvl: Level) => {
    setOpen(false);
    if (lvl !== level) onLevelChange(lvl);
    buttonRef.current?.focus();
  };

  const renderGroup = (title: string, levels: readonly Level[]) => (
    <div role="group" aria-label={title} className="flex flex-col gap-1">
      <div className="px-3 pt-1 text-[11px] font-black uppercase tracking-wider text-muted">
        {title}
      </div>
      {levels.map((lvl) => {
        const selected = lvl === level;
        return (
          <button
            key={lvl}
            type="button"
            role="option"
            aria-selected={selected}
            onClick={() => select(lvl)}
            className={`min-h-[44px] w-full px-3 rounded-control flex items-center justify-between gap-3 text-left text-sm font-bold transition-colors ${
              selected
                ? 'bg-accent text-accent-ink'
                : 'text-ink hover:bg-accent-soft'
            }`}
          >
            <span className="flex flex-col leading-tight">
              <span className="font-black">{LEVEL_CURRICULUM_META[lvl].shortBadge}</span>
              <span
                className={`text-[11px] font-semibold ${
                  selected ? 'text-accent-ink/80' : 'text-muted'
                }`}
              >
                {LEVEL_CURRICULUM_META[lvl].cycleLabel}
              </span>
            </span>
            {selected && <Check className="w-4 h-4 flex-shrink-0" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Classe actuelle : ${LEVEL_CURRICULUM_META[level].fullTitle}. Changer de classe`}
        className="min-h-[44px] px-3.5 rounded-control border-2 border-line bg-surface hover:border-accent text-ink font-black text-sm flex items-center gap-2 transition-colors"
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted hidden xl:inline">
          Classe
        </span>
        <span>{LEVEL_CURRICULUM_META[level].shortBadge}</span>
        <ChevronDown
          className={`w-4 h-4 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choisir une classe"
          className="absolute right-0 top-full mt-2 w-64 max-h-[70vh] overflow-y-auto p-2 flex flex-col gap-2 bg-surface border-2 border-line rounded-card shadow-xl z-50 animate-fade-in"
        >
          {renderGroup('Primaire', PRIMARY_LEVELS)}
          <div className="h-px bg-line mx-2" aria-hidden="true" />
          {renderGroup('Collège', COLLEGE_LEVELS)}
        </div>
      )}
    </div>
  );
};

export const AppHeader: React.FC<AppHeaderProps> = ({
  level,
  onLevelChange,
  modeBadge,
  autoSpeech,
  onToggleAutoSpeech,
  onOpenParent,
  onLogoClick,
}) => {
  const isCollege = isCollegeLevel(level);
  const isTraining = modeBadge.kind === 'training';

  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-surface/95 backdrop-blur-md shadow-sm px-3 sm:px-6">
      <div className="max-w-6xl mx-auto min-h-[64px] flex flex-nowrap items-center justify-between gap-2 sm:gap-3">
        {/* Logo compact */}
        <button
          type="button"
          onClick={onLogoClick}
          className="min-h-[44px] flex items-center gap-2.5 min-w-0 select-none group text-left"
          title="Kitsune Académie"
        >
          <span
            className={`w-10 h-10 rounded-control flex items-center justify-center text-xl shadow-md flex-shrink-0 group-hover:scale-105 transition-transform ${
              isCollege
                ? 'bg-gradient-to-br from-indigo-500 to-slate-800'
                : 'bg-gradient-to-br from-orange-400 to-amber-600'
            }`}
            aria-hidden="true"
          >
            {isCollege ? '🎓' : '🦊'}
          </span>
          <span className="min-w-0 flex flex-col leading-tight">
            <span className="text-base sm:text-lg font-black tracking-tight text-ink truncate">
              Kitsune Académie
            </span>
            <span className="hidden xl:block text-xs font-semibold text-muted truncate">
              {LEVEL_CURRICULUM_META[level].fullTitle}
            </span>
          </span>
        </button>

        {/* Actions : classe, mode/écran, voix, parents */}
        <div className="flex flex-nowrap items-center gap-2 flex-shrink-0">
          <ClassSelector level={level} onLevelChange={onLevelChange} />

          <div
            className={`min-h-[44px] px-3 rounded-control border-2 flex items-center gap-2 shadow-sm ${
              isTraining
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : modeBadge.isAtOrAboveBase
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-blue-50 border-blue-300 text-blue-950'
            }`}
            title={modeBadge.label}
          >
            {isTraining ? (
              <Star className="w-4 h-4 text-amber-500 fill-amber-400 flex-shrink-0" aria-hidden="true" />
            ) : (
              <Monitor className="w-4 h-4 text-blue-700 flex-shrink-0" aria-hidden="true" />
            )}
            <span className="flex flex-col leading-tight">
              <span className="hidden lg:block text-[10px] font-bold uppercase tracking-wider text-muted whitespace-nowrap">
                {modeBadge.label}
              </span>
              <span className="text-sm font-black whitespace-nowrap">{modeBadge.value}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleAutoSpeech}
            aria-pressed={autoSpeech}
            className={`min-h-[44px] min-w-[44px] px-3 rounded-control border-2 flex items-center justify-center gap-1.5 font-bold text-xs transition-colors ${
              autoSpeech
                ? 'border-accent bg-accent-soft text-ink'
                : 'border-line bg-surface text-muted hover:bg-canvas'
            }`}
            title={
              autoSpeech
                ? 'Lecture vocale automatique activée (cliquer pour couper)'
                : 'Lecture vocale automatique désactivée (cliquer pour activer)'
            }
          >
            {autoSpeech ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">{autoSpeech ? 'Voix auto' : 'Voix off'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenParent}
            className="min-h-[44px] min-w-[44px] px-3 rounded-control border-2 border-line bg-surface hover:border-accent text-ink flex items-center justify-center gap-1.5 font-bold text-xs transition-colors"
            title="Ouvrir l'Espace Parents"
          >
            <Lock className="w-4 h-4 text-muted" aria-hidden="true" />
            <span className="hidden lg:inline">Parents</span>
          </button>
        </div>
      </div>
    </header>
  );
};
