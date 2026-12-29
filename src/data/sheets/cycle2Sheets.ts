import { LessonSheet } from '../cycleLessonSheets';

/**
 * 19 Fiches Mémo mono-matières dédiées au Cycle 2 (CE1 & CE2).
 * Conformes aux attendus de fin de CE1 et CE2 (Éduscol / BO Cycle 2).
 */
export const CYCLE2_LESSON_SHEETS: LessonSheet[] = [
  // =========================================================================
  // 1. FRANÇAIS CYCLE 2 (6 fiches)
  // =========================================================================
  {
    id: 'c2_fr_etre_avoir',
    title: 'Être et Avoir au présent',
    subtitle: 'Connaître par cœur les 6 personnes de ces deux verbes essentiels',
    subjectGroup: 'Français',
    icon: '📖',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-ETRAV', 'C2-CE2-FR-ETRAV'],
    categories: ['conjugaison_present_etre_avoir'],
    keywords: ['être', 'avoir', 'suis', 'sommes', 'êtes', 'sont', 'avons', 'avez', 'ont'],
    referentielSource: 'Éduscol — Attendus Conjugaison Cycle 2 (CE1–CE2)',
    readingSeconds: 30,
    keyRule:
      '« Être » dit comment on est ou où l’on se trouve (je suis, il est, ils sont). « Avoir » dit ce que l’on possède ou ce que l’on ressent comme avoir faim ou peur (j’ai, il a, ils ont).',
    methodSteps: [
      'Remplace le sujet par un pronom dans ta tête : je, tu, il/elle, nous, vous, ils/elles.',
      'Vérifie le sens : est-ce une qualité (« être grand ») ou une possession (« avoir un vélo ») ?',
      'Avec « tu », n’oublie jamais le -s final : « tu es », « tu as ».',
    ],
    visualTable: {
      caption: 'Être et Avoir au présent',
      headers: ['Pronom', 'ÊTRE', 'AVOIR'],
      rows: [
        ['je / j’', 'je suis', 'j’ai'],
        ['tu', 'tu es', 'tu as'],
        ['il / elle / on', 'il est', 'il a'],
        ['nous', 'nous sommes', 'nous avons'],
        ['vous', 'vous êtes', 'vous avez'],
        ['ils / elles', 'ils sont', 'ils ont'],
      ],
    },
    workedExample: {
      situation: '« Léo et Nina ... très contents. (être) »',
      resolution:
        '« Léo et Nina » = ils (pluriel). Avec « ils », le verbe être s’écrit « sont » → « Léo et Nina sont très contents. »',
    },
    trap: {
      wrong: 'Écrire *tu a un chat ou *ils ont gentils en mélangeant être et avoir.',
      right: 'Avec « tu », mets toujours un S (« tu as ») ; pour une qualité, utilise être (« ils sont gentils ») !',
    },
    mnemonic:
      '« Tu » promène toujours son « S » en laisse (tu es, tu as) et « ils sONT / ils ONT » finissent tous les deux par -NT !',
  },
  {
    id: 'c2_fr_present',
    title: 'Le présent de l’indicatif (verbes usuels)',
    subtitle: 'Terminaisons des verbes en -er et des verbes fréquents au présent',
    subjectGroup: 'Français',
    icon: '✍️',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-CONJ', 'C2-CE2-FR-CONJ'],
    categories: ['conjugaison_present_general'],
    keywords: ['présent', 'aujourd’hui', 'maintenant', 'chanter', 'finir', 'aller', 'faire', 'dire', 'venir', 'pouvoir', 'prendre'],
    referentielSource: 'Éduscol — Conjugaison Cycle 2 (CE1–CE2)',
    readingSeconds: 35,
    keyRule:
      'Le présent sert à raconter ce qui se passe maintenant (« Aujourd’hui… »). Pour les verbes en -er, on enlève -er et on ajoute -e, -es, -e, -ons, -ez, -ent selon le pronom sujet.',
    methodSteps: [
      'Repère le sujet et remplace-le par je, tu, il/elle, nous, vous ou ils/elles.',
      'Pour un verbe en -er (chanter, manger, jouer), ajoute : -e, -es, -e, -ons, -ez, -ent.',
      'Surveille les verbes fréquents irréguliers avec « vous » : « vous faites », « vous dites » (jamais *faisez ni *disez).',
    ],
    visualTable: {
      caption: 'Terminaisons du présent (1er groupe et repères)',
      headers: ['Pronom', 'Verbe en -er (jouer)', 'Verbe en -ir (finir)'],
      rows: [
        ['je / tu / il', 'je joue, tu joues, il joue', 'je finis, tu finis, il finit'],
        ['nous / vous', 'nous jouons, vous jouez', 'nous finissons, vous finissez'],
        ['ils / elles', 'ils jouent (-ent muet)', 'ils finissent'],
      ],
    },
    workedExample: {
      situation: '« Les oiseaux ... sur la branche. (chanter, présent) »',
      resolution:
        '« Les oiseaux » = ils (pluriel). Avec « ils », la terminaison d’un verbe en -er est -ent → « Les oiseaux chantent. »',
    },
    trap: {
      wrong: 'Oublier le -ent muet avec « ils/elles » (*Les oiseaux chante) ou écrire *vous disez.',
      right: 'Quand il y a plusieurs personnages (ils/elles), le verbe prend toujours -nt à la fin ; et on dit « vous dites / vous faites » !',
    },
    mnemonic:
      'Au présent en -er : « E, ES, E / ONS, EZ, ENT » — les poules picorENT avec -NT !',
  },
  {
    id: 'c2_fr_futur_imparfait',
    title: 'Le futur simple et l’imparfait',
    subtitle: 'Voyager dans le temps : « Demain » (futur) ou « Autrefois » (imparfait)',
    subjectGroup: 'Français',
    icon: '⏳',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-IMP', 'C2-CE2-FR-IMP', 'C2-CE1-FR-CONJ', 'C2-CE2-FR-CONJ'],
    categories: ['conjugaison_imparfait', 'conjugaison_present_general'],
    keywords: ['futur', 'demain', 'prochain', 'imparfait', 'autrefois', 'hier', 'quand j’étais', 'quand tu étais'],
    referentielSource: 'Éduscol — Temps de l’indicatif Cycle 2 (CE1–CE2)',
    readingSeconds: 35,
    keyRule:
      'Le futur simple raconte ce qui arrivera plus tard (« Demain… ») : on entend toujours la lettre R avant la terminaison (-rai, -ras, -ra, -rons, -rez, -ront). L’imparfait raconte le passé (« Autrefois… ») avec toujours les mêmes terminaisons : -ais, -ais, -ait, -ions, -iez, -aient.',
    methodSteps: [
      'Repère le mot-indice : « Demain / l’été prochain » = futur ; « Autrefois / quand j’étais petit » = imparfait.',
      'Au futur des verbes en -er, garde tout l’infinitif (jouer) puis ajoute -ai, -as, -a, -ons, -ez, -ont.',
      'À l’imparfait, utilise les 6 terminaisons valables pour tous les verbes : -ais, -ais, -ait, -ions, -iez, -aient.',
    ],
    visualTable: {
      caption: 'Futur simple vs Imparfait (exemple : jouer)',
      headers: ['Pronom', 'Futur (Demain…)', 'Imparfait (Autrefois…)'],
      rows: [
        ['je / tu', 'je jouerai, tu joueras', 'je jouais, tu jouais'],
        ['il / elle', 'il jouera', 'il jouait'],
        ['nous / vous', 'nous jouerons, vous jouerez', 'nous jouions, vous jouiez'],
        ['ils / elles', 'ils joueront', 'ils jouaient'],
      ],
    },
    workedExample: {
      situation: '« Demain, nous ... à la piscine. (jouer) » et « Autrefois, il ... ici. (habiter) »',
      resolution:
        '« Demain » → futur : infinitif « jouer » + -ons = « nous jouerons ». « Autrefois » → imparfait avec il = « il habitait ».',
    },
    trap: {
      wrong: 'Oublier le « e » muet dans « nous jouerons » (*nous jourons) ou confondre -ait (il) et -aient (ils).',
      right: 'Au futur en -er, écris d’abord tout l’infinitif ; à l’imparfait, vérifie si le sujet est singulier (-ait) ou pluriel (-aient) !',
    },
    mnemonic:
      'Le FutuR gronde toujours avec un R ; l’Imparfait chante « -AIS, -AIS, -AIT / -IONS, -IEZ, -AIENT » !',
  },
  {
    id: 'c2_fr_phrase_syntaxe',
    title: 'La phrase, la ponctuation et les types de phrases',
    subtitle: 'Majuscule, point final et ordre des mots pour avoir du sens',
    subjectGroup: 'Français',
    icon: '🧩',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-SYNT', 'C2-CE2-FR-SYNT'],
    categories: ['grammaire_ordre_phrase'],
    keywords: ['phrase', 'majuscule', 'ponctuation', 'ordre', 'point', 'interrogative', 'exclamative', 'déclarative'],
    referentielSource: 'Éduscol — Syntaxe et ponctuation Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Une phrase est une suite de mots qui a du sens. Elle commence toujours par une majuscule et se termine par un point (.), un point d’interrogation (?) pour poser une question ou un point d’exclamation (!) pour exprimer une émotion.',
    methodSteps: [
      'Repère le mot avec une MAJUSCULE : c’est presque toujours le début de la phrase.',
      'Repère le mot suivi du point (. ? !) : c’est toujours la fin de la phrase.',
      'Assemble au milieu : Qui fait l’action ? (Sujet) + Quelle action ? (Verbe) + Où / Quoi ? (Complément).',
    ],
    workedExample: {
      situation: 'Remets dans l’ordre : [mange] [Le] [une] [lapin] [carotte.]',
      resolution:
        '« Le » porte la majuscule → début ; « carotte. » porte le point → fin. On obtient : « Le lapin mange une carotte. »',
    },
    trap: {
      wrong: 'Séparer un déterminant de son nom (ex. *Le mange lapin) ou oublier de relire la phrase complète.',
      right: 'Relis toujours ta phrase à voix basse : elle doit sonner juste et utiliser toutes les étiquettes !',
    },
    mnemonic:
      'Une phrase, c’est comme une chenille : sa tête porte une MAJUSCULE et sa queue porte un POINT !',
  },
  {
    id: 'c2_fr_sujet_verbe',
    title: 'Identifier le sujet, le verbe et les compléments',
    subtitle: 'Les 3 rôles des groupes de mots dans la phrase simple',
    subjectGroup: 'Français',
    icon: '🎯',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-SVC', 'C2-CE2-FR-SVC'],
    categories: ['grammaire_sujet_verbe_complement'],
    keywords: ['sujet', 'verbe', 'complément', 'action', 'qui est-ce qui', 'bleu', 'rouge', 'vert'],
    referentielSource: 'Éduscol — Grammaire Cycle 2 (CE1–CE2)',
    readingSeconds: 30,
    keyRule:
      'Dans une phrase, le VERBE (en rouge) dit ce que l’on fait, le SUJET (en bleu) dit qui fait l’action et commande l’accord du verbe, et les COMPLÉMENTS (en vert) ajoutent des précisions (quoi, où, quand).',
    methodSteps: [
      '🔴 Trouve d’abord le VERBE : mets la phrase à la forme négative avec « ne ... pas » (le mot entre les lunettes, c’est le verbe !).',
      '🔵 Trouve le SUJET : pose la question « Qui est-ce qui + verbe ? » et prends tout le groupe (déterminant + nom + adjectif).',
      '🟢 Repère le reste (les COMPLÉMENTS) qui répond à « quoi ? où ? quand ? ».',
    ],
    workedExample: {
      situation: '« Le petit chat boit du lait. »',
      resolution:
        '🔴 Verbe : « boit » (ne boit pas). 🔵 Sujet : « Le petit chat » (qui est-ce qui boit ?). 🟢 Complément : « du lait » (boit quoi ?).',
    },
    trap: {
      wrong: 'Sélectionner uniquement « chat » comme sujet en oubliant « Le petit ».',
      right: 'Prends TOUT le groupe sujet avec son déterminant et ses adjectifs (« Le petit chat ») !',
    },
    mnemonic:
      'Toujours dans l’ordre : 1. « ne... pas » = Verbe (Rouge), 2. « Qui est-ce qui ? » = Sujet (Bleu), 3. Le reste = Complément (Vert) !',
  },
  {
    id: 'c2_fr_lexique',
    title: 'Synonymes, contraires et familles de mots',
    subtitle: 'Enrichir son vocabulaire en reliant les mots par le sens et le radical',
    subjectGroup: 'Français',
    icon: '📚',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-LEX', 'C2-CE2-FR-LEX'],
    categories: ['lexique_synonymes'],
    keywords: ['synonyme', 'contraire', 'antonyme', 'famille', 'radical', 'préfixe', 'sens'],
    referentielSource: 'Éduscol — Vocabulaire Cycle 2 (CE1–CE2)',
    readingSeconds: 30,
    keyRule:
      'Deux synonymes ont presque le même sens (content ≈ joyeux). Deux contraires (antonymes) ont un sens opposé (grand ≠ petit). Une famille de mots rassemble des mots construits sur le même radical (dent → dentiste, dentifrice, édenté).',
    methodSteps: [
      'Vérifie que le synonyme ou le contraire a la même nature : un nom avec un nom, un verbe avec un verbe, un adjectif avec un adjectif.',
      'Essaie de remplacer le mot dans une petite phrase pour vérifier que le sens convient.',
      'Pour trouver un contraire, pense aussi aux préfixes comme in-, im-, dé-, mal- (poli → impoli, ranger → déranger).',
    ],
    workedExample: {
      situation: 'Trouve le synonyme de « rapide » et le contraire de « chaud ».',
      resolution:
        'Synonyme de « rapide » (adjectif) : « véloce » ou « vif ». Contraire de « chaud » : « froid ».',
    },
    trap: {
      wrong: 'Choisir un contraire quand la consigne demande un synonyme (ou l’inverse).',
      right: 'Relis bien le mot-clé de la consigne : SYNonyme = même sens ; CONTRAIRE = sens opposé !',
    },
    mnemonic:
      'SYNonyme = « Similaire » (même sens) ; CONTRAIRE = « Contre » (sens opposé) !',
  },

  // =========================================================================
  // 2. ORTHOGRAPHE & DICTÉE CYCLE 2 (3 fiches)
  // =========================================================================
  {
    id: 'c2_orth_accords_gn',
    title: 'Accords dans le groupe nominal (genre et nombre)',
    subtitle: 'Accorder le déterminant, le nom et l’adjectif, et vérifier les sons',
    subjectGroup: 'Orthographe',
    icon: '🏷️',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-ORTH', 'C2-CE2-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['accords_gn', 'infinitif_participe', 'mots_invariables', 'general'],
    keywords: ['accord', 'pluriel', 'féminin', 'adjectif', 'groupe nominal', 'déterminant', 'invariable', 'son', 'cédille', 'devant m'],
    referentielSource: 'Éduscol — Orthographe Cycle 2 (CE1–CE2)',
    readingSeconds: 30,
    keyRule:
      'Dans un groupe nominal, le déterminant commande : s’il est au féminin, l’adjectif prend souvent un « -e » ; s’il est au pluriel (les, des, mes, ces), le nom et l’adjectif prennent un « -s » (ou « -x » après -eau, -au, -eu).',
    methodSteps: [
      'Regarde le déterminant : « un / le » (masculin), « une / la » (féminin), « des / les » (pluriel).',
      'Fais la chaîne d’accord : chaque mot du groupe (nom + adjectif) reçoit la marque du féminin (-e) et/ou du pluriel (-s ou -x).',
      'Pense aussi aux règles de sons : m devant m, b, p (chambre, pompier) et ss entre deux voyelles pour faire [s] (poisson).',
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
        '« des » = pluriel et « fleur » est féminin → « des fleurs bleues » (e du féminin + s du pluriel).',
    },
    trap: {
      wrong: 'Mettre le -s au nom mais l’oublier sur l’adjectif (*des fleurs bleu).',
      right: 'Le déterminant pluriel distribue un -s (ou -x) au nom ET à tous ses adjectifs !',
    },
    mnemonic:
      'Le déterminant est le chef de train : s’il met un « e » ou un « s », tous les wagons le suivent !',
  },
  {
    id: 'c2_orth_homophones',
    title: 'Homophones fréquents (a/à, et/est, son/sont, on/ont)',
    subtitle: 'Les tests rapides à l’imparfait pour choisir le bon petit mot',
    subjectGroup: 'Orthographe',
    icon: '🔀',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-ORTH', 'C2-CE2-FR-ORTH'],
    categories: ['orthographe_accords'],
    orthoSubTypes: ['homophones'],
    keywords: ['homophone', 'homophones', 'a/à', 'et/est', 'son/sont', 'on/ont', 'avait', 'était', 'avaient', 'étaient'],
    referentielSource: 'Éduscol — Orthographe grammaticale Cycle 2',
    readingSeconds: 35,
    keyRule:
      'Les homophones se prononcent pareil mais ne s’écrivent pas pareil. Pour savoir si c’est le verbe avoir ou être, essaie de le remplacer par « avait, était, avaient ou étaient ».',
    methodSteps: [
      'a / à : si tu peux dire « avait », écris « a » (verbe) ; sinon écris « à » avec accent.',
      'est / et : si tu peux dire « était », écris « est » (verbe) ; si c’est « et puis », écris « et ».',
      'sont / son et ont / on : si tu peux dire « étaient » → « sont » ; « avaient » → « ont ».',
    ],
    visualTable: {
      caption: 'Le test magique de remplacement',
      headers: ['Verbe (imparfait possible)', 'Autre mot'],
      rows: [
        ['a (avait)', 'à (à l’école)'],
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
    id: 'c2_orth_dictee',
    title: 'Méthode Dictée Cycle 2 (sons, accords et relecture)',
    subtitle: 'Les 3 vérifications simples avant de valider un mot ou une phrase',
    subjectGroup: 'Orthographe',
    icon: '🎧',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-FR-DICM', 'C2-CE1-FR-DICP', 'C2-CE2-FR-DICM', 'C2-CE2-FR-DICP'],
    categories: ['orthographe_dictee', 'orthographe_dictee_phrases'],
    keywords: ['dictée', 'écoute', 'relecture', 'lettre muette', 'dubois-buyse'],
    referentielSource: 'Échelle Dubois-Buyse (Échelons 8 à 15) & Éduscol Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Pour réussir une dictée en CE1–CE2, on écoute d’abord toute la phrase pour comprendre l’histoire, puis on relit en vérifiant les sons, les lettres muettes et les accords qui ne s’entendent pas.',
    methodSteps: [
      '1️⃣ Écoute bien toutes les syllabes du mot et vérifie les accents (é, è, ê) et les sons spéciaux (ch, ou, on, an, oi, eau).',
      '2️⃣ Cherche les lettres muettes finales en mettant le mot au féminin (petit → petite, grand → grande).',
      '3️⃣ Pour une phrase : vérifie la majuscule, le point, les -s du pluriel dans les noms/adjectifs et le -ent du verbe avec ils/elles.',
    ],
    workedExample: {
      situation: 'Phrase dictée : « Les petits chats dorment sur le tapis. »',
      resolution:
        'Majuscule à « Les » (pluriel → petits avec -s, chats avec -s et t de chatte), verbe au pluriel → dorment (-ent), point final.',
    },
    trap: {
      wrong: 'Valider tout de suite sans relire les -s du pluriel ni la majuscule au début.',
      right: 'Prends 5 secondes à la fin pour compter tes pluriels et vérifier ta majuscule et ton point !',
    },
    mnemonic:
      'Check-list du champion de dictée : 1. Majuscule & Point ➔ 2. Sons & Lettres muettes ➔ 3. Pluriels (-s et -ent) !',
  },

  // =========================================================================
  // 3. MATHÉMATIQUES CYCLE 2 (6 fiches)
  // =========================================================================
  {
    id: 'c2_ma_numeration_mental',
    title: 'Numération (jusqu’à 10 000) et calcul mental malin',
    subtitle: 'Compléments à 10 et 100, doubles, moitiés et décomposition',
    subjectGroup: 'Mathématiques',
    icon: '🧠',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-CALC', 'C2-CE2-MA-CALC'],
    categories: ['maths_calcul_mental'],
    keywords: ['complément', 'double', 'moitié', 'dizaine', 'centaine', 'unité', 'suite', 'regrouper', 'amis de 10', 'quart', 'paquets', 'diviser', 'partager', 'table à trou', 'multiplicatif'],
    referentielSource: 'Éduscol — Nombres et calcul mental Cycle 2 (CE1–CE2)',
    readingSeconds: 30,
    keyRule:
      'Un nombre se décompose en milliers, centaines, dizaines et unités (ex. 345 = 3 c + 4 d + 5 u). En calcul mental, on s’appuie sur les amis de 10 (7 + 3 = 10), les compléments à 100, les doubles et les moitiés.',
    methodSteps: [
      'Complément à 100 (ex. 65 + ? = 100) : va d’abord à la dizaine suivante (65 → 70 : +5), puis jusqu’à 100 (70 → 100 : +30) → 35 !',
      'Double : ajoute le nombre à lui-même en séparant dizaines et unités (double de 35 = 30 + 30 + 5 + 5 = 70).',
      'Pour additionner 3 nombres (ex. 6 + 8 + 4), marie d’abord ceux qui font 10 (6 + 4 = 10, puis 10 + 8 = 18).',
    ],
    visualTable: {
      caption: 'Repères indispensables en calcul mental Cycle 2',
      headers: ['Famille', 'Exemples à connaître par cœur'],
      rows: [
        ['Amis de 10', '1+9 • 2+8 • 3+7 • 4+6 • 5+5'],
        ['Doubles & Moitiés', 'double de 15 = 30 • double de 25 = 50 • moitié de 50 = 25'],
        ['Compléments à 100', '25 + 75 = 100 • 65 + 35 = 100 • 82 + 18 = 100'],
      ],
    },
    workedExample: {
      situation: 'Complément à 100 : 65 + ? = 100',
      resolution:
        'De 65 à 70 il manque 5 ; de 70 à 100 il manque 30. Total : 30 + 5 = 35 (attention, pas 45 !).',
    },
    trap: {
      wrong: 'Répondre *45 pour 65 + ? = 100 en oubliant la dizaine créée par 5 + 5 = 10.',
      right: 'Vérifie toujours les dizaines : 60 + 30 = 90, plus 5 + 5 = 10 → 100 !',
    },
    mnemonic:
      'Pour le complément à 100 d’un nombre qui ne finit pas par 0, la somme des dizaines fait toujours 9 (et les unités font 10) !',
  },
  {
    id: 'c2_ma_add_sub',
    title: 'Addition et soustraction posées avec retenue',
    subtitle: 'Bien aligner unités, dizaines et centaines et calculer sans erreur',
    subjectGroup: 'Mathématiques',
    icon: '➕',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-CALC', 'C2-CE2-MA-CALC'],
    categories: ['maths_calcul_mental'],
    keywords: ['addition', 'soustraction', 'retenue', 'somme', 'différence', 'écart', 'enlever', 'ajouter', 'retirer', 'reculer', 'monnaie', 'reste', 'gagne', 'donne', 'presque-doubles'],
    referentielSource: 'Éduscol — Calcul posé et mental Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Pour additionner ou soustraire, on aligne toujours les unités sous les unités et les dizaines sous les dizaines, en commençant par la droite. En calcul mental, ajouter 9 c’est faire +10 puis −1, et soustraire 9 c’est faire −10 puis +1.',
    methodSteps: [
      'Alignement : écris 1 chiffre par colonne (Unités à droite, puis Dizaines, puis Centaines).',
      'Addition avec retenue : si la colonne dépasse 9 (ex. 7 + 8 = 15), pose 5 et mets la retenue +1 en haut à gauche.',
      'Soustraction : si le chiffre du haut est plus petit que celui du bas, ajoute 10 en haut et +1 en bas dans la colonne suivante.',
    ],
    workedExample: {
      situation: 'Calcule 47 + 38 et 25 + 9.',
      resolution:
        '47 + 38 : 7 + 8 = 15 (pose 5, retiens 1), puis 4 + 3 + 1 = 8 → 85. Et 25 + 9 = 25 + 10 − 1 = 34.',
    },
    trap: {
      wrong: 'Inverser les chiffres dans une soustraction (*faire 7 − 2 au lieu de 12 − 7 dans 62 − 27).',
      right: 'On enlève toujours le chiffre du BAS à celui du HAUT, jamais l’inverse !',
    },
    mnemonic:
      'On commence toujours par les Unités à droite ; et pour +9, fais un grand bond de +10 puis un petit pas en arrière (−1) !',
  },
  {
    id: 'c2_ma_multiplication',
    title: 'Sens de la multiplication et astuces des tables',
    subtitle: 'Addition répétée, commutativité et repères rapides (tables 2 à 9)',
    subjectGroup: 'Mathématiques',
    icon: '✖️',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-MULT', 'C2-CE2-MA-MULT'],
    categories: ['maths_multiplication'],
    keywords: ['multiplication', 'table', 'fois', 'produit', 'quadrillage', 'facteur'],
    referentielSource: 'Éduscol — Faits numériques Cycle 2 (tables 2 à 9)',
    readingSeconds: 30,
    keyRule:
      'Multiplier, c’est additionner plusieurs fois le même nombre : 4 × 6 = 6 + 6 + 6 + 6 = 24. On peut toujours inverser les deux nombres : 4 × 6 = 6 × 4.',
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
      right: 'Le signe « × » veut dire « paquets de » : 4 × 3, c’est 4 paquets de 3 !',
    },
    mnemonic:
      'Si tu connais 3 × 7 = 21, tu connais aussi 7 × 3 = 21 : inverser divise les tables par deux !',
  },
  {
    id: 'c2_ma_heure_durees',
    title: 'Lire l’heure et calculer une durée simple',
    subtitle: 'Petite aiguille, grande aiguille et minutes de 5 en 5',
    subjectGroup: 'Mathématiques',
    icon: '⏰',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-HEUR', 'C2-CE2-MA-HEUR'],
    categories: ['maths_heure'],
    keywords: ['heure', 'minute', 'horloge', 'aiguille', 'durée', 'quart', 'demie', 'cadran'],
    referentielSource: 'Éduscol — Grandeurs temporelles Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Sur une horloge, la petite aiguille montre les heures (1 à 12) et la grande aiguille montre les minutes en comptant de 5 en 5. Une heure dure 60 minutes.',
    methodSteps: [
      'Lis d’abord la petite aiguille : prends le nombre qu’elle vient de dépasser.',
      'Lis la grande aiguille en comptant de 5 en 5 : sur le 12 → 00 min, sur le 3 → 15 min (et quart), sur le 6 → 30 min (et demie), sur le 9 → 45 min.',
      'Pour l’après-midi (après midi), ajoute 12 à l’heure du matin (3 h → 15 h).',
    ],
    workedExample: {
      situation: 'Il est 9 h 40. Quelle heure sera-t-il dans 30 minutes ?',
      resolution:
        'Il manque 20 min pour arriver à 10 h 00, puis on ajoute les 10 min restantes → 10 h 10.',
    },
    trap: {
      wrong: 'Croire qu’une heure compte 100 minutes ou confondre la petite et la grande aiguille.',
      right: 'Retiens : 1 h = 60 min, une demi-heure = 30 min, un quart d’heure = 15 min !',
    },
    mnemonic:
      'Petite aiguille = Petit mot (Heure) ; Grande aiguille = Grand mot (Minutes de 5 en 5) !',
  },
  {
    id: 'c2_ma_mesures_monnaie',
    title: 'Mesures de longueurs, masses, contenances et monnaie',
    subtitle: 'Choisir la bonne unité (m/cm, kg/g, L, €) et convertir facilement',
    subjectGroup: 'Mathématiques',
    icon: '📏',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-MES', 'C2-CE2-MA-MES'],
    categories: ['maths_grandeurs_mesures'],
    keywords: ['mètre', 'centimètre', 'kilomètre', 'gramme', 'kilogramme', 'litre', 'euro', 'centime', 'monnaie', 'longueur', 'masse', 'contenance', 'mesure', 'convertir'],
    referentielSource: 'Éduscol — Grandeurs et mesures Cycle 2',
    readingSeconds: 30,
    keyRule:
      'Pour comparer ou additionner deux mesures, elles doivent être dans la même unité : 1 m = 100 cm, 1 km = 1 000 m, 1 kg = 1 000 g, 1 L = 100 cL et 1 € = 100 centimes.',
    methodSteps: [
      'Identifie ce que tu mesures : longueur (mm, cm, m, km), masse (g, kg), contenance (L, cL) ou monnaie (€, c).',
      'Pour passer de m en cm ou d’euros en centimes, multiplie par 100 (ajoute deux zéros).',
      'Pour passer de km en m ou de kg en g, multiplie par 1 000 (ajoute trois zéros).',
    ],
    visualTable: {
      caption: 'Équivalences clés du Cycle 2',
      headers: ['Longueurs', 'Masses & Contenances', 'Monnaie'],
      rows: [
        ['1 cm = 10 mm', '1 kg = 1 000 g', '1 € = 100 centimes'],
        ['1 m = 100 cm', '½ kg = 500 g', '2 × 50 c = 1 €'],
        ['1 km = 1 000 m', '1 L = 100 cL', '5 × 20 c = 1 €'],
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
      '« Centi » = 100 (1 m = 100 cm, 1 € = 100 c) et « Kilo » = 1 000 (1 kg = 1 000 g, 1 km = 1 000 m) !',
  },
  {
    id: 'c2_ma_geometrie',
    title: 'Figures planes, angle droit et symétrie',
    subtitle: 'Reconnaître carré, rectangle, triangle, cercle, solides et axe de symétrie',
    subjectGroup: 'Mathématiques',
    icon: '📐',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-MA-GEOM', 'C2-CE2-MA-GEOM'],
    categories: ['maths_geometrie'],
    keywords: ['géométrie', 'carré', 'rectangle', 'triangle', 'cercle', 'angle droit', 'équerre', 'symétrie', 'polygone', 'cube', 'sommet', 'côté'],
    referentielSource: 'Éduscol — Espace et géométrie Cycle 2 (CE1–CE2)',
    readingSeconds: 30,
    keyRule:
      'Un polygone est une figure fermée tracée uniquement à la règle. On vérifie un angle droit avec l’équerre, les longueurs égales avec la règle, et la symétrie en imaginant un pliage le long de l’axe.',
    methodSteps: [
      'Compte les côtés et les sommets : 3 côtés = triangle, 4 côtés = quadrilatère (carré, rectangle, losange).',
      'Vérifie les angles droits à l’équerre : le carré a 4 angles droits ET 4 côtés égaux ; le rectangle a 4 angles droits et ses côtés opposés égaux.',
      'Pour un solide (cube, pavé droit), distingue bien les faces (plates), les arêtes (bords) et les sommets (coins).',
    ],
    visualTable: {
      caption: 'Repères des figures planes Cycle 2',
      headers: ['Figure', 'Côtés', 'Angles droits'],
      rows: [
        ['Triangle rectangle', '3 côtés', '1 angle droit'],
        ['Carré', '4 côtés égaux', '4 angles droits'],
        ['Rectangle', '4 côtés (opposés égaux)', '4 angles droits'],
        ['Cercle', 'Ligne courbe (centre + rayon)', 'Aucun (pas un polygone)'],
      ],
    },
    workedExample: {
      situation: 'Une figure a 4 angles droits, deux côtés de 6 cm et deux côtés de 3 cm. Quelle est cette figure ?',
      resolution:
        'Elle a 4 angles droits et des côtés opposés égaux (mais pas tous les 4 égaux) : c’est un rectangle.',
    },
    trap: {
      wrong: 'Croire qu’un carré posé sur la pointe est un losange « qui n’est plus un carré ».',
      right: 'Même penché, s’il a 4 côtés égaux et 4 angles droits à l’équerre, c’est toujours un carré !',
    },
    mnemonic:
      'L’équerre est la détective des angles droits ; et un polygone n’a JAMAIS de côté arrondi !',
  },

  // =========================================================================
  // 4. QUESTIONNER LE MONDE & ANGLAIS CYCLE 2 (4 fiches)
  // =========================================================================
  {
    id: 'c2_hist_temps',
    title: 'Se repérer dans le temps et les grandes périodes',
    subtitle: 'Frise chronologique, passé/présent/futur et repères d’Histoire',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🏰',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-HG-HIST', 'C2-CE2-HG-HIST'],
    categories: ['histoire_frise'],
    keywords: ['frise', 'temps', 'période', 'préhistoire', 'antiquité', 'moyen âge', 'siècle', 'passé', 'chronologie'],
    referentielSource: 'BO Cycle 2 — Questionner le monde (Le temps)',
    readingSeconds: 30,
    keyRule:
      'Une frise chronologique se lit de gauche (le plus ancien) vers la droite (le plus récent). Elle aide à ranger les grandes périodes : Préhistoire, Antiquité, Moyen Âge, Temps modernes et Époque contemporaine.',
    methodSteps: [
      'Repère d’abord le sens de la flèche sur la frise : à gauche c’est avant, à droite c’est après.',
      'Associe chaque grande période à un repère concret : Préhistoire (grottes, feu), Antiquité (Gaulois, Romains), Moyen Âge (châteaux forts), Temps modernes (rois, découvertes), Époque contemporaine (aujourd’hui).',
      'Retiens les unités de temps : 1 an = 12 mois = 365 jours ; 1 siècle = 100 ans.',
    ],
    workedExample: {
      situation: 'Range du plus ancien au plus récent : Moyen Âge, Préhistoire, Antiquité.',
      resolution:
        '1. Préhistoire (avant l’écriture), 2. Antiquité (Gaulois et Romains), 3. Moyen Âge (châteaux forts).',
    },
    trap: {
      wrong: 'Placer les châteaux forts du Moyen Âge avant les Romains de l’Antiquité.',
      right: 'Les Gaulois et les Romains (Antiquité) ont vécu bien AVANT les chevaliers du Moyen Âge !',
    },
    mnemonic:
      'Dans l’ordre de la frise : Grottes (Préhistoire) ➔ Romains (Antiquité) ➔ Châteaux (Moyen Âge) ➔ Rois (Temps modernes) ➔ Aujourd’hui !',
  },
  {
    id: 'c2_geo_espace',
    title: 'Se repérer dans l’espace : France et Europe',
    subtitle: 'Points cardinaux, pays voisins et grandes capitales européennes',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🗺️',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-HG-GEO', 'C2-CE2-HG-GEO'],
    categories: ['geographie_europe'],
    keywords: ['carte', 'europe', 'france', 'pays', 'capitale', 'nord', 'sud', 'est', 'ouest', 'océan', 'mer'],
    referentielSource: 'BO Cycle 2 — Questionner le monde (L’espace)',
    readingSeconds: 30,
    keyRule:
      'Sur une carte, le Nord est en haut, le Sud en bas, l’Ouest à gauche et l’Est à droite. La France est située en Europe de l’Ouest et sa capitale est Paris.',
    methodSteps: [
      'Repère d’abord la France (en forme d’Hexagone à 6 côtés) sur la carte d’Europe.',
      'Repère nos grands voisins grâce à leur forme : l’Espagne au sud-ouest (Madrid), l’Italie en forme de botte au sud-est (Rome), l’Allemagne à l’est (Berlin) et le Royaume-Uni au nord-ouest (Londres).',
      'Au nord de la France se trouve la Belgique (Bruxelles) et à l’est la Suisse (Berne).',
    ],
    workedExample: {
      situation: 'Quel pays en forme de botte se trouve au sud-est de la France et quelle est sa capitale ?',
      resolution:
        'C’est l’Italie, et sa capitale est Rome.',
    },
    trap: {
      wrong: 'Confondre l’Est (à droite sur la carte) et l’Ouest (à gauche sur la carte).',
      right: 'Lis le mot « O U E S T » à gauche et « E S T » à droite : Ouest–Est se lit de gauche à droite !',
    },
    mnemonic:
      'Sur la carte, l’Italie chausse sa Botte vers Rome, et l’Espagne touche les Pyrénées vers Madrid !',
  },
  {
    id: 'c2_cult_vivant',
    title: 'Le vivant, la matière et les repères du quotidien',
    subtitle: 'Animaux, végétaux, états de l’eau, saisons et vie citoyenne',
    subjectGroup: 'Histoire-Géo & Culture',
    icon: '🌱',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-CULT-GEN', 'C2-CE2-CULT-GEN'],
    categories: ['savoirs_generaux'],
    keywords: ['vivant', 'animal', 'plante', 'eau', 'saison', 'mois', 'jour', 'planète', 'corps', 'tri', 'secours', 'république'],
    referentielSource: 'BO Cycle 2 — Questionner le monde (Vivant, Matière, EMC)',
    readingSeconds: 30,
    keyRule:
      'Les êtres vivants (animaux, végétaux, humains) naissent, grandissent, se nourrissent, se reproduisent et meurent. L’eau existe sous 3 états : solide (glace), liquide (eau) et gazeux (vapeur invisible).',
    methodSteps: [
      'Vivant : distingue les herbivores (mangent des plantes), les carnivores (viande) et les omnivores (les deux).',
      'Matière & Terre : l’eau gèle à 0 °C et bout à 100 °C ; l’année compte 4 saisons (printemps, été, automne, hiver) et 12 mois.',
      'Citoyenneté : respecte les règles de sécurité, le tri des déchets et les numéros d’urgence (15 SAMU, 17 Police, 18 Pompiers, 112 Europe).',
    ],
    workedExample: {
      situation: 'À quelle température l’eau liquide se transforme-t-elle en glace solide ?',
      resolution:
        'À 0 °C (zéro degré Celsius), l’eau gèle et devient de la glace.',
    },
    trap: {
      wrong: 'Croire que les plantes ne sont pas des êtres vivants parce qu’elles ne se déplacent pas.',
      right: 'Les plantes grandissent, boivent de l’eau et se reproduisent : ce sont bien des êtres vivants !',
    },
    mnemonic:
      'L’eau gèle à 0 °C (zéro = glaçon rond) et bout à 100 °C ; urgences : 15 SAMU, 17 Police, 18 Pompiers !',
  },
  {
    id: 'c2_en_bases',
    title: 'Anglais Cycle 2 (salutations, nombres, couleurs, animaux, quotidien)',
    subtitle: 'Les premiers mots et petites phrases indispensables (Pré-A1 / A1)',
    subjectGroup: 'Anglais',
    icon: '🇬🇧',
    levels: ['CE1', 'CE2'],
    competenceCodes: ['C2-CE1-LV-ANG', 'C2-CE2-LV-ANG'],
    categories: ['anglais_initiation'],
    keywords: ['anglais', 'hello', 'colour', 'color', 'number', 'animal', 'cat', 'dog', 'red', 'blue', 'name'],
    referentielSource: 'BO Langues vivantes Cycle 2 & CECRL Pré-A1 / A1',
    readingSeconds: 30,
    keyRule:
      'En anglais, on salue avec « Hello! / Good morning! », on se présente avec « My name is… » et on place toujours l’adjectif de couleur AVANT le nom (« a red apple », « a blue cat »).',
    methodSteps: [
      'Salutations & politesse : Hello (bonjour), Goodbye (au revoir), Please (s’il te plaît), Thank you (merci).',
      'Nombres 1 à 10 : one, two, three, four, five, six, seven, eight, nine, ten.',
      'Couleurs & animaux : red (rouge), blue (bleu), green (vert), yellow (jaune), black (noir), white (blanc) ; cat (chat), dog (chien), bird (oiseau).',
    ],
    visualTable: {
      caption: 'Expressions express d’Anglais Cycle 2',
      headers: ['En français', 'En anglais'],
      rows: [
        ['Bonjour / Comment ça va ?', 'Hello! / How are you? → I’m fine!'],
        ['Je m’appelle…', 'My name is…'],
        ['J’ai 8 ans', 'I am eight (years old).'],
        ['Un chien noir', 'A black dog (couleur AVANT le nom !)'],
      ],
    },
    workedExample: {
      situation: 'Comment dire « un chat bleu » en anglais ?',
      resolution:
        'En anglais la couleur passe avant l’animal : « a blue cat ».',
    },
    trap: {
      wrong: 'Dire *a cat blue en gardant l’ordre du français, ou dire *I have 8 years.',
      right: 'Mets toujours la couleur AVANT le nom (« a blue cat ») et utilise « I am » pour ton âge !',
    },
    mnemonic:
      'En anglais, la couleur est pressée : elle passe toujours DEVANT l’objet (« a red car », « a yellow sun ») !',
  },
];

export const CYCLE2_SHEET_BY_ID: Record<string, LessonSheet> = Object.fromEntries(
  CYCLE2_LESSON_SHEETS.map((s) => [s.id, s])
);
