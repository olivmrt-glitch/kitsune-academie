import { LessonSheet } from '../cycleLessonSheets';
import { CE1_LESSON_SHEETS } from './ce1Sheets';
import { CE2_LESSON_SHEETS } from './ce2Sheets';

/**
 * Ré-export agrégé du Cycle 2 (66 micro-fiches dédiées : 32 CE1 + 34 CE2).
 * Séparation stricte CE1 / CE2 verrouillée depuis les Lots 4B-1 et 4B-2.
 */
export const CYCLE2_LESSON_SHEETS: LessonSheet[] = [
  ...CE1_LESSON_SHEETS,
  ...CE2_LESSON_SHEETS,
];

export const CYCLE2_SHEET_BY_ID: Record<string, LessonSheet> = Object.fromEntries(
  CYCLE2_LESSON_SHEETS.map((s) => [s.id, s])
);
