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
 * Génère une variante procédurale neuve correspondant exactement à `(level, category, competenceCode)`.
 * Tente jusqu'à 20 tirages pour cibler `competenceCode` (ex. Pythagore vs Calcul littéral en 4ème).
 * Si aucun tirage naturel ne produit le `competenceCode` demandé (ex. `C3-6E-FR-LITT` ou `C4-3E-FR-STYL`),
 * retourne `null` sans jamais écraser `competenceCode` sur une question d'un autre chapitre.
 */
export function generateProceduralForCompetence(
  level: Level,
  category: QuestionCategory,
  competenceCode?: string,
  difficultyTier: DifficultyTier = 'standard'
): Question | null {
  if (!isProceduralCategory(category)) {
    return null;
  }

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
  }

  return null;
}

export type NotionProceduralGenerator = (
  level: Level,
  difficultyTier?: DifficultyTier
) => Question | null;

/**
 * Patrons procéduraux dédiés au CE1 (Lot 4B-1) — strictement verrouillés sur leur micro-notion,
 * au format compact `multiple_choice` et 100 % anti-spoiler.
 */
function generateCe1AstucesCalcul(): Question {
  proceduralCounter++;
  const id = `proc_ce1_astuces_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(1, 4);

  if (mode === 1) {
    // +9 (CE1 : 6..38 + 9)
    const n = randomInt(6, 38);
    const ans = n + 9;
    return {
      id,
      level: 'CE1',
      notionId: 'ce1_ma_astuces_calcul',
      competenceCode: 'C2-CE1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Calcule de tête : ${n} + 9 = ?`,
      textToSpeak: `Calcule de tête : ${n} plus 9 égale combien ?`,
      options: buildUniqueFourOptions(String(ans), [String(ans + 1), String(ans - 1), String(ans + 2), String(n + 10)]),
      correctAnswer: String(ans),
      ruleTitle: 'Ajouter 9 (+10 puis -1)',
      explanation: `Pour ajouter 9 à ${n}, on fait d’abord ${n} + 10 = ${n + 10}, puis on recule de 1 : ${n + 10} - 1 = ${ans}.`,
      foxTip: 'Astuce du renard : pour ajouter 9, avance d’abord de 10 puis recule de 1 !',
      isProcedural: true,
    };
  }

  if (mode === 2) {
    // -9 (CE1 : 12..48 - 9)
    const n = randomInt(12, 48);
    const ans = n - 9;
    return {
      id,
      level: 'CE1',
      notionId: 'ce1_ma_astuces_calcul',
      competenceCode: 'C2-CE1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Calcule de tête : ${n} - 9 = ?`,
      textToSpeak: `Calcule de tête : ${n} moins 9 égale combien ?`,
      options: buildUniqueFourOptions(String(ans), [String(ans - 1), String(ans + 1), String(ans - 2), String(n - 10)]),
      correctAnswer: String(ans),
      ruleTitle: 'Soustraire 9 (-10 puis +1)',
      explanation: `Pour enlever 9 à ${n}, on fait d’abord ${n} - 10 = ${n - 10}, puis on avance de 1 : ${n - 10} + 1 = ${ans}.`,
      foxTip: 'Astuce du renard : pour enlever 9, recule d’abord de 10 puis rends 1 !',
      isProcedural: true,
    };
  }

  if (mode === 3) {
    // +10 (CE1 : 12..79 + 10)
    const n = randomInt(12, 79);
    const ans = n + 10;
    return {
      id,
      level: 'CE1',
      notionId: 'ce1_ma_astuces_calcul',
      competenceCode: 'C2-CE1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Calcule de tête : ${n} + 10 = ?`,
      textToSpeak: `Calcule de tête : ${n} plus 10 égale combien ?`,
      options: buildUniqueFourOptions(String(ans), [String(n + 1), String(n + 20), String(ans - 1), String(ans + 1)]),
      correctAnswer: String(ans),
      ruleTitle: 'Ajouter une dizaine (+10)',
      explanation: `Quand on ajoute 10 à ${n}, seul le chiffre des dizaines augmente de 1 : ${n} + 10 = ${ans}.`,
      foxTip: 'Fais avancer le chiffre des dizaines de 1 sans toucher aux unités !',
      isProcedural: true,
    };
  }

  // -10 (CE1 : 21..89 - 10)
  const n = randomInt(21, 89);
  const ans = n - 10;
  return {
    id,
    level: 'CE1',
    notionId: 'ce1_ma_astuces_calcul',
    competenceCode: 'C2-CE1-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Calcule de tête : ${n} - 10 = ?`,
    textToSpeak: `Calcule de tête : ${n} moins 10 égale combien ?`,
    options: buildUniqueFourOptions(String(ans), [String(n - 1), String(n - 20), String(ans + 1), String(ans - 1)]),
    correctAnswer: String(ans),
    ruleTitle: 'Enlever une dizaine (-10)',
    explanation: `Quand on enlève 10 à ${n}, seul le chiffre des dizaines diminue de 1 : ${n} - 10 = ${ans}.`,
    foxTip: 'Fais reculer le chiffre des dizaines de 1 sans changer les unités !',
    isProcedural: true,
  };
}

function generateCe1Amis1020(): Question {
  proceduralCounter++;
  const id = `proc_ce1_amis_${Date.now()}_${proceduralCounter}`;
  const target = Math.random() > 0.5 ? 10 : 20;
  const start = target === 10 ? randomInt(1, 9) : randomInt(11, 19);
  const ans = target - start;
  return {
    id,
    level: 'CE1',
    notionId: 'ce1_ma_amis_10_20',
    competenceCode: 'C2-CE1-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Complément à ${target} : ${start} + ? = ${target}`,
    textToSpeak: `Complément à ${target} : ${start} plus combien font ${target} ?`,
    options: buildUniqueFourOptions(String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(ans + 2), String(Math.max(1, ans - 2))]),
    correctAnswer: String(ans),
    ruleTitle: target === 10 ? 'Les amis de 10' : 'Aller à la dizaine supérieure (20)',
    explanation: `Pour compléter ${start} jusqu’à ${target}, il manque exactement ${ans} car ${start} + ${ans} = ${target}.`,
    foxTip: 'Utilise les paires d’amis qui font 10 avec le chiffre des unités !',
    isProcedural: true,
  };
}

function generateCe1DoublesMoities(): Question {
  proceduralCounter++;
  const id = `proc_ce1_dm_${Date.now()}_${proceduralCounter}`;
  const isDouble = Math.random() > 0.5;
  if (isDouble) {
    const basePool = [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50];
    const n = basePool[randomInt(0, basePool.length - 1)];
    const ans = n * 2;
    return {
      id,
      level: 'CE1',
      notionId: 'ce1_ma_doubles_moities',
      competenceCode: 'C2-CE1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Quel est le double de ${n} ?`,
      textToSpeak: `Quel est le double de ${n} ?`,
      options: buildUniqueFourOptions(String(ans), [String(ans + 2), String(Math.max(2, ans - 2)), String(n + 10), String(ans + 4)]),
      correctAnswer: String(ans),
      ruleTitle: 'Connaître les doubles',
      explanation: `Le double de ${n}, c’est ${n} + ${n} = ${ans}.`,
      foxTip: 'Pour trouver un double, ajoute le nombre de départ à lui-même !',
      isProcedural: true,
    };
  }
  const evenPool = [4, 6, 8, 10, 12, 14, 16, 18, 20, 30, 40, 50, 60, 80, 100];
  const n = evenPool[randomInt(0, evenPool.length - 1)];
  const ans = n / 2;
  return {
    id,
    level: 'CE1',
    notionId: 'ce1_ma_doubles_moities',
    competenceCode: 'C2-CE1-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Quelle est la moitié de ${n} ?`,
    textToSpeak: `Quelle est la moitié de ${n} ?`,
    options: buildUniqueFourOptions(String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(ans + 2), String(Math.max(1, ans - 2))]),
    correctAnswer: String(ans),
    ruleTitle: 'Connaître les moitiés',
    explanation: `La moitié de ${n} est ${ans}, car ${ans} + ${ans} = ${n}.`,
    foxTip: 'Partage le nombre en deux parts parfaitement égales !',
    isProcedural: true,
  };
}

function generateCe1Numeration1000(): Question {
  proceduralCounter++;
  const id = `proc_ce1_num1000_${Date.now()}_${proceduralCounter}`;
  const c = randomInt(1, 9);
  const d = randomInt(0, 9);
  const u = randomInt(0, 9);
  const value = c * 100 + d * 10 + u;

  const cLabel = `${c} ${c === 1 ? 'centaine' : 'centaines'}`;
  const dLabel = `${d} ${d === 1 ? 'dizaine' : 'dizaines'}`;
  const uLabel = `${u} ${u === 1 ? 'unité' : 'unités'}`;

  const swapDU = c * 100 + u * 10 + d;
  const swapCD = (d === 0 ? c + 1 : d) * 100 + c * 10 + u;
  const wrongZero = c * 100 + d * 10 + ((u + 2) % 10);

  return {
    id,
    level: 'CE1',
    notionId: 'ce1_ma_numeration_1000',
    competenceCode: 'C2-CE1-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Quel nombre vaut ${cLabel}, ${dLabel} et ${uLabel} ?`,
    textToSpeak: `Quel nombre vaut ${cLabel}, ${dLabel} et ${uLabel} ?`,
    options: buildUniqueFourOptions(String(value), [String(swapDU), String(swapCD), String(wrongZero), String(value + 10)]),
    correctAnswer: String(value),
    ruleTitle: 'Décomposer un nombre jusqu’à 1 000',
    explanation: `${cLabel} (${c * 100}) + ${dLabel} (${d * 10}) + ${uLabel} (${u}) donnent exactement ${value}.`,
    foxTip: 'Place les centaines à gauche, les dizaines au milieu et les unités à droite !',
    isProcedural: true,
  };
}

function generateCe1Tables25(): Question {
  proceduralCounter++;
  const id = `proc_ce1_t25_${Date.now()}_${proceduralCounter}`;
  const tablePool = [2, 3, 4, 5];
  const a = tablePool[randomInt(0, tablePool.length - 1)];
  const b = randomInt(2, 10);
  const ans = a * b;
  return {
    id,
    level: 'CE1',
    notionId: 'ce1_ma_tables_2_5',
    competenceCode: 'C2-CE1-MA-MULT',
    category: 'maths_multiplication',
    type: 'multiple_choice',
    prompt: `Combien font ${a} × ${b} ?`,
    textToSpeak: `Combien font ${a} fois ${b} ?`,
    options: buildUniqueFourOptions(String(ans), [String(ans + a), String(Math.max(2, ans - a)), String(a + b), String(ans + 2)]),
    correctAnswer: String(ans),
    ruleTitle: `Table de multiplication de ${a}`,
    explanation: `${a} × ${b} = ${ans} : c’est ${a} paquets de ${b} additionnés ensemble.`,
    foxTip: 'Le signe × veut dire « paquets de » : compte de proche en proche !',
    isProcedural: true,
  };
}

function generateCe1Heure(): Question {
  proceduralCounter++;
  const id = `proc_ce1_heure_${Date.now()}_${proceduralCounter}`;
  const h = randomInt(1, 11);
  const isHalf = Math.random() > 0.5;
  const ans = isHalf ? `${h} h 30` : `${h} h 00`;
  const nextH = h === 12 ? 1 : h + 1;
  const prevH = h === 1 ? 12 : h - 1;

  const prompt = isHalf
    ? `Sur l’horloge, la petite aiguille est entre ${h} et ${nextH}, et la grande aiguille est sur le 6. Quelle heure est-il ?`
    : `Sur l’horloge, la petite aiguille montre le ${h} et la grande aiguille est tout en haut sur le 12. Quelle heure est-il ?`;

  const candidates = isHalf
    ? [`${nextH} h 30`, `${h} h 00`, `${h} h 15`, `${prevH} h 30`]
    : [`${h} h 30`, `${nextH} h 00`, `${prevH} h 00`, `${h} h 12`];

  return {
    id,
    level: 'CE1',
    notionId: 'ce1_ma_heure',
    competenceCode: 'C2-CE1-MA-HEUR',
    category: 'maths_heure',
    type: 'multiple_choice',
    prompt,
    textToSpeak: prompt,
    options: buildUniqueFourOptions(ans, candidates),
    correctAnswer: ans,
    ruleTitle: isHalf ? 'Lire l’heure et demie (30 min)' : 'Lire l’heure pile (00 min)',
    explanation: isHalf
      ? `La petite aiguille vient de dépasser ${h} et la grande aiguille sur le 6 indique la demi-heure (30 min) : il est ${ans}.`
      : `La petite aiguille indique ${h} heures et la grande aiguille sur le 12 indique 00 minute : il est ${ans}.`,
    foxTip: 'Petite aiguille pour les heures, grande aiguille sur 12 (pile) ou sur 6 (et demie) !',
    isProcedural: true,
  };
}

function generateCe1EtreAvoirPresent(): Question {
  proceduralCounter++;
  const id = `proc_ce1_etrav_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ verb: 'être' | 'avoir'; sentence: string; correct: string; wrongs: string[]; pronoun: string }> = [
    { verb: 'être', pronoun: 'je', sentence: 'Aujourd’hui, je ... prêt pour la lecture.', correct: 'suis', wrongs: ['es', 'est', 'ai'] },
    { verb: 'être', pronoun: 'tu', sentence: 'Tu ... très rapide à la course.', correct: 'es', wrongs: ['est', 'as', 'suis'] },
    { verb: 'être', pronoun: 'il', sentence: 'Le renard ... caché sous un arbre.', correct: 'est', wrongs: ['es', 'a', 'sont'] },
    { verb: 'être', pronoun: 'nous', sentence: 'Nous ... dans le jardin de l’école.', correct: 'sommes', wrongs: ['êtes', 'sont', 'avons'] },
    { verb: 'être', pronoun: 'vous', sentence: 'Vous ... contents de votre dessin.', correct: 'êtes', wrongs: ['sommes', 'avez', 'sont'] },
    { verb: 'être', pronoun: 'ils', sentence: 'Les élèves ... assis sur le banc.', correct: 'sont', wrongs: ['ont', 'est', 'sommes'] },
    { verb: 'avoir', pronoun: 'je', sentence: 'J’... un crayon bien taillé.', correct: 'ai', wrongs: ['as', 'a', 'suis'] },
    { verb: 'avoir', pronoun: 'tu', sentence: 'Tu ... une belle gomme rouge.', correct: 'as', wrongs: ['a', 'es', 'avez'] },
    { verb: 'avoir', pronoun: 'elle', sentence: 'Lina ... un petit chat gris.', correct: 'a', wrongs: ['as', 'est', 'ont'] },
    { verb: 'avoir', pronoun: 'nous', sentence: 'Nous ... un cahier tout neuf.', correct: 'avons', wrongs: ['avez', 'sommes', 'ont'] },
    { verb: 'avoir', pronoun: 'vous', sentence: 'Vous ... de jolis feutres.', correct: 'avez', wrongs: ['avons', 'êtes', 'ont'] },
    { verb: 'avoir', pronoun: 'ils', sentence: 'Les oiseaux ... un nid dans l’arbre.', correct: 'ont', wrongs: ['sont', 'a', 'avons'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CE1',
    notionId: 'ce1_fr_etre_avoir_present',
    competenceCode: 'C2-CE1-FR-ETRAV',
    category: 'conjugaison_present_etre_avoir',
    type: 'multiple_choice',
    prompt: `Complète au présent (${pick.verb}) : « ${pick.sentence} »`,
    textToSpeak: `Complète au présent avec le verbe ${pick.verb} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.verb} au présent`,
    explanation: `Avec le pronom « ${pick.pronoun} », le verbe « ${pick.verb} » au présent s’écrit « ${pick.correct} ».`,
    foxTip: 'Repère bien le pronom sujet avant de choisir la forme du verbe au présent !',
    isProcedural: true,
  };
}

function generateCe1PresentEr(): Question {
  proceduralCounter++;
  const id = `proc_ce1_pres_er_${Date.now()}_${proceduralCounter}`;
  const verbs: Array<{ inf: string; stem: string; tail: string }> = [
    { inf: 'chanter', stem: 'chant', tail: 'une chanson.' },
    { inf: 'jouer', stem: 'jou', tail: 'dans la cour.' },
    { inf: 'parler', stem: 'parl', tail: 'à voix basse.' },
    { inf: 'regarder', stem: 'regard', tail: 'les nuages.' },
    { inf: 'dessiner', stem: 'dessin', tail: 'une maison.' },
    { inf: 'marcher', stem: 'march', tail: 'sur le sentier.' },
  ];
  const persons: Array<{ subj: string; end: string; wrongs: string[]; label: string }> = [
    { subj: 'Je', end: 'e', wrongs: ['es', 'ons', 'ent'], label: 'je' },
    { subj: 'Tu', end: 'es', wrongs: ['e', 'ez', 'ent'], label: 'tu' },
    { subj: 'Il', end: 'e', wrongs: ['es', 'ent', 'ez'], label: 'il' },
    { subj: 'Nous', end: 'ons', wrongs: ['ez', 'ent', 'e'], label: 'nous' },
    { subj: 'Vous', end: 'ez', wrongs: ['ons', 'es', 'ent'], label: 'vous' },
    { subj: 'Les enfants', end: 'ent', wrongs: ['e', 'es', 'ons'], label: 'ils/elles' },
  ];
  const v = verbs[randomInt(0, verbs.length - 1)];
  const p = persons[randomInt(0, persons.length - 1)];
  const correct = `${v.stem}${p.end}`;
  const wrongs = p.wrongs.map((w) => `${v.stem}${w}`);
  return {
    id,
    level: 'CE1',
    notionId: 'ce1_fr_present_er',
    competenceCode: 'C2-CE1-FR-CONJ',
    category: 'conjugaison_present_general',
    type: 'multiple_choice',
    prompt: `Conjugue au présent (${v.inf}) : « ${p.subj} ... ${v.tail} »`,
    textToSpeak: `Conjugue le verbe ${v.inf} au présent : ${p.subj} ... ${v.tail}`,
    options: buildUniqueFourOptions(correct, wrongs),
    correctAnswer: correct,
    ruleTitle: 'Le présent des verbes en -er',
    explanation: `Au présent, les verbes en -er prennent la terminaison -${p.end} avec « ${p.label} » : on écrit « ${correct} ».`,
    foxTip: 'Au présent en -er, repère le sujet et récite les terminaisons dans ta tête !',
    isProcedural: true,
  };
}

// ============================================================================
// PATRONS PROCÉDURAUX DÉDIÉS CE2 (Lot 4B-2)
// ============================================================================

function generateCe2Numeration10000(): Question {
  proceduralCounter++;
  const id = `proc_ce2_num10000_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 2);

  if (mode === 0) {
    const m = randomInt(1, 8);
    const c = randomInt(0, 9);
    const d = randomInt(0, 9);
    const u = randomInt(1, 9);
    const val = m * 1000 + c * 100 + d * 10 + u;
    const parts: string[] = [`${m} millier${m > 1 ? 's' : ''}`];
    if (c > 0) parts.push(`${c} centaine${c > 1 ? 's' : ''}`);
    if (d > 0) parts.push(`${d} dizaine${d > 1 ? 's' : ''}`);
    parts.push(`${u} unité${u > 1 ? 's' : ''}`);
    const prompt = `Quel nombre correspond à ${parts.join(' + ')} ?`;
    return {
      id,
      level: 'CE2',
      notionId: 'ce2_ma_numeration_10000',
      competenceCode: 'C2-CE2-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt,
      textToSpeak: prompt,
      options: buildUniqueFourOptions(String(val), [
        String(m * 1000 + d * 100 + c * 10 + u),
        String(m * 100 + c * 10 + u),
        String(val + 10),
        String(val + 100),
      ]),
      correctAnswer: String(val),
      ruleTitle: 'Décomposition jusqu’à 10 000',
      explanation: `${parts.join(' + ')} = ${val}. N’oublie pas de placer un 0 pour tout rang vide.`,
      foxTip: 'Place chaque chiffre dans le tableau Milliers | Centaines | Dizaines | Unités !',
      isProcedural: true,
    };
  }

  if (mode === 1) {
    const tensTotal = randomInt(12, 94);
    const u = randomInt(1, 9);
    const val = tensTotal * 10 + u;
    const prompt = `Combien de paquets de 10 billes peut-on remplir avec ${val} billes ?`;
    return {
      id,
      level: 'CE2',
      notionId: 'ce2_ma_numeration_10000',
      competenceCode: 'C2-CE2-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt,
      textToSpeak: prompt,
      options: buildUniqueFourOptions(String(tensTotal), [
        String(tensTotal % 10),
        String(tensTotal + 1),
        String(Math.max(1, tensTotal - 1)),
        String(val),
      ]),
      correctAnswer: String(tensTotal),
      ruleTitle: 'Nombre de dizaines dans un entier',
      explanation: `Dans ${val}, il y a ${tensTotal} dizaines complètes (car ${tensTotal} × 10 = ${tensTotal * 10}) et ${u} unités restantes.`,
      foxTip: 'Pour trouver le nombre total de paquets de 10, cache le chiffre des unités !',
      isProcedural: true,
    };
  }

  const start = randomInt(2, 18) * 25;
  const ans = start + 100;
  const prompt = `Suite logique : ${start} — ${start + 25} — ${start + 50} — ${start + 75} — ... Quel est le suivant ?`;
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_ma_numeration_10000',
    competenceCode: 'C2-CE2-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt,
    textToSpeak: `Quel nombre suit ${start + 75} en comptant de 25 en 25 ?`,
    options: buildUniqueFourOptions(String(ans), [String(ans + 25), String(ans - 5), String(ans + 10), String(ans + 50)]),
    correctAnswer: String(ans),
    ruleTitle: 'Compter de 25 en 25',
    explanation: `On ajoute 25 à chaque étape : ${start + 75} + 25 = ${ans}.`,
    foxTip: 'Observe l’écart régulier entre deux nombres voisins de la suite !',
    isProcedural: true,
  };
}

function generateCe2Comp100Quarts(): Question {
  proceduralCounter++;
  const id = `proc_ce2_comp100_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 2);

  if (mode === 0) {
    const a = randomInt(11, 89);
    const ans = 100 - a;
    const prompt = `Complément à 100 : ${a} + ? = 100`;
    return {
      id,
      level: 'CE2',
      notionId: 'ce2_ma_comp100_quarts',
      competenceCode: 'C2-CE2-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt,
      textToSpeak: `Combien faut-il ajouter à ${a} pour faire 100 ?`,
      options: buildUniqueFourOptions(String(ans), [String(ans + 10), String(Math.max(1, ans - 10)), String(ans + 1), String(Math.max(1, ans - 1))]),
      correctAnswer: String(ans),
      ruleTitle: 'Complément à 100',
      explanation: `${a} + ${ans} = 100 : on complète d’abord à la dizaine supérieure puis jusqu’à 100.`,
      foxTip: 'Vérifie que les unités font 10 et que les dizaines font 9 !',
      isProcedural: true,
    };
  }

  if (mode === 1) {
    const base = randomInt(24, 185);
    const isPlus = Math.random() > 0.45;
    const delta = Math.random() > 0.5 ? 9 : 19;
    const ans = isPlus ? base + delta : base - delta;
    const prompt = isPlus
      ? `Astuce +${delta} : ${base} + ${delta} = ?`
      : `Astuce -${delta} : ${base} - ${delta} = ?`;
    return {
      id,
      level: 'CE2',
      notionId: 'ce2_ma_comp100_quarts',
      competenceCode: 'C2-CE2-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt,
      textToSpeak: isPlus ? `${base} plus ${delta}` : `${base} moins ${delta}`,
      options: buildUniqueFourOptions(String(ans), [String(ans + 2), String(ans - 2), String(ans + 10), String(ans - 1)]),
      correctAnswer: String(ans),
      ruleTitle: isPlus ? `Ajouter ${delta}` : `Soustraire ${delta}`,
      explanation: isPlus
        ? `Pour ajouter ${delta}, ajoute ${delta + 1} puis enlève 1 : ${base} + ${delta} = ${ans}.`
        : `Pour soustraire ${delta}, enlève ${delta + 1} puis ajoute 1 : ${base} - ${delta} = ${ans}.`,
      foxTip: 'Passe par la dizaine entière juste au-dessus, puis ajuste de 1 !',
      isProcedural: true,
    };
  }

  const n = randomInt(13, 49) * 2;
  const ans = n / 2;
  const prompt = `Quelle est la moitié de ${n} ?`;
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_ma_comp100_quarts',
    competenceCode: 'C2-CE2-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt,
    textToSpeak: prompt,
    options: buildUniqueFourOptions(String(ans), [String(ans + 1), String(ans - 1), String(ans + 5), String(ans + 10)]),
    correctAnswer: String(ans),
    ruleTitle: 'Moitiés usuelles',
    explanation: `La moitié de ${n} est ${ans} car ${ans} + ${ans} = ${n}.`,
    foxTip: 'Décompose en dizaines et unités pour partager plus facilement en deux !',
    isProcedural: true,
  };
}

function generateCe2Tables69(): Question {
  proceduralCounter++;
  const id = `proc_ce2_tables_${Date.now()}_${proceduralCounter}`;
  const isDiv = Math.random() > 0.65;
  const a = randomInt(3, 9);
  const b = randomInt(4, 9);
  const prod = a * b;

  if (isDiv) {
    const prompt = `Calcule de tête : ${prod} ÷ ${a} = ?`;
    return {
      id,
      level: 'CE2',
      notionId: 'ce2_ma_tables_6_9',
      competenceCode: 'C2-CE2-MA-MULT',
      category: 'maths_multiplication',
      type: 'multiple_choice',
      prompt,
      textToSpeak: `${prod} divisé par ${a}`,
      options: buildUniqueFourOptions(String(b), [String(b + 1), String(Math.max(2, b - 1)), String(b + 2), String(a)]),
      correctAnswer: String(b),
      ruleTitle: `Division exacte par ${a}`,
      explanation: `${prod} ÷ ${a} = ${b} car ${a} × ${b} = ${prod}.`,
      foxTip: 'Cherche dans la table du diviseur quel nombre donne le dividende !',
      isProcedural: true,
    };
  }

  const prompt = `Combien font ${a} × ${b} ?`;
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_ma_tables_6_9',
    competenceCode: 'C2-CE2-MA-MULT',
    category: 'maths_multiplication',
    type: 'multiple_choice',
    prompt,
    textToSpeak: `Combien font ${a} fois ${b} ?`,
    options: buildUniqueFourOptions(String(prod), [String(prod + a), String(Math.max(4, prod - a)), String(prod + b), String(prod + 2)]),
    correctAnswer: String(prod),
    ruleTitle: `Table de multiplication de ${a}`,
    explanation: `${a} × ${b} = ${prod}.`,
    foxTip: 'Tu peux inverser les deux nombres ou partir d’un résultat voisin que tu connais !',
    isProcedural: true,
  };
}

function generateCe2HeureDurees(): Question {
  proceduralCounter++;
  const id = `proc_ce2_heure_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);

  if (mode === 0) {
    const startH = randomInt(8, 17);
    const startM = [0, 10, 15, 20, 30, 45][randomInt(0, 5)];
    const addM = [15, 20, 25, 30, 45][randomInt(0, 4)];
    const totalM = startH * 60 + startM + addM;
    const endH = Math.floor(totalM / 60);
    const endM = totalM % 60;
    const fmt = (h: number, m: number) => `${h} h ${String(m).padStart(2, '0')}`;
    const ans = fmt(endH, endM);
    const prompt = `Une séance commence à ${fmt(startH, startM)} et dure ${addM} minutes. À quelle heure se termine-t-elle ?`;
    return {
      id,
      level: 'CE2',
      notionId: 'ce2_ma_heure_durees',
      competenceCode: 'C2-CE2-MA-HEUR',
      category: 'maths_heure',
      type: 'multiple_choice',
      prompt,
      textToSpeak: prompt,
      options: buildUniqueFourOptions(ans, [
        fmt(endH, (endM + 15) % 60),
        fmt(endH + 1, endM),
        fmt(startH, (startM + addM) % 60),
        fmt(endH, (endM + 30) % 60),
      ]),
      correctAnswer: ans,
      ruleTitle: 'Calculer une heure de fin',
      explanation: `En ajoutant ${addM} minutes à ${fmt(startH, startM)} (avec 60 min = 1 h), on arrive à ${ans}.`,
      foxTip: 'Rappelle-toi que 60 minutes font 1 heure entière !',
      isProcedural: true,
    };
  }

  const h = randomInt(1, 3);
  const m = [10, 15, 20, 25, 35, 40, 45][randomInt(0, 6)];
  const ans = `${h * 60 + m} min`;
  const prompt = `Convertis en minutes : ${h} h ${m} min = ?`;
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_ma_heure_durees',
    competenceCode: 'C2-CE2-MA-HEUR',
    category: 'maths_heure',
    type: 'multiple_choice',
    prompt,
    textToSpeak: `Combien de minutes font ${h} heures et ${m} minutes ?`,
    options: buildUniqueFourOptions(ans, [
      `${h * 100 + m} min`,
      `${h * 60 + m + 10} min`,
      `${Math.max(10, h * 60 + m - 10)} min`,
      `${h * 60} min`,
    ]),
    correctAnswer: ans,
    ruleTitle: 'Convertir heures et minutes',
    explanation: `1 heure vaut 60 minutes : ${h} × 60 + ${m} = ${h * 60 + m} min.`,
    foxTip: 'Multiplie le nombre d’heures par 60 puis ajoute les minutes !',
    isProcedural: true,
  };
}

function generateCe2EtreAvoirPresent(): Question {
  proceduralCounter++;
  const id = `proc_ce2_etrav_pres_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ verb: 'être' | 'avoir'; pronoun: string; sentence: string; correct: string; wrongs: string[] }> = [
    { verb: 'être', pronoun: 'ils', sentence: 'Les coureurs ... prêts sur la ligne.', correct: 'sont', wrongs: ['ont', 'est', 'sommes'] },
    { verb: 'être', pronoun: 'vous', sentence: 'Vous ... très attentifs en classe.', correct: 'êtes', wrongs: ['sommes', 'avez', 'sont'] },
    { verb: 'être', pronoun: 'nous', sentence: 'Mon ami et moi ... dans la même équipe.', correct: 'sommes', wrongs: ['êtes', 'avons', 'sont'] },
    { verb: 'être', pronoun: 'tu', sentence: 'Tu ... toujours de bonne humeur.', correct: 'es', wrongs: ['est', 'as', 'suis'] },
    { verb: 'avoir', pronoun: 'nous', sentence: 'Ma sœur et moi ... un nouveau puzzle.', correct: 'avons', wrongs: ['avez', 'sommes', 'ont'] },
    { verb: 'avoir', pronoun: 'ils', sentence: 'Mes voisins ... un grand potager.', correct: 'ont', wrongs: ['sont', 'a', 'avons'] },
    { verb: 'avoir', pronoun: 'vous', sentence: 'Vous ... de très beaux cahiers.', correct: 'avez', wrongs: ['avons', 'êtes', 'ont'] },
    { verb: 'avoir', pronoun: 'tu', sentence: 'Tu ... une excellente idée.', correct: 'as', wrongs: ['a', 'es', 'ai'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_fr_etre_avoir_present',
    competenceCode: 'C2-CE2-FR-ETRAV',
    category: 'conjugaison_present_etre_avoir',
    type: 'multiple_choice',
    prompt: `Complète au présent (${pick.verb}) : « ${pick.sentence} »`,
    textToSpeak: `Complète au présent avec ${pick.verb} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.verb} au présent`,
    explanation: `Avec « ${pick.pronoun} », le verbe « ${pick.verb} » au présent s’écrit « ${pick.correct} ».`,
    foxTip: 'Remplace le groupe sujet par un pronom personnel pour choisir la forme exacte !',
    isProcedural: true,
  };
}

function generateCe2EtreAvoirFuturImp(): Question {
  proceduralCounter++;
  const id = `proc_ce2_etrav_fi_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ verb: 'être' | 'avoir'; tense: 'futur' | 'imparfait'; sentence: string; correct: string; wrongs: string[]; cat: 'conjugaison_present_etre_avoir' | 'conjugaison_imparfait' }> = [
    { verb: 'être', tense: 'futur', cat: 'conjugaison_present_etre_avoir', sentence: 'Demain, je ... au stade dès 9 heures.', correct: 'serai', wrongs: ['serais', 'suis', 'étais'] },
    { verb: 'être', tense: 'futur', cat: 'conjugaison_present_etre_avoir', sentence: 'Bientôt, nous ... en vacances.', correct: 'serons', wrongs: ['sommes', 'étions', 'seront'] },
    { verb: 'avoir', tense: 'futur', cat: 'conjugaison_present_etre_avoir', sentence: 'L’an prochain, tu ... un nouveau vélo.', correct: 'auras', wrongs: ['as', 'avais', 'aura'] },
    { verb: 'avoir', tense: 'futur', cat: 'conjugaison_present_etre_avoir', sentence: 'La semaine prochaine, ils ... une sortie.', correct: 'auront', wrongs: ['ont', 'avaient', 'aurons'] },
    { verb: 'être', tense: 'imparfait', cat: 'conjugaison_imparfait', sentence: 'Autrefois, les chevaliers ... très braves.', correct: 'étaient', wrongs: ['sont', 'seront', 'était'] },
    { verb: 'être', tense: 'imparfait', cat: 'conjugaison_imparfait', sentence: 'Hier, vous ... en avance au gymnase.', correct: 'étiez', wrongs: ['êtes', 'serez', 'étions'] },
    { verb: 'avoir', tense: 'imparfait', cat: 'conjugaison_imparfait', sentence: 'L’hiver dernier, nous ... beaucoup de neige.', correct: 'avions', wrongs: ['avons', 'aurons', 'aviez'] },
    { verb: 'avoir', tense: 'imparfait', cat: 'conjugaison_imparfait', sentence: 'Enfant, elle ... un petit lapin gris.', correct: 'avait', wrongs: ['a', 'aura', 'avaient'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_fr_etre_avoir_futur_imp',
    competenceCode: pick.tense === 'imparfait' ? 'C2-CE2-FR-IMP' : 'C2-CE2-FR-ETRAV',
    category: pick.cat,
    type: 'multiple_choice',
    prompt: `Complète à ${pick.tense === 'futur' ? 'l’indicatif futur' : 'l’imparfait'} (${pick.verb}) : « ${pick.sentence} »`,
    textToSpeak: `Complète avec ${pick.verb} au ${pick.tense} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.verb} au ${pick.tense}`,
    explanation: `Au ${pick.tense}, le verbe « ${pick.verb} » se conjugue ici « ${pick.correct} ».`,
    foxTip: 'Identifie bien le radical du temps demandé (futur ou imparfait) puis accorde avec le sujet !',
    isProcedural: true,
  };
}

function generateCe2Present(): Question {
  proceduralCounter++;
  const id = `proc_ce2_pres_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'finir', sentence: 'Les élèves ... leur exercice.', correct: 'finissent', wrongs: ['finient', 'finit', 'finissons'] },
    { inf: 'grandir', sentence: 'Tu ... très vite cette année.', correct: 'grandis', wrongs: ['grandit', 'grandie', 'grandissez'] },
    { inf: 'dire', sentence: 'Vous ... bonjour au gardien.', correct: 'dites', wrongs: ['disez', 'disent', 'disons'] },
    { inf: 'faire', sentence: 'Vous ... un très beau dessin.', correct: 'faites', wrongs: ['faisez', 'font', 'faisons'] },
    { inf: 'prendre', sentence: 'Ils ... le bus de 8 heures.', correct: 'prennent', wrongs: ['prendent', 'prenons', 'prend'] },
    { inf: 'pouvoir', sentence: 'Nous ... résoudre cette énigme.', correct: 'pouvons', wrongs: ['pouvez', 'peuvent', 'peux'] },
    { inf: 'aller', sentence: 'Les enfants ... à la bibliothèque.', correct: 'vont', wrongs: ['allent', 'allez', 'va'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_fr_present',
    competenceCode: 'C2-CE2-FR-CONJ',
    category: 'conjugaison_present_general',
    type: 'multiple_choice',
    prompt: `Conjugue au présent (${pick.inf}) : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} au présent : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Présent du verbe ${pick.inf}`,
    explanation: `Au présent de l’indicatif, la forme correcte du verbe « ${pick.inf} » est « ${pick.correct} ».`,
    foxTip: 'Vérifie le groupe du verbe et accorde soigneusement avec le pronom sujet !',
    isProcedural: true,
  };
}

function generateCe2Futur(): Question {
  proceduralCounter++;
  const id = `proc_ce2_futur_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'chanter', sentence: 'Demain, je ... devant la classe.', correct: 'chanterai', wrongs: ['chanterais', 'chante', 'chantera'] },
    { inf: 'jouer', sentence: 'Dimanche, nous ... au parc.', correct: 'jouerons', wrongs: ['jouons', 'jouions', 'joueront'] },
    { inf: 'finir', sentence: 'Tu ... ton livre ce soir.', correct: 'finiras', wrongs: ['finira', 'finis', 'finirai'] },
    { inf: 'venir', sentence: 'Cet été, mes cousins ... nous voir.', correct: 'viendront', wrongs: ['viendrons', 'viennent', 'venaient'] },
    { inf: 'faire', sentence: 'Demain, vous ... une expérience.', correct: 'ferez', wrongs: ['faites', 'faisiez', 'ferons'] },
    { inf: 'aller', sentence: 'Lundi prochain, elle ... à la piscine.', correct: 'ira', wrongs: ['iras', 'va', 'allait'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_fr_futur',
    competenceCode: 'C2-CE2-FR-CONJ',
    category: 'conjugaison_present_general',
    type: 'multiple_choice',
    prompt: `Conjugue au futur (${pick.inf}) : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} au futur : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Futur simple du verbe ${pick.inf}`,
    explanation: `Au futur simple, on entend toujours la lettre R avant la terminaison : ici « ${pick.correct} ».`,
    foxTip: 'Au futur simple, repère le R du radical et choisis la terminaison correspondant au sujet !',
    isProcedural: true,
  };
}

function generateCe2Imparfait(): Question {
  proceduralCounter++;
  const id = `proc_ce2_imp_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'manger', sentence: 'Autrefois, les voyageurs ... près du feu.', correct: 'mangeaient', wrongs: ['mangaient', 'mangeait', 'mangent'] },
    { inf: 'nager', sentence: 'L’été dernier, je ... dans la mer.', correct: 'nageais', wrongs: ['nagais', 'nageait', 'nage'] },
    { inf: 'protéger', sentence: 'Les remparts ... le village.', correct: 'protégeaient', wrongs: ['protégaient', 'protégeait', 'protègent'] },
    { inf: 'prendre', sentence: 'Chaque matin, nous ... le sentier.', correct: 'prenions', wrongs: ['prenons', 'preniez', 'prenaient'] },
    { inf: 'souffler', sentence: 'Hier soir, le vent ... très fort.', correct: 'soufflait', wrongs: ['soufflais', 'soufflaient', 'souffle'] },
    { inf: 'regarder', sentence: 'Vous ... les étoiles depuis le jardin.', correct: 'regardiez', wrongs: ['regardez', 'regardions', 'regardaient'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CE2',
    notionId: 'ce2_fr_imparfait',
    competenceCode: 'C2-CE2-FR-IMP',
    category: 'conjugaison_imparfait',
    type: 'multiple_choice',
    prompt: `Conjugue à l’imparfait (${pick.inf}) : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} à l’imparfait : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Imparfait du verbe ${pick.inf}`,
    explanation: `À l’imparfait, on utilise les terminaisons -ais, -ais, -ait, -ions, -iez, -aient (et on garde le « e » après g devant a) : « ${pick.correct} ».`,
    foxTip: 'Vérifie la terminaison de l’imparfait avec le sujet, et pense à la règle spéciale des verbes en -ger !',
    isProcedural: true,
  };
}

/**
 * Patrons procéduraux dédiés par micro-notion CM1 (Lot 4C-1).
 * 100 % verrouillés sur leur `notionId` et strictement anti-spoiler sur `foxTip`.
 */
function generateCm1TablesMult(): Question {
  proceduralCounter++;
  const id = `proc_cm1_mult_${Date.now()}_${proceduralCounter}`;
  const a = randomInt(3, 9);
  const b = randomInt(4, 9);
  const prod = a * b;
  const missingMode = randomInt(0, 1) === 1;
  if (missingMode) {
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_mult',
      competenceCode: 'C3-CM1-MA-MULT',
      category: 'maths_multiplication',
      type: 'multiple_choice',
      prompt: `Trouve le facteur manquant : ${a} × ? = ${prod}`,
      textToSpeak: `Trouve le nombre manquant : ${a} fois combien égale ${prod} ?`,
      options: buildUniqueFourOptions(String(b), [String(b + 1), String(Math.max(2, b - 1)), String(b + 2)]),
      correctAnswer: String(b),
      ruleTitle: 'Multiplication à trou et tables',
      explanation: `Dans la table de ${a}, ${a} × ${b} = ${prod}. Le facteur manquant est donc ${b}.`,
      foxTip: 'Cherche dans la table du premier facteur quel nombre permet d’atteindre exactement le produit !',
      isProcedural: true,
    };
  }
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_ma_mult',
    competenceCode: 'C3-CM1-MA-MULT',
    category: 'maths_multiplication',
    type: 'multiple_choice',
    prompt: `Calcule rapidement : ${a} × ${b} = ?`,
    textToSpeak: `Combien font ${a} fois ${b} ?`,
    options: buildUniqueFourOptions(String(prod), [String(prod + a), String(Math.max(6, prod - b)), String(prod + 2)]),
    correctAnswer: String(prod),
    ruleTitle: `Table de multiplication (× ${a})`,
    explanation: `${a} × ${b} = ${prod} (et ${b} × ${a} = ${prod} par commutativité).`,
    foxTip: 'Appuie-toi sur un repère facile comme × 5 ou × 10 pour retrouver le produit sans hésiter !',
    isProcedural: true,
  };
}

function generateCm1GrandsNombresCalc(): Question {
  proceduralCounter++;
  const id = `proc_cm1_calc_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 2);
  if (mode === 0) {
    const a = randomInt(2, 9) * 10;
    const b = randomInt(2, 8) * 10;
    const ans = a * b;
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_calc',
      competenceCode: 'C3-CM1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Calcule de tête : ${a} × ${b} = ?`,
      textToSpeak: `Calcule de tête ${a} fois ${b}.`,
      options: buildUniqueFourOptions(String(ans), [String(ans / 10), String(ans + 100), String(ans * 10)]),
      correctAnswer: String(ans),
      ruleTitle: 'Produit de deux dizaines entières',
      explanation: `On multiplie d’abord ${a / 10} × ${b / 10} = ${(a / 10) * (b / 10)}, puis on ajoute les deux zéros : ${ans}.`,
      foxTip: 'Multiplie d’abord les chiffres sans les zéros, puis compte bien les deux zéros à ajouter !',
      isProcedural: true,
    };
  }
  if (mode === 1) {
    const n = randomInt(12, 89);
    const ans = n * 100;
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_calc',
      competenceCode: 'C3-CM1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Calcule de tête : ${n} × 100 = ?`,
      textToSpeak: `Calcule de tête ${n} fois cent.`,
      options: buildUniqueFourOptions(String(ans), [String(n * 10), String(n * 1000), String(ans + 100)]),
      correctAnswer: String(ans),
      ruleTitle: 'Multiplier un entier par 100',
      explanation: `Multiplier un nombre entier par 100 décale ses chiffres de deux rangs vers la gauche : ${n} × 100 = ${ans}.`,
      foxTip: 'Multiplier un entier par 100 revient à décaler chaque chiffre de deux rangs vers la gauche !',
      isProcedural: true,
    };
  }
  const base = randomInt(14, 95);
  const big = base * 100;
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_ma_calc',
    competenceCode: 'C3-CM1-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Calcule de tête : ${big} ÷ 10 = ?`,
    textToSpeak: `Calcule de tête ${big} divisé par dix.`,
    options: buildUniqueFourOptions(String(base * 10), [String(base), String(big), String(base * 10 + 10)]),
    correctAnswer: String(base * 10),
    ruleTitle: 'Diviser un nombre rond par 10',
    explanation: `Diviser un entier terminé par des zéros par 10 retire un zéro à droite : ${big} ÷ 10 = ${base * 10}.`,
    foxTip: 'Pour diviser un nombre rond par 10, décale tous les chiffres d’un seul rang vers la droite !',
    isProcedural: true,
  };
}

function generateCm1CalculMental(): Question {
  proceduralCounter++;
  const id = `proc_cm1_cm_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 2);
  if (mode === 0) {
    const step = randomInt(12, 88) * 10;
    const ans = 1000 - step;
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_calcul_mental',
      competenceCode: 'C3-CM1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Complément à 1 000 : ${step} + ? = 1 000`,
      textToSpeak: `Complément à mille : ${step} plus combien égale mille ?`,
      options: buildUniqueFourOptions(String(ans), [String(ans + 100), String(Math.max(10, ans - 100)), String(ans + 10)]),
      correctAnswer: String(ans),
      ruleTitle: 'Compléments à 1 000',
      explanation: `De ${step} à ${Math.ceil(step / 100) * 100}, on ajoute ${Math.ceil(step / 100) * 100 - step}, puis on complète jusqu’à 1 000 : total ${ans}.`,
      foxTip: 'Va d’abord jusqu’à la centaine suivante, puis complète jusqu’à mille sans oublier la retenue !',
      isProcedural: true,
    };
  }
  if (mode === 1) {
    const n = randomInt(12, 38) * 2;
    const ans = n * 5;
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_calcul_mental',
      competenceCode: 'C3-CM1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Astuce × 5 : combien font ${n} × 5 ?`,
      textToSpeak: `Combien font ${n} fois 5 ?`,
      options: buildUniqueFourOptions(String(ans), [String(ans + 10), String(ans - 10), String(ans + 5)]),
      correctAnswer: String(ans),
      ruleTitle: 'Multiplier par 5 (moitié puis × 10)',
      explanation: `La moitié de ${n} vaut ${n / 2}, puis × 10 donne ${ans}.`,
      foxTip: 'Prends d’abord la moitié du nombre pair, puis multiplie ce résultat par dix !',
      isProcedural: true,
    };
  }
  const n = randomInt(125, 685);
  const ans = n + 99;
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_ma_calcul_mental',
    competenceCode: 'C3-CM1-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Calcule de tête : ${n} + 99 = ?`,
    textToSpeak: `Calcule de tête ${n} plus 99.`,
    options: buildUniqueFourOptions(String(ans), [String(ans + 1), String(ans + 2), String(ans - 10)]),
    correctAnswer: String(ans),
    ruleTitle: 'Ajouter 99 (+ 100 puis − 1)',
    explanation: `Pour ajouter 99, on ajoute 100 (${n + 100}) puis on enlève 1 : ${ans}.`,
    foxTip: 'Ajoute d’abord une centaine entière, puis recule d’une unité !',
    isProcedural: true,
  };
}

function generateCm1DivisionOps(): Question {
  proceduralCounter++;
  const id = `proc_cm1_div_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const diviseur = randomInt(4, 9);
    const quotient = randomInt(3, 8);
    const reste = randomInt(1, diviseur - 1);
    const dividende = diviseur * quotient + reste;
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_division_ops',
      competenceCode: 'C3-CM1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Division avec reste : dans ${dividende} divisé par ${diviseur}, quel est le reste ?`,
      textToSpeak: `Dans ${dividende} divisé par ${diviseur}, quel est le reste ?`,
      options: buildUniqueFourOptions(String(reste), [
        String(quotient),
        String((reste + 1) % diviseur || diviseur - 1),
        String(Math.max(0, reste - 1)),
      ]),
      correctAnswer: String(reste),
      ruleTitle: 'Division euclidienne (quotient et reste)',
      explanation: `${diviseur} × ${quotient} = ${diviseur * quotient}, et ${dividende} − ${diviseur * quotient} = ${reste} (strictement inférieur à ${diviseur}).`,
      foxTip: 'Cherche le plus grand multiple du diviseur juste en dessous, puis calcule ce qui reste !',
      isProcedural: true,
    };
  }
  const a = randomInt(4, 8);
  const b = randomInt(3, 7);
  const c = randomInt(5, 25);
  const ans = c + a * b;
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_ma_division_ops',
    competenceCode: 'C3-CM1-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Priorités opératoires : calcule ${c} + ${a} × ${b} = ?`,
    textToSpeak: `Calcule ${c} plus ${a} fois ${b}.`,
    options: buildUniqueFourOptions(String(ans), [String((c + a) * b), String(ans + a), String(Math.max(1, ans - b))]),
    correctAnswer: String(ans),
    ruleTitle: 'Priorité de la multiplication',
    explanation: `La multiplication est prioritaire : ${a} × ${b} = ${a * b}, puis ${c} + ${a * b} = ${ans}.`,
    foxTip: 'Effectue toujours la multiplication en premier avant d’additionner !',
    isProcedural: true,
  };
}

function generateCm1FracDec(): Question {
  proceduralCounter++;
  const id = `proc_cm1_frac_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const unit = randomInt(3, 12);
    const total = unit * 4;
    const ans = unit * 3;
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_frac_dec',
      competenceCode: 'C3-CM1-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Fraction d’une quantité : combien valent les 3/4 de ${total} billes ?`,
      textToSpeak: `Combien valent les trois quarts de ${total} billes ?`,
      options: buildUniqueFourOptions(String(ans), [String(unit), String(unit * 2), String(ans + 4)]),
      correctAnswer: String(ans),
      ruleTitle: 'Prendre une fraction d’une quantité',
      explanation: `Un quart de ${total} vaut ${total} ÷ 4 = ${unit}. Trois quarts valent donc 3 × ${unit} = ${ans}.`,
      foxTip: 'Divise d’abord la quantité par le dénominateur (en bas), puis multiplie par le numérateur (en haut) !',
      isProcedural: true,
    };
  }
  const ent = randomInt(2, 9);
  const d1 = randomInt(4, 9);
  const d2a = randomInt(1, d1 - 1);
  const d2b = randomInt(5, 9);
  const bigStr = `${ent},${d1}`;
  const smallStr = `${ent},${d2a}${d2b}`;
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_ma_frac_dec',
    competenceCode: 'C3-CM1-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Quel nombre décimal est le plus grand entre ${bigStr} et ${smallStr} ?`,
    textToSpeak: `Quel nombre décimal est le plus grand entre ${bigStr} et ${smallStr} ?`,
    options: buildUniqueFourOptions(bigStr, [smallStr, 'Ils sont égaux', `${ent},0${d1}`]),
    correctAnswer: bigStr,
    ruleTitle: 'Comparer deux nombres décimaux',
    explanation: `Les parties entières sont égales (${ent}), on compare alors le chiffre des dixièmes : ${bigStr}0 > ${smallStr}.`,
    foxTip: 'Compare chiffre après chiffre en commençant par les dixièmes juste après la virgule !',
    isProcedural: true,
  };
}

function generateCm1MesuresConv(): Question {
  proceduralCounter++;
  const id = `proc_cm1_mes_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 2);
  if (mode === 0) {
    const km = randomInt(2, 8);
    const m = randomInt(1, 9) * 10;
    const ans = km * 1000 + m;
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_mes',
      competenceCode: 'C3-CM1-MA-MES',
      category: 'maths_grandeurs_mesures',
      type: 'multiple_choice',
      prompt: `Convertis en mètres : ${km} km ${m} m = ? m`,
      textToSpeak: `Convertis ${km} kilomètres ${m} mètres en mètres.`,
      options: buildUniqueFourOptions(`${ans} m`, [`${km * 100 + m} m`, `${km * 1000 + m * 10} m`, `${ans + 100} m`]),
      correctAnswer: `${ans} m`,
      ruleTitle: 'Conversions km et m avec zéro intercalaire',
      explanation: `${km} km = ${km * 1000} m ; en ajoutant ${m} m, on obtient ${ans} m (attention au 0 des centaines !).`,
      foxTip: 'Place un seul chiffre par colonne dans le tableau des longueurs sans oublier le zéro des centaines !',
      isProcedural: true,
    };
  }
  if (mode === 1) {
    const cl = randomInt(12, 75);
    const ml = cl * 10;
    return {
      id,
      level: 'CM1',
      notionId: 'cm1_ma_mes',
      competenceCode: 'C3-CM1-MA-MES',
      category: 'maths_grandeurs_mesures',
      type: 'multiple_choice',
      prompt: `Convertis en millilitres : ${cl} cL = ? mL`,
      textToSpeak: `Convertis ${cl} centilitres en millilitres.`,
      options: buildUniqueFourOptions(`${ml} mL`, [`${cl * 100} mL`, `${cl} mL`, `${ml + 10} mL`]),
      correctAnswer: `${ml} mL`,
      ruleTitle: 'Convertir des centilitres en millilitres',
      explanation: `1 cL vaut 10 mL, donc ${cl} cL = ${ml} mL.`,
      foxTip: 'Dans le tableau des contenances, la colonne des millilitres se trouve juste à droite des centilitres !',
      isProcedural: true,
    };
  }
  const hm = randomInt(2, 9);
  const dam = randomInt(1, 8);
  const ans = hm * 100 + dam * 10;
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_ma_mes',
    competenceCode: 'C3-CM1-MA-MES',
    category: 'maths_grandeurs_mesures',
    type: 'multiple_choice',
    prompt: `Convertis en mètres : ${hm} hm ${dam} dam = ? m`,
    textToSpeak: `Convertis ${hm} hectomètres ${dam} décamètres en mètres.`,
    options: buildUniqueFourOptions(`${ans} m`, [`${hm * 10 + dam} m`, `${ans * 10} m`, `${hm * 100 + dam} m`]),
    correctAnswer: `${ans} m`,
    ruleTitle: 'Convertir hectomètres et décamètres en mètres',
    explanation: `${hm} hm = ${hm * 100} m et ${dam} dam = ${dam * 10} m, soit ${ans} m au total.`,
    foxTip: 'Un hectomètre vaut 100 mètres et un décamètre vaut 10 mètres : additionne bien les deux !',
    isProcedural: true,
  };
}

function generateCm1Heure(): Question {
  proceduralCounter++;
  const id = `proc_cm1_heur_${Date.now()}_${proceduralCounter}`;
  const startH = randomInt(8, 17);
  const startM = [35, 40, 45, 50][randomInt(0, 3)];
  const addM = [25, 30, 35, 40, 45][randomInt(0, 4)];
  const totalM = startH * 60 + startM + addM;
  const endH = Math.floor(totalM / 60);
  const endM = totalM % 60;
  const fmt = (h: number, m: number) => `${h} h ${String(m).padStart(2, '0')}`;
  const correct = fmt(endH, endM);
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_ma_heur',
    competenceCode: 'C3-CM1-MA-HEUR',
    category: 'maths_heure',
    type: 'multiple_choice',
    prompt: `Un bus part à ${fmt(startH, startM)} et le trajet dure ${addM} minutes. À quelle heure arrive-t-il ?`,
    textToSpeak: `Un bus part à ${startH} heures ${startM} et roule ${addM} minutes. À quelle heure arrive-t-il ?`,
    options: buildUniqueFourOptions(correct, [
      fmt(endH, (endM + 10) % 60),
      fmt(startH, Math.min(55, (startM + addM) % 60)),
      fmt(endH + 1, endM),
    ]),
    correctAnswer: correct,
    ruleTitle: 'Franchir l’heure entière (60 min)',
    explanation: `On complète d’abord à ${startH + 1} h 00 (+ ${60 - startM} min), puis on ajoute les ${addM - (60 - startM)} min restantes : ${correct}.`,
    foxTip: 'Complète d’abord jusqu’à l’heure pile (60 minutes par heure), puis ajoute les minutes qui restent !',
    isProcedural: true,
  };
}

function generateCm1EtreAvoirPresent(): Question {
  proceduralCounter++;
  const id = `proc_cm1_etrav_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ verb: string; sentence: string; correct: string; wrongs: string[] }> = [
    { verb: 'être', sentence: 'Toi et ton cousin ... très attentifs.', correct: 'êtes', wrongs: ['sommes', 'sont', 'es'] },
    { verb: 'avoir', sentence: 'Les randonneurs ... soif après la montée.', correct: 'ont', wrongs: ['sont', 'avez', 'a'] },
    { verb: 'être', sentence: 'Mon frère et moi ... prêts pour le départ.', correct: 'sommes', wrongs: ['êtes', 'sont', 'avons'] },
    { verb: 'avoir', sentence: 'Tu ... encore le temps de relire ta copie.', correct: 'as', wrongs: ['a', 'es', 'avez'] },
    { verb: 'être', sentence: 'Ces anciens livres ... très précieux.', correct: 'sont', wrongs: ['ont', 'est', 'êtes'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_fr_etrav',
    competenceCode: 'C3-CM1-FR-ETRAV',
    category: 'conjugaison_present_etre_avoir',
    type: 'multiple_choice',
    prompt: `Complète au présent (${pick.verb}) : « ${pick.sentence} »`,
    textToSpeak: `Complète au présent avec ${pick.verb} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.verb} au présent`,
    explanation: `Au présent de l’indicatif, le verbe « ${pick.verb} » s’accorde ici avec son sujet : « ${pick.correct} ».`,
    foxTip: 'Remplace d’abord tout le groupe sujet par un pronom personnel (je, tu, nous, vous, ils) !',
    isProcedural: true,
  };
}

function generateCm1EtreAvoirTemps(): Question {
  proceduralCounter++;
  const id = `proc_cm1_etrav_t_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ verb: string; tense: string; sentence: string; correct: string; wrongs: string[] }> = [
    { verb: 'être', tense: 'futur simple', sentence: 'Demain, vous ... les premiers arrivés.', correct: 'serez', wrongs: ['êtes', 'étiez', 'serons'] },
    { verb: 'avoir', tense: 'futur simple', sentence: 'Bientôt, les élèves ... de nouveaux manuels.', correct: 'auront', wrongs: ['ont', 'avaient', 'aurons'] },
    { verb: 'être', tense: 'imparfait', sentence: 'Autrefois, nous ... souvent au bord de la rivière.', correct: 'étions', wrongs: ['sommes', 'serons', 'étiez'] },
    { verb: 'avoir', tense: 'passé composé', sentence: 'Hier, j’... une très bonne surprise.', correct: 'ai eu', wrongs: ['suis eu', 'avais eu', 'ai été'] },
    { verb: 'être', tense: 'passé composé', sentence: 'Lundi dernier, nous ... ravis de cette visite.', correct: 'avons été', wrongs: ['sommes été', 'avons eu', 'étions'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_fr_etrav_temps',
    competenceCode: 'C3-CM1-FR-ETRAV',
    category: 'conjugaison_present_etre_avoir',
    type: 'multiple_choice',
    prompt: `Conjugue « ${pick.verb} » au ${pick.tense} : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.verb} au ${pick.tense} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.verb} au ${pick.tense}`,
    explanation: `Au ${pick.tense}, le verbe « ${pick.verb} » se conjugue ici « ${pick.correct} ».`,
    foxTip: 'Choisis le bon radical du temps demandé (ser-/aur- au futur, ét-/av- à l’imparfait, auxiliaire avoir au passé composé) !',
    isProcedural: true,
  };
}

function generateCm1PresentFutur(): Question {
  proceduralCounter++;
  const id = `proc_cm1_conj_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; tense: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'manger', tense: 'présent', sentence: 'Nous ... des fruits frais à la cantine.', correct: 'mangeons', wrongs: ['mangons', 'mangions', 'mangez'] },
    { inf: 'avancer', tense: 'présent', sentence: 'Nous ... doucement sur le sentier glacé.', correct: 'avançons', wrongs: ['avancons', 'avancions', 'avancez'] },
    { inf: 'dire', tense: 'présent', sentence: 'Vous ... toujours merci au chauffeur.', correct: 'dites', wrongs: ['disez', 'disent', 'disons'] },
    { inf: 'finir', tense: 'présent', sentence: 'Les architectes ... les plans du pont.', correct: 'finissent', wrongs: ['finient', 'finissons', 'finit'] },
    { inf: 'prendre', tense: 'futur simple', sentence: 'Demain, tu ... le train de huit heures.', correct: 'prendras', wrongs: ['prendra', 'prends', 'prendrai'] },
    { inf: 'pouvoir', tense: 'futur simple', sentence: 'Bientôt, nous ... observer les étoiles.', correct: 'pourrons', wrongs: ['pouvons', 'pourront', 'pourriez'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_fr_conj',
    competenceCode: 'C3-CM1-FR-CONJ',
    category: 'conjugaison_present_general',
    type: 'multiple_choice',
    prompt: `Conjugue « ${pick.inf} » au ${pick.tense} : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} au ${pick.tense} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.inf} au ${pick.tense}`,
    explanation: `Au ${pick.tense}, la forme correcte du verbe « ${pick.inf} » est « ${pick.correct} ».`,
    foxTip: 'Vérifie le groupe du verbe, la lettre spéciale (-geons/-çons) et la terminaison du sujet !',
    isProcedural: true,
  };
}

function generateCm1Passe(): Question {
  proceduralCounter++;
  const id = `proc_cm1_passe_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; tense: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'arriver', tense: 'passé composé', sentence: 'Hier, les randonneuses ... avant la nuit.', correct: 'sont arrivées', wrongs: ['sont arrivé', 'ont arrivées', 'sont arrivés'] },
    { inf: 'tomber', tense: 'passé composé', sentence: 'Cette nuit, les feuilles ... dans le parc.', correct: 'sont tombées', wrongs: ['sont tombé', 'ont tombées', 'sont tombés'] },
    { inf: 'voyager', tense: 'passé composé', sentence: 'L’été dernier, mes sœurs ... en Bretagne.', correct: 'ont voyagé', wrongs: ['ont voyagées', 'sont voyagées', 'ont voyagés'] },
    { inf: 'découvrir', tense: 'passé simple', sentence: 'Soudain, l’explorateur ... une grotte secrète.', correct: 'découvrit', wrongs: ['découvra', 'découvrait', 'découvrirent'] },
    { inf: 'traverser', tense: 'passé simple', sentence: 'Tout à coup, les cavaliers ... le pont.', correct: 'traversèrent', wrongs: ['traversa', 'traversaient', 'traversent'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_fr_conj_passe',
    competenceCode: 'C3-CM1-FR-CONJ',
    category: 'conjugaison_present_general',
    type: 'multiple_choice',
    prompt: `Conjugue « ${pick.inf} » au ${pick.tense} : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} au ${pick.tense} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.inf} au ${pick.tense}`,
    explanation: `Au ${pick.tense}, on écrit « ${pick.correct} » (avec être le participe s’accorde avec le sujet ; avec avoir il ne s’accorde pas avec le sujet).`,
    foxTip: 'Repère bien le temps du passé demandé et vérifie si l’auxiliaire déclenche un accord avec le sujet !',
    isProcedural: true,
  };
}

function generateCm1Imparfait(): Question {
  proceduralCounter++;
  const id = `proc_cm1_imp_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'lancer', sentence: 'Autrefois, il ... sa ligne dans l’étang.', correct: 'lançait', wrongs: ['lancait', 'lançais', 'lançaient'] },
    { inf: 'plier', sentence: 'Chaque soir, nous ... soigneusement nos cartes.', correct: 'pliions', wrongs: ['plions', 'pliiez', 'pliaient'] },
    { inf: 'nager', sentence: 'En vacances, nous ... dans le lac chaque matin.', correct: 'nagions', wrongs: ['nageions', 'nagiez', 'nageaient'] },
    { inf: 'choisir', sentence: 'Autrefois, les enfants ... un conte avant de dormir.', correct: 'choisissaient', wrongs: ['choisiaient', 'choisissait', 'choisissent'] },
    { inf: 'crier', sentence: 'Pendant le match, vous ... pour encourager l’équipe.', correct: 'criiez', wrongs: ['criez', 'criions', 'criaient'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CM1',
    notionId: 'cm1_fr_imp',
    competenceCode: 'C3-CM1-FR-IMP',
    category: 'conjugaison_imparfait',
    type: 'multiple_choice',
    prompt: `Conjugue « ${pick.inf} » à l’imparfait : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} à l’imparfait : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Imparfait du verbe ${pick.inf}`,
    explanation: `À l’imparfait, la forme correcte de « ${pick.inf} » est « ${pick.correct} ».`,
    foxTip: 'Vérifie la terminaison universelle de l’imparfait et les cas particuliers (-ger, -cer, -ier) !',
    isProcedural: true,
  };
}

function generateCm2GrandsNombres(): Question {
  proceduralCounter++;
  const id = `proc_cm2_gn_${Date.now()}_${proceduralCounter}`;
  const a = randomInt(6, 14);
  const b = randomInt(4, 12);
  const mult = [3, 4, 5, 6][randomInt(0, 3)];
  const sub = randomInt(5, 18);
  const ans = (a + b) * mult - sub;
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_ma_grands_nombres',
    competenceCode: 'C3-CM2-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Priorités avec parenthèses : (${a} + ${b}) × ${mult} − ${sub} = ?`,
    textToSpeak: `Calcule entre parenthèses ${a} plus ${b}, fois ${mult}, moins ${sub}.`,
    options: buildUniqueFourOptions(String(ans), [
      String(a + b * mult - sub),
      String(ans + mult),
      String(Math.max(1, ans - 10)),
    ]),
    correctAnswer: String(ans),
    ruleTitle: 'Priorités de calcul avec parenthèses',
    explanation: `On calcule d’abord la parenthèse (${a} + ${b} = ${a + b}), puis ${a + b} × ${mult} = ${(a + b) * mult}, enfin − ${sub} = ${ans}.`,
    foxTip: 'Calcule toujours l’opération à l’intérieur des parenthèses en tout premier, puis la multiplication !',
    isProcedural: true,
  };
}

function generateCm2OperationsDecimaux(): Question {
  proceduralCounter++;
  const id = `proc_cm2_dec_${Date.now()}_${proceduralCounter}`;
  const whole = randomInt(6, 15);
  const dWhole = randomInt(1, whole - 2);
  const cents = [25, 40, 50, 75][randomInt(0, 3)];
  const val = dWhole + cents / 100;
  const ans = Number((whole - val).toFixed(2));
  const fmt = (n: number) => String(n).replace('.', ',');
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_ma_operations_decimaux',
    competenceCode: 'C3-CM2-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Calcule de tête : ${whole} − ${fmt(val)} = ?`,
    textToSpeak: `Calcule de tête ${whole} moins ${fmt(val)}.`,
    options: buildUniqueFourOptions(fmt(ans), [
      fmt(Number((ans + 1).toFixed(2))),
      fmt(Number((ans - 0.5).toFixed(2))),
      fmt(Number((whole - dWhole + cents / 100).toFixed(2))),
    ]),
    correctAnswer: fmt(ans),
    ruleTitle: 'Soustraire un nombre décimal d’un entier',
    explanation: `Pour aller de ${fmt(val)} à ${dWhole + 1} il manque ${fmt(Number((1 - cents / 100).toFixed(2)))}, puis de ${dWhole + 1} à ${whole} il manque ${whole - dWhole - 1} : total ${fmt(ans)}.`,
    foxTip: 'Complète d’abord la partie décimale jusqu’à l’entier juste au-dessus, puis avance jusqu’au nombre cible !',
    isProcedural: true,
  };
}

function generateCm2CalculMental(): Question {
  proceduralCounter++;
  const id = `proc_cm2_cm_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 2);
  if (mode === 0) {
    const base = randomInt(12, 89) / 10;
    const factor = [10, 100, 1000][randomInt(0, 2)];
    const ans = Math.round(base * factor * 100) / 100;
    const fmt = (n: number) => String(n).replace('.', ',');
    return {
      id,
      level: 'CM2',
      notionId: 'cm2_ma_calcul_mental',
      competenceCode: 'C3-CM2-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Calcule de tête : ${fmt(base)} × ${factor} = ?`,
      textToSpeak: `Calcule ${fmt(base)} fois ${factor}.`,
      options: buildUniqueFourOptions(fmt(ans), [
        fmt(ans * 10),
        fmt(Math.round((ans / 10) * 100) / 100),
        fmt(Math.round((base + factor) * 10) / 10),
      ]),
      correctAnswer: fmt(ans),
      ruleTitle: `Multiplier un décimal par ${factor}`,
      explanation: `Multiplier par ${factor} décale les chiffres vers la gauche (la virgule recule à droite) : ${fmt(base)} × ${factor} = ${fmt(ans)}.`,
      foxTip: 'Compte le nombre de zéros du facteur et décale la virgule d’autant de rangs vers la droite !',
      isProcedural: true,
    };
  }
  if (mode === 1) {
    const n = randomInt(8, 44) * 2;
    const ans = n / 2;
    return {
      id,
      level: 'CM2',
      notionId: 'cm2_ma_calcul_mental',
      competenceCode: 'C3-CM2-MA-CALC',
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      prompt: `Astuce × 0,5 : combien font ${n} × 0,5 ?`,
      textToSpeak: `Combien font ${n} fois zéro virgule cinq ?`,
      options: buildUniqueFourOptions(String(ans), [
        String(ans + 2),
        String(ans - 2),
        String(n * 2),
      ]),
      correctAnswer: String(ans),
      ruleTitle: 'Multiplier par 0,5 (prendre la moitié)',
      explanation: `Multiplier par 0,5 revient à diviser par 2 : la moitié de ${n} vaut ${ans}.`,
      foxTip: 'Pense que 0,5 correspond exactement à un demi : prends simplement la moitié du nombre !',
      isProcedural: true,
    };
  }
  const q = randomInt(3, 11);
  const n = q * 4;
  const ans = q * 100;
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_ma_calcul_mental',
    competenceCode: 'C3-CM2-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Astuce × 25 : combien font ${n} × 25 ?`,
    textToSpeak: `Combien font ${n} fois vingt-cinq ?`,
    options: buildUniqueFourOptions(String(ans), [
      String(ans + 100),
      String(Math.max(50, ans - 100)),
      String(ans + 25),
    ]),
    correctAnswer: String(ans),
    ruleTitle: 'Multiplier mentalement par 25',
    explanation: `Pour multiplier par 25, on divise par 4 (${n} ÷ 4 = ${q}) puis on multiplie par 100 : ${ans}.`,
    foxTip: 'Divise d’abord le nombre par 4 (moitié de la moitié), puis multiplie ton résultat par 100 !',
    isProcedural: true,
  };
}

function generateCm2TablesMult(): Question {
  proceduralCounter++;
  const id = `proc_cm2_mult_${Date.now()}_${proceduralCounter}`;
  const a = randomInt(6, 9);
  const b = randomInt(4, 9);
  const ans = a * b * 10;
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_ma_tables_mult',
    competenceCode: 'C3-CM2-MA-MULT',
    category: 'maths_multiplication',
    type: 'multiple_choice',
    prompt: `Calcule rapidement : ${a} × ${b * 10} = ?`,
    textToSpeak: `Calcule ${a} fois ${b * 10}.`,
    options: buildUniqueFourOptions(String(ans), [
      String(ans + 10),
      String(ans - 10),
      String(a * b),
    ]),
    correctAnswer: String(ans),
    ruleTitle: 'Tables de multiplication et dizaines entières',
    explanation: `${a} × ${b} = ${a * b}, donc ${a} × ${b * 10} = ${ans}.`,
    foxTip: 'Calcule d’abord le produit des deux chiffres dans ta table, puis multiplie par 10 !',
    isProcedural: true,
  };
}

function generateCm2Fractions(): Question {
  proceduralCounter++;
  const id = `proc_cm2_frac_${Date.now()}_${proceduralCounter}`;
  const den = [3, 4, 5][randomInt(0, 2)];
  const num = randomInt(2, den - 1);
  const unit = randomInt(4, 12);
  const total = den * unit;
  const ans = num * unit;
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_ma_fractions',
    competenceCode: 'C3-CM2-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Fraction d’une quantité : combien valent les ${num}/${den} de ${total} billes ?`,
    textToSpeak: `Combien valent les ${num} sur ${den} de ${total} billes ?`,
    options: buildUniqueFourOptions(`${ans} billes`, [
      `${unit} billes`,
      `${ans + unit} billes`,
      `${Math.max(2, ans - unit)} billes`,
    ]),
    correctAnswer: `${ans} billes`,
    ruleTitle: 'Prendre une fraction d’une quantité',
    explanation: `On divise par le dénominateur (${total} ÷ ${den} = ${unit}), puis on multiplie par le numérateur (${unit} × ${num} = ${ans}).`,
    foxTip: 'Divise d’abord le total par le nombre du bas, puis multiplie ce résultat par le nombre du haut !',
    isProcedural: true,
  };
}

function generateCm2Proportionnalite(): Question {
  proceduralCounter++;
  const id = `proc_cm2_prop_${Date.now()}_${proceduralCounter}`;
  const pct = [10, 25, 50][randomInt(0, 2)];
  const base = pct === 25 ? randomInt(3, 12) * 20 : randomInt(4, 18) * 10;
  const ans = (base * pct) / 100;
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_ma_proportionnalite',
    competenceCode: 'C3-CM2-MA-CALC',
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    prompt: `Pourcentages usuels : combien valent ${pct} % de ${base} € ?`,
    textToSpeak: `Combien valent ${pct} pour cent de ${base} euros ?`,
    options: buildUniqueFourOptions(`${ans} €`, [
      `${ans + 5} €`,
      `${Math.max(1, ans - 5)} €`,
      `${base - ans === ans ? ans * 2 : base - ans} €`,
    ]),
    correctAnswer: `${ans} €`,
    ruleTitle: 'Calculer un pourcentage usuel (10 %, 25 %, 50 %)',
    explanation: `${pct} % de ${base} € correspond à ${pct === 50 ? 'la moitié (÷ 2)' : pct === 25 ? 'le quart (÷ 4)' : 'le dixième (÷ 10)'}, soit ${ans} €.`,
    foxTip: 'Utilise la fraction équivalente : 50 % = moitié, 25 % = quart, 10 % = dixième !',
    isProcedural: true,
  };
}

function generateCm2ConversionsDurees(): Question {
  proceduralCounter++;
  const id = `proc_cm2_conv_${Date.now()}_${proceduralCounter}`;
  const km = randomInt(12, 68) / 10;
  const ans = Math.round(km * 1000);
  const fmtKm = String(km).replace('.', ',');
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_ma_conversions_durees',
    competenceCode: 'C3-CM2-MA-MES',
    category: 'maths_grandeurs_mesures',
    type: 'multiple_choice',
    prompt: `Convertis en mètres : ${fmtKm} km = ... m`,
    textToSpeak: `Convertis ${fmtKm} kilomètres en mètres.`,
    options: buildUniqueFourOptions(`${ans} m`, [
      `${Math.round(km * 100)} m`,
      `${Math.round(km * 10000)} m`,
      `${ans + 100} m`,
    ]),
    correctAnswer: `${ans} m`,
    ruleTitle: 'Convertir des kilomètres décimaux en mètres',
    explanation: `1 km = 1 000 m, donc ${fmtKm} km = ${fmtKm} × 1 000 = ${ans} m.`,
    foxTip: 'Rappelle-toi qu’un kilomètre vaut 1 000 mètres et décale la virgule de trois rangs vers la droite !',
    isProcedural: true,
  };
}

function generateCm2PerimetresAires(): Question {
  proceduralCounter++;
  const id = `proc_cm2_aire_${Date.now()}_${proceduralCounter}`;
  const a = randomInt(4, 12);
  const b = randomInt(3, 9);
  const isTri = randomInt(0, 1) === 1 && (a * b) % 2 === 0;
  if (isTri) {
    const ans = (a * b) / 2;
    return {
      id,
      level: 'CM2',
      notionId: 'cm2_ma_perimetres_aires',
      competenceCode: 'C3-CM2-MA-GEOM',
      category: 'maths_geometrie',
      type: 'multiple_choice',
      prompt: `Un triangle rectangle a des côtés de l’angle droit de ${a} cm et ${b} cm. Quelle est son aire ?`,
      textToSpeak: `Un triangle rectangle a des côtés de l’angle droit de ${a} et ${b} centimètres. Quelle est son aire ?`,
      options: buildUniqueFourOptions(`${ans} cm²`, [
        `${a * b} cm²`,
        `${a + b} cm²`,
        `${ans + 2} cm²`,
      ]),
      correctAnswer: `${ans} cm²`,
      ruleTitle: 'Aire du triangle rectangle',
      explanation: `L’aire d’un triangle rectangle est la moitié du rectangle associé : (${a} × ${b}) ÷ 2 = ${ans} cm².`,
      foxTip: 'Multiplie les deux côtés de l’angle droit puis n’oublie surtout pas de diviser par 2 !',
      isProcedural: true,
    };
  }
  const ans = a * b;
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_ma_perimetres_aires',
    competenceCode: 'C3-CM2-MA-GEOM',
    category: 'maths_geometrie',
    type: 'multiple_choice',
    prompt: `Quelle est l’aire d’un rectangle de longueur ${a} cm et de largeur ${b} cm ?`,
    textToSpeak: `Quelle est l’aire d’un rectangle de ${a} centimètres sur ${b} centimètres ?`,
    options: buildUniqueFourOptions(`${ans} cm²`, [
      `${2 * (a + b)} cm²`,
      `${a + b} cm²`,
      `${ans + a} cm²`,
    ]),
    correctAnswer: `${ans} cm²`,
    ruleTitle: 'Aire du rectangle (L × l)',
    explanation: `L’aire d’un rectangle vaut Longueur × largeur : ${a} × ${b} = ${ans} cm².`,
    foxTip: 'Attention à ne pas calculer le périmètre : pour l’aire, multiplie la longueur par la largeur !',
    isProcedural: true,
  };
}

function generateCm2PresentFutur(): Question {
  proceduralCounter++;
  const id = `proc_cm2_pf_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; tense: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'voir', tense: 'futur simple', sentence: 'Demain, nous ... le lever du soleil.', correct: 'verrons', wrongs: ['verons', 'voyons', 'verront'] },
    { inf: 'pouvoir', tense: 'futur simple', sentence: 'Bientôt, ils ... visiter l’observatoire.', correct: 'pourront', wrongs: ['pouront', 'peuvent', 'pourrons'] },
    { inf: 'nettoyer', tense: 'présent', sentence: 'Chaque soir, elle ... son bureau.', correct: 'nettoie', wrongs: ['nettoye', 'nettoies', 'nettoient'] },
    { inf: 'pouvoir', tense: 'présent', sentence: 'Ces deux équipes ... gagner le tournoi.', correct: 'peuvent', wrongs: ['pouvent', 'peut', 'pouvons'] },
    { inf: 'venir', tense: 'futur simple', sentence: 'Samedi, tu ... encourager nos amis.', correct: 'viendras', wrongs: ['vendras', 'viendra', 'viens'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_fr_present_futur',
    competenceCode: 'C3-CM2-FR-CONJ',
    category: 'conjugaison_present_general',
    type: 'multiple_choice',
    prompt: `Conjugue « ${pick.inf} » au ${pick.tense} : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} au ${pick.tense} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.inf} au ${pick.tense}`,
    explanation: `Au ${pick.tense}, la forme attendue pour « ${pick.inf} » est « ${pick.correct} ».`,
    foxTip: 'Vérifie le radical particulier du verbe et la terminaison qui correspond au pronom sujet !',
    isProcedural: true,
  };
}

function generateCm2Imparfait(): Question {
  proceduralCounter++;
  const id = `proc_cm2_imp_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'essuyer', sentence: 'Autrefois, nous ... toujours la vaisselle ensemble.', correct: 'essuyions', wrongs: ['essuyons', 'essuyiez', 'essuyaient'] },
    { inf: 'plier', sentence: 'Chaque matin, vous ... soigneusement vos tentes.', correct: 'pliiez', wrongs: ['pliez', 'pliions', 'pliaient'] },
    { inf: 'crier', sentence: 'Pendant la course, nous ... pour les soutenir.', correct: 'criions', wrongs: ['crions', 'criiez', 'criaient'] },
    { inf: 'payer', sentence: 'Autrefois, vous ... avec des pièces d’argent.', correct: 'payiez', wrongs: ['payez', 'payions', 'payaient'] },
    { inf: 'avancer', sentence: 'Dans le brouillard, le navire ... lentement.', correct: 'avançait', wrongs: ['avancait', 'avançais', 'avançaient'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_fr_imparfait',
    competenceCode: 'C3-CM2-FR-IMP',
    category: 'conjugaison_imparfait',
    type: 'multiple_choice',
    prompt: `Conjugue « ${pick.inf} » à l’imparfait : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} à l’imparfait : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Imparfait de « ${pick.inf} » (-ier, -yer, -cer)`,
    explanation: `À l’imparfait, on conserve la lettre du radical devant -ions/-iez (ou la cédille devant a) : « ${pick.correct} ».`,
    foxTip: 'Avec nous/vous à l’imparfait, n’oublie jamais d’ajouter -ions ou -iez après le i ou le y du radical !',
    isProcedural: true,
  };
}

function generateCm2PasseComposeSimple(): Question {
  proceduralCounter++;
  const id = `proc_cm2_ps_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; tense: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'être', tense: 'passé simple', sentence: 'Soudain, le silence ... total dans la salle.', correct: 'fut', wrongs: ['était', 'furent', 'eut'] },
    { inf: 'avoir', tense: 'passé simple', sentence: 'Les explorateurs ... la chance d’apercevoir une aurore.', correct: 'eurent', wrongs: ['avaient', 'eut', 'furent'] },
    { inf: 'être', tense: 'passé simple', sentence: 'Les musiciens ... applaudis longuement.', correct: 'furent', wrongs: ['étaient', 'fut', 'eurent'] },
    { inf: 'être', tense: 'passé composé', sentence: 'Hier, vous ... très concentrés durant l’exposé.', correct: 'avez été', wrongs: ['êtes été', 'aviez été', 'avez eu'] },
    { inf: 'bondir', tense: 'passé simple', sentence: 'Tout à coup, le renard ... hors du taillis.', correct: 'bondit', wrongs: ['bonda', 'bondissait', 'bondirent'] },
    { inf: 'traverser', tense: 'passé simple', sentence: 'Les voyageurs ... la rivière avant la nuit.', correct: 'traversèrent', wrongs: ['traversa', 'traversaient', 'traversent'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: 'CM2',
    notionId: 'cm2_fr_passe_compose_simple',
    competenceCode: 'C3-CM2-FR-CONJ',
    category: 'conjugaison_present_general',
    type: 'multiple_choice',
    prompt: `Conjugue « ${pick.inf} » au ${pick.tense} : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} au ${pick.tense} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Verbe ${pick.inf} au ${pick.tense}`,
    explanation: `Au ${pick.tense}, la forme correcte de « ${pick.inf} » est « ${pick.correct} ».`,
    foxTip: 'Vérifie la personne du sujet (singulier ou pluriel) et la forme exacte du temps du passé demandé !',
    isProcedural: true,
  };
}

function generate6eDecimauxRangs(): Question {
  proceduralCounter++;
  const id = `proc_6e_dec_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const base = randomInt(12, 95);
    const ans = (base / 10).toFixed(1).replace('.', ',');
    return {
      id,
      level: '6EME',
      notionId: 'c3_6e_ma_decimaux_rangs',
      competenceCode: 'C3-6E-MA-NUM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Calcule mentalement : ${base} × 0,1 = ?`,
      textToSpeak: `Calcule mentalement ${base} fois zéro virgule un.`,
      options: buildUniqueFourOptions(ans, [
        String(base * 10),
        (base / 100).toFixed(2).replace('.', ','),
        ((base + 1) / 10).toFixed(1).replace('.', ','),
      ]),
      correctAnswer: ans,
      ruleTitle: 'Multiplier un nombre par 0,1 (6C30)',
      explanation: `Multiplier par 0,1 revient à diviser par 10 (décalage d’un rang vers la droite) : ${base} × 0,1 = ${ans}.`,
      foxTip: 'Rappelle-toi que multiplier par 0,1 équivaut exactement à diviser le nombre par 10 !',
      isProcedural: true,
    };
  }
  const whole = randomInt(2, 9);
  const tenth = randomInt(1, 8);
  const low = `${whole},${tenth}`;
  const high = `${whole},${tenth + 1}`;
  const mid = `${whole},${tenth}5`;
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_ma_decimaux_rangs',
    competenceCode: 'C3-6E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Quel nombre décimal se situe exactement au milieu entre ${low} et ${high} ?`,
    textToSpeak: `Quel nombre décimal se situe exactement au milieu entre ${low} et ${high} ?`,
    options: buildUniqueFourOptions(mid, [
      `${whole},${tenth + 1}5`,
      `${whole},0${tenth}`,
      `${whole + 1},${tenth}5`,
    ]),
    correctAnswer: mid,
    ruleTitle: 'Intercaler un nombre décimal (6N23)',
    explanation: `${low} = ${whole},${tenth}0 et ${high} = ${whole},${tenth + 1}0 : le milieu exact est ${mid}.`,
    foxTip: 'Complète les deux nombres avec un zéro aux centièmes pour repérer immédiatement le milieu !',
    isProcedural: true,
  };
}

function generate6eFractionsDivision(): Question {
  proceduralCounter++;
  const id = `proc_6e_frac_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const div = randomInt(6, 9);
    const q = randomInt(5, 11);
    const r = randomInt(1, div - 1);
    const n = div * q + r;
    const correct = `q = ${q} et r = ${r}`;
    return {
      id,
      level: '6EME',
      notionId: 'c3_6e_ma_fractions_division',
      competenceCode: 'C3-6E-MA-NUM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Dans la division euclidienne de ${n} par ${div}, quels sont le quotient q et le reste r ?`,
      textToSpeak: `Dans la division euclidienne de ${n} par ${div}, quels sont le quotient et le reste ?`,
      options: buildUniqueFourOptions(correct, [
        `q = ${q - 1} et r = ${r + div}`,
        `q = ${q + 1} et r = ${Math.max(1, r - 1)}`,
        `q = ${q} et r = ${r + 1 < div ? r + 1 : 0}`,
      ]),
      correctAnswer: correct,
      ruleTitle: 'Division euclidienne : quotient et reste (6C11)',
      explanation: `${n} = ${div} × ${q} + ${r} avec ${r} < ${div}, donc le quotient est ${q} et le reste est ${r}.`,
      foxTip: 'Cherche le plus grand multiple du diviseur inférieur au dividende et vérifie que le reste est strictement plus petit !',
      isProcedural: true,
    };
  }
  const den = [3, 4, 5][randomInt(0, 2)];
  const num = randomInt(2, den - 1);
  const unit = randomInt(5, 12);
  const total = den * unit;
  const ans = num * unit;
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_ma_fractions_division',
    competenceCode: 'C3-6E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Combien représentent les ${num}/${den} de ${total} € ?`,
    textToSpeak: `Combien représentent les ${num} sur ${den} de ${total} euros ?`,
    options: buildUniqueFourOptions(`${ans} €`, [
      `${unit} €`,
      `${ans + unit} €`,
      `${Math.max(1, ans - unit)} €`,
    ]),
    correctAnswer: `${ans} €`,
    ruleTitle: 'Prendre une fraction d’une quantité (6N30)',
    explanation: `On divise par le dénominateur (${total} ÷ ${den} = ${unit}) puis on multiplie par le numérateur (${unit} × ${num} = ${ans} €).`,
    foxTip: 'Divise d’abord la quantité totale par le dénominateur, puis multiplie le résultat par le numérateur !',
    isProcedural: true,
  };
}

function generate6eProportionnalite(): Question {
  proceduralCounter++;
  const id = `proc_6e_prop_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const pct = [10, 25, 50][randomInt(0, 2)];
    const base = pct === 25 ? randomInt(3, 12) * 20 : randomInt(4, 20) * 10;
    const ans = (base * pct) / 100;
    return {
      id,
      level: '6EME',
      notionId: 'c3_6e_ma_proportionnalite',
      competenceCode: 'C3-6E-MA-PROP',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Dans un collège de ${base} élèves, ${pct} % participent au club sciences. Combien d’élèves cela représente-t-il ?`,
      textToSpeak: `Dans un collège de ${base} élèves, ${pct} pour cent participent au club sciences. Combien d’élèves cela fait-il ?`,
      options: buildUniqueFourOptions(`${ans} élèves`, [
        `${ans + 10} élèves`,
        `${Math.max(2, ans - 5)} élèves`,
        `${ans * 2} élèves`,
      ]),
      correctAnswer: `${ans} élèves`,
      ruleTitle: 'Appliquer un taux de pourcentage (6P11)',
      explanation: `${pct} % de ${base} correspond à ${pct === 50 ? 'la moitié (÷ 2)' : pct === 25 ? 'le quart (÷ 4)' : 'le dixième (÷ 10)'}, soit ${ans} élèves.`,
      foxTip: 'Utilise les repères mentaux : 50 % = moitié, 25 % = quart, 10 % = dixième !',
      isProcedural: true,
    };
  }
  const unitPrice = [1.5, 2.5, 3, 3.5][randomInt(0, 3)];
  const qty1 = 4;
  const qty2 = [6, 8, 10][randomInt(0, 2)];
  const p1 = unitPrice * qty1;
  const p2 = unitPrice * qty2;
  const fmt = (n: number) => String(n).replace('.', ',');
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_ma_proportionnalite',
    competenceCode: 'C3-6E-MA-PROP',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `${qty1} carnets identiques coûtent ${fmt(p1)} €. Combien coûtent ${qty2} carnets ?`,
    textToSpeak: `${qty1} carnets identiques coûtent ${fmt(p1)} euros. Combien coûtent ${qty2} carnets ?`,
    options: buildUniqueFourOptions(`${fmt(p2)} €`, [
      `${fmt(p2 + 2)} €`,
      `${fmt(Math.max(1, p2 - 3))} €`,
      `${fmt(p1 + (qty2 - qty1))} €`,
    ]),
    correctAnswer: `${fmt(p2)} €`,
    ruleTitle: 'Proportionnalité — Passage à l’unité (6P10)',
    explanation: `1 carnet coûte ${fmt(p1)} ÷ ${qty1} = ${fmt(unitPrice)} €, donc ${qty2} carnets coûtent ${qty2} × ${fmt(unitPrice)} = ${fmt(p2)} €.`,
    foxTip: 'Calcule d’abord le prix d’un seul carnet en divisant, puis multiplie par la quantité demandée !',
    isProcedural: true,
  };
}

function generate6eAnglesTriangles(): Question {
  proceduralCounter++;
  const id = `proc_6e_ang_${Date.now()}_${proceduralCounter}`;
  const isPlat = randomInt(0, 1) === 1;
  const total = isPlat ? 180 : 90;
  const a = isPlat ? randomInt(45, 145) : randomInt(20, 70);
  const ans = total - a;
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_ma_angles_triangles',
    competenceCode: 'C3-6E-MA-GEOM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: isPlat
      ? `Deux angles adjacents forment un angle plat (180°). Le premier mesure ${a}°. Combien mesure le second ?`
      : `Deux angles adjacents sont complémentaires (somme 90°). Le premier mesure ${a}°. Combien mesure le second ?`,
    textToSpeak: isPlat
      ? `Deux angles adjacents forment un angle plat de 180 degrés. Le premier mesure ${a} degrés. Combien mesure le second ?`
      : `Deux angles adjacents sont complémentaires et forment 90 degrés. Le premier mesure ${a} degrés. Combien mesure le second ?`,
    options: buildUniqueFourOptions(`${ans}°`, [
      `${ans + 10}°`,
      `${Math.max(5, ans - 10)}°`,
      `${isPlat ? Math.abs(90 - a) : 180 - a}°`,
    ]),
    correctAnswer: `${ans}°`,
    ruleTitle: isPlat ? 'Angles adjacents formant un angle plat (6G20)' : 'Angles adjacents complémentaires (6G20)',
    explanation: `La somme des deux angles vaut ${total}°, donc le second mesure ${total}° − ${a}° = ${ans}°.`,
    foxTip: `Soustrais la mesure connue à la somme totale (${total}°) pour trouver l’angle manquant !`,
    isProcedural: true,
  };
}

function generate6ePerimetresAires(): Question {
  proceduralCounter++;
  const id = `proc_6e_aire_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const m2 = randomInt(2, 9);
    const ans = m2 * 100;
    return {
      id,
      level: '6EME',
      notionId: 'c3_6e_ma_perimetres_aires',
      competenceCode: 'C3-6E-MA-GEOM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Convertis l’aire suivante en décimètres carrés : ${m2} m² = ... dm²`,
      textToSpeak: `Convertis ${m2} mètres carrés en décimètres carrés.`,
      options: buildUniqueFourOptions(`${ans} dm²`, [
        `${m2 * 10} dm²`,
        `${m2 * 1000} dm²`,
        `${m2 * 10000} dm²`,
      ]),
      correctAnswer: `${ans} dm²`,
      ruleTitle: 'Conversions d’unités d’aire (6M12)',
      explanation: `Les unités d’aire vont de 100 en 100 : 1 m² = 100 dm², donc ${m2} m² = ${ans} dm².`,
      foxTip: 'Avec l’exposant ², chaque changement d’unité d’aire multiplie ou divise par 100 (2 colonnes) !',
      isProcedural: true,
    };
  }
  const a = randomInt(4, 12);
  const b = randomInt(2, 5) * 2;
  const ans = (a * b) / 2;
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_ma_perimetres_aires',
    competenceCode: 'C3-6E-MA-GEOM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Un triangle rectangle a des côtés de l’angle droit de ${a} cm et ${b} cm. Quelle est son aire ?`,
    textToSpeak: `Un triangle rectangle a des côtés de l’angle droit de ${a} et ${b} centimètres. Quelle est son aire ?`,
    options: buildUniqueFourOptions(`${ans} cm²`, [
      `${a * b} cm²`,
      `${a + b} cm²`,
      `${ans + 4} cm²`,
    ]),
    correctAnswer: `${ans} cm²`,
    ruleTitle: 'Aire d’un triangle rectangle (6M11)',
    explanation: `Aire du triangle rectangle = (${a} × ${b}) ÷ 2 = ${ans} cm².`,
    foxTip: 'Multiplie les deux côtés de l’angle droit puis divise impérativement le résultat par 2 !',
    isProcedural: true,
  };
}

function generate6eVolumesPave(): Question {
  proceduralCounter++;
  const id = `proc_6e_vol_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const c = [2, 3, 4, 5, 6][randomInt(0, 4)];
    const ans = c * c * c;
    return {
      id,
      level: '6EME',
      notionId: 'c3_6e_ma_volumes_pave',
      competenceCode: 'C3-6E-MA-GEOM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Quel est le volume d’un cube d’arête ${c} cm ?`,
      textToSpeak: `Quel est le volume d’un cube d’arête ${c} centimètres ?`,
      options: buildUniqueFourOptions(`${ans} cm³`, [
        `${c * c} cm³`,
        `${c * 3} cm³`,
        `${c * 6} cm³`,
      ]),
      correctAnswer: `${ans} cm³`,
      ruleTitle: 'Volume d’un cube (6M30)',
      explanation: `Le volume d’un cube vaut arête × arête × arête : ${c} × ${c} × ${c} = ${ans} cm³.`,
      foxTip: 'Pour un volume, multiplie trois dimensions entre elles (c × c × c), pas c × 3 !',
      isProcedural: true,
    };
  }
  const dm3 = randomInt(4, 35);
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_ma_volumes_pave',
    competenceCode: 'C3-6E-MA-GEOM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Un réservoir a un volume intérieur de ${dm3} dm³. Quelle est sa contenance en litres ?`,
    textToSpeak: `Un réservoir a un volume intérieur de ${dm3} décimètres cubes. Quelle est sa contenance en litres ?`,
    options: buildUniqueFourOptions(`${dm3} L`, [
      `${dm3 * 10} L`,
      `${dm3 * 100} L`,
      `${dm3 * 1000} L`,
    ]),
    correctAnswer: `${dm3} L`,
    ruleTitle: 'Correspondance volume et contenance : 1 dm³ = 1 L (6M31)',
    explanation: `Par définition, 1 dm³ = 1 L, donc ${dm3} dm³ correspondent exactement à ${dm3} L.`,
    foxTip: 'Retiens le repère de la brique de lait : 1 décimètre cube équivaut exactement à 1 litre !',
    isProcedural: true,
  };
}

function generate6eConjPresentFutur(): Question {
  proceduralCounter++;
  const id = `proc_6e_pf_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; tense: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'courir', tense: 'futur simple', sentence: 'Demain, ils ... le cross du collège.', correct: 'courront', wrongs: ['couront', 'courent', 'courrons'] },
    { inf: 'envoyer', tense: 'futur simple', sentence: 'Bientôt, nous ... la lettre au musée.', correct: 'enverrons', wrongs: ['enverons', 'envoyons', 'enverront'] },
    { inf: 'pouvoir', tense: 'futur simple', sentence: 'Samedi, tu ... visiter le planétarium.', correct: 'pourras', wrongs: ['pouras', 'peux', 'pourra'] },
    { inf: 'voir', tense: 'futur simple', sentence: 'Ce soir, vous ... les constellations.', correct: 'verrez', wrongs: ['verez', 'voyez', 'verront'] },
    { inf: 'craindre', tense: 'présent', sentence: 'Il ne ... pas les tempêtes en mer.', correct: 'craint', wrongs: ['craind', 'crains', 'craignent'] },
    { inf: 'manger', tense: 'impératif devant « en »', sentence: 'Ces fruits sont mûrs : ... !', correct: 'Manges-en', wrongs: ['Mange-en', 'Mangez-en', 'Manges en'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_fr_conj_present_futur',
    competenceCode: 'C3-6E-FR-LANG',
    category: 'brevet_francais',
    type: 'multiple_choice',
    prompt: `Conjugue « ${pick.inf} » (${pick.tense}) : « ${pick.sentence} »`,
    textToSpeak: `Conjugue ${pick.inf} au ${pick.tense} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Conjugaison 6ème : ${pick.inf} (${pick.tense})`,
    explanation: `La forme attendue pour « ${pick.inf} » (${pick.tense}) est « ${pick.correct} ».`,
    foxTip: 'Vérifie le radical particulier (-rr- au futur, -s/-t pour -indre, ou -s euphonique devant y/en) !',
    isProcedural: true,
  };
}

function generate6eConjPasseAccords(): Question {
  proceduralCounter++;
  const id = `proc_6e_pa_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ inf: string; tense: string; sentence: string; correct: string; wrongs: string[] }> = [
    { inf: 'lancer', tense: 'passé simple', sentence: 'Soudain, le navigateur ... l’amarre sur le quai.', correct: 'lança', wrongs: ['lanca', 'lançait', 'lancèrent'] },
    { inf: 'franchir', tense: 'passé simple', sentence: 'Les explorateurs ... le col avant la nuit.', correct: 'franchirent', wrongs: ['franchit', 'franchissaient', 'franchèrent'] },
    { inf: 'venir', tense: 'passé composé', sentence: 'Les invitées sont ... admirer l’exposition.', correct: 'venues', wrongs: ['venu', 'venus', 'venue'] },
    { inf: 'observer', tense: 'passé composé', sentence: 'Les astronomes ont ... une comète brillante.', correct: 'observé', wrongs: ['observés', 'observées', 'observée'] },
    { inf: 'prendre', tense: 'passé simple', sentence: 'À l’aube, les marins ... le large sans hésiter.', correct: 'prirent', wrongs: ['prit', 'prenaient', 'prenèrent'] },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_fr_conj_passe_accords',
    competenceCode: 'C3-6E-FR-LANG',
    category: 'brevet_francais',
    type: 'multiple_choice',
    prompt: `Complète avec « ${pick.inf} » (${pick.tense}) : « ${pick.sentence} »`,
    textToSpeak: `Complète avec ${pick.inf} au ${pick.tense} : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: `Temps du passé et accords : ${pick.inf}`,
    explanation: `Au ${pick.tense}, on écrit « ${pick.correct} » (vérifie la personne du sujet et l’auxiliaire être vs avoir).`,
    foxTip: 'Identifie bien le noyau du sujet et vérifie si l’auxiliaire déclenche un accord du participe passé !',
    isProcedural: true,
  };
}

function generate6eEnBeHavePresent(): Question {
  proceduralCounter++;
  const id = `proc_6e_en1_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'My sister ... piano every afternoon. (play)',
      correct: 'plays',
      wrongs: ['play', 'playing', 'is play'],
      rule: 'Simple Present — 3rd person singular (-s)',
      exp: 'Avec « my sister » (she) au présent simple affirmatif, le verbe prend un -s : « plays ».',
    },
    {
      sentence: 'He ... like spicy food. (negative)',
      correct: 'doesn’t',
      wrongs: ['don’t', 'isn’t', 'hasn’t'],
      rule: 'Simple Present — Negative (don’t vs doesn’t)',
      exp: 'À la 3e personne du singulier (he/she/it), la négation au présent simple utilise « doesn’t ».',
    },
    {
      sentence: 'Where ... your cousin live? (question)',
      correct: 'does',
      wrongs: ['do', 'is', 'has'],
      rule: 'Simple Present — Question (do vs does)',
      exp: 'Avec « your cousin » (he/she), l’auxiliaire de question au présent simple est « does ».',
    },
    {
      sentence: 'Tom ... got two green backpacks.',
      correct: 'has',
      wrongs: ['have', 'is', 'does'],
      rule: 'HAVE GOT — 3rd person singular',
      exp: 'Avec he/she/it, on conjugue « have got » en « has got ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_en_be_have_present',
    competenceCode: 'C3-6E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complete correctly: “${pick.sentence}”`,
    textToSpeak: `Complete correctly: ${pick.sentence.replace('...', 'blank')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Vérifie d’abord le sujet (3e personne du singulier ou non) et la forme demandée (affirmative, négative, question) !',
    isProcedural: true,
  };
}

function generate6eEnPresentIngCan(): Question {
  proceduralCounter++;
  const id = `proc_6e_en2_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'Listen! The birds ... in the garden right now. (sing)',
      correct: 'are singing',
      wrongs: ['sing', 'is singing', 'sings'],
      rule: 'Present Continuous (BE + V-ing)',
      exp: '« Listen! » et « right now » indiquent une action en cours au pluriel : « are singing ».',
    },
    {
      sentence: 'Look! That boy ... his new skateboard. (ride)',
      correct: 'is riding',
      wrongs: ['rides', 'are riding', 'riding'],
      rule: 'Present Continuous (BE + V-ing)',
      exp: '« Look! » marque une action en cours avec un sujet singulier : « is riding ».',
    },
    {
      sentence: 'My brother ... speak three languages fluently.',
      correct: 'can',
      wrongs: ['cans', 'can to', 'is can'],
      rule: 'Modal CAN — Invariability',
      exp: 'Le modal « can » est invariable (jamais de -s) et suivi directement de la base verbale sans « to ».',
    },
    {
      sentence: 'In our classroom, ... twenty-four desks.',
      correct: 'there are',
      wrongs: ['there is', 'they are', 'it is'],
      rule: 'There is (singular) vs There are (plural)',
      exp: 'Devant un nom pluriel (« twenty-four desks »), on emploie « there are ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_en_present_ing_can',
    competenceCode: 'C3-6E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complete correctly: “${pick.sentence}”`,
    textToSpeak: `Complete correctly: ${pick.sentence.replace('...', 'blank')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Repère les indices de la phrase (action en cours, modal invariable ou accord singulier/pluriel) !',
    isProcedural: true,
  };
}

function generate6eEnComparatifsPronoms(): Question {
  proceduralCounter++;
  const id = `proc_6e_en3_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'A train is ... than a bicycle. (fast)',
      correct: 'faster',
      wrongs: ['more fast', 'fastest', 'fastier'],
      rule: 'Short comparatives (-er + than)',
      exp: 'Pour un adjectif court comme « fast », le comparatif se forme en ajoutant -er : « faster than ».',
    },
    {
      sentence: 'Summer is ... than winter in France. (hot)',
      correct: 'hotter',
      wrongs: ['hoter', 'more hot', 'hottest'],
      rule: 'Short comparatives — CVC doubling',
      exp: '« Hot » suit le schéma consonne-voyelle-consonne : on double le t final avant -er (« hotter »).',
    },
    {
      sentence: 'Have you got ... orange juice in the fridge?',
      correct: 'any',
      wrongs: ['some', 'a', 'many'],
      rule: 'Quantifiers: some vs any',
      exp: 'Dans une question (ou une phrase négative), on emploie « any » plutôt que « some ».',
    },
    {
      sentence: 'Paul is reading ... favourite comic book.',
      correct: 'his',
      wrongs: ['her', 'he', 'him'],
      rule: 'Possessive adjectives: his vs her',
      exp: 'Le possesseur est masculin singulier (Paul), donc on utilise l’adjectif possessif « his ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '6EME',
    notionId: 'c3_6e_en_comparatifs_pronoms',
    competenceCode: 'C3-6E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complete correctly: “${pick.sentence}”`,
    textToSpeak: `Complete correctly: ${pick.sentence.replace('...', 'blank')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Vérifie la longueur de l’adjectif, le type de phrase (+ ou ?/−) ou le genre du possesseur !',
    isProcedural: true,
  };
}

/**
 * Patrons procéduraux dédiés 5ème (Lot 4D-1 — Cycle 4).
 * 11 patrons verrouillés sur leur micro-notion (`notionId`) avec `foxTip` 100 % anti-spoiler.
 */
function generate5ePrioritesRelatifs(): Question {
  proceduralCounter++;
  const id = `proc_5e_rel_${Date.now()}_${proceduralCounter}`;
  const variant = randomInt(0, 2);
  if (variant === 0) {
    // Soustraction d'un nombre négatif : a - (-b) = a + b
    const a = randomInt(-9, 8);
    const b = randomInt(2, 12);
    const ans = a + b;
    const fmt = (n: number) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
    const prompt = `Calcule la différence de nombres relatifs : (${fmt(a)}) − (−${b})`;
    const correct = ans >= 0 ? `+${ans}` : `−${Math.abs(ans)}`;
    const wrongs = [
      a - b >= 0 ? `+${a - b}` : `−${Math.abs(a - b)}`,
      -(a + b) >= 0 ? `+${Math.abs(a + b)}` : `−${Math.abs(a + b)}`,
      a + b + 2 >= 0 ? `+${a + b + 2}` : `−${Math.abs(a + b + 2)}`,
    ];
    return {
      id,
      level: '5EME',
      notionId: 'c4_5e_ma_priorites_relatifs',
      competenceCode: 'C4-5E-MA-NUM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt,
      textToSpeak: `Calcule la différence (${a}) moins (−${b}).`,
      options: buildUniqueFourOptions(correct, wrongs),
      correctAnswer: correct,
      ruleTitle: 'Soustraction de nombres relatifs',
      explanation: `Soustraire un nombre relatif revient à ajouter son opposé : (${fmt(a)}) − (−${b}) = (${fmt(a)}) + (+${b}) = ${correct}.`,
      foxTip: 'Transforme d’abord la soustraction d’un nombre négatif en addition de son opposé !',
      isProcedural: true,
    };
  }
  if (variant === 1) {
    // Addition de relatifs de signes contraires
    const neg = -randomInt(4, 15);
    const pos = randomInt(2, 14);
    const ans = neg + pos;
    const correct = ans >= 0 ? `+${ans}` : `−${Math.abs(ans)}`;
    const wrongs = [
      `−${Math.abs(neg) + pos}`,
      `+${Math.abs(neg) + pos}`,
      ans >= 0 ? `−${Math.abs(ans) + 1}` : `+${Math.abs(ans) + 1}`,
    ];
    return {
      id,
      level: '5EME',
      notionId: 'c4_5e_ma_priorites_relatifs',
      competenceCode: 'C4-5E-MA-NUM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Calcule la somme de nombres relatifs : (−${Math.abs(neg)}) + (+${pos})`,
      textToSpeak: `Calcule la somme moins ${Math.abs(neg)} plus plus ${pos}.`,
      options: buildUniqueFourOptions(correct, wrongs),
      correctAnswer: correct,
      ruleTitle: 'Addition de nombres relatifs',
      explanation: `Pour deux relatifs de signes contraires, on garde le signe du plus éloigné de 0 et on soustrait les distances à 0 : ${correct}.`,
      foxTip: 'Compare les distances à zéro pour déterminer le signe, puis calcule leur écart !',
      isProcedural: true,
    };
  }
  // Priorité opératoire : a - b * c + d
  const b = randomInt(2, 6);
  const c = randomInt(3, 7);
  const a = b * c + randomInt(4, 15);
  const d = randomInt(2, 9);
  const ans = a - b * c + d;
  const wrongLeft = (a - b) * c + d;
  const wrongSub = a - b * (c + d);
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_ma_priorites_relatifs',
    competenceCode: 'C4-5E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `En respectant les priorités opératoires, combien vaut A = ${a} − ${b} × ${c} + ${d} ?`,
    textToSpeak: `Combien vaut ${a} moins ${b} fois ${c} plus ${d} ?`,
    options: buildUniqueFourOptions(String(ans), [String(wrongLeft), String(wrongSub), String(ans + 2)]),
    correctAnswer: String(ans),
    ruleTitle: 'Priorités opératoires',
    explanation: `On effectue d’abord la multiplication (${b} × ${c} = ${b * c}), puis de gauche à droite : ${a} − ${b * c} + ${d} = ${ans}.`,
    foxTip: 'Repère d’abord l’opération prioritaire avant d’effectuer additions et soustractions de gauche à droite !',
    isProcedural: true,
  };
}

function generate5eFractionsDivisibilite(): Question {
  proceduralCounter++;
  const id = `proc_5e_frac_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ prompt: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      prompt: 'Calcule et simplifie : 1/4 + 5/12',
      correct: '2/3',
      wrongs: ['6/16', '3/4', '5/16'],
      rule: 'Addition de fractions à dénominateurs multiples',
      exp: '1/4 = 3/12, donc 3/12 + 5/12 = 8/12 = 2/3.',
    },
    {
      prompt: 'Calcule et simplifie : 7/10 − 1/5',
      correct: '1/2',
      wrongs: ['6/5', '3/10', '6/15'],
      rule: 'Soustraction de fractions à dénominateurs multiples',
      exp: '1/5 = 2/10, donc 7/10 − 2/10 = 5/10 = 1/2.',
    },
    {
      prompt: 'Quelle est la forme irréductible de la fraction 36/48 ?',
      correct: '3/4',
      wrongs: ['6/8', '2/3', '4/5'],
      rule: 'Simplification d’une fraction',
      exp: 'On divise numérateur et dénominateur par 12 : 36/48 = 3/4.',
    },
    {
      prompt: 'Quelle est la décomposition de 45 en produit de facteurs premiers ?',
      correct: '3² × 5',
      wrongs: ['9 × 5', '3 × 15', '2 × 3² × 5'],
      rule: 'Décomposition en facteurs premiers',
      exp: '45 = 9 × 5 = 3 × 3 × 5 = 3² × 5 (tous les facteurs doivent être premiers).',
    },
    {
      prompt: 'Parmi ces nombres, lequel est divisible à la fois par 3 et par 5 ?',
      correct: '75',
      wrongs: ['65', '84', '52'],
      rule: 'Critères de divisibilité',
      exp: '75 se termine par 5 (divisible par 5) et 7 + 5 = 12 (multiple de 3).',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_ma_fractions_divisibilite',
    competenceCode: 'C4-5E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: pick.prompt,
    textToSpeak: pick.prompt,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Mets toujours au même dénominateur avant d’opérer ou vérifie que chaque facteur est bien premier !',
    isProcedural: true,
  };
}

function generate5eCalculLitteral(): Question {
  proceduralCounter++;
  const id = `proc_5e_litt_${Date.now()}_${proceduralCounter}`;
  const variant = randomInt(0, 2);
  if (variant === 0) {
    // Substitution : a*x + b pour x = val
    const a = randomInt(2, 6);
    const b = randomInt(3, 11);
    const x = randomInt(2, 7);
    const ans = a * x + b;
    return {
      id,
      level: '5EME',
      notionId: 'c4_5e_ma_calcul_litteral',
      competenceCode: 'C4-5E-MA-LITT',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Calcule la valeur de l’expression E = ${a}x + ${b} pour x = ${x}.`,
      textToSpeak: `Calcule la valeur de E égale ${a} x plus ${b} pour x égale ${x}.`,
      options: buildUniqueFourOptions(String(ans), [String(a + x + b), String(a * (x + b)), String(ans + a)]),
      correctAnswer: String(ans),
      ruleTitle: 'Calculer la valeur d’une expression littérale',
      explanation: `On remplace x par ${x} : E = ${a} × ${x} + ${b} = ${a * x} + ${b} = ${ans}.`,
      foxTip: 'Rétablis le signe de multiplication caché entre le nombre et la lettre avant de calculer !',
      isProcedural: true,
    };
  }
  if (variant === 1) {
    // Réduction simple : ax + bx - cx
    const a = randomInt(4, 9);
    const b = randomInt(2, 6);
    const c = randomInt(1, 3);
    const coeff = a + b - c;
    return {
      id,
      level: '5EME',
      notionId: 'c4_5e_ma_calcul_litteral',
      competenceCode: 'C4-5E-MA-LITT',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Réduis l’expression littérale : F = ${a}x + ${b}x − ${c}x`,
      textToSpeak: `Réduis l’expression ${a} x plus ${b} x moins ${c} x.`,
      options: buildUniqueFourOptions(`${coeff}x`, [`${a + b + c}x`, `${coeff}x²`, `${a + b}x`]),
      correctAnswer: `${coeff}x`,
      ruleTitle: 'Réduire une somme de termes en x',
      explanation: `On regroupe les coefficients devant x : (${a} + ${b} − ${c})x = ${coeff}x.`,
      foxTip: 'Additionne et soustrais uniquement les coefficients des termes en x sans changer la lettre !',
      isProcedural: true,
    };
  }
  // Distributivité simple : k(x + b)
  const k = randomInt(2, 6);
  const b = randomInt(2, 8);
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_ma_calcul_litteral',
    competenceCode: 'C4-5E-MA-LITT',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Développe à l’aide de la distributivité simple : ${k}(x + ${b})`,
    textToSpeak: `Développe ${k} facteur de x plus ${b}.`,
    options: buildUniqueFourOptions(`${k}x + ${k * b}`, [`${k}x + ${b}`, `${k + b}x`, `x + ${k * b}`]),
    correctAnswer: `${k}x + ${k * b}`,
    ruleTitle: 'Distributivité simple k(a + b)',
    explanation: `On distribue ${k} sur chaque terme de la parenthèse : ${k} × x + ${k} × ${b} = ${k}x + ${k * b}.`,
    foxTip: 'Multiplie le facteur extérieur par chacun des deux termes situés dans la parenthèse !',
    isProcedural: true,
  };
}

function generate5eProportionnaliteProbas(): Question {
  proceduralCounter++;
  const id = `proc_5e_prop_${Date.now()}_${proceduralCounter}`;
  const variant = randomInt(0, 1);
  if (variant === 0) {
    // Pourcentage simple
    const rates = [10, 20, 25, 50];
    const t = rates[randomInt(0, rates.length - 1)];
    const base = randomInt(2, 9) * 40;
    const ans = (base * t) / 100;
    return {
      id,
      level: '5EME',
      notionId: 'c4_5e_ma_proportionnalite_probas',
      competenceCode: 'C4-5E-MA-LITT',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Dans un collège de ${base} élèves, ${t} % pratiquent la musique. Combien d’élèves cela représente-t-il ?`,
      textToSpeak: `Dans un collège de ${base} élèves, ${t} pour cent pratiquent la musique. Combien d’élèves cela fait-il ?`,
      options: buildUniqueFourOptions(String(ans), [String(ans * 2), String(base - t), String(Math.max(1, ans - 10))]),
      correctAnswer: String(ans),
      ruleTitle: 'Appliquer un taux de pourcentage',
      explanation: `Calculer ${t} % de ${base} revient à effectuer ${base} × ${t} ÷ 100 = ${ans}.`,
      foxTip: 'Multiplie l’effectif total par le pourcentage puis divise par 100 !',
      isProcedural: true,
    };
  }
  // Probabilité simple dans un sac
  const r = randomInt(2, 5);
  const b = randomInt(2, 5);
  const total = r + b;
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  const g = gcd(r, total);
  const correct = `${r / g}/${total / g}`;
  const wrong1 = `${r}/${b}`;
  const wrong2 = `${b}/${total}`;
  const wrong3 = `1/${r}`;
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_ma_proportionnalite_probas',
    competenceCode: 'C4-5E-MA-LITT',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Un sac opaque contient ${r} jetons rouges et ${b} jetons bleus. Quelle est la probabilité (simplifiée) de tirer un jeton rouge ?`,
    textToSpeak: `Un sac contient ${r} jetons rouges et ${b} jetons bleus. Quelle est la probabilité de tirer un jeton rouge ?`,
    options: buildUniqueFourOptions(correct, [wrong1, wrong2, wrong3]),
    correctAnswer: correct,
    ruleTitle: 'Probabilité simple (équiprobabilité)',
    explanation: `Il y a ${r} issues favorables sur ${total} jetons au total, soit ${r}/${total} = ${correct}.`,
    foxTip: 'Divise le nombre d’issues favorables par le nombre total d’issues, puis simplifie la fraction !',
    isProcedural: true,
  };
}

function generate5eFrTempsVoix(): Question {
  proceduralCounter++;
  const id = `proc_5e_fr_tv_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ prompt: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      prompt: 'Conjugue le verbe « tenir » au passé simple à la 3e personne du pluriel (« ils »).',
      correct: 'ils tinrent',
      wrongs: ['ils tenirent', 'ils tenaient', 'ils tiennent'],
      rule: 'Passé simple en -in (venir / tenir)',
      exp: 'Les verbes « venir » et « tenir » suivent le passé simple en -in : il tint, ils tinrent.',
    },
    {
      prompt: 'Conjugue le verbe « venir » au passé simple à la 3e personne du singulier (« il »).',
      correct: 'il vint',
      wrongs: ['il venait', 'il venit', 'il vient'],
      rule: 'Passé simple en -in (venir / tenir)',
      exp: 'Au passé simple, « venir » se conjugue en -in : je vins, tu vins, il vint.',
    },
    {
      prompt: 'Passe à la voix passive en gardant le même temps : « Les marins découvrirent l’île. »',
      correct: 'L’île fut découverte par les marins.',
      wrongs: [
        'L’île est découverte par les marins.',
        'L’île était découverte par les marins.',
        'L’île sera découverte par les marins.',
      ],
      rule: 'Transformation à la voix passive',
      exp: '« découvrirent » est au passé simple : l’auxiliaire « être » doit aussi être au passé simple (« fut découverte »).',
    },
    {
      prompt: 'Complète au subjonctif présent : « Il faut que tu ___ (être) prêt avant le départ. »',
      correct: 'sois',
      wrongs: ['es', 'seras', 'étais'],
      rule: 'Subjonctif présent après une obligation',
      exp: 'Après « il faut que », on emploie le subjonctif présent : « que tu sois ».',
    },
    {
      prompt: 'Quelle est la forme correcte de « vouloir » au conditionnel présent à la 1re personne du pluriel (« nous ») ?',
      correct: 'nous voudrions',
      wrongs: ['nous voulions', 'nous voudrons', 'nous voulons'],
      rule: 'Formation du conditionnel présent',
      exp: 'Le conditionnel présent combine le radical du futur (voudr-) et la terminaison de l’imparfait (-ions).',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_fr_temps_voix',
    competenceCode: 'C4-5E-FR-LANG',
    category: 'brevet_francais',
    type: 'multiple_choice',
    prompt: pick.prompt,
    textToSpeak: pick.prompt,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Vérifie le temps ou le mode demandé et conserve exactement le même temps sur l’auxiliaire au passif !',
    isProcedural: true,
  };
}

function generate5eEnPreterit(): Question {
  proceduralCounter++;
  const id = `proc_5e_en_pret_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'Yesterday, we ... a great film about Scotland. (see)',
      correct: 'saw',
      wrongs: ['seed', 'seen', 'see'],
      rule: 'Past simple — Irregular verb (see)',
      exp: 'Le prétérit irrégulier de « to see » est « saw ».',
    },
    {
      sentence: 'She ... go to the cinema last Friday. (not)',
      correct: 'didn’t',
      wrongs: ['doesn’t', 'wasn’t', 'didn’t went'],
      rule: 'Past simple — Negative form',
      exp: 'À la forme négative au prétérit (hors BE), on utilise « didn’t » suivi de la base verbale.',
    },
    {
      sentence: '... you visit Edinburgh Castle last summer?',
      correct: 'Did',
      wrongs: ['Do', 'Were', 'Have'],
      rule: 'Past simple — Question with DID',
      exp: 'Une question au prétérit avec un verbe ordinaire commence par « Did + sujet + base verbale ».',
    },
    {
      sentence: 'Two years ago, my cousins ... in Dublin. (be)',
      correct: 'were',
      wrongs: ['was', 'are', 'did'],
      rule: 'Past simple of BE (was / were)',
      exp: 'Avec un sujet pluriel (« my cousins »), le prétérit de BE est « were ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_en_preterit',
    competenceCode: 'C4-5E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complète au prétérit simple : « ${pick.sentence} »`,
    textToSpeak: `Complete in the past simple: ${pick.sentence.replace('...', 'blank')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Vérifie si la phrase est affirmative, négative ou interrogative avant de choisir l’auxiliaire du passé !',
    isProcedural: true,
  };
}

function generate5eEnModauxQuantifieurs(): Question {
  proceduralCounter++;
  const id = `proc_5e_en_mod_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'In the museum, visitors ... run or shout.',
      correct: 'mustn’t',
      wrongs: ['don’t have to', 'can', 'must to'],
      rule: 'Modal of prohibition (mustn’t)',
      exp: 'Pour exprimer une interdiction formelle, on emploie « mustn’t + base verbale ».',
    },
    {
      sentence: 'How ... sugar do we need for this cake?',
      correct: 'much',
      wrongs: ['many', 'any', 'some'],
      rule: 'Quantifiers: how much vs how many',
      exp: '« sugar » est indénombrable en anglais : on utilise « How much ».',
    },
    {
      sentence: 'How ... postcards did you send from London?',
      correct: 'many',
      wrongs: ['much', 'some', 'a lot'],
      rule: 'Quantifiers: how many (countable plural)',
      exp: '« postcards » est un nom dénombrable au pluriel : on utilise « How many ».',
    },
    {
      sentence: 'You look tired: you ... go to bed early tonight.',
      correct: 'should',
      wrongs: ['mustn’t', 'couldn’t', 'are'],
      rule: 'Giving advice with should',
      exp: 'Le modal « should + base verbale » sert à donner un conseil.',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_en_modaux_quantifieurs',
    competenceCode: 'C4-5E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complète correctement : « ${pick.sentence} »`,
    textToSpeak: `Complete correctly: ${pick.sentence.replace('...', 'blank')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Identifie le sens (interdiction, conseil) ou si le nom est dénombrable ou indénombrable !',
    isProcedural: true,
  };
}

function generate5eEnComparatifsTemps(): Question {
  proceduralCounter++;
  const id = `proc_5e_en_comp_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'This mountain is ... than that hill. (high)',
      correct: 'higher',
      wrongs: ['more high', 'highest', 'highier'],
      rule: 'Short comparative (-er + than)',
      exp: '« high » est un adjectif court : son comparatif de supériorité est « higher than ».',
    },
    {
      sentence: 'Next Sunday, we ... visit the Science Museum. (project)',
      correct: 'are going to',
      wrongs: ['going to', 'will to', 'did'],
      rule: 'Near future: be going to + BV',
      exp: 'Pour un projet prévu dans le futur, on utilise « BE conjugué + going to + base verbale ».',
    },
    {
      sentence: 'Listen! The birds ... in the garden right now. (sing)',
      correct: 'are singing',
      wrongs: ['sing', 'sang', 'is singing'],
      rule: 'Present continuous (be + V-ing)',
      exp: 'Avec « Listen! » et « right now » (action en cours), on emploie BE + V-ing au pluriel : « are singing ».',
    },
    {
      sentence: 'My new bike is ... than my old one. (good)',
      correct: 'better',
      wrongs: ['gooder', 'more good', 'best'],
      rule: 'Irregular comparative (good → better)',
      exp: 'Le comparatif irrégulier de « good » est « better ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_en_comparatifs_temps',
    competenceCode: 'C4-5E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complète correctement : « ${pick.sentence} »`,
    textToSpeak: `Complete correctly: ${pick.sentence.replace('...', 'blank')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Repère la longueur de l’adjectif ou le marqueur temporel de la phrase !',
    isProcedural: true,
  };
}

function generate5eEsSerEstarHay(): Question {
  proceduralCounter++;
  const id = `proc_5e_es_ser_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'Barcelona ... en el noreste de España.',
      correct: 'está',
      wrongs: ['es', 'hay', 'son'],
      rule: 'ESTAR pour localiser un lieu',
      exp: 'Pour situer géographiquement une ville ou un lieu, on emploie toujours ESTAR (« está »).',
    },
    {
      sentence: 'Mi hermano ... estudiante y ... muy simpático.',
      correct: 'es / es',
      wrongs: ['está / está', 'hay / es', 'son / es'],
      rule: 'SER pour l’identité et le caractère',
      exp: 'L’identité, le statut et un trait de caractère durable s’expriment avec SER (« es »).',
    },
    {
      sentence: 'En el patio del colegio ... muchos árboles.',
      correct: 'hay',
      wrongs: ['están', 'son', 'es'],
      rule: 'HAY (« il y a » invariable)',
      exp: 'Pour exprimer l’existence indéterminée (« il y a »), on utilise « hay », invariable au pluriel.',
    },
    {
      sentence: 'Hola, ... Lucía y tengo doce años.',
      correct: 'me llamo',
      wrongs: ['soy llamo', 'tengo llamo', 'me llamas'],
      rule: 'Se présenter avec llamarse',
      exp: 'Pour dire son prénom, on conjugue le verbe pronominal « llamarse » à la 1re personne : « me llamo ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_es_ser_estar_hay',
    competenceCode: 'C4-5E-LV-ESP',
    category: 'brevet_espagnol',
    type: 'multiple_choice',
    prompt: `Complète en espagnol : « ${pick.sentence} »`,
    textToSpeak: `Complète en espagnol : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Demande-toi s’il s’agit d’une identité, d’une localisation ou d’une existence (« il y a ») !',
    isProcedural: true,
  };
}

function generate5eEsPresentRegulier(): Question {
  proceduralCounter++;
  const id = `proc_5e_es_pres_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'En clase, vosotros ... español con el profesor. (hablar)',
      correct: 'habláis',
      wrongs: ['hablamos', 'hablan', 'hablas'],
      rule: 'Présent régulier des verbes en -AR',
      exp: 'À la 2e personne du pluriel (vosotros), les verbes en -AR prennent la terminaison -áis (« habláis »).',
    },
    {
      sentence: 'Mis amigos ... fruta en el recreo. (comer)',
      correct: 'comen',
      wrongs: ['comemos', 'coméis', 'come'],
      rule: 'Présent régulier des verbes en -ER',
      exp: 'Avec un sujet pluriel (ellos : mis amigos), un verbe en -ER se termine par -en (« comen »).',
    },
    {
      sentence: 'Nosotros ... cerca de la biblioteca. (vivir)',
      correct: 'vivimos',
      wrongs: ['vivemos', 'viven', 'vivís'],
      rule: 'Présent régulier des verbes en -IR',
      exp: 'À « nosotros », les verbes du 3e groupe en -IR prennent la terminaison -imos (« vivimos »).',
    },
    {
      sentence: 'Voy ... parque con mi familia. (a + el)',
      correct: 'al',
      wrongs: ['a el', 'del', 'el'],
      rule: 'Contraction obligatoire a + el = al',
      exp: 'En espagnol, la préposition « a » suivie de « el » se contracte obligatoirement en « al ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_es_present_regulier',
    competenceCode: 'C4-5E-LV-ESP',
    category: 'brevet_espagnol',
    type: 'multiple_choice',
    prompt: `Complète en espagnol : « ${pick.sentence} »`,
    textToSpeak: `Complète en espagnol : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Repère le groupe du verbe (-AR, -ER, -IR) et le pronom sujet, ou vérifie la contraction obligatoire !',
    isProcedural: true,
  };
}

function generate5eEsDiphtonguesGustar(): Question {
  proceduralCounter++;
  const id = `proc_5e_es_diph_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'A mí me ... mucho las novelas de aventura. (gustar)',
      correct: 'gustan',
      wrongs: ['gusta', 'gusto', 'gustas'],
      rule: 'Accord de GUSTAR avec un sujet pluriel',
      exp: 'Le sujet réel « las novelas » est au pluriel, donc « gustar » se conjugue à la 3e personne du pluriel : « gustan ».',
    },
    {
      sentence: '¿... tú hablar más despacio, por favor? (poder)',
      correct: 'Puedes',
      wrongs: ['Podes', 'Puedo', 'Podemos'],
      rule: 'Verbe à diphtongue (o → ue) : poder',
      exp: '« poder » diphtongue o → ue à la 2e personne du singulier : « puedes ».',
    },
    {
      sentence: 'Los sábados, yo ... mis deberes por la mañana. (hacer)',
      correct: 'hago',
      wrongs: ['haco', 'haces', 'hacemos'],
      rule: 'Verbe en -go à la 1re personne : hacer',
      exp: 'À la 1re personne du singulier (yo), « hacer » est irrégulier : « hago ».',
    },
    {
      sentence: 'Mis primos ... al tenis todos los domingos. (jugar)',
      correct: 'juegan',
      wrongs: ['jugan', 'juega', 'jugamos'],
      rule: 'Verbe à diphtongue (u → ue) : jugar',
      exp: '« jugar » diphtongue u → ue à la 3e personne du pluriel : « juegan ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '5EME',
    notionId: 'c4_5e_es_diphtongues_gustar',
    competenceCode: 'C4-5E-LV-ESP',
    category: 'brevet_espagnol',
    type: 'multiple_choice',
    prompt: `Complète en espagnol : « ${pick.sentence} »`,
    textToSpeak: `Complète en espagnol : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Vérifie si le verbe diphtongue à cette personne ou si ce qui plaît est au singulier ou au pluriel !',
    isProcedural: true,
  };
}

function generate4eRelatifsFractions(): Question {
  proceduralCounter++;
  const id = `proc_4e_ma_rel_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 2);
  if (mode === 0) {
    const a = -randomInt(3, 9);
    const b = -randomInt(2, 8);
    const ans = a * b;
    const correct = String(ans);
    return {
      id,
      level: '4EME',
      notionId: 'c4_4e_ma_relatifs_fractions',
      competenceCode: 'C4-4E-MA-NUM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Calcule le produit de nombres relatifs : (${a}) × (${b})`,
      textToSpeak: `Calcule le produit ${a} fois ${b}`,
      options: buildUniqueFourOptions(correct, [String(-ans), String(a + b), String(-(a + b))]),
      correctAnswer: correct,
      ruleTitle: 'Multiplication de nombres relatifs',
      explanation: `Le produit de deux nombres négatifs est positif : (${a}) × (${b}) = ${ans}.`,
      foxTip: 'Applique la règle des signes : deux signes identiques donnent un résultat positif !',
      isProcedural: true,
    };
  }
  if (mode === 1) {
    const b = randomInt(3, 9);
    const q = -randomInt(3, 9);
    const a = b * q;
    const correct = String(q);
    return {
      id,
      level: '4EME',
      notionId: 'c4_4e_ma_relatifs_fractions',
      competenceCode: 'C4-4E-MA-NUM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Calcule le quotient : (${a}) ÷ (+${b})`,
      textToSpeak: `Calcule le quotient ${a} divisé par ${b}`,
      options: buildUniqueFourOptions(correct, [String(-q), String(q - 1), String(q + 2)]),
      correctAnswer: correct,
      ruleTitle: 'Quotient de deux nombres relatifs',
      explanation: `Deux signes contraires donnent un quotient négatif : (${a}) ÷ (+${b}) = ${q}.`,
      foxTip: 'Détermine d’abord le signe du quotient, puis divise les distances à zéro !',
      isProcedural: true,
    };
  }
  const cases: Array<[number, number, number, number, string, string[]]> = [
    [2, 3, 5, 7, '14/15', ['10/21', '7/10', '15/14']],
    [3, 4, 5, 2, '3/10', ['15/8', '8/15', '10/3']],
    [4, 5, 3, 7, '28/15', ['12/35', '7/12', '15/28']],
    [5, 6, 7, 3, '5/14', ['35/18', '14/5', '12/9']],
  ];
  const [n1, d1, n2, d2, correct, wrongs] = cases[randomInt(0, cases.length - 1)];
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_ma_relatifs_fractions',
    competenceCode: 'C4-4E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Calcule et simplifie : (${n1}/${d1}) ÷ (${n2}/${d2})`,
    textToSpeak: `Calcule ${n1} sur ${d1} divisé par ${n2} sur ${d2}`,
    options: buildUniqueFourOptions(correct, wrongs),
    correctAnswer: correct,
    ruleTitle: 'Diviser par une fraction (multiplier par l’inverse)',
    explanation: `Diviser par ${n2}/${d2} revient à multiplier par son inverse ${d2}/${n2}, puis on simplifie : ${correct}.`,
    foxTip: 'Transforme la division en multiplication par l’inverse de la seconde fraction !',
    isProcedural: true,
  };
}

function generate4ePuissances(): Question {
  proceduralCounter++;
  const id = `proc_4e_ma_puis_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const a = randomInt(2, 6);
    const b = -randomInt(1, 5);
    const sum = a + b;
    const correct = `10^${sum}`;
    return {
      id,
      level: '4EME',
      notionId: 'c4_4e_ma_puissances',
      competenceCode: 'C4-4E-MA-NUM',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Écris sous la forme d’une seule puissance de 10 : 10^${a} × 10^(${b})`,
      textToSpeak: `Écris sous forme d’une seule puissance de 10 : 10 puissance ${a} fois 10 puissance ${b}`,
      options: buildUniqueFourOptions(correct, [`10^${a - b}`, `10^${a * b}`, `10^${sum + 1}`]),
      correctAnswer: correct,
      ruleTitle: 'Produit de puissances de 10',
      explanation: `On additionne les exposants : ${a} + (${b}) = ${sum}, donc 10^${sum}.`,
      foxTip: 'Pour multiplier deux puissances de 10, additionne leurs exposants en faisant attention aux signes !',
      isProcedural: true,
    };
  }
  const cases: Array<[string, string, string[]]> = [
    ['0,0042', '4,2 × 10⁻³', ['42 × 10⁻⁴', '4,2 × 10³', '0,42 × 10⁻²']],
    ['65 000', '6,5 × 10⁴', ['65 × 10³', '6,5 × 10⁻⁴', '6,5 × 10⁵']],
    ['0,000 81', '8,1 × 10⁻⁴', ['81 × 10⁻⁵', '8,1 × 10⁴', '8,1 × 10⁻³']],
    ['320 000', '3,2 × 10⁵', ['32 × 10⁴', '3,2 × 10⁶', '3,2 × 10⁻⁵']],
  ];
  const [val, correct, wrongs] = cases[randomInt(0, cases.length - 1)];
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_ma_puissances',
    competenceCode: 'C4-4E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Quelle est l’écriture scientifique du nombre ${val} ?`,
    textToSpeak: `Quelle est l’écriture scientifique de ${val} ?`,
    options: buildUniqueFourOptions(correct, wrongs),
    correctAnswer: correct,
    ruleTitle: 'Écriture scientifique a × 10ⁿ',
    explanation: `En écriture scientifique, le facteur devant × 10ⁿ est compris entre 1 et 10 : ${val} = ${correct}.`,
    foxTip: 'Place la virgule après le premier chiffre non nul et compte le nombre de rangs décalés !',
    isProcedural: true,
  };
}

function generate4eLitteralEquations(): Question {
  proceduralCounter++;
  const id = `proc_4e_ma_eq_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const x = randomInt(2, 8);
    const c = randomInt(1, 3);
    const a = c + randomInt(2, 4);
    const b = randomInt(2, 9);
    const d = (a - c) * x + b;
    const correct = String(x);
    return {
      id,
      level: '4EME',
      notionId: 'c4_4e_ma_litteral_equations',
      competenceCode: 'C4-4E-MA-LITT',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Résous l’équation du 1er degré : ${a}x + ${b} = ${c}x + ${d}`,
      textToSpeak: `Résous l’équation ${a} x plus ${b} égale ${c} x plus ${d}`,
      options: buildUniqueFourOptions(correct, [String(x + 1), String(x - 1), String(x + 2)]),
      correctAnswer: correct,
      ruleTitle: 'Résolution d’une équation ax + b = cx + d',
      explanation: `On regroupe les termes en x : (${a} − ${c})x = ${d} − ${b}, soit ${a - c}x = ${d - b}, donc x = ${x}.`,
      foxTip: 'Regroupe tous les termes en x d’un côté et les constantes de l’autre, puis divise !',
      isProcedural: true,
    };
  }
  const k = randomInt(2, 5);
  const a = randomInt(2, 4);
  const b = randomInt(2, 6);
  const correct = `${k * a}x − ${k * b}`;
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_ma_litteral_equations',
    competenceCode: 'C4-4E-MA-LITT',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Développe et réduis : ${k}(${a}x − ${b})`,
    textToSpeak: `Développe et réduis ${k} facteur de ${a} x moins ${b}`,
    options: buildUniqueFourOptions(correct, [
      `${k * a}x − ${b}`,
      `${k * a}x + ${k * b}`,
      `${k + a}x − ${k * b}`,
    ]),
    correctAnswer: correct,
    ruleTitle: 'Simple distributivité k(a − b)',
    explanation: `On distribue ${k} sur chaque terme : ${k} × ${a}x − ${k} × ${b} = ${correct}.`,
    foxTip: 'Multiplie le facteur devant la parenthèse par chacun des deux termes à l’intérieur !',
    isProcedural: true,
  };
}

function generate4ePythagore(): Question {
  proceduralCounter++;
  const id = `proc_4e_ma_pyth_${Date.now()}_${proceduralCounter}`;
  const triples: Array<[number, number, number]> = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [8, 15, 17],
    [9, 12, 15],
  ];
  const [a, b, c] = triples[randomInt(0, triples.length - 1)];
  const askHyp = randomInt(0, 1) === 0;
  if (askHyp) {
    const correct = `${c} cm`;
    return {
      id,
      level: '4EME',
      notionId: 'c4_4e_ma_pythagore',
      competenceCode: 'C4-4E-MA-PYTH',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Dans un triangle ABC rectangle en A, AB = ${a} cm et AC = ${b} cm. Quelle est la longueur de l’hypoténuse BC ?`,
      textToSpeak: `Dans un triangle rectangle en A, A B vaut ${a} centimètres et A C vaut ${b} centimètres. Quelle est la longueur de l’hypoténuse B C ?`,
      options: buildUniqueFourOptions(correct, [`${a + b} cm`, `${c + 2} cm`, `${c * c} cm`]),
      correctAnswer: correct,
      ruleTitle: 'Théorème de Pythagore — Calcul de l’hypoténuse',
      explanation: `BC² = AB² + AC² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, donc BC = √${c * c} = ${c} cm.`,
      foxTip: 'Additionne les carrés des deux côtés de l’angle droit, puis n’oublie pas la racine carrée !',
      isProcedural: true,
    };
  }
  const correct = `${b} cm`;
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_ma_pythagore',
    competenceCode: 'C4-4E-MA-PYTH',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Dans un triangle ABC rectangle en A, l’hypoténuse BC = ${c} cm et AB = ${a} cm. Calcule la longueur AC.`,
    textToSpeak: `Dans un triangle rectangle en A, l’hypoténuse B C vaut ${c} centimètres et A B vaut ${a} centimètres. Calcule A C.`,
    options: buildUniqueFourOptions(correct, [`${c - a} cm`, `${b + 2} cm`, `${b * b} cm`]),
    correctAnswer: correct,
    ruleTitle: 'Théorème de Pythagore — Côté de l’angle droit',
    explanation: `AC² = BC² − AB² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}, donc AC = √${b * b} = ${b} cm.`,
    foxTip: 'Pour un côté de l’angle droit, soustrais les carrés (hypoténuse² − autre côté²) puis prends la racine !',
    isProcedural: true,
  };
}

function generate4eVitessesStatsSolides(): Question {
  proceduralCounter++;
  const id = `proc_4e_ma_vit_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const v = [60, 80, 90, 100, 120][randomInt(0, 4)];
    const t = [1.5, 2, 2.5][randomInt(0, 2)];
    const d = v * t;
    const tLabel = t === 1.5 ? '1 h 30' : t === 2 ? '2 h' : '2 h 30';
    const correct = `${d} km`;
    return {
      id,
      level: '4EME',
      notionId: 'c4_4e_ma_vitesses_stats_solides',
      competenceCode: 'C4-4E-MA-LITT',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Un véhicule roule à une vitesse moyenne de ${v} km/h pendant ${tLabel}. Quelle distance parcourt-il ?`,
      textToSpeak: `Un véhicule roule à ${v} kilomètres par heure pendant ${tLabel}. Quelle distance parcourt-il ?`,
      options: buildUniqueFourOptions(correct, [`${d + v / 2} km`, `${d - 20} km`, `${v + 30} km`]),
      correctAnswer: correct,
      ruleTitle: 'Vitesse moyenne : d = v × t',
      explanation: `On convertit la durée en heures décimales (${tLabel} = ${t} h), puis d = v × t = ${v} × ${t} = ${d} km.`,
      foxTip: 'Convertis d’abord la durée en heures décimales, puis multiplie vitesse et temps !',
      isProcedural: true,
    };
  }
  const c = [3, 6, 9][randomInt(0, 2)];
  const h = randomInt(4, 10);
  const vol = (c * c * h) / 3;
  const correct = `${vol} cm³`;
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_ma_vitesses_stats_solides',
    competenceCode: 'C4-4E-MA-PYTH',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Calcule le volume d’une pyramide à base carrée de côté ${c} cm et de hauteur ${h} cm.`,
    textToSpeak: `Calcule le volume d’une pyramide à base carrée de côté ${c} centimètres et de hauteur ${h} centimètres.`,
    options: buildUniqueFourOptions(correct, [`${vol * 3} cm³`, `${c * h} cm³`, `${vol + c} cm³`]),
    correctAnswer: correct,
    ruleTitle: 'Volume d’une pyramide : V = (1/3) × A_base × h',
    explanation: `Aire de la base = ${c} × ${c} = ${c * c} cm². Volume = (${c * c} × ${h}) ÷ 3 = ${vol} cm³.`,
    foxTip: 'Calcule l’aire du carré de base, multiplie par la hauteur, et n’oublie pas de diviser par 3 !',
    isProcedural: true,
  };
}

function generate4ePcElectriciteSignaux(): Question {
  proceduralCounter++;
  const id = `proc_4e_sc_ohm_${Date.now()}_${proceduralCounter}`;
  const mode = randomInt(0, 1);
  if (mode === 0) {
    const r = [20, 40, 50, 100, 200][randomInt(0, 4)];
    const iVal = [0.1, 0.2, 0.25, 0.5][randomInt(0, 3)];
    const u = Number((r * iVal).toFixed(2));
    const correct = `${u} V`;
    return {
      id,
      level: '4EME',
      notionId: 'c4_4e_sc_pc_electricite_signaux',
      competenceCode: 'C4-4E-SC-OHM',
      category: 'brevet_sciences',
      type: 'multiple_choice',
      prompt: `Une résistance R = ${r} Ω est traversée par un courant I = ${String(iVal).replace('.', ',')} A. Quelle est la tension U à ses bornes ?`,
      textToSpeak: `Une résistance de ${r} ohms est traversée par un courant de ${iVal} ampères. Quelle est la tension U ?`,
      options: buildUniqueFourOptions(correct, [`${u * 2} V`, `${r / 10} V`, `${u + 5} V`]),
      correctAnswer: correct,
      ruleTitle: 'Loi d’Ohm : U = R × I',
      explanation: `D’après la loi d’Ohm, U = R × I = ${r} × ${String(iVal).replace('.', ',')} = ${u} V.`,
      foxTip: 'Applique directement la relation de la loi d’Ohm avec les unités SI (ohms et ampères) !',
      isProcedural: true,
    };
  }
  const t = randomInt(2, 6);
  const d = 340 * t;
  const correct = `${d} m`;
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_sc_pc_electricite_signaux',
    competenceCode: 'C4-4E-SC-OHM',
    category: 'brevet_sciences',
    type: 'multiple_choice',
    prompt: `Le son se propage dans l’air à 340 m/s. Si le tonnerre retentit ${t} secondes après l’éclair, à quelle distance se situe l’orage ?`,
    textToSpeak: `Le son se propage à 340 mètres par seconde. Si le tonnerre arrive ${t} secondes après l’éclair, à quelle distance est l’orage ?`,
    options: buildUniqueFourOptions(correct, [`${d / 2} m`, `${340 + t} m`, `${d + 340} m`]),
    correctAnswer: correct,
    ruleTitle: 'Vitesse du son et distance d’un orage',
    explanation: `La lumière arrive quasi instantanément, donc d = v_son × t = 340 × ${t} = ${d} m.`,
    foxTip: 'Multiplie la vitesse du son dans l’air par la durée écoulée entre l’éclair et le tonnerre !',
    isProcedural: true,
  };
}

function generate4eFrModesTemps(): Question {
  proceduralCounter++;
  const id = `proc_4e_fr_mod_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ prompt: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      prompt: 'Complète au subjonctif présent : « Bien qu’il ___ (avoir) raison, il reste calme. »',
      correct: 'ait',
      wrongs: ['aie', 'a', 'aura'],
      rule: 'Subjonctif présent d’avoir (3e pers. sing.)',
      exp: 'Après « bien que », on emploie le subjonctif présent : à la 3e personne du singulier, « avoir » s’écrit « ait » (sans -e).',
    },
    {
      prompt: 'Complète au subjonctif présent : « Pour que nous ___ (pouvoir) partir à l’heure, prépare ton sac. »',
      correct: 'puissions',
      wrongs: ['pouvons', 'pouvions', 'pourrons'],
      rule: 'Subjonctif présent du verbe pouvoir',
      exp: '« Pour que » impose le subjonctif présent : « que nous puissions ».',
    },
    {
      prompt: 'Complète au subjonctif présent : « Avant qu’elle ___ (savoir) la nouvelle, prévenons-la. »',
      correct: 'sache',
      wrongs: ['sait', 'saura', 'savait'],
      rule: 'Subjonctif présent du verbe savoir',
      exp: 'Après « avant que », le verbe se met au subjonctif présent : « qu’elle sache ».',
    },
    {
      prompt: 'Complète correctement le système hypothétique : « Si tu ___ (prévenir) plus tôt, nous aurions attendu. »',
      correct: 'avais prévenu',
      wrongs: ['aurais prévenu', 'préviendrais', 'prévins'],
      rule: 'Concordance : Si + plus-que-parfait → conditionnel passé',
      exp: 'Dans une hypothèse au passé, la subordonnée en « si » est au plus-que-parfait (jamais au conditionnel).',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_fr_modes_temps',
    competenceCode: 'C4-4E-FR-LANG',
    category: 'brevet_francais',
    type: 'multiple_choice',
    prompt: pick.prompt,
    textToSpeak: pick.prompt,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Repère la conjonction (« bien que », « pour que », « si ») pour choisir le bon mode verbal !',
    isProcedural: true,
  };
}

function generate4eEnPresentPerfect(): Question {
  proceduralCounter++;
  const id = `proc_4e_en_pp_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'She has lived in Dublin ... 2020.',
      correct: 'since',
      wrongs: ['for', 'ago', 'during'],
      rule: 'Present Perfect: SINCE + starting point',
      exp: '2020 est un point de départ précis dans le passé : on utilise « since ».',
    },
    {
      sentence: 'They have played rugby ... five years.',
      correct: 'for',
      wrongs: ['since', 'ago', 'from'],
      rule: 'Present Perfect: FOR + duration',
      exp: '« five years » est une durée mesurée : on utilise « for ».',
    },
    {
      sentence: 'Have you finished your science project ...?',
      correct: 'yet',
      wrongs: ['already', 'ever', 'since'],
      rule: 'Present Perfect: YET in questions',
      exp: 'En fin de question au Present Perfect (« déjà »), on emploie « yet ».',
    },
    {
      sentence: 'In 1969, astronauts ... on the Moon. (walk)',
      correct: 'walked',
      wrongs: ['have walked', 'has walked', 'are walking'],
      rule: 'Past Simple with a dated past event',
      exp: 'Avec une date précise révolue (« In 1969 »), on emploie obligatoirement le prétérit simple : « walked ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_en_present_perfect',
    competenceCode: 'C4-4E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complète en anglais : « ${pick.sentence} »`,
    textToSpeak: `Complete in English: ${pick.sentence.replace('...', 'blank')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Distinguish duration vs starting point, or check if a precise past date is given!',
    isProcedural: true,
  };
}

function generate4eEnModauxPassif(): Question {
  proceduralCounter++;
  const id = `proc_4e_en_mod_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'Take a jacket: it ... rain later this afternoon. (possibility)',
      correct: 'might',
      wrongs: ['mustn’t', 'has to', 'is'],
      rule: 'Modal of probability: MIGHT',
      exp: 'Pour exprimer une possibilité incertaine, on utilise « might + base verbale ».',
    },
    {
      sentence: 'This famous bridge ... built in 1889.',
      correct: 'was',
      wrongs: ['is', 'were', 'has'],
      rule: 'Passive voice in the past simple',
      exp: 'Avec une date passée (1889) et un sujet singulier (« This famous bridge »), on utilise « was + participe passé ».',
    },
    {
      sentence: 'Tomorrow is Sunday, so we ... wake up early. (not necessary)',
      correct: 'don’t have to',
      wrongs: ['mustn’t', 'shouldn’t to', 'can’t to'],
      rule: 'Absence of obligation: DON’T HAVE TO',
      exp: '« Don’t have to » exprime l’absence d’obligation (différent de « mustn’t » qui exprime l’interdiction).',
    },
    {
      sentence: 'The scientist ... discovered this vaccine won a prize.',
      correct: 'who',
      wrongs: ['which', 'where', 'what'],
      rule: 'Relative pronoun WHO for a person',
      exp: 'L’antécédent « The scientist » désigne une personne : le pronom relatif sujet est « who ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_en_modaux_passif',
    competenceCode: 'C4-4E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complète en anglais : « ${pick.sentence} »`,
    textToSpeak: `Complete in English: ${pick.sentence.replace('...', 'blank')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Repère le sens attendu (probabilité, absence d’obligation, passif daté ou antécédent humain) !',
    isProcedural: true,
  };
}

function generate4eEsPasses(): Question {
  proceduralCounter++;
  const id = `proc_4e_es_pas_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'Ayer nosotros ... al museo del Prado. (ir)',
      correct: 'fuimos',
      wrongs: ['vamos', 'hemos ido', 'íbamos'],
      rule: 'Pretérito indefinido irrégulier de IR',
      exp: 'Avec « ayer » (fait passé daté), on utilise le pretérito indefinido : « nosotros fuimos ».',
    },
    {
      sentence: 'Esta semana, yo he ... un libro muy interesante. (escribir)',
      correct: 'escrito',
      wrongs: ['escribido', 'escribo', 'escribí'],
      rule: 'Participe passé irrégulier : escribir → escrito',
      exp: 'Le participe passé irrégulier du verbe « escribir » est « escrito ».',
    },
    {
      sentence: 'El año pasado, Elena ... a Valencia en tren. (viajar)',
      correct: 'viajó',
      wrongs: ['viaja', 'viajaba', 'ha viajado'],
      rule: 'Pretérito indefinido régulier (-AR, 3e pers. sing.)',
      exp: 'Avec « el año pasado », on emploie le passé simple : « viajó » (avec accent sur le ó).',
    },
    {
      sentence: 'Cuando era niño, mi abuelo ... en un pueblo pequeño. (vivir)',
      correct: 'vivía',
      wrongs: ['vivió', 'vive', 'ha vivido'],
      rule: 'Imparfait régulier (-IR) pour une habitude passée',
      exp: 'Pour décrire un état durable dans le passé (« Cuando era niño »), on emploie l’imparfait en -ía : « vivía ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_es_passes',
    competenceCode: 'C4-4E-LV-ESP',
    category: 'brevet_espagnol',
    type: 'multiple_choice',
    prompt: `Complète en espagnol : « ${pick.sentence} »`,
    textToSpeak: `Complète en espagnol : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Observe le marqueur temporel (hoy / esta semana vs ayer / el año pasado) pour choisir le bon passé !',
    isProcedural: true,
  };
}

function generate4eEsPorParaPronoms(): Question {
  proceduralCounter++;
  const id = `proc_4e_es_por_${Date.now()}_${proceduralCounter}`;
  const items: Array<{ sentence: string; correct: string; wrongs: string[]; rule: string; exp: string }> = [
    {
      sentence: 'Estudio mucho ... aprobar el examen de historia.',
      correct: 'para',
      wrongs: ['por', 'en', 'de'],
      rule: 'PARA pour exprimer le but',
      exp: 'Devant un infinitif exprimant un objectif (« afin de réussir »), on emploie toujours « para ».',
    },
    {
      sentence: 'Paseamos ... el parque después de las clases.',
      correct: 'por',
      wrongs: ['para', 'a', 'desde'],
      rule: 'POR pour le lieu de passage',
      exp: 'Pour indiquer un lieu de passage ou une promenade à travers un espace, on emploie « por ».',
    },
    {
      sentence: 'Granada ... en el sur de España, en Andalucía.',
      correct: 'está',
      wrongs: ['es', 'hay', 'son'],
      rule: 'ESTAR pour situer un lieu géographique',
      exp: 'En espagnol, la localisation géographique utilise systématiquement le verbe « estar » (« está »).',
    },
    {
      sentence: 'Ahora mismo, mis compañeros están ... un cartel. (preparar)',
      correct: 'preparando',
      wrongs: ['preparado', 'preparar', 'preparen'],
      rule: 'Action en cours : ESTAR + gérondif (-ando)',
      exp: 'Avec « estar » pour une action en cours, un verbe en -AR prend la terminaison -ando : « preparando ».',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '4EME',
    notionId: 'c4_4e_es_por_para_pronoms',
    competenceCode: 'C4-4E-LV-ESP',
    category: 'brevet_espagnol',
    type: 'multiple_choice',
    prompt: `Complète en espagnol : « ${pick.sentence} »`,
    textToSpeak: `Complète en espagnol : ${pick.sentence.replace('...', 'blanc')}`,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: pick.rule,
    explanation: pick.exp,
    foxTip: 'Identifie s’il s’agit d’un but, d’un lieu de passage, d’une localisation ou d’une action en cours !',
    isProcedural: true,
  };
}

/**
 * Patrons procéduraux dédiés à la 3ème • Brevet DNB (Lot 4D-3 — 15 micro-notions).
 */
function generate3eArithmetique(): Question {
  const id = `proc_3e_arith_${Date.now()}_${randomInt(100, 999)}`;
  const cases = [
    { n: 36, decomp: '2² × 3²', wrongs: ['2³ × 3', '2 × 3³', '4 × 9'] },
    { n: 45, decomp: '3² × 5', wrongs: ['3 × 5²', '9 × 5', '2 × 3 × 5'] },
    { n: 60, decomp: '2² × 3 × 5', wrongs: ['2³ × 3 × 5', '2 × 3² × 5', '4 × 3 × 5'] },
    { n: 72, decomp: '2³ × 3²', wrongs: ['2² × 3³', '8 × 9', '2⁴ × 3'] },
    { n: 84, decomp: '2² × 3 × 7', wrongs: ['2³ × 3 × 7', '4 × 21', '2 × 3² × 7'] },
    { n: 90, decomp: '2 × 3² × 5', wrongs: ['2² × 3 × 5', '9 × 10', '2 × 3 × 5²'] },
  ];
  const pick = cases[randomInt(0, cases.length - 1)];
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_ma_arithmetique',
    competenceCode: 'C4-3E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Quelle est la décomposition de ${pick.n} en produit de facteurs premiers ?`,
    textToSpeak: `Quelle est la décomposition de ${pick.n} en produit de facteurs premiers ?`,
    options: buildUniqueFourOptions(pick.decomp, pick.wrongs),
    correctAnswer: pick.decomp,
    ruleTitle: 'Décomposition en produit de facteurs premiers',
    explanation: `En divisant successivement ${pick.n} par les nombres premiers (2, 3, 5, 7…), on obtient uniquement des facteurs premiers : ${pick.n} = ${pick.decomp}.`,
    foxTip: 'Vérifie que chaque facteur écrit est bien un nombre premier et recalcule le produit !',
    isProcedural: true,
  };
}

function generate3eCalculLitteral(): Question {
  const id = `proc_3e_litt_${Date.now()}_${randomInt(100, 999)}`;
  const a = randomInt(2, 6);
  const b = randomInt(2, 9);
  const a2 = a * a;
  const b2 = b * b;
  const correct = `(${a}x − ${b})(${a}x + ${b})`;
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_ma_calcul_litteral',
    competenceCode: 'C4-3E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Factorise l’expression suivante à l’aide d’une identité remarquable : ${a2}x² − ${b2}`,
    textToSpeak: `Factorise l’expression ${a2} x au carré moins ${b2}.`,
    options: buildUniqueFourOptions(correct, [
      `(${a2}x − ${b})(${a2}x + ${b})`,
      `(${a}x − ${b})²`,
      `(${a}x − ${b2})(${a}x + ${b2})`,
    ]),
    correctAnswer: correct,
    ruleTitle: 'Factorisation avec l’identité a² − b²',
    explanation: `On reconnaît a² − b² = (${a}x)² − ${b}², qui se factorise en (a − b)(a + b) = ${correct}.`,
    foxTip: 'Identifie les racines carrées de chaque terme avant d’appliquer la différence de deux carrés.',
    isProcedural: true,
  };
}

function generate3eEquations(): Question {
  const id = `proc_3e_eq_${Date.now()}_${randomInt(100, 999)}`;
  const r1 = randomInt(2, 8);
  const r2 = randomInt(2, 8);
  const correct = `${r1} et −${r2}`;
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_ma_equations',
    competenceCode: 'C4-3E-MA-NUM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Quelles sont les solutions de l’équation-produit nul (x − ${r1})(x + ${r2}) = 0 ?`,
    textToSpeak: `Quelles sont les solutions de l’équation produit nul x moins ${r1} facteur de x plus ${r2} égal zéro ?`,
    options: buildUniqueFourOptions(correct, [
      `−${r1} et ${r2}`,
      `${r1} et ${r2}`,
      `−${r1} et −${r2}`,
    ]),
    correctAnswer: correct,
    ruleTitle: 'Résolution d’une équation-produit nul',
    explanation: `Un produit est nul si l’un de ses facteurs est nul : x − ${r1} = 0 donne x = ${r1}, et x + ${r2} = 0 donne x = −${r2}.`,
    foxTip: 'Ne développe pas : résous séparément chaque parenthèse égale à zéro en faisant attention aux signes.',
    isProcedural: true,
  };
}

function generate3eFonctions(): Question {
  const id = `proc_3e_fonc_${Date.now()}_${randomInt(100, 999)}`;
  const a = randomInt(2, 6);
  const b = randomInt(1, 9);
  const x = randomInt(-4, 6);
  const y = a * x + b;
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_ma_fonctions',
    competenceCode: 'C4-3E-MA-FONC',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Soit la fonction affine f(x) = ${a}x + ${b}. Quelle est l’image de ${x} par f ?`,
    textToSpeak: `Soit la fonction affine f de x égal ${a} x plus ${b}. Quelle est l’image de ${x} par f ?`,
    options: buildUniqueFourOptions(String(y), [
      String(a * x - b),
      String(y + a),
      String(a + x + b),
    ]),
    correctAnswer: String(y),
    ruleTitle: 'Calcul de l’image par une fonction affine',
    explanation: `Pour calculer l’image de ${x}, on remplace x par ${x} : f(${x}) = ${a} × (${x}) + ${b} = ${y}.`,
    foxTip: 'Remplace x par la valeur donnée en respectant la priorité de la multiplication.',
    isProcedural: true,
  };
}

function generate3eStatsProbas(): Question {
  const id = `proc_3e_stat_${Date.now()}_${randomInt(100, 999)}`;
  const a = randomInt(6, 12);
  const b = a + randomInt(2, 5);
  const c = b + randomInt(1, 4);
  const d = c + randomInt(2, 5);
  const e = d + randomInt(1, 4);
  const etendue = e - a;
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_ma_stats_probas',
    competenceCode: 'C4-3E-MA-FONC',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `On relève la série de notes : ${b} ; ${e} ; ${a} ; ${d} ; ${c}. Quelle est l’étendue de cette série ?`,
    textToSpeak: `On relève la série de notes ${b}, ${e}, ${a}, ${d}, ${c}. Quelle est l’étendue de cette série ?`,
    options: buildUniqueFourOptions(String(etendue), [
      String(c),
      String(etendue + 2),
      String(Math.max(1, etendue - 2)),
    ]),
    correctAnswer: String(etendue),
    ruleTitle: 'Calcul de l’étendue d’une série statistique',
    explanation: `L’étendue est l’écart entre la plus grande valeur (${e}) et la plus petite valeur (${a}) : ${e} − ${a} = ${etendue}.`,
    foxTip: 'Repère la valeur maximale et la valeur minimale, puis calcule leur différence.',
    isProcedural: true,
  };
}

function generate3eThales(): Question {
  const id = `proc_3e_thales_${Date.now()}_${randomInt(100, 999)}`;
  const k = randomInt(2, 4);
  const am = randomInt(3, 6);
  const ab = am * k;
  const mn = randomInt(2, 5);
  const bc = mn * k;
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_ma_thales_homotheties',
    competenceCode: 'C4-3E-MA-GEOM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: `Dans un triangle ABC, (MN) // (BC) avec AM = ${am} cm, AB = ${ab} cm et BC = ${bc} cm. Calcule la longueur MN.`,
    textToSpeak: `Dans un triangle A B C, M N parallèle à B C avec A M égal ${am} centimètres, A B égal ${ab} centimètres et B C égal ${bc} centimètres. Calcule M N.`,
    options: buildUniqueFourOptions(`${mn} cm`, [
      `${mn * 2} cm`,
      `${mn + 2} cm`,
      `${Math.max(1, mn - 1)} cm`,
    ]),
    correctAnswer: `${mn} cm`,
    ruleTitle: 'Calcul de longueur par le théorème de Thalès',
    explanation: `D’après le théorème de Thalès, AM/AB = MN/BC, soit ${am}/${ab} = MN/${bc}. On obtient MN = (${am} × ${bc}) ÷ ${ab} = ${mn} cm.`,
    foxTip: 'Écris l’égalité des rapports Petit / Grand depuis le sommet commun, puis fais le produit en croix.',
    isProcedural: true,
  };
}

function generate3eTrigoPythagore(): Question {
  const id = `proc_3e_trigo_${Date.now()}_${randomInt(100, 999)}`;
  const items = [
    {
      prompt: 'Dans un triangle ABC rectangle en A, quel rapport trigonométrique exprime cos(B̂) ?',
      correct: 'AB / BC (Adjacent / Hypoténuse)',
      wrongs: ['AC / BC (Opposé / Hypoténuse)', 'AC / AB (Opposé / Adjacent)', 'BC / AB (Hypoténuse / Adjacent)'],
      exp: 'Dans ABC rectangle en A, BC est l’hypoténuse et AB est le côté adjacent à l’angle B̂ : cos(B̂) = AB / BC.',
    },
    {
      prompt: 'Dans un triangle ABC rectangle en A, quel rapport trigonométrique exprime sin(B̂) ?',
      correct: 'AC / BC (Opposé / Hypoténuse)',
      wrongs: ['AB / BC (Adjacent / Hypoténuse)', 'AC / AB (Opposé / Adjacent)', 'BC / AC (Hypoténuse / Opposé)'],
      exp: 'Dans ABC rectangle en A, AC est le côté opposé à l’angle B̂ et BC est l’hypoténuse : sin(B̂) = AC / BC.',
    },
    {
      prompt: 'Dans un triangle ABC rectangle en A, quel rapport trigonométrique exprime tan(B̂) ?',
      correct: 'AC / AB (Opposé / Adjacent)',
      wrongs: ['AB / BC (Adjacent / Hypoténuse)', 'AC / BC (Opposé / Hypoténuse)', 'AB / AC (Adjacent / Opposé)'],
      exp: 'La tangente d’un angle aigu vaut Opposé / Adjacent : pour B̂, tan(B̂) = AC / AB.',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_ma_trigo_pythagore',
    competenceCode: 'C4-3E-MA-GEOM',
    category: 'brevet_maths',
    type: 'multiple_choice',
    prompt: pick.prompt,
    textToSpeak: pick.prompt,
    options: buildUniqueFourOptions(pick.correct, pick.wrongs),
    correctAnswer: pick.correct,
    ruleTitle: 'Trigonométrie SOH-CAH-TOA dans le triangle rectangle',
    explanation: pick.exp,
    foxTip: 'Repère d’abord l’hypoténuse face à l’angle droit, puis applique le repère SOH-CAH-TOA.',
    isProcedural: true,
  };
}

function generate3ePcChimie(): Question {
  const id = `proc_3e_chim_${Date.now()}_${randomInt(100, 999)}`;
  const items = [
    { p: 'Un atome de magnésium perd 2 électrons. Quelle est la formule de l’ion formé ?', c: 'Mg²⁺', w: ['Mg²⁻', 'Mg⁺', 'Mg⁻'], e: 'En perdant 2 électrons négatifs, l’atome porte un excès de 2 charges positives : c’est le cation Mg²⁺.' },
    { p: 'Un atome de chlore gagne 1 électron. Quelle est la formule de l’ion formé ?', c: 'Cl⁻', w: ['Cl⁺', 'Cl²⁻', 'Cl²⁺'], e: 'En gagnant 1 électron négatif, l’atome devient l’anion chlorure Cl⁻.' },
    { p: 'Une solution aqueuse possède un pH égal à 3. Quelle est sa nature chimique ?', c: 'Acide (majorité d’ions H⁺)', w: ['Basique (majorité d’ions HO⁻)', 'Neutre (pH = 7)', 'Purement gazeuse'], e: 'Un pH strictement inférieur à 7 caractérise une solution acide contenant majoritairement des ions hydrogène H⁺.' },
    { p: 'Une solution aqueuse possède un pH égal à 11. Quelle est sa nature chimique ?', c: 'Basique (majorité d’ions HO⁻)', w: ['Acide (majorité d’ions H⁺)', 'Neutre (pH = 7)', 'Saturée en dioxygène'], e: 'Un pH strictement supérieur à 7 caractérise une solution basique contenant majoritairement des ions hydroxyde HO⁻.' },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_sc_pc_chimie',
    competenceCode: 'C4-3E-SC-DNB',
    category: 'brevet_sciences',
    type: 'multiple_choice',
    prompt: pick.p,
    textToSpeak: pick.p,
    options: buildUniqueFourOptions(pick.c, pick.w),
    correctAnswer: pick.c,
    ruleTitle: 'Physique-Chimie — Ions et échelle de pH',
    explanation: pick.e,
    foxTip: 'Rappelle-toi qu’un électron est négatif et que le repère neutre de l’échelle de pH vaut 7.',
    isProcedural: true,
  };
}

function generate3ePcMecanique(): Question {
  const id = `proc_3e_meca_${Date.now()}_${randomInt(100, 999)}`;
  const m = randomInt(4, 15) * 10;
  const p = m * 10;
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_sc_pc_mecanique',
    competenceCode: 'C4-3E-SC-DNB',
    category: 'brevet_sciences',
    type: 'multiple_choice',
    prompt: `Sur Terre (en prenant g = 10 N/kg), quel est le poids P d’un objet de masse m = ${m} kg ?`,
    textToSpeak: `Sur Terre avec g égal 10 newtons par kilogramme, quel est le poids d’un objet de masse ${m} kilogrammes ?`,
    options: buildUniqueFourOptions(`${p} N`, [
      `${m} N`,
      `${m / 10} N`,
      `${p * 10} N`,
    ]),
    correctAnswer: `${p} N`,
    ruleTitle: 'Physique-Chimie — Calcul du poids P = m × g',
    explanation: `On applique la relation P = m × g avec m en kg et g en N/kg : P = ${m} × 10 = ${p} N.`,
    foxTip: 'Multiplie la masse en kilogrammes par l’intensité de la pesanteur g (en N/kg).',
    isProcedural: true,
  };
}

function generate3ePcElectricite(): Question {
  const id = `proc_3e_elec_${Date.now()}_${randomInt(100, 999)}`;
  const u = 230;
  const i = randomInt(2, 9);
  const p = u * i;
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_sc_pc_electricite',
    competenceCode: 'C4-3E-SC-DNB',
    category: 'brevet_sciences',
    type: 'multiple_choice',
    prompt: `Un appareil branché sur le secteur (U = ${u} V) est traversé par un courant I = ${i} A. Calcule sa puissance électrique P.`,
    textToSpeak: `Un appareil sous ${u} volts est traversé par ${i} ampères. Calcule sa puissance électrique P.`,
    options: buildUniqueFourOptions(`${p} W`, [
      `${u + i} W`,
      `${Math.round(u / i)} W`,
      `${p + 230} W`,
    ]),
    correctAnswer: `${p} W`,
    ruleTitle: 'Physique-Chimie — Puissance électrique P = U × I',
    explanation: `On utilise la formule P = U × I (en watts) : P = ${u} × ${i} = ${p} W.`,
    foxTip: 'Applique la relation entre puissance en watts, tension en volts et intensité en ampères.',
    isProcedural: true,
  };
}

function generate3eFrConjugaisonVoix(): Question {
  const id = `proc_3e_fr_voix_${Date.now()}_${randomInt(100, 999)}`;
  const items = [
    {
      p: 'Mets à la voix passive en conservant le temps : « Les élèves préparent l’exposition. »',
      c: 'L’exposition est préparée par les élèves.',
      w: ['L’exposition fut préparée par les élèves.', 'L’exposition était préparée par les élèves.', 'L’exposition a été préparée par les élèves.'],
      e: '« Préparent » est au présent de l’indicatif : l’auxiliaire « être » se conjugue donc au présent (« est préparée »).',
    },
    {
      p: 'Mets à la voix passive en conservant le temps : « L’architecte dessina ce musée. »',
      c: 'Ce musée fut dessiné par l’architecte.',
      w: ['Ce musée est dessiné par l’architecte.', 'Ce musée était dessiné par l’architecte.', 'Ce musée sera dessiné par l’architecte.'],
      e: '« Dessina » est au passé simple : l’auxiliaire « être » se conjugue au passé simple (« fut dessiné »).',
    },
    {
      p: 'Mets à la voix passive en conservant le temps : « On annoncera les résultats demain. »',
      c: 'Les résultats seront annoncés demain.',
      w: ['Les résultats sont annoncés demain.', 'Les résultats seraient annoncés demain.', 'Les résultats furent annoncés demain.'],
      e: '« Annoncera » est au futur simple : « être » se met au futur simple (« seront annoncés ») et le pronom « on » disparaît.',
    },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_fr_conjugaison_voix',
    competenceCode: 'C4-3E-FR-LANG',
    category: 'brevet_francais',
    type: 'multiple_choice',
    prompt: pick.p,
    textToSpeak: pick.p,
    options: buildUniqueFourOptions(pick.c, pick.w),
    correctAnswer: pick.c,
    ruleTitle: 'Transformation voix active → voix passive',
    explanation: pick.e,
    foxTip: 'Identifie le temps exact du verbe actif et conjugue l’auxiliaire « être » à ce même temps.',
    isProcedural: true,
  };
}

function generate3eEnTempsRecit(): Question {
  const id = `proc_3e_en_tps_${Date.now()}_${randomInt(100, 999)}`;
  const items = [
    { s: 'When I arrived at the station, the train ___ already left.', c: 'had', w: ['has', 'was', 'did'], e: 'Le départ du train est antérieur à l’arrivée au passé : on emploie le Past Perfect (had + participe passé).' },
    { s: 'She ___ lived in Dublin since 2019.', c: 'has', w: ['have', 'had', 'is'], e: 'Avec « since » (durée reliée au présent) et la 3e personne du singulier, on utilise le Present Perfect : « has lived ».' },
    { s: 'Did you ___ the documentary last night?', c: 'watch', w: ['watched', 'watching', 'watches'], e: 'Après l’auxiliaire « Did », le verbe reste toujours à la base verbale : « watch ».' },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_en_temps_recit',
    competenceCode: 'C4-3E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complète en anglais : « ${pick.s} »`,
    textToSpeak: `Complète en anglais : ${pick.s.replace('___', 'blanc')}`,
    options: buildUniqueFourOptions(pick.c, pick.w),
    correctAnswer: pick.c,
    ruleTitle: 'Anglais DNB — Temps du récit et antériorité',
    explanation: pick.e,
    foxTip: 'Repère les marqueurs temporels (when, since, did) pour choisir l’auxiliaire ou la forme verbale exacte.',
    isProcedural: true,
  };
}

function generate3eEnPassifIndirect(): Question {
  const id = `proc_3e_en_pass_${Date.now()}_${randomInt(100, 999)}`;
  const items = [
    { s: 'If I were you, I ___ accept this opportunity.', c: 'would', w: ['will', 'am', 'did'], e: 'Au conditionnel type 2 (If + prétérit), la proposition principale utilise « would + base verbale ».' },
    { s: 'This bridge ___ built in 1889.', c: 'was', w: ['is', 'were', 'has'], e: 'Voix passive au passé (date précise 1889, sujet singulier) : « was built ».' },
    { s: 'She told me that she ___ call me later.', c: 'would', w: ['will', 'calls', 'is'], e: 'Au discours indirect introduit par un verbe au passé (told), « will » recule en « would ».' },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_en_passif_indirect',
    competenceCode: 'C4-3E-LV-ANG',
    category: 'brevet_anglais',
    type: 'multiple_choice',
    prompt: `Complète en anglais : « ${pick.s} »`,
    textToSpeak: `Complète en anglais : ${pick.s.replace('___', 'blanc')}`,
    options: buildUniqueFourOptions(pick.c, pick.w),
    correctAnswer: pick.c,
    ruleTitle: 'Anglais DNB — Voix passive, conditionnel et discours indirect',
    explanation: pick.e,
    foxTip: 'Vérifie le temps du verbe principal ou la structure en « If + prétérit » pour respecter la concordance.',
    isProcedural: true,
  };
}

function generate3eEsTempsPasses(): Question {
  const id = `proc_3e_es_tps_${Date.now()}_${randomInt(100, 999)}`;
  const items = [
    { s: 'Ayer nosotros ___ (visitar) el museo del Prado.', c: 'visitamos', w: ['hemos visitado', 'visitábamos', 'visitaremos'], e: '« Ayer » indique une action passée datée et terminée : on emploie le passé simple (visitamos).' },
    { s: 'Esta mañana yo ___ (escribir) un correo importante.', c: 'he escrito', w: ['escribí', 'escribía', 'he escribido'], e: '« Esta mañana » appartient à une période non achevée : passé composé avec participe passé irrégulier « escrito ».' },
    { s: 'De pequeño, mi abuelo siempre ___ (jugar) al ajedrez.', c: 'jugaba', w: ['jugó', 'ha jugado', 'juega'], e: 'Pour une habitude passée (« de pequeño, siempre »), on emploie l’imparfait : « jugaba ».' },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_es_temps_passes',
    competenceCode: 'C4-3E-LV-ESP',
    category: 'brevet_espagnol',
    type: 'multiple_choice',
    prompt: `Complète en espagnol : « ${pick.s} »`,
    textToSpeak: `Complète en espagnol : ${pick.s.replace('___', 'blanc')}`,
    options: buildUniqueFourOptions(pick.c, pick.w),
    correctAnswer: pick.c,
    ruleTitle: 'Espagnol DNB — Emploi des temps du passé',
    explanation: pick.e,
    foxTip: 'Repère le marqueur temporel (ayer, esta mañana, siempre) pour choisir le temps du passé approprié.',
    isProcedural: true,
  };
}

function generate3eEsSubjonctifImperatif(): Question {
  const id = `proc_3e_es_subj_${Date.now()}_${randomInt(100, 999)}`;
  const items = [
    { s: '¡No ___ (hablar, tú) tan rápido, por favor!', c: 'hables', w: ['hablas', 'habla', 'hablarás'], e: 'La défense (impératif négatif) se forme toujours avec « No + subjonctif présent » : -AR passe en -es → hables.' },
    { s: '¡No ___ (salir, tú) sin tu abrigo!', c: 'salgas', w: ['sales', 'sal', 'salías'], e: 'À la défense, « salir » au subjonctif présent (radical de salgo) donne « ¡No salgas! ».' },
    { s: '¡___ (venir, tú) conmigo ahora mismo!', c: 'Ven', w: ['Viene', 'Vengas', 'Vienes'], e: '« Venir » fait partie des 8 impératifs affirmatifs courts irréguliers à la 2e personne : « ¡Ven! ».' },
  ];
  const pick = items[randomInt(0, items.length - 1)];
  return {
    id,
    level: '3EME',
    notionId: 'c4_3e_es_subjonctif_imperatif',
    competenceCode: 'C4-3E-LV-ESP',
    category: 'brevet_espagnol',
    type: 'multiple_choice',
    prompt: `Complète en espagnol : « ${pick.s} »`,
    textToSpeak: `Complète en espagnol : ${pick.s.replace('___', 'blanc')}`,
    options: buildUniqueFourOptions(pick.c, pick.w),
    correctAnswer: pick.c,
    ruleTitle: 'Espagnol DNB — Impératif affirmatif et défense (subjonctif)',
    explanation: pick.e,
    foxTip: 'Distingue l’ordre affirmatif (forme courte à tú) de l’interdiction après « No » (subjonctif présent).',
    isProcedural: true,
  };
}

/**
 * Registre des patrons procéduraux dédiés par micro-notion (`notionId`).
 * Lots 4B-1..4D-3 : 8 CE1 + 9 CE2 + 12 CM1 + 11 CM2 + 11 6EME + 11 5EME + 11 4EME + 15 3EME.
 */
const PROCEDURAL_GENERATORS_BY_NOTION: Record<string, NotionProceduralGenerator> = {
  ce1_ma_astuces_calcul: (level) => (level === 'CE1' ? generateCe1AstucesCalcul() : null),
  ce1_ma_amis_10_20: (level) => (level === 'CE1' ? generateCe1Amis1020() : null),
  ce1_ma_doubles_moities: (level) => (level === 'CE1' ? generateCe1DoublesMoities() : null),
  ce1_ma_numeration_1000: (level) => (level === 'CE1' ? generateCe1Numeration1000() : null),
  ce1_ma_tables_2_5: (level) => (level === 'CE1' ? generateCe1Tables25() : null),
  ce1_ma_heure: (level) => (level === 'CE1' ? generateCe1Heure() : null),
  ce1_fr_etre_avoir_present: (level) => (level === 'CE1' ? generateCe1EtreAvoirPresent() : null),
  ce1_fr_present_er: (level) => (level === 'CE1' ? generateCe1PresentEr() : null),
  ce2_ma_numeration_10000: (level) => (level === 'CE2' ? generateCe2Numeration10000() : null),
  ce2_ma_comp100_quarts: (level) => (level === 'CE2' ? generateCe2Comp100Quarts() : null),
  ce2_ma_tables_6_9: (level) => (level === 'CE2' ? generateCe2Tables69() : null),
  ce2_ma_heure_durees: (level) => (level === 'CE2' ? generateCe2HeureDurees() : null),
  ce2_fr_etre_avoir_present: (level) => (level === 'CE2' ? generateCe2EtreAvoirPresent() : null),
  ce2_fr_etre_avoir_futur_imp: (level) => (level === 'CE2' ? generateCe2EtreAvoirFuturImp() : null),
  ce2_fr_present: (level) => (level === 'CE2' ? generateCe2Present() : null),
  ce2_fr_futur: (level) => (level === 'CE2' ? generateCe2Futur() : null),
  ce2_fr_imparfait: (level) => (level === 'CE2' ? generateCe2Imparfait() : null),
  cm1_ma_mult: (level) => (level === 'CM1' ? generateCm1TablesMult() : null),
  cm1_ma_calc: (level) => (level === 'CM1' ? generateCm1GrandsNombresCalc() : null),
  cm1_ma_calcul_mental: (level) => (level === 'CM1' ? generateCm1CalculMental() : null),
  cm1_ma_division_ops: (level) => (level === 'CM1' ? generateCm1DivisionOps() : null),
  cm1_ma_frac_dec: (level) => (level === 'CM1' ? generateCm1FracDec() : null),
  cm1_ma_mes: (level) => (level === 'CM1' ? generateCm1MesuresConv() : null),
  cm1_ma_heur: (level) => (level === 'CM1' ? generateCm1Heure() : null),
  cm1_fr_etrav: (level) => (level === 'CM1' ? generateCm1EtreAvoirPresent() : null),
  cm1_fr_etrav_temps: (level) => (level === 'CM1' ? generateCm1EtreAvoirTemps() : null),
  cm1_fr_conj: (level) => (level === 'CM1' ? generateCm1PresentFutur() : null),
  cm1_fr_conj_passe: (level) => (level === 'CM1' ? generateCm1Passe() : null),
  cm1_fr_imp: (level) => (level === 'CM1' ? generateCm1Imparfait() : null),
  cm2_ma_grands_nombres: (level) => (level === 'CM2' ? generateCm2GrandsNombres() : null),
  cm2_ma_operations_decimaux: (level) => (level === 'CM2' ? generateCm2OperationsDecimaux() : null),
  cm2_ma_calcul_mental: (level) => (level === 'CM2' ? generateCm2CalculMental() : null),
  cm2_ma_tables_mult: (level) => (level === 'CM2' ? generateCm2TablesMult() : null),
  cm2_ma_fractions: (level) => (level === 'CM2' ? generateCm2Fractions() : null),
  cm2_ma_proportionnalite: (level) => (level === 'CM2' ? generateCm2Proportionnalite() : null),
  cm2_ma_conversions_durees: (level) => (level === 'CM2' ? generateCm2ConversionsDurees() : null),
  cm2_ma_perimetres_aires: (level) => (level === 'CM2' ? generateCm2PerimetresAires() : null),
  cm2_fr_present_futur: (level) => (level === 'CM2' ? generateCm2PresentFutur() : null),
  cm2_fr_imparfait: (level) => (level === 'CM2' ? generateCm2Imparfait() : null),
  cm2_fr_passe_compose_simple: (level) => (level === 'CM2' ? generateCm2PasseComposeSimple() : null),
  c3_6e_ma_decimaux_rangs: (level) => (level === '6EME' ? generate6eDecimauxRangs() : null),
  c3_6e_ma_fractions_division: (level) => (level === '6EME' ? generate6eFractionsDivision() : null),
  c3_6e_ma_proportionnalite: (level) => (level === '6EME' ? generate6eProportionnalite() : null),
  c3_6e_ma_angles_triangles: (level) => (level === '6EME' ? generate6eAnglesTriangles() : null),
  c3_6e_ma_perimetres_aires: (level) => (level === '6EME' ? generate6ePerimetresAires() : null),
  c3_6e_ma_volumes_pave: (level) => (level === '6EME' ? generate6eVolumesPave() : null),
  c3_6e_fr_conj_present_futur: (level) => (level === '6EME' ? generate6eConjPresentFutur() : null),
  c3_6e_fr_conj_passe_accords: (level) => (level === '6EME' ? generate6eConjPasseAccords() : null),
  c3_6e_en_be_have_present: (level) => (level === '6EME' ? generate6eEnBeHavePresent() : null),
  c3_6e_en_present_ing_can: (level) => (level === '6EME' ? generate6eEnPresentIngCan() : null),
  c3_6e_en_comparatifs_pronoms: (level) => (level === '6EME' ? generate6eEnComparatifsPronoms() : null),
  c4_5e_ma_priorites_relatifs: (level) => (level === '5EME' ? generate5ePrioritesRelatifs() : null),
  c4_5e_ma_fractions_divisibilite: (level) => (level === '5EME' ? generate5eFractionsDivisibilite() : null),
  c4_5e_ma_calcul_litteral: (level) => (level === '5EME' ? generate5eCalculLitteral() : null),
  c4_5e_ma_proportionnalite_probas: (level) => (level === '5EME' ? generate5eProportionnaliteProbas() : null),
  c4_5e_fr_temps_voix: (level) => (level === '5EME' ? generate5eFrTempsVoix() : null),
  c4_5e_en_preterit: (level) => (level === '5EME' ? generate5eEnPreterit() : null),
  c4_5e_en_modaux_quantifieurs: (level) => (level === '5EME' ? generate5eEnModauxQuantifieurs() : null),
  c4_5e_en_comparatifs_temps: (level) => (level === '5EME' ? generate5eEnComparatifsTemps() : null),
  c4_5e_es_ser_estar_hay: (level) => (level === '5EME' ? generate5eEsSerEstarHay() : null),
  c4_5e_es_present_regulier: (level) => (level === '5EME' ? generate5eEsPresentRegulier() : null),
  c4_5e_es_diphtongues_gustar: (level) => (level === '5EME' ? generate5eEsDiphtonguesGustar() : null),
  c4_4e_ma_relatifs_fractions: (level) => (level === '4EME' ? generate4eRelatifsFractions() : null),
  c4_4e_ma_puissances: (level) => (level === '4EME' ? generate4ePuissances() : null),
  c4_4e_ma_litteral_equations: (level) => (level === '4EME' ? generate4eLitteralEquations() : null),
  c4_4e_ma_pythagore: (level) => (level === '4EME' ? generate4ePythagore() : null),
  c4_4e_ma_vitesses_stats_solides: (level) => (level === '4EME' ? generate4eVitessesStatsSolides() : null),
  c4_4e_sc_pc_electricite_signaux: (level) => (level === '4EME' ? generate4ePcElectriciteSignaux() : null),
  c4_4e_fr_modes_temps: (level) => (level === '4EME' ? generate4eFrModesTemps() : null),
  c4_4e_en_present_perfect: (level) => (level === '4EME' ? generate4eEnPresentPerfect() : null),
  c4_4e_en_modaux_passif: (level) => (level === '4EME' ? generate4eEnModauxPassif() : null),
  c4_4e_es_passes: (level) => (level === '4EME' ? generate4eEsPasses() : null),
  c4_4e_es_por_para_pronoms: (level) => (level === '4EME' ? generate4eEsPorParaPronoms() : null),
  c4_3e_ma_arithmetique: (level) => (level === '3EME' ? generate3eArithmetique() : null),
  c4_3e_ma_calcul_litteral: (level) => (level === '3EME' ? generate3eCalculLitteral() : null),
  c4_3e_ma_equations: (level) => (level === '3EME' ? generate3eEquations() : null),
  c4_3e_ma_fonctions: (level) => (level === '3EME' ? generate3eFonctions() : null),
  c4_3e_ma_stats_probas: (level) => (level === '3EME' ? generate3eStatsProbas() : null),
  c4_3e_ma_thales_homotheties: (level) => (level === '3EME' ? generate3eThales() : null),
  c4_3e_ma_trigo_pythagore: (level) => (level === '3EME' ? generate3eTrigoPythagore() : null),
  c4_3e_sc_pc_chimie: (level) => (level === '3EME' ? generate3ePcChimie() : null),
  c4_3e_sc_pc_mecanique: (level) => (level === '3EME' ? generate3ePcMecanique() : null),
  c4_3e_sc_pc_electricite: (level) => (level === '3EME' ? generate3ePcElectricite() : null),
  c4_3e_fr_conjugaison_voix: (level) => (level === '3EME' ? generate3eFrConjugaisonVoix() : null),
  c4_3e_en_temps_recit: (level) => (level === '3EME' ? generate3eEnTempsRecit() : null),
  c4_3e_en_passif_indirect: (level) => (level === '3EME' ? generate3eEnPassifIndirect() : null),
  c4_3e_es_temps_passes: (level) => (level === '3EME' ? generate3eEsTempsPasses() : null),
  c4_3e_es_subjonctif_imperatif: (level) => (level === '3EME' ? generate3eEsSubjonctifImperatif() : null),
};

/**
 * Génère une variante procédurale dédiée à une micro-notion (`notionId`).
 * Retourne `null` si aucun patron dédié à ce `notionId` n'est enregistré.
 */
export function generateProceduralForNotion(
  level: Level,
  notionId: string,
  difficultyTier: DifficultyTier = 'standard'
): Question | null {
  const generator = PROCEDURAL_GENERATORS_BY_NOTION[notionId];
  if (!generator) {
    return null;
  }
  const candidate = generator(level, difficultyTier);
  if (!candidate) {
    return null;
  }
  const resolvedCode = candidate.competenceCode || resolveQuestionCompetence(candidate).code;
  return {
    ...candidate,
    notionId,
    competenceCode: resolvedCode,
    isProcedural: true,
  };
}
