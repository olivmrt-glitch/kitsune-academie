import { DifficultyTier, Question, Level, QuestionCategory, isCollegeLevel } from '../types';
import { resolveQuestionCompetence } from '../data/curriculumReferentiel';
import { generateVariedMultiplicationQuestion, isPrimaryLevel } from './multiplicationWorkshop';
import { generateBrevetProceduralQuestion } from './brevetProceduralGenerators';
import {
  convertProceduralToNumericInput,
  formatFrNumber,
  generateCollegeEnglishProceduralQuestion,
  generateCollegeExpertTwoStepQuestion,
  generateCollegeMathsProceduralQuestion,
  generateCollegeSciencesProceduralQuestion,
  generateCollegeSpanishProceduralQuestion,
  generateFrenchConjugationProceduralQuestion,
  generatePrimaryExpertTwoStepQuestion,
  generatePrimaryExtendedMeasuresProceduralQuestion,
  generatePrimaryMentalMathProceduralQuestion,
} from './curriculumProceduralGenerators';

export { formatFrNumber };

let proceduralCounter = 1;

/**
 * Générateur de nombres entiers aléatoires entre min et max (inclus)
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Mélange un tableau
 */
function shuffle<T>(array: T[]): T[] {
  return [...array].sort(() => 0.5 - Math.random());
}

function buildUniqueFourOptions(correct: string, candidates: string[]): string[] {
  const wrongs = new Set<string>();
  for (const c of candidates) {
    if (c && c !== correct) wrongs.add(c);
    if (wrongs.size >= 3) break;
  }
  let delta = 1;
  while (wrongs.size < 3) {
    const numMatch = correct.match(/^(-?\d+)(.*)$/);
    const extra = numMatch
      ? `${Math.max(1, parseInt(numMatch[1], 10) + delta * 3)}${numMatch[2]}`
      : `${correct} (${delta})`;
    if (extra !== correct) wrongs.add(extra);
    delta++;
  }
  return shuffle([correct, ...Array.from(wrongs).slice(0, 3)]);
}

/**
 * Génère des questions procédurales infinies pour les tables de multiplication
 */
export function generateMultiplicationQuestion(
  level: Level,
  difficultyTier: DifficultyTier = 'standard'
): Question {
  // En mode standard primaire, varier avec les exercices interactifs de mémorisation
  if (difficultyTier === 'standard' && isPrimaryLevel(level) && Math.random() > 0.4) {
    return generateVariedMultiplicationQuestion(level);
  }

  proceduralCounter++;
  const id = `proc_mult_${Date.now()}_${proceduralCounter}`;

  // Tables adaptées au niveau
  let maxTable = 5;
  if (level === 'CE1') maxTable = 5;
  else if (level === 'CE2') maxTable = 9;
  else maxTable = 10;

  const a = randomInt(2, maxTable);
  const b = randomInt(2, 10);
  const product = a * b;

  const questionType = randomInt(1, 3); // 1: Directe, 2: À trou, 3: Comparaison

  if (questionType === 1) {
    // Calcul direct : a * b = ?
    const wrong1 = product + randomInt(1, 4) * (Math.random() > 0.5 ? 1 : -1);
    const wrong2 = product + 10;
    const wrong3 = (a + 1) * b;
    const wrong4 = Math.max(2, (a - 1) * b);

    const options = buildUniqueFourOptions(
      String(product),
      [wrong1, wrong2, wrong3, wrong4].filter(n => n > 0).map(String)
    );

    return {
      id,
      level,
      category: 'maths_multiplication',
      type: 'multiple_choice',
      prompt: `Combien font ${a} × ${b} ?`,
      textToSpeak: `Combien font ${a} fois ${b} ?`,
      options,
      correctAnswer: String(product),
      explanation: `${a} × ${b} = ${product}. Astuce : c'est ${b} répété ${a} fois (${Array(a).fill(b).join(' + ')} = ${product}) !`,
      foxTip: `Pense à tes tables ou additionne ${a} fois le nombre ${b} !`,
      isProcedural: true,
    };
  } else if (questionType === 2) {
    // Multiplication à trous : a * ? = product
    const options = buildUniqueFourOptions(
      String(b),
      [b + 1, b - 1 > 0 ? b - 1 : b + 4, b + 2, b + 3].map(String)
    );

    return {
      id,
      level,
      category: 'maths_multiplication',
      type: 'multiple_choice',
      prompt: `Trouve le nombre manquant : ${a} × ? = ${product}`,
      textToSpeak: `Trouve le nombre manquant : ${a} fois combien font ${product} ?`,
      options,
      correctAnswer: String(b),
      explanation: `${a} × ${b} = ${product}. En divisant ${product} par ${a}, on retrouve bien ${b}.`,
      foxTip: `Dans la table de ${a}, quel nombre donne ${product} ?`,
      isProcedural: true,
    };
  } else {
    // Comparaison de produits : (a * b) ... (c * d)
    const c = randomInt(2, maxTable);
    const d = randomInt(2, 9);
    const prod2 = c * d;

    let correctSymbol = '=';
    if (product > prod2) correctSymbol = '>';
    if (product < prod2) correctSymbol = '<';

    return {
      id,
      level,
      category: 'maths_multiplication',
      type: 'multiple_choice',
      prompt: `Compare les deux calculs : ${a} × ${b} ... ${c} × ${d}`,
      textToSpeak: `Compare : ${a} fois ${b} et ${c} fois ${d}. Quel signe convient entre plus petit, égal ou plus grand ?`,
      options: ['<', '=', '>'],
      correctAnswer: correctSymbol,
      explanation: `${a} × ${b} = ${product} et ${c} × ${d} = ${prod2}. Donc ${product} ${correctSymbol} ${prod2}.`,
      foxTip: `Calcule d'abord les deux multiplications dans ta tête, puis compare les deux résultats !`,
      isProcedural: true,
    };
  }
}

/**
 * Générateur procédural pour l'horloge analogique et le temps
 */
export function generateClockQuestion(level: Level): Question {
  proceduralCounter++;
  const id = `proc_clock_${Date.now()}_${proceduralCounter}`;

  // Selon le niveau, on génère des quarts, des demies, ou des minutes précises
  let minuteChoices = [0, 15, 30, 45];
  if (level === 'CE1') {
    minuteChoices = [0, 30];
  } else if (level === 'CM1' || level === 'CM2') {
    minuteChoices = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  }

  const hours = randomInt(1, 12);
  const minutes = minuteChoices[randomInt(0, minuteChoices.length - 1)];

  // Mode lecture ou mode réglage
  const isSetMode = Math.random() > 0.45; // 55% réglage, 45% lecture

  if (isSetMode) {
    const formattedTarget = `${hours}h${String(minutes).padStart(2, '0')}`;
    let spokenText = `${hours} heures`;
    if (minutes === 15) spokenText += ' et quart';
    else if (minutes === 30) spokenText += ' et demie';
    else if (minutes === 45) spokenText = `${hours + 1} heures moins le quart`;
    else if (minutes > 0) spokenText += ` et ${minutes} minutes`;

    return {
      id,
      level,
      category: 'maths_heure',
      type: 'interactive_clock',
      prompt: `Règle l'horloge sur ${formattedTarget} (${spokenText})`,
      textToSpeak: `Règle l'horloge sur ${spokenText}`,
      clockPayload: {
        mode: 'set',
        targetHours: hours,
        targetMinutes: minutes,
        initialHours: (hours + 4) % 12 || 12,
        initialMinutes: (minutes + 25) % 60,
      },
      correctAnswer: { hours, minutes },
      explanation: `Pour afficher ${formattedTarget}, la petite aiguille pointe vers le ${hours} et la grande aiguille pointe sur la graduation des ${minutes} minutes.`,
      foxTip: `Petite aiguille = les heures, Grande aiguille = les minutes ! Clique sur le cadran pour les placer.`,
      isProcedural: true,
    };
  } else {
    // Mode lecture : l'horloge est fixée, 4 propositions d'heures
    const correctStr = `${hours}h${String(minutes).padStart(2, '0')}`;
    const wrongH1 = (hours + 1) > 12 ? 1 : hours + 1;
    const wrongH2 = (hours - 1) < 1 ? 12 : hours - 1;
    const wrongM1 = (minutes + 30) % 60;
    const wrongM2 = (minutes + 15) % 60;

    const opt1 = `${wrongH1}h${String(minutes).padStart(2, '0')}`;
    const opt2 = `${hours}h${String(wrongM1).padStart(2, '0')}`;
    const opt3 = `${wrongH2}h${String(wrongM2).padStart(2, '0')}`;

    const options = shuffle([correctStr, opt1, opt2, opt3]);

    return {
      id,
      level,
      category: 'maths_heure',
      type: 'multiple_choice',
      prompt: `Quelle heure indique cette horloge ?`,
      textToSpeak: `Regarde bien les deux aiguilles de l'horloge. Quelle heure indique-t-elle ?`,
      clockPayload: {
        mode: 'read',
        targetHours: hours,
        targetMinutes: minutes,
        initialHours: hours,
        initialMinutes: minutes,
      },
      options,
      correctAnswer: correctStr,
      explanation: `La petite aiguille (rouge) indique ${hours} h et la grande aiguille (bleue) indique ${minutes} min. Il est donc ${correctStr}.`,
      foxTip: `Regarde d'abord la petite aiguille rouge pour l'heure, puis la grande aiguille bleue pour les minutes !`,
      isProcedural: true,
    };
  }
}

/**
 * Générateur procédural pour les grandeurs et mesures (Distances & Durées)
 */
export function generateMeasuresQuestion(level: Level): Question {
  proceduralCounter++;
  const id = `proc_measure_${Date.now()}_${proceduralCounter}`;

  const isDuration = Math.random() > 0.5;

  if (isDuration) {
    const durType = randomInt(1, 3);
    if (durType === 1) {
      // Équivalence heures -> minutes
      const h = randomInt(2, 4);
      const totalMin = h * 60;
      const options = shuffle([`${totalMin} min`, `${totalMin - 20} min`, `${totalMin + 40} min`, `${h * 100} min`]);
      return {
        id,
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        prompt: `Combien de minutes y a-t-il dans ${h} heures ?`,
        textToSpeak: `Combien de minutes y a-t-il dans ${h} heures ?`,
        options,
        correctAnswer: `${totalMin} min`,
        explanation: `1 heure = 60 minutes. Donc ${h} heures = ${h} × 60 = ${totalMin} minutes.`,
        foxTip: `Multiplie le nombre d'heures par 60 !`,
        isProcedural: true,
      };
    } else if (durType === 2) {
      // Équivalence minutes -> secondes
      const m = randomInt(2, 5);
      const totalSec = m * 60;
      const options = shuffle([`${totalSec} s`, `${totalSec - 30} s`, `${totalSec + 60} s`, `${m * 10} s`]);
      return {
        id,
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        prompt: `Combien de secondes font ${m} minutes ?`,
        textToSpeak: `Combien de secondes font ${m} minutes ?`,
        options,
        correctAnswer: `${totalSec} s`,
        explanation: `1 minute = 60 secondes. Donc ${m} minutes = ${m} × 60 = ${totalSec} secondes.`,
        foxTip: `1 minute, c'est 60 secondes !`,
        isProcedural: true,
      };
    } else {
      // Calcul d'écart de durée simple
      const startH = randomInt(14, 18);
      const startM = 15;
      const endM = 45;
      const diffMin = endM - startM; // 30 min
      const options = shuffle([`${diffMin} minutes`, '15 minutes', '45 minutes', '1 heure']);
      return {
        id,
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        prompt: `Le dessin animé commence à ${startH}h${startM} et finit à ${startH}h${endM}. Combien de temps a-t-il duré ?`,
        textToSpeak: `Le dessin animé commence à ${startH} heures ${startM} et finit à ${startH} heures ${endM}. Combien de temps a-t-il duré ?`,
        options,
        correctAnswer: `${diffMin} minutes`,
        explanation: `De ${startM} min à ${endM} min : ${endM} - ${startM} = ${diffMin} minutes.`,
        foxTip: `Fais la soustraction des minutes : ${endM} moins ${startM} !`,
        isProcedural: true,
      };
    }
  } else {
    // Conversions de distances avec tableau de conversion (km, hm, dam, m, dm, cm, mm)
    if (level === 'CM2' && Math.random() > 0.45) {
      // Conversions décimales CM2
      const whole = randomInt(1, 8);
      const dec = randomInt(1, 9);
      const valStr = `${whole},${dec}`;
      const isKmToM = Math.random() > 0.5;
      if (isKmToM) {
        const res = whole * 1000 + dec * 100;
        const resFmt = formatFrNumber(res);
        const options = shuffle([
          `${resFmt} m`,
          `${formatFrNumber(whole * 100 + dec * 10)} m`,
          `${formatFrNumber(whole * 1000 + dec)} m`,
          `${formatFrNumber(res * 10)} m`,
        ]);
        return {
          id,
          level,
          category: 'maths_grandeurs_mesures',
          type: 'multiple_choice',
          prompt: `Convertis avec le tableau : ${valStr} km = ... m`,
          textToSpeak: `Combien font ${valStr} kilomètres en mètres ?`,
          options,
          correctAnswer: `${resFmt} m`,
          conversionPayload: {
            sourceValue: valStr,
            sourceUnit: 'km',
            targetUnit: 'm',
            showInteractiveHelper: true,
          },
          ruleTitle: 'Convertir un décimal dans le tableau',
          explanation: `Dans ${valStr} km, le ${whole} va dans la colonne km, le ${dec} dans hm, puis on complète avec des zéros jusqu'à m : ${resFmt} m.`,
          foxTip: `Place le chiffre avant la virgule (${whole}) dans la colonne km !`,
          isProcedural: true,
        };
      } else {
        const res = whole * 100 + dec * 10;
        const resFmt = formatFrNumber(res);
        const options = shuffle([
          `${resFmt} cm`,
          `${formatFrNumber(whole * 10 + dec)} cm`,
          `${formatFrNumber(whole * 1000 + dec * 100)} cm`,
          `${formatFrNumber(whole * 100 + dec)} cm`,
        ]);
        return {
          id,
          level,
          category: 'maths_grandeurs_mesures',
          type: 'multiple_choice',
          prompt: `Convertis avec le tableau : ${valStr} m = ... cm`,
          textToSpeak: `Combien font ${valStr} mètres en centimètres ?`,
          options,
          correctAnswer: `${resFmt} cm`,
          conversionPayload: {
            sourceValue: valStr,
            sourceUnit: 'm',
            targetUnit: 'cm',
            showInteractiveHelper: true,
          },
          ruleTitle: 'Convertir des mètres décimaux en cm',
          explanation: `Place ${whole} dans m, ${dec} dans dm et ajoute un 0 dans cm : ${res} cm.`,
          foxTip: `Utilise le tableau au-dessus pour placer ${whole} dans m et ${dec} dans dm !`,
          isProcedural: true,
        };
      }
    }

    const distType = randomInt(1, level === 'CE1' ? 3 : 5);
    if (distType === 1) {
      // m -> cm
      const m = randomInt(2, 9);
      const cm = m * 100;
      const options = shuffle([`${cm} cm`, `${m * 10} cm`, `${m * 1000} cm`, `${cm + 50} cm`]);
      return {
        id,
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        prompt: `Convertis en centimètres : ${m} m = ... cm`,
        textToSpeak: `Combien font ${m} mètres en centimètres ?`,
        options,
        correctAnswer: `${cm} cm`,
        conversionPayload: {
          sourceValue: m,
          sourceUnit: 'm',
          targetUnit: 'cm',
          showInteractiveHelper: true,
        },
        ruleTitle: 'Passer des m aux cm',
        explanation: `1 mètre = 100 centimètres. Donc ${m} m = ${m} × 100 = ${cm} cm.`,
        foxTip: `Place ${m} dans la colonne m, puis ajoute deux 0 jusqu'à cm !`,
        isProcedural: true,
      };
    } else if (distType === 2) {
      // km -> m
      const km = randomInt(2, 8);
      const meters = km * 1000;
      const metersFmt = formatFrNumber(meters);
      const options = shuffle([
        `${metersFmt} m`,
        `${formatFrNumber(km * 100)} m`,
        `${formatFrNumber(meters + 200)} m`,
        `${formatFrNumber(km * 10)} m`,
      ]);
      return {
        id,
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        prompt: `Convertis en mètres : ${km} km = ... m`,
        textToSpeak: `Combien font ${km} kilomètres en mètres ?`,
        options,
        correctAnswer: `${metersFmt} m`,
        conversionPayload: {
          sourceValue: km,
          sourceUnit: 'km',
          targetUnit: 'm',
          showInteractiveHelper: true,
        },
        ruleTitle: 'Passer des km aux m',
        explanation: `1 kilomètre = 1\u202F000 mètres. Donc ${km} km = ${km} × 1\u202F000 = ${metersFmt} m.`,
        foxTip: `Kilo veut dire 1\u202F000 ! Place ${km} dans km et des zéros jusqu'à m.`,
        isProcedural: true,
      };
    } else if (distType === 3) {
      // cm -> mm
      const cm = randomInt(3, 9);
      const mm = cm * 10;
      const options = shuffle([`${mm} mm`, `${cm * 100} mm`, `${cm} mm`, `${mm + 5} mm`]);
      return {
        id,
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        prompt: `Convertis en millimètres : ${cm} cm = ... mm`,
        textToSpeak: `Combien font ${cm} centimètres en millimètres ?`,
        options,
        correctAnswer: `${mm} mm`,
        conversionPayload: {
          sourceValue: cm,
          sourceUnit: 'cm',
          targetUnit: 'mm',
          showInteractiveHelper: true,
        },
        ruleTitle: 'Passer des cm aux mm',
        explanation: `1 centimètre = 10 millimètres. Donc ${cm} cm = ${cm} × 10 = ${mm} mm.`,
        foxTip: `Entre cm et mm, il n'y a qu'une colonne : ajoute un 0 !`,
        isProcedural: true,
      };
    } else if (distType === 4) {
      // hm -> m ou dam -> m
      const isHm = Math.random() > 0.5;
      const val = randomInt(2, 9);
      const res = isHm ? val * 100 : val * 10;
      const unit = isHm ? 'hm' : 'dam';
      const unitName = isHm ? 'hectomètres' : 'décamètres';
      const options = shuffle([
        `${res} m`,
        `${isHm ? val * 10 : val * 100} m`,
        `${val * 1000} m`,
        `${res + 50} m`,
      ]);
      return {
        id,
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        prompt: `Convertis en mètres : ${val} ${unit} = ... m`,
        textToSpeak: `Combien font ${val} ${unitName} en mètres ?`,
        options,
        correctAnswer: `${res} m`,
        conversionPayload: {
          sourceValue: val,
          sourceUnit: unit,
          targetUnit: 'm',
          showInteractiveHelper: true,
        },
        ruleTitle: `Passer des ${unit} aux m`,
        explanation: isHm
          ? `1 hm = 100 m, donc ${val} hm = ${res} m.`
          : `1 dam = 10 m, donc ${val} dam = ${res} m.`,
        foxTip: `Place ${val} dans la colonne ${unit} et complète avec des 0 jusqu'à m !`,
        isProcedural: true,
      };
    } else {
      // Lecture dans le tableau : ex "345 cm = ... m ... cm"
      const m = randomInt(2, 7);
      const remCm = randomInt(15, 85);
      const totalCm = m * 100 + remCm;
      const correct = `${m} m ${remCm} cm`;
      const options = shuffle([
        correct,
        `${m * 10} m ${remCm % 10} cm`,
        `${Math.floor(totalCm / 10)} m ${totalCm % 10} cm`,
        `${m + 1} m ${remCm} cm`,
      ]);
      return {
        id,
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        prompt: `Décompose à l'aide du tableau : ${totalCm} cm = ...`,
        textToSpeak: `Comment décomposer ${totalCm} centimètres en mètres et centimètres ?`,
        options,
        correctAnswer: correct,
        conversionPayload: {
          sourceValue: totalCm,
          sourceUnit: 'cm',
          targetUnit: 'm',
          showInteractiveHelper: true,
        },
        ruleTitle: 'Décomposer une longueur dans le tableau',
        explanation: `Dans ${totalCm} cm, le chiffre des centaines (${m}) va dans la colonne des mètres (m) et il reste ${remCm} cm : ${correct}.`,
        foxTip: `Place le dernier chiffre dans cm, puis lis ce qui tombe dans la colonne m !`,
        isProcedural: true,
      };
    }
  }
}

/**
 * Fonction centrale pour générer une question procédurale selon la catégorie, le niveau (CE1 → 3ème)
 * et le palier de difficulté ('standard' | 'challenge' | 'expert').
 */
export function generateProceduralQuestion(
  level: Level,
  category: QuestionCategory,
  difficultyTier: DifficultyTier = 'standard'
): Question {
  const applyTier = (q: Question): Question =>
    difficultyTier === 'standard' ? q : convertProceduralToNumericInput(q, difficultyTier);

  if (isCollegeLevel(level)) {
    if (category === 'brevet_francais') {
      return generateFrenchConjugationProceduralQuestion(level, 'brevet_francais');
    }
    if (category === 'brevet_anglais') {
      return generateCollegeEnglishProceduralQuestion(level);
    }
    if (category === 'brevet_espagnol' && level !== '6EME') {
      return generateCollegeSpanishProceduralQuestion(level);
    }
    if (category === 'brevet_sciences') {
      const q =
        level === '3EME' && Math.random() > 0.45
          ? generateBrevetProceduralQuestion('brevet_sciences')
          : generateCollegeSciencesProceduralQuestion(level);
      return applyTier(q);
    }
    // brevet_maths (et fallback Collège)
    if (difficultyTier === 'expert' && Math.random() > 0.35) {
      return generateCollegeExpertTwoStepQuestion(level);
    }
    const q =
      level === '3EME' && Math.random() > 0.4
        ? generateBrevetProceduralQuestion('brevet_maths')
        : generateCollegeMathsProceduralQuestion(level);
    return applyTier(q);
  }

  switch (category) {
    case 'maths_multiplication': {
      if (difficultyTier === 'expert' && Math.random() > 0.55) {
        return generatePrimaryExpertTwoStepQuestion(level, 'maths_multiplication');
      }
      return applyTier(generateMultiplicationQuestion(level, difficultyTier));
    }
    case 'maths_calcul_mental': {
      if (difficultyTier === 'expert' && Math.random() > 0.35) {
        return generatePrimaryExpertTwoStepQuestion(level, 'maths_calcul_mental');
      }
      return applyTier(generatePrimaryMentalMathProceduralQuestion(level));
    }
    case 'maths_heure':
      return generateClockQuestion(level);
    case 'maths_grandeurs_mesures': {
      if (difficultyTier === 'expert' && Math.random() > 0.35) {
        return generatePrimaryExpertTwoStepQuestion(level, 'maths_grandeurs_mesures');
      }
      const q =
        Math.random() > 0.45
          ? generatePrimaryExtendedMeasuresProceduralQuestion(level)
          : generateMeasuresQuestion(level);
      return applyTier(q);
    }
    case 'conjugaison_present_general':
    case 'conjugaison_imparfait':
      return generateFrenchConjugationProceduralQuestion(level, category);
    default: {
      if (difficultyTier === 'expert' && Math.random() > 0.4) {
        return generatePrimaryExpertTwoStepQuestion(level, 'maths_calcul_mental');
      }
      const q =
        Math.random() > 0.5
          ? generatePrimaryMentalMathProceduralQuestion(level)
          : generateMultiplicationQuestion(level, difficultyTier);
      return applyTier(q);
    }
  }
}

const PROCEDURAL_CATEGORIES = new Set<QuestionCategory>([
  'maths_multiplication',
  'maths_calcul_mental',
  'maths_grandeurs_mesures',
  'maths_heure',
  'conjugaison_present_general',
  'conjugaison_imparfait',
  'brevet_maths',
  'brevet_sciences',
  'brevet_francais',
  'brevet_anglais',
  'brevet_espagnol',
]);

/**
 * Indique si une catégorie dispose d'un générateur procédural dédié.
 */
export function isProceduralCategory(category: QuestionCategory): boolean {
  return PROCEDURAL_CATEGORIES.has(category);
}

/**
 * Génère une variante procédurale neuve correspondant à `(level, category, competenceCode)`.
 * Tente jusqu'à 20 tirages pour cibler exactement `competenceCode` (ex. Pythagore vs Calcul littéral en 4ème),
 * puis retombe proprement sur le générateur de la catégorie si aucun générateur dédié n'existe pour ce code exact.
 */
export function generateProceduralForCompetence(
  level: Level,
  category: QuestionCategory,
  competenceCode?: string,
  difficultyTier: DifficultyTier = 'standard'
): Question {
  let lastCandidate: Question | null = null;
  const maxAttempts = competenceCode ? 20 : 1;

  for (let i = 0; i < maxAttempts; i++) {
    const candidate = generateProceduralQuestion(level, category, difficultyTier);
    const resolvedCode = candidate.competenceCode || resolveQuestionCompetence(candidate).code;
    const enriched: Question = {
      ...candidate,
      competenceCode: resolvedCode,
      isProcedural: true,
    };
    if (!competenceCode || resolvedCode === competenceCode) {
      return enriched;
    }
    lastCandidate = enriched;
  }

  const fallback = lastCandidate || generateProceduralQuestion(level, category, difficultyTier);
  return {
    ...fallback,
    competenceCode: competenceCode || fallback.competenceCode || resolveQuestionCompetence(fallback).code,
    isProcedural: true,
  };
}
