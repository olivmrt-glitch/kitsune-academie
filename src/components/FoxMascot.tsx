import React, { useState, useEffect } from 'react';
import { Volume2 } from 'lucide-react';
import { speakText } from '../utils/speech';
import { Level, isCollegeLevel } from '../types';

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

interface FoxMascotProps {
  mood?: FoxMood;
  accessory?: FoxAccessory;
  level?: Level;
  variant?: 'primary' | 'college';
  customMessage?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  layout?: 'horizontal' | 'vertical';
  showSpeechBubble?: boolean;
}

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
}) => {
  const activeVariant = detectDefaultVariant(level, variant);
  const isCollege = activeVariant === 'college';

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
    setIsWiggling(true);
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
  // RENDU 1 : MASCOTTE PRIMAIRE (CE1 à CM2) — KITSUNE STYLE DESSIN ANIMÉ STUDIO
  // ============================================================================
  const renderPrimaryCartoonFox = () => (
    <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-xl overflow-visible">
      <defs>
        {/* Fourrure principale orange lumineuse cartoon */}
        <linearGradient id="cartoonFurMain" x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#FFA94D" />
          <stop offset="48%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC4C08" />
        </linearGradient>

        {/* Ombrage cel-shading fourrure */}
        <linearGradient id="cartoonFurShadow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#B83B06" />
        </linearGradient>

        {/* Masque crème / ivoire doux des joues et du poitrail */}
        <linearGradient id="cartoonCream" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#FFF7ED" />
          <stop offset="100%" stopColor="#FED7AA" />
        </linearGradient>

        {/* Intérieur des oreilles corail-pêche */}
        <linearGradient id="cartoonEarInner" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>

        {/* Iris ambre doré brillant style animation */}
        <linearGradient id="cartoonIris" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="45%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#FCD34D" />
        </linearGradient>

        {/* Foulard d'aventurier turquoise / azur */}
        <linearGradient id="cartoonScarf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        {/* Cape de Super-Kitsune */}
        <linearGradient id="cartoonCape" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>

        {/* Verres lunettes star */}
        <linearGradient id="shadesLens" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Ombre portée douce au sol */}
      <ellipse cx="116" cy="222" rx="56" ry="9" fill="#9A3412" opacity="0.18" />

      {/* CAPE DE SUPER-HÉROS (Mode Redemption) */}
      {mood === 'redemption' && (
        <path
          d="M 78 148 C 42 168, 26 202, 42 214 C 78 206, 152 206, 186 214 C 202 200, 186 168, 152 148 Z"
          fill="url(#cartoonCape)"
          stroke="#5C1D0C"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}

      {/* GRANDE QUEUE TOUFFUE EN S (Animée) */}
      <g className="origin-[148px_184px] animate-tail-wag">
        {/* Base orange de la queue */}
        <path
          d="M 142 186 C 178 196, 224 170, 220 124 C 217 92, 186 84, 174 108 C 164 128, 166 154, 140 168 Z"
          fill="url(#cartoonFurMain)"
          stroke="#5C1D0C"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Ombre cel-shading sous la queue */}
        <path
          d="M 144 185 C 176 192, 212 174, 218 140 C 206 164, 176 176, 145 175 Z"
          fill="url(#cartoonFurShadow)"
          opacity="0.55"
        />
        {/* Pointe blanche découpée en mèches cartoon */}
        <path
          d="M 220 124 C 217 92, 186 84, 174 108 C 172 113, 170 118, 170 123 C 178 117, 184 126, 190 119 C 196 128, 205 120, 210 128 C 215 123, 218 125, 220 124 Z"
          fill="url(#cartoonCream)"
          stroke="#5C1D0C"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>

      {/* PATTES ARRIÈRE / HANCHES ASSISES */}
      <ellipse
        cx="76"
        cy="196"
        rx="18"
        ry="16"
        fill="url(#cartoonFurShadow)"
        stroke="#5C1D0C"
        strokeWidth="3"
      />
      <ellipse
        cx="154"
        cy="196"
        rx="18"
        ry="16"
        fill="url(#cartoonFurShadow)"
        stroke="#5C1D0C"
        strokeWidth="3"
      />

      {/* CORPS CARTOON DU RENARD */}
      <path
        d="M 78 144 C 68 168, 70 206, 92 212 L 138 212 C 160 206, 162 168, 152 144 Z"
        fill="url(#cartoonFurMain)"
        stroke="#5C1D0C"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* PLASTRON DE FOURRURE CRÈME AU POITRAIL (en mèches) */}
      <path
        d="M 92 150 L 138 150 C 142 168, 136 184, 130 190 L 122 183 L 115 194 L 108 183 L 100 190 C 94 184, 88 168, 92 150 Z"
        fill="url(#cartoonCream)"
      />

      {/* CHAUSSETTES BRUN CHOCOLAT & PATTES AVANT */}
      <g>
        {/* Patte avant gauche */}
        <path
          d="M 88 176 L 84 212 C 84 218, 104 218, 104 212 L 102 176"
          fill="url(#cartoonFurMain)"
          stroke="#5C1D0C"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 84.5 197 L 84 212 C 84 218, 104 218, 104 212 L 103.2 197 Q 94 201, 84.5 197 Z"
          fill="#3B1106"
          stroke="#5C1D0C"
          strokeWidth="2.5"
        />
        <line x1="91" y1="211" x2="91" y2="216" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
        <line x1="97" y1="211" x2="97" y2="216" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />

        {/* Patte avant droite (sauf si levée au menton en mode thinking) */}
        {mood !== 'thinking' && (
          <>
            <path
              d="M 128 176 L 126 212 C 126 218, 146 218, 146 212 L 142 176"
              fill="url(#cartoonFurMain)"
              stroke="#5C1D0C"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M 126.8 197 L 126 212 C 126 218, 146 218, 146 212 L 145.5 197 Q 136 201, 126.8 197 Z"
              fill="#3B1106"
              stroke="#5C1D0C"
              strokeWidth="2.5"
            />
            <line x1="133" y1="211" x2="133" y2="216" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
            <line x1="139" y1="211" x2="139" y2="216" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </g>

      {/* FOULARD D'AVENTURIER ÉTOILÉ (Style Dessin Animé) */}
      <g>
        {/* Pans du foulard sur le côté */}
        <path
          d="M 136 149 L 156 164 L 146 172 L 130 156 Z"
          fill="#0284C7"
          stroke="#0C4A6E"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Tour de cou en V */}
        <path
          d="M 78 142 Q 115 156, 152 142 L 144 156 Q 115 174, 86 156 Z"
          fill="url(#cartoonScarf)"
          stroke="#0C4A6E"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Petit badge étoile dorée sur le foulard */}
        <circle cx="115" cy="157" r="7.5" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
        <polygon
          points="115,151.5 116.8,155 120.5,155.5 117.8,158 118.5,161.5 115,159.8 111.5,161.5 112.2,158 109.5,155.5 113.2,155"
          fill="#FFFBEB"
        />
      </g>

      {/* GRANDE OREILLE GAUCHE SCULPTÉE + POINTE CHOCOLAT */}
      <g>
        <path
          d="M 62 86 C 36 60, 28 24, 38 16 C 50 10, 82 32, 92 60 Z"
          fill="url(#cartoonFurMain)"
          stroke="#5C1D0C"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Pointe brun foncé authentique de renard */}
        <path
          d="M 38 16 C 32 21, 33 34, 40 48 Q 52 40, 62 31 C 52 20, 43 13, 38 16 Z"
          fill="#3B1106"
        />
        {/* Intérieur corail */}
        <path
          d="M 64 78 C 46 58, 41 34, 46 28 C 54 26, 74 42, 82 62 Z"
          fill="url(#cartoonEarInner)"
        />
        {/* Touffe de fourrure crème dans l'oreille */}
        <path
          d="M 58 76 Q 52 62, 62 66 Q 58 54, 70 62 Q 70 52, 80 64 Z"
          fill="url(#cartoonCream)"
        />
      </g>

      {/* GRANDE OREILLE DROITE SCULPTÉE + ANIMATION EAR-TWITCH */}
      <g className="origin-[152px_74px] animate-ear-twitch">
        <path
          d="M 168 86 C 194 60, 202 24, 192 16 C 180 10, 148 32, 138 60 Z"
          fill="url(#cartoonFurMain)"
          stroke="#5C1D0C"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Pointe brun foncé */}
        <path
          d="M 192 16 C 198 21, 197 34, 190 48 Q 178 40, 168 31 C 178 20, 187 13, 192 16 Z"
          fill="#3B1106"
        />
        {/* Intérieur corail */}
        <path
          d="M 166 78 C 184 58, 189 34, 184 28 C 176 26, 156 42, 148 62 Z"
          fill="url(#cartoonEarInner)"
        />
        {/* Touffe crème */}
        <path
          d="M 172 76 Q 178 62, 168 66 Q 172 54, 160 62 Q 160 52, 150 64 Z"
          fill="url(#cartoonCream)"
        />
      </g>

      {/* TÊTE CARTOON SCULPTÉE AVEC HOUPPETTE & JOUES EN MÈCHES */}
      <path
        d="M 103 48 Q 108 35, 114 44 Q 120 32, 125 45 Q 132 38, 133 49
           C 156 54, 174 74, 176 98
           L 190 105 L 179 114 L 188 123
           C 174 140, 148 150, 115 150
           C 82 150, 56 140, 42 123
           L 51 114 L 40 105 L 54 98
           C 56 74, 76 54, 103 48 Z"
        fill="url(#cartoonFurMain)"
        stroke="#5C1D0C"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />

      {/* Reflet chaud sur le haut du front */}
      <path
        d="M 82 62 Q 115 50, 148 62"
        stroke="#FED7AA"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />

      {/* MASQUE FACIAL CRÈME EN FORME DE CŒUR / JOUES DU RENARD */}
      <path
        d="M 45 121 L 54 114 L 46 106
           C 60 100, 76 102, 92 112
           Q 115 124, 138 112
           C 154 102, 170 100, 184 106
           L 176 114 L 185 121
           C 170 139, 146 149, 115 149
           C 84 149, 60 139, 45 121 Z"
        fill="url(#cartoonCream)"
      />
      {/* Redessiner le contour inférieur encré par-dessus le masque crème */}
      <path
        d="M 45 121 C 60 139, 84 149, 115 149 C 146 149, 170 139, 185 121"
        fill="none"
        stroke="#5C1D0C"
        strokeWidth="3.4"
        strokeLinecap="round"
      />

      {/* POMMETTES DOUCES & MOUSTACHES CARTOON */}
      <ellipse cx="72" cy="122" rx="9" ry="5.5" fill="#FB7185" opacity="0.38" />
      <ellipse cx="158" cy="122" rx="9" ry="5.5" fill="#FB7185" opacity="0.38" />
      <g stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.45">
        <line x1="48" y1="117" x2="34" y2="114" />
        <line x1="49" y1="123" x2="36" y2="124" />
        <line x1="182" y1="117" x2="196" y2="114" />
        <line x1="181" y1="123" x2="194" y2="124" />
      </g>

      {/* MASQUE DOMINO SUPER-HÉROS (Mode Redemption) */}
      {mood === 'redemption' && (
        <g>
          <path
            d="M 56 88 C 72 76, 98 80, 115 92 C 132 80, 158 76, 174 88 C 178 104, 160 116, 140 112 C 126 110, 120 104, 115 104 C 110 104, 104 110, 90 112 C 70 116, 52 104, 56 88 Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="2.5"
          />
          <polygon points="115,74 110,85 116,85 113,94 122,82 116,82" fill="#FACC15" />
        </g>
      )}

      {/* GRANDS YEUX EXPRESSIFS STYLE ANIMATION / PIXAR */}
      {mood === 'happy' ? (
        <g stroke="#29150E" strokeWidth="4.2" strokeLinecap="round" fill="none">
          <path d="M 74 100 Q 87 85, 100 100" />
          <path d="M 130 100 Q 143 85, 156 100" />
          {/* Petits cils joyeux sur les côtés */}
          <path d="M 74 99 L 69 95" strokeWidth="3" />
          <path d="M 156 99 L 161 95" strokeWidth="3" />
        </g>
      ) : mood === 'alarm' ? (
        <g>
          <circle cx="87" cy="97" r="13" fill="#FFFFFF" stroke="#29150E" strokeWidth="3" />
          <circle cx="143" cy="97" r="13" fill="#FFFFFF" stroke="#29150E" strokeWidth="3" />
          <circle cx="87" cy="97" r="6" fill="#DC2626" />
          <circle cx="143" cy="97" r="6" fill="#DC2626" />
          <circle cx="85" cy="94" r="2.2" fill="#FFFFFF" />
          <circle cx="141" cy="94" r="2.2" fill="#FFFFFF" />
        </g>
      ) : (
        <g>
          {/* Sclérotiques blanches légèrement inclinées */}
          <ellipse cx="87" cy="97" rx="13.5" ry="15" fill="#FFFFFF" stroke="#29150E" strokeWidth="2.8" />
          <ellipse cx="143" cy="97" rx="13.5" ry="15" fill="#FFFFFF" stroke="#29150E" strokeWidth="2.8" />

          {/* Iris ambrés dégradés (regard orienté en haut en mode thinking) */}
          <ellipse
            cx={mood === 'thinking' ? 90 : 88}
            cy={mood === 'thinking' ? 94 : 98}
            rx="9.5"
            ry="11"
            fill="url(#cartoonIris)"
          />
          <ellipse
            cx={mood === 'thinking' ? 146 : 142}
            cy={mood === 'thinking' ? 94 : 98}
            rx="9.5"
            ry="11"
            fill="url(#cartoonIris)"
          />

          {/* Pupilles profondes */}
          <ellipse
            cx={mood === 'thinking' ? 90 : 88}
            cy={mood === 'thinking' ? 94 : 98}
            rx="5.5"
            ry="6.8"
            fill="#1C0F0A"
          />
          <ellipse
            cx={mood === 'thinking' ? 146 : 142}
            cy={mood === 'thinking' ? 94 : 98}
            rx="5.5"
            ry="6.8"
            fill="#1C0F0A"
          />

          {/* Doubles reflets brillants (catchlights cartoon) */}
          <ellipse cx={mood === 'thinking' ? 86 : 84} cy={mood === 'thinking' ? 89 : 92} rx="3.4" ry="2.6" fill="#FFFFFF" />
          <circle cx={mood === 'thinking' ? 93 : 91} cy={mood === 'thinking' ? 99 : 103} r="1.6" fill="#FFFFFF" />

          <ellipse cx={mood === 'thinking' ? 142 : 138} cy={mood === 'thinking' ? 89 : 92} rx="3.4" ry="2.6" fill="#FFFFFF" />
          <circle cx={mood === 'thinking' ? 149 : 145} cy={mood === 'thinking' ? 99 : 103} r="1.6" fill="#FFFFFF" />

          {/* Arche supérieure de cils cartoon épaisse */}
          <path d="M 73 93 C 77 80, 97 80, 101 93" fill="none" stroke="#29150E" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M 129 93 C 133 80, 153 80, 157 93" fill="none" stroke="#29150E" strokeWidth="3.8" strokeLinecap="round" />

          {/* Sourcils expressifs */}
          {mood === 'thinking' ? (
            <>
              <path d="M 75 77 Q 87 70, 99 77" fill="none" stroke="#5C1D0C" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M 131 80 Q 143 78, 155 74" fill="none" stroke="#5C1D0C" strokeWidth="3.2" strokeLinecap="round" />
            </>
          ) : mood === 'encouraging' ? (
            <>
              <path d="M 74 81 Q 86 75, 99 78" fill="none" stroke="#5C1D0C" strokeWidth="3" strokeLinecap="round" />
              <path d="M 156 81 Q 144 75, 131 78" fill="none" stroke="#5C1D0C" strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M 76 78 Q 87 73, 98 78" fill="none" stroke="#5C1D0C" strokeWidth="3" strokeLinecap="round" />
              <path d="M 132 78 Q 143 73, 154 78" fill="none" stroke="#5C1D0C" strokeWidth="3" strokeLinecap="round" />
            </>
          )}
        </g>
      )}

      {/* LUNETTES DE STAR AVIATEUR (Mode Victory) */}
      {mood === 'victory' && (
        <g className="drop-shadow-md">
          <path
            d="M 66 86 L 106 86 L 103 108 C 98 114, 72 114, 68 106 Z"
            fill="url(#shadesLens)"
            stroke="#FBBF24"
            strokeWidth="3"
          />
          <path
            d="M 124 86 L 164 86 L 162 106 C 158 114, 132 114, 127 108 Z"
            fill="url(#shadesLens)"
            stroke="#FBBF24"
            strokeWidth="3"
          />
          <path d="M 106 92 Q 115 88, 124 92" fill="none" stroke="#FBBF24" strokeWidth="3" />
          <polygon points="73,89 80,89 92,109 85,109" fill="#FFFFFF" opacity="0.5" className="animate-shine" />
          <polygon points="131,89 138,89 150,109 143,109" fill="#FFFFFF" opacity="0.5" className="animate-shine" />
        </g>
      )}

      {/* TRUFFE / NEZ 3D BRILLANT & BOUCHE EXPRESSIVE */}
      <g>
        <path
          d="M 107 115 Q 115 111, 123 115 Q 124 123, 115 126 Q 106 123, 107 115 Z"
          fill="#1E293B"
        />
        <ellipse cx="112.5" cy="116.5" rx="3" ry="1.6" fill="#FFFFFF" opacity="0.85" />

        {mood === 'happy' || mood === 'victory' ? (
          <g>
            <path
              d="M 101 128 Q 115 144, 129 128 Q 115 132, 101 128 Z"
              fill="#991B1B"
              stroke="#5C1D0C"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M 107 134 Q 115 141, 123 134 Q 115 131, 107 134 Z" fill="#FB7185" />
          </g>
        ) : mood === 'thinking' ? (
          <path
            d="M 108 132 Q 116 129, 123 133"
            fill="none"
            stroke="#5C1D0C"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ) : mood === 'alarm' ? (
          <ellipse cx="115" cy="134" rx="6" ry="5.5" fill="#991B1B" stroke="#5C1D0C" strokeWidth="2.2" />
        ) : (
          /* Sourire en "w" malicieux de renard cartoon */
          <path
            d="M 102 129 Q 108.5 136, 115 130 Q 121.5 136, 128 129"
            fill="none"
            stroke="#5C1D0C"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>

      {/* PATTE LEVÉE AU MENTON EN MODE RÉFLEXION */}
      {mood === 'thinking' && (
        <g>
          <path
            d="M 142 172 C 152 156, 142 138, 127 136"
            fill="none"
            stroke="url(#cartoonFurMain)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 142 172 C 152 156, 142 138, 127 136"
            fill="none"
            stroke="#5C1D0C"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="126" cy="136" r="7.5" fill="#3B1106" stroke="#5C1D0C" strokeWidth="2.4" />
        </g>
      )}

      {/* ACCESSOIRE : TOQUE / CASQUETTE CHAMPION (Mode Évaluation) */}
      {activeAccessory === 'exam' && (
        <g transform="translate(0, -4)" className="drop-shadow-md">
          <polygon
            points="115,24 162,40 115,54 68,40"
            fill="#4F46E5"
            stroke="#1E1B4B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M 92 47 L 92 58 Q 115 65, 138 58 L 138 47 Z"
            fill="#312E81"
            stroke="#1E1B4B"
            strokeWidth="2.5"
          />
          <path d="M 115 39 Q 142 45, 148 64" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="148" cy="66" r="4" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
        </g>
      )}

      {/* ACCESSOIRE : CARNET À SPIRALE & GROS CRAYON CARTOON (Mode Entraînement) */}
      {activeAccessory === 'school' && (
        <g transform="translate(148, 148) rotate(-14)" className="drop-shadow-md">
          <rect x="0" y="0" width="32" height="40" rx="5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="5" y="5" width="22" height="30" rx="2" fill="#FFFFFF" />
          <line x1="9" y1="13" x2="23" y2="13" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="9" y1="20" x2="23" y2="20" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="9" y1="27" x2="18" y2="27" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
          {/* Crayon cartoon */}
          <g transform="translate(-14, 6) rotate(-18)">
            <rect x="0" y="6" width="8" height="26" rx="1.5" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
            <rect x="0" y="28" width="8" height="6" rx="1.5" fill="#FB7185" stroke="#9F1239" strokeWidth="1.8" />
            <polygon points="0,6 4,-2 8,6" fill="#FDE68A" stroke="#92400E" strokeWidth="1.8" />
            <polygon points="2.5,1 4,-2 5.5,1" fill="#1E293B" />
          </g>
        </g>
      )}

      {/* ACCESSOIRE : MANETTE SANS FIL (Mode Gamer) */}
      {activeAccessory === 'gamer' && (
        <g transform="translate(80, 166)" className="drop-shadow-lg">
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

      {/* ACCESSOIRE : RÉVEIL CARTOON QUI SONNE (Mode Alarme) */}
      {activeAccessory === 'alarm' && (
        <g transform="translate(150, 138)" className="animate-wiggle drop-shadow-xl">
          <path d="M 0 0 Q -7 8, -3 16" fill="none" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 46 0 Q 53 8, 49 16" fill="none" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="10" cy="5" r="7" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
          <circle cx="36" cy="5" r="7" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
          <circle cx="23" cy="24" r="18" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.6" />
          <circle cx="23" cy="24" r="13.5" fill="#FFFFFF" />
          <line x1="23" y1="24" x2="23" y2="15" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="23" y1="24" x2="30" y2="24" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {/* ÉTOILES VECTORIELLES ÉTINCELANTES (Happy / Victory) */}
      {(mood === 'happy' || mood === 'victory') && (
        <g className="animate-pulse">
          <path
            d="M 32 58 L 35 66 L 43 69 L 35 72 L 32 80 L 29 72 L 21 69 L 29 66 Z"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="1.2"
          />
          <path
            d="M 204 50 L 206.5 56.5 L 213 59 L 206.5 61.5 L 204 68 L 201.5 61.5 L 195 59 L 201.5 56.5 Z"
            fill="#38BDF8"
            stroke="#0369A1"
            strokeWidth="1.2"
          />
        </g>
      )}
    </svg>
  );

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
      className={`relative ${sizeClasses} flex-shrink-0 cursor-pointer transition-transform duration-300 hover:scale-105 ${
        mood === 'happy' ? 'animate-bounce-soft' : ''
      } ${mood === 'thinking' && !isCollege ? 'animate-wiggle' : ''} ${
        mood === 'idle' ? 'animate-float' : ''
      } ${mood === 'alarm' ? 'animate-wiggle' : ''} ${
        isWiggling ? 'animate-wiggle' : ''
      }`}
      onClick={handleSpeak}
      title={isCollege ? 'Cliquer pour écouter le conseil' : "Clique sur Kitsune pour l'écouter !"}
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
