import {
  CollegeLevel,
  Level,
  PrimaryLevel,
  Question,
  QuestionCategory,
  isCollegeLevel,
} from '../types';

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
      return {
        id: nextId('ce1_num'),
        level,
        category: 'maths_calcul_mental',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Quel nombre correspond à ${c} centaines, ${d} dizaines et ${u} unités ?`,
        options: buildOptions(String(val), [
          String(c * 100 + u * 10 + d),
          String(d * 100 + c * 10 + u),
          String(val + 10),
        ]),
        correctAnswer: String(val),
        ruleTitle: 'Numération décimale jusqu’à 1 000 (CE1)',
        explanation: `${c} centaines (${c * 100}) + ${d} dizaines (${d * 10}) + ${u} unités = ${val}.`,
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
      return {
        id: nextId('ce2_num'),
        level,
        category: 'maths_calcul_mental',
        type: 'multiple_choice',
        competenceCode,
        prompt: `Quel nombre s’écrit avec ${m} milliers, ${c} centaines, ${d} dizaines et ${u} unités ?`,
        options: buildOptions(String(val), [
          String(m * 1000 + d * 100 + c * 10 + u),
          String(m * 100 + c * 10 + d),
          String(val + 100),
        ]),
        correctAnswer: String(val),
        ruleTitle: 'Numération jusqu’à 10 000 (Attendus fin de CE2)',
        explanation: `${m} × 1 000 + ${c} × 100 + ${d} × 10 + ${u} = ${val}.`,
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
      foxTip: `Repère par combien la quantité est multipliée (× ${mult}), et multiplie le prix par le même nombre !`,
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
    const fmtFr = (n: number) => String(n).replace('.', ',');
    const correct = fmtFr(res);
    return {
      id: nextId('cm2_dec10'),
      level,
      category: 'maths_calcul_mental',
      type: 'multiple_choice',
      competenceCode,
      prompt: `Calcule mentalement : ${fmtFr(val)} ${isMult ? '×' : '÷'} ${factor}`,
      options: buildOptions(correct, [
        fmtFr(Math.round((isMult ? val / factor : val * factor) * 1000) / 1000),
        fmtFr(Math.round(val * (factor === 10 ? 100 : 10) * 1000) / 1000),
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

export function generateCollegeMathsProceduralQuestion(level: CollegeLevel): Question {
  if (level === '6EME') {
    const kind = randInt(1, 4);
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
    const kind = randInt(1, 4);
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
    const kind = randInt(1, 4);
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

  // 3EME : Thalès avec figure SVG, Équation produit nul, Identité remarquable a² - b²
  const kind = randInt(1, 3);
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
    const fmt = (x: number) => String(x).replace('.', ',');
    return {
      id: nextId('dnb_nrj'),
      level: '3EME',
      category: 'brevet_sciences',
      type: 'multiple_choice',
      competenceCode: 'C4-3E-SC-DNB',
      prompt: `Physique-Chimie DNB : un radiateur de puissance P = ${powerW} W fonctionne pendant t = ${hours} h. Quelle énergie électrique E consomme-t-il en kWh ?`,
      options: buildOptions(`${fmt(kwh)} kWh`, [
        `${powerW * hours} kWh`,
        `${fmt(powerW / 1000 + hours)} kWh`,
        `${fmt(Math.round((powerW / 1000 / hours) * 100) / 100)} kWh`,
      ]),
      correctAnswer: `${fmt(kwh)} kWh`,
      ruleTitle: 'Physique-Chimie — Énergie électrique E = P × t (DNB)',
      explanation: `On convertit d’abord la puissance en kilowatts : P = ${powerW} W = ${fmt(powerW / 1000)} kW. Puis E = P × t = ${fmt(powerW / 1000)} kW × ${hours} h = ${fmt(kwh)} kWh.`,
      foxTip: 'Pour obtenir des kWh, convertis TOUJOURS les Watts en kilowatts (÷ 1 000) avant de multiplier par les heures !',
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
