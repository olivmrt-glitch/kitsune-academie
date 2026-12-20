import React, { useState, useEffect, useRef } from 'react';
import { FoxMascot } from './FoxMascot';
import { playAlarmSound } from '../utils/soundEffects';
import { speakText, stopSpeech } from '../utils/speech';
import { Play, Pause, X, Zap, ArrowRight, Monitor, AlertOctagon } from 'lucide-react';
import { getScreenTimeRules } from '../utils/ps5Calculator';

interface PlayStationTimerProps {
  initialMinutes: number; // Durée totale en minutes à décompter (ex: 60, 45, etc.)
  initialDayMinutes: number; // Temps initial de la journée (pour savoir si < 45 min)
  postGameCatchupAttempted: boolean;
  onLaunchPostGameCatchup: () => void;
  onClose: () => void;
}

export const PlayStationTimer: React.FC<PlayStationTimerProps> = ({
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
      // Jouer la sonnerie Web Audio API
      playAlarmSound();

      // Déclencher la synthèse vocale obligatoire
      setTimeout(() => {
        speakText('Ton temps d\'écran est terminé.');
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

  // Calcul du pourcentage restant pour la jauge circulaire
  const progressRatio = totalPlaySeconds > 0 ? playSecondsLeft / totalPlaySeconds : 0;
  const strokeDashoffset = 2 * Math.PI * 140 * (1 - progressRatio);

  const rules = getScreenTimeRules();
  const canAttemptCatchup =
    initialDayMinutes < rules.postGameCatchupThreshold && !postGameCatchupAttempted;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto select-none transition-colors duration-500">
      {/* ========================================================= */}
      {/* ÉTAPE 1 : SAS DE PRÉPARATION (3 MINUTES)                  */}
      {/* ========================================================= */}
      {stage === 'prep' && (
        <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-white flex flex-col items-center justify-between p-6 sm:p-10 animate-fade-in">
          <div className="flex items-center justify-between w-full max-w-4xl">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-blue-500/20 rounded-xl text-blue-400 border border-blue-500/30">
                <Monitor className="w-6 h-6" />
              </span>
              <span className="font-extrabold text-sm sm:text-base text-blue-200">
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

          <div className="flex flex-col items-center text-center gap-6 max-w-xl my-auto">
            <div className="w-20 h-20 rounded-3xl bg-blue-600/30 border-2 border-blue-400/40 flex items-center justify-center text-4xl shadow-2xl animate-pulse">
              🖥️
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Préparation et allumage de ton écran...
              </h2>
              <p className="text-slate-300 text-sm sm:text-base mt-2">
                Prends le temps d&apos;allumer ton appareil et de t&apos;installer confortablement !
              </p>
            </div>

            {/* DÉCOMPTE GÉANT DU SAS */}
            <div className="text-6xl sm:text-8xl font-black font-mono tracking-wider text-blue-300 bg-white/5 px-8 py-4 rounded-3xl border border-white/10 shadow-inner">
              {formatTime(prepSecondsLeft)}
            </div>

            <p className="text-xs text-blue-300/80">
              Le décompte de ton temps d&apos;écran démarrera automatiquement à 00:00.
            </p>

            {/* BOUTON PASSER LE SAS */}
            <button
              onClick={handleStartGameNow}
              className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black text-lg sm:text-xl px-8 py-4 rounded-2xl shadow-xl hover:shadow-emerald-500/20 transition-all flex items-center gap-3 mt-2"
            >
              <span>C&apos;est prêt, lancer mon temps d&apos;écran maintenant !</span>
              <Zap className="w-6 h-6" />
            </button>
          </div>

          <div className="text-xs text-slate-500">
            Temps d&apos;écran réservé pour cette session : {Math.round(initialMinutes)} minutes
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ÉTAPE 2 : CHRONOMÈTRE PLEINE PAGE DU TEMPS D'ÉCRAN        */}
      {/* ========================================================= */}
      {stage === 'active' && (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white flex flex-col items-center justify-between p-6 sm:p-10 animate-fade-in">
          {/* BARRE SUPÉRIEURE */}
          <div className="flex items-center justify-between w-full max-w-4xl">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs sm:text-sm font-bold text-emerald-300 uppercase tracking-widest">
                Session Temps d&apos;écran en cours
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-colors border border-slate-700"
              >
                {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-amber-400" />}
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

          {/* CENTRE : JAUGE CIRCULAIRE & DÉCOMPTE GÉANT */}
          <div className="flex flex-col items-center justify-center my-auto relative">
            <div className="relative w-80 h-80 sm:w-96 sm:h-96 flex items-center justify-center">
              {/* JAUGE CIRCULAIRE SVG */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="50%"
                  cy="50%"
                  r="140"
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="16"
                  fill="transparent"
                />
                <circle
                  cx="50%"
                  cy="50%"
                  r="140"
                  stroke={playSecondsLeft < 300 ? '#EF4444' : playSecondsLeft < 600 ? '#F59E0B' : '#0070D1'}
                  strokeWidth="16"
                  strokeDasharray={2 * Math.PI * 140}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>

              {/* TEXTE AU CENTRE */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-1">
                  Temps restant
                </span>
                <span className="text-6xl sm:text-7xl font-mono font-black tracking-tight text-white drop-shadow-md">
                  {formatTime(playSecondsLeft)}
                </span>
                <span className="text-xs font-semibold text-blue-400 mt-2">
                  sur {initialMinutes} min allouées
                </span>
              </div>
            </div>

            {/* MASCOTTE RENARD GAMER AVEC SA MANETTE */}
            <div className="mt-4">
              <FoxMascot
                mood="gamer"
                size="md"
                showSpeechBubble={true}
              />
            </div>
          </div>

          {/* PIED DE PAGE */}
          <div className="text-xs text-slate-400 text-center">
            Garde un œil sur le compteur • Une alerte retentira quand le temps sera écoulé
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ÉTAPE 3 : FIN DU TEMPS À 00:00 (ÉCRAN ROUGE VIF)          */}
      {/* ========================================================= */}
      {stage === 'finished' && (
        <div className="min-h-screen bg-red-600 text-white flex flex-col items-center justify-between p-6 sm:p-10 animate-scale-up">
          <div className="w-full flex justify-end">
            <button
              onClick={onClose}
              className="p-2 text-white/80 hover:text-white rounded-xl hover:bg-red-700 transition-colors"
              title="Fermer"
            >
              <X className="w-7 h-7" />
            </button>
          </div>

          <div className="flex flex-col items-center text-center gap-6 max-w-xl my-auto">
            <div className="w-24 h-24 rounded-full bg-white text-red-600 flex items-center justify-center shadow-2xl animate-bounce">
              <AlertOctagon className="w-14 h-14" />
            </div>

            <div>
              <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                TEMPS ÉCOULÉ !
              </h2>
              <p className="text-xl sm:text-2xl font-bold text-red-100 mt-2">
                « Ton temps d&apos;écran est terminé. »
              </p>
              <p className="text-sm text-red-200 mt-1">
                {typeof window !== 'undefined' &&
                ['6EME', '5EME', '4EME', '3EME'].includes(
                  localStorage.getItem('kitsune_active_level') || ''
                )
                  ? 'Pense à sauvegarder ta session en cours avant de fermer ton écran.'
                  : 'Pense à sauvegarder ce que tu faisais et à éteindre ton écran comme un grand.'}
              </p>
            </div>

            {/* MASCOTTE RENARD AVEC RÉVEIL QUI VIBRE */}
            <div className="py-2">
              <FoxMascot
                mood="alarm"
                size="lg"
                showSpeechBubble={true}
              />
            </div>

            {/* SÉRIE DE RATTRAPAGE POST-SESSION (SI ÉLIGIBLE) */}
            {canAttemptCatchup ? (
              <div className="w-full bg-white text-slate-900 rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-4 animate-pulse-glow">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">⭐</span>
                  <div className="text-left">
                    <h4 className="text-lg font-black text-orange-600">
                      Rattrapage spécial disponible !
                    </h4>
                    <p className="text-xs text-slate-600">
                      Ton temps initial était de {Math.round(initialDayMinutes)} min (&lt; {rules.postGameCatchupThreshold} min).
                      Réponds à 2 questions (1 seule tentative chacune) pour gagner jusqu&apos;à {rules.catchupQuestionsCount * rules.catchupMinutesPerCorrect} minutes supplémentaires (+{rules.catchupMinutesPerCorrect} min par bonne réponse) !
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    stopSpeech();
                    onLaunchPostGameCatchup();
                  }}
                  className="w-full bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-lg py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-3"
                >
                  <span>Tenter le rattrapage : 2 questions (+{rules.catchupQuestionsCount * rules.catchupMinutesPerCorrect} min max) !</span>
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <button
                onClick={onClose}
                className="bg-white text-red-700 hover:bg-red-50 active:scale-95 font-black text-lg px-8 py-4 rounded-2xl shadow-xl transition-all"
              >
                C'est fait, retour à l'Académie !
              </button>
            )}
          </div>

          <div className="text-xs text-red-200">
            Kitsune Académie • Gestion saine et responsable du temps d'écran
          </div>
        </div>
      )}
    </div>
  );
};
