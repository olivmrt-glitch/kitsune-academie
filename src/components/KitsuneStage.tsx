/// <reference types="vite/client" />
import React, { useState, useEffect, useRef } from 'react';
import { Volume2 } from 'lucide-react';
import { FoxMascot, KitsunePeekPaws, KitsuneReaction } from './FoxMascot';
import {
  KitsuneCelebrationType,
  KitsuneDailyState,
  isCalmMascotEnabled,
} from '../utils/kitsuneDaily';
import {
  playBoopSound,
  playPeekPopSound,
  playSoccerKickSound,
  playMagicSparkleSound,
} from '../utils/soundEffects';
import { speakText } from '../utils/speech';

const BOOP_REACTIONS: KitsuneReaction[] = ['boop_jump', 'boop_spin', 'boop_wink'];

const BOOP_BUBBLES: string[] = [
  'Hihi, ça chatouille ! 🦊',
  'Youpi ! En forme pour aujourd’hui !',
  'Clin d’œil de champion ! ✨',
];

export interface KitsuneHomeStageProps {
  dailyState: KitsuneDailyState;
  isRedemptionUnlocked?: boolean;
  muted?: boolean;
}

/**
 * Mise en scène de Kitsune sur l'écran d'accueil (Primaire CE1-CM2)
 * - 3 mises en scène automatiques selon le jour : showcase, swing, hide_and_seek
 * - Suivi subtil des pupilles vers le curseur (±2.5px, actif uniquement sur l'accueil)
 * - Interaction Chatouille / Boop variée + micro-son doux
 */
export const KitsuneHomeStage: React.FC<KitsuneHomeStageProps> = ({
  dailyState,
  isRedemptionUnlocked = false,
  muted = false,
}) => {
  const calmMode = isCalmMascotEnabled();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  const [eyeOffset, setEyeOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [reaction, setReaction] = useState<KitsuneReaction>('none');
  const [reactionKey, setReactionKey] = useState(0);
  const [boopCount, setBoopCount] = useState(0);
  const [isFound, setIsFound] = useState(dailyState.scene !== 'hide_and_seek');
  const [tempBubble, setTempBubble] = useState<string | null>(null);

  // Réinitialiser l'état cache-cache si la scène change (ex. navigation dev)
  useEffect(() => {
    setIsFound(dailyState.scene !== 'hide_and_seek');
    setTempBubble(null);
    setReaction('none');
  }, [dailyState.scene, dailyState.outfit]);

  // Nettoyage des timers au démontage
  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  // Suivi subtil des pupilles vers le curseur (±2.5px, actif UNIQUEMENT sur l'accueil)
  useEffect(() => {
    if (calmMode) {
      setEyeOffset({ x: 0, y: 0 });
      return;
    }

    let rafId = 0;
    const handleMouseMove = (e: MouseEvent) => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const el = stageRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / Math.max(180, window.innerWidth * 0.35);
        const dy = (e.clientY - cy) / Math.max(180, window.innerHeight * 0.35);
        setEyeOffset({
          x: Math.max(-2.5, Math.min(2.5, dx * 2.5)),
          y: Math.max(-2.5, Math.min(2.5, dy * 2.5)),
        });
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calmMode]);

  const triggerTemporaryBubble = (text: string, durationMs = 2400) => {
    setTempBubble(text);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      setTempBubble(null);
    }, durationMs);
  };

  const triggerReaction = (nextReaction: KitsuneReaction, durationMs = 900) => {
    setReaction(nextReaction);
    setReactionKey((k) => k + 1);
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => {
      setReaction('none');
    }, durationMs);
  };

  const handleKitsuneInteract = () => {
    // Scène cache-cache : premier clic fait jaillir Kitsune !
    if (dailyState.scene === 'hide_and_seek' && !isFound) {
      setIsFound(true);
      playPeekPopSound(muted);
      triggerReaction('peek_pop', 850);
      triggerTemporaryBubble('Tu m’as trouvé ! 🎉', 2800);
      return;
    }

    // Chatouille / Boop variée
    const nextIdx = boopCount % BOOP_REACTIONS.length;
    setBoopCount((c) => c + 1);
    playBoopSound(muted);
    triggerReaction(BOOP_REACTIONS[nextIdx], 900);
    triggerTemporaryBubble(BOOP_BUBBLES[nextIdx], 2100);
  };

  const activeMessage =
    dailyState.scene === 'hide_and_seek' && !isFound
      ? 'Psst… mes oreilles dépassent ! Clique pour me trouver !'
      : tempBubble ||
        (isRedemptionUnlocked
          ? 'Mode Super-Kitsune prêt ! 2 questions pour regagner du bonus !'
          : dailyState.greeting);

  const isSwingScene = dailyState.scene === 'swing';
  const isHideScene = dailyState.scene === 'hide_and_seek';

  return (
    <div className="flex flex-col items-center gap-3 w-full select-none">
      {/* BULLE DE DIALOGUE ADAPTÉE AU MOMENT DE LA JOURNÉE & À LA SCÈNE */}
      <div className="relative w-full bg-white border-2 border-orange-200 rounded-2xl px-4 py-3 shadow-sm animate-fade-in">
        <div className="flex items-center justify-between gap-2.5">
          <p className="text-slate-700 text-xs sm:text-sm font-semibold leading-snug text-left">
            « {activeMessage} »
          </p>
          <button
            type="button"
            onClick={() => speakText(activeMessage)}
            className="p-2 rounded-xl transition-all flex-shrink-0 shadow-sm active:scale-95 bg-orange-50 text-orange-600 hover:bg-orange-100"
            title="Écouter Kitsune"
            aria-label="Écouter Kitsune"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Pointe de bulle */}
        <div className="absolute left-1/2 -bottom-2.5 -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-orange-200" />
        <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-white" />
      </div>

      {/* SCÈNE PHYSIQUE D'ACCUEIL */}
      <div
        ref={stageRef}
        onClick={handleKitsuneInteract}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleKitsuneInteract();
          }
        }}
        title={
          isHideScene && !isFound
            ? 'Clique pour trouver Kitsune !'
            : 'Clique sur Kitsune pour lui faire un coucou !'
        }
        className={`relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded-2xl ${
          calmMode ? 'kitsune-calm-mode' : ''
        }`}
      >
        {/* SCÈNE 1 : BALANCEMENT PENDULE (swing) */}
        {isSwingScene && (
          <div className="relative w-full h-full flex flex-col items-center justify-start pt-1 overflow-visible">
            {/* Rebord supérieur auquel Kitsune s'accroche */}
            <div className="w-36 h-2.5 rounded-full bg-gradient-to-r from-amber-300 via-orange-300 to-amber-300 border border-orange-400/70 shadow-sm z-20" />
            <div
              className={`relative -mt-2 w-40 h-40 sm:w-44 sm:h-44 ${
                calmMode ? '' : 'kitsune-swing-pendulum'
              }`}
            >
              {/* Pattes agrippées au rebord */}
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-28 z-20">
                <KitsunePeekPaws className="w-full h-auto" />
              </div>
              <div key={reactionKey} className="w-full h-full pt-1">
                <FoxMascot
                  bareRig={true}
                  variant="primary"
                  mood={isRedemptionUnlocked ? 'redemption' : 'idle'}
                  dailyOutfit={dailyState.outfit}
                  season={dailyState.season}
                  calmMode={calmMode}
                  eyeOffset={eyeOffset}
                  reaction={reaction}
                  hideFrontPaws={true}
                  hideShadow={true}
                  swinging={true}
                />
              </div>
            </div>
          </div>
        )}

        {/* SCÈNE 2 : CACHE-CACHE (hide_and_seek) */}
        {isHideScene && (
          <div className="relative w-full h-full flex items-end justify-center overflow-visible">
            {/* Kitsune caché bas derrière le rebord tant qu'il n'est pas trouvé */}
            <div
              key={reactionKey}
              className={`w-40 h-40 sm:w-44 sm:h-44 transition-transform duration-500 ${
                !isFound ? 'translate-y-[74px]' : 'translate-y-0'
              }`}
              style={{
                transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <FoxMascot
                bareRig={true}
                variant="primary"
                mood={isRedemptionUnlocked ? 'redemption' : 'idle'}
                dailyOutfit={dailyState.outfit}
                season={dailyState.season}
                calmMode={calmMode}
                eyeOffset={isFound ? eyeOffset : undefined}
                reaction={reaction}
                hideShadow={!isFound}
              />
            </div>

            {/* Rebord de carte cachette au premier plan (s'efface doucement une fois trouvé) */}
            {!isFound && (
              <div className="absolute inset-x-2 bottom-0 h-24 rounded-2xl bg-gradient-to-b from-amber-50 to-orange-100/95 border-2 border-orange-300 shadow-md z-20 flex flex-col items-center justify-center gap-1 px-3 text-center">
                <span className="text-xs font-black uppercase tracking-wider text-orange-700">
                  Cache-cache 🦊
                </span>
                <span className="text-[11px] font-bold text-orange-900/80">
                  Clique ici pour le faire sortir !
                </span>
              </div>
            )}
          </div>
        )}

        {/* SCÈNE 3 : SHOWCASE QUOTIDIEN (showcase) */}
        {!isSwingScene && !isHideScene && (
          <div key={reactionKey} className="w-40 h-40 sm:w-44 sm:h-44 transition-transform duration-200 hover:scale-[1.03]">
            <FoxMascot
              bareRig={true}
              variant="primary"
              mood={isRedemptionUnlocked ? 'redemption' : 'idle'}
              dailyOutfit={dailyState.outfit}
              season={dailyState.season}
              calmMode={calmMode}
              eyeOffset={eyeOffset}
              reaction={reaction}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export interface KitsuneCelebrationEvent {
  id: number;
  type: KitsuneCelebrationType;
}

export interface KitsunePeekStageProps {
  mode: 'playing' | 'remediation';
  dailyState: KitsuneDailyState;
  celebration?: KitsuneCelebrationEvent | null;
  muted?: boolean;
  isRedemption?: boolean;
  children: React.ReactNode;
}

/**
 * Mise en scène « Coucou » derrière le bord supérieur de la carte question / remédiation (Primaire CE1-CM2)
 * - Calque arrière (z-10) : tête, oreilles et torse de Kitsune
 * - Carte question (z-10) : pleine largeur, zéro rétrécissement sur tablette
 * - Calque avant (z-20) : les deux petites pattes avant posées PAR-DESSUS la bordure
 * - Pendant la réflexion : calme absolu (respiration imperceptible + clignement lent, zéro eye-tracking)
 * - Sur bonne réponse : célébrations graduées non-bloquantes (~1,3 s)
 * - En remédiation : posture détective bienveillant avec petite loupe
 */
export const KitsunePeekStage: React.FC<KitsunePeekStageProps> = ({
  mode,
  dailyState,
  celebration,
  muted = false,
  isRedemption = false,
  children,
}) => {
  const calmMode = isCalmMascotEnabled();
  const [activeCelebration, setActiveCelebration] = useState<KitsuneCelebrationEvent | null>(null);

  // Déclenchement d'une célébration ponctuelle (~1.3s, non bloquante)
  useEffect(() => {
    if (!celebration) return;
    setActiveCelebration(celebration);

    if (celebration.type === 'soccer') {
      playSoccerKickSound(muted);
    } else if (celebration.type === 'magic' || celebration.type === 'superjump') {
      playMagicSparkleSound(muted);
    }

    const timer = window.setTimeout(() => {
      setActiveCelebration((curr) => (curr && curr.id === celebration.id ? null : curr));
    }, 1300);

    return () => window.clearTimeout(timer);
  }, [celebration, muted]);

  // Aperçu dev optionnel (?celebration=soccer|magic|superjump|jump)
  useEffect(() => {
    if (import.meta.env.DEV && mode === 'playing' && dailyState.devForcedCelebration) {
      const devEvent: KitsuneCelebrationEvent = {
        id: Date.now(),
        type: dailyState.devForcedCelebration,
      };
      setActiveCelebration(devEvent);
      const timer = window.setTimeout(() => setActiveCelebration(null), 1500);
      return () => window.clearTimeout(timer);
    }
  }, [mode, dailyState.devForcedCelebration]);

  const isDetective =
    mode === 'remediation' || (import.meta.env.DEV && Boolean(dailyState.devForcedDetective));

  const activeReaction: KitsuneReaction = activeCelebration
    ? activeCelebration.type === 'soccer'
      ? 'celebrate_soccer'
      : activeCelebration.type === 'magic'
      ? 'celebrate_magic'
      : activeCelebration.type === 'superjump'
      ? 'celebrate_superjump'
      : 'celebrate_jump'
    : 'none';

  const isCelebrating = activeCelebration !== null;
  const isExerciseCalm = mode === 'playing' && !isCelebrating && !isDetective;
  const isRemediation = mode === 'remediation';

  return (
    <div className={`relative w-full ${isRemediation ? 'pt-10 sm:pt-12' : 'pt-16 sm:pt-20'}`}>
      {/* CALQUE ARRIÈRE (z-10) : Tête et oreilles de Kitsune dépassant derrière le bord supérieur */}
      <div
        className={`pointer-events-none select-none absolute left-1/2 -translate-x-1/2 z-10 overflow-visible ${
          isRemediation
            ? '-top-2 w-24 h-24 sm:w-28 sm:h-28'
            : 'top-0 w-32 h-32 sm:w-36 sm:h-36'
        }`}
        aria-hidden="true"
      >
        <div key={activeCelebration?.id ?? 'calm'} className="w-full h-full">
          <FoxMascot
            bareRig={true}
            variant="primary"
            mood={isRedemption ? 'redemption' : isDetective ? 'encouraging' : 'idle'}
            dailyOutfit={dailyState.outfit}
            season={dailyState.season}
            calmMode={calmMode}
            exerciseCalm={isExerciseCalm}
            reaction={activeReaction}
            expressionOverride={isDetective ? 'detective' : undefined}
            hideFrontPaws={true}
            hideShadow={true}
          />
        </div>
      </div>

      {/* CARTE QUESTION / REMÉDIATION (z-10, dans le flux normal après Kitsune arrière) */}
      <div className="relative z-10">{children}</div>

      {/* CALQUE AVANT (z-20) : Les deux petites pattes avant posées PAR-DESSUS la bordure supérieure */}
      <div
        className={`pointer-events-none select-none absolute left-1/2 -translate-x-1/2 z-20 transition-opacity duration-150 ${
          isRemediation
            ? 'top-[30px] sm:top-[38px] w-24 sm:w-28'
            : 'top-[54px] sm:top-[68px] w-28 sm:w-32'
        } ${
          isCelebrating ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden="true"
      >
        <KitsunePeekPaws className="w-full h-auto drop-shadow-sm" />
      </div>
    </div>
  );
};
