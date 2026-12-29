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
const { generateProceduralQuestion } = procMod;
const { buildQuestionSeries, buildBrevetBlancSeries } = srMod;
const {
  CM1_LESSON_SHEETS,
  CM1_SHEET_BY_ID,
  resolveCm1LessonSheet,
  buildCm1FlashQuizForSheet,
} = cm1SheetsMod;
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
    o: q.options,
    t: q.textToSpeak,
  });
  if (/charly/i.test(fullTextBlob)) {
    errors.push(`${ctx} Mention interdite détectée dans le contenu de la question.`);
  }

  // Validation spécifique par type d'exercice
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

  // Vérification anti-spoiler sur `foxTip` (bloquant sur 100 % dictées & 100 % procédural, warning sur statique hors-dictée)
  const isStrictSpoilerScope =
    q.type === 'dictation_input' ||
    Boolean(q.isProcedural) ||
    sourceLabel.startsWith('PROCEDURAL(') ||
    sourceLabel.startsWith('WORKSHOP_MULT(') ||
    sourceLabel.startsWith('WEEKLY_WORDS(');

  if (q.type === 'dictation_input' && (sourceLabel === 'BANQUE_STATIQUE' || sourceLabel.startsWith('WEEKLY_WORDS('))) {
    dictationCheckedCount++;
  }
  if (sourceLabel.startsWith('PROCEDURAL(') || sourceLabel.startsWith('WORKSHOP_MULT(')) {
    proceduralSpoilerCheckedCount++;
  }

  const spoilerCheck = detectFoxTipSpoiler(q);
  if (spoilerCheck.isSpoiler) {
    if (isStrictSpoilerScope) {
      errors.push(
        `${ctx} SPOILER dans foxTip (${spoilerCheck.reason}) : « ${q.foxTip} »`
      );
    } else if (sourceLabel === 'BANQUE_STATIQUE') {
      staticSpoilerWarnings.push(
        `${ctx} (${spoilerCheck.reason}) : « ${q.foxTip} »`
      );
    }
  }
}

console.log('=============================================================================');
console.log('  AUDIT PÉDAGOGIQUE & STRUCTUREL — KITSUNE ACADÉMIE (CE1 → 3ème • DNB)');
console.log('=============================================================================\n');

// 1. Audit de toutes les questions statiques
const seenStaticIds = new Set();
for (const q of ALL_QUESTIONS) {
  validateSingleQuestion(q, 'BANQUE_STATIQUE', seenStaticIds);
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

// 3 bis. Audit complet des 20 Fiches Mémo de cours CM1 & des mini-tests flash de 3 questions
if (!Array.isArray(CM1_LESSON_SHEETS) || CM1_LESSON_SHEETS.length !== 20) {
  errors.push(
    `[FICHES_MEMO_CM1] Attendu 20 fiches CM1, obtenu ${CM1_LESSON_SHEETS?.length ?? 0}.`
  );
} else {
  const seenSheetIds = new Set();
  const coveredCm1Codes = new Set();
  for (const sheet of CM1_LESSON_SHEETS) {
    if (seenSheetIds.has(sheet.id)) {
      errors.push(`[FICHES_MEMO_CM1] Identifiant de fiche dupliqué : '${sheet.id}'.`);
    }
    seenSheetIds.add(sheet.id);

    if (
      !sheet.keyRule ||
      !Array.isArray(sheet.methodSteps) ||
      sheet.methodSteps.length < 2 ||
      !sheet.workedExample?.situation ||
      !sheet.workedExample?.resolution ||
      !sheet.trap?.wrong ||
      !sheet.trap?.right ||
      !sheet.mnemonic
    ) {
      errors.push(`[FICHES_MEMO_CM1 • ${sheet.id}] Structure en 4 blocs incomplète.`);
    }

    if (/charly/i.test(JSON.stringify(sheet))) {
      errors.push(`[FICHES_MEMO_CM1 • ${sheet.id}] Mention interdite détectée.`);
    }

    for (const code of sheet.competenceCodes || []) {
      if (!COMPETENCE_BY_CODE[code] || COMPETENCE_BY_CODE[code].level !== 'CM1') {
        errors.push(`[FICHES_MEMO_CM1 • ${sheet.id}] Code compétence CM1 invalide : '${code}'.`);
      } else {
        coveredCm1Codes.add(code);
      }
    }

    const flashQuiz = buildCm1FlashQuizForSheet(sheet, 3);
    if (flashQuiz.length !== 3) {
      errors.push(
        `[FICHES_MEMO_CM1 • ${sheet.id}] Le mini-test flash doit générer 3 questions CM1, obtenu ${flashQuiz.length}.`
      );
    }
    const flashIds = new Set();
    for (const fq of flashQuiz) {
      validateSingleQuestion(fq, `FLASH_CM1(${sheet.id})`, flashIds);
      if (fq.level !== 'CM1') {
        errors.push(`[FLASH_CM1(${sheet.id})] Question hors niveau CM1 (${fq.level}).`);
      }
    }
  }

  for (const comp of CURRICULUM_COMPETENCES.filter((c) => c.level === 'CM1')) {
    if (!coveredCm1Codes.has(comp.code)) {
      errors.push(
        `[FICHES_MEMO_CM1] L'attendu officiel CM1 '${comp.code}' n'est couvert par aucune Fiche Mémo.`
      );
    }
  }

  for (const cm1Q of ALL_QUESTIONS.filter((q) => q.level === 'CM1')) {
    const resolvedSheet = resolveCm1LessonSheet(cm1Q);
    if (!resolvedSheet || !CM1_SHEET_BY_ID[resolvedSheet.id]) {
      errors.push(
        `[FICHES_MEMO_CM1] Question CM1 '${cm1Q.id}' non rattachée à une Fiche Mémo valide.`
      );
    }
  }
}

// 4. Tableau de couverture par niveau et par compétence officielle
console.log(`Total questions statiques auditées : ${ALL_QUESTIONS.length}`);
console.log(`Dictées vérifiées anti-spoiler     : ${dictationCheckedCount} (tolérance 0)`);
console.log(`Échantillons procéduraux testés    : ${proceduralSamplesTested} (anti-spoiler vérifié : ${proceduralSpoilerCheckedCount}, tolérance 0)`);
console.log(`Compétences officielles référencées: ${CURRICULUM_COMPETENCES.length}`);
console.log(`Fiches Mémo de cours CM1 auditées  : ${CM1_LESSON_SHEETS.length}\n`);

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

  // Vérifier les attendus ayant peu de questions statiques (hors catégories 100% procédurales natives tables/horloge)
  for (const comp of comps) {
    const count = qs.filter((q) => resolveQuestionCompetence(q).code === comp.code).length;
    const pureProc = comp.category === 'maths_multiplication' || comp.category === 'maths_heure';
    if (!pureProc && count === 0) {
      warnings.push(
        `[COUVERTURE] ${comp.code} (${comp.domain}) ne possède aucune question statique.`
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
