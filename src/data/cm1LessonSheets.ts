import { Question, QuestionCategory } from '../types';
import { ALL_QUESTIONS } from './questionsBank';
import {
  getActiveRemediationQuestions,
  getSpacedRepetitionQueue,
  prepareQuestion,
  shuffleArray,
} from '../utils/spacedRepetition';
import { generateProceduralQuestion } from '../utils/proceduralGenerators';

export type Cm1SheetSubjectGroup =
  | 'Français'
  | 'Orthographe'
  | 'Mathématiques'
  | 'Histoire-Géo & Culture'
  | 'Anglais';

export interface Cm1LessonSheet {
  id: string;
  title: string;
  subtitle: string;
  subjectGroup: Cm1SheetSubjectGroup;
  icon: string;
  competenceCodes: string[];
  categories: QuestionCategory[];
  orthoSubTypes?: Array<'infinitif_participe' | 'accords_gn' | 'homophones' | 'mots_invariables' | 'general'>;
  referentielSource: string;
  readingSeconds: number;
  /** Bloc 1 : L'essentiel à retenir en 1 ou 2 phrases */
  keyRule: string;
  /** Bloc 2 : Étapes de méthode numérotées + tableau visuel + exemple résolu */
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
  /** Bloc 3 : Le piège classique (Erreur fréquente vs Bon réflexe) */
  trap: {
    wrong: string;
    right: string;
  };
  /** Bloc 4 : Astuce mnémotechnique */
  mnemonic: string;
}

import { getProfileItem, setProfileItem } from '../utils/profileStorage';

const CM1_SHEET_STATS_SUFFIX = 'cm1_sheet_lacunes_v1';

export interface Cm1SheetStatEntry {
  sheetId: string;
  activeErrors: number;
  consecutivePasses: number;
  lastErrorAt: string;
}

export const CM1_LESSON_SHEETS: Cm1LessonSheet[] = [
  // =========================================================================
  // 1. FRANÇAIS CM1 (6 fiches)
  // =========================================================================
  {
    id: 'cm1_fr_etrav',
    title: 'Être et Avoir au présent (et rôle d’auxiliaire)',
    subtitle: 'Conjuguer sans confondre « sont / ont » ni « est / a »',
    subjectGroup: 'Français',
    icon: '📖',
    competenceCodes: ['C3-CM1-FR-ETRAV'],
    categories: ['conjugaison_present_etre_avoir'],
    referentielSource: 'Éduscol — Attendus de fin de CM1 & Terminologie grammaticale',
    readingSeconds: 30,
    keyRule:
      '« Être » exprime un état ou une qualité (je suis, il est, ils sont) ; « Avoir » exprime la possession ou une sensation comme avoir faim/envie/peur (j’ai, il a, ils ont). Ils servent aussi d’auxiliaires pour former le passé composé.',
    methodSteps: [
      'Repère le vrai sujet du verbe et remplace-le dans ta tête par un pronom : je, tu, il/elle, nous, vous, ils/elles.',
      'Attention aux sujets composés : « Lucas et son ami » = ils ; « Toi et ta sœur » = vous ; « Ton frère et moi » = nous.',
      'Teste à l’imparfait si tu hésites à l’oreille : « étaient » → sont (être) ; « avaient » → ont (avoir).',
    ],
    visualTable: {
      caption: 'Tableau comparatif au présent de l’indicatif',
      headers: ['Pronom', 'Verbe ÊTRE', 'Verbe AVOIR'],
      rows: [
        ['je / j’', 'je suis', 'j’ai'],
        ['tu', 'tu es (avec S)', 'tu as (avec S)'],
        ['il / elle / on', 'il est (E-S-T)', 'il a (sans accent)'],
        ['nous', 'nous sommes', 'nous avons'],
        ['vous', 'vous êtes', 'vous avez'],
        ['ils / elles', 'ils sont (S-O-N-T)', 'ils ont (O-N-T)'],
      ],
    },
    workedExample: {
      situation: '« Toi et ta sœur ... beaucoup de courage. »',
      resolution:
        '« Toi et ta sœur » se remplace par « vous ». L’expression est « avoir du courage » → « vous avez ».',
    },
    trap: {
      wrong: 'Confondre « tu es / il est » ou oublier le S avec « tu » (*tu a peur).',
      right: 'Avec « tu », il y a TOUJOURS un S final : « tu es », « tu as » !',
    },
    mnemonic:
      'Le pronom « TU » promène toujours son « S » en laisse (tu es, tu as), et «... et toi » = VOUS !',
  },
  {
    id: 'cm1_fr_conj',
    title: 'Présent et Futur simple de l’indicatif (CM1)',
    subtitle: '1er groupe (-cer/-ger), 2e groupe (-issons) et verbes fréquents du 3e groupe',
    subjectGroup: 'Français',
    icon: '✍️',
    competenceCodes: ['C3-CM1-FR-CONJ'],
    categories: ['conjugaison_present_general'],
    referentielSource: 'Éduscol — Repères annuels de progression Conjugaison CM1',
    readingSeconds: 35,
    keyRule:
      'Au présent (« Aujourd’hui… »), les terminaisons dépendent du groupe du verbe (-er, -ir/-issons ou 3e groupe). Au futur simple (« Demain… »), tous les verbes prennent toujours -rai, -ras, -ra, -rons, -rez, -ront.',
    methodSteps: [
      'Repère le marqueur de temps : « Aujourd’hui / maintenant » = présent ; « Demain / bientôt » = futur simple.',
      'Au présent : 1er groupe en -e, -es, -e, -ons, -ez, -ent ; 2e groupe (finir, choisir, grandir) en -is, -is, -it, -issons, -issez, -issent.',
      'Surveille les pièges : « nous mangeons / nous avançons » (e après g, ç devant o) et « vous faites / vous dites » (jamais *faisez ni *disez !).',
    ],
    visualTable: {
      caption: 'Terminaisons clés du Présent et du Futur en CM1',
      headers: ['Temps / Cas', 'Singulier', 'Pluriel'],
      rows: [
        ['Présent 1er gr. (chanter)', '-e, -es, -e', '-ons, -ez, -ent'],
        ['Présent 2e gr. (finir)', '-is, -is, -it', '-issons, -issez, -issent'],
        ['Présent -ger / -cer (nous)', '—', 'nous mangeons / nous avançons'],
        ['Futur simple (tous groupes)', '-rai, -ras, -ra', '-rons, -rez, -ront'],
      ],
    },
    workedExample: {
      situation: '« Vous ... toujours de bonnes histoires. (choisir, présent) »',
      resolution:
        '« Choisir » est du 2e groupe (nous choisissons). Avec « vous », il faut deux S pour garder le son [s] : « vous choisissez ».',
    },
    trap: {
      wrong: 'Écrire *nous mangons, *nous avancons ou *vous disez.',
      right: 'Devant -ons : ajoute un « e » après g (nous mangeons) et une cédille sous c (nous avançons), et dis « vous dites / vous faites » !',
    },
    mnemonic:
      'Test du 2e groupe : si on peut dire « en finISSANT / nous finISSONS », mets deux S au pluriel (-issons, -issez, -issent) !',
  },
  {
    id: 'cm1_fr_conj_passe',
    title: 'Imparfait, Passé composé et Passé simple (CM1)',
    subtitle: 'Distinguer les temps du passé et accorder le participe passé avec être ou avoir',
    subjectGroup: 'Français',
    icon: '🕰️',
    competenceCodes: ['C3-CM1-FR-CONJ'],
    categories: ['conjugaison_present_general'],
    referentielSource: 'Éduscol — Temps du passé au programme de CM1 (Cycle 3)',
    readingSeconds: 35,
    keyRule:
      'Pour raconter au passé en CM1, on utilise l’imparfait (décor, habitude), le passé composé (action achevée : auxiliaire être/avoir + participe passé) et le passé simple aux 3es personnes du récit (il chanta / ils chantèrent).',
    methodSteps: [
      'Passé composé : conjugue l’auxiliaire « être » ou « avoir » au présent, puis ajoute le participe passé.',
      'Vérifie l’accord du participe passé : avec ÊTRE, il s’accorde avec le sujet (« les hirondelles sont parties ») ; avec AVOIR, il ne s’accorde jamais avec le sujet (« elles ont voyagé »).',
      'Passé simple (récit littéraire, 3es personnes) : 1er groupe → il chanta / ils chantèrent ; 2e et 3e groupes → il finit / ils finirent, il prit / ils prirent.',
    ],
    visualTable: {
      caption: 'Repères des temps du passé en CM1',
      headers: ['Temps', 'Formation / Exemple', 'Règle clé'],
      rows: [
        ['Passé composé (être)', 'Elles sont parties', 'Accord avec le sujet (-e, -s, -es)'],
        ['Passé composé (avoir)', 'Elles ont mangé', 'Pas d’accord avec le sujet'],
        ['Passé simple (3e pers.)', 'il chanta / ils chantèrent', 'Actions soudaines du récit'],
      ],
    },
    workedExample: {
      situation: '« Hier, les hirondelles ... vers les pays chauds. (partir, passé composé) »',
      resolution:
        '« Partir » se conjugue avec l’auxiliaire ÊTRE (« sont »). Sujet « les hirondelles » = féminin pluriel → « sont parties ».',
    },
    trap: {
      wrong: 'Oublier l’accord du participe passé après l’auxiliaire être (*les hirondelles sont parti).',
      right: 'Avec ÊTRE, le participe passé s’accorde toujours en genre et en nombre avec le sujet !',
    },
    mnemonic:
      'Auxiliaire ÊTRE = accord avec le sujet ; auxiliaire AVOIR = pas d’accord avec le sujet !',
  },
  {
    id: 'cm1_fr_imp',
    title: 'L’Imparfait de l’indicatif sans faute',
    subtitle: 'Les mêmes terminaisons pour 100 % des verbes français',
    subjectGroup: 'Français',
    icon: '⏳',
    competenceCodes: ['C3-CM1-FR-IMP'],
    categories: ['conjugaison_imparfait'],
    referentielSource: 'Éduscol Cycle 3 & Les Fondamentaux Canopé (Conjugaison)',
    readingSeconds: 35,
    keyRule:
      'L’imparfait est le temps du décor, des descriptions et des habitudes passées (« Autrefois… », « Tous les dimanches… »). Tous les verbes ont exactement les mêmes terminaisons : -ais, -ais, -ait, -ions, -iez, -aient.',
    methodSteps: [
      'Prends le verbe conjugué avec « nous » au présent (ex. nous finissons → radical « finiss- » ; nous prenons → « pren- »), sauf « être » qui a le radical « ét- ».',
      'Ajoute la terminaison de l’imparfait selon le sujet : -ais (je/tu), -ait (il/elle/on), -ions (nous), -iez (vous), -aient (ils/elles).',
      'Vérifie les verbes en -ger et -cer : devant -ais/-ait/-aient on écrit « gea / ça » (il mangeait, il avançait), mais devant -ions/-iez le « i » suffit (nous mangions, nous avancions) !',
    ],
    visualTable: {
      caption: 'Les 6 terminaisons universelles de l’imparfait',
      headers: ['Sujet', 'Terminaison', 'Exemple (manger)', 'Exemple (finir)'],
      rows: [
        ['je', '-ais', 'je mangeais', 'je finissais'],
        ['tu', '-ais', 'tu mangeais', 'tu finissais'],
        ['il / elle / on', '-ait', 'il mangeait', 'il finissait'],
        ['nous', '-ions', 'nous mangions (sans e !)', 'nous finissions'],
        ['vous', '-iez', 'vous mangiez (sans e !)', 'vous finissiez'],
        ['ils / elles', '-aient', 'ils mangeaient', 'ils finissaient'],
      ],
    },
    workedExample: {
      situation: '« Autrefois, nous ... des crêpes tous les dimanches. (manger) »',
      resolution:
        'Devant le « i » de « -ions », la lettre g fait déjà le son [ʒ] : on n’ajoute surtout pas de « e » → « nous mangions ».',
    },
    trap: {
      wrong: 'Écrire *nous mangeions avec un « e » inutile, ou oublier le « i » des verbes en -ier/*-yer (nous criions, vous pliiez).',
      right: 'Devant -ions / -iez : PAS de « e » pour manger (nous mangions), mais DEUX « i » pour crier/plier (nous criions) !',
    },
    mnemonic:
      'Chante les terminaisons par paires : « -AIS, -AIS, -AIT / -IONS, -IEZ, -AIENT » — zéro exception en français !',
  },
  {
    id: 'cm1_fr_synt',
    title: 'Construire et organiser une phrase enrichie',
    subtitle: 'Ordre logique des groupes, majuscule et ponctuation',
    subjectGroup: 'Français',
    icon: '🧩',
    competenceCodes: ['C3-CM1-FR-SYNT'],
    categories: ['grammaire_ordre_phrase'],
    referentielSource: 'Éduscol — La Grammaire du français (Syntaxe CM1)',
    readingSeconds: 30,
    keyRule:
      'Une phrase correcte a du sens, commence par une majuscule et se termine par un signe de ponctuation forte (. ! ?). Les compléments de temps ou de lieu peuvent ouvrir la phrase suivis d’une virgule.',
    methodSteps: [
      'Repère tout de suite le premier mot grâce à la MAJUSCULE (sauf si c’est un prénom au milieu) et le dernier mot grâce au POINT final.',
      'Assemble le noyau central : Qui fait l’action ? (Sujet) + Quelle action ? (Verbe) + Quoi / Où ? (Complément).',
      'Si un mot porte une virgule (ex. « Demain, » ou « Chaque matin, »), place ce groupe circonstanciel au début avant le sujet.',
    ],
    workedExample: {
      situation: 'Étiquettes : [prépare] [Demain,] [un] [Maxime] [grand] [voyage.]',
      resolution:
        '1) « Demain, » a la majuscule et la virgule → en tête. 2) Sujet + Verbe : « Maxime prépare ». 3) Fin avec le point : « un grand voyage. » → « Demain, Maxime prépare un grand voyage. »',
    },
    trap: {
      wrong: 'Séparer le déterminant, le nom et son adjectif ou oublier l’ordre des temps composés (auxiliaire + adverbe + participe).',
      right: 'Relis toujours la phrase entière à voix basse : elle doit sonner naturelle et utiliser 100 % des étiquettes.',
    },
    mnemonic:
      'Les 3 indices de détective : 1️⃣ Majuscule au départ, 2️⃣ Virgule en charnière, 3️⃣ Point à l’arrivée !',
  },
  {
    id: 'cm1_fr_svc',
    title: 'Analyser la phrase : Sujet, Verbe, Compléments',
    subtitle: 'Les manipulations officielles pour ne jamais se tromper',
    subjectGroup: 'Français',
    icon: '🎯',
    competenceCodes: ['C3-CM1-FR-SVC'],
    categories: ['grammaire_sujet_verbe_complement'],
    referentielSource: 'Éduscol — Terminologie grammaticale officielle & Code couleur Kitsune',
    readingSeconds: 35,
    keyRule:
      'Dans Kitsune Académie : le VERBE conjugué est en ROUGE (le cœur de l’action), le groupe SUJET est en BLEU (celui qui commande l’accord du verbe), et les COMPLÉMENTS sont en VERT (ils précisent quoi, où, quand, comment).',
    methodSteps: [
      '🔴 Trouve d’abord le VERBE conjugué : encadre-le par « ne ... pas » ou change le temps de la phrase (le mot qui change, c’est le verbe !).',
      '🔵 Trouve ensuite le SUJET entier : pose la question « Qui est-ce qui + verbe ? » ou encadre-le par « C’est ... qui » / « Ce sont ... qui ».',
      '🟢 Identifie les COMPLÉMENTS (du verbe ou circonstanciels de lieu/temps/manière) : ils répondent à « qui ? quoi ? où ? quand ? comment ? ».',
    ],
    visualTable: {
      caption: 'Code couleur et tests infaillibles en grammaire',
      headers: ['Fonction', 'Couleur', 'Test magique'],
      rows: [
        ['Verbe conjugué', '🔴 Rouge', 'L’encadrer avec « NE ... PAS »'],
        ['Groupe Sujet', '🔵 Bleu', 'L’encadrer avec « C’EST ... QUI » (inclure déterminant + adjectifs !)'],
        ['Compléments', '🟢 Vert', 'Répondent à Quoi ? À qui ? Où ? Quand ? Comment ?'],
      ],
    },
    workedExample: {
      situation: '« Les petits renards traversent rapidement la forêt sombre. »',
      resolution:
        '🔴 Verbe : « traversent » (ne traversent pas). 🔵 Sujet complet : « Les petits renards » (ce sont eux qui traversent). 🟢 Compléments : « rapidement » et « la forêt sombre ».',
    },
    trap: {
      wrong: 'Ne colorier en bleu que le nom « renards » en oubliant son déterminant « Les » et son adjectif « petits ».',
      right: 'Colorie TOUT le groupe nominal sujet en bleu (déterminant + nom + adjectifs qui vont avec) !',
    },
    mnemonic:
      'Toujours dans cet ordre : 1. ROUGE (« ne... pas ») ➔ 2. BLEU (« c’est... qui ») ➔ 3. VERT (le reste qui complète) !',
  },
  {
    id: 'cm1_fr_lex',
    title: 'Synonymes, Antonymes & Familles de mots',
    subtitle: 'Comprendre un mot grâce à sa classe grammaticale et ses préfixes/suffixes',
    subjectGroup: 'Français',
    icon: '📚',
    competenceCodes: ['C3-CM1-FR-LEX'],
    categories: ['lexique_synonymes'],
    referentielSource: 'Éduscol — Enseigner le vocabulaire au Cycle 3 (CM1)',
    readingSeconds: 30,
    keyRule:
      'Un synonyme a un sens très proche (calme ≈ paisible) et un antonyme a un sens contraire (calme ≠ agité). Un synonyme ou un antonyme a TOUJOURS la même classe grammaticale que le mot de départ !',
    methodSteps: [
      'Vérifie la nature du mot : le synonyme d’un verbe est un verbe (dérober = voler), celui d’un adjectif est un adjectif (immense = gigantesque), celui d’un nom est un nom.',
      'Observe la construction du mot : Préfixe (avant le radical : in-, im-, dé-, re- changent le sens) + Radical (cœur de la famille : terre → enterrer, atterrir, souterrain) + Suffixe (après le radical : -tion, -able, -ment).',
      'Appuie-toi sur le contexte de la phrase lorsqu’un mot a plusieurs sens (ex. un verre frais / un accueil frais).',
    ],
    workedExample: {
      situation: 'Chercher le synonyme du verbe « grimper » parmi : montagne, escalader, rapide, descendre.',
      resolution:
        '« descendre » est le contraire (antonyme), « montagne » est un nom. Le verbe de même sens est « escalader ».',
    },
    trap: {
      wrong: 'Confondre synonyme (même sens) et antonyme (sens contraire), ou choisir un mot d’une autre classe grammaticale.',
      right: 'Remplace le mot directement dans une phrase : si la phrase garde le même sens et reste correcte, c’est le bon synonyme !',
    },
    mnemonic:
      'SYNonyme = ensemble, même sens ; ANTonyme = anti, sens contraire (et préfixes in-/im-/ir-/il-/dé-/mal- fabriquent souvent le contraire) !',
  },

  // =========================================================================
  // 2. ORTHOGRAPHE & DICTÉE CM1 (5 fiches ciblées dysorthographie)
  // =========================================================================
  {
    id: 'cm1_orth_inf_part',
    title: 'Choisir entre -ER (infinitif), -É (participe) et -EZ',
    subtitle: 'La règle d’or du remplacement par un verbe du 3e groupe',
    subjectGroup: 'Orthographe',
    icon: '🪄',
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['infinitif_participe'],
    referentielSource: 'Éduscol Orthographe Cycle 3 & Les Fondamentaux Canopé',
    readingSeconds: 35,
    keyRule:
      'À l’oreille, -er, -é, -ée, -és, -ées et -ez font tous le son [e]. Pour savoir lequel écrire sans jamais deviner au hasard, remplace le verbe dans ta tête par « VENDRE » (ou « MORDRE »).',
    methodSteps: [
      '1️⃣ Si tu peux dire « VENDRE » → c’est l’infinitif en -ER (toujours après une préposition à, de, pour, sans, ou quand deux verbes se suivent !).',
      '2️⃣ Si le sujet juste devant est « VOUS » (et qu’on peut dire « vous vendez ») → écris -EZ.',
      '3️⃣ Si tu peux dire « VENDU / VENDUE » → c’est le participe passé en -É ! Regarde alors l’auxiliaire : avec ÊTRE on accorde avec le sujet (-é, -ée, -és, -ées) ; avec AVOIR on n’accorde pas avec le sujet.',
    ],
    visualTable: {
      caption: 'Le test magique « VENDRE / VENDU »',
      headers: ['Test dans ta tête', 'Terminaison', 'Exemple CM1'],
      rows: [
        ['On peut dire « VENDRE »', '-ER (infinitif)', 'Sans hésiter (= sans vendre) • Il va jouer'],
        ['Sujet « VOUS » (vous vendez)', '-EZ (présent/impératif)', 'Vous rangez votre cahier'],
        ['« VENDU » après AVOIR', '-É (invariable avec le sujet)', 'Elles ont mangé (= ont vendu)'],
        ['« VENDU(E)(S) » après ÊTRE', '-É / -ÉE / -ÉS / -ÉES', 'Les filles sont arrivées (= sont venues)'],
      ],
    },
    workedExample: {
      situation: '« Il prend son parapluie pour ne pas être ... (mouiller / mouillé). »',
      resolution:
        'On dit « pour ne pas être VENDU » (et non *pour ne pas être vendre) → participe passé « mouillé » !',
    },
    trap: {
      wrong: 'Mettre un -s après l’auxiliaire AVOIR (*Les randonneurs ont traversés la montagne).',
      right: 'Avec AVOIR (« ont »), le participe passé NE S’ACCORDE PAS avec le sujet : « ont traversé » (-é) !',
    },
    mnemonic:
      'Deux verbes qui se suivent (vouloir/devoir/aller + verbe) ou préposition (à, de, pour, sans) ➔ le verbe qui suit s’écrit à l’infinitif (-ER) !',
  },
  {
    id: 'cm1_orth_homo',
    title: 'Les Homophones grammaticaux de CM1',
    subtitle: 'a/à, et/est, son/sont, on/ont, ou/où, ce/se, ces/ses, leur/leurs',
    subjectGroup: 'Orthographe',
    icon: '🔑',
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['homophones'],
    referentielSource: 'Éduscol — Orthographe grammaticale CM1 & Canopé',
    readingSeconds: 40,
    keyRule:
      'Les homophones se prononcent pareil mais n’ont pas la même nature grammaticale. Pour chacun d’eux, il existe un remplacement express à l’imparfait ou au singulier qui donne la réponse à 100 %.',
    methodSteps: [
      'Pour reconnaître un VERBE (a, est, sont, ont), passe la phrase à l’imparfait : avait → a ; était → est ; étaient → sont ; avaient → ont.',
      'Pour choisir entre deux déterminants (ces / ses ; leur / leurs), regarde le sens et le nombre du nom juste derrière.',
      'Devant un verbe pronominal (« il se lave »), c’est toujours S-E (je me..., tu te..., il se...).',
    ],
    visualTable: {
      caption: 'Tous les tests express des homophones CM1',
      headers: ['Homophones', 'Test de remplacement', 'Choix gagnant'],
      rows: [
        ['a / à', 'Remplacer par « avait »', 'Ça marche → a (verbe) | Sinon → à (accent)'],
        ['et / est', 'Remplacer par « était » / « et puis »', 'était → est | et puis → et'],
        ['son / sont | on / ont', 'Remplacer par « étaient » / « avaient »', 'étaient → sont | avaient → ont | il → on'],
        ['ou / où', 'Remplacer par « ou bien »', 'Ça marche → ou | Lieu/temps → où (accent)'],
        ['ces / ses', 'Montrer du doigt vs « les siens »', 'Ceux-là → ces | Les siens à lui → ses'],
        ['leur / leurs', 'Regarder le mot juste après', 'Nom singulier ou Verbe → leur | Nom pluriel → leurs'],
      ],
    },
    workedExample: {
      situation: '« Les élèves rangent ... cahiers dans ... casier. (leur / leurs) »',
      resolution:
        '« cahiers » est au pluriel (plusieurs cahiers) → « leurs ». « casier » est au singulier (chacun son casier) → « leur ».',
    },
    trap: {
      wrong: 'Écrire *on n’a faim ou confondre « c’est » (= cela est) et « s’est » (je me suis...).',
      right: 'À la forme affirmative « On a... », mais pense à la liaison négative « On n’a pas... » (avec « n’ ») !',
    },
    mnemonic:
      'SES avec un S = les SIENS (possession) ; CES avec un C = CEUX-là que je montre du doigt ; OÙ prend un accent pour pointer un lieu !',
  },
  {
    id: 'cm1_orth_accords_gn',
    title: 'Les Chaînes d’accords (GN & Sujet éloigné)',
    subtitle: 'Féminin, pluriels particuliers (-aux, -x) et chef du groupe sujet',
    subjectGroup: 'Orthographe',
    icon: '⛓️',
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['accords_gn'],
    referentielSource: 'Éduscol — Raisonner sur les chaînes d’accords en CM1',
    readingSeconds: 35,
    keyRule:
      'Dans un groupe nominal, le NOM noyau est le chef d’orchestre : le déterminant et tous les adjectifs s’accordent en genre (masculin/féminin) et en nombre (singulier/pluriel) avec lui. Le verbe, lui, s’accorde uniquement avec le chef de son groupe sujet.',
    methodSteps: [
      'Dans le GN : regarde le déterminant (« des », « ces », « plusieurs » = pluriel) → propage les « bulles d’accord » (-e au féminin, -s ou -x au pluriel) au nom ET aux adjectifs.',
      'Vérifie les pluriels particuliers : mots en -eau / -au / -eu → -X (sauf pneus, bleus) ; mots en -al → -AUX (sauf bals, festivals, chacals, carnavals, récitals, régals) ; 7 mots en -ou → -X.',
      'Pour accorder le VERBE : méfie-toi du « nom écran » juste devant le verbe (« Le panier de pommes EST... ») : le vrai chef du sujet est « Le panier » (singulier) !',
    ],
    visualTable: {
      caption: 'Pluriels particuliers à connaître par cœur en CM1',
      headers: ['Terminaison singulier', 'Pluriel', 'Exceptions principales en -S'],
      rows: [
        ['-eau / -au / -eu', '-X (des oiseaux, des jeux)', 'des pneus, des bleus, des landaus'],
        ['-al', '-AUX (des chevaux, journaux)', 'des bals, carnavals, festivals, chacals, régals'],
        ['-ou (règle générale -s)', '-S (des clous, des trous)', '7 en -X : bijou, caillou, chou, genou, hibou, joujou, pou'],
      ],
    },
    workedExample: {
      situation: '« Le panier de pommes rouges ... sur la table. (est / sont) »',
      resolution:
        'Qu’est-ce qui est sur la table ? C’est LE PANIER (singulier, « de pommes rouges » n’est qu’un complément du nom panier) → « est » !',
    },
    trap: {
      wrong: 'Accorder le verbe avec le mot le plus proche (*Le panier de pommes sont...) au lieu du noyau du sujet.',
      right: 'Barre mentalement le complément en « de... » : « Le panier [de pommes] est sur la table » !',
    },
    mnemonic:
      'Imagine le déterminant pluriel (« Des / Les / Ces ») qui distribue des balles de tennis (S ou X) au nom ET à chaque adjectif de son équipe !',
  },
  {
    id: 'cm1_orth_invar_sons',
    title: 'Mots invariables & Valeurs des lettres (m/b/p, s/ss, g/c)',
    subtitle: 'Orthographe lexicale adaptée à la dysorthographie (CM1)',
    subjectGroup: 'Orthographe',
    icon: '✏️',
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['mots_invariables', 'general'],
    referentielSource: 'Liste de fréquence orthographique Éduscol & Échelle Dubois-Buyse',
    readingSeconds: 35,
    keyRule:
      'Les mots invariables (adverbes, prépositions, conjonctions) s’écrivent TOUJOURS exactement de la même façon. Pour les sons complexes, la lettre qui suit dicte l’orthographe (m devant m/b/p, ç devant a/o/u, ge devant a/o, gu devant e/i).',
    methodSteps: [
      'Devant M, B, P : le N des sons [ɑ̃], [ɛ̃], [ɔ̃] se transforme en M (chambre, impossible, emmener, longtemps) — sauf bonbon, néanmoins.',
      'Entre deux voyelles : un seul S chante [z] (poison, fraise) ; il faut deux SS pour chanter [s] (poisson, classe).',
      'Pour trouver une lettre finale muette (grand, vert, chat, long), mets le mot au féminin ou cherche un mot de la même famille (grande → d, verte → t, chaton → t, longue → g) !',
    ],
    visualTable: {
      caption: 'Règles d’or des lettres C et G + Mots invariables CM1',
      headers: ['Règle / Catégorie', 'Devant A, O, U', 'Devant E, I, Y'],
      rows: [
        ['Faire le son [s] avec C', 'Ç avec cédille (garçon, façade, reçu)', 'C simple (cerise, citron, cygne)'],
        ['Faire le son [ʒ] (« j ») avec G', 'GE (nous plongeons, orangeade)', 'G simple (girafe, nuage)'],
        ['Faire le son [g] dur avec G', 'G simple (gare, goûter, légume)', 'GU avec u bouclier (guitare, guêpe)'],
        ['Mots invariables CM1 à fixer', 'toujours, jamais, parfois, autrefois', 'beaucoup, pendant, aujourd’hui, ensuite'],
      ],
    },
    workedExample: {
      situation: 'Écrire correctement « autrefois », « pendant » et « nous plongeons ».',
      resolution:
        '« autrefois » = autre (sans s) + fois (avec s) en 1 mot ; « pendant » = en puis an + t ; « plongeons » = e obligatoire devant o pour faire [ʒ].',
    },
    trap: {
      wrong: 'Oublier le S final des mots en « -fois » (*parfoi, *autrefoi) ou le P muet de « beaucoup ».',
      right: '« Une fois » garde toujours son S dans parfois, autrefois, quelquefois, toutefois ; et beau + coup = beaucoup !',
    },
    mnemonic:
      '« Devant M, B, P, le N prend peur et se transforme en M ! » Et pour une lettre muette finale, appelle sa grande sœur au féminin !',
  },
  {
    id: 'cm1_orth_dictee',
    title: 'Méthode Champion de Dictée (Mots & Phrases CM1)',
    subtitle: 'Les 4 vérifications avant de valider au clavier',
    subjectGroup: 'Orthographe',
    icon: '🎧',
    competenceCodes: ['C3-CM1-FR-DICM', 'C3-CM1-FR-DICP'],
    categories: ['orthographe_dictee', 'orthographe_dictee_phrases'],
    referentielSource: 'Échelle Dubois-Buyse (Échelons 16 à 19 — CM1) & Dictée négociée Éduscol',
    readingSeconds: 30,
    keyRule:
      'En dictée, 80 % des erreurs disparaissent lors d’une relecture méthodique : on n’écrit pas seulement au son, on vérifie la famille du mot, les bulles d’accords du pluriel et la terminaison du verbe.',
    methodSteps: [
      '1️⃣ Écoute toute la phrase une première fois sans taper pour bien comprendre le sens (singulier ou pluriel ? présent ou imparfait ?).',
      '2️⃣ Photographie le mot : double consonne ? lettre muette finale trouvée grâce au féminin ? règle du M devant M, B, P ? accents (é / è / ê) ?',
      '3️⃣ Relis avec la check-list en 3 points : Majuscule + Point ? Pluriels dans les GN (-s/-x) ? Accord du verbe avec son sujet (-e / -es / -ent / -ait / -aient) ?',
    ],
    workedExample: {
      situation: 'Phrase dictée : « Les jeunes renards traversent silencieusement la grande forêt. »',
      resolution:
        '« Les » annonce le pluriel → jeunes (-s), renards (-s + d de renarde), verbe avec ils → traversent (-ent muet), grande forêt (accent circonflexe sur ê, t de forestier).',
    },
    trap: {
      wrong: 'Valider dès le dernier mot tapé sans relire les lettres muettes (-s du pluriel et -ent des verbes).',
      right: 'Prends toujours 5 secondes après le point final pour traquer les -S et -ENT qui ne s’entendent pas à l’oral !',
    },
    mnemonic:
      'La règle des 3 détectives avant d’appuyer sur Valider : 1. Sons & Accents ➔ 2. Pluriels des Noms/Adjectifs ➔ 3. Terminaison du Verbe !',
  },

  // =========================================================================
  // 3. MATHÉMATIQUES CM1 (5 fiches)
  // =========================================================================
  {
    id: 'cm1_ma_mult',
    title: 'Tables de multiplication (2 à 10) & Multiplications à trous',
    subtitle: 'Astuces de mémorisation rapide et lien avec la division',
    subjectGroup: 'Mathématiques',
    icon: '✖️',
    competenceCodes: ['C3-CM1-MA-MULT'],
    categories: ['maths_multiplication'],
    referentielSource: 'Éduscol — Automatismes et faits numériques CM1',
    readingSeconds: 30,
    keyRule:
      'La multiplication est commutative : 7 × 8 donne exactement le même résultat que 8 × 7 (56). Une multiplication à trou (6 × ? = 42) est une division déguisée (42 ÷ 6 = 7).',
    methodSteps: [
      'Retourne le calcul dans le sens que tu connais le mieux : si 8 × 4 t’hésite, pense à 4 × 8 = 32 !',
      'Décompose à partir des repères faciles (× 5 et × 10) : pour calculer 7 × 6, fais (7 × 5) + 7 = 35 + 7 = 42 ; pour × 9, fais (× 10) moins 1 fois le nombre (9 × 7 = 70 − 7 = 63).',
      'Surveille les 4 « boss » les plus redoutés des tables : 6 × 7 = 42, 6 × 8 = 48, 7 × 8 = 56 (5-6-7-8 : 56 = 7 × 8 !), 8 × 8 = 64.',
    ],
    visualTable: {
      caption: 'Les 4 produits « champions » à photographier',
      headers: ['Calcul', 'Résultat', 'Astuce mémo'],
      rows: [
        ['7 × 8', '56', 'Suite magique dans l’ordre : 5 - 6 = 7 × 8 !'],
        ['6 × 8', '48', 'Ça rime : « six fois huit, quarante-huit » !'],
        ['6 × 7', '42', '6 × 6 = 36, plus 6 = 42 !'],
        ['9 × n', '(10 × n) − n', 'Les dizaines valent (n − 1) et la somme des 2 chiffres fait 9 (9 × 7 = 63 → 6+3=9) !'],
      ],
    },
    workedExample: {
      situation: 'Trouver le nombre manquant : 8 × ? = 56',
      resolution:
        'Suite magique « 5, 6, 7, 8 » : 56 = 7 × 8, donc le facteur manquant est 7.',
    },
    trap: {
      wrong: 'Additionner les deux nombres au lieu de multiplier, ou confondre 7 × 8 (56) et 6 × 9 (54).',
      right: 'Pour la table de 9, vérifie toujours que la somme des chiffres du résultat vaut 9 (5 + 4 = 9 → 54 est dans la table de 9, pas 56) !',
    },
    mnemonic:
      '« 5 - 6 - 7 - 8 » ➔ 56 = 7 × 8 ! Et « Six fois six trente-six, six fois huit quarante-huit » !',
  },
  {
    id: 'cm1_ma_calc',
    title: 'Grands nombres & Calcul mental / opérations (CM1)',
    subtitle: 'Numération jusqu’au million, compléments à 1 000, astuces ×5/×9/×11 et divisions',
    subjectGroup: 'Mathématiques',
    icon: '🧠',
    competenceCodes: ['C3-CM1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Attendus Nombres & Calculs fin de CM1',
    readingSeconds: 35,
    keyRule:
      'En CM1, on regroupe les grands nombres par classes de 3 chiffres (millions | milliers | unités) et on s’appuie sur des stratégies rapides : compléments à 1 000, décompositions, multiplications par 5, 9, 11, 100 et divisions euclidiennes (quotient + reste).',
    methodSteps: [
      'Astuces de multiplication : × 5 = (× 10) ÷ 2 ; × 9 = (× 10) − 1 fois le nombre ; × 11 = (× 10) + 1 fois le nombre ; × 50 = moitié × 100.',
      'Additions / soustractions proches de 100 : +99 = +100 − 1 ; −98 = −100 + 2. Dans un calcul sans parenthèses, la multiplication est prioritaire.',
      'Division avec reste (ex. 29 ÷ 5) : cherche le plus grand multiple de 5 inférieur à 29 (5 × 5 = 25), puis le reste (29 − 25 = 4, toujours plus petit que le diviseur !).',
    ],
    visualTable: {
      caption: 'Astuces express de calcul mental CM1',
      headers: ['Calcul', 'Stratégie', 'Exemple'],
      rows: [
        ['× 5 / × 50', 'Moitié puis × 10 (ou × 100)', '18 × 5 = 90 • 14 × 50 = 700'],
        ['× 9 / × 11', '(× 10) − n  |  (× 10) + n', '16 × 9 = 144 • 34 × 11 = 374'],
        ['+ 99 / − 98', '+100 − 1  |  −100 + 2', '256 + 99 = 355 • 540 − 98 = 442'],
      ],
    },
    workedExample: {
      situation: 'Calculer 29 divisé par 5 (quotient et reste) et 50 − 6 × 5.',
      resolution:
        '5 × 5 = 25 et 29 − 25 = 4 → quotient 5, reste 4. Et pour 50 − 6 × 5 : multiplication d’abord (6 × 5 = 30), puis 50 − 30 = 20.',
    },
    trap: {
      wrong: 'Calculer 50 − 6 × 5 de gauche à droite (*44 × 5) ou oublier que le reste doit être plus petit que le diviseur.',
      right: 'La multiplication passe TOUJOURS avant l’addition et la soustraction ; et le reste est toujours strictement inférieur au diviseur !',
    },
    mnemonic:
      'Pour × 5, prends la moitié et ajoute un 0 ; pour +99, ajoute 100 et recule de 1 !',
  },
  {
    id: 'cm1_ma_frac_dec',
    title: 'Fractions simples et nombres décimaux (CM1)',
    subtitle: 'Prendre un tiers, un quart ou une fraction d’une quantité et lire les dixièmes',
    subjectGroup: 'Mathématiques',
    icon: '🍰',
    competenceCodes: ['C3-CM1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Fractions simples et décimaux CM1 (Cycle 3)',
    readingSeconds: 35,
    keyRule:
      'Dans une fraction, le dénominateur (en bas) dit en combien de parts égales on partage l’unité et le numérateur (en haut) dit combien de parts on prend. Les fractions décimales (1/10 = 0,1 ; 1/100 = 0,01) donnent les nombres à virgule.',
    methodSteps: [
      'Prendre le tiers (÷ 3) ou le quart (moitié de la moitié : ÷ 4) d’un nombre : pour le quart de 80, fais 80 ÷ 2 = 40, puis 40 ÷ 2 = 20.',
      'Prendre une fraction d’une quantité (ex. 3/4 de 40) : 1) DIVISE par le bas (40 ÷ 4 = 10), 2) MULTIPLIE par le haut (10 × 3 = 30).',
      'Comparer deux nombres décimaux (ex. 3,8 et 3,15) : compare d’abord la partie entière, puis les dixièmes (3,80 > 3,15).',
    ],
    visualTable: {
      caption: 'Correspondances fractions ↔ nombres décimaux en CM1',
      headers: ['Écriture fractionnaire', 'Sens', 'Écriture à virgule'],
      rows: [
        ['1/2 (un demi)', 'La moitié de 1', '0,5 (5 dixièmes)'],
        ['1/4 (un quart)', 'La moitié de la moitié', '0,25 (25 centièmes)'],
        ['3/4 (trois quarts)', '3 fois 0,25', '0,75 (75 centièmes)'],
        ['1/10 et 1/100', 'Un dixième / un centième', '0,1 et 0,01'],
      ],
    },
    workedExample: {
      situation: 'Calculer mentalement les 3/4 de 40 billes.',
      resolution:
        'Un quart de 40 = 40 ÷ 4 = 10 billes. Trois quarts = 3 × 10 = 30 billes.',
    },
    trap: {
      wrong: 'Croire que 3,8 est plus petit que 3,15 parce que 8 < 15 (*faux !).',
      right: 'Compare toujours le chiffre des DIXIÈMES juste après la virgule (3,80 > 3,15) !',
    },
    mnemonic:
      'Dénominateur en bas commence par D comme DIVISER ➔ je divise d’abord par le bas, puis je multiplie par le haut !',
  },
  {
    id: 'cm1_ma_mes',
    title: 'Grandeurs & Mesures : Conversions, Périmètre et Aire',
    subtitle: 'Utiliser le tableau km→mm et ne plus confondre contour et surface',
    subjectGroup: 'Mathématiques',
    icon: '📏',
    competenceCodes: ['C3-CM1-MA-MES'],
    categories: ['maths_grandeurs_mesures'],
    referentielSource: 'Éduscol Cycle 3 & Sésamath Grandeurs et Mesures CM1',
    readingSeconds: 40,
    keyRule:
      'Dans les tableaux de longueurs (km, hm, dam, m, dm, cm, mm), de masses (kg…g) et de contenances (hL…L, dL, cL, mL), on place UN SEUL chiffre par colonne. En géométrie mesurée, le PÉRIMÈTRE est la longueur du tour (en m ou cm) et l’AIRE est la surface intérieure (en m² ou cm²).',
    methodSteps: [
      'Pour convertir (ex. 4 km en m ou 350 cm en m) : place le chiffre des unités dans la colonne de l’unité de départ, puis complète avec des zéros (ou place la virgule) jusqu’à l’unité demandée.',
      'Périmètre d’un rectangle (la clôture autour du jardin) : additionne les 4 côtés = 2 × (Longueur + largeur).',
      'Aire d’un rectangle (le gazon à l’intérieur du jardin) : multiplie Longueur × largeur (unité avec un petit 2 : cm² ou m²).',
    ],
    visualTable: {
      caption: 'Repères de conversion & Formules Périmètre vs Aire',
      headers: ['Domaine', 'Égalités indispensables en CM1', 'Astuce'],
      rows: [
        ['Longueurs', '1 km = 1 000 m • 1 m = 100 cm • 1 cm = 10 mm', 'kilo = × 1 000 | centi = ÷ 100'],
        ['Masses & Contenances', '1 t = 1 000 kg • 1 kg = 1 000 g • 1 L = 100 cL = 1 000 mL', 'Une brique de lait = 1 L = 100 cL'],
        ['Périmètre rectangle', 'P = 2 × (L + l)   |   Carré : P = 4 × côté', 'Contour extérieur (en cm ou m)'],
        ['Aire rectangle', 'A = L × l         |   Carré : A = côté × côté', 'Surface intérieure (en cm² ou m²)'],
      ],
    },
    workedExample: {
      situation: 'Rectangle de longueur 8 m et de largeur 5 m : quel périmètre et quelle aire ?',
      resolution:
        'Périmètre = 2 × (8 + 5) = 2 × 13 = 26 m. Aire = 8 × 5 = 40 m².',
    },
    trap: {
      wrong: 'Additionner deux mesures exprimées dans des unités différentes (*1,2 km + 800 m = 801,2) ou oublier de doubler L + l pour le périmètre.',
      right: 'Convertis TOUJOURS dans la même unité avant d’additionner (1 200 m + 800 m = 2 000 m = 2 km) !',
    },
    mnemonic:
      'Tableau des longueurs dans l’ordre : « Kilo - Hecto - Déca - Mètre - Déci - Centi - Milli » — et PÉRIMÈTRE = Périphérique (le tour) !',
  },
  {
    id: 'cm1_ma_heur',
    title: 'Lire l’heure à 5 minutes près & Calculer des durées',
    subtitle: 'Les deux aiguilles du cadran et la méthode des bonds',
    subjectGroup: 'Mathématiques',
    icon: '⏰',
    competenceCodes: ['C3-CM1-MA-HEUR'],
    categories: ['maths_heure'],
    referentielSource: 'Éduscol — Grandeurs temporelles et lecture de l’heure (CM1)',
    readingSeconds: 35,
    keyRule:
      'Sur une horloge à aiguilles : la PETITE aiguille indique les heures (chiffres 1 à 12) et la GRANDE aiguille indique les minutes en comptant de 5 en 5 à chaque grand nombre (table de 5 : sur le 3 → 15 min, sur le 6 → 30 min, sur le 9 → 45 min).',
    methodSteps: [
      'Regarde d’abord la petite aiguille (entre le 4 et le 5, il est encore 4 heures…).',
      'Multiplie par 5 le nombre pointé par la grande aiguille : sur le 4 → 4 × 5 = 20 min ; sur le 7 → 7 × 5 = 35 min ; sur le 11 → 11 × 5 = 55 min.',
      'Pour calculer une durée entre deux horaires (ex. de 14h40 à 16h15), trace une petite flèche et passe par l’heure pile : 14h40 → 15h00 (+20 min) → 16h15 (+1 h 15 min) = 1 h 35 min !',
    ],
    visualTable: {
      caption: 'Repères rapides sur le cadran et durées',
      headers: ['Grande aiguille', 'Minutes', 'Expression courante'],
      rows: [
        ['Sur le 12 (tout en haut)', '00 min', 'Heure pile (ex. 8h00)'],
        ['Sur le 3 (à droite)', '15 min (1/4 h)', '… et quart (ex. 8h15)'],
        ['Sur le 6 (en bas)', '30 min (1/2 h)', '… et demie (ex. 8h30)'],
        ['Sur le 9 (à gauche)', '45 min (3/4 h)', 'Heure SUIVANTE moins le quart (8h45 = 9 h moins le quart !)'],
      ],
    },
    workedExample: {
      situation: 'Régler « 5 heures moins le quart » sur l’horloge.',
      resolution:
        'Il n’est pas encore 5 h ! Il manque 15 minutes avant 5 h, donc il est 4h45 : petite aiguille proche du 5 (après le 4) et grande aiguille sur le 9 (9 × 5 = 45).',
    },
    trap: {
      wrong: 'Calculer une durée en base 100 (*15h00 − 14h40 = 60 min) ou régler « 5 h moins le quart » sur 5h45.',
      right: 'Une heure compte 60 minutes (pas 100 !) et « 5 h moins le quart » = 4h45 (un quart d’heure AVANT 5 h) !',
    },
    mnemonic:
      'Grande aiguille = Table de 5 ! Et souviens-toi : 1 h = 60 min, 1 min = 60 s, 1 jour = 24 h !',
  },
  {
    id: 'cm1_ma_geom',
    title: 'Géométrie CM1 : Droites, Polygones, Cercle & Solides',
    subtitle: 'Vocabulaire précis et propriétés pour reconnaître chaque figure',
    subjectGroup: 'Mathématiques',
    icon: '📐',
    competenceCodes: ['C3-CM1-MA-GEOM'],
    categories: ['maths_geometrie'],
    referentielSource: 'Éduscol — Espace et Géométrie Cycle 3 (Attendus CM1)',
    readingSeconds: 35,
    keyRule:
      'En géométrie CM1, on ne juge pas « à peu près à l’œil » : on s’appuie sur les codages et les propriétés exactes (angles droits vérifiés à l’équerre, côtés égaux au compas, rayon et diamètre du cercle, faces/arêtes/sommets des solides).',
    methodSteps: [
      'Droites : deux droites perpendiculaires (⊥) se coupent en formant un angle droit (90°) ; deux droites parallèles (//) gardent toujours le même écartement et ne se coupent jamais.',
      'Polygones : Carré = 4 côtés égaux ET 4 angles droits ; Losange = 4 côtés égaux (sans angle droit obligatoire) ; Rectangle = 4 angles droits et côtés opposés égaux.',
      'Triangles : Rectangle = 1 angle droit ; Isocèle = 2 côtés égaux ; Équilatéral = 3 côtés égaux. Cercle : Diamètre = 2 × Rayon.',
    ],
    visualTable: {
      caption: 'Carte d’identité express des figures et solides CM1',
      headers: ['Figure / Solide', 'Propriété clé', 'Nombre à retenir'],
      rows: [
        ['Carré vs Rectangle', 'Carré : 4 côtés égaux + 4 angles droits', 'Carré : 4 axes de symétrie | Rectangle : 2 axes'],
        ['Hexagone / Pentagone', 'Polygones fermés à segments droits', 'Pentagone = 5 côtés | Hexagone = 6 | Octogone = 8'],
        ['Cercle (centre O)', 'Écartement du compas = Rayon R', 'Diamètre D = 2 × R (passe par le centre O)'],
        ['Cube & Pavé droit', 'Faces carrées (cube) ou rectangulaires (pavé)', '6 faces • 12 arêtes • 8 sommets'],
      ],
    },
    workedExample: {
      situation: 'Un cercle a un diamètre de 14 cm. Quel écartement donner au compas pour le tracer ?',
      resolution:
        'Le compas se règle sur le RAYON (la moitié du diamètre) : 14 cm ÷ 2 = 7 cm.',
    },
    trap: {
      wrong: 'Confondre les 8 sommets (les « coins ») et les 12 arêtes (les « segments ») du cube, ou tracer un cercle en prenant le diamètre comme écartement du compas.',
      right: 'Écartement du compas = TOUJOURS le RAYON (= Diamètre ÷ 2) !',
    },
    mnemonic:
      'Sur un dé à jouer (un cube) : 6 faces (chiffres 1 à 6), 8 coins qui piquent (sommets : 4 en haut + 4 en bas) et 12 bords (arêtes) !',
  },

  // =========================================================================
  // 4. HISTOIRE, GÉOGRAPHIE, CULTURE & ANGLAIS CM1 (4 fiches)
  // =========================================================================
  {
    id: 'cm1_hg_hist',
    title: 'Histoire CM1 : De la Préhistoire jusqu’à Louis XIV',
    subtitle: 'Les grandes périodes et les repères chronologiques du programme de CM1',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🏰',
    competenceCodes: ['C3-CM1-HG-HIST'],
    categories: ['histoire_frise'],
    referentielSource: 'Programme officiel Histoire CM1 (BO Cycle 3 — Thèmes 1, 2 et 3)',
    readingSeconds: 40,
    keyRule:
      'Le programme d’Histoire de CM1 parcourt 3 grandes étapes : « Et avant la France ? » (Préhistoire, Celtes/Gaulois, Gallo-Romains, Clovis, Charlemagne), « Le temps des rois » au Moyen Âge (Capétiens, Saint Louis, guerre de Cent Ans/Jeanne d’Arc) et aux Temps modernes (François Ier/Renaissance, Henri IV, Louis XIV).',
    methodSteps: [
      'Situe d’abord la grande période sur la frise : Préhistoire (avant -3300) ➔ Antiquité (-3300 à 476) ➔ Moyen Âge (476 à 1492) ➔ Temps modernes (1492 à 1789) ➔ Époque contemporaine (depuis 1789).',
      'Pour calculer le siècle à partir d’une année positive : prends le nombre de centaines et ajoute 1 (ex. 1515 → 15 + 1 = XVIe siècle ; 800 compte pile → VIIIe siècle, 1900 → XIXe siècle).',
      'Relie chaque personnage phare de CM1 à son siècle et son événement clé dans le tableau ci-dessous.',
    ],
    visualTable: {
      caption: 'Les repères incontournables d’Histoire CM1',
      headers: ['Date / Période', 'Personnage ou Événement', 'À retenir'],
      rows: [
        ['52 av. J.-C. (Antiquité)', 'Vercingétorix & Jules César à Alésia', 'Début de la Gaule romaine (aqueducs, arènes, latin)'],
        ['496 • 800 • 987', 'Clovis (Mérovingien) • Charlemagne • Hugues Capet', '800 : Charlemagne empereur | 987 : dynastie capétienne'],
        ['XIIIe – XVe s. (Moyen Âge)', 'Saint Louis (Louis IX) • Jeanne d’Arc (1429)', 'Guerre de Cent Ans (France contre Angleterre)'],
        ['1492 – XVIe s. (Temps mod.)', 'François Ier (1515), Léonard de Vinci, Henri IV (1598)', 'Renaissance (Chambord) & Édit de Nantes (paix religieuse)'],
        ['1661 – 1715 (Temps mod.)', 'Louis XIV, le « Roi-Soleil »', 'Monarchie absolue et château de Versailles'],
      ],
    },
    workedExample: {
      situation: 'À quelle période et à quel roi associer le château de Chambord et Léonard de Vinci ?',
      resolution:
        'Aux Temps modernes (XVIe siècle, la Renaissance), sous le règne de François Ier (roi à partir de 1515).',
    },
    trap: {
      wrong: 'Placer Charlemagne ou Jeanne d’Arc dans l’Antiquité, ou oublier d’ajouter +1 pour trouver le siècle (1661 est au XVIIe siècle, pas au XVIe !).',
      right: 'Moyen Âge = de 476 à 1492 ; Temps modernes = de 1492 (Christophe Colomb) à 1789 (Révolution française) !',
    },
    mnemonic:
      'Les 4 dates charnières des 5 périodes : -3300 (Écriture) ➔ 476 (Chute de Rome) ➔ 1492 (Amérique) ➔ 1789 (Révolution) !',
  },
  {
    id: 'cm1_hg_geo',
    title: 'Géographie CM1 : La France et les pays d’Europe',
    subtitle: 'Repérer nos voisins, les reliefs/mers et les grandes capitales européennes',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🗺️',
    competenceCodes: ['C3-CM1-HG-GEO'],
    categories: ['geographie_europe'],
    referentielSource: 'Programme Géographie Cycle 3 (Repères France & Europe)',
    readingSeconds: 35,
    keyRule:
      'Sur la carte d’Europe, repère d’abord la France (l’Hexagone) et ses mers bordières (Manche au nord-ouest, océan Atlantique à l’ouest, mer Méditerranée au sud-est), puis oriente-toi avec la rose des vents (Nord en haut, Sud en bas, Ouest à gauche, Est à droite).',
    methodSteps: [
      'Repère les silhouettes uniques : l’Italie en forme de botte au sud-est, la péninsule Ibérique (Espagne + Portugal) au sud-ouest, les îles Britanniques (Royaume-Uni + Irlande) au nord-ouest.',
      'Au nord-est et à l’est de la France : Belgique (Bruxelles) puis Pays-Bas (Amsterdam), Allemagne (Berlin), Suisse (Berne) ; plus à l’est : Pologne (Varsovie), Autriche (Vienne), Ukraine (Kiev).',
      'Tout au nord (Scandinavie/Nordiques) de gauche à droite : Norvège (Oslo), Suède (Stockholm), Finlande (Helsinki), et le petit Danemark (Copenhague) juste au-dessus de l’Allemagne.',
    ],
    visualTable: {
      caption: 'Capitales européennes essentielles à connaître en CM1',
      headers: ['Pays voisins de la France', 'Capitale', 'Autres pays d’Europe', 'Capitale'],
      rows: [
        ['Espagne 🇪🇸', 'Madrid', 'Portugal 🇵🇹', 'Lisbonne'],
        ['Italie 🇮🇹', 'Rome', 'Grèce 🇬🇷', 'Athènes'],
        ['Allemagne 🇩🇪', 'Berlin', 'Pologne 🇵🇱 / Autriche 🇦🇹', 'Varsovie / Vienne'],
        ['Belgique 🇧🇪 / Suisse 🇨🇭', 'Bruxelles / Berne', 'Pays-Bas 🇳🇱 / Danemark 🇩🇰', 'Amsterdam / Copenhague'],
        ['Royaume-Uni 🇬🇧 (outre-Manche)', 'Londres', 'Irlande 🇮🇪 / Suède 🇸🇪', 'Dublin / Stockholm'],
      ],
    },
    workedExample: {
      situation: 'Placer la Belgique, les Pays-Bas et l’Allemagne au nord-est de la France.',
      resolution:
        'La Belgique touche directement le nord de la France ; les Pays-Bas sont juste au-dessus de la Belgique ; le grand pays à l’est du Rhin est l’Allemagne.',
    },
    trap: {
      wrong: 'Croire que Genève ou Zurich est la capitale de la Suisse, ou confondre la Suède, la Suisse et la Norvège.',
      right: 'Capitale fédérale de la Suisse = BERNE (au cœur des Alpes) ; Suède = grand pays nordique au milieu entre la Norvège (à l’ouest) et la Finlande (à l’est) !',
    },
    mnemonic:
      'En Scandinavie de gauche à droite : N - S - F = Norvège (Oslo) ➔ Suède (Stockholm) ➔ Finlande (Helsinki) !',
  },
  {
    id: 'cm1_cult_gen',
    title: 'Sciences & Vivant (CM1)',
    subtitle: 'Cycle de l’eau, système solaire, corps humain et grands repères terrestres',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🔬',
    competenceCodes: ['C3-CM1-CULT-GEN'],
    categories: ['savoirs_generaux'],
    referentielSource: 'BO Cycle 3 — Sciences & Technologie (CM1)',
    readingSeconds: 30,
    keyRule:
      'En Sciences CM1, on étudie le cycle naturel de l’eau (évaporation, condensation, précipitations, ruissellement), le système solaire (Mercure, Vénus, Terre, Mars…), le fonctionnement du corps humain (circulation sanguine, respiration) et les grands repères de la Terre (continents, océans, reliefs).',
    methodSteps: [
      'États et cycle de l’eau : solide (glace < 0 °C) ↔ liquide ↔ gaz (vapeur d’eau invisible > 100 °C). Le Soleil évapore l’eau des océans, qui se condense en nuages puis retombe en pluie.',
      'Système solaire : retiens les 4 planètes rocheuses proches du Soleil dans l’ordre : Mercure, Vénus, Terre, Mars.',
      'Corps humain & Terre : le cœur agit comme une pompe pour faire circuler le sang ; la Terre compte 6 continents et le plus grand océan est l’océan Pacifique.',
    ],
    workedExample: {
      situation: 'Quelles sont les 4 planètes rocheuses du Système solaire dans l’ordre depuis le Soleil ?',
      resolution:
        'Mercure → Vénus → Terre → Mars.',
    },
    trap: {
      wrong: 'Croire que la buée blanche au-dessus d’une casserole est de la vapeur d’eau gazeuse.',
      right: 'La vraie vapeur d’eau (gaz) est INVISIBLE ; le nuage blanc de buée est déjà formé de minuscules gouttelettes d’eau LIQUIDE !',
    },
    mnemonic:
      'Les 4 planètes rocheuses : « Me Voici Tout Mouillé » = Mercure, Vénus, Terre, Mars !',
  },
  {
    id: 'cm1_emc_temps',
    title: 'Calendrier, EMC et repères civiques (CM1)',
    subtitle: 'Durées calendaires (siècle, année bissextile), écologie citoyenne et valeurs républicaines',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '⚖️',
    competenceCodes: ['C3-CM1-CULT-GEN'],
    categories: ['savoirs_generaux'],
    referentielSource: 'BO Cycle 3 — Enseignement Moral et Civique & Repères temporels (CM1)',
    readingSeconds: 30,
    keyRule:
      'Le calendrier s’appuie sur le mouvement de la Terre autour du Soleil : 1 an = 365 jours (366 jours lors d’une année bissextile tous les 4 ans) et 1 siècle = 100 ans. En EMC, être citoyen, c’est connaître les valeurs de la République, les gestes de secours et le tri des déchets.',
    methodSteps: [
      'Calendrier : compte sur les bosses et creux de tes phalanges pour connaître les mois de 31 jours (bosse) et de 30 jours (creux, sauf février : 28 ou 29 jours).',
      'Écologie & tri citoyen : le verre (bouteilles, pots) est recyclable à l’infini sans perdre ses qualités ; trier ses déchets protège les ressources.',
      'Citoyenneté & Secours : devise « Liberté, Égalité, Fraternité » ; numéros d’urgence : 15 (SAMU), 17 (Police), 18 (Pompiers), 112 (Urgence européenne).',
    ],
    workedExample: {
      situation: 'Combien de jours compte une année normale et une année bissextile ?',
      resolution:
        '365 jours pour une année normale et 366 jours (avec un 29 février) tous les 4 ans lors d’une année bissextile.',
    },
    trap: {
      wrong: 'Confondre un siècle (100 ans) avec un millénaire (1 000 ans), ou oublier le 29 février des années bissextiles.',
      right: '1 décennie = 10 ans • 1 siècle = 100 ans • 1 millénaire = 1 000 ans !',
    },
    mnemonic:
      'Numéros d’urgence : 15 (SAMU médical), 17 (Police/Gendarmerie), 18 (Pompiers), 112 (Urgence partout en Europe) !',
  },
  {
    id: 'cm1_lv_ang',
    title: 'Anglais CM1 (Niveau A1) : Mots clés & Phrases simples',
    subtitle: 'Se présenter, couleurs, nombres, jours, météo et ordre des mots',
    subjectGroup: 'Anglais',
    icon: '🇬🇧',
    competenceCodes: ['C3-CM1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes Cycle 3 & Repères CECRL A1',
    readingSeconds: 35,
    keyRule:
      'En anglais, deux grandes différences avec le français sont à retenir dès le CM1 : 1) on dit son âge avec le verbe ÊTRE (« I am nine / ten years old »), et 2) l’adjectif (couleur, taille) se place toujours AVANT le nom et ne prend jamais de -s (« two red cars ») !',
    methodSteps: [
      'Questions & réponses de présentation : « What’s your name? → My name is... » ; « How old are you? → I am ten (years old). » ; « Where do you live? → I live in France. » ; « How are you? → I’m fine, thank you! »',
      'Repère les majuscules obligatoires en anglais : le pronom « I » (je), les jours de la semaine (Monday… Sunday) et les mois (January… December) prennent TOUJOURS une majuscule !',
      'Pour remettre une phrase anglaise dans l’ordre : Sujet + Verbe + (Adjectif) + Nom.',
    ],
    visualTable: {
      caption: 'Expressions indispensables d’Anglais CM1 (A1)',
      headers: ['Question / Thème', 'En anglais', 'Sens / Astuce'],
      rows: [
        ['Dire son âge', 'How old are you? → I am ten.', 'Verbe BE (am / are / is), jamais have !'],
        ['La météo', 'What’s the weather like? → It’s sunny / rainy / windy / snowy.', 'sun → sunny, rain → rainy, wind → windy'],
        ['Capacité & Goûts', 'I can swim, I can’t fly. • I like apples.', 'can = savoir/pouvoir | can’t = ne pas pouvoir'],
        ['Adjectif + Nom', 'a big blue house • three black cats', 'Adjectif AVANT le nom et sans -s !'],
      ],
    },
    workedExample: {
      situation: 'Remettre dans l’ordre pour dire « J’ai un grand chien marron » : [dog.] [have] [brown] [I] [a] [big]',
      resolution:
        'Sujet + verbe : « I have » + article « a » + taille + couleur + nom : « big brown dog. » → « I have a big brown dog. »',
    },
    trap: {
      wrong: 'Traduire mot à mot du français (*I have ten years ou *a dog brown).',
      right: 'En anglais : « I AM ten » (je suis âgé de 10 ans) et l’adjectif passe DEVANT le nom (« a brown dog ») !',
    },
    mnemonic:
      'En anglais, l’adjectif est très poli mais pressé : il passe TOUJOURS DEVANT le nom et ne porte jamais de S au pluriel !',
  },
];

export const CM1_SHEET_BY_ID: Record<string, Cm1LessonSheet> = Object.fromEntries(
  CM1_LESSON_SHEETS.map((s) => [s.id, s])
);

/**
 * Résout la Fiche Mémo CM1 exacte correspondant à n'importe quelle question rencontrée
 * par un élève de CM1 (y compris les questions procédurales et les révisions CE2 tirées en séance CM1,
 * avec distinction fine des 4 sous-familles d'orthographe).
 */
export function resolveCm1LessonSheet(question: Question): Cm1LessonSheet {
  const text = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`.toLowerCase();

  if (question.category === 'orthographe_accords') {
    if (question.subType === 'infinitif_participe') {
      return CM1_SHEET_BY_ID['cm1_orth_inf_part'];
    }
    if (question.subType === 'homophones') {
      return CM1_SHEET_BY_ID['cm1_orth_homo'];
    }
    if (question.subType === 'accords_gn') {
      return CM1_SHEET_BY_ID['cm1_orth_accords_gn'];
    }
    if (question.subType === 'mots_invariables' || question.subType === 'general') {
      return CM1_SHEET_BY_ID['cm1_orth_invar_sons'];
    }

    // Détection sémantique pour les questions d'orthographe sans subType explicite
    if (/infinitif|participe|-er|-é|vendre|vendu/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_orth_inf_part'];
    }
    if (/homophone|\ba\s*\/\s*à|\bet\s*\/\s*est|\bson\s*\/\s*sont|\bon\s*\/\s*ont|\bou\s*\/\s*où|\bce\s*\/\s*se|\bces\s*\/\s*ses|\bleur/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_orth_homo'];
    }
    if (/invariable|cédille|devant m, b, p|lettre muette|son \[/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_orth_invar_sons'];
    }
    return CM1_SHEET_BY_ID['cm1_orth_accords_gn'];
  }

  // Affinage Lot 2B : séparation Présent/Futur vs Temps du passé (Passé composé / Passé simple)
  if (question.category === 'conjugaison_present_general') {
    if (/passé composé|passé simple|participe passé|auxiliaire être|auxiliaire avoir/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_fr_conj_passe'];
    }
    return CM1_SHEET_BY_ID['cm1_fr_conj'];
  }

  // Affinage Lot 2B : séparation Calcul mental/grands nombres vs Fractions simples & Décimaux
  if (question.category === 'maths_calcul_mental') {
    if (/fraction|décimal|décimaux|dixième|centième|virgule|\btiers\b|\bquart\b|\bquarts\b|\b1\/|\b2\/|\b3\//.test(text)) {
      return CM1_SHEET_BY_ID['cm1_ma_frac_dec'];
    }
    return CM1_SHEET_BY_ID['cm1_ma_calc'];
  }

  // Affinage Lot 2B : séparation Sciences & Vivant vs Calendrier, EMC & Repères civiques
  if (question.category === 'savoirs_generaux') {
    if (/siècle|bissextile|calendrier|année normale|recycl|déchets|écologie|république|citoyen|secours|urgence|laïcité|devise/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_emc_temps'];
    }
    return CM1_SHEET_BY_ID['cm1_cult_gen'];
  }

  const byCategory = CM1_LESSON_SHEETS.find((s) => s.categories.includes(question.category));
  return byCategory || CM1_LESSON_SHEETS[0];
}

/**
 * Construit le texte complet fluide destiné à la synthèse vocale (bouton Écouter la fiche 🔊)
 */
export function buildCm1SheetSpeechText(sheet: Cm1LessonSheet): string {
  const stepsText = sheet.methodSteps.map((step, i) => `Étape ${i + 1} : ${step}`).join(' ');
  return [
    `Fiche mémo CM1 : ${sheet.title}.`,
    `L'essentiel à retenir : ${sheet.keyRule}`,
    `La méthode : ${stepsText}`,
    `Exemple : ${sheet.workedExample.situation} ${sheet.workedExample.resolution}`,
    `Attention au piège : évite de ${sheet.trap.wrong} Bon réflexe : ${sheet.trap.right}`,
    `Astuce mémo : ${sheet.mnemonic}`,
  ].join(' ');
}

export function getCm1SheetStats(profileId?: string | null): Record<string, Cm1SheetStatEntry> {
  try {
    const raw = getProfileItem(CM1_SHEET_STATS_SUFFIX, profileId);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCm1SheetStats(
  stats: Record<string, Cm1SheetStatEntry>,
  profileId?: string | null
): void {
  try {
    setProfileItem(CM1_SHEET_STATS_SUFFIX, JSON.stringify(stats), profileId);
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Vérifie si la compétence/fiche associée à la question fait déjà partie des lacunes actives CM1
 * AVANT d'enregistrer la tentative courante.
 */
export function isQuestionAlreadyCm1Lacune(question: Question): boolean {
  const spaced = getSpacedRepetitionQueue();
  if (spaced[question.id]) return true;

  const sheet = resolveCm1LessonSheet(question);
  const sheetStats = getCm1SheetStats();
  if (sheetStats[sheet.id] && sheetStats[sheet.id].activeErrors > 0) {
    return true;
  }

  // Vérifier aussi si une autre question CM1 de la même fiche est déjà en lacune active
  const activeCm1Lacunes = getActiveRemediationQuestions('CM1');
  return activeCm1Lacunes.some((lq) => resolveCm1LessonSheet(lq).id === sheet.id);
}

/**
 * Met à jour l'état de maîtrise de la Fiche Mémo CM1 suite à une réponse en séance CM1
 * (fonctionne aussi bien pour les questions statiques que procédurales !).
 */
export function recordCm1SheetOutcome(question: Question, initialSuccess: boolean): void {
  const sheet = resolveCm1LessonSheet(question);
  const stats = getCm1SheetStats();
  const existing = stats[sheet.id];

  if (!initialSuccess) {
    stats[sheet.id] = {
      sheetId: sheet.id,
      activeErrors: (existing?.activeErrors || 0) + 1,
      consecutivePasses: 0,
      lastErrorAt: new Date().toISOString(),
    };
    saveCm1SheetStats(stats);
  } else if (existing) {
    const nextPasses = (existing.consecutivePasses || 0) + 1;
    if (nextPasses >= 2) {
      delete stats[sheet.id];
    } else {
      stats[sheet.id] = {
        ...existing,
        consecutivePasses: nextPasses,
      };
    }
    saveCm1SheetStats(stats);
  }
}

/**
 * Calcule la liste ordonnée des Fiches Mémo CM1 recommandées en priorité à l'élève
 * en croisant la file de répétition espacée CM1 et l'historique des erreurs par compétence.
 */
export function getRecommendedCm1Sheets(): Array<{
  sheet: Cm1LessonSheet;
  lacuneCount: number;
  lastErrorAt: string;
}> {
  const map = new Map<
    string,
    { sheet: Cm1LessonSheet; lacuneCount: number; lastErrorAt: string }
  >();

  const spacedDict = getSpacedRepetitionQueue();
  const activeCm1Questions = getActiveRemediationQuestions('CM1');
  for (const q of activeCm1Questions) {
    const sheet = resolveCm1LessonSheet(q);
    const meta = spacedDict[q.id];
    const prev = map.get(sheet.id);
    const failWeight = meta?.failuresCount || 1;
    const ts = meta?.lastTestedAt || '';
    if (!prev) {
      map.set(sheet.id, { sheet, lacuneCount: failWeight, lastErrorAt: ts });
    } else {
      prev.lacuneCount += failWeight;
      if (ts > prev.lastErrorAt) prev.lastErrorAt = ts;
    }
  }

  const sheetStats = getCm1SheetStats();
  for (const entry of Object.values(sheetStats)) {
    const sheet = CM1_SHEET_BY_ID[entry.sheetId];
    if (!sheet || entry.activeErrors <= 0) continue;
    const prev = map.get(sheet.id);
    if (!prev) {
      map.set(sheet.id, {
        sheet,
        lacuneCount: entry.activeErrors,
        lastErrorAt: entry.lastErrorAt,
      });
    } else {
      prev.lacuneCount = Math.max(prev.lacuneCount, entry.activeErrors);
      if (entry.lastErrorAt > prev.lastErrorAt) prev.lastErrorAt = entry.lastErrorAt;
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.lacuneCount !== a.lacuneCount) return b.lacuneCount - a.lacuneCount;
    return b.lastErrorAt.localeCompare(a.lastErrorAt);
  });
}

/**
 * Construit un mini-test flash de 3 questions CM1 ciblées exactement sur une Fiche Mémo
 * (« ⚡ Vérifier si j'ai compris — 3 questions flash ») :
 * 1. Intègre en priorité les questions CM1 en lacune active correspondant à cette fiche,
 * 2. Complète avec la banque statique CM1 correspondant à cette fiche,
 * 3. Complète si besoin avec le générateur procédural CM1 correspondant.
 */
export function buildCm1FlashQuizForSheet(sheet: Cm1LessonSheet, count: number = 3): Question[] {
  const picked: Question[] = [];
  const usedIds = new Set<string>();

  const matchesSheet = (q: Question) =>
    q.level === 'CM1' && resolveCm1LessonSheet(q).id === sheet.id;

  // 1. Lacunes actives sur cette fiche en priorité
  const activeLacunes = shuffleArray(
    getActiveRemediationQuestions('CM1').filter(matchesSheet)
  );
  for (const lq of activeLacunes) {
    if (picked.length >= count) break;
    picked.push(lq);
    usedIds.add(lq.id);
  }

  // 2. Questions statiques CM1 correspondant exactement à cette fiche
  const staticPool = shuffleArray(
    ALL_QUESTIONS.filter((q) => matchesSheet(q) && !usedIds.has(q.id))
  );
  // Si la catégorie possède aussi un générateur procédural, réserver 1 place au procédural pour renouveler les nombres !
  const primaryCat = sheet.categories[0];
  const hasProcedural = [
    'maths_multiplication',
    'maths_calcul_mental',
    'maths_grandeurs_mesures',
    'maths_heure',
    'conjugaison_present_general',
    'conjugaison_imparfait',
  ].includes(primaryCat);

  const staticLimit = hasProcedural ? Math.max(1, count - 1) : count;
  for (const sq of staticPool) {
    if (picked.length >= staticLimit) break;
    picked.push(sq);
    usedIds.add(sq.id);
  }

  // 3. Compléter avec le générateur procédural CM1 (ou le reste du pool statique)
  if (hasProcedural && picked.length < count) {
    while (picked.length < count) {
      const pq = generateProceduralQuestion('CM1', primaryCat);
      picked.push(pq);
      usedIds.add(pq.id);
    }
  } else {
    for (const sq of staticPool) {
      if (picked.length >= count) break;
      if (!usedIds.has(sq.id)) {
        picked.push(sq);
        usedIds.add(sq.id);
      }
    }
  }

  return shuffleArray(picked).map((q) => prepareQuestion(q));
}
