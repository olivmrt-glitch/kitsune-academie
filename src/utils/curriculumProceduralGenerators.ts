import {
  CollegeLevel,
  DifficultyTier,
  Level,
  PrimaryLevel,
  Question,
  QuestionCategory,
  isCollegeLevel,
} from '../types';

/**
 * Formate un nombre selon les conventions françaises pour le confort Dyscalculie :
 * - espace fine insécable (\u202F) sur les milliers dès 1 000 (ex. 4 825)
 * - virgule décimale française (ex. 12,5)
 */
export function formatFrNumber(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  const isNeg = n < 0;
  const abs = Math.abs(n);
  const normalized =
    Math.abs(abs - Math.round(abs)) < 1e-9
      ? String(Math.round(abs))
      : String(Number(abs.toFixed(6)));
  const [intPart, decPart] = normalized.split('.');
  const groupedInt =
    intPart.length >= 4
      ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F')
      : intPart;
  const sign = isNeg ? '-' : '';
  return decPart !== undefined ? `${sign}${groupedInt},${decPart}` : `${sign}${groupedInt}`;
}

const NUMERIC_CONVERT_RE =
  /^(?:x\s*=\s*)?([+-]?\d[\d\s\u00A0\u202F]*(?:,\d+)?)\s*(cm³|dm³|cm²|dm²|m³|m²|km\/h|g\/cm³|kWh|mm|cm|dm|dam|hm|km|mL|cL|dL|min|minutes|secondes|billes|m|g|L|s|h|€|%|°|Ω|V|A|N|W)?(?:\s*\([^)]+\))?$/;

/**
 * Convertit une question QCM purement numérique en saisie directe (`numeric_input`)
 * pour les paliers 'challenge' et 'expert', en conservant en QCM les réponses textuelles
 * ou fractions symboliques non décimales.
 */
export function convertProceduralToNumericInput(
  q: Question,
  tier: DifficultyTier
): Question {
  if (tier === 'standard' || q.type !== 'multiple_choice') {
    return q;
  }
  if (
    q.category === 'maths_heure' ||
    q.category === 'brevet_francais' ||
    q.category === 'brevet_anglais' ||
    q.category === 'brevet_espagnol' ||
    q.category.startsWith('conjugaison_')
  ) {
    return q;
  }
  const ansStr = String(q.correctAnswer ?? '').trim();
  const match = ansStr.match(NUMERIC_CONVERT_RE);
  if (!match) {
    return q;
  }

  const numStr = match[1].trim();
  const unit = match[2]?.trim() || undefined;
  const contextText = `${q.prompt} ${q.ruleTitle || ''}`;
  const allowNegative =
    numStr.startsWith('-') ||
    /relatif|signe|équation|affine|f\(x\)/i.test(contextText);
  const allowDecimal =
    numStr.includes(',') ||
    /décim|virgule|0,1|0,01|ohm|masse volumique|poids|énergie|pourcent|arrondi|moyenne|proportionnalit|convert|dm³|dm²|cm²|m²|équation/i.test(
      contextText
    );

  const { options: _removedOptions, ...rest } = q;
  return {
    ...rest,
    type: 'numeric_input',
    correctAnswer: numStr,
    numericUnit: unit,
    allowNegative,
    allowDecimal,
    difficultyTier: tier,
  };
}

let currProcSeq = 1;

function nextId(prefix: string): string {
  currProcSeq++;
  return `proc_${prefix}_${Date.now()}_${currProcSeq}`;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickOne<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(correct: string, distractors: string[]): string[] {
  const unique = new Set<string>();
  for (const d of distractors) {
    const trimmed = d.trim();
    if (trimmed && trimmed !== correct) {
      unique.add(trimmed);
    }
    if (unique.size >= 3) break;
  }
  let salt = 1;
  while (unique.size < 3) {
    const numMatch = correct.match(/^(-?\d+)(.*)$/);
    const fallback = numMatch
      ? `${parseInt(numMatch[1], 10) + salt * 2 + 1}${numMatch[2]}`
      : `${correct} (${salt})`;
    if (fallback !== correct) unique.add(fallback);
    salt++;
  }
  return shuffle([correct, ...Array.from(unique).slice(0, 3)]);
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

// ============================================================================
// 1. MOTEUR MORPHOLOGIQUE DE CONJUGAISON FRANÇAISE CALIBRÉ DU CE1 À LA 3ÈME
// ============================================================================

type TenseKey =
  | 'present'
  | 'imparfait'
  | 'futur'
  | 'passe_compose'
  | 'passe_simple'
  | 'conditionnel'
  | 'subjonctif';

interface VerbEntry {
  infinitive: string;
  groupLabel: string;
  complement: string;
  minLevelIndex: number; // 0=CE1, 1=CE2, 2=CM1, 3=CM2, 4=6EME...
  forms: Record<TenseKey, [string, string, string, string, string, string]>;
  traps: string[];
}

const PRONOUN_SUBJECTS: Array<{
  idx: number;
  label: string;
  elideJe?: boolean;
}> = [
  { idx: 0, label: 'Je', elideJe: true },
  { idx: 1, label: 'Tu' },
  { idx: 2, label: 'Il' },
  { idx: 2, label: 'Elle' },
  { idx: 2, label: 'Le renard' },
  { idx: 3, label: 'Nous' },
  { idx: 4, label: 'Vous' },
  { idx: 5, label: 'Ils' },
  { idx: 5, label: 'Les élèves' },
];

const TENSE_LABELS: Record<TenseKey, { name: string; marker: string }> = {
  present: { name: 'présent de l’indicatif', marker: 'Aujourd’hui,' },
  imparfait: { name: 'imparfait de l’indicatif', marker: 'Autrefois,' },
  futur: { name: 'futur simple', marker: 'Demain,' },
  passe_compose: { name: 'passé composé', marker: 'Hier,' },
  passe_simple: { name: 'passé simple', marker: 'Soudain,' },
  conditionnel: { name: 'conditionnel présent', marker: 'À ta place,' },
  subjonctif: { name: 'subjonctif présent', marker: 'Il faut que' },
};

const VERB_BANK: VerbEntry[] = [
  {
    infinitive: 'chanter',
    groupLabel: '1er groupe (-er)',
    complement: 'une mélodie joyeuse.',
    minLevelIndex: 0,
    forms: {
      present: ['chante', 'chantes', 'chante', 'chantons', 'chantez', 'chantent'],
      imparfait: ['chantais', 'chantais', 'chantait', 'chantions', 'chantiez', 'chantaient'],
      futur: ['chanterai', 'chanteras', 'chantera', 'chanterons', 'chanterez', 'chanteront'],
      passe_compose: ['ai chanté', 'as chanté', 'a chanté', 'avons chanté', 'avez chanté', 'ont chanté'],
      passe_simple: ['chantai', 'chantas', 'chanta', 'chantâmes', 'chantâtes', 'chantèrent'],
      conditionnel: ['chanterais', 'chanterais', 'chanterait', 'chanterions', 'chanteriez', 'chanteraient'],
      subjonctif: ['chante', 'chantes', 'chante', 'chantions', 'chantiez', 'chantent'],
    },
    traps: ['chanter', 'chanté', 'chantez', 'chantait'],
  },
  {
    infinitive: 'manger',
    groupLabel: '1er groupe en -ger',
    complement: 'une pomme croquante.',
    minLevelIndex: 0,
    forms: {
      present: ['mange', 'manges', 'mange', 'mangeons', 'mangez', 'mangent'],
      imparfait: ['mangeais', 'mangeais', 'mangeait', 'mangions', 'mangiez', 'mangeaient'],
      futur: ['mangerai', 'mangeras', 'mangera', 'mangerons', 'mangerez', 'mangeront'],
      passe_compose: ['ai mangé', 'as mangé', 'a mangé', 'avons mangé', 'avez mangé', 'ont mangé'],
      passe_simple: ['mangeai', 'mangeas', 'mangea', 'mangeâmes', 'mangeâtes', 'mangèrent'],
      conditionnel: ['mangerais', 'mangerais', 'mangerait', 'mangerions', 'mangeriez', 'mangeraient'],
      subjonctif: ['mange', 'manges', 'mange', 'mangions', 'mangiez', 'mangent'],
    },
    traps: ['mangons', 'mangait', 'mangeions', 'manger'],
  },
  {
    infinitive: 'avancer',
    groupLabel: '1er groupe en -cer',
    complement: 'sur le sentier.',
    minLevelIndex: 1,
    forms: {
      present: ['avance', 'avances', 'avance', 'avançons', 'avancez', 'avancent'],
      imparfait: ['avançais', 'avançais', 'avançait', 'avancions', 'avanciez', 'avançaient'],
      futur: ['avancerai', 'avanceras', 'avancera', 'avancerons', 'avancerez', 'avanceront'],
      passe_compose: ['ai avancé', 'as avancé', 'a avancé', 'avons avancé', 'avez avancé', 'ont avancé'],
      passe_simple: ['avançai', 'avanças', 'avança', 'avançâmes', 'avançâtes', 'avancèrent'],
      conditionnel: ['avancerais', 'avancerais', 'avancerait', 'avancerions', 'avanceriez', 'avanceraient'],
      subjonctif: ['avance', 'avances', 'avance', 'avancions', 'avanciez', 'avancent'],
    },
    traps: ['avancons', 'avancait', 'avançions', 'avancer'],
  },
  {
    infinitive: 'finir',
    groupLabel: '2e groupe (-ir / -issons)',
    complement: 'l’exercice à temps.',
    minLevelIndex: 1,
    forms: {
      present: ['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent'],
      imparfait: ['finissais', 'finissais', 'finissait', 'finissions', 'finissiez', 'finissaient'],
      futur: ['finirai', 'finiras', 'finira', 'finirons', 'finirez', 'finiront'],
      passe_compose: ['ai fini', 'as fini', 'a fini', 'avons fini', 'avez fini', 'ont fini'],
      passe_simple: ['finis', 'finis', 'finit', 'finîmes', 'finîtes', 'finirent'],
      conditionnel: ['finirais', 'finirais', 'finirait', 'finirions', 'finiriez', 'finiraient'],
      subjonctif: ['finisse', 'finisses', 'finisse', 'finissions', 'finissiez', 'finissent'],
    },
    traps: ['finie', 'finissez', 'finais', 'finir'],
  },
  {
    infinitive: 'prendre',
    groupLabel: '3e groupe',
    complement: 'le train du matin.',
    minLevelIndex: 1,
    forms: {
      present: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
      imparfait: ['prenais', 'prenais', 'prenait', 'prenions', 'preniez', 'prenaient'],
      futur: ['prendrai', 'prendras', 'prendra', 'prendrons', 'prendrez', 'prendront'],
      passe_compose: ['ai pris', 'as pris', 'a pris', 'avons pris', 'avez pris', 'ont pris'],
      passe_simple: ['pris', 'pris', 'prit', 'prîmes', 'prîtes', 'prirent'],
      conditionnel: ['prendrais', 'prendrais', 'prendrait', 'prendrions', 'prendriez', 'prendraient'],
      subjonctif: ['prenne', 'prennes', 'prenne', 'prenions', 'preniez', 'prennent'],
    },
    traps: ['prendt', 'prenent', 'prenderai', 'ai prit'],
  },
  {
    infinitive: 'faire',
    groupLabel: '3e groupe fréquent',
    complement: 'preuve d’attention.',
    minLevelIndex: 0,
    forms: {
      present: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
      imparfait: ['faisais', 'faisais', 'faisait', 'faisions', 'faisiez', 'faisaient'],
      futur: ['ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'],
      passe_compose: ['ai fait', 'as fait', 'a fait', 'avons fait', 'avez fait', 'ont fait'],
      passe_simple: ['fis', 'fis', 'fit', 'fîmes', 'fîtes', 'firent'],
      conditionnel: ['ferais', 'ferais', 'ferait', 'ferions', 'feriez', 'feraient'],
      subjonctif: ['fasse', 'fasses', 'fasse', 'fassions', 'fassiez', 'fassent'],
    },
    traps: ['faisez', 'faisont', 'fairai', 'fais'],
  },
  {
    infinitive: 'pouvoir',
    groupLabel: '3e groupe fréquent',
    complement: 'résoudre ce problème.',
    minLevelIndex: 1,
    forms: {
      present: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
      imparfait: ['pouvais', 'pouvais', 'pouvait', 'pouvions', 'pouviez', 'pouvaient'],
      futur: ['pourrai', 'pourras', 'pourra', 'pourrons', 'pourrez', 'pourront'],
      passe_compose: ['ai pu', 'as pu', 'a pu', 'avons pu', 'avez pu', 'ont pu'],
      passe_simple: ['pus', 'pus', 'put', 'pûmes', 'pûtes', 'purent'],
      conditionnel: ['pourrais', 'pourrais', 'pourrait', 'pourrions', 'pourriez', 'pourraient'],
      subjonctif: ['puisse', 'puisses', 'puisse', 'puissions', 'puissiez', 'puissent'],
    },
    traps: ['peus', 'pourai', 'pouvent', 'peu'],
  },
  {
    infinitive: 'venir',
    groupLabel: '3e groupe fréquent',
    complement: 'dès le début du cours.',
    minLevelIndex: 1,
    forms: {
      present: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
      imparfait: ['venais', 'venais', 'venait', 'venions', 'veniez', 'venaient'],
      futur: ['viendrai', 'viendras', 'viendra', 'viendrons', 'viendrez', 'viendront'],
      passe_compose: ['suis venu', 'es venu', 'est venu', 'sommes venus', 'êtes venus', 'sont venus'],
      passe_simple: ['vins', 'vins', 'vint', 'vînmes', 'vîntes', 'vinrent'],
      conditionnel: ['viendrais', 'viendrais', 'viendrait', 'viendrions', 'viendriez', 'viendraient'],
      subjonctif: ['vienne', 'viennes', 'vienne', 'venions', 'veniez', 'viennent'],
    },
    traps: ['vienent', 'venerai', 'viendrais', 'venait'],
  },
];

const LEVEL_INDEX: Record<Level, number> = {
  CE1: 0,
  CE2: 1,
  CM1: 2,
  CM2: 3,
  '6EME': 4,
  '5EME': 5,
  '4EME': 6,
  '3EME': 7,
};

export function generateFrenchConjugationProceduralQuestion(
  level: Level,
  forcedCategory?: QuestionCategory
): Question {
  const lvlIdx = LEVEL_INDEX[level];
  const category: QuestionCategory = isCollegeLevel(level)
    ? 'brevet_francais'
    : forcedCategory === 'conjugaison_imparfait'
    ? 'conjugaison_imparfait'
    : 'conjugaison_present_general';

  let allowedTenses: TenseKey[] = ['present', 'imparfait', 'futur'];
  if (forcedCategory === 'conjugaison_imparfait') {
    allowedTenses = ['imparfait'];
  } else if (forcedCategory === 'conjugaison_present_general') {
    allowedTenses = lvlIdx >= 2 ? ['present', 'futur', 'passe_compose'] : ['present', 'futur'];
  } else if (level === 'CE2') {
    allowedTenses = ['present', 'imparfait', 'futur', 'passe_compose'];
  } else if (level === 'CM1') {
    allowedTenses = ['present', 'imparfait', 'futur', 'passe_compose', 'passe_simple'];
  } else if (level === 'CM2') {
    allowedTenses = ['present', 'imparfait', 'futur', 'passe_compose', 'passe_simple', 'conditionnel'];
  } else if (level === '6EME') {
    allowedTenses = ['present', 'imparfait', 'futur', 'passe_compose', 'passe_simple'];
  } else {
    allowedTenses = ['imparfait', 'passe_simple', 'conditionnel', 'subjonctif', 'passe_compose', 'futur'];
  }

  const tense = pickOne(allowedTenses);
  const eligibleVerbs = VERB_BANK.filter((v) => v.minLevelIndex <= lvlIdx);
  const verb = pickOne(eligibleVerbs);

  // En CM1/CM2, le BO limite le passé simple aux 3es personnes (il/elle, ils/elles)
  let eligibleSubjects = PRONOUN_SUBJECTS;
  if (tense === 'passe_simple' && (level === 'CM1' || level === 'CM2')) {
    eligibleSubjects = PRONOUN_SUBJECTS.filter((s) => s.idx === 2 || s.idx === 5);
  }
  // Pour "venir" au passé composé avec "Elle", éviter ambiguïté masculin/féminin en prenant sujets masculins
  if (verb.infinitive === 'venir' && tense === 'passe_compose') {
    eligibleSubjects = eligibleSubjects.filter((s) => s.label !== 'Elle');
  }

  const subj = pickOne(eligibleSubjects);
  const correct = verb.forms[tense][subj.idx];
  const startsWithVowel = /^[aeiouéèêà]/i.test(correct);

  let subjDisplay = subj.label.toLowerCase();
  if (tense === 'subjonctif') {
    if (subj.elideJe && startsWithVowel) {
      subjDisplay = 'j’';
    } else if (subj.label === 'Le renard' || subj.label === 'Les élèves') {
      subjDisplay = subj.label.toLowerCase();
    }
  } else {
    subjDisplay = subj.elideJe && startsWithVowel ? 'j’' : subj.label.toLowerCase();
  }

  const otherFormsSameTense = verb.forms[tense].filter((f) => f !== correct);
  const crossTenseForms = [
    verb.forms.present[subj.idx],
    verb.forms.imparfait[subj.idx],
    verb.forms.futur[subj.idx],
    ...verb.traps,
  ].filter((f) => f !== correct);

  const options = buildOptions(correct, shuffle([...otherFormsSameTense, ...crossTenseForms]));
  const tenseInfo = TENSE_LABELS[tense];

  const sentencePrompt =
    tense === 'subjonctif'
      ? `${tenseInfo.marker} ${subjDisplay === 'j’' ? 'j’...' : `${subjDisplay} ...`} ${verb.complement}`
      : `${tenseInfo.marker} ${subjDisplay === 'j’' ? 'j’...' : `${subjDisplay} ...`} ${verb.complement}`;

  const competenceCode = isCollegeLevel(level)
    ? level === '6EME'
      ? 'C3-6E-FR-LANG'
      : level === '5EME'
      ? 'C4-5E-FR-LANG'
      : level === '4EME'
      ? 'C4-4E-FR-LANG'
      : 'C4-3E-FR-LANG'
    : category === 'conjugaison_imparfait'
    ? `${level === 'CE1' || level === 'CE2' ? 'C2' : 'C3'}-${level}-FR-IMP`
    : `${level === 'CE1' || level === 'CE2' ? 'C2' : 'C3'}-${level}-FR-CONJ`;

  return {
    id: nextId(`conj_${level.toLowerCase()}`),
    level,
    category,
    type: 'multiple_choice',
    competenceCode,
    prompt: `Conjugue le verbe « ${verb.infinitive} » au ${tenseInfo.name} : « ${sentencePrompt} »`,
    textToSpeak: `Conjugue le verbe ${verb.infinitive} au ${tenseInfo.name}.`,
    options,
    correctAnswer: correct,
    ruleTitle: `Conjugaison — ${verb.infinitive} (${verb.groupLabel}) au ${tenseInfo.name}`,
    explanation: `Avec le sujet « ${subj.label} », le verbe « ${verb.infinitive} » conjugué au ${tenseInfo.name} s’écrit « ${correct} ».`,
    foxTip: `Repère bien le sujet (« ${subj.label} ») et le marqueur de temps (« ${tenseInfo.marker} ») avant de choisir la terminaison !`,
    isProcedural: true,
  };
}

// ============================================================================
// 2. GÉNÉRATEURS MATHÉMATIQUES PRIMAIRES CALIBRÉS PAR NIVEAU (CE1 → CM2)
// ============================================================================

export function generatePrimaryMentalMathProceduralQuestion(level: PrimaryLevel): Question {
  const cyc = level === 'CE1' || level === 'CE2' ? 'C2' : 'C3';
  const competenceCode = `${cyc}-${level}-MA-CALC`;

  if (level === 'CE1') {
    const kind = randInt(1, 3);
    if (kind === 1) {
      // Complément à 100 (multiples de 5 ou 10, borné < 1000)
      const a = randInt(2, 17) * 5;
      const diff = 100 - a;
      return {
        id: nextId('ce1_calc'),
        level,
        category: 'maths_calcul_mental',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Complément à 100 : combien faut-il ajouter à ${a} pour obtenir 100 ? (${a} + ? = 100)`,
        options: buildOptions(String(diff), [
          String(diff + 10),
          String(Math.max(5, diff - 10)),
          String(110 - a),
        ]),
        correctAnswer: String(diff),
        ruleTitle: 'Les compléments à 100 (CE1 — Nombres < 1 000)',
        explanation: `De ${a} pour aller à la dizaine supérieure puis à 100 : ${a} + ${diff} = 100.`,
        foxTip: 'Complète d’abord jusqu’à la dizaine suivante, puis compte les dizaines jusqu’à 100 !',
        isProcedural: true,
      };
    }
    if (kind === 2) {
      // Décomposition centaines / dizaines / unités (< 1000)
      const c = randInt(1, 8);
      const d = randInt(0, 9);
      const u = randInt(1, 9);
      const val = c * 100 + d * 10 + u;
      const cLabel = `${c} ${c > 1 ? 'centaines' : 'centaine'}`;
      const dLabel = `${d} ${d > 1 ? 'dizaines' : 'dizaine'}`;
      const uLabel = `${u} ${u > 1 ? 'unités' : 'unité'}`;
      return {
        id: nextId('ce1_num'),
        level,
        category: 'maths_calcul_mental',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Quel nombre correspond à ${cLabel}, ${dLabel} et ${uLabel} ?`,
        options: buildOptions(String(val), [
          String(c * 100 + u * 10 + d),
          String(d * 100 + c * 10 + u),
          String(val + 10),
        ]),
        correctAnswer: String(val),
        ruleTitle: 'Numération décimale jusqu’à 1 000 (CE1)',
        explanation: `${cLabel} (${c * 100}) + ${dLabel} (${d * 10}) + ${uLabel} = ${val}.`,
        foxTip: 'Écris dans l’ordre le chiffre des centaines, puis des dizaines, puis des unités !',
        isProcedural: true,
      };
    }
    // Addition mentale +9 ou +19 (< 500)
    const base = randInt(120, 460);
    const add = Math.random() > 0.5 ? 9 : 19;
    const res = base + add;
    const step = add + 1;
    return {
      id: nextId('ce1_add9'),
      level,
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Calcul malin : combien font ${base} + ${add} ?`,
      options: buildOptions(String(res), [
        String(base + step + 1),
        String(res + 2),
        String(res - 10),
      ]),
      correctAnswer: String(res),
      ruleTitle: `Astuce de calcul mental : ajouter ${add}`,
      explanation: `Pour ajouter ${add}, on ajoute ${step} (${base} + ${step} = ${base + step}) puis on retire 1 : ${res}.`,
      foxTip: `Ajouter ${add}, c’est ajouter ${step} puis reculer de 1 !`,
      isProcedural: true,
    };
  }

  if (level === 'CE2') {
    const kind = randInt(1, 3);
    if (kind === 1) {
      // Numération jusqu'à 10 000
      const m = randInt(1, 8);
      const c = randInt(0, 9);
      const d = randInt(1, 9);
      const u = randInt(0, 9);
      const val = m * 1000 + c * 100 + d * 10 + u;
      const valFmt = formatFrNumber(val);
      const mLabel = `${m} ${m > 1 ? 'milliers' : 'millier'}`;
      const cLabel = `${c} ${c > 1 ? 'centaines' : 'centaine'}`;
      const dLabel = `${d} ${d > 1 ? 'dizaines' : 'dizaine'}`;
      const uLabel = `${u} ${u > 1 ? 'unités' : 'unité'}`;
      return {
        id: nextId('ce2_num'),
        level,
        category: 'maths_calcul_mental',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Quel nombre s’écrit avec ${mLabel}, ${cLabel}, ${dLabel} et ${uLabel} ?`,
        options: buildOptions(valFmt, [
          formatFrNumber(m * 1000 + d * 100 + c * 10 + u),
          formatFrNumber(m * 100 + c * 10 + d),
          formatFrNumber(val + 100),
        ]),
        correctAnswer: valFmt,
        ruleTitle: 'Numération jusqu’à 10 000 (Attendus fin de CE2)',
        explanation: `${m} × 1\u202F000 + ${c} × 100 + ${d} × 10 + ${u} = ${valFmt}.`,
        foxTip: 'Vérifie bien la position de chaque chiffre : milliers, centaines, dizaines, unités !',
        isProcedural: true,
      };
    }
    if (kind === 2) {
      // Division exacte liée aux tables
      const div = randInt(3, 9);
      const quot = randInt(4, 9);
      const total = div * quot;
      return {
        id: nextId('ce2_div'),
        level,
        category: 'maths_calcul_mental',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Partage équitable : on partage ${total} billes équitablement entre ${div} enfants. Combien de billes reçoit chaque enfant ?`,
        options: buildOptions(`${quot} billes`, [
          `${quot + 1} billes`,
          `${quot - 1} billes`,
          `${quot + 2} billes`,
        ]),
        correctAnswer: `${quot} billes`,
        ruleTitle: 'Sens de la division et tables de multiplication (CE2)',
        explanation: `On cherche combien de fois ${div} est contenu dans ${total} : ${div} × ${quot} = ${total}, donc chaque enfant reçoit ${quot} billes.`,
        foxTip: `Cherche dans la table de ${div} ce qui donne ${total} !`,
        isProcedural: true,
      };
    }
    // Complément à 1 000
    const hundreds = randInt(1, 8) * 100 + randInt(1, 9) * 10;
    const diff = 1000 - hundreds;
    return {
      id: nextId('ce2_comp1000'),
      level,
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Complément à 1 000 : ${hundreds} + ? = 1 000`,
      options: buildOptions(String(diff), [
        String(diff + 100),
        String(Math.max(10, diff - 100)),
        String(diff + 10),
      ]),
      correctAnswer: String(diff),
      ruleTitle: 'Complément à 1 000 (CE2)',
      explanation: `De ${hundreds} à la centaine suivante puis jusqu’à 1 000 : ${hundreds} + ${diff} = 1 000.`,
      foxTip: 'Attention à la retenue : la somme des dizaines fait 100, donc il faut 9 centaines au total avec cette retenue !',
      isProcedural: true,
    };
  }

  if (level === 'CM1') {
    const kind = randInt(1, 3);
    if (kind === 1) {
      // Fraction simple d'une quantité (Attendus CM1)
      const denom = pickOne([2, 3, 4, 5]);
      const num = randInt(1, denom - 1);
      const unitPart = randInt(3, 12);
      const total = denom * unitPart;
      const res = num * unitPart;
      return {
        id: nextId('cm1_frac'),
        level,
        category: 'maths_calcul_mental',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Fractions : combien représentent les ${num}/${denom} de ${total} ?`,
        options: buildOptions(String(res), [
          String(unitPart),
          String(res + unitPart),
          String(total - num),
        ]),
        correctAnswer: String(res),
        ruleTitle: 'Prendre une fraction simple d’une quantité (CM1)',
        explanation: `On cherche d’abord 1/${denom} de ${total} en divisant par ${denom} : ${total} ÷ ${denom} = ${unitPart}. Puis on prend ${num} parts : ${num} × ${unitPart} = ${res}.`,
        foxTip: `Divise d’abord par le dénominateur (${denom}), puis multiplie par le numérateur (${num}) !`,
        isProcedural: true,
      };
    }
    if (kind === 2) {
      // Addition de nombres décimaux (dixièmes)
      const aTenths = randInt(12, 68);
      const bTenths = randInt(11, 49);
      const sumTenths = aTenths + bTenths;
      const fmt = (t: number) => (t % 10 === 0 ? String(t / 10) : `${Math.floor(t / 10)},${t % 10}`);
      const correct = fmt(sumTenths);
      return {
        id: nextId('cm1_dec'),
        level,
        category: 'maths_calcul_mental',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Nombres décimaux : calcule mentalement ${fmt(aTenths)} + ${fmt(bTenths)}`,
        options: buildOptions(correct, [
          fmt(sumTenths + 10),
          fmt(Math.max(1, sumTenths - 10)),
          `${Math.floor(aTenths / 10) + Math.floor(bTenths / 10)},${(aTenths % 10) + (bTenths % 10)}`,
        ]),
        correctAnswer: correct,
        ruleTitle: 'Additionner des nombres décimaux (CM1)',
        explanation: `En dixièmes : ${aTenths} dixièmes + ${bTenths} dixièmes = ${sumTenths} dixièmes, soit ${correct}.`,
        foxTip: 'Quand la somme des dixièmes dépasse 10, n’oublie pas d’ajouter 1 unité de retenue !',
        isProcedural: true,
      };
    }
    // Proportionnalité simple (passage à l'unité ou double/triple)
    const qty1 = pickOne([2, 3, 4]);
    const mult = pickOne([2, 3, 4]);
    const qty2 = qty1 * mult;
    const price1 = randInt(3, 9) * qty1;
    const price2 = price1 * mult;
    return {
      id: nextId('cm1_prop'),
      level,
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Proportionnalité : ${qty1} cahiers identiques coûtent ${price1} €. Combien coûtent ${qty2} de ces mêmes cahiers ?`,
      options: buildOptions(`${price2} €`, [
        `${price1 + (qty2 - qty1)} €`,
        `${price2 + price1} €`,
        `${price2 - qty1} €`,
      ]),
      correctAnswer: `${price2} €`,
      ruleTitle: 'Résoudre une situation de proportionnalité (CM1)',
      explanation: `Il y a ${mult} fois plus de cahiers (${qty1} × ${mult} = ${qty2}), le prix est donc multiplié par ${mult} : ${price1} € × ${mult} = ${price2} €.`,
      foxTip: 'Repère d’abord par combien la quantité est multipliée, puis multiplie le prix par le même nombre !',
      isProcedural: true,
    };
  }

  // CM2 : décimaux ×/÷ 10/100, équivalences fraction-décimal, pourcentages simples
  const kind = randInt(1, 3);
  if (kind === 1) {
    const whole = randInt(2, 45);
    const dec = randInt(1, 9);
    const factor = pickOne([10, 100]);
    const isMult = Math.random() > 0.45;
    const val = whole + dec / 10;
    const res = isMult ? Math.round(val * factor * 1000) / 1000 : Math.round((val / factor) * 1000) / 1000;
    const correct = formatFrNumber(res);
    return {
      id: nextId('cm2_dec10'),
      level,
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Calcule mentalement : ${formatFrNumber(val)} ${isMult ? '×' : '÷'} ${factor}`,
      options: buildOptions(correct, [
        formatFrNumber(Math.round((isMult ? val / factor : val * factor) * 1000) / 1000),
        formatFrNumber(Math.round(val * (factor === 10 ? 100 : 10) * 1000) / 1000),
        `${whole},${dec}0`,
      ]),
      correctAnswer: correct,
      ruleTitle: 'Multiplier ou diviser un décimal par 10 ou 100 (CM2)',
      explanation: isMult
        ? `Multiplier par ${factor} rend chaque chiffre ${factor} fois plus grand (la virgule se décale de ${factor === 10 ? '1 rang' : '2 rangs'} vers la droite) : ${correct}.`
        : `Diviser par ${factor} rend chaque chiffre ${factor} fois plus petit (la virgule se décale de ${factor === 10 ? '1 rang' : '2 rangs'} vers la gauche) : ${correct}.`,
      foxTip: isMult ? 'Multiplier par 10 ou 100 agrandit le nombre !' : 'Diviser par 10 ou 100 réduit le nombre !',
      isProcedural: true,
    };
  }
  if (kind === 2) {
    const rate = pickOne([10, 20, 25, 50]);
    const base = pickOne([40, 60, 80, 120, 200]);
    const res = (base * rate) / 100;
    return {
      id: nextId('cm2_pct'),
      level,
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Pourcentages : combien font ${rate} % de ${base} € ?`,
      options: buildOptions(`${res} €`, [
        `${base - rate} €`,
        `${res * 2} €`,
        `${Math.max(2, Math.round(res / 2))} €`,
      ]),
      correctAnswer: `${res} €`,
      ruleTitle: 'Appliquer un pourcentage simple (Attendus fin de CM2)',
      explanation:
        rate === 50
          ? `50 %, c’est la moitié (÷ 2) : ${base} ÷ 2 = ${res} €.`
          : rate === 25
          ? `25 %, c’est le quart (÷ 4) : ${base} ÷ 4 = ${res} €.`
          : `10 % de ${base} vaut ${base / 10} €${rate === 20 ? `, donc 20 % vaut le double : ${res} €` : ''}.`,
      foxTip: 'Retiens : 50 % = la moitié (÷ 2), 25 % = le quart (÷ 4), 10 % = un dixième (÷ 10) !',
      isProcedural: true,
    };
  }
  // Écriture décimale d'une fraction décimale (CM2)
  const units = randInt(1, 14);
  const tenths = randInt(0, 9);
  const hundredths = randInt(1, 9);
  const totalHundredths = units * 100 + tenths * 10 + hundredths;
  const correct = `${units},${tenths}${hundredths}`;
  return {
    id: nextId('cm2_fracdec'),
    level,
    category: 'maths_calcul_mental',
    type: 'multiple_choice',
    competenceCode,
    prompt: `Quelle est l’écriture décimale de la fraction ${totalHundredths}/100 ?`,
    options: buildOptions(correct, [
      `${units * 10 + tenths},${hundredths}`,
      `0,${totalHundredths}`,
      `${units},${hundredths}${tenths}`,
    ]),
    correctAnswer: correct,
    ruleTitle: 'Passer d’une fraction décimale à l’écriture à virgule (CM2)',
    explanation: `${totalHundredths}/100 = ${units} + ${tenths}/10 + ${hundredths}/100 = ${correct}.`,
    foxTip: 'Des centièmes (/100) donnent 2 chiffres après la virgule !',
    isProcedural: true,
  };
}

export function generatePrimaryExtendedMeasuresProceduralQuestion(level: PrimaryLevel): Question {
  const cyc = level === 'CE1' || level === 'CE2' ? 'C2' : 'C3';
  const competenceCode = `${cyc}-${level}-MA-MES`;

  if (level === 'CE1' || level === 'CE2') {
    const isMoney = level === 'CE1' || Math.random() > 0.45;
    if (isMoney) {
      const bill = level === 'CE1' ? pickOne([10, 20]) : pickOne([20, 50]);
      const cost = level === 'CE1' ? randInt(3, bill - 2) : randInt(7, bill - 4);
      const change = bill - cost;
      return {
        id: nextId(`${level.toLowerCase()}_monnaie`),
        level,
        category: 'maths_grandeurs_mesures',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Monnaie : Léo achète un livre à ${cost} € et paie avec un billet de ${bill} €. Combien lui rend le libraire ?`,
        options: buildOptions(`${change} €`, [
          `${change + 2} €`,
          `${Math.max(1, change - 2)} €`,
          `${bill + cost} €`,
        ]),
        correctAnswer: `${change} €`,
        ruleTitle: `Résoudre un problème de rendu de monnaie (${level})`,
        explanation: `On calcule la différence entre le billet donné et le prix : ${bill} € − ${cost} € = ${change} €.`,
        foxTip: `Compte de ${cost} € pour aller jusqu’à ${bill} € !`,
        isProcedural: true,
      };
    }
    // Périmètre d'un rectangle (CE2)
    const L = randInt(5, 12);
    const l = randInt(2, L - 1);
    const perim = 2 * (L + l);
    return {
      id: nextId('ce2_perim'),
      level,
      category: 'maths_grandeurs_mesures',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Quel est le périmètre d’un rectangle de longueur ${L} cm et de largeur ${l} cm ?`,
      geometryPayload: {
        shapeType: 'rectangle',
        caption: `Rectangle : longueur ${L} cm, largeur ${l} cm`,
      },
      options: buildOptions(`${perim} cm`, [
        `${L + l} cm`,
        `${L * l} cm`,
        `${perim + L} cm`,
      ]),
      correctAnswer: `${perim} cm`,
      ruleTitle: 'Calculer le périmètre d’un polygone (CE2)',
      explanation: `Le périmètre est le tour complet des 4 côtés : ${L} + ${l} + ${L} + ${l} = 2 × (${L} + ${l}) = ${perim} cm.`,
      foxTip: 'Attention : un rectangle a 2 longueurs ET 2 largeurs, n’oublie pas de tout additionner !',
      isProcedural: true,
    };
  }

  // CM1 / CM2 : Aire vs Périmètre d'un rectangle (piège classique Éduscol Cycle 3)
  const L = randInt(5, 14);
  const l = randInt(3, L - 1);
  const askArea = Math.random() > 0.4;
  const area = L * l;
  const perim = 2 * (L + l);

  if (askArea) {
    return {
      id: nextId(`${level.toLowerCase()}_aire`),
      level,
      category: 'maths_grandeurs_mesures',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Quelle est l’aire d’un rectangle de longueur ${L} m et de largeur ${l} m ?`,
      geometryPayload: {
        shapeType: 'rectangle',
        caption: `Rectangle de dimensions ${L} m sur ${l} m`,
      },
      options: buildOptions(`${area} m²`, [
        `${perim} m²`,
        `${L + l} m²`,
        `${area + L} m²`,
      ]),
      correctAnswer: `${area} m²`,
      ruleTitle: `Aire du rectangle (Attendus ${level} — Cycle 3)`,
      explanation: `L’aire d’un rectangle est égale à Longueur × largeur : ${L} m × ${l} m = ${area} m² (attention à ne pas confondre avec le périmètre qui vaut ${perim} m).`,
      foxTip: 'Aire = surface intérieure = Longueur × largeur (en m²) !',
      isProcedural: true,
    };
  }

  return {
    id: nextId(`${level.toLowerCase()}_perim`),
    level,
    category: 'maths_grandeurs_mesures',
    type: 'multiple_choice',
    competenceCode,
    prompt: `Quel est le périmètre d’un terrain rectangulaire de ${L} m de long sur ${l} m de large ?`,
    geometryPayload: {
      shapeType: 'rectangle',
      caption: `Terrain rectangulaire : ${L} m × ${l} m`,
    },
    options: buildOptions(`${perim} m`, [
      `${area} m`,
      `${L + l} m`,
      `${2 * L + l} m`,
    ]),
    correctAnswer: `${perim} m`,
    ruleTitle: `Périmètre du rectangle (${level} — Cycle 3)`,
    explanation: `Périmètre = 2 × (Longueur + largeur) = 2 × (${L} + ${l}) = 2 × ${L + l} = ${perim} m.`,
    foxTip: 'Périmètre = contour extérieur = 2 × (L + l) !',
    isProcedural: true,
  };
}

// ============================================================================
// 3. GÉNÉRATEURS COLLÈGE CALIBRÉS PAR NIVEAU (6ÈME, 5ÈME, 4ÈME, 3ÈME)
// ============================================================================

/**
 * Proportionnalité & pourcentages (6ème–4ème) : règle de trois propre ou calcul de pourcentage.
 */
function generateCollegeProportionalityOrPercent(
  level: '6EME' | '5EME' | '4EME'
): Question {
  const competenceCode =
    level === '6EME'
      ? 'C3-6E-MA-PROP'
      : level === '5EME'
      ? 'C4-5E-MA-LITT'
      : 'C4-4E-MA-LITT';
  const isPercent = Math.random() > 0.5;

  if (isPercent) {
    const rate = pickOne([10, 15, 20, 25, 30]);
    const base = pickOne([40, 60, 80, 120, 140, 160, 200, 240, 300]);
    const res = Math.round(((base * rate) / 100) * 100) / 100;
    const resFmt = formatFrNumber(res);
    const tenPct = base / 10;
    return {
      id: nextId(`col${level[0]}_pct`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Pourcentages (${LEVEL_SHORT_LABEL[level]}) : combien vaut ${rate} % de ${formatFrNumber(base)} € ?`,
      options: buildOptions(`${resFmt} €`, [
        `${formatFrNumber(Math.max(1, base - rate))} €`,
        `${formatFrNumber(Math.round((res * 2) * 100) / 100)} €`,
        `${formatFrNumber(Math.max(1, Math.round((res + tenPct) * 100) / 100))} €`,
      ]),
      correctAnswer: `${resFmt} €`,
      ruleTitle: `Calculer un pourcentage d’une quantité (${LEVEL_SHORT_LABEL[level]})`,
      explanation: `${rate} % de ${formatFrNumber(base)} € = (${rate} ÷ 100) × ${formatFrNumber(base)} = ${resFmt} € (astuce : 10 % vaut ${formatFrNumber(tenPct)} €).`,
      foxTip: `Repère d’abord 10 % (divise par 10) ou 25 % (divise par 4), puis ajuste pour obtenir ${rate} % !`,
      isProcedural: true,
    };
  }

  // Règle de trois / tableau de proportionnalité à valeurs entières ou décimales propres
  const unitPrice = pickOne([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]);
  const q1 = pickOne([2, 3, 4, 5]);
  const q2 = pickOne([3, 5, 6, 7, 8, 9].filter((n) => n !== q1));
  const p1 = Math.round(q1 * unitPrice * 100) / 100;
  const p2 = Math.round(q2 * unitPrice * 100) / 100;
  const p1Fmt = formatFrNumber(p1);
  const p2Fmt = formatFrNumber(p2);
  return {
    id: nextId(`col${level[0]}_prop`),
    level,
    category: 'brevet_maths',
    type: 'multiple_choice',
    competenceCode,
    prompt: `Proportionnalité (${LEVEL_SHORT_LABEL[level]}) : ${q1} cahiers identiques coûtent ${p1Fmt} €. Combien coûtent ${q2} de ces mêmes cahiers ?`,
    options: buildOptions(`${p2Fmt} €`, [
      `${formatFrNumber(Math.round((p1 + (q2 - q1)) * 100) / 100)} €`,
      `${formatFrNumber(Math.round((p2 + unitPrice) * 100) / 100)} €`,
      `${formatFrNumber(Math.max(1, Math.round((p2 - unitPrice) * 100) / 100))} €`,
    ]),
    correctAnswer: `${p2Fmt} €`,
    ruleTitle: `Proportionnalité — Passage à l’unité (${LEVEL_SHORT_LABEL[level]})`,
    explanation: `Prix d’1 cahier : ${p1Fmt} € ÷ ${q1} = ${formatFrNumber(unitPrice)} €. Donc pour ${q2} cahiers : ${q2} × ${formatFrNumber(unitPrice)} € = ${p2Fmt} €.`,
    foxTip: `Divise d’abord le prix par ${q1} pour trouver le prix d’un seul cahier, puis multiplie par ${q2} !`,
    isProcedural: true,
  };
}

/**
 * Conversions d'aires (m² ↔ dm² ↔ cm², facteur 100) et de volumes/contenances (L ↔ dL ↔ cL ↔ mL ↔ dm³).
 */
function generateCollegeAreaVolumeConversion(
  level: '6EME' | '5EME' | '4EME'
): Question {
  const competenceCode =
    level === '6EME'
      ? 'C3-6E-MA-GEOM'
      : level === '5EME'
      ? 'C4-5E-MA-GEOM'
      : 'C4-4E-MA-PYTH';
  const isArea = Math.random() > 0.5;

  if (isArea) {
    const mode = randInt(1, 3);
    if (mode === 1) {
      // m² -> dm² (× 100)
      const val = pickOne([2, 3, 4, 5, 1.5, 2.5, 3.4, 6.2]);
      const res = Math.round(val * 100 * 100) / 100;
      return {
        id: nextId(`col${level[0]}_conv_m2`),
        level,
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Conversion d’aires : combien font ${formatFrNumber(val)} m² en dm² ?`,
        options: buildOptions(`${formatFrNumber(res)} dm²`, [
          `${formatFrNumber(Math.round(val * 10 * 100) / 100)} dm²`,
          `${formatFrNumber(Math.round(val * 1000 * 100) / 100)} dm²`,
          `${formatFrNumber(Math.round((val / 100) * 10000) / 10000)} dm²`,
        ]),
        correctAnswer: `${formatFrNumber(res)} dm²`,
        ruleTitle: `Conversions d’aires : m² ↔ dm² ↔ cm² (${LEVEL_SHORT_LABEL[level]})`,
        explanation: `Pour les aires, chaque changement d’unité correspond à un facteur 100 (2 colonnes par unité) : 1 m² = 100 dm², donc ${formatFrNumber(val)} m² = ${formatFrNumber(val)} × 100 = ${formatFrNumber(res)} dm².`,
        foxTip: 'Attention à l’exposant 2 : dans les unités d’aires (m², dm², cm²), on multiplie ou divise par 100 à chaque rang !',
        isProcedural: true,
      };
    }
    if (mode === 2) {
      // dm² -> cm² (× 100)
      const val = pickOne([3, 4, 7, 1.2, 2.5, 4.8]);
      const res = Math.round(val * 100 * 100) / 100;
      return {
        id: nextId(`col${level[0]}_conv_dm2`),
        level,
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Conversion d’aires : convertis ${formatFrNumber(val)} dm² en cm².`,
        options: buildOptions(`${formatFrNumber(res)} cm²`, [
          `${formatFrNumber(Math.round(val * 10 * 100) / 100)} cm²`,
          `${formatFrNumber(Math.round(val * 1000 * 100) / 100)} cm²`,
          `${formatFrNumber(Math.round((val / 10) * 100) / 100)} cm²`,
        ]),
        correctAnswer: `${formatFrNumber(res)} cm²`,
        ruleTitle: `Conversions d’aires : dm² → cm² (${LEVEL_SHORT_LABEL[level]})`,
        explanation: `1 dm² = 100 cm², donc ${formatFrNumber(val)} dm² = ${formatFrNumber(val)} × 100 = ${formatFrNumber(res)} cm².`,
        foxTip: 'Un carré de 1 dm de côté mesure 10 cm × 10 cm = 100 cm² !',
        isProcedural: true,
      };
    }
    // cm² -> dm² (÷ 100)
    const val = pickOne([150, 250, 400, 650, 820, 1200]);
    const res = val / 100;
    return {
      id: nextId(`col${level[0]}_conv_cm2`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Conversion d’aires : convertis ${formatFrNumber(val)} cm² en dm².`,
      options: buildOptions(`${formatFrNumber(res)} dm²`, [
        `${formatFrNumber(val / 10)} dm²`,
        `${formatFrNumber(val * 100)} dm²`,
        `${formatFrNumber(val / 1000)} dm²`,
      ]),
      correctAnswer: `${formatFrNumber(res)} dm²`,
      ruleTitle: `Conversions d’aires : cm² → dm² (${LEVEL_SHORT_LABEL[level]})`,
      explanation: `Pour passer des cm² aux dm², on divise par 100 : ${formatFrNumber(val)} ÷ 100 = ${formatFrNumber(res)} dm².`,
      foxTip: 'Entre cm² et dm², décale la virgule de 2 rangs vers la gauche (÷ 100) !',
      isProcedural: true,
    };
  }

  // Volumes & contenances : L ↔ dL ↔ cL ↔ mL ↔ dm³ (avec rappel 1 dm³ = 1 L)
  const volMode = randInt(1, 4);
  if (volMode === 1) {
    // dm³ -> cL ou dL (1 dm³ = 1 L = 10 dL = 100 cL)
    const val = pickOne([1.5, 2, 2.5, 3, 4.2, 5]);
    const toCl = Math.random() > 0.5;
    const factor = toCl ? 100 : 10;
    const unit = toCl ? 'cL' : 'dL';
    const res = Math.round(val * factor * 100) / 100;
    return {
      id: nextId(`col${level[0]}_conv_dm3`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Volumes et contenances : sachant que 1 dm³ = 1 L, combien font ${formatFrNumber(val)} dm³ en ${unit} ?`,
      options: buildOptions(`${formatFrNumber(res)} ${unit}`, [
        `${formatFrNumber(Math.round(val * (toCl ? 10 : 100) * 100) / 100)} ${unit}`,
        `${formatFrNumber(Math.round(val * 1000 * 100) / 100)} ${unit}`,
        `${formatFrNumber(val)} ${unit}`,
      ]),
      correctAnswer: `${formatFrNumber(res)} ${unit}`,
      ruleTitle: `Relation fondamentale 1 dm³ = 1 L (${LEVEL_SHORT_LABEL[level]})`,
      explanation: `Puisque 1 dm³ = 1 L, ${formatFrNumber(val)} dm³ = ${formatFrNumber(val)} L. Comme 1 L = ${factor} ${unit}, on obtient ${formatFrNumber(val)} × ${factor} = ${formatFrNumber(res)} ${unit}.`,
      foxTip: 'Retiens la passerelle magique : 1 dm³ = 1 L (puis 1 L = 10 dL = 100 cL = 1\u202F000 mL) !',
      isProcedural: true,
    };
  }
  if (volMode === 2) {
    // L -> mL
    const val = pickOne([0.5, 0.75, 1.2, 1.5, 2.4, 3]);
    const res = Math.round(val * 1000);
    return {
      id: nextId(`col${level[0]}_conv_lml`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Conversion de contenances : convertis ${formatFrNumber(val)} L en mL.`,
      options: buildOptions(`${formatFrNumber(res)} mL`, [
        `${formatFrNumber(Math.round(val * 100))} mL`,
        `${formatFrNumber(Math.round(val * 10))} mL`,
        `${formatFrNumber(res * 10)} mL`,
      ]),
      correctAnswer: `${formatFrNumber(res)} mL`,
      ruleTitle: `Conversions de contenances : L → mL (${LEVEL_SHORT_LABEL[level]})`,
      explanation: `1 L = 1\u202F000 mL (et 1 L = 1 dm³). Donc ${formatFrNumber(val)} L = ${formatFrNumber(val)} × 1\u202F000 = ${formatFrNumber(res)} mL.`,
      foxTip: '« Milli » signifie millième : il y a 1\u202F000 mL dans 1 L (= 1 dm³) !',
      isProcedural: true,
    };
  }
  if (volMode === 3) {
    // mL -> cL ou L
    const val = pickOne([250, 350, 500, 750, 1200, 1500]);
    const toL = Math.random() > 0.5;
    const res = toL ? val / 1000 : val / 10;
    const unit = toL ? 'L' : 'cL';
    return {
      id: nextId(`col${level[0]}_conv_mll`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Conversion de contenances : convertis ${formatFrNumber(val)} mL en ${unit}.`,
      options: buildOptions(`${formatFrNumber(res)} ${unit}`, [
        `${formatFrNumber(toL ? val / 100 : val / 100)} ${unit}`,
        `${formatFrNumber(toL ? val / 10 : val * 10)} ${unit}`,
        `${formatFrNumber(Math.round((res * 2) * 1000) / 1000)} ${unit}`,
      ]),
      correctAnswer: `${formatFrNumber(res)} ${unit}`,
      ruleTitle: `Conversions de contenances : mL → ${unit} (${LEVEL_SHORT_LABEL[level]})`,
      explanation: toL
        ? `1 L = 1\u202F000 mL (= 1 dm³), donc ${formatFrNumber(val)} mL = ${formatFrNumber(val)} ÷ 1\u202F000 = ${formatFrNumber(res)} L.`
        : `1 cL = 10 mL, donc ${formatFrNumber(val)} mL = ${formatFrNumber(val)} ÷ 10 = ${formatFrNumber(res)} cL.`,
      foxTip: toL
        ? 'Pour passer des mL aux L (= dm³), divise par 1\u202F000 !'
        : 'Pour passer des mL aux cL, divise par 10 !',
      isProcedural: true,
    };
  }
  // cL -> dm³ (via L : ÷ 100)
  const cl = pickOne([50, 120, 150, 250, 300, 450]);
  const res = cl / 100;
  return {
    id: nextId(`col${level[0]}_conv_cldm3`),
    level,
    category: 'brevet_maths',
    type: 'multiple_choice',
    competenceCode,
    prompt: `Volumes et contenances : convertis ${formatFrNumber(cl)} cL en dm³ (rappel : 1 dm³ = 1 L).`,
    options: buildOptions(`${formatFrNumber(res)} dm³`, [
      `${formatFrNumber(cl / 10)} dm³`,
      `${formatFrNumber(cl / 1000)} dm³`,
      `${formatFrNumber(cl * 10)} dm³`,
    ]),
    correctAnswer: `${formatFrNumber(res)} dm³`,
    ruleTitle: `Passer des cL aux dm³ grâce à 1 dm³ = 1 L (${LEVEL_SHORT_LABEL[level]})`,
    explanation: `${formatFrNumber(cl)} cL = ${formatFrNumber(cl)} ÷ 100 = ${formatFrNumber(res)} L. Comme 1 L = 1 dm³, cela fait ${formatFrNumber(res)} dm³.`,
    foxTip: 'Convertis d’abord les cL en litres (÷ 100), puis rappelle-toi que 1 L = 1 dm³ !',
    isProcedural: true,
  };
}

/**
 * Fractions étendues (équivalence à trou numérique, simplification ou soustraction de fractions multiples).
 */
function generateCollegeFractionExtended(
  level: '6EME' | '5EME' | '4EME'
): Question {
  const competenceCode =
    level === '6EME'
      ? 'C3-6E-MA-NUM'
      : level === '5EME'
      ? 'C4-5E-MA-NUM'
      : 'C4-4E-MA-NUM';

  const variant = randInt(1, 3);
  if (variant === 1) {
    // Équivalence de fractions à trou numérique (compatible numeric_input en Défi/Expert !)
    const basePairs: [number, number][] = [
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [3, 5],
      [5, 6],
      [3, 8],
    ];
    const [n, d] = pickOne(basePairs);
    const mult = randInt(2, 6);
    const targetDenom = d * mult;
    const targetNum = n * mult;
    return {
      id: nextId(`col${level[0]}_fraceq`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Fractions équivalentes : trouve le numérateur manquant dans l’égalité ${n}/${d} = ? / ${targetDenom}.`,
      options: buildOptions(String(targetNum), [
        String(n + (targetDenom - d)),
        String(targetNum + n),
        String(Math.max(1, targetNum - 1)),
      ]),
      correctAnswer: String(targetNum),
      ruleTitle: `Fractions égales / équivalentes (${LEVEL_SHORT_LABEL[level]})`,
      explanation: `Pour passer du dénominateur ${d} à ${targetDenom}, on multiplie par ${mult}. On multiplie donc aussi le numérateur par ${mult} : ${n} × ${mult} = ${targetNum}.`,
      foxTip: 'On ne change pas une fraction en multipliant le numérateur ET le dénominateur par le même nombre !',
      isProcedural: true,
    };
  }
  if (variant === 2) {
    // Simplification de fraction irréductible
    const basePairs: [number, number][] = [
      [1, 2],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 5],
      [5, 6],
      [2, 7],
    ];
    const [n, d] = pickOne(basePairs);
    const k = pickOne([2, 3, 4, 5, 6]);
    const bigN = n * k;
    const bigD = d * k;
    const correct = `${n}/${d}`;
    return {
      id: nextId(`col${level[0]}_fracsimp`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Simplifie au maximum la fraction ${bigN}/${bigD}.`,
      options: buildOptions(correct, [
        `${n}/${d + 1}`,
        `${n + 1}/${d}`,
        `${d}/${n}`,
      ]),
      correctAnswer: correct,
      ruleTitle: `Simplifier une fraction (${LEVEL_SHORT_LABEL[level]})`,
      explanation: `${bigN} = ${n} × ${k} et ${bigD} = ${d} × ${k}. En divisant le numérateur et le dénominateur par ${k}, on obtient la fraction irréductible ${correct}.`,
      foxTip: `Cherche le plus grand diviseur commun de ${bigN} et ${bigD}, puis divise en haut et en bas par ce même nombre !`,
      isProcedural: true,
    };
  }
  // Addition ou soustraction de fractions à dénominateurs égaux ou multiples
  const d1 = pickOne([2, 3, 4, 5]);
  const k = level === '6EME' ? 1 : pickOne([1, 2, 3]);
  const d2 = d1 * k;
  const isSub = Math.random() > 0.45;
  let n1 = randInt(2, d1 + 2);
  let n2 = randInt(1, d2 - 1);
  if (isSub && n1 * k <= n2) {
    n1 = Math.ceil((n2 + 1) / k) + 1;
  }
  const numRes = isSub ? n1 * k - n2 : n1 * k + n2;
  const g = gcd(numRes, d2);
  const correct = d2 / g === 1 ? String(numRes / g) : `${numRes / g}/${d2 / g}`;
  return {
    id: nextId(`col${level[0]}_fracop`),
    level,
    category: 'brevet_maths',
    type: 'multiple_choice',
    competenceCode,
    prompt: `Fractions : calcule et simplifie si possible ${n1}/${d1} ${isSub ? '−' : '+'} ${n2}/${d2}.`,
    options: buildOptions(correct, [
      `${Math.max(1, isSub ? Math.abs(n1 - n2) : n1 + n2)}/${d1 + d2}`,
      `${numRes + 1}/${d2}`,
      `${Math.max(1, numRes - 1)}/${d2}`,
    ]),
    correctAnswer: correct,
    ruleTitle: `${isSub ? 'Soustraction' : 'Addition'} de fractions (${LEVEL_SHORT_LABEL[level]})`,
    explanation:
      k === 1
        ? `Les dénominateurs sont déjà égaux (${d2}) : (${n1} ${isSub ? '−' : '+'} ${n2})/${d2} = ${numRes}/${d2}${g > 1 ? ` = ${correct}` : ''}.`
        : `On met au même dénominateur ${d2} : ${n1}/${d1} = ${n1 * k}/${d2}, puis ${n1 * k}/${d2} ${isSub ? '−' : '+'} ${n2}/${d2} = ${numRes}/${d2}${g > 1 ? ` = ${correct}` : ''}.`,
    foxTip: 'On garde le dénominateur commun et on opère uniquement sur les numérateurs !',
    isProcedural: true,
  };
}

/**
 * Équations du 1er degré calibrées :
 * - 5ème : test d'égalité / équation à trou simple (x + a = b ou ax = b)
 * - 4ème / 3ème : x + a = b, ax = b, ax + b = c à solution entière ou demi-entière exacte
 */
function generateCollegeFirstDegreeEquation(
  level: '5EME' | '4EME' | '3EME'
): Question {
  const competenceCode =
    level === '5EME'
      ? 'C4-5E-MA-LITT'
      : level === '4EME'
      ? 'C4-4E-MA-LITT'
      : 'C4-3E-MA-NUM';

  if (level === '5EME') {
    const isAdd = Math.random() > 0.5;
    if (isAdd) {
      const sol = randInt(3, 18);
      const a = randInt(4, 15);
      const b = sol + a;
      return {
        id: nextId('col5_eq_add'),
        level: '5EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Test d’égalité (5ème) : pour quelle valeur de x l’égalité x + ${a} = ${b} est-elle vraie ?`,
        options: buildOptions(`x = ${sol}`, [
          `x = ${b + a}`,
          `x = ${sol + 2}`,
          `x = ${Math.max(1, sol - 2)}`,
        ]),
        correctAnswer: `x = ${sol}`,
        ruleTitle: 'Tester une égalité et trouver une inconnue (5ème)',
        explanation: `On cherche le nombre qui, ajouté à ${a}, donne ${b} : x = ${b} − ${a} = ${sol}. Vérification : ${sol} + ${a} = ${b}.`,
        foxTip: 'Remplace x par ta valeur dans le membre de gauche pour vérifier si tu obtiens bien le membre de droite !',
        isProcedural: true,
      };
    }
    const a = randInt(3, 9);
    const sol = randInt(2, 12);
    const b = a * sol;
    return {
      id: nextId('col5_eq_mul'),
      level: '5EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Test d’égalité (5ème) : pour quelle valeur de x a-t-on ${a}x = ${b} ?`,
      options: buildOptions(`x = ${sol}`, [
        `x = ${b - a}`,
        `x = ${sol + 1}`,
        `x = ${Math.max(1, sol - 1)}`,
      ]),
      correctAnswer: `x = ${sol}`,
      ruleTitle: 'Résoudre une égalité multiplicative ax = b (5ème)',
      explanation: `${a}x signifie ${a} × x. Donc x = ${b} ÷ ${a} = ${sol}.`,
      foxTip: `Pour annuler une multiplication par ${a}, divise par ${a} !`,
      isProcedural: true,
    };
  }

  // 4ème / 3ème : solution entière ou demi-entière exacte (ex. 3,5 ou -2,5)
  const form = randInt(1, 3);
  if (form === 1) {
    // x + a = b (avec relatifs)
    const sol = randInt(-9, 12);
    const a = randInt(-12, 14) || 5;
    const b = sol + a;
    const aStr = a > 0 ? `+ ${a}` : `− ${Math.abs(a)}`;
    return {
      id: nextId(`col${level[0]}_eq1`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Résous l’équation du 1er degré : x ${aStr} = ${b}`,
      options: buildOptions(`x = ${sol}`, [
        `x = ${b + a}`,
        `x = ${-sol}`,
        `x = ${sol + 2}`,
      ]),
      correctAnswer: `x = ${sol}`,
      ruleTitle: `Résolution d’une équation x + a = b (${LEVEL_SHORT_LABEL[level]})`,
      explanation: `On isole x en faisant l’opération inverse de « ${aStr} » : x = ${b} ${a > 0 ? `− ${a}` : `+ ${Math.abs(a)}`} = ${sol}.`,
      foxTip: 'Quand un terme change de membre, il change de signe (+ devient −, − devient +) !',
      isProcedural: true,
    };
  }
  if (form === 2) {
    // ax = b avec solution entière ou demi-entière (ex. 2x = 7 -> 3,5)
    const useHalf = Math.random() > 0.5;
    const a = useHalf ? pickOne([2, 4]) : randInt(3, 9);
    const sol = useHalf ? randInt(-5, 7) + 0.5 : randInt(-8, 9) || 4;
    const b = Math.round(a * sol);
    const solFmt = formatFrNumber(sol);
    return {
      id: nextId(`col${level[0]}_eq2`),
      level,
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Résous l’équation : ${a}x = ${b}`,
      options: buildOptions(`x = ${solFmt}`, [
        `x = ${formatFrNumber(-sol)}`,
        `x = ${formatFrNumber(b - a)}`,
        `x = ${formatFrNumber(sol + 1)}`,
      ]),
      correctAnswer: `x = ${solFmt}`,
      ruleTitle: `Résolution d’une équation ax = b (${LEVEL_SHORT_LABEL[level]})`,
      explanation: `On divise les deux membres par ${a} : x = ${b} ÷ ${a} = ${solFmt}.`,
      foxTip: `Pour isoler x dans ${a}x = ${b}, on divise ${b} par ${a} (attention : on ne soustrait pas ${a}) !`,
      isProcedural: true,
    };
  }

  // ax + b = c avec solution entière ou demi-entière exacte
  const useHalf = Math.random() > 0.5;
  const a = useHalf ? pickOne([2, 4]) : randInt(2, 7);
  const sol = useHalf ? randInt(-4, 6) + 0.5 : randInt(-6, 8);
  const b = randInt(-12, 14) || 3;
  const c = Math.round(a * sol + b);
  const bStr = b > 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
  const solFmt = formatFrNumber(sol);
  return {
    id: nextId(`col${level[0]}_eq3`),
    level,
    category: 'brevet_maths',
    type: 'multiple_choice',
    competenceCode,
    prompt: `Résous l’équation du 1er degré : ${a}x ${bStr} = ${c}`,
    options: buildOptions(`x = ${solFmt}`, [
      `x = ${formatFrNumber(-sol)}`,
      `x = ${formatFrNumber(sol + 1)}`,
      `x = ${formatFrNumber(c - b)}`,
    ]),
    correctAnswer: `x = ${solFmt}`,
    ruleTitle: `Résolution d’une équation ax + b = c (${LEVEL_SHORT_LABEL[level]})`,
    explanation: `Étape 1 : ${a}x = ${c} ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`} = ${c - b}. Étape 2 : x = ${c - b} ÷ ${a} = ${solFmt}.`,
    foxTip: `Isole d’abord ${a}x puis divise par ${a}, et vérifie ta solution en la remplaçant dans l’équation de départ !`,
    isProcedural: true,
  };
}

const LEVEL_SHORT_LABEL: Record<CollegeLevel, string> = {
  '6EME': '6ème',
  '5EME': '5ème',
  '4EME': '4ème',
  '3EME': '3ème',
};

export function generateCollegeMathsProceduralQuestion(level: CollegeLevel): Question {
  if (level === '6EME') {
    const kind = randInt(1, 7);
    if (kind === 5) return generateCollegeProportionalityOrPercent('6EME');
    if (kind === 6) return generateCollegeFractionExtended('6EME');
    if (kind === 7) return generateCollegeAreaVolumeConversion('6EME');
    if (kind === 1) {
      // Fraction d'une quantité (6N30)
      const denom = pickOne([3, 4, 5, 6, 8]);
      const num = randInt(2, denom - 1);
      const unit = randInt(4, 15);
      const total = denom * unit;
      const res = num * unit;
      return {
        id: nextId('col6_frac'),
        level: '6EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C3-6E-MA-NUM',
        prompt: `Automatisme 6ème : calcule les ${num}/${denom} de ${total} L.`,
        options: buildOptions(`${res} L`, [
          `${unit} L`,
          `${Math.round((total * denom) / num)} L`,
          `${res + unit} L`,
        ]),
        correctAnswer: `${res} L`,
        ruleTitle: 'Prendre une fraction d’une quantité (MathALÉA 6N30)',
        explanation: `(${num}/${denom}) × ${total} = (${total} ÷ ${denom}) × ${num} = ${unit} × ${num} = ${res} L.`,
        foxTip: 'Divise d’abord la quantité par le dénominateur, puis multiplie par le numérateur !',
        isProcedural: true,
      };
    }
    if (kind === 2) {
      // Division euclidienne
      const divisor = randInt(4, 9);
      const quotient = randInt(6, 14);
      const remainder = randInt(1, divisor - 1);
      const dividend = divisor * quotient + remainder;
      const correct = `Quotient = ${quotient} et reste = ${remainder}`;
      return {
        id: nextId('col6_eucl'),
        level: '6EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C3-6E-MA-NUM',
        prompt: `Dans la division euclidienne de ${dividend} par ${divisor}, quels sont le quotient et le reste ?`,
        options: buildOptions(correct, [
          `Quotient = ${quotient - 1} et reste = ${remainder + divisor}`,
          `Quotient = ${remainder} et reste = ${quotient}`,
          `Quotient = ${quotient + 1} et reste = ${divisor - remainder}`,
        ]),
        correctAnswer: correct,
        ruleTitle: 'Division euclidienne : a = b × q + r avec r < b (6ème)',
        explanation: `${dividend} = ${divisor} × ${quotient} + ${remainder}, et le reste ${remainder} est bien strictement inférieur au diviseur ${divisor}.`,
        foxTip: 'Règle d’or : dans une division euclidienne, le reste doit TOUJOURS être plus petit que le diviseur !',
        isProcedural: true,
      };
    }
    if (kind === 3) {
      // Multiplier par 0,1 ou 0,01 (6C30)
      const n = randInt(14, 480);
      const isTenth = Math.random() > 0.45;
      const factorStr = isTenth ? '0,1' : '0,01';
      const res = isTenth ? n / 10 : n / 100;
      const fmt = (x: number) => String(x).replace('.', ',');
      return {
        id: nextId('col6_dec01'),
        level: '6EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C3-6E-MA-NUM',
        prompt: `Automatisme décimaux : combien vaut ${n} × ${factorStr} ?`,
        options: buildOptions(fmt(res), [
          fmt(isTenth ? n * 10 : n * 100),
          fmt(isTenth ? n / 100 : n / 10),
          fmt(res + 1),
        ]),
        correctAnswer: fmt(res),
        ruleTitle: 'Multiplier par 0,1 ou 0,01 (6ème)',
        explanation: `Multiplier par ${factorStr} revient à diviser par ${isTenth ? '10' : '100'} : ${n} ÷ ${isTenth ? '10' : '100'} = ${fmt(res)}.`,
        foxTip: 'Multiplier par 0,1 = diviser par 10 ; multiplier par 0,01 = diviser par 100 !',
        isProcedural: true,
      };
    }
    // Volume du pavé droit avec figure SVG (6M30)
    const L = randInt(4, 10);
    const l = randInt(3, 7);
    const h = randInt(2, 6);
    const vol = L * l * h;
    return {
      id: nextId('col6_vol'),
      level: '6EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode: 'C3-6E-MA-GEOM',
      prompt: `Quel est le volume d’un pavé droit de dimensions ${L} cm, ${l} cm et ${h} cm ?`,
      geometryPayload: {
        shapeType: 'cube',
        caption: `Pavé droit : L = ${L} cm, l = ${l} cm, h = ${h} cm`,
      },
      options: buildOptions(`${vol} cm³`, [
        `${L + l + h} cm³`,
        `${2 * (L * l + L * h + l * h)} cm³`,
        `${L * l} cm³`,
      ]),
      correctAnswer: `${vol} cm³`,
      ruleTitle: 'Volume du pavé droit (MathALÉA 6M30)',
      explanation: `Volume = Longueur × largeur × hauteur = ${L} × ${l} × ${h} = ${vol} cm³.`,
      foxTip: 'Pour le volume d’un pavé droit, multiplie les 3 dimensions entre elles (résultat en cm³) !',
      isProcedural: true,
    };
  }

  if (level === '5EME') {
    const kind = randInt(1, 8);
    if (kind === 5) return generateCollegeProportionalityOrPercent('5EME');
    if (kind === 6) return generateCollegeFractionExtended('5EME');
    if (kind === 7) return generateCollegeAreaVolumeConversion('5EME');
    if (kind === 8) return generateCollegeFirstDegreeEquation('5EME');
    if (kind === 1) {
      // Addition / soustraction de nombres relatifs (5R20)
      const a = randInt(-12, 12) || -5;
      const b = randInt(-12, 12) || 7;
      const isSub = Math.random() > 0.45;
      const res = isSub ? a - b : a + b;
      const fmtSigned = (n: number) => (n >= 0 ? `(+${n})` : `(${n})`);
      return {
        id: nextId('col5_rel'),
        level: '5EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C4-5E-MA-NUM',
        prompt: `Nombres relatifs : calcule A = ${fmtSigned(a)} ${isSub ? '−' : '+'} ${fmtSigned(b)}`,
        options: buildOptions(String(res), [
          String(-res),
          String(isSub ? a + b : a - b),
          String(Math.abs(a) + Math.abs(b)),
        ]),
        correctAnswer: String(res),
        ruleTitle: 'Addition et soustraction de nombres relatifs (MathALÉA 5R20)',
        explanation: isSub
          ? `Soustraire un relatif revient à ajouter son opposé : ${fmtSigned(a)} + ${fmtSigned(-b)} = ${res}.`
          : `La somme de ${fmtSigned(a)} et ${fmtSigned(b)} vaut ${res}.`,
        foxTip: 'Soustraire un nombre relatif, c’est additionner son opposé (ex : − (−5) devient + 5) !',
        isProcedural: true,
      };
    }
    if (kind === 2) {
      // Somme des angles d'un triangle = 180° avec figure SVG (5G30)
      const angA = randInt(32, 78);
      const angB = randInt(35, 75);
      const angC = 180 - angA - angB;
      return {
        id: nextId('col5_ang'),
        level: '5EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C4-5E-MA-GEOM',
        prompt: `Dans un triangle ABC, on sait que Â = ${angA}° et B̂ = ${angB}°. Quelle est la mesure de l’angle Ĉ ?`,
        geometryPayload: {
          shapeType: 'triangle',
          caption: `Triangle ABC : Â = ${angA}°, B̂ = ${angB}°, Ĉ = ?`,
        },
        options: buildOptions(`${angC}°`, [
          `${Math.abs(90 - angA)}°`,
          `${angA + angB}°`,
          `${angC + 10}°`,
        ]),
        correctAnswer: `${angC}°`,
        ruleTitle: 'Somme des angles d’un triangle (MathALÉA 5G30)',
        explanation: `Dans tout triangle, la somme des mesures des trois angles vaut 180° : Ĉ = 180° − (${angA}° + ${angB}°) = 180° − ${angA + angB}° = ${angC}°.`,
        foxTip: 'Additionne les deux angles connus puis soustrais le résultat à 180° !',
        isProcedural: true,
      };
    }
    if (kind === 3) {
      // Addition de fractions à dénominateurs multiples (5N20)
      const d1 = pickOne([2, 3, 4, 5]);
      const k = pickOne([2, 3]);
      const d2 = d1 * k;
      const n1 = randInt(1, d1 - 1 || 1);
      const n2 = randInt(1, d2 - 1);
      const numSum = n1 * k + n2;
      const g = gcd(numSum, d2);
      const correct = `${numSum / g}/${d2 / g}`;
      return {
        id: nextId('col5_frac'),
        level: '5EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C4-5E-MA-NUM',
        prompt: `Calcule et simplifie si possible : ${n1}/${d1} + ${n2}/${d2}`,
        options: buildOptions(correct, [
          `${n1 + n2}/${d1 + d2}`,
          `${n1 + n2}/${d2}`,
          `${numSum + 1}/${d2}`,
        ]),
        correctAnswer: correct,
        ruleTitle: 'Addition de fractions à dénominateurs multiples (5ème)',
        explanation: `On met au même dénominateur ${d2} : ${n1}/${d1} = ${n1 * k}/${d2}. Puis ${n1 * k}/${d2} + ${n2}/${d2} = ${numSum}/${d2}${g > 1 ? ` = ${correct}` : ''}.`,
        foxTip: 'Piège classique : on n’additionne JAMAIS les dénominateurs entre eux ! Mets d’abord au même dénominateur.',
        isProcedural: true,
      };
    }
    // Expression littérale 5ème (5L10)
    const a = randInt(2, 6);
    const b = randInt(1, 9);
    const x = randInt(2, 7);
    const val = a * x + b;
    return {
      id: nextId('col5_litt'),
      level: '5EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode: 'C4-5E-MA-LITT',
      prompt: `Calcul littéral : calcule la valeur de l’expression E = ${a}x + ${b} pour x = ${x}.`,
      options: buildOptions(String(val), [
        String(Number(`${a}${x}`) + b),
        String(a * (x + b)),
        String(a + x + b),
      ]),
      correctAnswer: String(val),
      ruleTitle: 'Calculer la valeur d’une expression littérale (MathALÉA 5L10)',
      explanation: `${a}x signifie ${a} × x. Pour x = ${x} : E = ${a} × ${x} + ${b} = ${a * x} + ${b} = ${val}.`,
      foxTip: `N’oublie pas le signe × caché entre ${a} et x : ${a}x = ${a} × x !`,
      isProcedural: true,
    };
  }

  if (level === '4EME') {
    const kind = randInt(1, 8);
    if (kind === 5) return generateCollegeProportionalityOrPercent('4EME');
    if (kind === 6) return generateCollegeFractionExtended('4EME');
    if (kind === 7) return generateCollegeAreaVolumeConversion('4EME');
    if (kind === 8) return generateCollegeFirstDegreeEquation('4EME');
    if (kind === 1) {
      // Produit de relatifs (4C10)
      const a = -randInt(2, 9);
      const b = Math.random() > 0.5 ? -randInt(3, 9) : randInt(3, 9);
      const prod = a * b;
      return {
        id: nextId('col4_relprod'),
        level: '4EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C4-4E-MA-NUM',
        prompt: `Règle des signes : calcule le produit (${a}) × (${b >= 0 ? `+${b}` : b}).`,
        options: buildOptions(String(prod), [
          String(-prod),
          String(a + b),
          String(prod + a),
        ]),
        correctAnswer: String(prod),
        ruleTitle: 'Multiplication de nombres relatifs (MathALÉA 4C10)',
        explanation:
          b < 0
            ? `Le produit de deux nombres négatifs est POSITIF : (${a}) × (${b}) = +${prod}.`
            : `Le produit de deux nombres de signes contraires est NÉGATIF : (${a}) × (+${b}) = ${prod}.`,
        foxTip: 'Même signe → résultat positif (+) ; signes contraires → résultat négatif (−) !',
        isProcedural: true,
      };
    }
    if (kind === 2) {
      // Théorème de Pythagore 4ème avec figure SVG (4G20)
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
        [8, 15, 17],
      ];
      const [ab, ac, bc] = pickOne(triples);
      const findHyp = Math.random() > 0.45;
      if (findHyp) {
        return {
          id: nextId('col4_pyth'),
          level: '4EME',
          category: 'brevet_maths',
          type: 'multiple_choice',
          competenceCode: 'C4-4E-MA-PYTH',
          prompt: `Dans le triangle ABC rectangle en A ci-dessous, AB = ${ab} cm et AC = ${ac} cm. Quelle est la longueur de l’hypoténuse [BC] ?`,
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
            caption: 'Triangle ABC rectangle en A',
          },
          options: buildOptions(`${bc} cm`, [
            `${ab + ac} cm`,
            `${bc * bc} cm`,
            `${bc + 2} cm`,
          ]),
          correctAnswer: `${bc} cm`,
          ruleTitle: 'Théorème de Pythagore — Calcul de l’hypoténuse (4G20)',
          explanation: `Dans ABC rectangle en A : BC² = AB² + AC² = ${ab}² + ${ac}² = ${ab * ab} + ${ac * ac} = ${bc * bc}, d’où BC = √${bc * bc} = ${bc} cm.`,
          foxTip: 'N’oublie pas de prendre la racine carrée à la fin du calcul !',
          isProcedural: true,
        };
      }
      return {
        id: nextId('col4_pyth_leg'),
        level: '4EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C4-4E-MA-PYTH',
        prompt: `Dans le triangle ABC rectangle en A ci-dessous, l’hypoténuse BC = ${bc} cm et AB = ${ab} cm. Combien mesure [AC] ?`,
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
          caption: 'Triangle ABC rectangle en A',
        },
        options: buildOptions(`${ac} cm`, [
          `${bc - ab} cm`,
          `${Math.round(Math.sqrt(bc * bc + ab * ab))} cm`,
          `${ac + 2} cm`,
        ]),
        correctAnswer: `${ac} cm`,
        ruleTitle: 'Théorème de Pythagore — Côté de l’angle droit (4G20)',
        explanation: `AC² = BC² − AB² = ${bc}² − ${ab}² = ${bc * bc} − ${ab * ab} = ${ac * ac}, donc AC = √${ac * ac} = ${ac} cm.`,
        foxTip: 'Pour trouver un côté de l’angle droit, on SOUSTRAIT : hypoténuse² − autre côté² !',
        isProcedural: true,
      };
    }
    if (kind === 3) {
      // Équation du 1er degré 4ème (4L20)
      const a = randInt(2, 7);
      const sol = randInt(-5, 8);
      const b = randInt(1, 15);
      const c = a * sol + b;
      return {
        id: nextId('col4_eq'),
        level: '4EME',
        category: 'brevet_maths',
        type: 'multiple_choice',
        competenceCode: 'C4-4E-MA-LITT',
        prompt: `Résous l’équation du premier degré : ${a}x + ${b} = ${c}`,
        options: buildOptions(`x = ${sol}`, [
          `x = ${-sol}`,
          `x = ${sol + 2}`,
          `x = ${c - b}`,
        ]),
        correctAnswer: `x = ${sol}`,
        ruleTitle: 'Résolution d’une équation ax + b = c (MathALÉA 4L20)',
        explanation: `On soustrait ${b} aux deux membres : ${a}x = ${c} − ${b} = ${c - b}. Puis on divise par ${a} : x = ${c - b} ÷ ${a} = ${sol}.`,
        foxTip: 'Remplace x par ta réponse dans l’équation de départ pour vérifier instantanément ton résultat !',
        isProcedural: true,
      };
    }
    // Vitesse moyenne v = d / t (4P10)
    const speed = pickOne([60, 80, 90, 100, 120]);
    const hours = pickOne([1.5, 2, 2.5, 3]);
    const dist = speed * hours;
    const hStr = hours === Math.floor(hours) ? `${hours} h` : `${Math.floor(hours)} h 30 min`;
    return {
      id: nextId('col4_vit'),
      level: '4EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode: 'C4-4E-MA-LITT',
      prompt: `Un train roule à la vitesse moyenne de ${speed} km/h pendant ${hStr}. Quelle distance parcourt-il ?`,
      options: buildOptions(`${dist} km`, [
        `${Math.round(speed / hours)} km`,
        `${speed * Math.floor(hours) + 30} km`,
        `${dist + 30} km`,
      ]),
      correctAnswer: `${dist} km`,
      ruleTitle: 'Grandeurs composées : vitesse, distance et durée (d = v × t)',
      explanation: `Attention : 30 min = 0,5 h, donc la durée vaut ${String(hours).replace('.', ',')} h. Distance d = v × t = ${speed} × ${String(hours).replace('.', ',')} = ${dist} km.`,
      foxTip: 'Piège classique : 1 h 30 min = 1,5 h (et JAMAIS 1,3 h car 30 min est la moitié d’une heure) !',
      isProcedural: true,
    };
  }

  // 3EME : Thalès avec figure SVG, Équation produit nul, Identité remarquable a² - b², Équation 1er degré
  const kind = randInt(1, 4);
  if (kind === 4) return generateCollegeFirstDegreeEquation('3EME');
  if (kind === 1) {
    // Théorème de Thalès avec figure SVG (3G20)
    const am = randInt(2, 5);
    const k = pickOne([2, 3]);
    const ab = am * k;
    const mn = randInt(3, 7);
    const bc = mn * k;
    return {
      id: nextId('dnb_thales'),
      level: '3EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode: 'C4-3E-MA-GEOM',
      prompt: `Sur la figure ci-dessous, (MN) est parallèle à (BC), M ∈ [AB] et N ∈ [AC]. On donne AM = ${am} cm, AB = ${ab} cm et MN = ${mn} cm. Combien mesure [BC] ?`,
      geometryPayload: {
        shapeType: 'thales_triangles',
        labels: {
          top: 'A',
          midLeft: 'M',
          midRight: 'N',
          botLeft: 'B',
          botRight: 'C',
          extra: `AM=${am} • AB=${ab} • MN=${mn}`,
        },
        caption: 'Configuration de Thalès : (MN) // (BC)',
      },
      options: buildOptions(`${bc} cm`, [
        `${mn + (ab - am)} cm`,
        `${bc + mn} cm`,
        `${Math.max(1, bc - 2)} cm`,
      ]),
      correctAnswer: `${bc} cm`,
      ruleTitle: 'Théorème de Thalès (Attendus 3ème DNB • MathALÉA 3G20)',
      explanation: `Les droites (MN) et (BC) étant parallèles, d’après le théorème de Thalès : AM/AB = MN/BC, soit ${am}/${ab} = ${mn}/BC. Donc BC = (${ab} × ${mn}) / ${am} = ${bc} cm.`,
      foxTip: 'Écris toujours les 3 rapports en partant du sommet commun A : Petits côtés / Grands côtés !',
      isProcedural: true,
    };
  }
  if (kind === 2) {
    // Équation produit nul (x - a)(x + b) = 0 (3L14)
    const a = randInt(2, 9);
    const b = randInt(1, 8);
    const correct = `x = ${a} ou x = -${b}`;
    return {
      id: nextId('dnb_prodnul'),
      level: '3EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode: 'C4-3E-MA-NUM',
      prompt: `Quelles sont les solutions de l’équation produit nul (x − ${a})(x + ${b}) = 0 ?`,
      options: buildOptions(correct, [
        `x = -${a} ou x = ${b}`,
        `x = ${a} ou x = ${b}`,
        `x = -${a * b}`,
      ]),
      correctAnswer: correct,
      ruleTitle: 'Équation produit nul (DNB • MathALÉA 3L14)',
      explanation: `Un produit de facteurs est nul si et seulement si l’un au moins de ses facteurs est nul : x − ${a} = 0 (soit x = ${a}) ou x + ${b} = 0 (soit x = −${b}).`,
      foxTip: 'Ne développe surtout pas une équation produit nul déjà factorisée : résous chaque parenthèse égale à 0 !',
      isProcedural: true,
    };
  }
  // Identité remarquable a² - b² (3L12)
  const k = randInt(1, 4);
  const c = randInt(2, 9);
  const xTerm = k === 1 ? 'x' : `${k}x`;
  const xSqTerm = k === 1 ? 'x²' : `${k * k}x²`;
  const correct = `(${xTerm} − ${c})(${xTerm} + ${c})`;
  return {
    id: nextId('dnb_idrem'),
    level: '3EME',
    category: 'brevet_maths',
    type: 'multiple_choice',
    competenceCode: 'C4-3E-MA-NUM',
    prompt: `Factorise l’expression A = ${xSqTerm} − ${c * c} à l’aide d’une identité remarquable.`,
    options: buildOptions(correct, [
      `(${xTerm} − ${c})²`,
      `(${xTerm} + ${c})²`,
      `(${xSqTerm} − ${c})(${xSqTerm} + ${c})`,
    ]),
    correctAnswer: correct,
    ruleTitle: 'Identité remarquable a² − b² = (a − b)(a + b) (DNB)',
    explanation: `On reconnaît a² − b² avec a = ${xTerm} et b = ${c} (car ${c}² = ${c * c}). D’où A = (${xTerm} − ${c})(${xTerm} + ${c}).`,
    foxTip: 'Au programme de 3ème, a² − b² = (a − b)(a + b) est l’identité remarquable incontournable pour factoriser !',
    isProcedural: true,
  };
}

export function generateCollegeSciencesProceduralQuestion(level: CollegeLevel): Question {
  if (level === '6EME') {
    const mEau = pickOne([100, 150, 200, 250]);
    const mSel = randInt(5, 25);
    const total = mEau + mSel;
    return {
      id: nextId('col6_sci'),
      level: '6EME',
      category: 'brevet_sciences',
      type: 'multiple_choice',
      competenceCode: 'C3-6E-SC-TECH',
      prompt: `Sciences 6ème : on dissout complètement ${mSel} g de sel dans ${mEau} g d’eau. Quelle est la masse totale de l’eau salée obtenue ?`,
      options: buildOptions(`${total} g`, [
        `${mEau} g`,
        `${mEau - mSel} g`,
        `${mSel} g`,
      ]),
      correctAnswer: `${total} g`,
      ruleTitle: 'Conservation de la masse lors d’une dissolution (6ème)',
      explanation: `Même si le sel devient invisible à l’œil nu en se dissolvant, ses particules sont toujours présentes : la masse totale se conserve (${mEau} g + ${mSel} g = ${total} g).`,
      foxTip: 'Dissoudre ne fait pas disparaître la matière : la masse totale est la somme des masses !',
      isProcedural: true,
    };
  }

  if (level === '5EME') {
    const vol = pickOne([10, 20, 50, 100]);
    const rho = pickOne([
      { metal: 'aluminium', val: 2.7 },
      { metal: 'fer', val: 7.8 },
      { metal: 'cuivre', val: 8.9 },
    ]);
    const mass = Math.round(vol * rho.val);
    return {
      id: nextId('col5_sci'),
      level: '5EME',
      category: 'brevet_sciences',
      type: 'multiple_choice',
      competenceCode: 'C4-5E-SC-EXP',
      prompt: `Physique-Chimie 5ème : un cylindre métallique a un volume V = ${vol} cm³ et une masse m = ${mass} g. Quelle est sa masse volumique ρ = m / V ?`,
      options: buildOptions(`${String(rho.val).replace('.', ',')} g/cm³ (${rho.metal})`, [
        `${mass + vol} g/cm³`,
        `${String(Math.round((vol / mass) * 100) / 100).replace('.', ',')} g/cm³`,
        `1,0 g/cm³ (eau pure)`,
      ]),
      correctAnswer: `${String(rho.val).replace('.', ',')} g/cm³ (${rho.metal})`,
      ruleTitle: 'Calcul de la masse volumique ρ = m / V (5ème)',
      explanation: `ρ = m / V = ${mass} g ÷ ${vol} cm³ = ${String(rho.val).replace('.', ',')} g/cm³, valeur caractéristique de l’${rho.metal}.`,
      foxTip: 'L’unité g/cm³ (« gramme par cm³ ») te rappelle la formule : masse (en g) divisée par volume (en cm³) !',
      isProcedural: true,
    };
  }

  if (level === '4EME') {
    const isOhm = Math.random() > 0.45;
    if (isOhm) {
      const r = pickOne([20, 50, 100, 200]);
      const u = pickOne([4, 6, 9, 12]);
      const i = u / r;
      const fmt = (x: number) => String(x).replace('.', ',');
      return {
        id: nextId('col4_ohm'),
        level: '4EME',
        category: 'brevet_sciences',
        type: 'multiple_choice',
        competenceCode: 'C4-4E-SC-OHM',
        prompt: `Physique-Chimie 4ème : une tension U = ${u} V est appliquée aux bornes d’une résistance R = ${r} Ω. Quelle est l’intensité I du courant qui la traverse ?`,
        options: buildOptions(`${fmt(i)} A`, [
          `${u * r} A`,
          `${fmt(Math.round((r / u) * 100) / 100)} A`,
          `${u + r} A`,
        ]),
        correctAnswer: `${fmt(i)} A`,
        ruleTitle: 'Loi d’Ohm : U = R × I donc I = U / R (4ème)',
        explanation: `D’après la loi d’Ohm U = R × I, on isole l’intensité : I = U / R = ${u} V ÷ ${r} Ω = ${fmt(i)} A (soit ${i * 1000} mA).`,
        foxTip: 'Triangle de la loi d’Ohm : U est en haut, R et I en bas → I = U ÷ R !',
        isProcedural: true,
      };
    }
    // Loi d'additivité des tensions en série (4ème)
    const uGen = pickOne([6, 9, 12]);
    const u1 = randInt(2, uGen - 2);
    const u2 = uGen - u1;
    return {
      id: nextId('col4_tens'),
      level: '4EME',
      category: 'brevet_sciences',
      type: 'multiple_choice',
      competenceCode: 'C4-4E-SC-OHM',
      prompt: `Électricité 4ème : dans un circuit en série, le générateur fournit U = ${uGen} V à deux lampes L₁ et L₂. La tension aux bornes de L₁ vaut U₁ = ${u1} V. Quelle est la tension U₂ aux bornes de L₂ ?`,
      options: buildOptions(`${u2} V`, [
        `${uGen} V`,
        `${uGen + u1} V`,
        `${u1} V`,
      ]),
      correctAnswer: `${u2} V`,
      ruleTitle: 'Loi d’additivité des tensions en série (4ème)',
      explanation: `Dans un circuit en série, la tension du générateur se répartit : U = U₁ + U₂, donc U₂ = ${uGen} V − ${u1} V = ${u2} V.`,
      foxTip: 'En série : les tensions s’additionnent (U = U₁ + U₂) tandis que l’intensité est la même partout !',
      isProcedural: true,
    };
  }

  // 3EME : Énergie électrique E = P × t ou Poids P = m × g
  const isEnergy = Math.random() > 0.45;
  if (isEnergy) {
    const powerW = pickOne([500, 1000, 1500, 2000]);
    const hours = randInt(2, 5);
    const kwh = (powerW / 1000) * hours;
    return {
      id: nextId('dnb_nrj'),
      level: '3EME',
      category: 'brevet_sciences',
      type: 'multiple_choice',
      competenceCode: 'C4-3E-SC-DNB',
      prompt: `Physique-Chimie DNB : un radiateur de puissance P = ${formatFrNumber(powerW)} W fonctionne pendant t = ${hours} h. Quelle énergie électrique E consomme-t-il en kWh ?`,
      options: buildOptions(`${formatFrNumber(kwh)} kWh`, [
        `${formatFrNumber(powerW * hours)} kWh`,
        `${formatFrNumber(powerW / 1000 + hours)} kWh`,
        `${formatFrNumber(Math.round((powerW / 1000 / hours) * 100) / 100)} kWh`,
      ]),
      correctAnswer: `${formatFrNumber(kwh)} kWh`,
      ruleTitle: 'Physique-Chimie — Énergie électrique E = P × t (DNB)',
      explanation: `On convertit d’abord la puissance en kilowatts : P = ${formatFrNumber(powerW)} W = ${formatFrNumber(powerW / 1000)} kW. Puis E = P × t = ${formatFrNumber(powerW / 1000)} kW × ${hours} h = ${formatFrNumber(kwh)} kWh.`,
      foxTip: 'Pour obtenir des kWh, convertis TOUJOURS les Watts en kilowatts (÷ 1\u202F000) avant de multiplier par les heures !',
      isProcedural: true,
    };
  }

  const mass = pickOne([5, 10, 20, 50, 70]);
  const g = 10; // Intensité de pesanteur arrondie ou 9,8
  const weightExact = Math.round(mass * 9.8 * 10) / 10;
  const fmt = (x: number) => String(x).replace('.', ',');
  return {
    id: nextId('dnb_poids'),
    level: '3EME',
    category: 'brevet_sciences',
    type: 'multiple_choice',
    competenceCode: 'C4-3E-SC-DNB',
    prompt: `Physique-Chimie DNB : quel est le poids P sur Terre (g = 9,8 N/kg) d’un objet de masse m = ${mass} kg ?`,
    options: buildOptions(`${fmt(weightExact)} N`, [
      `${mass} N`,
      `${fmt(Math.round((mass / 9.8) * 100) / 100)} N`,
      `${mass * g + 25} N`,
    ]),
    correctAnswer: `${fmt(weightExact)} N`,
    ruleTitle: 'Physique-Chimie — Poids et masse P = m × g (DNB)',
    explanation: `Le poids se calcule avec P = m × g = ${mass} kg × 9,8 N/kg = ${fmt(weightExact)} N (alors que la masse reste en kg).`,
    foxTip: 'Ne confonds jamais masse m (en kg, invariable) et poids P (force en Newtons : P = m × g) !',
    isProcedural: true,
  };
}

// ============================================================================
// 4. VARIANTES PROCÉDURALES À 2 ÉTAPES — PALIER EXPERT (PRIMAIRE & COLLÈGE)
// ============================================================================

/**
 * Génère un problème procédural à 2 étapes en saisie directe (`numeric_input`)
 * pour le Primaire (CE2–CM2, et variante douce en CE1).
 */
export function generatePrimaryExpertTwoStepQuestion(
  level: PrimaryLevel,
  category: QuestionCategory
): Question {
  const cyc = level === 'CE1' || level === 'CE2' ? 'C2' : 'C3';
  const targetCategory: QuestionCategory =
    category === 'maths_grandeurs_mesures' || category === 'maths_multiplication'
      ? category
      : 'maths_calcul_mental';
  const competenceCode =
    targetCategory === 'maths_grandeurs_mesures'
      ? `${cyc}-${level}-MA-MES`
      : targetCategory === 'maths_calcul_mental'
      ? `${cyc}-${level}-MA-CALC`
      : undefined;

  // CE1 : problème doux à 2 étapes (addition puis soustraction < 100)
  if (level === 'CE1') {
    const a = randInt(12, 28);
    const b = randInt(10, 24);
    const spent = randInt(5, a + b - 5);
    const total = a + b;
    const rem = total - spent;
    return {
      id: nextId('exp_ce1_2step'),
      level,
      category: targetCategory,
      type: 'numeric_input',
      competenceCode,
      prompt: `Problème à 2 étapes : Léo a ${a} billes rouges et ${b} billes bleues. Il donne ${spent} billes à son ami. Combien de billes lui reste-t-il ?`,
      correctAnswer: String(rem),
      numericUnit: 'billes',
      allowDecimal: false,
      allowNegative: false,
      difficultyTier: 'expert',
      ruleTitle: 'Problème à 2 étapes : addition puis soustraction (CE1 Expert)',
      explanation: `Étape 1 : ${a} + ${b} = ${total} billes au total. Étape 2 : ${total} − ${spent} = ${rem} billes restantes.`,
      foxTip: 'Calcule d’abord le nombre total de billes avant d’enlever celles qui sont données !',
      isProcedural: true,
    };
  }

  // CE2–CM2 : 3 gabarits à 2 opérations
  const variant =
    targetCategory === 'maths_grandeurs_mesures'
      ? pickOne([1, 2])
      : pickOne([1, 2, 3]);

  // 1. Achat multiple + rendu de monnaie
  if (variant === 1) {
    const qty = randInt(3, level === 'CE2' ? 6 : 8);
    const unitPrice = randInt(4, level === 'CE2' ? 9 : 14);
    const totalCost = qty * unitPrice;
    const bill = totalCost <= 50 ? 50 : totalCost <= 100 ? 100 : 200;
    const change = bill - totalCost;
    return {
      id: nextId(`exp_${level.toLowerCase()}_monnaie`),
      level,
      category: targetCategory,
      type: 'numeric_input',
      competenceCode,
      prompt: `Problème à 2 étapes : Lina achète ${qty} livres à ${unitPrice} € chacun et paie avec un billet de ${bill} €. Combien lui rend le libraire ?`,
      correctAnswer: formatFrNumber(change),
      numericUnit: '€',
      allowDecimal: false,
      allowNegative: false,
      difficultyTier: 'expert',
      ruleTitle: `Problème à 2 étapes : achat multiple et rendu de monnaie (${level} Expert)`,
      explanation: `Étape 1 (coût total) : ${qty} × ${unitPrice} € = ${totalCost} €. Étape 2 (monnaie rendue) : ${bill} € − ${totalCost} € = ${change} €.`,
      foxTip: 'Calcule d’abord le prix total des livres (multiplication), puis soustrais-le au billet donné !',
      isProcedural: true,
    };
  }

  // 2. Périmètre d'un rectangle puis conversion m -> cm (ou km -> m)
  if (variant === 2) {
    const L = randInt(6, level === 'CE2' ? 12 : 18);
    const l = randInt(3, L - 2);
    const perimM = 2 * (L + l);
    const perimCm = perimM * 100;
    return {
      id: nextId(`exp_${level.toLowerCase()}_perim_conv`),
      level,
      category: targetCategory,
      type: 'numeric_input',
      competenceCode,
      prompt: `Problème à 2 étapes : un potager rectangulaire mesure ${L} m de long et ${l} m de large. Quel est son périmètre en centimètres (cm) ?`,
      geometryPayload: {
        shapeType: 'rectangle',
        caption: `Potager rectangulaire : ${L} m × ${l} m`,
      },
      correctAnswer: formatFrNumber(perimCm),
      numericUnit: 'cm',
      allowDecimal: false,
      allowNegative: false,
      difficultyTier: 'expert',
      ruleTitle: `Périmètre puis conversion d’unité (${level} Expert)`,
      explanation: `Étape 1 (périmètre en m) : 2 × (${L} + ${l}) = ${perimM} m. Étape 2 (conversion en cm) : ${perimM} × 100 = ${formatFrNumber(perimCm)} cm.`,
      foxTip: 'Trouve d’abord le périmètre en mètres, puis multiplie par 100 pour convertir en centimètres !',
      isProcedural: true,
    };
  }

  // 3. Multiplication puis ajout ou retrait (avec grand nombre formaté en CM1/CM2)
  const boxes = randInt(4, 9);
  const perBox = level === 'CE2' ? randInt(12, 25) : randInt(150, 320);
  const delta = level === 'CE2' ? randInt(10, 30) : randInt(80, 240);
  const isSubtract = Math.random() > 0.45;
  const prod = boxes * perBox;
  const result = isSubtract ? prod - delta : prod + delta;
  return {
    id: nextId(`exp_${level.toLowerCase()}_mul_step`),
    level,
    category: targetCategory,
    type: 'numeric_input',
    competenceCode,
    prompt: isSubtract
      ? `Problème à 2 étapes : une médiathèque reçoit ${boxes} cartons contenant chacun ${formatFrNumber(perBox)} livres. Elle en prête ${formatFrNumber(delta)} le premier jour. Combien reste-t-il de livres ?`
      : `Problème à 2 étapes : une école commande ${boxes} caisses de ${formatFrNumber(perBox)} cahiers chacune, et possède déjà ${formatFrNumber(delta)} cahiers en réserve. Combien de cahiers a-t-elle au total ?`,
    correctAnswer: formatFrNumber(result),
    numericUnit: isSubtract ? 'livres' : 'cahiers',
    allowDecimal: false,
    allowNegative: false,
    difficultyTier: 'expert',
    ruleTitle: `Problème à 2 étapes : multiplication puis ${isSubtract ? 'retrait' : 'ajout'} (${level} Expert)`,
    explanation: isSubtract
      ? `Étape 1 : ${boxes} × ${formatFrNumber(perBox)} = ${formatFrNumber(prod)} livres. Étape 2 : ${formatFrNumber(prod)} − ${formatFrNumber(delta)} = ${formatFrNumber(result)} livres.`
      : `Étape 1 : ${boxes} × ${formatFrNumber(perBox)} = ${formatFrNumber(prod)} cahiers. Étape 2 : ${formatFrNumber(prod)} + ${formatFrNumber(delta)} = ${formatFrNumber(result)} cahiers.`,
    foxTip: `Commence par calculer le produit (${boxes} × ${formatFrNumber(perBox)}), puis ${isSubtract ? 'soustrais' : 'ajoute'} ${formatFrNumber(delta)} !`,
    isProcedural: true,
  };
}

/**
 * Génère un problème procédural à 2 étapes en saisie directe (`numeric_input`)
 * calibré pour le Collège (6ème–3ème).
 */
export function generateCollegeExpertTwoStepQuestion(level: CollegeLevel): Question {
  // 6ème & 5ème : pourcentage appliqué à un prix OU aire/volume combiné
  if (level === '6EME' || level === '5EME') {
    const isPercent = Math.random() > 0.45;
    if (isPercent) {
      const rate = pickOne([10, 20, 25, 50]);
      const basePrice = pickOne([40, 60, 80, 120, 160, 200]);
      const isIncrease = level === '5EME' && Math.random() > 0.5;
      const delta = (basePrice * rate) / 100;
      const finalPrice = isIncrease ? basePrice + delta : basePrice - delta;
      return {
        id: nextId(`exp_${level.toLowerCase()}_pct`),
        level,
        category: 'brevet_maths',
        type: 'numeric_input',
        competenceCode: level === '6EME' ? 'C3-6E-MA-PROP' : 'C4-5E-MA-LITT',
        prompt: isIncrease
          ? `Problème à 2 étapes : un article coûte ${basePrice} €. Son prix augmente de ${rate} %. Quel est son nouveau prix ?`
          : `Problème à 2 étapes : un article coûte ${basePrice} €. Il bénéficie d’une réduction de ${rate} %. Quel est son prix final ?`,
        correctAnswer: formatFrNumber(finalPrice),
        numericUnit: '€',
        allowDecimal: false,
        allowNegative: false,
        difficultyTier: 'expert',
        ruleTitle: `Appliquer une ${isIncrease ? 'augmentation' : 'réduction'} en pourcentage (${level} Expert)`,
        explanation: `Étape 1 : ${rate} % de ${basePrice} € = ${delta} €. Étape 2 : ${basePrice} € ${isIncrease ? '+' : '−'} ${delta} € = ${finalPrice} €.`,
        foxTip: `Calcule d’abord le montant des ${rate} %, puis ${isIncrease ? 'ajoute-le au' : 'retranche-le du'} prix initial !`,
        isProcedural: true,
      };
    }

    // Aire combinée de 2 pièces rectangulaires
    const l1 = randInt(5, 10);
    const w1 = randInt(4, 7);
    const l2 = randInt(3, 6);
    const w2 = randInt(2, 5);
    const area1 = l1 * w1;
    const area2 = l2 * w2;
    const totalArea = area1 + area2;
    return {
      id: nextId(`exp_${level.toLowerCase()}_area2`),
      level,
      category: 'brevet_maths',
      type: 'numeric_input',
      competenceCode: level === '6EME' ? 'C3-6E-MA-GEOM' : 'C4-5E-MA-GEOM',
      prompt: `Problème à 2 étapes : un atelier est formé d’une salle principale rectangulaire de ${l1} m × ${w1} m et d’une annexe de ${l2} m × ${w2} m. Quelle est l’aire totale de l’atelier ?`,
      correctAnswer: formatFrNumber(totalArea),
      numericUnit: 'm²',
      allowDecimal: false,
      allowNegative: false,
      difficultyTier: 'expert',
      ruleTitle: `Aire composée de deux rectangles (${level} Expert)`,
      explanation: `Étape 1 : aire salle = ${l1} × ${w1} = ${area1} m² et aire annexe = ${l2} × ${w2} = ${area2} m². Étape 2 : ${area1} + ${area2} = ${totalArea} m².`,
      foxTip: 'Calcule l’aire de chaque rectangle séparément puis additionne les deux surfaces !',
      isProcedural: true,
    };
  }

  // 4ème & 3ème : pourcentage d'évolution, équation ax + b = c, vitesse/distance avec conversion, ou Pythagore arrondi au dixième
  const variant = randInt(1, 4);

  if (variant === 1) {
    // Pourcentage d'augmentation / réduction sur prix
    const rate = pickOne([5, 10, 15, 20, 25, 30]);
    const basePrice = pickOne([40, 60, 80, 120, 150, 240]);
    const isIncrease = Math.random() > 0.5;
    const delta = Math.round(((basePrice * rate) / 100) * 100) / 100;
    const finalPrice = Math.round((isIncrease ? basePrice + delta : basePrice - delta) * 100) / 100;
    return {
      id: nextId(`exp_${level.toLowerCase()}_pct2`),
      level,
      category: 'brevet_maths',
      type: 'numeric_input',
      competenceCode: level === '4EME' ? 'C4-4E-MA-LITT' : 'C4-3E-MA-NUM',
      prompt: isIncrease
        ? `Problème à 2 étapes : un abonnement coûte ${basePrice} € par an. Son tarif augmente de ${rate} %. Quel est le nouveau tarif annuel ?`
        : `Problème à 2 étapes : un vélo affiché à ${basePrice} € est soldé avec une remise de ${rate} %. Quel est le prix à payer ?`,
      correctAnswer: formatFrNumber(finalPrice),
      numericUnit: '€',
      allowDecimal: true,
      allowNegative: false,
      difficultyTier: 'expert',
      ruleTitle: `Pourcentage d’évolution (${level} Expert)`,
      explanation: `Étape 1 : ${rate} % de ${basePrice} € = ${formatFrNumber(delta)} €. Étape 2 : ${basePrice} ${isIncrease ? '+' : '−'} ${formatFrNumber(delta)} = ${formatFrNumber(finalPrice)} €.`,
      foxTip: `Tu peux aussi utiliser le coefficient multiplicateur : × ${formatFrNumber(isIncrease ? 1 + rate / 100 : 1 - rate / 100)} !`,
      isProcedural: true,
    };
  }

  if (variant === 2) {
    // Équation ax + b = c en saisie directe
    const a = randInt(3, 8);
    const sol = randInt(-7, 9);
    const b = randInt(-14, 15) || 5;
    const c = a * sol + b;
    const bStr = b > 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
    return {
      id: nextId(`exp_${level.toLowerCase()}_eq`),
      level,
      category: 'brevet_maths',
      type: 'numeric_input',
      competenceCode: level === '4EME' ? 'C4-4E-MA-LITT' : 'C4-3E-MA-NUM',
      prompt: `Résous en 2 étapes l’équation suivante et saisis la valeur de x : ${a}x ${bStr} = ${c}`,
      correctAnswer: String(sol),
      allowDecimal: false,
      allowNegative: true,
      difficultyTier: 'expert',
      ruleTitle: `Résolution d’équation ax + b = c (${level} Expert)`,
      explanation: `Étape 1 : on isole ${a}x = ${c} ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`} = ${c - b}. Étape 2 : x = ${c - b} ÷ ${a} = ${sol}.`,
      foxTip: `Commence par faire passer ${bStr} de l’autre côté (en changeant son signe), puis divise par ${a} !`,
      isProcedural: true,
    };
  }

  if (variant === 3) {
    // Vitesse / distance / temps avec conversion simple de minutes en heures
    const speed = pickOne([60, 80, 100, 120]);
    const durationMin = pickOne([45, 90, 135, 150]); // 0,75h, 1,5h, 2,25h, 2,5h
    const hoursDec = durationMin / 60;
    const dist = Math.round(speed * hoursDec * 10) / 10;
    const hWhole = Math.floor(durationMin / 60);
    const mRem = durationMin % 60;
    const durLabel = hWhole > 0 ? `${hWhole} h ${mRem} min` : `${mRem} min`;
    return {
      id: nextId(`exp_${level.toLowerCase()}_vit`),
      level,
      category: 'brevet_maths',
      type: 'numeric_input',
      competenceCode: level === '4EME' ? 'C4-4E-MA-LITT' : 'C4-3E-MA-NUM',
      prompt: `Problème à 2 étapes : un train roule à la vitesse constante de ${speed} km/h pendant ${durLabel}. Quelle distance parcourt-il ?`,
      correctAnswer: formatFrNumber(dist),
      numericUnit: 'km',
      allowDecimal: true,
      allowNegative: false,
      difficultyTier: 'expert',
      ruleTitle: `Vitesse, distance et conversion de durée (${level} Expert)`,
      explanation: `Étape 1 (conversion) : ${durLabel} = ${durationMin} ÷ 60 = ${formatFrNumber(hoursDec)} h. Étape 2 : d = v × t = ${speed} × ${formatFrNumber(hoursDec)} = ${formatFrNumber(dist)} km.`,
      foxTip: 'Convertis d’abord la durée en heures décimales (divise les minutes par 60), puis applique d = v × t !',
      isProcedural: true,
    };
  }

  // 4. Pythagore arrondi au dixième
  const pairs: [number, number][] = [
    [4, 7],
    [5, 7],
    [5, 8],
    [6, 7],
    [6, 9],
    [7, 9],
  ];
  const [ab, ac] = pickOne(pairs);
  const hypSq = ab * ab + ac * ac;
  const hypRounded = Math.round(Math.sqrt(hypSq) * 10) / 10;
  return {
    id: nextId(`exp_${level.toLowerCase()}_pyth_dec`),
    level,
    category: 'brevet_maths',
    type: 'numeric_input',
    competenceCode: level === '4EME' ? 'C4-4E-MA-PYTH' : 'C4-3E-MA-GEOM',
    prompt: `Problème à 2 étapes : dans le triangle ABC rectangle en A, AB = ${ab} cm et AC = ${ac} cm. Calcule la longueur de l’hypoténuse [BC], arrondie au dixième près.`,
    geometryPayload: {
      shapeType: 'pythagore_triangle',
      labels: {
        top: 'B',
        right: 'A',
        bottomRight: 'C',
        adj1: `${ab} cm`,
        adj2: `${ac} cm`,
        hyp: 'BC ≈ ?',
      },
      caption: 'Triangle ABC rectangle en A (arrondi au dixième)',
    },
    correctAnswer: formatFrNumber(hypRounded),
    numericUnit: 'cm',
    allowDecimal: true,
    allowNegative: false,
    difficultyTier: 'expert',
    ruleTitle: `Théorème de Pythagore avec arrondi au dixième (${level} Expert)`,
    explanation: `Étape 1 : BC² = ${ab}² + ${ac}² = ${ab * ab} + ${ac * ac} = ${hypSq}. Étape 2 : BC = √${hypSq} ≈ ${formatFrNumber(hypRounded)} cm (arrondi au dixième).`,
    foxTip: `Calcule d’abord la somme des carrés (${ab}² + ${ac}²), puis estime la racine carrée au dixième près !`,
    isProcedural: true,
  };
}


// ============================================================================
// 5. GÉNÉRATEURS LANGUES VIVANTES COLLÈGE — ANGLAIS (6ÈME–3ÈME) & ESPAGNOL (5ÈME–3ÈME)
// ============================================================================

function shuffleNotIdentical(tokens: string[]): string[] {
  if (tokens.length <= 1) return [...tokens];
  for (let attempt = 0; attempt < 8; attempt++) {
    const mixed = shuffle(tokens);
    const same = mixed.every((t, idx) => t === tokens[idx]);
    if (!same) return mixed;
  }
  return [...tokens.slice(1), tokens[0]];
}

interface EnglishIrregularVerb {
  base: string;
  preterit: string;
  participle: string;
  fr: string;
  /** true = socle prioritaire 6ème/5ème, false = approfondissement 4ème/3ème */
  core: boolean;
  traps: string[];
}

const ENGLISH_IRREGULAR_VERBS: EnglishIrregularVerb[] = [
  { base: 'be', preterit: 'was / were', participle: 'been', fr: 'être', core: true, traps: ['beed', 'being', 'is'] },
  { base: 'have', preterit: 'had', participle: 'had', fr: 'avoir', core: true, traps: ['haved', 'has', 'having'] },
  { base: 'do', preterit: 'did', participle: 'done', fr: 'faire', core: true, traps: ['doed', 'does', 'doing'] },
  { base: 'go', preterit: 'went', participle: 'gone', fr: 'aller', core: true, traps: ['goed', 'goes', 'goned'] },
  { base: 'see', preterit: 'saw', participle: 'seen', fr: 'voir', core: true, traps: ['seed', 'sawn', 'sees'] },
  { base: 'eat', preterit: 'ate', participle: 'eaten', fr: 'manger', core: true, traps: ['eated', 'aten', 'eats'] },
  { base: 'drink', preterit: 'drank', participle: 'drunk', fr: 'boire', core: true, traps: ['drinked', 'drunken', 'drinks'] },
  { base: 'take', preterit: 'took', participle: 'taken', fr: 'prendre', core: true, traps: ['taked', 'tooken', 'takes'] },
  { base: 'give', preterit: 'gave', participle: 'given', fr: 'donner', core: true, traps: ['gived', 'gaven', 'gives'] },
  { base: 'make', preterit: 'made', participle: 'made', fr: 'fabriquer / faire', core: true, traps: ['maked', 'maden', 'makes'] },
  { base: 'come', preterit: 'came', participle: 'come', fr: 'venir', core: true, traps: ['comed', 'camen', 'comes'] },
  { base: 'get', preterit: 'got', participle: 'got', fr: 'obtenir', core: true, traps: ['getted', 'gotten', 'gets'] },
  { base: 'say', preterit: 'said', participle: 'said', fr: 'dire', core: true, traps: ['sayed', 'says', 'saiden'] },
  { base: 'buy', preterit: 'bought', participle: 'bought', fr: 'acheter', core: true, traps: ['buyed', 'brought', 'buys'] },
  { base: 'find', preterit: 'found', participle: 'found', fr: 'trouver', core: true, traps: ['finded', 'founded', 'finds'] },
  { base: 'write', preterit: 'wrote', participle: 'written', fr: 'écrire', core: true, traps: ['writed', 'wroten', 'writes'] },
  { base: 'read', preterit: 'read', participle: 'read', fr: 'lire', core: true, traps: ['readed', 'red', 'reads'] },
  { base: 'run', preterit: 'ran', participle: 'run', fr: 'courir', core: true, traps: ['runned', 'ranned', 'runs'] },
  { base: 'speak', preterit: 'spoke', participle: 'spoken', fr: 'parler', core: true, traps: ['speaked', 'spoked', 'speaks'] },
  { base: 'know', preterit: 'knew', participle: 'known', fr: 'savoir / connaître', core: false, traps: ['knowed', 'knewed', 'knows'] },
  { base: 'think', preterit: 'thought', participle: 'thought', fr: 'penser', core: false, traps: ['thinked', 'thank', 'thinks'] },
  { base: 'tell', preterit: 'told', participle: 'told', fr: 'raconter', core: false, traps: ['telled', 'tolded', 'tells'] },
  { base: 'break', preterit: 'broke', participle: 'broken', fr: 'casser', core: false, traps: ['breaked', 'broked', 'breaks'] },
  { base: 'choose', preterit: 'chose', participle: 'chosen', fr: 'choisir', core: false, traps: ['choosed', 'chosed', 'chooses'] },
  { base: 'drive', preterit: 'drove', participle: 'driven', fr: 'conduire', core: false, traps: ['drived', 'droven', 'drives'] },
  { base: 'fall', preterit: 'fell', participle: 'fallen', fr: 'tomber', core: false, traps: ['falled', 'fellen', 'falls'] },
  { base: 'feel', preterit: 'felt', participle: 'felt', fr: 'ressentir', core: false, traps: ['feeled', 'fallen', 'feels'] },
  { base: 'fly', preterit: 'flew', participle: 'flown', fr: 'voler (dans les airs)', core: false, traps: ['flied', 'flewed', 'flies'] },
  { base: 'forget', preterit: 'forgot', participle: 'forgotten', fr: 'oublier', core: false, traps: ['forgetted', 'forgotted', 'forgets'] },
  { base: 'hear', preterit: 'heard', participle: 'heard', fr: 'entendre', core: false, traps: ['heared', 'harden', 'hears'] },
  { base: 'keep', preterit: 'kept', participle: 'kept', fr: 'garder', core: false, traps: ['keeped', 'kepted', 'keeps'] },
  { base: 'leave', preterit: 'left', participle: 'left', fr: 'quitter / partir', core: false, traps: ['leaved', 'lefted', 'leaves'] },
  { base: 'lose', preterit: 'lost', participle: 'lost', fr: 'perdre', core: false, traps: ['losed', 'loosed', 'loses'] },
  { base: 'meet', preterit: 'met', participle: 'met', fr: 'rencontrer', core: false, traps: ['meeted', 'metted', 'meets'] },
  { base: 'send', preterit: 'sent', participle: 'sent', fr: 'envoyer', core: false, traps: ['sended', 'sented', 'sends'] },
  { base: 'sing', preterit: 'sang', participle: 'sung', fr: 'chanter', core: false, traps: ['singed', 'sanged', 'sings'] },
  { base: 'sleep', preterit: 'slept', participle: 'slept', fr: 'dormir', core: false, traps: ['sleeped', 'slepted', 'sleeps'] },
  { base: 'swim', preterit: 'swam', participle: 'swum', fr: 'nager', core: false, traps: ['swimmed', 'swamed', 'swims'] },
  { base: 'teach', preterit: 'taught', participle: 'taught', fr: 'enseigner', core: false, traps: ['teached', 'thought', 'teaches'] },
  { base: 'understand', preterit: 'understood', participle: 'understood', fr: 'comprendre', core: false, traps: ['understanded', 'understook', 'understands'] },
  { base: 'wear', preterit: 'wore', participle: 'worn', fr: 'porter (un vêtement)', core: false, traps: ['weared', 'woren', 'wears'] },
  { base: 'win', preterit: 'won', participle: 'won', fr: 'gagner', core: false, traps: ['winned', 'woned', 'wins'] },
];

interface LanguageReorderItem {
  tokens: string[];
  translationFr: string;
  ruleTitle: string;
  explanation: string;
  foxTip: string;
  minLevel: CollegeLevel;
}

const ENGLISH_REORDER_BANK: LanguageReorderItem[] = [
  {
    tokens: ['Do', 'you', 'like', 'playing', 'football', '?'],
    translationFr: 'Aimes-tu jouer au football ?',
    ruleTitle: 'Forme interrogative au présent simple (Do + sujet + BV)',
    explanation: 'En anglais, une question au présent simple commence par l’auxiliaire Do/Does, suivi du sujet puis de la base verbale : « Do you like playing football ? ».',
    foxTip: 'Retiens la formule magique de la question en anglais : Auxiliaire (Do/Does) + Sujet + Base Verbale !',
    minLevel: '6EME',
  },
  {
    tokens: ['Does', 'she', 'live', 'in', 'London', '?'],
    translationFr: 'Habite-t-elle à Londres ?',
    ruleTitle: 'Question à la 3e personne du singulier (Does + sujet + BV)',
    explanation: 'À la 3e personne du singulier, l’auxiliaire porte le -s (Does) et le verbe reste à la base verbale (live) : « Does she live in London ? ».',
    foxTip: 'Avec Does, le -s est déjà dans l’auxiliaire : le verbe qui suit ne prend jamais de -s !',
    minLevel: '6EME',
  },
  {
    tokens: ['I', 'have', 'a', 'big', 'blue', 'bag', '.'],
    translationFr: 'J’ai un grand sac bleu.',
    ruleTitle: 'Place de l’adjectif en anglais',
    explanation: 'En anglais, les adjectifs se placent toujours AVANT le nom (taille avant couleur) et restent invariables : « I have a big blue bag . ».',
    foxTip: 'En anglais, l’adjectif passe toujours devant le nom (un « grand bleu sac ») !',
    minLevel: '6EME',
  },
  {
    tokens: ['He', 'always', 'eats', 'an', 'apple', '.'],
    translationFr: 'Il mange toujours une pomme.',
    ruleTitle: 'Place de l’adverbe de fréquence',
    explanation: 'Un adverbe de fréquence (always, often, never) se place AVANT le verbe lexical : « He always eats an apple . ».',
    foxTip: 'Place always/never juste avant le verbe d’action (mais après BE) !',
    minLevel: '6EME',
  },
  {
    tokens: ['Did', 'you', 'go', 'to', 'school', 'yesterday', '?'],
    translationFr: 'Es-tu allé(e) à l’école hier ?',
    ruleTitle: 'Forme interrogative au prétérit (Did + sujet + BV)',
    explanation: 'Pour poser une question au passé, on utilise Did + sujet + base verbale (go, jamais went) : « Did you go to school yesterday ? ».',
    foxTip: 'Did porte déjà la marque du passé : le verbe revient toujours à sa base verbale !',
    minLevel: '5EME',
  },
  {
    tokens: ['She', 'never', 'watches', 'TV', 'at', 'night', '.'],
    translationFr: 'Elle ne regarde jamais la télé le soir.',
    ruleTitle: 'Adverbe de fréquence et 3e personne du singulier',
    explanation: 'L’adverbe « never » se place avant le verbe conjugué « watches » : « She never watches TV at night . ».',
    foxTip: 'Avec « never », pas besoin d’ajouter « not » : « never » exprime déjà la négation !',
    minLevel: '5EME',
  },
  {
    tokens: ['We', 'visited', 'a', 'very', 'old', 'castle', '.'],
    translationFr: 'Nous avons visité un très vieux château.',
    ruleTitle: 'Prétérit simple et groupe nominal adjectif + nom',
    explanation: 'L’adverbe « very » précède l’adjectif « old », lui-même placé avant le nom « castle » : « We visited a very old castle . ».',
    foxTip: 'En anglais, l’ordre du groupe nominal est : article + very + adjectif + nom !',
    minLevel: '5EME',
  },
  {
    tokens: ['Have', 'you', 'ever', 'visited', 'New York', '?'],
    translationFr: 'As-tu déjà visité New York ?',
    ruleTitle: 'Present Perfect interrogatif avec « ever »',
    explanation: 'Pour demander une expérience de vie : Have/Has + sujet + ever + participe passé → « Have you ever visited New York ? ».',
    foxTip: 'Dans une question au Present Perfect, « ever » se glisse juste entre le sujet et le participe passé !',
    minLevel: '4EME',
  },
  {
    tokens: ['She', 'has', 'already', 'finished', 'her', 'homework', '.'],
    translationFr: 'Elle a déjà fini ses devoirs.',
    ruleTitle: 'Present Perfect affirmatif avec « already »',
    explanation: '« already » se place entre l’auxiliaire have/has et le participe passé : « She has already finished her homework . ».',
    foxTip: 'Glisse « already » entre l’auxiliaire et le participe passé !',
    minLevel: '4EME',
  },
  {
    tokens: ['Why', 'did', 'they', 'leave', 'so', 'early', '?'],
    translationFr: 'Pourquoi sont-ils partis si tôt ?',
    ruleTitle: 'Question en Wh- au prétérit (Wh- + did + sujet + BV)',
    explanation: 'Mot interrogatif (Why) + did + sujet (they) + base verbale (leave) : « Why did they leave so early ? ».',
    foxTip: 'Même avec Why/What/Where, garde toujours l’ordre : Mot interrogatif + did + sujet + base verbale !',
    minLevel: '4EME',
  },
  {
    tokens: ['He', 'has', 'lived', 'here', 'for', 'three', 'years', '.'],
    translationFr: 'Il habite ici depuis trois ans.',
    ruleTitle: 'Durée avec Present Perfect + for',
    explanation: 'Pour une action commencée dans le passé qui dure encore, on emploie le Present Perfect + for devant une durée : « He has lived here for three years . ».',
    foxTip: 'Devant une durée chiffrée (three years), utilise toujours « for » (et « since » devant une date) !',
    minLevel: '4EME',
  },
];

function getEnglishIrregularVerbHint(verb: EnglishIrregularVerb, askParticiple: boolean): string {
  if (verb.base === verb.preterit && verb.preterit === verb.participle) {
    return 'Famille des verbes invariables : les 3 formes s’écrivent exactement de la même manière !';
  }
  if (/(ought|aught)$/.test(verb.preterit)) {
    return 'Famille en -ought / -aught : la terminaison contient le groupe muet « ght » (même forme au prétérit et au participe passé) !';
  }
  if (
    verb.base.includes('i') &&
    verb.preterit.includes('a') &&
    verb.participle.includes('u') &&
    verb.preterit !== verb.participle
  ) {
    return 'Famille à changement de voyelle (i → a → u) : la voyelle change au prétérit puis encore au participe passé !';
  }
  if (askParticiple && verb.participle.endsWith('en')) {
    return 'Indice de famille : le participe passé (3e colonne) de ce verbe se termine par « -en » !';
  }
  if (verb.preterit === verb.participle) {
    return 'Indice de famille : ce verbe a la même forme au prétérit (2e colonne) et au participe passé (3e colonne) !';
  }
  if (verb.base === verb.participle) {
    return 'Famille en boucle : la 1re et la 3e colonne sont identiques, seule la 2e colonne change de voyelle !';
  }
  if (verb.preterit.endsWith('ew') && verb.participle.endsWith('n')) {
    return 'Famille en -ew / -own (ou -awn) : le prétérit finit par -ew et le participe passé par -n !';
  }
  return 'Verbe irrégulier très fréquent : sa forme passée ne se construit pas avec la terminaison régulière -ed !';
}

export function generateCollegeEnglishProceduralQuestion(level: CollegeLevel): Question {
  const competenceCode =
    level === '6EME'
      ? 'C3-6E-LV-ANG'
      : level === '5EME'
      ? 'C4-5E-LV-ANG'
      : level === '4EME'
      ? 'C4-4E-LV-ANG'
      : 'C4-3E-LV-ANG';

  // ~35 % de production active en remise en ordre de phrase (`reorder_sentence`)
  if (Math.random() < 0.36) {
    const lvlOrder: Record<CollegeLevel, number> = { '6EME': 0, '5EME': 1, '4EME': 2, '3EME': 3 };
    const eligible = ENGLISH_REORDER_BANK.filter(
      (item) => lvlOrder[item.minLevel] <= lvlOrder[level]
    );
    const chosen = pickOne(eligible);
    return {
      id: nextId(`en_order_${level.toLowerCase()}`),
      level,
      category: 'brevet_anglais',
      type: 'reorder_sentence',
      competenceCode,
      prompt: `Anglais (${LEVEL_SHORT_LABEL[level]}) — Remets les mots dans le bon ordre pour dire : « ${chosen.translationFr} »`,
      options: shuffleNotIdentical(chosen.tokens),
      correctAnswer: chosen.tokens,
      ruleTitle: chosen.ruleTitle,
      explanation: chosen.explanation,
      foxTip: chosen.foxTip,
      isProcedural: true,
    };
  }

  // Sinon : verbes irréguliers et temps usuels calibrés au niveau CECRL
  const verbPool =
    level === '6EME' || level === '5EME'
      ? ENGLISH_IRREGULAR_VERBS.filter((v) => v.core)
      : ENGLISH_IRREGULAR_VERBS;
  const verb = pickOne(verbPool);

  // En 6ème : 45 % présent simple 3e personne / auxiliaires, 55 % découverte prétérit de base
  if (level === '6EME' && Math.random() < 0.45) {
    const presentItems = [
      {
        sentence: 'Every morning, she ... to school by bus.',
        infinitive: 'go',
        correct: 'goes',
        wrongs: ['go', 'gos', 'going'],
        tip: 'À la 3e personne du singulier (he/she/it), les verbes terminés par -o prennent la terminaison -es !',
      },
      {
        sentence: 'My brother ... a red bicycle.',
        infinitive: 'have',
        correct: 'has',
        wrongs: ['have', 'haves', 'having'],
        tip: 'Attention : à la 3e personne du singulier (he/she/it), ce verbe est irrégulier et ne prend pas simplement -s après sa base !',
      },
      {
        sentence: 'He ... his homework after dinner.',
        infinitive: 'do',
        correct: 'does',
        wrongs: ['do', 'dos', 'doing'],
        tip: 'À la 3e personne du singulier (he/she/it), les verbes terminés par -o prennent la terminaison -es !',
      },
      {
        sentence: 'Look! The students ... in the library.',
        infinitive: 'be',
        correct: 'are',
        wrongs: ['is', 'am', 'be'],
        tip: 'Repère si le sujet est singulier ou pluriel (= they) pour choisir la bonne forme de BE au présent !',
      },
      {
        sentence: 'She always ... a book before sleeping.',
        infinitive: 'read',
        correct: 'reads',
        wrongs: ['read', 'reading', 'reades'],
        tip: 'Au présent simple avec he/she/it, n’oublie jamais le -s final au verbe !',
      },
    ];
    const item = pickOne(presentItems);
    return {
      id: nextId('en_6e_pres'),
      level: '6EME',
      category: 'brevet_anglais',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Anglais 6ème (Présent simple) — Complète avec le verbe « ${item.infinitive} » : « ${item.sentence} »`,
      options: buildOptions(item.correct, item.wrongs),
      correctAnswer: item.correct,
      ruleTitle: 'Présent simple en anglais (CECRL A1+)',
      explanation: `Dans la phrase « ${item.sentence.replace('...', item.correct)} », la forme attendue du verbe « ${item.infinitive} » est « ${item.correct} ».`,
      foxTip: item.tip,
      isProcedural: true,
    };
  }

  // En 4ème / 3ème : alterner prétérit simple et participe passé (Present Perfect)
  const askParticiple =
    (level === '4EME' || level === '3EME') && Math.random() > 0.48;

  if (askParticiple) {
    const correct = verb.participle;
    const distractors = [
      verb.preterit !== correct ? verb.preterit : `${verb.base}ed`,
      ...verb.traps,
      `${verb.base}ing`,
    ];
    return {
      id: nextId(`en_pp_${level.toLowerCase()}`),
      level,
      category: 'brevet_anglais',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Verbes irréguliers (${LEVEL_SHORT_LABEL[level]}) : quel est le participe passé (3e colonne, utilisé au Present Perfect) du verbe « to ${verb.base} » (${verb.fr}) ?`,
      options: buildOptions(correct, distractors),
      correctAnswer: correct,
      ruleTitle: `Verbe irrégulier anglais : to ${verb.base} (participe passé)`,
      explanation: `La série des trois formes du verbe « to ${verb.base} » (${verb.fr}) est : ${verb.base} (base) / ${verb.preterit} (prétérit) / ${verb.participle} (participe passé).`,
      foxTip: getEnglishIrregularVerbHint(verb, true),
      postAnswerMnemonic: `Mémorise les 3 colonnes en rythme : ${verb.base} – ${verb.preterit} – ${verb.participle} !`,
      isProcedural: true,
    };
  }

  // Prétérit simple (2e colonne)
  const correct = verb.preterit;
  const distractors = [
    verb.participle !== correct ? verb.participle : `${verb.base}ed`,
    ...verb.traps,
    `${verb.base}s`,
  ];
  return {
    id: nextId(`en_pret_${level.toLowerCase()}`),
    level,
    category: 'brevet_anglais',
    type: 'multiple_choice',
    competenceCode,
    prompt: `Verbes irréguliers (${LEVEL_SHORT_LABEL[level]}) : quel est le prétérit simple (2e colonne) du verbe « to ${verb.base} » (${verb.fr}) ?`,
    options: buildOptions(correct, distractors),
    correctAnswer: correct,
    ruleTitle: `Prétérit irrégulier : to ${verb.base}`,
    explanation: `Au prétérit simple (actions passées et datées), « to ${verb.base} » (${verb.fr}) devient « ${verb.preterit} » (participe passé : ${verb.participle}).`,
    foxTip: getEnglishIrregularVerbHint(verb, false),
    postAnswerMnemonic: `Retiens la triplette : ${verb.base} → ${verb.preterit} → ${verb.participle} !`,
    isProcedural: true,
  };
}

// --- ESPAGNOL LV2 (5ÈME → 3ÈME) ---

interface SpanishVerbEntry {
  infinitive: string;
  fr: string;
  group: string;
  present: [string, string, string, string, string, string];
  /** Passé composé (participio) pour 4ème/3ème */
  participio: string;
  /** Prétérit simple (indefinido) pour 4ème/3ème */
  indefinido: [string, string, string, string, string, string];
  complement: string;
}

const SPANISH_SUBJECTS: Array<{ idx: number; label: string }> = [
  { idx: 0, label: 'Yo' },
  { idx: 1, label: 'Tú' },
  { idx: 2, label: 'Él' },
  { idx: 2, label: 'Ella' },
  { idx: 3, label: 'Nosotros' },
  { idx: 4, label: 'Vosotros' },
  { idx: 5, label: 'Ellos' },
];

const HABER_PRESENT: [string, string, string, string, string, string] = [
  'he',
  'has',
  'ha',
  'hemos',
  'habéis',
  'han',
];

const SPANISH_VERBS: SpanishVerbEntry[] = [
  {
    infinitive: 'hablar',
    fr: 'parler',
    group: '1er groupe (-ar régulier)',
    present: ['hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan'],
    participio: 'hablado',
    indefinido: ['hablé', 'hablaste', 'habló', 'hablamos', 'hablasteis', 'hablaron'],
    complement: 'español en clase.',
  },
  {
    infinitive: 'estudiar',
    fr: 'étudier',
    group: '1er groupe (-ar régulier)',
    present: ['estudio', 'estudias', 'estudia', 'estudiamos', 'estudiáis', 'estudian'],
    participio: 'estudiado',
    indefinido: ['estudié', 'estudiaste', 'estudió', 'estudiamos', 'estudiasteis', 'estudiaron'],
    complement: 'para el examen.',
  },
  {
    infinitive: 'comer',
    fr: 'manger',
    group: '2e groupe (-er régulier)',
    present: ['como', 'comes', 'come', 'comemos', 'coméis', 'comen'],
    participio: 'comido',
    indefinido: ['comí', 'comiste', 'comió', 'comimos', 'comisteis', 'comieron'],
    complement: 'una paella deliciosa.',
  },
  {
    infinitive: 'vivir',
    fr: 'vivre / habiter',
    group: '3e groupe (-ir régulier)',
    present: ['vivo', 'vives', 'vive', 'vivimos', 'vivís', 'viven'],
    participio: 'vivido',
    indefinido: ['viví', 'viviste', 'vivió', 'vivimos', 'vivisteis', 'vivieron'],
    complement: 'en Sevilla.',
  },
  {
    infinitive: 'ser',
    fr: 'être (identité / origine)',
    group: 'irrégulier essentiel',
    present: ['soy', 'eres', 'es', 'somos', 'sois', 'son'],
    participio: 'sido',
    indefinido: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    complement: 'estudiante de colegio.',
  },
  {
    infinitive: 'estar',
    fr: 'être (lieu / état)',
    group: 'irrégulier essentiel',
    present: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'],
    participio: 'estado',
    indefinido: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvisteis', 'estuvieron'],
    complement: 'en la biblioteca.',
  },
  {
    infinitive: 'tener',
    fr: 'avoir / posséder',
    group: 'irrégulier essentiel',
    present: ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'],
    participio: 'tenido',
    indefinido: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron'],
    complement: 'dos hermanos.',
  },
  {
    infinitive: 'ir',
    fr: 'aller',
    group: 'irrégulier essentiel',
    present: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'],
    participio: 'ido',
    indefinido: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    complement: 'al cine con amigos.',
  },
  {
    infinitive: 'hacer',
    fr: 'faire',
    group: 'irrégulier essentiel',
    present: ['hago', 'haces', 'hace', 'hacemos', 'hacéis', 'hacen'],
    participio: 'hecho',
    indefinido: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron'],
    complement: 'los deberes por la tarde.',
  },
  {
    infinitive: 'escribir',
    fr: 'écrire',
    group: '3e groupe (-ir, participe irrégulier)',
    present: ['escribo', 'escribes', 'escribe', 'escribimos', 'escribís', 'escriben'],
    participio: 'escrito',
    indefinido: ['escribí', 'escribiste', 'escribió', 'escribimos', 'escribisteis', 'escribieron'],
    complement: 'una carta a mi amigo.',
  },
];

const SPANISH_REORDER_BANK: LanguageReorderItem[] = [
  {
    tokens: ['Me', 'gusta', 'mucho', 'la', 'música', 'española', '.'],
    translationFr: 'J’aime beaucoup la musique espagnole.',
    ruleTitle: 'Structure affective avec « gustar » (5ème)',
    explanation: 'Avec « gustar », on utilise un pronom indirect (Me) + gusta (au singulier car « la música » est singulier) : « Me gusta mucho la música española . ».',
    foxTip: '« Gustar » s’accorde avec ce que l’on aime : singulier → gusta, pluriel → gustan !',
    minLevel: '5EME',
  },
  {
    tokens: ['No', 'tengo', 'hermanos', 'en', 'mi', 'familia', '.'],
    translationFr: 'Je n’ai pas de frères et sœurs dans ma famille.',
    ruleTitle: 'La négation simple en espagnol (No + verbe)',
    explanation: 'En espagnol, la négation se forme simplement en plaçant « No » juste devant le verbe conjugué : « No tengo hermanos en mi familia . ».',
    foxTip: 'En espagnol, il n’y a pas de « pas » : place seulement « No » devant le verbe !',
    minLevel: '5EME',
  },
  {
    tokens: ['A', 'María', 'le', 'gustan', 'los', 'gatos', '.'],
    translationFr: 'María aime les chats.',
    ruleTitle: 'Accord de « gustar » au pluriel (gustan)',
    explanation: 'Comme « los gatos » est au pluriel, « gustar » prend la forme plurielle « gustan » : « A María le gustan los gatos . ».',
    foxTip: 'Regarde le nom qui suit le verbe : s’il est au pluriel, accorde le verbe au pluriel (-n) !',
    minLevel: '5EME',
  },
  {
    tokens: ['Mi', 'amigo', 'vive', 'en', 'Madrid', '.'],
    translationFr: 'Mon ami habite à Madrid.',
    ruleTitle: 'Présent de l’indicatif et préposition de lieu « en »',
    explanation: 'Pour situer un lieu où l’on habite (sans mouvement), on utilise toujours « en » : « Mi amigo vive en Madrid . ».',
    foxTip: 'En espagnol, on dit « vivir en » (et « ir a » quand il y a un déplacement) !',
    minLevel: '5EME',
  },
  {
    tokens: ['Ayer', 'fui', 'al', 'cine', 'con', 'mis', 'amigos', '.'],
    translationFr: 'Hier je suis allé(e) au cinéma avec mes amis.',
    ruleTitle: 'Prétérit simple (indefinido) avec « ayer »',
    explanation: 'Avec un repère passé daté comme « Ayer » (hier), on emploie le prétérit simple : « fui » (verbe ir) → « Ayer fui al cine con mis amigos . ».',
    foxTip: '« al » est la contraction obligatoire de « a + el » devant un nom masculin singulier !',
    minLevel: '4EME',
  },
  {
    tokens: ['Tienes', 'que', 'estudiar', 'para', 'el', 'examen', '.'],
    translationFr: 'Tu dois étudier pour l’examen.',
    ruleTitle: 'L’obligation personnelle : tener que + infinitif',
    explanation: 'Pour exprimer l’obligation personnelle (« devoir »), on utilise « tener que » suivi de l’infinitif : « Tienes que estudiar para el examen . ».',
    foxTip: 'Obligation personnelle = tener que + infinitif ; obligation impersonnelle (« il faut ») = hay que + infinitif !',
    minLevel: '4EME',
  },
  {
    tokens: ['No', 'he', 'terminado', 'todavía', 'mis', 'deberes', '.'],
    translationFr: 'Je n’ai pas encore fini mes devoirs.',
    ruleTitle: 'Passé composé espagnol (haber + participio)',
    explanation: 'En espagnol, le passé composé se forme toujours avec l’auxiliaire « haber » (he/has/ha…) + participe passé invariable : « No he terminado todavía mis deberes . ».',
    foxTip: 'En espagnol, on ne sépare jamais l’auxiliaire « haber » et le participe passé !',
    minLevel: '4EME',
  },
  {
    tokens: ['El', 'verano', 'pasado', 'visitamos', 'Barcelona', '.'],
    translationFr: 'L’été dernier, nous avons visité Barcelone.',
    ruleTitle: 'Prétérit simple (nosotros) et repère temporel passé',
    explanation: 'Pour un événement terminé (« El verano pasado »), on emploie le prétérit simple : « El verano pasado visitamos Barcelona . ».',
    foxTip: 'En espagnol, l’adjectif de temps se place généralement après le nom !',
    minLevel: '4EME',
  },
];

export function generateCollegeSpanishProceduralQuestion(
  level: '5EME' | '4EME' | '3EME'
): Question {
  const competenceCode =
    level === '5EME'
      ? 'C4-5E-LV-ESP'
      : level === '4EME'
      ? 'C4-4E-LV-ESP'
      : 'C4-3E-LV-ESP';

  // ~35 % de production active en remise en ordre de phrase (`reorder_sentence`)
  if (Math.random() < 0.36) {
    const lvlOrder: Record<'5EME' | '4EME' | '3EME', number> = { '5EME': 0, '4EME': 1, '3EME': 2 };
    const eligible = SPANISH_REORDER_BANK.filter(
      (item) => item.minLevel !== '6EME' && lvlOrder[item.minLevel as '5EME' | '4EME' | '3EME'] <= lvlOrder[level]
    );
    const chosen = pickOne(eligible);
    return {
      id: nextId(`es_order_${level.toLowerCase()}`),
      level,
      category: 'brevet_espagnol',
      type: 'reorder_sentence',
      competenceCode,
      prompt: `Espagnol (${LEVEL_SHORT_LABEL[level]}) — Remets les mots dans le bon ordre pour dire : « ${chosen.translationFr} »`,
      options: shuffleNotIdentical(chosen.tokens),
      correctAnswer: chosen.tokens,
      ruleTitle: chosen.ruleTitle,
      explanation: chosen.explanation,
      foxTip: chosen.foxTip,
      isProcedural: true,
    };
  }

  const verb = pickOne(SPANISH_VERBS);
  const subj = pickOne(SPANISH_SUBJECTS);

  // En 5ème : présent uniquement ; en 4ème/3ème : présent, passé composé ou prétérit simple
  const tense: 'present' | 'passe_compose' | 'indefinido' =
    level === '5EME'
      ? 'present'
      : pickOne(['present', 'passe_compose', 'indefinido']);

  if (tense === 'present') {
    const correct = verb.present[subj.idx];
    const distractors = verb.present.filter((f) => f !== correct);
    return {
      id: nextId(`es_pres_${level.toLowerCase()}`),
      level,
      category: 'brevet_espagnol',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Espagnol (${LEVEL_SHORT_LABEL[level]}) — Conjugue « ${verb.infinitive} » (${verb.fr}) au présent : « ${subj.label} ... ${verb.complement} »`,
      options: buildOptions(correct, shuffle(distractors)),
      correctAnswer: correct,
      ruleTitle: `Présent de l’indicatif espagnol — ${verb.infinitive} (${verb.group})`,
      explanation: `Avec le sujet « ${subj.label} », le verbe « ${verb.infinitive} » au présent de l’indicatif donne « ${correct} ».`,
      foxTip: `Repère bien le sujet « ${subj.label} » et la terminaison de « ${verb.infinitive} » !`,
      isProcedural: true,
    };
  }

  if (tense === 'passe_compose') {
    const aux = HABER_PRESENT[subj.idx];
    const correct = `${aux} ${verb.participio}`;
    const wrongParticiple = verb.infinitive.endsWith('ar')
      ? `${verb.infinitive.slice(0, -2)}ido`
      : `${verb.infinitive.slice(0, -2)}ado`;
    const otherAux = HABER_PRESENT[(subj.idx + 1) % 6];
    const distractors = [
      `${otherAux} ${verb.participio}`,
      `${aux} ${wrongParticiple}`,
      `${verb.present[subj.idx]} ${verb.participio}`,
    ];
    return {
      id: nextId(`es_pc_${level.toLowerCase()}`),
      level,
      category: 'brevet_espagnol',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Espagnol (${LEVEL_SHORT_LABEL[level]}) — Conjugue « ${verb.infinitive} » (${verb.fr}) au passé composé (pretérito perfecto) : « Hoy, ${subj.label.toLowerCase()} ... ${verb.complement} »`,
      options: buildOptions(correct, distractors),
      correctAnswer: correct,
      ruleTitle: `Passé composé espagnol : haber + participio (${verb.infinitive} → ${verb.participio})`,
      explanation: `Au passé composé, on utilise toujours l’auxiliaire « haber » (${aux} avec ${subj.label}) suivi du participe passé invariable « ${verb.participio} » : « ${correct} ».`,
      foxTip: 'En espagnol, l’auxiliaire du passé composé est TOUJOURS « haber » conjugué au présent, suivi du participe passé invariable !',
      isProcedural: true,
    };
  }

  // Prétérit simple (pretérito indefinido)
  const correct = verb.indefinido[subj.idx];
  const distractors = [
    ...verb.indefinido.filter((f) => f !== correct).slice(0, 2),
    verb.present[subj.idx],
  ];
  return {
    id: nextId(`es_indef_${level.toLowerCase()}`),
    level,
    category: 'brevet_espagnol',
    type: 'multiple_choice',
    competenceCode,
    prompt: `Espagnol (${LEVEL_SHORT_LABEL[level]}) — Conjugue « ${verb.infinitive} » (${verb.fr}) au prétérit simple (indefinido) : « Ayer, ${subj.label.toLowerCase()} ... ${verb.complement} »`,
    options: buildOptions(correct, distractors),
    correctAnswer: correct,
    ruleTitle: `Prétérit simple (indefinido) — ${verb.infinitive} (${LEVEL_SHORT_LABEL[level]})`,
    explanation: `Avec un repère passé daté (« Ayer »), « ${verb.infinitive} » conjugué avec « ${subj.label} » au prétérit simple s’écrit « ${correct} ».`,
    foxTip: 'Attention aux accents écrits au prétérit simple (1re et 3e personnes du singulier) : ils distinguent le passé du présent !',
    isProcedural: true,
  };
}
