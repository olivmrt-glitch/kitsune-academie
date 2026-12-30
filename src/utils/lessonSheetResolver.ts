import { DifficultyTier, Level, Question, QuestionCategory } from '../types';
import {
  CM1_LESSON_SHEETS,
  CM1_SHEET_BY_ID,
  buildCm1FlashQuizForSheet,
  getRecommendedCm1Sheets,
  isQuestionAlreadyCm1Lacune,
  recordCm1SheetOutcome,
  resolveCm1LessonSheet,
} from '../data/cm1LessonSheets';
import {
  CYCLE_LESSON_SHEETS,
  CYCLE_SHEET_BY_ID,
  LessonSheet,
  LessonSheetSubjectGroup,
} from '../data/cycleLessonSheets';
import {
  CE1_LESSON_SHEETS,
  CE1_SHEET_BY_ID,
} from '../data/sheets/ce1Sheets';
import {
  CE2_LESSON_SHEETS,
  CE2_SHEET_BY_ID,
} from '../data/sheets/ce2Sheets';
import {
  CM2_LESSON_SHEETS,
  CM2_SHEET_BY_ID,
} from '../data/sheets/cm2Sheets';
import {
  COLLEGE_6E_LESSON_SHEETS,
  COLLEGE_6E_SHEET_BY_ID,
} from '../data/sheets/college6eSheets';
import {
  COLLEGE_5E_LESSON_SHEETS,
  COLLEGE_5E_SHEET_BY_ID,
} from '../data/sheets/college5eSheets';
import {
  COLLEGE_4E_LESSON_SHEETS,
  COLLEGE_4E_SHEET_BY_ID,
} from '../data/sheets/college4eSheets';
import {
  BREVET_3E_LESSON_SHEETS,
  BREVET_3E_SHEET_BY_ID,
} from '../data/sheets/brevet3eSheets';
import {
  COMPETENCE_BY_CODE,
  LEVEL_CURRICULUM_META,
  getCategoryDisplayForLevel,
  resolveQuestionCompetence,
} from '../data/curriculumReferentiel';
import { ALL_QUESTIONS } from '../data/questionsBank';
import {
  generateProceduralForCompetence,
  generateProceduralForNotion,
  isProceduralCategory,
} from './proceduralGenerators';
import {
  getActiveRemediationQuestions,
  getSpacedRepetitionQueue,
  prepareQuestion,
  resolveQuestionSrsKey,
  shuffleArray,
} from './spacedRepetition';
import { getProfileItem, setProfileItem } from './profileStorage';

export type { LessonSheet, LessonSheetSubjectGroup };

const SHEET_VIEWED_SUFFIX = 'lesson_sheets_viewed_v1';
const SHEET_LACUNES_SUFFIX = 'lesson_sheets_lacunes_v1';

interface SheetLacuneEntry {
  sheetId: string;
  activeErrors: number;
  consecutivePasses: number;
  lastErrorAt: string;
}

/**
 * Retourne toutes les Fiches Mémo mono-matières disponibles pour un niveau donné (240 fiches CE1 → 3ème) :
 * - Cycle 2 (CE1 : 32, CE2 : 34) : 66 micro-fiches mono-matières dédiées
 * - Cycle 3 (CM1 : 36, CM2 : 34, 6EME : 34) : 104 micro-fiches mono-matières dédiées
 * - Cycle 4 (5EME : 28, 4EME : 28, 3EME : 38) : 94 micro-fiches mono-matières dédiées
 */
export function getLessonSheetsForLevel(level: Level): LessonSheet[] {
  if (level === 'CE1') {
    return CE1_LESSON_SHEETS;
  }
  if (level === 'CE2') {
    return CE2_LESSON_SHEETS;
  }
  if (level === 'CM1') {
    return CM1_LESSON_SHEETS;
  }
  if (level === 'CM2') {
    return CM2_LESSON_SHEETS;
  }
  if (level === '6EME') {
    return COLLEGE_6E_LESSON_SHEETS;
  }
  if (level === '5EME') {
    return COLLEGE_5E_LESSON_SHEETS;
  }
  if (level === '4EME') {
    return COLLEGE_4E_LESSON_SHEETS;
  }
  if (level === '3EME') {
    return BREVET_3E_LESSON_SHEETS;
  }
  return CYCLE_LESSON_SHEETS.filter((s) => s.levels?.includes(level));
}

const ALL_REGISTERED_LESSON_SHEETS: LessonSheet[] = [
  ...CE1_LESSON_SHEETS,
  ...CE2_LESSON_SHEETS,
  ...CM1_LESSON_SHEETS,
  ...CM2_LESSON_SHEETS,
  ...COLLEGE_6E_LESSON_SHEETS,
  ...COLLEGE_5E_LESSON_SHEETS,
  ...COLLEGE_4E_LESSON_SHEETS,
  ...BREVET_3E_LESSON_SHEETS,
  ...CYCLE_LESSON_SHEETS,
];

/**
 * Index O(1) par clé pivot `notionId` (priorité absolue dans `findLessonSheetForQuestion`).
 */
export const SHEET_BY_NOTION_ID: Record<string, LessonSheet> = (() => {
  const index: Record<string, LessonSheet> = {};
  for (const sheet of ALL_REGISTERED_LESSON_SHEETS) {
    if (!sheet.notionIds || sheet.notionIds.length === 0) continue;
    for (const notionId of sheet.notionIds) {
      if (notionId && !index[notionId]) {
        index[notionId] = sheet;
      }
    }
  }
  return index;
})();

/**
 * Index O(1) des anciens identifiants de fiches (`legacyIds`) pour préserver la rétrocompatibilité `localStorage`.
 */
const SHEET_BY_LEGACY_ID: Record<string, LessonSheet> = (() => {
  const index: Record<string, LessonSheet> = {};
  for (const sheet of ALL_REGISTERED_LESSON_SHEETS) {
    if (!sheet.legacyIds || sheet.legacyIds.length === 0) continue;
    for (const legacyId of sheet.legacyIds) {
      if (legacyId && !index[legacyId]) {
        index[legacyId] = sheet;
      }
    }
  }
  return index;
})();

export function getLessonSheetById(sheetId: string): LessonSheet | null {
  return (
    CE1_SHEET_BY_ID[sheetId] ||
    CE2_SHEET_BY_ID[sheetId] ||
    CM1_SHEET_BY_ID[sheetId] ||
    CM2_SHEET_BY_ID[sheetId] ||
    COLLEGE_6E_SHEET_BY_ID[sheetId] ||
    COLLEGE_5E_SHEET_BY_ID[sheetId] ||
    COLLEGE_4E_SHEET_BY_ID[sheetId] ||
    BREVET_3E_SHEET_BY_ID[sheetId] ||
    CYCLE_SHEET_BY_ID[sheetId] ||
    SHEET_BY_LEGACY_ID[sheetId] ||
    null
  );
}

function mapCategoryToSubjectGroup(category: QuestionCategory, level: Level): LessonSheetSubjectGroup {
  if (category.startsWith('orthographe_')) return 'Orthographe';
  if (
    category.startsWith('conjugaison_') ||
    category.startsWith('grammaire_') ||
    category === 'lexique_synonymes' ||
    category === 'brevet_francais'
  ) {
    return 'Français';
  }
  if (category.startsWith('maths_') || category === 'brevet_maths') {
    return 'Mathématiques';
  }
  if (category === 'brevet_sciences') return 'Sciences';
  if (
    category === 'anglais_initiation' ||
    category === 'brevet_anglais' ||
    category === 'brevet_espagnol'
  ) {
    return level === 'CM1' ? 'Anglais' : 'Langues';
  }
  return 'Histoire-Géo & Culture';
}

function normalizeApostrophes(value: string): string {
  return value.replace(/[\u2018\u2019]/g, "'");
}

/**
 * Vérifie la présence d'un mot-clé en respectant strictement les frontières de mots Unicode
 * afin d'éviter tout faux positif à l'intérieur d'un autre mot (ex. 'ou' dans 'pour', 'ce' dans 'cette').
 */
export function matchesKeywordWithBoundary(text: string, keyword: string): boolean {
  const cleanKw = normalizeApostrophes(keyword.trim());
  if (!cleanKw) return false;
  const escaped = cleanKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu');
  return pattern.test(normalizeApostrophes(text));
}

/**
 * Construit un titre propre sans double préfixe matière (ex. évite
 * « Mathématiques — Mathématiques • Espace & Géométrie » ou « Français • 6ème — Français 6ème • ... »).
 */
function buildCleanAutoSheetTitle(
  ruleTitle: string | undefined,
  subject: string,
  domain: string
): string {
  const trimmedRule = ruleTitle?.trim();
  if (trimmedRule) {
    return trimmedRule.replace(/^([^—•-]+?)\s*[—-]\s*\1\b\s*[•—-]?\s*/iu, '$1 • ');
  }

  const cleanSubject = subject.trim();
  const cleanDomain = domain.trim();
  if (!cleanSubject) return cleanDomain;
  if (!cleanDomain) return cleanSubject;

  const subjectHead = cleanSubject.split(/[•(—]/)[0].trim().toLowerCase();
  const domainLower = cleanDomain.toLowerCase();

  const sharesSubjectPrefix =
    domainLower.startsWith(cleanSubject.toLowerCase()) ||
    (subjectHead.length >= 3 && domainLower.startsWith(subjectHead)) ||
    (subjectHead.startsWith('math') && domainLower.startsWith('math')) ||
    (subjectHead.startsWith('histoire-géo') && domainLower.startsWith('histoire-géo'));

  if (sharesSubjectPrefix) {
    return cleanDomain;
  }

  return `${cleanSubject} — ${cleanDomain}`;
}

/**
 * Assemble une micro-fiche pédagogique en 4 blocs à la volée à partir du référentiel
 * et des métadonnées de la question lorsqu'aucune fiche pilier ne couvre exactement la notion.
 */
function buildAutoSynthesizedSheet(question: Question): LessonSheet {
  const comp = resolveQuestionCompetence(question);
  const catDisplay = getCategoryDisplayForLevel(question.category, question.level);
  const levelLabel = LEVEL_CURRICULUM_META[question.level].label;
  const answerStr =
    typeof question.correctAnswer === 'object' && question.correctAnswer !== null
      ? Array.isArray(question.correctAnswer)
        ? question.correctAnswer.join(' ')
        : 'Voir la correction guidée'
      : String(question.correctAnswer);

  return {
    id: `auto_${comp.code.toLowerCase()}`,
    title: buildCleanAutoSheetTitle(question.ruleTitle, catDisplay.subject, comp.domain),
    subtitle: `Synthèse rapide • Niveau ${levelLabel}`,
    subjectGroup: mapCategoryToSubjectGroup(question.category, question.level),
    icon: catDisplay.icon || '📘',
    levels: [question.level],
    competenceCodes: [comp.code],
    categories: [question.category],
    referentielSource: comp.sourceRef,
    readingSeconds: 20,
    keyRule: question.explanation || comp.officialAttendu,
    methodSteps: [
      `Attendu officiel (${levelLabel}) : ${comp.officialAttendu}`,
      'Relis attentivement la consigne et repère les indices clés avant de choisir ou saisir ta réponse.',
      question.hint
        ? `Repère méthode : ${question.hint}`
        : 'Vérifie la cohérence de ta réponse en relisant la phrase ou le calcul complet.',
    ],
    workedExample: {
      situation: question.prompt,
      resolution: `Réponse attendue : ${answerStr}.`,
    },
    trap: {
      wrong: 'Répondre trop vite sans vérifier les indices de la consigne ni relire la règle.',
      right: 'Prends 5 secondes pour appliquer la règle étape par étape avant de valider.',
    },
    mnemonic:
      question.foxTip ||
      `Retiens l'idée centrale de « ${question.ruleTitle || comp.domain} » et vérifie toujours ta réponse !`,
    isAutoSynthesized: true,
  };
}

function matchesAnyKeyword(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => matchesKeywordWithBoundary(text, kw));
}

/**
 * Routage déterministe de secours pour le CE1 vers les 32 micro-fiches dédiées
 * (utilisé notamment pour les questions procédurales génériques sans `notionId`).
 */
function resolveCe1LessonSheet(question: Question): LessonSheet {
  const searchText = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'conjugaison_present_etre_avoir':
      return CE1_SHEET_BY_ID['ce1_fr_etre_avoir_present'];
    case 'conjugaison_imparfait':
      return CE1_SHEET_BY_ID['ce1_fr_futur_imparfait_init'];
    case 'conjugaison_present_general':
      if (matchesAnyKeyword(searchText, ['futur', 'demain', 'prochain', 'prochaine', 'imparfait', 'autrefois'])) {
        return CE1_SHEET_BY_ID['ce1_fr_futur_imparfait_init'];
      }
      return CE1_SHEET_BY_ID['ce1_fr_present_er'];
    case 'grammaire_ordre_phrase':
      if (matchesAnyKeyword(searchText, ['négative', 'négatif', 'ne ... pas', 'ne … pas'])) {
        return CE1_SHEET_BY_ID['ce1_fr_negation'];
      }
      return CE1_SHEET_BY_ID['ce1_fr_phrase_ponctuation'];
    case 'grammaire_sujet_verbe_complement':
      return CE1_SHEET_BY_ID['ce1_fr_sujet_verbe'];
    case 'lexique_synonymes':
      if (matchesAnyKeyword(searchText, ['alphabétique', 'étiquette', 'générique'])) {
        return CE1_SHEET_BY_ID['ce1_fr_ordre_alpha_etiquettes'];
      }
      return CE1_SHEET_BY_ID['ce1_fr_synonymes_contraires'];
    case 'orthographe_dictee':
    case 'orthographe_dictee_phrases':
      return CE1_SHEET_BY_ID['ce1_orth_dictee'];
    case 'orthographe_accords':
      if (
        question.subType === 'homophones' ||
        matchesAnyKeyword(searchText, ['homophone', 'homophones', 'a/à', 'et/est', 'son/sont', 'ou/où', 'la/là'])
      ) {
        return CE1_SHEET_BY_ID['ce1_orth_homo_a_et'];
      }
      if (question.subType === 'mots_invariables' || question.subType === 'infinitif_participe') {
        return CE1_SHEET_BY_ID['ce1_orth_invariables_inf'];
      }
      if (question.subType === 'general') {
        return CE1_SHEET_BY_ID['ce1_orth_sons_mbp'];
      }
      if (matchesAnyKeyword(searchText, ['cheval', 'chevaux', 'journal', 'animal', '-al'])) {
        return CE1_SHEET_BY_ID['ce1_orth_pluriel_al'];
      }
      if (matchesAnyKeyword(searchText, ['féminin', 'masculin', 'blanche'])) {
        return CE1_SHEET_BY_ID['ce1_orth_genre'];
      }
      return CE1_SHEET_BY_ID['ce1_orth_pluriel_s_x'];
    case 'maths_multiplication':
      return CE1_SHEET_BY_ID['ce1_ma_tables_2_5'];
    case 'maths_heure':
      return CE1_SHEET_BY_ID['ce1_ma_heure'];
    case 'maths_grandeurs_mesures':
      if (matchesAnyKeyword(searchText, ['euro', 'euros', 'centime', 'monnaie', 'kilogramme', 'gramme', 'litre', 'centilitre', 'masse', 'contenance', '€', 'kg', 'cL'])) {
        return CE1_SHEET_BY_ID['ce1_ma_masses_monnaie'];
      }
      if (matchesAnyKeyword(searchText, ['heure', 'heures', 'minute', 'minutes', 'journée', 'durée'])) {
        return CE1_SHEET_BY_ID['ce1_ma_heure'];
      }
      return CE1_SHEET_BY_ID['ce1_ma_longueurs'];
    case 'maths_geometrie':
      return CE1_SHEET_BY_ID['ce1_ma_geometrie'];
    case 'maths_calcul_mental':
      if (matchesAnyKeyword(searchText, ['double', 'doubles', 'moitié', 'moitiés', 'presque-doubles'])) {
        return CE1_SHEET_BY_ID['ce1_ma_doubles_moities'];
      }
      if (matchesAnyKeyword(searchText, ['centaine', 'centaines', 'dizaines et unités', 'composer un nombre', 'décomposition'])) {
        return CE1_SHEET_BY_ID['ce1_ma_numeration_1000'];
      }
      if (matchesAnyKeyword(searchText, ['+9', '-9', 'ajouter 9', 'soustraire 9', '+10', '-10', 'dizaine'])) {
        return CE1_SHEET_BY_ID['ce1_ma_astuces_calcul'];
      }
      if (matchesAnyKeyword(searchText, ['complément', 'amis de 10', 'passer par 10', 'marier'])) {
        return CE1_SHEET_BY_ID['ce1_ma_amis_10_20'];
      }
      return CE1_SHEET_BY_ID['ce1_ma_addition_posee'];
    case 'histoire_frise':
      return CE1_SHEET_BY_ID['ce1_qlm_temps_calendrier'];
    case 'geographie_europe':
      return CE1_SHEET_BY_ID['ce1_qlm_espace_france'];
    case 'savoirs_generaux':
      if (matchesAnyKeyword(searchText, ['mois', 'jour', 'jours', 'semaine', 'saison', 'saisons', 'année'])) {
        return CE1_SHEET_BY_ID['ce1_qlm_temps_calendrier'];
      }
      return CE1_SHEET_BY_ID['ce1_qlm_vivant_securite'];
    case 'anglais_initiation':
      if (matchesAnyKeyword(searchText, ['red', 'blue', 'green', 'yellow', 'black', 'white', 'pink', 'purple', 'brown', 'couleur', 'one', 'two', 'three', 'five', 'seven', 'eight', 'ten', 'nombre', 'compter'])) {
        return CE1_SHEET_BY_ID['ce1_en_nombres_couleurs'];
      }
      if (matchesAnyKeyword(searchText, ['cat', 'dog', 'fox', 'rabbit', 'bird', 'fish', 'horse', 'animal', 'animaux', 'mum', 'dad', 'sister', 'brother', 'famille'])) {
        return CE1_SHEET_BY_ID['ce1_en_animaux_famille'];
      }
      if (matchesAnyKeyword(searchText, ['head', 'eyes', 'hand', 'apple', 'big', 'corps', 'visage', 'fruit'])) {
        return CE1_SHEET_BY_ID['ce1_en_corps_routine'];
      }
      return CE1_SHEET_BY_ID['ce1_en_salutations'];
    default:
      return CE1_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe de secours pour le CE2 vers les 34 micro-fiches dédiées
 * (utilisé pour les questions procédurales sans notionId ou en secours ultime).
 * Garantit 0 % de fallback auto-synthétisé sur CE2.
 */
function resolveCe2LessonSheet(question: Question): LessonSheet {
  const searchText = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'conjugaison_present_etre_avoir':
      if (matchesAnyKeyword(searchText, ['futur', 'demain', 'prochain', 'prochaine', 'imparfait', 'autrefois', 'hier'])) {
        return CE2_SHEET_BY_ID['ce2_fr_etre_avoir_futur_imp'];
      }
      return CE2_SHEET_BY_ID['ce2_fr_etre_avoir_present'];
    case 'conjugaison_imparfait':
      if (matchesAnyKeyword(searchText, ['être', 'avoir', 'était', 'étaient', 'étiez', 'avait', 'avaient'])) {
        return CE2_SHEET_BY_ID['ce2_fr_etre_avoir_futur_imp'];
      }
      return CE2_SHEET_BY_ID['ce2_fr_imparfait'];
    case 'conjugaison_present_general':
      if (matchesAnyKeyword(searchText, ['futur', 'demain', 'prochain', 'prochaine'])) {
        return CE2_SHEET_BY_ID['ce2_fr_futur'];
      }
      return CE2_SHEET_BY_ID['ce2_fr_present'];
    case 'grammaire_ordre_phrase':
      if (matchesAnyKeyword(searchText, ['négative', 'négation', 'ne …', 'ne ...', 'jamais', 'ne…'])) {
        return CE2_SHEET_BY_ID['ce2_fr_negation'];
      }
      return CE2_SHEET_BY_ID['ce2_fr_types_phrases'];
    case 'grammaire_sujet_verbe_complement':
      return CE2_SHEET_BY_ID['ce2_fr_sujet_verbe_comp'];
    case 'lexique_synonymes':
      if (matchesAnyKeyword(searchText, ['dictionnaire', 'repère', 'polysémique', 'champ lexical', 'alphabétique'])) {
        return CE2_SHEET_BY_ID['ce2_fr_dictionnaire_sens'];
      }
      return CE2_SHEET_BY_ID['ce2_fr_synonymes_familles'];
    case 'orthographe_dictee':
    case 'orthographe_dictee_phrases':
      return CE2_SHEET_BY_ID['ce2_orth_dictee'];
    case 'orthographe_accords':
      if (
        question.subType === 'homophones' ||
        matchesAnyKeyword(searchText, ['homophone', 'homophones', 'ou / où', 'ce / se', 'mes', 'mais', 'a/à', 'et/est', 'son/sont', 'on/ont'])
      ) {
        if (matchesAnyKeyword(searchText, ['ou / où', 'ou/où', 'ce / se', 'ce/se', 'mes', 'mais', 'la/là', 'la / là'])) {
          return CE2_SHEET_BY_ID['ce2_orth_homo_avance'];
        }
        return CE2_SHEET_BY_ID['ce2_orth_homo_base'];
      }
      if (
        question.subType === 'infinitif_participe' ||
        question.subType === 'mots_invariables' ||
        matchesAnyKeyword(searchText, ['invariable', 'infinitif', 'participe'])
      ) {
        return CE2_SHEET_BY_ID['ce2_orth_invariables_inf'];
      }
      if (
        question.subType === 'general' ||
        matchesAnyKeyword(searchText, ['cédille', 'devant b', 'devant p', 'devant m', 'lettre muette'])
      ) {
        return CE2_SHEET_BY_ID['ce2_orth_sons_graphies'];
      }
      if (matchesAnyKeyword(searchText, ['-eu', '-au', '-eau', '-al', '-ou', '-ail', 'cheveu', 'cheval', 'hibou'])) {
        return CE2_SHEET_BY_ID['ce2_orth_pluriels_particuliers'];
      }
      return CE2_SHEET_BY_ID['ce2_orth_accords_gn'];
    case 'maths_multiplication':
      return CE2_SHEET_BY_ID['ce2_ma_tables_6_9'];
    case 'maths_heure':
      return CE2_SHEET_BY_ID['ce2_ma_heure_durees'];
    case 'maths_grandeurs_mesures':
      if (matchesAnyKeyword(searchText, ['heure', 'minute', 'durée', 'horloge'])) {
        return CE2_SHEET_BY_ID['ce2_ma_heure_durees'];
      }
      if (matchesAnyKeyword(searchText, ['périmètre'])) {
        return CE2_SHEET_BY_ID['ce2_ma_perimetre_symetrie'];
      }
      if (matchesAnyKeyword(searchText, ['monnaie', 'euro', 'centime', 'masse', 'gramme', 'kg', 'litre', 'cl', 'dl', 'contenance'])) {
        return CE2_SHEET_BY_ID['ce2_ma_masses_contenances_monnaie'];
      }
      return CE2_SHEET_BY_ID['ce2_ma_longueurs'];
    case 'maths_geometrie':
      if (matchesAnyKeyword(searchText, ['cube', 'pavé', 'arête', 'solide'])) {
        return CE2_SHEET_BY_ID['ce2_ma_solides'];
      }
      if (matchesAnyKeyword(searchText, ['périmètre', 'symétrie', 'perpendiculaire', 'équerre'])) {
        return CE2_SHEET_BY_ID['ce2_ma_perimetre_symetrie'];
      }
      return CE2_SHEET_BY_ID['ce2_ma_figures_losange'];
    case 'maths_calcul_mental':
      if (matchesAnyKeyword(searchText, ['heure', 'minute', 'train'])) {
        return CE2_SHEET_BY_ID['ce2_ma_heure_durees'];
      }
      if (matchesAnyKeyword(searchText, ['monnaie', '€', 'euro'])) {
        return CE2_SHEET_BY_ID['ce2_ma_masses_contenances_monnaie'];
      }
      if (matchesAnyKeyword(searchText, ['table', 'multiplier', '×', '÷', 'division', 'partage', 'multiplicatif'])) {
        return CE2_SHEET_BY_ID['ce2_ma_tables_6_9'];
      }
      if (matchesAnyKeyword(searchText, ['centaines', 'dizaines', 'millier', 'paquets de 10', 'suite logique'])) {
        return CE2_SHEET_BY_ID['ce2_ma_numeration_10000'];
      }
      if (matchesAnyKeyword(searchText, ['complément', 'double', 'moitié', 'quarts', 'astuce', 'regrouper'])) {
        return CE2_SHEET_BY_ID['ce2_ma_comp100_quarts'];
      }
      return CE2_SHEET_BY_ID['ce2_ma_add_sub_posees'];
    case 'histoire_frise':
      return CE2_SHEET_BY_ID['ce2_qlm_temps_periodes'];
    case 'geographie_europe':
      return CE2_SHEET_BY_ID['ce2_qlm_espace_europe'];
    case 'savoirs_generaux':
      if (matchesAnyKeyword(searchText, ['mois', 'février', 'journée', '24 heures'])) {
        return CE2_SHEET_BY_ID['ce2_qlm_temps_periodes'];
      }
      if (matchesAnyKeyword(searchText, ['cardinaux', 'boussole', 'soleil', 'drapeau'])) {
        return CE2_SHEET_BY_ID['ce2_qlm_espace_europe'];
      }
      return CE2_SHEET_BY_ID['ce2_qlm_sciences_matiere'];
    case 'anglais_initiation':
      if (matchesAnyKeyword(searchText, ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'sunday', 'sunny', 'rain', 'cold', 'météo', 'weather'])) {
        return CE2_SHEET_BY_ID['ce2_en_temps_meteo'];
      }
      if (matchesAnyKeyword(searchText, ['twelve', 'fifteen', 'twenty', 'lion', 'monkey', 'duck', 'foot', 'feet'])) {
        return CE2_SHEET_BY_ID['ce2_en_animaux_nombres'];
      }
      if (matchesAnyKeyword(searchText, ['pencil', 'book', 'schoolbag', 'teacher', 'milk', 'water', 'bread', 'cheese', 'shoes', 'hat', 'sit down', 'listen', 'open', 'have got', 'orange', 'car'])) {
        return CE2_SHEET_BY_ID['ce2_en_ecole_maison'];
      }
      return CE2_SHEET_BY_ID['ce2_en_salutations_presentation'];
    default:
      return CE2_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe de secours pour le CM2 vers les 34 micro-fiches dédiées
 * (utilisé pour les questions procédurales génériques sans `notionId`).
 * Garantit 0 % de fallback auto-synthétisé sur CM2.
 */
function resolveCm2LessonSheet(question: Question): LessonSheet {
  const searchText = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'conjugaison_present_etre_avoir':
      if (matchesAnyKeyword(searchText, ['passé simple', 'passé composé', 'fut', 'furent', 'eut', 'eurent', 'avez été', 'ont eu'])) {
        return CM2_SHEET_BY_ID['cm2_fr_passe_compose_simple'];
      }
      return CM2_SHEET_BY_ID['cm2_fr_present_futur'];
    case 'conjugaison_imparfait':
      return CM2_SHEET_BY_ID['cm2_fr_imparfait'];
    case 'conjugaison_present_general':
      if (matchesAnyKeyword(searchText, ['passé simple', 'passé composé', 'participe passé', 'narration'])) {
        return CM2_SHEET_BY_ID['cm2_fr_passe_compose_simple'];
      }
      return CM2_SHEET_BY_ID['cm2_fr_present_futur'];
    case 'grammaire_sujet_verbe_complement':
      return CM2_SHEET_BY_ID['cm2_fr_fonctions'];
    case 'grammaire_ordre_phrase':
      return CM2_SHEET_BY_ID['cm2_fr_classes_gn'];
    case 'lexique_synonymes':
      if (matchesAnyKeyword(searchText, ['préfixe', 'suffixe', 'étymologie', 'grecque', 'grec', 'racine', 'télé', 'bio', 'hydr', 'chron'])) {
        return CM2_SHEET_BY_ID['cm2_fr_etymologie'];
      }
      return CM2_SHEET_BY_ID['cm2_fr_lexique'];
    case 'orthographe_dictee':
    case 'orthographe_dictee_phrases':
      return CM2_SHEET_BY_ID['cm2_orth_dictee'];
    case 'orthographe_accords':
      if (
        question.subType === 'infinitif_participe' ||
        matchesAnyKeyword(searchText, ['infinitif', 'participe passé', 'vendre', 'vendu'])
      ) {
        return CM2_SHEET_BY_ID['cm2_orth_inf_part'];
      }
      if (
        question.subType === 'homophones' ||
        matchesAnyKeyword(searchText, ['homophone', 'homophones', 'ces/ses', "c'est/s'est", 'ou/où', 'leur/leurs', 'ce/se', 'sans', 'quel'])
      ) {
        return CM2_SHEET_BY_ID['cm2_orth_homophones'];
      }
      if (
        question.subType === 'mots_invariables' ||
        matchesAnyKeyword(searchText, ['invariable', 'soudain', 'bientôt', 'cependant'])
      ) {
        return CM2_SHEET_BY_ID['cm2_orth_mots_invariables'];
      }
      if (matchesAnyKeyword(searchText, ['sujet inversé', 'sujet éloigné', 'accord sujet-verbe'])) {
        return CM2_SHEET_BY_ID['cm2_orth_accords_sv'];
      }
      return CM2_SHEET_BY_ID['cm2_orth_accords_gn_attr'];
    case 'maths_multiplication':
      return CM2_SHEET_BY_ID['cm2_ma_tables_mult'];
    case 'maths_heure':
      return CM2_SHEET_BY_ID['cm2_ma_conversions_durees'];
    case 'maths_grandeurs_mesures':
      if (matchesAnyKeyword(searchText, ['périmètre', 'aire', 'cm²', 'm²'])) {
        return CM2_SHEET_BY_ID['cm2_ma_perimetres_aires'];
      }
      if (matchesAnyKeyword(searchText, ['proportionnalité', 'proportionnelle', 'recette', 'passage à l’unité'])) {
        return CM2_SHEET_BY_ID['cm2_ma_proportionnalite'];
      }
      return CM2_SHEET_BY_ID['cm2_ma_conversions_durees'];
    case 'maths_geometrie':
      if (matchesAnyKeyword(searchText, ['périmètre', 'aire', 'cm²', 'm²'])) {
        return CM2_SHEET_BY_ID['cm2_ma_perimetres_aires'];
      }
      if (matchesAnyKeyword(searchText, ['cercle', 'rayon', 'diamètre', 'compas', 'pyramide', 'cube', 'arête', 'symétrie', 'programme de construction'])) {
        return CM2_SHEET_BY_ID['cm2_ma_symetrie_solides'];
      }
      return CM2_SHEET_BY_ID['cm2_ma_angles_droites'];
    case 'maths_calcul_mental':
      if (
        searchText.includes('%') ||
        matchesAnyKeyword(searchText, ['proportionnalité', 'pourcentage', 'pourcentages', 'réduction', 'soldé', 'vitesse'])
      ) {
        return CM2_SHEET_BY_ID['cm2_ma_proportionnalite'];
      }
      if (
        /\b\d+\/\d+\b/.test(searchText) ||
        matchesAnyKeyword(searchText, ['fraction', 'fractions', 'quart', 'tiers', 'numérateur', 'dénominateur'])
      ) {
        return CM2_SHEET_BY_ID['cm2_ma_fractions'];
      }
      if (matchesAnyKeyword(searchText, ['parenthèses', 'priorités', 'moyenne', 'milliard', 'million'])) {
        return CM2_SHEET_BY_ID['cm2_ma_grands_nombres'];
      }
      if (matchesAnyKeyword(searchText, ['× 10', '× 100', '× 1 000', '÷ 10', '÷ 100', '× 0,5', '× 25', '+199', '-99', 'complément'])) {
        return CM2_SHEET_BY_ID['cm2_ma_calcul_mental'];
      }
      return CM2_SHEET_BY_ID['cm2_ma_operations_decimaux'];
    case 'histoire_frise':
      if (matchesAnyKeyword(searchText, ['1914', '1918', '11 novembre', '1939', '1945', 'résistance', 'de gaulle', '1944', '1957', '1969', 'lune', 'européenne'])) {
        return CM2_SHEET_BY_ID['cm2_hist_guerres_xxe'];
      }
      return CM2_SHEET_BY_ID['cm2_hist_xixe_republique'];
    case 'geographie_europe':
      if (matchesAnyKeyword(searchText, ['autriche', 'pologne', 'ukraine', 'suisse', 'pays-bas', 'danube', 'vienne', 'varsovie', 'kiev'])) {
        return CM2_SHEET_BY_ID['cm2_geo_europe_est_fleuves'];
      }
      return CM2_SHEET_BY_ID['cm2_geo_europe'];
    case 'savoirs_generaux':
      if (matchesAnyKeyword(searchText, ['république', 'devise', 'marseillaise', 'parlement', 'lois', 'drapeau européen'])) {
        return CM2_SHEET_BY_ID['cm2_emc_republique'];
      }
      if (matchesAnyKeyword(searchText, ['planète', 'système solaire', 'lune', 'satellite'])) {
        return CM2_SHEET_BY_ID['cm2_sciences_terre_espace'];
      }
      if (matchesAnyKeyword(searchText, ['horloge', 'heure', '24h'])) {
        return CM2_SHEET_BY_ID['cm2_ma_conversions_durees'];
      }
      return CM2_SHEET_BY_ID['cm2_sciences_vivant_energie'];
    case 'anglais_initiation':
      if (matchesAnyKeyword(searchText, ['routine', 'always', 'never', 'quarter', 'yesterday', 'tomorrow', 'does', 'doesn’t', 'ing', '1st'])) {
        return CM2_SHEET_BY_ID['cm2_en_routines_temps'];
      }
      if (matchesAnyKeyword(searchText, ['library', 'station', 'baker', 'firefighter', 'vet', 'headache', 'how much'])) {
        return CM2_SHEET_BY_ID['cm2_en_vie_quotidienne'];
      }
      if (matchesAnyKeyword(searchText, ['london', 'londres', 'big ben', 'thames', 'pound', 'halloween', 'see you', 'help me'])) {
        return CM2_SHEET_BY_ID['cm2_en_culture_lexique'];
      }
      return CM2_SHEET_BY_ID['cm2_en_grammaire_questions'];
    default:
      return CM2_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe de secours pour la 6ème vers les 34 micro-fiches mono-matières dédiées
 * (utilisé pour les questions procédurales génériques sans `notionId`).
 * Garantit 0 % de fallback auto-synthétisé sur 6EME.
 */
function resolveCollege6eLessonSheet(question: Question): LessonSheet {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const ruleText = question.ruleTitle || '';
  const searchText = `${ruleText} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'brevet_francais': {
      if (compCode === 'C3-6E-FR-LITT') {
        if (matchesAnyKeyword(searchText, ['comparaison', 'métaphore', 'personnification', 'hyperbole', 'périphrase', 'versification', 'quatrain', 'alexandrin', 'rime'])) {
          return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_figures_versification'];
        }
        if (matchesAnyKeyword(searchText, ['odyssée', 'homère', 'ulysse', 'circé', 'ovide', 'métamorphoses', 'genèse', 'création', 'hubris'])) {
          return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_recits_fondateurs'];
        }
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_contes_fables_monstres'];
      }
      if (
        question.subType === 'homophones' ||
        question.subType === 'mots_invariables' ||
        matchesAnyKeyword(ruleText, ['homophone', 'homophones', 'mot invariable', 'mots invariables', 'orthographe et accord'])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_orth_homophones'];
      }
      if (matchesAnyKeyword(ruleText, ['formation des mots', 'préfixe', 'suffixe', 'lexique', 'champ lexical', 'antonyme', 'synonyme'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_lexique_formation'];
      }
      if (matchesAnyKeyword(ruleText, ['phrase complexe', 'types et formes', 'juxtaposition', 'coordination'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_phrase_complexe'];
      }
      if (question.type === 'clic_mots_grammaire' || question.type === 'reorder_sentence') {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_classes_fonctions'];
      }
      if (matchesAnyKeyword(searchText, ['futur simple', 'impératif', '-dre', '-indre', 'verrons', 'verrai', 'courrai', 'pourrai'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_conj_present_futur'];
      }
      if (
        question.subType === 'infinitif_participe' ||
        matchesAnyKeyword(searchText, ['passé simple', 'imparfait', 'passé composé', 'participe passé', 'accord du verbe', 'accord sujet-verbe', 'sujet inversé', 'sujet éloigné'])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_conj_passe_accords'];
      }
      if (matchesAnyKeyword(ruleText, ['présent', 'conjugaison'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_conj_present_futur'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_classes_fonctions'];
    }

    case 'brevet_maths': {
      if (compCode === 'C3-6E-MA-NUM') {
        if (matchesAnyKeyword(searchText, ['fraction', 'division euclidienne', 'quotient', 'reste', 'divisibilité', 'divisible'])) {
          return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_fractions_division'];
        }
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_decimaux_rangs'];
      }
      if (compCode === 'C3-6E-MA-PROP') {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_proportionnalite'];
      }
      if (matchesAnyKeyword(searchText, ['volume', 'contenance', 'dm³', 'cm³', 'pavé droit', 'cube', 'litre'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_volumes_pave'];
      }
      if (matchesAnyKeyword(searchText, ['périmètre', 'aire', 'disque', 'longueur du cercle', 'm²', 'dm²', 'cm²'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_perimetres_aires'];
      }
      if (matchesAnyKeyword(searchText, ['médiatrice', 'symétrie', 'parallèles', 'perpendiculaires', 'équidistant'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_mediatrice_symetrie'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_angles_triangles'];
    }

    case 'brevet_histoire_geo_emc': {
      if (
        matchesAnyKeyword(ruleText, ['emc']) ||
        matchesAnyKeyword(searchText, ['cide', 'droits de l’enfant', 'délégués de classe', 'laïcité', 'communauté éducative', 'symboles de la république'])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_emc_citoyennete'];
      }
      if (matchesAnyKeyword(searchText, ['rome', 'romain', 'république romaine', 'auguste', 'caracalla', 'limes', 'aqueduc', 'christianisme', 'constantin', '476', 'sénat'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_hist_rome'];
      }
      if (matchesAnyKeyword(searchText, ['grec', 'grecque', 'grecques', 'athènes', 'démocratie', 'ecclésia', 'périclès', 'olympie', 'médiques', 'parthénon', 'massalia'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_hist_grece'];
      }
      if (matchesAnyKeyword(searchText, ['néolithique', 'préhistoire', 'mésopotamie', 'cunéiforme', 'égypte', 'pharaon', 'hammurabi', 'hébreux', 'monothéisme', 'orient ancien'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_hist_prehistoire_orient'];
      }
      if (matchesAnyKeyword(searchText, ['littoral', 'littoraux', 'zip', 'rotterdam', 'littoralisation', 'contraintes naturelles', 'foyers de peuplement', 'densité de population', 'planisphère', 'océans', 'équateur'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_geo_littoraux_monde'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_geo_metropoles_agricole'];
    }

    case 'brevet_sciences': {
      if (matchesAnyKeyword(searchText, ['périphérique', 'scratch', 'octet', 'vue éclatée', 'algorithmique', 'communication'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_techno_numerique'];
      }
      if (matchesAnyKeyword(ruleText, ['technologie']) || matchesAnyKeyword(searchText, ['fonction d’usage', 'fonction d’estime', 'objet technique', 'deee', 'braquet', 'engrenage', 'réparabilité', 'composite'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_techno_objets'];
      }
      if (matchesAnyKeyword(searchText, ['système solaire', 'planètes', 'rotation', 'révolution', 'écosystème', 'corridors écologiques', 'saisons', 'hiver'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_svt_terre_espace'];
      }
      if (matchesAnyKeyword(searchText, ['cellule', 'microscope', 'groupes emboîtés', 'espèce', 'classification'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_svt_vivant_cellule'];
      }
      if (matchesAnyKeyword(ruleText, ['svt']) || matchesAnyKeyword(searchText, ['chaîne alimentaire', 'producteurs primaires', 'décomposeurs', 'germination', 'puberté', 'pollinisation', 'levure', 'matière organique'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_svt_nutrition_dev'];
      }
      if (matchesAnyKeyword(searchText, ['vitesse', 'mouvement', 'trajectoire', 'énergie', 'conducteur', 'isolant', 'lumière', 'diffusant'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_pc_mouvement_energie'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_pc_matiere'];
    }

    case 'brevet_anglais': {
      if (matchesAnyKeyword(searchText, ['royaume-uni', 'united kingdom', 'union jack', 'scotland', 'edinburgh', 'buckingham', 'double-decker', 'pound', 'halloween', 'uniform'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_en_culture_uk'];
      }
      if (matchesAnyKeyword(ruleText, ['heure', 'date', 'météo', 'famille', 'prix', 'compréhension écrite', 'politesse', 'matières scolaires', 'description', 'daily routine'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_en_vie_culture'];
      }
      if (matchesAnyKeyword(searchText, ['comparatif', 'comparative', 'his / her', 'génitif', 'some', 'any', 'démonstratifs', 'pluriels irréguliers', 'prépositions de lieu', 'object pronoun'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_en_comparatifs_pronoms'];
      }
      if (matchesAnyKeyword(searchText, ['present continuous', 'be + v-ing', 'can', 'there is', 'there are', 'whose', 'wh-', 'impératif', 'right now'])) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_en_present_ing_can'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_en_be_have_present'];
    }

    default:
      return COLLEGE_6E_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe de secours pour la 5ème vers les 28 micro-fiches mono-matières dédiées
 * (utilisé pour les questions procédurales génériques sans `notionId`).
 * Garantit 0 % de fallback auto-synthétisé sur 5EME.
 */
function resolveCollege5eLessonSheet(question: Question): LessonSheet {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const ruleText = question.ruleTitle || '';
  const searchText = `${ruleText} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'brevet_francais': {
      if (
        matchesAnyKeyword(searchText, [
          'marco polo',
          'vendredi',
          'tournier',
          'roman d’aventure',
          'chanson de geste',
          'roland',
          'olivier',
          'chrétien de troyes',
          'yvain',
          'chevalerie',
          'amour courtois',
          'utopie',
          'mille et une nuits',
          'shéhérazade',
          'molière',
          'scapin',
          'comédie',
          'comique',
          'quiproquo',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_fr_litterature'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'juxtaposition',
          'propositions juxtaposées',
          'coordination',
          'conjonctions de coordination',
          'radicaux grecs',
          'chronologie',
          'dérivation',
          'famille morphologique',
          'champ lexical',
          'hyperbole',
          'comparaison',
          'métaphore',
          'personnification',
          'périphrase',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_fr_propositions_lexique'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'expansions du nom',
          'subordonnée relative',
          'pronom relatif',
          'épithète',
          'degrés de l’adjectif',
          'comparatif',
          'sujet inversé',
          'attribut du sujet',
          'pronom personnel coi',
          'coi',
          'cause et but',
          'pronoms démonstratifs',
          'sujet enrichi',
          'noyau',
          'homophones',
          'tout',
          'leur',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_fr_grammaire_adj'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_fr_temps_voix'];
    }

    case 'brevet_maths': {
      if (compCode === 'C4-5E-MA-GEOM') {
        if (
          matchesAnyKeyword(searchText, [
            'parallélogramme',
            'rectangle',
            'diagonales',
            'prisme droit',
            'cylindre',
            'patron',
            'volume',
          ])
        ) {
          return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_parallelogrammes_solides'];
        }
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_symetrie_triangles'];
      }
      if (compCode === 'C4-5E-MA-LITT') {
        if (
          matchesAnyKeyword(searchText, [
            'proportionnalité',
            'échelle',
            'pourcentage',
            'ratio',
            'moyenne',
            'fréquence',
            'probabilité',
            'équiprobabilité',
          ])
        ) {
          return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_proportionnalite_probas'];
        }
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_calcul_litteral'];
      }
      if (
        !matchesAnyKeyword(ruleText, ['trait de fraction']) &&
        matchesAnyKeyword(searchText, [
          'fraction',
          'fractions',
          'divisibilité',
          'division euclidienne',
          'nombre premier',
          'facteurs premiers',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_fractions_divisibilite'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_priorites_relatifs'];
    }

    case 'brevet_histoire_geo_emc': {
      if (
        matchesAnyKeyword(ruleText, [
          'emc',
          'égalité',
          'discriminations',
          'défenseur des droits',
          'stéréotypes',
          'laïcité',
          'handicap',
          'solidarité',
          'fraternité',
          'identité',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_emc_egalite'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'démographique',
          'démographie',
          'idh',
          'richesse et pauvreté',
          'développement durable',
          'eau',
          'stress hydrique',
          'énergies',
          'transition énergétique',
          'sécurité alimentaire',
          'modèles agricoles',
          'risque',
          'risques',
          'vulnérabilité',
          'changement global',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_geo_ressources'];
      }
      if (
        matchesAnyKeyword(searchText, [
          '1492',
          'colomb',
          'grandes découvertes',
          'mondialisation',
          'humanisme',
          'gutenberg',
          'imprimerie',
          'renaissance',
          'luther',
          '1517',
          'réformes',
          'édit de nantes',
          '1598',
          'louis xiv',
          'versailles',
          'absolutisme',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_hist_renaissance'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_hist_moyen_age'];
    }

    case 'brevet_sciences': {
      if (
        matchesAnyKeyword(ruleText, [
          'réseau',
          'switch',
          'routeur',
          'adresse ip',
          'transmission des données',
          'algorithmique',
          'variable',
          'analyse fonctionnelle',
          'ouvrages d’art',
          'habitat durable',
          'cycle de vie',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_sc_techno'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'météorologie',
          'climatologie',
          'pressions atmosphériques',
          'anticyclone',
          'dépression',
          'géodynamique',
          'sédiments',
          'érosion',
          'granoclassement',
          'inondation',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_sc_svt_meteo_climats'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'effort',
          'organisme',
          'effort musculaire',
          'bilan énergétique',
          'vo₂ max',
          'digestion',
          'absorption intestinale',
          'tube digestif',
          'respiratoires',
          'respiration',
          'échanges gazeux',
          'cœur',
          'artères',
          'excrétion',
          'équilibre alimentaire',
          'corps humain',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_sc_svt_corps_nutrition'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'circuit électrique',
          'circuits électriques',
          'générateur',
          'dipôles',
          'conducteur',
          'isolant',
          'série',
          'dérivation',
          'court-circuit',
          'lumière',
          'éclipse',
          'optique',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_sc_pc_electricite'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_sc_pc_matiere'];
    }

    case 'brevet_anglais': {
      if (
        matchesAnyKeyword(ruleText, [
          'vocabulaire',
          'culture',
          'repères géographiques',
          'traditions',
          'légendes',
          'héros légendaires',
          'vie pratique',
          'faux-ami',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_en_lexique_culture'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'must',
          'mustn’t',
          'have to',
          'could',
          'should',
          'there is',
          'there are',
          'some',
          'any',
          'much',
          'many',
          'quantifieur',
          'quantifier',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_en_modaux_quantifieurs'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'comparatif',
          'comparative',
          'superlatif',
          'superlative',
          'going to',
          'be + v-ing',
          'fréquence',
          'usually',
          'pronom personnel complément',
          'better',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_en_comparatifs_temps'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_en_preterit'];
    }

    case 'brevet_espagnol': {
      if (
        matchesAnyKeyword(searchText, [
          'madrid',
          'communautés autonomes',
          'andalousie',
          'barcelone',
          'gaudí',
          'hispanophone',
          'brésil',
          'rythmes horaires',
          'gastronomie',
          'reyes magos',
          'día de muertos',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_es_culture_hispanique'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'heure',
          'routine',
          'levantarse',
          'nombres',
          'jours',
          'famille',
          'abuelos',
          'matériel scolaire',
          'décrire',
          'llevar gafas',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_es_quotidien_heure'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'gustar',
          'diphtongue',
          'querer',
          'poder',
          'jugar',
          '-go',
          'hacer',
          'ir',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_es_diphtongues_gustar'];
      }
      if (
        matchesAnyKeyword(searchText, [
          '-ar',
          '-er',
          '-ir',
          'articles définis',
          'articles contractés',
          'pluriel',
          'possessifs',
          'el pelo',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_es_present_regulier'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_es_ser_estar_hay'];
    }

    default:
      return COLLEGE_5E_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe de secours pour la 4ème vers les 28 micro-fiches mono-matières dédiées
 * (utilisé pour les questions procédurales génériques sans `notionId`).
 * Garantit 0 % de fallback auto-synthétisé sur 4EME.
 */
function resolveCollege4eLessonSheet(question: Question): LessonSheet {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const ruleText = question.ruleTitle || '';
  const searchText = `${ruleText} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'brevet_francais': {
      if (
        matchesAnyKeyword(ruleText, [
          'homophones',
          'quoique',
          'quoi que',
          'davantage',
          'd’avantage',
          'tout',
          'même',
          'quelque',
          'participe passé',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_fr_homophones_accords'];
      }
      if (
        !matchesAnyKeyword(ruleText, ['attribut du sujet', 'discours indirect']) &&
        matchesAnyKeyword(ruleText, [
          'subjonctif',
          'valeurs du présent',
          'conditionnel',
          'hypothétique',
          'modes verbaux',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_fr_modes_temps'];
      }
      if (
        !matchesAnyKeyword(ruleText, ['attribut du sujet', 'discours indirect']) &&
        matchesAnyKeyword(ruleText, [
          'fantastique',
          'merveilleux',
          'réalisme',
          'naturalisme',
          'romantisme',
          'lyrique',
          'sonnet',
          'cyrano',
          'le cid',
          'horla',
          'vénus d’ille',
          'misérables',
          'presse',
          'médias',
          'information',
          'modalisation',
          'focalisations',
          'analepse',
          'litote',
          'euphémisme',
          'oxymore',
          'antithèse',
          'gradation',
          'anaphore',
          'métonymie',
          'culture littéraire',
          'culture poétique',
          'dire l’amour',
          'esprit critique',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_fr_litterature_presse'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_fr_syntaxe_voix'];
    }

    case 'brevet_maths': {
      if (compCode === 'C4-4E-MA-NUM') {
        if (
          matchesAnyKeyword(searchText, [
            'puissance',
            'puissances',
            'exposant',
            'notation scientifique',
            'écriture scientifique',
          ])
        ) {
          return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_puissances'];
        }
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_relatifs_fractions'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'vitesse',
          'produit en croix',
          'produits en croix',
          'pourcentage',
          'moyenne pondérée',
          'médiane',
          'probabilité',
          'pyramide',
          'cône',
          'cylindre',
          'volume',
          'parallélépipède',
          'se repérer',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_vitesses_stats_solides'];
      }
      if (compCode === 'C4-4E-MA-PYTH') {
        if (
          matchesAnyKeyword(searchText, [
            'cosinus',
            'translation',
            'rotation',
            'triangles semblables',
            'triangles égaux',
            'thalès',
          ])
        ) {
          return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_cosinus_translations'];
        }
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_pythagore'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_litteral_equations'];
    }

    case 'brevet_histoire_geo_emc': {
      if (matchesAnyKeyword(ruleText, ['emc'])) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_emc_justice_libertes'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'géographie',
          'urbanisation',
          'métropolisation',
          'intra-urbains',
          'mondialisation',
          'mers',
          'océans',
          'maritimisé',
          'zee',
          'façades',
          'routes maritimes',
          'mobilités',
          'migrations',
          'tourisme',
          'gibraltar',
          'méditerranée',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_geo_mondialisation'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'xixe',
          'révolution industrielle',
          'âge industriel',
          'bourgeoisie',
          'ouvrier',
          '1848',
          'jules ferry',
          'dreyfus',
          '1905',
          'colonisation',
          'coloniales',
          'second empire',
          'commune',
          'iii',
          'pasteur',
          'haussmann',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_hist_xixe_industriel'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_hist_lumieres_revolution'];
    }

    case 'brevet_sciences': {
      if (
        matchesAnyKeyword(ruleText, [
          'technologie',
          'chaînes d’info',
          'chaîne d’information',
          'chaîne d’énergie',
          'domotique',
          'ipv4',
          'programmation',
          'capteurs',
          'réseaux',
          'prototype',
          'objets connectés',
          'système automatisé',
          'systèmes automatisés',
          'booléens',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_sc_techno'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'neurones',
          'synapse',
          'système nerveux',
          'puberté',
          'fécondation',
          'placenta',
          'contraception',
          'reproduction',
          'cycle ovarien',
          'hormonale',
          'addictions',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_sc_svt_humain'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'svt',
          'tectonique',
          'séismes',
          'volcaniques',
          'lithosphère',
          'dorsales',
          'effet de serre',
          'aléa géologique',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_sc_svt_geologie'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'loi d’ohm',
          'résistance',
          'intensité',
          'tension',
          'loi des nœuds',
          'son',
          'lumière',
          'fréquence',
          'hertz',
          'sonar',
          'année-lumière',
          'orage',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_sc_pc_electricite_signaux'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_sc_pc_chimie'];
    }

    case 'brevet_anglais': {
      if (
        matchesAnyKeyword(ruleText, [
          'culture',
          'actualité',
          'faune',
          'géographie culturelle',
          'faux-amis',
          'littérature anglophone',
          'récit policier',
          'british english',
          'phrasal verbs',
          'vocabulaire',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_en_lexique_culture'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'present perfect',
          'for',
          'since',
          'already',
          'yet',
          'ever',
          'never',
          'has been to',
          'has gone to',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_en_present_perfect'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'past continuous',
          'be + v-ing',
          'used to',
          'comparatif',
          'superlatif',
          'first conditional',
          'verbes irréguliers',
          'subordonnées de temps',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_en_preterit_recit'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_en_modaux_passif'];
    }

    case 'brevet_espagnol': {
      if (
        matchesAnyKeyword(ruleText, [
          'culture',
          'capitales',
          'patrimoine',
          'repères géographiques',
          'géographie',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_es_culture_hispanique'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'faux-amis',
          'vocabulaire',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_es_lexique_quotidien'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'pretérito',
          'passé composé',
          'passé simple',
          'indefinido',
          'imparfait',
          'participe passé',
          'compréhension écrite',
          'connecteurs temporels',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_es_passes'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'futur',
          'ir a',
          'obligation',
          'hay que',
          'tener que',
          'impératif',
          'soler',
          'volver a',
          'diphtongue',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_es_futur_obligation'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_es_por_para_pronoms'];
    }

    default:
      return COLLEGE_4E_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe de secours pour la 3ème • Brevet (DNB) vers les 38 micro-fiches mono-matières dédiées.
 * Utilisé pour les questions procédurales génériques sans `notionId` (0 % auto-synthétisé).
 */
function resolveBrevet3eLessonSheet(question: Question): LessonSheet {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const ruleText = question.ruleTitle || '';

  switch (question.category) {
    case 'brevet_francais': {
      if (compCode === 'C4-3E-FR-STYL') {
        if (
          matchesAnyKeyword(ruleText, [
            'versification',
            'alexandrin',
            'annales dnb',
            'registre',
            'registres',
            'focalisation',
            'focalisations',
            'autobiographie',
            'engagement',
            'rimes',
          ])
        ) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_fr_versification_annales'];
        }
        return BREVET_3E_SHEET_BY_ID['c4_3e_fr_figures_style'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'voix active',
          'voix passive',
          'imparfait',
          'passé simple',
          'plus-que-parfait',
          'passé antérieur',
          'futur antérieur',
          'futur simple',
          'présent de narration',
          'présent de vérité',
          'conditionnel',
          'subjonctif',
          'impératif',
          'gérondif',
          'conjugaison',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_fr_conjugaison_voix'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'participe passé',
          'participe présent',
          'adjectif verbal',
          'accord',
          'accords',
          'homophone',
          'homophones',
          'paronyme',
          'paronymes',
          'orthographe',
          'pronominaux',
          'dérivation',
          'étymologie',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_fr_accords_orthographe'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'subordonnée',
          'discours indirect',
          'discours direct',
          'discours narrativisé',
          'réécriture',
          'juxtaposition',
          'coordination',
          'participiale',
          'infinitive',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_fr_subordonnees_discours'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_fr_fonctions_grammaire'];
    }

    case 'brevet_maths': {
      if (compCode === 'C4-3E-MA-GEOM') {
        if (
          matchesAnyKeyword(ruleText, [
            'trigonométrie',
            'cosinus',
            'sinus',
            'tangente',
            'soh-cah-toa',
            'arctan',
            'arccos',
            'arcsin',
            'pythagore',
            'hypoténuse',
          ])
        ) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_ma_trigo_pythagore'];
        }
        if (
          matchesAnyKeyword(ruleText, [
            'sphère',
            'boule',
            'cône',
            'cylindre',
            'pyramide',
            'section',
            'volume',
            'aire',
            'agrandissement',
            'réduction',
            'latitude',
            'longitude',
            'capacités',
          ])
        ) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_ma_espace_volumes'];
        }
        return BREVET_3E_SHEET_BY_ID['c4_3e_ma_thales_homotheties'];
      }
      if (compCode === 'C4-3E-MA-NUM') {
        if (
          matchesAnyKeyword(ruleText, [
            'équation',
            'équations',
            'équation-produit',
            'inéquation',
            'produit nul',
            'comparer deux tarifs',
            'remonter un programme',
          ])
        ) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_ma_equations'];
        }
        if (
          matchesAnyKeyword(ruleText, [
            'distributivité',
            'factorisation',
            'factoriser',
            'identité remarquable',
            'différence de deux carrés',
            'littérale',
            'programme de calcul',
          ])
        ) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_ma_calcul_litteral'];
        }
        if (matchesAnyKeyword(ruleText, ['pourcentage', 'évolution', 'coefficient multiplicateur'])) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_ma_fonctions'];
        }
        return BREVET_3E_SHEET_BY_ID['c4_3e_ma_arithmetique'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'scratch',
          'boucle',
          'variable',
          'variables',
          'modulo',
          'sous-programmes',
          'polygone régulier',
          'algorithme',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_ma_algo_scratch'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'statistique',
          'moyenne',
          'médiane',
          'étendue',
          'fréquence',
          'probabilité',
          'probabilités',
          'équiprobabilité',
          'arbre',
          'remise',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_ma_stats_probas'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_ma_fonctions'];
    }

    case 'brevet_histoire_geo_emc': {
      if (
        matchesAnyKeyword(ruleText, [
          'laïcité',
          '1905',
          'république',
          'citoyenneté',
          'citoyen',
          'séparation des pouvoirs',
          'parlement',
          'fabrication de la loi',
          'défense',
          'jdc',
          'emc',
        ]) &&
        !matchesAnyKeyword(ruleText, ['ve république', '1958', '1962', 'gprf'])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_emc_republique'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'aire urbaine',
          'métropolisation',
          'périurbanisation',
          'espaces productifs',
          'faible densité',
          'aménagement',
          'outre-mer',
          'drom',
          'zee',
          'mégalopole',
          'feder',
          'schengen',
          'géographie',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_geo_france_ue'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'seconde guerre',
          '1939',
          '1940',
          '1942',
          '1943',
          'stalingrad',
          'shoah',
          'vichy',
          'collaboration',
          '18 juin',
          'jean moulin',
          'cnr',
          'résistance',
          'libération',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_hist_2gm_resistance'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          '1914',
          '1918',
          'grande guerre',
          'première guerre',
          'verdun',
          'arméniens',
          '1917',
          'armistice',
          'versailles',
          'totalitaire',
          'staline',
          'hitler',
          'nazie',
          'front populaire',
          '1936',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_hist_1gm_totalitarismes'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'gprf',
          've république',
          '1958',
          '1962',
          'mai 1968',
          'loi veil',
          '1981',
          'alternance',
          'quinquennat',
          'parité',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_hist_ve_republique'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_hist_monde_1945'];
    }

    case 'brevet_sciences': {
      if (
        ruleText.startsWith('Technologie') ||
        matchesAnyKeyword(ruleText, [
          'technologie',
          'chaîne d’information',
          'chaîne d’énergie',
          'tcp/ip',
          'https',
          'dns',
          'dhcp',
          'organigramme',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_sc_techno'];
      }
      if (ruleText.startsWith('SVT') || matchesAnyKeyword(ruleText, ['svt'])) {
        if (matchesAnyKeyword(ruleText, ['adn', 'chromosome', 'chromosomes', 'allèles', 'mitose', 'méiose', 'caryotype'])) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_sc_svt_genetique'];
        }
        if (matchesAnyKeyword(ruleText, ['immunité', 'phagocytose', 'lymphocytes', 'anticorps', 'vaccination', 'antibiotiques', 'virus', 'bactéries'])) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_sc_svt_immunite'];
        }
        return BREVET_3E_SHEET_BY_ID['c4_3e_sc_svt_evolution_climat'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'puissance électrique',
          'énergie électrique',
          'intensité électrique',
          'résistance',
          'loi d’ohm',
          'circuit',
          'kilowattheure',
          'sécurité électrique',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_sc_pc_electricite'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'atome',
          'cation',
          'anion',
          'ion',
          'ions',
          'ph',
          'acide',
          'soude',
          'chlorure',
          'dilution',
          'réaction chimique',
          'masse volumique',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_sc_pc_chimie'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_sc_pc_mecanique'];
    }

    case 'brevet_anglais': {
      if (
        matchesAnyKeyword(ruleText, [
          'civilisation',
          'royaume-uni',
          'états-unis',
          'commonwealth',
          'écologie',
          'numérique',
          'orientation',
          'voyage',
          'faux-ami',
          'compréhension écrite',
          'lexique',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_en_lexique_culture'];
      }
      if (matchesAnyKeyword(ruleText, ['voix passive', 'conditionnel', 'discours indirect', 'question indirecte', 'would'])) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_en_passif_indirect'];
      }
      if (matchesAnyKeyword(ruleText, ['modal', 'modaux', 'comparatif', 'superlatif', 'used to', 'mustn’t', 'don’t have to', 'quantifieurs'])) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_en_modaux_comparatifs'];
      }
      if (matchesAnyKeyword(ruleText, ['pronom relatif', 'connecteur', 'although', 'despite', 'phrasal verb', 'préposition', 'question tags'])) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_en_syntaxe_connecteurs'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_en_temps_recit'];
    }

    case 'brevet_espagnol': {
      if (
        matchesAnyKeyword(ruleText, [
          'culture',
          'patrimoine',
          'flamenco',
          'espagne',
          'hispanophone',
          'guernica',
          'picasso',
          'histoire des arts',
          'littérature',
          'lexique',
          'vocabulaire',
          'faux-ami',
          'compréhension',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_es_lexique_culture'];
      }
      if (matchesAnyKeyword(ruleText, ['subjonctif', 'impératif', 'impératifs', 'défense'])) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_es_subjonctif_imperatif'];
      }
      if (matchesAnyKeyword(ruleText, ['futur', 'conditionnel', 'gérondif', 'périphrase', 'llevar', 'seguir', 'soler'])) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_es_futur_conditionnel'];
      }
      if (matchesAnyKeyword(ruleText, ['passé composé', 'imparfait', 'passé simple', 'pretérito', 'présent', 'diphtongue'])) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_es_temps_passes'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_es_ser_estar_pronoms'];
    }

    default:
      return BREVET_3E_LESSON_SHEETS[0];
  }
}

/**
 * Trouve la meilleure Fiche Mémo pour une question donnée (tous niveaux CE1 → 3ème).
 * - Priorité absolue O(1) via la clé pivot `question.notionId` si présente dans `SHEET_BY_NOTION_ID`.
 * - Sinon, routage déterministe sur 100 % des 8 niveaux vers les fiches mono-matières dédiées.
 */
export function findLessonSheetForQuestion(question: Question): LessonSheet {
  if (question.notionId && SHEET_BY_NOTION_ID[question.notionId]) {
    return SHEET_BY_NOTION_ID[question.notionId];
  }
  if (question.level === 'CE1') {
    return resolveCe1LessonSheet(question);
  }
  if (question.level === 'CE2') {
    return resolveCe2LessonSheet(question);
  }
  if (question.level === 'CM1') {
    return resolveCm1LessonSheet(question);
  }
  if (question.level === 'CM2') {
    return resolveCm2LessonSheet(question);
  }
  if (question.level === '6EME') {
    return resolveCollege6eLessonSheet(question);
  }
  if (question.level === '5EME') {
    return resolveCollege5eLessonSheet(question);
  }
  if (question.level === '4EME') {
    return resolveCollege4eLessonSheet(question);
  }
  if (question.level === '3EME') {
    return resolveBrevet3eLessonSheet(question);
  }

  const candidates = getLessonSheetsForLevel(question.level);
  const comp = resolveQuestionCompetence(question);
  const compCode = question.competenceCode || comp.code;
  const searchText = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`.toLowerCase();

  let bestSheet: LessonSheet | null = null;
  let bestScore = 0;

  for (const sheet of candidates) {
    let score = 0;

    // 1. Correspondance explicite orthoSubTypes (très discriminante en orthographe)
    if (question.subType && sheet.orthoSubTypes?.includes(question.subType)) {
      score += 45;
    }

    // 2. Correspondance par mots-clés discriminants (crucial pour brevet_maths / brevet_francais)
    if (sheet.keywords && sheet.keywords.length > 0) {
      let kwHits = 0;
      for (const kw of sheet.keywords) {
        if (matchesKeywordWithBoundary(searchText, kw)) {
          kwHits++;
        }
      }
      if (kwHits > 0) {
        score += 25 + Math.min(kwHits, 3) * 10;
      }
    }

    // 3. Correspondance exacte de code compétence ou préfixe
    if (sheet.competenceCodes.includes(compCode)) {
      score += 30;
    } else if (sheet.competencePrefixes?.some((p) => compCode.startsWith(p))) {
      score += 22;
    }

    // 4. Correspondance de catégorie
    if (sheet.categories.includes(question.category)) {
      score += 15;
    }

    // Ne retenir une fiche pilier que si elle correspond réellement au domaine/catégorie de la question
    const matchesDomain =
      sheet.categories.includes(question.category) ||
      sheet.competenceCodes.includes(compCode) ||
      Boolean(sheet.competencePrefixes?.some((p) => compCode.startsWith(p)));

    if (matchesDomain && score > bestScore) {
      bestScore = score;
      bestSheet = sheet;
    }
  }

  if (bestSheet && bestScore >= 15) {
    return bestSheet;
  }

  return buildAutoSynthesizedSheet(question);
}

/**
 * Trouve une Fiche Mémo existante (CM1 ou pilier Cycle 2/3/4) pour un couple (level, competenceCode, category).
 * Retourne `null` si aucune fiche pilier ne couvre cette compétence (ex. LV1/LV2, Sciences 6ème).
 */
export function findLessonSheetByCompetence(
  level: Level,
  competenceCode: string,
  category?: QuestionCategory
): LessonSheet | null {
  const sheets = getLessonSheetsForLevel(level);

  // 1. Correspondance exacte sur competenceCodes
  const exact = sheets.find((s) => s.competenceCodes.includes(competenceCode));
  if (exact) return exact;

  // 2. Correspondance sur préfixe
  const byPrefix = sheets.find((s) =>
    s.competencePrefixes?.some((p) => competenceCode.startsWith(p))
  );
  if (byPrefix) return byPrefix;

  // 3. Correspondance sur catégorie (en vérifiant le référentiel si category omise)
  const resolvedCategory = category || COMPETENCE_BY_CODE[competenceCode]?.category;
  if (resolvedCategory) {
    const byCat = sheets.find((s) => s.categories.includes(resolvedCategory));
    if (byCat) return byCat;
  }

  return null;
}

/**
 * Texte de synthèse vocale complet pour n'importe quelle Fiche Mémo (CM1, Cycle 2/3/4 ou auto-assemblée).
 */
export function buildLessonSheetSpeechText(sheet: LessonSheet): string {
  const stepsText = sheet.methodSteps
    .map((s, idx) => `Étape ${idx + 1} : ${s}`)
    .join(' ');
  return [
    `Fiche mémo : ${sheet.title}.`,
    `L'essentiel à retenir : ${sheet.keyRule}`,
    `La méthode : ${stepsText}`,
    `Exemple : ${sheet.workedExample.situation} ${sheet.workedExample.resolution}`,
    `Attention au piège : évite de ${sheet.trap.wrong} Bon réflexe : ${sheet.trap.right}`,
    `Astuce mémo : ${sheet.mnemonic}`,
  ].join(' ');
}

// ============================================================================
// SUIVI DE PROGRESSION DES FICHES PAR PROFIL ENFANT (TOUS NIVEAUX)
// ============================================================================

export function getViewedLessonSheetIds(profileId?: string | null): Set<string> {
  try {
    const raw = getProfileItem(SHEET_VIEWED_SUFFIX, profileId);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function markLessonSheetViewed(sheetId: string, profileId?: string | null): void {
  if (!sheetId || sheetId.startsWith('auto_')) return;
  try {
    const set = getViewedLessonSheetIds(profileId);
    if (!set.has(sheetId)) {
      set.add(sheetId);
      setProfileItem(SHEET_VIEWED_SUFFIX, JSON.stringify(Array.from(set)), profileId);
    }
  } catch {
    // ignore storage quota errors
  }
}

function getSheetLacuneStats(profileId?: string | null): Record<string, SheetLacuneEntry> {
  try {
    const raw = getProfileItem(SHEET_LACUNES_SUFFIX, profileId);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveSheetLacuneStats(
  stats: Record<string, SheetLacuneEntry>,
  profileId?: string | null
): void {
  try {
    setProfileItem(SHEET_LACUNES_SUFFIX, JSON.stringify(stats), profileId);
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Enregistre l'issue d'une question pour le suivi des Fiches Mémo (CM1 + Cycles 2/3/4).
 */
export function recordLessonSheetOutcome(
  question: Question,
  initialSuccess: boolean,
  profileId?: string | null
): void {
  if (question.level === 'CM1') {
    recordCm1SheetOutcome(question, initialSuccess);
    return;
  }

  const sheet = findLessonSheetForQuestion(question);
  if (sheet.isAutoSynthesized) return;

  const stats = getSheetLacuneStats(profileId);
  const existing = stats[sheet.id];

  if (!initialSuccess) {
    stats[sheet.id] = {
      sheetId: sheet.id,
      activeErrors: (existing?.activeErrors || 0) + 1,
      consecutivePasses: 0,
      lastErrorAt: new Date().toISOString(),
    };
    saveSheetLacuneStats(stats, profileId);
  } else if (existing) {
    const nextPasses = (existing.consecutivePasses || 0) + 1;
    if (nextPasses >= 2) {
      delete stats[sheet.id];
    } else {
      stats[sheet.id] = {
        ...existing,
        consecutivePasses: nextPasses,
      };
    }
    saveSheetLacuneStats(stats, profileId);
  }
}

/**
 * Détermine si une question correspond à une erreur répétée (failuresCount >= 2 en SRS ou lacune déjà active).
 */
export function isQuestionRepeatedLacune(
  question: Question,
  profileId?: string | null
): { isRepeated: boolean; failuresCount: number } {
  const spaced = getSpacedRepetitionQueue(profileId);
  const srsKey = resolveQuestionSrsKey(question);
  const meta = spaced[srsKey] || spaced[question.id];
  const failuresCount = meta?.failuresCount || 0;

  if (failuresCount >= 2) {
    return { isRepeated: true, failuresCount };
  }

  if (question.level === 'CM1') {
    const alreadyCm1 = isQuestionAlreadyCm1Lacune(question);
    return { isRepeated: alreadyCm1, failuresCount: Math.max(failuresCount, alreadyCm1 ? 2 : 0) };
  }

  const sheet = findLessonSheetForQuestion(question);
  if (!sheet.isAutoSynthesized) {
    const stats = getSheetLacuneStats(profileId);
    const activeErr = stats[sheet.id]?.activeErrors || 0;
    if (activeErr >= 2) {
      return { isRepeated: true, failuresCount: Math.max(failuresCount, activeErr) };
    }
  }

  return { isRepeated: false, failuresCount };
}

/**
 * Liste ordonnée des Fiches Mémo recommandées en priorité pour un niveau donné.
 */
export function getRecommendedLessonSheets(
  level: Level,
  profileId?: string | null
): Array<{
  sheet: LessonSheet;
  lacuneCount: number;
  lastErrorAt: string;
}> {
  if (level === 'CM1') {
    return getRecommendedCm1Sheets();
  }

  const levelSheets = getLessonSheetsForLevel(level);
  const levelSheetById = new Map(levelSheets.map((s) => [s.id, s]));
  const map = new Map<string, { sheet: LessonSheet; lacuneCount: number; lastErrorAt: string }>();

  const spacedDict = getSpacedRepetitionQueue(profileId);
  const activeQuestions = getActiveRemediationQuestions(level, profileId);
  for (const q of activeQuestions) {
    const sheet = findLessonSheetForQuestion(q);
    if (sheet.isAutoSynthesized || !levelSheetById.has(sheet.id)) continue;
    const srsKey = resolveQuestionSrsKey(q);
    const meta = spacedDict[srsKey] || spacedDict[q.id];
    const failWeight = meta?.failuresCount || 1;
    const ts = meta?.lastTestedAt || '';
    const prev = map.get(sheet.id);
    if (!prev) {
      map.set(sheet.id, { sheet, lacuneCount: failWeight, lastErrorAt: ts });
    } else {
      prev.lacuneCount += failWeight;
      if (ts > prev.lastErrorAt) prev.lastErrorAt = ts;
    }
  }

  const stats = getSheetLacuneStats(profileId);
  for (const entry of Object.values(stats)) {
    const sheet = levelSheetById.get(entry.sheetId);
    if (!sheet || entry.activeErrors <= 0) continue;
    const prev = map.get(sheet.id);
    if (!prev) {
      map.set(sheet.id, {
        sheet,
        lacuneCount: entry.activeErrors,
        lastErrorAt: entry.lastErrorAt,
      });
    } else {
      prev.lacuneCount = Math.max(prev.lacuneCount, entry.activeErrors);
      if (entry.lastErrorAt > prev.lastErrorAt) prev.lastErrorAt = entry.lastErrorAt;
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.lacuneCount !== a.lacuneCount) return b.lacuneCount - a.lacuneCount;
    return b.lastErrorAt.localeCompare(a.lastErrorAt);
  });
}

/**
 * Construit un mini-test flash de 3 questions ciblées sur une Fiche Mémo (tous niveaux).
 */
export function buildFlashQuizForLessonSheet(
  level: Level,
  sheet: LessonSheet,
  count: number = 3,
  difficultyTier: DifficultyTier = 'standard'
): Question[] {
  if (level === 'CM1' && CM1_SHEET_BY_ID[sheet.id]) {
    return buildCm1FlashQuizForSheet(CM1_SHEET_BY_ID[sheet.id], count);
  }

  const picked: Question[] = [];
  const usedIds = new Set<string>();

  const matchesSheet = (q: Question) => {
    if (q.level !== level) return false;
    const resolved = findLessonSheetForQuestion(q);
    return resolved.id === sheet.id;
  };

  // 1. Lacunes actives correspondant à la fiche
  const activeLacunes = shuffleArray(
    getActiveRemediationQuestions(level).filter(matchesSheet)
  );
  for (const lq of activeLacunes) {
    if (picked.length >= count) break;
    picked.push(lq);
    usedIds.add(lq.id);
  }

  // 2. Questions statiques du niveau correspondant à la fiche
  const exactStaticPool = shuffleArray(
    ALL_QUESTIONS.filter((q) => matchesSheet(q) && !usedIds.has(q.id))
  );
  const procCat = sheet.categories.find((c) => isProceduralCategory(c));
  const hasProc = Boolean(procCat);
  const staticLimit = hasProc && exactStaticPool.length >= count ? Math.max(1, count - 1) : count;

  for (const sq of exactStaticPool) {
    if (picked.length >= staticLimit) break;
    picked.push(sq);
    usedIds.add(sq.id);
  }

  // 3. Compléter par procédural ciblé (priorité absolue au patron par notionId si disponible)
  const primaryNotionId = sheet.notionIds?.[0];
  if (primaryNotionId && picked.length < count) {
    let safety = 0;
    while (picked.length < count && safety < 10) {
      safety++;
      const pq = generateProceduralForNotion(level, primaryNotionId, difficultyTier);
      if (!pq) break;
      if (!usedIds.has(pq.id)) {
        picked.push(pq);
        usedIds.add(pq.id);
      }
    }
  }
  if (hasProc && procCat && picked.length < count) {
    const targetCode = sheet.competenceCodes.find((c) => COMPETENCE_BY_CODE[c]?.level === level);
    let safety = 0;
    while (picked.length < count && safety < 10) {
      safety++;
      const pq = generateProceduralForCompetence(level, procCat, targetCode, difficultyTier);
      if (!pq) break;
      if (!usedIds.has(pq.id)) {
        picked.push(pq);
        usedIds.add(pq.id);
      }
    }
  }

  // 4. Compléter avec le reste du pool statique exact puis de la même catégorie
  if (picked.length < count) {
    for (const sq of exactStaticPool) {
      if (picked.length >= count) break;
      if (!usedIds.has(sq.id)) {
        picked.push(sq);
        usedIds.add(sq.id);
      }
    }
  }
  if (picked.length < count) {
    const broadPool = shuffleArray(
      ALL_QUESTIONS.filter(
        (q) =>
          q.level === level &&
          sheet.categories.includes(q.category) &&
          !usedIds.has(q.id)
      )
    );
    for (const sq of broadPool) {
      if (picked.length >= count) break;
      picked.push(sq);
      usedIds.add(sq.id);
    }
  }

  return shuffleArray(picked).map((q) => prepareQuestion(q));
}

// ============================================================================
// MINI-VÉRIFICATION ACTIVE IMMÉDIATE (« TESTER SUR UN EXEMPLE PROCHE »)
// ============================================================================

function normalizePromptForCompare(prompt: string): string {
  return prompt.toLowerCase().replace(/\s+/g, ' ').trim();
}

function normalizeRuleTitleForCompare(ruleTitle?: string): string {
  return (ruleTitle || '')
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isCompactMiniCheckType(q: Question): boolean {
  if (q.type === 'multiple_choice') {
    return Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 4;
  }
  return q.type === 'numeric_input';
}

/**
 * Fournit 1 variante proche strictement verrouillée sur la même notion,
 * au format compact compatible « zéro scroll » (`multiple_choice` ou `numeric_input`),
 * avec un énoncé garanti différent de la question ratée.
 *
 * - Cas A (`question.notionId` défini) :
 *   1) Patron procédural dédié `generateProceduralForNotion(level, notionId, tier)`
 *   2) Pool statique compact strictement du même `(level, notionId)`
 *   3) Sinon `null` (ne jamais tomber sur une autre notion)
 * - Cas B (`question.notionId` non encore défini — transition avant Lots 4B–4D) :
 *   - Procédural accepté uniquement s'il conserve `sheet.id`, `category`, et (si présents) `ruleTitle` / `subType`
 *   - Pool statique filtré sur même `level` + même `sheet.id` + même `category`,
 *     avec priorité absolue aux questions partageant le même `ruleTitle` normalisé.
 *   - Retourne `null` si aucun candidat strict ne correspond.
 */
export function getMiniCheckVariant(
  question: Question,
  difficultyTier: DifficultyTier = 'standard'
): Question | null {
  const origPromptNorm = normalizePromptForCompare(question.prompt);
  const tierToUse = difficultyTier || question.difficultyTier || 'standard';

  // CAS A : clé pivot `notionId` définie -> verrouillage strict sur `(level, notionId)`
  if (question.notionId) {
    for (let attempt = 0; attempt < 6; attempt++) {
      const candidate = generateProceduralForNotion(
        question.level,
        question.notionId,
        tierToUse
      );
      if (!candidate) break;
      if (
        isCompactMiniCheckType(candidate) &&
        normalizePromptForCompare(candidate.prompt) !== origPromptNorm
      ) {
        return prepareQuestion(candidate);
      }
    }

    const strictNotionStaticCandidates = ALL_QUESTIONS.filter((q) => {
      if (q.id === question.id || q.level !== question.level) return false;
      if (q.notionId !== question.notionId) return false;
      if (!isCompactMiniCheckType(q)) return false;
      return normalizePromptForCompare(q.prompt) !== origPromptNorm;
    });

    if (strictNotionStaticCandidates.length > 0) {
      const picked =
        strictNotionStaticCandidates[
          Math.floor(Math.random() * strictNotionStaticCandidates.length)
        ];
      return prepareQuestion(picked);
    }

    return null;
  }

  // CAS B : transition sans `notionId` -> verrouillage sur (level, sheet.id, category) + priorité ruleTitle
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const targetSheet = findLessonSheetForQuestion(question);
  const origRuleNorm = normalizeRuleTitleForCompare(question.ruleTitle);

  const staticFilteredPool = ALL_QUESTIONS.filter((q) => {
    if (q.id === question.id || q.level !== question.level) return false;
    if (q.category !== question.category) return false;
    if (!isCompactMiniCheckType(q)) return false;
    if (normalizePromptForCompare(q.prompt) === origPromptNorm) return false;
    if (question.subType && q.subType && q.subType !== question.subType) return false;
    return findLessonSheetForQuestion(q).id === targetSheet.id;
  });

  const exactRuleStaticCandidates = origRuleNorm
    ? staticFilteredPool.filter(
        (q) => normalizeRuleTitleForCompare(q.ruleTitle) === origRuleNorm
      )
    : [];

  // Si question statique avec même ruleTitle disponible, la prioriser avant un tirage procédural générique
  if (!question.isProcedural && exactRuleStaticCandidates.length > 0) {
    const picked =
      exactRuleStaticCandidates[Math.floor(Math.random() * exactRuleStaticCandidates.length)];
    return prepareQuestion(picked);
  }

  // Tirage procédural filtré : interdit de changer de sheet.id, de catégorie ou de sous-notion (ruleTitle/subType)
  if (question.isProcedural || isProceduralCategory(question.category)) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = generateProceduralForCompetence(
        question.level,
        question.category,
        compCode,
        tierToUse
      );
      if (!candidate) break;
      if (candidate.category !== question.category) continue;
      if (!isCompactMiniCheckType(candidate)) continue;
      if (normalizePromptForCompare(candidate.prompt) === origPromptNorm) continue;
      if (findLessonSheetForQuestion(candidate).id !== targetSheet.id) continue;
      if (question.subType && candidate.subType && candidate.subType !== question.subType) {
        continue;
      }
      const candRuleNorm = normalizeRuleTitleForCompare(candidate.ruleTitle);
      if (origRuleNorm && candRuleNorm && candRuleNorm !== origRuleNorm) {
        continue;
      }
      return prepareQuestion(candidate);
    }
  }

  if (exactRuleStaticCandidates.length > 0) {
    const picked =
      exactRuleStaticCandidates[Math.floor(Math.random() * exactRuleStaticCandidates.length)];
    return prepareQuestion(picked);
  }

  if (staticFilteredPool.length > 0) {
    const picked =
      staticFilteredPool[Math.floor(Math.random() * staticFilteredPool.length)];
    return prepareQuestion(picked);
  }

  return null;
}
