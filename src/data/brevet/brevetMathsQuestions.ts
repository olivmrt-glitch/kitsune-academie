import { GeometryPayload, Question } from '../../types';

type RawBrevetMathQcm = [
  prompt: string,
  correct: string,
  w1: string,
  w2: string,
  w3: string,
  ruleTitle: string,
  explanation: string,
  foxTip: string
];

interface RawBrevetMathGeometry {
  prompt: string;
  correct: string;
  wrong: [string, string, string];
  geometryPayload: GeometryPayload;
  ruleTitle: string;
  explanation: string;
  foxTip: string;
  postAnswerMnemonic?: string;
}

interface RawBrevetMathReorder {
  prompt: string;
  scrambled: string[];
  ordered: string[];
  ruleTitle: string;
  explanation: string;
  foxTip: string;
}

// ============================================================================
// 1. NOMBRES ET CALCULS (26 questions : dnb_math_001 -> dnb_math_026)
// ============================================================================
const NOMBRES_ET_CALCULS_QCM: RawBrevetMathQcm[] = [
  [
    'Calculer et donner le résultat sous forme de fraction irréductible : A = 3/4 − (5/6) × (3/10)',
    '1/2',
    '-1/24',
    '7/12',
    '1/4',
    'Priorités opératoires sur les fractions',
    'La multiplication est prioritaire : (5/6) × (3/10) = 15/60 = 1/4. Ensuite : 3/4 − 1/4 = 2/4 = 1/2.',
    'Au Brevet, ne soustrais jamais avant de multiplier ! Simplifie le produit avant de mettre au même dénominateur.'
  ],
  [
    'Calculer le quotient suivant sous forme irréductible : B = (4/9) ÷ (8/15)',
    '5/6',
    '32/135',
    '6/5',
    '2/3',
    'Division de deux fractions',
    'Diviser par une fraction revient à multiplier par son inverse : (4/9) × (15/8) = (4 × 15) / (9 × 8) = (1 × 5) / (3 × 2) = 5/6.',
    'Retiens le réflexe : « Diviser, c’est multiplier par l’inverse », puis décompose avant de calculer pour simplifier sans effort !'
  ],
  [
    'Dans un collège, 2/5 des élèves étudient l’espagnol et, parmi les autres élèves, les 3/4 étudient l’allemand. Quelle fraction de tous les élèves du collège étudie l’allemand ?',
    '9/20',
    '3/10',
    '11/20',
    '6/20',
    'Prendre une fraction d’une fraction restante',
    'La part des élèves qui ne font pas espagnol est 1 − 2/5 = 3/5. Parmi eux, 3/4 font allemand : (3/4) × (3/5) = 9/20.',
    'En français, « les 3/4 du reste » se traduit toujours en maths par une multiplication : (3/4) × reste.'
  ],
  [
    'Écrire sous la forme d’une seule puissance de 5 : C = (5⁷ × 5⁻²) / 5³',
    '5²',
    '5⁸',
    '5⁻⁴',
    '5¹²',
    'Règles de calcul sur les puissances',
    'Au numérateur : 5⁷ × 5⁻² = 5⁷⁻² = 5⁵. Puis le quotient : 5⁵ / 5³ = 5⁵⁻³ = 5² (soit 25).',
    'Produit de même base : on additionne les exposants. Quotient de même base : on soustrait les exposants !'
  ],
  [
    'Combien vaut exactement l’expression D = −3² + (−3)² ?',
    '0',
    '18',
    '-18',
    '-12',
    'Signe moins et parenthèses avec un exposant pair',
    'Dans −3², le carré ne porte que sur 3, donc −3² = −9. Dans (−3)², le signe moins est dans la parenthèse : (−3) × (−3) = +9. Ainsi −9 + 9 = 0.',
    'Piège favori du DNB : −3² = −9 alors que (−3)² = +9. Regarde toujours si le signe moins est protégé par des parenthèses !'
  ],
  [
    'Quelle est l’écriture scientifique du nombre 0,000 47 ?',
    '4,7 × 10⁻⁴',
    '47 × 10⁻⁵',
    '4,7 × 10⁴',
    '0,47 × 10⁻³',
    'Écriture scientifique d’un nombre décimal',
    'L’écriture scientifique est de la forme a × 10ⁿ avec 1 ≤ a < 10. Ici a = 4,7 et on décale la virgule de 4 rangs : 0,000 47 = 4,7 × 10⁻⁴.',
    'Vérifie toujours que le nombre devant 10ⁿ a un seul chiffre non nul avant la virgule (entre 1 et 9) !'
  ],
  [
    'Donner l’écriture scientifique de E = (7 × 10⁵ × 6 × 10⁻²) / (2 × 10⁻⁴) :',
    '2,1 × 10⁸',
    '21 × 10⁷',
    '2,1 × 10⁰',
    '2,1 × 10⁶',
    'Calcul fractionnaire avec puissances de 10',
    'On sépare les nombres et les puissances : (7 × 6) / 2 = 21 et 10⁵⁻²⁻⁽⁻⁴⁾ = 10³⁺⁴ = 10⁷. Donc E = 21 × 10⁷ = 2,1 × 10⁸.',
    'Attention au dénominateur : diviser par 10⁻⁴ revient à soustraire (−4) à l’exposant, donc à ajouter +4 !'
  ],
  [
    'Parmi les quatre entiers suivants, lequel est un nombre premier ?',
    '29',
    '51',
    '91',
    '27',
    'Reconnaître un nombre premier',
    '27 = 3 × 9 ; 51 = 3 × 17 (la somme des chiffres 5 + 1 = 6 est divisible par 3) ; 91 = 7 × 13. Seul 29 n’est divisible que par 1 et par lui-même.',
    'Méfie-toi des deux faux amis classiques du Brevet : 51 (= 3 × 17) et 91 (= 7 × 13) ne sont PAS premiers !'
  ],
  [
    'Quelle est la décomposition en produit de facteurs premiers de 360 ?',
    '2³ × 3² × 5',
    '2² × 9 × 10',
    '2² × 3³ × 5',
    '2⁴ × 3 × 5',
    'Décomposition en facteurs premiers',
    '360 = 36 × 10 = (4 × 9) × (2 × 5) = 2² × 3² × 2 × 5 = 2³ × 3² × 5. Tous les facteurs (2, 3 et 5) sont premiers.',
    'Élimine immédiatement toute réponse contenant 4, 6, 8, 9 ou 10 : ce ne sont pas des nombres premiers !'
  ],
  [
    'Un chocolatier dispose de 126 chocolats noirs et 90 chocolats blancs. Quel est le nombre maximal de sachets identiques qu’il peut confectionner en utilisant tous ses chocolats ?',
    '18 sachets',
    '9 sachets',
    '14 sachets',
    '36 sachets',
    'PGCD et partage équitable sans reste',
    'On cherche le plus grand diviseur commun de 126 et 90. Or 126 = 2 × 3² × 7 et 90 = 2 × 3² × 5, donc PGCD(126 ; 90) = 2 × 3² = 18 sachets (contenant chacun 7 noirs et 5 blancs).',
    'Mots-clés « nombre maximal de lots identiques sans reste » = calcul du PGCD des deux quantités !'
  ],
  [
    'Un engrenage est composé d’une petite roue de 12 dents et d’une grande roue de 18 dents. Au bout de combien de tours de la petite roue les deux roues retrouveront-elles pour la première fois leur position initiale simultanément ?',
    '3 tours',
    '2 tours',
    '6 tours',
    '12 tours',
    'Plus petit multiple commun (PPCM) et engrenages',
    'Le plus petit multiple commun à 12 et 18 est 36 dents. Pour faire défiler 36 dents, la petite roue de 12 dents effectue 36 ÷ 12 = 3 tours (et la grande 36 ÷ 18 = 2 tours).',
    'Pour les engrenages, cherche d’abord le nombre commun de dents (PPCM), puis divise par les dents de la roue demandée !'
  ],
  [
    'Écrire √75 sous la forme a√b, où a et b sont des entiers avec b le plus petit possible :',
    '5√3',
    '25√3',
    '3√5',
    '15√5',
    'Simplification d’une racine carrée',
    'On fait apparaître le plus grand carré parfait qui divise 75 : 75 = 25 × 3, donc √75 = √25 × √3 = 5√3.',
    'Pense à la liste des carrés parfaits (4, 9, 16, 25, 36, 49, 64, 81, 100) pour extraire la racine !'
  ],
  [
    'Quelle est la valeur exacte de (3√2)² ?',
    '18',
    '6',
    '12',
    '36',
    'Carré d’un produit contenant une racine carrée',
    '(3√2)² = 3² × (√2)² = 9 × 2 = 18.',
    'N’oublie pas d’élever les DEUX facteurs au carré : le nombre devant la racine ET la racine elle-même !'
  ],
  [
    'Développer et réduire l’expression F = (2x − 3)(x + 4) :',
    '2x² + 5x − 12',
    '2x² + 11x − 12',
    '2x² − 5x − 12',
    '2x² + 5x + 1',
    'Double distributivité',
    'F = 2x × x + 2x × 4 − 3 × x − 3 × 4 = 2x² + 8x − 3x − 12 = 2x² + 5x − 12.',
    'Astuce de vérification rapide : remplace x par 1 dans l’énoncé (−1 × 5 = −5) et dans ta réponse (2 + 5 − 12 = −5) !'
  ],
  [
    'Supprimer les parenthèses et réduire l’expression G = 5x − (2x − 7) :',
    '3x + 7',
    '3x − 7',
    '7x + 7',
    '−3x + 7',
    'Parenthèse précédée d’un signe moins',
    'Un signe « − » devant une parenthèse inverse les signes de tous les termes à l’intérieur : G = 5x − 2x + 7 = 3x + 7.',
    'Le « − » devant la parenthèse s’applique aussi au −7, qui devient +7 (« moins par moins donne plus ») !'
  ],
  [
    'Développer et réduire à l’aide d’une identité remarquable : H = (3x − 5)(3x + 5)',
    '9x² − 25',
    '3x² − 25',
    '9x² − 30x + 25',
    '9x² + 25',
    'Identité remarquable (a − b)(a + b) = a² − b²',
    'Avec a = 3x et b = 5, on obtient (3x)² − 5² = 9x² − 25.',
    'Attention : (3x)² vaut 9x² et non 3x² ! C’est l’identité remarquable au programme officiel du Cycle 4.'
  ],
  [
    'Factoriser l’expression I = (x + 2)(3x − 1) + (x + 2)(x + 5) :',
    '(x + 2)(4x + 4)',
    '(x + 2)(3x² + 4)',
    '(2x + 4)(4x + 4)',
    '(x + 2)(2x − 6)',
    'Factorisation par un facteur commun',
    'Le facteur commun est (x + 2) : I = (x + 2)[(3x − 1) + (x + 5)] = (x + 2)(3x − 1 + x + 5) = (x + 2)(4x + 4).',
    'Souligne le facteur commun dans chaque terme, mets-le devant un grand crochet, puis réduis l’intérieur du crochet.'
  ],
  [
    'Factoriser l’expression J = 16x² − 49 :',
    '(4x − 7)(4x + 7)',
    '(16x − 7)(16x + 7)',
    '(4x − 7)²',
    '(8x − 7)(8x + 7)',
    'Factoriser une différence de deux carrés a² − b²',
    'On reconnaît a² − b² avec a = 4x (car (4x)² = 16x²) et b = 7 (car 7² = 49). Donc J = (4x − 7)(4x + 7).',
    'Quand il n’y a pas de facteur commun mais une soustraction entre deux carrés, pense immédiatement à a² − b² = (a − b)(a + b) !'
  ],
  [
    'Calculer la valeur de K = 2x² − 3x + 1 lorsque x = −2 :',
    '15',
    '3',
    '-1',
    '-13',
    'Substitution d’un nombre négatif dans une expression littérale',
    'K = 2 × (−2)² − 3 × (−2) + 1 = 2 × 4 + 6 + 1 = 8 + 6 + 1 = 15.',
    'Quand tu remplaces x par un nombre négatif, entoure-le TOUJOURS de parenthèses : (−2)² = +4 et −3 × (−2) = +6 !'
  ],
  [
    'Quelle est la solution de l’équation 5x − 3 = 2x + 12 ?',
    'x = 5',
    'x = 3',
    'x = 15/7',
    'x = -5',
    'Résolution d’une équation du premier degré',
    'On regroupe les termes en x à gauche et les constantes à droite : 5x − 2x = 12 + 3, soit 3x = 15, donc x = 15 / 3 = 5.',
    'Relis en remplaçant x par ta solution : à gauche 5×5 − 3 = 22 ; à droite 2×5 + 12 = 22. C’est 100 % sûr !'
  ],
  [
    'Quelles sont les solutions de l’équation-produit (2x − 6)(x + 4) = 0 ?',
    '3 et −4',
    '−3 et 4',
    '6 et −4',
    '2 et −4',
    'Équation-produit nul',
    'Un produit de facteurs est nul si et seulement si au moins l’un de ses facteurs est nul : 2x − 6 = 0 (donc x = 3) ou x + 4 = 0 (donc x = −4).',
    'Ne développe JAMAIS une équation-produit déjà factorisée égale à 0 : tu perdrais la forme produit nul !'
  ],
  [
    'Quelles sont toutes les solutions réelles de l’équation x² = 36 ?',
    '6 et −6',
    '6 uniquement',
    '18 et −18',
    '√6 et −√6',
    'Équation de la forme x² = a (avec a > 0)',
    'Si a > 0, l’équation x² = a admet exactement deux solutions opposées : √36 = 6 et −√36 = −6 (car (−6)² = 36 aussi).',
    'En algèbre pure, n’oublie jamais la solution négative de x² = a ! (En géométrie seulement, on écarte −6 car une longueur est positive.)'
  ],
  [
    'On partage une récompense de 240 € entre Léa et Tom selon le ratio 3 : 5 (3 pour Léa, 5 pour Tom). Quelle somme reçoit Tom ?',
    '150 €',
    '144 €',
    '90 €',
    '160 €',
    'Partage proportionnel selon un ratio',
    'Le partage compte au total 3 + 5 = 8 parts égales. Une part vaut 240 ÷ 8 = 30 €. Tom reçoit 5 parts, soit 5 × 30 = 150 € (et Léa 90 €).',
    'Pour un ratio a : b, additionne d’abord a + b pour connaître le nombre total de parts égales !'
  ],
  [
    'Un blouson coûte 80 €. Pendant les soldes, son prix baisse de 15 %. Quel est son nouveau prix ?',
    '68 €',
    '65 €',
    '78,80 €',
    '12 €',
    'Pourcentage de baisse et coefficient multiplicateur',
    'Diminuer de 15 % revient à multiplier par 1 − 15/100 = 0,85. Le nouveau prix est 80 × 0,85 = 68 € (soit 12 € de remise).',
    'Gagne du temps au Brevet : baisse de t % → multiplie par (1 − t/100) ; hausse de t % → multiplie par (1 + t/100).'
  ],
  [
    'Après une augmentation de 20 %, un billet de train coûte désormais 66 €. Quel était son prix initial avant la hausse ?',
    '55 €',
    '52,80 €',
    '46 €',
    '56 €',
    'Retrouver une valeur initiale après un pourcentage d’évolution',
    'Hausse de 20 % = multiplication par 1,20. On a Prix_initial × 1,20 = 66, donc Prix_initial = 66 ÷ 1,20 = 55 €.',
    'Gros piège : pour annuler +20 %, on ne retire PAS 20 % du prix final (66 × 0,8 = 52,80 € est faux), on DIVISE par 1,20 !'
  ],
  [
    'Le prix d’un abonnement augmente de 10 %, puis baisse de 10 % le mois suivant. Par rapport au prix de départ, le prix final :',
    'a baissé de 1 %',
    'n’a pas changé (0 %)',
    'a augmenté de 1 %',
    'a baissé de 2 %',
    'Évolutions successives en pourcentage',
    'On multiplie les coefficients multiplicateurs : 1,10 × 0,90 = 0,99 = 1 − 0,01. Cela correspond à une baisse globale de 1 %.',
    'Les pourcentages successifs ne s’additionnent jamais : multiplie toujours leurs coefficients multiplicateurs !'
  ],
];

// ============================================================================
// 2. FONCTIONS (21 questions : dnb_math_027 -> dnb_math_047)
// ============================================================================
const FONCTIONS_QCM: RawBrevetMathQcm[] = [
  [
    'Soit la fonction f définie par f(x) = 3x − 7. Quelle est l’image de 4 par la fonction f ?',
    '5',
    '19',
    '11/3',
    '-5',
    'Calculer l’image d’un nombre par une fonction',
    'Pour calculer l’image de 4, on remplace x par 4 dans l’expression : f(4) = 3 × 4 − 7 = 12 − 7 = 5.',
    '« Image » → on injecte x dans la formule. « Antécédent » → on résout une équation !'
  ],
  [
    'Soit la fonction g définie par g(x) = x² + 2x − 1. Quelle est l’image de −3 par la fonction g ?',
    '2',
    '-16',
    '14',
    '-4',
    'Image d’un nombre négatif par une fonction du second degré',
    'g(−3) = (−3)² + 2 × (−3) − 1 = 9 − 6 − 1 = 2.',
    'Pense aux parenthèses autour de −3 : (−3)² = +9 (positif) alors que 2 × (−3) = −6 (négatif).'
  ],
  [
    'Soit la fonction affine f définie par f(x) = 4x − 5. Quel est l’antécédent de 19 par la fonction f ?',
    '6',
    '71',
    '3,5',
    '-6',
    'Déterminer un antécédent en résolvant une équation',
    'On cherche x tel que f(x) = 19, soit 4x − 5 = 19. Alors 4x = 24, d’où x = 24 / 4 = 6.',
    'Ne confonds pas « image de 19 » (calculer f(19)) et « antécédent de 19 » (résoudre f(x) = 19) !'
  ],
  [
    'Un tableau de valeurs d’une fonction h indique : h(−2) = 5 ; h(0) = 2 ; h(3) = −2 ; h(5) = 0. Quelle affirmation est exacte ?',
    '0 est un antécédent de 2 par la fonction h',
    'L’image de 2 par h est 0',
    'L’image de 5 par h est −2',
    '−2 n’a pas d’antécédent par h',
    'Lire images et antécédents dans un tableau de valeurs',
    'L’égalité h(0) = 2 signifie à la fois que « 2 est l’image de 0 par h » et que « 0 est un antécédent de 2 par h ».',
    'Dans l’écriture h(x) = y : x (à l’intérieur) est l’antécédent, y (le résultat) est l’image.'
  ],
  [
    'Le point A(−2 ; 7) appartient à la courbe représentative de la fonction f dans un repère. Quelle égalité en déduit-on ?',
    'f(−2) = 7',
    'f(7) = −2',
    'f(2) = −7',
    'f(0) = −14',
    'Lien entre coordonnées d’un point et courbe représentative',
    'Un point de la courbe de f a toujours pour coordonnées (x ; f(x)), c’est-à-dire (antécédent ; image). Donc f(−2) = 7.',
    'Sur un graphique : l’axe horizontal (abscisses) porte les antécédents x ; l’axe vertical (ordonnées) porte les images f(x) !'
  ],
  [
    'Parmi les points suivants, lequel appartient à la droite représentative de la fonction f(x) = −2x + 5 ?',
    'M(3 ; −1)',
    'N(3 ; 11)',
    'P(0 ; −2)',
    'Q(−1 ; 3)',
    'Tester l’appartenance d’un point à une droite',
    'On calcule l’image de l’abscisse 3 : f(3) = −2 × 3 + 5 = −6 + 5 = −1. Comme l’ordonnée de M vaut −1, M appartient à la droite.',
    'Pour vérifier si M(xM ; yM) est sur la courbe de f, calcule f(xM) et vérifie si tu obtiens exactement yM.'
  ],
  [
    'Parmi les quatre fonctions ci-dessous, laquelle est une fonction linéaire ?',
    'f(x) = −4x',
    'g(x) = 4x + 1',
    'h(x) = 4x²',
    'k(x) = 4 / x',
    'Définition d’une fonction linéaire',
    'Une fonction linéaire est de la forme f(x) = ax (situation de proportionnalité). Ici f(x) = −4x est linéaire de coefficient a = −4.',
    'Linéaire = proportionnalité pure (f(x) = ax, sans terme constant + b ajouté).'
  ],
  [
    'On sait que f est une fonction linéaire telle que f(5) = 17,5. Quel est son coefficient a ?',
    '3,5',
    '12,5',
    '87,5',
    '2,5',
    'Déterminer le coefficient d’une fonction linéaire',
    'Comme f(x) = ax, on a 5a = 17,5, donc a = 17,5 ÷ 5 = 3,5. Ainsi f(x) = 3,5x.',
    'Pour une fonction linéaire, une seule image non nulle suffit : a = f(x) / x !'
  ],
  [
    'Quelle est la représentation graphique d’une fonction linéaire dans un repère ?',
    'Une droite passant par l’origine O(0 ; 0) du repère',
    'Une droite qui ne passe jamais par l’origine',
    'Une parabole passant par l’origine',
    'Un cercle de centre O',
    'Représentation graphique d’une fonction linéaire',
    'Toute situation de proportionnalité (fonction linéaire f(x) = ax) est représentée par une droite passant par l’origine O(0 ; 0) car f(0) = 0.',
    'Droite + passe par O(0 ; 0) ⇔ fonction linéaire (proportionnalité) !'
  ],
  [
    'Augmenter un prix x de 25 % revient à lui appliquer quelle fonction linéaire ?',
    'f(x) = 1,25x',
    'f(x) = 0,25x',
    'f(x) = x + 25',
    'f(x) = 0,75x',
    'Modéliser une évolution en pourcentage par une fonction linéaire',
    'Augmenter de 25 % revient à multiplier par 1 + 25/100 = 1,25. Le nouveau prix en fonction de x est donc f(x) = 1,25x.',
    'Attention : 0,25x ne calcule que le montant de la hausse, alors que 1,25x donne directement le prix final !'
  ],
  [
    'Soit la fonction affine définie par f(x) = 7 − 3x. Quels sont son coefficient directeur a et son ordonnée à l’origine b ?',
    'a = −3 et b = 7',
    'a = 7 et b = −3',
    'a = 3 et b = 7',
    'a = −3 et b = −7',
    'Identifier a et b dans f(x) = ax + b',
    'On réécrit f(x) = −3x + 7 sous la forme ax + b : le coefficient directeur (qui multiplie x) est a = −3 et l’ordonnée à l’origine est b = 7.',
    'Ne te fie jamais à l’ordre d’écriture : le coefficient directeur a est TOUJOURS le nombre attaché à x (avec son signe) !'
  ],
  [
    'Dans un repère, comment évolue de gauche à droite la droite représentant la fonction affine f(x) = −2,5x + 4 ?',
    'Elle descend car son coefficient directeur −2,5 est négatif',
    'Elle monte car son ordonnée à l’origine +4 est positive',
    'Elle est horizontale parallèle à l’axe des abscisses',
    'Elle monte puis redescend',
    'Sens de variation et signe du coefficient directeur',
    'Le coefficient directeur a = −2,5 est strictement négatif : lorsque x augmente de 1, f(x) diminue de 2,5. La droite « descend ».',
    'Si a > 0 la droite monte ; si a < 0 la droite descend ; si a = 0 la droite est horizontale !'
  ],
  [
    'Soit f une fonction affine telle que f(2) = 5 et f(6) = 17. Quel est son coefficient directeur a ?',
    '3',
    '1/3',
    '2,75',
    '4',
    'Calculer le coefficient directeur à partir de deux images',
    'a = (f(6) − f(2)) / (6 − 2) = (17 − 5) / 4 = 12 / 4 = 3.',
    'Formule clé du taux d’accroissement : a = Δy / Δx = (différence des images) / (différence des antécédents dans le même ordre).'
  ],
  [
    'Une fonction affine g a pour coefficient directeur a = −2 et vérifie g(3) = 4. Quelle est l’expression algébrique de g(x) ?',
    'g(x) = −2x + 10',
    'g(x) = −2x − 2',
    'g(x) = −2x + 4',
    'g(x) = 3x − 2',
    'Déterminer l’ordonnée à l’origine b d’une fonction affine',
    'g(x) = −2x + b. Comme g(3) = 4, on a −2 × 3 + b = 4, soit −6 + b = 4, donc b = 10. Ainsi g(x) = −2x + 10.',
    'Une fois a trouvé, remplace x par l’antécédent connu pour résoudre une petite équation qui te donne b !'
  ],
  [
    'Quelle est la particularité de la fonction f définie pour tout x par f(x) = 5 ?',
    'C’est une fonction constante représentée par une droite horizontale',
    'C’est une fonction linéaire de coefficient 5',
    'Sa représentation graphique est une droite verticale',
    'Seul le nombre 5 possède une image',
    'Fonction affine constante (a = 0)',
    'f(x) = 0x + 5 est une fonction affine avec a = 0 et b = 5 : tous les nombres ont la même image 5, ce qui trace une droite parallèle à l’axe des abscisses.',
    'Droite horizontale ⇔ fonction constante f(x) = b (pente nulle a = 0).'
  ],
  [
    'Une piscine propose deux tarifs pour x entrées : Tarif A à 8 € l’entrée ; Tarif B avec une carte annuelle de 24 € puis 5 € l’entrée. Quelles fonctions modélisent ces tarifs ?',
    'A(x) = 8x et B(x) = 5x + 24',
    'A(x) = 8 + x et B(x) = 24x + 5',
    'A(x) = 8x et B(x) = 29x',
    'A(x) = 8x + 24 et B(x) = 5x',
    'Modéliser deux tarifs par une fonction linéaire et une fonction affine',
    'Le tarif A est proportionnel au nombre d’entrées x : A(x) = 8x. Le tarif B comporte un coût fixe (24 €) plus 5 € par entrée : B(x) = 5x + 24.',
    'Grand classique du Brevet : abonnement fixe = ordonnée à l’origine b ; prix à l’unité = coefficient directeur a !'
  ],
  [
    'Avec le Tarif A : A(x) = 8x et le Tarif B : B(x) = 5x + 24, à partir de combien d’entrées entières le Tarif B devient-il strictement moins cher que le Tarif A ?',
    'À partir de 9 entrées',
    'À partir de 8 entrées',
    'À partir de 5 entrées',
    'À partir de 12 entrées',
    'Comparer deux tarifs (équation / inéquation)',
    'On résout 5x + 24 < 8x, soit 24 < 3x, donc x > 8. Pour 8 entrées, les deux tarifs sont égaux (64 €). Dès la 9e entrée (69 € contre 72 €), B est strictement plus avantageux.',
    'Fais attention au mot « strictement » : si pour x = 8 les prix sont égaux, l’avantage strict commence à l’entier suivant (9) !'
  ],
  [
    'Soit la fonction f définie par f(x) = x² − 4. Combien d’antécédents le nombre 5 possède-t-il par f ?',
    'Deux antécédents : 3 et −3',
    'Un seul antécédent : 3',
    'Un seul antécédent : 21',
    'Aucun antécédent',
    'Antécédents multiples par une fonction non affine',
    'On résout f(x) = 5, soit x² − 4 = 5, d’où x² = 9. Cette équation admet deux solutions : x = 3 et x = −3.',
    'Un nombre a toujours au plus UNE image, mais il peut avoir zéro, un ou PLUSIEURS antécédents !'
  ],
  [
    'Dans un tableur, la ligne 1 contient les valeurs de x (cellules B1, C1, D1...) et la ligne 2 calcule f(x) = 3x² − 5. Quelle formule faut-il saisir en B2 avant de l’étirer vers la droite ?',
    '=3*B1^2-5',
    '3*B1^2-5',
    '=3*x^2-5',
    '=3*B2^2-5',
    'Formule de tableur associée à une fonction',
    'Une formule de tableur commence obligatoirement par le signe « = » et utilise la référence de la cellule contenant x (ici B1) : =3*B1^2-5 (ou =3*B1*B1-5).',
    'Deux erreurs éliminatoires au Brevet sur tableur : oublier le « = » au début, ou écrire la lettre « x » au lieu du nom de cellule « B1 » !'
  ],
  [
    'Un cycliste roule à vitesse constante de 24 km/h. Quelle fonction exprime la distance d(t) (en km) en fonction du temps t (en heures), et quelle distance parcourt-il en 1 h 15 min ?',
    'd(t) = 24t et il parcourt 30 km',
    'd(t) = 24t et il parcourt 27,6 km',
    'd(t) = t / 24 et il parcourt 30 km',
    'd(t) = 24 + t et il parcourt 25,25 km',
    'Fonction linéaire et conversion d’heures-minutes en heures décimales',
    'Attention : 15 min = 15/60 h = 0,25 h, donc 1 h 15 min = 1,25 h (et non 1,15 h !). Avec d(t) = 24t, on obtient d(1,25) = 24 × 1,25 = 30 km.',
    'Piège redoutable en maths et sciences au Brevet : 1 h 15 min = 1,25 h (divise toujours les minutes par 60) !'
  ],
  [
    'Sur un graphique, comment lit-on directement l’ordonnée à l’origine b d’une fonction affine f(x) = ax + b ?',
    'C’est l’ordonnée du point où la droite coupe l’axe vertical (axe des ordonnées)',
    'C’est l’abscisse du point où la droite coupe l’axe horizontal',
    'C’est la longueur du segment entre l’origine et la droite',
    'C’est l’image de 1 par la fonction f',
    'Lecture graphique de l’ordonnée à l’origine',
    'Pour x = 0, f(0) = a × 0 + b = b. Le point (0 ; b) est donc l’intersection de la droite avec l’axe des ordonnées.',
    'Son nom dit tout : « ordonnée à l’origine » = la hauteur sur l’axe des ordonnées quand x = 0 !'
  ],
];

// ============================================================================
// 3. GÉOMÉTRIE (26 questions : 5 avec figure + 21 QCM : dnb_math_048 -> dnb_math_073)
// ============================================================================
const GEOMETRIE_FIGURES: RawBrevetMathGeometry[] = [
  {
    prompt: 'Sur ce triangle rectangle, les deux côtés de l’angle droit mesurent 6 cm et 8 cm. Combien mesure l’hypoténuse ?',
    correct: '10 cm',
    wrong: ['14 cm', '√28 cm', '100 cm'],
    geometryPayload: {
      shapeType: 'right_triangle',
      hasRightAngleMarker: true,
    },
    ruleTitle: 'Théorème de Pythagore (calcul de l’hypoténuse)',
    explanation: 'D’après le théorème de Pythagore, Hypoténuse² = 6² + 8² = 36 + 64 = 100. Comme une longueur est positive, Hypoténuse = √100 = 10 cm.',
    foxTip: 'Applique la relation de Pythagore (hypoténuse² = côté₁² + côté₂²), puis n’oublie surtout pas la dernière étape avec la racine carrée √ pour passer du carré à la longueur.',
  },
  {
    prompt: 'Les droites (d1) et (d2) ci-contre sont parallèles et coupées par deux droites sécantes en un point O. Quel théorème permet de calculer les longueurs des triangles formés ?',
    correct: 'Le théorème de Thalès',
    wrong: ['Le théorème de Pythagore', 'La réciproque de Thalès', 'La somme des angles d’un triangle'],
    geometryPayload: {
      shapeType: 'parallel_lines',
    },
    ruleTitle: 'Identifier une configuration de Thalès',
    explanation: 'Lorsque deux droites sécantes sont coupées par deux droites parallèles (ici (d1) // (d2)), le théorème de Thalès donne l’égalité des trois rapports de longueurs.',
    foxTip: 'Vérifie ce qui est donné dans l’énoncé : ici le parallélisme est déjà connu et l’on cherche à calculer des longueurs — utilise donc le sens direct du théorème (et non la réciproque).',
    postAnswerMnemonic: 'Parallélisme connu pour calculer une longueur → théorème de Thalès ; égalité de rapports pour prouver le parallélisme → réciproque de Thalès.',
  },
  {
    prompt: 'Ce cercle a pour rayon R = 6 cm. Quel est le volume exact d’une boule (sphère pleine) ayant ce même rayon R = 6 cm ?',
    correct: '288π cm³',
    wrong: ['144π cm³', '36π cm³', '864π cm³'],
    geometryPayload: {
      shapeType: 'circle',
    },
    ruleTitle: 'Volume d’une boule : V = (4/3) × π × R³',
    explanation: 'V = (4/3) × π × 6³ = (4/3) × π × 216 = 4 × 72 × π = 288π cm³.',
    foxTip: 'Mémorise les deux formules de la sphère/boule : Aire de la sphère = 4πR² ; Volume de la boule = (4/3)πR³ !',
  },
  {
    prompt: 'Ce cube a une arête de 4 cm (volume = 64 cm³). On réalise un agrandissement (homothétie) de rapport k = 3. Quel est le volume du cube agrandi ?',
    correct: '1 728 cm³',
    wrong: ['192 cm³', '576 cm³', '12 cm³'],
    geometryPayload: {
      shapeType: 'cube',
    },
    ruleTitle: 'Effet d’un agrandissement-réduction sur les volumes (× k³)',
    explanation: 'Dans un agrandissement de rapport k = 3, les volumes sont multipliés par k³ = 3³ = 27. Nouveau volume = 64 × 27 = 1 728 cm³ (soit un cube d’arête 12 cm : 12³ = 1 728).',
    foxTip: 'Règle d’or du Brevet : Longueurs × k ; Aires × k² ; Volumes × k³ !',
  },
  {
    prompt: 'Quelle est la valeur exacte de la longueur de la diagonale de ce carré de côté 5 cm ?',
    correct: '5√2 cm',
    wrong: ['10 cm', '25 cm', '√10 cm'],
    geometryPayload: {
      shapeType: 'square',
      sideA: 5,
      hasRightAngleMarker: true,
    },
    ruleTitle: 'Diagonale d’un carré par le théorème de Pythagore',
    explanation: 'La diagonale partage le carré en deux triangles rectangles isocèles de côtés 5 cm. Par Pythagore : d² = 5² + 5² = 25 + 25 = 50, donc d = √50 = √(25 × 2) = 5√2 cm.',
    foxTip: 'Astuce express : la diagonale d’un carré de côté c mesure toujours c√2 !',
  },
  {
    prompt: 'Observe la figure : ABC est rectangle en A avec AB = 9 cm et BC = 15 cm. Quelle est la longueur du côté [AC] ?',
    correct: '12 cm',
    wrong: ['6 cm', '√306 cm', '24 cm'],
    geometryPayload: {
      shapeType: 'pythagore_triangle',
      labels: { top: 'B', right: 'A', bottomRight: 'C', adj1: '9 cm', hyp: '15 cm', adj2: '? cm' },
      caption: 'Figure (non à l’échelle) : triangle ABC rectangle en A',
    },
    ruleTitle: 'Théorème de Pythagore sur figure cotée',
    explanation: 'Dans le triangle ABC rectangle en A, l’hypoténuse est [BC]. D’après Pythagore : BC² = AB² + AC², soit 15² = 9² + AC² → 225 = 81 + AC² → AC² = 225 − 81 = 144, d’où AC = √144 = 12 cm.',
    foxTip: 'L’angle droit est en A : le côté en face ([BC] = 15 cm) est l’hypoténuse, on soustrait donc 15² − 9² !',
  },
  {
    prompt: 'D’après les dimensions indiquées sur cette figure (DE = 8 cm, DF = 15 cm, EF = 17 cm), le triangle DEF est-il rectangle ?',
    correct: 'Oui, rectangle en D d’après la réciproque du théorème de Pythagore',
    wrong: [
      'Non, car 8 + 15 ≠ 17',
      'Oui, rectangle en E d’après le théorème de Pythagore',
      'Non, car 17² = 289 et 8² + 15² = 279',
    ],
    geometryPayload: {
      shapeType: 'pythagore_triangle',
      hasRightAngleMarker: false,
      labels: { top: 'E', right: 'D', bottomRight: 'F', adj1: '8 cm', adj2: '15 cm', hyp: '17 cm' },
      caption: 'Figure d’étude : l’angle en D est-il droit ?',
    },
    ruleTitle: 'Réciproque du théorème de Pythagore sur figure',
    explanation: 'Le plus grand côté est [EF] : EF² = 17² = 289. D’autre part, DE² + DF² = 8² + 15² = 64 + 225 = 289. Comme EF² = DE² + DF², la réciproque de Pythagore prouve que DEF est rectangle en D.',
    foxTip: 'Attention : aucun codage d’angle droit n’est dessiné au départ, on utilise donc la RÉCIPROQUE en testant séparément les carrés !',
  },
  {
    prompt: 'Dans ce triangle ABC rectangle en A, on donne l’angle ACB = 30° et l’hypoténuse BC = 14 cm. Combien mesure le côté opposé [AB] ? (On rappelle sin(30°) = 0,5)',
    correct: '7 cm',
    wrong: ['28 cm', '14√3 cm', '10,5 cm'],
    geometryPayload: {
      shapeType: 'trigo_triangle',
      labels: { top: 'B', right: 'A', angleVertex: 'C', angle: '30°', hyp: '14 cm', opp: 'AB = ?' },
      caption: 'Trigonométrie dans ABC rectangle en A',
    },
    ruleTitle: 'Trigonométrie — Calcul d’un côté avec le sinus (SOH)',
    explanation: 'Pour l’angle C, [AB] est le côté Opposé et [BC] est l’Hypoténuse. On utilise SOH : sin(ACB) = AB / BC, donc AB = BC × sin(30°) = 14 × 0,5 = 7 cm.',
    foxTip: 'Mémo SOH-CAH-TOA : tu connais l’Hypoténuse et tu cherches l’Opposé → SOH (Sinus = Opposé / Hypoténuse) !',
  },
  {
    prompt: 'Observe la figure : MNP est rectangle en M, MP = 5 cm et l’hypoténuse NP = 10 cm. Quelle est la mesure exacte de l’angle MPN ?',
    correct: '60° (car cos(MPN) = 5/10 = 0,5)',
    wrong: ['30° (car sin(MPN) = 0,5)', '45° (car 10 ÷ 5 = 2)', '50°'],
    geometryPayload: {
      shapeType: 'trigo_triangle',
      labels: { top: 'N', right: 'M', angleVertex: 'P', angle: '?°', adj: '5 cm', hyp: '10 cm' },
      caption: 'Déterminer la mesure de l’angle P',
    },
    ruleTitle: 'Trigonométrie — Calcul d’un angle avec Arccos (CAH)',
    explanation: 'Par rapport à l’angle P, [MP] est le côté Adjacent (5 cm) et [NP] est l’Hypoténuse (10 cm). Donc cos(MPN) = MP / NP = 5 / 10 = 0,5, ce qui donne avec Arccos(0,5) un angle de 60°.',
    foxTip: 'Identifie toujours les 2 côtés connus par rapport à l’angle marqué en jaune : ici Adjacent + Hypoténuse → CAH (Cosinus) !',
  },
  {
    prompt: 'Un mât vertical [AB] projette au sol une ombre [AC] de 12 m lorsque les rayons du soleil forment un angle de 45° avec le sol. Quelle est la hauteur AB du mât ? (On rappelle tan(45°) = 1)',
    correct: '12 m',
    wrong: ['6 m', '24 m', '12√2 m'],
    geometryPayload: {
      shapeType: 'trigo_triangle',
      labels: { top: 'B', right: 'A', angleVertex: 'C', angle: '45°', adj: '12 m', opp: 'h = ?' },
      caption: 'Modélisation géométrique du mât [AB] et de son ombre [AC]',
    },
    ruleTitle: 'Trigonométrie — Utilisation de la tangente (TOA)',
    explanation: 'Par rapport à l’angle C = 45°, [AB] est le côté Opposé et [AC] est le côté Adjacent. Avec TOA : tan(45°) = AB / AC → 1 = AB / 12, donc AB = 12 m (le triangle rectangle est isocèle en A).',
    foxTip: 'Opposé + Adjacent (sans hypoténuse) → pense immédiatement à TOA : Tangente = Opposé / Adjacent !',
  },
  {
    prompt: 'Dans ce triangle RST rectangle en R, quelle égalité trigonométrique relie correctement l’angle RTS aux côtés de la figure ?',
    correct: 'tan(RTS) = RS / RT',
    wrong: ['tan(RTS) = RT / RS', 'cos(RTS) = RS / ST', 'sin(RTS) = RT / ST'],
    geometryPayload: {
      shapeType: 'trigo_triangle',
      labels: { top: 'S', right: 'R', angleVertex: 'T', angle: 'α', opp: 'RS', adj: 'RT', hyp: 'ST' },
      caption: 'Repérage des côtés pour l’angle de sommet T',
    },
    ruleTitle: 'Exprimer cos, sin et tan dans un triangle rectangle',
    explanation: 'Pour l’angle de sommet T : l’hypoténuse est [ST] (en face de R), le côté opposé est [RS] et le côté adjacent est [RT]. Ainsi : sin(T) = RS/ST, cos(T) = RT/ST et tan(T) = RS/RT.',
    foxTip: 'Commence toujours par entourer l’angle droit pour fixer l’Hypoténuse, puis regarde le côté EN FACE de l’angle aigu pour fixer l’Opposé !',
  },
  {
    prompt: 'Sur cette figure de Thalès, les droites (MN) et (BC) sont parallèles. On donne AM = 3 cm, AB = 9 cm et BC = 12 cm. Quelle est la longueur du segment [MN] ?',
    correct: '4 cm',
    wrong: ['6 cm', '8 cm', '36 cm'],
    geometryPayload: {
      shapeType: 'thales_triangles',
      labels: { A: 'A', M: 'M', N: 'N', B: 'B', C: 'C', left: 'AM=3 / AB=9', MN: 'MN = ?', BC: 'BC = 12 cm' },
      caption: 'Configuration emboîtée : (MN) // (BC)',
    },
    ruleTitle: 'Théorème de Thalès — Triangles emboîtés',
    explanation: 'Les points A, M, B et A, N, C sont alignés et (MN) // (BC). D’après le théorème de Thalès : AM / AB = AN / AC = MN / BC, soit 3 / 9 = MN / 12. Par produit en croix : MN = (3 × 12) / 9 = 36 / 9 = 4 cm.',
    foxTip: 'Vérifie la cohérence visuelle : AM = 3 est le tiers de AB = 9, donc MN doit être le tiers de BC = 12, soit 4 cm !',
  },
  {
    prompt: 'Sur cette configuration où (EF) // (GH), on donne SE = 5 cm, SG = 8 cm et SF = 6,5 cm. Quelle est la longueur totale [SH] ?',
    correct: '10,4 cm',
    wrong: ['9,5 cm', '4,06 cm', '13 cm'],
    geometryPayload: {
      shapeType: 'thales_triangles',
      labels: { A: 'S', M: 'E', N: 'F', B: 'G', C: 'H', left: 'SE=5 / SG=8', right: 'SF=6,5 / SH=?' },
      caption: '(EF) est parallèle à (GH)',
    },
    ruleTitle: 'Théorème de Thalès — Calcul d’un grand côté',
    explanation: 'D’après le théorème de Thalès dans SGH avec (EF) // (GH) : SE / SG = SF / SH, donc 5 / 8 = 6,5 / SH. D’où SH = (8 × 6,5) / 5 = 52 / 5 = 10,4 cm.',
    foxTip: 'Attention à ne pas confondre SG (tout le côté = 8 cm) et EG (le morceau du bas = 3 cm) dans les rapports de Thalès !',
  },
  {
    prompt: 'Sur cette figure, on sait que AM = 4 cm, AB = 10 cm, AN = 6 cm et AC = 15 cm. Les droites (MN) et (BC) sont-elles parallèles ?',
    correct: 'Oui, d’après la réciproque du théorème de Thalès (les deux rapports valent 0,4)',
    wrong: [
      'Non, car 4/10 ≠ 6/15',
      'Oui, d’après le théorème de Pythagore',
      'On ne peut pas conclure sans connaître MN et BC',
    ],
    geometryPayload: {
      shapeType: 'thales_triangles',
      labels: { A: 'A', M: 'M', N: 'N', B: 'B', C: 'C', left: 'AM=4 ; AB=10', right: 'AN=6 ; AC=15' },
      caption: 'Les droites (MN) et (BC) sont-elles parallèles ?',
    },
    ruleTitle: 'Réciproque du théorème de Thalès',
    explanation: 'D’une part AM / AB = 4 / 10 = 0,4. D’autre part AN / AC = 6 / 15 = 2 / 5 = 0,4. Les rapports sont égaux et les points A, M, B d’une part et A, N, C d’autre part sont alignés dans le même ordre : d’après la réciproque de Thalès, (MN) // (BC).',
    foxTip: 'Au Brevet, n’oublie jamais la phrase « les points A, M, B et A, N, C sont alignés dans le même ordre » pour valider tous les points de la réciproque !',
  },
  {
    prompt: 'Dans cette configuration « papillon », les droites (MB) et (NC) sont sécantes en A et (MN) // (BC). On donne AM = 3 cm, AB = 7,5 cm et MN = 4 cm. Combien mesure [BC] ?',
    correct: '10 cm',
    wrong: ['1,6 cm', '8,5 cm', '12 cm'],
    geometryPayload: {
      shapeType: 'thales_butterfly',
      labels: { A: 'A', M: 'M', N: 'N', B: 'B', C: 'C', top: 'MN = 4 cm (AM = 3)', bottom: 'BC = ? (AB = 7,5)' },
      caption: 'Configuration papillon : (MN) // (BC)',
    },
    ruleTitle: 'Théorème de Thalès — Configuration papillon',
    explanation: 'Les droites (MB) et (NC) sont sécantes en A et (MN) // (BC). D’après le théorème de Thalès : AM / AB = AN / AC = MN / BC, soit 3 / 7,5 = 4 / BC. Ainsi BC = (7,5 × 4) / 3 = 30 / 3 = 10 cm.',
    foxTip: 'En configuration papillon, pars TOUJOURS du point d’intersection A au numérateur et au dénominateur : AM / AB = AN / AC !',
  },
  {
    prompt: 'Sur cette configuration papillon de sommet O où (UV) // (ST), quelle est l’écriture exacte des trois rapports égaux du théorème de Thalès ?',
    correct: 'OU / OT = OV / OS = UV / TS',
    wrong: ['OU / OS = OV / OT = UV / TS', 'UO / UT = VO / VS = UV / TS', 'OU / UV = OT / TS = OV / OS'],
    geometryPayload: {
      shapeType: 'thales_butterfly',
      labels: { A: 'O', M: 'U', N: 'V', B: 'T', C: 'S', top: 'Triangle OUV', bottom: 'Triangle OTS' },
      caption: 'Les droites (UT) et (VS) se coupent en O avec (UV) // (ST)',
    },
    ruleTitle: 'Alignement des points dans la configuration papillon',
    explanation: 'Les points alignés sur la première sécante sont U, O, T (donc rapport OU / OT) et sur la seconde sécante V, O, S (donc rapport OV / OS). Le troisième rapport est celui des côtés parallèles UV / TS.',
    foxTip: 'Suis chaque droite sécante avec ton stylo pour ne pas croiser les sommets : U est aligné avec O et T, pas avec S !',
  },
  {
    prompt: 'Sur cette figure, F’ est l’image de F par une homothétie de centre O. Sachant que F’ est du même côté de O que F et que ses longueurs sont doublées, quel est le rapport k de cette homothétie ?',
    correct: 'k = 2',
    wrong: ['k = −2', 'k = 0,5', 'k = 4'],
    geometryPayload: {
      shapeType: 'homothetie_figure',
      labels: { sign: 'pos', O: 'O', F1: 'F', F2: "F'" },
      caption: 'Homothétie de centre O transformant F en F’',
    },
    ruleTitle: 'Homothétie de rapport positif (k > 0)',
    explanation: 'Lorsque F et son image F’ sont situées du même côté du centre O, le rapport k est positif (k > 0). Comme les longueurs sont multipliées par 2, le rapport vaut k = +2.',
    foxTip: 'Même côté de O → k positif ; de part et d’autre de O (figure retournée) → k négatif !',
  },
  {
    prompt: 'Sur cette figure, F’ est l’image du triangle F par une homothétie de centre O dont les longueurs sont multipliées par 1,5 mais situées de l’autre côté de O. Quel est le rapport k ?',
    correct: 'k = −1,5',
    wrong: ['k = 1,5', 'k = −3', 'k = −0,5'],
    geometryPayload: {
      shapeType: 'homothetie_figure',
      labels: { sign: 'neg', O: 'O', F1: 'F', F2: "F'" },
      caption: 'Les rayons passent par O et inversent la figure de l’autre côté',
    },
    ruleTitle: 'Homothétie de rapport négatif (k < 0)',
    explanation: 'La figure F’ est inversée à 180° de l’autre côté du centre O : le rapport k est donc négatif. Comme les longueurs sont multipliées par 1,5 (|k| = 1,5), on a k = −1,5.',
    foxTip: 'Une homothétie de rapport k = −1 correspond exactement à une symétrie centrale de centre O !',
  },
  {
    prompt: 'Sur la figure d’homothétie ci-contre de rapport k = −2, si l’aire du triangle bleu F vaut 7 cm², quelle est l’aire du triangle image F’ ?',
    correct: '28 cm²',
    wrong: ['−14 cm²', '14 cm²', '−28 cm²'],
    geometryPayload: {
      shapeType: 'homothetie_figure',
      labels: { sign: 'neg', O: 'O', F1: '7 cm²', F2: "Aire = ?" },
      caption: 'Homothétie de centre O et de rapport k = −2',
    },
    ruleTitle: 'Effet d’une homothétie sur les aires (× k²)',
    explanation: 'Une aire est toujours positive ! Dans une homothétie de rapport k, les aires sont multipliées par k² = (−2)² = +4. L’aire de F’ vaut donc 7 × 4 = 28 cm².',
    foxTip: 'Piège classique des annales DNB : une aire ne peut JAMAIS être négative ! Multiplie par |k|² = (−2)² = 4.',
  },
  {
    prompt: 'Observe ce cylindre de révolution de rayon r = 3 cm et de hauteur h = 10 cm. Quel est son volume exact ?',
    correct: '90π cm³',
    wrong: ['30π cm³', '60π cm³', '300π cm³'],
    geometryPayload: {
      shapeType: 'cylinder_3d',
      labels: { r: 'r = 3 cm', h: 'h = 10 cm' },
      caption: 'Cylindre de révolution',
    },
    ruleTitle: 'Volume d’un cylindre de révolution : V = π × r² × h',
    explanation: 'L’aire du disque de base vaut π × r² = π × 3² = 9π cm². En multipliant par la hauteur h = 10 cm, on obtient V = 9π × 10 = 90π cm³ (soit environ 282,7 cm³).',
    foxTip: 'Pour tout prisme droit ou cylindre, pas de division par 3 : Volume = Aire de la base × hauteur !',
  },
  {
    prompt: 'Cette boîte cylindrique a pour rayon r = 5 cm et hauteur h = 12 cm. Quelle est l’aire exacte de sa surface latérale (l’étiquette qui fait le tour) ?',
    correct: '120π cm²',
    wrong: ['60π cm²', '300π cm²', '25π cm²'],
    geometryPayload: {
      shapeType: 'cylinder_3d',
      labels: { r: 'r = 5 cm', h: 'h = 12 cm' },
      caption: 'Patron de la surface latérale du cylindre',
    },
    ruleTitle: 'Aire latérale d’un cylindre (rectangle déroulé)',
    explanation: 'Déroulée à plat, la surface latérale d’un cylindre est un rectangle de largeur h = 12 cm et de longueur égale au périmètre du disque (2 × π × r = 10π cm). Son aire vaut donc 10π × 12 = 120π cm².',
    foxTip: 'Visualise l’étiquette d’une boîte de conserve qu’on déroule : c’est un rectangle de dimensions (2πr) × h !',
  },
  {
    prompt: 'Observe ce cône de révolution de sommet S, de hauteur SO = 12 cm et de rayon de base r = 5 cm. Quel est son volume exact ?',
    correct: '100π cm³',
    wrong: ['300π cm³', '60π cm³', '20π cm³'],
    geometryPayload: {
      shapeType: 'cone_3d',
      labels: { S: 'S', O: 'O', h: '12 cm', r: '5 cm' },
      caption: 'Cône de révolution de hauteur [SO]',
    },
    ruleTitle: 'Volume d’un cône de révolution : V = (1/3) × π × r² × h',
    explanation: 'V = (1/3) × Aire_base × hauteur = (1/3) × π × 5² × 12 = (1/3) × 25π × 12 = 25π × 4 = 100π cm³.',
    foxTip: 'Solide « pointu » (pyramide ou cône) → n’oublie jamais de DIVISER PAR 3 : V = (Base × hauteur) / 3 !',
  },
  {
    prompt: 'Dans ce même cône de révolution de hauteur SO = 12 cm et de rayon r = 5 cm, combien mesure la génératrice (segment reliant S au bord du disque de base) ?',
    correct: '13 cm',
    wrong: ['17 cm', '7 cm', '√119 cm'],
    geometryPayload: {
      shapeType: 'cone_3d',
      labels: { S: 'S', O: 'O', h: '12 cm', r: '5 cm' },
      caption: 'Le triangle formé par la hauteur, le rayon et la génératrice est rectangle en O',
    },
    ruleTitle: 'Calcul de la génératrice d’un cône par Pythagore',
    explanation: 'La hauteur [SO] est perpendiculaire au rayon de la base : ils forment un triangle rectangle en O dont l’hypoténuse est la génératrice g. Par Pythagore : g² = 12² + 5² = 144 + 25 = 169, donc g = √169 = 13 cm.',
    foxTip: 'Questions croisées très fréquentes au DNB : utiliser Pythagore dans la coupe du cône pour trouver la hauteur ou la génératrice !',
  },
  {
    prompt: 'Observe cette sphère de centre O et de rayon r = 3 cm. Quelle est l’aire exacte de sa surface extérieure ?',
    correct: '36π cm²',
    wrong: ['12π cm²', '108π cm²', '9π cm²'],
    geometryPayload: {
      shapeType: 'sphere_3d',
      labels: { r: 'r = 3 cm' },
      caption: 'Sphère de centre O et de rayon 3 cm',
    },
    ruleTitle: 'Aire d’une sphère : A = 4 × π × r²',
    explanation: 'L’aire d’une sphère de rayon r vaut A = 4 × π × r² = 4 × π × 3² = 4 × 9π = 36π cm² (alors que le volume de la boule de rayon 3 cm vaut elle aussi (4/3)×π×27 = 36π, mais en cm³ !).',
    foxTip: 'Ne confonds pas l’unité et l’exposant : Aire = 4πr² (en cm²) ; Volume = (4/3)πr³ (en cm³) !',
  },
  {
    prompt: 'Ce ballon sphérique a un rayon r = 15 cm. Combien de litres d’air contient-il approximativement ? (On rappelle 1 L = 1 dm³ = 1 000 cm³ et π ≈ 3,14)',
    correct: 'Environ 14,1 L',
    wrong: ['Environ 141 L', 'Environ 4,5 L', 'Environ 2,8 L'],
    geometryPayload: {
      shapeType: 'sphere_3d',
      labels: { r: 'r = 15 cm' },
      caption: 'Conversion de volume cm³ → Litres',
    },
    ruleTitle: 'Volume d’une boule et conversion en litres',
    explanation: 'V = (4/3) × π × 15³ = (4/3) × π × 3 375 = 4 500π ≈ 14 137 cm³. Comme 1 L = 1 000 cm³, cela représente environ 14,14 L, soit 14,1 L.',
    foxTip: 'Conversion indispensable au Brevet : 1 m³ = 1 000 L ; 1 dm³ = 1 L ; 1 000 cm³ = 1 L !',
  },
];

const GEOMETRIE_QCM: RawBrevetMathQcm[] = [
  [
    'Soit ABC un triangle rectangle en A tel que BC = 13 cm et AB = 5 cm. Combien mesure le côté [AC] ?',
    '12 cm',
    '√194 cm',
    '8 cm',
    '18 cm',
    'Théorème de Pythagore (calcul d’un côté de l’angle droit)',
    'L’hypoténuse est [BC] (opposée à l’angle droit A). On a BC² = AB² + AC², donc AC² = BC² − AB² = 169 − 25 = 144, soit AC = √144 = 12 cm.',
    'Repère TOUJOURS l’hypoténuse en premier : si tu cherches un côté de l’angle droit, tu dois faire une SOUSTRACTION de carrés !'
  ],
  [
    'Un triangle RST a pour dimensions RS = 7 cm, RT = 24 cm et ST = 25 cm. Que peut-on affirmer ?',
    'RST est rectangle en R d’après la réciproque du théorème de Pythagore',
    'RST est rectangle en S d’après la réciproque du théorème de Pythagore',
    'RST n’est pas un triangle rectangle',
    'RST est rectangle en T d’après le théorème de Pythagore',
    'Réciproque du théorème de Pythagore',
    'Le plus grand côté est [ST] : d’une part ST² = 25² = 625 ; d’autre part RS² + RT² = 7² + 24² = 49 + 576 = 625. Comme ST² = RS² + RT², RST est rectangle en R (sommet opposé à [ST]).',
    'En rédaction DNB, calcule SÉPARÉMENT « D’une part ST² = ... » et « D’autre part RS² + RT² = ... » avant de conclure à l’égalité !'
  ],
  [
    'Un triangle MNP vérifie MN = 4 cm, NP = 6 cm et MP = 7 cm. Ce triangle est-il rectangle ?',
    'Non, car 7² ≠ 4² + 6² (49 ≠ 52)',
    'Oui, car 4 + 6 > 7',
    'Oui, il est rectangle en N',
    'On ne peut pas savoir sans rapporteur',
    'Contraposée du théorème de Pythagore',
    'Le plus grand côté est [MP] avec MP² = 49. Or MN² + NP² = 16 + 36 = 52. Comme MP² ≠ MN² + NP², l’égalité de Pythagore n’est pas vérifiée : MNP n’est pas rectangle.',
    'Quand l’égalité n’est pas vérifiée, cite « l’égalité de Pythagore n’est pas vérifiée » (contraposée), et non la réciproque !'
  ],
  [
    'Dans un triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). On donne AM = 4 cm, AB = 10 cm et BC = 15 cm. Combien mesure [MN] ?',
    '6 cm',
    '9 cm',
    '37,5 cm',
    '5 cm',
    'Théorème de Thalès (configuration triangles emboîtés)',
    'D’après le théorème de Thalès : AM / AB = AN / AC = MN / BC, soit 4 / 10 = MN / 15. Par produit en croix : MN = (4 × 15) / 10 = 60 / 10 = 6 cm.',
    'Écris tous les côtés du petit triangle AMN en haut des fractions, et ceux du grand triangle ABC en bas (sommet commun A) !'
  ],
  [
    'Les droites (BM) et (CN) sont sécantes en A et (BC) // (MN) (configuration papillon). On a AB = 3 cm, AM = 7,5 cm et AN = 10 cm. Combien mesure [AC] ?',
    '4 cm',
    '25 cm',
    '5,5 cm',
    '2,25 cm',
    'Théorème de Thalès (configuration papillon)',
    'D’après le théorème de Thalès : AB / AM = AC / AN = BC / MN, donc 3 / 7,5 = AC / 10. Ainsi AC = (3 × 10) / 7,5 = 30 / 7,5 = 4 cm.',
    'En configuration papillon, pars toujours du point d’intersection A des deux sécantes pour former tes rapports (AB/AM = AC/AN) !'
  ],
  [
    'Les points A, M, B d’une part et A, N, C d’autre part sont alignés dans le même ordre, avec AM = 6 cm, AB = 9 cm, AN = 8 cm et AC = 12 cm. Les droites (MN) et (BC) sont-elles parallèles ?',
    'Oui, car AM/AB = AN/AC = 2/3 et les points sont alignés dans le même ordre',
    'Non, car 6 × 8 ≠ 9 × 12',
    'Oui, d’après la réciproque de Pythagore',
    'Non, car AM/AN ≠ AB/BC',
    'Réciproque du théorème de Thalès',
    'D’une part AM / AB = 6 / 9 = 2/3. D’autre part AN / AC = 8 / 12 = 2/3. Les rapports sont égaux et les points sont alignés dans le même ordre, donc (MN) // (BC).',
    'N’oublie jamais la phrase indispensable au Brevet : « les points A, M, B et A, N, C sont alignés dans le même ordre » !'
  ],
  [
    'Dans un triangle ABC rectangle en A, quelle est la formule donnant le sinus de l’angle aigu ABC ?',
    'sin(ABC) = AC / BC',
    'sin(ABC) = AB / BC',
    'sin(ABC) = AC / AB',
    'sin(ABC) = BC / AC',
    'Trigonométrie dans le triangle rectangle (SOH-CAH-TOA)',
    'L’angle droit est en A, donc l’hypoténuse est [BC]. Pour l’angle en B, le côté opposé est [AC] et l’adjacent est [AB]. Or Sinus = Opposé / Hypoténuse = AC / BC.',
    'Retiens la formule magique « CAH - SOH - TOA » : Cos = Adj/Hyp ; Sin = Opp/Hyp ; Tan = Opp/Adj !'
  ],
  [
    'Dans un triangle DEF rectangle en D, l’hypoténuse mesure EF = 10 cm et l’angle DEF mesure 60°. Sachant que cos(60°) = 0,5, combien mesure [DE] ?',
    '5 cm',
    '20 cm',
    '8,66 cm',
    '10,5 cm',
    'Calculer une longueur avec le cosinus',
    '[DE] est le côté adjacent à l’angle DEF et [EF] est l’hypoténuse : cos(DEF) = DE / EF, donc DE = EF × cos(60°) = 10 × 0,5 = 5 cm.',
    'Vérifie toujours que ta calculatrice est réglée en mode DEGRÉS (DEG) le matin de l’épreuve du Brevet !'
  ],
  [
    'Soit GHI un triangle rectangle en G tel que GI = 7 cm et GH = 7 cm. Quelle est la mesure de l’angle GHI ?',
    '45°',
    '30°',
    '60°',
    '90°',
    'Calculer un angle aigu avec la tangente (arctan)',
    'tan(GHI) = Côté opposé / Côté adjacent = GI / GH = 7 / 7 = 1. L’angle aigu dont la tangente vaut 1 est arctan(1) = 45° (triangle rectangle isocèle).',
    'Pour trouver une longueur on utilise cos/sin/tan ; pour trouver un ANGLE on utilise Arccos / Arcsin / Arctan (touche 2nde) !'
  ],
  [
    'Dans un triangle RST rectangle en R, l’angle RST mesure 30° et le côté opposé RT = 6 cm. Sachant que sin(30°) = 0,5, combien mesure l’hypoténuse [ST] ?',
    '12 cm',
    '3 cm',
    '6,5 cm',
    '9 cm',
    'Calculer l’hypoténuse en trigonométrie',
    'sin(RST) = RT / ST, soit 0,5 = 6 / ST. Par produit en croix : ST = 6 ÷ 0,5 = 12 cm.',
    'Contrôle de cohérence : l’hypoténuse est TOUJOURS le plus grand côté du triangle rectangle (3 cm était impossible car < 6 cm) !'
  ],
  [
    'Quelle transformation géométrique fait glisser une figure sans la tourner ni la déformer, selon une direction, un sens et une longueur donnés ?',
    'Une translation',
    'Une rotation',
    'Une symétrie centrale',
    'Une homothétie',
    'Reconnaître une translation',
    'La translation correspond à un glissement rectiligne défini par un vecteur (par exemple la translation qui transforme A en B). Elle conserve les longueurs, les angles et les aires.',
    'Compare les effets sur la figure : aucune rotation, aucun retournement par pliage, ni aucun changement de taille — la figure se déplace simplement en bloc selon un vecteur.'
  ],
  [
    'Soit ABCDEF un hexagone régulier de centre O (sommets nommés dans le sens inverse des aiguilles d’une montre). Quelle est l’image du sommet A par la rotation de centre O et d’angle 120° dans ce même sens ?',
    'Le point C',
    'Le point B',
    'Le point D',
    'Le point E',
    'Rotation dans un polygone régulier',
    'Dans un hexagone régulier (6 côtés), l’angle au centre entre deux sommets consécutifs vaut 360° ÷ 6 = 60°. Une rotation de 120° (= 2 × 60°) décale donc de 2 sommets : A → B → C.',
    'Dans un polygone régulier à n côtés, calcule toujours d’abord l’angle élémentaire au centre : 360° ÷ n !'
  ],
  [
    'Une figure F subit une homothétie de centre O et de rapport k = −2. Quelle description de la figure image F’ est exacte ?',
    'F’ est de l’autre côté de O (retournée) et ses longueurs sont multipliées par 2',
    'F’ est du même côté de O et ses longueurs sont divisées par 2',
    'F’ est de l’autre côté de O et c’est une réduction de rapport 2',
    'Une homothétie ne peut pas avoir un rapport négatif',
    'Homothétie de rapport négatif',
    'Le signe « − » signifie que la figure passe de l’autre côté du centre O (avec inversion d’orientation). Comme |k| = |−2| = 2 > 1, c’est un agrandissement de facteur 2.',
    'Ne confonds pas signe et taille : c’est |k| > 1 qui dit agrandissement et |k| < 1 qui dit réduction ; le signe « − » indique seulement l’inversion par rapport à O !'
  ],
  [
    'Un parc a une aire réelle de 50 m². On le représente sur une maquette à l’échelle 1/5 (réduction de rapport k = 0,2). Quelle est l’aire du parc sur la maquette ?',
    '2 m²',
    '10 m²',
    '0,4 m²',
    '25 m²',
    'Effet d’une réduction sur les aires (× k²)',
    'Lors d’une réduction de rapport k = 0,2, les aires sont multipliées par k² = (0,2)² = 0,04. L’aire sur la maquette vaut donc 50 × 0,04 = 2 m².',
    'Piège très fréquent : multiplier l’aire par k (10 m²) au lieu de k² (2 m²). Une aire est en m², donc le rapport est au carré (k²) !'
  ],
  [
    'Quel est le volume exact d’un cylindre de révolution de rayon r = 3 cm et de hauteur h = 10 cm ?',
    '90π cm³',
    '30π cm³',
    '60π cm³',
    '300π cm³',
    'Volume d’un cylindre de révolution',
    'Le volume d’un cylindre est Aire_base × hauteur = π × r² × h = π × 3² × 10 = 90π cm³.',
    'Cylindre ou prisme droit (solides « droits » non pointus) : V = Aire de la base × hauteur. Pyramide ou cône (solides « pointus ») : on divise par 3 !'
  ],
  [
    'Quel est le volume exact d’un cône de révolution de rayon de base r = 3 cm et de hauteur h = 8 cm ?',
    '24π cm³',
    '72π cm³',
    '16π cm³',
    '8π cm³',
    'Volume d’un cône de révolution',
    'V = (1/3) × Aire_base × hauteur = (1/3) × π × r² × h = (1/3) × π × 9 × 8 = 3 × 8 × π = 24π cm³.',
    'Dès que le solide a un sommet pointu (pyramide ou cône), pense immédiatement au facteur 1/3 dans la formule du volume !'
  ],
  [
    'Un bassin de récupération d’eau de pluie a un volume de 36 m³. Quelle capacité en litres cela représente-t-il ?',
    '36 000 L',
    '360 L',
    '3 600 L',
    '36 L',
    'Conversion entre volumes (m³, dm³) et capacités (Litres)',
    'On sait que 1 dm³ = 1 L et 1 m³ = 1 000 dm³ = 1 000 L. Par conséquent, 36 m³ = 36 × 1 000 = 36 000 L.',
    'Ancrage indispensable à connaître par cœur : 1 L = 1 dm³ et 1 m³ = 1 000 L (3 colonnes par unité au cube) !'
  ],
  [
    'On coupe une pyramide de hauteur 12 cm et de base carrée d’aire 36 cm² par un plan parallèle à la base situé à 4 cm du sommet. Quelle est l’aire de la section obtenue ?',
    '4 cm²',
    '12 cm²',
    '9 cm²',
    '1,33 cm²',
    'Section d’une pyramide par un plan parallèle à la base',
    'La section est une réduction de la base de rapport k = 4 / 12 = 1/3. Son aire vaut donc Aire_base × k² = 36 × (1/3)² = 36 / 9 = 4 cm².',
    'Coupe parallèle à la base d’une pyramide ou d’un cône = réduction de rapport k = (petite hauteur) / (grande hauteur) !'
  ],
  [
    'On coupe une sphère de centre O et de rayon 5 cm par un plan situé à 3 cm du centre O. Quelle est la nature et le rayon de la section ?',
    'Un cercle de rayon 4 cm',
    'Un cercle de rayon 2 cm',
    'Un cercle de rayon 5 cm',
    'Un disque de rayon √34 cm',
    'Section d’une sphère par un plan',
    'La section d’une sphère par un plan est un cercle de centre H. Dans le triangle OHA rectangle en H (OA = 5 cm, OH = 3 cm), Pythagore donne HA² = 5² − 3² = 16, donc r = 4 cm.',
    'Fais toujours le petit croquis en coupe : le rayon R de la sphère est l’hypoténuse du triangle rectangle formé avec la distance OH et le rayon r de la section !'
  ],
  [
    'Pour se repérer à la surface de la sphère terrestre, quelles sont les deux lignes de référence de latitude 0° et de longitude 0° ?',
    'L’Équateur (latitude 0°) et le méridien de Greenwich (longitude 0°)',
    'Le tropique du Cancer (latitude 0°) et l’Équateur (longitude 0°)',
    'Le pôle Nord (latitude 0°) et le méridien de Paris (longitude 0°)',
    'Le cercle polaire (latitude 0°) et l’axe des pôles (longitude 0°)',
    'Repérage sur la sphère : latitude et longitude',
    'La latitude mesure l’angle Nord/Sud (de 0° à 90°) par rapport à l’Équateur ; la longitude mesure l’angle Est/Ouest (de 0° à 180°) par rapport au méridien de Greenwich.',
    'Latitude = parallèles (Nord ou Sud, max 90°) ; Longitude = méridiens (Est ou Ouest, max 180°).'
  ],
  [
    'Le triangle ABC possède deux angles de 40° et 65°. Le triangle DEF possède deux angles de 65° et 75°. Ces deux triangles sont-ils semblables ?',
    'Oui, car leurs trois angles sont égaux deux à deux (40°, 65° et 75°)',
    'Non, car ils n’ont qu’un seul angle égal (65°)',
    'On ne peut pas savoir sans connaître les longueurs des côtés',
    'Seulement s’ils ont exactement la même aire',
    'Triangles semblables et somme des angles d’un triangle',
    'La somme des angles d’un triangle vaut 180°. Dans ABC, le 3e angle mesure 180° − (40° + 65°) = 75°. ABC et DEF ont donc les mêmes mesures d’angles (40°, 65°, 75°) : ils sont semblables.',
    'Avant de dire que deux triangles n’ont pas les mêmes angles, calcule toujours le 3e angle avec 180° − (somme des deux autres) !'
  ],
];

// ============================================================================
// 4. STATISTIQUES ET PROBABILITÉS (20 questions : dnb_math_074 -> dnb_math_093)
// ============================================================================
const STATS_PROBAS_QCM: RawBrevetMathQcm[] = [
  [
    'Aux cinq derniers devoirs de mathématiques, Yanis a obtenu : 11 ; 14 ; 9 ; 16 ; 15. Quelle est sa moyenne ?',
    '13',
    '14',
    '12,5',
    '13,5',
    'Moyenne arithmétique simple',
    'On additionne toutes les valeurs puis on divise par l’effectif total (5) : (11 + 14 + 9 + 16 + 15) ÷ 5 = 65 ÷ 5 = 13.',
    'À la calculatrice, mets bien la somme entre parenthèses avant de diviser par l’effectif total, sinon seule la dernière note est divisée !'
  ],
  [
    'Lors d’un test sur 20, les notes d’un groupe sont : 8 (effectif 2), 12 (effectif 5) et 15 (effectif 3). Quelle est la moyenne pondérée de ce groupe ?',
    '12,1',
    '11,67',
    '12',
    '12,5',
    'Moyenne pondérée par les effectifs',
    'Effectif total = 2 + 5 + 3 = 10 élèves. Somme pondérée = 2×8 + 5×12 + 3×15 = 16 + 60 + 45 = 121. Moyenne = 121 ÷ 10 = 12,1.',
    'Divise toujours par la SOMME DES EFFECTIFS (10 élèves), jamais par le nombre de colonnes (3 notes différentes) !'
  ],
  [
    'Après 3 contrôles de même coefficient où elle a eu 11, 13 et 10, quelle note Chloé doit-elle obtenir au 4e contrôle pour avoir exactement 12 de moyenne ?',
    '14',
    '12',
    '15',
    '13',
    'Utiliser la moyenne pour retrouver une valeur manquante',
    'Pour avoir 12 de moyenne sur 4 notes, la somme des 4 notes doit valoir 4 × 12 = 48. Elle totalise déjà 11 + 13 + 10 = 34 ; il lui faut donc 48 − 34 = 14.',
    'Astuce rapide : Somme totale = Moyenne × Effectif total !'
  ],
  [
    'Voici les températures maximales (en °C) relevées pendant 7 jours : 14 ; 9 ; 18 ; 11 ; 15 ; 10 ; 17. Quelle est la médiane de cette série ?',
    '14 °C',
    '11 °C',
    '13,4 °C',
    '9 °C',
    'Médiane d’une série à effectif impair',
    'On range D’ABORD les 7 valeurs par ordre croissant : 9 ; 10 ; 11 ; 14 ; 15 ; 17 ; 18. L’effectif est 7 (impair), la médiane est la 4e valeur ((7+1)/2 = 4) : 14 °C.',
    'Erreur n°1 au Brevet en statistiques : oublier de trier la série dans l’ordre croissant avant de chercher la valeur centrale (ici 11 était un piège) !'
  ],
  [
    'Voici 6 salaires mensuels (en €) déjà triés par ordre croissant : 1 600 ; 1 750 ; 1 800 ; 2 000 ; 2 100 ; 4 500. Quelle est la médiane de cette série ?',
    '1 900 €',
    '1 800 €',
    '2 291,67 €',
    '2 900 €',
    'Médiane d’une série à effectif pair',
    'Avec 6 valeurs (pair), on partage en deux groupes de 3 valeurs : la médiane se situe entre la 3e valeur (1 800) et la 4e valeur (2 000), soit (1 800 + 2 000) / 2 = 1 900 €.',
    'L’effectif total est pair (6 valeurs déjà rangées) : la médiane partage la série en deux groupes de 3 et se calcule en faisant la demi-somme de la 3e et de la 4e valeur.'
  ],
  [
    'On interroge 25 élèves sur le nombre de livres lus ce mois-ci : 0 livre (3 élèves), 1 livre (7 élèves), 2 livres (6 élèves), 3 livres (5 élèves), 4 livres (4 élèves). Quelle est la médiane ?',
    '2 livres',
    '1 livre',
    '2,5 livres',
    '6 livres',
    'Médiane à partir d’un tableau d’effectifs',
    'Effectif total N = 25, donc la médiane est la 13e valeur ((25 + 1) / 2 = 13). Effectifs cumulés : 3 (pour 0), 10 (jusqu’à 1), 16 (jusqu’à 2). La 13e valeur est donc 2 livres.',
    'Ajoute une ligne « Effectifs cumulés croissants » au brouillon pour repérer instantanément dans quelle colonne tombe le rang médian !'
  ],
  [
    'Lors d’une course de 10 km, le temps médian des participants est de 48 minutes. Comment interprète-t-on ce résultat ?',
    'Au moins 50 % des coureurs ont mis 48 min ou moins, et au moins 50 % ont mis 48 min ou plus',
    'La somme des temps divisée par le nombre de coureurs vaut 48 min',
    'L’écart entre le premier et le dernier coureur est de 48 min',
    'La majorité des coureurs a mis exactement 48 min',
    'Interpréter une médiane en contexte',
    'Par définition, la médiane partage la population ordonnée en deux sous-groupes de même effectif (au moins la moitié ≤ médiane et au moins la moitié ≥ médiane).',
    'Pour rédiger l’interprétation d’une médiane au Brevet, utilise toujours l’expression clé : « Au moins 50 % (ou la moitié) de... » !'
  ],
  [
    'Lors d’un concours de lancer de javelot, les performances (en m) sont : 32,4 ; 28,5 ; 41,2 ; 35,0 ; 29,8. Quelle est l’étendue de cette série ?',
    '12,7 m',
    '2,6 m',
    '33,38 m',
    '35,0 m',
    'Calculer l’étendue d’une série statistique',
    'L’étendue mesure la dispersion entre les valeurs extrêmes : Étendue = Maximum − Minimum = 41,2 − 28,5 = 12,7 m.',
    'Attention à ne pas soustraire la dernière valeur à la première (29,8 et 32,4) : cherche bien le VRAI maximum et le VRAI minimum !'
  ],
  [
    'Dans un club multisport de 80 adhérents, 28 pratiquent le badminton. Quelle est la fréquence en pourcentage des joueurs de badminton ?',
    '35 %',
    '28 %',
    '52 %',
    '22,4 %',
    'Fréquence en pourcentage',
    'Fréquence = (Effectif / Effectif total) × 100 = (28 / 80) × 100 = (7 / 20) × 100 = 35 %.',
    'Fréquence décimale = effectif ÷ total (entre 0 et 1) ; fréquence en % = multiplie par 100 !'
  ],
  [
    'Une urne opaque contient 5 boules rouges, 3 boules vertes et 4 boules bleues indiscernables au toucher. On tire une boule au hasard. Quelle est la probabilité de tirer une boule verte ?',
    '1/4',
    '3/9',
    '1/3',
    '3/5',
    'Probabilité dans une situation d’équiprobabilité',
    'Il y a au total 5 + 3 + 4 = 12 boules équiprobables, dont 3 vertes. P(Verte) = 3 / 12 = 1 / 4 (soit 0,25 ou 25 %).',
    'Calcule toujours le nombre TOTAL de boules au dénominateur (ne divise pas par les boules non vertes 3/9) !'
  ],
  [
    'La météo annonce une probabilité de pluie égale à 0,35 demain. Quelle est la probabilité de l’événement contraire « il ne pleuvra pas demain » ?',
    '0,65',
    '0,75',
    '-0,35',
    '1,35',
    'Probabilité de l’événement contraire : P(Ā) = 1 − P(A)',
    'La somme des probabilités d’un événement et de son événement contraire vaut toujours 1 : 1 − 0,35 = 0,65.',
    'Dès que l’énoncé contient une négation ou « au moins un », pense à l’événement contraire : P(contraire) = 1 − P(événement) !'
  ],
  [
    'Parmi les quatre nombres suivants, lequel NE PEUT EN AUCUN CAS représenter une probabilité ?',
    '1,2',
    '0',
    '1',
    '3/8',
    'Encadrement d’une probabilité (0 ≤ p ≤ 1)',
    'Une probabilité est toujours un nombre compris entre 0 (événement impossible) et 1 (événement certain). Or 1,2 > 1 : c’est impossible !',
    'Contrôle réflexe au Brevet : si tu trouves une probabilité négative ou supérieure à 1 (ou > 100 %), tu as forcément inversé ta fraction !'
  ],
  [
    'On tire au hasard un jeton parmi 20 jetons numérotés de 1 à 20. Quelle est la probabilité d’obtenir un nombre premier ?',
    '2/5',
    '9/20',
    '1/2',
    '7/20',
    'Probabilités croisées avec l’arithmétique (nombres premiers)',
    'Les nombres premiers entre 1 et 20 sont : 2, 3, 5, 7, 11, 13, 17 et 19 (attention : 1 n’est pas premier !). Il y a 8 issues favorables sur 20, soit 8/20 = 2/5.',
    'Rappel vital : 1 N’EST PAS un nombre premier (il n’a qu’un seul diviseur), et 2 est le seul nombre premier pair !'
  ],
  [
    'On fait tourner une roue équilibrée partagée en 10 secteurs numérotés de 1 à 10. Quelle est la probabilité d’obtenir un multiple de 3 OU le numéro 10 ?',
    '2/5',
    '3/10',
    '1/2',
    '3/100',
    'Probabilité de la réunion de deux événements incompatibles',
    'Les multiples de 3 entre 1 et 10 sont {3 ; 6 ; 9} (3 issues). En ajoutant l’issue disjointe {10}, on a 4 issues favorables sur 10, soit 4/10 = 2/5.',
    'Liste proprement toutes les issues favorables entre accolades au brouillon pour ne compter aucune issue deux fois !'
  ],
  [
    'Dans une classe de 30 élèves (16 filles et 14 garçons), 10 filles et 8 garçons sont demi-pensionnaires ; les autres sont externes. On choisit un élève au hasard. Quelle est la probabilité que ce soit un garçon externe ?',
    '1/5',
    '6/14',
    '8/30',
    '2/5',
    'Tableau à double entrée et probabilités',
    'Sur 14 garçons, 8 sont demi-pensionnaires, donc 14 − 8 = 6 garçons sont externes. Comme on choisit parmi toute la classe (30 élèves), P = 6 / 30 = 1 / 5.',
    'Lis attentivement parmi QUEL groupe on tire au hasard : « un élève de la classe » → dénominateur 30 ; « parmi les garçons » → dénominateur 14 !'
  ],
  [
    'On lance une pièce de monnaie équilibrée deux fois de suite. Quelle est la probabilité d’obtenir exactement une fois « Pile » et une fois « Face » (dans n’importe quel ordre) ?',
    '1/2',
    '1/3',
    '1/4',
    '3/4',
    'Expérience aléatoire à deux épreuves (arbre des possibles)',
    'Les 4 issues équiprobables sont : (Pile ; Pile), (Pile ; Face), (Face ; Pile) et (Face ; Face). Deux issues conviennent sur 4, soit 2/4 = 1/2.',
    'Ne dis jamais « il y a 3 cas : 2 Piles, 2 Faces ou 1 de chaque donc 1/3 » ! Dessine un arbre : (P ; F) et (F ; P) sont deux branches distinctes !'
  ],
  [
    'On lance deux dés cubiques équilibrés (faces de 1 à 6) et on additionne les deux nombres obtenus. Quelle est la probabilité d’obtenir une somme égale à 7 ?',
    '1/6',
    '1/12',
    '7/36',
    '1/11',
    'Tableau à double entrée pour une expérience à deux épreuves',
    'Il y a 6 × 6 = 36 couples équiprobables. Ceux de somme 7 sont (1;6), (2;5), (3;4), (4;3), (5;2) et (6;1), soit 6 couples. La probabilité vaut 6 / 36 = 1 / 6.',
    'Avec deux dés à 6 faces, construis un tableau 6 × 6 (= 36 cases équiprobables) : 7 est la somme la plus fréquente !'
  ],
  [
    'Un sac contient 2 jetons noirs et 3 jetons blancs. On tire un jeton, on le REMET dans le sac, puis on tire un second jeton. Quelle est la probabilité de tirer deux jetons noirs ?',
    '4/25',
    '2/25',
    '1/10',
    '4/5',
    'Tirages successifs AVEC remise',
    'Avec remise, chaque tirage comporte 5 jetons dont 2 noirs (2/5). Sur les 5 × 5 = 25 couples équiprobables, 2 × 2 = 4 sont (Noir ; Noir), soit (2/5) × (2/5) = 4/25.',
    'Souligne tout de suite dans l’énoncé s’il y a « AVEC remise » ou « SANS remise » : cela change tout le deuxième tirage !'
  ],
  [
    'Une poche contient 2 billes rouges et 2 billes bleues. On tire une bille, on NE la remet PAS, puis on en tire une seconde. Quelle est la probabilité de tirer deux billes rouges ?',
    '1/6',
    '1/4',
    '1/2',
    '1/3',
    'Tirages successifs SANS remise',
    'Au 1er tirage, la probabilité d’avoir une bille rouge est 2/4 = 1/2. Il ne reste alors plus qu’1 bille rouge sur 3 billes au 2e tirage (1/3). Donc P = (1/2) × (1/3) = 1/6.',
    'Sans remise, le nombre total de billes diminue de 1 au second tirage (de 4 à 3) : n’oublie pas de mettre à jour le dénominateur !'
  ],
  [
    'On simule sur tableur 10 000 lancers d’un dé équilibré à 6 faces. Autour de quelle valeur va se stabiliser la fréquence d’apparition de la face « 6 » ?',
    'Environ 1/6 (soit environ 0,167 ou 16,7 %)',
    'Exactement 0,5 (50 %)',
    'Environ 0,6 (60 %)',
    'Environ 1/10 000',
    'Stabilisation des fréquences vers la probabilité théorique',
    'Lorsqu’on répète un très grand nombre de fois une expérience aléatoire identique, la fréquence observée d’une issue se stabilise autour de sa probabilité théorique (ici 1/6 ≈ 0,167).',
    'C’est le lien fondamental entre statistiques et probabilités : pour un grand échantillon, Fréquence observée ≈ Probabilité théorique.'
  ],
];

// ============================================================================
// 5. ALGORITHMIQUE & PROGRAMMATION (19 questions : 14 QCM + 5 Reorder : dnb_math_094 -> dnb_math_112)
// ============================================================================
const ALGO_PROGRAMMATION_QCM: RawBrevetMathQcm[] = [
  [
    'Un script exécute dans l’ordre : [mettre x à 5] ; [mettre y à (x + 3)] ; [mettre x à (2 * y)]. Quelle est la valeur finale de la variable x ?',
    '16',
    '13',
    '10',
    '8',
    'Affectations successives de variables',
    'Étape 1 : x = 5. Étape 2 : y = 5 + 3 = 8. Étape 3 : la nouvelle valeur de x écrase l’ancienne et vaut 2 × 8 = 16.',
    'Au brouillon, trace un petit tableau avec une colonne par variable (x | y) et barre l’ancienne valeur dès qu’un bloc « mettre à » est exécuté !'
  ],
  [
    'On exécute le script Scratch suivant : [mettre score à 10] puis [répéter 4 fois : ajouter 7 à score]. Quelle valeur contient la variable score à la fin ?',
    '38',
    '17',
    '28',
    '70',
    'Boucle bornée « répéter n fois » (addition itérée)',
    'On part de 10 et on ajoute 7 quatre fois de suite : 10 + 4 × 7 = 10 + 28 = 38 (étapes : 17 → 24 → 31 → 38).',
    'Ne confonds pas « ajouter 7 à score » (qui additionne +7) et « mettre score à 7 » (qui écrase la valeur par 7) !'
  ],
  [
    'On exécute : [mettre u à 3] puis [répéter 3 fois : mettre u à (u * 2)]. Quelle est la valeur finale de u ?',
    '24',
    '18',
    '9',
    '12',
    'Boucle bornée « répéter n fois » (multiplication itérée)',
    'Départ : u = 3. Tour 1 : u = 3 × 2 = 6. Tour 2 : u = 6 × 2 = 12. Tour 3 : u = 12 × 2 = 24 (soit 3 × 2³ = 24).',
    'Doubler 3 fois de suite, c’est multiplier par 2 × 2 × 2 = 8 (et non par 3 × 2 = 6) !'
  ],
  [
    'Un script demande un entier n, puis exécute : [si (n > 10) alors dire (2 * n) sinon dire (n + 5)]. Qu’affiche le lutin si l’utilisateur saisit n = 10 ?',
    '15',
    '20',
    '10',
    'Rien (erreur)',
    'Structure conditionnelle « si ... alors ... sinon » et inégalité stricte',
    'Pour n = 10, le test strict « 10 > 10 » est FAUX ! Le programme exécute donc le bloc « sinon » : 10 + 5 = 15.',
    'En programmation Scratch, « n > 10 » est strictement supérieur : pour n = 10 la condition est fausse et bascule dans le « sinon » !'
  ],
  [
    'Dans Scratch, quel angle doit-on inscrire dans [répéter 3 fois : avancer de 100 pas ; tourner à gauche de ... degrés] pour tracer un triangle équilatéral fermé ?',
    '120 degrés',
    '60 degrés',
    '90 degrés',
    '180 degrés',
    'Tracé géométrique Scratch : angle extérieur vs angle intérieur',
    'Chaque angle intérieur d’un triangle équilatéral mesure 60°, mais le lutin tourne de l’angle EXTÉRIEUR supplémentaire : 180° − 60° = 120° (et 3 × 120° = 360°, tour complet).',
    'Piège classique du DNB en Scratch : pour fermer un polygone régulier à n côtés, le lutin tourne de l’angle extérieur 360° ÷ n (et non de l’angle intérieur du polygone !).'
  ],
  [
    'Dans Scratch, on exécute : [stylo en position d’écriture] ; [répéter 6 fois : avancer de 50 pas ; tourner à droite de 60 degrés]. Quelle figure obtient-on et quel est son périmètre ?',
    'Un hexagone régulier de périmètre 300 pas',
    'Un hexagone régulier de périmètre 360 pas',
    'Un triangle équilatéral de périmètre 300 pas',
    'Un octogone régulier de périmètre 300 pas',
    'Polygone régulier tracé par une boucle Scratch',
    'On trace 6 côtés égaux de 50 pas en tournant de 60° à chaque sommet (6 × 60° = 360°, figure fermée) : c’est un hexagone régulier de périmètre 6 × 50 = 300 pas.',
    'Si (nombre de répétitions × angle de rotation) = 360°, le script trace un polygone régulier fermé !'
  ],
  [
    'Un script exécute : [mettre C à 20] ; [répéter 4 fois : tracer un carré de côté C ; ajouter 15 à C]. Combien mesure le côté du 4e et dernier carré tracé ?',
    '65 pas',
    '80 pas',
    '60 pas',
    '50 pas',
    'Suivre l’évolution d’une variable de longueur dans une boucle',
    '1er carré : C = 20 (puis C devient 35). 2e carré : C = 35 (puis C = 50). 3e carré : C = 50 (puis C = 65). 4e carré : tracé avec C = 65 pas (puis C passe à 80 après le tracé).',
    'Suis attentivement l’ordre des instructions dans la boucle : le carré est tracé AVANT d’augmenter C de 15. Liste la valeur de C au moment de chaque tracé (1er, 2e, 3e, 4e).'
  ],
  [
    'Voici un programme de calcul : « Choisir un nombre x ; soustraire 3 ; élever le résultat au carré ; soustraire 9 ». Quelle expression développée et réduite obtient-on ?',
    'x² − 6x',
    'x² − 18',
    'x²',
    'x² − 6x − 18',
    'Traduire un programme de calcul par une expression littérale',
    'Le programme donne (x − 3)² − 9 = (x − 3)(x − 3) − 9 = (x² − 3x − 3x + 9) − 9 = x² − 6x (ou par a² − b² : (x − 3 − 3)(x − 3 + 3) = (x − 6)x = x² − 6x).',
    'Teste avec un nombre simple, par exemple x = 5 : (5 − 3)² − 9 = 4 − 9 = −5, et 5² − 6×5 = 25 − 30 = −5 !'
  ],
  [
    'Un programme de calcul effectue : « Choisir un nombre ; le multiplier par 4 ; soustraire 7 au résultat ». Quel nombre faut-il choisir au départ pour obtenir 25 ?',
    '8',
    '4,5',
    '93',
    '6,25',
    'Remonter un programme de calcul (ou résoudre une équation)',
    'En notant x le nombre de départ : 4x − 7 = 25, donc 4x = 32 et x = 32 ÷ 4 = 8. (En remontant à l’envers : (25 + 7) ÷ 4 = 8).',
    'Pour retrouver le nombre de départ d’un programme linéaire simple, remonte les opérations en sens inverse (ou pose l’équation f(x) = résultat) !'
  ],
  [
    'Dans Scratch, à quoi sert le test conditionnel [(n modulo 2) = 0] ?',
    'À tester si l’entier n est un nombre pair (divisible par 2)',
    'À tester si n est égal à 2',
    'À diviser le nombre n par 2',
    'À tester si n est un nombre négatif',
    'Opérateur « modulo » (reste de la division euclidienne)',
    '« a modulo b » renvoie le reste de la division euclidienne de a par b. Si (n modulo 2) = 0, le reste de la division par 2 est nul : n est donc pair.',
    'De manière générale : « (n modulo k) = 0 » signifie « n est un multiple de k (divisible par k) » !'
  ],
  [
    'Sur la scène Scratch, le lutin se trouve aux coordonnées (x = −30 ; y = 20). Il exécute [ajouter 50 à x] puis [mettre y à −10]. Quelles sont ses nouvelles coordonnées ?',
    '(x = 20 ; y = −10)',
    '(x = 20 ; y = 10)',
    '(x = 50 ; y = −10)',
    '(x = −80 ; y = 10)',
    'Coordonnées (x ; y) et différence entre « ajouter à » et « mettre à »',
    '« ajouter 50 à x » modifie x de −30 à −30 + 50 = 20. En revanche, « mettre y à −10 » remplace directement l’ordonnée par −10 (sans additionner).',
    'Lis chaque mot du bloc mouvement : « ajouter à x » = déplacement relatif ; « mettre y à » = position absolue directe !'
  ],
  [
    'Quel est l’intérêt principal de définir un « Nouveau bloc » personnalisé (sous-programme, par exemple [définir Motif]) dans Scratch ?',
    'Réutiliser une séquence d’instructions sans la recopier et rendre le script principal plus clair',
    'Accélérer la vitesse du processeur par dix',
    'Créer automatiquement une variable aléatoire',
    'Empêcher le stylo de changer de couleur',
    'Sous-programmes et blocs personnalisés',
    'Un bloc personnalisé regroupe plusieurs instructions sous un nom explicite : on peut ensuite l’appeler dans une boucle pour tracer une frise ou une rosace sans dupliquer le code.',
    'Au Brevet, un exercice Scratch comporte presque toujours un bloc « Motif » (carré, pétale, triangle) appelé ensuite dans une boucle du script principal !'
  ],
  [
    'On exécute le script : [mettre n à 1] ; [répéter jusqu’à ce que (n > 20) : mettre n à (n * 3)]. Quelle est la valeur de n à la sortie de la boucle ?',
    '27',
    '9',
    '21',
    '81',
    'Boucle non bornée « répéter jusqu’à ce que »',
    'Départ : n = 1 (1 > 20 faux → n = 3). Puis 3 > 20 faux → n = 9. Puis 9 > 20 faux → n = 27. Alors 27 > 20 est VRAI : la boucle s’arrête avec n = 27.',
    'Dans « répéter jusqu’à ce que (condition) », la boucle CONTINUE tant que la condition est fausse et S’ARRÊTE dès qu’elle devient vraie !'
  ],
  [
    'Un script contient : [mettre d à (nombre aléatoire entre 1 et 6)] ; [si (d > 4) alors dire "Gagné !" sinon dire "Perdu !"]. Quelle est la probabilité d’afficher "Gagné !" ?',
    '1/3',
    '1/2',
    '2/3',
    '1/6',
    'Bloc « nombre aléatoire » et probabilité',
    'Le bloc « nombre aléatoire entre 1 et 6 » choisit de façon équiprobable parmi {1, 2, 3, 4, 5, 6} (bornes incluses). Les valeurs vérifiant d > 4 sont 5 et 6 (2 issues sur 6), soit 2/6 = 1/3.',
    'Sache que dans Scratch, « nombre aléatoire entre a et b » inclut TOUJOURS les deux bornes a et b !'
  ],
];

const ALGO_ET_REDACTION_REORDER: RawBrevetMathReorder[] = [
  {
    prompt: 'Remets dans l’ordre exact les 5 briques de ce script Scratch permettant de tracer un carré de côté 100 pas :',
    scrambled: [
      'répéter 4 fois :',
      'puis tourner de 90 degrés.',
      'quand le drapeau vert est cliqué',
      'avancer de 100 pas,',
      'stylo en position d’écriture',
    ],
    ordered: [
      'quand le drapeau vert est cliqué',
      'stylo en position d’écriture',
      'répéter 4 fois :',
      'avancer de 100 pas,',
      'puis tourner de 90 degrés.',
    ],
    ruleTitle: 'Structure d’un script Scratch de tracé géométrique',
    explanation: 'Tout script démarre par un bloc événement (« quand le drapeau vert est cliqué »), abaisse le stylo avant la boucle, puis répète 4 fois le couple « avancer de 100 pas, puis tourner de 90 degrés ».',
    foxTip: 'Vérifie toujours que « stylo en position d’écriture » est placé AVANT la boucle de tracé, sinon le lutin se déplace sans rien dessiner !',
  },
  {
    prompt: 'Remets dans l’ordre logique les 4 instructions de cet algorithme qui demande un nombre x et affiche le résultat de (x + 4)² :',
    scrambled: [
      'Mettre résultat à x * x',
      'Afficher la variable résultat',
      'Demander un nombre et mettre x à réponse',
      'Ajouter 4 à x',
    ],
    ordered: [
      'Demander un nombre et mettre x à réponse',
      'Ajouter 4 à x',
      'Mettre résultat à x * x',
      'Afficher la variable résultat',
    ],
    ruleTitle: 'Séquence d’instructions d’un programme de calcul',
    explanation: 'Il faut d’abord récupérer la saisie dans x, lui ajouter 4 (x contient alors x + 4), élever cette nouvelle valeur au carré dans résultat, et enfin afficher résultat.',
    foxTip: 'Si tu inverses « Ajouter 4 à x » et « x * x », le programme calculerait x² + 4 au lieu de (x + 4)² !',
  },
  {
    prompt: 'Remets dans l’ordre méthodologique attendu au Brevet les 4 étapes de rédaction du théorème de Pythagore (dans ABC rectangle en A, avec AB = 3 et AC = 4) :',
    scrambled: [
      'Donc BC² = 3² + 4² = 9 + 16 = 25.',
      'On sait que le triangle ABC est rectangle en A.',
      'D’où BC = √25 = 5 cm (car BC > 0).',
      'D’après le théorème de Pythagore, on a BC² = AB² + AC².',
    ],
    ordered: [
      'On sait que le triangle ABC est rectangle en A.',
      'D’après le théorème de Pythagore, on a BC² = AB² + AC².',
      'Donc BC² = 3² + 4² = 9 + 16 = 25.',
      'D’où BC = √25 = 5 cm (car BC > 0).',
    ],
    ruleTitle: 'Rédaction type Brevet : Théorème de Pythagore',
    explanation: 'Une démonstration complète au DNB suit 4 temps : 1) Hypothèse (triangle rectangle et en quel sommet) → 2) Nom du théorème + égalité en lettres → 3) Calcul de BC² → 4) Racine carrée et unité.',
    foxTip: 'Cette structure en 4 lignes (« On sait que / D’après / Calcul / Conclusion avec unité ») te garantit le maximum de points de rédaction au Brevet !',
  },
  {
    prompt: 'Remets dans l’ordre méthodologique du Brevet les 4 étapes d’une rédaction du théorème de Thalès :',
    scrambled: [
      'En remplaçant par les longueurs connues : 4/10 = MN/15.',
      'Par produit en croix, MN = (4 × 15) / 10 = 6 cm.',
      'Les points A, M, B et A, N, C sont alignés et (MN) // (BC).',
      'D’après le théorème de Thalès, AM/AB = AN/AC = MN/BC.',
    ],
    ordered: [
      'Les points A, M, B et A, N, C sont alignés et (MN) // (BC).',
      'D’après le théorème de Thalès, AM/AB = AN/AC = MN/BC.',
      'En remplaçant par les longueurs connues : 4/10 = MN/15.',
      'Par produit en croix, MN = (4 × 15) / 10 = 6 cm.',
    ],
    ruleTitle: 'Rédaction type Brevet : Théorème de Thalès',
    explanation: 'Pour appliquer Thalès, il faut citer les deux hypothèses (alignement/sécantes ET parallélisme), écrire l’égalité des trois rapports littéraux, remplacer par les valeurs numériques, puis conclure par produit en croix.',
    foxTip: 'Sans la condition de parallélisme « (MN) // (BC) » écrite au début, le correcteur retire des points de justification !',
  },
  {
    prompt: 'Remets dans l’ordre logique les 4 étapes de résolution de l’équation 7x − 4 = 3x + 20 :',
    scrambled: [
      '4x = 24',
      '7x − 4 = 3x + 20',
      'x = 24 / 4 = 6',
      '7x − 3x = 20 + 4',
    ],
    ordered: [
      '7x − 4 = 3x + 20',
      '7x − 3x = 20 + 4',
      '4x = 24',
      'x = 24 / 4 = 6',
    ],
    ruleTitle: 'Étapes de résolution d’une équation du premier degré',
    explanation: 'On part de l’équation initiale 7x − 4 = 3x + 20, on regroupe les termes en x à gauche (+3x devient −3x) et les constantes à droite (−4 devient +4), on réduit (4x = 24), puis on divise par 4 (x = 6).',
    foxTip: 'À chaque étape, garde une seule égalité par ligne bien alignée verticalement sur ta copie !',
  },
];

// ============================================================================
// GÉNÉRATION DE LA BANQUE COMPLÈTE (112 QUESTIONS : dnb_math_001 -> dnb_math_112)
// ============================================================================
function rotateOptions(options: [string, string, string, string], seed: number): string[] {
  const shift = seed % 4;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

function formatId(num: number): string {
  const padded = num < 10 ? `00${num}` : num < 100 ? `0${num}` : `${num}`;
  return `dnb_math_${padded}`;
}

function buildBrevetMathsQuestions(): Question[] {
  const questions: Question[] = [];
  let counter = 1;

  const pushQcmBatch = (batch: RawBrevetMathQcm[], competenceCode: string) => {
    for (const [prompt, correct, w1, w2, w3, ruleTitle, explanation, foxTip] of batch) {
      const id = formatId(counter);
      const options = rotateOptions([correct, w1, w2, w3], counter);
      questions.push({
        id,
        level: '3EME',
        category: 'brevet_maths',
        competenceCode,
        type: 'multiple_choice',
        prompt,
        textToSpeak: prompt,
        options,
        correctAnswer: correct,
        ruleTitle,
        explanation,
        foxTip,
      });
      counter++;
    }
  };

  // 1. Nombres et calculs (26)
  pushQcmBatch(NOMBRES_ET_CALCULS_QCM, 'C4-3E-MA-NUM');

  // 2. Fonctions (21)
  pushQcmBatch(FONCTIONS_QCM, 'C4-3E-MA-FONC');

  // 3. Géométrie : figures (5) + QCM (21) = 26
  for (const item of GEOMETRIE_FIGURES) {
    const id = formatId(counter);
    const options = rotateOptions(
      [item.correct, item.wrong[0], item.wrong[1], item.wrong[2]],
      counter
    );
    questions.push({
      id,
      level: '3EME',
      category: 'brevet_maths',
      competenceCode: 'C4-3E-MA-GEOM',
      type: 'geometry_identification',
      prompt: item.prompt,
      textToSpeak: item.prompt,
      options,
      correctAnswer: item.correct,
      geometryPayload: item.geometryPayload,
      ruleTitle: item.ruleTitle,
      explanation: item.explanation,
      foxTip: item.foxTip,
      ...(item.postAnswerMnemonic ? { postAnswerMnemonic: item.postAnswerMnemonic } : {}),
    });
    counter++;
  }
  pushQcmBatch(GEOMETRIE_QCM, 'C4-3E-MA-GEOM');

  // 4. Statistiques et probabilités (20)
  pushQcmBatch(STATS_PROBAS_QCM, 'C4-3E-MA-FONC');

  // 5. Algorithmique & Programmation : QCM (14) + Reorder (5) = 19
  pushQcmBatch(ALGO_PROGRAMMATION_QCM, 'C4-3E-MA-FONC');
  for (const item of ALGO_ET_REDACTION_REORDER) {
    const id = formatId(counter);
    const reorderCompetenceCode = /pythagore|thalès/i.test(item.ruleTitle)
      ? 'C4-3E-MA-GEOM'
      : /équation/i.test(item.ruleTitle)
      ? 'C4-3E-MA-NUM'
      : 'C4-3E-MA-FONC';
    questions.push({
      id,
      level: '3EME',
      category: 'brevet_maths',
      competenceCode: reorderCompetenceCode,
      type: 'reorder_sentence',
      prompt: item.prompt,
      textToSpeak: item.prompt,
      options: item.scrambled,
      correctAnswer: item.ordered,
      ruleTitle: item.ruleTitle,
      explanation: item.explanation,
      foxTip: item.foxTip,
    });
    counter++;
  }

  return questions;
}

const NOTION_ID_BY_QUESTION_ID: Record<string, string> = {
  'dnb_math_001': 'c4_3e_ma_arithmetique',
  'dnb_math_002': 'c4_3e_ma_arithmetique',
  'dnb_math_003': 'c4_3e_ma_arithmetique',
  'dnb_math_004': 'c4_3e_ma_arithmetique',
  'dnb_math_005': 'c4_3e_ma_arithmetique',
  'dnb_math_006': 'c4_3e_ma_arithmetique',
  'dnb_math_007': 'c4_3e_ma_arithmetique',
  'dnb_math_008': 'c4_3e_ma_arithmetique',
  'dnb_math_009': 'c4_3e_ma_arithmetique',
  'dnb_math_010': 'c4_3e_ma_arithmetique',
  'dnb_math_011': 'c4_3e_ma_arithmetique',
  'dnb_math_012': 'c4_3e_ma_arithmetique',
  'dnb_math_013': 'c4_3e_ma_arithmetique',
  'dnb_math_014': 'c4_3e_ma_calcul_litteral',
  'dnb_math_015': 'c4_3e_ma_calcul_litteral',
  'dnb_math_016': 'c4_3e_ma_calcul_litteral',
  'dnb_math_017': 'c4_3e_ma_calcul_litteral',
  'dnb_math_018': 'c4_3e_ma_calcul_litteral',
  'dnb_math_019': 'c4_3e_ma_calcul_litteral',
  'dnb_math_020': 'c4_3e_ma_equations',
  'dnb_math_021': 'c4_3e_ma_equations',
  'dnb_math_022': 'c4_3e_ma_equations',
  'dnb_math_023': 'c4_3e_ma_arithmetique',
  'dnb_math_024': 'c4_3e_ma_fonctions',
  'dnb_math_025': 'c4_3e_ma_fonctions',
  'dnb_math_026': 'c4_3e_ma_fonctions',
  'dnb_math_027': 'c4_3e_ma_fonctions',
  'dnb_math_028': 'c4_3e_ma_fonctions',
  'dnb_math_029': 'c4_3e_ma_fonctions',
  'dnb_math_030': 'c4_3e_ma_fonctions',
  'dnb_math_031': 'c4_3e_ma_algo_scratch',
  'dnb_math_032': 'c4_3e_ma_fonctions',
  'dnb_math_033': 'c4_3e_ma_fonctions',
  'dnb_math_034': 'c4_3e_ma_fonctions',
  'dnb_math_035': 'c4_3e_ma_fonctions',
  'dnb_math_036': 'c4_3e_ma_fonctions',
  'dnb_math_037': 'c4_3e_ma_fonctions',
  'dnb_math_038': 'c4_3e_ma_fonctions',
  'dnb_math_039': 'c4_3e_ma_fonctions',
  'dnb_math_040': 'c4_3e_ma_fonctions',
  'dnb_math_041': 'c4_3e_ma_fonctions',
  'dnb_math_042': 'c4_3e_ma_fonctions',
  'dnb_math_043': 'c4_3e_ma_fonctions',
  'dnb_math_044': 'c4_3e_ma_fonctions',
  'dnb_math_045': 'c4_3e_ma_fonctions',
  'dnb_math_046': 'c4_3e_ma_fonctions',
  'dnb_math_047': 'c4_3e_ma_fonctions',
  'dnb_math_048': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_049': 'c4_3e_ma_thales_homotheties',
  'dnb_math_050': 'c4_3e_ma_espace_volumes',
  'dnb_math_051': 'c4_3e_ma_espace_volumes',
  'dnb_math_052': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_053': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_054': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_055': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_056': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_057': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_058': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_059': 'c4_3e_ma_thales_homotheties',
  'dnb_math_060': 'c4_3e_ma_thales_homotheties',
  'dnb_math_061': 'c4_3e_ma_thales_homotheties',
  'dnb_math_062': 'c4_3e_ma_thales_homotheties',
  'dnb_math_063': 'c4_3e_ma_thales_homotheties',
  'dnb_math_064': 'c4_3e_ma_thales_homotheties',
  'dnb_math_065': 'c4_3e_ma_thales_homotheties',
  'dnb_math_066': 'c4_3e_ma_thales_homotheties',
  'dnb_math_067': 'c4_3e_ma_espace_volumes',
  'dnb_math_068': 'c4_3e_ma_espace_volumes',
  'dnb_math_069': 'c4_3e_ma_espace_volumes',
  'dnb_math_070': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_071': 'c4_3e_ma_espace_volumes',
  'dnb_math_072': 'c4_3e_ma_espace_volumes',
  'dnb_math_073': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_074': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_075': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_076': 'c4_3e_ma_thales_homotheties',
  'dnb_math_077': 'c4_3e_ma_thales_homotheties',
  'dnb_math_078': 'c4_3e_ma_thales_homotheties',
  'dnb_math_079': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_080': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_081': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_082': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_083': 'c4_3e_ma_thales_homotheties',
  'dnb_math_084': 'c4_3e_ma_thales_homotheties',
  'dnb_math_085': 'c4_3e_ma_thales_homotheties',
  'dnb_math_086': 'c4_3e_ma_espace_volumes',
  'dnb_math_087': 'c4_3e_ma_espace_volumes',
  'dnb_math_088': 'c4_3e_ma_espace_volumes',
  'dnb_math_089': 'c4_3e_ma_espace_volumes',
  'dnb_math_090': 'c4_3e_ma_espace_volumes',
  'dnb_math_091': 'c4_3e_ma_espace_volumes',
  'dnb_math_092': 'c4_3e_ma_espace_volumes',
  'dnb_math_093': 'c4_3e_ma_thales_homotheties',
  'dnb_math_094': 'c4_3e_ma_stats_probas',
  'dnb_math_095': 'c4_3e_ma_stats_probas',
  'dnb_math_096': 'c4_3e_ma_stats_probas',
  'dnb_math_097': 'c4_3e_ma_stats_probas',
  'dnb_math_098': 'c4_3e_ma_stats_probas',
  'dnb_math_099': 'c4_3e_ma_stats_probas',
  'dnb_math_100': 'c4_3e_ma_stats_probas',
  'dnb_math_101': 'c4_3e_ma_stats_probas',
  'dnb_math_102': 'c4_3e_ma_stats_probas',
  'dnb_math_103': 'c4_3e_ma_stats_probas',
  'dnb_math_104': 'c4_3e_ma_stats_probas',
  'dnb_math_105': 'c4_3e_ma_stats_probas',
  'dnb_math_106': 'c4_3e_ma_stats_probas',
  'dnb_math_107': 'c4_3e_ma_stats_probas',
  'dnb_math_108': 'c4_3e_ma_stats_probas',
  'dnb_math_109': 'c4_3e_ma_stats_probas',
  'dnb_math_110': 'c4_3e_ma_stats_probas',
  'dnb_math_111': 'c4_3e_ma_stats_probas',
  'dnb_math_112': 'c4_3e_ma_stats_probas',
  'dnb_math_113': 'c4_3e_ma_stats_probas',
  'dnb_math_114': 'c4_3e_ma_algo_scratch',
  'dnb_math_115': 'c4_3e_ma_algo_scratch',
  'dnb_math_116': 'c4_3e_ma_algo_scratch',
  'dnb_math_117': 'c4_3e_ma_algo_scratch',
  'dnb_math_118': 'c4_3e_ma_algo_scratch',
  'dnb_math_119': 'c4_3e_ma_algo_scratch',
  'dnb_math_120': 'c4_3e_ma_algo_scratch',
  'dnb_math_121': 'c4_3e_ma_fonctions',
  'dnb_math_122': 'c4_3e_ma_fonctions',
  'dnb_math_123': 'c4_3e_ma_algo_scratch',
  'dnb_math_124': 'c4_3e_ma_algo_scratch',
  'dnb_math_125': 'c4_3e_ma_algo_scratch',
  'dnb_math_126': 'c4_3e_ma_algo_scratch',
  'dnb_math_127': 'c4_3e_ma_stats_probas',
  'dnb_math_128': 'c4_3e_ma_algo_scratch',
  'dnb_math_129': 'c4_3e_ma_algo_scratch',
  'dnb_math_130': 'c4_3e_ma_trigo_pythagore',
  'dnb_math_131': 'c4_3e_ma_thales_homotheties',
  'dnb_math_132': 'c4_3e_ma_equations',
};

const POST_ANSWER_MNEMONIC_BY_ID: Record<string, string> = {
  'dnb_math_002': 'Règle « KCF » : Garder (a/b), Changer ÷ en ×, Retourner (d/c) ; simplifier en croix avant tout produit.',
  'dnb_math_017': 'Modèle k·A + k·B = k(A + B) : isoler k en tête, puis regrouper les termes restants entre crochets.',
  'dnb_math_035': 'Linéaire = tracé rectiligne traversant O(0 ; 0) ; affine (ax + b, b ≠ 0) = coupe l’axe vertical ailleurs.',
  'dnb_math_036': 'Coefficient multiplicateur : hausse de t % → (1 + t/100) ; baisse de t % → (1 − t/100).',
  'dnb_math_054': 'Triplet pythagoricien classique (8 ; 15 ; 17) : tester séparément le carré du côté maximal et la somme des deux autres.',
  'dnb_math_058': 'SOH-CAH-TOA : Sinus = Opp/Hyp • Cosinus = Adj/Hyp • Tangente = Opp/Adj.',
  'dnb_math_073': 'Triplet (5 ; 12 ; 13) : côté cherché ≠ grand côté → soustraire les carrés puis prendre la racine.',
  'dnb_math_080': 'CAH : Adj = Hyp × cos(α) ; penser au réglage DEG sur la calculatrice, et cos(60°) = 0,5.',
  'dnb_math_083': 'Déplacement en bloc sans rotation ni retournement : direction + sens + norme fixes (isométrie directe).',
  'dnb_math_087': 'Solide droit (prisme, cylindre) : V = B × h ; solide pointu (cône, pyramide) : V = (B × h) / 3.',
  'dnb_math_091': 'Coupe plane d’une boule → disque ; relier R (rayon global), d (distance au centre) et r par R² = d² + r².',
  'dnb_math_092': 'Parallèles horizontaux (0° à 90° N/S) = latitude ; demi-cercles verticaux (0° à 180° E/O) = longitude.',
  'dnb_math_102': 'Part décimale = part ÷ tout (entre 0 et 1) ; convertir en pourcentage en décalant la virgule de 2 rangs.',
  'dnb_math_103': 'P(A) = cas favorables ÷ cas possibles ; toujours sommer l’ensemble des issues au dénominateur.',
  'dnb_math_107': 'Événements incompatibles (A ∩ B = ∅) : P(A ∪ B) = P(A) + P(B), puis réduire la fraction.',
};
export const BREVET_MATHS_QUESTIONS: Question[] = buildBrevetMathsQuestions().map((q) => ({
  ...q,
  notionId: NOTION_ID_BY_QUESTION_ID[q.id],
  ...(POST_ANSWER_MNEMONIC_BY_ID[q.id] ? { postAnswerMnemonic: POST_ANSWER_MNEMONIC_BY_ID[q.id] } : {}),
}));
