import { LessonSheet } from '../cycleLessonSheets';

/**
 * 18 Fiches Mémo mono-matières dédiées au CM2 (préparation à l'entrée en 6ème).
 * Couvrent 100 % des attendus officiels C3-CM2-* (Éduscol / BO Cycle 3).
 */
export const CM2_LESSON_SHEETS: LessonSheet[] = [
  // =========================================================================
  // 1. FRANÇAIS CM2 (5 fiches)
  // =========================================================================
  {
    id: 'cm2_fr_present_futur_imparfait',
    title: 'Présent, futur simple et imparfait (CM2)',
    subtitle: 'Conjuguer les verbes réguliers, en -yer/-eler et irréguliers sans faute',
    subjectGroup: 'Français',
    icon: '✍️',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-ETRAV', 'C3-CM2-FR-CONJ', 'C3-CM2-FR-IMP'],
    categories: ['conjugaison_present_etre_avoir', 'conjugaison_present_general', 'conjugaison_imparfait'],
    keywords: ['présent', 'futur', 'imparfait', 'être', 'avoir', 'pouvoir', 'voir', '-yer', '-ier', '-eler', '-eter'],
    referentielSource: 'Éduscol — Attendus Conjugaison fin de CM2 (Cycle 3)',
    readingSeconds: 35,
    keyRule:
      'En CM2, on maîtrise le présent, le futur (toujours en -rai, -ras, -ra, -rons, -rez, -ront) et l’imparfait (-ais, -ais, -ait, -ions, -iez, -aient) pour tous les groupes, y compris les verbes en -ier/-yer et les radicaux irréguliers du futur (verr-, pourr-, fer-).',
    methodSteps: [
      'Présent : surveille les verbes du 3e groupe (ils peuvent, ils veulent, vous dites, vous faites) et les verbes en -oyer/-uyer (y → i devant e muet : j’essuie, nous essuyons).',
      'Futur : repère les radicaux irréguliers (voir → je verrai avec deux r ; pouvoir → je pourrai ; venir → je viendrai).',
      'Imparfait avec nous/vous : conserve le « i » ou le « y » du radical devant -ions/-iez (nous criions, vous pliiez, nous essuyions) !',
    ],
    visualTable: {
      caption: 'Pièges classiques de conjugaison en CM2',
      headers: ['Temps & verbe', 'Forme correcte', 'Point de vigilance'],
      rows: [
        ['Imparfait (crier / plier)', 'nous criions, vous pliiez', 'Deux « i » (radical + -ions/-iez)'],
        ['Imparfait (essuyer / payer)', 'nous essuyions, vous payiez', 'Garder « y + i » devant -ons/-ez'],
        ['Futur (voir / pouvoir)', 'il verra, ils pourront', 'Doubler le « r »'],
      ],
    },
    workedExample: {
      situation: '« Tandis que la pluie tombait, nous ... nos vêtements. (essuyer, imparfait) »',
      resolution:
        'Radical « essuy- » + terminaison « -ions » → « nous essuyions » (on garde bien y + i).',
    },
    trap: {
      wrong: 'Oublier le « i » de l’imparfait après i ou y (*nous crions, *vous essuyez au lieu de criions / essuyiez).',
      right: 'À l’imparfait avec nous/vous, ajoute TOUJOURS -ions / -iez au radical, même s’il finit déjà par i ou y !',
    },
    mnemonic:
      'À l’imparfait avec nous/vous, « crier » et « plier » mettent leurs deux lunettes « ii » (criions, pliiez) !',
  },
  {
    id: 'cm2_fr_passe_compose_simple',
    title: 'Passé composé, passé simple et accord du participe passé',
    subtitle: 'Les temps du récit au passé et la règle des auxiliaires être / avoir',
    subjectGroup: 'Français',
    icon: '⏳',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-CONJ'],
    categories: ['conjugaison_present_general'],
    keywords: ['passé simple', 'passé composé', 'participe passé', 'auxiliaire', 'narration', 'soudain', 'récit'],
    referentielSource: 'Éduscol — Temps du passé fin de CM2 (Cycle 3)',
    readingSeconds: 35,
    keyRule:
      'Le passé composé (auxiliaire présent + participe passé) et le passé simple (temps littéraire des actions soudaines aux 3es personnes : il/elle, ils/elles) racontent des actions achevées dans le passé.',
    methodSteps: [
      'Passé composé : avec l’auxiliaire ÊTRE, le participe passé s’accorde avec le sujet (Elles sont parties) ; avec AVOIR, il ne s’accorde pas avec le sujet (Elles ont parlé).',
      'Passé simple (1er groupe -er) : il chanta / ils chantèrent (accent grave sur è).',
      'Passé simple (2e/3e groupes) : en -i (il finit / ils finirent, il prit / ils prirent) ou en -u (il courut / ils coururent, il put / ils purent).',
    ],
    visualTable: {
      caption: 'Passé simple de narration (3es personnes CM2)',
      headers: ['Type de verbe', 'il / elle', 'ils / elles'],
      rows: [
        ['1er groupe (marcher)', 'il marcha', 'ils marchèrent'],
        ['2e groupe (bondir)', 'il bondit', 'ils bondirent'],
        ['3e gr. fréquents', 'il prit, il fit, il vint, il vit', 'ils prirent, ils firent, ils vinrent, ils virent'],
      ],
    },
    workedExample: {
      situation: '« Soudain, le renard ... un bruit dans les buissons. (entendre, passé simple) »',
      resolution:
        'Action soudaine au récit avec « le renard » (il) : « entendre » se conjugue en -i → « le renard entendit ».',
    },
    trap: {
      wrong: 'Ajouter un -t à la 3e personne du passé simple en -a (*il chanta-t) ou accorder le participe passé avec le sujet après « avoir ».',
      right: 'Au passé simple en -er, c’est « il chanta » sans t ; et « avoir » n’accorde jamais avec le sujet !',
    },
    mnemonic:
      'Au récit : Imparfait = le décor, Passé simple = « Soudain ! » l’action rapide (il chanta / il finit / ils chantèrent) !',
  },
  {
    id: 'cm2_fr_fonctions',
    title: 'Fonctions dans la phrase (sujet, COD, COI, compléments circonstanciels)',
    subtitle: 'Repérer sujet inversé, pronom COD et compléments déplaçables',
    subjectGroup: 'Français',
    icon: '🎯',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-SVC'],
    categories: ['grammaire_sujet_verbe_complement'],
    keywords: ['sujet', 'cod', 'coi', 'circonstanciel', 'complément', 'inversé', 'pronom', 'attribut', 'fonction'],
    referentielSource: 'Éduscol — Terminologie grammaticale Cycle 3 (CM2)',
    readingSeconds: 35,
    keyRule:
      'Dans une phrase, le sujet commande le verbe (même lorsqu’il est inversé après le verbe). Le COD et le COI complètent directement le verbe, alors que les compléments circonstanciels (temps, lieu, manière) peuvent être déplacés ou supprimés.',
    methodSteps: [
      '🔴 Trouve le verbe conjugué (« ne ... pas »), puis 🔵 trouve le sujet avec « Qui est-ce qui + verbe ? » (attention au sujet inversé : « Dans le ciel brillent les étoiles »).',
      '🟢 Teste si un complément est supprimable et déplaçable : oui → Complément Circonstanciel (CC).',
      'Sinon, pose « verbe + qui/quoi ? » → COD (parfois un pronom placé AVANT le verbe : « Il les observe ») ; « verbe + à qui / de quoi ? » → COI.',
    ],
    visualTable: {
      caption: 'Tests rapides des fonctions en CM2',
      headers: ['Fonction', 'Question / Indice', 'Déplaçable ?'],
      rows: [
        ['Sujet (parfois inversé)', '« Qui est-ce qui + verbe ? »', 'Commande l’accord'],
        ['COD (nom ou pronom le/la/les)', 'verbe + qui ? / quoi ?', 'Non'],
        ['COI (avec à / de)', 'verbe + à qui ? / de quoi ?', 'Non'],
        ['CC (Lieu / Temps / Manière)', 'où ? / quand ? / comment ?', 'Oui'],
      ],
    },
    workedExample: {
      situation: '« Le gardien les nourrit chaque matin. »',
      resolution:
        '🔴 Verbe : « nourrit ». 🔵 Sujet : « Le gardien ». 🟢 « les » = pronom COD (nourrit qui ?) ; « chaque matin » = CC de temps.',
    },
    trap: {
      wrong: 'Prendre un pronom COD (« le / la / les » devant le verbe) pour un sujet ou confondre un sujet inversé avec un COD.',
      right: 'Pose toujours « Qui est-ce qui fait l’action ? » avant d’identifier les compléments !',
    },
    mnemonic:
      'CC = Caméléon déplaçable ; COD = Direct ; COI = Indirect (préposition à / de) !',
  },
  {
    id: 'cm2_fr_classes_gn',
    title: 'Classes grammaticales et expansions du nom',
    subtitle: 'Enrichir le groupe nominal et articuler les propositions dans la phrase complexe',
    subjectGroup: 'Français',
    icon: '🧩',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-SYNT'],
    categories: ['grammaire_ordre_phrase'],
    keywords: ['proposition', 'subordonnée', 'relative', 'phrase complexe', 'expansion', 'complément du nom', 'adjectif', 'classe grammaticale', 'ordre'],
    referentielSource: 'Éduscol — Grammaire Cycle 3 (Classes & Expansions du nom)',
    readingSeconds: 35,
    keyRule:
      'Un nom noyau peut être enrichi par trois expansions : un adjectif épithète (un vieux livre), un complément du nom introduit par une préposition (un livre d’aventures) ou une proposition subordonnée relative (un livre qui passionne les élèves).',
    methodSteps: [
      'Distingue bien la classe grammaticale (nature fixe : nom, déterminant, adjectif, pronom, verbe, préposition, adverbe) de la fonction dans la phrase.',
      'Dans une phrase complexe (plusieurs verbes conjugués), repère le mot lien (qui, que, quand, parce que, mais) qui articule les deux propositions.',
      'Place toujours la proposition subordonnée relative (introduite par « qui / que / où ») juste après le nom qu’elle précise.',
    ],
    workedExample: {
      situation: 'Reconstruis : [qui] [J’ai lu] [le roman] [passionne] [toute la classe.]',
      resolution:
        'Le nom « le roman » est suivi de sa relative « qui passionne toute la classe. » → « J’ai lu le roman qui passionne toute la classe. »',
    },
    trap: {
      wrong: 'Éloigner la proposition relative (« qui… ») du nom qu’elle complète, ce qui rend la phrase bancale.',
      right: 'Colle toujours « qui / que » juste derrière le nom qu’il reprend !',
    },
    mnemonic:
      '3 façons d’habiller un nom : Adjectif (petit), Complément du nom (de bois), Relative (qui brille) !',
  },
  {
    id: 'cm2_fr_lexique',
    title: 'Lexique CM2 (préfixes/suffixes, sens propre et figuré, synonymes)',
    subtitle: 'Analyser la formation des mots et comprendre les nuances de sens',
    subjectGroup: 'Français',
    icon: '📚',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-LEX'],
    categories: ['lexique_synonymes'],
    keywords: ['synonyme', 'antonyme', 'préfixe', 'suffixe', 'radical', 'sens propre', 'sens figuré', 'registre', 'famille'],
    referentielSource: 'Éduscol — Lexique et formation des mots CM2',
    readingSeconds: 30,
    keyRule:
      'Un mot dérivé se compose d’un radical, parfois précédé d’un préfixe (qui change le sens : re-, dé-, in-) et suivi d’un suffixe (qui change souvent la classe grammaticale : -tion, -able, -ment). Un même mot peut avoir un sens propre (concret) et un sens figuré (imagé).',
    methodSteps: [
      'Vérifie la classe grammaticale avant de choisir un synonyme ou un antonyme (verbe ↔ verbe, adjectif ↔ adjectif, nom ↔ nom).',
      'Découpe un mot inconnu : préfixe + radical + suffixe (ex. in- + croy- + able = qu’on ne peut pas croire).',
      'Repère le contexte : « dévorer un gâteau » = sens propre ; « dévorer un roman » = sens figuré (lire avec passion).',
    ],
    workedExample: {
      situation: 'Dans « Il a le cœur sur la main », s’agit-il du sens propre ou du sens figuré ?',
      resolution:
        'C’est le sens figuré : l’expression imagée signifie qu’il est très généreux.',
    },
    trap: {
      wrong: 'Confondre un synonyme avec un mot de la même famille qui n’a pas la même nature (ex. « rapidité » pour « rapide »).',
      right: 'Un synonyme doit pouvoir remplacer le mot directement dans la phrase sans la casser !',
    },
    mnemonic:
      'PRÉfixe = avant (PRÉcède) ; SUFfixe = après (SUit) ; sens PROPRE = réel, sens FIGURÉ = imagé !',
  },

  // =========================================================================
  // 2. ORTHOGRAPHE & DICTÉE CM2 (4 fiches)
  // =========================================================================
  {
    id: 'cm2_orth_inf_part',
    title: 'Infinitif (-er) ou participe passé (-é) ?',
    subtitle: 'Le test infaillible de substitution et l’accord avec être ou avoir',
    subjectGroup: 'Orthographe',
    icon: '🪄',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['infinitif_participe'],
    keywords: ['infinitif', 'participe passé', '-er', '-é', 'vendre', 'vendu', 'mordre', 'mordu'],
    referentielSource: 'Éduscol — Orthographe verbale Cycle 3 (CM2)',
    readingSeconds: 35,
    keyRule:
      'Pour choisir entre -er (infinitif) et -é/-ée/-és/-ées (participe passé), remplace le verbe par un verbe du 3e groupe comme « vendre / vendu » (ou « mordre / mordu »).',
    methodSteps: [
      'Si tu peux dire « VENDRE » → écris l’infinitif en -ER (toujours après une préposition à, de, pour, sans, ou quand deux verbes se suivent : « Vous devez ranger »).',
      'Si tu peux dire « VENDU / VENDUE » → c’est le participe passé en -É.',
      'Vérifie l’auxiliaire : avec ÊTRE on accorde avec le sujet (Elle est montée) ; avec AVOIR on n’accorde pas avec le sujet (Ils ont traversé).',
    ],
    workedExample: {
      situation: '« Les randonneurs ont ... la montagne. (traverser / traversé / traversés) »',
      resolution:
        'On dit « ont VENDU » → participe passé. Avec l’auxiliaire « avoir » (ont), pas d’accord avec le sujet → « ont traversé ».',
    },
    trap: {
      wrong: 'Écrire *Vous devez rangé ou *Les randonneurs ont traversés.',
      right: 'Deux verbes qui se suivent → le 2e est à l’infinitif (-er) ; après « avoir » → jamais d’accord avec le sujet !',
    },
    mnemonic:
      '« VENDRE » = -ER ; « VENDU » = -É (accord avec Être, invariable avec le sujet après Avoir) !',
  },
  {
    id: 'cm2_orth_homophones',
    title: 'Homophones avancés (ces/ses, c’est/s’est, ou/où, leur/leurs, ce/se)',
    subtitle: 'Les tests de substitution fiables pour zéro faute en dictée CM2',
    subjectGroup: 'Orthographe',
    icon: '🔎',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['homophones'],
    keywords: ['homophone', 'homophones', 'ces/ses', 'c’est/s’est', 'ou/où', 'leur/leurs', 'ce/se', 'quel', 'sans', 's’en'],
    referentielSource: 'Éduscol — Orthographe grammaticale CM2',
    readingSeconds: 35,
    keyRule:
      'Chaque paire d’homophones se départage par un test précis : nature du mot suivant, passage au singulier/pluriel ou changement de personne.',
    methodSteps: [
      'ces / ses : « ses » = les siens (possession) ; « ces » = ceux-là qu’on montre du doigt.',
      'c’est / s’est : « c’est » = cela est ; « s’est » accompagne un verbe pronominal (il s’est levé → je me suis levé).',
      'leur / leurs : devant un VERBE, « leur » (= à eux) ne prend JAMAIS de -s ; devant un nom pluriel, on écrit « leurs ».',
    ],
    visualTable: {
      caption: 'Tests express des homophones CM2',
      headers: ['Paire', 'Test gagnant', 'Exemple'],
      rows: [
        ['ces / ses', 'ceux-là → ces | les siens → ses', 'Regarde ces oiseaux / Il range ses affaires'],
        ['c’est / s’est', 'cela est → c’est | me suis → s’est', 'C’est beau / Elle s’est entraînée'],
        ['ou / où', 'ou bien → ou | lieu/temps → où', 'Thé ou café ? / La ville où je vis'],
        ['leur / leurs', 'devant verbe → leur (sans s)', 'Ils rangent leurs livres, il leur parle'],
      ],
    },
    workedExample: {
      situation: '« Chloé ... entraînée ; ... grâce à son sérieux. (c’est / s’est) »',
      resolution:
        '« Je me suis entraînée » → « s’est entraînée ». « Cela est grâce à… » → « c’est grâce à ».',
    },
    trap: {
      wrong: 'Mettre un -s à « leur » devant un verbe (*le maître leurs parle) ou confondre « sans » (préposition) et « s’en ».',
      right: 'Devant un verbe, « leur » est un pronom invariable : jamais de -s !',
    },
    mnemonic:
      'SES = les Siens ; CES = Ceux-là ; « s’est » se conjugue avec « me suis » ; « leur » + verbe = sans S !',
  },
  {
    id: 'cm2_orth_accords',
    title: 'Accords complexes (sujet éloigné, attribut, pluriels particuliers)',
    subtitle: 'Sujet inversé, adjectifs de couleur, noms en -ou/-al et mots invariables',
    subjectGroup: 'Orthographe',
    icon: '⛓️',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['accords_gn', 'mots_invariables', 'general'],
    keywords: ['accord', 'attribut', 'sujet inversé', 'couleur', 'pluriel', 'bijou', 'invariable', 'bientôt', 'cependant'],
    referentielSource: 'Éduscol — Chaînes d’accords complexes fin de CM2',
    readingSeconds: 35,
    keyRule:
      'En CM2, on accorde le verbe même quand le sujet est éloigné ou inversé après le verbe, et on accorde l’attribut du sujet avec le sujet. Les adjectifs de couleur composés (bleu clair) ou issus de noms (marron, orange) restent invariables.',
    methodSteps: [
      'Sujet inversé : cherche qui fait l’action même après le verbe (« Au loin brillent les lumières » → sujet pluriel = -ent).',
      'Adjectifs de couleur : simples (bleus, vertes) s’accordent ; composés (bleu clair, vert pomme) ou issus d’un fruit/pierre (orange, marron, turquoise) sont INVARIABLES (sauf rose, mauve, fauve, pourpre).',
      'Pluriels & invariables : 7 noms en -ou prennent -x (bijou, caillou, chou, genou, hibou, joujou, pou) ; mémorise les mots invariables fréquents (bientôt, cependant, aussitôt, néanmoins).',
    ],
    workedExample: {
      situation: '« Des robes ... (bleu clair) » et « Au loin ... les lumières. (briller) »',
      resolution:
        'Couleur composée → invariable : « des robes bleu clair ». Sujet inversé « les lumières » (pluriel) → « brillent ».',
    },
    trap: {
      wrong: 'Écrire *des robes bleues claires ou *des chaussures oranges.',
      right: 'Dès qu’une couleur a deux mots (bleu clair) ou vient d’un fruit (orange, marron), elle ne prend JAMAIS de -s !',
    },
    mnemonic:
      'Couleur à 2 mots ou venue d’un fruit = zéro accord ! Et les 7 -ou en X : bijou, caillou, chou, genou, hibou, joujou, pou !',
  },
  {
    id: 'cm2_orth_dictee',
    title: 'Méthode Dictée CM2 (relecture ciblée et échelle Dubois-Buyse)',
    subtitle: 'Stratégie de relecture en 4 passages pour éliminer les fautes d’étourderie',
    subjectGroup: 'Orthographe',
    icon: '🎧',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-FR-DICM', 'C3-CM2-FR-DICP'],
    categories: ['orthographe_dictee', 'orthographe_dictee_phrases'],
    keywords: ['dictée', 'dubois-buyse', 'relecture', 'accords', 'homophones'],
    referentielSource: 'Échelle Dubois-Buyse (Échelons 20 à 23 — CM2) & Éduscol',
    readingSeconds: 30,
    keyRule:
      'En CM2, une dictée réussie repose sur une relecture méthodique : on vérifie séparément le sens, les accords dans les groupes nominaux, les accords sujet-verbe et les homophones.',
    methodSteps: [
      '1️⃣ Écoute la phrase complète pour identifier le temps (présent, imparfait, passé composé) et les sujets.',
      '2️⃣ Vérifie l’orthographe lexicale : doubles consonnes, accents (é/è/ê), préfixes/suffixes et lettres muettes.',
      '3️⃣ Passe au peigne fin les chaînes d’accords : GN (-e/-s/-x), verbes (-ent/-aient), participes passés (-é/-er) et homophones (c’est/s’est, ces/ses).',
    ],
    workedExample: {
      situation: '« Ces jeunes exploratrices sont arrivées tôt et elles ont observé les étoiles. »',
      resolution:
        '« Ces » (démonstratif), « arrivées » (être → accord féminin pluriel), « observé » (avoir → invariable avec le sujet).',
    },
    trap: {
      wrong: 'Relire toute la dictée « en bloc » sans chercher un type d’erreur précis à la fois.',
      right: 'Fais 3 mini-scans rapides : 1) Noms/Adjectifs, 2) Verbes & Participes, 3) Homophones !',
    },
    mnemonic:
      'Scan 3 étoiles avant de valider : ⭐ Accords GN ➔ ⭐ Verbes/Participes ➔ ⭐ Homophones & Accents !',
  },

  // =========================================================================
  // 3. MATHÉMATIQUES CM2 (5 fiches)
  // =========================================================================
  {
    id: 'cm2_ma_calcul_decimaux',
    title: 'Grands nombres, opérations et nombres décimaux',
    subtitle: 'Comparer, additionner, multiplier/diviser par 10, 100, 1 000 et astuces mentales',
    subjectGroup: 'Mathématiques',
    icon: '🧠',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-MA-CALC', 'C3-CM2-MA-MULT'],
    categories: ['maths_calcul_mental', 'maths_multiplication'],
    keywords: ['décimal', 'décimaux', 'virgule', 'dixième', 'centième', 'complément', 'multiplier', 'diviser', 'priorité', 'parenthèse', 'astuce', 'comparaison', 'double', 'moitié'],
    referentielSource: 'Éduscol — Nombres et calculs fin de CM2 (Cycle 3)',
    readingSeconds: 35,
    keyRule:
      'Un nombre décimal associe une partie entière et une partie décimale (dixièmes, centièmes, millièmes). Multiplier par 10, 100 ou 1 000 décale les chiffres vers la gauche (la virgule recule à droite) ; diviser décale vers la droite.',
    methodSteps: [
      'Pour comparer deux décimaux (ex. 4,9 et 4,12), écris-les avec le même nombre de décimales : 4,90 > 4,12.',
      'Pour additionner ou soustraire des décimaux, aligne les virgules (dixièmes avec dixièmes, centièmes avec centièmes).',
      'Astuces CM2 : × 0,5 = moitié (÷ 2) ; × 25 = (÷ 4) × 100 ; +199 = +200 − 1 ; parenthèses toujours prioritaires !',
    ],
    visualTable: {
      caption: 'Décalages et astuces mentales CM2',
      headers: ['Opération', 'Méthode rapide', 'Exemple'],
      rows: [
        ['× 10 / × 100 / × 1 000', 'Décaler de 1, 2 ou 3 rangs à droite', '3,45 × 10 = 34,5 • 0,8 × 100 = 80'],
        ['÷ 10 / ÷ 100', 'Décaler de 1 ou 2 rangs à gauche', '48 ÷ 10 = 4,8 • 7 ÷ 100 = 0,07'],
        ['× 0,5 et × 25', '× 0,5 = ÷ 2  |  × 25 = (÷ 4) × 100', '36 × 0,5 = 18 • 12 × 25 = 300'],
      ],
    },
    workedExample: {
      situation: 'Calcule 10 − 3,75 et compare 4,9 et 4,12.',
      resolution:
        'De 3,75 à 4 il manque 0,25 ; de 4 à 10 il manque 6 → 6,25. Et 4,9 = 4,90 > 4,12.',
    },
    trap: {
      wrong: 'Croire que 4,12 > 4,9 parce que 12 > 9, ou écrire 3,45 × 10 = *3,450.',
      right: 'Ajoute des zéros utiles pour comparer (4,90 vs 4,12), et n’ajoute JAMAIS un 0 derrière la virgule pour × 10 !',
    },
    mnemonic:
      'Pour comparer des décimaux, donne-leur la même taille avec des zéros à droite (4,90 > 4,12) !',
  },
  {
    id: 'cm2_ma_fractions',
    title: 'Fractions : partage, comparaison et équivalences décimales',
    subtitle: 'Prendre une fraction d’une quantité et relier fractions et décimaux',
    subjectGroup: 'Mathématiques',
    icon: '🍰',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-MA-CALC'],
    categories: ['maths_calcul_mental'],
    keywords: ['fraction', 'fractions', 'numérateur', 'dénominateur', 'tiers', 'quart', 'demi', '1/2', '1/4', '3/4', '2/5'],
    referentielSource: 'Éduscol — Fractions et décimaux CM2 (Cycle 3)',
    readingSeconds: 35,
    keyRule:
      'Dans une fraction, le dénominateur (en bas) indique en combien de parts égales l’unité est partagée et le numérateur (en haut) indique combien de parts on prend. On additionne facilement des fractions de même dénominateur.',
    methodSteps: [
      'Prendre une fraction d’un nombre (ex. les 2/5 de 35) : 1) DIVISE par le bas (35 ÷ 5 = 7), 2) MULTIPLIE par le haut (7 × 2 = 14).',
      'Fractions usuelles à connaître : 1/2 = 0,5 ; 1/4 = 0,25 ; 3/4 = 0,75 ; 1/10 = 0,1 ; 1/100 = 0,01.',
      'Pour additionner 1/2 + 1/4, mets-les au même dénominateur : 1/2 = 2/4, donc 2/4 + 1/4 = 3/4.',
    ],
    visualTable: {
      caption: 'Équivalences fractions ↔ décimaux ↔ minutes',
      headers: ['Fraction', 'Décimal', 'Fraction d’heure (60 min)'],
      rows: [
        ['1/2 (un demi)', '0,5', '30 min'],
        ['1/4 (un quart)', '0,25', '15 min'],
        ['3/4 (trois quarts)', '0,75', '45 min'],
        ['1/10 (un dixième)', '0,1', '6 min'],
      ],
    },
    workedExample: {
      situation: 'Combien valent les 2/5 de 35 billes ?',
      resolution:
        'Un cinquième de 35 = 35 ÷ 5 = 7 billes. Deux cinquièmes = 2 × 7 = 14 billes.',
    },
    trap: {
      wrong: 'Additionner les dénominateurs ensemble (*1/2 + 1/4 = 2/6).',
      right: 'On n’additionne JAMAIS les dénominateurs : on transforme d’abord en parts de même taille (2/4 + 1/4 = 3/4) !',
    },
    mnemonic:
      'Dénominateur = D comme DIVISER (par le bas), Numérateur = multiplier par le haut !',
  },
  {
    id: 'cm2_ma_proportionnalite',
    title: 'Proportionnalité, règle de trois et pourcentages usuels (10 %, 25 %, 50 %)',
    subtitle: 'Passage à l’unité, linéarité, vitesses constantes et remises en %',
    subjectGroup: 'Mathématiques',
    icon: '⚖️',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-MA-CALC'],
    categories: ['maths_calcul_mental'],
    keywords: ['proportionnalité', 'pourcentage', 'pourcentages', '%', 'réduction', 'soldé', 'vitesse', 'moyenne', 'règle de trois'],
    referentielSource: 'Éduscol — Proportionnalité et pourcentages fin de CM2',
    readingSeconds: 35,
    keyRule:
      'Deux grandeurs sont proportionnelles quand on multiplie ou divise l’une et l’autre par le même nombre. Un pourcentage est une proportion sur 100 : 50 % = la moitié (÷ 2), 25 % = le quart (÷ 4), 10 % = le dixième (÷ 10).',
    methodSteps: [
      'Linéarité : si la quantité est multipliée par 3 (de 5 kg à 15 kg), multiplie aussi le prix par 3 !',
      'Passage à l’unité : si le coefficient n’est pas évident, calcule d’abord pour 1 unité, puis multiplie par la quantité voulue.',
      'Pourcentages mentaux : 50 % = ÷ 2 ; 25 % = ÷ 4 ; 10 % = ÷ 10 ; 20 % = 2 × (10 %). Pour une réduction de −25 %, soustrais ce quart au prix initial.',
    ],
    visualTable: {
      caption: 'Pourcentages usuels en CM2',
      headers: ['Pourcentage', 'Calcul mental', 'Exemple sur 120 €'],
      rows: [
        ['50 %', '÷ 2 (moitié)', '60 €'],
        ['25 %', '÷ 4 (quart)', '30 €'],
        ['10 %', '÷ 10 (dixième)', '12 €'],
        ['20 %', '2 × (÷ 10)', '24 €'],
      ],
    },
    workedExample: {
      situation: 'Un jeu à 40 € est soldé à −25 %. Quel est son nouveau prix ?',
      resolution:
        '25 % de 40 € = 40 ÷ 4 = 10 € de réduction. Nouveau prix : 40 − 10 = 30 €.',
    },
    trap: {
      wrong: 'Donner le montant de la réduction (10 €) au lieu du nouveau prix soldé (30 €), ou additionner au lieu de multiplier.',
      right: 'Relis la question finale (« montant de la réduction » ou « nouveau prix » ?) et utilise toujours × ou ÷ en proportionnalité !',
    },
    mnemonic:
      '50 % = moitié (÷2), 25 % = quart (÷4), 10 % = un rang vers la gauche (÷10) !',
  },
  {
    id: 'cm2_ma_mesures_aires',
    title: 'Conversions, périmètres, aires et durées',
    subtitle: 'Tableaux de conversion, formules carré/rectangle/triangle et calculs en base 60',
    subjectGroup: 'Mathématiques',
    icon: '📏',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-MA-MES', 'C3-CM2-MA-HEUR'],
    categories: ['maths_grandeurs_mesures', 'maths_heure'],
    keywords: ['conversion', 'périmètre', 'aire', 'surface', 'durée', 'heure', 'minute', 'm²', 'cm²', 'litre', 'kilomètre', 'gramme', 'ruban'],
    referentielSource: 'Éduscol — Grandeurs et mesures fin de CM2 (Cycle 3)',
    readingSeconds: 35,
    keyRule:
      'Le périmètre mesure la longueur du contour (en cm, m) et l’aire mesure la surface intérieure (en cm², m²). Pour les durées, on calcule en base 60 : 1 h = 60 min et 1 min = 60 s.',
    methodSteps: [
      'Convertis toujours toutes les longueurs dans la même unité avant de calculer (1 km = 1 000 m, 1 m = 100 cm, 1 L = 100 cL = 1 000 mL).',
      'Rectangle (L × l) : Périmètre = 2 × (L + l) ; Aire = L × l. Carré (côté c) : P = 4 × c ; A = c × c. Triangle rectangle : A = (a × b) ÷ 2.',
      'Durées : passe par l’heure pile avec des bonds (ex. 14h40 → 15h00 = +20 min, puis 15h00 → 16h15 = +1h15 → total 1h35).',
    ],
    visualTable: {
      caption: 'Formules clés Périmètre vs Aire (CM2)',
      headers: ['Figure', 'Périmètre (tour)', 'Aire (surface)'],
      rows: [
        ['Carré (côté c)', '4 × c', 'c × c'],
        ['Rectangle (L, l)', '2 × (L + l)', 'L × l'],
        ['Triangle rectangle (a, b)', 'a + b + c', '(a × b) ÷ 2'],
      ],
    },
    workedExample: {
      situation: 'Un triangle rectangle a des côtés de l’angle droit de 6 cm et 4 cm. Quelle est son aire ?',
      resolution:
        'Aire = (6 × 4) ÷ 2 = 24 ÷ 2 = 12 cm².',
    },
    trap: {
      wrong: 'Oublier de diviser par 2 pour l’aire d’un triangle rectangle, ou confondre cm et cm².',
      right: 'Un triangle rectangle est la MOITIÉ d’un rectangle : divise toujours par 2 et mets l’exposant « ² » pour une aire !',
    },
    mnemonic:
      'Périmètre = la clôture autour du champ (m) ; Aire = le gazon à l’intérieur (m²) !',
  },
  {
    id: 'cm2_ma_geometrie',
    title: 'Angles, droites parallèles/perpendiculaires, symétrie et solides',
    subtitle: 'Propriétés géométriques rigoureuses pour préparer la 6ème',
    subjectGroup: 'Mathématiques',
    icon: '📐',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-MA-GEOM'],
    categories: ['maths_geometrie'],
    keywords: ['angle', 'aigu', 'obtus', 'droit', 'parallèle', 'perpendiculaire', 'symétrie', 'solide', 'cube', 'pavé', 'prisme', 'pyramide', 'cercle', 'rayon', 'diamètre', 'triangle'],
    referentielSource: 'Éduscol — Espace et géométrie fin de CM2 (Cycle 3)',
    readingSeconds: 35,
    keyRule:
      'Un angle se classe par rapport à l’angle droit (90°) : aigu (< 90°), droit (= 90°), obtus (> 90° et < 180°), plat (= 180°). Deux droites perpendiculaires à une même troisième droite sont parallèles entre elles.',
    methodSteps: [
      'Droites : perpendiculaires (⊥) = angle droit à l’équerre ; parallèles (//) = écartement constant, ne se coupent jamais.',
      'Polygones & cercle : repère les codages (traits égaux, carré d’angle droit) ; dans un cercle, Diamètre = 2 × Rayon.',
      'Symétrie axiale & solides : par pliage sur l’axe, les figures se superposent (longueurs et angles conservés) ; sur un solide, compte faces, arêtes et sommets (pavé/cube : 6 faces, 12 arêtes, 8 sommets).',
    ],
    workedExample: {
      situation: 'Un angle mesure 125°. Quelle est sa nature ? Et si un cercle a un rayon de 4,5 cm, quel est son diamètre ?',
      resolution:
        '125° > 90° et < 180° → angle obtus. Diamètre = 2 × 4,5 = 9 cm.',
    },
    trap: {
      wrong: 'Confondre angle aigu et angle obtus, ou prendre le rayon pour le diamètre.',
      right: 'Aigu = plus fermé que l’équerre (< 90°), Obtus = plus ouvert (> 90°) ; et le Diamètre est toujours le DOUBLE du Rayon !',
    },
    mnemonic:
      'Aigu = pointu (< 90°) ; Droit = équerre (90°) ; Obtus = grand ouvert (> 90°) ; Diamètre = Double du Rayon !',
  },

  // =========================================================================
  // 4. HISTOIRE, GÉOGRAPHIE, SCIENCES/EMC & ANGLAIS CM2 (4 fiches)
  // =========================================================================
  {
    id: 'cm2_hist_reperes',
    title: 'Grandes périodes et repères historiques CM2',
    subtitle: 'De la Révolution française (1789) au XXe siècle et à la construction européenne',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🏰',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-HG-HIST'],
    categories: ['histoire_frise'],
    keywords: ['révolution', '1789', 'république', 'napoléon', 'industriel', 'guerre mondiale', '1914', '1945', 'union européenne', 'siècle', 'frise'],
    referentielSource: 'BO Cycle 3 — Programme Histoire CM2',
    readingSeconds: 40,
    keyRule:
      'Le programme d’Histoire de CM2 couvre l’Époque contemporaine : la Révolution française (1789) et l’Empire, l’âge industriel au XIXe siècle, l’installation de la République (école gratuite/laïque de Jules Ferry), les deux guerres mondiales et la construction de l’Union européenne.',
    methodSteps: [
      'Retiens les dates piliers : 1789 (Révolution, DDHC), 1848 (abolition de l’esclavage), 1881–1882 (lois Jules Ferry), 1914–1918 (1re Guerre mondiale), 1939–1945 (2de Guerre mondiale), 1957 (traité de Rome).',
      'Pour trouver le siècle d’une année positive, ajoute +1 aux centaines (ex. 1789 → 17 + 1 = XVIIIe siècle ; 1945 → XXe siècle), sauf pour les années finissant par 00 (1900 = XIXe).',
      'Relie chaque avancée à son époque : droit de vote des femmes (1944), Sécurité sociale (1945), euro (2002).',
    ],
    visualTable: {
      caption: 'Repères incontournables d’Histoire CM2',
      headers: ['Date', 'Événement clé', 'Siècle'],
      rows: [
        ['1789', 'Prise de la Bastille & DDHC (fin de la monarchie absolue)', 'XVIIIe s.'],
        ['1848 • 1881–1882', 'Abolition de l’esclavage • École gratuite, laïque et obligatoire', 'XIXe s.'],
        ['1914–1918 • 1939–1945', '1re et 2de Guerres mondiales (Résistance, Libération)', 'XXe s.'],
        ['1957 • 1992', 'Traité de Rome (CEE) • Traité de Maastricht (Union européenne)', 'XXe s.'],
      ],
    },
    workedExample: {
      situation: 'À quel siècle appartient l’année 1789 et quelle grande période commence cette année-là ?',
      resolution:
        '17 + 1 = XVIIIe siècle ; 1789 marque le passage des Temps modernes à l’Époque contemporaine.',
    },
    trap: {
      wrong: 'Dire que 1789 est au XVIIe siècle ou confondre 1914–1918 et 1939–1945.',
      right: 'Ajoute toujours +1 au nombre de centaines (1789 → XVIIIe, 1914 → XXe) !',
    },
    mnemonic:
      'Les 4 jalons de l’Époque contemporaine : 1789 (Liberté) ➔ 1882 (École) ➔ 1914/1945 (Guerres) ➔ 1957 (Europe de paix) !',
  },
  {
    id: 'cm2_geo_europe',
    title: 'Géographie : France, pays et capitales d’Europe',
    subtitle: 'Localiser les États européens, leurs capitales et les grands repères de l’UE',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🗺️',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-HG-GEO'],
    categories: ['geographie_europe'],
    keywords: ['europe', 'union européenne', 'capitale', 'pays', 'france', 'fleuve', 'mer', 'océan', 'carte'],
    referentielSource: 'BO Cycle 3 — Géographie CM2 (France & Europe)',
    readingSeconds: 35,
    keyRule:
      'Le continent européen compte une cinquantaine de pays, dont 27 États membres de l’Union européenne (sièges principaux à Bruxelles et Strasbourg). La France se situe au carrefour de l’Europe de l’Ouest.',
    methodSteps: [
      'Situe la France et ses 6 voisins directs : Belgique (Bruxelles), Luxembourg, Allemagne (Berlin), Suisse (Berne), Italie (Rome), Espagne (Madrid).',
      'Repère les grands ensembles : péninsule Ibérique (Espagne + Portugal/Lisbonne), Europe du Nord (Norvège/Oslo, Suède/Stockholm, Finlande/Helsinki, Danemark/Copenhague), Europe centrale et orientale (Pologne/Varsovie, Autriche/Vienne, Grèce/Athènes).',
      'Distingue toujours continent européen (~50 pays) et Union européenne (27 États membres).',
    ],
    workedExample: {
      situation: 'Quelles sont les capitales de la Suisse, de la Pologne et de la Grèce ?',
      resolution:
        'Suisse → Berne ; Pologne → Varsovie ; Grèce → Athènes.',
    },
    trap: {
      wrong: 'Confondre Genève ou Zurich avec Berne (capitale fédérale de la Suisse), ou croire que tous les pays d’Europe sont dans l’UE.',
      right: 'Capitale de la Suisse = BERNE ; et la Suisse, la Norvège ou le Royaume-Uni sont en Europe sans être dans l’UE !',
    },
    mnemonic:
      'En Scandinavie d’Ouest en Est : N - S - F = Norvège (Oslo) ➔ Suède (Stockholm) ➔ Finlande (Helsinki) !',
  },
  {
    id: 'cm2_sciences_emc',
    title: 'Sciences, vivant et enseignement moral et civique',
    subtitle: 'Énergie, matière, corps humain, système solaire et valeurs de la République',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🌍',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-CULT-GEN'],
    categories: ['savoirs_generaux'],
    keywords: ['sciences', 'énergie', 'matière', 'vivant', 'cellule', 'planète', 'système solaire', 'république', 'citoyen', 'laïcité', 'démocratie', 'emc'],
    referentielSource: 'BO Cycle 3 — Sciences & Technologie et EMC (CM2)',
    readingSeconds: 35,
    keyRule:
      'En CM2, les sciences expliquent le fonctionnement du vivant (nutrition, respiration, biodiversité), la matière et les sources d’énergie (renouvelables ou fossiles), tandis que l’EMC approfondit la démocratie, la laïcité et les symboles de la République française.',
    methodSteps: [
      'Énergies : distingue les énergies renouvelables (solaire, éolienne, hydraulique) des énergies fossiles épuisables (pétrole, charbon, gaz).',
      'Terre & Vivant : la Terre tourne sur elle-même en 24 h (jour/nuit) et autour du Soleil en 365,25 jours (saisons) ; tous les êtres vivants sont formés de cellules.',
      'EMC : la République française est indivisible, laïque, démocratique et sociale ; sa devise est « Liberté, Égalité, Fraternité » et son hymne est La Marseillaise.',
    ],
    workedExample: {
      situation: 'Quelle est la différence entre la rotation de la Terre sur elle-même et sa révolution autour du Soleil ?',
      resolution:
        'La rotation sur elle-même dure 24 h et crée l’alternance jour/nuit ; la révolution autour du Soleil dure 1 an (365 jours) et explique les saisons.',
    },
    trap: {
      wrong: 'Confondre le mouvement qui cause les saisons (révolution en 1 an) avec celui qui cause le jour et la nuit (rotation en 24 h).',
      right: '24 h sur elle-même = jour/nuit ; 1 an autour du Soleil = saisons !',
    },
    mnemonic:
      '« Rotation = Toupie (24 h, jour/nuit) » ; « Révolution = Tour complet du Soleil (1 an, saisons) » !',
  },
  {
    id: 'cm2_en_a1plus',
    title: 'Anglais CM2 (A1+ : routines, questions, can, vocabulaire)',
    subtitle: 'Poser des questions simples, exprimer ses capacités et ordonner une phrase anglaise',
    subjectGroup: 'Anglais',
    icon: '🇬🇧',
    levels: ['CM2'],
    competenceCodes: ['C3-CM2-LV-ANG'],
    categories: ['anglais_initiation'],
    keywords: ['anglais', 'can', 'like', 'do', 'does', 'what', 'where', 'when', 'how', 'routine', 'weather', 'time'],
    referentielSource: 'BO Langues vivantes Cycle 3 & Repères CECRL A1+',
    readingSeconds: 35,
    keyRule:
      'En CM2 (niveau A1+), on construit des phrases affirmatives, négatives et interrogatives simples : « Do you like…? », « Can you…? », « I am… / He is… », sans oublier le -s à la 3e personne du singulier au présent simple (he plays, she likes).',
    methodSteps: [
      'Questions fréquentes : What (quoi), Where (où), When (quand), Who (qui), How old (quel âge), How many (combien).',
      'Capacité avec CAN : invariable à toutes les personnes (I can swim, She can run, Can you play? / I can’t fly).',
      'Ordre des mots : Sujet + Verbe + (Adjectif invariable) + Nom. N’oublie pas la majuscule à « I », aux jours (Monday) et aux mois (January).',
    ],
    visualTable: {
      caption: 'Structures clés d’Anglais CM2 (A1+)',
      headers: ['Objectif', 'Structure', 'Exemple'],
      rows: [
        ['Capacité', 'Sujet + can / can’t + verbe', 'She can play the piano.'],
        ['Goûts', 'Do you like…? / He likes…', 'Yes, I do. / He likes apples.'],
        ['Routine / Heure', 'at + heure • on + jour', 'I get up at seven on Monday.'],
      ],
    },
    workedExample: {
      situation: 'Complète : « ... you speak English? — Yes, I ...! »',
      resolution:
        'Pour exprimer une capacité, on utilise le modal « Can » → « Can you speak English? — Yes, I can! »',
    },
    trap: {
      wrong: 'Ajouter un -s à « can » avec he/she (*She cans swim) ou accorder l’adjectif (*two blues cars).',
      right: '« Can » ne prend JAMAIS de -s, et les adjectifs anglais sont toujours invariables et placés AVANT le nom !',
    },
    mnemonic:
      'Au présent simple, seul « He / She / It » porte un S (she likes) — mais « CAN » et les adjectifs n’en portent JAMAIS !',
  },
];

export const CM2_SHEET_BY_ID: Record<string, LessonSheet> = Object.fromEntries(
  CM2_LESSON_SHEETS.map((s) => [s.id, s])
);
