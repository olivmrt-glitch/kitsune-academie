import React, { useState } from 'react';
import { Plus, Sparkles, Lock, Check, ArrowRight, UserPlus } from 'lucide-react';
import {
  ChildProfile,
  Level,
  PRIMARY_LEVELS,
  COLLEGE_LEVELS,
  isCollegeLevel,
} from '../types';
import { LEVEL_CURRICULUM_META } from '../data/curriculumReferentiel';
import { PROFILE_AVATAR_COLORS } from '../utils/profileStorage';

interface ProfileSelectorProps {
  profiles: ChildProfile[];
  legacyMigration?: {
    hasLegacy: boolean;
    detectedLevel: Level;
  };
  onSelectProfile: (profile: ChildProfile) => void;
  onCreateProfile: (data: {
    firstName: string;
    level: Level;
    avatarColor: string;
  }) => void;
  onMigrateLegacyProfile: (data: {
    firstName: string;
    level: Level;
    avatarColor: string;
  }) => void;
  onOpenParent?: () => void;
}

export const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  profiles,
  legacyMigration,
  onSelectProfile,
  onCreateProfile,
  onMigrateLegacyProfile,
  onOpenParent,
}) => {
  const isMigrationMode = Boolean(legacyMigration?.hasLegacy && profiles.length === 0);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(
    profiles.length === 0
  );
  const [firstName, setFirstName] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<Level>(
    legacyMigration?.detectedLevel || 'CE2'
  );
  const [avatarColor, setAvatarColor] = useState<string>(
    PROFILE_AVATAR_COLORS[profiles.length % PROFILE_AVATAR_COLORS.length]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = firstName.trim();
    if (!trimmed) return;

    if (isMigrationMode) {
      onMigrateLegacyProfile({
        firstName: trimmed,
        level: selectedLevel,
        avatarColor,
      });
    } else {
      onCreateProfile({
        firstName: trimmed,
        level: selectedLevel,
        avatarColor,
      });
    }
    setFirstName('');
    setShowCreateForm(false);
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-slate-800 flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col items-center justify-center gap-8 py-6">
        {/* EN-TÊTE */}
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center text-3xl shadow-lg">
            🦊
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
            {isMigrationMode
              ? 'Bienvenue dans le mode Multi-Profils !'
              : "Qui révise aujourd'hui ?"}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl">
            {isMigrationMode
              ? 'Une progression existante a été détectée sur cet appareil. Nomme ce premier profil pour conserver toutes les étoiles, révisions, mots de la semaine et réglages sans aucune perte.'
              : 'Choisis ton profil pour retrouver ta classe, ton temps d’écran, tes mots de la semaine et tes révisions personnalisées.'}
          </p>
        </div>

        {/* GRILLE DES PROFILS EXISTANTS */}
        {!isMigrationMode && profiles.length > 0 && (
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
            {profiles.map((profile) => {
              const initial = (profile.firstName.trim()[0] || '?').toUpperCase();
              const isCol = isCollegeLevel(profile.level);
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => onSelectProfile(profile)}
                  className="group bg-white hover:bg-orange-50/40 border-2 border-slate-200 hover:border-orange-400 rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md active:scale-[0.98] transition-all flex flex-col items-center text-center gap-3 min-h-[168px] justify-center"
                >
                  <div
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-white text-2xl sm:text-3xl font-black shadow-md group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: profile.avatarColor }}
                    aria-hidden="true"
                  >
                    {initial}
                  </div>
                  <div className="flex flex-col items-center gap-1 min-w-0 w-full">
                    <span className="text-lg sm:text-xl font-black text-slate-900 truncate max-w-full">
                      {profile.firstName}
                    </span>
                    <span
                      className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                        isCol
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {LEVEL_CURRICULUM_META[profile.level].shortBadge}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* BOUTON + AJOUTER UN ENFANT */}
            {!showCreateForm && (
              <button
                type="button"
                onClick={() => {
                  setAvatarColor(
                    PROFILE_AVATAR_COLORS[
                      profiles.length % PROFILE_AVATAR_COLORS.length
                    ]
                  );
                  setShowCreateForm(true);
                }}
                className="bg-slate-50 hover:bg-white border-2 border-dashed border-slate-300 hover:border-orange-400 rounded-3xl p-5 sm:p-6 transition-all flex flex-col items-center justify-center text-center gap-3 min-h-[168px] text-slate-600 hover:text-orange-700"
              >
                <div className="w-14 h-14 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center shadow-sm">
                  <Plus className="w-7 h-7" />
                </div>
                <span className="font-extrabold text-sm sm:text-base">
                  + Ajouter un enfant
                </span>
              </button>
            )}
          </div>
        )}

        {/* FORMULAIRE CRÉATION OU MIGRATION DE PROFIL */}
        {(showCreateForm || isMigrationMode) && (
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-xl bg-white rounded-3xl border-2 border-orange-200 shadow-lg p-5 sm:p-7 flex flex-col gap-5 animate-fade-in"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                  {isMigrationMode ? (
                    <Sparkles className="w-5 h-5" />
                  ) : (
                    <UserPlus className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    {isMigrationMode
                      ? 'Nommer le profil existant'
                      : 'Nouveau profil enfant'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isMigrationMode
                      ? 'La classe actuelle a été pré-sélectionnée automatiquement.'
                      : 'Chaque enfant dispose de ses propres révisions et réglages.'}
                  </p>
                </div>
              </div>
              {!isMigrationMode && profiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-xl border border-slate-200"
                >
                  Annuler
                </button>
              )}
            </div>

            {/* PRÉNOM */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-first-name"
                className="text-xs font-extrabold uppercase tracking-wider text-slate-600"
              >
                Prénom de l&apos;enfant
              </label>
              <input
                id="profile-first-name"
                type="text"
                required
                maxLength={28}
                autoFocus
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Ex. Prénom de l'enfant"
                className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-orange-500 outline-none text-base font-bold text-slate-900"
              />
            </div>

            {/* CLASSE */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Classe
              </span>
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-4 gap-2">
                  {PRIMARY_LEVELS.map((lvl) => {
                    const active = selectedLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSelectedLevel(lvl)}
                        className={`min-h-[44px] rounded-xl font-black text-sm border-2 transition-all ${
                          active
                            ? 'bg-orange-500 text-white border-orange-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300'
                        }`}
                      >
                        {LEVEL_CURRICULUM_META[lvl].shortBadge}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {COLLEGE_LEVELS.map((lvl) => {
                    const active = selectedLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSelectedLevel(lvl)}
                        className={`min-h-[44px] rounded-xl font-black text-sm border-2 transition-all ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {LEVEL_CURRICULUM_META[lvl].shortBadge}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* COULEUR D'AVATAR */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Couleur d&apos;avatar
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {PROFILE_AVATAR_COLORS.map((color) => {
                  const selected = avatarColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setAvatarColor(color)}
                      aria-label={`Choisir la couleur ${color}`}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform ${
                        selected
                          ? 'scale-110 ring-4 ring-slate-900/20'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    >
                      {selected && <Check className="w-5 h-5 text-white stroke-[3]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* VALIDATION */}
            <button
              type="submit"
              disabled={!firstName.trim()}
              className="w-full min-h-[52px] bg-orange-500 hover:bg-orange-600 active:scale-[0.99] disabled:opacity-45 text-white font-black text-base rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>
                {isMigrationMode
                  ? 'Migrer et démarrer'
                  : 'Créer le profil et commencer'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        )}
      </div>

      {/* PIED DE PAGE AVEC ACCÈS PARENTS */}
      <div className="max-w-4xl w-full mx-auto pt-4 flex items-center justify-center">
        {onOpenParent && (
          <button
            type="button"
            onClick={onOpenParent}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-orange-300 text-slate-600 hover:text-slate-900 text-xs font-bold flex items-center gap-2 transition-colors shadow-sm"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Espace Parents (Gérer les profils ou importer une sauvegarde)</span>
          </button>
        )}
      </div>
    </div>
  );
};
