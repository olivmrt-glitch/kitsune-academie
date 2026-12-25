import React, { useState, useEffect, useId } from 'react';
import { Volume2 } from 'lucide-react';
import { speakText } from '../utils/speech';
import { Level, isCollegeLevel } from '../types';
import {
  KitsuneDailyOutfit,
  KitsuneSeason,
  isCalmMascotEnabled,
} from '../utils/kitsuneDaily';

export type FoxMood =
  | 'idle'
  | 'thinking'
  | 'happy'
  | 'encouraging'
  | 'victory'
  | 'redemption'
  | 'gamer'
  | 'alarm';

export type FoxAccessory = 'auto' | 'none' | 'school' | 'exam' | 'gamer' | 'alarm';

export type KitsuneReaction =
  | 'none'
  | 'boop_jump'
  | 'boop_spin'
  | 'boop_wink'
  | 'peek_pop'
  | 'celebrate_jump'
  | 'celebrate_soccer'
  | 'celebrate_magic'
  | 'celebrate_superjump';

export type KitsuneExpression = 'curious' | 'happy' | 'starry' | 'wink' | 'detective' | 'alarm';

export interface FoxMascotProps {
  mood?: FoxMood;
  accessory?: FoxAccessory;
  level?: Level;
  variant?: 'primary' | 'college';
  customMessage?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  layout?: 'horizontal' | 'vertical';
  showSpeechBubble?: boolean;
  /** Tenue quotidienne automatique (Primaire uniquement) */
  dailyOutfit?: KitsuneDailyOutfit;
  /** Saison courante pour clin d'œil discret (Primaire uniquement) */
  season?: KitsuneSeason;
  /** Mode calme / accessibilité (réduit les animations) */
  calmMode?: boolean;
  /** Calme absolu pendant la lecture des questions (respiration imperceptible + clignement lent uniquement) */
  exerciseCalm?: boolean;
  /** Suivi subtil des pupilles vers le curseur (±2.5px, accueil uniquement) */
  eyeOffset?: { x: number; y: number };
  /** Réaction ou célébration ponctuelle */
  reaction?: KitsuneReaction;
  /** Surcharge d'expression faciale */
  expressionOverride?: KitsuneExpression;
  /** Masque les pattes avant dans le SVG principal (posture « Coucou » avec pattes en calque z-20) */
  hideFrontPaws?: boolean;
  /** Masque l'ombre au sol (posture « Coucou » / balancement / cache-cache) */
  hideShadow?: boolean;
  /** Posture pendule (balancement depuis le rebord supérieur) */
  swinging?: boolean;
  /** Callback optionnel au clic sur l'avatar (ex. Chatouille / Boop sur l'accueil) */
  onAvatarClick?: () => void;
  /** Affiche uniquement le SVG du rig sans wrapper ni bulle (utilisé par KitsuneStage) */
  bareRig?: boolean;
}

/**
 * Pattes avant séparées en calque avant (z-20) pour la posture « Coucou »
 * posées par-dessus la bordure supérieure de la carte question
 */
export const KitsunePeekPaws: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 42"
    className={`pointer-events-none select-none overflow-visible ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="peekPawFur" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFA94D" />
        <stop offset="60%" stopColor="#F97316" />
        <stop offset="100%" stopColor="#C2410C" />
      </linearGradient>
    </defs>
    {/* Patte gauche posée sur le rebord */}
    <g transform="translate(22, 4)">
      <ellipse cx="22" cy="18" rx="19" ry="13" fill="url(#peekPawFur)" stroke="#5C1D0C" strokeWidth="3" />
      <path
        d="M 5 18 C 5 27, 39 27, 39 18 C 33 21, 11 21, 5 18 Z"
        fill="#3B1106"
        stroke="#5C1D0C"
        strokeWidth="2.2"
      />
      <line x1="15" y1="22" x2="15" y2="28" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="22" y1="23" x2="22" y2="29" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="29" y1="22" x2="29" y2="28" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
    </g>
    {/* Patte droite posée sur le rebord */}
    <g transform="translate(114, 4)">
      <ellipse cx="22" cy="18" rx="19" ry="13" fill="url(#peekPawFur)" stroke="#5C1D0C" strokeWidth="3" />
      <path
        d="M 5 18 C 5 27, 39 27, 39 18 C 33 21, 11 21, 5 18 Z"
        fill="#3B1106"
        stroke="#5C1D0C"
        strokeWidth="2.2"
      />
      <line x1="15" y1="22" x2="15" y2="28" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="22" y1="23" x2="22" y2="29" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="29" y1="22" x2="29" y2="28" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  </svg>
);

/**
 * Répliques cartoon dynamiques pour les classes primaires (CE1 à CM2)
 */
const PRIMARY_FOX_QUOTES: Record<FoxMood, string[]> = {
  idle: [
    'Prêt à faire chauffer les neurones ?',
    'Mon flair de renard me dit que tu vas tout réussir !',
    'En route pour une nouvelle aventure du savoir !',
    'Un renard rusé ne recule devant aucune énigme !',
    'Chaque bonne réponse récompense tes efforts !',
  ],
  thinking: [
    'Hmmm... prenons le temps de bien observer chaque indice !',
    'Pas de précipitation : lis bien chaque mot tranquillement !',
    'Mes oreilles frémissent... je cherche l’astuce avec toi !',
    'La ruse du renard commence toujours par le calme !',
  ],
  happy: [
    'Waouh ! En plein dans le mille du premier coup !',
    'Trop fort ! Quelle rapidité de champion !',
    'Bravo ! Ton compteur sourit à pleines dents !',
    'Quel flair incroyable ! Continue comme ça !',
    'Superbe ! Réponse parfaite dès le premier essai !',
  ],
  encouraging: [
    'Oups, petit piège ! Regarde vite l’astuce juste en dessous !',
    'Pas grave du tout : c’est en comprenant ses erreurs qu’on devient très fort !',
    'Respire un grand coup et lis bien la règle à retenir !',
    'On mémorise l’astuce ensemble pour ne plus tomber dans le panneau !',
  ],
  victory: [
    'Légendaire ! Tu brilles comme une vraie star de l’Académie !',
    'Score magnifique ! Tu peux être super fier de toi !',
    'Lunettes de star activées : mission accomplie avec brio !',
    'Quelle séance ! Tu progresses à pas de géant !',
  ],
  redemption: [
    'Mode Super-Kitsune activé ! 2 questions pour regagner du bonus !',
    'Cape de héros sur les épaules : un seul essai par question, concentre-toi bien !',
    'Un vrai héros n’abandonne jamais : donne tout sur ces 2 questions !',
  ],
  gamer: [
    'Profite bien de ton temps d’écran bien mérité !',
    'Belle séance de travail, amuse-toi bien maintenant !',
    'Place à la détente après tes supers efforts !',
  ],
  alarm: [
    'Dring dring ! Le temps d’écran est terminé !',
    'Fin de la partie : pense à sauvegarder et à faire une pause !',
    'Bravo, on pose la manette tranquillement !',
  ],
};

/**
 * Répliques matures de Coach Brevet (DNB) pour le niveau 3ème
 */
const COLLEGE_COACH_QUOTES: Record<FoxMood, string[]> = {
  idle: [
    'Prêt pour une session d’entraînement objectif Brevet ?',
    'Régularité et méthode : c’est la clé pour viser la mention au DNB.',
    '20 questions pour consolider tes automatismes et tes repères.',
    'Série transversale ou matière ciblée : à toi de choisir ton axe de révision.',
    'Chaque automatisme maîtrisé aujourd’hui te fera gagner du temps le jour de l’épreuve.',
  ],
  thinking: [
    'Analyse bien les mots-clés de l’énoncé avant de trancher.',
    'Vérifie les unités, les signes ou la concordance des temps.',
    'Procède par élimination si deux propositions te semblent proches.',
    'Prends quelques secondes pour mobiliser la formule ou le repère exact.',
  ],
  happy: [
    'Exact ! Automatisme parfaitement maîtrisé.',
    'Bien joué, raisonnement solide dès le premier essai.',
    'Nickel ! C’est exactement la rigueur attendue au Brevet.',
    'Réponse validée du premier coup, garde ce rythme.',
    'Parfait, la notion est clairement acquise.',
  ],
  encouraging: [
    'Erreur classique au DNB : prends 15 secondes pour bien lire le point méthode.',
    'Mieux vaut repérer ce piège à l’entraînement que le jour de l’examen.',
    'Pas de souci : analyse le corrigé ci-dessous pour ancrer la règle.',
    'Identifie ce qui t’a fait hésiter, la question reviendra en révision espacée.',
  ],
  victory: [
    'Excellente session ! Niveau très solide, la mention est en ligne de mire.',
    'Très beau score : tes acquis sur le programme de 3ème sont bien en place.',
    'Série validée avec maîtrise. Pause amplement méritée !',
    'Bilan très positif, ta régularité paie.',
  ],
  redemption: [
    'Session de rattrapage express : 2 questions ciblées, une seule tentative par question.',
    'Reste bien concentré sur ces 2 points du programme pour récupérer du bonus.',
    'Prends le temps de relire chaque proposition avant de valider.',
  ],
  gamer: [
    'Pause détente bien méritée après tes révisions.',
    'Profite de ton temps d’écran !',
    'Déconnexion des cours, bonne pause !',
  ],
  alarm: [
    'Fin du chrono : ton temps d’écran est écoulé.',
    'Session terminée, pense à sauvegarder ton activité en cours.',
    'Temps écoulé, il est l’heure de faire une pause d’écran.',
  ],
};

function detectDefaultVariant(level?: Level, explicitVariant?: 'primary' | 'college'): 'primary' | 'college' {
  if (explicitVariant) return explicitVariant;
  if (level) return isCollegeLevel(level) ? 'college' : 'primary';
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('kitsune_active_level') as Level | null;
    if (saved && isCollegeLevel(saved)) return 'college';
  }
  return 'primary';
}

export const FoxMascot: React.FC<FoxMascotProps> = ({
  mood = 'idle',
  accessory = 'auto',
  level,
  variant,
  customMessage,
  size = 'md',
  layout = 'horizontal',
  showSpeechBubble = true,
  dailyOutfit,
  season,
  calmMode,
  exerciseCalm = false,
  eyeOffset,
  reaction = 'none',
  expressionOverride,
  hideFrontPaws = false,
  hideShadow = false,
  swinging = false,
  onAvatarClick,
  bareRig = false,
}) => {
  const activeVariant = detectDefaultVariant(level, variant);
  const isCollege = activeVariant === 'college';
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');

  const isCalm = calmMode ?? isCalmMascotEnabled();
  const [currentQuote, setCurrentQuote] = useState<string>('');
  const [isWiggling, setIsWiggling] = useState(false);

  useEffect(() => {
    if (customMessage) {
      setCurrentQuote(customMessage);
    } else {
      const bank = isCollege ? COLLEGE_COACH_QUOTES : PRIMARY_FOX_QUOTES;
      const quotes = bank[mood] || bank.idle;
      const randomIndex = Math.floor(Math.random() * quotes.length);
      setCurrentQuote(quotes[randomIndex]);
    }
  }, [mood, customMessage, isCollege]);

  const handleSpeak = () => {
    if (isCollege) {
      setIsWiggling(true);
    }
    speakText(currentQuote, () => setIsWiggling(false));
  };

  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-36 h-36',
    lg: 'w-48 h-48',
    hero: layout === 'vertical' ? 'w-40 h-40 sm:w-44 sm:h-44' : 'w-56 h-56',
  }[size];

  const activeAccessory =
    accessory !== 'auto'
      ? accessory
      : mood === 'gamer'
      ? 'gamer'
      : mood === 'alarm'
      ? 'alarm'
      : isCollege
      ? 'exam'
      : 'none';

  // ============================================================================
  // RENDU 1 : MASCOTTE PRIMAIRE (CE1 à CM2) — RIG VECTORIEL HIÉRARCHIQUE DESSIN ANIMÉ
  // ============================================================================
  const renderPrimaryCartoonFox = () => {
    const isJumpingReaction =
      reaction === 'boop_jump' ||
      reaction === 'celebrate_jump' ||
      reaction === 'celebrate_soccer' ||
      reaction === 'celebrate_magic' ||
      reaction === 'celebrate_superjump' ||
      reaction === 'peek_pop';

    const showCape =
      mood === 'redemption' ||
      dailyOutfit === 'superhero' ||
      reaction === 'celebrate_superjump';

    // Expression active
    const activeExpression: KitsuneExpression =
      expressionOverride ||
      (reaction === 'boop_jump' || reaction === 'peek_pop' || reaction === 'celebrate_jump'
        ? 'happy'
        : reaction === 'boop_spin' ||
          reaction === 'celebrate_soccer' ||
          reaction === 'celebrate_magic' ||
          reaction === 'celebrate_superjump'
        ? 'starry'
        : reaction === 'boop_wink'
        ? 'wink'
        : mood === 'happy'
        ? 'happy'
        : mood === 'victory'
        ? 'starry'
        : mood === 'alarm'
        ? 'alarm'
        : 'curious');

    // Décalage pupilles (actif uniquement sur accueil quand non calme et non en exercice)
    const clampedEyeX = !exerciseCalm && !isCalm && eyeOffset ? Math.max(-2.5, Math.min(2.5, eyeOffset.x)) : 0;
    const clampedEyeY = !exerciseCalm && !isCalm && eyeOffset ? Math.max(-2.5, Math.min(2.5, eyeOffset.y)) : 0;

    // Classes d'animation par segment hiérarchique
    const rootAnimClass =
      reaction === 'boop_jump'
        ? 'kitsune-react-boop-jump'
        : reaction === 'boop_spin'
        ? 'kitsune-react-boop-spin'
        : reaction === 'boop_wink'
        ? 'kitsune-react-boop-wink'
        : reaction === 'peek_pop'
        ? 'kitsune-react-peek-pop'
        : reaction === 'celebrate_jump' || reaction === 'celebrate_soccer' || reaction === 'celebrate_magic'
        ? 'kitsune-celebrate-jump'
        : reaction === 'celebrate_superjump'
        ? 'kitsune-celebrate-superjump'
        : !exerciseCalm && !isCalm && dailyOutfit === 'astronaut'
        ? 'kitsune-astronaut-float'
        : '';

    const torsoAnimClass = isCalm
      ? ''
      : exerciseCalm
      ? 'kitsune-breathe-calm'
      : 'kitsune-breathe';

    const tailAnimClass =
      isCalm || exerciseCalm
        ? ''
        : 'kitsune-tail-sway';

    const headAnimClass =
      isCalm || exerciseCalm || activeExpression === 'detective'
        ? ''
        : dailyOutfit === 'dj'
        ? 'kitsune-head-dj'
        : 'kitsune-head-bob';

    const earLeftAnimClass = isCalm || exerciseCalm ? '' : 'kitsune-ear-left';
    const earRightAnimClass = isCalm || exerciseCalm ? '' : 'kitsune-ear-right-twitch';
    const blinkClass = isCalm ? '' : exerciseCalm ? 'kitsune-blink-slow' : 'kitsune-blink';

    const showDailyProps = !exerciseCalm && activeExpression !== 'detective' && mood !== 'gamer' && mood !== 'alarm';

    return (
      <svg
        viewBox="0 0 240 240"
        className={`w-full h-full drop-shadow-lg overflow-visible ${isCalm ? 'kitsune-calm-mode' : ''}`}
        aria-label="Kitsune, le compagnon renard"
      >
        <defs>
          {/* Fourrure principale orange chaleureuse cartoon */}
          <linearGradient id={`${uid}-fur`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#FFB057" />
            <stop offset="50%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC4C08" />
          </linearGradient>

          {/* Ombrage doux fourrure */}
          <linearGradient id={`${uid}-fur-shadow`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#B83B06" />
          </linearGradient>

          {/* Masque crème / ivoire doux des joues et du poitrail */}
          <linearGradient id={`${uid}-cream`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#FFF7ED" />
            <stop offset="100%" stopColor="#FED7AA" />
          </linearGradient>

          {/* Intérieur des oreilles corail doux */}
          <linearGradient id={`${uid}-ear-inner`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#FB7185" />
          </linearGradient>

          {/* Iris ambre doré brillant */}
          <linearGradient id={`${uid}-iris`} x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#78350F" />
            <stop offset="48%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#FCD34D" />
          </linearGradient>

          {/* Foulard azur */}
          <linearGradient id={`${uid}-scarf`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>

          {/* Cape Super-Kitsune */}
          <linearGradient id={`${uid}-cape`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>

          {/* Chapeau magicien */}
          <linearGradient id={`${uid}-wizard`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>

          {/* Casque bulle astronaute */}
          <radialGradient id={`${uid}-bubble`} cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#BAE6FD" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.34" />
          </radialGradient>

          {/* Verres lunettes star */}
          <linearGradient id={`${uid}-shades`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* Ballon de foot 3D cartoon : base sphérique + ombrage volumétrique */}
          <radialGradient id={`${uid}-ball-base`} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="58%" stopColor="#F8FAFC" />
            <stop offset="86%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </radialGradient>
          <radialGradient id={`${uid}-ball-shade`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="62%" stopColor="#0F172A" stopOpacity="0" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.28" />
          </radialGradient>
          <clipPath id={`${uid}-ball-clip-home`}>
            <circle cx="40" cy="196" r="18" />
          </clipPath>
          <clipPath id={`${uid}-ball-clip-lob`}>
            <circle cx="120" cy="96" r="17" />
          </clipPath>
        </defs>

        {/* ============================================================
            1. RIG-SHADOW : Ombre elliptique au sol synchronisée aux sauts
           ============================================================ */}
        {!hideShadow && (
          <g
            id="rig-shadow"
            className={`kitsune-rig-part ${isJumpingReaction ? 'kitsune-shadow-jump' : ''}`}
            style={{ transformOrigin: '120px 220px' }}
          >
            <ellipse cx="120" cy="220" rx="52" ry="8.5" fill="#9A3412" opacity="0.18" />
          </g>
        )}

        {/* ============================================================
            2. RIG-ROOT (Pivot bas-centre aux pieds : 120, 214)
               Squash & stretch global, sauts, réactions et célébrations
           ============================================================ */}
        <g
          id="rig-root"
          className={`kitsune-rig-part ${rootAnimClass}`}
          style={{ transformOrigin: '120px 214px' }}
        >
          {/* CAPE SUPER-HÉROS (en arrière-plan avec inertie) */}
          {showCape && (
            <g
              id="rig-cape-back"
              className={`kitsune-rig-part ${isCalm ? '' : 'kitsune-cape-flutter'}`}
              style={{ transformOrigin: '120px 148px' }}
            >
              <path
                d="M 80 148 C 44 166, 26 198, 42 213 C 80 205, 160 205, 196 213 C 212 198, 194 166, 158 148 Z"
                fill={`url(#${uid}-cape)`}
                stroke="#5C1D0C"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M 88 158 C 70 176, 62 194, 70 204"
                fill="none"
                stroke="#FCA5A5"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.45"
              />
            </g>
          )}

          {/* ============================================================
              2a. RIG-TAIL (Pivot à la hanche : 144, 184 — recouvrement profond)
             ============================================================ */}
          <g
            id="rig-tail"
            className={`kitsune-rig-part ${tailAnimClass}`}
            style={{
              transformOrigin: '144px 184px',
              animationDelay: swinging ? '0.28s' : undefined,
            }}
          >
            {/* Attache profonde dans la hanche pour zéro jour blanc */}
            <path
              d="M 134 176 C 174 196, 224 172, 220 124 C 217 92, 188 84, 175 108 C 165 128, 166 154, 136 164 Z"
              fill={`url(#${uid}-fur)`}
              stroke="#5C1D0C"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Ombre douce sous la queue */}
            <path
              d="M 142 182 C 176 191, 212 174, 218 140 C 206 164, 176 175, 144 173 Z"
              fill={`url(#${uid}-fur-shadow)`}
              opacity="0.52"
            />
            {/* Pointe crème touffue en mèches */}
            <path
              d="M 220 124 C 217 92, 188 84, 175 108 C 173 113, 171 118, 171 123 C 179 117, 185 126, 191 119 C 197 128, 206 120, 211 128 C 216 123, 218 125, 220 124 Z"
              fill={`url(#${uid}-cream)`}
              stroke="#5C1D0C"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </g>

          {/* ============================================================
              2b. RIG-TORSO (Pivot au bassin : 120, 206) — Respiration naturelle
             ============================================================ */}
          <g
            id="rig-torso"
            className={`kitsune-rig-part ${torsoAnimClass}`}
            style={{ transformOrigin: '120px 206px' }}
          >
            {/* Hanches / pattes arrière assises (recouvrent le corps) */}
            <ellipse
              cx="80"
              cy="197"
              rx="18"
              ry="15"
              fill={`url(#${uid}-fur-shadow)`}
              stroke="#5C1D0C"
              strokeWidth="3"
            />
            <ellipse
              cx="160"
              cy="197"
              rx="18"
              ry="15"
              fill={`url(#${uid}-fur-shadow)`}
              stroke="#5C1D0C"
              strokeWidth="3"
            />

            {/* Torse cartoon doux */}
            <path
              d="M 82 142 C 72 168, 74 206, 96 212 L 144 212 C 166 206, 168 168, 158 142 Z"
              fill={`url(#${uid}-fur)`}
              stroke="#5C1D0C"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />

            {/* Plastron crème touffu */}
            <path
              d="M 96 148 L 144 148 C 148 166, 142 183, 136 189 L 127 182 L 120 193 L 113 182 L 104 189 C 98 183, 92 166, 96 148 Z"
              fill={`url(#${uid}-cream)`}
            />

            {/* Foulard / col aventurier recouvrant parfaitement l'articulation du cou */}
            <g>
              <path
                d="M 140 148 L 160 163 L 150 171 L 134 156 Z"
                fill="#0284C7"
                stroke="#0C4A6E"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M 82 140 Q 120 156, 158 140 L 150 156 Q 120 174, 90 156 Z"
                fill={`url(#${uid}-scarf)`}
                stroke="#0C4A6E"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <circle cx="120" cy="157" r="7.5" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
              <polygon
                points="120,151.5 121.8,155 125.5,155.5 122.8,158 123.5,161.5 120,159.8 116.5,161.5 117.2,158 114.5,155.5 118.2,155"
                fill="#FFFBEB"
              />
            </g>

            {/* ============================================================
                2c. RIG-PAWS (Pivots aux épaules — masquables en posture Coucou)
               ============================================================ */}
            {!hideFrontPaws && (
              <g id="rig-paws" className="kitsune-rig-part" style={{ transformOrigin: '120px 168px' }}>
                {/* Patte avant gauche */}
                <path
                  d="M 92 174 L 88 212 C 88 218, 108 218, 108 212 L 106 174"
                  fill={`url(#${uid}-fur)`}
                  stroke="#5C1D0C"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M 88.5 197 L 88 212 C 88 218, 108 218, 108 212 L 107.2 197 Q 98 201, 88.5 197 Z"
                  fill="#3B1106"
                  stroke="#5C1D0C"
                  strokeWidth="2.5"
                />
                <line x1="95" y1="211" x2="95" y2="216" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
                <line x1="101" y1="211" x2="101" y2="216" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />

                {/* Patte avant droite (sauf levée en mode thinking/detective) */}
                {mood !== 'thinking' && activeExpression !== 'detective' && (
                  <>
                    <path
                      d="M 134 174 L 132 212 C 132 218, 152 218, 152 212 L 148 174"
                      fill={`url(#${uid}-fur)`}
                      stroke="#5C1D0C"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 132.8 197 L 132 212 C 132 218, 152 218, 152 212 L 151.5 197 Q 142 201, 132.8 197 Z"
                      fill="#3B1106"
                      stroke="#5C1D0C"
                      strokeWidth="2.5"
                    />
                    <line x1="139" y1="211" x2="139" y2="216" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
                    <line x1="145" y1="211" x2="145" y2="216" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
                  </>
                )}
              </g>
            )}

            {/* ============================================================
                2d. RIG-HEAD (Pivot au cou : 120, 144 — recouvre le col sans coupure)
               ============================================================ */}
            <g
              id="rig-head"
              className={`kitsune-rig-part ${headAnimClass}`}
              style={{
                transformOrigin: '120px 144px',
                transform: activeExpression === 'detective' ? 'rotate(-5deg)' : undefined,
              }}
            >
              {/* Cou interne chevauchant le torse pour éviter tout jour blanc */}
              <ellipse cx="120" cy="144" rx="22" ry="12" fill={`url(#${uid}-fur)`} />

              {/* RIG-EAR-LEFT (Pivot à la base : 76, 78 — chevauche le crâne) */}
              <g
                id="rig-ear-left"
                className={`kitsune-rig-part ${earLeftAnimClass}`}
                style={{
                  transformOrigin: '76px 78px',
                  animationDelay: swinging ? '0.2s' : undefined,
                }}
              >
                <path
                  d="M 66 90 C 40 62, 32 24, 42 16 C 54 10, 86 34, 96 66 Z"
                  fill={`url(#${uid}-fur)`}
                  stroke="#5C1D0C"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 42 16 C 36 21, 37 34, 44 48 Q 56 40, 66 31 C 56 20, 47 13, 42 16 Z"
                  fill="#3B1106"
                />
                <path
                  d="M 68 82 C 50 60, 45 35, 50 29 C 58 27, 78 44, 86 66 Z"
                  fill={`url(#${uid}-ear-inner)`}
                />
                <path
                  d="M 62 79 Q 56 64, 66 68 Q 62 56, 74 64 Q 74 54, 84 66 Z"
                  fill={`url(#${uid}-cream)`}
                />
              </g>

              {/* RIG-EAR-RIGHT (Pivot à la base : 164, 78 — frétillement 6.3s) */}
              <g
                id="rig-ear-right"
                className={`kitsune-rig-part ${earRightAnimClass}`}
                style={{
                  transformOrigin: '164px 78px',
                  transform: activeExpression === 'detective' ? 'rotate(10deg)' : undefined,
                  animationDelay: swinging ? '0.24s' : undefined,
                }}
              >
                <path
                  d="M 174 90 C 200 62, 208 24, 198 16 C 186 10, 154 34, 144 66 Z"
                  fill={`url(#${uid}-fur)`}
                  stroke="#5C1D0C"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 198 16 C 204 21, 203 34, 196 48 Q 184 40, 174 31 C 184 20, 193 13, 198 16 Z"
                  fill="#3B1106"
                />
                <path
                  d="M 172 82 C 190 60, 195 35, 190 29 C 182 27, 162 44, 154 66 Z"
                  fill={`url(#${uid}-ear-inner)`}
                />
                <path
                  d="M 178 79 Q 184 64, 174 68 Q 178 56, 166 64 Q 166 54, 156 66 Z"
                  fill={`url(#${uid}-cream)`}
                />
              </g>

              {/* SILHOUETTE TÊTE CARTOON DOUCE & JOUES EN MÈCHES */}
              <path
                d="M 107 48 Q 112 35, 118 44 Q 124 32, 129 45 Q 136 38, 137 49
                   C 160 54, 178 74, 180 98
                   L 194 105 L 183 114 L 192 123
                   C 178 140, 152 150, 120 150
                   C 88 150, 62 140, 48 123
                   L 57 114 L 46 105 L 60 98
                   C 62 74, 80 54, 107 48 Z"
                fill={`url(#${uid}-fur)`}
                stroke="#5C1D0C"
                strokeWidth="3.3"
                strokeLinejoin="round"
              />

              {/* Reflet doux sur le front */}
              <path
                d="M 88 62 Q 120 50, 152 62"
                stroke="#FED7AA"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
                opacity="0.55"
              />

              {/* Masque facial crème en cœur */}
              <path
                d="M 51 121 L 60 114 L 52 106
                   C 66 100, 82 102, 98 112
                   Q 120 124, 142 112
                   C 158 102, 174 100, 188 106
                   L 180 114 L 189 121
                   C 174 139, 150 149, 120 149
                   C 90 149, 66 139, 51 121 Z"
                fill={`url(#${uid}-cream)`}
              />
              <path
                d="M 51 121 C 66 139, 90 149, 120 149 C 150 149, 174 139, 189 121"
                fill="none"
                stroke="#5C1D0C"
                strokeWidth="3.3"
                strokeLinecap="round"
              />

              {/* Pommettes douces & petites moustaches */}
              <ellipse cx="77" cy="122" rx="9.5" ry="5.5" fill="#FB7185" opacity="0.38" />
              <ellipse cx="163" cy="122" rx="9.5" ry="5.5" fill="#FB7185" opacity="0.38" />
              <g stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.42">
                <line x1="53" y1="117" x2="39" y2="114" />
                <line x1="54" y1="123" x2="41" y2="124" />
                <line x1="187" y1="117" x2="201" y2="114" />
                <line x1="186" y1="123" x2="199" y2="124" />
              </g>

              {/* ============================================================
                  RIG-FACE : Yeux, paupières clignantes, eye-tracking, nez & bouche
                 ============================================================ */}
              <g id="rig-face">
                {activeExpression === 'happy' ? (
                  <g stroke="#29150E" strokeWidth="4.2" strokeLinecap="round" fill="none">
                    <path d="M 79 101 Q 92 85, 105 101" />
                    <path d="M 135 101 Q 148 85, 161 101" />
                    <path d="M 79 100 L 74 96" strokeWidth="3" />
                    <path d="M 161 100 L 166 96" strokeWidth="3" />
                  </g>
                ) : activeExpression === 'alarm' ? (
                  <g>
                    <circle cx="92" cy="97" r="13" fill="#FFFFFF" stroke="#29150E" strokeWidth="3" />
                    <circle cx="148" cy="97" r="13" fill="#FFFFFF" stroke="#29150E" strokeWidth="3" />
                    <circle cx="92" cy="97" r="6" fill="#DC2626" />
                    <circle cx="148" cy="97" r="6" fill="#DC2626" />
                    <circle cx="90" cy="94" r="2.2" fill="#FFFFFF" />
                    <circle cx="146" cy="94" r="2.2" fill="#FFFFFF" />
                  </g>
                ) : (
                  <g>
                    {/* ŒIL GAUCHE */}
                    <g>
                      <ellipse cx="92" cy="97" rx="13.5" ry="15" fill="#FFFFFF" stroke="#29150E" strokeWidth="2.8" />
                      {/* Pupille + iris avec suivi curseur fluide (±2.5px) */}
                      <g
                        style={{
                          transform: `translate(${clampedEyeX}px, ${clampedEyeY}px)`,
                          transition: 'transform 130ms ease-out',
                        }}
                      >
                        <ellipse
                          cx={mood === 'thinking' ? 95 : 93}
                          cy={mood === 'thinking' ? 94 : 98}
                          rx="9.5"
                          ry="11"
                          fill={`url(#${uid}-iris)`}
                        />
                        <ellipse
                          cx={mood === 'thinking' ? 95 : 93}
                          cy={mood === 'thinking' ? 94 : 98}
                          rx="5.5"
                          ry="6.8"
                          fill="#1C0F0A"
                        />
                        {activeExpression === 'starry' ? (
                          <polygon
                            points="93,90 95,95 100,96 96,99.5 97,104.5 93,101.8 89,104.5 90,99.5 86,96 91,95"
                            fill="#FDE047"
                          />
                        ) : (
                          <>
                            <ellipse
                              cx={mood === 'thinking' ? 91 : 89}
                              cy={mood === 'thinking' ? 89 : 92}
                              rx="3.4"
                              ry="2.6"
                              fill="#FFFFFF"
                            />
                            <circle
                              cx={mood === 'thinking' ? 98 : 96}
                              cy={mood === 'thinking' ? 99 : 103}
                              r="1.6"
                              fill="#FFFFFF"
                            />
                          </>
                        )}
                      </g>
                      {/* Paupière gauche qui cligne naturellement */}
                      <g
                        className={`kitsune-rig-part ${blinkClass}`}
                        style={{ transformOrigin: '92px 84px' }}
                      >
                        <ellipse cx="92" cy="97" rx="14.2" ry="15.4" fill={`url(#${uid}-fur)`} />
                        <path d="M 78 99 Q 92 108, 106 99" fill="none" stroke="#29150E" strokeWidth="3.4" strokeLinecap="round" />
                      </g>
                      <path d="M 78 93 C 82 80, 102 80, 106 93" fill="none" stroke="#29150E" strokeWidth="3.6" strokeLinecap="round" />
                    </g>

                    {/* ŒIL DROIT (ou clin d'œil en mode wink) */}
                    {activeExpression === 'wink' ? (
                      <g stroke="#29150E" strokeWidth="4" strokeLinecap="round" fill="none">
                        <path d="M 135 99 Q 148 89, 161 99" />
                        <path d="M 161 98 L 166 94" strokeWidth="2.8" />
                      </g>
                    ) : (
                      <g>
                        <ellipse cx="148" cy="97" rx="13.5" ry="15" fill="#FFFFFF" stroke="#29150E" strokeWidth="2.8" />
                        <g
                          style={{
                            transform: `translate(${clampedEyeX}px, ${clampedEyeY}px)`,
                            transition: 'transform 130ms ease-out',
                          }}
                        >
                          <ellipse
                            cx={mood === 'thinking' ? 151 : 147}
                            cy={mood === 'thinking' ? 94 : 98}
                            rx="9.5"
                            ry="11"
                            fill={`url(#${uid}-iris)`}
                          />
                          <ellipse
                            cx={mood === 'thinking' ? 151 : 147}
                            cy={mood === 'thinking' ? 94 : 98}
                            rx="5.5"
                            ry="6.8"
                            fill="#1C0F0A"
                          />
                          {activeExpression === 'starry' ? (
                            <polygon
                              points="147,90 149,95 154,96 150,99.5 151,104.5 147,101.8 143,104.5 144,99.5 140,96 145,95"
                              fill="#FDE047"
                            />
                          ) : (
                            <>
                              <ellipse
                                cx={mood === 'thinking' ? 147 : 143}
                                cy={mood === 'thinking' ? 89 : 92}
                                rx="3.4"
                                ry="2.6"
                                fill="#FFFFFF"
                              />
                              <circle
                                cx={mood === 'thinking' ? 154 : 150}
                                cy={mood === 'thinking' ? 99 : 103}
                                r="1.6"
                                fill="#FFFFFF"
                              />
                            </>
                          )}
                        </g>
                        {/* Paupière droite qui cligne */}
                        <g
                          className={`kitsune-rig-part ${blinkClass}`}
                          style={{ transformOrigin: '148px 84px' }}
                        >
                          <ellipse cx="148" cy="97" rx="14.2" ry="15.4" fill={`url(#${uid}-fur)`} />
                          <path d="M 134 99 Q 148 108, 162 99" fill="none" stroke="#29150E" strokeWidth="3.4" strokeLinecap="round" />
                        </g>
                        <path d="M 134 93 C 138 80, 158 80, 162 93" fill="none" stroke="#29150E" strokeWidth="3.6" strokeLinecap="round" />
                      </g>
                    )}

                    {/* Sourcils expressifs */}
                    {activeExpression === 'detective' || mood === 'thinking' ? (
                      <>
                        <path d="M 80 77 Q 92 71, 104 78" fill="none" stroke="#5C1D0C" strokeWidth="3.2" strokeLinecap="round" />
                        <path d="M 136 80 Q 148 77, 160 73" fill="none" stroke="#5C1D0C" strokeWidth="3.2" strokeLinecap="round" />
                      </>
                    ) : mood === 'encouraging' ? (
                      <>
                        <path d="M 79 81 Q 91 75, 104 78" fill="none" stroke="#5C1D0C" strokeWidth="3" strokeLinecap="round" />
                        <path d="M 161 81 Q 149 75, 136 78" fill="none" stroke="#5C1D0C" strokeWidth="3" strokeLinecap="round" />
                      </>
                    ) : (
                      <>
                        <path d="M 81 78 Q 92 73, 103 78" fill="none" stroke="#5C1D0C" strokeWidth="3" strokeLinecap="round" />
                        <path d="M 137 78 Q 148 73, 159 78" fill="none" stroke="#5C1D0C" strokeWidth="3" strokeLinecap="round" />
                      </>
                    )}
                  </g>
                )}

                {/* Lunettes star aviateur (Mode Victory sans tenue quotidienne prioritaire) */}
                {mood === 'victory' && !dailyOutfit && (
                  <g className="drop-shadow-md">
                    <path
                      d="M 71 86 L 111 86 L 108 108 C 103 114, 77 114, 73 106 Z"
                      fill={`url(#${uid}-shades)`}
                      stroke="#FBBF24"
                      strokeWidth="3"
                    />
                    <path
                      d="M 129 86 L 169 86 L 167 106 C 163 114, 137 114, 132 108 Z"
                      fill={`url(#${uid}-shades)`}
                      stroke="#FBBF24"
                      strokeWidth="3"
                    />
                    <path d="M 111 92 Q 120 88, 129 92" fill="none" stroke="#FBBF24" strokeWidth="3" />
                    <polygon points="78,89 85,89 97,109 90,109" fill="#FFFFFF" opacity="0.5" className="animate-shine" />
                    <polygon points="136,89 143,89 155,109 148,109" fill="#FFFFFF" opacity="0.5" className="animate-shine" />
                  </g>
                )}

                {/* Truffe 3D brillante & Bouche */}
                <g>
                  <path
                    d="M 112 115 Q 120 111, 128 115 Q 129 123, 120 126 Q 111 123, 112 115 Z"
                    fill="#1E293B"
                  />
                  <ellipse cx="117.5" cy="116.5" rx="3" ry="1.6" fill="#FFFFFF" opacity="0.85" />

                  {activeExpression === 'happy' || activeExpression === 'starry' ? (
                    <g>
                      <path
                        d="M 106 128 Q 120 144, 134 128 Q 120 132, 106 128 Z"
                        fill="#991B1B"
                        stroke="#5C1D0C"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                      <path d="M 112 134 Q 120 141, 128 134 Q 120 131, 112 134 Z" fill="#FB7185" />
                    </g>
                  ) : activeExpression === 'detective' || mood === 'thinking' ? (
                    <path
                      d="M 112 132 Q 120 129, 128 132"
                      fill="none"
                      stroke="#5C1D0C"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  ) : activeExpression === 'alarm' ? (
                    <ellipse cx="120" cy="134" rx="6" ry="5.5" fill="#991B1B" stroke="#5C1D0C" strokeWidth="2.2" />
                  ) : (
                    <path
                      d="M 107 129 Q 113.5 136, 120 130 Q 126.5 136, 133 129"
                      fill="none"
                      stroke="#5C1D0C"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </g>
              </g>

              {/* ============================================================
                  RIG-ACCESSORY-HEAD (Ancré DANS rig-head : suit chaque inclinaison !)
                  7 tenues cartoon quotidiennes + masque super-héros
                 ============================================================ */}
              <g id="rig-accessory-head">
                {/* 1. SOCCER : Bandeau sport rouge & blanc */}
                {dailyOutfit === 'soccer' && (
                  <g>
                    <path
                      d="M 65 73 Q 120 55, 175 73 L 172 84 Q 120 67, 68 84 Z"
                      fill="#EF4444"
                      stroke="#7F1D1D"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 67 78 Q 120 61, 173 78"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <circle cx="120" cy="70" r="6" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" />
                  </g>
                )}

                {/* 2. WIZARD : Chapeau de magicien étoilé */}
                {dailyOutfit === 'wizard' && (
                  <g transform="translate(0, -6)">
                    {/* Bord du chapeau */}
                    <ellipse
                      cx="120"
                      cy="62"
                      rx="52"
                      ry="12"
                      fill={`url(#${uid}-wizard)`}
                      stroke="#1E1B4B"
                      strokeWidth="2.8"
                    />
                    {/* Cône courbé cartoon */}
                    <path
                      d="M 85 59 C 92 26, 118 4, 152 10 C 142 22, 146 38, 154 59 Z"
                      fill={`url(#${uid}-wizard)`}
                      stroke="#1E1B4B"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    {/* Ruban doré */}
                    <path
                      d="M 87 56 Q 120 66, 153 56 L 154 62 Q 120 72, 86 62 Z"
                      fill="#F59E0B"
                      stroke="#92400E"
                      strokeWidth="2"
                    />
                    {/* Étoiles brodées */}
                    <polygon
                      points="114,28 116,33 121,34 117,37 118,42 114,39 110,42 111,37 107,34 112,33"
                      fill="#FDE047"
                    />
                    <circle cx="136" cy="40" r="2.8" fill="#FDE047" />
                    <circle cx="101" cy="46" r="2.2" fill="#BAE6FD" />
                  </g>
                )}

                {/* 3. ASTRONAUT : Casque bulle transparent avec reflet */}
                {dailyOutfit === 'astronaut' && (
                  <g>
                    {/* Bulle de verre transparente */}
                    <circle
                      cx="120"
                      cy="96"
                      r="68"
                      fill={`url(#${uid}-bubble)`}
                      stroke="#38BDF8"
                      strokeWidth="3.2"
                    />
                    {/* Reflet courbe brillant */}
                    <path
                      d="M 76 58 C 88 42, 112 36, 134 40"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      opacity="0.8"
                    />
                    <circle cx="69" cy="69" r="3.5" fill="#FFFFFF" opacity="0.8" />
                    {/* Anneau de col métallique */}
                    <path
                      d="M 74 148 Q 120 162, 166 148"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 74 148 Q 120 162, 166 148"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </g>
                )}

                {/* 4. ARTIST : Béret d'artiste rouge rubis */}
                {dailyOutfit === 'artist' && (
                  <g transform="translate(-4, -3) rotate(-8 120 52)">
                    <path
                      d="M 68 58 C 62 34, 98 20, 136 26 C 166 31, 178 48, 164 60 C 142 66, 92 66, 68 58 Z"
                      fill="#E11D48"
                      stroke="#881337"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    {/* Petite tige du béret */}
                    <path d="M 118 24 Q 122 14, 128 16" fill="none" stroke="#881337" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M 84 44 Q 116 32, 148 40" fill="none" stroke="#FDA4AF" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
                  </g>
                )}

                {/* 5. CHEF : Toque de pâtissier + vapeur douce */}
                {dailyOutfit === 'chef' && (
                  <g transform="translate(0, -6)">
                    <path
                      d="M 88 58 C 72 46, 78 24, 98 24 C 106 12, 134 12, 142 24 C 162 24, 168 46, 152 58 Z"
                      fill="#FFFFFF"
                      stroke="#94A3B8"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    {/* Bandeau de la toque */}
                    <path
                      d="M 88 54 Q 120 62, 152 54 L 150 66 Q 120 73, 90 66 Z"
                      fill="#F8FAFC"
                      stroke="#94A3B8"
                      strokeWidth="2.6"
                    />
                    <line x1="106" y1="30" x2="108" y2="54" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                    <line x1="120" y1="26" x2="120" y2="56" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                    <line x1="134" y1="30" x2="132" y2="54" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                    {/* Petite vapeur douce */}
                    {showDailyProps && !isCalm && (
                      <g className="kitsune-steam" style={{ transformOrigin: '166px 32px' }}>
                        <path d="M 164 42 Q 160 34, 166 28 Q 172 22, 166 16" fill="none" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
                        <path d="M 176 46 Q 172 38, 178 32" fill="none" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
                      </g>
                    )}
                  </g>
                )}

                {/* 6. DJ : Casque audio stylé + mini-notes */}
                {dailyOutfit === 'dj' && (
                  <g>
                    {/* Arceau */}
                    <path
                      d="M 54 96 C 50 32, 190 32, 186 96"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 60 88 C 60 40, 180 40, 180 88"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    {/* Écouteur gauche */}
                    <rect x="44" y="84" width="16" height="34" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.4" />
                    <rect x="49" y="92" width="5" height="18" rx="2.5" fill="#22D3EE" />
                    {/* Écouteur droit */}
                    <rect x="180" y="84" width="16" height="34" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.4" />
                    <rect x="186" y="92" width="5" height="18" rx="2.5" fill="#22D3EE" />
                    {/* Mini-notes flottantes */}
                    {showDailyProps && !isCalm && (
                      <g className="kitsune-note-float" style={{ transformOrigin: '198px 54px' }}>
                        <text x="192" y="58" fontSize="18" fontWeight="900" fill="#0284C7">♪</text>
                        <text x="206" y="42" fontSize="15" fontWeight="900" fill="#6366F1">♫</text>
                      </g>
                    )}
                  </g>
                )}

                {/* 7. SUPERHERO / REDEMPTION : Masque domino + éclair */}
                {(dailyOutfit === 'superhero' || mood === 'redemption') && (
                  <g>
                    <path
                      d="M 61 88 C 77 76, 103 80, 120 92 C 137 80, 163 76, 179 88 C 183 104, 165 116, 145 112 C 131 110, 125 104, 120 104 C 115 104, 109 110, 95 112 C 75 116, 57 104, 61 88 Z"
                      fill="#DC2626"
                      stroke="#7F1D1D"
                      strokeWidth="2.5"
                      fillOpacity="0.92"
                    />
                    {/* Trous du masque pour laisser voir les yeux expressifs */}
                    <ellipse cx="92" cy="97" rx="14.5" ry="13.5" fill="none" stroke="#7F1D1D" strokeWidth="2.2" />
                    <ellipse cx="148" cy="97" rx="14.5" ry="13.5" fill="none" stroke="#7F1D1D" strokeWidth="2.2" />
                    <polygon points="120,73 115,84 121,84 118,93 127,81 121,81" fill="#FACC15" />
                  </g>
                )}

                {/* Clin d'œil saisonnier discret (si pas de casque bulle) */}
                {season && dailyOutfit !== 'astronaut' && !exerciseCalm && (
                  <g opacity="0.9">
                    {season === 'winter' && (
                      <g transform="translate(178, 52)" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round">
                        <line x1="-6" y1="0" x2="6" y2="0" />
                        <line x1="0" y1="-6" x2="0" y2="6" />
                        <line x1="-4" y1="-4" x2="4" y2="4" />
                        <line x1="4" y1="-4" x2="-4" y2="4" />
                      </g>
                    )}
                    {season === 'spring' && (
                      <g transform="translate(178, 56)">
                        <circle cx="0" cy="-4" r="3.5" fill="#F9A8D4" />
                        <circle cx="4" cy="0" r="3.5" fill="#F9A8D4" />
                        <circle cx="0" cy="4" r="3.5" fill="#F9A8D4" />
                        <circle cx="-4" cy="0" r="3.5" fill="#F9A8D4" />
                        <circle cx="0" cy="0" r="2.2" fill="#FDE047" />
                      </g>
                    )}
                    {season === 'autumn' && (
                      <path
                        d="M 176 58 C 174 50, 182 46, 186 52 C 188 57, 181 62, 176 58 Z"
                        fill="#EA580C"
                        stroke="#9A3412"
                        strokeWidth="1.4"
                      />
                    )}
                    {season === 'summer' && (
                      <g transform="translate(182, 50)">
                        <circle cx="0" cy="0" r="4.5" fill="#FBBF24" />
                        <g stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round">
                          <line x1="0" y1="-8" x2="0" y2="-6.5" />
                          <line x1="0" y1="6.5" x2="0" y2="8" />
                          <line x1="-8" y1="0" x2="-6.5" y2="0" />
                          <line x1="6.5" y1="0" x2="8" y2="0" />
                        </g>
                      </g>
                    )}
                  </g>
                )}
              </g>
            </g>

            {/* LOUPE DE DÉTECTIVE BIENVEILLANT (En remédiation) */}
            {activeExpression === 'detective' && (
              <g transform="translate(154, 108) rotate(-14)" className="drop-shadow-md">
                {/* Manche bois */}
                <rect x="14" y="28" width="8" height="24" rx="4" fill="#92400E" stroke="#451A03" strokeWidth="2.2" />
                {/* Cerclage doré */}
                <circle cx="18" cy="14" r="16" fill="#E0F2FE" fillOpacity="0.65" stroke="#D97706" strokeWidth="4" />
                <circle cx="18" cy="14" r="13" fill="none" stroke="#FEF3C7" strokeWidth="1.4" />
                {/* Reflet verre */}
                <path d="M 10 9 Q 14 5, 20 7" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
              </g>
            )}

            {/* ACCESSOIRES QUOTIDIENS ANIMÉS (Accueil uniquement) */}
            {showDailyProps && dailyOutfit === 'wizard' && (
              <g transform="translate(26, 134) rotate(-24)">
                <rect x="8" y="18" width="6" height="44" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="2" />
                <polygon
                  points="11,2 14,10 22,11 16,16 18,24 11,19 4,24 6,16 0,11 8,10"
                  fill="#FDE047"
                  stroke="#B45309"
                  strokeWidth="1.8"
                  className={isCalm ? '' : 'kitsune-sparkle-twinkle'}
                  style={{ transformOrigin: '11px 13px' }}
                />
              </g>
            )}

            {showDailyProps && dailyOutfit === 'artist' && (
              <g transform="translate(28, 138) rotate(-20)">
                <rect x="8" y="18" width="6" height="42" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="2" />
                <rect x="7" y="13" width="8" height="7" rx="1.5" fill="#CBD5E1" stroke="#475569" strokeWidth="1.8" />
                <path d="M 7 13 C 6 4, 14 0, 16 6 C 17 10, 15 13, 15 13 Z" fill="#06B6D4" stroke="#0E7490" strokeWidth="1.8" />
              </g>
            )}

            {/* Accessoires contextuels existants (gamer / alarm) */}
            {activeAccessory === 'gamer' && (
              <g transform="translate(85, 166)" className="drop-shadow-lg">
                <path
                  d="M 14 14 C 6 24, 0 46, 14 50 C 24 52, 30 38, 35 30 C 40 38, 46 52, 56 50 C 70 46, 64 24, 56 14 C 48 8, 22 8, 14 14 Z"
                  fill="#1E1B4B"
                  stroke="#6366F1"
                  strokeWidth="2.6"
                />
                <rect x="28" y="12" width="14" height="4" rx="2" fill="#38BDF8" />
                <circle cx="21" cy="23" r="4.5" fill="#334155" />
                <circle cx="49" cy="21" r="2.6" fill="#F472B6" />
                <circle cx="44" cy="26" r="2.6" fill="#38BDF8" />
                <circle cx="54" cy="26" r="2.6" fill="#34D399" />
                <circle cx="49" cy="31" r="2.6" fill="#FBBF24" />
              </g>
            )}

            {activeAccessory === 'alarm' && (
              <g transform="translate(154, 138)" className="animate-wiggle drop-shadow-xl">
                <circle cx="10" cy="5" r="7" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
                <circle cx="36" cy="5" r="7" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
                <circle cx="23" cy="24" r="18" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.6" />
                <circle cx="23" cy="24" r="13.5" fill="#FFFFFF" />
                <line x1="23" y1="24" x2="23" y2="15" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="23" y1="24" x2="30" y2="24" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            )}
          </g>
        </g>

        {/* ============================================================
            2e. BALLON DE FOOT REBONDISSANT 3D CARTOON (Ancré au sol, indépendant du torse)
           ============================================================ */}
        {showDailyProps && dailyOutfit === 'soccer' && (
          <g>
            {/* Ombre elliptique au sol synchronisée au rebond */}
            {!hideShadow && (
              <g
                className={`kitsune-rig-part ${isCalm ? '' : 'kitsune-ball-shadow'}`}
                style={{ transformOrigin: '40px 218px' }}
              >
                <ellipse cx="40" cy="218" rx="16.5" ry="4.2" fill="#9A3412" opacity="0.24" />
              </g>
            )}

            {/* Enveloppe de rebond + squash & stretch ancrée au point de contact au sol (40, 214) */}
            <g
              className={`kitsune-rig-part ${isCalm ? '' : 'kitsune-ball-bounce'}`}
              style={{ transformOrigin: '40px 214px' }}
            >
              {/* Sphère de base */}
              <circle cx="40" cy="196" r="18" fill={`url(#${uid}-ball-base)`} />

              {/* Panneaux Telstar découpés dans la sphère + rotation fluide autour du centre exact */}
              <g clipPath={`url(#${uid}-ball-clip-home)`}>
                <g
                  className={`kitsune-rig-part ${isCalm ? '' : 'kitsune-ball-spin'}`}
                  style={{ transformOrigin: '40px 196px' }}
                >
                  {/* Coutures courbes entre le pentagone central et les 5 pentagones périphériques */}
                  <g stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" fill="none">
                    <line x1="40" y1="189.5" x2="40" y2="181" />
                    <line x1="46.2" y1="194" x2="54.2" y2="191.4" />
                    <line x1="43.8" y1="201.3" x2="48.8" y2="208.1" />
                    <line x1="36.2" y1="201.3" x2="31.2" y2="208.1" />
                    <line x1="33.8" y1="194" x2="25.8" y2="191.4" />
                  </g>

                  {/* Pentagone central */}
                  <polygon
                    points="40,189.5 46.2,194 43.8,201.3 36.2,201.3 33.8,194"
                    fill="#1E293B"
                    stroke="#0F172A"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />

                  {/* 5 pentagones périphériques épousant la courbure de la sphère */}
                  <polygon points="40,181 46,177 44,173 36,173 34,177" fill="#1E293B" />
                  <polygon points="54.2,191.4 59.5,195 60,187 56.5,183.5" fill="#1E293B" />
                  <polygon points="48.8,208.1 55.5,209 53,215.5 46,214.5" fill="#1E293B" />
                  <polygon points="31.2,208.1 34,214.5 27,215.5 24.5,209" fill="#1E293B" />
                  <polygon points="25.8,191.4 23.5,183.5 20,187 20.5,195" fill="#1E293B" />
                </g>
              </g>

              {/* Ombrage sphérique fixe (direction de lumière constante) */}
              <circle cx="40" cy="196" r="18" fill={`url(#${uid}-ball-shade)`} />

              {/* Reflet spéculaire brillant cartoon en haut à gauche */}
              <path
                d="M 29.5 188.5 C 32 183.5, 37.5 181.5, 43 182.5"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.88"
              />
              <circle cx="27.5" cy="193" r="1.7" fill="#FFFFFF" opacity="0.82" />

              {/* Contour net harmonisé avec le trait de Kitsune */}
              <circle cx="40" cy="196" r="18" fill="none" stroke="#1E293B" strokeWidth="2.6" />
            </g>
          </g>
        )}

        {/* ============================================================
            3. EFFETS PONCTUELS DE RÉACTION & CÉLÉBRATIONS (Non-bloquants)
           ============================================================ */}
        {/* Ballon en cloche (Combo 3 foot) — même modélisation 3D soignée */}
        {reaction === 'celebrate_soccer' && (
          <g className="kitsune-rig-part kitsune-soccer-lob" style={{ transformOrigin: '120px 96px' }}>
            <circle cx="120" cy="96" r="17" fill={`url(#${uid}-ball-base)`} />
            <g clipPath={`url(#${uid}-ball-clip-lob)`}>
              <g stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" fill="none">
                <line x1="120" y1="89.8" x2="120" y2="81.8" />
                <line x1="125.9" y1="94.1" x2="133.5" y2="91.6" />
                <line x1="123.6" y1="101" x2="128.4" y2="107.5" />
                <line x1="116.4" y1="101" x2="111.6" y2="107.5" />
                <line x1="114.1" y1="94.1" x2="106.5" y2="91.6" />
              </g>
              <polygon
                points="120,89.8 125.9,94.1 123.6,101 116.4,101 114.1,94.1"
                fill="#1E293B"
                stroke="#0F172A"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              <polygon points="120,81.8 125.5,78 123.8,74 116.2,74 114.5,78" fill="#1E293B" />
              <polygon points="133.5,91.6 138.5,95 139,87.5 135.5,84" fill="#1E293B" />
              <polygon points="128.4,107.5 134.8,108.4 132.5,114.5 125.8,113.5" fill="#1E293B" />
              <polygon points="111.6,107.5 114.2,113.5 107.5,114.5 105.2,108.4" fill="#1E293B" />
              <polygon points="106.5,91.6 104.5,84 101,87.5 101.5,95" fill="#1E293B" />
            </g>
            <circle cx="120" cy="96" r="17" fill={`url(#${uid}-ball-shade)`} />
            <path
              d="M 110 89 C 112.4 84.3, 117.6 82.4, 122.8 83.3"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.88"
            />
            <circle cx="120" cy="96" r="17" fill="none" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        )}

        {/* Tourbillon d'étoiles magiques (Combo 3 magie) */}
        {reaction === 'celebrate_magic' && (
          <g className="kitsune-rig-part kitsune-magic-orbit" style={{ transformOrigin: '120px 108px' }}>
            <path d="M 42 74 L 46 84 L 56 88 L 46 92 L 42 102 L 38 92 L 28 88 L 38 84 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
            <path d="M 196 68 L 199 76 L 207 79 L 199 82 L 196 90 L 193 82 L 185 79 L 193 76 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.2" />
            <path d="M 120 14 L 123 22 L 131 25 L 123 28 L 120 36 L 117 28 L 109 25 L 117 22 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1.2" />
            <circle cx="72" cy="40" r="4" fill="#FDE047" />
            <circle cx="174" cy="126" r="4.5" fill="#A78BFA" />
          </g>
        )}

        {/* Cœur / étoile flottant lors du clin d'œil Boop */}
        {reaction === 'boop_wink' && (
          <g className="kitsune-rig-part kitsune-float-heart" style={{ transformOrigin: '178px 64px' }}>
            <path
              d="M 178 72 C 178 72, 164 62, 164 53 C 164 47, 171 45, 178 51 C 185 45, 192 47, 192 53 C 192 62, 178 72, 178 72 Z"
              fill="#FB7185"
              stroke="#BE123C"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Étincelles joyeuses (Happy / Victory / Celebrate jump) */}
        {(activeExpression === 'happy' || activeExpression === 'starry') && !exerciseCalm && (
          <g className={isCalm ? '' : 'kitsune-sparkle-twinkle'} style={{ transformOrigin: '120px 60px' }}>
            <path
              d="M 32 58 L 35 66 L 43 69 L 35 72 L 32 80 L 29 72 L 21 69 L 29 66 Z"
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="1.2"
            />
            <path
              d="M 206 50 L 208.5 56.5 L 215 59 L 208.5 61.5 L 206 68 L 203.5 61.5 L 197 59 L 203.5 56.5 Z"
              fill="#38BDF8"
              stroke="#0369A1"
              strokeWidth="1.2"
            />
          </g>
        )}
      </svg>
    );
  };

  // ============================================================================
  // RENDU 2 : MENTOR 3ÈME / BREVET (DNB) — PERSONNAGE ADO STYLE WEBTOON / LO-FI
  // ============================================================================
  const renderCollegeMentor = () => {
    const wearGlasses =
      mood !== 'victory' && (activeAccessory === 'exam' || mood === 'thinking' || mood === 'idle' || mood === 'encouraging');

    return (
      <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-xl overflow-visible">
        <defs>
          {/* Halo de fond studio moderne */}
          <linearGradient id="collegeBgHalo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EEF2FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>

          {/* Sweat / Veste Varsity Indigo Nuit */}
          <linearGradient id="collegeHoodie" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="55%" stopColor="#312E81" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>

          {/* Teint naturel chaud cel-shadé */}
          <linearGradient id="collegeSkin" x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#FDE2C8" />
            <stop offset="100%" stopColor="#F0BC94" />
          </linearGradient>

          {/* Cheveux brun-expresso moderne avec reflets */}
          <linearGradient id="collegeHair" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#3F322E" />
            <stop offset="60%" stopColor="#231C1A" />
            <stop offset="100%" stopColor="#141110" />
          </linearGradient>

          {/* Découpe circulaire propre du bas du buste */}
          <clipPath id="collegePortraitClip">
            <circle cx="120" cy="122" r="102" />
          </clipPath>
        </defs>

        {/* Cercle d'arrière-plan éditorial moderne */}
        <circle
          cx="120"
          cy="122"
          r="102"
          fill="url(#collegeBgHalo)"
          stroke={mood === 'alarm' ? '#EF4444' : '#818CF8'}
          strokeWidth="3.5"
        />
        {/* Motifs géométriques subtils de fond */}
        <circle cx="182" cy="64" r="16" fill="#C7D2FE" opacity="0.45" />
        <circle cx="56" cy="84" r="10" fill="#BAE6FD" opacity="0.55" />

        <g clipPath="url(#collegePortraitClip)">
          {/* ÉPAULES & SWEAT À CAPUCHE STREETWEAR / COLLÈGE */}
          <path
            d="M 38 232 C 42 184, 68 164, 96 158 L 144 158 C 172 164, 198 184, 202 232 Z"
            fill="url(#collegeHoodie)"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* T-shirt blanc col rond sous le sweat */}
          <path
            d="M 98 158 Q 120 182, 142 158 L 134 232 L 106 232 Z"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />

          {/* Col de la capuche structuré */}
          <path
            d="M 78 164 C 84 148, 96 146, 102 158 L 94 184 Z"
            fill="#3730A3"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M 162 164 C 156 148, 144 146, 138 158 L 146 184 Z"
            fill="#3730A3"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* Bandes sport blanches sur les manches */}
          <path d="M 47 196 L 67 204" stroke="#E0E7FF" strokeWidth="4" strokeLinecap="round" />
          <path d="M 193 196 L 173 204" stroke="#E0E7FF" strokeWidth="4" strokeLinecap="round" />

          {/* Cordons blancs du sweat */}
          <line x1="104" y1="176" x2="102" y2="206" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round" />
          <line x1="136" y1="176" x2="138" y2="202" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round" />

          {/* Petit écusson géométrique Kitsune minimaliste brodé sur la poitrine (clin d'œil Académie) */}
          <g transform="translate(154, 192)">
            <polygon
              points="0,4 5,-4 10,2 15,-4 20,4 10,16"
              fill="#F59E0B"
              stroke="#FEF3C7"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>

          {/* COU & OMBRE SOUS LE MENTON */}
          <rect x="105" y="132" width="30" height="32" rx="10" fill="url(#collegeSkin)" stroke="#7C4A2D" strokeWidth="2.4" />
          <path d="M 106 140 Q 120 152, 134 140 L 134 134 L 106 134 Z" fill="#D4956A" opacity="0.65" />

          {/* CASQUE AUDIO SANS FIL AUTOUR DU COU (si pas sur les oreilles) */}
          {mood !== 'gamer' && (
            <g>
              <path
                d="M 88 158 C 86 176, 154 176, 152 158"
                fill="none"
                stroke="#0F172A"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <rect x="80" y="150" width="16" height="22" rx="7" fill="#1E293B" stroke="#0F172A" strokeWidth="2.4" />
              <rect x="83" y="154" width="4" height="14" rx="2" fill="#6366F1" />
              <rect x="144" y="150" width="16" height="22" rx="7" fill="#1E293B" stroke="#0F172A" strokeWidth="2.4" />
              <rect x="153" y="154" width="4" height="14" rx="2" fill="#6366F1" />
            </g>
          )}

          {/* CHEVEUX ARRIÈRE */}
          <path
            d="M 74 96 C 68 58, 92 38, 120 38 C 150 38, 172 58, 166 96 Z"
            fill="url(#collegeHair)"
          />

          {/* OREILLES HUMAINES STYLISÉES */}
          <path
            d="M 78 96 C 70 94, 70 114, 80 116"
            fill="url(#collegeSkin)"
            stroke="#7C4A2D"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M 162 96 C 170 94, 170 114, 160 116"
            fill="url(#collegeSkin)"
            stroke="#7C4A2D"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* CASQUE AUDIO SUR LES OREILLES EN MODE GAMER / DÉTENTE */}
          {mood === 'gamer' && (
            <g>
              <path
                d="M 72 98 C 70 36, 170 36, 168 98"
                fill="none"
                stroke="#1E293B"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <rect x="64" y="88" width="14" height="30" rx="6" fill="#0F172A" stroke="#6366F1" strokeWidth="2.2" />
              <rect x="162" y="88" width="14" height="30" rx="6" fill="#0F172A" stroke="#6366F1" strokeWidth="2.2" />
            </g>
          )}

          {/* VISAGE / MÂCHOIRE STRUCTURÉE STYLE WEBTOON */}
          <path
            d="M 79 84 C 79 60, 161 60, 161 84 L 159 108 C 157 126, 136 142, 120 143 C 104 142, 83 126, 81 108 Z"
            fill="url(#collegeSkin)"
            stroke="#7C4A2D"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* YEUX & SOURCILS STYLE WEBTOON MATURE */}
          {mood === 'happy' ? (
            <g stroke="#1E1B18" strokeWidth="3.2" strokeLinecap="round" fill="none">
              <path d="M 93 99 Q 102 91, 111 99" />
              <path d="M 129 99 Q 138 91, 147 99" />
              <path d="M 91 87 Q 102 83, 111 87" strokeWidth="2.6" />
              <path d="M 129 87 Q 138 83, 149 87" strokeWidth="2.6" />
            </g>
          ) : (
            <g>
              {/* Blanc de l'œil structuré */}
              <path
                d="M 91 96 Q 101 90, 111 96 Q 109 104, 101 104 Q 93 104, 91 96 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 129 96 Q 139 90, 149 96 Q 147 104, 139 104 Q 131 104, 129 96 Z"
                fill="#FFFFFF"
              />

              {/* Iris indigo-ardoise */}
              <circle
                cx={mood === 'thinking' ? 103 : 101}
                cy={mood === 'thinking' ? 96 : 97.5}
                r="5.2"
                fill="#312E81"
              />
              <circle
                cx={mood === 'thinking' ? 141 : 139}
                cy={mood === 'thinking' ? 96 : 97.5}
                r="5.2"
                fill="#312E81"
              />

              {/* Pupille & reflet */}
              <circle cx={mood === 'thinking' ? 103 : 101} cy={mood === 'thinking' ? 96 : 97.5} r="2.6" fill="#0F172A" />
              <circle cx={mood === 'thinking' ? 141 : 139} cy={mood === 'thinking' ? 96 : 97.5} r="2.6" fill="#0F172A" />
              <circle cx={mood === 'thinking' ? 101 : 99.2} cy={mood === 'thinking' ? 94.5 : 95.8} r="1.5" fill="#FFFFFF" />
              <circle cx={mood === 'thinking' ? 139 : 137.2} cy={mood === 'thinking' ? 94.5 : 95.8} r="1.5" fill="#FFFFFF" />

              {/* Ligne de paupière supérieure nette */}
              <path d="M 90 96 Q 101 89, 112 95.5" fill="none" stroke="#1C1917" strokeWidth="3" strokeLinecap="round" />
              <path d="M 128 95.5 Q 139 89, 150 96" fill="none" stroke="#1C1917" strokeWidth="3" strokeLinecap="round" />

              {/* Sourcils */}
              {mood === 'thinking' ? (
                <>
                  <path d="M 90 86 Q 101 84, 111 86" fill="none" stroke="#231C1A" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 129 84 Q 139 79, 150 83" fill="none" stroke="#231C1A" strokeWidth="3" strokeLinecap="round" />
                </>
              ) : mood === 'redemption' || mood === 'alarm' ? (
                <>
                  <path d="M 91 84 L 111 88" fill="none" stroke="#231C1A" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 149 84 L 129 88" fill="none" stroke="#231C1A" strokeWidth="3" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <path d="M 90 86 Q 101 82.5, 111 86" fill="none" stroke="#231C1A" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M 129 86 Q 139 82.5, 150 86" fill="none" stroke="#231C1A" strokeWidth="2.8" strokeLinecap="round" />
                </>
              )}
            </g>
          )}

          {/* NEZ MINIMALISTE WEBTOON */}
          <path
            d="M 120 100 L 118 111 L 122 112.5"
            fill="none"
            stroke="#B4764E"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* BOUCHE MATURE CONFIDENTE */}
          {mood === 'happy' || mood === 'victory' ? (
            <path
              d="M 109 122 Q 120 131, 132 121 Z"
              fill="#FFFFFF"
              stroke="#7C4A2D"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          ) : mood === 'thinking' ? (
            <path d="M 114 125 L 126 124" fill="none" stroke="#7C4A2D" strokeWidth="2.5" strokeLinecap="round" />
          ) : mood === 'encouraging' ? (
            <path d="M 111 123 Q 120 128, 129 123" fill="none" stroke="#7C4A2D" strokeWidth="2.5" strokeLinecap="round" />
          ) : mood === 'alarm' ? (
            <ellipse cx="120" cy="125" rx="4.5" ry="3.5" fill="#991B1B" />
          ) : (
            /* Demi-sourire assuré */
            <path d="M 111 123.5 Q 121 128.5, 131 121.5" fill="none" stroke="#7C4A2D" strokeWidth="2.5" strokeLinecap="round" />
          )}

          {/* LUNETTES FINES MODERNES (Mode étude / Brevet) */}
          {wearGlasses && (
            <g>
              <rect
                x="87"
                y="90"
                width="27"
                height="18"
                rx="5"
                fill="#EEF2FF"
                fillOpacity="0.18"
                stroke="#1E293B"
                strokeWidth="2.2"
              />
              <rect
                x="126"
                y="90"
                width="27"
                height="18"
                rx="5"
                fill="#EEF2FF"
                fillOpacity="0.18"
                stroke="#1E293B"
                strokeWidth="2.2"
              />
              <path d="M 114 97 Q 120 94, 126 97" fill="none" stroke="#1E293B" strokeWidth="2.2" />
              <line x1="80" y1="96" x2="87" y2="97" stroke="#1E293B" strokeWidth="2" />
              <line x1="153" y1="97" x2="160" y2="96" stroke="#1E293B" strokeWidth="2" />
              <line x1="91" y1="93" x2="97" y2="104" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.55" strokeLinecap="round" />
              <line x1="130" y1="93" x2="136" y2="104" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.55" strokeLinecap="round" />
            </g>
          )}

          {/* LUNETTES DE SOLEIL CLUBMASTER (Mode Victory) */}
          {mood === 'victory' && (
            <g className="drop-shadow-sm">
              <rect x="86" y="89" width="29" height="19" rx="4" fill="#0F172A" stroke="#4F46E5" strokeWidth="2.2" />
              <rect x="125" y="89" width="29" height="19" rx="4" fill="#0F172A" stroke="#4F46E5" strokeWidth="2.2" />
              <path d="M 115 95 L 125 95" stroke="#94A3B8" strokeWidth="2.5" />
              <polygon points="90,92 96,92 104,105 98,105" fill="#FFFFFF" opacity="0.45" />
              <polygon points="129,92 135,92 143,105 137,105" fill="#FFFFFF" opacity="0.45" />
            </g>
          )}

          {/* COUPE DE CHEVEUX MODERNE DÉGRADÉE / MÈCHES DEVANT */}
          <path
            d="M 75 94
               C 72 64, 86 40, 120 39
               C 152 39, 168 60, 165 94
               L 160 80
               C 155 72, 148 82, 143 86
               L 140 72
               C 132 78, 124 86, 117 88
               L 116 74
               C 106 80, 96 86, 89 88
               L 87 76
               C 82 81, 79 88, 75 94 Z"
            fill="url(#collegeHair)"
            stroke="#141110"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Reflet subtil moderne dans les cheveux */}
          <path
            d="M 94 54 Q 120 46, 146 56"
            fill="none"
            stroke="#6366F1"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.35"
          />

          {/* ACCESSOIRE TABLETTE NUMÉRIQUE / FICHE DNB (Mode Étude / Examen) */}
          {(activeAccessory === 'exam' || activeAccessory === 'school') && mood !== 'gamer' && mood !== 'alarm' && (
            <g transform="translate(136, 168) rotate(-10)">
              <rect x="0" y="0" width="46" height="56" rx="6" fill="#0F172A" stroke="#475569" strokeWidth="2.2" />
              <rect x="4" y="5" width="38" height="46" rx="3" fill="#1E293B" />
              <rect x="8" y="10" width="18" height="4" rx="2" fill="#818CF8" />
              <rect x="8" y="18" width="30" height="3" rx="1.5" fill="#475569" />
              <rect x="8" y="24" width="26" height="3" rx="1.5" fill="#475569" />
              <rect x="8" y="32" width="14" height="12" rx="2" fill="#312E81" stroke="#6366F1" strokeWidth="1" />
              {/* Main tenant la tablette */}
              <ellipse cx="3" cy="34" rx="7" ry="9" fill="url(#collegeSkin)" stroke="#7C4A2D" strokeWidth="2" />
            </g>
          )}

          {/* MANETTE EN MODE PAUSE ÉCRAN */}
          {activeAccessory === 'gamer' && (
            <g transform="translate(85, 174)">
              <path
                d="M 14 12 C 6 20, 2 40, 14 44 C 24 46, 30 34, 35 28 C 40 34, 46 46, 56 44 C 68 40, 64 20, 56 12 C 48 7, 22 7, 14 12 Z"
                fill="#0F172A"
                stroke="#818CF8"
                strokeWidth="2.4"
              />
              <circle cx="22" cy="21" r="4" fill="#334155" />
              <circle cx="48" cy="19" r="2.3" fill="#38BDF8" />
              <circle cx="53" cy="24" r="2.3" fill="#34D399" />
              <circle cx="43" cy="24" r="2.3" fill="#F472B6" />
              <circle cx="48" cy="29" r="2.3" fill="#FBBF24" />
            </g>
          )}
        </g>

        {/* BADGE CHRONO EN MODE ALARME */}
        {activeAccessory === 'alarm' && (
          <g transform="translate(158, 152)" className="animate-wiggle">
            <circle cx="24" cy="24" r="22" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
            <text x="24" y="28" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">
              00:00
            </text>
          </g>
        )}

        {/* ACCENTS GRAPHIQUES MINIMALISTES EN MODE HAPPY / VICTORY */}
        {(mood === 'happy' || mood === 'victory') && (
          <g className="animate-pulse">
            <path d="M 30 62 L 33 70 L 41 73 L 33 76 L 30 84 L 27 76 L 19 73 L 27 70 Z" fill="#6366F1" />
            <path d="M 208 56 L 210.5 62.5 L 217 65 L 210.5 67.5 L 208 74 L 205.5 67.5 L 199 65 L 205.5 62.5 Z" fill="#F59E0B" />
          </g>
        )}
      </svg>
    );
  };

  if (bareRig && !isCollege) {
    return renderPrimaryCartoonFox();
  }

  const isVertical = layout === 'vertical';

  const coachLabel =
    level === '3EME'
      ? 'Coach Brevet • DNB'
      : level === '6EME'
      ? 'Coach Collège • 6ème (Cycle 3)'
      : level === '5EME'
      ? 'Coach Collège • 5ème (Cycle 4)'
      : level === '4EME'
      ? 'Coach Collège • 4ème (Cycle 4)'
      : 'Coach Collège & Brevet';

  const mascotAvatar = (
    <div
      className={`relative ${sizeClasses} flex-shrink-0 cursor-pointer transition-transform duration-300 hover:scale-[1.03] ${
        isCollege
          ? `${mood === 'happy' ? 'animate-bounce-soft' : ''} ${
              mood === 'idle' ? 'animate-float' : ''
            } ${mood === 'alarm' ? 'animate-wiggle' : ''} ${
              isWiggling ? 'animate-wiggle' : ''
            }`
          : ''
      }`}
      onClick={onAvatarClick || handleSpeak}
      title={isCollege ? 'Cliquer pour écouter le conseil' : 'Clique sur Kitsune !'}
    >
      {isCollege ? renderCollegeMentor() : renderPrimaryCartoonFox()}

      {/* Bouton audio flottant uniquement lorsque la bulle de dialogue est masquée (évite tout doublon d'icône 🔊) */}
      {!showSpeechBubble && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleSpeak();
          }}
          className={`absolute -bottom-2 -right-2 text-white rounded-full p-2 shadow-md hover:scale-110 active:scale-95 transition-all ${
            isCollege
              ? 'bg-indigo-600 hover:bg-indigo-700'
              : 'bg-orange-500 hover:bg-orange-600'
          }`}
          title={isCollege ? 'Écouter le coach' : 'Écouter Kitsune'}
          aria-label={isCollege ? 'Écouter le coach' : 'Écouter Kitsune'}
        >
          <Volume2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );

  if (isVertical) {
    return (
      <div className="flex flex-col items-center gap-3 w-full select-none">
        {/* BULLE DE DIALOGUE AU-DESSUS DU PERSONNAGE (POINTE VERS LE BAS) */}
        {showSpeechBubble && (
          <div
            className={`relative w-full bg-white border-2 rounded-2xl px-4 py-3 shadow-sm animate-fade-in ${
              isCollege ? 'border-indigo-200' : 'border-orange-200'
            }`}
          >
            {isCollege && (
              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 mb-1">
                {coachLabel}
              </div>
            )}

            <div className="flex items-center justify-between gap-2.5">
              <p className="text-slate-700 text-xs sm:text-sm font-semibold leading-snug text-left">
                « {currentQuote} »
              </p>
              <button
                type="button"
                onClick={handleSpeak}
                className={`p-2 rounded-xl transition-all flex-shrink-0 shadow-sm active:scale-95 ${
                  isCollege
                    ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                    : 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                }`}
                title="Écouter la réplique"
                aria-label="Écouter la réplique"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Pointe de bulle orientée vers le renard en dessous */}
            <div
              className={`absolute left-1/2 -bottom-2.5 -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 ${
                isCollege ? 'border-t-indigo-200' : 'border-t-orange-200'
              }`}
            />
            <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-white" />
          </div>
        )}

        {mascotAvatar}
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 select-none">
      {mascotAvatar}

      {/* BULLE DE DIALOGUE ADAPTÉE AU CYCLE (DISPOSITION HORIZONTALE) */}
      {showSpeechBubble && (
        <div
          className={`relative bg-white border-2 rounded-2xl p-4 shadow-sm max-w-sm sm:max-w-md animate-fade-in ${
            isCollege ? 'border-indigo-200' : 'border-orange-200'
          }`}
        >
          <div
            className={`hidden sm:block absolute top-1/2 -left-3 -mt-2 w-0 h-0 border-t-8 border-t-transparent border-r-8 border-b-8 border-b-transparent ${
              isCollege ? 'border-r-indigo-200' : 'border-r-orange-200'
            }`}
          />
          <div className="hidden sm:block absolute top-1/2 -left-2 -mt-2 w-0 h-0 border-t-8 border-t-transparent border-r-8 border-r-white border-b-8 border-b-transparent" />

          {isCollege && (
            <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600 mb-1">
              {coachLabel}
            </div>
          )}

          <div className="flex items-start justify-between gap-2">
            <p className="text-slate-700 text-sm sm:text-base font-medium leading-relaxed">
              « {currentQuote} »
            </p>
            <button
              onClick={handleSpeak}
              className={`p-1.5 rounded-xl transition-colors flex-shrink-0 ${
                isCollege
                  ? 'text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50'
                  : 'text-orange-500 hover:text-orange-600 hover:bg-orange-50'
              }`}
              title="Écouter la réplique"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
