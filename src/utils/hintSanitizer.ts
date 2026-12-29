import { Question } from '../types';

export interface HintSpoilerResult {
  isSpoiler: boolean;
  reason?: string;
  safeFallbackHint?: string;
}

/**
 * Normalise une chaîne pour comparaison insensible à la casse, aux accents et à la typographie.
 */
export function normalizeForSpoilerCheck(text: string): string {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, "'")
    .replace(/[«»“”"]/g, '"')
    .replace(/\u202F|\u00A0/g, ' ')
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholePhrase(haystackNorm: string, needleNorm: string): boolean {
  if (!needleNorm || needleNorm.length < 2) return false;
  const pattern = new RegExp(
    `(^|[^a-z0-9])${escapeRegExp(needleNorm)}(?=$|[^a-z0-9])`,
    'i'
  );
  return pattern.test(haystackNorm);
}

/**
 * Génère un indice orthographique aveugle (sans jamais écrire le mot ni l'épeler)
 * à partir des caractéristiques structurelles réelles du mot.
 */
export function buildBlindWordOrthoHint(word: string): string {
  const clean = word.trim();
  const cues: string[] = [];

  if (/(mm|nn|ll|tt|ss|pp|ff|cc|rr)/i.test(clean)) {
    cues.push('Ce mot cache une consonne double identique.');
  }
  if (/[aeio]m[bp]/i.test(clean)) {
    cues.push('Pense à la règle du « m » devant m, b ou p.');
  }
  if (/ç/i.test(clean)) {
    cues.push('Attention : une cédille est nécessaire pour obtenir le son [s].');
  }
  if (/œ/i.test(clean)) {
    cues.push('Ce mot contient une voyelle liée (o et e collés).');
  }
  if (/[âêîôû]/i.test(clean)) {
    cues.push('Repère bien un accent circonflexe sur une voyelle.');
  } else if (/[ëïü]/i.test(clean)) {
    cues.push('Attention : une voyelle porte un tréma (deux points).');
  } else if (/[éèàù]/i.test(clean)) {
    cues.push('Attention à bien placer l’accent sur une voyelle.');
  }
  if (/^h/i.test(clean)) {
    cues.push('Ce mot commence par une lettre muette très fréquente en français.');
  }
  if (/(ph|ch|gn|eau|ain|ein|oin|ou|eu|au)/i.test(clean)) {
    cues.push('Sois attentif aux groupes de lettres qui forment un seul son (digrammes/trigrammes).');
  }
  if (clean.includes('-')) {
    cues.push('N’oublie pas le trait d’union dans ce mot composé.');
  }
  if (clean.includes("'")) {
    cues.push('N’oublie pas l’apostrophe.');
  }
  if (/[stdpxz]$/i.test(clean) && clean.length >= 4) {
    cues.push('Vérifie s’il y a une lettre finale muette (pense au féminin ou à un mot de la même famille).');
  }

  const letterCount = clean.replace(/[\s'-]/g, '').length;
  const wordNorm = normalizeForSpoilerCheck(clean);
  const safeCandidate = (candidate: string): boolean =>
    !wordNorm || !containsWholePhrase(normalizeForSpoilerCheck(candidate), wordNorm);

  const validCue = cues.find((c) => safeCandidate(c));
  const countSuffix = safeCandidate(`${letterCount} lettres au total`)
    ? ` (${letterCount} lettres au total)`
    : ` (${letterCount} caractères)`;

  if (validCue) {
    return `${validCue}${countSuffix}`;
  }

  const fallbacks = [
    `Découpe bien chaque syllabe dans ta tête${countSuffix} et écoute attentivement chaque graphie !`,
    `Prends le temps de bien articuler chaque syllabe mentalement (${letterCount} caractères) !`,
    `Concentre-toi sur l’orthographe exacte de chaque syllabe (${letterCount} signes).`,
  ];
  return fallbacks.find((f) => safeCandidate(f)) || `Compte bien ${letterCount} caractères au total.`;
}

/**
 * Génère un indice orthographique ciblé pour une phrase de dictée sans jamais la citer.
 */
export function buildBlindSentenceOrthoHint(sentence: string): string {
  const cues: string[] = [];

  if (/\b\w+ent\b/.test(sentence)) {
    cues.push('vérifie les terminaisons au pluriel (notamment les verbes en « -ent »)');
  }
  if (/\b(les|des|ces|mes|tes|ses|nos|vos|leurs)\s+\w+/i.test(sentence)) {
    cues.push('pense aux accords au pluriel dans les groupes nominaux');
  }
  if (/\b(a|à)\b/.test(sentence)) {
    cues.push('distingue bien le verbe avoir (remplaçable par « avait ») de la préposition avec accent');
  }
  if (/\b(est|et)\b/i.test(sentence)) {
    cues.push('distingue bien le verbe être (remplaçable par « était ») du mot de liaison');
  }
  if (/\b(son|sont)\b/i.test(sentence)) {
    cues.push('distingue bien le déterminant possessif du verbe être au pluriel (« étaient »)');
  }
  if (/\b(on|ont)\b/i.test(sentence)) {
    cues.push('distingue bien le pronom sujet (« il ») du verbe avoir au pluriel (« avaient »)');
  }
  if (/[âêîôûç]/i.test(sentence)) {
    cues.push('vérifie bien les accents et éventuelles cédilles');
  }
  if (/[?!]$/.test(sentence.trim())) {
    cues.push('attention à la ponctuation finale de la phrase');
  }

  const wordCount = sentence.trim().split(/\s+/).filter(Boolean).length;
  if (cues.length > 0) {
    return `Points de vigilance (${wordCount} mots) : ${cues.slice(0, 2).join(' ; ')}.`;
  }
  return `Relis bien la phrase (${wordCount} mots) : majuscule initiale, accords sujet–verbe et lettres muettes !`;
}

/**
 * Construit un indice de secours neutre et garanti non-spoiler si le foxTip d'une question est filtré.
 */
export function buildSafeFallbackHint(question: Question): string | undefined {
  if (question.type === 'dictation_input') {
    const target = question.dictationPayload?.targetText || String(question.correctAnswer ?? '');
    if (!target) return undefined;
    return target.trim().includes(' ')
      ? buildBlindSentenceOrthoHint(target)
      : buildBlindWordOrthoHint(target);
  }

  if (question.type === 'reorder_sentence') {
    return 'Repère d’abord le sujet, puis le verbe, puis les compléments, et vérifie la ponctuation finale.';
  }

  if (question.type === 'clic_mots_grammaire') {
    return 'Pose les bonnes questions : « Qui est-ce qui… ? » pour le sujet, et cherche l’action pour le verbe.';
  }

  if (question.type === 'interactive_timeline') {
    return 'Compare les grandes époques de la plus ancienne à la plus récente avant de placer chaque repère.';
  }

  // Utiliser ruleTitle uniquement s'il ne fuite pas lui-même la réponse
  if (question.ruleTitle && question.ruleTitle.trim().length >= 6) {
    const pseudo: Question = { ...question, foxTip: question.ruleTitle };
    if (!checkRawSpoiler(pseudo).isSpoiler) {
      return `Rappel de la notion : ${question.ruleTitle}.`;
    }
  }

  if (question.type === 'numeric_input' || question.type === 'multiplication_challenge') {
    return 'Relis bien les données de l’énoncé, pose le calcul étape par étape et vérifie l’ordre de grandeur.';
  }

  return undefined;
}

/**
 * Détecte si un texte contient le mot épelé (ex: "c · h · a · t" ou "c-h-a-t").
 */
function containsSpelledWord(tipNorm: string, wordNorm: string): boolean {
  const lettersOnly = wordNorm.replace(/[^a-z0-9]/g, '');
  if (lettersOnly.length < 3) return false;
  const sep = '[\\s·•.,\\-/]+';
  const spelledRegex = new RegExp(
    `(^|[^a-z0-9])${lettersOnly.split('').map(escapeRegExp).join(sep)}(?=$|[^a-z0-9])`,
    'i'
  );
  return spelledRegex.test(tipNorm);
}

/**
 * Retire un article simple en début de réponse (ex: "la France" -> "france")
 * ou une unité courante en fin de réponse (ex: "24 cm" -> "24").
 */
function stripSimpleArticle(norm: string): string {
  return norm.replace(/^(le |la |l'|les |un |une |des |du |de la |de l'|the |an |a )/, '').trim();
}

function extractNumericToken(norm: string): string | null {
  // Ex: "56", "56 cm", "x = 3,5", "-4", "25 %", "3/4", "12,5 €"
  const eqMatch = norm.match(/^[a-z]\s*=\s*(-?\d+(?:[.,]\d+)?(?:\/\d+)?)$/);
  if (eqMatch) return eqMatch[1];

  const numUnitMatch = norm.match(
    /^(-?\d+(?:[.,]\d+)?(?:\/\d+)?)(?:\s*(?:%|€|cm|mm|dm|m|km|cm2|dm2|m2|cm3|dm3|m3|l|dl|cl|ml|g|kg|s|min|h|°|n|v|a|w|kwh|ω|ohms?|euros?|ans?|mots?|degres?))?$/i
  );
  if (numUnitMatch) return numUnitMatch[1];

  return null;
}

function hasConclusivePointerTo(tipNorm: string, targetNorm: string): boolean {
  const escaped = escapeRegExp(targetNorm);
  // Connecteurs conclusifs pointant directement vers la cible
  const conclusiveRegex = new RegExp(
    `(?:=|->|➔|→|=>|\\bdonc\\b|\\bvaut\\b|\\bdonne\\b|\\bdevient\\b|\\bil faut\\b|\\bon utilise\\b|\\bon ecrit\\b|\\bon choisit\\b|\\bresultat\\s*:?|\\breponse\\s*:?|\\bc'est\\b|\\best\\s+["']?)\\s*["']?${escaped}["']?(?=$|[^a-z0-9,])`,
    'i'
  );
  return conclusiveRegex.test(tipNorm);
}

function checkRawSpoiler(question: Question): { isSpoiler: boolean; reason?: string } {
  const rawTip = question.foxTip;
  if (!rawTip || !rawTip.trim()) {
    return { isSpoiler: false };
  }

  const tipNorm = normalizeForSpoilerCheck(rawTip);
  const promptNorm = normalizeForSpoilerCheck(question.prompt || '');

  // 1. DICTÉE (dictation_input) : mot en clair ou épelé, ou phrase entière
  if (question.type === 'dictation_input') {
    const target = question.dictationPayload?.targetText || String(question.correctAnswer ?? '');
    const targetNorm = normalizeForSpoilerCheck(target);
    if (!targetNorm) return { isSpoiler: false };

    const isSentence = targetNorm.includes(' ');
    if (isSentence) {
      const strippedTarget = targetNorm.replace(/[.!?,;:]+$/g, '').trim();
      if (strippedTarget.length >= 8 && tipNorm.includes(strippedTarget)) {
        return { isSpoiler: true, reason: 'dictation_sentence_leak' };
      }
    } else {
      if (containsWholePhrase(tipNorm, targetNorm)) {
        return { isSpoiler: true, reason: `dictation_word_leak(${target})` };
      }
      if (containsSpelledWord(tipNorm, targetNorm)) {
        return { isSpoiler: true, reason: `dictation_spelled_leak(${target})` };
      }
    }
    return { isSpoiler: false };
  }

  // 2. REMISE EN ORDRE DE PHRASE (reorder_sentence)
  if (question.type === 'reorder_sentence' && Array.isArray(question.correctAnswer)) {
    const tokens = question.correctAnswer.map((t: unknown) => normalizeForSpoilerCheck(String(t)));
    const contentTokens = tokens.filter((t) => /[a-z0-9]/.test(t));
    const fullJoined = contentTokens.join(' ');
    if (fullJoined.length >= 6 && tipNorm.includes(fullJoined)) {
      return { isSpoiler: true, reason: 'reorder_full_sequence_leak' };
    }
    // Vérifier aussi une tranche consécutive de >= 3 mots de la réponse citée verbatim (absent de l'énoncé)
    if (contentTokens.length >= 4) {
      for (let i = 0; i <= contentTokens.length - 3; i++) {
        const slice3 = contentTokens.slice(i, i + 3).join(' ');
        if (slice3.length >= 9 && tipNorm.includes(slice3) && !promptNorm.includes(slice3)) {
          return { isSpoiler: true, reason: `reorder_slice_leak(${slice3})` };
        }
      }
    }
    return { isSpoiler: false };
  }

  // 3. CLIC MOTS GRAMMAIRE (clic_mots_grammaire)
  if (question.type === 'clic_mots_grammaire' && Array.isArray(question.grammarWords)) {
    const targets = question.grammarWords.filter(
      (gw) => gw.expectedRole && gw.expectedRole !== 'none'
    );
    const hasRoleOrColorCue =
      /\b(sujet|verbe|complement|cod|coi|bleu|rouge|vert|jaune|violet|orange|couleur)\b/.test(
        tipNorm
      );
    if (hasRoleOrColorCue) {
      for (const gw of targets) {
        const wNorm = normalizeForSpoilerCheck(gw.word);
        if (wNorm.length < 2) continue;
        const isQuoted =
          tipNorm.includes(`"${wNorm}"`) ||
          tipNorm.includes(`'${wNorm}'`);
        if (isQuoted || (wNorm.length >= 3 && containsWholePhrase(tipNorm, wNorm))) {
          if (
            hasConclusivePointerTo(tipNorm, wNorm) ||
            new RegExp(
              `["']?${escapeRegExp(wNorm)}["']?\\s*(?:=|->|➔|→|:|\\best\\b|\\bcorrespond\\b|\\bse met\\b|\\ben\\s+(?:bleu|rouge|vert|jaune))`,
              'i'
            ).test(tipNorm)
          ) {
            return { isSpoiler: true, reason: `grammar_word_role_leak(${gw.word})` };
          }
        }
      }
    }
    return { isSpoiler: false };
  }

  // 4. FRISE CHRONOLOGIQUE (interactive_timeline)
  if (question.type === 'interactive_timeline') {
    const arrowCount = (rawTip.match(/➔|→|->|=>/g) || []).length;
    if (arrowCount >= 2) {
      return { isSpoiler: true, reason: 'timeline_arrow_chain_leak' };
    }
    if (question.timelinePayload) {
      const { periods, events } = question.timelinePayload;
      if (Array.isArray(events) && events.length <= 3 && Array.isArray(periods)) {
        const periodById = new Map(periods.map((p) => [p.id, normalizeForSpoilerCheck(p.name)]));
        for (const ev of events) {
          const pName = periodById.get(ev.periodId);
          if (pName && pName.length >= 5 && containsWholePhrase(tipNorm, pName)) {
            if (hasConclusivePointerTo(tipNorm, pName)) {
              return { isSpoiler: true, reason: `timeline_period_leak(${pName})` };
            }
          }
        }
      }
    }
    return { isSpoiler: false };
  }

  // 5. AUTRES FORMATS (QCM, numeric_input, multiplication_challenge, geometry_identification, etc.)
  const ansStr =
    typeof question.correctAnswer === 'string' || typeof question.correctAnswer === 'number'
      ? String(question.correctAnswer).trim()
      : '';

  if (!ansStr) {
    return { isSpoiler: false };
  }

  const ansNorm = normalizeForSpoilerCheck(ansStr);
  const ansNumeric = extractNumericToken(ansNorm);

  // 5a. Égalité numérique résolue reprenant le résultat attendu (= <val>, → <val>, etc.)
  if (ansNumeric) {
    const variants = new Set<string>([ansNumeric]);
    if (ansNumeric.includes(',')) variants.add(ansNumeric.replace(',', '.'));
    if (ansNumeric.includes('.')) variants.add(ansNumeric.replace('.', ','));

    for (const v of variants) {
      const escapedV = escapeRegExp(v);
      const resolvedEqRegex = new RegExp(
        `(?:=|->|➔|→|=>|\\bresultat\\s*:?|\\breponse\\s*:?|\\bvaut\\b|\\bdonne\\b|\\bdonc\\b|remplacant\\s+x\\s+par)\\s*${escapedV}(?=$|[^0-9.,/])`,
        'i'
      );
      if (resolvedEqRegex.test(tipNorm)) {
        return { isSpoiler: true, reason: `resolved_numeric_leak(${v})` };
      }
      // Cas spécifique x = <val> cité tel quel dans foxTip
      if (/^[a-z]\s*=/.test(ansNorm)) {
        const varEqRegex = new RegExp(`\\bx\\s*=\\s*${escapedV}(?=$|[^0-9.,/])`, 'i');
        if (varEqRegex.test(tipNorm)) {
          return { isSpoiler: true, reason: `equation_solution_leak(${ansStr})` };
        }
      }
    }
    return { isSpoiler: false };
  }

  // 5b. Fuite textuelle directe de correctAnswer (avec ou sans article simple)
  const ansCore = stripSimpleArticle(ansNorm);
  const matchesFull = containsWholePhrase(tipNorm, ansNorm);
  const matchesCore = ansCore.length >= 3 && ansCore !== ansNorm && containsWholePhrase(tipNorm, ansCore);
  const matchesSpelled = !ansNorm.includes(' ') && ansNorm.length >= 3 && containsSpelledWord(tipNorm, ansNorm);

  if (matchesSpelled) {
    return { isSpoiler: true, reason: `spelled_answer_leak(${ansStr})` };
  }

  if (matchesFull || matchesCore) {
    const matchedTarget = matchesFull ? ansNorm : ansCore;

    // Autoriser les vraies règles comparatives citant >= 2 options en opposition explicite
    // sans connecteur conclusif pointant vers correctAnswer.
    if (Array.isArray(question.options) && question.options.length >= 2) {
      const matchedOptionsCount = question.options.filter((opt) => {
        const optNorm = normalizeForSpoilerCheck(String(opt));
        const optCore = stripSimpleArticle(optNorm);
        return (
          containsWholePhrase(tipNorm, optNorm) ||
          (optCore.length >= 3 && containsWholePhrase(tipNorm, optCore))
        );
      }).length;

      if (matchedOptionsCount >= 2 && !hasConclusivePointerTo(tipNorm, matchedTarget)) {
        return { isSpoiler: false };
      }
    }

    // Si le mot apparaît déjà tel quel dans l'énoncé sans connecteur conclusif, ne pas sur-bloquer
    if (
      promptNorm &&
      containsWholePhrase(promptNorm, matchedTarget) &&
      !hasConclusivePointerTo(tipNorm, matchedTarget)
    ) {
      return { isSpoiler: false };
    }

    return { isSpoiler: true, reason: `direct_answer_leak(${ansStr})` };
  }

  return { isSpoiler: false };
}

/**
 * Analyse le `foxTip` d'une question avant réponse.
 * Si un spoiler est détecté, retourne `isSpoiler: true` et un `safeFallbackHint` garanti neutre.
 */
export function detectFoxTipSpoiler(question: Question): HintSpoilerResult {
  const raw = checkRawSpoiler(question);
  if (!raw.isSpoiler) {
    return { isSpoiler: false };
  }
  return {
    isSpoiler: true,
    reason: raw.reason,
    safeFallbackHint: buildSafeFallbackHint(question),
  };
}
