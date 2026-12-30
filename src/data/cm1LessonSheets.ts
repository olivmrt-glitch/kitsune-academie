import { Level, Question, QuestionCategory } from '../types';
import { ALL_QUESTIONS } from './questionsBank';
import {
  getActiveRemediationQuestions,
  getSpacedRepetitionQueue,
  prepareQuestion,
  shuffleArray,
} from '../utils/spacedRepetition';
import {
  generateProceduralForNotion,
  generateProceduralQuestion,
} from '../utils/proceduralGenerators';
import { getProfileItem, setProfileItem } from '../utils/profileStorage';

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
  levels?: Level[];
  notionIds?: string[];
  legacyIds?: string[];
  competenceCodes: string[];
  categories: QuestionCategory[];
  orthoSubTypes?: Array<'infinitif_participe' | 'accords_gn' | 'homophones' | 'mots_invariables' | 'general'>;
  referentielSource: string;
  readingSeconds: number;
  /** Bloc 1 : L'essentiel à retenir en 1 ou 2 phrases */
  keyRule: string;
  /** Bloc 2 : 2 étapes courtes de méthode + tableau visuel court optionnel + exemple résolu */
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

const CM1_SHEET_STATS_SUFFIX = 'cm1_sheet_lacunes_v1';

export interface Cm1SheetStatEntry {
  sheetId: string;
  activeErrors: number;
  consecutivePasses: number;
  lastErrorAt: string;
}

/**
 * 36 Micro-Fiches Mémo CM1 calibrées Cycle 3 (9–10 ans — Lot 4C-1).
 * - 100 % des 23 IDs CM1 historiques et Lot 2B préservés (rétrocompatibilité localStorage).
 * - Corps élève strictement calibré entre 75 et 130 mots, phrases courtes (≤ 16 mots en moyenne).
 * - 2 étapes courtes dans `methodSteps` pour un affichage zéro-scroll en 2 colonnes.
 */
export const CM1_LESSON_SHEETS: Cm1LessonSheet[] = [
  // =========================================================================
  // 1. FRANÇAIS CM1 (10 fiches)
  // =========================================================================
  {
    id: 'cm1_fr_etrav',
    title: 'Être et Avoir au présent',
    subtitle: 'Conjuguer sans confondre sont/ont ni est/a',
    subjectGroup: 'Français',
    icon: '📖',
    levels: ['CM1'],
    notionIds: ['cm1_fr_etrav'],
    competenceCodes: ['C3-CM1-FR-ETRAV'],
    categories: ['conjugaison_present_etre_avoir'],
    referentielSource: 'Éduscol — Attendus de fin de CM1 (Conjugaison)',
    readingSeconds: 25,
    keyRule:
      '« Être » exprime un état ou une qualité (je suis, il est, ils sont). « Avoir » exprime la possession ou une sensation comme avoir faim, peur ou envie (j’ai, il a, ils ont).',
    methodSteps: [
      'Remplace le sujet par un pronom : « Lucas et son ami » = ils ; « toi et ta sœur » = vous.',
      'Teste à l’imparfait si tu hésites : « étaient » donne « sont » ; « avaient » donne « ont ».',
    ],
    visualTable: {
      caption: 'Être et Avoir au présent',
      headers: ['Pronom', 'Être', 'Avoir'],
      rows: [
        ['je / tu', 'suis / es', 'ai / as'],
        ['il / elle / on', 'est', 'a'],
        ['nous / vous', 'sommes / êtes', 'avons / avez'],
        ['ils / elles', 'sont', 'ont'],
      ],
    },
    workedExample: {
      situation: '« Toi et ta sœur ... beaucoup de courage. »',
      resolution: '« Toi et ta sœur » = « vous ». Avec « avoir », on écrit « vous avez ».',
    },
    trap: {
      wrong: 'Oublier le -s avec « tu » (*tu a peur) ou confondre « sont » et « ont ».',
      right: 'Avec « tu », ajoute toujours un -s : « tu es », « tu as ».',
    },
    mnemonic: '« Tu » promène toujours son -s en laisse, et « ... et toi » vaut toujours « vous » !',
  },
  {
    id: 'cm1_fr_etrav_temps',
    title: 'Être et Avoir au futur, imparfait et passé composé',
    subtitle: 'Maîtriser les radicaux irréguliers ser-, aur-, ét- et av-',
    subjectGroup: 'Français',
    icon: '⏱️',
    levels: ['CM1'],
    notionIds: ['cm1_fr_etrav_temps'],
    competenceCodes: ['C3-CM1-FR-ETRAV'],
    categories: ['conjugaison_present_etre_avoir'],
    referentielSource: 'Éduscol — Conjugaison des auxiliaires CM1',
    readingSeconds: 25,
    keyRule:
      'Aux autres temps, « être » et « avoir » changent de radical. Au futur : je serai / j’aurai. À l’imparfait : j’étais / j’avais. Au passé composé : j’ai été / j’ai eu.',
    methodSteps: [
      'Repère le temps demandé grâce à l’indice : demain = futur, autrefois = imparfait, hier = passé composé.',
      'Choisis le bon radical, puis ajoute la terminaison qui correspond au sujet.',
    ],
    visualTable: {
      caption: 'Radicaux d’être et avoir aux temps du CM1',
      headers: ['Temps', 'Être', 'Avoir'],
      rows: [
        ['Futur simple', 'je serai, vous serez, ils seront', 'j’aurai, vous aurez, ils auront'],
        ['Imparfait', 'tu étais, nous étions', 'tu avais, nous avions'],
        ['Passé composé', 'j’ai été, nous avons été', 'j’ai eu, nous avons eu'],
      ],
    },
    workedExample: {
      situation: '« Demain, vous ... accès à la bibliothèque. (avoir, futur) »',
      resolution: 'Au futur, le radical d’avoir est « aur- ». Avec « vous », on écrit « aurez ».',
    },
    trap: {
      wrong: 'Conjuguer « être » au passé composé avec l’auxiliaire être (*je suis été).',
      right: '« Être » et « avoir » se conjuguent tous les deux avec l’auxiliaire AVOIR : « j’ai été », « j’ai eu ».',
    },
    mnemonic: 'Au futur, « ser- » pour être et « aur- » pour avoir : on entend toujours le R !',
  },
  {
    id: 'cm1_fr_conj',
    title: 'Présent et Futur simple (1er, 2e et 3e groupes)',
    subtitle: 'Terminaisons régulières, -cer/-ger, -issons et verbes fréquents',
    subjectGroup: 'Français',
    icon: '✍️',
    levels: ['CM1'],
    notionIds: ['cm1_fr_conj'],
    competenceCodes: ['C3-CM1-FR-CONJ'],
    categories: ['conjugaison_present_general'],
    referentielSource: 'Éduscol — Progression Conjugaison CM1',
    readingSeconds: 25,
    keyRule:
      'Au présent, les terminaisons dépendent du groupe du verbe. Au futur simple, tous les verbes prennent les mêmes terminaisons : -rai, -ras, -ra, -rons, -rez, -ront.',
    methodSteps: [
      'Au présent : repère les verbes en -ir/-issons (2e groupe) et les pièges : nous mélangeons, nous avançons, vous dites, vous faites.',
      'Au futur : garde l’infinitif (ou le radical du 3e groupe) et ajoute la terminaison avec le R.',
    ],
    visualTable: {
      caption: 'Terminaisons clés au CM1',
      headers: ['Temps / Groupe', 'Singulier', 'Pluriel'],
      rows: [
        ['Présent 1er gr.', '-e, -es, -e', '-ons, -ez, -ent'],
        ['Présent 2e gr.', '-is, -is, -it', '-issons, -issez, -issent'],
        ['Présent 3e gr.', 'je veux, tu vois', 'vous dites, vous faites, ils veulent'],
        ['Futur simple', '-rai, -ras, -ra', '-rons, -rez, -ront'],
      ],
    },
    workedExample: {
      situation: '« Vous ... toujours de bonnes histoires. (choisir, présent) »',
      resolution: '« Choisir » est du 2e groupe (en choisissant). Avec « vous », on met deux S : « choisissez ».',
    },
    trap: {
      wrong: 'Écrire *nous mélangons, *vous disez ou *vous faisez.',
      right: 'Ajoute un « e » après g devant -ons (nous mélangeons) et écris « vous dites / vous faites ».',
    },
    mnemonic: 'Test du 2e groupe : si on dit « en finissant », mets deux S au pluriel (-issons, -issez, -issent) !',
  },
  {
    id: 'cm1_fr_conj_passe',
    title: 'Passé composé et Passé simple (CM1)',
    subtitle: 'Auxiliaire être/avoir, accord du participe passé et 3es personnes du récit',
    subjectGroup: 'Français',
    icon: '🕰️',
    levels: ['CM1'],
    notionIds: ['cm1_fr_conj_passe'],
    competenceCodes: ['C3-CM1-FR-CONJ'],
    categories: ['conjugaison_present_general'],
    referentielSource: 'Éduscol — Temps du passé CM1 (Cycle 3)',
    readingSeconds: 25,
    keyRule:
      'Le passé composé exprime une action achevée : auxiliaire être ou avoir au présent + participe passé. Le passé simple s’emploie à la 3e personne dans les récits (il chanta, ils chantèrent).',
    methodSteps: [
      'Au passé composé, accorde le participe passé avec le sujet seulement si l’auxiliaire est ÊTRE.',
      'Au passé simple (3e personne) : 1er groupe en -a / -èrent ; 2e et 3e groupes souvent en -it / -irent ou -ut / -urent.',
    ],
    visualTable: {
      caption: 'Repères Passé composé & Passé simple',
      headers: ['Temps', 'Exemple', 'Règle clé'],
      rows: [
        ['Passé composé (être)', 'Elles sont parties', 'Accord avec le sujet (-e, -s, -es)'],
        ['Passé composé (avoir)', 'Elles ont voyagé', 'Pas d’accord avec le sujet'],
        ['Passé simple (récit)', 'Il chanta / Ils prirent', 'Actions soudaines du récit'],
      ],
    },
    workedExample: {
      situation: '« Hier, les hirondelles ... vers le sud. (partir, passé composé) »',
      resolution: 'L’auxiliaire est « être » (« sont »). Sujet féminin pluriel → « sont parties ».',
    },
    trap: {
      wrong: 'Oublier d’accorder le participe passé avec « être » (*les hirondelles sont parti).',
      right: 'Avec ÊTRE, le participe passé s’accorde toujours en genre et en nombre avec le sujet.',
    },
    mnemonic: 'Auxiliaire ÊTRE = accord avec le sujet ; auxiliaire AVOIR = jamais d’accord avec le sujet !',
  },
  {
    id: 'cm1_fr_imp',
    title: 'L’Imparfait de l’indicatif',
    subtitle: 'Terminaisons universelles et verbes en -ger, -cer, -ier',
    subjectGroup: 'Français',
    icon: '⏳',
    levels: ['CM1'],
    notionIds: ['cm1_fr_imp'],
    competenceCodes: ['C3-CM1-FR-IMP'],
    categories: ['conjugaison_imparfait'],
    referentielSource: 'Éduscol Cycle 3 — Imparfait de l’indicatif CM1',
    readingSeconds: 25,
    keyRule:
      'L’imparfait décrit le décor ou une habitude passée. Tous les verbes français prennent les mêmes terminaisons : -ais, -ais, -ait, -ions, -iez, -aient.',
    methodSteps: [
      'Pars du radical de « nous » au présent (nous finissons → finiss-), sauf « être » (ét-).',
      'Vérifie les particularités : « il mangeait / il déplaçait » (e ou ç devant a), mais « nous mangions » (sans e) et « nous criions » (deux i).',
    ],
    visualTable: {
      caption: 'Terminaisons et pièges à l’imparfait',
      headers: ['Sujet', 'Terminaison', 'Piège à surveiller'],
      rows: [
        ['je / tu / il', '-ais / -ais / -ait', 'il mangeait, il avançait'],
        ['nous / vous', '-ions / -iez', 'nous mangions (sans e), nous criions (ii)'],
        ['ils / elles', '-aient', 'ils dormaient, ils se déplaçaient'],
      ],
    },
    workedExample: {
      situation: '« Autrefois, nous ... des crêpes chaque dimanche. (manger) »',
      resolution: 'Devant le « i » de -ions, le g fait déjà le son [ʒ]. On écrit donc « nous mangions ».',
    },
    trap: {
      wrong: 'Écrire *nous mangeions avec un « e » ou oublier le deuxième « i » de « nous criions ».',
      right: 'Devant -ions / -iez : pas de « e » après g, mais deux « i » pour les verbes en -ier.',
    },
    mnemonic: 'Chante en rythme : « -ais, -ais, -ait / -ions, -iez, -aient » — zéro exception en français !',
  },
  {
    id: 'cm1_fr_synt',
    title: 'Construire la phrase : types, négation et virgule',
    subtitle: 'Ordre logique, complément en tête, forme négative et énumération',
    subjectGroup: 'Français',
    icon: '🧩',
    levels: ['CM1'],
    notionIds: ['cm1_fr_synt'],
    competenceCodes: ['C3-CM1-FR-SYNT'],
    categories: ['grammaire_ordre_phrase'],
    referentielSource: 'Éduscol — Syntaxe et ponctuation CM1',
    readingSeconds: 25,
    keyRule:
      'Une phrase a un type (déclaratif, interrogatif, impératif) et une forme (affirmative ou négative). Un complément en tête est suivi d’une virgule.',
    methodSteps: [
      'Repère la majuscule au début, la virgule en charnière et le point final (. ! ?).',
      'À la forme négative, encadre le verbe ou l’auxiliaire par « ne... pas / plus / jamais ».',
    ],
    workedExample: {
      situation: 'Analyser : « Ne ferme pas la fenêtre ! »',
      resolution: 'C’est une phrase impérative à la forme négative. Dans une liste, on met une virgule sauf avant « et ».',
    },
    trap: {
      wrong: 'Placer « pas » après le participe (*Il a mangé pas) ou mettre une virgule avant « et ».',
      right: 'Au passé composé, la négation encadre l’auxiliaire : « Il n’a pas mangé. »',
    },
    mnemonic: 'Les lunettes « ne... pas » encadrent toujours le verbe conjugué ou l’auxiliaire !',
  },
  {
    id: 'cm1_fr_interrogation_dialogue',
    title: 'Interrogation inversée, phrase nominale et dialogue',
    subtitle: 'Inversion verbe-sujet, phrase sans verbe et ponctuation du dialogue',
    subjectGroup: 'Français',
    icon: '💬',
    levels: ['CM1'],
    notionIds: ['cm1_fr_interrogation_dialogue'],
    competenceCodes: ['C3-CM1-FR-SYNT'],
    categories: ['grammaire_ordre_phrase'],
    referentielSource: 'Éduscol — Types de phrases et dialogue CM1',
    readingSeconds: 25,
    keyRule:
      'Dans une question soutenue, on inverse le pronom sujet après le verbe avec un trait d’union (Viens-tu ?). Une phrase nominale n’a pas de verbe conjugué.',
    methodSteps: [
      'Question inversée : mot interrogatif + « verbe-sujet » avec trait d’union + « ? ».',
      'Dialogue : guillemets « » au début, puis un tiret (—) à chaque changement de personnage.',
    ],
    workedExample: {
      situation: 'Former une question inversée et repérer le tiret du dialogue.',
      resolution: '« Où va-t-elle ? » porte un trait d’union. Le tiret (—) signale un nouveau personnage qui parle.',
    },
    trap: {
      wrong: 'Oublier le trait d’union (*Viens tu ?) ou confondre phrase nominale et phrase verbale.',
      right: 'Mets toujours un trait d’union entre le verbe et le pronom sujet inversé.',
    },
    mnemonic: 'Question soutenue = Verbe-Sujet attachés ; Dialogue = un tiret à chaque voix !',
  },
  {
    id: 'cm1_fr_svc',
    title: 'Analyser la phrase : Sujet, Verbe, COD et CC',
    subtitle: 'Manipulations officielles, temps composés et sujet inversé',
    subjectGroup: 'Français',
    icon: '🎯',
    levels: ['CM1'],
    notionIds: ['cm1_fr_svc'],
    competenceCodes: ['C3-CM1-FR-SVC'],
    categories: ['grammaire_sujet_verbe_complement'],
    referentielSource: 'Éduscol — Terminologie grammaticale officielle CM1',
    readingSeconds: 25,
    keyRule:
      'Le verbe (rouge) porte l’action. Le sujet (bleu) commande l’accord. Les compléments (vert) sont des COD (quoi ? qui ?) ou des CC (où ? quand ? comment ?).',
    methodSteps: [
      'Encadre le verbe par « ne... pas », puis trouve tout le sujet avec « C’est... qui ».',
      'Un CC peut se déplacer ou se supprimer. Un COD complète directement le verbe sans préposition.',
    ],
    visualTable: {
      caption: 'Code couleur et tests grammaticaux CM1',
      headers: ['Fonction', 'Couleur', 'Test fiable'],
      rows: [
        ['Verbe', '🔴 Rouge', 'Encadrer par « ne... pas » (auxiliaire + participe)'],
        ['Groupe Sujet', '🔵 Bleu', '« C’est... qui » (nom + déterminant + expansions)'],
        ['COD / CC', '🟢 Vert', 'COD = quoi/qui ? | CC = déplaçable et supprimable'],
      ],
    },
    workedExample: {
      situation: '« Les élèves écoutent attentivement la consigne. »',
      resolution: 'Verbe : « écoutent ». Sujet : « Les élèves ». COD : « la consigne ». CC : « attentivement ».',
    },
    trap: {
      wrong: 'Oublier l’expansion du sujet ou le participe passé du verbe.',
      right: 'Colorie tout le groupe sujet en bleu et les deux mots du passé composé en rouge.',
    },
    mnemonic: 'Toujours dans l’ordre : 1. Rouge (Verbe), 2. Bleu (Sujet), 3. Vert (COD et CC) !',
  },
  {
    id: 'cm1_fr_lex',
    title: 'Synonymes et niveaux de langue',
    subtitle: 'Choisir un mot précis selon sa nature et le registre',
    subjectGroup: 'Français',
    icon: '📚',
    levels: ['CM1'],
    notionIds: ['cm1_fr_lex'],
    competenceCodes: ['C3-CM1-FR-LEX'],
    categories: ['lexique_synonymes'],
    referentielSource: 'Éduscol — Vocabulaire et registres de langue CM1',
    readingSeconds: 25,
    keyRule:
      'Un synonyme a un sens très proche et appartient toujours à la même classe grammaticale (verbe → verbe, adjectif → adjectif, nom → nom). Le registre peut être familier, courant ou soutenu.',
    methodSteps: [
      'Vérifie la nature du mot et remplace-le dans la phrase pour tester le sens en contexte.',
      'Repère le niveau de langue : familier (baraque), courant (maison), soutenu (demeure).',
    ],
    workedExample: {
      situation: 'Trouver un synonyme soutenu de « maison » et un synonyme précis de « bâtir ».',
      resolution: '« Demeure » est le synonyme soutenu de « maison ». Le verbe « construire » est synonyme de « bâtir ».',
    },
    trap: {
      wrong: 'Choisir un mot de même thème mais d’une autre classe grammaticale (ex. « courage » pour « intrépide »).',
      right: 'Vérifie toujours que le synonyme a exactement la même nature : « intrépide » = « courageux » (adjectif).',
    },
    mnemonic: 'Même sens + même nature grammaticale = vrai synonyme ; familier / courant / soutenu = 3 tenues pour un mot !',
  },
  {
    id: 'cm1_fr_lex_formation_sens',
    title: 'Préfixes, suffixes, familles et sens figuré',
    subtitle: 'Décomposer un mot et distinguer sens propre / sens figuré',
    subjectGroup: 'Français',
    icon: '🌱',
    levels: ['CM1'],
    notionIds: ['cm1_fr_lex_formation_sens'],
    competenceCodes: ['C3-CM1-FR-LEX'],
    categories: ['lexique_synonymes'],
    referentielSource: 'Éduscol — Formation des mots et polysémie CM1',
    readingSeconds: 25,
    keyRule:
      'Un mot dérivé se forme avec un préfixe (re- = à nouveau, dé- = contraire), un radical et un suffixe (-ette = petit, -ment = action). Un mot a un sens propre et parfois un sens figuré.',
    methodSteps: [
      'Découpe le mot en trois morceaux : préfixe + radical + suffixe (dé + charg + ement).',
      'Repère le sens figuré : c’est une image (« dévorer un roman » = lire passionnément).',
    ],
    workedExample: {
      situation: 'Analyser « déchargement » et « au cœur de la forêt ».',
      resolution: 'Le radical est « charg » (charger). « Au cœur de la forêt » signifie « au milieu » : sens figuré.',
    },
    trap: {
      wrong: 'Confondre préfixe (avant) et suffixe (après) ou prendre une image au pied de la lettre.',
      right: 'PRÉfixe = avant le radical ; SUFfixe = après le radical.',
    },
    mnemonic: 'Sens propre = réalité concrète ; sens figuré = image dans la tête !',
  },

  // =========================================================================
  // 2. ORTHOGRAPHE & DICTÉE CM1 (6 fiches)
  // =========================================================================
  {
    id: 'cm1_orth_inf_part',
    title: 'Choisir entre -er (infinitif), -é (participe) et -ez',
    subtitle: 'Le test infaillible « vendre / vendu / vendez »',
    subjectGroup: 'Orthographe',
    icon: '🪄',
    levels: ['CM1'],
    notionIds: ['cm1_orth_inf_part'],
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['infinitif_participe'],
    referentielSource: 'Éduscol Orthographe Cycle 3 — Infinitif et participe passé',
    readingSeconds: 25,
    keyRule:
      'Pour choisir entre -er, -é et -ez (qui font tous le son [e]), remplace le verbe par « vendre » (infinitif), « vendu » (participe passé) ou « vendez » (avec vous).',
    methodSteps: [
      'Après une préposition (à, de, pour, sans) ou un autre verbe, on peut dire « vendre » → infinitif en -er.',
      'Si tu peux dire « vendu » → participe passé en -é (accordé avec le sujet uniquement après l’auxiliaire être).',
    ],
    visualTable: {
      caption: 'Test rapide vendre / vendu',
      headers: ['Test', 'Terminaison', 'Exemple'],
      rows: [
        ['On dit « vendre »', '-er (infinitif)', 'Sans hésiter • pour fermer'],
        ['On dit « vendu » (avoir)', '-é (invariable)', 'Il a oublié • après avoir mangé'],
        ['On dit « vendu » (être)', '-é / -ée / -és / -ées', 'Les filles sont arrivées'],
      ],
    },
    workedExample: {
      situation: '« Hugo a oubli... de ferm... la porte. »',
      resolution: '« Hugo a VENDU » → « oublié » (-é). « de VENDRE » → « fermer » (-er).',
    },
    trap: {
      wrong: 'Écrire -é après « pour » ou « sans » (*sans hésité), ou oublier l’accord après « être ».',
      right: 'Après à, de, pour, sans : toujours l’infinitif (-er). Après « être » : accorde avec le sujet.',
    },
    mnemonic: 'VENDRE finit par R comme -ER ; VENDU ne finit pas par R comme -É !',
  },
  {
    id: 'cm1_orth_homo',
    title: 'Homophones verbaux : a/à, et/est, son/sont, on/ont, ou/où',
    subtitle: 'Distinguer le verbe conjugué grâce au test de l’imparfait',
    subjectGroup: 'Orthographe',
    icon: '🔑',
    levels: ['CM1'],
    notionIds: ['cm1_orth_homo'],
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['homophones'],
    referentielSource: 'Éduscol — Homophones grammaticaux CM1',
    readingSeconds: 25,
    keyRule:
      'Pour reconnaître les verbes « a », « est », « sont » et « ont », remplace-les à l’imparfait par « avait », « était », « étaient » ou « avaient ». Sinon, écris à, et, son ou on.',
    methodSteps: [
      'Passe le mot à l’imparfait : si « avaient » fonctionne, écris « ont » ; si « il » fonctionne, écris « on ».',
      'Pour « ou / où » : si tu peux dire « ou bien », écris « ou » ; pour un lieu ou un moment, écris « où ».',
    ],
    visualTable: {
      caption: 'Tests express des homophones verbaux',
      headers: ['Paire', 'Verbe (imparfait)', 'Autre mot'],
      rows: [
        ['a / à', 'a = avait', 'à (préposition)'],
        ['est / et', 'est = était', 'et = et puis'],
        ['sont / son', 'sont = étaient', 'son = le sien'],
        ['ont / on', 'ont = avaient', 'on = il / elle'],
      ],
    },
    workedExample: {
      situation: '« ... dirait que les renards ... trouvé un trésor ! (on / ont) »',
      resolution: '« IL dirait » → « On ». « Les renards AVAIENT trouvé » → « ont ».',
    },
    trap: {
      wrong: 'Écrire *ont part au lieu de « on part », ou oublier l’accent sur « où » pour un lieu.',
      right: 'Vérifie toujours si « il » (→ on) ou « avaient » (→ ont) garde le sens de la phrase.',
    },
    mnemonic: 'Un verbe se conjugue à l’imparfait : avait/était/avaient/étaient te donnent la réponse à 100 % !',
  },
  {
    id: 'cm1_orth_homo_det',
    title: 'Homophones : ce/se, ces/ses, leur/leurs et tout',
    subtitle: 'Choisir le bon déterminant ou pronom selon le mot qui suit',
    subjectGroup: 'Orthographe',
    icon: '🏷️',
    levels: ['CM1'],
    notionIds: ['cm1_orth_homo_det'],
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['homophones'],
    referentielSource: 'Éduscol — Orthographe grammaticale CM1',
    readingSeconds: 25,
    keyRule:
      '« Ce », « ces », « ses », « leur/leurs » et « tout/toute/tous/toutes » placés devant un nom sont des déterminants : ils s’accordent avec ce nom. Devant un verbe, on écrit « se » et « leur » (invariable).',
    methodSteps: [
      'Regarde le mot juste après : devant un verbe → « se » ou « leur » sans -s ; devant un nom → accorde en nombre.',
      'Distingue « ces » (ceux-là, que je montre) et « ses » (les siens, qui lui appartiennent).',
    ],
    visualTable: {
      caption: 'Repères ce/se, ces/ses, leur/leurs, tout',
      headers: ['Paire', 'Devant nom', 'Astuce'],
      rows: [
        ['ce / se', 'ce dessin (nom)', 'se laver (devant un verbe)'],
        ['ces / ses', 'ces fleurs / ses crayons', 'ces = ceux-là | ses = les siens'],
        ['leur / leurs', 'leur casier / leurs cahiers', 'singulier = leur | pluriel = leurs'],
        ['tout / toute / tous / toutes', 'tous les matins / toute la famille', 'Accord avec le nom qui suit'],
      ],
    },
    workedExample: {
      situation: '« Les élèves rangent ... cahiers dans ... casier. (leur / leurs) »',
      resolution: '« Cahiers » est pluriel → « leurs ». « Casier » est singulier → « leur ».',
    },
    trap: {
      wrong: 'Écrire *ces chaussures pour parler des chaussures de Hugo, ou *leur cahiers sans -s.',
      right: 'Si tu peux dire « les siennes à lui », écris « ses » ; regarde toujours le singulier/pluriel du nom.',
    },
    mnemonic: 'SES avec un S = les SIENS ; CES avec un C = CEUX-là que je montre du doigt !',
  },
  {
    id: 'cm1_orth_accords_gn',
    title: 'Chaînes d’accords : GN, pluriels et sujet éloigné',
    subtitle: 'Accorder le nom, l’adjectif et le verbe malgré un nom écran',
    subjectGroup: 'Orthographe',
    icon: '⛓️',
    levels: ['CM1'],
    notionIds: ['cm1_orth_accords_gn'],
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['accords_gn'],
    referentielSource: 'Éduscol — Chaînes d’accords au Cycle 3 (CM1)',
    readingSeconds: 25,
    keyRule:
      'Dans le groupe nominal, déterminant et adjectifs s’accordent avec le nom noyau. Le verbe s’accorde toujours avec le chef du sujet, même s’il est éloigné.',
    methodSteps: [
      'Propage -e et -s/-x dans le GN. Retiens les pluriels en -aux (travail → travaux, cheval → chevaux).',
      'Barre mentalement le complément en « de... » pour retrouver le vrai chef du sujet.',
    ],
    workedExample: {
      situation: '« Le panier de pommes rouges ... sur la table. (est / sont) »',
      resolution: 'Qui est sur la table ? « Le panier » (singulier). On écrit donc « est ».',
    },
    trap: {
      wrong: 'Accorder le verbe avec le mot le plus proche (*Le panier de pommes sont...).',
      right: 'Demande « Qui est-ce qui + verbe ? » pour repérer le noyau du sujet.',
    },
    mnemonic: 'Barre le complément en « de... » dans ta tête : le vrai chef du sujet apparaît !',
  },
  {
    id: 'cm1_orth_invar_sons',
    title: 'Mots invariables et valeurs des lettres (m/b/p, ge, ç)',
    subtitle: 'Fixer l’orthographe lexicale et les règles de graphie CM1',
    subjectGroup: 'Orthographe',
    icon: '✏️',
    levels: ['CM1'],
    notionIds: ['cm1_orth_invar_sons'],
    competenceCodes: ['C3-CM1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['mots_invariables', 'general'],
    referentielSource: 'Éduscol & Échelle Dubois-Buyse — Orthographe lexicale CM1',
    readingSeconds: 25,
    keyRule:
      'Les mots invariables (parfois, autrefois, pendant, toujours, beaucoup) ne changent jamais. La lettre suivante dicte la graphie : m devant m/b/p, ge devant a/o, ç devant a/o/u.',
    methodSteps: [
      'Devant a ou o, ajoute un « e » après g (nous plongeons) et une cédille sous c (garçon).',
      'Pour une lettre muette finale, cherche le féminin ou la famille (grand → grande, vert → verte).',
    ],
    workedExample: {
      situation: 'Écrire « nous plongeons », « parfois » et « autrefois ».',
      resolution: '« Plongeons » prend un « e » devant o. « Parfois » et « autrefois » gardent le -s de « fois ».',
    },
    trap: {
      wrong: 'Oublier le -s de « parfois / autrefois » ou le « e » de « plongeons ».',
      right: '« Fois » garde toujours son -s dans parfois, autrefois et quelquefois.',
    },
    mnemonic: 'Devant m, b, p, le n devient m ; devant a et o, g appelle son ami e !',
  },
  {
    id: 'cm1_orth_dictee',
    title: 'Méthode Champion de Dictée (Mots & Phrases CM1)',
    subtitle: 'Les vérifications indispensables avant de valider',
    subjectGroup: 'Orthographe',
    icon: '🎧',
    levels: ['CM1'],
    notionIds: ['cm1_orth_dictee'],
    competenceCodes: ['C3-CM1-FR-DICM', 'C3-CM1-FR-DICP'],
    categories: ['orthographe_dictee', 'orthographe_dictee_phrases'],
    referentielSource: 'Échelle Dubois-Buyse (Échelons 16–19 — CM1)',
    readingSeconds: 25,
    keyRule:
      'En dictée, on n’écrit pas seulement au son. On vérifie la famille du mot, les accents, les pluriels dans les GN et la terminaison du verbe.',
    methodSteps: [
      'Écoute toute la phrase avant de taper pour repérer le temps et les pluriels.',
      'Relis avec la check-list : majuscule, point, pluriels (-s / -x), verbe (-e, -es, -ent) et accents.',
    ],
    workedExample: {
      situation: 'Dictée : « Les jeunes renards traversent la grande forêt. »',
      resolution: '« Les » annonce le pluriel : jeunes (-s), renards (-s + d), traversent (-ent), forêt (ê + t).',
    },
    trap: {
      wrong: 'Valider trop vite sans relire les lettres muettes finales (-s, -t, -d, -ent).',
      right: 'Prends 5 secondes après le point final pour traquer les -s et -ent muets.',
    },
    mnemonic: '3 détectives avant de valider : 1. Accents, 2. Pluriels, 3. Verbe !',
  },

  // =========================================================================
  // 3. MATHÉMATIQUES CM1 (10 fiches)
  // =========================================================================
  {
    id: 'cm1_ma_mult',
    title: 'Tables de multiplication (2 à 10) et à trous',
    subtitle: 'Automatismes rapides et lien avec la division',
    subjectGroup: 'Mathématiques',
    icon: '✖️',
    levels: ['CM1'],
    notionIds: ['cm1_ma_mult'],
    competenceCodes: ['C3-CM1-MA-MULT'],
    categories: ['maths_multiplication'],
    referentielSource: 'Éduscol — Faits numériques et automatismes CM1',
    readingSeconds: 25,
    keyRule:
      'La multiplication est commutative : 7 × 8 = 8 × 7 = 56. Une multiplication à trou (6 × ? = 42) correspond à une division exacte (42 ÷ 6 = 7).',
    methodSteps: [
      'Retourne le produit dans le sens que tu connais le mieux, ou appuie-toi sur × 5 et × 10.',
      'Pour la table de 9, fais (× 10) moins une fois le nombre : 9 × 7 = 70 − 7 = 63.',
    ],
    visualTable: {
      caption: 'Les 4 produits champions à retenir',
      headers: ['Calcul', 'Résultat', 'Astuce'],
      rows: [
        ['7 × 8', '56', 'Suite 5-6-7-8 : 56 = 7 × 8'],
        ['6 × 8', '48', 'Six fois huit, quarante-huit'],
        ['6 × 7', '42', '6 × 6 = 36, plus 6 = 42'],
        ['8 × 8', '64', 'Huit fois huit, soixante-quatre'],
      ],
    },
    workedExample: {
      situation: 'Trouver le facteur manquant : 8 × ? = 56.',
      resolution: 'Avec la suite 5-6-7-8, on sait que 56 = 7 × 8. Le nombre manquant est 7.',
    },
    trap: {
      wrong: 'Confondre 7 × 8 (56) et 6 × 9 (54).',
      right: 'Dans la table de 9, la somme des chiffres du produit vaut 9 (5 + 4 = 9 → 54).',
    },
    mnemonic: '« 5 - 6 - 7 - 8 » donne 56 = 7 × 8 !',
  },
  {
    id: 'cm1_ma_calc',
    title: 'Grands nombres, rangs et calculs par 10 / 100',
    subtitle: 'Numération jusqu’au million, × 10, × 100, ÷ 10, ÷ 100 et ordre de grandeur',
    subjectGroup: 'Mathématiques',
    icon: '🔢',
    levels: ['CM1'],
    notionIds: ['cm1_ma_calc'],
    competenceCodes: ['C3-CM1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Nombres jusqu’au million et calculs CM1',
    readingSeconds: 25,
    keyRule:
      'On regroupe les grands nombres par classes de trois chiffres (millions, milliers, unités). Multiplier un entier par 10 ou 100 ajoute 1 ou 2 zéros à droite.',
    methodSteps: [
      'Pour 40 × 60 : calcule 4 × 6 = 24, puis ajoute les deux zéros (2 400).',
      'Pour diviser un nombre rond par 10 ou 100, retire 1 ou 2 zéros. Pour estimer, arrondis d’abord.',
    ],
    workedExample: {
      situation: 'Estimer 49 × 21 et calculer 4 200 ÷ 10.',
      resolution: '49 × 21 ≈ 50 × 20 = 1 000. Et 4 200 ÷ 10 = 420.',
    },
    trap: {
      wrong: 'Oublier un zéro dans un produit de dizaines (*40 × 60 = 240).',
      right: 'Compte les zéros des deux facteurs : 40 × 60 donne 2 zéros → 2 400.',
    },
    mnemonic: 'Par 10 on décale d’un rang, par 100 de deux rangs : surveille tes zéros !',
  },
  {
    id: 'cm1_ma_calcul_mental',
    title: 'Calcul mental malin : compléments et astuces',
    subtitle: 'Compléments à 1 000, triple/quadruple, ×5/×9/×11/×25/×50, +99/−98',
    subjectGroup: 'Mathématiques',
    icon: '🧠',
    levels: ['CM1'],
    notionIds: ['cm1_ma_calcul_mental'],
    competenceCodes: ['C3-CM1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Calcul mental réfléchi CM1',
    readingSeconds: 25,
    keyRule:
      'En calcul mental, on transforme un calcul difficile en étapes simples. On utilise les compléments à 1 000, le double du double (× 4) ou le passage par 10 et 100.',
    methodSteps: [
      'Raccourcis clés : × 5 = moitié × 10 ; × 9 = (× 10) − n ; × 11 = (× 10) + n.',
      'Pour + 99, fais + 100 puis − 1. Pour 13 × 6, décompose (10 × 6) + (3 × 6).',
    ],
    visualTable: {
      caption: 'Raccourcis de calcul mental CM1',
      headers: ['Calcul', 'Astuce', 'Exemple'],
      rows: [
        ['× 5 / × 50', 'Moitié puis × 10 ou × 100', '18 × 5 = 90 • 14 × 50 = 700'],
        ['× 9 / × 11', '(× 10) − n  |  (× 10) + n', '16 × 9 = 144 • 34 × 11 = 374'],
        ['+ 99 / − 98', '+ 100 − 1  |  − 100 + 2', '256 + 99 = 355 • 540 − 98 = 442'],
      ],
    },
    workedExample: {
      situation: 'Calculer 280 + ? = 1 000 et 17 × 4.',
      resolution: '280 + 20 = 300, puis + 700 = 1 000 → 720. Et 17 × 4 = double de 34 = 68.',
    },
    trap: {
      wrong: 'Oublier la retenue dans un complément à 1 000 (*280 + 820 = 1 000).',
      right: 'Vise la centaine suivante (280 → 300), puis complète jusqu’à 1 000.',
    },
    mnemonic: 'Pour × 5, moitié puis zéro ; pour + 99, ajoute 100 et recule de 1 !',
  },
  {
    id: 'cm1_ma_division_ops',
    title: 'Division euclidienne, priorités et problèmes',
    subtitle: 'Quotient, reste, priorité de la multiplication et proportionnalité',
    subjectGroup: 'Mathématiques',
    icon: '➗',
    levels: ['CM1'],
    notionIds: ['cm1_ma_division_ops'],
    competenceCodes: ['C3-CM1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Division euclidienne et résolution de problèmes CM1',
    readingSeconds: 25,
    keyRule:
      'En division euclidienne, Dividende = (Diviseur × Quotient) + Reste. Le reste est toujours plus petit que le diviseur. Sans parenthèses, la multiplication est prioritaire.',
    methodSteps: [
      'Pour 29 ÷ 5 : trouve le multiple inférieur (5 × 5 = 25), puis le reste (29 − 25 = 4).',
      'Dans 50 − 6 × 5 : calcule d’abord 6 × 5 = 30, puis 50 − 30 = 20.',
    ],
    workedExample: {
      situation: 'Trouver quotient et reste dans 38 divisé par 6.',
      resolution: '6 × 6 = 36 (car 6 × 7 = 42 dépasse 38). Quotient = 6, reste = 2.',
    },
    trap: {
      wrong: 'Calculer 50 − 6 × 5 de gauche à droite (*44 × 5).',
      right: 'Fais toujours la multiplication d’abord, et vérifie que reste < diviseur.',
    },
    mnemonic: 'Multiplication prioritaire, et le reste est toujours plus petit que le diviseur !',
  },
  {
    id: 'cm1_ma_frac_dec',
    title: 'Fractions simples et nombres décimaux (CM1)',
    subtitle: 'Tiers, quart, fraction d’une quantité et comparaison de décimaux',
    subjectGroup: 'Mathématiques',
    icon: '🍰',
    levels: ['CM1'],
    notionIds: ['cm1_ma_frac_dec'],
    competenceCodes: ['C3-CM1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Fractions simples et décimaux CM1',
    readingSeconds: 25,
    keyRule:
      'Le dénominateur (en bas) donne le nombre de parts égales. Le numérateur (en haut) donne le nombre de parts prises. Les fractions décimales donnent les nombres à virgule (1/10 = 0,1).',
    methodSteps: [
      'Fraction d’une quantité (3/4 de 40) : divise par le bas (10), puis multiplie par le haut (30).',
      'Comparer deux décimaux : compare la partie entière, puis les dixièmes (3,80 > 3,15).',
    ],
    visualTable: {
      caption: 'Fractions et décimaux repères CM1',
      headers: ['Fraction', 'Sens', 'Décimal'],
      rows: [
        ['1/2', 'La moitié', '0,5'],
        ['1/4', 'La moitié de la moitié', '0,25'],
        ['3/4', 'Trois quarts', '0,75'],
        ['1/10 et 1/100', 'Un dixième / un centième', '0,1 et 0,01'],
      ],
    },
    workedExample: {
      situation: 'Calculer les 3/4 de 40 € et le tiers de 45.',
      resolution: '1/4 de 40 = 10 €, donc 3/4 = 30 €. Le tiers de 45 = 45 ÷ 3 = 15.',
    },
    trap: {
      wrong: 'Croire que 3,8 < 3,15 parce que 8 < 15.',
      right: 'Compare toujours les dixièmes : 3,8 = 3,80 > 3,15.',
    },
    mnemonic: 'Dénominateur = Diviser par le bas, puis multiplier par le haut !',
  },
  {
    id: 'cm1_ma_mes',
    title: 'Conversions : longueurs, masses et contenances',
    subtitle: 'Utiliser le tableau km→mm, kg→g et L→mL sans erreur de zéro',
    subjectGroup: 'Mathématiques',
    icon: '📏',
    levels: ['CM1'],
    notionIds: ['cm1_ma_mes'],
    competenceCodes: ['C3-CM1-MA-MES'],
    categories: ['maths_grandeurs_mesures'],
    referentielSource: 'Éduscol — Grandeurs et Mesures CM1',
    readingSeconds: 25,
    keyRule:
      'Dans le tableau (km, hm, dam, m, dm, cm, mm), on place un seul chiffre par colonne. Avant de comparer deux mesures, on les convertit dans la même unité.',
    methodSteps: [
      'Place le chiffre des unités dans la colonne de départ (le 5 de 485 cm dans cm).',
      'Ajoute les zéros jusqu’à l’unité voulue (3 km 40 m = 3 040 m).',
    ],
    visualTable: {
      caption: 'Égalités indispensables en CM1',
      headers: ['Grandeur', 'Égalités clés'],
      rows: [
        ['Longueurs', '1 km = 1 000 m • 1 hm = 100 m • 1 dam = 10 m'],
        ['Sous-multiples', '1 m = 10 dm = 100 cm = 1 000 mm'],
        ['Masses & Contenances', '1 kg = 1 000 g • 1 L = 100 cL = 1 000 mL'],
      ],
    },
    workedExample: {
      situation: 'Convertir 3 km 40 m en m et 25 cL en mL.',
      resolution: '3 km 40 m = 3 040 m. Et 1 cL = 10 mL, donc 25 cL = 250 mL.',
    },
    trap: {
      wrong: 'Oublier le zéro intercalaire (*3 km 40 m = 340 m).',
      right: 'Vérifie chaque colonne : entre km et dam, la colonne des hm prend un 0.',
    },
    mnemonic: 'Kilo - Hecto - Déca - Unité - Déci - Centi - Milli : un chiffre par case !',
  },
  {
    id: 'cm1_ma_perimetre_aire',
    title: 'Périmètre, aire du rectangle et durées',
    subtitle: 'Ne plus confondre contour (m) et surface (m²), calculer une durée',
    subjectGroup: 'Mathématiques',
    icon: '📐',
    levels: ['CM1'],
    notionIds: ['cm1_ma_perimetre_aire'],
    competenceCodes: ['C3-CM1-MA-MES', 'C3-CM1-MA-GEOM'],
    categories: ['maths_grandeurs_mesures', 'maths_geometrie'],
    referentielSource: 'Éduscol — Périmètre, aire et durées CM1',
    readingSeconds: 25,
    keyRule:
      'Le périmètre mesure le contour (en cm ou m). L’aire mesure la surface intérieure (en cm² ou m²). Pour une durée, on passe par l’heure pile (1 h = 60 min).',
    methodSteps: [
      'Périmètre : carré = 4 × côté, rectangle = 2 × (L + l). Aire du rectangle = L × l.',
      'Durée de 9 h 40 à 11 h 55 : + 20 min (10 h) + 1 h 55 = 2 h 15 min.',
    ],
    visualTable: {
      caption: 'Formules Périmètre vs Aire',
      headers: ['Figure', 'Périmètre (tour)', 'Aire (surface)'],
      rows: [
        ['Carré (côté c)', 'P = 4 × c', 'A = c × c'],
        ['Rectangle (L, l)', 'P = 2 × (L + l)', 'A = L × l'],
      ],
    },
    workedExample: {
      situation: 'Rectangle de 15 m sur 9 m : quel périmètre ?',
      resolution: 'L + l = 24 m, puis on double : 2 × 24 = 48 m.',
    },
    trap: {
      wrong: 'Oublier de doubler (L + l) ou compter 100 minutes par heure.',
      right: 'Un rectangle a 4 côtés, et 1 heure vaut toujours 60 minutes.',
    },
    mnemonic: 'PÉRIMÈTRE = le tour ; AIRE = l’intérieur !',
  },
  {
    id: 'cm1_ma_heur',
    title: 'Lire l’heure et franchir l’heure entière',
    subtitle: 'Aiguilles, « moins le quart » et calculs d’horaires',
    subjectGroup: 'Mathématiques',
    icon: '⏰',
    levels: ['CM1'],
    notionIds: ['cm1_ma_heur'],
    competenceCodes: ['C3-CM1-MA-HEUR'],
    categories: ['maths_heure'],
    referentielSource: 'Éduscol — Lecture de l’heure et durées CM1',
    readingSeconds: 25,
    keyRule:
      'La petite aiguille indique les heures. La grande aiguille indique les minutes de 5 en 5 (table de 5). « 11 heures moins le quart » signifie 10 h 45.',
    methodSteps: [
      'Multiplie par 5 le chiffre de la grande aiguille : 3 = 15 min, 6 = 30 min, 9 = 45 min.',
      'Pour 14 h 40 + 50 min : complète à 15 h (+ 20 min), puis ajoute 30 min → 15 h 30.',
    ],
    workedExample: {
      situation: 'Régler « 11 heures moins le quart » (10 h 45).',
      resolution: 'Petite aiguille entre 10 et 11 (proche du 11). Grande aiguille sur le 9 (9 × 5 = 45).',
    },
    trap: {
      wrong: 'Régler « 11 heures moins le quart » sur 11 h 45.',
      right: '« Moins le quart » = 15 min AVANT l’heure annoncée : recule d’une heure et mets 45 min.',
    },
    mnemonic: 'Grande aiguille = Table de 5, et 1 heure = 60 minutes !',
  },
  {
    id: 'cm1_ma_geom',
    title: 'Droites (⊥, //), triangles, polygones et diagonales',
    subtitle: 'Notations officielles et propriétés des figures planes',
    subjectGroup: 'Mathématiques',
    icon: '📏',
    levels: ['CM1'],
    notionIds: ['cm1_ma_geom'],
    competenceCodes: ['C3-CM1-MA-GEOM'],
    categories: ['maths_geometrie'],
    referentielSource: 'Éduscol — Espace et Géométrie CM1',
    readingSeconds: 25,
    keyRule:
      'Deux droites perpendiculaires (⊥) forment un angle droit (90°) ; deux droites parallèles (//) gardent toujours le même écartement. Les diagonales relient deux sommets opposés d’un polygone.',
    methodSteps: [
      'Compte les côtés d’un polygone : 5 = pentagone, 6 = hexagone, 8 = octogone.',
      'Classe les triangles : équilatéral (3 côtés égaux), isocèle (2 côtés égaux), rectangle (1 angle droit).',
    ],
    visualTable: {
      caption: 'Notations et figures clés CM1',
      headers: ['Notion', 'Propriété / Notation'],
      rows: [
        ['Droites', '(d1) ⊥ (d2) = perpendiculaires | (d1) // (d2) = parallèles'],
        ['Triangles', 'Équilatéral : 3 égaux | Isocèle : 2 égaux | Rectangle : 90°'],
        ['Polygones', 'Pentagone (5) • Hexagone (6) • Diagonales [AC] et [BD]'],
      ],
    },
    workedExample: {
      situation: 'Un triangle ABC a AB = 7 cm, AC = 7 cm et BC = 4 cm. Quelle est sa nature ?',
      resolution: 'Il possède exactement deux côtés de même longueur (7 cm) : c’est un triangle isocèle.',
    },
    trap: {
      wrong: 'Confondre les symboles ⊥ (perpendiculaires) et // (parallèles), ou pentagone (5) et hexagone (6).',
      right: 'Le symbole ⊥ dessine un angle droit, et // dessine deux rails qui ne se touchent jamais.',
    },
    mnemonic: 'ÉQUIlatéral = tout ÉGAl (3 côtés) ; ISOcèle = 2 jambes égales !',
  },
  {
    id: 'cm1_ma_cercle_sym_solides',
    title: 'Cercle, symétrie axiale et solides',
    subtitle: 'Rayon et diamètre, axes de symétrie et faces/arêtes/sommets',
    subjectGroup: 'Mathématiques',
    icon: '⭕',
    levels: ['CM1'],
    notionIds: ['cm1_ma_cercle_sym_solides'],
    competenceCodes: ['C3-CM1-MA-GEOM'],
    categories: ['maths_geometrie'],
    referentielSource: 'Éduscol — Cercle, symétrie et solides CM1',
    readingSeconds: 25,
    keyRule:
      'Dans un cercle, le diamètre vaut le double du rayon (D = 2 × R). Un axe de symétrie partage une figure en deux moitiés superposables par pliage.',
    methodSteps: [
      'Règle le compas sur le rayon (moitié du diamètre) : si R = 6 cm, alors D = 12 cm.',
      'Plie mentalement : un rectangle (non carré) a seulement 2 axes de symétrie (pas ses diagonales).',
    ],
    workedExample: {
      situation: 'Un cercle a un rayon de 6 cm. Quel est son diamètre ?',
      resolution: 'Le diamètre vaut deux fois le rayon : 6 × 2 = 12 cm.',
    },
    trap: {
      wrong: 'Croire qu’un rectangle a 4 axes de symétrie ou ouvrir le compas au diamètre.',
      right: 'Le carré a 4 axes, mais le rectangle n’en a que 2.',
    },
    mnemonic: 'Diamètre = 2 × Rayon ; sur un cube : 6 faces, 8 sommets, 12 arêtes !',
  },

  // =========================================================================
  // 4. HISTOIRE, GÉOGRAPHIE, SCIENCES & EMC CM1 (6 fiches)
  // =========================================================================
  {
    id: 'cm1_hg_hist',
    title: 'Histoire : Préhistoire, Antiquité et Moyen Âge',
    subtitle: 'Frise chronologique, Lascaux, Alésia, Clovis, Charlemagne et Jeanne d’Arc',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🏰',
    levels: ['CM1'],
    notionIds: ['cm1_hg_hist'],
    competenceCodes: ['C3-CM1-HG-HIST'],
    categories: ['histoire_frise'],
    referentielSource: 'BO Cycle 3 — Histoire CM1 (Thèmes 1 et 2)',
    readingSeconds: 25,
    keyRule:
      'La frise commence par la Préhistoire (Lascaux), suivie de l’Antiquité (-3300 à 476 : Gaulois, Vercingétorix et César à Alésia en -52), puis du Moyen Âge (476 à 1492).',
    methodSteps: [
      'Situe les grands repères du Moyen Âge : Clovis baptisé vers 496, Charlemagne couronné empereur en 800, Jeanne d’Arc en 1429.',
      'Pour trouver le siècle d’une date, prends les centaines et ajoute 1 (ex. 1429 → XVe siècle).',
    ],
    visualTable: {
      caption: 'Repères clés de la Préhistoire au Moyen Âge',
      headers: ['Date / Période', 'Repère', 'À retenir'],
      rows: [
        ['Préhistoire', 'Grotte de Lascaux', 'Art pariétal des chasseurs-cueilleurs'],
        ['52 av. J.-C. (Antiquité)', 'Alésia', 'Vercingétorix vaincu par Jules César'],
        ['496 • 800 (Moyen Âge)', 'Clovis • Charlemagne', 'Royaume des Francs • Empire carolingien'],
        ['1429 (Moyen Âge)', 'Jeanne d’Arc', 'Guerre de Cent Ans (siège d’Orléans)'],
      ],
    },
    workedExample: {
      situation: 'Dans quelle période placer Charlemagne (800) et Jeanne d’Arc (1429) ?',
      resolution: 'Les deux dates sont comprises entre 476 et 1492 : elles appartiennent au Moyen Âge.',
    },
    trap: {
      wrong: 'Placer Charlemagne ou Clovis dans l’Antiquité.',
      right: 'L’Antiquité se termine en 476 : Clovis (496) et Charlemagne (800) ouvrent le Moyen Âge.',
    },
    mnemonic: 'Frise clé : -3300 (Écriture) → 476 (Moyen Âge) → 1492 (Temps modernes) !',
  },
  {
    id: 'cm1_hg_hist_moderne',
    title: 'Histoire : Les Temps modernes (1492–1789)',
    subtitle: 'Imprimerie, Renaissance, François Ier, Henri IV et Louis XIV',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '👑',
    levels: ['CM1'],
    notionIds: ['cm1_hg_hist_moderne'],
    competenceCodes: ['C3-CM1-HG-HIST'],
    categories: ['histoire_frise'],
    referentielSource: 'BO Cycle 3 — Histoire CM1 (Thème 2 : Le temps des rois)',
    readingSeconds: 25,
    keyRule:
      'Les Temps modernes s’étendent de 1492 (arrivée de Christophe Colomb en Amérique) à 1789 (Révolution française). Ils sont marqués par l’imprimerie de Gutenberg (vers 1450), la Renaissance et la monarchie absolue.',
    methodSteps: [
      'Associe chaque roi à son œuvre : François Ier (Renaissance, Chambord, Léonard de Vinci), Henri IV (Édit de Nantes, 1598), Louis XIV (Roi-Soleil, Versailles).',
      'Repère le siècle : 1515 et 1598 → XVIe siècle ; règne de Louis XIV (1661–1715) → XVIIe siècle.',
    ],
    visualTable: {
      caption: 'Repères des Temps modernes (CM1)',
      headers: ['Date', 'Personnage', 'Fait majeur'],
      rows: [
        ['1450 • 1492', 'Gutenberg • C. Colomb', 'Imprimerie • Arrivée en Amérique'],
        ['1515 (XVIe s.)', 'François Ier', 'Renaissance, Chambord, Léonard de Vinci'],
        ['1598 (XVIe s.)', 'Henri IV', 'Édit de Nantes (paix religieuse)'],
        ['1661–1715', 'Louis XIV', 'Roi-Soleil, monarchie absolue, Versailles'],
      ],
    },
    workedExample: {
      situation: 'Quel roi signe l’Édit de Nantes en 1598 pour ramener la paix religieuse ?',
      resolution: 'C’est Henri IV, qui met fin aux guerres de Religion entre catholiques et protestants.',
    },
    trap: {
      wrong: 'Confondre Chambord (François Ier, XVIe siècle) et Versailles (Louis XIV, XVIIe siècle).',
      right: 'Chambord = Renaissance (François Ier) ; Versailles = Roi-Soleil (Louis XIV).',
    },
    mnemonic: 'Trois rois modernes dans l’ordre : François Ier (Renaissance) → Henri IV (Paix) → Louis XIV (Versailles) !',
  },
  {
    id: 'cm1_hg_geo',
    title: 'Géographie de l’Europe : pays et capitales',
    subtitle: 'Situer nos voisins, les pays nordiques et les grandes capitales',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🗺️',
    levels: ['CM1'],
    notionIds: ['cm1_hg_geo'],
    competenceCodes: ['C3-CM1-HG-GEO'],
    categories: ['geographie_europe'],
    referentielSource: 'BO Cycle 3 — Repères géographiques d’Europe CM1',
    readingSeconds: 25,
    keyRule:
      'Pars de la France pour te repérer en Europe. L’Espagne est au sud-ouest, l’Italie au sud-est, l’Irlande au nord-ouest, la Pologne à l’est et la Scandinavie au nord.',
    methodSteps: [
      'Repère les formes : Italie en botte, île d’Irlande à l’ouest, Pologne à l’est de l’Allemagne.',
      'Retiens les capitales : Portugal (Lisbonne), Grèce (Athènes), Pays-Bas (Amsterdam), Suisse (Berne), Irlande (Dublin).',
    ],
    visualTable: {
      caption: 'Capitales clés du CM1',
      headers: ['Pays', 'Capitale', 'Pays', 'Capitale'],
      rows: [
        ['Portugal / Irlande', 'Lisbonne / Dublin', 'Grèce / Italie', 'Athènes / Rome'],
        ['Pays-Bas / Suisse', 'Amsterdam / Berne', 'Pologne / Autriche', 'Varsovie / Vienne'],
        ['Norvège / Suède', 'Oslo / Stockholm', 'Finlande', 'Helsinki'],
      ],
    },
    workedExample: {
      situation: 'Placer Norvège, Suède et Finlande au nord.',
      resolution: 'D’ouest en est : Norvège (Oslo), Suède (Stockholm), Finlande (Helsinki).',
    },
    trap: {
      wrong: 'Croire que Genève est la capitale de la Suisse ou confondre Suède et Suisse.',
      right: 'Capitale de la Suisse = BERNE. La Suède est au nord.',
    },
    mnemonic: 'Scandinavie de gauche à droite : N - S - F (Norvège, Suède, Finlande) !',
  },
  {
    id: 'cm1_hg_geo_france',
    title: 'France (fleuves, reliefs) et repères terrestres',
    subtitle: 'Grands fleuves français, Mont Blanc, continents et océans',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🏔️',
    levels: ['CM1'],
    notionIds: ['cm1_hg_geo_france'],
    competenceCodes: ['C3-CM1-HG-GEO', 'C3-CM1-CULT-GEN'],
    categories: ['geographie_europe', 'savoirs_generaux'],
    referentielSource: 'BO Cycle 3 — Géographie France et Monde CM1',
    readingSeconds: 25,
    keyRule:
      'La France compte de grands fleuves (Seine, Rhône, Rhin, Loire, Garonne). Son plus haut sommet est le Mont Blanc (4 806 m dans les Alpes).',
    methodSteps: [
      'Associe chaque fleuve : Seine → Paris ; Rhône → Lyon et Méditerranée ; Rhin → frontière allemande.',
      'Retiens le globe : la Terre compte 6 continents et le plus grand océan est le Pacifique.',
    ],
    workedExample: {
      situation: 'Quel fleuve traverse Lyon vers la Méditerranée ?',
      resolution: 'C’est le Rhône. La Seine traverse Paris et le Rhin longe l’Alsace.',
    },
    trap: {
      wrong: 'Confondre le Rhin (Est) et le Rhône (Sud-Est).',
      right: 'RhIN = Alsace et Allemagne. RhÔNE = Lyon et Méditerranée.',
    },
    mnemonic: 'Mont Blanc = toit des Alpes (4 806 m) ; Pacifique = le géant des océans !',
  },
  {
    id: 'cm1_cult_gen',
    title: 'Sciences et Vivant (CM1)',
    subtitle: 'Cycle de l’eau, système solaire et circulation sanguine',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🔬',
    levels: ['CM1'],
    notionIds: ['cm1_cult_gen'],
    competenceCodes: ['C3-CM1-CULT-GEN'],
    categories: ['savoirs_generaux'],
    referentielSource: 'BO Cycle 3 — Sciences et Technologie CM1',
    readingSeconds: 25,
    keyRule:
      'En Sciences CM1, on étudie le cycle de l’eau, le système solaire et la circulation sanguine. L’eau change d’état sans disparaître.',
    methodSteps: [
      'Cycle de l’eau : évaporation (Soleil) → condensation (nuages) → précipitations (pluie) → ruissellement.',
      'Système solaire et corps : 4 planètes rocheuses (Mercure, Vénus, Terre, Mars). Le cœur pompe le sang.',
    ],
    workedExample: {
      situation: 'Citer les 4 planètes rocheuses depuis le Soleil.',
      resolution: 'Dans l’ordre : Mercure, Vénus, Terre, Mars.',
    },
    trap: {
      wrong: 'Confondre évaporation (liquide → vapeur) et condensation (vapeur → nuages).',
      right: 'La chaleur évapore l’eau ; le froid en altitude la condense en nuages.',
    },
    mnemonic: '« Me Voici Tout Mouillé » = Mercure, Vénus, Terre, Mars !',
  },
  {
    id: 'cm1_emc_temps',
    title: 'Calendrier, EMC et écologie citoyenne',
    subtitle: 'Siècle, année bissextile, recyclage et valeurs de la République',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '⚖️',
    levels: ['CM1'],
    notionIds: ['cm1_emc_temps'],
    competenceCodes: ['C3-CM1-CULT-GEN'],
    categories: ['savoirs_generaux'],
    referentielSource: 'BO Cycle 3 — EMC et repères temporels CM1',
    readingSeconds: 25,
    keyRule:
      'Une année compte 365 jours, ou 366 jours tous les 4 ans (année bissextile avec un 29 février). Un siècle dure 100 ans. Être citoyen, c’est aussi trier ses déchets.',
    methodSteps: [
      'Durées longues : 1 décennie = 10 ans, 1 siècle = 100 ans, 1 millénaire = 1 000 ans.',
      'Écologie et civisme : le verre se recycle à l’infini. Devise : « Liberté, Égalité, Fraternité ».',
    ],
    workedExample: {
      situation: 'Durée d’une année bissextile et matériau recyclable à l’infini ?',
      resolution: '366 jours (tous les 4 ans). Le verre (bouteilles, pots) se recycle à l’infini.',
    },
    trap: {
      wrong: 'Confondre un siècle (100 ans) avec un millénaire (1 000 ans).',
      right: 'Siècle = 100 ans ; Millénaire = 1 000 ans.',
    },
    mnemonic: 'Urgences : 15 (SAMU), 17 (Police), 18 (Pompiers), 112 (Europe) !',
  },

  // =========================================================================
  // 5. ANGLAIS CM1 (4 fiches — Niveau CECRL A1)
  // =========================================================================
  {
    id: 'cm1_lv_ang',
    title: 'Anglais : Présentation, be/have got et his/her',
    subtitle: 'Se présenter, nationalités, être/avoir et possessifs',
    subjectGroup: 'Anglais',
    icon: '🇬🇧',
    levels: ['CM1'],
    notionIds: ['cm1_lv_ang'],
    competenceCodes: ['C3-CM1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes Cycle 3 — CECRL A1',
    readingSeconds: 25,
    keyRule:
      'Au présent, « to be » se conjugue am / is / are et « have got » devient « has got » avec he/she/it. L’adjectif possessif dépend du possesseur : « his » (à un garçon) ou « her » (à une fille).',
    methodSteps: [
      'Identifie le sujet : I am, he/she is, they are ; I/you have got, he/she has got.',
      'Retiens les questions clés : « Where do you live? → I live in... », « Well done! » (Bravo !), « French » (français).',
    ],
    visualTable: {
      caption: 'Repères be, have got et his/her',
      headers: ['Structure', 'Exemple CM1', 'Sens'],
      rows: [
        ['to be', 'She is my friend. / They are here.', 'am (I) • is (he/she/it) • are (pl.)'],
        ['have got', 'He has got blue eyes.', 'has got avec he/she/it'],
        ['his / her', 'Tom → his dog | Emma → her cat', 'his = à lui | her = à elle'],
      ],
    },
    workedExample: {
      situation: '« Emma has a cat. ... cat is white. » (his / her)',
      resolution: 'Le chat appartient à Emma (une fille) : on choisit donc « Her cat is white ».',
    },
    trap: {
      wrong: 'Utiliser « his » ou « her » selon le genre français de l’objet (*her dog pour Tom).',
      right: 'Regarde toujours la personne qui possède : garçon → his, fille → her.',
    },
    mnemonic: 'HE va avec HIS (lui) ; SHE va avec HER (elle) !',
  },
  {
    id: 'cm1_en_nombres_temps',
    title: 'Anglais : Nombres, heure, mois, saisons et météo',
    subtitle: 'Compter jusqu’à 100, dire l’heure et parler du temps qu’il fait',
    subjectGroup: 'Anglais',
    icon: '🌦️',
    levels: ['CM1'],
    notionIds: ['cm1_en_nombres_temps'],
    competenceCodes: ['C3-CM1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes Cycle 3 — Temps et nombres A1',
    readingSeconds: 25,
    keyRule:
      'En anglais, les mois (January, July...) prennent toujours une majuscule. Pour l’heure, on dit « o’clock » pour l’heure pile et « half past » pour la demie (half past three = 3 h 30).',
    methodSteps: [
      'Nombres jusqu’à 100 : associe dizaine + unité avec un trait d’union (forty-five = 45, one hundred = 100).',
      'Saisons et météo : spring (printemps), summer (été), autumn, winter ; « What’s the weather like? » demande le temps qu’il fait.',
    ],
    visualTable: {
      caption: 'Repères Heure, Saisons et Nombres',
      headers: ['Thème', 'En anglais', 'En français'],
      rows: [
        ['Heure', 'four o’clock / half past three', '4 h 00 / 3 h 30'],
        ['Saisons', 'spring • summer • autumn • winter', 'printemps • été • automne • hiver'],
        ['Nombres', 'forty-five (45) • one hundred (100)', 'trait d’union entre dizaine et unité'],
      ],
    },
    workedExample: {
      situation: 'Traduire « It’s half past three » et « forty-five ».',
      resolution: '« Half past three » signifie « une demi-heure après trois heures » = 3 h 30. « Forty-five » = 45.',
    },
    trap: {
      wrong: 'Oublier la majuscule aux mois en anglais ou confondre « forty » (40) et « fourteen » (14).',
      right: 'Les dizaines finissent par -ty (forty = 40) et les mois commencent toujours par une majuscule.',
    },
    mnemonic: '« Half past » = la demie PASSÉE (half past three = 3 h 30) !',
  },
  {
    id: 'cm1_en_quotidien_ecole',
    title: 'Anglais : Maison, prépositions, repas et quotidien',
    subtitle: 'Pièces, in/on/under, there is/are, vêtements, repas et transports',
    subjectGroup: 'Anglais',
    icon: '🏠',
    levels: ['CM1'],
    notionIds: ['cm1_en_quotidien_ecole'],
    competenceCodes: ['C3-CM1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes Cycle 3 — Vie quotidienne A1',
    readingSeconds: 25,
    keyRule:
      'Pour situer un objet, utilise in (dans), on (sur) et under (sous). Pour dire « il y a », utilise « There is » au singulier et « There are » au pluriel.',
    methodSteps: [
      'Repère les mots du quotidien : kitchen (cuisine), bedroom (chambre), garden (jardin), coat (manteau), trousers (pantalon), breakfast/lunch (petit-déjeuner/déjeuner), plane (avion).',
      'Pour indiquer un chemin : « Turn left » (tourne à gauche) et « Turn right » (tourne à droite).',
    ],
    visualTable: {
      caption: 'Prépositions et There is / There are',
      headers: ['Expression', 'Sens', 'Exemple'],
      rows: [
        ['in / on / under', 'dans / sur / sous', 'under the table • on the desk • in the bag'],
        ['There is (+ sg.)', 'Il y a (1 seul)', 'There is a spider in the bathroom.'],
        ['There are (+ pl.)', 'Il y a (plusieurs)', 'There are three apples on the table.'],
      ],
    },
    workedExample: {
      situation: 'Compléter : « ... three apples on the table. » (There is / There are)',
      resolution: '« Three apples » est au pluriel : on choisit « There are ».',
    },
    trap: {
      wrong: 'Écrire *There is three apples ou confondre « in » (dans) et « on » (sur).',
      right: 'Regarde le nom qui suit : un seul → There is ; plusieurs → There are.',
    },
    mnemonic: 'IN = à l’INtérieur, ON = posé dessus, UNDER = dessous !',
  },
  {
    id: 'cm1_en_animaux_corps',
    title: 'Anglais : Actions, sports, can/like et pluriels',
    subtitle: 'Capacité (can/can’t), goûts (like), verbes d’action et pluriels irréguliers',
    subjectGroup: 'Anglais',
    icon: '🐾',
    levels: ['CM1'],
    notionIds: ['cm1_en_animaux_corps'],
    competenceCodes: ['C3-CM1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes Cycle 3 — Capacités et lexique A1',
    readingSeconds: 25,
    keyRule:
      'Pour dire ce que l’on sait faire, utilise « can » ou « can’t » suivi du verbe simple. Pour tes goûts : « I like » (j’aime) et « I don’t like » (je n’aime pas).',
    methodSteps: [
      'Actions et sports : run (courir), read (lire), swim (nager), fly (voler), tennis.',
      'Pluriels irréguliers : one child → two children ; one tooth → two teeth (oo → ee).',
    ],
    workedExample: {
      situation: '« A bird ... fly, but a dog ... fly. » et pluriel de « child ».',
      resolution: 'Un oiseau sait voler (can), un chien non (can’t). Pluriel : « children ».',
    },
    trap: {
      wrong: 'Ajouter un -s à « can » (*She cans swim) ou écrire *two childs.',
      right: '« Can » est invariable, et les pluriels sont « children » et « teeth ».',
    },
    mnemonic: 'CAN ne change jamais, et tooth → teeth comme foot → feet !',
  },
];

export const CM1_SHEET_BY_ID: Record<string, Cm1LessonSheet> = Object.fromEntries(
  CM1_LESSON_SHEETS.map((s) => [s.id, s])
);

/**
 * Résout la Fiche Mémo CM1 exacte correspondant à n'importe quelle question CM1 :
 * 1) Priorité absolue O(1) via `question.notionId`
 * 2) Routage déterministe de secours sur les 36 micro-fiches CM1 (pour questions procédurales génériques).
 */
export function resolveCm1LessonSheet(question: Question): Cm1LessonSheet {
  if (question.notionId && CM1_SHEET_BY_ID[question.notionId]) {
    return CM1_SHEET_BY_ID[question.notionId];
  }

  const text = `${question.ruleTitle || ''} ${question.prompt || ''} ${question.explanation || ''}`.toLowerCase();

  if (question.category === 'orthographe_dictee' || question.category === 'orthographe_dictee_phrases') {
    return CM1_SHEET_BY_ID['cm1_orth_dictee'];
  }

  if (question.category === 'orthographe_accords') {
    if (question.subType === 'infinitif_participe' || /infinitif|participe|-er|-é|vendre|vendu/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_orth_inf_part'];
    }
    if (question.subType === 'homophones' || /homophone|\ba\s*\/\s*à|\bet\s*\/\s*est|\bson\s*\/\s*sont|\bon\s*\/\s*ont|\bou\s*\/\s*où|\bce\s*\/\s*se|\bces\s*\/\s*ses|\bleur|\btout/.test(text)) {
      if (/\bce\s*\/\s*se|\bces\s*\/\s*ses|\bses\b|\bces\b|\bleur|\btout\s*\/\s*toute/.test(text)) {
        return CM1_SHEET_BY_ID['cm1_orth_homo_det'];
      }
      return CM1_SHEET_BY_ID['cm1_orth_homo'];
    }
    if (question.subType === 'mots_invariables' || question.subType === 'general' || /invariable|cédille|devant m, b, p|lettre muette|son \[|après le g/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_orth_invar_sons'];
    }
    return CM1_SHEET_BY_ID['cm1_orth_accords_gn'];
  }

  if (question.category === 'conjugaison_present_etre_avoir') {
    if (/futur|imparfait|passé composé/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_fr_etrav_temps'];
    }
    return CM1_SHEET_BY_ID['cm1_fr_etrav'];
  }

  if (question.category === 'conjugaison_present_general') {
    if (/passé composé|passé simple|participe passé|auxiliaire être|auxiliaire avoir/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_fr_conj_passe'];
    }
    return CM1_SHEET_BY_ID['cm1_fr_conj'];
  }

  if (question.category === 'conjugaison_imparfait') {
    return CM1_SHEET_BY_ID['cm1_fr_imp'];
  }

  if (question.category === 'grammaire_ordre_phrase') {
    if (/interrogative|inversion|dialogue|tiret|nominale|non verbale/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_fr_interrogation_dialogue'];
    }
    return CM1_SHEET_BY_ID['cm1_fr_synt'];
  }

  if (question.category === 'grammaire_sujet_verbe_complement') {
    return CM1_SHEET_BY_ID['cm1_fr_svc'];
  }

  if (question.category === 'lexique_synonymes') {
    if (/préfixe|suffixe|radical|famille|sens propre|sens figuré/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_fr_lex_formation_sens'];
    }
    return CM1_SHEET_BY_ID['cm1_fr_lex'];
  }

  if (question.category === 'maths_multiplication') {
    return CM1_SHEET_BY_ID['cm1_ma_mult'];
  }

  if (question.category === 'maths_heure') {
    return CM1_SHEET_BY_ID['cm1_ma_heur'];
  }

  if (question.category === 'maths_calcul_mental') {
    if (/fraction|décimal|décimaux|dixième|centième|virgule|\btiers\b|\bquart\b|\bquarts\b|\b1\/|\b2\/|\b3\//.test(text)) {
      return CM1_SHEET_BY_ID['cm1_ma_frac_dec'];
    }
    if (/heure|minute|trajet|train/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_ma_heur'];
    }
    if (/division|divisé|quotient|reste|priorit|proportionnalit|programme de calcul/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_ma_division_ops'];
    }
    if (/million|millier|centaine|ordre de grandeur|par 100|par 10|dizaines|moitié d’un grand/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_ma_calc'];
    }
    return CM1_SHEET_BY_ID['cm1_ma_calcul_mental'];
  }

  if (question.category === 'maths_grandeurs_mesures') {
    if (/périmètre|aire|durée|train|recette|proportionnalit/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_ma_perimetre_aire'];
    }
    return CM1_SHEET_BY_ID['cm1_ma_mes'];
  }

  if (question.category === 'maths_geometrie') {
    if (/périmètre/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_ma_perimetre_aire'];
    }
    if (/cercle|rayon|diamètre|symétrie|cube|pavé|solide|arête/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_ma_cercle_sym_solides'];
    }
    return CM1_SHEET_BY_ID['cm1_ma_geom'];
  }

  if (question.category === 'histoire_frise') {
    if (/temps modernes|1492|colomb|gutenberg|imprimerie|renaissance|françois ier|henri iv|édit de nantes|louis xiv|versailles/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_hg_hist_moderne'];
    }
    return CM1_SHEET_BY_ID['cm1_hg_hist'];
  }

  if (question.category === 'geographie_europe') {
    if (/rhin|rhône|fleuve|france/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_hg_geo_france'];
    }
    return CM1_SHEET_BY_ID['cm1_hg_geo'];
  }

  if (question.category === 'savoirs_generaux') {
    if (/fleuve|paris|mont blanc|continent|océan/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_hg_geo_france'];
    }
    if (/siècle|bissextile|calendrier|année normale|recycl|déchets|écologie|république|citoyen|secours|urgence|laïcité|devise/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_emc_temps'];
    }
    return CM1_SHEET_BY_ID['cm1_cult_gen'];
  }

  if (question.category === 'anglais_initiation') {
    if (/summer|spring|july|january|o’clock|half past|forty|hundred|weather|saison|mois|heure|météo|nombre/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_en_nombres_temps'];
    }
    if (/kitchen|bedroom|garden|under|on the|in the|coat|trousers|breakfast|lunch|plane|turn left|there is|there are|maison|vêtement|repas|transport/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_en_quotidien_ecole'];
    }
    if (/\bcan\b|can’t|like|run|reading|child|tooth|tennis|sport|action|pluriel irrégulier/.test(text)) {
      return CM1_SHEET_BY_ID['cm1_en_animaux_corps'];
    }
    return CM1_SHEET_BY_ID['cm1_lv_ang'];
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

export function isQuestionAlreadyCm1Lacune(question: Question): boolean {
  const spaced = getSpacedRepetitionQueue();
  if (spaced[question.id]) return true;

  const sheet = resolveCm1LessonSheet(question);
  const sheetStats = getCm1SheetStats();
  if (sheetStats[sheet.id] && sheetStats[sheet.id].activeErrors > 0) {
    return true;
  }

  const activeCm1Lacunes = getActiveRemediationQuestions('CM1');
  return activeCm1Lacunes.some((lq) => resolveCm1LessonSheet(lq).id === sheet.id);
}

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
 * Construit un mini-test flash de 3 questions CM1 ciblées exactement sur une Micro-Fiche Mémo CM1.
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

  // Vérifie si un patron procédural dédié par notionId existe pour cette fiche
  const probeNotionProc = generateProceduralForNotion('CM1', sheet.id, 'standard');
  const hasNotionProc = Boolean(probeNotionProc);

  const staticLimit = hasNotionProc ? Math.max(1, count - 1) : count;
  for (const sq of staticPool) {
    if (picked.length >= staticLimit) break;
    picked.push(sq);
    usedIds.add(sq.id);
  }

  // 3. Compléter avec le patron procédural dédié à cette micro-notion
  if (hasNotionProc && picked.length < count) {
    let safety = 0;
    while (picked.length < count && safety < 10) {
      safety++;
      const pq = generateProceduralForNotion('CM1', sheet.id, 'standard');
      if (!pq) break;
      if (!usedIds.has(pq.id)) {
        picked.push(pq);
        usedIds.add(pq.id);
      }
    }
  }

  // 4. Compléter si besoin avec le reste du pool statique de cette fiche
  for (const sq of staticPool) {
    if (picked.length >= count) break;
    if (!usedIds.has(sq.id)) {
      picked.push(sq);
      usedIds.add(sq.id);
    }
  }

  // 5. Dernier secours : générateur procédural de la catégorie principale
  const primaryCat = sheet.categories[0];
  const hasCatProc = [
    'maths_multiplication',
    'maths_calcul_mental',
    'maths_grandeurs_mesures',
    'maths_heure',
    'conjugaison_present_general',
    'conjugaison_imparfait',
  ].includes(primaryCat);
  if (hasCatProc && picked.length < count) {
    while (picked.length < count) {
      const pq = generateProceduralQuestion('CM1', primaryCat);
      picked.push(pq);
      usedIds.add(pq.id);
    }
  }

  return shuffleArray(picked).map((q) => prepareQuestion(q));
}
