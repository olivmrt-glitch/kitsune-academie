import { Level, isCollegeLevel } from '../types';

export type StudentTutorialCycle = 'primaire-c2' | 'primaire-c3' | 'college';

export type TutorialVisualIcon =
  | 'sparkles'
  | 'lightbulb'
  | 'refresh'
  | 'award'
  | 'rocket'
  | 'compass'
  | 'target'
  | 'book'
  | 'shield'
  | 'brain'
  | 'sliders'
  | 'clipboard'
  | 'heart'
  | 'harddrive';

export interface TutorialUiPill {
  label: string;
  tone: 'amber' | 'indigo' | 'emerald' | 'slate' | 'orange' | 'teal';
}

export interface TutorialStep {
  id: string;
  badge: string;
  title: string;
  summary: string;
  points: string[];
  visualIcon: TutorialVisualIcon;
  uiPills: TutorialUiPill[];
  /** Texte fluide lu à voix haute en mode élève */
  speechText: string;
}

export interface StudentTutorialContext {
  level: Level;
  screenTimeEnabled: boolean;
  mathToolboxEnabled?: boolean;
}

export function getStudentTutorialCycle(level: Level): StudentTutorialCycle {
  if (isCollegeLevel(level)) return 'college';
  return level === 'CE1' || level === 'CE2' ? 'primaire-c2' : 'primaire-c3';
}

export function getStudentTutorialTriggerLabel(level: Level): string {
  const cycle = getStudentTutorialCycle(level);
  if (cycle === 'primaire-c2') return 'Comment ça marche ?';
  if (cycle === 'primaire-c3') return 'Guide';
  return 'Méthode & Guide';
}

export function getStudentTutorialHeaderMeta(level: Level): {
  title: string;
  subtitle: string;
  finishLabel: string;
} {
  const cycle = getStudentTutorialCycle(level);
  if (cycle === 'primaire-c2') {
    return {
      title: 'Bienvenue avec Kitsune !',
      subtitle: '5 petites étapes pour tout comprendre',
      finishLabel: "C'est parti !",
    };
  }
  if (cycle === 'primaire-c3') {
    return {
      title: 'Guide Kitsune Académie',
      subtitle: 'Découvre tes outils pour progresser à ton rythme',
      finishLabel: "C'est parti !",
    };
  }
  return {
    title: 'Méthode & Guide Collège',
    subtitle: 'Réviser efficacement en 10 minutes par jour',
    finishLabel: "C'est parti !",
  };
}

export function getStudentTutorialSteps({
  level,
  screenTimeEnabled,
  mathToolboxEnabled = false,
}: StudentTutorialContext): TutorialStep[] {
  const cycle = getStudentTutorialCycle(level);

  // =========================================================================
  // 1. PRIMAIRE CYCLE 2 (CE1–CE2) : phrases très courtes, ton complice
  // =========================================================================
  if (cycle === 'primaire-c2') {
    const step4Points = [
      'Chaque bonne réponse te fait gagner une étoile ⭐.',
      'En révisant régulièrement, tu débloques des médailles Bronze 🥉, Argent 🥈 et Or 🥇.',
      ...(screenTimeEnabled
        ? ["Les jours d'écran, ta série du jour peut aussi te faire gagner du bonus temps d'écran !"]
        : []),
    ];

    const step4Speech = screenTimeEnabled
      ? "Tes étoiles et tes médailles. Chaque bonne réponse te fait gagner une étoile. En révisant régulièrement, tu débloques des médailles Bronze, Argent et Or. Et les jours d'écran, ta série du jour peut aussi te faire gagner du temps d'écran bonus !"
      : 'Tes étoiles et tes médailles. Chaque bonne réponse te fait gagner une étoile. En révisant régulièrement, tu débloques des médailles Bronze, Argent et Or.';

    return [
      {
        id: 'c2-step-1',
        badge: 'Étape 1',
        title: 'Ton petit défi du jour',
        summary: 'Une série courte avec Kitsune pour faire grandir ton cerveau chaque jour.',
        points: [
          'Appuie sur le gros bouton « C’est parti ! » pour commencer.',
          'Tu avances question par question, tranquillement à ton rythme.',
        ],
        visualIcon: 'sparkles',
        uiPills: [
          { label: '🚀 C’est parti !', tone: 'orange' },
          { label: '🦊 Kitsune t’accompagne', tone: 'amber' },
        ],
        speechText:
          "Ton petit défi du jour. Une série courte avec Kitsune pour faire grandir ton cerveau chaque jour. Appuie sur le gros bouton C'est parti pour commencer, et avance tranquillement à ton rythme.",
      },
      {
        id: 'c2-step-2',
        badge: 'Étape 2',
        title: "Besoin d'un coup de pouce ?",
        summary: 'Tu as deux boutons magiques pour t’aider dès que tu hésites.',
        points: [
          'Le bouton Indice 💡 te donne une petite astuce avant de répondre.',
          'Le bouton 🔊 lit la question à voix haute autant de fois que tu veux.',
        ],
        visualIcon: 'lightbulb',
        uiPills: [
          { label: '💡 Indice', tone: 'amber' },
          { label: '🔊 Écouter', tone: 'indigo' },
        ],
        speechText:
          "Besoin d'un coup de pouce ? Tu as deux boutons magiques pour t'aider. Le bouton Indice te donne une petite astuce avant de répondre, et le bouton haut-parleur lit la question à voix haute.",
      },
      {
        id: 'c2-step-3',
        badge: 'Étape 3',
        title: 'Se tromper fait progresser !',
        summary: 'Faire une erreur, ce n’est jamais grave : c’est comme ça qu’on apprend.',
        points: [
          'Quand tu rates, Kitsune t’explique doucement la règle.',
          'La question reviendra un autre jour pour que tu réussisses tout seul !',
        ],
        visualIcon: 'refresh',
        uiPills: [
          { label: '📖 Règle expliquée', tone: 'indigo' },
          { label: '🔁 On réessaie plus tard', tone: 'emerald' },
        ],
        speechText:
          "Se tromper fait progresser ! Faire une erreur, ce n'est jamais grave. Quand tu rates, Kitsune t'explique doucement la règle, et la question reviendra un autre jour jusqu'à ce que tu réussisses tout seul !",
      },
      {
        id: 'c2-step-4',
        badge: 'Étape 4',
        title: 'Tes étoiles et tes médailles',
        summary: 'Chaque effort est récompensé sur ton tableau de bord.',
        points: step4Points,
        visualIcon: 'award',
        uiPills: [
          { label: '⭐ +1 étoile', tone: 'amber' },
          { label: '🥉 🥈 🥇 Médailles', tone: 'orange' },
          ...(screenTimeEnabled ? [{ label: '🖥️ Bonus écran', tone: 'indigo' as const }] : []),
        ],
        speechText: step4Speech,
      },
      {
        id: 'c2-step-5',
        badge: 'Étape 5',
        title: 'À toi de jouer !',
        summary: 'Kitsune est prêt : tu peux lancer ta série ou choisir un atelier (tables, dictée, fiches).',
        points: [
          'Prends bien le temps de lire ou d’écouter chaque consigne.',
          'Tu peux rouvrir ce guide quand tu veux depuis l’accueil !',
        ],
        visualIcon: 'rocket',
        uiPills: [
          { label: '✖️ Dojo des Tables', tone: 'orange' },
          { label: '📚 Mes Fiches Mémo', tone: 'indigo' },
          { label: '🎧 Mots de la semaine', tone: 'teal' },
        ],
        speechText:
          "À toi de jouer ! Kitsune est prêt. Tu peux lancer ta série du jour ou choisir un atelier. Prends bien le temps de lire ou d'écouter chaque consigne. Bonne séance !",
      },
    ];
  }

  // =========================================================================
  // 2. PRIMAIRE CYCLE 3 (CM1–CM2) : motivant et valorisant l'autonomie
  // =========================================================================
  if (cycle === 'primaire-c3') {
    const step2Points = [
      'Clique sur Indice 💡 avant de valider pour débloquer une piste sans stress.',
      ...(mathToolboxEnabled
        ? ['Ouvre ta Boîte à outils maths (table de Pythagore, droite numérique, tableau C/D/U) sans aucun malus.']
        : ['Consulte le classeur de Fiches Mémo et ses mini-tests flash de 3 questions.']),
      ...(mathToolboxEnabled
        ? ['Retrouve toutes les règles illustrées dans le classeur de Fiches Mémo.']
        : ['Active la lecture vocale 🔊 si tu préfères écouter la consigne.']),
    ];

    const step5Points = [
      'Alterne entre ta série du jour, le Dojo des Tables et la dictée des Mots de la semaine.',
      ...(screenTimeEnabled
        ? ["Les jours d'écran, ta première série du jour débloque ton temps d'écran, et tes séries suivantes restent 100 % sans malus !"]
        : ['Chaque séance compte pour tes étoiles, tes progrès relatifs et tes médailles de maîtrise.']),
    ];

    return [
      {
        id: 'c3-step-1',
        badge: 'Étape 1',
        title: '10 minutes par jour pour devenir incollable',
        summary: 'Une séance équilibrée et adaptée à ton rythme vaut mieux que de longues révisions.',
        points: [
          'Ta série du jour mélange français, maths, histoire-géo, sciences et anglais.',
          'Les questions s’adaptent automatiquement à ce que tu dois consolider.',
        ],
        visualIcon: 'sparkles',
        uiPills: [
          { label: '🚀 Série du jour', tone: 'indigo' },
          { label: '⏱️ ~10 min / jour', tone: 'emerald' },
        ],
        speechText:
          '10 minutes par jour pour devenir incollable. Ta série du jour est équilibrée et adaptée à ton rythme. Elle mélange les matières du programme et cible ce que tu dois consolider.',
      },
      {
        id: 'c3-step-2',
        badge: 'Étape 2',
        title: 'Tes outils malins',
        summary: 'Tu disposes de vrais outils d’autonomie pour chercher avant de répondre.',
        points: step2Points,
        visualIcon: 'lightbulb',
        uiPills: [
          { label: '💡 Indice', tone: 'amber' },
          ...(mathToolboxEnabled ? [{ label: '🧮 Boîte à outils', tone: 'teal' as const }] : []),
          { label: '📚 Fiches Mémo', tone: 'indigo' },
        ],
        speechText: `Tes outils malins. ${step2Points.join(' ')}`,
      },
      {
        id: 'c3-step-3',
        badge: 'Étape 3',
        title: 'Comprendre tout de suite',
        summary: 'Une erreur est une occasion immédiate de fixer la bonne méthode.',
        points: [
          'Après une erreur, Kitsune affiche la règle claire et l’astuce clé.',
          'Un mini-test rapide te permet de vérifier que tu as bien compris avant de continuer.',
        ],
        visualIcon: 'refresh',
        uiPills: [
          { label: '📖 Règle + Astuce', tone: 'indigo' },
          { label: '⚡ Mini-test immédiat', tone: 'emerald' },
        ],
        speechText:
          'Comprendre tout de suite. Après une erreur, Kitsune affiche la règle claire et une astuce. Un mini-test rapide te permet de vérifier tout de suite que la méthode est comprise.',
      },
      {
        id: 'c3-step-4',
        badge: 'Étape 4',
        title: 'Badges & Défis Passerelle',
        summary: 'Consolide ta mémoire dans la durée pour monter en niveau.',
        points: [
          'Les notions reviennent aux bons intervalles pour décrocher les badges Bronze 🥉, Argent 🥈 puis Or 🥇.',
          'Quand tu es à l’aise, des Défis Passerelle du niveau supérieur peuvent apparaître (+2 ⭐ bonus, zéro malus).',
        ],
        visualIcon: 'award',
        uiPills: [
          { label: '🥉 🥈 🥇 Maîtrise', tone: 'amber' },
          { label: '🌟 Défi Passerelle (N+1)', tone: 'indigo' },
        ],
        speechText:
          "Badges et Défis Passerelle. Les notions reviennent aux bons intervalles pour décrocher les badges Bronze, Argent puis Or. Quand tu es à l'aise, des Défis Passerelle du niveau supérieur te rapportent des étoiles bonus sans aucun malus.",
      },
      {
        id: 'c3-step-5',
        badge: 'Étape 5',
        title: 'Prêt pour ton entraînement ?',
        summary: 'Choisis ton objectif du jour et observe tes progrès au fil des séances.',
        points: step5Points,
        visualIcon: 'rocket',
        uiPills: [
          { label: '✖️ Dojo des Tables', tone: 'orange' },
          { label: '🎧 Mots de la semaine', tone: 'indigo' },
          ...(screenTimeEnabled ? [{ label: '🖥️ Temps d’écran', tone: 'emerald' as const }] : [{ label: '⭐ Progrès & Étoiles', tone: 'emerald' as const }]),
        ],
        speechText: `Prêt pour ton entraînement ? ${step5Points.join(' ')}`,
      },
    ];
  }

  // =========================================================================
  // 3. COLLÈGE (6ème–3ème) : mature, clair, efficace, orienté méthode
  // =========================================================================
  const is3eme = level === '3EME';

  const collegeStep2Points = [
    'Exercices variés : QCM, géométrie, repères, calculs numériques et saisie directe aux paliers Défi / Expert.',
    ...(is3eme
      ? ['Mode Brevet Blanc complet (40 questions, 6 épreuves officielles) avec relevé de notes /20 et mention DNB.']
      : ['Répétition ciblée par matière pour préparer sereinement les évaluations et consolider tes bases.']),
  ];

  const collegeStep5Points = [
    'Tes badges Bronze 🥉, Argent 🥈 et Or 🥇 reflètent la rétention réelle en mémoire longue (jusqu’à J+21).',
    ...(screenTimeEnabled
      ? ["Les jours d'écran, seule ta première série quotidienne compte pour le contrat écran ; tout entraînement supplémentaire est libre et sans malus."]
      : ['Ton bilan valorise tes progrès relatifs séance après séance, tes lacunes débloquées et ta régularité.']),
  ];

  return [
    {
      id: 'col-step-1',
      badge: 'Étape 1',
      title: 'Réviser malin plutôt que longtemps',
      summary: '10 minutes régulières ancrent bien mieux les notions qu’une longue révision la veille d’un contrôle.',
      points: [
        'Le moteur sélectionne chaque jour un mélange équilibré aligné sur le programme officiel du collège.',
        'Le rappel actif (se tester plutôt que relire passivement) renforce durablement la mémoire.',
      ],
      visualIcon: 'compass',
      uiPills: [
        { label: '⏱️ 10 min / jour', tone: 'indigo' },
        { label: '🧠 Rappel actif', tone: 'emerald' },
      ],
      speechText:
        "Réviser malin plutôt que longtemps. 10 minutes régulières ancrent bien mieux les notions qu'une longue révision la veille d'un contrôle. Le rappel actif renforce durablement la mémoire.",
    },
    {
      id: 'col-step-2',
      badge: 'Étape 2',
      title: 'Entraînement actif & Paliers',
      summary: 'Des formats conçus pour appliquer la méthode plutôt que deviner au hasard.',
      points: collegeStep2Points,
      visualIcon: 'target',
      uiPills: [
        { label: '🎯 Saisie directe (Défi / Expert)', tone: 'indigo' },
        ...(is3eme
          ? [{ label: '📝 Brevet Blanc (40 q)', tone: 'amber' as const }]
          : [{ label: '📚 Révisions par matière', tone: 'slate' as const }]),
      ],
      speechText: `Entraînement actif et paliers. ${collegeStep2Points.join(' ')}`,
    },
    {
      id: 'col-step-3',
      badge: 'Étape 3',
      title: 'Transformer chaque erreur en point fort',
      summary: 'Chaque erreur déclenche immédiatement une remédiation ciblée et planifiée.',
      points: [
        'Accès direct à la règle, aux Fiches Méthode et à une mini-vérification immédiate.',
        'La notion revient ensuite à intervalles optimaux (J+1, J+3, J+7, J+21) avec de nouvelles variantes.',
      ],
      visualIcon: 'book',
      uiPills: [
        { label: '📖 Fiches Méthode', tone: 'indigo' },
        { label: '🔁 Leitner J+1 → J+21', tone: 'teal' },
      ],
      speechText:
        'Transformer chaque erreur en point fort. Chaque erreur affiche la règle, une Fiche Méthode et une mini-vérification immédiate. La notion revient ensuite à J+1, J+3, J+7 puis J+21 avec de nouvelles variantes.',
    },
    {
      id: 'col-step-4',
      badge: 'Étape 4',
      title: "Zéro stress, maximum d'autonomie",
      summary: 'Tu gardes le contrôle sur ton rythme et tes outils de résolution.',
      points: [
        'Un coup de pouce 💡 est disponible avant de répondre pour débloquer un raisonnement sans sanction punitive.',
        'Quand une matière est maîtrisée, des Défis Passerelle (N+1) te proposent d’aller plus loin.',
      ],
      visualIcon: 'shield',
      uiPills: [
        { label: '💡 Coup de pouce', tone: 'amber' },
        { label: '🌟 Défis Passerelle', tone: 'indigo' },
      ],
      speechText:
        "Zéro stress, maximum d'autonomie. Un coup de pouce est disponible avant de répondre sans sanction punitive, et des Défis Passerelle te permettent d'aller plus loin quand tu maîtrises une matière.",
    },
    {
      id: 'col-step-5',
      badge: 'Étape 5',
      title: 'Suis ta montée en niveau',
      summary: 'Mesure ta progression réelle sur la durée.',
      points: collegeStep5Points,
      visualIcon: 'award',
      uiPills: [
        { label: '🥉 🥈 🥇 Badges mémoire longue', tone: 'amber' },
        ...(screenTimeEnabled
          ? [{ label: '🖥️ Contrat écran protégé', tone: 'emerald' as const }]
          : [{ label: '📈 Progrès relatifs', tone: 'emerald' as const }]),
      ],
      speechText: `Suis ta montée en niveau. ${collegeStep5Points.join(' ')}`,
    },
  ];
}

// =========================================================================
// DIDACTICIEL PARENTS — 5 ÉTAPES RASSURANTES, PÉDAGOGIQUES & ORIENTÉES RÉSULTATS
// =========================================================================
export const PARENT_TUTORIAL_HEADER = {
  title: "Bienvenue dans l'Espace Parents",
  subtitle: 'Comprendre la méthode et piloter sereinement les progrès',
  finishLabel: "Accéder à l'Espace Parents",
};

export const PARENT_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'parent-step-1',
    badge: 'Étape 1',
    title: 'Une pédagogie fondée sur la régularité et la science',
    summary:
      'Kitsune Académie privilégie des séances courtes (10 min/jour), tenables dans la durée et alignées sur les attendus officiels.',
    points: [
      'Programmes officiels Éduscol / Bulletin Officiel (BO) couverts du CE1 à la 3ème (105 attendus officiels).',
      'Répétition espacée Leitner calendaire (J+1, J+3, J+7, J+21) pour ancrer durablement en mémoire longue plutôt que réviser par cœur.',
    ],
    visualIcon: 'brain',
    uiPills: [
      { label: 'Éduscol / BO · CE1 → 3ème', tone: 'indigo' },
      { label: 'Leitner J+1 / J+3 / J+7 / J+21', tone: 'teal' },
    ],
    speechText: '',
  },
  {
    id: 'parent-step-2',
    badge: 'Étape 2',
    title: 'Un outil pensé pour chaque enfant (Inclusion Dys & Différenciation)',
    summary:
      'Chaque profil dispose d’aménagements dédiés pour sécuriser les élèves fragiles et stimuler les plus à l’aise.',
    points: [
      '5 présets en 1 clic : Standard, Dyslexie, Dysorthographie, Dyscalculie et Attention / Sérénité.',
      'Anti-décrochage intégré (micro-pause, questions de remise en confiance) et paliers Défi / Expert + Passerelles N+1 pour éviter l’ennui.',
    ],
    visualIcon: 'sliders',
    uiPills: [
      { label: '5 présets Dys en 1 clic', tone: 'indigo' },
      { label: 'Paliers Défi / Expert', tone: 'amber' },
      { label: 'Passerelles N+1', tone: 'emerald' },
    ],
    speechText: '',
  },
  {
    id: 'parent-step-3',
    badge: 'Étape 3',
    title: 'Suivre et agir sans être enseignant',
    summary:
      'Les statistiques distinguent l’erreur passagère de la vraie fragilité et vous proposent directement quoi travailler.',
    points: [
      'Distinction claire entre « À surveiller » et « Lacune confirmée » dans le suivi par compétence.',
      'Plan d’action de la semaine généré automatiquement, avec lancement en 1 clic d’une mini-séance ciblée sur la compétence exacte.',
    ],
    visualIcon: 'clipboard',
    uiPills: [
      { label: 'À surveiller vs Lacune confirmée', tone: 'amber' },
      { label: 'Plan d’action · 1 clic', tone: 'indigo' },
    ],
    speechText: '',
  },
  {
    id: 'parent-step-4',
    badge: 'Étape 4',
    title: 'La motivation positive avant tout',
    summary:
      'La progression scolaire reste le moteur principal grâce aux progrès relatifs, aux micro-victoires et aux badges.',
    points: [
      'Le contrat Temps d’écran est 100 % optionnel et activable indépendamment pour chaque enfant.',
      'Même lorsqu’il est actif, seule la 1re série officielle du jour module le temps : l’entraînement volontaire n’est jamais pénalisé.',
    ],
    visualIcon: 'heart',
    uiPills: [
      { label: 'Optionnel par enfant', tone: 'emerald' },
      { label: 'Entraînement volontaire protégé', tone: 'indigo' },
    ],
    speechText: '',
  },
  {
    id: 'parent-step-5',
    badge: 'Étape 5',
    title: 'Multi-profils & Sérénité numérique',
    summary:
      'Un espace familial privé, sans compte en ligne ni distraction commerciale.',
    points: [
      'Fonctionnement 100 % local sur votre ordinateur : aucun compte cloud, aucune publicité, aucune collecte de données.',
      'Profils enfants cloisonnés, sauvegarde disque automatique (kitsune_state.json) et accès possible depuis les tablettes du Wi-Fi domestique.',
    ],
    visualIcon: 'harddrive',
    uiPills: [
      { label: '100 % local · Zéro pub', tone: 'emerald' },
      { label: 'Sauvegarde auto + Tablettes Wi-Fi', tone: 'slate' },
    ],
    speechText: '',
  },
];

// =========================================================================
// SECTION « À PROPOS » — 4 ONGLETS PRÉCIS & DOCUMENTÉS
// =========================================================================
export type AboutTabId = 'philosophy' | 'how_it_works' | 'references' | 'privacy_project';

export interface AboutTabMeta {
  id: AboutTabId;
  label: string;
  shortLabel: string;
}

export const ABOUT_TABS: AboutTabMeta[] = [
  { id: 'philosophy', label: 'Utilité & Philosophie', shortLabel: 'Philosophie' },
  { id: 'how_it_works', label: 'Comment ça fonctionne', shortLabel: 'Fonctionnement' },
  { id: 'references', label: 'Références & Pédagogie', shortLabel: 'Références' },
  { id: 'privacy_project', label: 'Données, Sécurité & Projet', shortLabel: 'Données & Projet' },
];

export const ABOUT_PHILOSOPHY_CARDS = [
  {
    title: 'Rituel quotidien de 10 minutes',
    description:
      'Installer une habitude courte, régulière et tenable toute l’année scolaire, bien plus efficace que les révisions intensives ponctuelles.',
    badge: 'Régularité',
  },
  {
    title: 'Détection & remédiation en temps réel',
    description:
      'Repérer immédiatement les notions fragiles, afficher la règle au moment de l’erreur et planifier leur retour jusqu’à maîtrise réelle.',
    badge: 'Remédiation',
  },
  {
    title: 'Inclusion de chaque profil',
    description:
      'Accompagner aussi bien un élève en difficulté ou présentant un trouble Dys qu’un élève à l’aise grâce aux aménagements et aux défis gradués.',
    badge: 'Différenciation',
  },
  {
    title: 'Valorisation de l’effort & des progrès relatifs',
    description:
      'Mettre en avant la progression par rapport à ses propres séances précédentes, les lacunes débloquées et la persévérance plutôt que la sanction.',
    badge: 'Motivation positive',
  },
];

export const ABOUT_WORKFLOW_STEPS = [
  {
    step: '1',
    title: 'Évaluation quotidienne',
    detail:
      'Série équilibrée (8 à 20 questions selon le niveau et les réglages) mêlant révisions dues, notions du programme et nouveaux exercices.',
    tag: 'Série adaptative',
  },
  {
    step: '2',
    title: 'Étayage avant l’échec',
    detail:
      'Coup de pouce contextuel (astuce / élimination d’un distracteur) et Boîte à outils maths (Pythagore, droite numérique, C/D/U) sans malus.',
    tag: 'Scaffolding',
  },
  {
    step: '3',
    title: 'Remédiation active',
    detail:
      'Explication structurée, lien vers la Fiche Mémo / Méthode correspondante et mini-test immédiat pour ancrer la procédure.',
    tag: 'Fiches + Mini-test',
  },
  {
    step: '4',
    title: 'Consolidation mémoire longue',
    detail:
      'Boîtes Leitner calendaires (J+1, J+3, J+7, J+21) avec variantes isomorphes pour vérifier la méthode et non la mémorisation de la réponse.',
    tag: 'Leitner J+1 → J+21',
  },
  {
    step: '5',
    title: 'Pilotage parent sans jargon',
    detail:
      'Suivi par compétence (« À surveiller » vs « Lacune confirmée »), Plan d’action de la semaine et lancement en 1 clic d’une séance ciblée.',
    tag: 'Espace Parents',
  },
];

export const ABOUT_REFERENCES_CARDS = [
  {
    category: 'Programmes scolaires',
    title: 'Éduscol & Bulletin Officiel (BO)',
    description:
      'Couverture structurée des Cycles 2, 3 et 4 (8 niveaux du CE1 à la 3ème, 105 attendus officiels) et préparation dédiée au Diplôme National du Brevet (DNB / Brevet Blanc).',
    tags: ['Cycles 2, 3 & 4', 'CE1 → 3ème', 'DNB / Brevet'],
  },
  {
    category: 'Orthographe & Langues',
    title: 'Échelle Dubois-Buyse & Cadre CECRL',
    description:
      'Sélections lexicales calibrées pour les dictées et mots de la semaine (échelle Dubois-Buyse) et progression en langues vivantes alignée sur le CECRL (Anglais LV1, Espagnol LV2).',
    tags: ['Dubois-Buyse', 'CECRL Pré-A1 → B1'],
  },
  {
    category: 'Génération dynamique',
    title: 'Générateurs procéduraux inspirés de MathALÉA',
    description:
      'En complément de la banque statique, des générateurs procéduraux produisent des variantes à données renouvelées afin de travailler les méthodes plutôt que le par-cœur.',
    tags: ['Variantes isomorphes', 'Paliers Standard / Défi / Expert'],
  },
  {
    category: 'Sciences cognitives & Neuro-inclusion',
    title: 'Rappel actif, Leitner & Conception universelle',
    description:
      'Mise en œuvre de l’effet de test (Testing Effect), de la répétition espacée (Leitner), de l’étayage progressif (scaffolding), de la police Lexend, d’un fond crème apaisé et de 5 présets Dys.',
    tags: ['Testing Effect', 'Police Lexend', '5 présets Dys'],
  },
];

export const ABOUT_PRIVACY_ITEMS = [
  {
    title: '100 % local, zéro cloud',
    description:
      'L’application tourne intégralement sur votre ordinateur : aucun serveur distant, aucun compte à créer, aucune publicité et zéro collecte de données.',
  },
  {
    title: 'Multi-profils cloisonnés',
    description:
      'Chaque enfant dispose de son propre espace isolé (niveau, révisions, statistiques, aménagements Dys, mots de la semaine et contrat écran).',
  },
  {
    title: 'Sauvegarde disque & Export JSON',
    description:
      'Synchronisation automatique sur disque (kitsune_state.json via le lanceur local) complétée par un export / import JSON manuel depuis l’Espace Parents.',
  },
  {
    title: 'Partage Wi-Fi domestique',
    description:
      'Accessible sur le réseau local de la maison depuis une tablette ou un autre poste, sans exposer les données sur Internet.',
  },
];
