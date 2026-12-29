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
  CYCLE2_LESSON_SHEETS,
  CYCLE2_SHEET_BY_ID,
} from '../data/sheets/cycle2Sheets';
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
 * Retourne toutes les Fiches Mémo mono-matières disponibles pour un niveau donné (128 fiches CE1 → 3ème) :
 * - Cycle 2 (CE1, CE2) : 19 fiches mono-matières dédiées
 * - CM1 : 23 fiches mono-matières dédiées
 * - CM2 : 18 fiches mono-matières dédiées
 * - 6EME : 16 fiches mono-matières dédiées
 * - 5EME : 16 fiches mono-matières dédiées
 * - 4EME : 16 fiches mono-matières dédiées
 * - 3EME : 20 fiches mono-matières dédiées (Brevet DNB)
 */
export function getLessonSheetsForLevel(level: Level): LessonSheet[] {
  if (level === 'CE1' || level === 'CE2') {
    return CYCLE2_LESSON_SHEETS;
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

export function getLessonSheetById(sheetId: string): LessonSheet | null {
  return (
    CYCLE2_SHEET_BY_ID[sheetId] ||
    CM1_SHEET_BY_ID[sheetId] ||
    CM2_SHEET_BY_ID[sheetId] ||
    COLLEGE_6E_SHEET_BY_ID[sheetId] ||
    COLLEGE_5E_SHEET_BY_ID[sheetId] ||
    COLLEGE_4E_SHEET_BY_ID[sheetId] ||
    BREVET_3E_SHEET_BY_ID[sheetId] ||
    CYCLE_SHEET_BY_ID[sheetId] ||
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
 * Routage déterministe pour le Cycle 2 (CE1 & CE2) vers les 19 fiches mono-matières.
 * Garantit 0 % de fallback auto-synthétisé sur CE1 et CE2.
 */
function resolveCycle2LessonSheet(question: Question): LessonSheet {
  const searchText = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'conjugaison_present_etre_avoir':
      return CYCLE2_SHEET_BY_ID['c2_fr_etre_avoir'];
    case 'conjugaison_imparfait':
      return CYCLE2_SHEET_BY_ID['c2_fr_futur_imparfait'];
    case 'conjugaison_present_general':
      if (matchesAnyKeyword(searchText, ['futur', 'demain', 'prochain', 'prochaine', 'imparfait', 'autrefois'])) {
        return CYCLE2_SHEET_BY_ID['c2_fr_futur_imparfait'];
      }
      return CYCLE2_SHEET_BY_ID['c2_fr_present'];
    case 'grammaire_ordre_phrase':
      return CYCLE2_SHEET_BY_ID['c2_fr_phrase_syntaxe'];
    case 'grammaire_sujet_verbe_complement':
      return CYCLE2_SHEET_BY_ID['c2_fr_sujet_verbe'];
    case 'lexique_synonymes':
      return CYCLE2_SHEET_BY_ID['c2_fr_lexique'];
    case 'orthographe_dictee':
    case 'orthographe_dictee_phrases':
      return CYCLE2_SHEET_BY_ID['c2_orth_dictee'];
    case 'orthographe_accords':
      if (
        question.subType === 'homophones' ||
        matchesAnyKeyword(searchText, ['homophone', 'homophones', 'a/à', 'et/est', 'son/sont', 'on/ont'])
      ) {
        return CYCLE2_SHEET_BY_ID['c2_orth_homophones'];
      }
      return CYCLE2_SHEET_BY_ID['c2_orth_accords_gn'];
    case 'maths_multiplication':
      return CYCLE2_SHEET_BY_ID['c2_ma_multiplication'];
    case 'maths_heure':
      return CYCLE2_SHEET_BY_ID['c2_ma_heure_durees'];
    case 'maths_grandeurs_mesures':
      return CYCLE2_SHEET_BY_ID['c2_ma_mesures_monnaie'];
    case 'maths_geometrie':
      return CYCLE2_SHEET_BY_ID['c2_ma_geometrie'];
    case 'maths_calcul_mental': {
      const isNumerationOrMental = matchesAnyKeyword(searchText, [
        'complément',
        'compléments',
        'amis de 10',
        'double',
        'doubles',
        'moitié',
        'moitiés',
        'quarts',
        'suite logique',
        'regrouper',
        'marier',
        'composer un nombre',
        'table à trou',
        'tables de multiplication',
        'table de 9',
        'division mentale',
        'partager',
        'partage',
        'multiplicatif',
        'multiplication',
        'paquets de 10',
        'zéro des dizaines',
      ]);
      const isAddSub = matchesAnyKeyword(searchText, [
        'addition',
        'additionner',
        'soustraction',
        'soustraire',
        'retenue',
        'ajouter',
        'enlever',
        'retirer',
        'reculer',
        'écart',
        'presque-doubles',
        'passage de la vingtaine',
        'centaine à rebours',
        'rendre la monnaie',
        'gagne',
        'donne',
      ]);
      if (isAddSub && !isNumerationOrMental) {
        return CYCLE2_SHEET_BY_ID['c2_ma_add_sub'];
      }
      return CYCLE2_SHEET_BY_ID['c2_ma_numeration_mental'];
    }
    case 'histoire_frise':
      return CYCLE2_SHEET_BY_ID['c2_hist_temps'];
    case 'geographie_europe':
      return CYCLE2_SHEET_BY_ID['c2_geo_espace'];
    case 'savoirs_generaux':
      return CYCLE2_SHEET_BY_ID['c2_cult_vivant'];
    case 'anglais_initiation':
      return CYCLE2_SHEET_BY_ID['c2_en_bases'];
    default:
      return CYCLE2_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe pour le CM2 vers les 18 fiches mono-matières dédiées.
 * Garantit 0 % de fallback auto-synthétisé sur CM2.
 */
function resolveCm2LessonSheet(question: Question): LessonSheet {
  const searchText = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'conjugaison_present_etre_avoir':
    case 'conjugaison_imparfait':
      return CM2_SHEET_BY_ID['cm2_fr_present_futur_imparfait'];
    case 'conjugaison_present_general':
      if (matchesAnyKeyword(searchText, ['passé simple', 'passé composé', 'participe passé', 'narration'])) {
        return CM2_SHEET_BY_ID['cm2_fr_passe_compose_simple'];
      }
      return CM2_SHEET_BY_ID['cm2_fr_present_futur_imparfait'];
    case 'grammaire_sujet_verbe_complement':
      return CM2_SHEET_BY_ID['cm2_fr_fonctions'];
    case 'grammaire_ordre_phrase':
      return CM2_SHEET_BY_ID['cm2_fr_classes_gn'];
    case 'lexique_synonymes':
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
        matchesAnyKeyword(searchText, ['homophone', 'homophones', 'ces/ses', "c'est/s'est", 'ou/où', 'leur/leurs', 'ce/se'])
      ) {
        return CM2_SHEET_BY_ID['cm2_orth_homophones'];
      }
      return CM2_SHEET_BY_ID['cm2_orth_accords'];
    case 'maths_multiplication':
      return CM2_SHEET_BY_ID['cm2_ma_calcul_decimaux'];
    case 'maths_grandeurs_mesures':
    case 'maths_heure':
      return CM2_SHEET_BY_ID['cm2_ma_mesures_aires'];
    case 'maths_geometrie':
      return CM2_SHEET_BY_ID['cm2_ma_geometrie'];
    case 'maths_calcul_mental':
      if (
        searchText.includes('%') ||
        matchesAnyKeyword(searchText, ['proportionnalité', 'pourcentage', 'pourcentages', 'réduction', 'soldé', 'vitesse', 'moyenne'])
      ) {
        return CM2_SHEET_BY_ID['cm2_ma_proportionnalite'];
      }
      if (
        /\b\d+\/\d+\b/.test(searchText) ||
        matchesAnyKeyword(searchText, ['fraction', 'fractions', 'quart', 'tiers', 'numérateur', 'dénominateur'])
      ) {
        return CM2_SHEET_BY_ID['cm2_ma_fractions'];
      }
      return CM2_SHEET_BY_ID['cm2_ma_calcul_decimaux'];
    case 'histoire_frise':
      return CM2_SHEET_BY_ID['cm2_hist_reperes'];
    case 'geographie_europe':
      return CM2_SHEET_BY_ID['cm2_geo_europe'];
    case 'savoirs_generaux':
      return CM2_SHEET_BY_ID['cm2_sciences_emc'];
    case 'anglais_initiation':
      return CM2_SHEET_BY_ID['cm2_en_a1plus'];
    default:
      return CM2_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe pour la 6ème vers les 16 fiches mono-matières dédiées.
 * Sépare strictement Français / Orthographe / Maths / Histoire / Géographie / EMC /
 * Physique-Chimie / SVT / Technologie / Anglais LV1 (0 % auto-synthétisé).
 */
function resolveCollege6eLessonSheet(question: Question): LessonSheet {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const ruleText = question.ruleTitle || '';
  const searchText = `${ruleText} ${question.prompt || ''} ${question.explanation || ''}`;

  switch (question.category) {
    case 'brevet_francais': {
      if (compCode === 'C3-6E-FR-LITT') {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_litterature'];
      }
      if (
        question.subType === 'homophones' ||
        question.subType === 'mots_invariables' ||
        matchesAnyKeyword(ruleText, [
          'homophone',
          'homophones',
          'mot invariable',
          'mots invariables',
          'orthographe et accord',
        ])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_orth_homophones'];
      }
      if (question.type === 'clic_mots_grammaire' || question.type === 'reorder_sentence') {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_classes_fonctions'];
      }
      if (
        question.subType === 'infinitif_participe' ||
        matchesAnyKeyword(ruleText, [
          'passé simple',
          'imparfait',
          'passé composé',
          'participe passé',
          'impératif',
          'futur simple',
          'conjugaison',
          'accord du verbe',
          'accord sujet-verbe',
          'présent des verbes',
          'présent de l’indicatif',
        ]) ||
        matchesAnyKeyword(searchText, [
          'passé simple',
          'passé composé',
          'participe passé',
          'impératif présent',
          'futur simple',
        ])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_conjugaison_accords'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_fr_classes_fonctions'];
    }

    case 'brevet_maths': {
      if (compCode === 'C3-6E-MA-NUM') {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_decimaux_fractions'];
      }
      if (compCode === 'C3-6E-MA-PROP') {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_proportionnalite'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'périmètre',
          'aire',
          'disque',
          'longueur du cercle',
          'volume',
          'contenance',
          'dm³',
          'm²',
          'pavé droit',
          'cube',
        ]) ||
        (!matchesAnyKeyword(ruleText, ['triangle équilatéral']) &&
          matchesAnyKeyword(searchText, ['m²', 'dm²', 'cm²', 'dm³', 'cm³', 'périmètre', 'aire', 'volume', 'pavé droit']))
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_mesures_aires_volumes'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_ma_angles_symetrie'];
    }

    case 'brevet_histoire_geo_emc': {
      if (
        matchesAnyKeyword(ruleText, ['emc']) ||
        matchesAnyKeyword(searchText, [
          'cide',
          'droits de l’enfant',
          'délégués de classe',
          'laïcité',
          'communauté éducative',
          'symboles de la république',
        ])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_emc_citoyennete'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'antiquité',
          'orient ancien',
          'monde antique',
          'grec',
          'grecque',
          'grecques',
          'grecs',
          'rome',
          'romain',
          'néolithique',
          'préhistoire',
          'égypte',
          'mésopotamie',
          'athènes',
          'périclès',
          'caracalla',
          'auguste',
          'christianisme',
          'limes',
          'aqueduc',
          'olympie',
          'médiques',
          'hammurabi',
        ])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_hist_antiquite'];
      }
      if (
        matchesAnyKeyword(searchText, [
          'métropole',
          'métropoles',
          'étalement urbain',
          'bidonville',
          'cbd',
          'écoquartier',
          'ville de demain',
          'faible densité',
          'contraintes naturelles',
          'agricole',
          'agriculture',
          'littoral',
          'littoraux',
          'zip',
          'littoralisation',
          'foyers de peuplement',
          'densité de population',
          'planisphère',
          'océans',
          'équateur',
          'tropiques',
          'peuplement mondial',
        ])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_geo_habiter'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_hist_antiquite'];
    }

    case 'brevet_sciences': {
      if (
        matchesAnyKeyword(ruleText, ['technologie', 'algorithmique']) ||
        matchesAnyKeyword(searchText, [
          'fonction d’usage',
          'fonction d’estime',
          'objet technique',
          'deee',
          'périphérique',
          'scratch',
          'octet',
          'braquet',
          'engrenage',
          'réparabilité',
          'matériau composite',
          'vue éclatée',
        ])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_techno'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'svt',
          'système solaire',
          'mouvements de la terre',
          'cellule',
          'chaînes alimentaires',
          'biodiversité',
        ]) ||
        matchesAnyKeyword(searchText, [
          'cellule',
          'biodiversité',
          'écosystème',
          'chaîne alimentaire',
          'producteurs primaires',
          'décomposeurs',
          'microscope',
          'germination',
          'puberté',
          'pollinisation',
          'levure',
          'système solaire',
          'planètes rocheuses',
          'révolution autour du soleil',
          'alternance du jour et de la nuit',
        ])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_svt'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_sc_pc'];
    }

    case 'brevet_anglais': {
      if (
        matchesAnyKeyword(ruleText, [
          'culture',
          'britanniques',
          'royaume-uni',
          'londres',
          'halloween',
          'monnaie',
          'vie scolaire',
          'heure',
          'date',
          'météo',
          'famille',
          'prix',
          'compréhension écrite',
          'politesse',
          'matières scolaires',
          'description',
          'comparative',
          'comparatives',
          'comparatif',
          'daily routine',
        ])
      ) {
        return COLLEGE_6E_SHEET_BY_ID['c3_6e_en_lexique_culture'];
      }
      return COLLEGE_6E_SHEET_BY_ID['c3_6e_en_grammaire'];
    }

    default:
      return COLLEGE_6E_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe pour la 5ème vers les 16 fiches mono-matières dédiées.
 * Sépare strictement Français / Maths / Histoire / Géographie / EMC /
 * Physique-Chimie / SVT / Technologie / Anglais LV1 / Espagnol LV2 (0 % auto-synthétisé).
 */
function resolveCollege5eLessonSheet(question: Question): LessonSheet {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const ruleText = question.ruleTitle || '';

  switch (question.category) {
    case 'brevet_francais': {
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
          'juxtaposition',
          'propositions juxtaposées',
          'conjonctions de coordination',
          'pronoms démonstratifs',
          'sujet enrichi',
          'noyau',
          'homophones',
          'tout',
          'leur',
          'radicaux grecs',
          'dérivation',
          'famille morphologique',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_fr_grammaire'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_fr_temps_litterature'];
    }

    case 'brevet_maths': {
      if (compCode === 'C4-5E-MA-GEOM') {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_geometrie'];
      }
      if (compCode === 'C4-5E-MA-LITT') {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_calcul_litteral_probas'];
      }
      if (
        !matchesAnyKeyword(ruleText, ['trait de fraction']) &&
        matchesAnyKeyword(ruleText, [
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
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_ma_relatifs_priorites'];
    }

    case 'brevet_histoire_geo_emc': {
      if (
        matchesAnyKeyword(ruleText, [
          'emc',
          'égalité',
          'discriminations',
          'défenseur des droits',
          'stéréotypes',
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
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_hist_moyen_age_renaissance'];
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
          'météorologie',
          'pressions atmosphériques',
          'géodynamique',
          'sédiments',
          'érosion',
          'équilibre alimentaire',
          'corps humain',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_sc_svt'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_sc_pc'];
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
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_en_grammaire'];
    }

    case 'brevet_espagnol': {
      if (
        matchesAnyKeyword(ruleText, [
          'saluer',
          'se présenter',
          'presentarse',
          'âge',
          'nationalité',
          'heure',
          'routine',
          'nombres',
          'jours',
          'famille',
          'matériel scolaire',
          'repères',
          'communautés autonomes',
          'monde hispanophone',
          'brésil',
          'rythmes horaires',
          'gastronomie',
          'traditions',
          'culture',
          'décrire',
        ])
      ) {
        return COLLEGE_5E_SHEET_BY_ID['c4_5e_es_quotidien'];
      }
      return COLLEGE_5E_SHEET_BY_ID['c4_5e_es_bases'];
    }

    default:
      return COLLEGE_5E_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe pour la 4ème vers les 16 fiches mono-matières dédiées.
 * Sépare strictement Français / Maths / Histoire / Géographie / EMC /
 * Physique-Chimie / SVT / Technologie / Anglais LV1 / Espagnol LV2 (0 % auto-synthétisé).
 */
function resolveCollege4eLessonSheet(question: Question): LessonSheet {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const ruleText = question.ruleTitle || '';

  switch (question.category) {
    case 'brevet_francais': {
      if (
        !matchesAnyKeyword(ruleText, ['attribut du sujet', 'discours indirect']) &&
        matchesAnyKeyword(ruleText, [
          'subjonctif',
          'valeurs du présent',
          'conditionnel',
          'hypothétique',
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
          'modes verbaux',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_fr_temps_litterature'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_fr_grammaire'];
    }

    case 'brevet_maths': {
      if (compCode === 'C4-4E-MA-NUM') {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_nombres_puissances'];
      }
      if (
        matchesAnyKeyword(ruleText, [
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
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_grandeurs_stats_solides'];
      }
      if (compCode === 'C4-4E-MA-PYTH') {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_ma_pythagore_geometrie'];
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
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_hist_lumieres_xixe'];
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
          'svt',
          'tectonique',
          'séismes',
          'volcaniques',
          'lithosphère',
          'neurones',
          'synapse',
          'puberté',
          'fécondation',
          'placenta',
          'contraception',
          'reproduction',
          'cycle ovarien',
          'effet de serre',
          'aléa géologique',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_sc_svt'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_sc_pc'];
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
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_en_grammaire'];
    }

    case 'brevet_espagnol': {
      if (
        matchesAnyKeyword(ruleText, [
          'culture',
          'capitales',
          'compréhension écrite',
          'patrimoine',
          'repères géographiques',
          'géographie',
          'faux-amis',
          'vocabulaire',
        ])
      ) {
        return COLLEGE_4E_SHEET_BY_ID['c4_4e_es_culture'];
      }
      return COLLEGE_4E_SHEET_BY_ID['c4_4e_es_grammaire'];
    }

    default:
      return COLLEGE_4E_LESSON_SHEETS[0];
  }
}

/**
 * Routage déterministe pour la 3ème • Brevet (DNB) vers les 20 fiches mono-matières dédiées.
 * Sépare strictement Français / Maths / Histoire (1914–1945 vs après-1945) / Géographie / EMC /
 * Physique-Chimie / SVT / Technologie / Anglais LV1 / Espagnol LV2 (0 % auto-synthétisé).
 */
function resolveBrevet3eLessonSheet(question: Question): LessonSheet {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const ruleText = question.ruleTitle || '';

  switch (question.category) {
    case 'brevet_francais': {
      if (compCode === 'C4-3E-FR-STYL') {
        return BREVET_3E_SHEET_BY_ID['c4_3e_fr_styles_versification'];
      }
      if (matchesAnyKeyword(ruleText, ['réécriture'])) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_fr_grammaire_reecriture'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'participe passé',
          'participe présent',
          'adjectif verbal',
          'gérondif',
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
          'voix passive',
          'voix active',
          'accord',
          'accords',
          'couleur',
          'numéraux',
          'tout',
          'pronominaux',
          'sujets coordonnés',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_fr_conjugaison_accords'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_fr_grammaire_reecriture'];
    }

    case 'brevet_maths': {
      if (compCode === 'C4-3E-MA-GEOM') {
        return BREVET_3E_SHEET_BY_ID['c4_3e_ma_geometrie_trigo'];
      }
      if (compCode === 'C4-3E-MA-NUM') {
        if (
          matchesAnyKeyword(ruleText, [
            'équation',
            'équations',
            'équation-produit',
            'inéquation',
            'comparer deux tarifs',
            'remonter un programme',
          ])
        ) {
          return BREVET_3E_SHEET_BY_ID['c4_3e_ma_equations'];
        }
        return BREVET_3E_SHEET_BY_ID['c4_3e_ma_arithmetique_litteral'];
      }
      // C4-3E-MA-FONC : Fonctions vs Statistiques / Probabilités / Scratch
      if (
        !matchesAnyKeyword(ruleText, ['fréquence en pourcentage']) &&
        matchesAnyKeyword(ruleText, [
          'fonction',
          'fonctions',
          'linéaire',
          'affine',
          'image',
          'antécédent',
          'antécédents',
          'coefficient directeur',
          'ordonnée à l’origine',
          'courbe représentative',
          'droite',
          'tableau de valeurs',
          'tableur',
          'pourcentage',
          'évolutions successives',
          'tarifs',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_ma_fonctions'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_ma_stats_probas_scratch'];
    }

    case 'brevet_histoire_geo_emc': {
      if (
        matchesAnyKeyword(ruleText, [
          'laïcité',
          '1905',
          'valeurs de la république',
          'principes constitutionnels',
          'symboles de la république',
          'république « sociale »',
          'nationalité',
          'citoyenneté',
          'citoyen',
          'droits civils',
          'devoirs du citoyen',
          'séparation des pouvoirs',
          'exécutif',
          'parlement',
          'fabrique de la loi',
          'fabrication de la loi',
          'conseil constitutionnel',
          'démocratie locale',
          'justice en france',
          'défense nationale',
          'défense française',
          'parcours de citoyenneté',
          'parcours citoyen',
          'engagement citoyen',
          'opinion publique',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_emc_republique'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'aire urbaine',
          'urbanisée',
          'métropolisation',
          'métropoles',
          'périurbanisation',
          'étalement urbain',
          'pendulaires',
          'littoralisation',
          'héliotropisme',
          'gradient',
          'espaces productifs',
          'agriculture',
          'technopôles',
          'zip',
          'désindustrialisation',
          'faible densité',
          'campagnes',
          'multifonctionnalité',
          'aménagement',
          'aménager',
          'décentralisation',
          'lgv',
          'ultramarins',
          'outre-mer',
          'drom',
          'zee',
          'union européenne à 27',
          'mégalopole',
          'dorsale',
          'bruxelles',
          'capitales institutionnelles',
          'feder',
          'pac',
          'schengen',
          'rayonnement',
          'carrefour',
          'puissance diplomatique',
          'villes plus durables',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_geo_france_ue'];
      }
      if (
        !matchesAnyKeyword(ruleText, ['onu']) &&
        matchesAnyKeyword(ruleText, [
          '1914',
          '1918',
          'grande guerre',
          'première guerre',
          'guerre totale',
          'verdun',
          'arméniens',
          'révolutions russes',
          '1917',
          'armistice',
          'versailles',
          'sdn',
          'totalitaire',
          'staline',
          'hitler',
          'nazie',
          'lois de nuremberg',
          'nuit de cristal',
          'années 1930',
          'front populaire',
          '1936',
          'matignon',
          'seconde guerre',
          '1939',
          '1940',
          '1945',
          'stalingrad',
          'shoah',
          'génocide',
          'vichy',
          'collaboration',
          '18 juin',
          'france libre',
          'jean moulin',
          'cnr',
          'résistance',
          'libération',
          'capitulations',
          '1929 à 1945',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_hist_guerres_totalitarismes'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_hist_monde_ve_republique'];
    }

    case 'brevet_sciences': {
      if (
        ruleText.startsWith('Technologie') ||
        matchesAnyKeyword(ruleText, [
          'technologie',
          'chaîne d’information',
          'chaîne d’énergie',
          'bête à cornes',
          'diagramme pieuvre',
          'tcp/ip',
          'https',
          'dns',
          'dhcp',
          'ipv4',
          'organigramme',
          'cybersécurité',
          'switch',
          'routeur',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_sc_techno'];
      }
      if (
        ruleText.startsWith('SVT') ||
        matchesAnyKeyword(ruleText, [
          'svt',
          'adn',
          'chromosomes',
          'caryotype',
          'gènes',
          'allèles',
          'mitose',
          'méiose',
          'phagocytose',
          'lymphocytes',
          'vaccination',
          'antibiotiques',
          'bactéries',
          'virus',
          'phylogénétiques',
          'sélection naturelle',
          'tectonique',
          'volcanisme',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_sc_svt'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_sc_pc'];
    }

    case 'brevet_anglais': {
      if (
        matchesAnyKeyword(ruleText, [
          'civilisation',
          'royaume-uni',
          'britanniques',
          'états-unis',
          'américaine',
          'américaines',
          'thanksgiving',
          'civil rights',
          'monde anglophone',
          'australie',
          'afrique du sud',
          'commonwealth',
          'compréhension écrite',
          'écologie',
          'climatiques',
          'biodiversité',
          'développement durable',
          'déchets',
          'numérique',
          'cyberharcèlement',
          'données personnelles',
          'écran',
          'médias',
          'orientation',
          'professionnel',
          'embauche',
          'petits boulots',
          'études supérieures',
          'personnalité',
          'postuler',
          'compétences',
          'voyage',
          'hébergement',
          'transports',
          'séjours',
          'abroad',
          'faux-ami',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_en_culture'];
      }
      if (
        matchesAnyKeyword(ruleText, [
          'modal',
          'should',
          'could',
          'might',
          'mustn’t',
          'don’t have to',
          'be able to',
          'comparatif',
          'superlatif',
          'pronom relatif',
          'proposition relative',
          'connecteur',
          'concession',
          'despite',
          'however',
          'therefore',
          'moreover',
          'whereas',
          'quantifieurs',
          'luggage',
          'phrasal verb',
          'look forward to',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_en_modaux_syntaxe'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_en_temps_voix'];
    }

    case 'brevet_espagnol': {
      if (
        matchesAnyKeyword(ruleText, [
          'culture',
          'patrimoine',
          'flamenco',
          'fallas',
          'gastronomie',
          'horaires',
          'espagne',
          'diversité linguistique',
          'hispanophone',
          'civilisations précolombiennes',
          'histoire des arts',
          'littérature',
          'lexique',
          'vocabulaire',
          'éco-citoyens',
          'citoyenneté numérique',
          'faux-ami',
          'faux-amis',
          'compréhension',
        ])
      ) {
        return BREVET_3E_SHEET_BY_ID['c4_3e_es_culture'];
      }
      return BREVET_3E_SHEET_BY_ID['c4_3e_es_grammaire'];
    }

    default:
      return BREVET_3E_LESSON_SHEETS[0];
  }
}

/**
 * Trouve la meilleure Fiche Mémo pour une question donnée (tous niveaux CE1 → 3ème).
 * Routage déterministe sur 100 % des 8 niveaux vers les 128 fiches mono-matières dédiées (0 % auto-synthétisé).
 */
export function findLessonSheetForQuestion(question: Question): LessonSheet {
  if (question.level === 'CE1' || question.level === 'CE2') {
    return resolveCycle2LessonSheet(question);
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

  // 3. Compléter par procédural ciblé si disponible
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

function isCompactMiniCheckType(q: Question): boolean {
  if (q.type === 'multiple_choice') {
    return Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 4;
  }
  return q.type === 'numeric_input';
}

/**
 * Fournit 1 variante proche du même (level, competenceCode) ou de la même catégorie,
 * au format compact compatible « zéro scroll » (`multiple_choice` ou `numeric_input`),
 * avec un énoncé garanti différent de la question ratée.
 */
export function getMiniCheckVariant(
  question: Question,
  difficultyTier: DifficultyTier = 'standard'
): Question | null {
  const compCode = question.competenceCode || resolveQuestionCompetence(question).code;
  const origPromptNorm = normalizePromptForCompare(question.prompt);
  const tierToUse = difficultyTier || question.difficultyTier || 'standard';

  // 1. Priorité au générateur procédural si la question est procédurale ou la catégorie dispose d'un générateur
  if (question.isProcedural || isProceduralCategory(question.category)) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = generateProceduralForCompetence(
        question.level,
        question.category,
        compCode,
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
  }

  // 2. Sinon, piocher une autre question statique du même (level, competenceCode) au format compact
  const exactStaticCandidates = ALL_QUESTIONS.filter((q) => {
    if (q.id === question.id || q.level !== question.level) return false;
    if (!isCompactMiniCheckType(q)) return false;
    if (normalizePromptForCompare(q.prompt) === origPromptNorm) return false;
    const qCode = q.competenceCode || resolveQuestionCompetence(q).code;
    return qCode === compCode;
  });

  if (exactStaticCandidates.length > 0) {
    const picked = exactStaticCandidates[Math.floor(Math.random() * exactStaticCandidates.length)];
    return prepareQuestion(picked);
  }

  // 3. Repli : même (level, category) au format compact
  const categoryStaticCandidates = ALL_QUESTIONS.filter((q) => {
    if (q.id === question.id || q.level !== question.level) return false;
    if (q.category !== question.category) return false;
    if (!isCompactMiniCheckType(q)) return false;
    return normalizePromptForCompare(q.prompt) !== origPromptNorm;
  });

  if (categoryStaticCandidates.length > 0) {
    const picked =
      categoryStaticCandidates[Math.floor(Math.random() * categoryStaticCandidates.length)];
    return prepareQuestion(picked);
  }

  return null;
}
