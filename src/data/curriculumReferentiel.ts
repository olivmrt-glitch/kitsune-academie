import {
  CurriculumCycle,
  Level,
  Question,
  QuestionCategory,
  isCollegeLevel,
} from '../types';

export interface LevelCurriculumMeta {
  level: Level;
  label: string;
  shortBadge: string;
  fullTitle: string;
  division: 'primary' | 'college';
  cycle: CurriculumCycle;
  cycleLabel: string;
  boReference: string;
  cecrlTarget: string;
  maxIntegerAuditHint: number;
  activeCategories: QuestionCategory[];
  /** Répartition sur 20 questions pour l'exercice quotidien au Collège */
  collegeDailyQuotas?: Partial<Record<QuestionCategory, number>>;
}

export interface CurriculumCompetence {
  code: string;
  level: Level;
  cycle: CurriculumCycle;
  category: QuestionCategory;
  domain: string;
  officialAttendu: string;
  sourceRef: string;
  externalCode?: string;
}

const PRIMARY_ACTIVE_CATEGORIES: QuestionCategory[] = [
  'conjugaison_present_etre_avoir',
  'conjugaison_present_general',
  'conjugaison_imparfait',
  'grammaire_ordre_phrase',
  'grammaire_sujet_verbe_complement',
  'lexique_synonymes',
  'orthographe_accords',
  'orthographe_dictee',
  'orthographe_dictee_phrases',
  'maths_multiplication',
  'maths_calcul_mental',
  'maths_grandeurs_mesures',
  'maths_heure',
  'maths_geometrie',
  'histoire_frise',
  'geographie_europe',
  'savoirs_generaux',
  'anglais_initiation',
];

const COLLEGE_6EME_CATEGORIES: QuestionCategory[] = [
  'brevet_francais',
  'brevet_maths',
  'brevet_histoire_geo_emc',
  'brevet_sciences',
  'brevet_anglais',
];

const COLLEGE_CYCLE4_CATEGORIES: QuestionCategory[] = [
  'brevet_francais',
  'brevet_maths',
  'brevet_histoire_geo_emc',
  'brevet_sciences',
  'brevet_anglais',
  'brevet_espagnol',
];

export const LEVEL_CURRICULUM_META: Record<Level, LevelCurriculumMeta> = {
  CE1: {
    level: 'CE1',
    label: 'CE1',
    shortBadge: 'CE1',
    fullTitle: 'Classe de CE1 — Apprentissages fondamentaux (Cycle 2)',
    division: 'primary',
    cycle: 'CYCLE_2',
    cycleLabel: 'Cycle 2 • Apprentissages fondamentaux',
    boReference: 'BO Éducation nationale & Attendus de fin de CE1 (Éduscol)',
    cecrlTarget: 'Pré-A1',
    maxIntegerAuditHint: 1000,
    activeCategories: PRIMARY_ACTIVE_CATEGORIES,
  },
  CE2: {
    level: 'CE2',
    label: 'CE2',
    shortBadge: 'CE2',
    fullTitle: 'Classe de CE2 — Fin du Cycle 2 (Attendus Éduscol)',
    division: 'primary',
    cycle: 'CYCLE_2',
    cycleLabel: 'Cycle 2 • Fin de cycle',
    boReference: 'BO Éducation nationale & Attendus de fin de CE2 (Éduscol)',
    cecrlTarget: 'A1 (initiation)',
    maxIntegerAuditHint: 10000,
    activeCategories: PRIMARY_ACTIVE_CATEGORIES,
  },
  CM1: {
    level: 'CM1',
    label: 'CM1',
    shortBadge: 'CM1',
    fullTitle: 'Classe de CM1 — Consolidation (Cycle 3)',
    division: 'primary',
    cycle: 'CYCLE_3',
    cycleLabel: 'Cycle 3 • Consolidation',
    boReference: 'BO Éducation nationale & Attendus de fin de CM1 (Éduscol)',
    cecrlTarget: 'A1',
    maxIntegerAuditHint: 1000000,
    activeCategories: PRIMARY_ACTIVE_CATEGORIES,
  },
  CM2: {
    level: 'CM2',
    label: 'CM2',
    shortBadge: 'CM2',
    fullTitle: 'Classe de CM2 — Préparation à l’entrée au Collège (Cycle 3)',
    division: 'primary',
    cycle: 'CYCLE_3',
    cycleLabel: 'Cycle 3 • Consolidation',
    boReference: 'BO Éducation nationale & Attendus de fin de CM2 (Éduscol)',
    cecrlTarget: 'A1 consolidé',
    maxIntegerAuditHint: 1000000000,
    activeCategories: PRIMARY_ACTIVE_CATEGORIES,
  },
  '6EME': {
    level: '6EME',
    label: '6ème',
    shortBadge: '6ème',
    fullTitle: 'Classe de 6ème — Fin du Cycle 3 (Entrée au Collège)',
    division: 'college',
    cycle: 'CYCLE_3',
    cycleLabel: 'Cycle 3 • Fin de cycle (Collège)',
    boReference: 'Attendus de fin de 6ème Éduscol • MathALÉA 6e • CECRL A1+',
    cecrlTarget: 'A1 → A1+',
    maxIntegerAuditHint: 1000000000000,
    activeCategories: COLLEGE_6EME_CATEGORIES,
    collegeDailyQuotas: {
      brevet_francais: 6,
      brevet_maths: 5,
      brevet_histoire_geo_emc: 4,
      brevet_sciences: 3,
      brevet_anglais: 2,
    },
  },
  '5EME': {
    level: '5EME',
    label: '5ème',
    shortBadge: '5ème',
    fullTitle: 'Classe de 5ème — Début du Cycle 4 (Approfondissements & LV2)',
    division: 'college',
    cycle: 'CYCLE_4',
    cycleLabel: 'Cycle 4 • Approfondissements',
    boReference: 'Attendus de fin de 5ème Éduscol • MathALÉA 5e • CECRL A1+/A2',
    cecrlTarget: 'LV1 A1+/A2 • LV2 A1',
    maxIntegerAuditHint: 1000000000000,
    activeCategories: COLLEGE_CYCLE4_CATEGORIES,
    collegeDailyQuotas: {
      brevet_francais: 5,
      brevet_maths: 5,
      brevet_histoire_geo_emc: 4,
      brevet_sciences: 2,
      brevet_anglais: 2,
      brevet_espagnol: 2,
    },
  },
  '4EME': {
    level: '4EME',
    label: '4ème',
    shortBadge: '4ème',
    fullTitle: 'Classe de 4ème — Cycle 4 (Vers l’année du Brevet)',
    division: 'college',
    cycle: 'CYCLE_4',
    cycleLabel: 'Cycle 4 • Approfondissements',
    boReference: 'Attendus de fin de 4ème Éduscol • MathALÉA 4e • CECRL A2',
    cecrlTarget: 'LV1 A2 • LV2 A1+/A2',
    maxIntegerAuditHint: 1000000000000,
    activeCategories: COLLEGE_CYCLE4_CATEGORIES,
    collegeDailyQuotas: {
      brevet_francais: 5,
      brevet_maths: 5,
      brevet_histoire_geo_emc: 4,
      brevet_sciences: 2,
      brevet_anglais: 2,
      brevet_espagnol: 2,
    },
  },
  '3EME': {
    level: '3EME',
    label: '3ème',
    shortBadge: '3ème • DNB',
    fullTitle: 'Classe de 3ème — Préparation au Diplôme National du Brevet (DNB)',
    division: 'college',
    cycle: 'CYCLE_4',
    cycleLabel: 'Cycle 4 • Fin de cycle & Brevet (DNB)',
    boReference: 'Attendus fin de 3ème Éduscol • Annales DNB • MathALÉA 3e • CECRL A2/B1',
    cecrlTarget: 'LV1 A2/B1 • LV2 A2',
    maxIntegerAuditHint: 1000000000000,
    activeCategories: COLLEGE_CYCLE4_CATEGORIES,
    collegeDailyQuotas: {
      brevet_francais: 6,
      brevet_maths: 4,
      brevet_histoire_geo_emc: 4,
      brevet_sciences: 2,
      brevet_anglais: 2,
      brevet_espagnol: 2,
    },
  },
};

/**
 * Libellés dynamiques adaptés au niveau (notamment pour distinguer 6ème, 5ème, 4ème et 3ème DNB)
 */
export function getCategoryDisplayForLevel(
  category: QuestionCategory,
  level: Level
): { label: string; subject: string; icon: string } {
  if (isCollegeLevel(level) && level !== '3EME') {
    const tag = LEVEL_CURRICULUM_META[level].label;
    switch (category) {
      case 'brevet_maths':
        return {
          subject: `Mathématiques • ${tag}`,
          label:
            level === '6EME'
              ? 'Décimaux, Fractions, Proportionnalité, Angles & Aires'
              : level === '5EME'
              ? 'Relatifs, Fractions, Calcul littéral, Triangles & Probas'
              : 'Relatifs, Puissances, Équations, Pythagore & Vitesses',
          icon: '📐',
        };
      case 'brevet_francais':
        return {
          subject: `Français • ${tag}`,
          label:
            level === '6EME'
              ? 'Grammaire, Conjugaison, Orthographe & Récits fondateurs'
              : level === '5EME'
              ? 'Valeurs des temps, Accords, Subordonnées & Textes médiévaux/comédie'
              : 'Subordonnées, Voix passive, Discours rapporté, Réalisme & Médias',
          icon: '🖋️',
        };
      case 'brevet_histoire_geo_emc':
        return {
          subject: `Histoire-Géo & EMC • ${tag}`,
          label:
            level === '6EME'
              ? 'Préhistoire, Antiquité (Orient, Grèce, Rome) & Habiter le monde'
              : level === '5EME'
              ? 'Moyen Âge, Renaissance, Démographie, Ressources & Égalité'
              : 'XVIIIe Lumières, Révolution, XIXe industriel, Mondialisation & Justice',
          icon: '⚖️',
        };
      case 'brevet_sciences':
        return {
          subject: level === '6EME' ? `Sciences & Technologie • ${tag}` : `Sciences (PC, SVT, Techno) • ${tag}`,
          label:
            level === '6EME'
              ? 'Matière, Énergie, Vivant/Cellule, Écosystèmes & Objets techniques'
              : level === '5EME'
              ? 'États de la matière, Circuits électriques, Corps humain & Géologie'
              : 'Atomes & ions, Loi d’Ohm, Système nerveux, Séismes/Volcans & Capteurs',
          icon: '🔬',
        };
      case 'brevet_anglais':
        return {
          subject: `Anglais LV1 • ${tag}`,
          label:
            level === '6EME'
              ? 'Grammaire A1/A1+, Quotidien, Famille & Monde anglophone'
              : level === '5EME'
              ? 'Présent/Prétérit A1+/A2, Voyages, École & Culture britannique/US'
              : 'Temps du passé & Present Perfect A2, Modaux, Médias & Monde anglophone',
          icon: '🇬🇧',
        };
      case 'brevet_espagnol':
        return {
          subject: `Espagnol LV2 • ${tag}`,
          label:
            level === '5EME'
              ? 'Initiation A1 : Se présenter, Présent, Ser/Estar, Gustar & Quotidien'
              : 'Consolidation A1+/A2 : Temps du passé, Por/Para, Futur & Monde hispanique',
          icon: '🇪🇸',
        };
      default:
        break;
    }
  }

  const defaults: Record<QuestionCategory, { label: string; subject: string; icon: string }> = {
    conjugaison_present_etre_avoir: { label: 'Être & Avoir au Présent', subject: 'Français', icon: '📖' },
    conjugaison_present_general: { label: "Présent de l'indicatif & Temps du programme", subject: 'Français', icon: '✍️' },
    conjugaison_imparfait: { label: "Imparfait de l'indicatif", subject: 'Français', icon: '⏳' },
    grammaire_ordre_phrase: { label: 'Remise en ordre de phrases', subject: 'Français', icon: '🧩' },
    grammaire_sujet_verbe_complement: { label: 'Sujet / Verbe / Complément', subject: 'Français', icon: '🎯' },
    lexique_synonymes: { label: 'Synonymes & Vocabulaire', subject: 'Français', icon: '📚' },
    orthographe_accords: { label: 'Orthographe & Accords', subject: 'Orthographe', icon: '✏️' },
    orthographe_dictee: { label: 'Dictée de Mots (Dubois-Buyse)', subject: 'Orthographe', icon: '🎧' },
    orthographe_dictee_phrases: { label: 'Dictée de Phrases (Dubois-Buyse)', subject: 'Orthographe', icon: '📝' },
    maths_multiplication: { label: 'Tables de multiplication (1 à 10)', subject: 'Mathématiques', icon: '✖️' },
    maths_calcul_mental: { label: 'Calcul mental & Numération', subject: 'Mathématiques', icon: '🧠' },
    maths_grandeurs_mesures: { label: 'Grandeurs, Mesures, Monnaie & Périmètres/Aires', subject: 'Mathématiques', icon: '📏' },
    maths_heure: { label: "Lecture de l'heure & Horloge", subject: 'Mathématiques', icon: '⏰' },
    maths_geometrie: { label: 'Géométrie & Figures SVG', subject: 'Mathématiques', icon: '📐' },
    histoire_frise: { label: 'Frise chronologique & Histoire', subject: 'Histoire', icon: '🏰' },
    geographie_europe: { label: "Pays & Capitales d'Europe", subject: 'Géographie', icon: '🗺️' },
    savoirs_generaux: { label: 'Savoirs Généraux & Culture', subject: 'Culture & Vie pratique', icon: '🌍' },
    anglais_initiation: { label: 'Anglais (Vocabulaire & Phrases)', subject: 'Anglais', icon: '🇬🇧' },
    brevet_maths: {
      label: 'Calculs, Fonctions, Géométrie, Probas & Algo',
      subject: 'Mathématiques • DNB',
      icon: '📐',
    },
    brevet_francais: {
      label: 'Grammaire, Conjugaison, Réécriture & Style',
      subject: 'Français • DNB',
      icon: '🖋️',
    },
    brevet_histoire_geo_emc: {
      label: 'XXe siècle, Territoires France/UE & Citoyenneté',
      subject: 'Histoire-Géo & EMC • DNB',
      icon: '⚖️',
    },
    brevet_sciences: {
      label: 'Physique-Chimie, SVT & Technologie',
      subject: 'Sciences • DNB',
      icon: '🔬',
    },
    brevet_anglais: {
      label: 'Grammaire A2/B1, Monde anglophone & Compréhension',
      subject: 'Anglais LV1 • DNB',
      icon: '🇬🇧',
    },
    brevet_espagnol: {
      label: 'Conjugaison, Grammaire A2 & Monde hispanophone',
      subject: 'Espagnol LV2 • DNB',
      icon: '🇪🇸',
    },
  };

  return defaults[category];
}

/**
 * Génération structurée du catalogue officiel des attendus Éduscol / BO / CECRL / MathALÉA / Dubois-Buyse
 * couvrant les 8 niveaux scolaires du CE1 à la 3ème.
 */
function buildCurriculumCompetences(): CurriculumCompetence[] {
  const list: CurriculumCompetence[] = [];

  const primarySpecs: Array<{
    level: 'CE1' | 'CE2' | 'CM1' | 'CM2';
    cycle: CurriculumCycle;
    numRange: string;
    duboisRange: string;
    cecrl: string;
  }> = [
    { level: 'CE1', cycle: 'CYCLE_2', numRange: 'nombres jusqu’à 1 000', duboisRange: 'Échelons 8 à 11', cecrl: 'Pré-A1' },
    { level: 'CE2', cycle: 'CYCLE_2', numRange: 'nombres jusqu’à 10 000', duboisRange: 'Échelons 12 à 15', cecrl: 'A1' },
    { level: 'CM1', cycle: 'CYCLE_3', numRange: 'grands nombres, fractions simples et décimaux', duboisRange: 'Échelons 16 à 19', cecrl: 'A1' },
    { level: 'CM2', cycle: 'CYCLE_3', numRange: 'milliards, fractions et nombres décimaux', duboisRange: 'Échelons 20 à 23', cecrl: 'A1+' },
  ];

  for (const p of primarySpecs) {
    const cycTag = p.cycle === 'CYCLE_2' ? 'C2' : 'C3';
    const srcEduscol = `Attendus de fin de ${p.level} (Éduscol / BO ${p.cycle === 'CYCLE_2' ? 'Cycle 2' : 'Cycle 3'})`;

    list.push(
      {
        code: `${cycTag}-${p.level}-FR-ETRAV`,
        level: p.level,
        cycle: p.cycle,
        category: 'conjugaison_present_etre_avoir',
        domain: 'Français • Conjugaison',
        officialAttendu: `Mémoriser et conjuguer être et avoir au présent de l’indicatif (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'BO Étude de la langue',
      },
      {
        code: `${cycTag}-${p.level}-FR-CONJ`,
        level: p.level,
        cycle: p.cycle,
        category: 'conjugaison_present_general',
        domain: 'Français • Conjugaison',
        officialAttendu: `Conjuguer les verbes fréquents aux temps du programme de ${p.level} (présent, futur, temps composés).`,
        sourceRef: srcEduscol,
        externalCode: 'BO Conjugaison',
      },
      {
        code: `${cycTag}-${p.level}-FR-IMP`,
        level: p.level,
        cycle: p.cycle,
        category: 'conjugaison_imparfait',
        domain: 'Français • Conjugaison',
        officialAttendu: `Maîtriser les régularités des terminaisons de l’imparfait de l’indicatif (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'BO Conjugaison Imparfait',
      },
      {
        code: `${cycTag}-${p.level}-FR-SYNT`,
        level: p.level,
        cycle: p.cycle,
        category: 'grammaire_ordre_phrase',
        domain: 'Français • Grammaire',
        officialAttendu: `Construire une phrase grammaticalement correcte et ponctuée (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'BO Syntaxe',
      },
      {
        code: `${cycTag}-${p.level}-FR-SVC`,
        level: p.level,
        cycle: p.cycle,
        category: 'grammaire_sujet_verbe_complement',
        domain: 'Français • Grammaire',
        officialAttendu: `Identifier le sujet, le verbe et les compléments dans la phrase (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'BO Fonctions grammaticales',
      },
      {
        code: `${cycTag}-${p.level}-FR-LEX`,
        level: p.level,
        cycle: p.cycle,
        category: 'lexique_synonymes',
        domain: 'Français • Lexique',
        officialAttendu: `Enrichir le lexique : synonymes, antonymes, familles de mots et registres (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'BO Lexique',
      },
      {
        code: `${cycTag}-${p.level}-FR-ORTH`,
        level: p.level,
        cycle: p.cycle,
        category: 'orthographe_accords',
        domain: 'Français • Orthographe grammaticale & lexicale',
        officialAttendu: `Raisonner sur les accords dans le GN, l’accord sujet-verbe, les homophones et mots invariables (${p.level}).`,
        sourceRef: `${srcEduscol} • Liste fréquence Éduscol`,
        externalCode: 'BO Orthographe',
      },
      {
        code: `${cycTag}-${p.level}-FR-DICM`,
        level: p.level,
        cycle: p.cycle,
        category: 'orthographe_dictee',
        domain: 'Français • Dictée lexicale',
        officialAttendu: `Orthographier sous la dictée le vocabulaire orthographique de base (${p.level}).`,
        sourceRef: `Échelle Dubois-Buyse (${p.duboisRange}) & Liste Éduscol`,
        externalCode: `Dubois-Buyse ${p.duboisRange}`,
      },
      {
        code: `${cycTag}-${p.level}-FR-DICP`,
        level: p.level,
        cycle: p.cycle,
        category: 'orthographe_dictee_phrases',
        domain: 'Français • Dictée négociée de phrases',
        officialAttendu: `Mobiliser les chaînes d’accords lors d’une dictée de phrase complète (${p.level}).`,
        sourceRef: `Échelle Dubois-Buyse (${p.duboisRange}) & Attendus Éduscol`,
        externalCode: `Dubois-Buyse Phrases ${p.level}`,
      },
      {
        code: `${cycTag}-${p.level}-MA-MULT`,
        level: p.level,
        cycle: p.cycle,
        category: 'maths_multiplication',
        domain: 'Mathématiques • Faits numériques',
        officialAttendu: `Mémoriser et mobiliser les faits numériques multiplicatifs au programme de ${p.level}.`,
        sourceRef: srcEduscol,
        externalCode: 'Automatismes Calcul',
      },
      {
        code: `${cycTag}-${p.level}-MA-CALC`,
        level: p.level,
        cycle: p.cycle,
        category: 'maths_calcul_mental',
        domain: 'Mathématiques • Nombres & Calcul mental',
        officialAttendu: `Calculer mentalement et manipuler les ${p.numRange} (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'Attendus Nombres & Calculs',
      },
      {
        code: `${cycTag}-${p.level}-MA-MES`,
        level: p.level,
        cycle: p.cycle,
        category: 'maths_grandeurs_mesures',
        domain: 'Mathématiques • Grandeurs & Mesures',
        officialAttendu: `Comparer, convertir et résoudre des problèmes sur les longueurs, masses, contenances, monnaie et périmètres/aires (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'Attendus Grandeurs & Mesures',
      },
      {
        code: `${cycTag}-${p.level}-MA-HEUR`,
        level: p.level,
        cycle: p.cycle,
        category: 'maths_heure',
        domain: 'Mathématiques • Repérage temporel & Durées',
        officialAttendu: `Lire l’heure sur un cadran à aiguilles et calculer des durées (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'Attendus Grandeurs Temporelles',
      },
      {
        code: `${cycTag}-${p.level}-MA-GEOM`,
        level: p.level,
        cycle: p.cycle,
        category: 'maths_geometrie',
        domain: 'Mathématiques • Espace & Géométrie',
        officialAttendu: `Reconnaître, nommer et décrire les figures planes, solides et relations géométriques (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'Attendus Espace & Géométrie',
      },
      {
        code: `${cycTag}-${p.level}-HG-HIST`,
        level: p.level,
        cycle: p.cycle,
        category: 'histoire_frise',
        domain: p.cycle === 'CYCLE_2' ? 'Questionner le monde • Le temps' : 'Histoire • Repères chronologiques',
        officialAttendu: `Se repérer sur une frise chronologique et connaître les grandes périodes et repères historiques (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: p.cycle === 'CYCLE_2' ? 'BO Questionner le temps' : 'BO Histoire Cycle 3',
      },
      {
        code: `${cycTag}-${p.level}-HG-GEO`,
        level: p.level,
        cycle: p.cycle,
        category: 'geographie_europe',
        domain: p.cycle === 'CYCLE_2' ? 'Questionner le monde • L’espace' : 'Géographie • France & Europe',
        officialAttendu: `Localiser la France, les pays européens et leurs capitales sur une carte (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'BO Repères géographiques',
      },
      {
        code: `${cycTag}-${p.level}-CULT-GEN`,
        level: p.level,
        cycle: p.cycle,
        category: 'savoirs_generaux',
        domain: 'Sciences, EMC & Culture générale',
        officialAttendu: `Connaître le monde du vivant, de la matière, le calendrier et les règles civiques (${p.level}).`,
        sourceRef: srcEduscol,
        externalCode: 'BO Sciences & EMC',
      },
      {
        code: `${cycTag}-${p.level}-LV-ANG`,
        level: p.level,
        cycle: p.cycle,
        category: 'anglais_initiation',
        domain: `Anglais • Langue vivante (${p.cecrl})`,
        officialAttendu: `Comprendre et utiliser des mots familiers et expressions courantes en anglais (${p.level} • ${p.cecrl}).`,
        sourceRef: `BO Langues vivantes & CECRL (${p.cecrl})`,
        externalCode: `CECRL ${p.cecrl}`,
      }
    );
  }

  // =========================================================================
  // COLLÈGE : 6ÈME (FIN DE CYCLE 3), 5ÈME, 4ÈME, 3ÈME / DNB (CYCLE 4)
  // =========================================================================
  list.push(
    // --- 6ÈME (Fin Cycle 3) ---
    {
      code: 'C3-6E-MA-NUM',
      level: '6EME',
      cycle: 'CYCLE_3',
      category: 'brevet_maths',
      domain: 'Maths 6ème • Entiers, Décimaux & Fractions',
      officialAttendu: 'Utiliser et représenter les grands nombres entiers, des fractions simples et les nombres décimaux ; division euclidienne.',
      sourceRef: 'Attendus de fin de 6ème Éduscol • MathALÉA 6N10-6N30',
      externalCode: 'MathALÉA 6N30',
    },
    {
      code: 'C3-6E-MA-PROP',
      level: '6EME',
      cycle: 'CYCLE_3',
      category: 'brevet_maths',
      domain: 'Maths 6ème • Proportionnalité & Données',
      officialAttendu: 'Reconnaître et résoudre des problèmes de proportionnalité ; appliquer un taux de pourcentage simple.',
      sourceRef: 'Attendus de fin de 6ème Éduscol • MathALÉA 6P10',
      externalCode: 'MathALÉA 6P10',
    },
    {
      code: 'C3-6E-MA-GEOM',
      level: '6EME',
      cycle: 'CYCLE_3',
      category: 'brevet_maths',
      domain: 'Maths 6ème • Géométrie, Angles, Aires & Volumes',
      officialAttendu: 'Mesurer des angles, utiliser la symétrie axiale/médiatrice, calculer périmètres, aires (disque/triangle/rectangle) et volume du pavé droit.',
      sourceRef: 'Attendus de fin de 6ème Éduscol • MathALÉA 6G10-6M30',
      externalCode: 'MathALÉA 6G20',
    },
    {
      code: 'C3-6E-FR-LANG',
      level: '6EME',
      cycle: 'CYCLE_3',
      category: 'brevet_francais',
      domain: 'Français 6ème • Grammaire, Conjugaison & Orthographe',
      officialAttendu: 'Identifier classes et fonctions grammaticales, maîtriser présent, imparfait, passé simple, futur, passé composé et accords.',
      sourceRef: 'Attendus de fin de 6ème Éduscol (Fin Cycle 3)',
      externalCode: 'BO Français 6e Langue',
    },
    {
      code: 'C3-6E-FR-LITT',
      level: '6EME',
      cycle: 'CYCLE_3',
      category: 'brevet_francais',
      domain: 'Français 6ème • Culture littéraire & Figures',
      officialAttendu: 'Comprendre le monstre aux limites de l’humain, récits d’aventures, récits de création et ruses en poésie/théâtre.',
      sourceRef: 'Programme officiel Français 6ème (BO Cycle 3)',
      externalCode: 'BO Français 6e Lecture',
    },
    {
      code: 'C3-6E-HG-ANT',
      level: '6EME',
      cycle: 'CYCLE_3',
      category: 'brevet_histoire_geo_emc',
      domain: 'Histoire-Géo-EMC 6ème • Préhistoire, Antiquité & Habiter',
      officialAttendu: 'Néolithique, premiers États/écritures, cités grecques, Empire romain ; Habiter une métropole, les littoraux et le monde ; Citoyenneté.',
      sourceRef: 'Programme officiel Histoire-Géographie-EMC 6ème (BO)',
      externalCode: 'BO HG-EMC 6e',
    },
    {
      code: 'C3-6E-SC-TECH',
      level: '6EME',
      cycle: 'CYCLE_3',
      category: 'brevet_sciences',
      domain: 'Sciences & Technologie 6ème • Matière, Énergie, Vivant & Objets',
      officialAttendu: 'Décrire les états/mélanges de la matière, formes d’énergie, cellule et unité du vivant, écosystèmes et fonctionnement des objets techniques.',
      sourceRef: 'Attendus Sciences & Technologie fin de Cycle 3 (Éduscol)',
      externalCode: 'BO Sciences 6e',
    },
    {
      code: 'C3-6E-LV-ANG',
      level: '6EME',
      cycle: 'CYCLE_3',
      category: 'brevet_anglais',
      domain: 'Anglais LV1 6ème • Communication A1 → A1+',
      officialAttendu: 'Présent simple et BE+ING, pronoms, impératif, vie quotidienne et repères culturels du monde anglophone (A1 → A1+).',
      sourceRef: 'BO Langues vivantes Cycle 3 & Repères CECRL A1+',
      externalCode: 'CECRL A1+',
    },

    // --- 5ÈME (Début Cycle 4) ---
    {
      code: 'C4-5E-MA-NUM',
      level: '5EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 5ème • Relatifs, Fractions & Priorités',
      officialAttendu: 'Enchaînements d’opérations, addition/soustraction de nombres relatifs, écritures fractionnaires et divisibilité.',
      sourceRef: 'Attendus de fin de 5ème Éduscol • MathALÉA 5N10-5C10',
      externalCode: 'MathALÉA 5R20',
    },
    {
      code: 'C4-5E-MA-LITT',
      level: '5EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 5ème • Calcul littéral, Proportionnalité & Probas',
      officialAttendu: 'Produire et tester une expression littérale ; échelles, pourcentages, ratios et premières probabilités.',
      sourceRef: 'Attendus de fin de 5ème Éduscol • MathALÉA 5L10-5P10',
      externalCode: 'MathALÉA 5L10',
    },
    {
      code: 'C4-5E-MA-GEOM',
      level: '5EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 5ème • Symétrie centrale, Triangles & Parallélogrammes',
      officialAttendu: 'Utiliser la symétrie centrale, l’inégalité triangulaire, la somme des angles d’un triangle (180°), parallélogrammes et volumes (prisme/cylindre).',
      sourceRef: 'Attendus de fin de 5ème Éduscol • MathALÉA 5G20-5G30',
      externalCode: 'MathALÉA 5G30',
    },
    {
      code: 'C4-5E-FR-LANG',
      level: '5EME',
      cycle: 'CYCLE_4',
      category: 'brevet_francais',
      domain: 'Français 5ème • Grammaire, Temps, Modes & Littérature',
      officialAttendu: 'Expansions du nom, valeurs des temps du récit, conditionnel/subjonctif initiation, accords ; Voyage/aventure, héros/chevalerie, comédie.',
      sourceRef: 'Attendus de fin de 5ème Éduscol (Cycle 4)',
      externalCode: 'BO Français 5e',
    },
    {
      code: 'C4-5E-HG-MOD',
      level: '5EME',
      cycle: 'CYCLE_4',
      category: 'brevet_histoire_geo_emc',
      domain: 'Histoire-Géo-EMC 5ème • Moyen Âge, Renaissance & Développement durable',
      officialAttendu: 'Byzance, monde musulman, ordre féodal, Humanisme/Renaissance/Réformes, monarchie absolue ; Démographie, ressources, risques ; Égalité & solidarité.',
      sourceRef: 'Programme officiel Histoire-Géographie-EMC 5ème (BO Cycle 4)',
      externalCode: 'BO HG-EMC 5e',
    },
    {
      code: 'C4-5E-SC-EXP',
      level: '5EME',
      cycle: 'CYCLE_4',
      category: 'brevet_sciences',
      domain: 'Sciences 5ème • Chimie des mélanges, Électricité, Corps humain & Réseaux',
      officialAttendu: 'Changements d’état et masse volumique, circuits série/dérivation, nutrition/respiration/circulation, phénomènes météo et algorithmique.',
      sourceRef: 'Attendus Sciences Cycle 4 — Repères 5ème (Éduscol)',
      externalCode: 'BO Sciences 5e',
    },
    {
      code: 'C4-5E-LV-ANG',
      level: '5EME',
      cycle: 'CYCLE_4',
      category: 'brevet_anglais',
      domain: 'Anglais LV1 5ème • Prétérit, Comparatifs & Culture A1+/A2',
      officialAttendu: 'Exprimer des faits passés (prétérit régulier/irrégulier), comparer, exprimer des goûts/quantités et découvrir le monde anglophone (A1+ → A2).',
      sourceRef: 'BO Langues vivantes Cycle 4 & Repères CECRL A2',
      externalCode: 'CECRL A1+/A2',
    },
    {
      code: 'C4-5E-LV-ESP',
      level: '5EME',
      cycle: 'CYCLE_4',
      category: 'brevet_espagnol',
      domain: 'Espagnol LV2 5ème • Entrée dans la langue (A1)',
      officialAttendu: 'Saluer, se présenter, conjuguer au présent régulier, distinguer ser/estar, utiliser gustar, décrire sa famille et son quotidien (CECRL A1).',
      sourceRef: 'BO Langues vivantes LV2 débutant 5ème & CECRL A1',
      externalCode: 'CECRL LV2 A1',
    },

    // --- 4ÈME (Cycle 4) ---
    {
      code: 'C4-4E-MA-NUM',
      level: '4EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 4ème • Produit de relatifs, Fractions & Puissances',
      officialAttendu: 'Multiplier et diviser des nombres relatifs et des fractions ; manipuler les puissances de 10 et la notation scientifique.',
      sourceRef: 'Attendus de fin de 4ème Éduscol • MathALÉA 4C10-4C30',
      externalCode: 'MathALÉA 4C30',
    },
    {
      code: 'C4-4E-MA-LITT',
      level: '4EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 4ème • Développement, Équations, Vitesses & Stats',
      officialAttendu: 'Développer avec la distributivité simple, résoudre une équation du 1er degré, calculer des vitesses moyennes (v = d/t), moyennes pondérées et probas.',
      sourceRef: 'Attendus de fin de 4ème Éduscol • MathALÉA 4L10-4L20',
      externalCode: 'MathALÉA 4L20',
    },
    {
      code: 'C4-4E-MA-PYTH',
      level: '4EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 4ème • Théorème de Pythagore, Transformations & Solides',
      officialAttendu: 'Appliquer le théorème de Pythagore et sa réciproque, reconnaître translations/rotations, cosinus d’un angle aigu et volumes (pyramide/cône).',
      sourceRef: 'Attendus de fin de 4ème Éduscol • MathALÉA 4G20',
      externalCode: 'MathALÉA 4G20',
    },
    {
      code: 'C4-4E-FR-LANG',
      level: '4EME',
      cycle: 'CYCLE_4',
      category: 'brevet_francais',
      domain: 'Français 4ème • Subordonnées, Voix passive, Réalisme & Médias',
      officialAttendu: 'Analyser les propositions subordonnées, voix active/passive, discours rapporté, figures de style ; Dire l’amour, fantastique/réalisme, presse & médias.',
      sourceRef: 'Attendus de fin de 4ème Éduscol (Cycle 4)',
      externalCode: 'BO Français 4e',
    },
    {
      code: 'C4-4E-HG-XIX',
      level: '4EME',
      cycle: 'CYCLE_4',
      category: 'brevet_histoire_geo_emc',
      domain: 'Histoire-Géo-EMC 4ème • Lumières, Révolution, XIXe & Mondialisation',
      officialAttendu: 'XVIIIe Lumières/traites, Révolution & Empire, Europe industrielle XIXe, colonisation ; Urbanisation, mobilités, mers & océans ; Libertés & Justice.',
      sourceRef: 'Programme officiel Histoire-Géographie-EMC 4ème (BO Cycle 4)',
      externalCode: 'BO HG-EMC 4e',
    },
    {
      code: 'C4-4E-SC-OHM',
      level: '4EME',
      cycle: 'CYCLE_4',
      category: 'brevet_sciences',
      domain: 'Sciences 4ème • Atomes, Loi d’Ohm, Tectonique, Nerveux & Capteurs',
      officialAttendu: 'Atomes/molécules et réactions chimiques, loi d’Ohm (U = R×I), séismes/volcans/tectonique, système nerveux & reproduction, systèmes automatisés.',
      sourceRef: 'Attendus Sciences Cycle 4 — Repères 4ème (Éduscol)',
      externalCode: 'BO Sciences 4e',
    },
    {
      code: 'C4-4E-LV-ANG',
      level: '4EME',
      cycle: 'CYCLE_4',
      category: 'brevet_anglais',
      domain: 'Anglais LV1 4ème • Present Perfect, Modaux & Monde anglophone A2',
      officialAttendu: 'Articuler prétérit simple, prétérit BE+ING et present perfect ; utiliser modaux, comparatifs/superlatifs et repères culturels anglophones (CECRL A2).',
      sourceRef: 'BO Langues vivantes Cycle 4 & Repères CECRL A2',
      externalCode: 'CECRL A2',
    },
    {
      code: 'C4-4E-LV-ESP',
      level: '4EME',
      cycle: 'CYCLE_4',
      category: 'brevet_espagnol',
      domain: 'Espagnol LV2 4ème • Temps du passé, Obligation & Monde hispanique A1+/A2',
      officialAttendu: 'Utiliser passé composé, imparfait et passé simple usuels, obligation (tener que / hay que), por/para et repères hispanophones (A1+ → A2).',
      sourceRef: 'BO Langues vivantes Cycle 4 LV2 & CECRL A1+/A2',
      externalCode: 'CECRL LV2 A1+/A2',
    },

    // --- 3ÈME (Fin Cycle 4 — Préparation au Brevet DNB) ---
    {
      code: 'C4-3E-MA-NUM',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 3ème DNB • Arithmétique, Calcul littéral & Équations',
      officialAttendu: 'Décomposer en facteurs premiers, développer/factoriser (identités remarquables), résoudre équations et équations produit nul.',
      sourceRef: 'Attendus fin de 3ème Éduscol • Annales DNB • MathALÉA 3L10',
      externalCode: 'DNB Maths 3L10',
    },
    {
      code: 'C4-3E-MA-FONC',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 3ème DNB • Fonctions, Statistiques, Probas & Algo',
      officialAttendu: 'Modéliser par des fonctions linéaires/affines, calculer médiane/étendue/moyenne, probabilités à deux épreuves, pourcentages d’évolution et algorithmique.',
      sourceRef: 'Attendus fin de 3ème Éduscol • Annales DNB • MathALÉA 3F20-3S10',
      externalCode: 'DNB Maths 3F20',
    },
    {
      code: 'C4-3E-MA-GEOM',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_maths',
      domain: 'Maths 3ème DNB • Thalès, Pythagore, Trigonométrie & Espace',
      officialAttendu: 'Mobiliser le théorème de Thalès, la trigonométrie (cos, sin, tan), les homothéties et les volumes (sphère, boule, cône, cylindre).',
      sourceRef: 'Attendus fin de 3ème Éduscol • Annales DNB • MathALÉA 3G20-3G30',
      externalCode: 'DNB Maths 3G20',
    },
    {
      code: 'C4-3E-FR-LANG',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_francais',
      domain: 'Français 3ème DNB • Grammaire, Réécriture & Orthographe Brevet',
      officialAttendu: 'Maîtriser l’analyse syntaxique complète (subordonnées), la concordance des temps, les accords du participe passé et la réécriture type Brevet.',
      sourceRef: 'Attendus fin de 3ème Éduscol • Épreuve officielle Français DNB',
      externalCode: 'DNB Français Langue',
    },
    {
      code: 'C4-3E-FR-STYL',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_francais',
      domain: 'Français 3ème DNB • Figures de style & Analyse de textes d’annales',
      officialAttendu: 'Identifier et interpréter les figures de style et procédés littéraires sur des extraits authentiques d’annales du Brevet.',
      sourceRef: 'Annales officielles du DNB & Programme Français 3ème',
      externalCode: 'DNB Français Annales',
    },
    {
      code: 'C4-3E-HG-DNB',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_histoire_geo_emc',
      domain: 'Histoire-Géo-EMC 3ème DNB • XXe siècle, France/UE & République',
      officialAttendu: 'Guerres mondiales, régimes totalitaires, monde depuis 1945, Ve République ; Dynamiques territoriales de la France et de l’UE ; Institutions & Défense.',
      sourceRef: 'Attendus fin de 3ème Éduscol • Épreuve Histoire-Géo-EMC DNB',
      externalCode: 'DNB HG-EMC',
    },
    {
      code: 'C4-3E-SC-DNB',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_sciences',
      domain: 'Sciences 3ème DNB • Physique-Chimie, SVT & Technologie',
      officialAttendu: 'Ions/pH, énergie (E=P×t), mécanique (P=m×g) ; Génétique, immunité, évolution/climat ; Systèmes embarqués, chaînes d’information/énergie et réseaux IP.',
      sourceRef: 'Attendus fin de 3ème Éduscol • Épreuve officielle Sciences DNB',
      externalCode: 'DNB Sciences',
    },
    {
      code: 'C4-3E-LV-ANG',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_anglais',
      domain: 'Anglais LV1 3ème DNB • Maîtrise A2 vers B1',
      officialAttendu: 'Maîtriser les temps, la voix passive, le discours indirect, le conditionnel et la compréhension culturelle anglophone au niveau A2 → B1.',
      sourceRef: 'Attendus fin de Cycle 4 Langues vivantes & CECRL A2/B1',
      externalCode: 'CECRL A2/B1',
    },
    {
      code: 'C4-3E-LV-ESP',
      level: '3EME',
      cycle: 'CYCLE_4',
      category: 'brevet_espagnol',
      domain: 'Espagnol LV2 3ème DNB • Maîtrise niveau A2',
      officialAttendu: 'Mobiliser les temps du passé, le futur, l’impératif, le subjonctif usuel et les repères culturels du monde hispanophone au niveau A2.',
      sourceRef: 'Attendus fin de Cycle 4 LV2 & CECRL A2',
      externalCode: 'CECRL LV2 A2',
    }
  );

  return list;
}

export const CURRICULUM_COMPETENCES: CurriculumCompetence[] = buildCurriculumCompetences();

export const COMPETENCE_BY_CODE: Record<string, CurriculumCompetence> = Object.fromEntries(
  CURRICULUM_COMPETENCES.map((c) => [c.code, c])
);

/**
 * Résout systématiquement la compétence officielle du référentiel associée à n'importe quelle question
 * (qu'elle porte un `competenceCode` explicite ou qu'elle provienne des banques existantes).
 */
export function resolveQuestionCompetence(q: Question): CurriculumCompetence {
  if (q.competenceCode && COMPETENCE_BY_CODE[q.competenceCode]) {
    return COMPETENCE_BY_CODE[q.competenceCode];
  }

  // Résolution fine pour le Collège selon le niveau, la matière et les indices sémantiques
  if (isCollegeLevel(q.level)) {
    const lvlPrefix =
      q.level === '6EME'
        ? 'C3-6E'
        : q.level === '5EME'
        ? 'C4-5E'
        : q.level === '4EME'
        ? 'C4-4E'
        : 'C4-3E';

    if (q.category === 'brevet_maths') {
      const text = `${q.ruleTitle || ''} ${q.prompt}`.toLowerCase();
      if (
        q.geometryPayload ||
        /pythagore|thalès|thales|trigonom|cosinus|sinus|tangente|angle|triangle|symétrie|parallélogramme|homothétie|volume|aire|périmètre|cylindre|cône|sphère|pavé/.test(
          text
        )
      ) {
        const geomCode = q.level === '4EME' ? 'C4-4E-MA-PYTH' : `${lvlPrefix}-MA-GEOM`;
        if (COMPETENCE_BY_CODE[geomCode]) return COMPETENCE_BY_CODE[geomCode];
      }
      if (
        /fonction|image|antécédent|probabilit|statistique|médiane|étendue|moyenne|algorithme|scratch|variable|pourcentage|proportionnalit|échelle|vitesse/.test(
          text
        )
      ) {
        const secondCode =
          q.level === '6EME'
            ? 'C3-6E-MA-PROP'
            : q.level === '5EME'
            ? 'C4-5E-MA-LITT'
            : q.level === '4EME'
            ? 'C4-4E-MA-LITT'
            : 'C4-3E-MA-FONC';
        if (COMPETENCE_BY_CODE[secondCode]) return COMPETENCE_BY_CODE[secondCode];
      }
      if (q.level === '4EME' && /équation|développ|littéral/.test(text)) {
        return COMPETENCE_BY_CODE['C4-4E-MA-LITT'];
      }
      if (q.level === '5EME' && /littéral|expression/.test(text)) {
        return COMPETENCE_BY_CODE['C4-5E-MA-LITT'];
      }
      return COMPETENCE_BY_CODE[`${lvlPrefix}-MA-NUM`];
    }

    if (q.category === 'brevet_francais') {
      const text = `${q.ruleTitle || ''} ${q.prompt}`.toLowerCase();
      if (
        q.level === '3EME' &&
        (q.prompt.startsWith('EXTRAIT D’ANNALE') || /figure de style|métaphore|comparaison|personnification|hyperbole|antithèse|oxymore|anaphore/.test(text))
      ) {
        return COMPETENCE_BY_CODE['C4-3E-FR-STYL'];
      }
      if (q.level === '6EME' && /odyssée|homère|conte|métamorphose|fable|monstre|récit|aventure|figure/.test(text)) {
        return COMPETENCE_BY_CODE['C3-6E-FR-LITT'];
      }
      return COMPETENCE_BY_CODE[`${lvlPrefix}-FR-LANG`];
    }

    if (q.category === 'brevet_histoire_geo_emc') {
      const mapCode: Record<string, string> = {
        '6EME': 'C3-6E-HG-ANT',
        '5EME': 'C4-5E-HG-MOD',
        '4EME': 'C4-4E-HG-XIX',
        '3EME': 'C4-3E-HG-DNB',
      };
      return COMPETENCE_BY_CODE[mapCode[q.level]];
    }

    if (q.category === 'brevet_sciences') {
      const mapCode: Record<string, string> = {
        '6EME': 'C3-6E-SC-TECH',
        '5EME': 'C4-5E-SC-EXP',
        '4EME': 'C4-4E-SC-OHM',
        '3EME': 'C4-3E-SC-DNB',
      };
      return COMPETENCE_BY_CODE[mapCode[q.level]];
    }

    if (q.category === 'brevet_anglais') {
      return COMPETENCE_BY_CODE[`${lvlPrefix}-LV-ANG`];
    }

    if (q.category === 'brevet_espagnol') {
      return COMPETENCE_BY_CODE[`${lvlPrefix}-LV-ESP`] || COMPETENCE_BY_CODE['C4-5E-LV-ESP'];
    }
  }

  // Primaire (CE1 → CM2)
  const match = CURRICULUM_COMPETENCES.find(
    (c) => c.level === q.level && c.category === q.category
  );
  if (match) return match;

  return CURRICULUM_COMPETENCES[0];
}
