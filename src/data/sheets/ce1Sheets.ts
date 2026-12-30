import { LessonSheet } from '../cycleLessonSheets';

/**
 * 32 Micro-Fiches Mémo dédiées exclusivement au CE1 (7–8 ans, Cycle 2).
 * Standards Lot 4B-1 :
 * - 1 micro-fiche = 1 micro-notion exacte (`notionIds: ['ce1_...']`)
 * - Corps élève strictement calibré entre 45 et 85 mots, phrases courtes (≤ 12 mots en moyenne)
 * - 2 étapes courtes dans `methodSteps` pour un affichage zéro-scroll dans le gabarit 3 blocs Cycle 2
 * - Zéro notion CE2 (numération ≤ 1 000, tables 2/3/4/5/10, pas de soustraction à retenue par compensation, pas de -ail)
 */
export const CE1_LESSON_SHEETS: LessonSheet[] = [
  // =========================================================================
  // 1. ORTHOGRAPHE & DICTÉE CE1 (7 fiches)
  // =========================================================================
  {
    id: 'ce1_orth_genre',
    title: 'Masculin et féminin',
    subtitle: 'Accorder un nom ou un adjectif au féminin (-e et féminins usuels)',
    subjectGroup: 'Orthographe',
    icon: '🏷️',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_orth_genre'],
    competenceCodes: ['C2-CE1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['accords_gn'],
    referentielSource: 'Éduscol — Orthographe CE1 (Genre dans le GN)',
    readingSeconds: 20,
    keyRule:
      'Avec « une » ou « la », le nom est féminin. On ajoute souvent un -e à l’adjectif.',
    methodSteps: [
      'Regarde le déterminant : un/le (masculin) ou une/la (féminin).',
      'Ajoute -e au féminin, ou transforme la fin (blanc → blanche).',
    ],
    workedExample: {
      situation: 'Un chien blanc → Une chienne ...',
      resolution: 'Une chienne blanche.',
    },
    trap: {
      wrong: 'Oublier le -e : *une petit cabane.',
      right: 'Écris : une petite cabane.',
    },
    mnemonic: '« Une » ou « la » invite presque toujours un « e » !',
  },
  {
    id: 'ce1_orth_pluriel_s_x',
    title: 'Le pluriel en -s et en -x',
    subtitle: 'Accorder les noms et adjectifs au pluriel (-s ou -eau/-au/-eu → -x)',
    subjectGroup: 'Orthographe',
    icon: '✨',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_orth_pluriel_s_x'],
    competenceCodes: ['C2-CE1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['accords_gn'],
    referentielSource: 'Éduscol — Orthographe CE1 (Nombre dans le GN)',
    readingSeconds: 20,
    keyRule:
      'Au pluriel (les, des, mes), on ajoute -s. Les mots en -eau, -au, -eu prennent -x.',
    methodSteps: [
      'Repère le déterminant pluriel : les, des, mes, ses.',
      'Mets -s au nom et à l’adjectif, ou -x après -eau, -au, -eu.',
    ],
    workedExample: {
      situation: 'Un petit oiseau → Des ...',
      resolution: 'Des petits oiseaux.',
    },
    trap: {
      wrong: 'Écrire *des petit oiseaus.',
      right: 'Mets -s à petits et -x à oiseaux !',
    },
    mnemonic: 'Eau, au, eu mettent leur manteau avec un X !',
  },
  {
    id: 'ce1_orth_pluriel_al',
    title: 'Le pluriel des noms en -al',
    subtitle: 'Transformer -al en -aux (cheval → chevaux)',
    subjectGroup: 'Orthographe',
    icon: '🐴',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_orth_pluriel_al'],
    competenceCodes: ['C2-CE1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['accords_gn'],
    referentielSource: 'Éduscol — Orthographe CE1 (Pluriels particuliers en -al)',
    readingSeconds: 20,
    keyRule:
      'Au pluriel, presque tous les noms en -al se terminent par -aux.',
    methodSteps: [
      'Remplace -al par -aux : un cheval → des chevaux.',
      'Retiens trois exceptions en -als : bal, carnaval, festival.',
    ],
    workedExample: {
      situation: 'Un cheval → Des ...',
      resolution: 'Des chevaux.',
    },
    trap: {
      wrong: 'Écrire *des chevals ou *des animals.',
      right: 'Écris : des chevaux, des animaux !',
    },
    mnemonic: 'Au carnaval du festival, on danse au bal avec -als !',
  },
  {
    id: 'ce1_orth_homo_a_et',
    title: 'Homophones : a / à et et / est',
    subtitle: 'Choisir le bon petit mot grâce au remplacement (a/à, et/est, son/sont)',
    subjectGroup: 'Orthographe',
    icon: '🔀',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_orth_homo_a_et'],
    competenceCodes: ['C2-CE1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['homophones'],
    referentielSource: 'Éduscol — Orthographe CE1 (Homophones grammaticaux)',
    readingSeconds: 20,
    keyRule:
      'a et est sont des verbes : on peut les remplacer par avait ou était.',
    methodSteps: [
      'Essaie avait : si ça marche, écris a, sinon à.',
      'Essaie était : si ça marche, écris est, sinon et.',
    ],
    workedExample: {
      situation: 'Léo ... un chat ... va ... l’école.',
      resolution: 'Léo a un chat et va à l’école.',
    },
    trap: {
      wrong: 'Écrire *Il à faim ou *Il et gentil.',
      right: 'Il avait → a. Il était → est !',
    },
    mnemonic: 'Avait = a ; Était = est !',
  },
  {
    id: 'ce1_orth_sons_mbp',
    title: 'Les sons pièges (m, s/ss, g/gu, c/ç)',
    subtitle: 'Bien écrire les sons devant m, b, p et entre deux voyelles',
    subjectGroup: 'Orthographe',
    icon: '🔊',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_orth_sons_mbp'],
    competenceCodes: ['C2-CE1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['general'],
    referentielSource: 'Éduscol — Correspondances graphèmes-phonèmes CE1',
    readingSeconds: 20,
    keyRule:
      'Devant m, b, p, on écrit « m » au lieu de « n ». Entre deux voyelles, « ss » fait [s].',
    methodSteps: [
      'Devant m, b, p, mets un m (impossible, chambre).',
      'Pour [g] devant e/i, écris gu (guitare) ; devant a/o/u, mets ç (garçon).',
    ],
    workedExample: {
      situation: 'Un gros poi...on et une ...itare.',
      resolution: 'Un gros poisson et une guitare.',
    },
    trap: {
      wrong: 'Écrire *un poison ou *inpossible.',
      right: 'Écris poisson (ss) et impossible (m) !',
    },
    mnemonic: 'M devant M, B, P : MaMan, BéBé, PaPa !',
  },
  {
    id: 'ce1_orth_invariables_inf',
    title: 'Mots invariables et infinitif en -er',
    subtitle: 'Écrire toujours, jamais… et mettre l’infinitif après aimer ou aller',
    subjectGroup: 'Orthographe',
    icon: '📌',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_orth_invariables_inf'],
    competenceCodes: ['C2-CE1-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['mots_invariables', 'infinitif_participe'],
    referentielSource: 'Éduscol — Orthographe lexicale CE1',
    readingSeconds: 20,
    keyRule:
      'Un mot invariable ne change jamais (toujours, jamais). Après « aimer » ou « aller », le verbe finit en -er.',
    methodSteps: [
      'Retiens les lettres muettes : toujourS, jamaiS, souvenT.',
      'Remplace le verbe par « dormir » : si ça marche, écris -er.',
    ],
    workedExample: {
      situation: 'J’aime ... au ballon. (jouer / joué)',
      resolution: 'J’aime dormir → J’aime jouer.',
    },
    trap: {
      wrong: 'Écrire *toujour ou *J’aime joué.',
      right: 'Toujours prend S ; après aimer, écris jouer !',
    },
    mnemonic: 'ToujourS et JamaiS gardent toujours leur S !',
  },
  {
    id: 'ce1_orth_dictee',
    title: 'Méthode Dictée CE1',
    subtitle: 'Écouter les syllabes et relire ses accords avant de valider',
    subjectGroup: 'Orthographe',
    icon: '🎧',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_orth_dictee'],
    competenceCodes: ['C2-CE1-FR-DICM', 'C2-CE1-FR-DICP'],
    categories: ['orthographe_dictee', 'orthographe_dictee_phrases'],
    referentielSource: 'Échelle Dubois-Buyse (Échelons 8–11) & Éduscol CE1',
    readingSeconds: 20,
    keyRule:
      'En dictée, écoute toute la phrase, écris chaque syllabe, puis relis tes accords.',
    methodSteps: [
      'Découpe chaque mot en syllabes et vérifie les accents.',
      'Vérifie la majuscule, le point et les pluriels (-s, -ent).',
    ],
    workedExample: {
      situation: 'Les chats dorment.',
      resolution: 'Majuscule Les, -s à chats, -ent à dorment, point.',
    },
    trap: {
      wrong: 'Valider vite sans relire les -s ni le point.',
      right: 'Relis lentement chaque mot avant de valider !',
    },
    mnemonic: '1. Sons. 2. Majuscule et point. 3. Pluriels !',
  },

  // =========================================================================
  // 2. CONJUGAISON CE1 (3 fiches)
  // =========================================================================
  {
    id: 'ce1_fr_etre_avoir_present',
    title: 'Être et Avoir au présent',
    subtitle: 'Conjuguer être (je suis…) et avoir (j’ai…) à toutes les personnes',
    subjectGroup: 'Français',
    icon: '📖',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_fr_etre_avoir_present'],
    competenceCodes: ['C2-CE1-FR-ETRAV'],
    categories: ['conjugaison_present_etre_avoir'],
    referentielSource: 'Éduscol — Conjugaison CE1 (Être et Avoir)',
    readingSeconds: 20,
    keyRule:
      'Être : je suis, tu es, il est, nous sommes, vous êtes, ils sont. Avoir : j’ai, tu as, il a, nous avons, vous avez, ils ont.',
    methodSteps: [
      'Remplace le sujet par je, tu, il, nous, vous ou ils.',
      'Choisis être (comment on est) ou avoir (ce qu’on possède).',
    ],
    workedExample: {
      situation: 'Les chats ... faim. (avoir)',
      resolution: 'Ils ont faim.',
    },
    trap: {
      wrong: 'Écrire *tu a ou *tu est.',
      right: 'Avec tu : tu as, tu es !',
    },
    mnemonic: '« Tu » garde son S : tu es, tu as !',
  },
  {
    id: 'ce1_fr_present_er',
    title: 'Le présent des verbes en -er et usuels',
    subtitle: 'Terminaisons -e, -es, -e, -ons, -ez, -ent et verbes fréquents',
    subjectGroup: 'Français',
    icon: '✍️',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_fr_present_er'],
    competenceCodes: ['C2-CE1-FR-CONJ'],
    categories: ['conjugaison_present_general'],
    referentielSource: 'Éduscol — Conjugaison CE1 (Présent de l’indicatif)',
    readingSeconds: 20,
    keyRule:
      'Au présent, les verbes en -er prennent : -e, -es, -e, -ons, -ez, -ent.',
    methodSteps: [
      'Trouve le pronom sujet : je, tu, il/elle, nous, vous, ils/elles.',
      'Enlève -er et ajoute la bonne terminaison (ou la forme de faire, aller, dire, venir).',
    ],
    workedExample: {
      situation: 'Les oiseaux ... (chanter)',
      resolution: 'Les oiseaux chantent (-ent).',
    },
    trap: {
      wrong: 'Oublier -ent : *Les oiseaux chante.',
      right: 'Avec ils/elles, écris -nt : ils chantent !',
    },
    mnemonic: 'E, ES, E / ONS, EZ, ENT : les poules picorENT !',
  },
  {
    id: 'ce1_fr_futur_imparfait_init',
    title: 'Découvrir le futur et l’imparfait',
    subtitle: 'Utiliser « Demain » pour le futur et « Autrefois » pour l’imparfait',
    subjectGroup: 'Français',
    icon: '⏳',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_fr_futur_imparfait_init'],
    competenceCodes: ['C2-CE1-FR-IMP', 'C2-CE1-FR-CONJ'],
    categories: ['conjugaison_imparfait', 'conjugaison_present_general'],
    referentielSource: 'Éduscol — Conjugaison CE1 (Découverte futur & imparfait)',
    readingSeconds: 20,
    keyRule:
      '« Demain » annonce le futur (on entend R : nous jouerons). « Autrefois » annonce l’imparfait (-ais, -ais, -ait).',
    methodSteps: [
      'Repère le mot de temps : demain (futur) ou autrefois (imparfait).',
      'Futur : infinitif + ons. Imparfait : je -ais, tu -ais, il -ait.',
    ],
    workedExample: {
      situation: 'Autrefois, il ... ici. (habiter)',
      resolution: 'Il habitait (-ait).',
    },
    trap: {
      wrong: 'Écrire *je jouait au lieu de je jouais.',
      right: 'Je et tu prennent -ais ; il prend -ait !',
    },
    mnemonic: 'FutuR = R ; Imparfait = ais, ais, ait !',
  },

  // =========================================================================
  // 3. GRAMMAIRE & LEXIQUE CE1 (5 fiches)
  // =========================================================================
  {
    id: 'ce1_fr_phrase_ponctuation',
    title: 'La phrase et la ponctuation',
    subtitle: 'Majuscule au début, point à la fin et mots dans le bon ordre',
    subjectGroup: 'Français',
    icon: '🧩',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_fr_phrase_ponctuation'],
    competenceCodes: ['C2-CE1-FR-SYNT'],
    categories: ['grammaire_ordre_phrase'],
    referentielSource: 'Éduscol — Grammaire CE1 (La phrase)',
    readingSeconds: 20,
    keyRule:
      'Une phrase a du sens. Elle commence par une majuscule et finit par un point (. ? !).',
    methodSteps: [
      'Mets la majuscule au début et le point à la fin.',
      'Relis ta phrase pour vérifier qu’elle a du sens.',
    ],
    workedExample: {
      situation: '[mange] [Le] [lapin] [une carotte.]',
      resolution: 'Le lapin mange une carotte.',
    },
    trap: {
      wrong: 'Oublier la majuscule ou le point d’interrogation.',
      right: 'Question = « ? », émotion = « ! », phrase simple = « . » !',
    },
    mnemonic: 'Tête = MAJUSCULE, queue = POINT !',
  },
  {
    id: 'ce1_fr_negation',
    title: 'La phrase négative',
    subtitle: 'Dire « non » avec les lunettes « ne … pas » ou « ne … jamais »',
    subjectGroup: 'Français',
    icon: '🚫',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_fr_negation'],
    competenceCodes: ['C2-CE1-FR-SYNT'],
    categories: ['grammaire_ordre_phrase'],
    referentielSource: 'Éduscol — Grammaire CE1 (Forme négative)',
    readingSeconds: 20,
    keyRule:
      'La phrase négative dit non. Elle encadre le verbe avec « ne … pas » ou « ne … jamais ».',
    methodSteps: [
      'Repère le verbe dans la phrase.',
      'Mets « ne » (ou « n’ ») avant le verbe et « pas » après.',
    ],
    workedExample: {
      situation: 'Le chat dort.',
      resolution: 'Le chat ne dort pas.',
    },
    trap: {
      wrong: 'Oublier « ne » : *Le chat dort pas.',
      right: 'Écris toujours les deux mots : ne … pas !',
    },
    mnemonic: '« ne … pas » entourent le verbe !',
  },
  {
    id: 'ce1_fr_sujet_verbe',
    title: 'Trouver le verbe et le sujet',
    subtitle: 'Repérer l’action (verbe) et qui fait l’action (sujet)',
    subjectGroup: 'Français',
    icon: '🎯',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_fr_sujet_verbe'],
    competenceCodes: ['C2-CE1-FR-SVC'],
    categories: ['grammaire_sujet_verbe_complement'],
    referentielSource: 'Éduscol — Grammaire CE1 (Verbe et Sujet)',
    readingSeconds: 20,
    keyRule:
      'Le verbe dit l’action. Le sujet dit qui fait l’action. Le complément précise.',
    methodSteps: [
      'Mets « ne … pas » pour attraper le verbe (rouge).',
      'Demande « Qui est-ce qui ? » pour tout le sujet (bleu).',
    ],
    workedExample: {
      situation: 'Le petit chat boit du lait.',
      resolution: 'Verbe : boit. Sujet : Le petit chat.',
    },
    trap: {
      wrong: 'Prendre seulement « chat » comme sujet.',
      right: 'Prends tout le groupe : Le petit chat !',
    },
    mnemonic: '« ne … pas » = Verbe ; « Qui est-ce qui ? » = Sujet !',
  },
  {
    id: 'ce1_fr_synonymes_contraires',
    title: 'Synonymes, contraires et familles de mots',
    subtitle: 'Relier les mots par leur sens ou leur radical commun',
    subjectGroup: 'Français',
    icon: '📚',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_fr_synonymes_contraires'],
    competenceCodes: ['C2-CE1-FR-LEX'],
    categories: ['lexique_synonymes'],
    referentielSource: 'Éduscol — Lexique CE1 (Relations de sens)',
    readingSeconds: 20,
    keyRule:
      'Deux synonymes ont le même sens (content ≈ joyeux). Deux contraires ont un sens opposé (monter ≠ descendre).',
    methodSteps: [
      'Vérifie la consigne : synonyme, contraire ou famille de mots.',
      'Choisis un mot de même nature (verbe avec verbe, nom avec nom).',
    ],
    workedExample: {
      situation: 'Famille de « dent » ; contraire de « allumer ».',
      resolution: 'Dentiste ; éteindre.',
    },
    trap: {
      wrong: 'Donner un contraire pour un synonyme.',
      right: 'Synonyme = pareil ; contraire = opposé !',
    },
    mnemonic: 'SYNonyme = Similaire ; CONTRAIRE = Contre !',
  },
  {
    id: 'ce1_fr_ordre_alpha_etiquettes',
    title: 'Ordre alphabétique et mots étiquettes',
    subtitle: 'Ranger des mots comme dans le dictionnaire et regrouper par thème',
    subjectGroup: 'Français',
    icon: '🔤',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_fr_ordre_alpha_etiquettes'],
    competenceCodes: ['C2-CE1-FR-LEX'],
    categories: ['lexique_synonymes'],
    referentielSource: 'Éduscol — Lexique CE1 (Dictionnaire et catégorisation)',
    readingSeconds: 20,
    keyRule:
      'On range les mots dans l’ordre A, B, C… Z. Un mot étiquette nomme un groupe de mots.',
    methodSteps: [
      'Compare la première lettre de chaque mot (puis la deuxième si besoin).',
      'Pour le mot étiquette, trouve le nom du groupe (rose, tulipe → fleurs).',
    ],
    workedExample: {
      situation: 'Range : chat, arbre, ballon.',
      resolution: 'arbre, ballon, chat (A, B, C).',
    },
    trap: {
      wrong: 'Regarder la fin du mot.',
      right: 'Compare toujours les lettres depuis le début !',
    },
    mnemonic: 'L’étiquette est le nom de la boîte !',
  },

  // =========================================================================
  // 4. MATHÉMATIQUES CE1 (10 fiches — Numération ≤ 1 000, Tables 2/3/4/5/10)
  // =========================================================================
  {
    id: 'ce1_ma_numeration_1000',
    title: 'Les nombres jusqu’à 1 000',
    subtitle: 'Lire et décomposer en centaines, dizaines et unités',
    subjectGroup: 'Mathématiques',
    icon: '🔢',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_numeration_1000'],
    competenceCodes: ['C2-CE1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Numération CE1 (Nombres jusqu’à 1 000)',
    readingSeconds: 20,
    keyRule:
      'Un nombre jusqu’à 1 000 a des centaines (c), des dizaines (d) et des unités (u).',
    methodSteps: [
      'Lis de gauche à droite : centaines, dizaines, unités.',
      'Mets 0 s’il n’y a rien dans une colonne.',
    ],
    workedExample: {
      situation: '5 dizaines et 8 unités.',
      resolution: '50 + 8 = 58.',
    },
    trap: {
      wrong: 'Inverser dizaines et unités (*85 pour 58).',
      right: 'Les unités sont toujours à droite !',
    },
    mnemonic: 'C – D – U : Centaines à gauche, Unités à droite !',
  },
  {
    id: 'ce1_ma_amis_10_20',
    title: 'Les amis de 10 et passer la dizaine',
    subtitle: 'Compléments à 10 ou 20 et calcul rapide en passant par 10',
    subjectGroup: 'Mathématiques',
    icon: '🤝',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_amis_10_20'],
    competenceCodes: ['C2-CE1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Calcul mental CE1 (Compléments à 10 et 20)',
    readingSeconds: 20,
    keyRule:
      'Les amis de 10 sont : 1+9, 2+8, 3+7, 4+6 et 5+5. Ils font aller vite.',
    methodSteps: [
      'Pour aller à 10 ou 20, trouve l’ami du chiffre des unités.',
      'Pour 8+5, passe par 10 : 8+2=10, puis +3=13.',
    ],
    workedExample: {
      situation: '15 + ? = 20 ; 6 + 8 + 4.',
      resolution: '15 + 5 = 20 ; 6+4=10, puis 10+8=18.',
    },
    trap: {
      wrong: 'Compter un par un et se tromper de 1.',
      right: 'Marie d’abord deux nombres qui font 10 !',
    },
    mnemonic: 'Cherche toujours les amis qui font 10 !',
  },
  {
    id: 'ce1_ma_doubles_moities',
    title: 'Doubles et moitiés',
    subtitle: 'Connaître les doubles et moitiés usuels jusqu’à 20 / 100',
    subjectGroup: 'Mathématiques',
    icon: '👯',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_doubles_moities'],
    competenceCodes: ['C2-CE1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Calcul mental CE1 (Doubles et moitiés)',
    readingSeconds: 20,
    keyRule:
      'Le double ajoute le nombre à lui-même (7+7=14). La moitié partage en 2 parts égales.',
    methodSteps: [
      'Double : fais nombre + nombre (double de 15 = 30).',
      'Moitié : trouve le double qui donne ce nombre (moitié de 14 = 7).',
    ],
    workedExample: {
      situation: 'Double de 8 et moitié de 18 ?',
      resolution: '8+8 = 16 ; moitié de 18 = 9.',
    },
    trap: {
      wrong: 'Confondre double et moitié.',
      right: 'Double = plus grand ; moitié = coupé en 2 !',
    },
    mnemonic: 'Presque-double 7+6 = 6+6+1 = 13 !',
  },
  {
    id: 'ce1_ma_astuces_calcul',
    title: 'Calcul mental malin (+9, −9, +10, −10)',
    subtitle: 'Ajouter ou enlever 9 et 10 en un clin d’œil',
    subjectGroup: 'Mathématiques',
    icon: '⚡',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_astuces_calcul'],
    competenceCodes: ['C2-CE1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Procédures de calcul mental CE1',
    readingSeconds: 20,
    keyRule:
      'Pour +10 ou −10, seule la dizaine change. Pour +9, fais +10 puis −1. Pour −9, fais −10 puis +1.',
    methodSteps: [
      'Pour +9 : avance de 10, puis recule de 1.',
      'Pour −9 : recule de 10, puis avance de 1.',
    ],
    workedExample: {
      situation: 'Calcule 9+6 et 25+9.',
      resolution: '10+6−1 = 15 ; 25+10−1 = 34.',
    },
    trap: {
      wrong: 'Faire +10 puis +1 pour ajouter 9.',
      right: '9 est plus petit que 10 : fais +10 puis −1 !',
    },
    mnemonic: '+9 = un bond de +10 et un pas en arrière (−1) !',
  },
  {
    id: 'ce1_ma_addition_posee',
    title: 'Addition posée et soustraction simple',
    subtitle: 'Aligner les colonnes et calculer sans erreur (sans retenue en soustraction)',
    subjectGroup: 'Mathématiques',
    icon: '➕',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_addition_posee'],
    competenceCodes: ['C2-CE1-MA-CALC'],
    categories: ['maths_calcul_mental'],
    referentielSource: 'Éduscol — Calcul posé CE1',
    readingSeconds: 20,
    keyRule:
      'Aligne les unités sous les unités et les dizaines sous les dizaines. Commence toujours par la droite.',
    methodSteps: [
      'Addition : si les unités dépassent 9, mets +1 en retenue aux dizaines.',
      'Soustraction simple : enlève les unités, puis les dizaines.',
    ],
    workedExample: {
      situation: '52+6 et 60−20.',
      resolution: '52+6 = 58 ; 60−20 = 40.',
    },
    trap: {
      wrong: 'Commencer par la gauche.',
      right: 'Démarre toujours par les unités à droite !',
    },
    mnemonic: 'Un chiffre par colonne, départ à droite !',
  },
  {
    id: 'ce1_ma_tables_2_5',
    title: 'Multiplication et tables de 2, 3, 4 et 5',
    subtitle: 'Comprendre « fois » et connaître les tables de 2, 3, 4, 5 et 10',
    subjectGroup: 'Mathématiques',
    icon: '✖️',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_tables_2_5'],
    competenceCodes: ['C2-CE1-MA-MULT'],
    categories: ['maths_multiplication'],
    referentielSource: 'Éduscol — Faits numériques CE1 (Tables 2, 3, 4, 5)',
    readingSeconds: 20,
    keyRule:
      'Multiplier, c’est additionner des paquets pareils : 4×3 = 3+3+3+3 = 12. On peut inverser : 4×3 = 3×4.',
    methodSteps: [
      'Table de 2 = le double. Table de 4 = double du double.',
      'Table de 5 finit par 0 ou 5. Table de 10 ajoute un 0.',
    ],
    workedExample: {
      situation: '3 stylos à 3 € : 3×3.',
      resolution: '3+3+3 = 9 €.',
    },
    trap: {
      wrong: 'Confondre 4×3 (12) et 4+3 (7).',
      right: 'Le signe × veut dire « paquets de » !',
    },
    mnemonic: '4×5 = 5×4 : inverser garde le même résultat !',
  },
  {
    id: 'ce1_ma_heure',
    title: 'Lire l’heure (pile et demie) et durées',
    subtitle: 'Petite aiguille des heures, grande aiguille sur 12 ou 6, 1 h = 60 min',
    subjectGroup: 'Mathématiques',
    icon: '⏰',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_heure'],
    competenceCodes: ['C2-CE1-MA-HEUR'],
    categories: ['maths_heure'],
    referentielSource: 'Éduscol — Grandeurs et mesures CE1 (Heure et durées)',
    readingSeconds: 20,
    keyRule:
      'Petite aiguille : les heures. Grande aiguille : sur 12 = pile, sur 6 = et demie (30 min).',
    methodSteps: [
      'Lis la petite aiguille, puis regarde 12 (00) ou 6 (30).',
      'Retiens : 1 heure = 60 minutes et 1 jour = 24 heures.',
    ],
    workedExample: {
      situation: 'Régler 3 h 30.',
      resolution: 'Petite entre 3 et 4, grande sur 6.',
    },
    trap: {
      wrong: 'Confondre petite et grande aiguille.',
      right: 'Petite = Heures ; Grande = Minutes !',
    },
    mnemonic: 'Sur 12 = pile ! Sur 6 = et demie !',
  },
  {
    id: 'ce1_ma_longueurs',
    title: 'Mesurer des longueurs (m, cm, mm)',
    subtitle: 'Choisir la bonne unité et convertir entre m, cm et mm',
    subjectGroup: 'Mathématiques',
    icon: '📏',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_longueurs'],
    competenceCodes: ['C2-CE1-MA-MES'],
    categories: ['maths_grandeurs_mesures'],
    referentielSource: 'Éduscol — Grandeurs et mesures CE1 (Longueurs)',
    readingSeconds: 20,
    keyRule:
      'Fourmi en mm, crayon en cm, salle en m, route en km. 1 cm = 10 mm et 1 m = 100 cm.',
    methodSteps: [
      'Choisis l’unité selon la taille de l’objet.',
      'Pour comparer deux longueurs, mets la même unité.',
    ],
    workedExample: {
      situation: 'Convertis 4 cm en mm.',
      resolution: '4 cm = 40 mm.',
    },
    trap: {
      wrong: 'Croire que 1 m = 10 cm.',
      right: '1 mètre = 100 centimètres !',
    },
    mnemonic: 'Centi = 100 : 1 m = 100 cm !',
  },
  {
    id: 'ce1_ma_masses_monnaie',
    title: 'Masses, contenances et monnaie',
    subtitle: 'Utiliser kg et g, le litre (L) et compter en euros (€)',
    subjectGroup: 'Mathématiques',
    icon: '💶',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_masses_monnaie'],
    competenceCodes: ['C2-CE1-MA-MES'],
    categories: ['maths_grandeurs_mesures'],
    referentielSource: 'Éduscol — Grandeurs et mesures CE1 (Masses, L, €)',
    readingSeconds: 20,
    keyRule:
      'On pèse en g ou kg (1 kg = 1 000 g). Un liquide se mesure en L (1 L = 100 cL). 1 € = 100 centimes.',
    methodSteps: [
      'Compte d’abord les billets, puis les pièces.',
      'Pour rendre la monnaie, cherche ce qu’il manque jusqu’au billet.',
    ],
    workedExample: {
      situation: 'Livre à 12 € payé avec 20 €.',
      resolution: 'On rend 8 €.',
    },
    trap: {
      wrong: 'Peser une pomme en kilogrammes.',
      right: 'Une pomme est légère : environ 150 g !',
    },
    mnemonic: 'Kilo = 1 000 g ; 1 € = 100 centimes !',
  },
  {
    id: 'ce1_ma_geometrie',
    title: 'Figures planes et solides (cube, pavé)',
    subtitle: 'Reconnaître carré, rectangle, triangle, cercle, angle droit et cube',
    subjectGroup: 'Mathématiques',
    icon: '📐',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_ma_geometrie'],
    competenceCodes: ['C2-CE1-MA-GEOM'],
    categories: ['maths_geometrie'],
    referentielSource: 'Éduscol — Espace et géométrie CE1',
    readingSeconds: 20,
    keyRule:
      'Triangle : 3 côtés. Carré : 4 côtés égaux, 4 angles droits. Rectangle : 4 angles droits. Cube : 6 faces carrées, 8 sommets.',
    methodSteps: [
      'Règle pour tracer droit, équerre pour l’angle droit.',
      'Compas pour tracer un cercle autour du centre.',
    ],
    workedExample: {
      situation: 'Carré de côté 6 cm.',
      resolution: 'Les 4 côtés mesurent 6 cm.',
    },
    trap: {
      wrong: 'Confondre carré et rectangle.',
      right: 'Carré = 4 côtés égaux ; cube = 6 faces, 8 coins !',
    },
    mnemonic: 'Règle = droit, Équerre = angle droit, Compas = rond !',
  },

  // =========================================================================
  // 5. QUESTIONNER LE MONDE CE1 (3 fiches)
  // =========================================================================
  {
    id: 'ce1_qlm_temps_calendrier',
    title: 'Jours, mois, saisons et passé / présent',
    subtitle: 'Se repérer dans le calendrier, les générations et les grandes périodes',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '📅',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_qlm_temps_calendrier'],
    competenceCodes: ['C2-CE1-HG-HIST', 'C2-CE1-CULT-GEN'],
    categories: ['histoire_frise', 'savoirs_generaux'],
    referentielSource: 'BO Cycle 2 — Questionner le monde (Le temps)',
    readingSeconds: 20,
    keyRule:
      'Une semaine a 7 jours. Une année a 12 mois et 4 saisons. Sur une frise, le passé est à gauche.',
    methodSteps: [
      'Ordre : Préhistoire (feu), Antiquité (pyramides), Moyen Âge (châteaux), Aujourd’hui.',
      'Compare autrefois (plume, bougie) et aujourd’hui (électricité, ordinateurs).',
    ],
    workedExample: {
      situation: 'Première période de la frise ?',
      resolution: 'La Préhistoire (à gauche).',
    },
    trap: {
      wrong: 'Inverser l’ordre des saisons ou périodes.',
      right: 'Lis la frise de gauche à droite !',
    },
    mnemonic: '7 jours, 12 mois : Printemps, Été, Automne, Hiver !',
  },
  {
    id: 'ce1_qlm_espace_france',
    title: 'La France, sa carte et ses voisins',
    subtitle: 'Repérer la France, Paris, ses mers et les pays voisins en Europe',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🗺️',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_qlm_espace_france'],
    competenceCodes: ['C2-CE1-HG-GEO'],
    categories: ['geographie_europe'],
    referentielSource: 'BO Cycle 2 — Questionner le monde (L’espace)',
    readingSeconds: 20,
    keyRule:
      'La capitale de la France est Paris (fleuve : la Seine). Ouest : Atlantique. Sud : Méditerranée. Nord-ouest : la Manche.',
    methodSteps: [
      'Sud : Espagne, Portugal et Italie (en botte).',
      'Nord : Belgique et Royaume-Uni (Londres).',
    ],
    workedExample: {
      situation: 'Pays voisin en forme de botte ?',
      resolution: 'L’Italie.',
    },
    trap: {
      wrong: 'Confondre Atlantique (ouest) et Méditerranée (sud).',
      right: 'Atlantique à gauche, Méditerranée en bas !',
    },
    mnemonic: 'L’Italie a une botte, Paris a la Seine !',
  },
  {
    id: 'ce1_qlm_vivant_securite',
    title: 'Le vivant et la sécurité au quotidien',
    subtitle: 'Les 5 sens, animaux, plantes, sécurité routière et numéros d’urgence',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🌱',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_qlm_vivant_securite'],
    competenceCodes: ['C2-CE1-CULT-GEN'],
    categories: ['savoirs_generaux'],
    referentielSource: 'BO Cycle 2 — Questionner le monde (Vivant & EMC)',
    readingSeconds: 20,
    keyRule:
      'Les plantes ont besoin d’eau et de lumière. Nos 5 sens : vue, ouïe, odorat, goût, toucher.',
    methodSteps: [
      'Rue : regarde à gauche, à droite, attends le bonhomme vert.',
      'Urgences : 18 pompiers, 15 SAMU, 17 police.',
    ],
    workedExample: {
      situation: 'Sens du nez ?',
      resolution: 'L’odorat.',
    },
    trap: {
      wrong: 'Traverser au bonhomme rouge.',
      right: 'Traverse seulement au bonhomme vert, voitures arrêtées !',
    },
    mnemonic: '18 = Pompiers ; eau + lumière = plante !',
  },

  // =========================================================================
  // 6. ANGLAIS CE1 (4 fiches — CECRL Pré-A1)
  // =========================================================================
  {
    id: 'ce1_en_salutations',
    title: 'Anglais CE1 : se saluer et se présenter',
    subtitle: 'Hello, Goodbye, Thank you, Please et « My name is… »',
    subjectGroup: 'Anglais',
    icon: '👋',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_en_salutations'],
    competenceCodes: ['C2-CE1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes CE1 — CECRL Pré-A1',
    readingSeconds: 20,
    keyRule:
      'Hello (bonjour), Good morning (matin), Goodbye (au revoir), Good night (soir), Please, Thank you.',
    methodSteps: [
      'Prénom : « What is your name? » → « My name is… ».',
      'Forme : « How are you? » → « I’m fine! ».',
    ],
    workedExample: {
      situation: 'Bonjour et Merci.',
      resolution: 'Hello! / Thank you!',
    },
    trap: {
      wrong: 'Dire *Good night le matin.',
      right: 'Matin : Good morning ! Soir : Good night !',
    },
    mnemonic: 'Yes = oui, No = non, Please = s’il te plaît !',
  },
  {
    id: 'ce1_en_nombres_couleurs',
    title: 'Anglais CE1 : nombres et couleurs',
    subtitle: 'Compter en anglais (1–20) et placer la couleur avant le nom',
    subjectGroup: 'Anglais',
    icon: '🎨',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_en_nombres_couleurs'],
    competenceCodes: ['C2-CE1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes CE1 — CECRL Pré-A1',
    readingSeconds: 20,
    keyRule:
      'Nombres : one, two, three, four, five, six, seven, eight, nine, ten. Couleurs : red, blue, green, yellow, black, white, pink, purple, brown.',
    methodSteps: [
      'Place toujours la couleur AVANT le nom.',
      'Exemple : un renard rouge = « a red fox ».',
    ],
    workedExample: {
      situation: 'Un chat noir.',
      resolution: 'A black cat.',
    },
    trap: {
      wrong: 'Écrire *a cat black.',
      right: 'Couleur devant : a black cat !',
    },
    mnemonic: 'La couleur passe toujours devant le nom !',
  },
  {
    id: 'ce1_en_animaux_famille',
    title: 'Anglais CE1 : les animaux et la famille',
    subtitle: 'Cat, dog, fox, rabbit, bird, fish, horse et Mum, Dad, sister, brother',
    subjectGroup: 'Anglais',
    icon: '🦊',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_en_animaux_famille'],
    competenceCodes: ['C2-CE1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes CE1 — CECRL Pré-A1',
    readingSeconds: 20,
    keyRule:
      'Animaux : cat, dog, fox, rabbit, bird, fish, horse. Famille : Mum (maman), Dad (papa), sister (sœur), brother (frère).',
    methodSteps: [
      'Mets « a » devant un animal (a cat).',
      'Mets « my » pour ta famille (my sister).',
    ],
    workedExample: {
      situation: 'My brother ?',
      resolution: 'Mon frère.',
    },
    trap: {
      wrong: 'Confondre sister et brother.',
      right: 'Sister = sœur, brother = frère !',
    },
    mnemonic: 'S comme Sister = Sœur ; M comme Mum = Maman !',
  },
  {
    id: 'ce1_en_corps_routine',
    title: 'Anglais CE1 : le corps, les fruits et le quotidien',
    subtitle: 'Head, eyes, hand, apple et les adjectifs big / small',
    subjectGroup: 'Anglais',
    icon: '🍎',
    levels: ['CE1'],
    cycle: 'CYCLE_2',
    notionIds: ['ce1_en_corps_routine'],
    competenceCodes: ['C2-CE1-LV-ANG'],
    categories: ['anglais_initiation'],
    referentielSource: 'BO Langues vivantes CE1 — CECRL Pré-A1',
    readingSeconds: 20,
    keyRule:
      'Corps : head (tête), eyes (yeux), hand (main). Fruit : apple (pomme). Tailles : big (grand), small (petit).',
    methodSteps: [
      'Chante « Head, shoulders, knees and toes » pour retenir le corps.',
      'Retiens les contraires : big (grand) ≠ small (petit).',
    ],
    workedExample: {
      situation: 'An apple ?',
      resolution: 'Une pomme.',
    },
    trap: {
      wrong: 'Confondre head et hand.',
      right: 'Head = tête, hand = main !',
    },
    mnemonic: 'Big = grand, small = petit !',
  },
];

export const CE1_SHEET_BY_ID: Record<string, LessonSheet> = Object.fromEntries(
  CE1_LESSON_SHEETS.map((s) => [s.id, s])
);
