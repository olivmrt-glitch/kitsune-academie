import React from 'react';
import { Lock, Volume2, VolumeX, Star, Monitor, ArrowLeftRight } from 'lucide-react';
import { ChildProfile, isCollegeLevel } from '../types';
import { LEVEL_CURRICULUM_META } from '../data/curriculumReferentiel';

export interface HeaderModeBadge {
  kind: 'learning' | 'training' | 'evaluation';
  /** Petit libellé (ex. « Apprentissage · Lundi » ou « Écran · Jeudi ») */
  label: string;
  /** Valeur mise en avant (ex. « 12 étoiles » ou « 1h00 ») */
  value: string;
  /** Vrai si le temps d'écran du jour est au moins égal à la base */
  isAtOrAboveBase?: boolean;
}

interface AppHeaderProps {
  activeProfile: ChildProfile;
  onSwitchProfile: () => void;
  modeBadge: HeaderModeBadge;
  autoSpeech: boolean;
  onToggleAutoSpeech: () => void;
  onOpenParent: () => void;
  /** Clic sur le logo (retour à l'accueil) */
  onLogoClick: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeProfile,
  onSwitchProfile,
  modeBadge,
  autoSpeech,
  onToggleAutoSpeech,
  onOpenParent,
  onLogoClick,
}) => {
  const level = activeProfile.level;
  const isCollege = isCollegeLevel(level);
  const isStarsBadge = modeBadge.kind === 'training' || modeBadge.kind === 'learning';
  const initial = (activeProfile.firstName.trim()[0] || '?').toUpperCase();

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

        {/* Actions : pastille profil actif, mode/écran, voix, parents */}
        <div className="flex flex-nowrap items-center gap-2 flex-shrink-0">
          {/* Pastille profil actif (Prénom • Classe) -> Changer de profil */}
          <button
            type="button"
            onClick={onSwitchProfile}
            className="min-h-[44px] pl-2 pr-3 rounded-control border-2 border-line bg-surface hover:border-accent text-ink font-black text-xs sm:text-sm flex items-center gap-2 transition-colors max-w-[190px] sm:max-w-[240px]"
            title="Changer de profil enfant"
          >
            <span
              className="w-7 h-7 rounded-full text-white text-xs font-black flex items-center justify-center flex-shrink-0 shadow-sm"
              style={{ backgroundColor: activeProfile.avatarColor }}
              aria-hidden="true"
            >
              {initial}
            </span>
            <span className="truncate">
              {activeProfile.firstName}{' '}
              <span className="text-muted font-bold">
                • {LEVEL_CURRICULUM_META[level].shortBadge}
              </span>
            </span>
            <ArrowLeftRight className="w-3.5 h-3.5 text-muted flex-shrink-0" aria-hidden="true" />
          </button>

          <div
            className={`min-h-[44px] px-3 rounded-control border-2 flex items-center gap-2 shadow-sm ${
              modeBadge.kind === 'learning'
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : isStarsBadge
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : modeBadge.isAtOrAboveBase
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-blue-50 border-blue-300 text-blue-950'
            }`}
            title={modeBadge.label}
          >
            {isStarsBadge ? (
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
