export type PrimaryLevel = 'CE1' | 'CE2' | 'CM1' | 'CM2';
export type CollegeLevel = '6EME' | '5EME' | '4EME' | '3EME';
export type Level = PrimaryLevel | CollegeLevel;
export type CurriculumCycle = 'CYCLE_2' | 'CYCLE_3' | 'CYCLE_4';

export const PRIMARY_LEVELS: PrimaryLevel[] = ['CE1', 'CE2', 'CM1', 'CM2'];
export const COLLEGE_LEVELS: CollegeLevel[] = ['6EME', '5EME', '4EME', '3EME'];
export const ALL_LEVELS: Level[] = ['CE1', 'CE2', 'CM1', 'CM2', '6EME', '5EME', '4EME', '3EME'];

export function isCollegeLevel(level: Level): level is CollegeLevel {
  return level === '6EME' || level === '5EME' || level === '4EME' || level === '3EME';
}

export type AppMode = 'training' | 'evaluation';
export type ForcedModeSetting = 'auto' | 'training' | 'evaluation';

export type QuestionCategory =
  | 'conjugaison_present_etre_avoir'
  | 'conjugaison_present_general'
  | 'conjugaison_imparfait'
  | 'grammaire_ordre_phrase'
  | 'grammaire_sujet_verbe_complement'
  | 'lexique_synonymes'
  | 'orthographe_accords'
  | 'orthographe_dictee'
  | 'orthographe_dictee_phrases'
  | 'maths_multiplication'
  | 'maths_calcul_mental'
  | 'maths_grandeurs_mesures'
  | 'maths_heure'
  | 'maths_geometrie'
  | 'histoire_frise'
  | 'savoirs_generaux'
  | 'geographie_europe'
  | 'anglais_initiation'
  | 'brevet_maths'
  | 'brevet_francais'
  | 'brevet_histoire_geo_emc'
  | 'brevet_sciences'
  | 'brevet_anglais'
  | 'brevet_espagnol';

export type ExerciseType =
  | 'multiple_choice'
  | 'clic_mots_grammaire'
  | 'reorder_sentence'
  | 'interactive_clock'
  | 'interactive_timeline'
  | 'geometry_identification'
  | 'europe_map'
  | 'dictation_input'
  | 'numeric_input'
  | 'multiplication_challenge';

export interface GrammarWord {
  id: string;
  word: string;
  expectedRole?: 'sujet' | 'verbe' | 'complement' | 'none';
}

export interface ClockPayload {
  mode: 'read' | 'set';
  targetHours: number;
  targetMinutes: number;
  initialHours?: number;
  initialMinutes?: number;
  is24HourFormat?: boolean;
}

export interface TimelinePeriod {
  id: string;
  name: string;
  startYear?: number;
  endYear?: number;
  color: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  periodId: string;
  year?: string;
  hint?: string;
}

export interface TimelinePayload {
  periods: TimelinePeriod[];
  events: TimelineEvent[];
}

export interface GeometryPayload {
  shapeType:
    | 'square'
    | 'rectangle'
    | 'triangle'
    | 'right_triangle'
    | 'circle'
    | 'cube'
    | 'parallel_lines'
    | 'perpendicular_lines'
    | 'pythagore_triangle'
    | 'trigo_triangle'
    | 'thales_triangles'
    | 'thales_butterfly'
    | 'homothetie_figure'
    | 'cylinder_3d'
    | 'cone_3d'
    | 'sphere_3d';
  labels?: { [key: string]: string };
  sideA?: number;
  sideB?: number;
  hasRightAngleMarker?: boolean;
  caption?: string;
}

export type DistanceUnit = 'km' | 'hm' | 'dam' | 'm' | 'dm' | 'cm' | 'mm';

export interface ConversionTablePayload {
  sourceValue?: number | string;
  sourceUnit?: DistanceUnit;
  targetUnit?: DistanceUnit;
  showInteractiveHelper?: boolean;
}

export type EuropeanCountryCode =
  | 'FR'
  | 'ES'
  | 'PT'
  | 'IT'
  | 'GB'
  | 'IE'
  | 'BE'
  | 'NL'
  | 'CH'
  | 'DE'
  | 'PL'
  | 'AT'
  | 'GR'
  | 'SE'
  | 'NO'
  | 'FI'
  | 'DK'
  | 'UA';

export interface EuropeMapPayload {
  mode: 'place_countries' | 'highlight';
  /** Pour 'place_countries': liste des pays que l'élève doit placer sur la carte */
  countriesToPlace?: { code: EuropeanCountryCode; name: string }[];
  /** Pour 'highlight': code du pays mis en évidence sur la carte */
  highlightedCountry?: EuropeanCountryCode;
  showHighlightedName?: boolean;
}

export interface DictationPayload {
  /** Le mot ou la phrase exacte à écrire */
  targetText: string;
  /** Phrase de contexte optionnelle (utile pour les mots de la semaine ou homophones) */
  contextSentence?: string;
  /** Consigne vocale dédiée */
  instructionSpeech?: string;
  /** 'standard' = clic haut-parleur par l'enfant ; 'weekly_words' = voix auto + boutons répétition */
  mode: 'standard' | 'weekly_words';
}

export interface WeeklyDictationWord {
  id: string;
  word: string;
  sentence?: string;
  createdAt: string;
}

export interface ScreenTimeConfig {
  /** Active ou désactive la gestion du temps d'écran pour ce profil enfant */
  screenTimeEnabled: boolean;
  /** Durée de base par jour d'écran en minutes (par défaut: 60 min = 1h00) */
  baseMinutes: number;
  /** Jours autorisés (0=Dimanche, 1=Lundi ... 6=Samedi). Par défaut: [4, 5, 6, 0] (Jeu, Ven, Sam, Dim) */
  allowedDays: number[];
}

export type DysPresetId =
  | 'standard'
  | 'dyslexia'
  | 'dysorthographia'
  | 'dyscalculia'
  | 'attention'
  | 'custom';
export type ReadingComfortLevel = 'standard' | 'large' | 'xl';
export type AutoReadDelayMs = 0 | 1500 | 3000;
export type SessionLengthSetting = 'auto' | 8 | 10 | 15 | 20;
export type DictationMode = 'strict' | 'accent_tolerant';
export type DifficultyTier = 'standard' | 'challenge' | 'expert';

export interface DysAccommodationsConfig {
  preset: DysPresetId;
  autoReadPrompt: boolean;
  autoReadDelayMs: AutoReadDelayMs;
  readOptionsAloud: boolean;
  /** Vitesse de lecture vocale (0.75 à 1.05, défaut 0.95) */
  speechRate: number;
  readingComfort: ReadingComfortLevel;
  readingRuler: boolean;
  sessionLength: SessionLengthSetting;
  zenAnimations: boolean;
  gentleScoring: boolean;
  /** Mode de correction des dictées : strict ou tolérant aux accents */
  dictationMode: DictationMode;
  /** Affiche un diff visuel lettre-par-lettre en remédiation dictée */
  showDictationDiff: boolean;
  /** Plafonne à 1 dictée maximum par série mixte primaire */
  reduceDictationQuota: boolean;
  /** Affiche la frise historique en mode vertical sans scroll horizontal */
  verticalTimeline: boolean;
  /** Affiche 3 choix au lieu de 4 sur les QCM standards éligibles (hors Brevet Blanc) */
  reducedDistractors: boolean;
  /** Active les questions « Défi Passerelle (N+1) » pour les élèves à l'aise (CE1 à 4ème) */
  enableBridgeChallenges: boolean;
  /** Active la Boîte à outils Dyscalculie (Table de Pythagore, Droite numérique, Tableau C/D/U) sans malus */
  mathToolboxEnabled: boolean;
  /** Palier de difficulté procédural par profil enfant : Standard, Défi (saisie directe), Expert (2 étapes) */
  difficultyTier: DifficultyTier;
  /** Autorise l'option facultative « Défi Chrono » (strictement opt-in, 0 pénalité à expiration) */
  allowChronoMode: boolean;
}

export type MultiplicationChallengeMode =
  | 'visual_array'
  | 'keypad_direct'
  | 'missing_factor'
  | 'match_pairs'
  | 'skip_counting'
  | 'target_expressions';

export interface MultiplicationChallengePayload {
  mode: MultiplicationChallengeMode;
  factorA?: number;
  factorB?: number;
  product?: number;
  /** Pour 'missing_factor': position du facteur manquant */
  missingPosition?: 'left' | 'right';
  /** Pour 'match_pairs': 4 calculs à relier à leurs résultats */
  pairs?: { id: string; label: string; product: number }[];
  shuffledProducts?: number[];
  /** Pour 'skip_counting': suite de multiples avec cases cachées */
  tableNumber?: number;
  sequence?: { multiplier: number; value: number; isHidden: boolean }[];
  tokenChoices?: number[];
  /** Pour 'target_expressions': trouver toutes les multiplications donnant targetProduct */
  targetProduct?: number;
  expectedCount?: number;
  expressions?: { id: string; label: string; isMatch: boolean; value: number }[];
}

export interface Question {
  id: string;
  level: Level;
  category: QuestionCategory;
  type: ExerciseType;
  prompt: string;
  hint?: string;
  explanation: string;
  foxTip?: string;
  /** Moyen mnémotechnique affiché uniquement APRÈS la réponse (remédiation), jamais avant */
  postAnswerMnemonic?: string;
  ruleTitle?: string; // Titre de la règle (ex: "Règle de l'infinitif en -er ou participe en -é")
  textToSpeak?: string;
  options?: string[];
  correctAnswer: any;
  grammarWords?: GrammarWord[];
  clockPayload?: ClockPayload;
  timelinePayload?: TimelinePayload;
  geometryPayload?: GeometryPayload;
  conversionPayload?: ConversionTablePayload;
  europeMapPayload?: EuropeMapPayload;
  dictationPayload?: DictationPayload;
  multiplicationPayload?: MultiplicationChallengePayload;
  isProcedural?: boolean;
  subType?: 'infinitif_participe' | 'accords_gn' | 'homophones' | 'mots_invariables' | 'general';
  /** Code officiel du référentiel intégré (ex: 'C2-CE2-MA-NUM', 'C3-6E-FR-GRAM', 'C4-4E-MA-PYTH') */
  competenceCode?: string;
  /** Clé pivot de micro-notion reliant directement une question à sa Fiche Mémo dédiée */
  notionId?: string;
  /** Indique une question « Défi Passerelle » tirée du niveau N+1 (zéro malus, +2 étoiles bonus) */
  isBridgeChallenge?: boolean;
  /** Indique une question « Remise en confiance » injectée dynamiquement en cours de séance */
  isConfidenceBooster?: boolean;
  /** Unité attendue pour les questions de type 'numeric_input' (ex. 'cm', '€', 'm²', '%', 'Ω') */
  numericUnit?: string;
  /** Autorise la saisie de nombres négatifs sur 'numeric_input' */
  allowNegative?: boolean;
  /** Autorise la saisie de nombres décimaux sur 'numeric_input' (défaut true) */
  allowDecimal?: boolean;
  /** Palier de difficulté procédural associé à cette question générée */
  difficultyTier?: DifficultyTier;
  /** Clé SRS canonique associée à la question runtime (ex: ID d'origine pour variante isomorphe ou `proc::level::category::competenceCode`) */
  srsKey?: string;
}

export interface QuestionAttempt {
  questionId: string;
  initialSuccess: boolean;
  remediationSuccess?: boolean;
  usedHint?: boolean;
  userAnswer: any;
  timestamp: string;
}

export type LeitnerBox = 1 | 2 | 3 | 4;

export interface SpacedItemData {
  questionId: string;
  consecutiveSuccesses: number;
  failuresCount: number;
  lastTestedAt: string;
  /** Boîte Leitner calendaire (1: J+1, 2: J+3, 3: J+7, 4: J+21) */
  box?: LeitnerBox;
  /** Date calendaire locale de prochaine révision au format YYYY-MM-DD */
  nextReviewDate?: string;
  /** Dernière date calendaire locale (YYYY-MM-DD) de montée de boîte (1 montée/jour max) */
  lastPromotedDate?: string;
  competenceCode?: string;
  notionId?: string;
  category?: QuestionCategory;
  level?: Level;
  isProcedural?: boolean;
}

export interface PS5LogEntry {
  timestamp: string;
  reason: string;
  deltaMinutes: number;
  currentTotal: number;
}

export interface PS5DayState {
  date: string; // YYYY-MM-DD
  minutes: number; // between 15 and 75
  initialDayMinutes: number; // Temps initial obtenu après la 1ère série du jour (utilisé pour le seuil < 45 min)
  /** Vrai une fois la 1re série quotidienne officielle terminée aujourd'hui (protège l'entraînement volontaire) */
  firstOfficialSeriesCompleted?: boolean;
  logs: PS5LogEntry[];
  redemptionAttempted: boolean;
  isRedemptionUnlocked: boolean;
  postGameCatchupAttempted: boolean; // Rattrapage post-jeu déjà tenté aujourd'hui ?
  postGameBonusMinutes: number; // Minutes gagnées au rattrapage post-jeu
}

export interface SessionStats {
  id: string;
  date: string;
  level: Level;
  mode: 'mixed' | 'targeted' | 'redemption' | 'post_game_catchup';
  category?: QuestionCategory;
  totalQuestions: number;
  initialCorrect: number;
  remediatedCorrect: number;
  ps5DeltaMinutes: number;
  durationSeconds: number;
}

export interface ChildProfile {
  id: string;
  firstName: string;
  level: Level;
  avatarColor: string;
  createdAt: string;
}

export interface AppSettings {
  defaultLevel: Level;
  parentPin: string;
  soundEnabled: boolean;
  speechRate: number;
  forcedMode: ForcedModeSetting; // 'auto' | 'training' | 'evaluation'
}

declare module '../data/cycleLessonSheets' {
  interface LessonSheet {
    /** Cycle pédagogique optionnel (utilisé pour le gabarit allégé Cycle 2) */
    cycle?: CurriculumCycle;
    /** Micro-notions couvertes par cette fiche (index O(1) prioritaire) */
    notionIds?: string[];
    /** Anciens identifiants de fiches conservés pour la rétrocompatibilité localStorage */
    legacyIds?: string[];
  }
}
