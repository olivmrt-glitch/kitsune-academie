import { QuestionCategory } from '../types';

export interface BrevetSubjectExamSpec {
  order: number;
  category: QuestionCategory;
  shortName: string;
  examTitle: string;
  icon: string;
  officialDurationLabel: string;
  durationMinutes: number;
  /** Quota dans l'exercice quotidien de 20 questions (total = 20, proportionnel à la durée) */
  dailyQuota20: number;
  /** Quota dans le Brevet Blanc complet de 40 questions (total = 40, proportionnel à la durée) */
  brevetBlancQuota40: number;
  /** Coefficient de l'épreuve pour le calcul de la note globale sur 20 */
  coefficient: number;
  officialPointsInfo: string;
}

/**
 * Répartition officielle proportionnelle aux durées des épreuves du DNB :
 * - Français : 3h00 -> 6 questions / 20 (quotidien) | 12 questions / 40 (Brevet Blanc) | Coeff. 2 (100 pts DNB)
 * - Mathématiques : 2h00 -> 4 questions / 20 (quotidien) | 8 questions / 40 (Brevet Blanc) | Coeff. 2 (100 pts DNB)
 * - Histoire-Géographie & EMC : 2h00 -> 4 questions / 20 (quotidien) | 8 questions / 40 (Brevet Blanc) | Coeff. 1 (50 pts DNB)
 * - Sciences (PC, SVT, Techno) : 1h00 -> 2 questions / 20 (quotidien) | 4 questions / 40 (Brevet Blanc) | Coeff. 1 (50 pts DNB)
 * - Anglais LV1 : 1h00 (éval. 3ème) -> 2 questions / 20 (quotidien) | 4 questions / 40 (Brevet Blanc) | Coeff. 1
 * - Espagnol LV2 : 1h00 (éval. 3ème) -> 2 questions / 20 (quotidien) | 4 questions / 40 (Brevet Blanc) | Coeff. 1
 */
export const BREVET_EXAM_SPECS: BrevetSubjectExamSpec[] = [
  {
    order: 1,
    category: 'brevet_francais',
    shortName: 'Français',
    examTitle: 'Épreuve 1 — Français (Grammaire, Réécriture, Lexique & Figures de style)',
    icon: '🖋️',
    officialDurationLabel: '3h00',
    durationMinutes: 180,
    dailyQuota20: 6,
    brevetBlancQuota40: 12,
    coefficient: 2,
    officialPointsInfo: '100 pts DNB (Coeff. 2)',
  },
  {
    order: 2,
    category: 'brevet_maths',
    shortName: 'Mathématiques',
    examTitle: 'Épreuve 2 — Mathématiques (Calculs, Fonctions, Géométrie, Probas & Algo)',
    icon: '📐',
    officialDurationLabel: '2h00',
    durationMinutes: 120,
    dailyQuota20: 4,
    brevetBlancQuota40: 8,
    coefficient: 2,
    officialPointsInfo: '100 pts DNB (Coeff. 2)',
  },
  {
    order: 3,
    category: 'brevet_histoire_geo_emc',
    shortName: 'Histoire-Géo & EMC',
    examTitle: 'Épreuve 3 — Histoire-Géographie & Enseignement Moral et Civique',
    icon: '⚖️',
    officialDurationLabel: '2h00',
    durationMinutes: 120,
    dailyQuota20: 4,
    brevetBlancQuota40: 8,
    coefficient: 1,
    officialPointsInfo: '50 pts DNB (Coeff. 1)',
  },
  {
    order: 4,
    category: 'brevet_sciences',
    shortName: 'Sciences (PC • SVT • Techno)',
    examTitle: 'Épreuve 4 — Sciences (Physique-Chimie, SVT & Technologie)',
    icon: '🔬',
    officialDurationLabel: '1h00',
    durationMinutes: 60,
    dailyQuota20: 2,
    brevetBlancQuota40: 4,
    coefficient: 1,
    officialPointsInfo: '50 pts DNB (Coeff. 1)',
  },
  {
    order: 5,
    category: 'brevet_anglais',
    shortName: 'Anglais LV1',
    examTitle: 'Épreuve 5 — Anglais LV1 (Niveau A2/B1)',
    icon: '🇬🇧',
    officialDurationLabel: '1h00',
    durationMinutes: 60,
    dailyQuota20: 2,
    brevetBlancQuota40: 4,
    coefficient: 1,
    officialPointsInfo: 'Contrôle & Socle LV1 (Coeff. 1)',
  },
  {
    order: 6,
    category: 'brevet_espagnol',
    shortName: 'Espagnol LV2',
    examTitle: 'Épreuve 6 — Espagnol LV2 (Niveau A2)',
    icon: '🇪🇸',
    officialDurationLabel: '1h00',
    durationMinutes: 60,
    dailyQuota20: 2,
    brevetBlancQuota40: 4,
    coefficient: 1,
    officialPointsInfo: 'Contrôle & Socle LV2 (Coeff. 1)',
  },
];

export interface BrevetSubjectResult {
  spec: BrevetSubjectExamSpec;
  correctCount: number;
  totalQuestions: number;
  noteSur20: number;
  weightedScore: number;
  maxWeightedScore: number;
}

export interface BrevetBlancReport {
  subjectResults: BrevetSubjectResult[];
  totalCorrect: number;
  totalQuestions: number;
  totalCoefficients: number;
  totalWeightedScore: number;
  maxWeightedScore: number;
  globalNoteSur20: number;
  admitted: boolean;
  mentionLabel: string;
  mentionBadgeClass: string;
}

export function getBrevetSpecForCategory(
  category: QuestionCategory
): BrevetSubjectExamSpec | undefined {
  return BREVET_EXAM_SPECS.find((s) => s.category === category);
}

export function computeBrevetBlancReport(
  correctByCategory: Partial<Record<QuestionCategory, number>>,
  totalByCategory: Partial<Record<QuestionCategory, number>>
): BrevetBlancReport {
  const subjectResults: BrevetSubjectResult[] = [];
  let totalCorrect = 0;
  let totalQuestions = 0;
  let totalCoefficients = 0;
  let totalWeightedScore = 0;
  let maxWeightedScore = 0;

  for (const spec of BREVET_EXAM_SPECS) {
    const totalQ = totalByCategory[spec.category] ?? spec.brevetBlancQuota40;
    const correctQ = Math.min(totalQ, correctByCategory[spec.category] ?? 0);
    const rawNote20 = totalQ > 0 ? (correctQ / totalQ) * 20 : 0;
    const noteSur20 = Math.round(rawNote20 * 10) / 10;
    const weightedScore = Math.round(noteSur20 * spec.coefficient * 10) / 10;
    const maxWeighted = 20 * spec.coefficient;

    subjectResults.push({
      spec,
      correctCount: correctQ,
      totalQuestions: totalQ,
      noteSur20,
      weightedScore,
      maxWeightedScore: maxWeighted,
    });

    totalCorrect += correctQ;
    totalQuestions += totalQ;
    totalCoefficients += spec.coefficient;
    totalWeightedScore += rawNote20 * spec.coefficient;
    maxWeightedScore += maxWeighted;
  }

  const globalNoteSur20 =
    totalCoefficients > 0
      ? Math.round((totalWeightedScore / totalCoefficients) * 10) / 10
      : 0;
  const roundedWeightedTotal = Math.round(totalWeightedScore * 10) / 10;
  const admitted = globalNoteSur20 >= 10;

  let mentionLabel = 'Non admis — Acquis à consolider (< 10/20)';
  let mentionBadgeClass = 'bg-amber-100 text-amber-900 border-amber-300';

  if (globalNoteSur20 >= 18) {
    mentionLabel = 'ADMIS — MENTION TRÈS BIEN (Félicitations du jury)';
    mentionBadgeClass = 'bg-emerald-100 text-emerald-950 border-emerald-400';
  } else if (globalNoteSur20 >= 16) {
    mentionLabel = 'ADMIS — MENTION TRÈS BIEN';
    mentionBadgeClass = 'bg-emerald-100 text-emerald-900 border-emerald-300';
  } else if (globalNoteSur20 >= 14) {
    mentionLabel = 'ADMIS — MENTION BIEN';
    mentionBadgeClass = 'bg-indigo-100 text-indigo-900 border-indigo-300';
  } else if (globalNoteSur20 >= 12) {
    mentionLabel = 'ADMIS — MENTION ASSEZ BIEN';
    mentionBadgeClass = 'bg-sky-100 text-sky-900 border-sky-300';
  } else if (globalNoteSur20 >= 10) {
    mentionLabel = 'ADMIS AU BREVET';
    mentionBadgeClass = 'bg-teal-100 text-teal-900 border-teal-300';
  }

  return {
    subjectResults,
    totalCorrect,
    totalQuestions,
    totalCoefficients,
    totalWeightedScore: roundedWeightedTotal,
    maxWeightedScore,
    globalNoteSur20,
    admitted,
    mentionLabel,
    mentionBadgeClass,
  };
}

export function formatNoteFr(note: number): string {
  return note.toFixed(1).replace('.0', '').replace('.', ',');
}
