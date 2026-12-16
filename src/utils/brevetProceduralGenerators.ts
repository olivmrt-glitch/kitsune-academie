import { Question, QuestionCategory } from '../types';

let brevetProcCounter = 1;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDistinctOptions(correct: string, candidates: string[]): string[] {
  const set = new Set<string>();
  for (const c of candidates) {
    if (c !== correct) set.add(c);
    if (set.size >= 3) break;
  }
  let extra = 1;
  while (set.size < 3) {
    const fallback = `${correct} (${extra})`;
    if (fallback !== correct) set.add(fallback);
    extra++;
  }
  return shuffle([correct, ...Array.from(set).slice(0, 3)]);
}

/**
 * Générateur procédural infini d'automatismes Maths DNB (esprit MathALÉA / CoopMaths)
 */
export function generateBrevetMathsProceduralQuestion(): Question {
  brevetProcCounter++;
  const id = `proc_dnb_math_${Date.now()}_${brevetProcCounter}`;
  const kind = randInt(1, 6);

  // 1. Image par une fonction affine f(x) = ax + b
  if (kind === 1) {
    const a = randInt(-5, 6) || 2;
    const b = randInt(-9, 9);
    const x = randInt(-4, 6);
    const img = a * x + b;
    const bStr = b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${Math.abs(b)}`;
    const fnExpr = `${a}x${bStr}`;
    const correct = String(img);
    const options = buildDistinctOptions(correct, [
      String(a * x - b),
      String(-a * x + b),
      String(img + a),
      String(img - 2),
    ]);

    return {
      id,
      level: '3EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Automatisme Fonctions : soit f(x) = ${fnExpr}. Quelle est l’image de ${x} par la fonction f ?`,
      textToSpeak: `Soit f de x égale ${fnExpr}. Quelle est l'image de ${x} par la fonction f ?`,
      options,
      correctAnswer: correct,
      ruleTitle: 'Calcul d’image par une fonction affine (DNB)',
      explanation: `Pour calculer l’image de ${x}, on remplace x par ${x} : f(${x}) = ${a} × (${x})${bStr} = ${a * x}${bStr} = ${img}.`,
      foxTip: 'Attention à la règle des signes lorsque tu multiplies deux nombres négatifs !',
      isProcedural: true,
    };
  }

  // 2. Résolution d'équation du 1er degré ax + b = c
  if (kind === 2) {
    const a = randInt(2, 8);
    const sol = randInt(-6, 9);
    const b = randInt(-12, 12);
    const c = a * sol + b;
    const bStr = b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${Math.abs(b)}`;
    const correct = `x = ${sol}`;
    const options = buildDistinctOptions(correct, [
      `x = ${-sol}`,
      `x = ${sol + 2}`,
      `x = ${Math.round((c + b) / a) !== sol ? Math.round((c + b) / a) : sol - 1}`,
      `x = ${sol - 3}`,
    ]);

    return {
      id,
      level: '3EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Automatisme Équations : résous l’équation ${a}x${bStr} = ${c}.`,
      options,
      correctAnswer: correct,
      ruleTitle: 'Équation du premier degré (DNB)',
      explanation: `On isole le terme en x : ${a}x = ${c} - (${b}) = ${c - b}, puis on divise par ${a} : x = ${c - b} ÷ ${a} = ${sol}.`,
      foxTip: 'Vérifie toujours ta solution en remplaçant x dans le membre de gauche !',
      isProcedural: true,
    };
  }

  // 3. Théorème de Pythagore (triplets exacts)
  if (kind === 3) {
    const baseTriples: [number, number, number][] = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [7, 24, 25],
    ];
    const [u, v, w] = baseTriples[randInt(0, baseTriples.length - 1)];
    const k = u <= 5 ? randInt(1, 3) : 1;
    const ab = u * k;
    const ac = v * k;
    const bc = w * k;
    const findHypotenuse = Math.random() > 0.45;

    if (findHypotenuse) {
      const correct = `${bc} cm`;
      const options = buildDistinctOptions(correct, [
        `${ab + ac} cm`,
        `${bc + 2} cm`,
        `${Math.abs(ac - ab)} cm`,
        `${bc - 1} cm`,
      ]);
      return {
        id,
        level: '3EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        prompt: `Sur la figure ci-dessous, le triangle ABC est rectangle en A avec AB = ${ab} cm et AC = ${ac} cm. Combien mesure l’hypoténuse [BC] ?`,
        geometryPayload: {
          shapeType: 'pythagore_triangle',
          labels: {
            top: 'B',
            right: 'A',
            bottomRight: 'C',
            adj1: `${ab} cm`,
            adj2: `${ac} cm`,
            hyp: 'BC = ?',
          },
          caption: 'Triangle ABC rectangle en A (figure non à l’échelle)',
        },
        options,
        correctAnswer: correct,
        ruleTitle: 'Théorème de Pythagore — Calcul de l’hypoténuse',
        explanation: `D’après le théorème de Pythagore dans ABC rectangle en A : BC² = AB² + AC² = ${ab}² + ${ac}² = ${ab * ab} + ${ac * ac} = ${bc * bc}. Donc BC = √${bc * bc} = ${bc} cm.`,
        foxTip: 'L’hypoténuse est toujours le côté le plus long (opposé à l’angle droit) : on additionne les carrés !',
        isProcedural: true,
      };
    } else {
      const correct = `${ac} cm`;
      const options = buildDistinctOptions(correct, [
        `${bc - ab} cm`,
        `${ac + 2} cm`,
        `${bc + ab} cm`,
        `${Math.max(1, ac - 2)} cm`,
      ]);
      return {
        id,
        level: '3EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        prompt: `Sur la figure ci-dessous, le triangle ABC est rectangle en A avec l’hypoténuse BC = ${bc} cm et AB = ${ab} cm. Combien mesure le côté [AC] ?`,
        geometryPayload: {
          shapeType: 'pythagore_triangle',
          labels: {
            top: 'B',
            right: 'A',
            bottomRight: 'C',
            adj1: `${ab} cm`,
            adj2: 'AC = ?',
            hyp: `${bc} cm`,
          },
          caption: 'Triangle ABC rectangle en A (figure non à l’échelle)',
        },
        options,
        correctAnswer: correct,
        ruleTitle: 'Théorème de Pythagore — Calcul d’un côté de l’angle droit',
        explanation: `BC² = AB² + AC², donc AC² = BC² − AB² = ${bc}² − ${ab}² = ${bc * bc} − ${ab * ab} = ${ac * ac}. D’où AC = √${ac * ac} = ${ac} cm.`,
        foxTip: 'Quand on cherche un côté de l’angle droit, on SOUSTRAIT les carrés (hypoténuse² − autre côté²) !',
        isProcedural: true,
      };
    }
  }

  // 4. Pourcentages d'évolution (remise ou hausse)
  if (kind === 4) {
    const prices = [40, 50, 60, 80, 120, 150, 200];
    const rates = [10, 15, 20, 25, 30];
    const price = prices[randInt(0, prices.length - 1)];
    const rate = rates[randInt(0, rates.length - 1)];
    const isDiscount = Math.random() > 0.4;
    const coeff = isDiscount ? 1 - rate / 100 : 1 + rate / 100;
    const finalPrice = Math.round(price * coeff * 100) / 100;
    const correct = `${finalPrice} €`;
    const options = buildDistinctOptions(correct, [
      `${price - rate} €`,
      `${Math.round(price * (isDiscount ? 1 + rate / 100 : 1 - rate / 100))} €`,
      `${finalPrice + 5} €`,
      `${Math.max(5, finalPrice - 4)} €`,
    ]);

    return {
      id,
      level: '3EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: isDiscount
        ? `Un article coûte ${price} €. Son prix baisse de ${rate} %. Quel est son nouveau prix ?`
        : `Un abonnement coûte ${price} €. Son tarif augmente de ${rate} %. Quel est son nouveau prix ?`,
      options,
      correctAnswer: correct,
      ruleTitle: 'Pourcentages d’évolution et coefficient multiplicateur',
      explanation: isDiscount
        ? `Diminuer de ${rate} % revient à multiplier par 1 − ${rate}/100 = ${coeff.toFixed(2).replace('.', ',')}. Nouveau prix : ${price} × ${coeff.toFixed(2).replace('.', ',')} = ${finalPrice} €.`
        : `Augmenter de ${rate} % revient à multiplier par 1 + ${rate}/100 = ${coeff.toFixed(2).replace('.', ',')}. Nouveau prix : ${price} × ${coeff.toFixed(2).replace('.', ',')} = ${finalPrice} €.`,
      foxTip: `Retiens la formule clé du Brevet : baisse de p % → × (1 − p/100) ; hausse de p % → × (1 + p/100).`,
      isProcedural: true,
    };
  }

  // 5. Puissances de 10
  if (kind === 5) {
    const m = randInt(-5, 7);
    const n = randInt(-4, 6);
    const isMult = Math.random() > 0.45;
    const resExp = isMult ? m + n : m - n;
    const correct = `10^(${resExp})`;
    const options = buildDistinctOptions(correct, [
      `10^(${m * n})`,
      `10^(${isMult ? m - n : m + n})`,
      `10^(${resExp + 1})`,
      `20^(${resExp})`,
    ]);

    return {
      id,
      level: '3EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: isMult
        ? `Simplifie sous la forme d’une seule puissance de 10 : 10^(${m}) × 10^(${n})`
        : `Simplifie sous la forme d’une seule puissance de 10 : 10^(${m}) / 10^(${n})`,
      options,
      correctAnswer: correct,
      ruleTitle: 'Opérations sur les puissances de 10',
      explanation: isMult
        ? `Produit de puissances de même base : 10^a × 10^b = 10^(a + b). Ici : (${m}) + (${n}) = ${resExp}, soit 10^(${resExp}).`
        : `Quotient de puissances de même base : 10^a / 10^b = 10^(a − b). Ici : (${m}) − (${n}) = ${resExp}, soit 10^(${resExp}).`,
      foxTip: 'Attention aux signes négatifs dans la soustraction d’exposants : soustraire (−n), c’est ajouter +n !',
      isProcedural: true,
    };
  }

  // 6. Statistiques : médiane et étendue d'une série de 5 valeurs
  const v1 = randInt(4, 10);
  const v2 = v1 + randInt(1, 3);
  const v3 = v2 + randInt(1, 4);
  const v4 = v3 + randInt(1, 3);
  const v5 = v4 + randInt(2, 5);
  const shuffledSeries = shuffle([v1, v2, v3, v4, v5]);
  const askMedian = Math.random() > 0.45;

  if (askMedian) {
    const correct = String(v3);
    const meanApprox = ((v1 + v2 + v3 + v4 + v5) / 5).toFixed(1).replace('.0', '');
    const options = buildDistinctOptions(correct, [
      String(shuffledSeries[2] !== v3 ? shuffledSeries[2] : v2),
      String(v5 - v1),
      meanApprox,
      String(v4),
    ]);

    return {
      id,
      level: '3EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Quelle est la médiane de la série statistique suivante : ${shuffledSeries.join(' ; ')} ?`,
      options,
      correctAnswer: correct,
      ruleTitle: 'Médiane d’une série statistique',
      explanation: `On range d’abord les 5 valeurs dans l’ordre croissant : ${v1} ; ${v2} ; ${v3} ; ${v4} ; ${v5}. L’effectif total est N = 5 (impair), la médiane est la 3e valeur : ${v3}.`,
      foxTip: 'Piège n°1 au Brevet : ne JAMAIS prendre la valeur du milieu avant d’avoir trié la série dans l’ordre croissant !',
      isProcedural: true,
    };
  } else {
    const range = v5 - v1;
    const correct = String(range);
    const options = buildDistinctOptions(correct, [
      String(v3),
      String(v5 + v1),
      String(Math.abs(shuffledSeries[4] - shuffledSeries[0]) || range + 2),
      String(range + 3),
    ]);

    return {
      id,
      level: '3EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      prompt: `Quelle est l’étendue de la série statistique suivante : ${shuffledSeries.join(' ; ')} ?`,
      options,
      correctAnswer: correct,
      ruleTitle: 'Étendue d’une série statistique',
      explanation: `L’étendue est la différence entre la valeur maximale (${v5}) et la valeur minimale (${v1}) : ${v5} − ${v1} = ${range}.`,
      foxTip: 'Étendue = Maximum − Minimum (elle mesure la dispersion des valeurs).',
      isProcedural: true,
    };
  }
}

/**
 * Générateur procédural de calculs de Physique-Chimie DNB (Loi d'Ohm, Puissance, Poids, Énergie cinétique)
 */
export function generateBrevetSciencesProceduralQuestion(): Question {
  brevetProcCounter++;
  const id = `proc_dnb_sci_${Date.now()}_${brevetProcCounter}`;
  const kind = randInt(1, 3);

  if (kind === 1) {
    // Loi d'Ohm U = R * I
    const r = [10, 20, 47, 100, 150, 220][randInt(0, 5)];
    const iMilli = [50, 100, 200, 500][randInt(0, 3)];
    const iAmp = iMilli / 1000;
    const u = Math.round(r * iAmp * 100) / 100;
    const correct = `${String(u).replace('.', ',')} V`;
    const options = buildDistinctOptions(correct, [
      `${r * iMilli} V`,
      `${String(Math.round((r / iAmp) * 10) / 10).replace('.', ',')} V`,
      `${String(u * 10).replace('.', ',')} V`,
      `${String(u + 2).replace('.', ',')} V`,
    ]);

    return {
      id,
      level: '3EME',
      category: 'brevet_sciences',
      type: 'multiple_choice',
      prompt: `Physique-Chimie : un conducteur ohmique de résistance R = ${r} Ω est traversé par un courant d’intensité I = ${iAmp
        .toString()
        .replace('.', ',')} A. Quelle est la tension U à ses bornes ?`,
      options,
      correctAnswer: correct,
      ruleTitle: 'Physique-Chimie — Loi d’Ohm (U = R × I)',
      explanation: `D’après la loi d’Ohm : U = R × I = ${r} × ${iAmp
        .toString()
        .replace('.', ',')} = ${String(u).replace('.', ',')} V.`,
      foxTip: 'Vérifie toujours que l’intensité I est bien en Ampères (A) et R en Ohms (Ω) avant d’appliquer U = R × I !',
      isProcedural: true,
    };
  }

  if (kind === 2) {
    // Puissance électrique P = U * I (secteur 230 V)
    const u = 230;
    const i = randInt(2, 10);
    const p = u * i;
    const correct = `${p} W`;
    const options = buildDistinctOptions(correct, [
      `${u + i} W`,
      `${Math.round(u / i)} W`,
      `${p + 230} W`,
      `${p * 10} W`,
    ]);

    return {
      id,
      level: '3EME',
      category: 'brevet_sciences',
      type: 'multiple_choice',
      prompt: `Physique-Chimie : un appareil branché sur le secteur (U = 230 V) est traversé par un courant I = ${i} A. Quelle est sa puissance électrique P ?`,
      options,
      correctAnswer: correct,
      ruleTitle: 'Physique-Chimie — Puissance électrique (P = U × I)',
      explanation: `P = U × I = 230 V × ${i} A = ${p} W (soit ${(p / 1000).toString().replace('.', ',')} kW).`,
      foxTip: 'Retiens la formule P = U × I (Puissance en Watts = Tension en Volts × Intensité en Ampères).',
      isProcedural: true,
    };
  }

  // Énergie cinétique Ec = 1/2 * m * v²
  const m = [2, 4, 10, 20, 800, 1000][randInt(0, 5)];
  const v = m >= 800 ? [10, 15, 20][randInt(0, 2)] : [3, 4, 5, 6, 10][randInt(0, 4)];
  const ec = 0.5 * m * v * v;
  const correct = `${ec} J`;
  const options = buildDistinctOptions(correct, [
    `${m * v * v} J`,
    `${0.5 * m * v} J`,
    `${m * v} J`,
    `${ec * 2 + 10} J`,
  ]);

  return {
    id,
    level: '3EME',
    category: 'brevet_sciences',
    type: 'multiple_choice',
    prompt: `Physique-Chimie : quelle est l’énergie cinétique Ec d’un objet de masse m = ${m} kg se déplaçant à la vitesse v = ${v} m/s ?`,
    options,
    correctAnswer: correct,
    ruleTitle: 'Physique-Chimie — Énergie cinétique (Ec = ½ × m × v²)',
    explanation: `Ec = 0,5 × m × v² = 0,5 × ${m} × ${v}² = 0,5 × ${m} × ${v * v} = ${ec} J.`,
    foxTip: 'N’oublie ni le facteur ½ (0,5), ni d’élever la vitesse au carré (v en m/s, m en kg, Ec en Joules) !',
    isProcedural: true,
  };
}

export function generateBrevetProceduralQuestion(category?: QuestionCategory): Question {
  if (category === 'brevet_sciences') {
    return generateBrevetSciencesProceduralQuestion();
  }
  return generateBrevetMathsProceduralQuestion();
}
