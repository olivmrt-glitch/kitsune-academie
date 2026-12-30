/**
 * Outil d'audit pédagogique et structurel automatique — Kitsune Académie (CE1 → 3ème • DNB)
 * Exécution : npm run audit:curriculum
 *
 * Vérifie sans dépendance externe (via le compilateur TypeScript local) :
 * 1. L'intégrité de 100 % des questions statiques (IDs uniques, QCM valides, distracteurs distincts, payloads interactifs).
 * 2. L'absence totale de hors-programme (cohérence niveau <-> catégorie <-> code compétence Éduscol/BO/CECRL/MathALÉA/Dubois-Buyse).
 * 3. Le garde-fou de confidentialité (aucune mention de prénom personnel supprimé).
 * 4. La couverture complète des 8 niveaux scolaires (CE1, CE2, CM1, CM2, 6EME, 5EME, 4EME, 3EME).
 * 5. Le stress-test dynamique de 240 tirages des générateurs procéduraux et du constructeur de séries (20q + Brevet Blanc 40q).
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const nodeRequire = createRequire(import.meta.url);
const ts = nodeRequire('typescript');

// Polyfill minimal localStorage pour tester spacedRepetition.ts en Node.js
if (typeof globalThis.localStorage === 'undefined') {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
    clear: () => mem.clear(),
    key: (i) => Array.from(mem.keys())[i] ?? null,
    get length() {
      return mem.size;
    },
  };
}

const moduleCache = new Map();

function resolveTsPath(baseDir, request) {
  if (!request.startsWith('.')) {
    return null;
  }
  const candidateBase = path.resolve(baseDir, request);
  const candidates = [
    candidateBase,
    `${candidateBase}.ts`,
    `${candidateBase}.tsx`,
    path.join(candidateBase, 'index.ts'),
    path.join(candidateBase, 'index.tsx'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) {
      return c;
    }
  }
  throw new Error(`Impossible de résoudre l'import TypeScript '${request}' depuis '${baseDir}'`);
}

function loadTsModule(absFilePath) {
  const normalized = path.normalize(absFilePath);
  if (moduleCache.has(normalized)) {
    return moduleCache.get(normalized).exports;
  }

  const source = fs.readFileSync(normalized, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: normalized,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  moduleCache.set(normalized, mod);

  const dirname = path.dirname(normalized);
  const customRequire = (req) => {
    const tsTarget = resolveTsPath(dirname, req);
    if (tsTarget) {
      return loadTsModule(tsTarget);
    }
    return nodeRequire(req);
  };

  const wrapper = vm.runInThisContext(
    `(function (exports, require, module, __filename, __dirname) {\n${transpiled.outputText}\n})`,
    { filename: normalized }
  );
  wrapper(mod.exports, customRequire, mod, normalized, dirname);
  return mod.exports;
}

// Chargement des modules métiers
const typesMod = loadTsModule(path.join(projectRoot, 'src/types/index.ts'));
const refMod = loadTsModule(path.join(projectRoot, 'src/data/curriculumReferentiel.ts'));
const bankMod = loadTsModule(path.join(projectRoot, 'src/data/questionsBank.ts'));
const procMod = loadTsModule(path.join(projectRoot, 'src/utils/proceduralGenerators.ts'));
const srMod = loadTsModule(path.join(projectRoot, 'src/utils/spacedRepetition.ts'));
const cm1SheetsMod = loadTsModule(path.join(projectRoot, 'src/data/cm1LessonSheets.ts'));
const lessonSheetResolverMod = loadTsModule(path.join(projectRoot, 'src/utils/lessonSheetResolver.ts'));
const hintSanitizerMod = loadTsModule(path.join(projectRoot, 'src/utils/hintSanitizer.ts'));
const weeklyWordsMod = loadTsModule(path.join(projectRoot, 'src/utils/weeklyWords.ts'));
const multWorkshopMod = loadTsModule(path.join(projectRoot, 'src/utils/multiplicationWorkshop.ts'));

const { ALL_LEVELS, PRIMARY_LEVELS, isCollegeLevel } = typesMod;
const {
  CURRICULUM_COMPETENCES,
  COMPETENCE_BY_CODE,
  LEVEL_CURRICULUM_META,
  resolveQuestionCompetence,
} = refMod;
const { ALL_QUESTIONS } = bankMod;
const { generateProceduralQuestion, generateProceduralForCompetence, generateProceduralForNotion } = procMod;
const { buildQuestionSeries, buildBrevetBlancSeries } = srMod;
const {
  CM1_LESSON_SHEETS,
  CM1_SHEET_BY_ID,
  resolveCm1LessonSheet,
  buildCm1FlashQuizForSheet,
} = cm1SheetsMod;
const {
  findLessonSheetForQuestion,
  getLessonSheetsForLevel,
  buildFlashQuizForLessonSheet,
  SHEET_BY_NOTION_ID,
  getMiniCheckVariant,
} = lessonSheetResolverMod;
const { detectFoxTipSpoiler } = hintSanitizerMod;
const { buildWeeklyWordsSeries } = weeklyWordsMod;
const { generateVariedMultiplicationQuestion } = multWorkshopMod;

const errors = [];
const warnings = [];
const staticSpoilerWarnings = [];
let dictationCheckedCount = 0;
let proceduralSpoilerCheckedCount = 0;

function validateSingleQuestion(q, sourceLabel, seenIds) {
  const ctx = `[${sourceLabel} • id=${q?.id || 'SANS_ID'} • lvl=${q?.level}]`;

  if (!q || typeof q !== 'object') {
    errors.push(`${ctx} Question invalide ou nulle.`);
    return;
  }
  if (!q.id || typeof q.id !== 'string') {
    errors.push(`${ctx} Identifiant 'id' manquant.`);
  } else if (seenIds) {
    if (seenIds.has(q.id)) {
      errors.push(`${ctx} Identifiant dupliqué '${q.id}'.`);
    }
    seenIds.add(q.id);
  }

  if (!ALL_LEVELS.includes(q.level)) {
    errors.push(`${ctx} Niveau scolaire inconnu '${q.level}'.`);
    return;
  }

  const levelMeta = LEVEL_CURRICULUM_META[q.level];
  if (!levelMeta.activeCategories.includes(q.category)) {
    errors.push(
      `${ctx} Catégorie '${q.category}' hors-programme pour le niveau '${q.level}' (catégories autorisées: ${levelMeta.activeCategories.join(', ')}).`
    );
  }

  if (!q.prompt || typeof q.prompt !== 'string' || q.prompt.trim().length < 5) {
    errors.push(`${ctx} Énoncé 'prompt' vide ou trop court.`);
  }
  if (!q.explanation || typeof q.explanation !== 'string' || q.explanation.trim().length < 8) {
    errors.push(`${ctx} Explication pédagogique 'explanation' manquante ou trop courte.`);
  }

  // Garde-fou confidentialité
  const fullTextBlob = JSON.stringify({
    p: q.prompt,
    e: q.explanation,
    f: q.foxTip,
    m: q.postAnswerMnemonic,
    o: q.options,
    t: q.textToSpeak,
  });
  if (/charly/i.test(fullTextBlob)) {
    errors.push(`${ctx} Mention interdite détectée dans le contenu de la question.`);
  }

  // Verrou Lot 2A (3) : aucune horloge interactive ne doit être classée en savoirs_generaux
  if (q.type === 'interactive_clock' && q.category === 'savoirs_generaux') {
    errors.push(
      `${ctx} Une question de type 'interactive_clock' ne doit jamais être classée en 'savoirs_generaux' (attendu: 'maths_heure').`
    );
  }

  // Vérification spécifique par type d'exercice
  if (q.type === 'multiple_choice' || q.type === 'geometry_identification') {
    if (!Array.isArray(q.options) || q.options.length < 2) {
      errors.push(`${ctx} QCM sans tableau 'options' valide.`);
    } else {
      const trimmedOpts = q.options.map((o) => String(o));
      const uniqueOpts = new Set(trimmedOpts);
      if (uniqueOpts.size !== trimmedOpts.length) {
        errors.push(`${ctx} Options dupliquées dans le QCM : ${JSON.stringify(q.options)}`);
      }
      if (!q.options.includes(q.correctAnswer)) {
        errors.push(
          `${ctx} 'correctAnswer' (${JSON.stringify(q.correctAnswer)}) absent de 'options' (${JSON.stringify(q.options)}).`
        );
      }
    }
  } else if (q.type === 'reorder_sentence') {
    if (!Array.isArray(q.options) || !Array.isArray(q.correctAnswer)) {
      errors.push(`${ctx} 'reorder_sentence' requiert 'options' et 'correctAnswer' en tableaux.`);
    } else if (q.options.length !== q.correctAnswer.length) {
      errors.push(
        `${ctx} 'reorder_sentence' : nombre de mots différent entre options (${q.options.length}) et correctAnswer (${q.correctAnswer.length}).`
      );
    } else {
      const s1 = [...q.options].sort().join('||');
      const s2 = [...q.correctAnswer].sort().join('||');
      if (s1 !== s2) {
        errors.push(
          `${ctx} 'reorder_sentence' : les jetons de 'options' ne correspondent pas exactement à ceux de 'correctAnswer'.`
        );
      }
    }
  } else if (q.type === 'clic_mots_grammaire') {
    if (!Array.isArray(q.grammarWords) || q.grammarWords.length < 2) {
      errors.push(`${ctx} 'clic_mots_grammaire' sans 'grammarWords'.`);
    }
  } else if (q.type === 'interactive_timeline') {
    if (!q.timelinePayload || !Array.isArray(q.timelinePayload.periods) || !Array.isArray(q.timelinePayload.events)) {
      errors.push(`${ctx} 'interactive_timeline' sans 'timelinePayload' valide.`);
    }
  } else if (q.type === 'europe_map') {
    if (!q.europeMapPayload) {
      errors.push(`${ctx} 'europe_map' sans 'europeMapPayload'.`);
    }
  } else if (q.type === 'dictation_input') {
    if (!q.dictationPayload || !q.dictationPayload.targetText) {
      errors.push(`${ctx} 'dictation_input' sans 'dictationPayload.targetText'.`);
    }
  } else if (q.type === 'numeric_input') {
    const ans = q.correctAnswer;
    if (
      ans === undefined ||
      ans === null ||
      (typeof ans !== 'string' && typeof ans !== 'number') ||
      String(ans).trim().length === 0
    ) {
      errors.push(`${ctx} 'numeric_input' requiert un 'correctAnswer' non vide.`);
    }
    if (q.numericUnit !== undefined && typeof q.numericUnit !== 'string') {
      errors.push(`${ctx} 'numeric_input' : 'numericUnit' doit être une chaîne.`);
    }
  }

  // Vérification du référentiel pédagogique
  if (q.competenceCode) {
    const explicitComp = COMPETENCE_BY_CODE[q.competenceCode];
    if (!explicitComp) {
      errors.push(`${ctx} Code référentiel 'competenceCode' inconnu : '${q.competenceCode}'.`);
    } else {
      if (explicitComp.level !== q.level) {
        errors.push(
          `${ctx} Incohérence de niveau sur 'competenceCode' (${q.competenceCode} est pour ${explicitComp.level}, question en ${q.level}).`
        );
      }
      if (explicitComp.category !== q.category) {
        errors.push(
          `${ctx} Incohérence de matière sur 'competenceCode' (${q.competenceCode} -> ${explicitComp.category}, question -> ${q.category}).`
        );
      }
    }
  }

  const resolved = resolveQuestionCompetence(q);
  if (!resolved || resolved.level !== q.level) {
    errors.push(`${ctx} Impossible de rattacher la question à un attendu officiel du niveau ${q.level}.`);
  }

  // Vérification anti-spoiler stricte sur `foxTip` (bloquant à 0 tolérance sur 100 % statique + 100 % procédural)
  if (q.type === 'dictation_input' && (sourceLabel === 'BANQUE_STATIQUE' || sourceLabel.startsWith('WEEKLY_WORDS('))) {
    dictationCheckedCount++;
  }
  if (sourceLabel.startsWith('PROCEDURAL(') || sourceLabel.startsWith('WORKSHOP_MULT(')) {
    proceduralSpoilerCheckedCount++;
  }

  const spoilerCheck = detectFoxTipSpoiler(q);
  if (spoilerCheck.isSpoiler) {
    errors.push(
      `${ctx} SPOILER dans foxTip (${spoilerCheck.reason}) : « ${q.foxTip} »`
    );
  }

  // Vérification qualité minimale sur les foxTip statiques non-dictée (ni trop court < 22 car., ni formule vide)
  if (
    sourceLabel === 'BANQUE_STATIQUE' &&
    q.type !== 'dictation_input' &&
    typeof q.foxTip === 'string' &&
    q.foxTip.trim().length > 0
  ) {
    const trimmedTip = q.foxTip.trim();
    if (trimmedTip.length < 22) {
      errors.push(
        `${ctx} foxTip trop court (< 22 car., ${trimmedTip.length} car.) : « ${trimmedTip} »`
      );
    } else if (/^(relis bien( la phrase)?|r[eé]fl[eé]chis bien|concentre-toi|fais attention)[.! ]*$/i.test(trimmedTip)) {
      errors.push(
        `${ctx} foxTip passe-partout non pédagogique : « ${trimmedTip} »`
      );
    }
  }
}

console.log('=============================================================================');
console.log('  AUDIT PÉDAGOGIQUE & STRUCTUREL — KITSUNE ACADÉMIE (CE1 → 3ème • DNB)');
console.log('=============================================================================\n');

// 1. Audit de toutes les questions statiques + verrou de routage des Fiches Mémo + verrous éditoriaux Lot 3A + verrous remédiation Lot 4E-2
const REMEDIATION_DOUBLE_PREFIX_RE =
  /^(Astuce(\s+(du renard|de Kitsune|magique))?|Indice(\s+cl[eé])?|Point m[eé]thode(\s+Brevet)?|Moyen mn[eé]motechnique)\s*:/i;
const REMEDIATION_META_QCM_RE =
  /une seule proposition|l['’]option|parmi les choix|les propositions/i;
const normalizeForDupCheck = (str) =>
  String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const seenStaticIds = new Set();
let postAnswerMnemonicCount = 0;
for (const q of ALL_QUESTIONS) {
  validateSingleQuestion(q, 'BANQUE_STATIQUE', seenStaticIds);

  // Verrous Lot 4E-2 : qualité de remédiation "Règle rapide" sur 100 % des questions statiques hors-dictée (8 niveaux)
  if (q.type !== 'dictation_input') {
    const trimmedFox = typeof q.foxTip === 'string' ? q.foxTip.trim() : '';
    const trimmedMnemonic =
      typeof q.postAnswerMnemonic === 'string' ? q.postAnswerMnemonic.trim() : '';

    // 1. 0 double préfixe éditorial dans foxTip et postAnswerMnemonic
    if (trimmedFox && REMEDIATION_DOUBLE_PREFIX_RE.test(trimmedFox)) {
      errors.push(
        `[REMEDIATION_DOUBLE_PREFIX • id=${q.id} • lvl=${q.level}] Double préfixe éditorial dans foxTip : « ${trimmedFox} »`
      );
    }
    if (trimmedMnemonic && REMEDIATION_DOUBLE_PREFIX_RE.test(trimmedMnemonic)) {
      errors.push(
        `[REMEDIATION_DOUBLE_PREFIX • id=${q.id} • lvl=${q.level}] Double préfixe éditorial dans postAnswerMnemonic : « ${trimmedMnemonic} »`
      );
    }

    // 2. 0 devinette en remédiation (texte effectivement affiché)
    const displayedRemediation = trimmedMnemonic || trimmedFox;
    if (displayedRemediation.endsWith('?')) {
      errors.push(
        `[REMEDIATION_RIDDLE • id=${q.id} • lvl=${q.level}] Le texte affiché en remédiation se termine par '?' : « ${displayedRemediation} »`
      );
    }

    // 3. 0 méta-consigne QCM en remédiation
    if (REMEDIATION_META_QCM_RE.test(displayedRemediation)) {
      errors.push(
        `[REMEDIATION_META_QCM • id=${q.id} • lvl=${q.level}] Méta-consigne QCM détectée en remédiation : « ${displayedRemediation} »`
      );
    }

    // 4. Qualité postAnswerMnemonic (20..220 car., non copier-coller de explanation)
    if (q.postAnswerMnemonic !== undefined) {
      postAnswerMnemonicCount++;
      if (trimmedMnemonic.length < 20 || trimmedMnemonic.length > 220) {
        errors.push(
          `[REMEDIATION_MNEMONIC_LENGTH • id=${q.id} • lvl=${q.level}] postAnswerMnemonic hors bornes [20..220] (${trimmedMnemonic.length} car.) : « ${trimmedMnemonic} »`
        );
      }
      const normMnem = normalizeForDupCheck(trimmedMnemonic);
      const normExpl = normalizeForDupCheck(q.explanation);
      if (normMnem && normExpl && (normMnem === normExpl || normExpl.includes(normMnem))) {
        errors.push(
          `[REMEDIATION_MNEMONIC_COPY • id=${q.id} • lvl=${q.level}] postAnswerMnemonic est un copier-coller de explanation.`
        );
      }
    }
  }

  // Verrou Lot 3A (1) : ruleTitle obligatoire (>= 4 caractères) sur 100 % de la banque statique
  if (!q.ruleTitle || typeof q.ruleTitle !== 'string' || q.ruleTitle.trim().length < 4) {
    errors.push(
      `[EDITORIAL_RULE_TITLE • id=${q.id} • lvl=${q.level}] 'ruleTitle' manquant ou trop court (< 4 car.).`
    );
  }

  // Verrou Lot 3A (2) : qualité minimale d'explication (>= 25 caractères) sur 100 % de la banque statique
  if (!q.explanation || typeof q.explanation !== 'string' || q.explanation.trim().length < 25) {
    errors.push(
      `[EDITORIAL_EXPLANATION • id=${q.id} • lvl=${q.level}] Explication trop sèche (< 25 car., ${(q.explanation || '').trim().length} car.) : « ${q.explanation || ''} »`
    );
  }

  // Verrou Lot 3A (3) : anti-biais de longueur sur les QCM (correctAnswer.length > 35 => <= 2.2 * maxDistractorLength)
  if (
    q.type === 'multiple_choice' &&
    typeof q.correctAnswer === 'string' &&
    q.correctAnswer.length > 35 &&
    Array.isArray(q.options)
  ) {
    const distractors = q.options.filter((o) => o !== q.correctAnswer).map((o) => String(o));
    const maxDistractorLength = distractors.length > 0 ? Math.max(...distractors.map((d) => d.length)) : 0;
    if (maxDistractorLength === 0 || q.correctAnswer.length > 2.2 * maxDistractorLength) {
      errors.push(
        `[EDITORIAL_QCM_BIAS • id=${q.id} • lvl=${q.level}] Biais de longueur QCM : correctAnswer=${q.correctAnswer.length} car. > 2.2 × maxDistractor=${maxDistractorLength} car.`
      );
    }
  }

  // Verrou Lot 2A (1) : cohérence stricte de niveau sur le routage des Fiches Mémo
  const resolvedSheet = findLessonSheetForQuestion(q);
  if (!resolvedSheet) {
    errors.push(`[ROUTAGE_FICHE_MEMO • id=${q.id} • lvl=${q.level}] Aucune fiche résolue.`);
  } else if (
    !resolvedSheet.isAutoSynthesized &&
    Array.isArray(resolvedSheet.levels) &&
    !resolvedSheet.levels.includes(q.level)
  ) {
    errors.push(
      `[ROUTAGE_FICHE_MEMO • id=${q.id} • lvl=${q.level}] Déroutage inter-niveaux vers '${resolvedSheet.id}' (niveaux autorisés: ${resolvedSheet.levels.join(', ')}).`
    );
  }
}

// Verrou Lot 2A (2) : interdiction du re-tagging procédural sur compétences purement littéraires/stylistiques
for (const [lvl, cat, code] of [
  ['6EME', 'brevet_francais', 'C3-6E-FR-LITT'],
  ['3EME', 'brevet_francais', 'C4-3E-FR-STYL'],
]) {
  const procAttempt = generateProceduralForCompetence(lvl, cat, code);
  if (procAttempt !== null) {
    errors.push(
      `[PROCEDURAL_RETAGGING • ${lvl}/${cat}/${code}] Attendu null, obtenu une question re-tagguée '${procAttempt.id}' (${procAttempt.ruleTitle || procAttempt.prompt}).`
    );
  }
}

// 2. Audit des générateurs procéduraux sur les 8 niveaux
const PROCEDURAL_CATEGORIES_PRIMARY = [
  'maths_multiplication',
  'maths_calcul_mental',
  'maths_grandeurs_mesures',
  'maths_heure',
  'conjugaison_present_general',
  'conjugaison_imparfait',
];
const PROCEDURAL_CATEGORIES_COLLEGE_6EME = [
  'brevet_maths',
  'brevet_sciences',
  'brevet_francais',
  'brevet_anglais',
];
const PROCEDURAL_CATEGORIES_COLLEGE_CYCLE4 = [
  'brevet_maths',
  'brevet_sciences',
  'brevet_francais',
  'brevet_anglais',
  'brevet_espagnol',
];

let proceduralSamplesTested = 0;
const DIFFICULTY_TIERS = ['standard', 'challenge', 'expert'];
for (const tier of DIFFICULTY_TIERS) {
  const samplePerCat = 20;
  for (const lvl of ALL_LEVELS) {
    const cats = !isCollegeLevel(lvl)
      ? PROCEDURAL_CATEGORIES_PRIMARY
      : lvl === '6EME'
      ? PROCEDURAL_CATEGORIES_COLLEGE_6EME
      : PROCEDURAL_CATEGORIES_COLLEGE_CYCLE4;
    for (const cat of cats) {
      for (let i = 0; i < samplePerCat; i++) {
        const pq = generateProceduralQuestion(lvl, cat, tier);
        validateSingleQuestion(pq, `PROCEDURAL(${lvl}/${cat}/${tier})`, null);
        const procSheet = findLessonSheetForQuestion(pq);
        if (!procSheet || procSheet.isAutoSynthesized) {
          errors.push(
            `[FICHES_MEMO_PROCEDURAL • ${lvl}/${cat}/${tier}] Question procédurale '${pq.id}' retombe sur une fiche auto-synthétisée.`
          );
        }
        proceduralSamplesTested++;
      }
    }
  }
}

// 2 bis. Audit de l'Atelier Tables de multiplication (tous modes × niveaux primaires)
const WORKSHOP_MODES = [
  'visual_array',
  'keypad_direct',
  'missing_factor',
  'match_pairs',
  'skip_counting',
  'target_expressions',
];
for (const lvl of PRIMARY_LEVELS) {
  for (const mode of WORKSHOP_MODES) {
    for (let i = 0; i < 20; i++) {
      const wq = generateVariedMultiplicationQuestion(lvl, [2, 3, 4, 5, 6, 7, 8, 9, 10], mode);
      validateSingleQuestion(wq, `WORKSHOP_MULT(${lvl}/${mode})`, null);
      proceduralSamplesTested++;
    }
  }
}

// 2 ter. Audit des Mots de la semaine (`weeklyWords`)
for (const lvl of ['CM1', '3EME']) {
  const weeklySeries = buildWeeklyWordsSeries(lvl);
  for (const wq of weeklySeries) {
    validateSingleQuestion(wq, `WEEKLY_WORDS(${lvl})`, null);
  }
}

// 3. Stress-test du moteur de construction de séries (20q quotidien + 20q ciblé + paliers Défi/Expert + 40q Brevet Blanc)
for (const lvl of ALL_LEVELS) {
  const dailySeries = buildQuestionSeries(lvl, 'mixed');
  if (dailySeries.length !== 20) {
    errors.push(`[SERIE_QUOTIDIENNE • ${lvl}] Attendu 20 questions, obtenu ${dailySeries.length}.`);
  }
  const dailyIds = new Set();
  for (const sq of dailySeries) {
    validateSingleQuestion(sq, `SERIE_MIXED(${lvl})`, dailyIds);
  }

  for (const tier of ['challenge', 'expert']) {
    const tieredSeries = buildQuestionSeries(lvl, 'mixed', undefined, 20, { difficultyTier: tier });
    if (tieredSeries.length !== 20) {
      errors.push(`[SERIE_QUOTIDIENNE_${tier.toUpperCase()} • ${lvl}] Attendu 20 questions, obtenu ${tieredSeries.length}.`);
    }
    const tierIds = new Set();
    for (const sq of tieredSeries) {
      validateSingleQuestion(sq, `SERIE_MIXED_${tier.toUpperCase()}(${lvl})`, tierIds);
    }
  }

  for (const cat of LEVEL_CURRICULUM_META[lvl].activeCategories) {
    const targeted = buildQuestionSeries(lvl, 'targeted', cat);
    if (targeted.length !== 20) {
      errors.push(`[SERIE_CIBLEE • ${lvl}/${cat}] Attendu 20 questions, obtenu ${targeted.length}.`);
    }
  }
}

const brevetBlanc = buildBrevetBlancSeries();
if (brevetBlanc.length !== 40) {
  errors.push(`[BREVET_BLANC_3EME] Attendu 40 questions, obtenu ${brevetBlanc.length}.`);
}

// 3 bis. Audit complet des 128 Fiches Mémo verrouillées (CE1/CE2: 19, CM1: 23, CM2: 18, 6EME: 16, 5EME: 16, 4EME: 16, 3EME: 20) & 0 % auto-synthétisé sur les 8 niveaux
const LOCKED_ZERO_AUTO_LEVELS = ['CE1', 'CE2', 'CM1', 'CM2', '6EME', '5EME', '4EME', '3EME'];
const EXPECTED_LOCKED_SHEET_COUNTS = {
  CE1: 32,
  CE2: 34,
  CM1: 36,
  CM2: 34,
  '6EME': 34,
  '5EME': 28,
  '4EME': 28,
  '3EME': 38,
};

const globalLockedSheetIds = new Set();
const lockedSheetAuditedOnce = new Set();

for (const lvl of LOCKED_ZERO_AUTO_LEVELS) {
  const sheets = getLessonSheetsForLevel(lvl);
  const expectedCount = EXPECTED_LOCKED_SHEET_COUNTS[lvl];
  if (!Array.isArray(sheets) || sheets.length !== expectedCount) {
    errors.push(
      `[FICHES_MEMO_${lvl}] Attendu ${expectedCount} fiches, obtenu ${sheets?.length ?? 0}.`
    );
    continue;
  }

  const levelSheetIds = new Set();
  const coveredCodes = new Set();

  for (const sheet of sheets) {
    if (levelSheetIds.has(sheet.id)) {
      errors.push(`[FICHES_MEMO_${lvl}] Identifiant de fiche dupliqué : '${sheet.id}'.`);
    }
    levelSheetIds.add(sheet.id);
    if (!lockedSheetAuditedOnce.has(sheet.id)) {
      if (globalLockedSheetIds.has(sheet.id)) {
        errors.push(`[FICHES_MEMO_VERROUILLES] Collision d'ID entre niveaux : '${sheet.id}'.`);
      }
      globalLockedSheetIds.add(sheet.id);
      lockedSheetAuditedOnce.add(sheet.id);
    }

    if (
      !sheet.title?.trim() ||
      !sheet.subtitle?.trim() ||
      !sheet.keyRule?.trim() ||
      !Array.isArray(sheet.methodSteps) ||
      sheet.methodSteps.length < 2 ||
      !sheet.workedExample?.situation?.trim() ||
      !sheet.workedExample?.resolution?.trim() ||
      !sheet.trap?.wrong?.trim() ||
      !sheet.trap?.right?.trim() ||
      !sheet.mnemonic?.trim()
    ) {
      errors.push(`[FICHES_MEMO_${lvl} • ${sheet.id}] Structure en 4 blocs incomplète.`);
    }

    if (/charly/i.test(JSON.stringify(sheet))) {
      errors.push(`[FICHES_MEMO_${lvl} • ${sheet.id}] Mention interdite détectée.`);
    }

    for (const code of sheet.competenceCodes || []) {
      const comp = COMPETENCE_BY_CODE[code];
      if (!comp) {
        errors.push(`[FICHES_MEMO_${lvl} • ${sheet.id}] Code compétence inconnu : '${code}'.`);
      } else if (comp.level === lvl) {
        coveredCodes.add(code);
      }
    }

    const flashQuiz = buildFlashQuizForLessonSheet(lvl, sheet, 3);
    if (flashQuiz.length !== 3) {
      errors.push(
        `[FICHES_MEMO_${lvl} • ${sheet.id}] Le mini-test flash doit générer 3 questions ${lvl}, obtenu ${flashQuiz.length}.`
      );
    }
    const flashIds = new Set();
    for (const fq of flashQuiz) {
      validateSingleQuestion(fq, `FLASH_${lvl}(${sheet.id})`, flashIds);
      if (fq.level !== lvl) {
        errors.push(`[FLASH_${lvl}(${sheet.id})] Question hors niveau ${lvl} (${fq.level}).`);
      }
    }
  }

  for (const comp of CURRICULUM_COMPETENCES.filter((c) => c.level === lvl)) {
    if (!coveredCodes.has(comp.code)) {
      errors.push(
        `[FICHES_MEMO_${lvl}] L'attendu officiel ${lvl} '${comp.code}' n'est couvert par aucune Fiche Mémo.`
      );
    }
  }

  // Verrou Lots 2B/2C : 0 % isAutoSynthesized sur 100 % des questions statiques + cohérence stricte de niveau
  const levelQuestions = ALL_QUESTIONS.filter((q) => q.level === lvl);
  for (const pq of levelQuestions) {
    const resolvedSheet = findLessonSheetForQuestion(pq);
    if (!resolvedSheet || resolvedSheet.isAutoSynthesized) {
      errors.push(
        `[FICHES_MEMO_${lvl}] Question '${pq.id}' retombe sur une fiche auto-synthétisée (interdit en ${lvl}).`
      );
    } else if (!levelSheetIds.has(resolvedSheet.id)) {
      errors.push(
        `[FICHES_MEMO_${lvl}] Question '${pq.id}' routée vers '${resolvedSheet.id}' hors catalogue ${lvl}.`
      );
    }
    if (lvl === '6EME' && (pq.competenceCode === 'C3-6E-FR-LITT' || resolveQuestionCompetence(pq).code === 'C3-6E-FR-LITT')) {
      const valid6eLittSheets = [
        'c3_6e_fr_recits_fondateurs',
        'c3_6e_fr_contes_fables_monstres',
        'c3_6e_fr_figures_versification',
      ];
      if (!valid6eLittSheets.includes(resolvedSheet?.id)) {
        errors.push(
          `[FICHES_MEMO_6EME] Question littéraire '${pq.id}' (C3-6E-FR-LITT) mal routée vers '${resolvedSheet?.id}' (attendu l'une des 3 fiches littérature 6ème).`
        );
      }
    }
    if (lvl === '3EME') {
      if (!pq.competenceCode || !COMPETENCE_BY_CODE[pq.competenceCode]) {
        errors.push(
          `[COMPETENCE_CODE_3EME] Question '${pq.id}' sans 'competenceCode' explicite valide (reçu: '${pq.competenceCode || ''}').`
        );
      }
      const valid3eStylSheets = ['c4_3e_fr_figures_style', 'c4_3e_fr_versification_annales'];
      if (pq.competenceCode === 'C4-3E-FR-STYL' && !valid3eStylSheets.includes(resolvedSheet?.id)) {
        errors.push(
          `[FICHES_MEMO_3EME] Question stylistique '${pq.id}' (C4-3E-FR-STYL) mal routée vers '${resolvedSheet?.id}' (attendu 'c4_3e_fr_figures_style' ou 'c4_3e_fr_versification_annales').`
        );
      }
    }
  }
}

// 3 ter. Verrous bloquants Cycle 2 (CE1 & CE2 — Lots 4B-1 / 4B-2)
function countSheetWords(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter((w) => /[a-zA-ZÀ-ÿ0-9]/.test(w)).length;
}

function measureCycle2SheetReadability(sheet) {
  const parts = [
    sheet.keyRule || '',
    ...(Array.isArray(sheet.methodSteps) ? sheet.methodSteps : []),
    sheet.workedExample?.situation || '',
    sheet.workedExample?.resolution || '',
    sheet.trap?.wrong || '',
    sheet.trap?.right || '',
    sheet.mnemonic || '',
  ].filter(Boolean);
  const wordCount = parts.reduce((acc, p) => acc + countSheetWords(p), 0);
  const sentences = parts.flatMap((p) =>
    p.split(/[.!?]+/).filter((seg) => countSheetWords(seg) > 0)
  );
  const avgSentenceWords = sentences.length > 0 ? wordCount / sentences.length : wordCount;
  return { wordCount, avgSentenceWords };
}

for (const c2Lvl of ['CE1', 'CE2']) {
  const c2Sheets = getLessonSheetsForLevel(c2Lvl);
  for (const sheet of c2Sheets) {
    // 1. Plafond de lisibilité Cycle 2 : wordCount <= 85 et moyenne de phrases <= 12 mots
    const { wordCount, avgSentenceWords } = measureCycle2SheetReadability(sheet);
    if (wordCount > 85) {
      errors.push(
        `[LISIBILITE_CYCLE2 • ${c2Lvl}/${sheet.id}] Corps élève trop long : ${wordCount} mots (plafond strict : 85).`
      );
    }
    if (avgSentenceWords > 12) {
      errors.push(
        `[LISIBILITE_CYCLE2 • ${c2Lvl}/${sheet.id}] Phrases trop longues : ${avgSentenceWords.toFixed(1)} mots/phrase en moyenne (plafond : 12).`
      );
    }
    // 2. Séparation stricte CE1 / CE2 dans `levels`
    const lvls = Array.isArray(sheet.levels) ? sheet.levels : [];
    if ((lvls.includes('CE1') && lvls.includes('CE2')) || !lvls.includes(c2Lvl)) {
      errors.push(
        `[SEPARATION_CYCLE2 • ${c2Lvl}/${sheet.id}] Séparation CE1/CE2 violée (levels=${JSON.stringify(lvls)}).`
      );
    }
    // Vérification anti-spoiler des patrons procéduraux dédiés par notionId (si enregistrés)
    for (const nid of sheet.notionIds || []) {
      for (let s = 0; s < 5; s++) {
        const pq = generateProceduralForNotion(c2Lvl, nid, 'standard');
        if (!pq) break;
        const procIds = new Set();
        validateSingleQuestion(pq, `PROC_NOTION_${c2Lvl}(${nid})`, procIds);
        if (pq.notionId !== nid) {
          errors.push(`[PROC_NOTION_${c2Lvl} • ${nid}] notionId incohérent retourné : '${pq.notionId}'.`);
        }
      }
    }
  }

  const c2Questions = ALL_QUESTIONS.filter((q) => q.level === c2Lvl);
  for (const q of c2Questions) {
    // 3. Couverture notionId 100 % Cycle 2 -> résolution directe via SHEET_BY_NOTION_ID sur le même niveau
    if (!q.notionId) {
      errors.push(
        `[NOTION_ID_CYCLE2 • ${c2Lvl}] Question '${q.id}' sans 'notionId' explicite.`
      );
      continue;
    }
    const directSheet = SHEET_BY_NOTION_ID[q.notionId];
    if (!directSheet) {
      errors.push(
        `[NOTION_ID_CYCLE2 • ${c2Lvl}] Question '${q.id}' référence un notionId inconnu '${q.notionId}'.`
      );
    } else if (!Array.isArray(directSheet.levels) || !directSheet.levels.includes(c2Lvl)) {
      errors.push(
        `[NOTION_ID_CYCLE2 • ${c2Lvl}] Question '${q.id}' (${q.notionId}) résout une fiche hors niveau '${directSheet.id}'.`
      );
    }

    // 4. Invariant Exemple proche Cycle 2 : 0 % hors-notion
    const variant = getMiniCheckVariant(q);
    if (variant !== null) {
      if (variant.notionId !== q.notionId) {
        errors.push(
          `[EXEMPLE_PROCHE_CYCLE2 • ${c2Lvl}] Question '${q.id}' (${q.notionId}) a reçu une variante hors-notion '${variant.id}' (${variant.notionId}).`
        );
      }
    }
  }
}

// 3 quater. Verrous bloquants Cycle 3 (CM1, CM2 & 6EME — Lots 4C-1 / 4C-2 / 4C-3)
for (const c3Lvl of ['CM1', 'CM2', '6EME']) {
  const c3Sheets = getLessonSheetsForLevel(c3Lvl);
  for (const sheet of c3Sheets) {
    // 1. Plafond de lisibilité Cycle 3 : wordCount <= 130 et moyenne de phrases <= 16 mots
    const { wordCount, avgSentenceWords } = measureCycle2SheetReadability(sheet);
    if (wordCount > 130) {
      errors.push(
        `[LISIBILITE_CYCLE3 • ${c3Lvl}/${sheet.id}] Corps élève trop long : ${wordCount} mots (plafond strict : 130).`
      );
    }
    if (avgSentenceWords > 16) {
      errors.push(
        `[LISIBILITE_CYCLE3 • ${c3Lvl}/${sheet.id}] Phrases trop longues : ${avgSentenceWords.toFixed(1)} mots/phrase en moyenne (plafond : 16).`
      );
    }
    // Vérification anti-spoiler des patrons procéduraux dédiés par notionId (si enregistrés)
    for (const nid of sheet.notionIds || []) {
      for (let s = 0; s < 5; s++) {
        const pq = generateProceduralForNotion(c3Lvl, nid, 'standard');
        if (!pq) break;
        const procIds = new Set();
        validateSingleQuestion(pq, `PROC_NOTION_${c3Lvl}(${nid})`, procIds);
        if (pq.notionId !== nid) {
          errors.push(`[PROC_NOTION_${c3Lvl} • ${nid}] notionId incohérent retourné : '${pq.notionId}'.`);
        }
      }
    }
  }

  const c3Questions = ALL_QUESTIONS.filter((q) => q.level === c3Lvl);
  for (const q of c3Questions) {
    // 2. Couverture notionId 100 % Cycle 3 -> résolution directe via SHEET_BY_NOTION_ID sur le même niveau
    if (!q.notionId) {
      errors.push(
        `[NOTION_ID_CYCLE3 • ${c3Lvl}] Question '${q.id}' sans 'notionId' explicite.`
      );
      continue;
    }
    const directSheet = SHEET_BY_NOTION_ID[q.notionId];
    if (!directSheet) {
      errors.push(
        `[NOTION_ID_CYCLE3 • ${c3Lvl}] Question '${q.id}' référence un notionId inconnu '${q.notionId}'.`
      );
    } else if (!Array.isArray(directSheet.levels) || !directSheet.levels.includes(c3Lvl)) {
      errors.push(
        `[NOTION_ID_CYCLE3 • ${c3Lvl}] Question '${q.id}' (${q.notionId}) résout une fiche hors niveau '${directSheet.id}'.`
      );
    }

    // 3. Invariant Exemple proche Cycle 3 : 0 % hors-notion
    const variant = getMiniCheckVariant(q);
    if (variant !== null) {
      if (variant.notionId !== q.notionId) {
        errors.push(
          `[EXEMPLE_PROCHE_CYCLE3 • ${c3Lvl}] Question '${q.id}' (${q.notionId}) a reçu une variante hors-notion '${variant.id}' (${variant.notionId}).`
        );
      }
    }
  }
}

// 3 quinquies. Verrous bloquants Cycle 4 (5EME, 4EME & 3EME — Lots 4D-1 / 4D-2 / 4D-3 — 100 % des 8 niveaux verrouillés)
for (const c4Lvl of ['5EME', '4EME', '3EME']) {
  const c4Sheets = getLessonSheetsForLevel(c4Lvl);
  for (const sheet of c4Sheets) {
    // 1. Plafond de lisibilité Cycle 4 : wordCount <= 175 et moyenne de phrases <= 20 mots
    const { wordCount, avgSentenceWords } = measureCycle2SheetReadability(sheet);
    if (wordCount > 175) {
      errors.push(
        `[LISIBILITE_CYCLE4 • ${c4Lvl}/${sheet.id}] Corps élève trop long : ${wordCount} mots (plafond strict : 175).`
      );
    }
    if (avgSentenceWords > 20) {
      errors.push(
        `[LISIBILITE_CYCLE4 • ${c4Lvl}/${sheet.id}] Phrases trop longues : ${avgSentenceWords.toFixed(1)} mots/phrase en moyenne (plafond : 20).`
      );
    }
    // Vérification anti-spoiler des patrons procéduraux dédiés par notionId (si enregistrés)
    for (const nid of sheet.notionIds || []) {
      for (let s = 0; s < 5; s++) {
        const pq = generateProceduralForNotion(c4Lvl, nid, 'standard');
        if (!pq) break;
        const procIds = new Set();
        validateSingleQuestion(pq, `PROC_NOTION_${c4Lvl}(${nid})`, procIds);
        if (pq.notionId !== nid) {
          errors.push(`[PROC_NOTION_${c4Lvl} • ${nid}] notionId incohérent retourné : '${pq.notionId}'.`);
        }
      }
    }
  }

  const c4Questions = ALL_QUESTIONS.filter((q) => q.level === c4Lvl);
  for (const q of c4Questions) {
    // 2. Couverture notionId 100 % Cycle 4 -> résolution directe via SHEET_BY_NOTION_ID sur le même niveau
    if (!q.notionId) {
      errors.push(
        `[NOTION_ID_CYCLE4 • ${c4Lvl}] Question '${q.id}' sans 'notionId' explicite.`
      );
      continue;
    }
    const directSheet = SHEET_BY_NOTION_ID[q.notionId];
    if (!directSheet) {
      errors.push(
        `[NOTION_ID_CYCLE4 • ${c4Lvl}] Question '${q.id}' référence un notionId inconnu '${q.notionId}'.`
      );
    } else if (!Array.isArray(directSheet.levels) || !directSheet.levels.includes(c4Lvl)) {
      errors.push(
        `[NOTION_ID_CYCLE4 • ${c4Lvl}] Question '${q.id}' (${q.notionId}) résout une fiche hors niveau '${directSheet.id}'.`
      );
    }

    // 3. Invariant Exemple proche Cycle 4 : 0 % hors-notion
    const variant = getMiniCheckVariant(q);
    if (variant !== null) {
      if (variant.notionId !== q.notionId) {
        errors.push(
          `[EXEMPLE_PROCHE_CYCLE4 • ${c4Lvl}] Question '${q.id}' (${q.notionId}) a reçu une variante hors-notion '${variant.id}' (${variant.notionId}).`
        );
      }
    }
  }
}

// Vérification rétrocompatibilité stricte des 20 IDs historiques CM1
const LEGACY_CM1_IDS = [
  'cm1_fr_etrav', 'cm1_fr_conj', 'cm1_fr_imp', 'cm1_fr_synt', 'cm1_fr_svc', 'cm1_fr_lex',
  'cm1_orth_inf_part', 'cm1_orth_homo', 'cm1_orth_accords_gn', 'cm1_orth_invar_sons', 'cm1_orth_dictee',
  'cm1_ma_mult', 'cm1_ma_calc', 'cm1_ma_mes', 'cm1_ma_heur', 'cm1_ma_geom',
  'cm1_hg_hist', 'cm1_hg_geo', 'cm1_cult_gen', 'cm1_lv_ang',
];
for (const legacyId of LEGACY_CM1_IDS) {
  if (!CM1_SHEET_BY_ID[legacyId]) {
    errors.push(`[FICHES_MEMO_CM1] ID historique CM1 manquant (régression localStorage) : '${legacyId}'.`);
  }
}

// 4. Tableau de couverture par niveau et par compétence officielle
console.log(`Total questions statiques auditées : ${ALL_QUESTIONS.length} (anti-spoiler strict : tolérance 0)`);
console.log(`postAnswerMnemonic verrouillés     : ${postAnswerMnemonicCount} (4 verrous remédiation Règle rapide : tolérance 0)`);
console.log(`Dictées vérifiées anti-spoiler     : ${dictationCheckedCount} (tolérance 0)`);
console.log(`Échantillons procéduraux testés    : ${proceduralSamplesTested} (anti-spoiler vérifié : ${proceduralSpoilerCheckedCount}, tolérance 0)`);
console.log(`Compétences officielles référencées: ${CURRICULUM_COMPETENCES.length}`);
console.log(`Fiches Mémo verrouillées auditées  : ${globalLockedSheetIds.size} (CE1: 32 • CE2: 34 • CM1: 36 • CM2: 34 • 6ème: 34 • 5ème: 28 • 4ème: 28 • 3ème: 38 • 0 % auto-synthétisé)\n`);

console.log('--- RÉPARTITION PAR NIVEAU SCOLAIRE (CE1 → 3ÈME) ---');
for (const lvl of ALL_LEVELS) {
  const meta = LEVEL_CURRICULUM_META[lvl];
  const qs = ALL_QUESTIONS.filter((q) => q.level === lvl);
  const comps = CURRICULUM_COMPETENCES.filter((c) => c.level === lvl);

  const byCat = {};
  for (const c of meta.activeCategories) {
    byCat[c] = qs.filter((q) => q.category === c).length;
  }

  console.log(
    `• ${meta.shortBadge.padEnd(10)} (${meta.cycle.replace('_', ' ')}) : ${String(qs.length).padStart(4)} questions statiques | ${comps.length} attendus officiels | CECRL ${meta.cecrlTarget}`
  );

  // Verrou Lot 3B : couverture minimale (>= 8 questions statiques) pour tout attendu sans générateur procédural natif
  const MIN_STATIC_COVERAGE = 8;
  for (const comp of comps) {
    const count = qs.filter((q) => resolveQuestionCompetence(q).code === comp.code).length;
    let hasNativeProcedural = false;
    for (let sample = 0; sample < 5; sample++) {
      const pq = generateProceduralForCompetence(comp.level, comp.category, comp.code);
      if (pq && resolveQuestionCompetence(pq).code === comp.code) {
        hasNativeProcedural = true;
        break;
      }
    }
    if (!hasNativeProcedural && count < MIN_STATIC_COVERAGE) {
      errors.push(
        `[COUVERTURE_MINIMALE • ${comp.code}] Attendu '${comp.domain}' sans générateur procédural natif : ${count} question(s) statique(s) (minimum requis : ${MIN_STATIC_COVERAGE}).`
      );
    }
  }
}

console.log('');
if (staticSpoilerWarnings.length > 0) {
  console.log(
    `⚠️  AVERTISSEMENTS ANTI-SPOILER STATIQUES HORS-DICTÉE (${staticSpoilerWarnings.length} restant(s) pour Lots 1B/1C) :`
  );
  for (const sw of staticSpoilerWarnings.slice(0, 10)) console.log(`   - ${sw}`);
  if (staticSpoilerWarnings.length > 10) {
    console.log(`   ... et ${staticSpoilerWarnings.length - 10} autre(s) avertissement(s) statique(s).`);
  }
  console.log('');
}
if (warnings.length > 0) {
  console.log(`⚠️  AVERTISSEMENTS DE COUVERTURE (${warnings.length}) :`);
  for (const w of warnings) console.log(`   - ${w}`);
  console.log('');
}

if (errors.length > 0) {
  console.error(`❌ ÉCHEC DE L'AUDIT : ${errors.length} anomalie(s) détectée(s) :`);
  for (const err of errors.slice(0, 40)) {
    console.error(`   - ${err}`);
  }
  if (errors.length > 40) {
    console.error(`   ... et ${errors.length - 40} autre(s) erreur(s).`);
  }
  process.exit(1);
} else {
  console.log('✅ AUDIT RÉUSSI À 100 % : 0 erreur structurelle, 0 hors-programme, référentiels CE1 → 3ème validés !');
  process.exit(0);
}
