import { Question, Level, QuestionCategory } from '../types';
import { FRENCH_QUESTIONS } from './frenchQuestions';
import { MATH_GEOMETRY_QUESTIONS } from './mathGeometryQuestions';
import { HISTORY_QUESTIONS } from './historyQuestions';
import { ORTHOGRAPHE_DYS_QUESTIONS } from './orthographeDysQuestions';
import { MATH_MEASURES_QUESTIONS } from './mathMeasuresQuestions';
import { GENERAL_KNOWLEDGE_QUESTIONS } from './generalKnowledgeQuestions';
import { GEOGRAPHY_QUESTIONS } from './geographyQuestions';
import { DICTATION_QUESTIONS } from './dictationQuestions';
import { MENTAL_MATH_QUESTIONS } from './mentalMathQuestions';
import { ENGLISH_QUESTIONS } from './englishQuestions';
import { PRIMARY_REFERENTIEL_QUESTIONS } from './primaryReferentielQuestions';
import { PRIMARY_FRENCH_EXTENSION_QUESTIONS } from './primaryFrenchExtension';
import { CE1_MIRROR_EXTENSION_QUESTIONS } from './ce1MirrorExtension';
import { CE2_MIRROR_EXTENSION_QUESTIONS } from './ce2MirrorExtension';
import { CM1_MIRROR_EXTENSION_QUESTIONS } from './cm1MirrorExtension';
import { CM2_MIRROR_EXTENSION_QUESTIONS } from './cm2MirrorExtension';
import { COLLEGE_6EME_QUESTIONS } from './college/college6emeQuestions';
import { COLLEGE_5EME_QUESTIONS } from './college/college5emeQuestions';
import { COLLEGE_4EME_QUESTIONS } from './college/college4emeQuestions';
import { COLLEGE_6E_EXTENSION_QUESTIONS } from './college6eExtension';
import { COLLEGE_6E_MIRROR_EXTENSION_QUESTIONS } from './college6eMirrorExtension';
import { COLLEGE_5E_EXTENSION_QUESTIONS } from './college5eExtension';
import { COLLEGE_5E_MIRROR_EXTENSION_QUESTIONS } from './college5eMirrorExtension';
import { COLLEGE_4E_EXTENSION_QUESTIONS } from './college4eExtension';
import { COLLEGE_4E_MIRROR_EXTENSION_QUESTIONS } from './college4eMirrorExtension';
import { BREVET_3E_EXTENSION_QUESTIONS } from './brevet3eExtension';
import { BREVET_3E_MIRROR_EXTENSION_QUESTIONS } from './brevet3eMirrorExtension';
import { BREVET_MATHS_QUESTIONS } from './brevet/brevetMathsQuestions';
import { BREVET_FRANCAIS_QUESTIONS } from './brevet/brevetFrancaisQuestions';
import { BREVET_HISTOIRE_GEO_EMC_QUESTIONS } from './brevet/brevetHistoireGeoEmcQuestions';
import { BREVET_SCIENCES_QUESTIONS } from './brevet/brevetSciencesQuestions';
import { BREVET_ANGLAIS_QUESTIONS } from './brevet/brevetAnglaisQuestions';
import { BREVET_ESPAGNOL_QUESTIONS } from './brevet/brevetEspagnolQuestions';

// Banque statique complète combinée (Primaire CE1-CM2 + Collège 6ème, 5ème, 4ème & 3ème Brevet DNB)
export const ALL_QUESTIONS: Question[] = [
  ...FRENCH_QUESTIONS,
  ...MATH_GEOMETRY_QUESTIONS,
  ...MATH_MEASURES_QUESTIONS,
  ...MENTAL_MATH_QUESTIONS,
  ...HISTORY_QUESTIONS,
  ...ORTHOGRAPHE_DYS_QUESTIONS,
  ...DICTATION_QUESTIONS,
  ...GENERAL_KNOWLEDGE_QUESTIONS,
  ...GEOGRAPHY_QUESTIONS,
  ...ENGLISH_QUESTIONS,
  ...PRIMARY_REFERENTIEL_QUESTIONS,
  ...PRIMARY_FRENCH_EXTENSION_QUESTIONS,
  ...CE1_MIRROR_EXTENSION_QUESTIONS,
  ...CE2_MIRROR_EXTENSION_QUESTIONS,
  ...CM1_MIRROR_EXTENSION_QUESTIONS,
  ...CM2_MIRROR_EXTENSION_QUESTIONS,
  ...COLLEGE_6EME_QUESTIONS,
  ...COLLEGE_6E_EXTENSION_QUESTIONS,
  ...COLLEGE_6E_MIRROR_EXTENSION_QUESTIONS,
  ...COLLEGE_5EME_QUESTIONS,
  ...COLLEGE_5E_EXTENSION_QUESTIONS,
  ...COLLEGE_5E_MIRROR_EXTENSION_QUESTIONS,
  ...COLLEGE_4EME_QUESTIONS,
  ...COLLEGE_4E_EXTENSION_QUESTIONS,
  ...COLLEGE_4E_MIRROR_EXTENSION_QUESTIONS,
  ...BREVET_MATHS_QUESTIONS,
  ...BREVET_FRANCAIS_QUESTIONS,
  ...BREVET_HISTOIRE_GEO_EMC_QUESTIONS,
  ...BREVET_SCIENCES_QUESTIONS,
  ...BREVET_ANGLAIS_QUESTIONS,
  ...BREVET_ESPAGNOL_QUESTIONS,
  ...BREVET_3E_EXTENSION_QUESTIONS,
  ...BREVET_3E_MIRROR_EXTENSION_QUESTIONS,
];

export const CATEGORY_LABELS: Record<QuestionCategory, { label: string; subject: string; icon: string }> = {
  conjugaison_present_etre_avoir: { label: 'Être & Avoir au Présent', subject: 'Français', icon: '📖' },
  conjugaison_present_general: { label: 'Présent de l\'indicatif', subject: 'Français', icon: '✍️' },
  conjugaison_imparfait: { label: 'Imparfait de l\'indicatif', subject: 'Français', icon: '⏳' },
  grammaire_ordre_phrase: { label: 'Remise en ordre de phrases', subject: 'Français', icon: '🧩' },
  grammaire_sujet_verbe_complement: { label: 'Sujet / Verbe / Complément', subject: 'Français', icon: '🎯' },
  lexique_synonymes: { label: 'Synonymes & Vocabulaire', subject: 'Français', icon: '📚' },
  orthographe_accords: { label: 'Orthographe & Accords', subject: 'Orthographe', icon: '✏️' },
  orthographe_dictee: { label: 'Dictée de Mots (Dubois-Buyse)', subject: 'Orthographe', icon: '🎧' },
  orthographe_dictee_phrases: { label: 'Dictée de Phrases (Dubois-Buyse)', subject: 'Orthographe', icon: '📝' },
  maths_multiplication: { label: 'Tables de multiplication (1 à 10)', subject: 'Mathématiques', icon: '✖️' },
  maths_calcul_mental: { label: 'Calcul mental & Astuces', subject: 'Mathématiques', icon: '🧠' },
  maths_grandeurs_mesures: { label: 'Grandeurs & Mesures (Distances, Durées)', subject: 'Mathématiques', icon: '📏' },
  maths_heure: { label: 'Lecture de l\'heure & Horloge', subject: 'Mathématiques', icon: '⏰' },
  maths_geometrie: { label: 'Géométrie & Figures SVG', subject: 'Mathématiques', icon: '📐' },
  histoire_frise: { label: 'Frise chronologique & Histoire', subject: 'Histoire', icon: '🏰' },
  geographie_europe: { label: 'Pays & Capitales d\'Europe', subject: 'Géographie', icon: '🗺️' },
  savoirs_generaux: { label: 'Savoirs Généraux & Culture', subject: 'Culture & Vie pratique', icon: '🌍' },
  anglais_initiation: { label: 'Anglais (Vocabulaire & Phrases)', subject: 'Anglais', icon: '🇬🇧' },
  brevet_maths: {
    label: 'Calculs, Fonctions, Géométrie, Probas & Algo',
    subject: 'Mathématiques • DNB',
    icon: '📐',
  },
  brevet_francais: {
    label: 'Grammaire, Conjugaison, Réécriture & Style',
    subject: 'Français • DNB',
    icon: '🖋️',
  },
  brevet_histoire_geo_emc: {
    label: 'XXe siècle, Territoires France/UE & Citoyenneté',
    subject: 'Histoire-Géo & EMC • DNB',
    icon: '⚖️',
  },
  brevet_sciences: {
    label: 'Physique-Chimie, SVT & Technologie',
    subject: 'Sciences • DNB',
    icon: '🔬',
  },
  brevet_anglais: {
    label: 'Grammaire A2/B1, Monde anglophone & Compréhension',
    subject: 'Anglais LV1 • DNB',
    icon: '🇬🇧',
  },
  brevet_espagnol: {
    label: 'Conjugaison, Grammaire A2 & Monde hispanophone',
    subject: 'Espagnol LV2 • DNB',
    icon: '🇪🇸',
  },
};

export function getQuestionsByLevel(level: Level): Question[] {
  return ALL_QUESTIONS.filter(q => q.level === level);
}

export function getQuestionsByCategory(category: QuestionCategory, level?: Level): Question[] {
  return ALL_QUESTIONS.filter(q => q.category === category && (!level || q.level === level));
}
