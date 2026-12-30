import React, { useState, useEffect } from 'react';
import {
  ChildProfile,
  Level,
  PS5DayState,
  ForcedModeSetting,
  QuestionCategory,
  WeeklyDictationWord,
  DysAccommodationsConfig,
  DysPresetId,
  DifficultyTier,
  AutoReadDelayMs,
  ReadingComfortLevel,
  SessionLengthSetting,
  ALL_LEVELS,
  isCollegeLevel,
} from '../types';
import { LessonSheet } from '../utils/lessonSheetResolver';
import { ParentStatsView } from './ParentStatsView';
import { ALL_QUESTIONS } from '../data/questionsBank';
import {
  CURRICULUM_COMPETENCES,
  LEVEL_CURRICULUM_META,
  resolveQuestionCompetence,
} from '../data/curriculumReferentiel';
import {
  getActiveRemediationQuestions,
  removeQuestionFromQueue,
  clearSpacedRepetitionQueue,
  getSpacedRepetitionQueue,
} from '../utils/spacedRepetition';
import {
  getOrCreateTodayPS5State,
  savePS5State,
  resetTodayPS5Time,
  formatMinutes,
  getForcedModeSetting,
  setForcedModeSetting,
  getScreenTimeConfig,
  saveScreenTimeConfig,
  getScreenTimeRules,
  formatAllowedDaysLabel,
} from '../utils/ps5Calculator';
import {
  getWeeklyWords,
  addWeeklyWord,
  addBulkWeeklyWords,
  removeWeeklyWord,
  clearWeeklyWords,
  addDuboisBuyseSampleToWeeklyWords,
} from '../utils/weeklyWords';
import {
  getAvailableFrenchVoices,
  getSelectedVoiceName,
  setSelectedVoiceName,
  speakText,
} from '../utils/speech';
import {
  DYS_PRESET_CARDS,
  applyDysPreset,
  getDysAccommodations,
  resolveSessionLength,
  updateDysAccommodations,
} from '../utils/dysAccommodations';
import {
  PARENT_PIN_KEY,
  PARENT_TOUR_SEEN_KEY,
  PROFILES_KEY,
  PROFILE_AVATAR_COLORS,
  getGlobalItem,
  setGlobalItem,
  createProfile,
  updateProfile,
  deleteProfile,
  importLegacyEntriesIntoProfile,
} from '../utils/profileStorage';
import { TutorialModal } from './TutorialModal';
import { AboutModal } from './AboutModal';
import {
  DiskSyncState,
  collectKitsuneEntries,
  flushDiskSyncNow,
  getDiskSyncState,
  replaceDiskSnapshotNow,
  subscribeDiskSyncState,
  subscribeRemoteSync,
  syncFromDisk,
} from '../utils/diskSync';
import {
  Lock,
  Unlock,
  RotateCcw,
  Download,
  Upload,
  CheckCircle,
  AlertTriangle,
  Monitor,
  Trash2,
  Settings,
  BarChart3,
  Sliders,
  Volume2,
  BookMarked,
  Plus,
  Calendar,
  GraduationCap,
  Delete,
  Sparkles,
  Users,
  HardDrive,
  UserPlus,
  Pencil,
  Check,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export type ParentTab = 'stats' | 'lacunes' | 'screen_time' | 'weekly_words' | 'referentiel' | 'settings';

interface ParentDashboardProps {
  profiles: ChildProfile[];
  activeProfileId: string | null;
  onProfilesChanged: () => void;
  onForcedModeChange?: (mode: ForcedModeSetting) => void;
  onConfigUpdated?: () => void;
  onLaunchTargetedSubject?: (
    profile: ChildProfile,
    category: QuestionCategory,
    competenceCode?: string
  ) => void;
  onStartFirstSeries?: (profile: ChildProfile) => void;
  onOpenCm1Sheet?: (profile: ChildProfile, sheet: LessonSheet) => void;
  initialTab?: ParentTab;
  onClose: () => void;
}

const WEEK_DAYS_ORDERED: { dayIndex: number; shortLabel: string; fullLabel: string }[] = [
  { dayIndex: 1, shortLabel: 'Lun', fullLabel: 'Lundi' },
  { dayIndex: 2, shortLabel: 'Mar', fullLabel: 'Mardi' },
  { dayIndex: 3, shortLabel: 'Mer', fullLabel: 'Mercredi' },
  { dayIndex: 4, shortLabel: 'Jeu', fullLabel: 'Jeudi' },
  { dayIndex: 5, shortLabel: 'Ven', fullLabel: 'Vendredi' },
  { dayIndex: 6, shortLabel: 'Sam', fullLabel: 'Samedi' },
  { dayIndex: 0, shortLabel: 'Dim', fullLabel: 'Dimanche' },
];

const DURATION_PRESETS = [30, 45, 60, 75, 90, 120];

const DYS_CARD_STYLES: Record<
  Exclude<DysPresetId, 'custom'>,
  {
    selectedCard: string;
    unselectedCard: string;
    iconBadgeSelected: string;
    iconBadgeUnselected: string;
    summarySelected: string;
    pillUnselected: string;
  }
> = {
  standard: {
    selectedCard: 'bg-slate-800 text-white border-slate-900 shadow-md ring-2 ring-slate-300',
    unselectedCard:
      'bg-white text-slate-800 border-slate-200 hover:border-slate-400 hover:bg-slate-50/80',
    iconBadgeSelected: 'bg-white/15 text-white border-white/25',
    iconBadgeUnselected: 'bg-slate-100 text-slate-700 border-slate-200',
    summarySelected: 'text-slate-200',
    pillUnselected: 'bg-slate-100 text-slate-600',
  },
  dyslexia: {
    selectedCard: 'bg-indigo-600 text-white border-indigo-700 shadow-md ring-2 ring-indigo-200',
    unselectedCard:
      'bg-white text-slate-800 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40',
    iconBadgeSelected: 'bg-white/15 text-white border-white/25',
    iconBadgeUnselected: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    summarySelected: 'text-indigo-100',
    pillUnselected: 'bg-indigo-50 text-indigo-800',
  },
  dysorthographia: {
    selectedCard: 'bg-teal-600 text-white border-teal-700 shadow-md ring-2 ring-teal-200',
    unselectedCard:
      'bg-white text-slate-800 border-slate-200 hover:border-teal-400 hover:bg-teal-50/40',
    iconBadgeSelected: 'bg-white/15 text-white border-white/25',
    iconBadgeUnselected: 'bg-teal-50 text-teal-800 border-teal-200',
    summarySelected: 'text-teal-50',
    pillUnselected: 'bg-teal-50 text-teal-800',
  },
  dyscalculia: {
    selectedCard: 'bg-amber-600 text-white border-amber-700 shadow-md ring-2 ring-amber-200',
    unselectedCard:
      'bg-white text-slate-800 border-slate-200 hover:border-amber-400 hover:bg-amber-50/40',
    iconBadgeSelected: 'bg-white/15 text-white border-white/25',
    iconBadgeUnselected: 'bg-amber-50 text-amber-800 border-amber-200',
    summarySelected: 'text-amber-50',
    pillUnselected: 'bg-amber-50 text-amber-900',
  },
  attention: {
    selectedCard: 'bg-emerald-600 text-white border-emerald-700 shadow-md ring-2 ring-emerald-200',
    unselectedCard:
      'bg-white text-slate-800 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40',
    iconBadgeSelected: 'bg-white/15 text-white border-white/25',
    iconBadgeUnselected: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    summarySelected: 'text-emerald-50',
    pillUnselected: 'bg-emerald-50 text-emerald-800',
  },
};

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  profiles,
  activeProfileId,
  onProfilesChanged,
  onForcedModeChange,
  onConfigUpdated,
  onLaunchTargetedSubject,
  onStartFirstSeries,
  onOpenCm1Sheet,
  initialTab = 'stats',
  onClose,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [savedPin, setSavedPin] = useState(() => {
    return getGlobalItem(PARENT_PIN_KEY) || '1234';
  });
  const [newPinInput, setNewPinInput] = useState('');

  // Profil enfant actuellement inspecté dans l'Espace Parents
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(() => {
    if (activeProfileId && profiles.some((p) => p.id === activeProfileId)) {
      return activeProfileId;
    }
    return profiles[0]?.id || null;
  });

  useEffect(() => {
    if (selectedProfileId && profiles.some((p) => p.id === selectedProfileId)) {
      return;
    }
    if (activeProfileId && profiles.some((p) => p.id === activeProfileId)) {
      setSelectedProfileId(activeProfileId);
    } else {
      setSelectedProfileId(profiles[0]?.id || null);
    }
  }, [profiles, activeProfileId, selectedProfileId]);

  const selectedProfile = profiles.find((p) => p.id === selectedProfileId) || null;
  const currentLevel: Level = selectedProfile?.level || 'CE2';
  const [referentielLevel, setReferentielLevel] = useState<Level>(currentLevel);

  useEffect(() => {
    setReferentielLevel(currentLevel);
  }, [currentLevel]);

  const [ps5State, setPs5State] = useState<PS5DayState>(() =>
    getOrCreateTodayPS5State(undefined, selectedProfileId)
  );
  const [forcedMode, setForcedMode] = useState<ForcedModeSetting>(() =>
    getForcedModeSetting(selectedProfileId)
  );
  const [activeTab, setActiveTab] = useState<ParentTab>(initialTab);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [, setLacunesTick] = useState(0);
  const [isParentTutorialOpen, setIsParentTutorialOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Déclenchement automatique du didacticiel Parents à la toute première ouverture authentifiée
  useEffect(() => {
    if (!isAuthenticated) return;
    if (getGlobalItem(PARENT_TOUR_SEEN_KEY) !== '1') {
      setIsParentTutorialOpen(true);
    }
  }, [isAuthenticated]);

  const handleCloseParentTutorial = () => {
    setGlobalItem(PARENT_TOUR_SEEN_KEY, '1');
    setIsParentTutorialOpen(false);
  };

  // État de la sauvegarde disque automatique + synchronisation temps réel multi-appareils
  const [diskSyncState, setDiskSyncState] = useState<DiskSyncState>(() => getDiskSyncState());
  const [remoteSyncTick, setRemoteSyncTick] = useState(0);
  useEffect(() => subscribeDiskSyncState(setDiskSyncState), []);
  useEffect(() => {
    void syncFromDisk(true);
    return subscribeRemoteSync((changedKeys) => {
      setRemoteSyncTick((t) => t + 1);
      if (selectedProfileId) {
        const prefix = `kitsune_p_${selectedProfileId}_`;
        if (changedKeys.some((k) => k === `${prefix}weekly_dictation_words`)) {
          setWeeklyWords(getWeeklyWords(selectedProfileId));
        }
        if (changedKeys.some((k) => k === `${prefix}screen_time_config`)) {
          const cfg = getScreenTimeConfig(selectedProfileId);
          setScreenTimeEnabledInput(cfg.screenTimeEnabled);
          setBaseMinutesInput(cfg.baseMinutes);
          setAllowedDaysInput(cfg.allowedDays);
        }
        if (changedKeys.some((k) => k === `${prefix}forced_mode`)) {
          setForcedMode(getForcedModeSetting(selectedProfileId));
        }
        if (changedKeys.some((k) => k.startsWith(`${prefix}ps5_state_`))) {
          setPs5State(getOrCreateTodayPS5State(undefined, selectedProfileId));
        }
        if (changedKeys.some((k) => k === `${prefix}dys_profile`)) {
          setDysConfig(getDysAccommodations(selectedProfileId));
        }
      }
    });
  }, [selectedProfileId]);

  // Réglages Temps d'écran & Jours d'écran
  const [screenTimeEnabledInput, setScreenTimeEnabledInput] = useState<boolean>(
    () => getScreenTimeConfig(selectedProfileId).screenTimeEnabled
  );
  const [baseMinutesInput, setBaseMinutesInput] = useState<number>(
    () => getScreenTimeConfig(selectedProfileId).baseMinutes
  );
  const [allowedDaysInput, setAllowedDaysInput] = useState<number[]>(
    () => getScreenTimeConfig(selectedProfileId).allowedDays
  );

  // Aménagements & Profil Dys par enfant
  const [dysConfig, setDysConfig] = useState<DysAccommodationsConfig>(() =>
    getDysAccommodations(selectedProfileId)
  );
  const [isFineTuningOpen, setIsFineTuningOpen] = useState<boolean>(
    () => getDysAccommodations(selectedProfileId).preset === 'custom'
  );

  // Gestion des Mots de la semaine
  const [weeklyWords, setWeeklyWords] = useState<WeeklyDictationWord[]>(() =>
    getWeeklyWords(selectedProfileId)
  );
  const [singleWordInput, setSingleWordInput] = useState('');
  const [singleSentenceInput, setSingleSentenceInput] = useState('');
  const [bulkWordsInput, setBulkWordsInput] = useState('');

  // Gestion des profils enfants (onglet Réglages)
  const [newChildName, setNewChildName] = useState('');
  const [newChildLevel, setNewChildLevel] = useState<Level>('CE2');
  const [newChildColor, setNewChildColor] = useState<string>(
    PROFILE_AVATAR_COLORS[profiles.length % PROFILE_AVATAR_COLORS.length]
  );
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [editProfileName, setEditProfileName] = useState('');
  const [editProfileLevel, setEditProfileLevel] = useState<Level>('CE2');

  // Voix TTS
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>(() => getSelectedVoiceName());

  // Synchroniser les états locaux lorsque le parent change d'enfant dans le sélecteur
  useEffect(() => {
    const cfg = getScreenTimeConfig(selectedProfileId);
    setScreenTimeEnabledInput(cfg.screenTimeEnabled);
    setBaseMinutesInput(cfg.baseMinutes);
    setAllowedDaysInput(cfg.allowedDays);
    setForcedMode(getForcedModeSetting(selectedProfileId));
    setPs5State(getOrCreateTodayPS5State(undefined, selectedProfileId));
    setWeeklyWords(getWeeklyWords(selectedProfileId));
    const nextDys = getDysAccommodations(selectedProfileId);
    setDysConfig(nextDys);
    setIsFineTuningOpen(nextDys.preset === 'custom');
    if (selectedProfile && isCollegeLevel(selectedProfile.level) && activeTab === 'weekly_words') {
      setActiveTab('screen_time');
    }
  }, [selectedProfileId]);

  // À chaque changement d'enfant suivi dans l'Espace Parents, tirer l'état le plus frais du PC serveur
  useEffect(() => {
    if (isAuthenticated && selectedProfileId) {
      void syncFromDisk(true);
    }
  }, [isAuthenticated, selectedProfileId]);

  const handleToggleScreenTimeEnabled = () => {
    const nextEnabled = !screenTimeEnabledInput;
    setScreenTimeEnabledInput(nextEnabled);
    saveScreenTimeConfig(
      {
        screenTimeEnabled: nextEnabled,
        baseMinutes: baseMinutesInput || 60,
        allowedDays: allowedDaysInput,
      },
      selectedProfileId
    );
    if (onConfigUpdated) onConfigUpdated();
    showNotice(
      nextEnabled
        ? `Contrat Temps d’écran activé pour ${selectedProfile?.firstName || 'cet enfant'}.`
        : `Mode Apprentissage & Assiduité activé pour ${selectedProfile?.firstName || 'cet enfant'} (sans temps d’écran).`
    );
  };

  const handleApplyDysPreset = (presetId: Exclude<DysPresetId, 'custom'>) => {
    const next = applyDysPreset(presetId, selectedProfileId);
    setDysConfig(next);
    setIsFineTuningOpen(false);
    if (onConfigUpdated) onConfigUpdated();
    const card = DYS_PRESET_CARDS.find((c) => c.id === presetId);
    showNotice(`Préset « ${card?.title || presetId} » appliqué pour ${selectedProfile?.firstName || 'cet enfant'} !`);
  };

  const handleUpdateDysField = (
    patch: Partial<Omit<DysAccommodationsConfig, 'preset'>>
  ) => {
    const next = updateDysAccommodations(patch, selectedProfileId);
    setDysConfig(next);
    if (onConfigUpdated) onConfigUpdated();
  };

  useEffect(() => {
    const refreshVoices = () => {
      setVoices(getAvailableFrenchVoices());
    };
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', refreshVoices);
      };
    }
  }, []);

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleVoiceChange = (voiceName: string) => {
    setSelectedVoice(voiceName);
    setSelectedVoiceName(voiceName);
    showNotice('Voix française mise à jour !');
  };

  const activeRemediations = getActiveRemediationQuestions(undefined, selectedProfileId, {
    includeNotDue: true,
  });
  const rawSpacedQueue = getSpacedRepetitionQueue(selectedProfileId);

  const resolvedSessionCount = resolveSessionLength(currentLevel, dysConfig.sessionLength);
  const previewRules = getScreenTimeRules(
    {
      screenTimeEnabled: screenTimeEnabledInput,
      baseMinutes: baseMinutesInput || 60,
      allowedDays: allowedDaysInput,
    },
    {
      questionCount: resolvedSessionCount,
      gentleScoring: dysConfig.gentleScoring,
    }
  );

  const toggleAllowedDay = (dayIdx: number) => {
    setAllowedDaysInput((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const handleSaveScreenTimeConfig = (alsoResetToday: boolean) => {
    const saved = saveScreenTimeConfig(
      {
        screenTimeEnabled: screenTimeEnabledInput,
        baseMinutes: baseMinutesInput || 60,
        allowedDays: allowedDaysInput,
      },
      selectedProfileId
    );
    setScreenTimeEnabledInput(saved.screenTimeEnabled);
    setBaseMinutesInput(saved.baseMinutes);
    setAllowedDaysInput(saved.allowedDays);

    if (alsoResetToday) {
      const reset = resetTodayPS5Time(selectedProfileId);
      setPs5State(reset);
    }

    if (onConfigUpdated) {
      onConfigUpdated();
    }
    showNotice(
      alsoResetToday
        ? `Paramètres enregistrés et compteur du jour mis à ${formatMinutes(saved.baseMinutes)} !`
        : 'Paramètres de temps d’écran et jours enregistrés !'
    );
  };

  const handleAddSingleWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleWordInput.trim()) return;
    const updated = addWeeklyWord(singleWordInput, singleSentenceInput, selectedProfileId);
    setWeeklyWords(updated);
    setSingleWordInput('');
    setSingleSentenceInput('');
    void flushDiskSyncNow();
    if (onConfigUpdated) onConfigUpdated();
    showNotice('Mot ajouté à la liste de la semaine !');
  };

  const handleAddBulkWords = () => {
    if (!bulkWordsInput.trim()) return;
    const updated = addBulkWeeklyWords(bulkWordsInput, selectedProfileId);
    setWeeklyWords(updated);
    setBulkWordsInput('');
    void flushDiskSyncNow();
    if (onConfigUpdated) onConfigUpdated();
    showNotice('Liste de mots ajoutée avec succès !');
  };

  const handleDeleteWeeklyWord = (id: string) => {
    const updated = removeWeeklyWord(id, selectedProfileId);
    setWeeklyWords(updated);
    void flushDiskSyncNow();
    if (onConfigUpdated) onConfigUpdated();
  };

  const handleClearAllWeeklyWords = () => {
    if (window.confirm('Vider tous les mots de la semaine pour préparer une nouvelle semaine ?')) {
      const updated = clearWeeklyWords(selectedProfileId);
      setWeeklyWords(updated);
      void flushDiskSyncNow();
      if (onConfigUpdated) onConfigUpdated();
      showNotice('Liste des mots de la semaine vidée.');
    }
  };

  const handleForcedModeSwitch = (mode: ForcedModeSetting) => {
    setForcedModeSetting(mode, selectedProfileId);
    setForcedMode(mode);
    if (onForcedModeChange) {
      onForcedModeChange(mode);
    }
    if (onConfigUpdated) {
      onConfigUpdated();
    }
    const label =
      mode === 'auto'
        ? `Mode automatique selon vos jours d'écran (${formatAllowedDaysLabel(allowedDaysInput)})`
        : mode === 'training'
        ? 'Mode Entraînement forcé (Exercices école, étoiles)'
        : 'Mode Évaluation forcé (Défi Temps d’écran)';
    showNotice(`Mode mis à jour : ${label}`);
  };

  const handleResetPostGameCatchup = () => {
    const updated = {
      ...ps5State,
      postGameCatchupAttempted: false,
      postGameBonusMinutes: 0,
    };
    setPs5State(updated);
    savePS5State(updated, selectedProfileId);
    if (onConfigUpdated) onConfigUpdated();
    showNotice('Droit au rattrapage de fin de session réinitialisé pour aujourd’hui !');
  };

  const validatePin = (candidate: string) => {
    if (candidate === savedPin) {
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
      setPinInput('');
    }
  };

  const appendPinDigit = (digit: string) => {
    setPinError(false);
    setPinInput((prev) => {
      if (prev.length >= 4) return prev;
      const next = prev + digit;
      if (next.length === 4) {
        window.setTimeout(() => validatePin(next), 90);
      }
      return next;
    });
  };

  const backspacePin = () => {
    setPinError(false);
    setPinInput((prev) => prev.slice(0, -1));
  };

  // Saisie rapide au clavier physique sur l'écran PIN (0-9, Backspace, Enter, Escape)
  useEffect(() => {
    if (isAuthenticated) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        appendPinDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspacePin();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (pinInput.length === 4) validatePin(pinInput);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthenticated, pinInput, savedPin, onClose]);

  const handleResetScreenTime = () => {
    const updated = resetTodayPS5Time(selectedProfileId);
    setPs5State(updated);
    if (onConfigUpdated) onConfigUpdated();
    showNotice(`Temps d'écran du jour réinitialisé à ${formatMinutes(updated.minutes)} !`);
  };

  const handleRemoveLacune = (questionId: string) => {
    removeQuestionFromQueue(questionId, selectedProfileId);
    setLacunesTick((t) => t + 1);
    if (onConfigUpdated) onConfigUpdated();
    showNotice('Notion retirée de la file de révision.');
  };

  const handleClearAllLacunes = () => {
    if (window.confirm('Voulez-vous vraiment effacer toutes les lacunes enregistrées pour cet enfant ?')) {
      clearSpacedRepetitionQueue(selectedProfileId);
      setLacunesTick((t) => t + 1);
      if (onConfigUpdated) onConfigUpdated();
      showNotice('File de révision vidée.');
    }
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPinInput.length === 4) {
      setGlobalItem(PARENT_PIN_KEY, newPinInput);
      setSavedPin(newPinInput);
      setNewPinInput('');
      showNotice('Code PIN modifié avec succès !');
    }
  };

  const handleCreateChildProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newChildName.trim();
    if (!trimmed) return;
    const created = createProfile({
      firstName: trimmed,
      level: newChildLevel,
      avatarColor: newChildColor,
    });
    setNewChildName('');
    setNewChildColor(
      PROFILE_AVATAR_COLORS[(profiles.length + 1) % PROFILE_AVATAR_COLORS.length]
    );
    setSelectedProfileId(created.id);
    onProfilesChanged();
    showNotice(`Profil « ${created.firstName} » (${LEVEL_CURRICULUM_META[created.level].shortBadge}) créé !`);
  };

  const handleStartEditProfile = (profile: ChildProfile) => {
    setEditingProfileId(profile.id);
    setEditProfileName(profile.firstName);
    setEditProfileLevel(profile.level);
  };

  const handleSaveEditProfile = (id: string) => {
    const trimmed = editProfileName.trim();
    if (!trimmed) return;
    updateProfile(id, { firstName: trimmed, level: editProfileLevel });
    setEditingProfileId(null);
    onProfilesChanged();
    if (onConfigUpdated) onConfigUpdated();
    showNotice('Profil enfant mis à jour !');
  };

  const handleDeleteChildProfile = (profile: ChildProfile) => {
    if (
      !window.confirm(
        `Supprimer définitivement le profil « ${profile.firstName} » et toutes ses données (révisions, temps d'écran, mots de la semaine, historique) ?`
      )
    ) {
      return;
    }
    const remaining = deleteProfile(profile.id);
    if (selectedProfileId === profile.id) {
      setSelectedProfileId(remaining[0]?.id || null);
    }
    onProfilesChanged();
    if (onConfigUpdated) onConfigUpdated();
    showNotice(`Profil « ${profile.firstName} » supprimé.`);
  };

  const handleExportData = () => {
    const kitsuneStorage = collectKitsuneEntries();

    const backupData = {
      version: '2.0',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      profiles,
      activeProfileId,
      allLocalStorage: kitsuneStorage,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kitsune_academie_sauvegarde_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data && typeof data.allLocalStorage === 'object' && data.allLocalStorage !== null) {
          const entries = data.allLocalStorage as Record<string, string>;
          const isMultiProfileBackup = typeof entries[PROFILES_KEY] === 'string';

          if (isMultiProfileBackup) {
            // Remplacer proprement tout le coffre-fort multi-profils
            const existingKeys: string[] = [];
            for (let i = 0; i < localStorage.length; i++) {
              const k = localStorage.key(i);
              if (k && k.startsWith('kitsune_')) existingKeys.push(k);
            }
            existingKeys.forEach((k) => localStorage.removeItem(k));
            Object.keys(entries).forEach((k) => {
              const val = entries[k];
              if (k.startsWith('kitsune_') && typeof val === 'string') {
                localStorage.setItem(k, val);
              }
            });
            await replaceDiskSnapshotNow();
          } else if (selectedProfileId) {
            // Rétrocompatibilité : import d'un ancien fichier mono-profil v1.1 dans le profil enfant sélectionné
            importLegacyEntriesIntoProfile(entries, selectedProfileId);
            await flushDiskSyncNow();
          } else {
            // Aucun profil existant : restaurer les clés brutes pour déclencher l'écran de migration
            Object.keys(entries).forEach((k) => {
              const val = entries[k];
              if (k.startsWith('kitsune_') && typeof val === 'string') {
                localStorage.setItem(k, val);
              }
            });
            await replaceDiskSnapshotNow();
          }
          setStatusMessage('Sauvegarde restaurée avec succès ! Rechargement en cours...');
          setTimeout(() => window.location.reload(), 1200);
        } else {
          alert('Fichier de sauvegarde non reconnu.');
        }
      } catch {
        alert('Erreur lors de la lecture du fichier JSON.');
      }
    };
    reader.readAsText(file);
  };

  // ÉCRAN DE VERROUILLAGE PAR CODE PIN (TACTILE 3x4 + CLAVIER PHYSIQUE)
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-2xl border-2 border-slate-100 flex flex-col items-center gap-5 animate-scale-up">
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800">Espace Parent</h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Code PIN à 4 chiffres (défaut :{' '}
              <span className="font-mono font-bold text-slate-700">1234</span>)
            </p>
          </div>

          {/* 4 pastilles visuelles */}
          <div className="flex items-center justify-center gap-4 py-1" aria-label={`Code PIN saisi : ${pinInput.length} sur 4 chiffres`}>
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < pinInput.length;
              return (
                <span
                  key={idx}
                  className={`w-5 h-5 rounded-full border-2 transition-all duration-150 ${
                    pinError
                      ? 'border-red-500 bg-red-100'
                      : filled
                      ? 'border-orange-500 bg-orange-500 scale-110 shadow-sm'
                      : 'border-slate-300 bg-slate-50'
                  }`}
                />
              );
            })}
          </div>

          {pinError && (
            <p className="text-xs text-red-600 text-center font-extrabold -mt-2">
              Code PIN incorrect. Réessaie !
            </p>
          )}

          {/* Pavé numérique tactile 3×4 (touches >= 52×52px) */}
          <div className="grid grid-cols-3 gap-2.5 w-full max-w-[240px]">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => appendPinDigit(digit)}
                className="min-w-[52px] min-h-[52px] rounded-2xl bg-slate-50 hover:bg-orange-50 active:scale-95 border-2 border-slate-200 hover:border-orange-400 text-slate-900 font-black text-xl shadow-sm transition-all flex items-center justify-center"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={backspacePin}
              disabled={pinInput.length === 0}
              className="min-w-[52px] min-h-[52px] rounded-2xl bg-slate-100 hover:bg-red-50 active:scale-95 border-2 border-slate-200 hover:border-red-300 text-slate-700 disabled:opacity-40 transition-all flex items-center justify-center"
              title="Effacer"
              aria-label="Effacer le dernier chiffre"
            >
              <Delete className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => appendPinDigit('0')}
              className="min-w-[52px] min-h-[52px] rounded-2xl bg-slate-50 hover:bg-orange-50 active:scale-95 border-2 border-slate-200 hover:border-orange-400 text-slate-900 font-black text-xl shadow-sm transition-all flex items-center justify-center"
            >
              0
            </button>

            <button
              type="button"
              onClick={() => validatePin(pinInput)}
              disabled={pinInput.length !== 4}
              className="min-w-[52px] min-h-[52px] rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-sm shadow-sm transition-all disabled:opacity-40 flex items-center justify-center"
            >
              OK
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] py-2.5 rounded-xl border-2 border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-colors"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: ParentTab;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
    hidden?: boolean;
  }> = [
    {
      id: 'stats',
      label: 'Statistiques & Suivi',
      icon: <BarChart3 className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'screen_time',
      label: "Temps d'écran",
      icon: <Monitor className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'weekly_words',
      label: 'Mots de la semaine',
      icon: <BookMarked className="w-4 h-4 flex-shrink-0" />,
      badge: weeklyWords.length,
      hidden: isCollegeLevel(currentLevel),
    },
    {
      id: 'lacunes',
      label: 'Révisions',
      icon: <AlertTriangle className="w-4 h-4 flex-shrink-0" />,
      badge: activeRemediations.length,
    },
    {
      id: 'referentiel',
      label: 'Référentiels',
      icon: <GraduationCap className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'settings',
      label: 'Réglages',
      icon: <Settings className="w-4 h-4 flex-shrink-0" />,
    },
  ];

  // TABLEAU DE BORD PARENT DÉVERROUILLÉ (MAX-W-5XL + SIDEBAR FIXE MD+ SANS SCROLL HORIZONTAL)
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-2.5 sm:p-5">
      <div className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-100 flex flex-col max-h-[90dvh] overflow-hidden">
        {/* EN-TÊTE */}
        <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30 flex-shrink-0">
              <Unlock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black leading-tight truncate">
                Espace Parents &amp; Supervision
              </h2>
              <p className="text-xs text-slate-400 hidden sm:block truncate">
                Temps d&apos;écran, mots de la semaine, suivi des progrès et réglages
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsParentTutorialOpen(true)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-100 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap"
            >
              🎓 Tutoriel
            </button>
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-slate-600 text-slate-100 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap"
            >
              ℹ️ À propos
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] text-slate-300 hover:text-white px-3.5 py-2 rounded-xl border border-slate-700 hover:bg-slate-700 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
            >
              Fermer ✕
            </button>
          </div>
        </div>

        {/* SÉLECTEUR DE PROFIL ENFANT EN HAUT DE L'ESPACE PARENTS */}
        {profiles.length > 0 && (
          <div className="px-4 sm:px-5 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mr-1">
              <Users className="w-3.5 h-3.5" />
              Enfant suivi :
            </span>
            {profiles.map((p) => {
              const isSelected = p.id === selectedProfileId;
              const initial = (p.firstName.trim()[0] || '?').toUpperCase();
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedProfileId(p.id)}
                  className={`min-h-[38px] pl-1.5 pr-3 py-1 rounded-full border-2 text-xs font-black flex items-center gap-2 transition-all ${
                    isSelected
                      ? 'bg-white border-orange-500 text-slate-900 shadow-sm ring-2 ring-orange-200'
                      : 'bg-white/70 border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-full text-white text-[11px] font-black flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: p.avatarColor }}
                  >
                    {initial}
                  </span>
                  <span>{p.firstName}</span>
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {LEVEL_CURRICULUM_META[p.level].shortBadge}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* NOTIFICATION D'ACTION */}
        {statusMessage && (
          <div className="bg-emerald-500 text-white text-sm font-bold px-4 py-2 text-center animate-fade-in flex items-center justify-center gap-2 shrink-0">
            <CheckCircle className="w-4 h-4" />
            {statusMessage}
          </div>
        )}

        {/* NAVIGATION COMPACTE MOBILE (< 768px : GRILLE 2x3 SANS SCROLL HORIZONTAL) */}
        <div className="md:hidden grid grid-cols-2 sm:grid-cols-3 gap-1.5 p-3 bg-slate-50 border-b border-slate-200 shrink-0">
          {navItems
            .filter((item) => !item.hidden)
            .map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-between gap-1.5 border transition-all ${
                    isActive
                      ? 'bg-orange-500 text-white border-orange-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
        </div>

        {/* CORPS PRINCIPAL : SIDEBAR GAUCHE FIXE (MD+) + PANNEAU CONTENU DÉFILABLE */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* BARRE LATÉRALE FIXE (w-56 shrink-0) SUR MD+ */}
          <aside className="hidden md:flex flex-col w-56 shrink-0 border-r border-slate-200 bg-slate-50/90 p-3 gap-1.5">
            {navItems
              .filter((item) => !item.hidden)
              .map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`min-h-[44px] w-full px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-between gap-2 text-left ${
                      isActive
                        ? 'bg-orange-500 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[11px] font-black px-2 py-0.5 rounded-full flex-shrink-0 ${
                          isActive ? 'bg-white/25 text-white' : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
          </aside>

          {/* CONTENU SELON ONGLET */}
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-w-0">
          {/* ========================================================= */}
          {/* ONGLET 1 : TEMPS D'ÉCRAN & JOURS D'ÉCRAN                  */}
          {/* ========================================================= */}
          {activeTab === 'screen_time' && (
            <div className="flex flex-col gap-6">
              {/* INTERRUPTEUR PRINCIPAL : OPTION FACULTATIVE PAR PROFIL ENFANT */}
              <div
                className={`p-5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  screenTimeEnabledInput
                    ? 'bg-blue-50/70 border-blue-300'
                    : 'bg-emerald-50/70 border-emerald-300'
                }`}
              >
                <div className="flex flex-col gap-1">
                  <h4 className="font-black text-slate-900 text-base flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <span>
                      Activer le contrat Temps d&apos;écran pour{' '}
                      {selectedProfile?.firstName || 'cet enfant'}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Option facultative d&apos;aide à l&apos;assiduité. Lorsqu&apos;elle est désactivée, l&apos;application fonctionne uniquement en mode <strong>Apprentissage &amp; Assiduité</strong> (étoiles ⭐ et suivi des progrès, sans calcul de minutes ni malus).
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={screenTimeEnabledInput}
                  onClick={handleToggleScreenTimeEnabled}
                  className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 self-start sm:self-center ${
                    screenTimeEnabledInput ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition duration-200 ${
                      screenTimeEnabledInput ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {!screenTimeEnabledInput && (
                <div className="p-4 bg-white border border-emerald-200 rounded-2xl text-xs text-emerald-900 font-semibold">
                  ⭐ Le contrat Temps d&apos;écran est actuellement <strong>désactivé</strong> pour{' '}
                  {selectedProfile?.firstName || 'cet enfant'}. Tous les badges et compteurs de temps d&apos;écran sont masqués de son interface. Activez l&apos;interrupteur ci-dessus à tout moment pour configurer des jours et une durée.
                </div>
              )}

              <div
                className={`flex flex-col gap-6 transition-opacity ${
                  screenTimeEnabledInput ? '' : 'opacity-45 pointer-events-none select-none'
                }`}
                aria-disabled={!screenTimeEnabledInput}
              >
              {/* CONFIGURATION DES JOURS ET DE LA DURÉE DE BASE */}
              <div className="p-5 bg-slate-50 border-2 border-blue-200 rounded-2xl flex flex-col gap-5">
                <div>
                  <h4 className="font-black text-slate-900 text-base flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    Paramètres des jours et de la durée de temps d&apos;écran
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Choisissez quels jours déclenchent le <strong>Mode Évaluation (Temps d&apos;écran)</strong> et la durée de référence accordée. Seule la <strong>1re série quotidienne officielle</strong> ajuste le compteur ; les séries supplémentaires et ciblées rapportent uniquement des étoiles.
                  </p>
                </div>

                {/* SÉLECTION DES JOURS DE LA SEMAINE */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold text-slate-700 uppercase">
                    1. Jours autorisés pour le temps d&apos;écran :
                  </span>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {WEEK_DAYS_ORDERED.map((d) => {
                      const isChecked = allowedDaysInput.includes(d.dayIndex);
                      return (
                        <button
                          key={d.dayIndex}
                          type="button"
                          onClick={() => toggleAllowedDay(d.dayIndex)}
                          className={`py-2.5 px-2 rounded-xl font-extrabold text-xs sm:text-sm border-2 transition-all flex flex-col items-center gap-0.5 ${
                            isChecked
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                              : 'bg-white text-slate-500 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <span>{d.shortLabel}</span>
                          <span className="text-[9px] font-semibold opacity-85">
                            {isChecked ? 'Écran ✓' : 'École'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* SÉLECTION DE LA DURÉE DE BASE */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold text-slate-700 uppercase">
                    2. Durée de base par séance d&apos;écran :
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {DURATION_PRESETS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setBaseMinutesInput(mins)}
                        className={`px-3.5 py-2 rounded-xl font-black text-xs sm:text-sm border-2 transition-all ${
                          baseMinutesInput === mins
                            ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                        }`}
                      >
                        {formatMinutes(mins)}
                      </button>
                    ))}

                    <div className="flex items-center gap-1.5 ml-auto">
                      <span className="text-xs font-bold text-slate-500">Personnalisé :</span>
                      <input
                        type="number"
                        min={10}
                        max={240}
                        value={baseMinutesInput}
                        onChange={(e) => setBaseMinutesInput(Number(e.target.value))}
                        className="w-20 px-3 py-1.5 rounded-xl border-2 border-slate-300 text-center font-black text-sm outline-none focus:border-orange-500"
                      />
                      <span className="text-xs font-bold text-slate-500">min</span>
                    </div>
                  </div>
                </div>

                {/* APERÇU AUTOMATIQUE DU BARÈME */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Base départ</span>
                    <span className="text-sm font-black text-slate-800">{formatMinutes(previewRules.baseMinutes)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Min / Max ({resolvedSessionCount} q.)</span>
                    <span className="text-sm font-black text-blue-700">
                      {formatMinutes(previewRules.minMinutes)} → {formatMinutes(previewRules.maxMinutes)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Bonne réponse</span>
                    <span className="text-sm font-black text-emerald-600">+{previewRules.bonusFirstTry} min</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Par erreur</span>
                    <span className={`text-sm font-black ${dysConfig.gentleScoring ? 'text-emerald-600' : 'text-amber-700'}`}>
                      {dysConfig.gentleScoring ? '0 min (mode doux)' : `${previewRules.penaltyError} min`}
                    </span>
                  </div>
                </div>

                {/* BOUTONS D'ENREGISTREMENT */}
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleSaveScreenTimeConfig(false)}
                    className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black px-5 py-2.5 rounded-xl text-sm shadow-sm transition-all"
                  >
                    Enregistrer ces paramètres
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveScreenTimeConfig(true)}
                    className="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-sm transition-all"
                  >
                    Enregistrer &amp; Appliquer au compteur d&apos;aujourd&apos;hui
                  </button>
                </div>
              </div>

              {/* COMPTEUR DU JOUR & HISTORIQUE EN 2 COLONNES SUR LG+ */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex flex-col justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-blue-950">Compteur de Temps d&apos;écran du jour</h4>
                    <p className="text-xs text-blue-700 mt-1">
                      Actuellement :{' '}
                      <span className="font-black text-lg">{formatMinutes(ps5State.minutes)}</span>{' '}
                      (Valeur exacte : {ps5State.minutes} min)
                    </p>
                  </div>
                  <button
                    onClick={handleResetScreenTime}
                    className="min-h-[44px] flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-md"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Réinitialiser à {formatMinutes(getScreenTimeConfig(selectedProfileId).baseMinutes)}
                  </button>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col gap-2">
                  <h5 className="font-bold text-sm text-slate-700">
                    Historique du jour ({ps5State.date}) :
                  </h5>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {ps5State.logs.map((log, idx) => (
                      <div
                        key={idx}
                        className="text-xs p-2 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <span className="text-slate-700 font-medium truncate">{log.reason}</span>
                        <span
                          className={`font-black whitespace-nowrap ${
                            log.deltaMinutes > 0
                              ? 'text-emerald-600'
                              : log.deltaMinutes < 0
                              ? 'text-red-500'
                              : 'text-slate-400'
                          }`}
                        >
                          {log.deltaMinutes > 0 ? `+${log.deltaMinutes} min` : `${log.deltaMinutes} min`} ({formatMinutes(log.currentTotal)})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* ONGLET 2 : MOTS DE LA SEMAINE (DICTÉE ÉCOLE)              */}
          {/* ========================================================= */}
          {activeTab === 'weekly_words' && (
            <div className="flex flex-col gap-6">
              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 flex flex-col gap-4">
                <div>
                  <h4 className="font-black text-indigo-950 text-base">
                    📝 Ajouter les mots de la semaine (Dictée de l&apos;école)
                  </h4>
                  <p className="text-xs text-indigo-700 mt-0.5">
                    L&apos;enfant s&apos;entraînera à écrire ces mots au clavier avec lecture vocale automatique et boutons pour faire répéter le mot, la phrase ou la consigne.
                  </p>
                </div>

                {/* AJOUT UNITAIRE AVEC PHRASE OPTIONNELLE */}
                <form onSubmit={handleAddSingleWord} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={singleWordInput}
                    onChange={(e) => setSingleWordInput(e.target.value)}
                    placeholder="Mot à apprendre (ex: aujourd'hui)"
                    className="sm:col-span-4 px-3.5 py-2.5 rounded-xl border border-indigo-300 bg-white text-sm font-bold outline-none focus:border-indigo-600"
                  />
                  <input
                    type="text"
                    value={singleSentenceInput}
                    onChange={(e) => setSingleSentenceInput(e.target.value)}
                    placeholder="Phrase de dictée optionnelle (ex: Aujourd'hui, il fait beau.)"
                    className="sm:col-span-6 px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-white text-sm outline-none focus:border-indigo-600"
                  />
                  <button
                    type="submit"
                    disabled={!singleWordInput.trim()}
                    className="sm:col-span-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black py-2.5 px-3 rounded-xl text-sm flex items-center justify-center gap-1 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter
                  </button>
                </form>

                {/* AJOUT RAPIDE EN LISTE */}
                <div className="pt-2 border-t border-indigo-200/70 flex flex-col gap-2">
                  <span className="text-xs font-bold text-indigo-900">
                    Ajout rapide de plusieurs mots d&apos;un coup (séparés par une virgule ou un par ligne) :
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <textarea
                      rows={2}
                      value={bulkWordsInput}
                      onChange={(e) => setBulkWordsInput(e.target.value)}
                      placeholder="Ex: autrefois, un château, merveilleux, soudain, à travers"
                      className="flex-1 px-3.5 py-2 rounded-xl border border-indigo-200 bg-white text-xs sm:text-sm outline-none focus:border-indigo-600"
                    />
                    <button
                      type="button"
                      disabled={!bulkWordsInput.trim()}
                      onClick={handleAddBulkWords}
                      className="bg-white hover:bg-indigo-100 text-indigo-800 border-2 border-indigo-300 disabled:opacity-50 font-extrabold px-4 py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap transition-colors"
                    >
                      Importer la liste
                    </button>
                  </div>
                </div>
              </div>

              {/* LISTE ACTUELLE DES MOTS DE LA SEMAINE */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h5 className="font-extrabold text-slate-800 text-sm">
                    Mots enregistrés pour cette semaine ({weeklyWords.length}) :
                  </h5>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const updated = addDuboisBuyseSampleToWeeklyWords(currentLevel, 8, selectedProfileId);
                        setWeeklyWords(updated);
                        void flushDiskSyncNow();
                        if (onConfigUpdated) onConfigUpdated();
                        showNotice(
                          isCollegeLevel(currentLevel)
                            ? `8 mots de vocabulaire Collège (${LEVEL_CURRICULUM_META[currentLevel].label}) ajoutés à la semaine !`
                            : `8 mots Dubois-Buyse (${currentLevel}) ajoutés à la semaine !`
                        );
                      }}
                      className="text-xs font-bold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-xl transition-colors"
                    >
                      {isCollegeLevel(currentLevel)
                        ? `+ Piocher 8 mots Collège (${LEVEL_CURRICULUM_META[currentLevel].label})`
                        : `+ Piocher 8 mots Dubois-Buyse (${currentLevel})`}
                    </button>
                    {weeklyWords.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAllWeeklyWords}
                        className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Nouvelle semaine (Tout vider)
                      </button>
                    )}
                  </div>
                </div>

                {weeklyWords.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-500 text-sm">
                    Aucun mot enregistré pour le moment. Ajoutez les mots du carnet d&apos;école ci-dessus !
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {weeklyWords.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-black text-slate-900 text-base truncate">
                            {item.word}
                          </div>
                          {item.sentence && (
                            <div className="text-xs text-slate-500 truncate">
                              « {item.sentence} »
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => speakText(item.word)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Écouter la prononciation"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteWeeklyWord(item.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Retirer ce mot"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* ONGLET 3 : STATISTIQUES & SUIVI                           */}
          {/* ========================================================= */}
          {activeTab === 'stats' && (
            selectedProfile ? (
              <ParentStatsView
                profile={selectedProfile}
                syncTick={remoteSyncTick}
                onLaunchTargetedSubject={(prof, cat, compCode) => {
                  if (onLaunchTargetedSubject) {
                    onLaunchTargetedSubject(prof, cat, compCode);
                  }
                }}
                onStartFirstSeries={(prof) => {
                  if (onStartFirstSeries) {
                    onStartFirstSeries(prof);
                  } else {
                    onClose();
                  }
                }}
                onOpenCm1Sheet={onOpenCm1Sheet}
              />
            ) : (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-600 text-sm">
                Créez d&apos;abord un profil enfant dans l&apos;onglet <strong>Réglages</strong> pour consulter ses statistiques de progression.
              </div>
            )
          )}

          {/* ========================================================= */}
          {/* ONGLET RÉFÉRENTIELS OFFICIELS & AUDIT DE COUVERTURE        */}
          {/* ========================================================= */}
          {activeTab === 'referentiel' && (
            <div className="flex flex-col gap-6">
              <div className="p-4 bg-indigo-50/70 border-2 border-indigo-200 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="font-black text-indigo-950 text-base flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-indigo-600" />
                    Couverture des Référentiels Officiels (CE1 → 3ème • DNB)
                  </h4>
                  <span className="text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300 px-3 py-1 rounded-full">
                    {ALL_QUESTIONS.length} questions statiques + générateurs procéduraux infinis
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Chaque question est rattachée à un attendu officiel : <strong>Éduscol / BO Éducation nationale</strong> (Cycles 2, 3 et 4),{' '}
                  <strong>MathALÉA / CoopMaths</strong>, <strong>CECRL (Pré-A1 à B1)</strong> et <strong>Échelle Dubois-Buyse</strong>. Cliquez sur un niveau ci-dessous pour inspecter le détail des compétences couvertes.
                </p>
              </div>

              {/* SYNTHÈSE DES 8 NIVEAUX */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ALL_LEVELS.map((lvl) => {
                  const count = ALL_QUESTIONS.filter((q) => q.level === lvl).length;
                  const comps = CURRICULUM_COMPETENCES.filter((c) => c.level === lvl);
                  const isSelected = referentielLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setReferentielLevel(lvl)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col gap-1 ${
                        isSelected
                          ? isCollegeLevel(lvl)
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-md'
                            : 'bg-orange-500 text-white border-orange-600 shadow-md'
                          : 'bg-white border-slate-200 hover:border-indigo-300 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-base">
                          {LEVEL_CURRICULUM_META[lvl].shortBadge}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {LEVEL_CURRICULUM_META[lvl].cycle.replace('_', ' ')}
                        </span>
                      </div>
                      <span className={`text-sm font-extrabold ${isSelected ? 'text-white' : 'text-indigo-700'}`}>
                        {count} questions
                      </span>
                      <span className={`text-[11px] ${isSelected ? 'text-white/85' : 'text-slate-500'}`}>
                        {comps.length} compétences BO + procédural
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* DÉTAIL DES COMPÉTENCES DU NIVEAU SÉLECTIONNÉ */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h5 className="font-black text-slate-900 text-sm">
                    Attendus officiels couverts — {LEVEL_CURRICULUM_META[referentielLevel].fullTitle}
                  </h5>
                  <span className="text-xs font-bold text-slate-500">
                    CECRL : {LEVEL_CURRICULUM_META[referentielLevel].cecrlTarget}
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {CURRICULUM_COMPETENCES.filter((c) => c.level === referentielLevel).map((comp) => {
                    const matchingCount = ALL_QUESTIONS.filter(
                      (q) => q.level === referentielLevel && resolveQuestionCompetence(q).code === comp.code
                    ).length;
                    const hasProcedural = [
                      'maths_multiplication',
                      'maths_calcul_mental',
                      'maths_grandeurs_mesures',
                      'maths_heure',
                      'conjugaison_present_general',
                      'conjugaison_imparfait',
                      'brevet_maths',
                      'brevet_sciences',
                      'brevet_francais',
                    ].includes(comp.category);

                    return (
                      <div
                        key={comp.code}
                        className="p-3.5 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-black bg-indigo-50 text-indigo-800 border border-indigo-200 px-2 py-0.5 rounded-md">
                              {comp.code}
                            </span>
                            <span className="text-xs font-extrabold text-slate-900">
                              {comp.domain}
                            </span>
                            {comp.externalCode && (
                              <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                                {comp.externalCode}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {comp.officialAttendu}
                          </p>
                          <span className="text-[11px] text-slate-400 mt-0.5 block">
                            Source : {comp.sourceRef}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs font-black bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl whitespace-nowrap">
                            {matchingCount} statiques
                          </span>
                          {hasProcedural && (
                            <span className="text-[11px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1.5 rounded-xl whitespace-nowrap">
                              + ∞ Procédural
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* ONGLET 4 : NOTIONS EN COURS DE RÉVISION                   */}
          {/* ========================================================= */}
          {activeTab === 'lacunes' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800">
                    Questions dans la file de répétition espacée
                  </h4>
                  <p className="text-xs text-slate-500">
                    Moteur Leitner calendaire (J+1 / J+3 / J+7 / J+21) : chaque réussite autonome fait progresser la notion jusqu&apos;à la consolidation définitive.
                  </p>
                </div>
                {activeRemediations.length > 0 && (
                  <button
                    onClick={handleClearAllLacunes}
                    className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl font-bold transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Vider la file
                  </button>
                )}
              </div>

              {activeRemediations.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                  <p className="font-bold text-slate-700">Aucune lacune active !</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Toutes les notions travaillées ont été validées du 1er coup.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {activeRemediations.map((q) => {
                    const srsKey = q.srsKey || q.id;
                    const itemData = rawSpacedQueue[srsKey];
                    return (
                      <div
                        key={srsKey}
                        className="p-4 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-4 shadow-sm"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold uppercase">
                              {q.level}
                            </span>
                            {itemData?.isProcedural && (
                              <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded font-bold">
                                Procédural (variante fraîche)
                              </span>
                            )}
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50/60 px-2 py-0.5 rounded">
                              Boîte {itemData?.box ?? 1}/4
                            </span>
                            {itemData?.nextReviewDate && (
                              <span className="text-xs text-slate-500">
                                Prochaine révision : {itemData.nextReviewDate}
                              </span>
                            )}
                            <span className="text-xs text-slate-400">
                              Échecs : {itemData?.failuresCount ?? 1}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-800">{q.prompt}</p>
                          <p className="text-xs text-slate-500 mt-1">💡 Règle : {q.explanation}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveLacune(srsKey)}
                          className="text-xs text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-slate-100 transition-colors"
                          title="Supprimer manuellement cette question de la file"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* ONGLET 5 : RÉGLAGES GÉNÉRAUX & SAUVEGARDE (GRILLE 2 COL)  */}
          {/* ========================================================= */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* AMÉNAGEMENTS & PROFIL DYS PAR ENFANT (PLEINE LARGEUR) */}
              <div className="lg:col-span-2 p-5 bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/50 rounded-2xl border-2 border-indigo-200 flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="font-black text-slate-900 text-base flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-indigo-600" />
                      <span>
                        Aménagements &amp; Profil Dys — {selectedProfile?.firstName || 'Enfant'}
                      </span>
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Choisissez un préset en 1 clic adapté aux besoins de votre enfant ou ajustez chaque réglage finement.
                    </p>
                  </div>
                  {dysConfig.preset === 'custom' && (
                    <span className="text-[11px] font-black uppercase tracking-wide bg-indigo-100 text-indigo-800 border border-indigo-300 px-2.5 py-1 rounded-full">
                      Personnalisé
                    </span>
                  )}
                </div>

                {/* 5 CARTES PRÉSETS EN 1 CLIC : STANDARD PLEINE LARGEUR + 4 CARTES DYS EN GRILLE 2×2 */}
                {(() => {
                  const standardCard = DYS_PRESET_CARDS.find((c) => c.id === 'standard');
                  const dysCards = DYS_PRESET_CARDS.filter((c) => c.id !== 'standard');
                  return (
                    <div className="flex flex-col gap-3">
                      {standardCard && (() => {
                        const isSelected = dysConfig.preset === standardCard.id;
                        const theme = DYS_CARD_STYLES[standardCard.id];
                        return (
                          <button
                            key={standardCard.id}
                            type="button"
                            onClick={() => handleApplyDysPreset(standardCard.id)}
                            className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col md:flex-row md:items-center justify-between gap-2.5 ${
                              isSelected ? theme.selectedCard : theme.unselectedCard
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-xl border flex items-center justify-center text-base shrink-0 ${
                                  isSelected ? theme.iconBadgeSelected : theme.iconBadgeUnselected
                                }`}
                              >
                                {standardCard.emoji}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-black text-sm">{standardCard.title}</span>
                                  {isSelected && (
                                    <span className="text-[10px] font-black uppercase bg-white/20 px-2 py-0.5 rounded-full">
                                      Actif
                                    </span>
                                  )}
                                </div>
                                <p
                                  className={`text-xs leading-snug ${
                                    isSelected ? theme.summarySelected : 'text-slate-600'
                                  }`}
                                >
                                  {standardCard.summary}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1 md:justify-end shrink-0">
                              {standardCard.highlights.map((h) => (
                                <span
                                  key={h}
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                    isSelected ? 'bg-white/15 text-white' : theme.pillUnselected
                                  }`}
                                >
                                  {h}
                                </span>
                              ))}
                            </div>
                          </button>
                        );
                      })()}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {dysCards.map((card) => {
                          const isSelected = dysConfig.preset === card.id;
                          const theme = DYS_CARD_STYLES[card.id];
                          return (
                            <button
                              key={card.id}
                              type="button"
                              onClick={() => handleApplyDysPreset(card.id)}
                              className={`p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between gap-2 ${
                                isSelected ? theme.selectedCard : theme.unselectedCard
                              }`}
                            >
                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-black text-sm flex items-center gap-2 min-w-0">
                                    <span
                                      className={`w-7 h-7 rounded-xl border flex items-center justify-center text-sm shrink-0 ${
                                        isSelected
                                          ? theme.iconBadgeSelected
                                          : theme.iconBadgeUnselected
                                      }`}
                                    >
                                      {card.emoji}
                                    </span>
                                    <span className="leading-tight">{card.title}</span>
                                  </span>
                                  {isSelected && (
                                    <span className="text-[10px] font-black uppercase bg-white/20 px-2 py-0.5 rounded-full shrink-0">
                                      Actif
                                    </span>
                                  )}
                                </div>
                                <p
                                  className={`text-xs leading-snug ${
                                    isSelected ? theme.summarySelected : 'text-slate-600'
                                  }`}
                                >
                                  {card.summary}
                                </p>
                              </div>
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {card.highlights.map((h) => (
                                  <span
                                    key={h}
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                      isSelected ? 'bg-white/15 text-white' : theme.pillUnselected
                                    }`}
                                  >
                                    {h}
                                  </span>
                                ))}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* ACCORDÉON PERSONNALISATION FINE */}
                <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setIsFineTuningOpen((prev) => !prev)}
                    aria-expanded={isFineTuningOpen}
                    className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition-colors"
                  >
                    <span className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-indigo-600" />
                      <span>Personnalisation fine</span>
                    </span>
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                      <span>{isFineTuningOpen ? 'Masquer' : 'Afficher les réglages'}</span>
                      {isFineTuningOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isFineTuningOpen && (
                    <div className="p-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50">
                      {/* 1. Lecture automatique des énoncés + délai */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-xs sm:text-sm text-slate-800">
                              Lecture automatique des énoncés
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Lit la consigne à voix haute automatiquement.
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={dysConfig.autoReadPrompt}
                            onClick={() =>
                              handleUpdateDysField({ autoReadPrompt: !dysConfig.autoReadPrompt })
                            }
                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              dysConfig.autoReadPrompt ? 'bg-indigo-600' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                                dysConfig.autoReadPrompt ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                        {dysConfig.autoReadPrompt && (
                          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100">
                            <span className="text-[11px] font-bold text-slate-500 mr-1">Délai :</span>
                            {([0, 1500, 3000] as AutoReadDelayMs[]).map((ms) => (
                              <button
                                key={ms}
                                type="button"
                                onClick={() => handleUpdateDysField({ autoReadDelayMs: ms })}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-colors ${
                                  dysConfig.autoReadDelayMs === ms
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                                }`}
                              >
                                {ms === 0 ? 'Immédiat' : `${ms / 1000} s`}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 2. Lecture des options QCM */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Bouton 🔊 sur chaque option QCM
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Permet d&apos;écouter chaque choix sans le sélectionner.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.readOptionsAloud}
                          onClick={() =>
                            handleUpdateDysField({ readOptionsAloud: !dysConfig.readOptionsAloud })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.readOptionsAloud ? 'bg-indigo-600' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.readOptionsAloud ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 3. Débit vocal (0.75 à 1.05) */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs sm:text-sm text-slate-800">
                            Vitesse de la voix :{' '}
                            <span className="text-indigo-700">{dysConfig.speechRate.toFixed(2)}×</span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              speakText(
                                'Bonjour ! Voici ma vitesse de lecture actuelle.',
                                undefined,
                                dysConfig.speechRate
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center gap-1"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            Tester
                          </button>
                        </div>
                        <input
                          type="range"
                          min={0.75}
                          max={1.05}
                          step={0.05}
                          value={dysConfig.speechRate}
                          onChange={(e) =>
                            handleUpdateDysField({ speechRate: parseFloat(e.target.value) })
                          }
                          className="w-full accent-indigo-600"
                        />
                        <div className="flex justify-between text-[10px] font-bold text-slate-400">
                          <span>Lent (0,75×)</span>
                          <span>Normal (0,95×)</span>
                          <span>Vif (1,05×)</span>
                        </div>
                      </div>

                      {/* 4. Confort de lecture (taille / espacement) */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex flex-col gap-2">
                        <div className="font-bold text-xs sm:text-sm text-slate-800">
                          Confort de lecture (taille &amp; espacements)
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { id: 'standard', label: 'Standard' },
                              { id: 'large', label: 'Grand' },
                              { id: 'xl', label: 'Très grand' },
                            ] as { id: ReadingComfortLevel; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleUpdateDysField({ readingComfort: opt.id })}
                              className={`py-1.5 px-2 rounded-lg text-xs font-extrabold border transition-colors ${
                                dysConfig.readingComfort === opt.id
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 5. Guide visuel horizontal */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Guide de lecture horizontal
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Surlignage discret sur les énoncés longs pour suivre les lignes.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.readingRuler}
                          onClick={() =>
                            handleUpdateDysField({ readingRuler: !dysConfig.readingRuler })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.readingRuler ? 'bg-indigo-600' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.readingRuler ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 6. Longueur de séance */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex flex-col gap-2">
                        <div className="font-bold text-xs sm:text-sm text-slate-800">
                          Longueur d&apos;une séance
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(['auto', 8, 10, 15, 20] as SessionLengthSetting[]).map((len) => (
                            <button
                              key={String(len)}
                              type="button"
                              onClick={() => handleUpdateDysField({ sessionLength: len })}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border transition-colors ${
                                dysConfig.sessionLength === len
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                              }`}
                            >
                              {len === 'auto'
                                ? `Auto (${resolveSessionLength(currentLevel, 'auto')} q.)`
                                : `${len} q.`}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 7. Mode Zen (animations apaisées) */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Mode Zen (animations réduites)
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Coupe confettis, rebonds et mouvements distrayants en séance.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.zenAnimations}
                          onClick={() =>
                            handleUpdateDysField({ zenAnimations: !dysConfig.zenAnimations })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.zenAnimations ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.zenAnimations ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 8. Barème bienveillant sans malus */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Barème bienveillant (0 malus)
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Si le temps d&apos;écran est actif : aucun retrait sur erreur, bonus d&apos;effort uniquement.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.gentleScoring}
                          onClick={() =>
                            handleUpdateDysField({ gentleScoring: !dysConfig.gentleScoring })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.gentleScoring ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.gentleScoring ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 9. Dictée tolérante aux accents */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Dictée tolérante aux accents
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Accepte une saisie juste sans les accents tout en affichant un rappel doux.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.dictationMode === 'accent_tolerant'}
                          onClick={() =>
                            handleUpdateDysField({
                              dictationMode:
                                dysConfig.dictationMode === 'accent_tolerant'
                                  ? 'strict'
                                  : 'accent_tolerant',
                            })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.dictationMode === 'accent_tolerant'
                              ? 'bg-indigo-600'
                              : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.dictationMode === 'accent_tolerant'
                                ? 'translate-x-5'
                                : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 10. Diff lettre-par-lettre en remédiation dictée */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Diff visuel lettre-par-lettre (dictée)
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Surligne les lettres justes et manquantes lors de la correction d&apos;une dictée.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.showDictationDiff}
                          onClick={() =>
                            handleUpdateDysField({
                              showDictationDiff: !dysConfig.showDictationDiff,
                            })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.showDictationDiff ? 'bg-indigo-600' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.showDictationDiff ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 11. Réduction du quota de dictées */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Alléger les dictées (max 1 / série)
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Plafonne à 1 dictée par série mixte primaire au lieu de 3.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.reduceDictationQuota}
                          onClick={() =>
                            handleUpdateDysField({
                              reduceDictationQuota: !dysConfig.reduceDictationQuota,
                            })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.reduceDictationQuota ? 'bg-indigo-600' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.reduceDictationQuota ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 12. Frise historique verticale */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Frise historique verticale
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Empile les périodes en 1 colonne sans défilement horizontal.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.verticalTimeline}
                          onClick={() =>
                            handleUpdateDysField({
                              verticalTimeline: !dysConfig.verticalTimeline,
                            })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.verticalTimeline ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.verticalTimeline ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 13. Réduction des distracteurs QCM (3 choix au lieu de 4) */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            QCM allégés (3 choix au lieu de 4)
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Réduit la charge visuelle en masquant 1 distracteur (hors Brevet Blanc).
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.reducedDistractors}
                          onClick={() =>
                            handleUpdateDysField({
                              reducedDistractors: !dysConfig.reducedDistractors,
                            })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.reducedDistractors ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.reducedDistractors ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 14. Questions Défi Passerelle (niveau N+1) */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Défis Passerelle (niveau N+1)
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Propose 1 à 2 questions du niveau supérieur (0 malus, +2 ⭐) quand l&apos;élève est très à l&apos;aise (CE1 à 4ème).
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.enableBridgeChallenges}
                          onClick={() =>
                            handleUpdateDysField({
                              enableBridgeChallenges: !dysConfig.enableBridgeChallenges,
                            })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.enableBridgeChallenges ? 'bg-indigo-600' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.enableBridgeChallenges ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 15. Boîte à outils Dyscalculie non pénalisée */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Boîte à outils Maths / Dyscalculie 🧮
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Table de Pythagore, droite numérique et tableau C/D/U accessibles en maths sans aucun malus (hors Brevet Blanc).
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.mathToolboxEnabled}
                          onClick={() =>
                            handleUpdateDysField({
                              mathToolboxEnabled: !dysConfig.mathToolboxEnabled,
                            })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.mathToolboxEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.mathToolboxEnabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* 16. Mode Défi Chrono opt-in et bienveillant */}
                      <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-slate-800">
                            Autoriser le mode Défi Chrono (élèves rapides) ⚡
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Reste strictement facultatif côté élève et non punitif : à 0 s, la question continue normalement et seul le bonus +1 ⭐ ⚡ n&apos;est plus attribué (toujours désactivé dans les présets Dys et en Brevet Blanc).
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={dysConfig.allowChronoMode}
                          onClick={() =>
                            handleUpdateDysField({
                              allowChronoMode: !dysConfig.allowChronoMode,
                            })
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            dysConfig.allowChronoMode ? 'bg-amber-500' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                              dysConfig.allowChronoMode ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* SÉLECTEUR DE PALIER DE DIFFICULTÉ PROCÉDURAL (STANDARD / DÉFI / EXPERT) */}
                <div className="p-4 bg-white rounded-xl border border-indigo-200 flex flex-col gap-3">
                  <div>
                    <div className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                      <span>🎯 Palier de difficulté procédural</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Choisissez le niveau d&apos;exigence des exercices de maths et sciences générés pour{' '}
                      <strong>{selectedProfile?.firstName || 'cet enfant'}</strong> (hors Brevet Blanc).
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          id: 'standard',
                          title: '✨ Standard',
                          desc: 'QCM classiques à 4 choix et exercices guidés.',
                          activeClass: 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-200',
                        },
                        {
                          id: 'challenge',
                          title: '⚡ Défi',
                          desc: 'Saisie directe au clavier/pavé numérique sans QCM sur les calculs.',
                          activeClass: 'bg-amber-600 text-white border-amber-600 ring-2 ring-amber-200',
                        },
                        {
                          id: 'expert',
                          title: '🔥 Expert',
                          desc: 'Saisie directe + problèmes procéduraux à 2 étapes adaptés au cycle.',
                          activeClass: 'bg-rose-600 text-white border-rose-600 ring-2 ring-rose-200',
                        },
                      ] as { id: DifficultyTier; title: string; desc: string; activeClass: string }[]
                    ).map((tier) => {
                      const isSelected = dysConfig.difficultyTier === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => {
                            handleUpdateDysField({ difficultyTier: tier.id });
                            showNotice(
                              `Palier « ${tier.title} » activé pour ${selectedProfile?.firstName || 'cet enfant'} !`
                            );
                          }}
                          className={`p-3 rounded-xl border-2 text-left transition-all flex flex-col gap-1 ${
                            isSelected
                              ? `${tier.activeClass} shadow-md`
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-black text-xs sm:text-sm">{tier.title}</span>
                            {isSelected && (
                              <span className="text-[10px] font-black uppercase bg-white/20 px-2 py-0.5 rounded-full">
                                Actif
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-[11px] leading-snug ${
                              isSelected ? 'text-white/90' : 'text-slate-500'
                            }`}
                          >
                            {tier.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SÉLECTEUR DE MODE ENTRAÎNEMENT VS ÉVALUATION (PLEINE LARGEUR) */}
              <div className="lg:col-span-2 p-4 bg-slate-50 rounded-2xl border-2 border-indigo-200 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-600" />
                  <h4 className="font-bold text-slate-800 text-sm">
                    Mode actif de l&apos;application (Simulation &amp; Tests)
                  </h4>
                </div>
                <p className="text-xs text-slate-500">
                  {screenTimeEnabledInput
                    ? `En mode Automatique, l'application active le Mode Évaluation (Temps d'écran) les jours configurés (${formatAllowedDaysLabel(allowedDaysInput)}).`
                    : `Le contrat Temps d'écran est désactivé pour ${selectedProfile?.firstName || 'cet enfant'} : l'application reste en mode Apprentissage & Assiduité.`}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <button
                    onClick={() => handleForcedModeSwitch('auto')}
                    className={`min-h-[48px] py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all border-2 flex flex-col items-center justify-center gap-0.5 ${
                      forcedMode === 'auto'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-200'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-300'
                    }`}
                  >
                    <span>🔄 Automatique</span>
                    <span className="text-[10px] opacity-80">Selon vos jours d&apos;écran</span>
                  </button>
                  <button
                    onClick={() => handleForcedModeSwitch('training')}
                    className={`min-h-[48px] py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all border-2 flex flex-col items-center justify-center gap-0.5 ${
                      forcedMode === 'training'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-200'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-300'
                    }`}
                  >
                    <span>📚 Forcer Entraînement</span>
                    <span className="text-[10px] opacity-80">Comme à l&apos;école (Étoiles)</span>
                  </button>
                  <button
                    onClick={() => handleForcedModeSwitch('evaluation')}
                    className={`min-h-[48px] py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all border-2 flex flex-col items-center justify-center gap-0.5 ${
                      forcedMode === 'evaluation'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-md ring-2 ring-amber-200'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-amber-300'
                    }`}
                  >
                    <span>🖥️ Forcer Évaluation</span>
                    <span className="text-[10px] opacity-80">Défi Temps d&apos;écran</span>
                  </button>
                </div>
              </div>

              {/* GESTION DES PROFILS ENFANTS (PLEINE LARGEUR) */}
              <div className="lg:col-span-2 p-4 bg-slate-50 rounded-2xl border-2 border-orange-200 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-orange-600" />
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">
                        Gestion des profils enfants (Prénom &amp; Classe)
                      </h4>
                      <p className="text-xs text-slate-500">
                        La classe de chaque enfant se règle ici pour éviter qu&apos;il ne contourne son niveau.
                      </p>
                    </div>
                  </div>
                </div>

                {/* LISTE DES PROFILS EXISTANTS */}
                {profiles.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {profiles.map((p) => {
                      const isEditing = editingProfileId === p.id;
                      const initial = (p.firstName.trim()[0] || '?').toUpperCase();
                      return (
                        <div
                          key={p.id}
                          className="p-3 bg-white rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2.5"
                        >
                          {isEditing ? (
                            <div className="flex flex-wrap items-center gap-2 flex-1">
                              <input
                                type="text"
                                maxLength={28}
                                value={editProfileName}
                                onChange={(e) => setEditProfileName(e.target.value)}
                                className="min-h-[40px] px-3 py-1.5 rounded-lg border-2 border-orange-400 text-sm font-bold text-slate-900 outline-none flex-1 min-w-[140px]"
                              />
                              <select
                                value={editProfileLevel}
                                onChange={(e) => setEditProfileLevel(e.target.value as Level)}
                                className="min-h-[40px] px-3 py-1.5 rounded-lg border-2 border-slate-300 bg-white text-sm font-bold text-slate-800 outline-none focus:border-orange-500"
                              >
                                {ALL_LEVELS.map((lvl) => (
                                  <option key={lvl} value={lvl}>
                                    {LEVEL_CURRICULUM_META[lvl].shortBadge}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => handleSaveEditProfile(p.id)}
                                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1"
                              >
                                <Check className="w-4 h-4" />
                                Valider
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProfileId(null)}
                                className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 text-xs font-bold"
                                aria-label="Annuler la modification"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className="w-9 h-9 rounded-full text-white text-sm font-black flex items-center justify-center flex-shrink-0"
                                  style={{ backgroundColor: p.avatarColor }}
                                >
                                  {initial}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-black text-slate-900 text-sm truncate">
                                    {p.firstName}
                                  </div>
                                  <div className="text-xs text-slate-500 font-semibold">
                                    Classe : {LEVEL_CURRICULUM_META[p.level].shortBadge}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditProfile(p)}
                                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 hover:border-orange-300 text-slate-700 hover:text-orange-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  Modifier
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteChildProfile(p)}
                                  className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-red-300 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                  title="Supprimer ce profil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* AJOUTER UN ENFANT */}
                <form
                  onSubmit={handleCreateChildProfile}
                  className="pt-2 border-t border-orange-200/70 flex flex-wrap items-center gap-2"
                >
                  <input
                    type="text"
                    maxLength={28}
                    value={newChildName}
                    onChange={(e) => setNewChildName(e.target.value)}
                    placeholder="Prénom du nouvel enfant"
                    className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 outline-none focus:border-orange-500 flex-1 min-w-[160px]"
                  />
                  <select
                    value={newChildLevel}
                    onChange={(e) => setNewChildLevel(e.target.value as Level)}
                    className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-800 outline-none focus:border-orange-500"
                  >
                    {ALL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {LEVEL_CURRICULUM_META[lvl].shortBadge}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={!newChildName.trim()}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-45 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    Ajouter
                  </button>
                </form>
              </div>

              {/* CHOIX DE LA VOIX FRANÇAISE (TTS) */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col gap-3">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-orange-500" />
                    Voix de synthèse vocale (fr-FR)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Les voix « Natural / Online » et « Google » offrent le rendu le plus fluide.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedVoice}
                    onChange={(e) => handleVoiceChange(e.target.value)}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-orange-500"
                  >
                    <option value="">✨ Automatique (Meilleure voix neurale)</option>
                    {voices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      speakText('Bonjour ! Je suis Kitsune et je vais lire tes dictées avec une voix claire et naturelle.')
                    }
                    className="min-h-[44px] bg-orange-500 hover:bg-orange-600 text-white font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    Tester
                  </button>
                </div>
              </div>

              {/* GESTION RATTRAPAGE FIN DE SESSION */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">
                    Rattrapage de fin de session
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Statut du jour : {ps5State.postGameCatchupAttempted ? 'Déjà tenté' : 'Disponible si éligible'}{' '}
                    (Bonus : +{ps5State.postGameBonusMinutes || 0} min)
                  </p>
                </div>
                <button
                  onClick={handleResetPostGameCatchup}
                  className="min-h-[44px] self-start bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-700 font-bold px-3.5 py-2 rounded-xl text-xs transition-all shadow-sm flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Réinitialiser le droit au rattrapage
                </button>
              </div>

              {/* MODIFICATION DU PIN */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col gap-3">
                <h4 className="font-bold text-slate-800 text-sm">Modifier le code PIN Parent</h4>
                <form onSubmit={handleChangePin} className="flex gap-2.5">
                  <input
                    type="password"
                    maxLength={4}
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 chiffres"
                    className="w-36 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono text-center tracking-widest text-base outline-none focus:border-orange-500"
                  />
                  <button
                    type="submit"
                    disabled={newPinInput.length !== 4}
                    className="min-h-[44px] bg-slate-800 hover:bg-slate-900 text-white font-bold px-4 py-2 rounded-xl text-sm transition-colors disabled:opacity-50"
                  >
                    Enregistrer
                  </button>
                </form>
              </div>

              {/* EXPORT ET IMPORT JSON + BADGE SAUVEGARDE DISQUE AUTOMATIQUE */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="font-bold text-slate-800 text-sm">Sauvegarde &amp; Restauration (JSON)</h4>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                      diskSyncState.status === 'synced'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : diskSyncState.status === 'saving'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : diskSyncState.status === 'error'
                        ? 'bg-red-50 text-red-800 border-red-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                    title={
                      diskSyncState.lastSyncedAt
                        ? `Dernière synchro disque : ${new Date(diskSyncState.lastSyncedAt).toLocaleString('fr-FR')}`
                        : 'État de la sauvegarde automatique sur disque'
                    }
                  >
                    <HardDrive className="w-3.5 h-3.5" />
                    {diskSyncState.status === 'synced' &&
                      (diskSyncState.lastSyncedAt
                        ? `Disque synchronisé (${new Date(diskSyncState.lastSyncedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })})`
                        : 'Disque prêt')}
                    {diskSyncState.status === 'saving' && 'Sauvegarde disque...'}
                    {diskSyncState.status === 'browser-only' && 'Navigateur seul'}
                    {diskSyncState.status === 'error' && 'Erreur synchro disque'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Exporte tous les profils enfants et leurs données (compatible aussi avec l&apos;import d&apos;un ancien fichier mono-profil).
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={handleExportData}
                    className="min-h-[44px] flex items-center gap-2 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-700 font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-all shadow-sm"
                  >
                    <Download className="w-4 h-4 text-slate-500" />
                    Exporter tout
                  </button>

                  <label className="min-h-[44px] flex items-center gap-2 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-700 font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-all shadow-sm cursor-pointer">
                    <Upload className="w-4 h-4 text-slate-500" />
                    Importer JSON
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportData}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>

      {isParentTutorialOpen && (
        <TutorialModal
          mode="parent"
          zenAnimations={dysConfig.zenAnimations}
          onClose={handleCloseParentTutorial}
        />
      )}

      {isAboutOpen && (
        <AboutModal
          zenAnimations={dysConfig.zenAnimations}
          onClose={() => setIsAboutOpen(false)}
        />
      )}
    </div>
  );
};
