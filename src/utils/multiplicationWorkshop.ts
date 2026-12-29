import {
  Level,
  PrimaryLevel,
  Question,
  MultiplicationChallengeMode,
} from '../types';

/**
 * Classes de l'école primaire (élémentaire) autorisées pour la section spéciale Tables de multiplication
 */
export const PRIMARY_LEVELS: readonly PrimaryLevel[] = ['CE1', 'CE2', 'CM1', 'CM2'] as const;

export function isPrimaryLevel(level: string): level is PrimaryLevel {
  return (PRIMARY_LEVELS as readonly string[]).includes(level);
}

export function isBrevetLevel(level: string): level is '3EME' {
  return level === '3EME';
}

export interface PrimaryCurriculumMeta {
  level: PrimaryLevel;
  label: string;
  recommendedTables: number[];
  description: string;
}

export const PRIMARY_TABLES_CURRICULUM: Record<PrimaryLevel, PrimaryCurriculumMeta> = {
  CE1: {
    level: 'CE1',
    label: 'CE1 (Primaire — Cycle 2)',
    recommendedTables: [2, 3, 4, 5, 10],
    description:
      'Découverte du sens de la multiplication (quadrillages, paquets identiques) et mémorisation des tables de 2, 3, 4, 5 et 10.',
  },
  CE2: {
    level: 'CE2',
    label: 'CE2 (Primaire — Cycle 2)',
    recommendedTables: [2, 3, 4, 5, 6, 7, 8, 9],
    description:
      'Construction et mémorisation progressive de toutes les tables de 2 à 9 grâce aux rimes, aux doubles et à la commutativité.',
  },
  CM1: {
    level: 'CM1',
    label: 'CM1 (Primaire — Cycle 3)',
    recommendedTables: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    description:
      'Automatisation rapide des tables de 2 à 10 dans les deux sens (calcul direct, opérations à trous et suites de multiples).',
  },
  CM2: {
    level: 'CM2',
    label: 'CM2 (Primaire — Cycle 3)',
    recommendedTables: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    description:
      'Maîtrise réflexe complète des tables de 2 à 10, décomposition d’un produit en plusieurs paires de facteurs et division mentale.',
  },
};

export interface TableMemoryTip {
  table: number;
  title: string;
  tip: string;
  rhymeOrSecret: string;
  accentBg: string;
  accentText: string;
}

export const TABLE_MEMORY_TIPS: Record<number, TableMemoryTip> = {
  2: {
    table: 2,
    title: 'Table de 2 — Les Doubles',
    tip: 'Multiplier par 2, c’est additionner le nombre avec lui-même (son double). Tous les résultats sont pairs (0, 2, 4, 6, 8) !',
    rhymeOrSecret: 'Exemple : 2 × 7, c’est 7 + 7 = 14 !',
    accentBg: 'bg-sky-100 border-sky-300',
    accentText: 'text-sky-900',
  },
  3: {
    table: 3,
    title: 'Table de 3 — Le Double + Encore une fois',
    tip: 'Prends le double du nombre, puis ajoute-le encore une fois ! Astuce bonus : la somme des chiffres du résultat est toujours dans la table de 3 (3, 6 ou 9).',
    rhymeOrSecret: 'Exemple : 3 × 7 = (2 × 7) + 7 = 14 + 7 = 21 (et 2 + 1 = 3) !',
    accentBg: 'bg-emerald-100 border-emerald-300',
    accentText: 'text-emerald-900',
  },
  4: {
    table: 4,
    title: 'Table de 4 — Le Double du Double',
    tip: 'Pour multiplier par 4, double une première fois, puis double encore le résultat !',
    rhymeOrSecret: 'Six fois quatre, vingt-quatre (24) — ça rime en -atre !',
    accentBg: 'bg-teal-100 border-teal-300',
    accentText: 'text-teal-900',
  },
  5: {
    table: 5,
    title: 'Table de 5 — Comme les minutes de l’horloge',
    tip: 'Tous les résultats finissent par 0 (avec un nombre pair) ou par 5 (avec un nombre impair). C’est aussi la moitié de la table de 10 !',
    rhymeOrSecret: 'Exemple : 5 × 8 → la moitié de 80, c’est 40 !',
    accentBg: 'bg-amber-100 border-amber-300',
    accentText: 'text-amber-900',
  },
  6: {
    table: 6,
    title: 'Table de 6 — La Table des Rimes',
    tip: 'La table de 6 adore les rimes faciles à chanter ! Et quand tu multiplies 6 par un petit nombre pair (2, 4, 6, 8), le résultat finit par ce même chiffre !',
    rhymeOrSecret: '6 × 4 = 24 • 6 × 6 = 36 • 6 × 8 = 48 !',
    accentBg: 'bg-orange-100 border-orange-300',
    accentText: 'text-orange-900',
  },
  7: {
    table: 7,
    title: 'Table de 7 — La Commutativité à la rescousse',
    tip: 'Tu connais déjà presque toute la table de 7 grâce aux autres tables (7×2=2×7, 7×5=5×7…) ! Il ne reste vraiment que 7×7, 7×8 et 7×9 à retenir.',
    rhymeOrSecret: 'Suite magique : 5, 6, 7, 8 → 56 = 7 × 8 ! Et 7 × 7 = 49.',
    accentBg: 'bg-rose-100 border-rose-300',
    accentText: 'text-rose-900',
  },
  8: {
    table: 8,
    title: 'Table de 8 — Triple Double & Échiquier',
    tip: 'Les unités descendent de 2 en 2 : 8, 6, 4, 2, 0, puis recommencent 8, 6, 4, 2, 0 !',
    rhymeOrSecret: '8 × 8 = 64 (les 64 cases du jeu d’échecs) • 8 × 7 = 56 (5-6-7-8) !',
    accentBg: 'bg-purple-100 border-purple-300',
    accentText: 'text-purple-900',
  },
  9: {
    table: 9,
    title: 'Table de 9 — L’Astuce Magique des Dizaines',
    tip: 'Les dizaines montent de 0 à 9 et les unités descendent de 9 à 0 ! La somme des deux chiffres fait toujours 9 (ou fais ×10 moins le nombre).',
    rhymeOrSecret: 'Exemple : 9 × 7 → dizaine = 7 − 1 = 6, complément à 9 = 3 → 63 !',
    accentBg: 'bg-indigo-100 border-indigo-300',
    accentText: 'text-indigo-900',
  },
  10: {
    table: 10,
    title: 'Table de 10 — Les Dizaines',
    tip: 'Multiplier un entier par 10 transforme chaque unité en dizaine : il suffit d’écrire un 0 à droite !',
    rhymeOrSecret: 'Exemple : 10 × 8 = 8 dizaines = 80 !',
    accentBg: 'bg-blue-100 border-blue-300',
    accentText: 'text-blue-900',
  },
};

/**
 * Génère une astuce mnémotechnique ciblée pour un couple (a × b) précis
 */
export function getPairMnemonic(a: number, b: number): string {
  const min = Math.min(a, b);
  const max = Math.max(a, b);
  const prod = a * b;

  if (min === 7 && max === 8) {
    return 'Astuce magique de la suite : 5, 6, 7, 8 → 56 = 7 × 8 (et 8 × 7 = 56) !';
  }
  if (a === 6 && b === 6) {
    return 'Rime magique : « Six fois six, trente-six (36) ! »';
  }
  if (min === 6 && max === 8) {
    return 'Rime magique : « Six fois huit, quarante-huit (48) ! »';
  }
  if (min === 4 && max === 6) {
    return 'Rime magique : « Six fois quatre, vingt-quatre (24) ! »';
  }
  if (a === 7 && b === 7) {
    return 'Repère : « Sept fois sept, quarante-neuf (49) » — juste 1 avant 50 !';
  }
  if (a === 8 && b === 8) {
    return 'Image mentale : « Huit fois huit, soixante-quatre (64) », comme les 64 cases d’un échiquier (8 lignes × 8 colonnes) !';
  }
  if (a === 9 || b === 9) {
    const other = a === 9 ? b : a;
    if (other <= 10) {
      const tens = other - 1;
      const units = 9 - tens;
      return `Secret de la table de 9 : pour 9 × ${other}, les dizaines valent ${other} − 1 = ${tens}, et ${tens} + ${units} = 9 → résultat ${prod} !`;
    }
  }
  if (a === 5 || b === 5) {
    const other = a === 5 ? b : a;
    return `Secret de la table de 5 : 5 × ${other}, c’est la moitié de 10 × ${other} (${other * 10} ÷ 2 = ${prod}), et ça finit toujours par 0 ou 5 !`;
  }
  if (a === 4 || b === 4) {
    const other = a === 4 ? b : a;
    return `Secret de la table de 4 (le double du double) : ${other} × 2 = ${other * 2}, puis ${other * 2} × 2 = ${prod} !`;
  }
  if (a === 2 || b === 2) {
    const other = a === 2 ? b : a;
    return `Secret de la table de 2 (le double) : ${other} + ${other} = ${prod} !`;
  }
  if (a === 10 || b === 10) {
    const other = a === 10 ? b : a;
    return `Secret de la table de 10 : ${other} dizaines s’écrit ${prod} !`;
  }
  return `Commutativité : ${a} × ${b} = ${b} × ${a} = ${prod}. Tu peux partir de ${max} × ${min - 1} = ${max * (min - 1)} et ajouter ${max} !`;
}

/**
 * Génère une stratégie de calcul SANS jamais dévoiler le produit (pour l'indice pré-réponse `foxTip`).
 */
export function getPairHintWithoutProduct(a: number, b: number): string {
  if (a === 10 || b === 10) {
    return 'Pour ×10, transforme chaque unité en dizaine en ajoutant un 0 à droite !';
  }
  if (a === 2 || b === 2) {
    return 'Pour ×2, calcule simplement le double du nombre (additionne-le avec lui-même) !';
  }
  if (a === 5 || b === 5) {
    return 'Pour ×5, prends la moitié de ×10 (le résultat finit toujours par 0 ou 5) !';
  }
  if (a === 4 || b === 4) {
    return 'Pour ×4, double une première fois puis double encore le résultat !';
  }
  if (a === 9 || b === 9) {
    return 'Pour ×9, fais ×10 puis retire une fois le nombre (la somme des chiffres du résultat vaut 9) !';
  }
  if (a === 3 || b === 3) {
    return 'Pour ×3, prends le double du nombre puis ajoute-le encore une fois !';
  }
  if (a === 6 || b === 6) {
    return 'Pour ×6, décompose en (×5) + une fois le nombre, ou prends le double de (×3) !';
  }
  if (a === 7 || b === 7) {
    return 'Décompose ×7 en (×5) + (×2), ou inverse l’ordre grâce à la commutativité !';
  }
  if (a === 8 || b === 8) {
    return 'Pour ×8, double trois fois de suite, ou fais (×10) puis retire (×2) !';
  }
  return `Utilise la commutativité (${a} × ${b} = ${b} × ${a}) ou décompose le calcul en deux produits plus simples !`;
}

let workshopCounter = 1;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleList<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Produits riches possédant plusieurs décompositions dans les tables de 2 à 10
 */
const RICH_PRODUCTS: { product: number; minLevel: Level }[] = [
  { product: 12, minLevel: 'CE1' }, // 2x6, 3x4, 4x3, 6x2
  { product: 16, minLevel: 'CE1' }, // 2x8, 4x4, 8x2
  { product: 18, minLevel: 'CE2' }, // 2x9, 3x6, 6x3, 9x2
  { product: 20, minLevel: 'CE1' }, // 2x10, 4x5, 5x4, 10x2
  { product: 24, minLevel: 'CE2' }, // 3x8, 4x6, 6x4, 8x3
  { product: 30, minLevel: 'CE1' }, // 3x10, 5x6, 6x5, 10x3
  { product: 36, minLevel: 'CE2' }, // 4x9, 6x6, 9x4
  { product: 40, minLevel: 'CE1' }, // 4x10, 5x8, 8x5, 10x4
];

/**
 * Génère une question variée de mémorisation des tables de multiplication adaptée au niveau primaire
 */
export function generateVariedMultiplicationQuestion(
  level: Level,
  selectedTables?: number[],
  forcedMode?: MultiplicationChallengeMode
): Question {
  workshopCounter++;
  const id = `mult_var_${Date.now()}_${workshopCounter}`;

  const safePrimaryLevel: PrimaryLevel = isPrimaryLevel(level) ? level : 'CM2';
  const tablesPool =
    selectedTables && selectedTables.length > 0
      ? selectedTables
      : PRIMARY_TABLES_CURRICULUM[safePrimaryLevel].recommendedTables;

  const availableModes: MultiplicationChallengeMode[] =
    level === 'CE1'
      ? [
          'visual_array',
          'keypad_direct',
          'missing_factor',
          'match_pairs',
          'skip_counting',
          'target_expressions',
        ]
      : [
          'keypad_direct',
          'missing_factor',
          'match_pairs',
          'skip_counting',
          'target_expressions',
          'visual_array',
        ];

  const mode = forcedMode || pickRandom(availableModes);

  // 1. QUADRILLAGE VISUEL (sens visuel des rangées x colonnes)
  if (mode === 'visual_array') {
    const smallTables = tablesPool.filter((t) => t <= 7);
    const rows = smallTables.length > 0 ? pickRandom(smallTables) : Math.min(pickRandom(tablesPool), 8);
    const cols = randInt(2, level === 'CE1' ? 6 : 8);
    const product = rows * cols;
    const mnemonic = getPairMnemonic(rows, cols);

    return {
      id,
      level,
      category: 'maths_multiplication',
      type: 'multiplication_challenge',
      prompt: `Observe le quadrillage : combien y a-t-il de cases en tout (${rows} rangées de ${cols}) ?`,
      textToSpeak: `Observe le quadrillage de ${rows} rangées de ${cols} cases. Combien font ${rows} fois ${cols} ?`,
      ruleTitle: `Sens visuel de la table de ${rows}`,
      explanation: `${rows} rangées de ${cols} cases = ${rows} × ${cols} = ${product} (c’est aussi ${cols} colonnes de ${rows} cases !). ${mnemonic}`,
      foxTip: getPairHintWithoutProduct(rows, cols),
      postAnswerMnemonic: mnemonic,
      correctAnswer: String(product),
      multiplicationPayload: {
        mode: 'visual_array',
        factorA: rows,
        factorB: cols,
        product,
      },
      isProcedural: true,
    };
  }

  // 2. SAISIE DIRECTE AU PAVÉ NUMÉRIQUE (rappel actif pur sans QCM)
  if (mode === 'keypad_direct') {
    const a = pickRandom(tablesPool);
    const b = randInt(2, 10);
    // Alterner l'ordre pour ancrer la commutativité
    const swap = Math.random() > 0.5;
    const factorA = swap ? b : a;
    const factorB = swap ? a : b;
    const product = factorA * factorB;
    const mnemonic = getPairMnemonic(factorA, factorB);

    return {
      id,
      level,
      category: 'maths_multiplication',
      type: 'multiplication_challenge',
      prompt: `Défi mémoire : tape le résultat de ${factorA} × ${factorB}`,
      textToSpeak: `Combien font ${factorA} fois ${factorB} ?`,
      ruleTitle: `Mémorisation — Table de ${a}`,
      explanation: `${factorA} × ${factorB} = ${product}. ${mnemonic}`,
      foxTip: getPairHintWithoutProduct(factorA, factorB),
      postAnswerMnemonic: mnemonic,
      correctAnswer: String(product),
      multiplicationPayload: {
        mode: 'keypad_direct',
        factorA,
        factorB,
        product,
      },
      isProcedural: true,
    };
  }

  // 3. MULTIPLICATION À TROU / DIVISION INVERSE
  if (mode === 'missing_factor') {
    const a = pickRandom(tablesPool);
    const b = randInt(2, 10);
    const product = a * b;
    const missingPosition: 'left' | 'right' = Math.random() > 0.5 ? 'right' : 'left';
    const mnemonic = getPairMnemonic(a, b);

    const prompt =
      missingPosition === 'right'
        ? `Multiplication à trou : ${a} × ? = ${product}`
        : `Multiplication à trou : ? × ${a} = ${product}`;

    return {
      id,
      level,
      category: 'maths_multiplication',
      type: 'multiplication_challenge',
      prompt,
      textToSpeak: `Dans la table de ${a}, par combien faut-il multiplier ${a} pour obtenir ${product} ?`,
      ruleTitle: `Opération à trou — Table de ${a}`,
      explanation: `${a} × ${b} = ${product} (autrement dit, dans ${product} il y a ${b} fois ${a}). ${mnemonic}`,
      foxTip: `Cherche dans la table de ${a} quel multiple donne ${product} !`,
      postAnswerMnemonic: mnemonic,
      correctAnswer: String(b),
      multiplicationPayload: {
        mode: 'missing_factor',
        factorA: missingPosition === 'right' ? a : b,
        factorB: missingPosition === 'right' ? b : a,
        product,
        missingPosition,
      },
      isProcedural: true,
    };
  }

  // 4. JEU D'ASSOCIATION MÉMO-PAIRES (4 calculs <-> 4 résultats distincts)
  if (mode === 'match_pairs') {
    const usedProducts = new Set<number>();
    const pairs: { id: string; label: string; product: number }[] = [];
    let guard = 0;

    while (pairs.length < 4 && guard < 80) {
      guard++;
      const a = pickRandom(tablesPool);
      const b = randInt(2, 10);
      const prod = a * b;
      if (!usedProducts.has(prod)) {
        usedProducts.add(prod);
        const swap = Math.random() > 0.5;
        const label = swap ? `${b} × ${a}` : `${a} × ${b}`;
        pairs.push({
          id: `pair_${pairs.length}`,
          label,
          product: prod,
        });
      }
    }

    // Fallback de sécurité si une seule table était sélectionnée et < 4 tirages distincts (très rare)
    let fallbackMult = 2;
    while (pairs.length < 4) {
      const a = tablesPool[0] || 2;
      const prod = a * fallbackMult;
      if (!usedProducts.has(prod)) {
        usedProducts.add(prod);
        pairs.push({
          id: `pair_${pairs.length}`,
          label: `${a} × ${fallbackMult}`,
          product: prod,
        });
      }
      fallbackMult++;
    }

    const shuffledProducts = shuffleList(pairs.map((p) => p.product));
    const canonicalSummary = pairs.map((p) => `${p.label} = ${p.product}`).join(' • ');

    return {
      id,
      level,
      category: 'maths_multiplication',
      type: 'multiplication_challenge',
      prompt: 'Mémo-Paires : associe chaque multiplication à son résultat !',
      textToSpeak: 'Clique sur une multiplication à gauche puis sur son résultat à droite pour former les 4 paires.',
      ruleTitle: 'Association de produits',
      explanation: `Voici les 4 bonnes paires : ${canonicalSummary}. Commence toujours par les calculs dont tu es certain pour éliminer les hésitations !`,
      foxTip: 'Commence par la paire la plus facile pour toi (par exemple ×2, ×5 ou ×10) !',
      correctAnswer: canonicalSummary,
      multiplicationPayload: {
        mode: 'match_pairs',
        pairs,
        shuffledProducts,
      },
      isProcedural: true,
    };
  }

  // 5. CHEMIN DES MULTIPLES (compter de n en n avec 2 étapes cachées)
  if (mode === 'skip_counting') {
    const tableNumber = pickRandom(tablesPool);
    const startMult = randInt(1, 5); // ex: de x2 à x7, ou x5 à x10
    const hiddenIndices = shuffleList([1, 2, 3, 4]).slice(0, 2).sort((x, y) => x - y);

    const sequence = Array.from({ length: 6 }, (_, idx) => {
      const multiplier = startMult + idx;
      return {
        multiplier,
        value: tableNumber * multiplier,
        isHidden: hiddenIndices.includes(idx),
      };
    });

    const hiddenValues = sequence.filter((s) => s.isHidden).map((s) => s.value);
    const distractors = new Set<number>();
    const candidateOffsets = [1, -1, 2, -2, tableNumber + 1, -(tableNumber - 1), 10];
    for (const hv of hiddenValues) {
      for (const off of shuffleList(candidateOffsets)) {
        const cand = hv + off;
        if (cand > 0 && !sequence.some((s) => s.value === cand)) {
          distractors.add(cand);
        }
        if (distractors.size >= 3) break;
      }
    }
    while (distractors.size < 3) {
      distractors.add(tableNumber * 10 + distractors.size + 1);
    }

    const tokenChoices = shuffleList([...hiddenValues, ...Array.from(distractors).slice(0, 3)]);
    const correctStr = hiddenValues.join(' puis ');

    return {
      id,
      level,
      category: 'maths_multiplication',
      type: 'multiplication_challenge',
      prompt: `Chemin de la table de ${tableNumber} : complète les 2 multiples manquants (on avance de +${tableNumber} en +${tableNumber}) !`,
      textToSpeak: `Complète la suite des multiples de la table de ${tableNumber} en choisissant les deux nombres manquants.`,
      ruleTitle: `Compter de ${tableNumber} en ${tableNumber}`,
      explanation: `Dans la table de ${tableNumber}, on ajoute +${tableNumber} à chaque case : ${sequence
        .map((s) => `${tableNumber}×${s.multiplier}=${s.value}`)
        .join(' → ')}. Les deux nombres manquants étaient donc ${correctStr}.`,
      foxTip: `Pour trouver une case cachée, ajoute simplement +${tableNumber} à la case juste avant !`,
      correctAnswer: correctStr,
      multiplicationPayload: {
        mode: 'skip_counting',
        tableNumber,
        sequence,
        tokenChoices,
      },
      isProcedural: true,
    };
  }

  // 6. CHASSE AU PRODUIT CIBLE ("Toutes les multiplications égales à X")
  const matchingRich = RICH_PRODUCTS.filter((rp) => {
    if (level === 'CE1' && rp.minLevel !== 'CE1') return false;
    return true;
  });

  // Vérifier si les tables sélectionnées contiennent un produit riche, sinon construire autour d'un produit des tables choisies
  let targetProduct = pickRandom(matchingRich).product;
  const allValidForTables: { a: number; b: number; label: string }[] = [];

  for (let a = 2; a <= 10; a++) {
    for (let b = 2; b <= 10; b++) {
      if (a * b === targetProduct && (tablesPool.includes(a) || tablesPool.includes(b))) {
        allValidForTables.push({ a, b, label: `${a} × ${b}` });
      }
    }
  }

  if (allValidForTables.length < 2) {
    // Construire un produit commutatif direct à partir d'une table choisie : a x b et b x a
    const a = pickRandom(tablesPool);
    let b = randInt(2, 9);
    if (b === a) b = a < 9 ? a + 1 : a - 1;
    targetProduct = a * b;
    allValidForTables.length = 0;
    allValidForTables.push({ a, b, label: `${a} × ${b}` }, { a: b, b: a, label: `${b} × ${a}` });
    for (let x = 2; x <= 10; x++) {
      for (let y = 2; y <= 10; y++) {
        if (x * y === targetProduct && !(x === a && y === b) && !(x === b && y === a)) {
          allValidForTables.push({ a: x, b: y, label: `${x} × ${y}` });
        }
      }
    }
  }

  const chosenMatches = shuffleList(allValidForTables).slice(0, Math.min(3, allValidForTables.length));
  const distractorsExpr: { a: number; b: number; label: string; value: number }[] = [];
  const usedLabels = new Set(chosenMatches.map((m) => m.label));

  let tries = 0;
  while (distractorsExpr.length < 6 - chosenMatches.length && tries < 80) {
    tries++;
    const a = pickRandom(tablesPool);
    const b = randInt(2, 10);
    const label = Math.random() > 0.5 ? `${a} × ${b}` : `${b} × ${a}`;
    if (a * b !== targetProduct && !usedLabels.has(label)) {
      usedLabels.add(label);
      distractorsExpr.push({ a, b, label, value: a * b });
    }
  }

  const expressions = shuffleList([
    ...chosenMatches.map((m, i) => ({
      id: `expr_m_${i}`,
      label: m.label,
      isMatch: true,
      value: targetProduct,
    })),
    ...distractorsExpr.map((d, i) => ({
      id: `expr_d_${i}`,
      label: d.label,
      isMatch: false,
      value: d.value,
    })),
  ]);

  const sortedCorrectLabels = expressions
    .filter((e) => e.isMatch)
    .map((e) => e.label)
    .sort();
  const correctStr = sortedCorrectLabels.join(' et ');

  return {
    id,
    level,
    category: 'maths_multiplication',
    type: 'multiplication_challenge',
    prompt: `Chasse au résultat ${targetProduct} : sélectionne les ${chosenMatches.length} multiplications égales à ${targetProduct} !`,
    textToSpeak: `Sélectionne les ${chosenMatches.length} multiplications qui donnent le résultat ${targetProduct}.`,
    ruleTitle: `Décompositions de ${targetProduct}`,
    explanation: `Un même nombre peut s’obtenir de plusieurs façons dans les tables ! Ici, ${sortedCorrectLabels
      .map((l) => `${l} = ${targetProduct}`)
      .join(' et ')}.`,
    foxTip: `Il y a exactement ${chosenMatches.length} bonnes cartes à cocher pour faire ${targetProduct} !`,
    correctAnswer: correctStr,
    multiplicationPayload: {
      mode: 'target_expressions',
      targetProduct,
      expectedCount: chosenMatches.length,
      expressions,
    },
    isProcedural: true,
  };
}

/**
 * Construit une série d'entraînement spécial Tables de multiplication avec alternance garantie des formats d'exercices
 */
export function buildMultiplicationWorkshopSeries(
  level: Level,
  selectedTables: number[],
  count = 12,
  focusMode: MultiplicationChallengeMode | 'all' = 'all'
): Question[] {
  const rotation: MultiplicationChallengeMode[] =
    level === 'CE1'
      ? [
          'visual_array',
          'skip_counting',
          'keypad_direct',
          'match_pairs',
          'missing_factor',
          'target_expressions',
        ]
      : [
          'keypad_direct',
          'missing_factor',
          'match_pairs',
          'skip_counting',
          'target_expressions',
          'visual_array',
        ];

  const series: Question[] = [];
  for (let i = 0; i < count; i++) {
    const mode = focusMode === 'all' ? rotation[i % rotation.length] : focusMode;
    series.push(generateVariedMultiplicationQuestion(level, selectedTables, mode));
  }
  return series;
}
