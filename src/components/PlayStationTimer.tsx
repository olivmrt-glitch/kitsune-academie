import React, { useState, useEffect, useRef } from 'react';
import { Level, isCollegeLevel } from '../types';
import { FoxMascot } from './FoxMascot';
import { playAlarmSound } from '../utils/soundEffects';
import { speakText, stopSpeech } from '../utils/speech';
import { Play, Pause, X, Zap, ArrowRight, Monitor, AlertOctagon } from 'lucide-react';
import { getScreenTimeRules } from '../utils/ps5Calculator';

interface PlayStationTimerProps {
  level?: Level;
  initialMinutes: number; // Durée totale en minutes à décompter (ex: 60, 45, etc.)
  initialDayMinutes: number; // Temps initial de la journée (pour savoir si < 45 min)
  postGameCatchupAttempted: boolean;
  onLaunchPostGameCatchup: () => void;
  onClose: () => void;
}

export const PlayStationTimer: React.FC<PlayStationTimerProps> = ({
  level,
  initialMinutes,
  initialDayMinutes,
  postGameCatchupAttempted,
  onLaunchPostGameCatchup,
  onClose,
}) => {
  // Étapes : 'prep' (sas 3min) | 'active' (décompte du jeu) | 'finished' (00:00 écran rouge)
  const [stage, setStage] = useState<'prep' | 'active' | 'finished'>('prep');

  // Sas de préparation : 3 minutes (180 secondes)
  const [prepSecondsLeft, setPrepSecondsLeft] = useState(180);

  // Temps de jeu principal en secondes
  const totalPlaySeconds = Math.round(initialMinutes * 60);
  const [playSecondsLeft, setPlaySecondsLeft] = useState(totalPlaySeconds);

  // État pause
  const [isPaused, setIsPaused] = useState(false);

  // Alerte sonore et vocale déjà jouée à la fin ?
  const alarmTriggeredRef = useRef(false);

  // Timer du sas de préparation (3 min)
  useEffect(() => {
    if (stage !== 'prep') return;

    const timer = setInterval(() => {
      setPrepSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStage('active');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [stage]);

  // Timer principal du temps de jeu
  useEffect(() => {
    if (stage !== 'active' || isPaused) return;

    const timer = setInterval(() => {
      setPlaySecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStage('finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, isPaused]);

  // Déclenchement de la sonnerie et du message vocal à 00:00
  useEffect(() => {
    if (stage === 'finished' && !alarmTriggeredRef.current) {
      alarmTriggeredRef.current = true;
      playAlarmSound();

      setTimeout(() => {
        speakText("Ton temps d'écran est terminé.");
      }, 900);
    }
  }, [stage]);

  const handleStartGameNow = () => {
    setStage('active');
  };

  // Formatage mm:ss
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Calcul du pourcentage restant pour la jauge circulaire (viewBox 320x320, r=140)
  const radius = 140;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = totalPlaySeconds > 0 ? playSecondsLeft / totalPlaySeconds : 0;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const rules = getScreenTimeRules();
  const canAttemptCatchup =
    initialDayMinutes < rules.postGameCatchupThreshold && !postGameCatchupAttempted;

  const isCollege = level ? isCollegeLevel(level) : false;

  return (
    <div className="fixed inset-0 z-50 select-none transition-colors duration-500">
      {/* ========================================================= */}
      {/* ÉTAPE 1 : SAS DE PRÉPARATION (3 MIN) — STRICTEMENT SANS SCROLL */}
      {/* ========================================================= */}
      {stage === 'prep' && (
        <div className="h-dvh overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-white flex flex-col items-center justify-between p-5 sm:p-8 animate-fade-in">
          <div className="flex items-center justify-between w-full max-w-4xl shrink-0">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-blue-500/20 rounded-xl text-blue-400 border border-blue-500/30">
                <Monitor className="w-5 h-5" />
              </span>
              <span className="font-extrabold text-xs sm:text-base text-blue-200">
                Sas de préparation — Temps d&apos;écran (3 minutes offertes)
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
              title="Quitter"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex flex-col items-center text-center gap-4 sm:gap-5 max-w-xl my-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-600/30 border-2 border-blue-400/40 flex items-center justify-center shadow-2xl">
              <Monitor className="w-8 h-8 sm:w-10 sm:h-10 text-blue-300" />
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Préparation et allumage de ton écran…
              </h2>
              <p className="text-slate-300 text-sm sm:text-base mt-1.5">
                Prends le temps d&apos;allumer ton appareil et de t&apos;installer confortablement.
              </p>
            </div>

            {/* DÉCOMPTE GÉANT DU SAS */}
            <div className="text-5xl sm:text-7xl font-black font-mono tracking-wider text-blue-300 bg-white/5 px-8 py-3.5 rounded-3xl border border-white/10 shadow-inner">
              {formatTime(prepSecondsLeft)}
            </div>

            <p className="text-xs text-blue-300/80">
              Le décompte de ton temps d&apos;écran démarrera automatiquement à 00:00.
            </p>

            {/* BOUTON PASSER LE SAS */}
            <button
              onClick={handleStartGameNow}
              className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black text-base sm:text-lg px-7 py-3.5 rounded-2xl shadow-xl hover:shadow-emerald-500/20 transition-all flex items-center gap-2.5"
            >
              <span>C&apos;est prêt, lancer mon temps d&apos;écran maintenant !</span>
              <Zap className="w-5 h-5" />
            </button>
          </div>

          <div className="text-xs text-slate-500 shrink-0">
            Temps d&apos;écran réservé pour cette session : {Math.round(initialMinutes)} minutes
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ÉTAPE 2 : CHRONOMÈTRE ACTIF — STRICTEMENT SANS SCROLL (1024x768 & 1440x900) */}
      {/* ========================================================= */}
      {stage === 'active' && (
        <div className="h-dvh overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white flex flex-col items-center justify-between p-5 sm:p-8 animate-fade-in">
          {/* BARRE SUPÉRIEURE */}
          <div className="flex items-center justify-between w-full max-w-5xl shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs sm:text-sm font-bold text-emerald-300 uppercase tracking-widest">
                Session Temps d&apos;écran en cours
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors border border-slate-700"
              >
                {isPaused ? (
                  <Play className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Pause className="w-4 h-4 text-amber-400" />
                )}
                {isPaused ? 'Reprendre' : 'Pause'}
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Es-tu sûr de vouloir fermer le chronomètre ?')) {
                    onClose();
                  }
                }}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
                title="Quitter"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* CENTRE : DISPOSITION CÔTE À CÔTE SUR TABLETTE PAYSAGE / DESKTOP POUR ZÉRO SCROLL */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 lg:gap-12 my-auto w-full max-w-5xl">
            {/* JAUGE CIRCULAIRE FLUIDE */}
            <div className="relative w-64 h-64 md:w-72 md:h-72 xl:w-80 xl:h-80 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 320 320" className="w-full h-full transform -rotate-90">
                <circle
                  cx="160"
                  cy="160"
                  r={radius}
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="16"
                  fill="transparent"
                />
                <circle
                  cx="160"
                  cy="160"
                  r={radius}
                  stroke={
                    playSecondsLeft < 300
                      ? '#EF4444'
                      : playSecondsLeft < 600
                      ? '#F59E0B'
                      : '#0070D1'
                  }
                  strokeWidth="16"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Temps restant
                </span>
                <span className="text-5xl md:text-6xl xl:text-7xl font-mono font-black tracking-tight text-white drop-shadow-md">
                  {formatTime(playSecondsLeft)}
                </span>
                <span className="text-xs font-semibold text-blue-400 mt-1.5">
                  sur {Math.round(initialMinutes)} min allouées
                </span>
              </div>
            </div>

            {/* MASCOTTE / COACH ADAPTÉ AU NIVEAU */}
            <div className="max-w-xs w-full flex justify-center">
              <FoxMascot
                level={level}
                mood="gamer"
                size="md"
                layout="vertical"
                showSpeechBubble={true}
              />
            </div>
          </div>

          {/* PIED DE PAGE */}
          <div className="text-xs text-slate-400 text-center shrink-0">
            Garde un œil sur le compteur • Une alerte retentira quand le temps sera écoulé
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ÉTAPE 3 : FIN DU TEMPS À 00:00 (ÉCRAN ROUGE VIF)          */}
      {/* ========================================================= */}
      {stage === 'finished' && (
        <div className="h-dvh overflow-y-auto bg-red-600 text-white flex flex-col items-center justify-between p-5 sm:p-8 animate-scale-up">
          <div className="w-full flex justify-end shrink-0">
            <button
              onClick={onClose}
              className="p-2 text-white/80 hover:text-white rounded-xl hover:bg-red-700 transition-colors"
              title="Fermer"
            >
              <X className="w-7 h-7" />
            </button>
          </div>

          <div className="flex flex-col items-center text-center gap-4 sm:gap-5 max-w-xl my-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-red-600 flex items-center justify-center shadow-2xl animate-bounce">
              <AlertOctagon className="w-10 h-10 sm:w-12 sm:h-12" />
            </div>

            <div>
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                TEMPS ÉCOULÉ !
              </h2>
              <p className="text-lg sm:text-2xl font-bold text-red-100 mt-1.5">
                « Ton temps d&apos;écran est terminé. »
              </p>
              <p className="text-xs sm:text-sm text-red-200 mt-1">
                {isCollege
                  ? 'Pense à sauvegarder ta session en cours avant de fermer ton écran.'
                  : 'Pense à sauvegarder ce que tu faisais et à éteindre ton écran comme un grand.'}
              </p>
            </div>

            <div className="py-1">
              <FoxMascot
                level={level}
                mood="alarm"
                size="md"
                showSpeechBubble={true}
              />
            </div>

            {canAttemptCatchup ? (
              <div className="w-full bg-white text-slate-900 rounded-2xl p-5 shadow-2xl flex flex-col items-center gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">⭐</span>
                  <div className="text-left">
                    <h4 className="text-base font-black text-orange-600">
                      Rattrapage spécial disponible !
                    </h4>
                    <p className="text-xs text-slate-600">
                      Ton temps initial était de {Math.round(initialDayMinutes)} min (&lt;{' '}
                      {rules.postGameCatchupThreshold} min). Réponds à 2 questions (1 seule tentative
                      chacune) pour gagner jusqu&apos;à{' '}
                      {rules.catchupQuestionsCount * rules.catchupMinutesPerCorrect} minutes
                      supplémentaires (+{rules.catchupMinutesPerCorrect} min par bonne réponse).
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    stopSpeech();
                    onLaunchPostGameCatchup();
                  }}
                  className="w-full bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-base py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <span>
                    Tenter le rattrapage : 2 questions (+
                    {rules.catchupQuestionsCount * rules.catchupMinutesPerCorrect} min max)
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onClose}
                className="bg-white text-red-700 hover:bg-red-50 active:scale-95 font-black text-base sm:text-lg px-8 py-3.5 rounded-2xl shadow-xl transition-all"
              >
                C&apos;est fait, retour à l&apos;Académie !
              </button>
            )}
          </div>

          <div className="text-xs text-red-200 shrink-0">
            Kitsune Académie • Gestion saine et responsable du temps d&apos;écran
          </div>
        </div>
      )}
    </div>
  );
};
