import React, { useState, useEffect } from 'react';
import { Level, MultiplicationChallengeMode } from '../types';
import {
  PRIMARY_TABLES_CURRICULUM,
  TABLE_MEMORY_TIPS,
  getPairMnemonic,
  isPrimaryLevel,
} from '../utils/multiplicationWorkshop';
import { speakText, speakSequence, stopSpeech } from '../utils/speech';
import { FoxMascot } from './FoxMascot';
import {
  ArrowLeft,
  Play,
  Volume2,
  Eye,
  EyeOff,
  Sparkles,
  Grid,
  BookOpen,
  Gamepad2,
  CheckCircle2,
} from 'lucide-react';

interface MultiplicationSpecialHubProps {
  level: Level;
  onStartTraining: (
    selectedTables: number[],
    questionCount: number,
    focusMode: MultiplicationChallengeMode | 'all'
  ) => void;
  onBack: () => void;
}

type HubTab = 'practice' | 'memo' | 'pythagoras';

const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

const EXERCISE_MODES_META: {
  id: MultiplicationChallengeMode | 'all';
  icon: string;
  title: string;
  desc: string;
}[] = [
  {
    id: 'all',
    icon: '🎲',
    title: 'Parcours Varié Complet (Recommandé)',
    desc: 'Alterne les 6 jeux interactifs pour ancrer les tables dans ta mémoire visuelle et auditive !',
  },
  {
    id: 'visual_array',
    icon: '🍫',
    title: 'Quadrillages Visuels',
    desc: 'Visualise les rangées et colonnes d’étoiles pour comprendre le sens des tables.',
  },
  {
    id: 'keypad_direct',
    icon: '⌨️',
    title: 'Défi Mémoire au Pavé',
    desc: 'Tape directement la réponse sans QCM pour muscler ton rappel mémoire pur.',
  },
  {
    id: 'missing_factor',
    icon: '🧩',
    title: 'Multiplications à Trous',
    desc: 'Retrouve le nombre mystère (ex : 6 × ? = 42) pour maîtriser l’envers des tables.',
  },
  {
    id: 'match_pairs',
    icon: '🔗',
    title: 'Mémo-Paires (4 associations)',
    desc: 'Relie 4 calculs à leurs 4 résultats sans confondre les nombres proches.',
  },
  {
    id: 'skip_counting',
    icon: '🐾',
    title: 'Chemin des Multiples',
    desc: 'Avance de n en n et complète les étapes cachées de la table.',
  },
  {
    id: 'target_expressions',
    icon: '🎯',
    title: 'Chasse au Résultat Cible',
    desc: 'Trouve toutes les façons de fabriquer un même produit (ex : 24 = 3×8 et 4×6).',
  },
];

export const MultiplicationSpecialHub: React.FC<MultiplicationSpecialHubProps> = ({
  level,
  onStartTraining,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('practice');
  const [selectedTables, setSelectedTables] = useState<number[]>(() =>
    isPrimaryLevel(level) ? PRIMARY_TABLES_CURRICULUM[level].recommendedTables : [2, 3, 4, 5]
  );
  const [focusMode, setFocusMode] = useState<MultiplicationChallengeMode | 'all'>('all');
  const [questionCount, setQuestionCount] = useState<number>(12);

  // Onglet Fiches Mémo & Cache-Cache
  const [memoTable, setMemoTable] = useState<number>(level === 'CE1' ? 2 : 7);
  const [hideAnswers, setHideAnswers] = useState<boolean>(false);
  const [revealedMultipliers, setRevealedMultipliers] = useState<number[]>([]);

  // Onglet Table de Pythagore
  const [selectedCell, setSelectedCell] = useState<{ a: number; b: number }>({ a: 6, b: 7 });

  // Mettre à jour la sélection par défaut quand l'enfant change de classe primaire (CE1 -> CM2)
  useEffect(() => {
    if (isPrimaryLevel(level)) {
      setSelectedTables(PRIMARY_TABLES_CURRICULUM[level].recommendedTables);
    }
  }, [level]);

  // Sécurité : section exclusivement réservée aux classes primaires
  if (!isPrimaryLevel(level)) {
    return null;
  }

  const curriculum = PRIMARY_TABLES_CURRICULUM[level];

  const toggleTable = (t: number) => {
    setSelectedTables((prev) => {
      if (prev.includes(t)) {
        // Garder au moins 1 table sélectionnée
        return prev.length > 1 ? prev.filter((x) => x !== t) : prev;
      }
      return [...prev, t].sort((a, b) => a - b);
    });
  };

  const selectSingleTable = (t: number) => {
    setSelectedTables([t]);
  };

  const handleReciteFullTable = (t: number) => {
    stopSpeech();
    const tip = TABLE_MEMORY_TIPS[t];
    const lines = Array.from({ length: 10 }, (_, idx) => {
      const m = idx + 1;
      return `${t} fois ${m}, ${t * m}`;
    });
    speakSequence([`Table de ${t}. ${tip?.rhymeOrSecret || ''}`, ...lines]);
  };

  const toggleRevealLine = (m: number) => {
    const product = memoTable * m;
    speakText(`${memoTable} fois ${m} font ${product}`);
    setRevealedMultipliers((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    );
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* BARRE HAUTE & RETOUR */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-700 font-extrabold text-sm px-4 py-2.5 rounded-2xl shadow-sm flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l’accueil</span>
        </button>

        <div className="inline-flex items-center gap-2 bg-amber-100 border border-amber-300 text-amber-950 text-xs font-black uppercase px-3.5 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4 text-orange-600" />
          <span>Section Spéciale Classes Primaires • {curriculum.label}</span>
        </div>
      </div>

      {/* BANNIÈRE HERO DU DOJO DES TABLES */}
      <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex flex-col gap-2 text-center lg:text-left">
          <h2 className="text-2xl sm:text-3xl font-black leading-tight">
            ✖️ Dojo des Tables de Multiplication ({level})
          </h2>
          <p className="text-sm sm:text-base text-amber-50 max-w-2xl font-medium">
            {curriculum.description} Entraîne-toi librement sans stress (zéro malus sur ton temps
            d’écran, +1 étoile par réussite) avec 6 jeux variés conçus pour mémoriser durablement !
          </p>
        </div>

        <div className="flex-shrink-0 bg-white/15 backdrop-blur-sm rounded-3xl p-3">
          <FoxMascot
            level={level}
            mood="happy"
            size="sm"
            showSpeechBubble={false}
          />
        </div>
      </div>

      {/* NAVIGATION PAR ONGLETS PÉDAGOGIQUES */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('practice')}
          className={`p-4 rounded-2xl font-black text-sm sm:text-base border-2 flex items-center justify-center gap-2.5 transition-all ${
            activeTab === 'practice'
              ? 'bg-orange-500 border-orange-600 text-white shadow-md'
              : 'bg-white hover:bg-orange-50 border-slate-200 text-slate-700'
          }`}
        >
          <Gamepad2 className="w-5 h-5" />
          <span>1. Jeux & Exercices Variés</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('memo')}
          className={`p-4 rounded-2xl font-black text-sm sm:text-base border-2 flex items-center justify-center gap-2.5 transition-all ${
            activeTab === 'memo'
              ? 'bg-indigo-600 border-indigo-700 text-white shadow-md'
              : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-700'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span>2. Fiches Mémo & Cache-Cache</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pythagoras')}
          className={`p-4 rounded-2xl font-black text-sm sm:text-base border-2 flex items-center justify-center gap-2.5 transition-all ${
            activeTab === 'pythagoras'
              ? 'bg-emerald-600 border-emerald-700 text-white shadow-md'
              : 'bg-white hover:bg-emerald-50 border-slate-200 text-slate-700'
          }`}
        >
          <Grid className="w-5 h-5" />
          <span>3. Table de Pythagore</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* ONGLET 1 : S'ENTRAÎNER AVEC LES 6 EXERCICES VARIÉS        */}
      {/* ========================================================= */}
      {activeTab === 'practice' && (
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col gap-7">
          {/* ÉTAPE A : CHOIX DES TABLES */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                1. Choisis la ou les tables à travailler :
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTables(curriculum.recommendedTables)}
                  className="text-xs font-extrabold bg-amber-100 hover:bg-amber-200 text-amber-900 px-3 py-1.5 rounded-xl transition-colors"
                >
                  Programme {level} ({curriculum.recommendedTables.join(', ')})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTables([2, 5, 10])}
                  className="text-xs font-extrabold bg-emerald-100 hover:bg-emerald-200 text-emerald-900 px-3 py-1.5 rounded-xl transition-colors"
                >
                  Tables repères (2, 5, 10)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTables([6, 7, 8, 9])}
                  className="text-xs font-extrabold bg-purple-100 hover:bg-purple-200 text-purple-900 px-3 py-1.5 rounded-xl transition-colors"
                >
                  Tables costaudes (6, 7, 8, 9)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTables(ALL_TABLES)}
                  className="text-xs font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-xl transition-colors"
                >
                  Toutes (2 à 10)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-9 gap-2.5 pt-1">
              {ALL_TABLES.map((t) => {
                const isSelected = selectedTables.includes(t);
                const isRecommended = curriculum.recommendedTables.includes(t);
                return (
                  <div key={t} className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => toggleTable(t)}
                      className={`py-3.5 px-2 rounded-2xl font-black text-lg border-2 transition-all active:scale-95 flex flex-col items-center justify-center relative ${
                        isSelected
                          ? 'bg-orange-500 border-orange-600 text-white shadow-md'
                          : 'bg-slate-50 hover:bg-orange-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span>× {t}</span>
                      <span
                        className={`text-[10px] font-bold ${
                          isSelected ? 'text-orange-100' : 'text-slate-400'
                        }`}
                      >
                        Table de {t}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectSingleTable(t)}
                      className="text-[10px] font-bold text-slate-500 hover:text-orange-600 underline text-center"
                      title={`S'entraîner uniquement sur la table de ${t}`}
                    >
                      {isRecommended ? 'Seule ★' : 'Seule'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ÉTAPE B : CHOIX DU TYPE D'EXERCICE */}
          <div className="flex flex-col gap-3">
            <h3 className="text-lg sm:text-xl font-black text-slate-900">
              2. Choisis ton mode d’entraînement :
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {EXERCISE_MODES_META.map((m) => {
                const active = focusMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setFocusMode(m.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-3.5 ${
                      active
                        ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-200'
                        : 'bg-slate-50/70 hover:bg-slate-50 border-slate-200'
                    } ${m.id === 'all' ? 'md:col-span-2' : ''}`}
                  >
                    <span className="text-3xl bg-white p-2 rounded-xl shadow-sm">{m.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-slate-900 text-sm sm:text-base">
                          {m.title}
                        </span>
                        {active && <CheckCircle2 className="w-5 h-5 text-orange-600 flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{m.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ÉTAPE C : NOMBRE D'EXERCICES & LANCEMENT */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-slate-600">Durée de la séance :</span>
              {[10, 12, 20].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`px-3.5 py-2 rounded-xl font-black text-sm border-2 transition-all ${
                    questionCount === cnt
                      ? 'bg-indigo-600 border-indigo-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cnt} exos
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onStartTraining(selectedTables, questionCount, focusMode)}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-lg px-8 py-4 rounded-2xl shadow-lg flex items-center justify-center gap-3 transition-all"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                Lancer l’entraînement (
                {selectedTables.length === 1
                  ? `Table de ${selectedTables[0]}`
                  : `${selectedTables.length} tables`}
                )
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ONGLET 2 : FICHES MÉMO, ASTUCES & AUTO-TEST CACHE-CACHE   */}
      {/* ========================================================= */}
      {activeTab === 'memo' && (
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          {/* Sélecteur de table à réviser */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {ALL_TABLES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setMemoTable(t);
                    setRevealedMultipliers([]);
                  }}
                  className={`px-4 py-2.5 rounded-2xl font-black text-base border-2 transition-all ${
                    memoTable === t
                      ? 'bg-indigo-600 border-indigo-700 text-white shadow-md'
                      : 'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-700'
                  }`}
                >
                  Table de {t}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleReciteFullTable(memoTable)}
                className="bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-colors"
              >
                <Volume2 className="w-4 h-4 text-amber-700" />
                <span>Écouter toute la table</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHideAnswers((h) => !h);
                  setRevealedMultipliers([]);
                }}
                className={`font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-2xl border-2 flex items-center gap-2 transition-all ${
                  hideAnswers
                    ? 'bg-purple-600 border-purple-700 text-white shadow-sm'
                    : 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-900'
                }`}
              >
                {hideAnswers ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span>{hideAnswers ? 'Tout afficher' : 'Mode Cache-Cache (Auto-test)'}</span>
              </button>
            </div>
          </div>

          {/* Encadré Astuce Magique de Kitsune */}
          {TABLE_MEMORY_TIPS[memoTable] && (
            <div
              className={`p-5 rounded-2xl border-2 ${TABLE_MEMORY_TIPS[memoTable].accentBg} flex flex-col gap-1.5`}
            >
              <div className="flex items-center justify-between">
                <h4 className={`font-black text-lg ${TABLE_MEMORY_TIPS[memoTable].accentText}`}>
                  🦊 {TABLE_MEMORY_TIPS[memoTable].title}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      `${TABLE_MEMORY_TIPS[memoTable].title}. ${TABLE_MEMORY_TIPS[memoTable].tip} ${TABLE_MEMORY_TIPS[memoTable].rhymeOrSecret}`
                    )
                  }
                  className="text-xs font-bold bg-white/80 hover:bg-white px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Écouter l’astuce</span>
                </button>
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {TABLE_MEMORY_TIPS[memoTable].tip}
              </p>
              <p className="text-xs sm:text-sm font-black text-slate-900 mt-1">
                💡 {TABLE_MEMORY_TIPS[memoTable].rhymeOrSecret}
              </p>
            </div>
          )}

          {hideAnswers && (
            <div className="text-xs sm:text-sm font-extrabold text-purple-800 bg-purple-50 border border-purple-200 px-4 py-2.5 rounded-xl text-center">
              🙈 Mode Cache-Cache activé : récite le résultat dans ta tête, puis clique sur la carte pour vérifier et l’entendre !
            </div>
          )}

          {/* Les 10 lignes de la table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: 10 }, (_, idx) => {
              const m = idx + 1;
              const prod = memoTable * m;
              const isHidden = hideAnswers && !revealedMultipliers.includes(m);

              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleRevealLine(m)}
                  className="bg-slate-50 hover:bg-indigo-50/70 border-2 border-slate-200 hover:border-indigo-300 p-4 rounded-2xl flex items-center justify-between transition-all active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3 text-xl sm:text-2xl font-black text-slate-800">
                    <span className="text-indigo-600">{memoTable}</span>
                    <span className="text-slate-400">×</span>
                    <span>{m}</span>
                    <span className="text-slate-400">=</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isHidden ? (
                      <span className="bg-purple-600 text-white font-black text-sm px-4 py-1.5 rounded-xl shadow-sm">
                        Cliquer pour voir ?
                      </span>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-black text-2xl px-4 py-1 rounded-xl min-w-[64px] text-center">
                        {prod}
                      </span>
                    )}
                    <Volume2 className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => onStartTraining([memoTable], 10, 'all')}
              className="bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-base px-6 py-3.5 rounded-2xl shadow-md flex items-center gap-2 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>M’entraîner maintenant sur la table de {memoTable} !</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ONGLET 3 : TABLE DE PYTHAGORE INTERACTIVE (COMMUTATIVITÉ) */}
      {/* ========================================================= */}
      {activeTab === 'pythagoras' && (
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                Table de Pythagore interactive (1 à 10)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Clique sur n’importe quelle case : sa case jumelle s’allume aussi pour te montrer que{' '}
                <strong>a × b = b × a</strong> !
              </p>
            </div>
          </div>

          {/* Encadré du produit sélectionné */}
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 border-2 border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col gap-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-3">
                <span className="text-2xl sm:text-3xl font-black text-emerald-950">
                  {selectedCell.a} × {selectedCell.b} = {selectedCell.a * selectedCell.b}
                </span>
                {selectedCell.a !== selectedCell.b && (
                  <span className="text-xs sm:text-sm font-extrabold bg-indigo-100 text-indigo-900 px-3 py-1 rounded-full">
                    Jumeau : {selectedCell.b} × {selectedCell.a} = {selectedCell.a * selectedCell.b}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-700">
                🦊 {getPairMnemonic(selectedCell.a, selectedCell.b)}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakText(
                  `${selectedCell.a} fois ${selectedCell.b} font ${
                    selectedCell.a * selectedCell.b
                  }. ${getPairMnemonic(selectedCell.a, selectedCell.b)}`
                )
              }
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm flex-shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>Écouter</span>
            </button>
          </div>

          {/* Grille 10x10 responsive */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-center select-none">
              <thead>
                <tr>
                  <th className="p-2 bg-orange-500 text-white font-black rounded-tl-xl text-sm">
                    ×
                  </th>
                  {Array.from({ length: 10 }, (_, idx) => {
                    const col = idx + 1;
                    const isActiveCol = selectedCell.b === col;
                    return (
                      <th
                        key={col}
                        className={`p-2 font-black text-sm border border-slate-200 ${
                          isActiveCol
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {col}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 10 }, (_, rIdx) => {
                  const row = rIdx + 1;
                  const isActiveRow = selectedCell.a === row;
                  return (
                    <tr key={row}>
                      <th
                        className={`p-2 font-black text-sm border border-slate-200 ${
                          isActiveRow
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {row}
                      </th>
                      {Array.from({ length: 10 }, (_, cIdx) => {
                        const col = cIdx + 1;
                        const val = row * col;
                        const isExact = selectedCell.a === row && selectedCell.b === col;
                        const isTwin =
                          !isExact && selectedCell.a === col && selectedCell.b === row;
                        const isCross =
                          !isExact &&
                          !isTwin &&
                          (selectedCell.a === row || selectedCell.b === col);
                        const isSquare = row === col;

                        let cellCls = 'bg-white hover:bg-orange-50 text-slate-800';
                        if (isExact) {
                          cellCls =
                            'bg-emerald-500 text-white font-black ring-2 ring-emerald-700 scale-105 z-10';
                        } else if (isTwin) {
                          cellCls =
                            'bg-indigo-500 text-white font-black ring-2 ring-indigo-300';
                        } else if (isCross) {
                          cellCls = 'bg-emerald-50 text-emerald-950 font-bold';
                        } else if (isSquare) {
                          cellCls = 'bg-amber-50/80 text-amber-950 font-bold';
                        }

                        return (
                          <td key={col} className="border border-slate-200 p-0">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCell({ a: row, b: col });
                                speakText(`${row} fois ${col}, ${val}`);
                              }}
                              className={`w-full py-2.5 px-1 text-xs sm:text-base font-bold transition-all ${cellCls}`}
                            >
                              {val}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-emerald-500 inline-block" /> Case choisie (a × b)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-indigo-500 inline-block" /> Case jumelle commutative (b × a)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-amber-100 border border-amber-300 inline-block" /> Carrés (2×2, 3×3… 10×10)
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
