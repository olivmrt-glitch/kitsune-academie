/**
 * Journalisation des séances et agrégateur de maîtrise par compétence,
 * cloisonnés par profil enfant (`kitsune_p_${profileId}_session_log` et `competency_stats`).
 */

import { Level, Question, QuestionCategory } from '../types';
import { resolveQuestionCompetence } from '../data/curriculumReferentiel';
import { getProfileItem, setProfileItem } from './profileStorage';

export const SESSION_LOG_SUFFIX = 'session_log';
export const COMPETENCY_STATS_SUFFIX = 'competency_stats';
const MAX_SESSION_LOG_ENTRIES = 300;

export type SessionHistoryMode = 'training' | 'evaluation' | 'brevet' | 'targeted';

export interface SubjectSessionStat {
  total: number;
  firstTryCorrect: number;
  failedCodes: string[];
}

export interface SessionRecord {
  id: string;
  dateIso: string;
  level: Level;
  mode: SessionHistoryMode;
  totalQuestions: number;
  firstTryCorrect: number;
  subjectStats: Record<string, SubjectSessionStat>;
}

export interface CompetencyStat {
  attempts: number;
  firstTryCorrect: number;
  lastSeenIso: string;
  consecutiveFirstTry: number;
}

export interface SessionQuestionAttempt {
  category: QuestionCategory;
  competenceCode: string;
  isFirstTryCorrect: boolean;
}

export function getSessionLog(profileId?: string | null): SessionRecord[] {
  const raw = getProfileItem(SESSION_LOG_SUFFIX, profileId);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendSessionRecord(
  input: Omit<SessionRecord, 'id' | 'dateIso'> & { id?: string; dateIso?: string },
  profileId?: string | null
): SessionRecord {
  const record: SessionRecord = {
    id: input.id || `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    dateIso: input.dateIso || new Date().toISOString(),
    level: input.level,
    mode: input.mode,
    totalQuestions: input.totalQuestions,
    firstTryCorrect: input.firstTryCorrect,
    subjectStats: input.subjectStats,
  };

  const existing = getSessionLog(profileId);
  const next = [...existing, record].slice(-MAX_SESSION_LOG_ENTRIES);
  setProfileItem(SESSION_LOG_SUFFIX, JSON.stringify(next), profileId);
  return record;
}

export function getCompetencyStats(
  profileId?: string | null
): Record<string, CompetencyStat> {
  const raw = getProfileItem(COMPETENCY_STATS_SUFFIX, profileId);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, CompetencyStat>;
    }
  } catch {
    // ignore
  }
  return {};
}

export function recordCompetencyAttempt(
  question: Question,
  isFirstTryCorrect: boolean,
  profileId?: string | null
): string {
  const code = question.competenceCode || resolveQuestionCompetence(question).code;
  const stats = getCompetencyStats(profileId);
  const prev = stats[code];

  stats[code] = {
    attempts: (prev?.attempts || 0) + 1,
    firstTryCorrect: (prev?.firstTryCorrect || 0) + (isFirstTryCorrect ? 1 : 0),
    lastSeenIso: new Date().toISOString(),
    consecutiveFirstTry: isFirstTryCorrect ? (prev?.consecutiveFirstTry || 0) + 1 : 0,
  };

  setProfileItem(COMPETENCY_STATS_SUFFIX, JSON.stringify(stats), profileId);
  return code;
}

export function buildSubjectStatsFromAttempts(
  attempts: SessionQuestionAttempt[]
): Record<string, SubjectSessionStat> {
  const subjectStats: Record<string, SubjectSessionStat> = {};

  for (const att of attempts) {
    const key = att.category;
    if (!subjectStats[key]) {
      subjectStats[key] = { total: 0, firstTryCorrect: 0, failedCodes: [] };
    }
    subjectStats[key].total += 1;
    if (att.isFirstTryCorrect) {
      subjectStats[key].firstTryCorrect += 1;
    } else if (att.competenceCode && !subjectStats[key].failedCodes.includes(att.competenceCode)) {
      subjectStats[key].failedCodes.push(att.competenceCode);
    }
  }

  return subjectStats;
}
