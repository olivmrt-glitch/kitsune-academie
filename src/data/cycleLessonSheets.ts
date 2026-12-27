import { Level, QuestionCategory } from '../types';
import { Cm1SheetSubjectGroup } from './cm1LessonSheets';

export type LessonSheetSubjectGroup =
  | Cm1SheetSubjectGroup
  | 'Sciences'
  | 'Langues';

export interface LessonSheet {
  id: string;
  title: string;
  subtitle: string;
  subjectGroup: LessonSheetSubjectGroup;
  icon: string;
  /** Niveaux concernés (optionnel pour compatibilité directe avec Cm1LessonSheet) */
  levels?: Level[];
  competenceCodes: string[];
  /** Préfixes de codes compétences pour matcher un cycle complet */
  competencePrefixes?: string[];
  categories: QuestionCategory[];
  orthoSubTypes?: Array<
    'infinitif_participe' | 'accords_gn' | 'homophones' | 'mots_invariables' | 'general'
  >;
  /** Mots-clés discriminants pour affiner le choix quand plusieurs fiches partagent une catégorie */
  keywords?: string[];
  referentielSource: string;
  readingSeconds: number;
  /** Bloc 1 : L'essentiel à retenir (2–4 lignes max) */
  keyRule: string;
  /** Bloc 2 : Méthode pas-à-pas + tableau visuel optionnel + exemple résolu */
  methodSteps: string[];
  visualTable?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  workedExample: {
    situation: string;
    resolution: string;
  };
  /** Bloc 3 : Le piège fréquent vs bon réflexe */
  trap: {
    wrong: string;
    right: string;
  };
  /** Bloc 4 : Astuce mnémotechnique */
  mnemonic: string;
  /** Indique une micro-fiche assemblée automatiquement en secours */
  isAutoSynthesized?: boolean;
}

/**
 * 24 Fiches Mémo piliers transversales couvrant Cycle 2 (CE1–CE2),
 * Cycle 3 (CM2–6ème, en complément des 20 fiches CM1) et Cycle 4 (5ème–4ème–3ème).
 * Conformes aux attendus Éduscol / BO.
 */
export const CYCLE_LESSON_SHEETS: LessonSheet[] = [
  // =========================================================================
  // CYCLE 2 (CE1, CE2) — 8 FICHES PILIERS
  // =========================================================================
  {
    id: 'c2_fr_accords_gn',
    title: 'Accords dans le groupe nominal',
    subtitle: 'Masculin / féminin et singulier / pluriel (déterminant + nom + adjectif)',
    subjectGroup: 'Orthographe',
    icon: '🏷️',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-ORTH', 'C2-CE2-FR-ORTH'],
    competencePrefixes: ['C2-CE1-FR-ORTH', 'C2-CE2-FR-ORTH'],
    categories: ['orthographe_accords', 'orthographe_dictee', 'orthographe_dictee_phrases'],
    orthoSubTypes: ['accords_gn'],
    keywords: ['accord', 'pluriel', 'féminin', 'adjectif', 'groupe nominal', 'déterminant'],
    referentielSource: 'Éduscol — Attendus Cycle 2 (CE1–CE2)',
    readingSeconds: 30,
    keyRule:
      'Dans un groupe nominal, le déterminant donne le genre (masculin ou féminin) et le nombre (singulier ou pluriel) au nom et aux adjectifs qui l’accompagnent.',
    methodSteps: [
      'Repère le déterminant : « un / le » (masculin), « une / la » (féminin), « des / les / mes » (pluriel).',
      'Au féminin, ajoute le plus souvent un « -e » à l’adjectif (petit → petite).',
      'Au pluriel, ajoute « -s » (ou « -x » pour les mots en -eau, -au, -eu comme beaux, chevaux).',
    ],
    visualTable: {
      caption: 'Chaîne d’accord dans le groupe nominal',
      headers: ['Genre & Nombre', 'Exemple'],
      rows: [
        ['Masculin singulier', 'un petit chat noir'],
        ['Féminin singulier', 'une petite chatte noire'],
        ['Masculin pluriel', 'des petits chats noirs'],
        ['Féminin pluriel', 'des petites chattes noires'],
      ],
    },
    workedExample: {
      situation: 'Accorde : « des fleur... bleu... »',
      resolution:
        '« des » indique le pluriel et « fleur » est féminin → « des fleurs bleues » (e du féminin + s du pluriel).',
    },
    trap: {
      wrong: 'Accorder seulement le nom et oublier l’adjectif (*des fleurs bleu).',
      right: 'Fais la chaîne d’accord : tous les mots du groupe portent le même uniforme !',
    },
    mnemonic:
      'Le déterminant est le chef de train : s’il met un « s » ou un « e », tous les wagons le suivent !',
  },
  {
    id: 'c2_fr_accord_sv',
    title: 'L’accord sujet–verbe',
    subtitle: 'Trouver qui fait l’action pour choisir la bonne terminaison',
    subjectGroup: 'Français',
    icon: '🎯',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-SVC', 'C2-CE2-FR-SVC'],
    competencePrefixes: ['C2-CE1-FR-SVC', 'C2-CE2-FR-SVC'],
    categories: ['grammaire_sujet_verbe_complement', 'grammaire_ordre_phrase', 'orthographe_accords'],
    keywords: ['sujet', 'verbe', 'qui est-ce qui', 'accord sujet', 'terminaison'],
    referentielSource: 'Éduscol — Attendus Grammaire Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Le verbe s’accorde toujours avec son sujet. Si le sujet est au pluriel (ils / elles), le verbe prend la marque du pluriel « -nt » (souvent « -ent » qui ne s’entend pas !).',
    methodSteps: [
      'Trouve d’abord le verbe conjugué (l’action) en mettant la phrase à la forme négative (« ne ... pas »).',
      'Pose la question « Qui est-ce qui + verbe ? » pour repérer le groupe sujet.',
      'Remplace le sujet par un pronom (il, elle, ils, elles) pour choisir la terminaison du verbe.',
    ],
    workedExample: {
      situation: '« Les oiseaux chant... dans le jardin. »',
      resolution:
        'Qui est-ce qui chante ? « Les oiseaux » = ils (pluriel) → « Les oiseaux chantent » (-ent).',
    },
    trap: {
      wrong: 'Mettre un « -s » à la fin d’un verbe au pluriel (*les chiens aboies).',
      right: 'Le « -s » du pluriel est pour les noms ; les verbes au pluriel avec ils/elles finissent par « -nt » !',
    },
    mnemonic:
      'Les noms prennent un « S », mais les poules du verbe « picorENT » avec « -NT » !',
  },
  {
    id: 'c2_fr_homophones',
    title: 'Homophones fréquents : a/à, et/est, son/sont, on/ont',
    subtitle: 'Des petits mots qui se prononcent pareil mais s’écrivent différemment',
    subjectGroup: 'Orthographe',
    icon: '🔀',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-ETRAV', 'C2-CE2-FR-ETRAV'],
    competencePrefixes: ['C2-CE1-FR-ETRAV', 'C2-CE2-FR-ETRAV'],
    categories: ['orthographe_accords', 'conjugaison_present_etre_avoir'],
    orthoSubTypes: ['homophones'],
    keywords: ['homophone', 'a/à', 'et/est', 'son/sont', 'on/ont', 'avait', 'était', 'avaient', 'étaient'],
    referentielSource: 'Éduscol — Orthographe grammaticale Cycle 2',
    readingSeconds: 35,
    keyRule:
      'Pour ne pas confondre deux homophones, on teste si c’est un verbe (avoir ou être) en essayant de le remplacer par son imparfait (« avait / était / avaient / étaient »).',
    methodSteps: [
      'a / à : si tu peux dire « avait », écris « a » (verbe avoir) ; sinon écris « à » avec accent.',
      'est / et : si tu peux dire « était », écris « est » (verbe être) ; si c’est « et puis », écris « et ».',
      'sont / son et ont / on : si tu peux dire « étaient » → « sont » ; « avaient » → « ont ».',
    ],
    visualTable: {
      caption: 'Le test magique de remplacement',
      headers: ['Verbe (imparfait possible)', 'Autre mot'],
      rows: [
        ['a (avait)', 'à (préposition : à Paris)'],
        ['est (était)', 'et (et puis : pain et beurre)'],
        ['sont (étaient)', 'son (le sien : son vélo)'],
        ['ont (avaient)', 'on (pronom : il / on joue)'],
      ],
    },
    workedExample: {
      situation: '« Léo ... pris ... sac ... il va ... l’école. »',
      resolution:
        '« avait pris » → a ; « le sien » → son ; « et puis » → et ; pas « avait l’école » → à.',
    },
    trap: {
      wrong: 'Écrire *Il à faim ou *Elle et gentille.',
      right: 'Teste toujours à l’imparfait : « Il avait faim » (a), « Elle était gentille » (est) !',
    },
    mnemonic:
      'Si tu peux voyager dans le passé (avait / était / avaient / étaient), c’est le VERBE sans accent !',
  },
  {
    id: 'c2_fr_conjugaison',
    title: 'Conjugaison de base : présent, futur et imparfait',
    subtitle: 'Reconnaître le temps et appliquer les terminaisons régulières',
    subjectGroup: 'Français',
    icon: '✍️',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-CONJ', 'C2-CE2-FR-CONJ', 'C2-CE1-FR-IMP', 'C2-CE2-FR-IMP'],
    competencePrefixes: ['C2-CE1-FR-CONJ', 'C2-CE2-FR-CONJ', 'C2-CE1-FR-IMP', 'C2-CE2-FR-IMP'],
    categories: ['conjugaison_present_general', 'conjugaison_imparfait', 'conjugaison_present_etre_avoir'],
    keywords: ['présent', 'futur', 'imparfait', 'conjugue', 'verbe', 'terminaison'],
    referentielSource: 'Éduscol — Conjugaison Cycle 2 (CE1–CE2)',
    readingSeconds: 35,
    keyRule:
      'Un verbe change de terminaison selon le moment (hier = imparfait, aujourd’hui = présent, demain = futur) et selon la personne (je, tu, il, nous, vous, ils).',
    methodSteps: [
      'Repère l’indice de temps : « Aujourd’hui » (présent), « Demain » (futur, on entend le R), « Autrefois » (imparfait).',
      'Repère le pronom sujet : avec « tu », il y a toujours un -s ; avec « nous » → -ons ; avec « vous » → -ez.',
      'Vérifie les verbes fréquents : être, avoir, aller, faire, dire, venir, pouvoir, voir.',
    ],
    visualTable: {
      caption: 'Terminaisons des verbes en -er (chanter)',
      headers: ['Temps', 'je / tu / il', 'nous / vous / ils'],
      rows: [
        ['Présent', '-e, -es, -e', '-ons, -ez, -ent'],
        ['Futur', '-rai, -ras, -ra', '-rons, -rez, -ront'],
        ['Imparfait', '-ais, -ais, -ait', '-ions, -iez, -aient'],
      ],
    },
    workedExample: {
      situation: '« Demain, nous (jouer) dans la cour. »',
      resolution:
        '« Demain » = futur. On garde l’infinitif « jouer » + « -ons » → « nous jouerons ».',
    },
    trap: {
      wrong: 'Oublier le « e » muet au futur des verbes en -er (*je jou-rai au lieu de je jouerai).',
      right: 'Au futur des verbes en -er, garde toujours tout l’infinitif avant d’ajouter la terminaison !',
    },
    mnemonic:
      '« Tu » promène son « S », « Nous » aime « -ONS », « Vous » aime « -EZ », et le futur fait gronder son « R » !',
  },
  {
    id: 'c2_ma_add_sub',
    title: 'Addition et soustraction posées avec retenue',
    subtitle: 'Bien aligner unités, dizaines et centaines pour calculer sans erreur',
    subjectGroup: 'Mathématiques',
    icon: '➕',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-CALC', 'C2-CE2-MA-CALC'],
    competencePrefixes: ['C2-CE1-MA-CALC', 'C2-CE2-MA-CALC'],
    categories: ['maths_calcul_mental'],
    keywords: ['addition', 'soustraction', 'retenue', 'dizaine', 'centaine', 'somme', 'différence'],
    referentielSource: 'Éduscol — Nombres et calculs Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Pour additionner ou soustraire en colonne, on aligne toujours les unités sous les unités, les dizaines sous les dizaines et on commence par la colonne de droite (les unités).',
    methodSteps: [
      'Écris 1 chiffre par carreau en alignant à droite (colonne U, puis D, puis C).',
      'Addition : si une colonne dépasse 9 (ex. 7 + 5 = 12), écris 2 et mets la retenue +1 en haut de la colonne suivante.',
      'Soustraction : si le chiffre du haut est trop petit, casse une dizaine (ajoute 10 en haut et +1 en bas dans la colonne de gauche).',
    ],
    workedExample: {
      situation: 'Calcule 47 + 38 et 62 − 27.',
      resolution:
        '47 + 38 : 7 + 8 = 15 (je pose 5, je retiens 1) ; 4 + 3 + 1 = 8 → 85. Pour 62 − 27 : 12 − 7 = 5, puis 6 − (2 + 1) = 3 → 35.',
    },
    trap: {
      wrong: 'Inverser les chiffres dans une soustraction (*faire 7 − 2 au lieu de 12 − 7 dans 62 − 27).',
      right: 'On enlève toujours le nombre du BAS à celui du HAUT, jamais l’inverse !',
    },
    mnemonic:
      'On commence toujours par les Unités (à droite), comme on ouvre un cadeau par le ruban !',
  },
  {
    id: 'c2_ma_multiplication',
    title: 'Sens de la multiplication et astuces des tables',
    subtitle: 'Addition répétée, commutativité et repères rapides',
    subjectGroup: 'Mathématiques',
    icon: '✖️',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-MULT', 'C2-CE2-MA-MULT'],
    competencePrefixes: ['C2-CE1-MA-MULT', 'C2-CE2-MA-MULT'],
    categories: ['maths_multiplication'],
    keywords: ['multiplication', 'table', 'fois', 'produit', 'double', 'quadrillage'],
    referentielSource: 'Éduscol — Faits numériques Cycle 2 (tables 2 à 9)',
    readingSeconds: 30,
    keyRule:
      'Multiplier, c’est additionner plusieurs fois le même nombre : 4 × 6 = 6 + 6 + 6 + 6 = 24. On peut inverser l’ordre des deux nombres : 4 × 6 = 6 × 4.',
    methodSteps: [
      'Table de 2 : c’est le double. Table de 4 : c’est le double du double.',
      'Table de 5 : le résultat finit toujours par 0 (nombre pair) ou 5 (nombre impair).',
      'Table de 10 : ajoute un 0 à droite. Table de 9 : fais × 10 puis enlève 1 fois le nombre !',
    ],
    workedExample: {
      situation: 'Combien font 6 × 9 ?',
      resolution:
        'Je calcule 6 × 10 = 60, puis j’enlève 6 : 60 − 6 = 54.',
    },
    trap: {
      wrong: 'Confondre 4 × 3 (qui vaut 12) avec 4 + 3 (qui vaut 7).',
      right: 'Le signe « × » veut dire « fois » : 4 × 3, c’est 4 paquets de 3 !',
    },
    mnemonic:
      'Si tu connais un produit à l’endroit, tu le connais à l’envers (7 × 3 = 3 × 7 = 21) : ça divise les tables par deux !',
  },
  {
    id: 'c2_ma_heure_duree',
    title: 'Lire l’heure et calculer une durée simple',
    subtitle: 'Petite aiguille, grande aiguille et minutes de 5 en 5',
    subjectGroup: 'Mathématiques',
    icon: '⏰',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-HEUR', 'C2-CE2-MA-HEUR'],
    competencePrefixes: ['C2-CE1-MA-HEUR', 'C2-CE2-MA-HEUR'],
    categories: ['maths_heure'],
    keywords: ['heure', 'minute', 'horloge', 'aiguille', 'durée', 'quart', 'demie'],
    referentielSource: 'Éduscol — Grandeurs temporelles Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Sur une horloge, la petite aiguille indique les heures (1 à 12) et la grande aiguille indique les minutes en comptant de 5 en 5 (1 heure = 60 minutes).',
    methodSteps: [
      'Lis d’abord la petite aiguille : prends le nombre qu’elle vient de dépasser.',
      'Lis la grande aiguille en multipliant le chiffre par 5 (sur le 3 → 15 min ; sur le 6 → 30 min ; sur le 9 → 45 min).',
      'Pour l’après-midi (après 12 h), ajoute 12 à l’heure du matin (3 h → 15 h).',
    ],
    workedExample: {
      situation: 'Il est 9 h 40. Quelle heure sera-t-il dans 30 minutes ?',
      resolution:
        'Il manque 20 min pour arriver à 10 h 00, puis il reste 10 min → 10 h 10.',
    },
    trap: {
      wrong: 'Croire qu’une heure compte 100 minutes ou lire la grande aiguille comme les heures.',
      right: 'Retiens : 1 h = 60 min, demi-heure = 30 min, quart d’heure = 15 min !',
    },
    mnemonic:
      'Petite aiguille = Petit mot (Heure) ; Grande aiguille = Grand mot (Minutes de 5 en 5) !',
  },
  {
    id: 'c2_ma_mesures',
    title: 'Mesures de longueurs et masses (m/cm, kg/g)',
    subtitle: 'Choisir la bonne unité et convertir facilement',
    subjectGroup: 'Mathématiques',
    icon: '📏',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-MES', 'C2-CE2-MA-MES'],
    competencePrefixes: ['C2-CE1-MA-MES', 'C2-CE2-MA-MES'],
    categories: ['maths_grandeurs_mesures'],
    keywords: ['mètre', 'centimètre', 'kilomètre', 'gramme', 'kilogramme', 'longueur', 'masse', 'mesure', 'convertir'],
    referentielSource: 'Éduscol — Grandeurs et mesures Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Pour comparer ou additionner deux mesures, elles doivent être dans la même unité : 1 m = 100 cm, 1 km = 1 000 m et 1 kg = 1 000 g.',
    methodSteps: [
      'Identifie la grandeur : longueur (mm, cm, m, km) ou masse (g, kg).',
      'Pour passer des mètres aux centimètres, ajoute deux zéros (× 100).',
      'Pour passer des kilogrammes aux grammes (ou km en m), ajoute trois zéros (× 1 000).',
    ],
    visualTable: {
      caption: 'Équivalences clés du Cycle 2',
      headers: ['Longueurs', 'Masses'],
      rows: [
        ['1 cm = 10 mm', '1 kg = 1 000 g'],
        ['1 m = 100 cm', '½ kg = 500 g'],
        ['1 km = 1 000 m', '¼ kg = 250 g'],
      ],
    },
    workedExample: {
      situation: 'Convertis 3 m 25 cm en centimètres.',
      resolution: '3 m = 300 cm, donc 300 cm + 25 cm = 325 cm.',
    },
    trap: {
      wrong: 'Additionner directement 2 m + 30 cm = *32.',
      right: 'Convertis toujours dans la plus petite unité avant de calculer : 200 cm + 30 cm = 230 cm !',
    },
    mnemonic:
      '« Centi » veut dire 100 (1 m = 100 cm) et « Kilo » veut dire 1 000 (1 kg = 1 000 g, 1 km = 1 000 m) !',
  },

  // =========================================================================
  // CYCLE 3 (CM2, 6ÈME) — 8 FICHES PILIERS (EN COMPLÉMENT DES 20 FICHES CM1)
  // =========================================================================
  {
    id: 'c3_fr_passe_compose',
    title: 'Passé composé et accord du participe passé',
    subtitle: 'Auxiliaire être ou avoir : quand accorder le participe passé ?',
    subjectGroup: 'Français',
    icon: '⏳',
    levels: ['CM2', '6EME'],
    competenceCodes: ['C3-CM2-FR-CONJ', 'C3-CM2-FR-ORTH', 'C3-6E-FR-LANG'],
    competencePrefixes: ['C3-CM2-FR-CONJ', 'C3-6E-FR-LANG'],
    categories: ['conjugaison_present_general', 'orthographe_accords', 'brevet_francais'],
    orthoSubTypes: ['infinitif_participe'],
    keywords: ['passé composé', 'participe passé', 'auxiliaire', 'être', 'avoir', 'accord du participe', '-é', '-er'],
    referentielSource: 'Éduscol — Attendus Cycle 3 (CM2–6ème)',
    readingSeconds: 35,
    keyRule:
      'Le passé composé se forme avec l’auxiliaire « être » ou « avoir » au présent + le participe passé. Avec « être », le participe passé s’accorde toujours avec le sujet ; avec « avoir », il ne s’accorde jamais avec le sujet.',
    methodSteps: [
      'Repère l’auxiliaire devant le participe passé : est-ce « être » (est, sont) ou « avoir » (a, ont) ?',
      'Avec « être » : accorde en genre et en nombre avec le sujet (Elles sont parties).',
      'Avec « avoir » : en Cycle 3, laisse le participe invariable si le COD est après le verbe (Elles ont mangé des pommes).',
    ],
    workedExample: {
      situation: 'Accorde : « Les randonneuses sont (arriver) puis elles ont (installer) leur tente. »',
      resolution:
        '« sont » (être) → arrivées (féminin pluriel) ; « ont » (avoir, COD après) → installé.',
    },
    trap: {
      wrong: 'Accorder avec le sujet après « avoir » (*Elles ont mangées).',
      right: 'Avec « avoir », le sujet ne commande JAMAIS le participe passé !',
    },
    mnemonic:
      '« Être » est généreux : il donne l’accord au sujet. « Avoir » est avare : il ne donne rien au sujet !',
  },
  {
    id: 'c3_fr_fonctions',
    title: 'Fonctions dans la phrase : Sujet, COD, COI, CC',
    subtitle: 'Distinguer les compléments essentiels du verbe et les circonstances',
    subjectGroup: 'Français',
    icon: '🧩',
    levels: ['CM2', '6EME'],
    competenceCodes: ['C3-CM2-FR-SVC', 'C3-CM2-FR-SYNT', 'C3-6E-FR-LANG'],
    competencePrefixes: ['C3-CM2-FR-SVC', 'C3-CM2-FR-SYNT', 'C3-6E-FR-LANG'],
    categories: ['grammaire_sujet_verbe_complement', 'grammaire_ordre_phrase', 'brevet_francais'],
    keywords: ['cod', 'coi', 'circonstanciel', 'complément', 'fonction', 'sujet', 'attribut'],
    referentielSource: 'Éduscol — Terminologie grammaticale Cycle 3',
    readingSeconds: 35,
    keyRule:
      'Dans une phrase, le COD et le COI complètent directement le verbe (on ne peut pas les déplacer), tandis que les compléments circonstanciels (temps, lieu, manière) sont déplaçables et supprimables.',
    methodSteps: [
      'Trouve le verbe conjugué et le sujet (« Qui est-ce qui ? »).',
      'Teste si le complément se supprime/déplace : si OUI → Complément Circonstanciel (où ? quand ? comment ?).',
      'Sinon, pose « verbe + qui/quoi ? » → COD ; « verbe + à qui / de quoi ? » (avec préposition) → COI.',
    ],
    visualTable: {
      caption: 'Repères rapides des fonctions',
      headers: ['Fonction', 'Question après le verbe', 'Déplaçable ?'],
      rows: [
        ['COD', 'qui ? / quoi ? (direct)', 'Non'],
        ['COI', 'à qui ? / de quoi ? (préposition)', 'Non'],
        ['CC (Temps/Lieu/Manière)', 'quand ? / où ? / comment ?', 'Oui'],
      ],
    },
    workedExample: {
      situation: '« Ce matin, Clara offre un livre à son frère. »',
      resolution:
        '« Ce matin » = CC de temps ; « Clara » = sujet ; « un livre » = COD (offre quoi ?) ; « à son frère » = COI (à qui ?).',
    },
    trap: {
      wrong: 'Confondre un COD avec un sujet placé après le verbe ou un attribut après « être ».',
      right: 'Après un verbe d’état (être, sembler, devenir), c’est un Attribut du sujet, jamais un COD !',
    },
    mnemonic:
      'CC = « Caméléon Mobile » (on le déplace) ; COD = Direct ; COI = Indirect (avec à / de) !',
  },
  {
    id: 'c3_fr_homophones',
    title: 'Homophones avancés : ces/ses, c’est/s’est, ou/où, leur/leurs',
    subtitle: 'Les tests de substitution fiables pour zéro faute en dictée',
    subjectGroup: 'Orthographe',
    icon: '🔎',
    levels: ['CM2', '6EME'],
    competenceCodes: ['C3-CM2-FR-ORTH', 'C3-6E-FR-LANG'],
    competencePrefixes: ['C3-CM2-FR-ORTH'],
    categories: ['orthographe_accords', 'brevet_francais'],
    orthoSubTypes: ['homophones'],
    keywords: ['homophone', 'ces', 'ses', "c'est", "s'est", 'ou', 'où', 'leur', 'leurs', 'ce', 'se'],
    referentielSource: 'Éduscol — Orthographe Cycle 3 (CM2–6ème)',
    readingSeconds: 35,
    keyRule:
      'Chaque paire d’homophones se distingue en remplaçant le mot par un équivalent grammatical précis (singulier, autre temps ou « ou bien »).',
    methodSteps: [
      'ces / ses : « ses » = les siens (possessif) ; « ces » = ceux-là qu’on montre du doigt (démonstratif).',
      'c’est / s’est : « c’est » = cela est ; « s’est » est toujours suivi d’un participe passé (il s’est levé → je me suis levé).',
      'ou / où : « ou » = ou bien (choix) ; « où » indique le lieu ou le temps. « leur » devant un verbe ne prend JAMAIS de -s.',
    ],
    workedExample: {
      situation: '« Il ... blessé à la main ... il tient ... affaires. »',
      resolution:
        '« je me suis blessé » → s’est ; lieu → où ; « les siennes » → ses affaires.',
    },
    trap: {
      wrong: 'Mettre un -s à « leur » devant un verbe (*Je leurs parle).',
      right: 'Devant un verbe, « leur » (= à eux) est un pronom invariable : « Je leur parle » sans -s !',
    },
    mnemonic:
      '« S’est » se conjugue avec « me suis » ; « Où » porte son petit chapeau-toit pour montrer un lieu !',
  },
  {
    id: 'c3_ma_fractions_decimaux',
    title: 'Fractions et écriture décimale',
    subtitle: 'Passer d’une fraction décimale au nombre à virgule et comparer',
    subjectGroup: 'Mathématiques',
    icon: '🍰',
    levels: ['CM2', '6EME'],
    competenceCodes: ['C3-CM2-MA-CALC', 'C3-6E-MA-NUM'],
    competencePrefixes: ['C3-CM2-MA-CALC', 'C3-6E-MA-NUM'],
    categories: ['maths_calcul_mental', 'brevet_maths'],
    keywords: ['fraction', 'décimal', 'dixième', 'centième', 'virgule', 'numérateur', 'dénominateur', 'comparer'],
    referentielSource: 'Éduscol — Nombres et calculs Cycle 3 • MathALÉA 6N10–6N30',
    readingSeconds: 35,
    keyRule:
      'Une fraction décimale (dénominateur 10, 100, 1 000) s’écrit directement sous forme décimale : 1/10 = 0,1 (dixième), 1/100 = 0,01 (centième), 1/2 = 0,5, 1/4 = 0,25, 3/4 = 0,75.',
    methodSteps: [
      'Repère la partie entière (avant la virgule), puis les dixièmes (1er chiffre), les centièmes (2e) et les millièmes (3e).',
      'Pour comparer deux décimaux, compare d’abord la partie entière, puis chiffre par chiffre après la virgule (ajoute des zéros utiles si besoin).',
      'Pour diviser par 10, 100 ou 1 000, décale les chiffres de 1, 2 ou 3 rangs vers la droite.',
    ],
    workedExample: {
      situation: 'Compare 4,2 et 4,18 puis écris 35/100 en nombre décimal.',
      resolution:
        '4,2 = 4,20 et 20 > 18 donc 4,2 > 4,18. Et 35/100 = 0,35.',
    },
    trap: {
      wrong: 'Croire que 4,18 > 4,2 parce que 18 > 2.',
      right: 'Complète toujours au même nombre de décimales : 4,20 > 4,18 !',
    },
    mnemonic:
      'Pour comparer des décimaux, habille-les de zéros à droite pour qu’ils aient la même longueur !',
  },
  {
    id: 'c3_ma_proportionnalite',
    title: 'Proportionnalité et pourcentages simples',
    subtitle: 'Passage à l’unité, coefficient et repères 10 %, 25 %, 50 %',
    subjectGroup: 'Mathématiques',
    icon: '⚖️',
    levels: ['CM2', '6EME'],
    competenceCodes: ['C3-6E-MA-PROP', 'C3-CM2-MA-MULT'],
    competencePrefixes: ['C3-6E-MA-PROP'],
    categories: ['maths_calcul_mental', 'maths_multiplication', 'brevet_maths'],
    keywords: ['proportionnalité', 'pourcentage', '10 %', '25 %', '50 %', 'unité', 'coefficient', 'échelle'],
    referentielSource: 'Éduscol — Proportionnalité Cycle 3 • MathALÉA 6P10',
    readingSeconds: 35,
    keyRule:
      'Deux grandeurs sont proportionnelles quand on passe de l’une à l’autre en multipliant toujours par le même nombre (coefficient). Un pourcentage est une proportion sur 100.',
    methodSteps: [
      'Passage à l’unité : calcule d’abord la valeur pour 1 objet, puis multiplie par la quantité voulue.',
      'Linéarité : si la quantité est doublée (× 2) ou triplée (× 3), le prix est aussi multiplié par 2 ou 3.',
      'Pourcentages rapides : 50 % = ÷ 2 ; 25 % = ÷ 4 ; 10 % = ÷ 10 ; 20 % = 2 × 10 %.',
    ],
    visualTable: {
      caption: 'Pourcentages mentaux incontournables',
      headers: ['Pourcentage', 'Calcul rapide', 'Exemple sur 80 €'],
      rows: [
        ['50 % (moitié)', '÷ 2', '40 €'],
        ['25 % (quart)', '÷ 4', '20 €'],
        ['10 % (dixième)', '÷ 10', '8 €'],
        ['75 % (trois quarts)', '3 × (÷ 4)', '60 €'],
      ],
    },
    workedExample: {
      situation: '3 cahiers coûtent 6 €. Combien coûtent 5 cahiers ? Et 25 % de 60 € ?',
      resolution:
        '1 cahier = 6 ÷ 3 = 2 €, donc 5 cahiers = 5 × 2 = 10 €. Et 25 % de 60 € = 60 ÷ 4 = 15 €.',
    },
    trap: {
      wrong: 'Additionner un écart au lieu de multiplier (ex. ajouter +2 € pour passer de 3 à 5 cahiers).',
      right: 'En proportionnalité, on utilise toujours la multiplication ou la division !',
    },
    mnemonic:
      '50 % = moitié (÷2), 25 % = quart (÷4), 10 % = un zéro en moins (÷10) !',
  },
  {
    id: 'c3_ma_perimetres_aires',
    title: 'Périmètres et aires (carré, rectangle, triangle rectangle)',
    subtitle: 'Ne plus confondre le tour (longueur) et la surface (intérieur)',
    subjectGroup: 'Mathématiques',
    icon: '📐',
    levels: ['CM2', '6EME'],
    competenceCodes: ['C3-CM2-MA-MES', 'C3-6E-MA-GEOM'],
    competencePrefixes: ['C3-CM2-MA-MES'],
    categories: ['maths_grandeurs_mesures', 'brevet_maths'],
    keywords: ['périmètre', 'aire', 'surface', 'rectangle', 'carré', 'triangle rectangle', 'm²', 'cm²'],
    referentielSource: 'Éduscol — Grandeurs et mesures Cycle 3 • MathALÉA 6M20',
    readingSeconds: 35,
    keyRule:
      'Le périmètre mesure la longueur du contour (en cm, m) : on additionne tous les côtés. L’aire mesure la surface intérieure (en cm², m²) : on multiplie deux dimensions.',
    methodSteps: [
      'Vérifie d’abord que toutes les longueurs sont dans la même unité.',
      'Carré de côté c : Périmètre = 4 × c ; Aire = c × c.',
      'Rectangle (L × l) : Périmètre = 2 × (L + l) ; Aire = L × l. Triangle rectangle : Aire = (a × b) ÷ 2.',
    ],
    workedExample: {
      situation: 'Un rectangle mesure 8 cm sur 3 cm. Calcule son périmètre et son aire.',
      resolution:
        'Périmètre = 2 × (8 + 3) = 22 cm. Aire = 8 × 3 = 24 cm².',
    },
    trap: {
      wrong: 'Oublier de diviser par 2 pour l’aire d’un triangle rectangle, ou confondre cm et cm².',
      right: 'Un triangle rectangle est la MOITIÉ d’un rectangle : divise toujours par 2, et écris l’aire avec un « ² » !',
    },
    mnemonic:
      'Périmètre = la clôture autour du champ (m) ; Aire = le gazon à l’intérieur (m²) !',
  },
  {
    id: 'c3_ma_angles_symetrie',
    title: 'Angles et symétrie axiale',
    subtitle: 'Nature d’un angle, mesure en degrés et réflexion par pliage',
    subjectGroup: 'Mathématiques',
    icon: '🧭',
    levels: ['CM2', '6EME'],
    competenceCodes: ['C3-CM2-MA-GEOM', 'C3-6E-MA-GEOM'],
    competencePrefixes: ['C3-CM2-MA-GEOM', 'C3-6E-MA-GEOM'],
    categories: ['maths_geometrie', 'brevet_maths'],
    keywords: ['angle', 'aigu', 'obtus', 'droit', 'plat', 'rapporteur', 'symétrie', 'axe', 'médiatrice'],
    referentielSource: 'Éduscol — Espace et géométrie Cycle 3 • MathALÉA 6G20',
    readingSeconds: 35,
    keyRule:
      'Un angle se mesure en degrés (°) : aigu (< 90°), droit (= 90°), obtus (entre 90° et 180°), plat (= 180°). Deux figures symétriques par rapport à un axe se superposent exactement par pliage.',
    methodSteps: [
      'Compare toujours l’angle à l’angle droit (90°) pour ne pas te tromper de graduation sur le rapporteur.',
      'En symétrie axiale, l’axe est la médiatrice du segment [MM’] : il passe par le milieu et lui est perpendiculaire.',
      'La symétrie axiale conserve les longueurs, les angles, le parallélisme et les aires.',
    ],
    workedExample: {
      situation: 'Un angle mesure 125°. Quelle est sa nature ? Quelle est la longueur du symétrique d’un segment de 6 cm ?',
      resolution:
        '125° est compris entre 90° et 180° → angle obtus. Le symétrique mesure aussi 6 cm (conservation des longueurs).',
    },
    trap: {
      wrong: 'Lire la mauvaise échelle du rapporteur (ex. lire 130° pour un angle visiblement aigu de 50°).',
      right: 'Vérifie à l’œil avant d’écrire : plus fermé que l’équerre → moins de 90° ; plus ouvert → plus de 90° !',
    },
    mnemonic:
      'Aigu = pointu (< 90°) ; Droit = équerre (90°) ; Obtus = grand ouvert (> 90°) !',
  },
  {
    id: 'c3_hg_reperes_europe',
    title: 'Grands repères historiques et géographie de l’Europe',
    subtitle: 'Les 5 grandes périodes et les repères de l’Union européenne',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🗺️',
    levels: ['CM2', '6EME'],
    competenceCodes: ['C3-CM2-HG-HIST', 'C3-CM2-HG-GEO', 'C3-6E-HG-ANT'],
    competencePrefixes: ['C3-CM2-HG', 'C3-6E-HG'],
    categories: ['histoire_frise', 'geographie_europe', 'brevet_histoire_geo_emc'],
    keywords: ['frise', 'période', 'antiquité', 'moyen âge', 'révolution', 'europe', 'capitale', 'union européenne'],
    referentielSource: 'Éduscol — Histoire-Géographie Cycle 3 (CM2–6ème)',
    readingSeconds: 35,
    keyRule:
      'La frise historique comprend la Préhistoire puis 4 périodes : Antiquité (écriture, −3 500), Moyen Âge (476), Temps modernes (1492) et Époque contemporaine (1789). L’Union européenne réunit 27 États membres.',
    methodSteps: [
      'Situe chaque événement dans sa période grâce aux dates charnières : 476, 1492, 1789.',
      'Pour les siècles, prends les centaines et ajoute +1 (ex. 1789 → 17 + 1 = XVIIIe siècle), sauf pour les années en 00 (1800 = XVIIIe).',
      'Repère les voisins de la France et leurs capitales : Espagne (Madrid), Italie (Rome), Allemagne (Berlin), Belgique (Bruxelles).',
    ],
    workedExample: {
      situation: 'À quel siècle appartient l’année 1492 et quelle période commence alors ?',
      resolution:
        '14 + 1 = XVe siècle ; 1492 marque le passage du Moyen Âge aux Temps modernes.',
    },
    trap: {
      wrong: 'Dire que 1789 est au XVIIe siècle ou confondre continent européen (~50 pays) et Union européenne (27 États).',
      right: 'Ajoute toujours +1 au nombre de centaines pour le siècle (1789 → XVIIIe) !',
    },
    mnemonic:
      '« Écrire (Antiquité), Châteaux (Moyen Âge), Caravelles (1492), Liberté (1789) » : les 4 grandes périodes dans l’ordre !',
  },

  // =========================================================================
  // CYCLE 4 (5ÈME, 4ÈME, 3ÈME) — 8 FICHES PILIERS COLLÈGE / DNB
  // =========================================================================
  {
    id: 'c4_fr_valeurs_temps',
    title: 'Valeurs des temps et concordance dans le récit (DNB)',
    subtitle: 'Imparfait vs passé simple, valeurs du présent et discours rapporté',
    subjectGroup: 'Français',
    icon: '🖋️',
    levels: ['5EME', '4EME', '3EME'],
    competenceCodes: ['C4-5E-FR-LANG', 'C4-4E-FR-LANG', 'C4-3E-FR-LANG'],
    competencePrefixes: ['C4-5E-FR-LANG', 'C4-4E-FR-LANG', 'C4-3E-FR-LANG'],
    categories: ['brevet_francais'],
    keywords: ['temps', 'imparfait', 'passé simple', 'présent', 'concordance', 'subjonctif', 'conditionnel', 'voix passive', 'réécriture', 'subordonnée'],
    referentielSource: 'Éduscol — Français Cycle 4 & Épreuve DNB',
    readingSeconds: 40,
    keyRule:
      'Dans un récit au passé, l’imparfait pose le décor, les descriptions et les habitudes (arrière-plan), tandis que le passé simple exprime les actions brèves et soudaines qui font avancer l’histoire (premier plan).',
    methodSteps: [
      'Identifie la valeur d’un présent : énonciation (maintenant), vérité générale (proverbe/science), ou narration (rendre un récit passé plus vivant).',
      'Repère le couple imparfait / passé simple : action longue en cours (imparfait) interrompue par une action soudaine (passé simple).',
      'En réécriture DNB : vérifie dans l’ordre les pronoms, les terminaisons verbales, puis les accords (adjectifs, participes passés).',
    ],
    workedExample: {
      situation: '« Le vent soufflait fort quand la porte claqua brusquement. »',
      resolution:
        '« soufflait » = imparfait de description (arrière-plan) ; « claqua » = passé simple d’action soudaine (premier plan).',
    },
    trap: {
      wrong: 'Confondre un imparfait d’habitude (« chaque été, il partait ») avec une action ponctuelle.',
      right: 'Cherche les indices : « tous les jours / chaque » → habitude ; « soudain / tout à coup » → action de premier plan !',
    },
    mnemonic:
      'Imparfait = la caméra filme le décor ; Passé simple = « Action ! » le claquement qui fait bouger la scène !',
  },
  {
    id: 'c4_fr_figures_style',
    title: 'Figures de style et outils d’analyse de texte (DNB)',
    subtitle: 'Identifier, nommer et interpréter les procédés littéraires',
    subjectGroup: 'Français',
    icon: '🎭',
    levels: ['5EME', '4EME', '3EME'],
    competenceCodes: ['C4-3E-FR-STYL', 'C4-4E-FR-LANG', 'C4-5E-FR-LANG'],
    competencePrefixes: ['C4-3E-FR-STYL'],
    categories: ['brevet_francais'],
    keywords: ['figure de style', 'métaphore', 'comparaison', 'personnification', 'hyperbole', 'antithèse', 'oxymore', 'anaphore', 'enumération', 'gradation', 'extrait d’annale'],
    referentielSource: 'Éduscol — Culture littéraire Cycle 4 & Annales DNB',
    readingSeconds: 40,
    keyRule:
      'Une figure de style crée une image ou un effet précis dans un texte. Au Brevet, on suit toujours 3 étapes : citer le texte, nommer la figure et expliquer l’effet produit.',
    methodSteps: [
      'Analogie : Comparaison (avec outil : comme, tel, pareil à) ; Métaphore (sans outil) ; Personnification (qualité humaine donnée à un objet/élément).',
      'Amplification / insistance : Hyperbole (exagération), Anaphore (répétition en début de phrase/vers), Gradation (mots de plus en plus forts).',
      'Opposition : Antithèse (deux idées opposées dans une phrase) ; Oxymore (deux mots contraires collés : « obscure clarté »).',
    ],
    workedExample: {
      situation: '« Cette obscure clarté qui tombe des étoiles » (Corneille).',
      resolution:
        '« obscure » et « clarté » sont deux mots de sens contraire placés côte à côte → oxymore (crée une atmosphère mystérieuse).',
    },
    trap: {
      wrong: 'Confondre comparaison et métaphore, ou oxymore et antithèse.',
      right: 'Outil « comme / tel » → Comparaison ; sans outil → Métaphore. Deux mots collés → Oxymore ; séparés → Antithèse !',
    },
    mnemonic:
      'OxyMORe = deux MOts collés ; AnaPHOre = répété en PHrase d’Ouverture !',
  },
  {
    id: 'c4_ma_relatifs_priorites',
    title: 'Nombres relatifs et priorités opératoires',
    subtitle: 'Addition, soustraction, règle des signes et ordre des calculs',
    subjectGroup: 'Mathématiques',
    icon: '🔢',
    levels: ['5EME', '4EME', '3EME'],
    competenceCodes: ['C4-5E-MA-NUM', 'C4-4E-MA-NUM', 'C4-3E-MA-NUM'],
    competencePrefixes: ['C4-5E-MA-NUM', 'C4-4E-MA-NUM'],
    categories: ['brevet_maths'],
    keywords: ['relatif', 'négatif', 'signe', 'priorité', 'parenthèse', 'puissance', 'fraction', 'premier'],
    referentielSource: 'Éduscol — Nombres et calculs Cycle 4 • MathALÉA 5R20–4C10',
    readingSeconds: 35,
    keyRule:
      'Dans un enchaînement d’opérations, on calcule dans l’ordre : 1) Parenthèses, 2) Puissances, 3) Multiplications & Divisions (de gauche à droite), 4) Additions & Soustractions.',
    methodSteps: [
      'Addition de relatifs : mêmes signes → on garde le signe et on additionne ; signes contraires → on garde le signe du plus éloigné de 0 et on soustrait.',
      'Soustraire un nombre relatif revient à ajouter son opposé : a − (−b) = a + b.',
      'Produit / quotient : mêmes signes → résultat positif (+) ; signes contraires → résultat négatif (−).',
    ],
    workedExample: {
      situation: 'Calcule A = 5 − 3 × (−4).',
      resolution:
        'Multiplication prioritaire : −3 × (−4) = +12. Puis 5 + 12 = 17.',
    },
    trap: {
      wrong: 'Faire 5 − 3 = 2 en premier, ou appliquer la règle des signes du produit à une addition (*−4 + (−3) = +7).',
      right: 'Perdre 4 € puis perdre 3 € fait −7 € (addition) ; « moins par moins = plus » ne s’applique qu’à × et ÷ !',
    },
    mnemonic:
      'PEMDAS : Parenthèses, Exposants, Multiplication/Division, Addition/Soustraction !',
  },
  {
    id: 'c4_ma_calcul_litteral',
    title: 'Calcul littéral, développement et équations du 1er degré',
    subtitle: 'Distributivité, identités remarquables et résolution de ax + b = c',
    subjectGroup: 'Mathématiques',
    icon: '✖️',
    levels: ['5EME', '4EME', '3EME'],
    competenceCodes: ['C4-5E-MA-LITT', 'C4-4E-MA-LITT', 'C4-3E-MA-NUM'],
    competencePrefixes: ['C4-5E-MA-LITT', 'C4-4E-MA-LITT'],
    categories: ['brevet_maths'],
    keywords: ['équation', 'développ', 'factoris', 'littéral', 'distributivité', 'x =', 'identité', 'expression'],
    referentielSource: 'Éduscol — Calcul littéral Cycle 4 • MathALÉA 4L20–3L10',
    readingSeconds: 40,
    keyRule:
      'Développer transforme un produit en somme : k(a + b) = ka + kb. Pour résoudre une équation, on isole x en effectuant la même opération des deux côtés de l’égalité.',
    methodSteps: [
      'Développement : distribue le facteur (avec son signe !) à chaque terme dans la parenthèse.',
      'Réduction : regroupe séparément les termes en x², les termes en x et les constantes (on ne mélange jamais x² et x).',
      'Équation ax + b = c : 1) passe +b de l’autre côté (en −b), 2) divise par a pour obtenir x = (c − b) / a. Vérifie ta solution !',
    ],
    workedExample: {
      situation: 'Résous 3x − 7 = 14.',
      resolution:
        '3x = 14 + 7 = 21 → x = 21 ÷ 3 = 7. Vérification : 3 × 7 − 7 = 14 ✓.',
    },
    trap: {
      wrong: 'Écrire 2x + 3 = *5x ou oublier le signe « − » en distribuant −2(x − 5) = −2x + 10.',
      right: 'Un terme en x ne s’additionne jamais avec un nombre seul ; distribue toujours le signe avec le nombre !',
    },
    mnemonic:
      'Une équation est une balance : tout ce que tu fais à gauche, fais-le à droite pour garder l’équilibre !',
  },
  {
    id: 'c4_ma_pythagore',
    title: 'Théorème de Pythagore et sa réciproque',
    subtitle: 'Calculer une longueur ou démontrer qu’un triangle est rectangle',
    subjectGroup: 'Mathématiques',
    icon: '📐',
    levels: ['5EME', '4EME', '3EME'],
    competenceCodes: ['C4-4E-MA-PYTH', 'C4-3E-MA-GEOM', 'C4-5E-MA-GEOM'],
    competencePrefixes: ['C4-4E-MA-PYTH'],
    categories: ['brevet_maths'],
    keywords: ['pythagore', 'hypoténuse', 'triangle rectangle', 'racine carrée', 'réciproque'],
    referentielSource: 'Éduscol — Géométrie Cycle 4 • MathALÉA 4G20',
    readingSeconds: 35,
    keyRule:
      'Dans un triangle ABC rectangle en A, le carré de l’hypoténuse (le côté opposé à l’angle droit, le plus long) est égal à la somme des carrés des deux autres côtés : BC² = AB² + AC².',
    methodSteps: [
      'Repère l’angle droit et l’hypoténuse (toujours en face de l’angle droit).',
      'Pour chercher l’hypoténuse : ADDITIONNE les deux carrés puis prends la racine carrée (√).',
      'Pour chercher un côté de l’angle droit : SOUSTRAIS (hypoténuse² − autre côté²). Pour la réciproque : compare séparément le plus grand carré et la somme des deux autres.',
    ],
    workedExample: {
      situation: 'ABC rectangle en A avec AB = 6 cm et AC = 8 cm. Calcule BC.',
      resolution:
        'BC² = 6² + 8² = 36 + 64 = 100 → BC = √100 = 10 cm.',
    },
    trap: {
      wrong: 'Oublier la racine carrée à la fin (répondre 100 cm au lieu de 10 cm) ou additionner au lieu de soustraire pour un petit côté.',
      right: 'L’hypoténuse est toujours le PLUS GRAND côté : vérifie la cohérence de ton résultat !',
    },
    mnemonic:
      'Chercher la grande hypoténuse = « + » ; chercher un petit côté = « − » ; et toujours finir par √ !',
  },
  {
    id: 'c4_ma_thales_trigo',
    title: 'Théorème de Thalès et trigonométrie (SOH-CAH-TOA)',
    subtitle: 'Rapports de longueurs avec parallèles et angles dans le triangle rectangle',
    subjectGroup: 'Mathématiques',
    icon: '📏',
    levels: ['5EME', '4EME', '3EME'],
    competenceCodes: ['C4-3E-MA-GEOM', 'C4-4E-MA-PYTH'],
    competencePrefixes: ['C4-3E-MA-GEOM'],
    categories: ['brevet_maths'],
    keywords: ['thalès', 'thales', 'trigonom', 'cosinus', 'sinus', 'tangente', 'soh', 'cah', 'toa', 'parallèle', 'homothétie'],
    referentielSource: 'Éduscol — Géométrie 3ème DNB • MathALÉA 3G20–3G30',
    readingSeconds: 40,
    keyRule:
      'Thalès (deux droites parallèles) donne l’égalité des 3 rapports : AM/AB = AN/AC = MN/BC. En trigonométrie (triangle rectangle), on relie un angle aigu aux côtés grâce à cos, sin et tan.',
    methodSteps: [
      'Thalès : vérifie les droites parallèles, écris « petit côté / grand côté » en partant du sommet commun, puis fais un produit en croix.',
      'Trigonométrie : nomme les 3 côtés par rapport à l’angle aigu (Hypoténuse, Opposé, Adjacent).',
      'Choisis la formule avec les 2 côtés connus/cherchés (SOH-CAH-TOA), puis utilise cos/sin/tan (ou Arccos/Arcsin/Arctan pour un angle).',
    ],
    visualTable: {
      caption: 'Formules SOH-CAH-TOA (triangle rectangle)',
      headers: ['Rapport', 'Formule'],
      rows: [
        ['Sinus (SOH)', 'sin(angle) = Opposé / Hypoténuse'],
        ['Cosinus (CAH)', 'cos(angle) = Adjacent / Hypoténuse'],
        ['Tangente (TOA)', 'tan(angle) = Opposé / Adjacent'],
      ],
    },
    workedExample: {
      situation: 'Dans ABC rectangle en A, angle B = 60° et hypoténuse BC = 10 cm. Calcule AB (adjacent).',
      resolution:
        'Adjacent et Hypoténuse → CAH : cos(60°) = AB / 10 → AB = 10 × 0,5 = 5 cm.',
    },
    trap: {
      wrong: 'Oublier de vérifier que la calculatrice est en mode DEGRÉS, ou mélanger petit/grand côté dans Thalès.',
      right: 'Dans Thalès, garde toujours le même sens (tous les petits en haut, tous les grands en bas) !',
    },
    mnemonic:
      '« CAH-SOH-TOA » (Casse-toi !) : Cos = Adj/Hyp, Sin = Opp/Hyp, Tan = Opp/Adj !',
  },
  {
    id: 'c4_ma_fonctions_stats_probas',
    title: 'Fonctions, statistiques et probabilités',
    subtitle: 'Image / antécédent, moyenne / médiane / étendue et probabilités',
    subjectGroup: 'Mathématiques',
    icon: '📊',
    levels: ['5EME', '4EME', '3EME'],
    competenceCodes: ['C4-3E-MA-FONC', 'C4-5E-MA-LITT', 'C4-4E-MA-LITT'],
    competencePrefixes: ['C4-3E-MA-FONC'],
    categories: ['brevet_maths'],
    keywords: ['fonction', 'affine', 'linéaire', 'image', 'antécédent', 'médiane', 'moyenne', 'étendue', 'probabilité', 'statistique', 'pourcentage'],
    referentielSource: 'Éduscol — Fonctions & Données Cycle 4 • MathALÉA 3F20–3S10',
    readingSeconds: 40,
    keyRule:
      'Une fonction affine s’écrit f(x) = ax + b (linéaire si b = 0). En statistiques, la médiane partage la série ordonnée en deux moitiés. Une probabilité est toujours comprise entre 0 et 1.',
    methodSteps: [
      'Fonctions : pour trouver l’image de x, remplace x dans f(x) ; pour un antécédent de y, résous f(x) = y.',
      'Statistiques : range d’abord les valeurs par ordre croissant pour la médiane ; étendue = max − min.',
      'Probabilités : P(événement) = (nombre de cas favorables) / (nombre total de cas équiprobables).',
    ],
    workedExample: {
      situation: 'Soit f(x) = 2x − 3. Calcule l’image de 5 et l’antécédent de 7.',
      resolution:
        'Image de 5 : f(5) = 2 × 5 − 3 = 7. Antécédent de 7 : 2x − 3 = 7 → 2x = 10 → x = 5.',
    },
    trap: {
      wrong: 'Calculer la médiane sans avoir trié la série par ordre croissant, ou trouver une probabilité > 1.',
      right: 'Trie TOUJOURS avant de chercher la médiane, et vérifie que 0 ≤ P ≤ 1 !',
    },
    mnemonic:
      'Sur un graphique, l’Antécédent est en bas (Abscisse x) et l’Image est en haut (Ordonnée y) : ordre alphabétique A→I, x→y !',
  },
  {
    id: 'c4_sc_cles_college',
    title: 'Sciences clés Collège (Loi d’Ohm, vitesse, atomes/ions, SVT)',
    subtitle: 'Les formules physiques essentielles et les repères SVT du Cycle 4',
    subjectGroup: 'Sciences',
    icon: '🔬',
    levels: ['5EME', '4EME', '3EME'],
    competenceCodes: ['C4-5E-SC-EXP', 'C4-4E-SC-OHM', 'C4-3E-SC-DNB'],
    competencePrefixes: ['C4-5E-SC', 'C4-4E-SC', 'C4-3E-SC'],
    categories: ['brevet_sciences'],
    keywords: ['ohm', 'tension', 'intensité', 'résistance', 'vitesse', 'atome', 'ion', 'ph', 'énergie', 'poids', 'adn', 'cellule', 'immunité'],
    referentielSource: 'Éduscol — Sciences Cycle 4 (PC, SVT, Technologie) & DNB',
    readingSeconds: 40,
    keyRule:
      'En Physique-Chimie, 4 formules clés reviennent sans cesse au Brevet : U = R × I (Ohm), v = d / t (vitesse), P = m × g (poids) et E = P × t (énergie). En chimie, un ion est un atome qui a gagné ou perdu des électrons.',
    methodSteps: [
      'Vérifie toujours les unités avant de calculer : U en volts (V), I en ampères (A), R en ohms (Ω) ; d en m ou km et t en s ou h.',
      'Atomes & ions : un atome est électriquement neutre (autant de protons + que d’électrons −) ; pH < 7 = acide, pH = 7 = neutre, pH > 7 = basique.',
      'SVT : l’information génétique est portée par l’ADN dans le noyau des cellules (23 paires de chromosomes chez l’être humain).',
    ],
    visualTable: {
      caption: 'Formules incontournables de Physique-Chimie',
      headers: ['Loi / Grandeur', 'Formule', 'Unités SI'],
      rows: [
        ['Loi d’Ohm', 'U = R × I', 'V = Ω × A'],
        ['Vitesse moyenne', 'v = d / t', 'm/s ou km/h'],
        ['Poids', 'P = m × g', 'N = kg × N/kg'],
        ['Énergie électrique', 'E = P × t', 'J = W × s (ou kWh)'],
      ],
    },
    workedExample: {
      situation: 'Une résistance de 50 Ω est traversée par un courant de 0,2 A. Quelle est la tension U ?',
      resolution:
        'U = R × I = 50 × 0,2 = 10 V.',
    },
    trap: {
      wrong: 'Calculer avec des milliampères (mA) sans convertir en ampères (÷ 1 000), ou confondre masse (kg) et poids (N).',
      right: 'Convertis toujours dans les unités de la formule (1 A = 1 000 mA) avant de multiplier !',
    },
    mnemonic:
      '« U R I » (Tu ris !) pour U = R × I ; et sur l’échelle de pH, 7 est le milieu neutre (eau pure) !',
  },
];

export const CYCLE_SHEET_BY_ID: Record<string, LessonSheet> = Object.fromEntries(
  CYCLE_LESSON_SHEETS.map((s) => [s.id, s])
);
