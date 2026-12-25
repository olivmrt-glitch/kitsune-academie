import { Question, SpacedItemData, Level, QuestionCategory, isCollegeLevel } from '../types';
import { ALL_QUESTIONS } from '../data/questionsBank';
import { generateProceduralQuestion } from './proceduralGenerators';
import { BREVET_EXAM_SPECS } from './brevetExamConfig';
import { LEVEL_CURRICULUM_META, resolveQuestionCompetence } from '../data/curriculumReferentiel';
import { getProfileItem, setProfileItem, removeProfileItem } from './profileStorage';

const SPACED_STORAGE_SUFFIX = 'spaced_repetition_queue';

/**
 * Mélange aléatoire (Fisher-Yates) d'un tableau
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Prépare une question avant affichage :
 * Si c'est un choix multiple, on mélange aléatoirement les options
 * pour que la bonne réponse ne soit jamais toujours en première position !
 */
export function prepareQuestion(q: Question): Question {
  const resolvedCode = q.competenceCode || resolveQuestionCompetence(q).code;
  if ((q.type === 'multiple_choice' || q.type === 'geometry_identification') && q.options && q.options.length > 1) {
    return {
      ...q,
      competenceCode: resolvedCode,
      options: shuffleArray(q.options),
    };
  }
  return { ...q, competenceCode: resolvedCode };
}

/**
 * Récupère le dictionnaire des éléments de répétition espacée
 */
export function getSpacedRepetitionQueue(profileId?: string | null): Record<string, SpacedItemData> {
  try {
    const raw = getProfileItem(SPACED_STORAGE_SUFFIX, profileId);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Erreur lecture spacedRepetitionQueue:', e);
  }
  return {};
}

/**
 * Sauvegarde la file de répétition espacée
 */
export function saveSpacedRepetitionQueue(
  queue: Record<string, SpacedItemData>,
  profileId?: string | null
): void {
  try {
    setProfileItem(SPACED_STORAGE_SUFFIX, JSON.stringify(queue), profileId);
  } catch (e) {
    console.error('Erreur sauvegarde spacedRepetitionQueue:', e);
  }
}

/**
 * Enregistre le résultat d'une question pour la répétition espacée
 * Règle : 2 réussites du 1er coup consécutives requises pour sortir de la file de révision
 */
export function recordQuestionOutcome(
  questionId: string,
  initialSuccess: boolean,
  profileId?: string | null
): void {
  const queue = getSpacedRepetitionQueue(profileId);
  const existing = queue[questionId];

  if (!initialSuccess) {
    queue[questionId] = {
      questionId,
      consecutiveSuccesses: 0,
      failuresCount: (existing?.failuresCount || 0) + 1,
      lastTestedAt: new Date().toISOString(),
    };
  } else {
    if (existing) {
      const nextSuccesses = existing.consecutiveSuccesses + 1;
      if (nextSuccesses >= 2) {
        delete queue[questionId];
      } else {
        queue[questionId] = {
          ...existing,
          consecutiveSuccesses: nextSuccesses,
          lastTestedAt: new Date().toISOString(),
        };
      }
    }
  }

  saveSpacedRepetitionQueue(queue, profileId);
}

/**
 * Récupère la liste des questions actuellement dans la file de révision
 */
export function getActiveRemediationQuestions(
  level?: Level,
  profileId?: string | null
): Question[] {
  const queue = getSpacedRepetitionQueue(profileId);
  const queueIds = Object.keys(queue);

  const matched: Question[] = [];
  for (const id of queueIds) {
    const found = ALL_QUESTIONS.find(q => q.id === id);
    if (found) {
      if (!level || found.level === level) {
        matched.push(found);
      }
    }
  }

  return matched;
}

/**
 * Supprime manuellement une question de la file de révision (par les parents)
 */
export function removeQuestionFromQueue(questionId: string, profileId?: string | null): void {
  const queue = getSpacedRepetitionQueue(profileId);
  if (queue[questionId]) {
    delete queue[questionId];
    saveSpacedRepetitionQueue(queue, profileId);
  }
}

/**
 * Réinitialise complètement la file de révision
 */
export function clearSpacedRepetitionQueue(profileId?: string | null): void {
  removeProfileItem(SPACED_STORAGE_SUFFIX, profileId);
}

/**
 * Construit une série de 10 questions équilibrée :
 * - Mode 'mixed' (Série Complète du Jour) :
 *   1. Assure 40 % de questions d'orthographe ciblée
 *   2. Pioche en priorité 2 à 3 questions dans la file de répétition espacée du niveau
 *   3. Complète avec les autres matières (Conjugaison, Grammaire, Maths, Histoire, Géométrie)
 * - Toutes les questions ont leurs options aléatoirement mélangées !
 */
/**
 * Renvoie le niveau scolaire immédiatement inférieur au sein du même cycle d'enseignement
 * (cloisonnement strict entre Primaire CE1-CM2 et Collège 6EME-3EME)
 */
export function getLowerLevel(level: Level): Level {
  switch (level) {
    case '3EME':
      return '3EME';
    case '4EME':
      return '5EME';
    case '5EME':
      return '6EME';
    case '6EME':
      return '6EME';
    case 'CM2':
      return 'CM1';
    case 'CM1':
      return 'CE2';
    case 'CE2':
      return 'CE1';
    case 'CE1':
    default:
      return 'CE1';
  }
}

/**
 * Sélectionne `quota` questions pour une matière du Collège (6ème, 5ème, 4ème, 3ème / DNB) en garantissant :
 * - la prise en compte prioritaire d'une lacune active éventuelle dans cette matière,
 * - en Français 3ème : la présence d'extraits d'annales sur les figures de style,
 * - en Maths Collège : la présence de questions de géométrie avec figure SVG + un automatisme procédural calibré,
 * - en Sciences : l'équilibre Physique-Chimie / SVT / Technologie + un calcul procédural si quota >= 3.
 */
function pickCollegeSubjectQuestions(
  level: '6EME' | '5EME' | '4EME' | '3EME',
  category: QuestionCategory,
  quota: number,
  usedIds: Set<string>,
  spacedQueueCollege: Question[],
  useSpacedRepetition: boolean
): Question[] {
  const picked: Question[] = [];

  const addIfValid = (q?: Question) => {
    if (!q || picked.length >= quota || usedIds.has(q.id)) return;
    picked.push(q);
    usedIds.add(q.id);
  };

  if (useSpacedRepetition) {
    const spacedForCat = shuffleArray(spacedQueueCollege.filter(q => q.category === category));
    if (spacedForCat.length > 0) {
      addIfValid(spacedForCat[0]);
    }
  }

  const catBank = ALL_QUESTIONS.filter(
    q => q.level === level && q.category === category && !usedIds.has(q.id)
  );

  if (category === 'brevet_francais') {
    if (level === '3EME') {
      const annalesExcerpts = shuffleArray(
        catBank.filter(q => q.prompt.startsWith('EXTRAIT D’ANNALE DNB'))
      );
      const minExcerpts = quota >= 10 ? 3 : 1;
      for (let i = 0; i < minExcerpts && i < annalesExcerpts.length; i++) {
        addIfValid(annalesExcerpts[i]);
      }
    } else if (quota >= 5 && picked.length < quota) {
      addIfValid(generateProceduralQuestion(level, 'brevet_francais'));
    }
  } else if (category === 'brevet_maths') {
    const withFigures = shuffleArray(catBank.filter(q => Boolean(q.geometryPayload)));
    const minFigures = quota >= 8 ? 2 : 1;
    for (let i = 0; i < minFigures && i < withFigures.length; i++) {
      addIfValid(withFigures[i]);
    }
    const procCount = quota >= 12 ? 3 : 1;
    for (let p = 0; p < procCount && picked.length < quota; p++) {
      addIfValid(generateProceduralQuestion(level, 'brevet_maths'));
    }
  } else if (category === 'brevet_sciences') {
    if (quota >= 3) {
      const pc = shuffleArray(catBank.filter(q => /physique|chimie|ohm|circuit|atome|matière|énergie/i.test(q.ruleTitle || '')));
      const svt = shuffleArray(catBank.filter(q => /svt|vivant|cellule|corps|séisme|génétique|digestion/i.test(q.ruleTitle || '')));
      const tech = shuffleArray(catBank.filter(q => /techno|réseau|capteur|algorithme|objet/i.test(q.ruleTitle || '')));
      addIfValid(pc[0]);
      addIfValid(svt[0]);
      addIfValid(tech[0]);
    }
    if (quota >= 6 && picked.length < quota) {
      addIfValid(generateProceduralQuestion(level, 'brevet_sciences'));
    }
  }

  // En 5ème et 4ème, consolider éventuellement avec 1 question du niveau collège inférieur
  const lowerCol = getLowerLevel(level);
  if (
    useSpacedRepetition &&
    lowerCol !== level &&
    quota >= 5 &&
    !(level === '5EME' && category === 'brevet_espagnol')
  ) {
    const lowerCandidates = shuffleArray(
      ALL_QUESTIONS.filter(
        q => q.level === lowerCol && q.category === category && !usedIds.has(q.id)
      )
    );
    if (lowerCandidates.length > 0 && picked.length < quota) {
      addIfValid(lowerCandidates[0]);
    }
  }

  const remainingPool = shuffleArray(
    ALL_QUESTIONS.filter(
      q => q.level === level && q.category === category && !usedIds.has(q.id)
    )
  );
  for (const q of remainingPool) {
    if (picked.length >= quota) break;
    addIfValid(q);
  }

  while (picked.length < quota) {
    const procFallback = generateProceduralQuestion(level, category);
    addIfValid(procFallback);
  }

  return shuffleArray(picked).map(q => prepareQuestion(q));
}

/**
 * Construit une épreuve complète de BREVET BLANC de 40 questions :
 * - Organisée séquentiellement par thèmes / épreuves (PAS mélangée entre les matières)
 * - En stricte proportion de la durée des épreuves du DNB :
 *   1. Français (3h00) : 12 questions
 *   2. Mathématiques (2h00) : 8 questions
 *   3. Histoire-Géographie & EMC (2h00) : 8 questions
 *   4. Sciences (1h00) : 4 questions
 *   5. Anglais LV1 : 4 questions
 *   6. Espagnol LV2 : 4 questions
 */
export function buildBrevetBlancSeries(): Question[] {
  const usedIds = new Set<string>();
  const spacedQueue3eme = getActiveRemediationQuestions('3EME');
  const orderedExamQuestions: Question[] = [];

  for (const spec of BREVET_EXAM_SPECS) {
    const subjectBlock = pickCollegeSubjectQuestions(
      '3EME',
      spec.category,
      spec.brevetBlancQuota40,
      usedIds,
      spacedQueue3eme,
      false
    );
    orderedExamQuestions.push(...subjectBlock);
  }

  return orderedExamQuestions;
}
/**
 * Construit une série de questions équilibrée
 */
export function buildQuestionSeries(
  level: Level,
  mode: 'mixed' | 'targeted' | 'redemption',
  category?: QuestionCategory
): Question[] {
  // En mode rattrapage ('redemption'), seulement 2 questions !
  if (mode === 'redemption') {
    return buildPostGameCatchupSeries(level);
  }

  const TARGET_COUNT = 20;
  const rawSeries: Question[] = [];
  const usedIds = new Set<string>();

  // Mode Collège (6ème, 5ème, 4ème, 3ème – Préparation au Brevet DNB) :
  // - Série ciblée : 20 questions de la matière choisie (avec figures SVG & automatismes procéduraux calibrés)
  // - Exercice Quotidien ('mixed', 20 questions) : répartition équilibrée selon les quotas horaires officiels du niveau
  if (isCollegeLevel(level)) {
    const spacedQueueCollege = getActiveRemediationQuestions(level);

    if (mode === 'targeted' && category) {
      return pickCollegeSubjectQuestions(level, category, TARGET_COUNT, usedIds, spacedQueueCollege, true);
    }

    const quotas = LEVEL_CURRICULUM_META[level].collegeDailyQuotas || {
      brevet_francais: 6,
      brevet_maths: 4,
      brevet_histoire_geo_emc: 4,
      brevet_sciences: 2,
      brevet_anglais: 2,
      brevet_espagnol: 2,
    };

    for (const [catKey, quota] of Object.entries(quotas) as [QuestionCategory, number][]) {
      if (!quota || quota <= 0) continue;
      const subjectQuestions = pickCollegeSubjectQuestions(
        level,
        catKey,
        quota,
        usedIds,
        spacedQueueCollege,
        true
      );
      rawSeries.push(...subjectQuestions);
    }

    return shuffleArray(rawSeries).map(q => prepareQuestion(q));
  }

  // 0. OBLIGATOIRE (Primaire) : intégrer entre 3 et 5 questions du niveau scolaire inférieur
  const lowerLevel = getLowerLevel(level);
  const lowerQuota = 3 + Math.floor(Math.random() * 3); // 3, 4 ou 5 questions

  if (lowerLevel !== level) {
    let lowerPool = ALL_QUESTIONS.filter(q => q.level === lowerLevel && !usedIds.has(q.id));
    if (category) {
      lowerPool = lowerPool.filter(q => q.category === category);
    } else {
      // En mode 'mixed', échantillonner au plus 1 question par catégorie afin d'équilibrer les matières
      // et éviter que les grandes banques (dictées, calcul mental, anglais) n'écrasent les autres
      const byCategory = new Map<QuestionCategory, Question[]>();
      for (const q of shuffleArray(lowerPool)) {
        const list = byCategory.get(q.category) || [];
        list.push(q);
        byCategory.set(q.category, list);
      }
      const onePerCat: Question[] = [];
      const leftovers: Question[] = [];
      for (const [, list] of shuffleArray(Array.from(byCategory.entries()))) {
        if (list.length > 0) onePerCat.push(list[0]);
        if (list.length > 1) leftovers.push(...list.slice(1));
      }
      lowerPool = [...onePerCat, ...shuffleArray(leftovers)];
    }
    const shuffledLower = category ? shuffleArray(lowerPool) : lowerPool;

    for (let i = 0; i < lowerQuota && i < shuffledLower.length; i++) {
      rawSeries.push(shuffledLower[i]);
      usedIds.add(shuffledLower[i].id);
    }

    // Si la catégorie est procédurale (tables, horloge, mesures) et a moins de questions statiques au niveau inférieur
    while (rawSeries.length < lowerQuota) {
      let procCat: QuestionCategory = category || 'maths_multiplication';
      if (
        procCat !== 'maths_multiplication' &&
        procCat !== 'maths_heure' &&
        procCat !== 'maths_grandeurs_mesures'
      ) {
        // Fallback sur le pool général du niveau inférieur si une catégorie purement statique en manque
        const fallbackLower = shuffleArray(
          ALL_QUESTIONS.filter(q => q.level === lowerLevel && !usedIds.has(q.id))
        );
        if (fallbackLower.length > 0) {
          rawSeries.push(fallbackLower[0]);
          usedIds.add(fallbackLower[0].id);
          continue;
        }
        procCat = 'maths_multiplication';
      }
      rawSeries.push(generateProceduralQuestion(lowerLevel, procCat));
    }
  }

  const spacedQueue = getActiveRemediationQuestions(level);

  // 1. Ajouter les questions prioritaires de la file de révision
  if (mode === 'mixed') {
    const fromSpaced = shuffleArray(
      spacedQueue.filter(q => !category || q.category === category)
    ).slice(0, 4);

    for (const q of fromSpaced) {
      if (rawSeries.length >= TARGET_COUNT) break;
      if (!usedIds.has(q.id)) {
        rawSeries.push(q);
        usedIds.add(q.id);
      }
    }
  }

  // 2. Si mode 'mixed', garantir 40% (8 questions sur 20) d'orthographe (Accords + Mots & Phrases Dubois-Buyse) + Géographie & Savoirs généraux
  if (mode === 'mixed') {
    // Inclure 2 dictées de mots Dubois-Buyse + 1 dictée de phrase Dubois-Buyse du niveau courant
    const dicteeWordsPool = shuffleArray(
      ALL_QUESTIONS.filter(
        q => q.level === level && q.category === 'orthographe_dictee' && !usedIds.has(q.id)
      )
    );
    for (let i = 0; i < 2 && i < dicteeWordsPool.length && rawSeries.length < TARGET_COUNT; i++) {
      rawSeries.push(dicteeWordsPool[i]);
      usedIds.add(dicteeWordsPool[i].id);
    }

    const dicteeSentencesPool = shuffleArray(
      ALL_QUESTIONS.filter(
        q => q.level === level && q.category === 'orthographe_dictee_phrases' && !usedIds.has(q.id)
      )
    );
    for (let i = 0; i < 1 && i < dicteeSentencesPool.length && rawSeries.length < TARGET_COUNT; i++) {
      rawSeries.push(dicteeSentencesPool[i]);
      usedIds.add(dicteeSentencesPool[i].id);
    }

    const orthoPool = shuffleArray(
      ALL_QUESTIONS.filter(
        q => q.level === level && q.category === 'orthographe_accords' && !usedIds.has(q.id)
      )
    );

    const neededOrtho =
      8 -
      rawSeries.filter(
        q =>
          q.category === 'orthographe_accords' ||
          q.category === 'orthographe_dictee' ||
          q.category === 'orthographe_dictee_phrases'
      ).length;
    for (let i = 0; i < neededOrtho && i < orthoPool.length && rawSeries.length < TARGET_COUNT; i++) {
      rawSeries.push(orthoPool[i]);
      usedIds.add(orthoPool[i].id);
    }

      // Garantir la présence des domaines clés variés + 2 automatismes procéduraux calibrés au niveau
      const guaranteedCategories: QuestionCategory[] = [
        'geographie_europe',
        'savoirs_generaux',
        'maths_calcul_mental',
        'anglais_initiation',
      ];
      for (const guaranteedCat of guaranteedCategories) {
        if (rawSeries.some(q => q.category === guaranteedCat)) continue;
        const catPool = shuffleArray(
          ALL_QUESTIONS.filter(
            q => q.level === level && q.category === guaranteedCat && !usedIds.has(q.id)
          )
        );
        if (catPool.length > 0 && rawSeries.length < TARGET_COUNT) {
          rawSeries.push(catPool[0]);
          usedIds.add(catPool[0].id);
        }
      }

      const mixedProcCats = shuffleArray<QuestionCategory>([
        'maths_calcul_mental',
        'maths_grandeurs_mesures',
        'conjugaison_present_general',
        'maths_heure',
        'maths_multiplication',
      ]).slice(0, 2);
      for (const pCat of mixedProcCats) {
        if (rawSeries.length < TARGET_COUNT) {
          const pq = generateProceduralQuestion(level, pCat);
          rawSeries.push(pq);
          usedIds.add(pq.id);
        }
      }
    } else if (
      category &&
      (category === 'maths_multiplication' ||
        category === 'maths_calcul_mental' ||
        category === 'maths_grandeurs_mesures' ||
        category === 'maths_heure' ||
        category === 'conjugaison_present_general' ||
        category === 'conjugaison_imparfait')
    ) {
      for (let p = 0; p < 4 && rawSeries.length < TARGET_COUNT; p++) {
        const pq = generateProceduralQuestion(level, category);
        rawSeries.push(pq);
        usedIds.add(pq.id);
      }
    }

  // 3. Questions de la banque selon le niveau et la catégorie
  let candidatePool = ALL_QUESTIONS.filter(q => q.level === level && !usedIds.has(q.id));
  if (category) {
    candidatePool = candidatePool.filter(q => q.category === category);
  } else if (mode === 'mixed') {
    // Le quota d'orthographe/dictée étant déjà servi à l'étape 2, remplir équitablement par catégorie
    // (Français, Géométrie, Mesures, Calcul mental, Histoire, Géographie, Savoirs, Anglais)
    candidatePool = candidatePool.filter(
      q =>
        q.category !== 'orthographe_dictee' &&
        q.category !== 'orthographe_dictee_phrases' &&
        q.category !== 'orthographe_accords'
    );
  }

  let shuffledCandidates: Question[];
  if (!category && mode === 'mixed') {
    // Échantillonnage tournant (round-robin) par catégorie pour que les banques de 45 questions
    // n'écrasent pas les banques de 10-15 questions (Histoire, Géométrie, Grammaire, Conjugaison)
    const byCat = new Map<QuestionCategory, Question[]>();
    for (const q of shuffleArray(candidatePool)) {
      const list = byCat.get(q.category) || [];
      list.push(q);
      byCat.set(q.category, list);
    }
    const catQueues = shuffleArray(Array.from(byCat.values()));
    shuffledCandidates = [];
    let addedInPass = true;
    let passIdx = 0;
    while (addedInPass) {
      addedInPass = false;
      for (const queue of catQueues) {
        if (passIdx < queue.length) {
          shuffledCandidates.push(queue[passIdx]);
          addedInPass = true;
        }
      }
      passIdx++;
    }
  } else {
    shuffledCandidates = shuffleArray(candidatePool);
  }

  for (const q of shuffledCandidates) {
    if (rawSeries.length >= TARGET_COUNT) break;
    rawSeries.push(q);
    usedIds.add(q.id);
  }

  // Si mode ciblé et pas encore 20 questions dans ce niveau, compléter avec d'autres niveaux primaires de la même catégorie
  if (category && rawSeries.length < TARGET_COUNT) {
    const otherLevelsPool = shuffleArray(
      ALL_QUESTIONS.filter(
        q => !isCollegeLevel(q.level) && q.category === category && !usedIds.has(q.id)
      )
    );

    for (const q of otherLevelsPool) {
      if (rawSeries.length >= TARGET_COUNT) break;
      rawSeries.push(q);
      usedIds.add(q.id);
    }
  }

  // 4. Si on n'a pas encore 20 questions, injecter des questions procédurales
  while (rawSeries.length < TARGET_COUNT) {
    let proceduralCat: QuestionCategory = category || 'maths_multiplication';
    if (category === 'savoirs_generaux') {
      proceduralCat = 'maths_heure';
    } else if (!category) {
      const procs: QuestionCategory[] = ['maths_multiplication', 'maths_heure', 'maths_grandeurs_mesures'];
      proceduralCat = procs[Math.floor(Math.random() * procs.length)];
    }
    const procQuestion = generateProceduralQuestion(level, proceduralCat);
    rawSeries.push(procQuestion);
  }

  // Mélange de l'ordre des questions ET mélange des options de chaque question
  return shuffleArray(rawSeries).map(q => prepareQuestion(q));
}

/**
 * Construit la série de rattrapage (2 questions seulement, 1 seule tentative par question)
 * Options systématiquement mélangées !
 */
export function buildPostGameCatchupSeries(level: Level): Question[] {
  const TARGET_COUNT = 2;
  const rawSeries: Question[] = [];
  const usedIds = new Set<string>();

  // 1. Lacunes actives en premier
  const spacedQueue = shuffleArray(getActiveRemediationQuestions(level));
  for (const q of spacedQueue.slice(0, TARGET_COUNT)) {
    rawSeries.push(q);
    usedIds.add(q.id);
  }

  // 2. Compléter avec les matières prioritaires du niveau
  if (rawSeries.length < TARGET_COUNT) {
    const priorityPool = shuffleArray(
      ALL_QUESTIONS.filter(
        q =>
          q.level === level &&
          (isCollegeLevel(level)
            ? q.category === 'brevet_francais' ||
              q.category === 'brevet_maths' ||
              q.category === 'brevet_histoire_geo_emc' ||
              q.category === 'brevet_sciences'
            : q.category === 'orthographe_accords' || q.category === 'geographie_europe') &&
          !usedIds.has(q.id)
      )
    );

    for (const q of priorityPool) {
      if (rawSeries.length >= TARGET_COUNT) break;
      rawSeries.push(q);
      usedIds.add(q.id);
    }
  }

  // 3. Compléter si besoin
  if (rawSeries.length < TARGET_COUNT) {
    const generalPool = shuffleArray(ALL_QUESTIONS.filter(q => q.level === level && !usedIds.has(q.id)));
    for (const q of generalPool) {
      if (rawSeries.length >= TARGET_COUNT) break;
      rawSeries.push(q);
      usedIds.add(q.id);
    }
  }

  return shuffleArray(rawSeries.slice(0, TARGET_COUNT)).map(q => prepareQuestion(q));
}
