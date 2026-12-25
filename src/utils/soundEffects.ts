import { isAutoSpeechEnabled } from './speech';

/**
 * Générateur d'effets sonores via Web Audio API native
 * Aucun fichier audio externe requis !
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Vérifie si les micro-sons de Kitsune doivent être coupés (mode silencieux / Voix Off)
 */
function shouldMuteKitsuneSound(explicitMuted?: boolean): boolean {
  if (explicitMuted === true) return true;
  if (explicitMuted === false) return false;
  return !isAutoSpeechEnabled();
}

/**
 * Sonnerie d'alerte claire pour la fin de session PlayStation (00:00)
 * Séquence de 3 doubles bips mélodieux et dynamiques
 */
export function playAlarmSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const beeps = [
    { start: 0.0, freq: 880, dur: 0.15 },
    { start: 0.18, freq: 1174, dur: 0.2 },
    { start: 0.55, freq: 880, dur: 0.15 },
    { start: 0.73, freq: 1174, dur: 0.2 },
    { start: 1.1, freq: 880, dur: 0.15 },
    { start: 1.28, freq: 1174, dur: 0.35 },
  ];

  beeps.forEach(({ start, freq, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + start);

    gain.gain.setValueAtTime(0.001, now + start);
    gain.gain.linearRampToValueAtTime(0.35, now + start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + start);
    osc.stop(now + start + dur);
  });
}

/**
 * Petit son de clochette joyeuse pour bonne réponse
 */
export function playSuccessChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // Do, Mi, Sol, Do aigu

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);

    gain.gain.setValueAtTime(0.2, now + idx * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.25);
  });
}

/**
 * Micro-son doux « boop » lors d'une chatouille / clic sur Kitsune (accueil)
 */
export function playBoopSound(muted?: boolean): void {
  if (shouldMuteKitsuneSound(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(380, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.065);
  osc.frequency.exponentialRampToValueAtTime(510, now + 0.14);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.16);
}

/**
 * Micro-son « pop ! » pétillant quand Kitsune jaillit en mode cache-cache
 */
export function playPeekPopSound(muted?: boolean): void {
  if (shouldMuteKitsuneSound(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Bulle pop ascendante
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(290, now);
  osc.frequency.exponentialRampToValueAtTime(790, now + 0.085);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);

  // Petite note cristalline de joie
  const ping = ctx.createOscillator();
  const pingGain = ctx.createGain();
  ping.type = 'sine';
  ping.frequency.setValueAtTime(1046.5, now + 0.06);

  pingGain.gain.setValueAtTime(0.0001, now + 0.06);
  pingGain.gain.linearRampToValueAtTime(0.08, now + 0.075);
  pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

  ping.connect(pingGain);
  pingGain.connect(ctx.destination);
  ping.start(now + 0.06);
  ping.stop(now + 0.23);
}

/**
 * Micro-son de frappe de ballon douce (célébration combo foot)
 */
export function playSoccerKickSound(muted?: boolean): void {
  if (shouldMuteKitsuneSound(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Impact feutré du ballon
  const thump = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(195, now);
  thump.frequency.exponentialRampToValueAtTime(68, now + 0.11);

  thumpGain.gain.setValueAtTime(0.0001, now);
  thumpGain.gain.linearRampToValueAtTime(0.16, now + 0.012);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

  thump.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  thump.start(now);
  thump.stop(now + 0.14);

  // Petit rebond élastique
  const boing = ctx.createOscillator();
  const boingGain = ctx.createGain();
  boing.type = 'sine';
  boing.frequency.setValueAtTime(340, now + 0.06);
  boing.frequency.exponentialRampToValueAtTime(520, now + 0.18);

  boingGain.gain.setValueAtTime(0.0001, now + 0.06);
  boingGain.gain.linearRampToValueAtTime(0.07, now + 0.08);
  boingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

  boing.connect(boingGain);
  boingGain.connect(ctx.destination);
  boing.start(now + 0.06);
  boing.stop(now + 0.22);
}

/**
 * Micro-son scintillant d'étoiles magiques (célébration combo magie / super-saut)
 */
export function playMagicSparkleSound(muted?: boolean): void {
  if (shouldMuteKitsuneSound(muted)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [1046.5, 1318.5, 1567.98, 1975.53, 2093.0]; // Do6, Mi6, Sol6, Si6, Do7

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.075, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.24);
  });
}
