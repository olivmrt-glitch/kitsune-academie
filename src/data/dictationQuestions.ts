import { Question, PrimaryLevel } from '../types';
import {
  DUBOIS_BUYSE_WORDS,
  DUBOIS_BUYSE_SENTENCES,
  DUBOIS_BUYSE_ECHELONS,
} from './duboisBuyseData';
import {
  buildBlindWordOrthoHint,
  buildBlindSentenceOrthoHint,
} from '../utils/hintSanitizer';

/**
 * Analyse orthographique automatique d'un mot Dubois-Buyse pour fournir
 * une explication et une astuce pertinentes en cas d'erreur de l'enfant,
 * sans jamais révéler le mot ni son épellation dans `foxTip` (pré-réponse).
 */
function buildWordOrthoGuidance(word: string, level: PrimaryLevel): {
  ruleTitle: string;
  explanation: string;
  foxTip: string;
  postAnswerMnemonic: string;
} {
  const echelon = DUBOIS_BUYSE_ECHELONS[level];
  const tips: string[] = [];

  // Consonnes doubles
  const doubleMatch = word.match(/(mm|nn|ll|tt|ss|pp|ff|cc|rr)/i);
  if (doubleMatch) {
    tips.push(`attention à la consonne double « ${doubleMatch[1].toLowerCase()} »`);
  }

  // Règle m devant m, b, p
  if (/[aeio]m[bp]/i.test(word)) {
    tips.push('devant « b » ou « p », le « n » devient « m »');
  }

  // Cédille
  if (word.includes('ç')) {
    tips.push('n\'oublie pas la cédille « ç » pour faire le son [s]');
  }

  // Ligature œ
  if (/œ/i.test(word)) {
    tips.push('ce mot contient les lettres liées « œ » (o-e)');
  }

  // Accents circonflexes / trémas
  if (/[âêîôû]/i.test(word)) {
    tips.push('repère bien l\'accent circonflexe (le petit chapeau)');
  }
  if (/[ëïü]/i.test(word)) {
    tips.push('attention au tréma (les deux points sur la voyelle)');
  }

  // Graphie eau
  if (/eau/i.test(word)) {
    tips.push('le son [o] s\'écrit ici « eau »');
  }

  // Lettre h muette initiale
  if (/^h/i.test(word)) {
    tips.push('ce mot commence par un « h » muet');
  }

  // Trait d'union ou apostrophe
  if (word.includes('-')) {
    tips.push('n\'oublie pas le trait d\'union « - »');
  }
  if (word.includes("'")) {
    tips.push('n\'oublie pas l\'apostrophe');
  }

  const spelled = word.split('').join(' · ');
  const specificAdvice =
    tips.length > 0
      ? `Points de vigilance : ${tips.join(', ')}.`
      : 'Observe attentivement chaque syllabe et les éventuelles lettres muettes.';

  return {
    ruleTitle: `Échelle Dubois-Buyse (${level} — ${echelon})`,
    explanation: `Orthographe exacte : « ${word} » (${spelled}). ${specificAdvice}`,
    foxTip: buildBlindWordOrthoHint(word),
    postAnswerMnemonic: `Épellation à photographier : ${spelled}`,
  };
}

/**
 * Analyse orthographique d'une phrase de dictée Dubois-Buyse
 */
function buildSentenceOrthoGuidance(sentence: string, level: PrimaryLevel, indexNum: number): {
  ruleTitle: string;
  explanation: string;
  foxTip: string;
} {
  const echelon = DUBOIS_BUYSE_ECHELONS[level];
  const cues: string[] = [];

  if (/\b\w+ent\b/.test(sentence)) {
    cues.push('vérifie les terminaisons au pluriel (notamment « -ent » pour les verbes ou adverbes)');
  }
  if (/\b(les|des|ces|mes|tes|ses|nos|vos|leurs)\s+\w+/i.test(sentence)) {
    cues.push('pense aux accords au pluriel après les déterminants pluriels');
  }
  if (/\b(a|à)\b/.test(sentence)) {
    cues.push('distingue bien « a » (verbe avoir : avait) et « à » avec accent');
  }
  if (/\b(est|et)\b/i.test(sentence)) {
    cues.push('distingue « est » (était) et « et » (et puis)');
  }
  if (/[âêîôûç]/i.test(sentence)) {
    cues.push('vérifie bien tous les accents et cédilles de la phrase');
  }

  const advice =
    cues.length > 0
      ? `Points clés à vérifier : ${cues.slice(0, 2).join(' ; ')}.`
      : 'Vérifie bien la majuscule au début, les accords et les lettres muettes de chaque mot.';

  return {
    ruleTitle: `Phrase de dictée n°${indexNum} (${level} — ${echelon})`,
    explanation: `Phrase exacte : « ${sentence} » — ${advice}`,
    foxTip: buildBlindSentenceOrthoHint(sentence),
  };
}

/**
 * Associe si possible une phrase du même niveau utilisant le mot pour le bouton « Écouter en contexte »
 */
function findContextSentenceForWord(word: string, sentences: string[]): string | undefined {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(^|[^a-zA-ZÀ-ÿœŒ])${escaped}([^a-zA-ZÀ-ÿœŒ]|$)`, 'i');
  return sentences.find((s) => regex.test(s));
}

function generateDuboisBuyseQuestions(): Question[] {
  const levels: PrimaryLevel[] = ['CE1', 'CE2', 'CM1', 'CM2'];
  const generated: Question[] = [];

  for (const lvl of levels) {
    const words = DUBOIS_BUYSE_WORDS[lvl];
    const sentences = DUBOIS_BUYSE_SENTENCES[lvl];
    const echelon = DUBOIS_BUYSE_ECHELONS[lvl];

    // 1. Questions de dictée de MOTS (Échelle Dubois-Buyse)
    words.forEach((word, idx) => {
      // Éviter d'éventuels doublons de mot dans un même niveau
      const contextSentence = findContextSentenceForWord(word, sentences);
      const guidance = buildWordOrthoGuidance(word, lvl);

      generated.push({
        id: `db_word_${lvl.toLowerCase()}_${idx}`,
        level: lvl,
        ...(lvl === 'CE1' ? { notionId: 'ce1_orth_dictee' } : lvl === 'CE2' ? { notionId: 'ce2_orth_dictee' } : lvl === 'CM1' ? { notionId: 'cm1_orth_dictee' } : lvl === 'CM2' ? { notionId: 'cm2_orth_dictee' } : {}),
        category: 'orthographe_dictee',
        type: 'dictation_input',
        prompt: `Dictée de mot (${echelon}) : appuie sur le haut-parleur pour écouter le mot, puis écris-le au clavier.`,
        dictationPayload: {
          targetText: word,
          contextSentence,
          mode: 'standard',
        },
        correctAnswer: word,
        ruleTitle: guidance.ruleTitle,
        explanation: guidance.explanation,
        foxTip: guidance.foxTip,
        postAnswerMnemonic: guidance.postAnswerMnemonic,
      });
    });

    // 2. Questions de dictée de PHRASES (100 phrases par niveau)
    sentences.forEach((sentence, idx) => {
      const guidance = buildSentenceOrthoGuidance(sentence, lvl, idx + 1);

      generated.push({
        id: `db_sent_${lvl.toLowerCase()}_${idx}`,
        level: lvl,
        ...(lvl === 'CE1' ? { notionId: 'ce1_orth_dictee' } : lvl === 'CE2' ? { notionId: 'ce2_orth_dictee' } : lvl === 'CM1' ? { notionId: 'cm1_orth_dictee' } : lvl === 'CM2' ? { notionId: 'cm2_orth_dictee' } : {}),
        category: 'orthographe_dictee_phrases',
        type: 'dictation_input',
        prompt: `Dictée de phrase (${echelon}) : écoute attentivement la phrase puis écris-la au clavier.`,
        dictationPayload: {
          targetText: sentence,
          mode: 'standard',
        },
        correctAnswer: sentence,
        ruleTitle: guidance.ruleTitle,
        explanation: guidance.explanation,
        foxTip: guidance.foxTip,
      });
    });
  }

  return generated;
}

export const DICTATION_QUESTIONS: Question[] = generateDuboisBuyseQuestions();
