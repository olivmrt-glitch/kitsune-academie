/**
 * Utilitaire de synthèse vocale pour enfants (fr-FR)
 * Priorise les voix neurales / naturelles (Microsoft Online Natural, Google français, Apple Enhanced)
 * avec formatage naturel des symboles mathématiques, trous et unités.
 */

import { scheduleDiskSync } from './diskSync';
import { getDysAccommodations, updateDysAccommodations } from './dysAccommodations';

const VOICE_STORAGE_KEY = 'kitsune_preferred_voice';

let currentVoice: SpeechSynthesisVoice | null = null;
let sequenceTimer: number | null = null;
let isSequenceCancelled = false;

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = 0;

  if (lang === 'fr-fr') score += 30;
  else if (lang.startsWith('fr')) score += 15;
  else return -1;

  // Priorité maximale aux voix neurales modernes (Online Natural > Natural > Google > système)
  if (name.includes('online') && name.includes('natural')) {
    score += 150;
    if (name.includes('denise') || name.includes('vivienne') || name.includes('eloise') || name.includes('henri')) {
      score += 20;
    }
  } else if (name.includes('natural') || name.includes('neural')) {
    score += 130;
    if (name.includes('denise') || name.includes('vivienne') || name.includes('eloise') || name.includes('henri')) {
      score += 20;
    }
  } else if (name.includes('online')) {
    score += 115;
  } else if (name.includes('google')) {
    score += 90;
  } else if (name.includes('enhanced') || name.includes('premium') || name.includes('thomas') || name.includes('audrey') || name.includes('amelie') || name.includes('amélie')) {
    score += 70;
  } else if (name.includes('hortense') || name.includes('julie') || name.includes('paul')) {
    // Voix locales Windows classiques (en dernier recours)
    score += 10;
  }

  return score;
}

export function getAvailableFrenchVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith('fr'))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

export function getSelectedVoiceName(): string {
  try {
    return localStorage.getItem(VOICE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setSelectedVoiceName(voiceName: string): void {
  try {
    if (voiceName) {
      localStorage.setItem(VOICE_STORAGE_KEY, voiceName);
    } else {
      localStorage.removeItem(VOICE_STORAGE_KEY);
    }
    scheduleDiskSync();
    loadFrenchVoice();
  } catch {
    // ignore
  }
}

export function isAutoSpeechEnabled(profileId?: string | null): boolean {
  try {
    return getDysAccommodations(profileId).autoReadPrompt;
  } catch {
    return false;
  }
}

export function setAutoSpeechEnabled(enabled: boolean, profileId?: string | null): void {
  try {
    updateDysAccommodations({ autoReadPrompt: enabled }, profileId);
  } catch {
    // ignore
  }
}

function resolveSpeechRate(rate?: number): number {
  const raw = rate !== undefined ? rate : getDysAccommodations().speechRate;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0.95;
  return Math.min(1.5, Math.max(0.5, raw));
}

function loadFrenchVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const frVoices = getAvailableFrenchVoices();
  if (frVoices.length === 0) return null;

  const savedName = getSelectedVoiceName();
  if (savedName) {
    const saved = frVoices.find((v) => v.name === savedName);
    if (saved) {
      currentVoice = saved;
      return saved;
    }
  }

  currentVoice = frVoices[0];
  return currentVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadFrenchVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    loadFrenchVoice();
  };
}

/**
 * Nettoie et adapte un texte pédagogique pour une lecture vocale fluide
 */
export function formatTextForSpeech(text: string): string {
  return text
    .replace(/[🦊🎮⭐✨💡🏆❌✔️🎉🔊📚🔁⏳🎯🧩✏️📏⏰📐🏰🌍🗺️🇬🇧🇪🇸🧠🔬⚖️🎓]/g, '')
    .replace(/[«»"]/g, '')
    .replace(/\.\.\.|…/g, ', ')
    .replace(/→|->/g, ', ')
    .replace(/²/g, ' au carré ')
    .replace(/³/g, ' au cube ')
    .replace(/√(\d+(?:[.,]\d+)?)/g, ' racine carrée de $1 ')
    .replace(/√/g, ' racine carrée de ')
    .replace(/10\^\((-?\d+)\)/g, ' 10 puissance $1 ')
    .replace(/\^(\d+)/g, ' puissance $1 ')
    .replace(/×/g, ' fois ')
    .replace(/÷/g, ' divisé par ')
    .replace(/=/g, ' égale ')
    .replace(/≤/g, ' inférieur ou égal à ')
    .replace(/≥/g, ' supérieur ou égal à ')
    .replace(/</g, ' plus petit que ')
    .replace(/>/g, ' plus grand que ')
    .replace(/Ω/g, ' ohms ')
    .replace(/°C/g, ' degrés Celsius ')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*km\/h\b/gi, '$1 kilomètres par heure')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*m\/s\b/gi, '$1 mètres par seconde')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*kWh\b/g, '$1 kilowattheures')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*km\b/gi, '$1 kilomètres')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*hm\b/gi, '$1 hectomètres')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*dam\b/gi, '$1 décamètres')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*dm\b/gi, '$1 décimètres')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*cm\b/gi, '$1 centimètres')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*mm\b/gi, '$1 millimètres')
    .replace(/\b(\d+(?:[.,]\d+)?)\s*m\b/gi, '$1 mètres')
    .replace(/\b(\d+)\s*min\b/gi, '$1 minutes')
    .replace(/\b(\d+)\s*h\b/gi, '$1 heures')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopSpeech(): void {
  isSequenceCancelled = true;
  if (sequenceTimer !== null) {
    window.clearTimeout(sequenceTimer);
    sequenceTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text: string, onEnd?: () => void, rate?: number): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }

  const cleanText = formatTextForSpeech(text);
  if (!cleanText) {
    if (onEnd) onEnd();
    return;
  }

  const effectiveRate = resolveSpeechRate(rate);
  stopSpeech();
  isSequenceCancelled = false;

  sequenceTimer = window.setTimeout(() => {
    if (isSequenceCancelled) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'fr-FR';
    utterance.rate = effectiveRate;
    utterance.pitch = 1.0; // Pitch naturel pour préserver la fluidité des voix neurales

    const voice = loadFrenchVoice();
    if (voice) {
      utterance.voice = voice;
    }

    if (onEnd) {
      utterance.onend = () => onEnd();
      utterance.onerror = () => onEnd();
    }

    window.speechSynthesis.speak(utterance);
  }, 50);
}

/**
 * Lit plusieurs segments à la suite avec une courte pause naturelle entre chaque
 */
export function speakSequence(parts: string[], rate?: number): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const cleanParts = parts.map(formatTextForSpeech).filter(Boolean);
  if (cleanParts.length === 0) return;

  const effectiveRate = resolveSpeechRate(rate);
  stopSpeech();
  isSequenceCancelled = false;

  const speakNext = (index: number) => {
    if (isSequenceCancelled || index >= cleanParts.length) return;

    const utterance = new SpeechSynthesisUtterance(cleanParts[index]);
    utterance.lang = 'fr-FR';
    utterance.rate = effectiveRate;
    utterance.pitch = 1.0;

    const voice = loadFrenchVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      if (!isSequenceCancelled && index + 1 < cleanParts.length) {
        sequenceTimer = window.setTimeout(() => speakNext(index + 1), 280);
      }
    };
    utterance.onerror = () => {
      // Ne pas bloquer en cas d'interruption
    };

    window.speechSynthesis.speak(utterance);
  };

  sequenceTimer = window.setTimeout(() => speakNext(0), 60);
}

export function isSpeaking(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  return window.speechSynthesis.speaking;
}
