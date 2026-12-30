import { Level, QuestionCategory } from '../types';
import { CM1_LESSON_SHEETS, Cm1SheetSubjectGroup } from './cm1LessonSheets';
import { CE1_LESSON_SHEETS } from './sheets/ce1Sheets';
import { CE2_LESSON_SHEETS } from './sheets/ce2Sheets';
import { CM2_LESSON_SHEETS } from './sheets/cm2Sheets';
import { COLLEGE_6E_LESSON_SHEETS } from './sheets/college6eSheets';
import { COLLEGE_5E_LESSON_SHEETS } from './sheets/college5eSheets';
import { COLLEGE_4E_LESSON_SHEETS } from './sheets/college4eSheets';
import { BREVET_3E_LESSON_SHEETS } from './sheets/brevet3eSheets';

export type LessonSheetSubjectGroup =
  | Cm1SheetSubjectGroup
  | 'Sciences'
  | 'Langues';

export interface LessonSheet {
  id: string;
  title: string;
  subtitle: string;
  subjectGroup: LessonSheetSubjectGroup;
  icon: string;
  /** Niveaux concernés (optionnel pour compatibilité directe avec Cm1LessonSheet) */
  levels?: Level[];
  competenceCodes: string[];
  /** Préfixes de codes compétences pour matcher un cycle complet */
  competencePrefixes?: string[];
  categories: QuestionCategory[];
  orthoSubTypes?: Array<
    'infinitif_participe' | 'accords_gn' | 'homophones' | 'mots_invariables' | 'general'
  >;
  /** Mots-clés discriminants pour affiner le choix quand plusieurs fiches partagent une catégorie */
  keywords?: string[];
  referentielSource: string;
  readingSeconds: number;
  /** Bloc 1 : L'essentiel à retenir (2–4 lignes max) */
  keyRule: string;
  /** Bloc 2 : Méthode pas-à-pas + tableau visuel optionnel + exemple résolu */
  methodSteps: string[];
  visualTable?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  workedExample: {
    situation: string;
    resolution: string;
  };
  /** Bloc 3 : Le piège fréquent vs bon réflexe */
  trap: {
    wrong: string;
    right: string;
  };
  /** Bloc 4 : Astuce mnémotechnique */
  mnemonic: string;
  /** Indique une micro-fiche assemblée automatiquement en secours */
  isAutoSynthesized?: boolean;
}

/**
 * Agrégation complète des 175 Fiches Mémo mono-matières modulaires (CE1 → 3ème • DNB) :
 * - CE1                 : 32 micro-fiches (`src/data/sheets/ce1Sheets.ts`)
 * - CE2                 : 34 micro-fiches (`src/data/sheets/ce2Sheets.ts`)
 * - CM1                 : 23 fiches (`src/data/cm1LessonSheets.ts`)
 * - CM2                 : 18 fiches (`src/data/sheets/cm2Sheets.ts`)
 * - 6ème                : 16 fiches (`src/data/sheets/college6eSheets.ts`)
 * - 5ème                : 16 fiches (`src/data/sheets/college5eSheets.ts`)
 * - 4ème                : 16 fiches (`src/data/sheets/college4eSheets.ts`)
 * - 3ème • Brevet DNB   : 20 fiches (`src/data/sheets/brevet3eSheets.ts`)
 */
export const CYCLE_LESSON_SHEETS: LessonSheet[] = [
  ...CE1_LESSON_SHEETS,
  ...CE2_LESSON_SHEETS,
  ...CM1_LESSON_SHEETS,
  ...CM2_LESSON_SHEETS,
  ...COLLEGE_6E_LESSON_SHEETS,
  ...COLLEGE_5E_LESSON_SHEETS,
  ...COLLEGE_4E_LESSON_SHEETS,
  ...BREVET_3E_LESSON_SHEETS,
];

export const CYCLE_SHEET_BY_ID: Record<string, LessonSheet> = Object.fromEntries(
  CYCLE_LESSON_SHEETS.map((s) => [s.id, s])
);
