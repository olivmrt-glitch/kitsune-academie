import {
  EuropeMapPayload,
  GeometryPayload,
  Question,
  QuestionCategory,
  TimelinePayload,
  TimelinePeriod,
} from '../../types';

// ============================================================================
// TYPES COMPACTS POUR LA BANQUE DE 5ÈME (DÉBUT DU CYCLE 4)
// ============================================================================

type Raw5emeQcmWithCode = [
  competenceCode: string,
  prompt: string,
  correct: string,
  w1: string,
  w2: string,
  w3: string,
  ruleTitle: string,
  explanation: string,
  foxTip: string
];

type Raw5emeQcm = [
  prompt: string,
  correct: string,
  w1: string,
  w2: string,
  w3: string,
  ruleTitle: string,
  explanation: string,
  foxTip: string
];

interface Raw5emeGeometryItem {
  competenceCode: string;
  prompt: string;
  correct: string;
  wrong: [string, string, string];
  geometryPayload: GeometryPayload;
  ruleTitle: string;
  explanation: string;
  foxTip: string;
}

type Raw5emeReorder = [
  prompt: string,
  shuffledWords: string[],
  orderedWords: string[],
  ruleTitle: string,
  explanation: string,
  foxTip: string
];

interface Raw5emeTimelineItem {
  prompt: string;
  textToSpeak: string;
  timelinePayload: TimelinePayload;
  correctAnswer: Record<string, string>;
  ruleTitle: string;
  explanation: string;
  foxTip: string;
  postAnswerMnemonic?: string;
}

interface Raw5emeMapItem {
  prompt: string;
  textToSpeak: string;
  europeMapPayload: EuropeMapPayload;
  correctAnswer: Record<string, string>;
  ruleTitle: string;
  explanation: string;
  foxTip: string;
}

function rotateOptions(options: [string, string, string, string], seed: number): string[] {
  const shift = seed % 4;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

function makeCol5Id(prefix: string, num: number): string {
  return `col5_${prefix}_${String(num).padStart(3, '0')}`;
}

// ============================================================================
// 1. MATHÉMATIQUES 5ÈME (46 QUESTIONS : col5_math_001 -> col5_math_046)
// Codes : 'C4-5E-MA-NUM', 'C4-5E-MA-LITT', 'C4-5E-MA-GEOM'
// ============================================================================

const MATHS_5E_NUM_AND_LITT_QCM: Raw5emeQcmWithCode[] = [
  // --- C4-5E-MA-NUM (16 QCM) : Priorités, Divisibilité, Premiers, Relatifs, Fractions ---
  [
    'C4-5E-MA-NUM',
    'En respectant les priorités opératoires, combien vaut A = 28 − 4 × 5 + 2 ?',
    '10',
    '122',
    '6',
    '168',
    'Priorité de la multiplication et calcul de gauche à droite',
    'La multiplication est prioritaire : 4 × 5 = 20, donc A = 28 − 20 + 2. Lorsqu’il ne reste que des additions et des soustractions, on calcule de gauche à droite : 28 − 20 = 8, puis 8 + 2 = 10.',
    'Attention au piège classique : dans 28 − 20 + 2, ne fais pas 20 + 2 en premier ! Calcule toujours de gauche à droite.'
  ],
  [
    'C4-5E-MA-NUM',
    'Calculer l’expression avec parenthèses emboîtées : B = 3 × [18 − (5 + 7)]',
    '18',
    '42',
    '54',
    '24',
    'Parenthèses les plus intérieures prioritaires',
    'On commence par les parenthèses les plus intérieures : 5 + 7 = 12. Puis les crochets : 18 − 12 = 6. Enfin la multiplication : 3 × 6 = 18.',
    'Commence toujours par le cœur des parenthèses les plus intérieures, puis élargis étape par étape !'
  ],
  [
    'C4-5E-MA-NUM',
    'À quel calcul en ligne correspond exactement l’écriture fractionnaire C = (15 + 9) / (8 − 2) et quelle est sa valeur ?',
    '(15 + 9) ÷ (8 − 2) = 4',
    '15 + 9 ÷ 8 − 2 = 14,125',
    '(15 + 9) ÷ 8 − 2 = 1',
    '15 + 9 ÷ (8 − 2) = 16,5',
    'Rôle de parenthèse implicite du trait de fraction',
    'Un grand trait de fraction joue le rôle de parenthèses autour du numérateur et autour du dénominateur : (15 + 9) ÷ (8 − 2) = 24 ÷ 6 = 4.',
    'Retiens : remplacer un trait de fraction par « ÷ » t’oblige à entourer le numérateur et le dénominateur de parenthèses !'
  ],
  [
    'C4-5E-MA-NUM',
    'Parmi ces quatre nombres entiers, lequel est divisible à la fois par 3 et par 5 ?',
    '435',
    '425',
    '312',
    '505',
    'Critères de divisibilité par 3 et par 5',
    'Un entier est divisible par 5 s’il se termine par 0 ou 5 (ce qui élimine 312). Il est divisible par 3 si la somme de ses chiffres est un multiple de 3 : pour 435, on a 4 + 3 + 5 = 12 (multiple de 3), alors que 4 + 2 + 5 = 11 et 5 + 0 + 5 = 10.',
    'Vérifie d’abord le chiffre des unités (0 ou 5), puis additionne tous les chiffres pour tester la table de 3 !'
  ],
  [
    'C4-5E-MA-NUM',
    'Léo répartit équitablement 137 billes dans des sachets de 12 billes. Combien de sachets pleins obtient-il et combien reste-t-il de billes ?',
    '11 sachets pleins et il reste 5 billes',
    '12 sachets pleins et il reste 3 billes',
    '11 sachets pleins et il reste 7 billes',
    '10 sachets pleins et il reste 17 billes',
    'Division euclidienne : dividende = diviseur × quotient + reste',
    'On effectue la division euclidienne de 137 par 12 : 12 × 11 = 132 et 137 − 132 = 5 (avec 5 < 12). On a bien 137 = 12 × 11 + 5.',
    'Dans une division euclidienne, vérifie toujours que le reste est strictement plus petit que le diviseur (ici 5 < 12) !'
  ],
  [
    'C4-5E-MA-NUM',
    'Parmi les nombres suivants, lequel est un nombre premier ?',
    '23',
    '21',
    '27',
    '1',
    'Définition d’un nombre premier',
    'Un nombre premier est un entier naturel qui possède exactement deux diviseurs distincts : 1 et lui-même. 1 n’a qu’un seul diviseur (il n’est pas premier), 21 = 3 × 7 et 27 = 3 × 9. Seul 23 est premier.',
    'Attention : le nombre 1 n’est PAS premier, et 2 est le seul nombre premier pair !'
  ],
  [
    'C4-5E-MA-NUM',
    'Quelle est la décomposition de 60 en produit de facteurs premiers ?',
    '2 × 2 × 3 × 5',
    '4 × 3 × 5',
    '2 × 6 × 5',
    '2 × 3 × 10',
    'Décomposition en produit de facteurs premiers',
    'Dans 4 × 3 × 5, 2 × 6 × 5 et 2 × 3 × 10, les facteurs 4, 6 et 10 ne sont pas premiers. En décomposant jusqu’au bout : 60 = 2 × 30 = 2 × 2 × 15 = 2 × 2 × 3 × 5.',
    'Teste les nombres premiers dans l’ordre croissant : divise par 2 tant que c’est pair, puis par 3, puis par 5 !'
  ],
  [
    'C4-5E-MA-NUM',
    'Quel est le classement exact de ces quatre nombres relatifs dans l’ordre croissant (du plus petit au plus grand) ?',
    '−6,4 < −6,08 < −2,5 < +1,2',
    '−6,08 < −6,4 < −2,5 < +1,2',
    '−2,5 < −6,08 < −6,4 < +1,2',
    '+1,2 < −2,5 < −6,08 < −6,4',
    'Comparaison de nombres relatifs négatifs',
    'Parmi deux nombres négatifs, le plus petit est celui qui a la plus grande distance à zéro (le plus éloigné de 0 vers la gauche). Comme 6,40 > 6,08 > 2,50, on a −6,4 < −6,08 < −2,5 < +1,2.',
    'Imagine un thermomètre : il fait plus froid à −6,4 °C qu’à −6,08 °C, donc −6,4 est inférieur à −6,08 !'
  ],
  [
    'C4-5E-MA-NUM',
    'Dans un repère du plan, quelles sont la signification du premier nombre et celle du second nombre dans les coordonnées du point M(−3 ; +5) ?',
    '−3 est l’abscisse (axe horizontal) et +5 est l’ordonnée (axe vertical)',
    '−3 est l’ordonnée (axe vertical) et +5 est l’abscisse (axe horizontal)',
    '−3 et +5 sont deux abscisses lues sur le même axe',
    '−3 indique la distance à l’origine et +5 la mesure de l’angle',
    'Repérage dans le plan : abscisse et ordonnée',
    'Dans les coordonnées M(x ; y), le premier nombre x = −3 est l’abscisse (lue sur l’axe horizontal) et le second nombre y = +5 est l’ordonnée (lue sur l’axe vertical).',
    'Astuce alphabet : A comme Abscisse vient avant O comme Ordonnée, exactement comme x vient avant y !'
  ],
  [
    'C4-5E-MA-NUM',
    'Calculer la somme de nombres relatifs : S = (−9) + (+4) + (−3)',
    '−8',
    '−16',
    '−2',
    '+8',
    'Addition de nombres relatifs de même signe ou de signes contraires',
    'On regroupe d’abord les termes négatifs : (−9) + (−3) = −12. Puis on ajoute (+4) : signes contraires, le signe est celui de la plus grande distance à zéro (−) et 12 − 4 = 8, d’où S = −8.',
    'Pense « gains et pertes » : perdre 9 jetons puis perdre 3 jetons (−12) et en regagner 4 te laisse à −8 !'
  ],
  [
    'C4-5E-MA-NUM',
    'Combien vaut la différence D = (−5) − (−12) ?',
    '+7',
    '−17',
    '−7',
    '+17',
    'Soustraction d’un nombre relatif (= ajouter son opposé)',
    'Soustraire un nombre relatif revient à ajouter son opposé : l’opposé de (−12) est (+12). On calcule donc D = (−5) + (+12) = +7.',
    'Règle d’or de 5ème : transforme toujours « − (−12) » en « + (+12) » avant de calculer !'
  ],
  [
    'C4-5E-MA-NUM',
    'Sur une droite graduée, le point A a pour abscisse −4,5 et le point B a pour abscisse +3,2. Quelle est la distance AB ?',
    '7,7',
    '1,3',
    '−7,7',
    '−1,3',
    'Distance entre deux points sur une droite graduée',
    'La distance entre deux points est toujours positive et vaut (plus grande abscisse) − (plus petite abscisse) : AB = 3,2 − (−4,5) = 3,2 + 4,5 = 7,7.',
    'Une distance ne peut jamais être négative : fais toujours « abscisse la plus à droite − abscisse la plus à gauche » !'
  ],
  [
    'C4-5E-MA-NUM',
    'Quelle est la forme irréductible (simplifiée au maximum) de la fraction 42 / 56 ?',
    '3 / 4',
    '6 / 8',
    '21 / 28',
    '7 / 9',
    'Simplification de fraction par un diviseur commun',
    '42 et 56 sont tous deux dans la table de 14 (42 = 3 × 14 et 56 = 4 × 14). En divisant le numérateur et le dénominateur par 14 (ou par 2 puis par 7), on obtient 3 / 4.',
    '6/8 et 21/28 sont bien égales à 42/56, mais elles ne sont pas simplifiées au maximum : vérifie toujours s’il reste un diviseur commun !'
  ],
  [
    'C4-5E-MA-NUM',
    'Calculer la somme fractionnaire : 5/12 + 1/3',
    '3/4',
    '6/15',
    '6/12',
    '5/36',
    'Addition de fractions dont un dénominateur est multiple de l’autre',
    'Comme 12 = 3 × 4, on met 1/3 au dénominateur 12 : 1/3 = (1 × 4)/(3 × 4) = 4/12. Ensuite : 5/12 + 4/12 = 9/12, qui se simplifie par 3 en 3/4.',
    'N’additionne JAMAIS les dénominateurs entre eux (5/12 + 1/3 ne fait jamais 6/15) : réduis d’abord au même dénominateur !'
  ],
  [
    'C4-5E-MA-NUM',
    'Inès boit 3/10 d’une carafe de jus d’orange le matin, puis 2/5 de cette même carafe au goûter. Quelle fraction de la carafe lui reste-t-il ?',
    '3/10',
    '7/10',
    '5/15',
    '1/2',
    'Problème d’addition et de soustraction de fractions',
    'Part bue au total : 3/10 + 2/5 = 3/10 + 4/10 = 7/10. La carafe entière représente l’unité 1 = 10/10, donc il reste 10/10 − 7/10 = 3/10.',
    'Mets d’abord les deux fractions au même dénominateur (en dixièmes) pour additionner ce qui a été bu, puis soustrais ce total à 1 (la carafe entière) pour trouver le reste !'
  ],
  [
    'C4-5E-MA-NUM',
    'Parmi ces quatre fractions, laquelle est supérieure à 1 ?',
    '15 / 11',
    '8 / 9',
    '12 / 12',
    '19 / 20',
    'Comparer une fraction à l’unité 1',
    'Une fraction positive a/b est strictement supérieure à 1 lorsque son numérateur est strictement supérieur à son dénominateur (a > b). Ici 15 > 11, donc 15/11 > 1 (alors que 12/12 = 1).',
    'Numérateur > dénominateur → fraction > 1 ; numérateur < dénominateur → fraction < 1 !'
  ],

  // --- C4-5E-MA-LITT (15 QCM) : Calcul littéral, Proportionnalité, Ratios, Stats, Probas ---
  [
    'C4-5E-MA-LITT',
    'Un musée propose une carte d’abonnement annuel à 14 €, puis chaque visite coûte 3 €. Quelle expression littérale donne la dépense totale (en €) pour x visites dans l’année ?',
    '3x + 14',
    '14x + 3',
    '17x',
    '3 × (x + 14)',
    'Produire une expression littérale en fonction de x',
    'Chaque visite coûte 3 €, donc x visites coûtent 3 × x = 3x €. On ajoute le prix fixe de la carte (payée une seule fois) : 3x + 14.',
    'Repère ce qui se répète à chaque fois (multiplié par x) et ce qui est fixe (ajouté une seule fois sans x) !'
  ],
  [
    'C4-5E-MA-LITT',
    'En utilisant les conventions d’écriture du calcul littéral, comment réduit-on l’expression E = 6 × x + 2 × x − x ?',
    '7x',
    '8x',
    '8',
    '7x³',
    'Réduire une somme de termes en x',
    'Attention : « − x » signifie « − 1x ». En factorisant par x : (6 + 2 − 1) × x = 7x.',
    'Rappel de calcul littéral : une lettre écrite seule porte toujours un coefficient 1 implicite (x = 1x). Additionne puis soustrais uniquement les coefficients devant x.'
  ],
  [
    'C4-5E-MA-LITT',
    'Combien vaut l’expression F = 2x² + 5x − 3 lorsque l’on remplace x par 4 ?',
    '49',
    '33',
    '81',
    '41',
    'Calculer la valeur d’une expression littérale',
    'Dans 2x², le carré porte uniquement sur x : pour x = 4, x² = 4 × 4 = 16, donc 2x² = 2 × 16 = 32. Ainsi F = 32 + 5 × 4 − 3 = 32 + 20 − 3 = 49.',
    'Ne confonds pas 2x² (= 2 × x × x = 32) avec (2x)² (= 8 × 8 = 64) ni avec 2 × 4 × 2 !'
  ],
  [
    'C4-5E-MA-LITT',
    'Pour quelle valeur de x l’égalité 4x + 5 = 2x + 17 est-elle vraie ?',
    'x = 6',
    'x = 4',
    'x = 11',
    'x = 5',
    'Tester si une égalité est vraie pour une valeur donnée',
    'On calcule séparément chaque membre pour x = 6 : à gauche, 4 × 6 + 5 = 24 + 5 = 29 ; à droite, 2 × 6 + 17 = 12 + 17 = 29. Les deux membres sont égaux à 29, donc l’égalité est vraie pour x = 6.',
    'Pour tester une égalité proprement, calcule toujours le membre de gauche sur une ligne et le membre de droite sur une autre ligne !'
  ],
  [
    'C4-5E-MA-LITT',
    'En développant à l’aide de la distributivité simple k × (a + b) = k × a + k × b, quelle expression est égale à 5(2x + 3) ?',
    '10x + 15',
    '10x + 3',
    '7x + 8',
    '25x',
    'Distributivité simple de la multiplication sur l’addition',
    'Le facteur 5 multiplie CHAQUE terme de la parenthèse : 5 × (2x + 3) = 5 × 2x + 5 × 3 = 10x + 15.',
    'Trace deux flèches depuis le 5 vers 2x ET vers 3 pour ne jamais oublier de multiplier le second terme !'
  ],
  [
    'C4-5E-MA-LITT',
    'Un triangle équilatéral a des côtés de longueur (x + 2) cm. Quelle expression réduite représente son périmètre en cm ?',
    '3x + 6',
    '3x + 2',
    'x + 6',
    'x³ + 8',
    'Exprimer un périmètre en fonction de x',
    'Les 3 côtés d’un triangle équilatéral ont la même longueur (x + 2). Le périmètre vaut donc 3 × (x + 2) = (x + 2) + (x + 2) + (x + 2) = 3x + 6.',
    'Un périmètre est le tour complet de la figure : additionne les 3 côtés (x + 2) !'
  ],
  [
    'C4-5E-MA-LITT',
    'Dans une recette proportionnelle, il faut 180 g de farine pour 6 crêpes. Quelle masse de farine faut-il pour préparer 15 crêpes ?',
    '450 g',
    '360 g',
    '420 g',
    '540 g',
    'Résoudre un problème de proportionnalité (passage à l’unité)',
    'Pour 1 crêpe, il faut 180 ÷ 6 = 30 g de farine. Pour 15 crêpes, il faut donc 15 × 30 = 450 g (ou encore : 15 = 6 + 6 + 3, soit 180 + 180 + 90 = 450 g).',
    'Chercher la valeur pour 1 unité (ici 30 g par crêpe) est souvent le chemin mental le plus sûr !'
  ],
  [
    'C4-5E-MA-LITT',
    'Sur une carte de randonnée à l’échelle 1 / 25 000, deux refuges sont distants de 6 cm. Quelle est la distance réelle à vol d’oiseau entre ces deux refuges ?',
    '1,5 km',
    '15 km',
    '250 m',
    '150 m',
    'Utiliser l’échelle d’une carte',
    'L’échelle 1 / 25 000 signifie que 1 cm sur la carte représente 25 000 cm en réalité, soit 250 m (0,25 km). Pour 6 cm : 6 × 250 m = 1 500 m = 1,5 km.',
    'Convertis tout de suite l’échelle : 25 000 cm = 250 m, c’est beaucoup plus facile à multiplier sans se tromper de zéro !'
  ],
  [
    'C4-5E-MA-LITT',
    'Dans un collège de 480 élèves, 35 % des élèves sont inscrits à l’Association Sportive (AS). Combien d’élèves cela représente-t-il ?',
    '168 élèves',
    '144 élèves',
    '192 élèves',
    '135 élèves',
    'Appliquer un taux de pourcentage',
    'Prendre 35 % de 480 revient à calculer (35 / 100) × 480. Mentalement : 10 % de 480 vaut 48, donc 30 % vaut 144 et 5 % vaut 24 ; au total 144 + 24 = 168 élèves.',
    'En calcul mental, décompose 35 % en 30 % (3 × 10 %) + 5 % (la moitié de 10 %) !'
  ],
  [
    'C4-5E-MA-LITT',
    'Sur un paquet de 25 graines semées par Emma en SVT, 19 graines ont germé. Quel est le pourcentage de graines ayant germé ?',
    '76 %',
    '19 %',
    '82 %',
    '68 %',
    'Exprimer une proportion sous forme de pourcentage',
    'La proportion est 19 / 25. Comme 25 × 4 = 100, on multiplie numérateur et dénominateur par 4 : (19 × 4) / (25 × 4) = 76 / 100, soit 76 %.',
    'Pour passer d’une fraction sur 25 à un pourcentage (sur 100), il suffit de multiplier le numérateur par 4 !'
  ],
  [
    'C4-5E-MA-LITT',
    'Pour préparer 600 mL de cocktail sans alcool, Hugo mélange du jus d’ananas et du jus de passion dans le ratio 2 : 3. Quel volume de jus d’ananas doit-il verser ?',
    '240 mL',
    '300 mL',
    '360 mL',
    '200 mL',
    'Partage d’une quantité selon un ratio a : b',
    'Le ratio 2 : 3 correspond à 2 + 3 = 5 parts égales au total. Une part vaut 600 ÷ 5 = 120 mL. Le jus d’ananas (2 parts) représente 2 × 120 = 240 mL (et le jus de passion 3 × 120 = 360 mL).',
    'Avec un ratio a : b, commence TOUJOURS par additionner a + b pour connaître le nombre total de parts égales !'
  ],
  [
    'C4-5E-MA-LITT',
    'Lors de ses 5 contrôles du trimestre, Chloé a obtenu les notes suivantes (même coefficient) : 12 ; 15 ; 9 ; 16 ; 13. Quelle est sa moyenne ?',
    '13',
    '12,5',
    '13,5',
    '14',
    'Calculer la moyenne arithmétique d’une série statistique',
    'On additionne toutes les valeurs puis on divise par l’effectif total (5 notes) : (12 + 15 + 9 + 16 + 13) ÷ 5 = 65 ÷ 5 = 13.',
    'Vérifie toujours la cohérence de ta moyenne : elle doit obligatoirement être comprise entre la plus petite valeur (9) et la plus grande (16) !'
  ],
  [
    'C4-5E-MA-LITT',
    'Dans une classe de 25 élèves, 10 élèves viennent à pied, 9 en bus et 6 à vélo. Quelle est la fréquence (en nombre décimal) des élèves venant à vélo ?',
    '0,24',
    '0,06',
    '0,6',
    '0,36',
    'Fréquence d’une valeur dans une série statistique',
    'La fréquence est égale au quotient (effectif de la valeur) / (effectif total) : f = 6 / 25 = 24 / 100 = 0,24 (soit 24 %).',
    'La somme de toutes les fréquences d’une série statistique est toujours égale à 1 (ou à 100 %) !'
  ],
  [
    'C4-5E-MA-LITT',
    'On tire au hasard une bille dans un sac opaque contenant 4 billes rouges, 5 billes bleues et 3 billes vertes. Quelle est la probabilité de tirer une bille rouge ?',
    '1 / 3',
    '1 / 4',
    '4 / 8',
    '3 / 4',
    'Probabilité dans une situation d’équiprobabilité',
    'Le sac contient au total 4 + 5 + 3 = 12 billes indiscernables au toucher. Il y a 4 issues favorables sur 12 issues possibles, soit p = 4 / 12 = 1 / 3.',
    'En probabilités, le dénominateur est le nombre TOTAL de billes (4 + 5 + 3 = 12), pas le nombre des autres billes (8) !'
  ],
  [
    'C4-5E-MA-LITT',
    'Parmi ces quatre nombres, lequel NE PEUT JAMAIS représenter la probabilité d’un événement ?',
    '1,25',
    '0',
    '0,75',
    '1',
    'Échelle des probabilités entre 0 et 1',
    'Toute probabilité est un nombre compris entre 0 (événement impossible) et 1 (événement certain). Le nombre 1,25 étant strictement supérieur à 1, il ne peut pas être une probabilité.',
    'Une probabilité est toujours comprise entre 0 et 1 inclus (soit entre 0 % et 100 %) : ni négative, ni supérieure à 1 !'
  ],
];

// --- C4-5E-MA-GEOM : 8 questions avec geometryPayload + 7 QCM = 15 questions de géométrie ---
const MATHS_5E_GEOM_FIGURES: Raw5emeGeometryItem[] = [
  {
    competenceCode: 'C4-5E-MA-GEOM',
    prompt: 'Dans le triangle ABC représenté ci-contre, on sait que l’angle Â mesure 68° et l’angle B̂ mesure 47°. Quelle est la mesure du troisième angle Ĉ ?',
    correct: '65°',
    wrong: ['75°', '115°', '55°'],
    geometryPayload: {
      shapeType: 'triangle',
      caption: 'Triangle ABC : Â = 68° et B̂ = 47°',
    },
    ruleTitle: 'Somme des mesures des angles d’un triangle (= 180°)',
    explanation: 'Dans tout triangle, la somme des mesures des trois angles est égale à 180°. On calcule Â + B̂ = 68° + 47° = 115°, d’où Ĉ = 180° − 115° = 65°.',
    foxTip: 'Propriété fondamentale de 5ème : Â + B̂ + Ĉ = 180° dans n’importe quel triangle !',
  },
  {
    competenceCode: 'C4-5E-MA-GEOM',
    prompt: 'La base de ce triangle mesure 12 cm et la hauteur relative à cette base mesure 7 cm. Quelle est l’aire de ce triangle ?',
    correct: '42 cm²',
    wrong: ['84 cm²', '19 cm²', '38 cm²'],
    geometryPayload: {
      shapeType: 'triangle',
      caption: 'Triangle de base b = 12 cm et de hauteur h = 7 cm',
    },
    ruleTitle: 'Aire d’un triangle : (base × hauteur) ÷ 2',
    explanation: 'Un triangle occupe la moitié d’un parallélogramme (ou rectangle) de même base et même hauteur : Aire = (12 × 7) ÷ 2 = 84 ÷ 2 = 42 cm².',
    foxTip: 'Pour l’aire d’un triangle, n’oublie JAMAIS de diviser par 2 le produit base × hauteur !',
  },
  {
    competenceCode: 'C4-5E-MA-GEOM',
    prompt: 'Ce triangle est rectangle et l’un de ses angles aigus mesure 34°. Combien mesure l’autre angle aigu ?',
    correct: '56°',
    wrong: ['66°', '146°', '46°'],
    geometryPayload: {
      shapeType: 'right_triangle',
      caption: 'Triangle rectangle ayant un angle aigu de 34°',
    },
    ruleTitle: 'Angles aigus complémentaires d’un triangle rectangle',
    explanation: 'Puisque l’angle droit mesure 90° et que la somme des trois angles vaut 180°, les deux angles aigus d’un triangle rectangle sont complémentaires (leur somme vaut 90°) : 90° − 34° = 56°.',
    foxTip: 'Dans un triangle rectangle, inutile de repasser par 180° : fais directement 90° − angle aigu connu !',
  },
  {
    competenceCode: 'C4-5E-MA-GEOM',
    prompt: 'Observe ce rectangle de longueur 9 cm et de largeur 5 cm. Où se situe son centre de symétrie O (symétrie centrale) et quelle propriété vérifient ses diagonales ?',
    correct: 'À l’intersection de ses diagonales, qui ont la même longueur et se coupent en leur milieu O',
    wrong: [
      'Au milieu de sa longueur supérieure, car un rectangle n’a pas de diagonales égales',
      'À l’intersection de ses diagonales, qui sont toujours perpendiculaires entre elles',
      'Un rectangle possède deux axes de symétrie mais aucun centre de symétrie',
    ],
    geometryPayload: {
      shapeType: 'rectangle',
      sideA: 9,
      sideB: 5,
      hasRightAngleMarker: true,
      caption: 'Rectangle : parallélogramme particulier à 4 angles droits',
    },
    ruleTitle: 'Centre de symétrie et diagonales du rectangle',
    explanation: 'Tout rectangle est un parallélogramme particulier : son centre de symétrie est le point d’intersection O de ses diagonales. Celles-ci se coupent en leur milieu O et ont la même longueur (elles ne sont perpendiculaires que si c’est aussi un carré).',
    foxTip: 'Demi-tour (180°) autour du point d’intersection des diagonales = le rectangle se superpose exactement à lui-même !',
  },
  {
    competenceCode: 'C4-5E-MA-GEOM',
    prompt: 'Les droites (d1) et (d2) ci-contre sont parallèles et coupées par une droite sécante formant un angle de 58° avec (d1). Combien mesure l’angle alterne-interne correspondant sur (d2) ?',
    correct: '58°',
    wrong: ['122°', '32°', '116°'],
    geometryPayload: {
      shapeType: 'parallel_lines',
      caption: 'Droites parallèles (d1) // (d2) coupées par une sécante',
    },
    ruleTitle: 'Angles alternes-internes formés par deux droites parallèles',
    explanation: 'Si deux droites sont parallèles, alors toute sécante détermine avec elles des angles alternes-internes de même mesure (ainsi que des angles correspondants de même mesure), soit 58°.',
    foxTip: 'Parallèles coupées par une sécante → les angles alternes-internes (en « Z ») ont exactement la même mesure !',
  },
  {
    competenceCode: 'C4-5E-MA-GEOM',
    prompt: 'Deux droites (d1) et (d2) sont coupées par une sécante. Deux angles correspondants mesurent respectivement 73° et 73°. Que peut-on en déduire avec certitude ?',
    correct: 'Les droites (d1) et (d2) sont parallèles',
    wrong: [
      'Les droites (d1) et (d2) sont perpendiculaires',
      'Les droites (d1) et (d2) se coupent en formant un angle de 73°',
      'On ne peut rien conclure car 73° + 73° ne fait pas 180°',
    ],
    geometryPayload: {
      shapeType: 'parallel_lines',
      caption: 'Réciproque sur les angles correspondants : 73° et 73°',
    },
    ruleTitle: 'Prouver que deux droites sont parallèles avec des angles correspondants',
    explanation: 'Si deux droites coupées par une sécante forment deux angles correspondants (ou alternes-internes) de même mesure, alors ces deux droites sont parallèles.',
    foxTip: 'Sens direct : droites parallèles ⇒ angles égaux. Sens réciproque : angles alternes-internes ou correspondants égaux ⇒ droites parallèles !',
  },
  {
    competenceCode: 'C4-5E-MA-GEOM',
    prompt: 'Observe ce cylindre de révolution de rayon r = 4 cm et de hauteur h = 10 cm. Quel est son volume exact ?',
    correct: '160π cm³',
    wrong: ['40π cm³', '80π cm³', '1 600π cm³'],
    geometryPayload: {
      shapeType: 'cylinder_3d',
      labels: { r: 'r = 4 cm', h: 'h = 10 cm' },
      caption: 'Cylindre de révolution (r = 4 cm, h = 10 cm)',
    },
    ruleTitle: 'Volume du cylindre de révolution : V = π × r² × h',
    explanation: 'L’aire du disque de base vaut π × r² = π × 4² = 16π cm². En multipliant par la hauteur h = 10 cm, on trouve V = 16π × 10 = 160π cm³ (environ 502,7 cm³).',
    foxTip: 'Attention à r² : 4² = 4 × 4 = 16 (et non 4 × 2 = 8) ! Puis multiplie l’aire de la base par la hauteur.'
  },
  {
    competenceCode: 'C4-5E-MA-GEOM',
    prompt: 'Lorsqu’on découpe et déroule à plat la face latérale de ce cylindre de rayon r = 3 cm et de hauteur h = 8 cm pour tracer son patron, quelle figure obtient-on ?',
    correct: 'Un rectangle de largeur 8 cm et de longueur 6π cm (environ 18,85 cm)',
    wrong: [
      'Un rectangle de largeur 8 cm et de longueur 3 cm',
      'Un rectangle de largeur 8 cm et de longueur 9π cm',
      'Un trapèze isocèle de hauteur 8 cm',
    ],
    geometryPayload: {
      shapeType: 'cylinder_3d',
      labels: { r: 'r = 3 cm', h: 'h = 8 cm' },
      caption: 'Patron d’un cylindre de rayon 3 cm et hauteur 8 cm',
    },
    ruleTitle: 'Patron d’un cylindre de révolution',
    explanation: 'La surface latérale d’un cylindre déroulée est un rectangle dont une dimension est la hauteur h = 8 cm et l’autre doit s’enrouler exactement autour du disque de base, donc vaut son périmètre : 2 × π × r = 2 × π × 3 = 6π cm.',
    foxTip: 'La longueur du rectangle du patron est égale au PÉRIMÈTRE du disque de base (2 × π × r), pas au rayon ni à l’aire !',
  },
];

const MATHS_5E_GEOM_QCM: Raw5emeQcmWithCode[] = [
  [
    'C4-5E-MA-GEOM',
    'Dire que le point A’ est le symétrique du point A par rapport au point O (symétrie centrale) signifie géométriquement que :',
    'Le point O est le milieu du segment [AA’]',
    'Le point A’ est le milieu du segment [OA]',
    'La droite (OA) est perpendiculaire à la droite (OA’)',
    'Les points O, A et A’ forment un triangle équilatéral',
    'Définition de la symétrie centrale de centre O',
    'La symétrie centrale de centre O correspond à un demi-tour (rotation de 180°) autour de O : O, A et A’ sont alignés et O est le milieu exact du segment [AA’].',
    'Ne confonds pas symétrie axiale (pliage le long d’une droite) et symétrie centrale (demi-tour autour d’un point milieu O) !'
  ],
  [
    'C4-5E-MA-GEOM',
    'Par une symétrie centrale de centre O, quelle est l’image d’une droite (d) ne passant pas par O ?',
    'Une droite (d’) parallèle à la droite (d)',
    'Une droite (d’) perpendiculaire à la droite (d)',
    'Un segment de longueur moitié moindre',
    'Un cercle de centre O',
    'Propriétés de conservation de la symétrie centrale',
    'La symétrie centrale conserve l’alignement, les longueurs, les aires et les mesures d’angles. De plus, l’image d’une droite (d) par une symétrie centrale est toujours une droite (d’) parallèle à (d).',
    'Demi-tour de 180° d’une droite = une droite qui garde exactement la même direction, donc parallèle !'
  ],
  [
    'C4-5E-MA-GEOM',
    'Avec quelles longueurs de côtés peut-on construire un vrai triangle (non aplati) ?',
    '5 cm, 7 cm et 10 cm',
    '3 cm, 4 cm et 9 cm',
    '6 cm, 6 cm et 13 cm',
    '4,5 cm, 3,5 cm et 8 cm',
    'Inégalité triangulaire',
    'Pour pouvoir construire un triangle non aplati, le plus grand côté doit être strictement inférieur à la somme des deux autres : ici 10 < 5 + 7 (= 12). En revanche 9 > 3 + 4, 13 > 6 + 6, et 8 = 4,5 + 3,5 donne 3 points alignés (triangle aplati).',
    'Teste uniquement le PLUS GRAND côté : s’il est strictement plus petit que la somme des deux petits, le triangle existe !'
  ],
  [
    'C4-5E-MA-GEOM',
    'Un triangle RST est isocèle en R et son angle principal R̂ mesure 40°. Combien mesure chacun des deux angles à la base Ŝ et T̂ ?',
    '70°',
    '40°',
    '140°',
    '50°',
    'Angles d’un triangle isocèle',
    'Dans un triangle isocèle en R, les deux angles à la base Ŝ et T̂ ont la même mesure. Comme R̂ + Ŝ + T̂ = 180°, il reste 180° − 40° = 140° à partager en deux angles égaux : 140° ÷ 2 = 70°.',
    '« Isocèle en R » signifie que R est le sommet principal : ce sont les deux AUTRES angles (Ŝ et T̂) qui sont égaux !'
  ],
  [
    'C4-5E-MA-GEOM',
    'Quelle propriété permet d’affirmer à coup sûr qu’un quadrilatère non croisé ABCD est un parallélogramme ?',
    'Ses diagonales [AC] et [BD] se coupent en leur milieu',
    'Il possède exactement deux côtés opposés parallèles',
    'Ses diagonales [AC] et [BD] sont perpendiculaires',
    'Il possède deux côtés consécutifs de même longueur',
    'Caractérisation d’un parallélogramme par ses diagonales',
    'Un quadrilatère dont les diagonales se coupent en leur milieu est toujours un parallélogramme (leurs extrémités sont symétriques par rapport à ce milieu). Deux côtés parallèles seulement définissent un trapèze, et un cerf-volant a des diagonales perpendiculaires sans être forcément un parallélogramme.',
    'Propriété reine de 5ème : « Diagonales qui se coupent en leur milieu ⇔ Parallélogramme » !'
  ],
  [
    'C4-5E-MA-GEOM',
    'Un parallélogramme a un côté de base mesurant 8,5 cm et la hauteur associée (perpendiculaire à ce côté) mesure 4 cm. Quelle est son aire ?',
    '34 cm²',
    '17 cm²',
    '25 cm²',
    '12,5 cm²',
    'Aire d’un parallélogramme : Base × hauteur',
    'En découpant un triangle rectangle à une extrémité du parallélogramme pour le recoller à l’autre, on forme un rectangle de mêmes base et hauteur : Aire = Base × hauteur = 8,5 × 4 = 34 cm².',
    'Ne divise pas par 2 pour un parallélogramme : Aire = Base × hauteur (la hauteur perpendiculaire, pas le côté penché !).'
  ],
  [
    'C4-5E-MA-GEOM',
    'Un prisme droit a pour base un triangle d’aire 15 cm² et sa hauteur (longueur des arêtes latérales) est de 9 cm. Quel est le volume de ce prisme droit ?',
    '135 cm³',
    '45 cm³',
    '67,5 cm³',
    '24 cm³',
    'Volume d’un prisme droit : V = Aire de la base × hauteur',
    'Le volume d’un prisme droit est égal au produit de l’aire de sa base par sa hauteur : V = 15 cm² × 9 cm = 135 cm³.',
    'Prisme droit et cylindre partagent la même formule : Volume = Aire de la base × hauteur (en cm³) !'
  ],
];

// ============================================================================
// 2. FRANÇAIS 5ÈME (46 QUESTIONS : col5_fr_001 -> col5_fr_046)
// Code : 'C4-5E-FR-LANG'
// ============================================================================

const FRANCAIS_5E_QCM: Raw5emeQcm[] = [
  // --- Grammaire : expansions du nom, degrés de l'adjectif, pronoms, fonctions (12 Q) ---
  [
    'Dans le groupe nominal « le vieux coffre en bois que Lucas a découvert », quelle est la nature de l’expansion « en bois » ?',
    'Un complément du nom (groupe prépositionnel)',
    'Un adjectif qualificatif épithète liée',
    'Une proposition subordonnée relative',
    'Un attribut du sujet',
    'Les trois expansions du nom',
    'Dans ce groupe nominal autour du nom noyau « coffre », on trouve les trois types d’expansions du nom : « vieux » (adjectif épithète), « en bois » (complément du nom introduit par la préposition « en ») et « que Lucas a découvert » (proposition subordonnée relative).',
    'Introduit par une préposition (de, à, en, sans, pour...) juste après un nom = complément du nom !'
  ],
  [
    'Dans la phrase « Le chevalier observa l’épée qui brillait dans l’ombre », quelle est la fonction de la proposition subordonnée relative « qui brillait dans l’ombre » ?',
    'Complément de l’antécédent « l’épée »',
    'Complément d’objet direct (COD) du verbe « observa »',
    'Sujet du verbe « observa »',
    'Complément circonstanciel de lieu',
    'Fonction de la proposition subordonnée relative',
    'Une proposition subordonnée relative est une expansion du nom : sa fonction est d’être complément de son antécédent (le nom « l’épée » qu’elle précise). C’est le groupe nominal entier « l’épée qui brillait... » qui est COD d’« observa ».',
    'Ne confonds pas la fonction de la relative entière (complément de l’antécédent) avec la fonction du pronom relatif « qui » à l’intérieur (sujet de « brillait ») !'
  ],
  [
    'Quel pronom relatif complète correctement la phrase : « C’est une aventure extraordinaire ___ tous les marins se souviennent encore. » ?',
    'dont',
    'que',
    'où',
    'qui',
    'Emploi du pronom relatif « dont »',
    'Le verbe se construit avec la préposition « de » : « se souvenir DE quelque chose ». Lorsque le complément est introduit par « de », on utilise le pronom relatif « dont ».',
    'Dès que le verbe ou le nom se construit avec « de » (parler de, se souvenir de, avoir besoin de), choisis « dont » !'
  ],
  [
    'Dans la phrase « Épuisée par la traversée, l’exploratrice posa son sac sur le sable », quelle est la fonction du groupe adjectival « Épuisée par la traversée » ?',
    'Épithète détachée (apposée) du nom « l’exploratrice »',
    'Attribut du sujet « l’exploratrice »',
    'Complément circonstanciel de manière',
    'Complément du nom « sac »',
    'Épithète liée vs épithète détachée (apposition)',
    'Séparé du groupe nominal « l’exploratrice » par une virgule et sans aucun verbe d’état, le groupe adjectival « Épuisée par la traversée » exerce la fonction d’épithète détachée (ou apposée).',
    'Séparé du nom par une virgule (sans verbe d’état entre les deux) = épithète détachée !'
  ],
  [
    'Quelle forme exprime un superlatif de supériorité (superlatif relatif) de l’adjectif « rapide » ?',
    'la plus rapide',
    'plus rapide que',
    'aussi rapide que',
    'très rapide',
    'Degrés de l’adjectif : comparatif et superlatif',
    '« Plus rapide que » est un comparatif de supériorité, « aussi rapide que » un comparatif d’égalité, « très rapide » un superlatif absolu, tandis que « le / la plus rapide (de...) » est le superlatif relatif de supériorité.',
    'Comparatif = « plus / moins / aussi ... QUE » ; Superlatif relatif = article défini « LE / LA / LES plus (ou moins) ... » !'
  ],
  [
    'Quelle phrase respecte la formation irrégulière du comparatif de supériorité en français ?',
    'Cette seconde pièce de Molière est meilleure que la précédente.',
    'Cette seconde pièce de Molière est plus bonne que la précédente.',
    'Cette seconde pièce de Molière est plus meilleure que la précédente.',
    'Cette seconde pièce de Molière est mieux bonne que la précédente.',
    'Comparatif irrégulier de l’adjectif « bon » : « meilleur »',
    'En français, l’adjectif « bon » a un comparatif de supériorité synthétique irrégulier : « meilleur(e) » (on ne dit jamais « plus bon » ni le pléonasme « plus meilleur »).',
    'Retiens : l’adjectif « bon » devient « meilleur » ; l’adverbe « bien » devient « mieux » !'
  ],
  [
    'Dans la phrase « Au fond de la vallée résonnaient les cors des chevaliers », quel est le sujet du verbe « résonnaient » ?',
    'les cors des chevaliers',
    'Au fond de la vallée',
    'la vallée',
    'des chevaliers',
    'Repérer un sujet inversé après un complément circonstanciel de lieu',
    'En début de phrase, « Au fond de la vallée » est un complément circonstanciel de lieu. Le sujet est placé après le verbe (sujet inversé) : « C’étaient les cors des chevaliers qui résonnaient ».',
    'Pour démasquer un sujet inversé, encadre-le par « C’est ... qui » / « Ce sont ... qui » !'
  ],
  [
    'Dans la phrase « Malgré la tempête, le capitaine demeurait calme », quelle est la fonction de l’adjectif « calme » ?',
    'Attribut du sujet « le capitaine »',
    'COD du verbe « demeurait »',
    'Épithète liée du nom « capitaine »',
    'Complément circonstanciel de manière',
    'L’attribut du sujet après un verbe d’état',
    'Le verbe « demeurer » (comme être, paraître, sembler, devenir, rester, avoir l’air) est ici un verbe d’état : l’adjectif « calme » exprime une caractéristique du sujet par l’intermédiaire du verbe, il est attribut du sujet.',
    'Mémorise la liste des verbes d’état : être, paraître, sembler, devenir, demeurer, rester, avoir l’air, passer pour !'
  ],
  [
    'Dans la phrase « Scapin leur raconte une histoire invraisemblable », quelles sont la nature et la fonction du mot « leur » ?',
    'Pronom personnel, complément d’objet indirect (COI) de « raconte »',
    'Déterminant possessif accompagnant « raconte »',
    'Pronom personnel, complément d’objet direct (COD) de « raconte »',
    'Pronom relatif, sujet de « raconte »',
    'Pronom personnel COI « leur » devant un verbe',
    'Placé devant un verbe, « leur » est un pronom personnel invariable (pluriel de « lui ») : Scapin raconte une histoire À QUI ? « à eux » (= leur), c’est donc un COI.',
    'Devant un verbe, « leur » signifie « à eux / à elles » : c’est un pronom personnel COI et il ne prend JAMAIS d’« -s » !'
  ],
  [
    'Dans la phrase « Hugo révise sérieusement afin de réussir son exposé », quelle est la valeur circonstancielle du groupe « afin de réussir son exposé » ?',
    'Complément circonstanciel de but',
    'Complément circonstanciel de cause',
    'Complément circonstanciel de temps',
    'Complément circonstanciel de lieu',
    'Distinguer cause et but dans les compléments circonstanciels',
    'Introduit par la locution prépositionnelle « afin de » (ou « pour », « dans le but de »), ce groupe exprime l’objectif visé dans l’avenir : c’est un complément circonstanciel de but (la cause exprime l’origine passée : « parce que / à cause de »).',
    'Cause = ce qui pousse à agir (déjà là) ; But = l’objectif que l’on cherche à atteindre (« pour / afin de ») !'
  ],
  [
    'Comment les deux propositions de la phrase complexe « L’orage éclata, mais la caravelle poursuivit sa route » sont-elles reliées ?',
    'Par coordination (conjonction de coordination « mais »)',
    'Par juxtaposition (simple signe de ponctuation)',
    'Par subordination relative',
    'Ce n’est pas une phrase complexe mais une phrase simple',
    'Juxtaposition, coordination et subordination',
    'La phrase comporte deux verbes conjugués (« éclata », « poursuivit »), donc deux propositions indépendantes reliées par la conjonction de coordination « mais » (liste : mais, ou, et, donc, or, ni, car).',
    'Virgule / point-virgule / deux-points seuls = juxtaposition ; « mais, ou, et, donc, or, ni, car » = coordination !'
  ],
  [
    'Dans « Les voiles des navires claquent au vent ; celles de notre caravelle sont blanches », quelle est la classe grammaticale du mot « celles » ?',
    'Pronom démonstratif (remplaçant « les voiles »)',
    'Déterminant démonstratif',
    'Pronom possessif',
    'Adjectif qualificatif',
    'Les pronoms démonstratifs (celui, celle, ceux, celles)',
    '« Celles » remplace le groupe nominal féminin pluriel « les voiles » pour éviter une répétition : c’est un pronom démonstratif (tandis que « ces » devant un nom serait un déterminant démonstratif).',
    '« Ce / cet / cette / ces » devant un nom = déterminant ; « celui / celle / ceux / celles » qui remplace un nom = pronom !'
  ],

  // --- Conjugaison & valeurs des temps et des modes (12 Q) ---
  [
    'Quelle est la valeur du présent de l’indicatif dans la phrase : « Le chevalier s’endormit paisiblement ; soudain, un rugissement déchire la forêt et il saisit son épée » ?',
    'Présent de narration (pour rendre une action passée plus vivante)',
    'Présent de vérité générale',
    'Présent d’habitude',
    'Présent d’énonciation (moment où l’on parle)',
    'Le présent de narration dans un récit au passé',
    'Inséré au cœur d’un récit au passé (« s’endormit »), le présent « déchire / saisit » projette le lecteur au cœur de l’action soudaine pour la rendre plus dramatique : c’est un présent de narration.',
    'Présent qui surgit brusquement au milieu d’un récit au passé simple / imparfait = présent de narration !'
  ],
  [
    'Dans « Le soleil déclinait sur la lande déserte lorsque, tout à coup, Yvain aperçut un lion », pourquoi emploie-t-on l’imparfait puis le passé simple ?',
    'L’imparfait plante l’arrière-plan (décor en cours) et le passé simple exprime l’action soudaine de premier plan',
    'L’imparfait exprime une action brève et le passé simple une habitude qui se répète tous les jours',
    'L’imparfait indique le futur proche et le passé simple une vérité scientifique',
    'Les deux temps ont exactement la même valeur et ont été choisis uniquement pour la rime',
    'Valeurs du couple imparfait / passé simple dans le récit',
    'Dans un récit au passé, l’imparfait (« déclinait ») sert à l’arrière-plan (description, action longue non bornée, habitude), tandis que le passé simple (« aperçut ») fait progresser le récit avec les actions bornées ou soudaines de premier plan.',
    'Imparfait = décor / caméra qui filme en continu ; Passé simple = événement précis qui fait avancer l’action !'
  ],
  [
    'Quelle est la forme exacte du verbe « prendre » à la 3e personne du pluriel (« ils ») au passé simple de l’indicatif ?',
    'ils prirent',
    'ils prendirent',
    'ils prenaient',
    'ils prisent',
    'Passé simple en -i des verbes du 3e groupe (prendre -> ils prirent)',
    'Au passé simple, « prendre » a un radical court en -i : je pris, tu pris, il prit, nous prîmes, vous prîtes, ils prirent.',
    'Pour les verbes du 3e groupe au passé simple, forme d’abord la 3e personne du singulier (en -it), puis remplace la finale « -t » par « -rent ».'
  ],
  [
    'Quelle est la conjugaison correcte du verbe « venir » à la 3e personne du singulier (« elle ») au passé simple ?',
    'elle vint',
    'elle venait',
    'elle vînt',
    'elle venit',
    'Passé simple en -in des verbes « venir » et « tenir »',
    'Les verbes « venir » et « tenir » (et leurs composés : devenir, retenir...) ont un passé simple particulier en -in : je vins, tu vins, il/elle vint (sans accent circonflexe !), nous vînmes, vous vîntes, ils vinrent.',
    'Attention : « elle vint » (sans accent) est à l’indicatif passé simple ; l’accent circonflexe n’apparaît qu’à « nous vînmes, vous vîntes » (ou au subjonctif imparfait) !'
  ],
  [
    'Complète correctement au passé composé : « Les lettres que Marco Polo a ___ ont fasciné toute l’Europe. »',
    'écrites',
    'écrit',
    'écrits',
    'écrite',
    'Accord du participe passé employé avec « avoir » (COD antéposé)',
    'Employé avec l’auxiliaire « avoir », le participe passé s’accorde avec le COD uniquement si ce COD est placé AVANT le verbe. Ici, Marco Polo a écrit quoi ? « que », pronom relatif ayant pour antécédent « Les lettres » (féminin pluriel) → « écrites ».',
    'Avec « avoir », pose la question « Sujet + verbe + QUOI ? ». Si la réponse est placée AVANT le verbe, accorde !'
  ],
  [
    'Complète correctement au passé composé : « Dès l’aube, les deux héroïnes sont ___ à cheval vers la forêt de Brocéliande. »',
    'parties',
    'parti',
    'partis',
    'partie',
    'Accord du participe passé employé avec l’auxiliaire « être »',
    'Employé avec l’auxiliaire « être », le participe passé s’accorde en genre et en nombre avec le sujet du verbe : « les deux héroïnes » (féminin pluriel) → « sont parties ».',
    'Auxiliaire « être » (hors certains pronominaux) = accord direct avec le sujet !'
  ],
  [
    'Dans « Le marin retrouva enfin l’île qu’il avait quittée dix ans plus tôt », à quel temps est conjugué « avait quittée » et quelle est sa valeur ?',
    'Plus-que-parfait : il exprime une action antérieure à l’action passée « retrouva »',
    'Passé composé : il exprime une conséquence dans le présent',
    'Passé antérieur : il exprime une action future',
    'Conditionnel passé : il exprime un regret imaginaire',
    'Formation et valeur d’antériorité du plus-que-parfait',
    'Formé de l’auxiliaire à l’imparfait (« avait ») + participe passé (« quittée »), le plus-que-parfait marque l’antériorité dans un récit au passé : le marin avait quitté l’île AVANT de la retrouver.',
    'Auxiliaire à l’imparfait + participe passé = plus-que-parfait (« le passé avant le passé ») !'
  ],
  [
    'Comment forme-t-on le conditionnel présent du verbe « pouvoir » à la 1re personne du pluriel (« nous ») ?',
    'nous pourrions',
    'nous pouvions',
    'nous pourrons',
    'nous puissions',
    'Formation du conditionnel présent (radical du futur + terminaisons de l’imparfait)',
    'Le conditionnel présent combine le radical du futur simple (« pourr- » avec deux « r » pour pouvoir) et les terminaisons de l’imparfait (-ais, -ais, -ait, -ions, -iez, -aient) : « nous pourrions ».',
    'Recette infaillible du conditionnel présent : radical du FUTUR (« je pourrai ») + terminaison de l’IMPARFAIT (« -ions ») !'
  ],
  [
    'Quelle est la valeur du conditionnel présent dans : « Si j’avais un navire rapide, j’explorerais les îles du Pacifique » ?',
    'Un fait éventuel ou imaginaire soumis à une hypothèse (« Si + imparfait »)',
    'Un ordre strict donné à un équipage',
    'Un fait historique certain et déjà achevé',
    'Une habitude quotidienne vérifiée',
    'Conditionnel présent exprimant l’hypothèse ou l’imaginaire',
    'Associé à une subordonnée hypothétique en « Si + imparfait » (« Si j’avais... »), le conditionnel présent (« j’explorerais ») exprime un souhait ou un fait imaginaire / potentiel.',
    'Règle de concordance : « Si » n’aime pas les « -rais » ! On écrit « Si j’avais (imparfait), j’explorerais (conditionnel) ».'
  ],
  [
    'Complète la phrase au subjonctif présent : « Le roi Arthur exige que chaque chevalier ___ fidèle à sa parole. »',
    'soit',
    'est',
    'sera',
    'sois',
    'Initiation au subjonctif présent après un verbe de volonté ou d’obligation',
    'Après une expression de volonté, d’obligation ou de souhait (« exige que », « il faut que », « je souhaite que »), on emploie le mode subjonctif : pour « être » à la 3e personne du singulier, « qu’il soit ».',
    'Pour conjuguer au subjonctif présent, place mentalement « Il faut que... » devant le sujet !'
  ],
  [
    'Complète au subjonctif présent : « Il faut absolument que tu ___ tes affaires avant la tombée de la nuit. »',
    'prennes',
    'prends',
    'prendras',
    'prenne',
    'Terminaisons du subjonctif présent (-e, -es, -e, -ions, -iez, -ent)',
    'Après « Il faut que tu... », le verbe « prendre » au subjonctif présent s’écrit avec la terminaison « -es » de la 2e personne du singulier : « que tu prennes » (que je prenne, que tu prennes, qu’il prenne).',
    'Au subjonctif présent, sauf « être » et « avoir », TOUS les verbes prennent « -e, -es, -e, -ions, -iez, -ent » !'
  ],
  [
    'Laquelle de ces quatre phrases à l’impératif présent est orthographiée sans aucune erreur ?',
    'Ouvre ce grimoire ancien et vas-y sans crainte !',
    'Ouvres ce grimoire ancien et va-y sans crainte !',
    'Ouvre ce grimoire ancien et va-y sans crainte !',
    'Ouvres ce grimoire ancien et vas-y sans crainte !',
    'Orthographe de l’impératif présent à la 2e personne du singulier',
    'À la 2e personne du singulier de l’impératif présent, les verbes en -er (et ceux comme « ouvrir, cueillir, offrir » qui se conjuguent comme eux) ne prennent PAS d’« -s » (« Ouvre », « Va »), SAUF devant les pronoms « en » et « y » pour la liaison euphonique (« vas-y », « manges-en »).',
    'Impératif en « -e » : jamais d’« -s » (« Mange ! », « Ouvre ! », « Va ! »), sauf trait d’union devant « y » ou « en » (« Vas-y ! ») !'
  ],

  // --- Orthographe, lexique & figures de style (11 Q) ---
  [
    'Complète avec le bon accord sujet-verbe : « La troupe des comédiens, applaudie par tous les spectateurs, ___ sur la scène. »',
    'revient',
    'reviennent',
    'reviens',
    'revenez',
    'Accord du verbe avec le noyau d’un groupe nominal sujet complexe',
    'Ne te laisse pas piéger par les pluriels proches (« des comédiens », « les spectateurs ») : le noyau du groupe nominal sujet est « La troupe » (3e personne du singulier), donc le verbe s’accorde au singulier : « revient ».',
    'Attention à l’écran grammatical : cherche le nom noyau du sujet placé avant « des comédiens ». Ce nom collectif est au singulier !'
  ],
  [
    'Choisis l’orthographe exacte des homophones dans : « ___ aventure incroyable ! Je crois ___ ne l’oubliera jamais. »',
    'Quelle / qu’elle',
    'Qu’elle / quelle',
    'Quel / qu’elle',
    'Quelle / quelle',
    'Homophones grammaticaux : « quel / quelle » vs « qu’elle »',
    'Devant le nom féminin singulier « aventure », il faut le déterminant exclamatif « Quelle » (accordé au féminin singulier). Devant le verbe « ne l’oubliera », on peut remplacer par « qu’il » (« Je crois qu’il ne l’oubliera jamais »), on écrit donc « qu’elle ».',
    'Test magique : remplace par « qu’il » ! Si la phrase reste correcte, écris « qu’elle » en deux mots avec apostrophe.'
  ],
  [
    'Complète correctement : « ___ les matins, Inès relit ___ sa scène de théâtre avec enthousiasme. »',
    'Tous / toute',
    'Tout / toute',
    'Tous / tout',
    'Toutes / toute',
    'Accord de « tout / toute / tous / toutes » déterminant',
    'Devant le groupe nominal masculin pluriel « les matins », le déterminant s’accorde au masculin pluriel : « Tous ». Devant le groupe nominal féminin singulier « sa scène », il s’accorde au féminin singulier : « toute ».',
    'Devant un nom (« les matins », « sa scène »), « tout » est déterminant et s’accorde toujours en genre et en nombre avec ce nom !'
  ],
  [
    'Complète correctement : « Les explorateurs vérifient ___ boussole puis ___ demandent aux guides la route à suivre... non : le guide ___ indique le col et ils rangent ___ cartes. »',
    'leur / leur / leurs',
    'leurs / leur / leur',
    'leur / leurs / leurs',
    'leurs / leurs / leurs',
    'Distinction « leur » (pronom invariable ou déterminant singulier) et « leurs » (déterminant pluriel)',
    '1) « leur boussole » : une seule boussole pour le groupe (nom singulier → « leur »). 2) « le guide leur indique » : devant un verbe, « leur » est un pronom personnel invariable (= à eux → jamais d’« -s »). 3) « leurs cartes » : nom pluriel → déterminant possessif « leurs ».',
    'Regarde le mot juste après : un verbe → « leur » sans -s ; un nom singulier → « leur » ; un nom pluriel → « leurs » !'
  ],
  [
    'À partir de l’analyse de ses éléments grecs, que signifie étymologiquement le nom « chronologie » (comme dans une frise chronologique) ?',
    'La science ou l’étude (-logie) du temps (chrono-)',
    'La mesure (-logie) de la Terre (chrono-)',
    'L’écriture (-logie) de la couleur (chrono-)',
    'La peur (-logie) de l’eau (chrono-)',
    'Formation des mots : radicaux grecs « chron(o)- » et « -logie »',
    'Le mot est formé de deux éléments d’origine grecque : « chronos » (le temps, qu’on retrouve dans chronomètre, anachronique) et « logos / -logie » (le discours, l’étude, la science).',
    'Mémorise ces racines grecques utiles dans toutes les matières : chrono = temps, géo = terre, bio = vie, hydro = eau, chromo = couleur !'
  ],
  [
    'Dans le mot « impensable », comment se décomposent le préfixe, le radical et le suffixe, et quel est le sens de chacun ?',
    'Préfixe privatif « im- » (contraire) + radical « pens- » (penser) + suffixe adjectival « -able » (qui peut être)',
    'Préfixe « imp- » + radical « ens » + suffixe « -able »',
    'Radical « impens- » sans préfixe + suffixe verbal « -able »',
    'Préfixe « in- » exprimant le lieu + radical « pensable » sans suffixe',
    'Dérivation lexicale : préfixe, radical et suffixe',
    'Autour du radical « pens- » (famille de penser), le suffixe « -able » forme un adjectif signifiant « qui peut être pensé », et le préfixe négatif « in- » (devenu « im- » devant la lettre p) exprime le contraire : « qui ne peut pas être pensé ».',
    'Devant les lettres m, b et p, le préfixe « in- » transforme son « n » en « m » (impossible, immobile, imbattable) !'
  ],
  [
    'Quelle différence fait-on entre une « famille de mots » et un « champ lexical » ?',
    'Une famille de mots regroupe les mots partageant le même radical, alors qu’un champ lexical regroupe les mots se rapportant à un même thème',
    'Une famille de mots ne contient que des verbes, alors qu’un champ lexical ne contient que des adjectifs',
    'Ce sont deux expressions strictement synonymes en français',
    'Un champ lexical regroupe uniquement des mots qui riment ensemble',
    'Famille morphologique de mots vs champ lexical thématique',
    'Par exemple, « mer, marin, maritime, amerrir » forment une même famille de mots (radical latin mar-), tandis que « océan, voile, boussole, tempête, capitaine » forment le champ lexical de la navigation maritime.',
    'Famille de mots = même racine d’origine ; Champ lexical = même idée / même univers thématique !'
  ],
  [
    'Quelle figure de style reconnais-tu dans la phrase : « Cette valise pèse au moins dix tonnes, je meurs de fatigue ! » ?',
    'Une hyperbole',
    'Une comparaison',
    'Une litote',
    'Une périphrase',
    'L’hyperbole (figure d’exagération)',
    'L’hyperbole consiste à exagérer fortement une réalité (« pèse dix tonnes », « je meurs de fatigue ») pour produire une vive impression ou un effet comique.',
    'Observe la démesure volontaire des expressions (« dix tonnes », « meurs de fatigue ») : quelle figure amplifie la réalité à l’extrême ?'
  ],
  [
    'Quelle figure de style distingue « Ses yeux brillaient comme deux émeraudes » de « Deux émeraudes brillaient sous son casque » ?',
    'La première est une comparaison (outil « comme ») et la seconde une métaphore (sans outil de comparaison)',
    'La première est une métaphore et la seconde une comparaison',
    'La première est une personnification et la seconde une antithèse',
    'Ce sont deux périphrases historiques',
    'Distinguer comparaison et métaphore',
    'La comparaison rapproche un comparé (« Ses yeux ») et un comparant (« deux émeraudes ») à l’aide d’un outil comparatif explicite (« comme », « tel », « semblable à »). La métaphore opère ce rapprochement directement, sans aucun outil de comparaison.',
    'Présence d’un mot-outil (« comme, tel, pareil à, ressembler à ») → comparaison ; image directe sans mot-outil → métaphore !'
  ],
  [
    'Dans « La tempête hurlait de colère et griffait les flancs du navire », quelle figure de style est employée ?',
    'Une personnification',
    'Une énumération',
    'Un euphémisme',
    'Une anaphore',
    'La personnification',
    'Attribuer des comportements, sentiments ou actions humaines (« hurlait de colère », « griffait ») à un élément naturel inanimé (« La tempête ») est une personnification.',
    'La tempête « hurle de colère » et « griffe » : on prête des sentiments et des gestes propres à un être animé ou humain à un phénomène naturel.'
  ],
  [
    'Lorsqu’un auteur désigne Venise par l’expression « la cité des Doges » ou le lion par « le roi des animaux », quelle figure de style utilise-t-il ?',
    'Une périphrase',
    'Une antithèse',
    'Une comparaison',
    'Une oxymore',
    'La périphrase',
    'Une périphrase remplace un mot unique par un groupe de mots qui le définit ou met en valeur une de ses qualités marquantes (éviter une répétition ou ennoblir le style).',
    'Au lieu de nommer directement la ville ou l’animal, l’auteur utilise un groupe nominal descriptif qui en fait le tour (« péri- » = autour).'
  ],

  // --- Thèmes littéraires officiels de 5ème (11 Q) ---
  [
    'Quel marchand vénitien du XIIIe siècle a raconté son long séjour à la cour de l’empereur mongol Kubilai Khan en Asie dans « Le Livre des merveilles » (ou « Le Devisement du monde ») ?',
    'Marco Polo',
    'Vasco de Gama',
    'Chrétien de Troyes',
    'Jean de La Fontaine',
    'Voyage et aventure : « Le Livre des merveilles » de Marco Polo (1298)',
    'Parti de Venise en 1271 jusqu’en Chine, Marco Polo dicte en 1298 son récit à Rustichello de Pise : « Le Livre des merveilles » fait découvrir aux Européens les richesses et coutumes de l’Asie et inspirera Christophe Colomb.',
    'C’est l’un des voyageurs européens les plus célèbres du Moyen Âge, parti de Venise sur la route de la soie jusqu’en Chine au XIIIe siècle.'
  ],
  [
    'Dans « Vendredi ou la Vie sauvage » de Michel Tournier (réécriture du « Robinson Crusoé » de Daniel Defoe), comment évolue la relation entre Robinson et Vendredi sur l’île de Speranza ?',
    'Robinson tente d’abord d’imposer l’ordre européen en maître, puis apprend auprès de Vendredi une vie libre et en harmonie avec la nature',
    'Robinson rentre dès la première semaine en Angleterre en abandonnant Vendredi seul sur l’île',
    'Vendredi est un pirate espagnol qui emprisonne Robinson dans une forteresse',
    'Les deux personnages ne se rencontrent jamais car ils vivent sur deux îles différentes',
    'Voyage et rencontre de l’autre : « Vendredi ou la Vie sauvage » (Michel Tournier)',
    'Après l’explosion de la grotte qui détruit ses réserves et son organisation civilisée rigide, Robinson découvre grâce à l’Indien Vendredi une existence solaire, joyeuse et fraternelle au contact de la nature.',
    'Thème clé de l’œuvre : l’ouverture à l’autre remet en question ses propres certitudes et transforme le héros !'
  ],
  [
    'À quel genre littéraire médiéval appartient « La Chanson de Roland » (fin du XIe siècle), qui célèbre le combat héroïque du neveu de Charlemagne à Roncevaux ?',
    'Une chanson de geste (poème épique chantant des exploits guerriers)',
    'Une comédie-ballet en prose (pièce mêlant théâtre et danse)',
    'Un roman policier réaliste (récit d’enquête criminelle moderne)',
    'Un fabliau satirique bourgeois (court récit comique en vers)',
    'Héros et héroïsme : la chanson de geste (« La Chanson de Roland »)',
    'En ancien français, « geste » signifie « exploit guerrier ». Composée en laisses (strophes) de décasyllabes, « La Chanson de Roland » magnifie la bravoure épique du preux Roland, de son ami sage Olivier et de son épée Durandal.',
    'Retiens : « geste » en ancien français = haut fait d’armes / exploit héroïque → « chanson de geste » !'
  ],
  [
    'Dans « La Chanson de Roland », pourquoi Roland refuse-t-il d’abord de sonner de son cor (l’olifant) comme le lui conseille son compagnon Olivier lors de l’embuscade de Roncevaux ?',
    'Par orgueil chevaleresque et sens de l’honneur, de peur que son appel à l’aide ne passe pour de la lâcheté',
    'Parce qu’il a perdu son olifant au fond d’un torrent pyrénéen la veille',
    'Parce qu’il veut trahir son oncle Charlemagne au profit des ennemis',
    'Parce qu’Olivier lui a formellement interdit d’alerter l’armée franque',
    'Le couple héroïque Roland (la prouesse démesurée) et Olivier (la sagesse)',
    'Un vers célèbre résume leur opposition : « Roland est preux et Olivier est sage ». Par sens exacerbé de l’honneur féodal, Roland refuse d’appeler Charlemagne au secours avant qu’il ne soit trop tard.',
    'Citation célèbre de 5ème : « Roland est preux et Olivier est sage » !'
  ],
  [
    'Quel grand auteur français du XIIe siècle a composé en vers octosyllabiques les romans arthuriens « Yvain ou le Chevalier au lion », « Lancelot » et « Perceval » ?',
    'Chrétien de Troyes',
    'François Rabelais',
    'Molière',
    'Victor Hugo',
    'Le roman courtois et les légendes de la Table ronde : Chrétien de Troyes',
    'Au XIIe siècle, Chrétien de Troyes invente le roman chevaleresque et courtois en langue romane autour de la cour du roi Arthur, des chevaliers de la Table ronde et de la quête d’aventure et d’amour.',
    'Ce grand romancier médiéval du XIIe siècle, originaire de Champagne, est considéré comme le fondateur du roman arthurien en langue française.'
  ],
  [
    'Dans l’idéal médiéval du roman de chevalerie, que désigne l’expression « l’amour courtois » (ou « fin’amor ») ?',
    'Le dévouement respectueux et fidèle d’un chevalier qui accomplit des prouesses pour mériter l’estime de sa dame',
    'Une alliance purement commerciale négociée entre deux marchands des foires',
    'Le mépris de toute politesse envers les habitants d’un château',
    'Une cérémonie militaire où l’on détruit son bouclier avant la bataille',
    'Valeurs chevaleresques et courtoisie au Moyen Âge',
    'La courtoisie (née dans les cours seigneuriales) allie bravoure militaire, loyauté envers le suzerain, protection des faibles et service amoureux raffiné envers une dame idéalisée.',
    'Le mot « courtois » vient de la « cour » seigneuriale : élégance des manières, loyauté et respect de la dame !'
  ],
  [
    'Dans « Yvain ou le Chevalier au lion » de Chrétien de Troyes, pourquoi un lion devient-il le fidèle compagnon d’armes d’Yvain ?',
    'Parce qu’Yvain l’a courageusement sauvé d’un serpent cracheur de feu qui l’attaquait dans la forêt',
    'Parce que Merlin a transformé l’écuyer d’Yvain en lion par enchantement',
    'Parce qu’Yvain l’a acheté dans une ménagerie lors d’un tournoi à Londres',
    'Parce que le lion gardait l’épée Excalibur coincée dans un rocher',
    'Épisode clé d’« Yvain ou le Chevalier au lion »',
    'En traversant la forêt, Yvain choisit de secourir le lion noble contre le serpent venimeux et félon. Reconnaissant, le lion s’incline devant le chevalier et l’aide ensuite dans ses combats pour racheter sa faute envers Laudine.',
    'Dans la symbolique médiévale, le lion incarne la noblesse et la loyauté, face au serpent symbole de traîtrise !'
  ],
  [
    'Dans le thème « Imaginer des univers nouveaux », comment appelle-t-on le récit d’une société idéale et harmonieuse inventée par un écrivain (d’après l’œuvre de Thomas More en 1516) ?',
    'Une utopie',
    'Une biographie',
    'Une tragédie',
    'Une chronique judiciaire',
    'Imaginer des univers nouveaux : la notion d’utopie',
    'Forgé par l’humaniste anglais Thomas More en 1516 (« Utopia », étymologiquement « le lieu qui n’existe nulle part »), le mot « utopie » désigne un monde imaginaire idéal qui invite à réfléchir aux défauts de notre propre société.',
    'Étymologie grecque : « ou-topos » signifie « lieu qui n’existe nulle part » — à distinguer de son contraire cauchemardesque (la dystopie).'
  ],
  [
    'Dans « Les Mille et Une Nuits », quelle ruse vitale Shéhérazade invente-t-elle chaque nuit pour échapper à la condamnation du sultan Schahriar ?',
    'Elle interrompt son conte merveilleux à l’aube au moment le plus captivant pour que le sultan veuille connaître la suite le lendemain',
    'Elle endort le sultan avec une potion magique préparée par Aladin',
    'Elle s’enfuit chaque soir du palais grâce à un tapis volant invisible',
    'Elle défie les gardes du palais à l’épée jusqu’au lever du soleil',
    'Le récit-cadre et le pouvoir de la parole dans « Les Mille et Une Nuits »',
    'Aidée de sa sœur Dinarzade, Shéhérazade tient le sultan en haleine grâce au suspense de ses contes enchâssés (Sinbad le marin, Ali Baba, Aladin), guérissant peu à peu le roi de sa cruauté par le pouvoir de la fiction.',
    'C’est ce qu’on appelle un « récit-cadre » : une histoire principale (Shéhérazade) qui encadre des dizaines d’autres contes !'
  ],
  [
    'Dans « Les Fourberies de Scapin » (1671) de Molière, qui est Scapin et quel rôle joue-t-il dans l’intrigue ?',
    'Un valet rusé et inventif qui monte des stratagèmes comiques pour aider deux jeunes amoureux face à leurs pères autoritaires et avares',
    'Un vieux médecin hypocondriaque qui veut marier sa fille à un apothicaire',
    'Un juge sévère venu arrêter Octave et Léandre sur le port de Marseille',
    'Un noble chevalier espagnol en quête d’un trésor perdu en mer',
    'Avec autrui (familles, amis) : la comédie de Molière et le valet rusé',
    'Héritier de la commedia dell’arte italienne, Scapin est l’archétype du valet de comédie plein d’esprit qui déjoue l’avarice des pères (Argante et Géronte) au profit de la jeunesse (Octave et Léandre).',
    'Dans la comédie de Molière, ce sont souvent les valets et servantes pleins de bon sens qui dénouent les blocages familiaux !'
  ],
  [
    'Dans la célèbre scène du sac des « Fourberies de Scapin » ou avec la réplique répétée « Mais que diable allait-il faire dans cette galère ? », quels procédés comiques Molière combine-t-il ?',
    'Le comique de gestes (coups de bâton sur le sac) et le comique de mots / de répétition',
    'Le tragique héroïque et l’épopée chevaleresque',
    'Uniquement le lyrisme poétique en alexandrins',
    'Le fantastique effrayant destiné à faire pleurer le public',
    'Les procédés du comique au théâtre (gestes, mots, situation, caractère)',
    'Au théâtre, Molière maîtrise les quatre grandes formes de comique : comique de gestes (farce du sac), comique de mots (répétition de « cette galère », accents), comique de situation (quiproquo, cachette) et comique de caractère (avarice de Géronte).',
    'Retiens les 4 ressorts du rire au théâtre : Gestes, Mots, Situation et Caractère !'
  ],
];

// ============================================================================
// 3. HISTOIRE-GÉOGRAPHIE-EMC 5ÈME (46 QUESTIONS : col5_hge_001 -> col5_hge_046)
// Code : 'C4-5E-HG-MOD' (41 QCM + 3 interactive_timeline + 2 europe_map)
// ============================================================================

const HGE_5E_PERIODS_MEDITERRANEE: TimelinePeriod[] = [
  { id: 'p5_justinien', name: 'Byzance (Justinien)', startYear: 527, endYear: 565, color: '#7C3AED' },
  { id: 'p5_hegire', name: 'Hégire & débuts Islam', startYear: 622, endYear: 750, color: '#059669' },
  { id: 'p5_charlemagne', name: 'Empire carolingien', startYear: 768, endYear: 843, color: '#2563EB' },
  { id: 'p5_schisme', name: 'Schisme chrétien', startYear: 1054, endYear: 1054, color: '#D97706' },
  { id: 'p5_croisades', name: 'Première croisade', startYear: 1095, endYear: 1099, color: '#DC2626' },
];

const HGE_5E_PERIODS_CAPETIENS: TimelinePeriod[] = [
  { id: 'p5_capet', name: 'Hugues Capet (987)', startYear: 987, endYear: 996, color: '#2563EB' },
  { id: 'p5_bouvines', name: 'Philippe Auguste (1214)', startYear: 1180, endYear: 1223, color: '#0284C7' },
  { id: 'p5_stlouis', name: 'Saint Louis (IX)', startYear: 1226, endYear: 1270, color: '#7C3AED' },
  { id: 'p5_bel', name: 'Philippe IV le Bel', startYear: 1285, endYear: 1314, color: '#D97706' },
  { id: 'p5_centans', name: 'Jeanne d’Arc & 1453', startYear: 1429, endYear: 1453, color: '#DC2626' },
];

const HGE_5E_PERIODS_MODERNITE: TimelinePeriod[] = [
  { id: 'p5_gutenberg', name: 'Gutenberg & 1453', startYear: 1450, endYear: 1453, color: '#4F46E5' },
  { id: 'p5_colomb', name: 'Grandes découvertes', startYear: 1492, endYear: 1522, color: '#059669' },
  { id: 'p5_reformes', name: 'Réforme (Luther 1517)', startYear: 1517, endYear: 1563, color: '#D97706' },
  { id: 'p5_nantes', name: 'Henri IV (1598)', startYear: 1598, endYear: 1610, color: '#0284C7' },
  { id: 'p5_louis14', name: 'Louis XIV & Versailles', startYear: 1661, endYear: 1715, color: '#DC2626' },
];

const HGE_5E_QCM: Raw5emeQcm[] = [
  // --- Histoire Thème 1 : Chrétientés et Islam (VIe-XIIIe s.), des mondes en contact ---
  [
    'Quelle ville était la capitale de l’Empire byzantin (Empire romain d’Orient) et quel monument célèbre l’empereur Justinien y a-t-il fait reconstruire au VIe siècle ?',
    'Constantinople et la basilique Sainte-Sophie',
    'Rome et le Colisée',
    'Aix-la-Chapelle et sa chapelle palatine',
    'Bagdad et la Maison de la Sagesse',
    'L’Empire byzantin sous Justinien (527-565)',
    'Héritier de l’Empire romain d’Orient, l’Empire byzantin a pour capitale Constantinople (ancienne Byzance, actuelle Istanbul). Au VIe siècle, le basileus Justinien fait compiler le Code Justinien et édifier l’immense basilique Sainte-Sophie.',
    'Repère 5ème : Empire byzantin = capitale Constantinople + empereur appelé « basileus » + basilique Sainte-Sophie !'
  ],
  [
    'Que désigne le « Grand Schisme » de 1054 dans l’histoire du christianisme ?',
    'La séparation durable entre l’Église catholique d’Occident (pape de Rome) et l’Église orthodoxe d’Orient (patriarche de Constantinople)',
    'La conquête de Jérusalem par les chevaliers croisés francs',
    'Le partage de l’Empire de Charlemagne entre ses trois petits-fils à Verdun',
    'La rupture de Martin Luther avec le pape au XVIe siècle',
    '1054 : le schisme entre catholiques et orthodoxes',
    'En raison de divergences religieuses (culte des icônes, autorité du pape, langue liturgique latine en Occident vs grecque en Orient), le pape de Rome et le patriarche de Constantinople s’excommunient mutuellement en 1054.',
    'Deux chrétientés au Moyen Âge : Occident catholique (latin, pape à Rome) vs Orient byzantin orthodoxe (grec, patriarche à Constantinople) !'
  ],
  [
    'Quel événement fondateur de l’an 622 marque le début du calendrier musulman ?',
    'L’Hégire : le départ du prophète Mahomet (Muhammad) de La Mecque vers Médine',
    'La fondation de la ville ronde de Bagdad par les califes abbassides',
    'La bataille de Poitiers en Gaule',
    'L’achèvement de la Grande Mosquée de Cordoue en Espagne',
    '622 : l’Hégire et la naissance de l’islam en Arabie',
    'Prêchant un nouveau monothéisme en Arabie, Mahomet quitte La Mecque où il rencontre de l’hostilité pour s’installer à Médine en 622 : c’est l’Hégire (« émigration »), an 1 du calendrier musulman.',
    'Date incontournable de 5ème : 622 = l’Hégire (La Mecque → Médine), début de l’ère musulmane !'
  ],
  [
    'Quel est le livre sacré des musulmans et comment appelle-t-on les successeurs politiques et religieux de Mahomet à la tête de l’empire islamique (Omeyyades de Damas, Abbassides de Bagdad) ?',
    'Le Coran et les califes',
    'La Torah et les basileus',
    'Les Évangiles et les comtes',
    'Le Code Justinien et les patriarches',
    'Le Coran, les cinq piliers et le califat',
    'Le Coran rassemble pour les musulmans la parole d’Allah révélée en arabe à Mahomet. À sa mort en 632, l’empire arabo-musulman s’étend de l’Indus à l’Espagne (Al-Andalus) sous l’autorité des califes (« successeurs »).',
    'Empereur byzantin = basileus ; chef de l’empire musulman médiéval = calife (Omeyyades à Damas, puis Abbassides à Bagdad) !'
  ],
  [
    'À quelle date Charlemagne, roi des Francs, est-il couronné empereur d’Occident à Rome par le pape, et comment contrôle-t-il les comtes de son vaste empire ?',
    'Le 25 décembre 800, en envoyant des inspecteurs appelés « missi dominici »',
    'En 496 à Reims, en nommant des sénateurs romains',
    'En 987 à Senlis, en s’appuyant sur des intendants royaux',
    'En 1214 à Bouvines, grâce aux chevaliers croisés',
    '800 : l’Empire carolingien de Charlemagne',
    'Couronné empereur à Rome à Noël 800 (capitale Aix-la-Chapelle), Charlemagne divise son empire en comtés dirigés par des comtes et les fait surveiller par des « missi dominici » (« envoyés du maître », un comte et un évêque). En 843, ses petits-fils partagent l’empire au traité de Verdun.',
    '800 = sacre impérial de Charlemagne ; 843 = partage de Verdun entre ses trois petits-fils !'
  ],
  [
    'Au Moyen Âge, la mer Méditerranée est un carrefour entre l’Occident latin, Byzance et le monde musulman. Quels types de contacts s’y déroulent du XIe au XIIIe siècle ?',
    'À la fois des affrontements guerriers (croisades, Reconquista) et d’intenses échanges commerciaux et scientifiques (Venise, Sicile, Al-Andalus)',
    'Uniquement des guerres continues ayant coupé toute route maritime pendant cinq siècles',
    'Une absence totale de navigation car les navires européens ne quittaient pas les fleuves',
    'Une union politique unique gouvernée conjointement depuis Palerme',
    'La Méditerranée médiévale : conflits et échanges',
    'Malgré les croisades lancées en 1095 par le pape Urbain II (prise de Jérusalem en 1099), les marchands italiens (Venise, Gênes) commercent activement (épices, soie) et l’Occident redécouvre des textes grecs et des savoirs mathématiques/médicaux traduits de l’arabe (chiffres dits arabes, algèbre) en Sicile et à Tolède.',
    'En Histoire 5ème, nuance toujours : la Méditerranée médiévale est un espace de CONFLITS mais aussi de COMMERCE et de TRANSFERTS CULTURELS !'
  ],

  // --- Histoire Thème 2 : Société, Église et pouvoir politique dans l'Occident féodal (XIe-XVe s.) ---
  [
    'Dans l’ordre féodal du Moyen Âge, comment appelle-t-on le seigneur qui accorde une terre (le fief) et celui qui lui jure fidélité lors de la cérémonie de l’hommage ?',
    'Le suzerain accorde le fief et sa protection au vassal, qui lui doit fidélité, conseil et aide militaire',
    'Le vassal accorde le fief au suzerain en échange du paiement de la dîme',
    'Le serf prête hommage au bourgeois de la commune libre',
    'L’abbé reçoit un fief de ses paysans tenanciers',
    'Les liens féodo-vassaliques : suzerain, vassal, hommage et fief',
    'Lors de l’hommage, le vassal place ses mains dans celles de son suzerain, lui jure fidélité (aide militaire à cheval et conseil) et reçoit en contrepartie une terre ou un revenu appelé le fief.',
    'Supérieur qui donne le fief = SUZERAIN ; seigneur qui prête serment et reçoit le fief = VASSAL !'
  ],
  [
    'Dans une seigneurie rurale au Moyen Âge, que désignent les « corvées » et les « banalités » imposées aux paysans (vilains et serfs) ?',
    'Les corvées sont des journées de travail gratuit sur la réserve du seigneur ; les banalités sont les taxes pour utiliser son moulin, son four ou son pressoir',
    'Ce sont deux fêtes religieuses organisées par l’évêque après les moissons',
    'Ce sont des salaires versés par le seigneur aux paysans chaque semaine',
    'Ce sont des chartes accordant l’indépendance fiscale aux villages',
    'La domination seigneuriale sur les campagnes (XIe-XIIIe siècles)',
    'La seigneurie comprend la réserve (exploitée pour le seigneur grâce aux corvées gratuites des paysans) et les tenures (louées aux paysans contre le cens). Le seigneur exerce la justice et perçoit les banalités sur le four, le moulin et le pressoir banaux.',
    'Corvées = travail gratuit dû au seigneur ; Banalités = péage obligatoire au four / moulin / pressoir du seigneur ; Dîme = impôt versé à l’Église !'
  ],
  [
    'Quelle différence distingue le « clergé séculier » du « clergé régulier » dans l’Église médiévale d’Occident ?',
    'Le clergé séculier (curés, évêques) vit au milieu des fidèles pour les encadrer, tandis que le clergé régulier (moines, moniales) vit retiré dans une abbaye selon une règle',
    'Le clergé séculier ne prie qu’une fois par siècle alors que le clergé régulier prie tous les jours',
    'Le clergé séculier dépend du patriarche de Byzance et le clergé régulier du roi d’Angleterre',
    'Le clergé séculier rassemble les chevaliers et le clergé régulier les marchands',
    'L’Église médiévale : clergé séculier et clergé régulier',
    '« Séculier » vient de saeculum (le monde) : prêtres et évêques encadrent la vie des paroissiens (baptême, mariage, sépulture). « Régulier » vient de regula (la règle, comme celle de saint Benoît) : les moines prient, copient des manuscrits et travaillent dans les monastères (ex : Cluny, Cîteaux).',
    'Astuce étymologie : RÉGULIER = qui suit une RÈGLE monastique dans une abbaye (moines) ; SÉCULIER = qui vit dans le monde avec les fidèles (curés, évêques) !'
  ],
  [
    'Aux XIIe et XIIIe siècles, par quelles caractéristiques architecturales une cathédrale de style gothique se distingue-t-elle d’une église romane plus ancienne ?',
    'Par sa grande hauteur, ses voûtes sur croisée d’ogives, ses arcs-boutants et ses larges vitraux laissant entrer la lumière',
    'Par ses murs très épais, ses petites fenêtres étroites, sa faible hauteur et ses voûtes sombres en berceau plein cintre',
    'Par l’absence totale de tours et l’usage exclusif du bois sans aucune pierre',
    'Par une coupole byzantine dorée dépourvue de tout vitrail',
    'De l’art roman (XIe-XIIe s.) à l’art gothique (XIIe-XVe s.)',
    'L’art roman utilise l’arc en plein cintre (demi-cercle), d’où des murs épais et sombres. Né en Île-de-France au XIIe siècle (Saint-Denis, Notre-Dame de Paris, Chartres), l’art gothique répartit le poids grâce aux croisées d’ogives et aux arcs-boutants extérieurs, permettant d’élever les nef et d’ouvrir d’immenses vitraux colorés.',
    'Roman = trapu, arcs arrondis, murs épais ; Gothique = élancé vers le ciel, ogives pointues, arcs-boutants et grands vitraux lumineux !'
  ],
  [
    'À partir du XIe-XIIIe siècle, l’essor du grand commerce fait grandir les villes d’Occident (Bruges, Venise, foires de Champagne). Qu’obtiennent les « bourgeois » lorsqu’un seigneur leur accorde une charte de franchises ?',
    'Des libertés municipales (s’administrer par un maire/échevins, limiter les taxes seigneuriales) pour leur commune',
    'Le droit de devenir tous chevaliers adoubés sans payer d’impôt au roi',
    'L’interdiction du commerce et de l’artisanat à l’intérieur des remparts',
    'La propriété de toutes les abbayes de la région',
    'L’essor urbain et l’affirmation des communes au Moyen Âge',
    'Les habitants du « bourg » (les bourgeois, souvent marchands et artisans regroupés en métiers/corporations) se regroupent en communes pour négocier ou acheter au seigneur une charte de franchises garantissant libertés commerciales et autonomie municipale (beffroi).',
    'À l’origine, le mot « bourgeois » désigne tout simplement l’habitant libre d’un « bourg » (une ville fortifiée commerçante) !'
  ],
  [
    'Comment les rois capétiens (Philippe Auguste à Bouvines en 1214, Saint Louis, Philippe IV le Bel) renforcent-ils progressivement l’État royal en France du XIIe au XVe siècle ?',
    'En agrandissant le domaine royal, en imposant la justice et la monnaie du roi, une administration (baillis/sénéchaux) et plus tard une armée et un impôt permanents',
    'En supprimant tous les impôts et en distribuant l’intégralité du domaine royal aux grands ducs',
    'En transférant la capitale du royaume de France à Rome auprès du pape',
    'En abolissant la monarchie dès 1214 pour proclamer une république parlementaire',
    'L’affirmation de l’État monarchique capétien en France',
    'En 987, Hugues Capet n’a qu’un minuscule domaine royal autour de Paris et Orléans. Ses successeurs soumettent les grands vassaux (victoire de Philippe Auguste à Bouvines en 1214), créent des représentants royaux (baillis au Nord, sénéchaux au Sud), font prévaloir la justice et la monnaie royales, puis un impôt permanent (la taille) à la fin de la guerre de Cent Ans.',
    'Retiens les 4 piliers de l’État royal qui se construit : Domaine royal agrandi + Justice/Monnaie du roi + Impôt permanent + Armée permanente !'
  ],

  // --- Histoire Thème 3 : Transformations de l'Europe et ouverture sur le monde (XVIe-XVIIe s.) ---
  [
    'En 1492, quel navigateur parti d’Espagne atteint les îles des Caraïbes (continent américain) alors qu’il cherchait une nouvelle route maritime vers l’Asie par l’Ouest ?',
    'Christophe Colomb',
    'Vasco de Gama',
    'Fernand de Magellan',
    'Jacques Cartier',
    '1492 : Christophe Colomb et les Grandes Découvertes',
    'Après la prise de Constantinople par les Ottomans en 1453, Espagnols et Portugais cherchent une route maritime vers les épices d’Asie : Colomb traverse l’Atlantique en 1492 pour les souverains d’Espagne, Vasco de Gama contourne l’Afrique vers l’Inde (1498), et l’expédition de Magellan accomplit le premier tour du monde (1519-1522).',
    'Ne confonds pas les 3 grands explorateurs : Colomb = Amérique (1492) ; Vasco de Gama = Inde par l’Afrique (1498) ; Magellan = 1er tour du monde (1519-1522) !'
  ],
  [
    'Quelles sont les conséquences dramatiques de la conquête de l’Amérique par les conquistadors européens (Cortés chez les Aztèques, Pizarro chez les Incas) au XVIe siècle ?',
    'L’effondrement démographique des populations amérindiennes (choc microbien, travail forcé, violences) et les débuts de la traite atlantique pour les plantations et mines',
    'Une alliance pacifique égalitaire maintenant intacts les empires aztèque et inca jusqu’au XIXe siècle',
    'L’abandon immédiat du continent américain par l’Espagne et le Portugal dès 1510',
    'L’interdiction de tout commerce maritime à travers l’océan Atlantique',
    'Première mondialisation et effondrement des sociétés amérindiennes',
    'La conquête européenne provoque une chute dramatique de la population amérindienne (maladies apportées d’Europe comme la variole contre lesquelles les Amérindiens n’étaient pas immunisés, guerre, travail forcé dans les mines d’argent comme Potosí). Les empires coloniaux développent l’économie de plantation en déportant des captifs africains réduits en esclavage.',
    'Terme historique clé : le « choc microbien » désigne les épidémies involontairement transmises par les Européens qui ont décimé les Amérindiens.'
  ],
  [
    'Quelle invention mise au point par Johannes Gutenberg vers 1450 à Mayence accélère puissamment la diffusion des idées des humanistes (comme Érasme) en Europe ?',
    'L’imprimerie à caractères mobiles métalliques',
    'La machine à vapeur industrielle',
    'Le télégraphe électrique',
    'La boussole magnétique chinoise',
    'L’Humanisme et l’imprimerie de Gutenberg (vers 1450)',
    'Au XVe-XVIe siècle, les humanistes placent l’être humain, l’éducation, l’esprit critique et la redécouverte des textes antiques (grecs et latins) au cœur de leur réflexion. L’imprimerie de Gutenberg permet de multiplier des livres beaucoup moins chers et plus rapides à produire que les manuscrits copiés à la main.',
    'Imprimerie de Gutenberg (v. 1450) = formidable accélérateur de l’Humanisme ET des Réformes religieuses en Europe !'
  ],
  [
    'Quelles innovations et quel soutien financier caractérisent la Renaissance artistique aux XVe et XVIe siècles (Léonard de Vinci, Michel-Ange, Raphaël) ?',
    'La maîtrise de la perspective géométrique, l’étude anatomique du corps humain, l’inspiration antique et la protection financière de mécènes (Médicis, papes, François Ier)',
    'Le refus de représenter des visages humains et le retour à des peintures plates sans aucune profondeur',
    'La disparition complète de la sculpture et de l’architecture civile en Italie et en France',
    'Le financement exclusif des artistes par des syndicats ouvriers modernes',
    'La Renaissance artistique et le mécénat (Italie, France)',
    'Née dans les cités italiennes (Florence des Médicis, Rome, Venise) avant de rayonner en Europe (François Ier invite Léonard de Vinci au Clos Lucé et fait bâtir Chambord), la Renaissance renouvelle l’art grâce à la perspective, au clair-obscur, à l’anatomie et aux motifs antiques.',
    'Définition à connaître : un « mécène » est un prince, un pape ou un riche banquier qui protège et finance les artistes et les savants !'
  ],
  [
    'En 1517, quel moine allemand affiche ses « 95 thèses » contre le commerce des indulgences, donnant naissance à la Réforme protestante ?',
    'Martin Luther',
    'Ignace de Loyola',
    'Thomas More',
    'Jean Colbert',
    '1517 : Martin Luther et les Réformes religieuses du XVIe siècle',
    'Indigné par la vente des indulgences par l’Église catholique, Martin Luther affirme en 1517 que seule la foi sauve le croyant et traduit la Bible en allemand pour que chacun la lise (suivi par Jean Calvin à Genève). L’Église catholique réagit par la Contre-Réforme (concile de Trente, 1545-1563), mais l’Europe se déchire dans des guerres de Religion.',
    'Repère l’année 1517 et la ville de Wittenberg : ce théologien allemand a donné son nom à l’une des principales branches du protestantisme.'
  ],
  [
    'En France, quel texte signé par le roi Henri IV en 1598 met fin aux guerres de Religion entre catholiques et protestants, avant d’être révoqué par Louis XIV en 1685 ?',
    'L’édit de Nantes',
    'L’ordonnance de Villers-Cotterêts',
    'Le traité de Verdun',
    'Le Code Justinien',
    '1598 : l’édit de Nantes (Henri IV) et sa révocation en 1685 (Louis XIV)',
    'Signé par Henri IV en avril 1598, l’édit de Nantes rétablit la paix civile en accordant aux protestants (huguenots) la liberté de conscience, une liberté de culte encadrée et des places fortes de sûreté. En 1685, Louis XIV le révoque par l’édit de Fontainebleau au nom de l’unité religieuse du royaume.',
    'Ce texte royal de tolérance religieuse signé par Henri IV en 1598 porte le nom d’une grande ville de l’ouest de la France, au bord de la Loire.'
  ],
  [
    'Pourquoi qualifie-t-on le règne personnel de Louis XIV (1661-1715), installé au château de Versailles à partir de 1682, de « monarchie absolue de droit divin » ?',
    'Parce que le roi affirme tenir son pouvoir directement de Dieu, concentre tous les pouvoirs (lois, justice, guerre) sans Premier ministre et domestique la noblesse à la cour de Versailles',
    'Parce que le roi partage son pouvoir à égalité avec un Parlement élu au suffrage universel tous les quatre ans',
    'Parce que le pape gouverne directement les provinces françaises à la place des intendants du roi',
    'Parce que le roi supprime tous les impôts, les armées et la cour royale',
    'Louis XIV (1661-1715) : la monarchie absolue et Versailles',
    'À la mort de Mazarin en 1661, le « Roi-Soleil » gouverne seul (aidé de ministres révocables comme Colbert et d’intendants dans les provinces). Au château de Versailles, vitrine de sa puissance, il soumet la haute noblesse par l’étiquette de la cour pour éviter toute révolte comme la Fronde.',
    'Louis XIV = Roi-Soleil + droit divin + centralisation par les intendants + Versailles (mise au pas de la noblesse) !'
  ],

  // --- Géographie 5ème (14 QCM + 2 cartes Europe = 16 Q) ---
  [
    'Quelle différence majeure oppose aujourd’hui la dynamique démographique de nombreux pays d’Afrique subsaharienne (ou de l’Inde) à celle de la plupart des pays d’Europe ?',
    'L’Afrique connaît une croissance démographique rapide avec une population très jeune, tandis que l’Europe a une croissance faible et un vieillissement marqué de sa population',
    'L’Europe a une fécondité de 6 enfants par femme alors que la population africaine diminue depuis cinquante ans',
    'Les deux continents ont exactement le même âge moyen et le même taux de natalité',
    'La croissance démographique dépend uniquement de la superficie du territoire et jamais de la natalité',
    'Croissance démographique mondiale et contrastes régionaux',
    'La population mondiale a dépassé 8 milliards d’habitants, mais les situations sont très contrastées : les pays en milieu de transition démographique (Afrique subsaharienne) doivent scolariser et employer une jeunesse nombreuse, tandis que les pays développés ayant achevé leur transition (Europe, Japon) font face au vieillissement (retraites, santé).',
    'Jeunesse nombreuse → défi des écoles, logements et emplois ; Vieillissement → défi du financement des retraites et des soins !'
  ],
  [
    'Quels sont les trois critères combinés dans l’IDH (Indice de Développement Humain, compris entre 0 et 1) créé par l’ONU pour mesurer le développement d’un pays ?',
    'La santé (espérance de vie à la naissance), l’éducation (durée de scolarisation) et le niveau de vie (revenu national brut par habitant)',
    'La superficie du pays, la hauteur de ses montagnes et le nombre de ses fleuves',
    'Le nombre de médailles olympiques, la taille de l’armée et le nombre de touristes',
    'Uniquement la quantité de pétrole et d’or produite chaque année',
    'Mesurer le développement : l’IDH (entre 0 et 1)',
    'Contrairement au seul PIB (richesse économique brute), l’IDH mesure le bien-être réel des habitants entre 0 (très faible) et 1 (très élevé, ex : Norvège, Suisse > 0,95) en croisant santé (espérance de vie), éducation et revenu moyen par habitant.',
    'Mémorise le trio de l’IDH : Santé (espérance de vie) + Éducation (scolarisation) + Revenu par habitant !'
  ],
  [
    'Même à l’intérieur d’une grande métropole d’un pays émergent (comme Mumbai en Inde ou São Paulo au Brésil) ou d’un pays riche, qu’appelle-t-on des « inégalités socio-spatiales » ?',
    'La coexistence sur un même territoire de quartiers très aisés et modernes tout près de quartiers pauvres ou de bidonvilles mal équipés',
    'Le fait que tous les habitants d’une ville disposent exactement du même logement et des mêmes revenus',
    'La différence de fuseau horaire entre deux continents éloignés',
    'La répartition naturelle des forêts et des déserts à la surface du globe',
    'Richesse et pauvreté à toutes les échelles',
    'Les inégalités de développement n’existent pas seulement entre le « Nord » et les « Suds » : à l’échelle locale d’une même ville, des quartiers d’affaires et résidences fermées (gated communities) côtoient parfois directement des bidonvilles (slums à Mumbai, favelas au Brésil).',
    'En géographie, pense toujours à changer d’échelle : mondiale (entre pays), nationale (entre régions) et locale (entre quartiers d’une ville) !'
  ],
  [
    'Quels sont les trois piliers qui doivent être conciliés pour atteindre un « développement durable » ?',
    'Le pilier économique (produire des richesses), le pilier social (réduire les inégalités, bien-être) et le pilier environnemental (préserver la planète et ses ressources)',
    'Le pilier militaire, le pilier autoroutier et le pilier minier',
    'Uniquement la protection de la nature en arrêtant toute activité humaine et économique',
    'La hausse illimitée de la consommation d’eau, de charbon et de pétrole',
    'La notion de développement durable et ses trois piliers',
    'Un développement durable répond aux besoins des générations présentes sans compromettre ceux des générations futures : il doit être à la fois économiquement efficace, socialement équitable et écologiquement soutenable (viable, vivable, équitable).',
    'Visualise les 3 cercles croisés du développement durable : Économie + Social + Environnement !'
  ],
  [
    'Sur l’ensemble de l’eau douce consommée par les activités humaines dans le monde, quel secteur en utilise à lui seul environ 70 % ?',
    'L’agriculture (notamment pour l’irrigation des cultures)',
    'L’eau de boisson domestique au robinet',
    'Les piscines municipales et les loisirs nautiques',
    'Le refroidissement des ordinateurs portables',
    'La ressource en eau douce et ses usages dans le monde',
    'L’eau douce liquide disponible est rare (moins de 1 % de l’eau terrestre totale est facilement accessible) et inégalement répartie. Environ 70 % des prélèvements mondiaux servent à l’agriculture irriguée, environ 20 % à l’industrie/énergie et 10 % aux usages domestiques.',
    'Chiffre clé de Géo 5ème : ~70 % de l’eau douce prélevée dans le monde sert à l’AGRICULTURE (irrigation) !'
  ],
  [
    'Que désigne une situation de « stress hydrique » (ou pénurie d’eau) et un « conflit d’usage » autour de l’eau ?',
    'Une disponibilité insuffisante en eau douce par habitant, entraînant des tensions entre différents utilisateurs (agriculteurs, villes, industries, tourisme, États voisins)',
    'Une inondation provoquée par la fonte printanière des neiges en haute montagne',
    'Le gel des fleuves polaires pendant l’hiver arctique',
    'Un accord commercial sur la pêche maritime en haute mer',
    'Inégale répartition de l’eau, stress hydrique et conflits d’usage',
    'En dessous de 1 700 m³ d’eau douce par habitant et par an, une région est en stress hydrique (Moyen-Orient, Afrique du Nord, Sud-Ouest américain, Sud de l’Espagne). La rareté provoque des conflits d’usage entre agriculture irriguée, villes touristiques et pays riverains d’un même fleuve (Nil, Tigre/Euphrate, Colorado).',
    'Conflit d’usage = plusieurs acteurs (agriculteurs, habitants, touristes, usines) se disputent une même ressource limitée !'
  ],
  [
    'Parmi ces quatre sources d’énergie, laquelle est une énergie renouvelable qui émet très peu de gaz à effet de serre lors de sa production d’électricité ?',
    'L’énergie solaire photovoltaïque (ou éolienne / hydraulique)',
    'Le charbon (combustible fossile issu de roches sédimentaires)',
    'Le pétrole (énergie fossile extraite du sous-sol et très émettrice)',
    'Le gaz naturel (énergie fossile non renouvelable d’origine géologique)',
    'Énergies fossiles non renouvelables vs énergies renouvelables',
    'Le charbon, le pétrole et le gaz naturel sont des énergies fossiles : leurs stocks mis des millions d’années à se former sont épuisables et leur combustion rejette massivement du CO₂ (gaz à effet de serre). L’hydraulique, l’éolien, le solaire, la géothermie et la biomasse sont renouvelables.',
    'Pétrole, charbon, gaz naturel = les 3 énergies FOSSILES (épuisables + fortes émissions de CO₂) !'
  ],
  [
    'Qu’appelle-t-on la « transition énergétique » engagée par de nombreux pays ?',
    'Le passage progressif d’un système dominé par les énergies fossiles polluantes vers la sobriété énergétique et un mix fondé sur des énergies décarbonées et renouvelables',
    'Le remplacement des lignes électriques par des lampes au pétrole',
    'L’ouverture massive de nouvelles mines de charbon pour doubler la consommation d’énergie',
    'L’exportation de tous les déchets ménagers vers un autre continent',
    'La transition énergétique face au changement climatique',
    'La transition énergétique repose sur deux leviers complémentaires : réduire le gaspillage par l’efficacité et la sobriété énergétiques (isolation des bâtiments, transports collectifs) et remplacer les énergies fossiles par des énergies renouvelables.',
    'Transition énergétique = consommer MIEUX/MOINS (sobriété, isolation) + produire AUTREMENT (renouvelables) !'
  ],
  [
    'D’après l’ONU (FAO), quand dit-on que la « sécurité alimentaire » d’une population est assurée ?',
    'Lorsque tous les habitants ont accès à tout moment à une nourriture suffisante, saine et nutritive leur permettant de mener une vie active et en bonne santé',
    'Uniquement lorsqu’un pays interdit toute importation ou exportation de céréales',
    'Lorsque des vigiles surveillent l’entrée de tous les supermarchés d’une ville',
    'Lorsqu’un pays ne cultive qu’une seule plante destinée à l’exportation',
    'Nourrir les humains : sécurité alimentaire, sous-alimentation et malnutrition',
    'À l’échelle mondiale, la production agricole globale suffirait à nourrir plus de 8 milliards d’humains, mais la pauvreté, les conflits, le dérèglement climatique et le gaspillage entraînent la sous-alimentation (manque de calories) dans certaines régions, tandis que la malnutrition par excès (obésité) progresse ailleurs.',
    'Distingue bien : sous-alimentation (pas assez à manger en quantité) et malnutrition (alimentation déséquilibrée : carences ou excès/obésité) !'
  ],
  [
    'Quelle différence oppose l’agriculture productiviste (intensive) à une agriculture durable (comme l’agroécologie ou l’agriculture biologique) ?',
    'L’agriculture intensive cherche de très hauts rendements (engrais, pesticides, mécanisation), tandis que l’agriculture durable protège les sols, l’eau, la biodiversité et les paysans',
    'L’agriculture intensive n’utilise aucun outil mécanique, contrairement à l’agriculture vivrière qui dépend de grosses moissonneuses-batteuses',
    'L’agriculture durable consiste à défricher les forêts tropicales pour implanter des monocultures intensives destinées à l’exportation',
    'Il n’existe aucune différence réelle entre ces deux modèles agricoles, qui emploient exactement les mêmes quantités d’engrais chimiques',
    'Des modèles agricoles face au défi du développement durable',
    'Si l’agriculture productiviste a fortement augmenté les rendements au XXe siècle, ses excès épuisent ou polluent parfois les nappes phréatiques et les sols. Des pratiques durables (rotation des cultures, réduction des pesticides, irrigation goutte-à-goutte, circuits courts) visent à concilier production et environnement.',
    'Irrigation au goutte-à-goutte + agroécologie + circuits courts = exemples concrets d’agriculture durable à citer !'
  ],
  [
    'En géographie des risques, comment définit-on exactement un « risque majeur » à partir des notions d’« aléa » et de « vulnérabilité » ?',
    'Le risque est la rencontre entre un aléa (phénomène potentiellement dangereux, naturel ou technologique) et des enjeux humains vulnérables (population, bâtiments, activités)',
    'Un aléa dans un désert totalement inhabité constitue toujours un risque humain maximal',
    'La vulnérabilité désigne la magnitude d’un séisme et l’aléa désigne le nombre d’hôpitaux',
    'Un risque majeur ne concerne que les cyclones tropicaux et jamais les usines chimiques',
    'Formule fondamentale : Risque = Aléa × Enjeux (Vulnérabilité)',
    'Un phénomène naturel (cyclone, crue, séisme = aléa naturel) ou un accident d’usine chimique (= aléa technologique) ne crée un risque pour l’homme que s’il menace une population et des biens exposés. Plus la société est pauvre ou mal préparée, plus sa vulnérabilité est forte.',
    'Équation d’or de Géographie 5ème : RISQUE = ALÉA (le danger possible) × VULNÉRABILITÉ (fragilité de la population exposée) !'
  ],
  [
    'Parmi ces quatre exemples, lequel relève d’un « risque technologique » (ou industriel) et non d’un risque naturel ?',
    'L’explosion ou la fuite toxique d’une usine chimique classée Seveso située près d’habitations',
    'La crue centennale d’un fleuve méditerranéen lors d’un épisode cévenol',
    'Un cyclone tropical frappant le delta densément peuplé du Bangladesh',
    'Une sécheresse prolongée menaçant les récoltes céréalières',
    'Distinguer risques naturels (climatiques, géologiques) et risques technologiques',
    'Les risques technologiques sont liés aux activités humaines (accident industriel chimique comme AZF/Seveso, accident nucléaire, marée noire, rupture de barrage), alors que les crues, tempêtes, séismes ou éruptions volcaniques sont des aléas d’origine naturelle.',
    'Lié à la nature (météo, climat, Terre interne) = risque naturel ; lié à une installation humaine dangereuse (usine, transport de matières) = risque technologique !'
  ],
  [
    'En quoi consiste la « prévention » d’un risque majeur (par exemple un Plan de Prévention des Risques d’Inondation — PPRI — en France) ?',
    'À réduire la vulnérabilité AVANT la catastrophe : interdire de construire en zone inondable rouge, bâtir des digues, informer/exercer les habitants et mettre en place des systèmes d’alerte',
    'À empêcher totalement les nuages de former de la pluie au-dessus d’un bassin versant grâce à des canons météorologiques permanents',
    'À attendre que l’inondation ait eu lieu sans établir de carte des zones à risque ni diffuser aucune consigne de sécurité aux habitants',
    'À construire en priorité les écoles, les casernes et les hôpitaux dans le lit majeur du fleuve pour rester au plus près de l’eau',
    'Prévenir les risques et réduire la vulnérabilité des sociétés',
    'On ne peut pas supprimer un aléa naturel (la pluie ou une tempête), mais on peut réduire la vulnérabilité grâce à la prévision météo (vigilance), l’aménagement (zones non constructibles du PPRI, normes parasismiques) et la culture du risque (exercices PPMS au collège).',
    'Un pays développé subit souvent moins de victimes face au même aléa qu’un pays très pauvre, car sa prévention réduit sa vulnérabilité !'
  ],
  [
    'Face au changement climatique global lié aux émissions humaines de gaz à effet de serre, quelle est la différence entre « atténuation » et « adaptation » ?',
    'L’atténuation vise à réduire les émissions de gaz à effet de serre pour limiter le réchauffement, tandis que l’adaptation ajuste nos territoires à ses effets déjà présents (digues, végétalisation des villes, cultures économes en eau)',
    'L’atténuation consiste à augmenter la climatisation au charbon et l’adaptation à couper toutes les forêts urbaines',
    'L’adaptation supprime l’effet de serre naturel de la Terre en quelques semaines',
    'Ces deux termes désignent uniquement la prévision météo du lendemain',
    'Changement global : atténuer les causes et s’adapter aux conséquences',
    'Le réchauffement global accentue la fonte des glaciers, l’élévation du niveau marin et les événements météo extrêmes (canicules, sécheresses, pluies intenses). Les sociétés agissent sur deux fronts : atténuer les causes (décarboner) et s’adapter aux impacts (îlots de fraîcheur urbains, gestion des littoraux).',
    'Atténuer = agir sur les CAUSES (moins de CO₂) ; S’adapter = se protéger contre les CONSÉQUENCES (chaleur, montée des eaux) !'
  ],

  // --- EMC 5ème : Égalité, discriminations, solidarité, identités (8 Q) ---
  [
    'Au regard de la loi française, qu’est-ce qu’une « discrimination » ?',
    'Le fait de traiter défavorablement une personne (pour un emploi, un logement, un service) en raison d’un critère interdit par la loi comme son origine, son sexe, son handicap ou sa religion',
    'Le fait de classer des candidats à un concours anonyme selon leur note obtenue à l’épreuve',
    'Le fait de réserver les places de stationnement proches d’une entrée aux personnes à mobilité réduite',
    'Une simple divergence d’opinion sportive ou musicale lors d’une discussion polie entre amis',
    'EMC : L’égalité en droit et l’interdiction des discriminations',
    'En France, la loi punit sévèrement toute discrimination (jusqu’à 3 ans d’emprisonnement et 45 000 € d’amende dans le Code pénal) fondée sur plus de 25 critères prohibés (origine, sexe, handicap, apparence physique, religion, orientation sexuelle, âge, état de santé...).',
    'Une discrimination n’est pas une simple opinion : c’est un DÉLIT puni par la loi qui brise le principe républicain d’égalité !'
  ],
  [
    'Quelle autorité indépendante gratuite toute personne victime ou témoin d’une discrimination peut-elle saisir en France pour faire respecter ses droits ?',
    'Le Défenseur des droits',
    'L’Académie française',
    'La Banque centrale européenne',
    'Météo-France',
    'Faire respecter l’égalité : le rôle du Défenseur des droits',
    'Inscrit dans la Constitution, le Défenseur des droits est une autorité administrative indépendante que tout citoyen (y compris un mineur pour les droits de l’enfant) peut saisir gratuitement en cas de discrimination ou d’atteinte à ses droits.',
    'En EMC, cette autorité constitutionnelle indépendante veille au respect des droits des citoyens, des enfants et à la lutte contre les discriminations.'
  ],
  [
    'Comment appelle-t-on une idée reçue simpliste et généralisante appliquée à tout un groupe de personnes (ex : « tel métier n’est que pour les garçons / que pour les filles ») ?',
    'Un stéréotype (ou préjugé)',
    'Un texte constitutionnel',
    'Une preuve scientifique vérifiée',
    'Un acte d’état civil',
    'Déconstruire les stéréotypes et les préjugés (sexisme, racisme)',
    'Un stéréotype est un cliché figé qui enferme un groupe entier dans une étiquette réductrice ; il nourrit les préjugés (jugements sans connaître la personne) qui peuvent conduire au rejet, au sexisme, au racisme ou aux discriminations.',
    'Enchaînement à retenir en EMC : Stéréotype (cliché) → Préjugé (jugement a priori) → Rejet / Discrimination (acte illégal) !'
  ],
  [
    'Depuis la loi de février 2005 sur le handicap en France, que garantit le principe d’« école inclusive » et d’accessibilité ?',
    'Le droit pour les élèves en situation de handicap d’être scolarisés en milieu ordinaire grâce à des aménagements adaptés (accessibilité, AESH, matériel pédagogique)',
    'L’interdiction aux élèves en situation de handicap de passer les examens nationaux',
    'L’absence totale d’adaptation des bâtiments publics construits en ville',
    'L’obligation pour les familles de financer seules les rampes d’accès des mairies',
    'Égalité et compensation du handicap (loi de 2005)',
    'Traiter tout le monde avec équité implique parfois d’adapter les conditions (tiers-temps aux examens, accompagnant AESH, rampes, braille, sous-titrage) afin de compenser le handicap et permettre à chacun d’exercer réellement les mêmes droits.',
    'L’accessibilité et les aménagements ne sont pas des privilèges : ils rétablissent l’égalité réelle des chances !'
  ],
  [
    'Quel grand organisme créé en France en 1945 incarne la « solidarité nationale » en protégeant tous les assurés contre les risques de la vie (maladie, accidents, vieillesse, famille) grâce aux cotisations et à l’impôt ?',
    'La Sécurité sociale',
    'La Chambre de commerce internationale',
    'Le Conseil d’architecture gothique',
    'La Bourse des valeurs mobilières',
    'La solidarité nationale : Sécurité sociale et redistribution',
    'Fondée sur le principe « chacun cotise selon ses moyens et reçoit selon ses besoins », la Sécurité sociale mutualise les ressources pour rembourser les soins médicaux, verser les retraites et les allocations familiales, réduisant ainsi les inégalités.',
    'Créée à la Libération en 1945, cette institution repose sur un principe simple : chacun cotise selon ses moyens et est protégé selon ses besoins.'
  ],
  [
    'Lorsque des citoyens bénévoles s’engagent dans des associations (Restos du Cœur, Secours populaire, Croix-Rouge) ou que des ONG interviennent lors d’un séisme à l’étranger, quelle valeur de la devise républicaine mettent-ils en pratique ?',
    'La Fraternité (solidarité citoyenne, nationale et internationale)',
    'La censure administrative (contrôle préalable de la presse)',
    'La féodalité seigneuriale (système de vassalité du Moyen Âge)',
    'Le protectionnisme douanier (taxation des marchandises importées)',
    'Fraternité, engagement associatif et solidarité internationale',
    'À côté de la solidarité publique organisée par l’État (Sécurité sociale, pompiers, aide publique au développement) et par l’ONU (UNICEF, PAM), la solidarité s’exprime aussi par l’engagement bénévole des citoyens dans des associations loi 1901 et des ONG humanitaires.',
    'En EMC, distingue les 2 acteurs de la solidarité : pouvoirs publics (État, collectivités, ONU) ET société civile (associations, ONG, bénévoles) !'
  ],
  [
    'Quels éléments composent l’« identité légale » (état civil) d’une personne dès sa naissance en France ?',
    'Son nom de famille, ses prénoms, sa date et son lieu de naissance, sa filiation et sa nationalité inscrits sur son acte de naissance',
    'Ses goûts musicaux, son jeu vidéo préféré et son pseudonyme sur les réseaux sociaux',
    'Uniquement la couleur de ses vêtements et le sport qu’elle pratique le mercredi',
    'Le montant de son argent de poche et la liste de ses amis',
    'Identité légale (état civil) vs identité personnelle',
    'L’acte de naissance enregistré à la mairie fixe l’identité légale qui permet d’être reconnu par l’État et d’avoir des droits (carte nationale d’identité, passeport). L’identité personnelle s’enrichit quant à elle tout au long de la vie par l’histoire familiale, les goûts, les choix et les appartenances collectives.',
    'Ne confonds pas l’identité LÉGALE (fixée par l’état civil, officielle) et l’identité PERSONNELLE (riche, multiple et évolutive) !'
  ],
  [
    'Pourquoi dit-on que chaque individu possède une « identité plurielle » au sein de la société ?',
    'Parce qu’une même personne appartient simultanément à plusieurs groupes (famille, classe de 5ème, club sportif, commune, citoyenneté, culture) sans se réduire à une seule étiquette',
    'Parce que la loi autorise chaque citoyen à posséder quatre cartes d’identité avec quatre dates de naissance différentes',
    'Parce qu’il est interdit d’avoir à la fois des amis au collège et une activité artistique',
    'Parce que l’identité d’un être humain ne change jamais entre le jour de sa naissance et ses 80 ans',
    'Identité personnelle, identités collectives et vivre-ensemble',
    'Reconnaître que notre identité est composée de multiples facettes (familiale, scolaire, locale, nationale, culturelle, sportive...) aide à comprendre les autres, à refuser les stéréotypes réducteurs et à vivre ensemble dans le respect mutuel.',
    'Réduire quelqu’un à une seule facette de son identité mène au stéréotype ; reconnaître nos identités multiples favorise le respect !'
  ],
];

const HGE_5E_TIMELINES: Raw5emeTimelineItem[] = [
  {
    prompt: 'Chrétientés et Islam (VIe-XIIIe siècles) : place ces 4 grands repères historiques sur la bonne période de la frise :',
    textToSpeak: 'Place ces quatre repères sur les mondes méditerranéens du Moyen Âge sur la frise chronologique.',
    timelinePayload: {
      periods: HGE_5E_PERIODS_MEDITERRANEE,
      events: [
        {
          id: 'ev5_hegire',
          title: 'L’Hégire de Mahomet vers Médine (622) et expansion de l’Islam',
          periodId: 'p5_hegire',
          hint: 'Point de départ du calendrier musulman au VIIe siècle',
        },
        {
          id: 'ev5_croisade1',
          title: 'Appel d’Urbain II (1095) et prise de Jérusalem lors de la 1re croisade (1099)',
          periodId: 'p5_croisades',
          hint: 'Expédition armée des chrétiens d’Occident à la toute fin du XIe siècle',
        },
        {
          id: 'ev5_justinien',
          title: 'Règne de Justinien à Constantinople et construction de Sainte-Sophie',
          periodId: 'p5_justinien',
          hint: 'Apogée de l’Empire byzantin au VIe siècle (527-565)',
        },
        {
          id: 'ev5_charlemagne',
          title: 'Couronnement impérial de Charlemagne à Rome (800) et partage de Verdun (843)',
          periodId: 'p5_charlemagne',
          hint: 'Empire franc d’Occident au IXe siècle',
        },
      ],
    },
    correctAnswer: {
      ev5_hegire: 'p5_hegire',
      ev5_croisade1: 'p5_croisades',
      ev5_justinien: 'p5_justinien',
      ev5_charlemagne: 'p5_charlemagne',
    },
    ruleTitle: 'Repères chronologiques : Byzance, Islam, Empire carolingien et Croisades',
    explanation:
      '527-565 : règne de Justinien à Constantinople (Sainte-Sophie). 622 : l’Hégire, naissance de l’ère musulmane. 800 : sacre impérial de Charlemagne (puis partage de Verdun en 843). 1054 : schisme entre Rome et Constantinople. 1095-1099 : première croisade.',
    foxTip: 'Classe ces repères du VIe au XIe siècle : commence par l’Empire byzantin, puis la naissance de l’islam, le couronnement carolingien, et enfin les expéditions vers Jérusalem.',
    postAnswerMnemonic: 'Repères VIe–XIe s. : VIe (Justinien) ➔ 622 (Hégire) ➔ 800 (Charlemagne) ➔ 1095 (1re Croisade).',
  },
  {
    prompt: 'L’affirmation de l’État monarchique capétien en France (Xe-XVe siècles) : place ces 4 jalons sur la frise :',
    textToSpeak: 'Place ces quatre jalons de la construction du royaume de France au Moyen Âge sur la frise.',
    timelinePayload: {
      periods: HGE_5E_PERIODS_CAPETIENS,
      events: [
        {
          id: 'ev5_bouvines',
          title: 'Victoire de Philippe Auguste à Bouvines et extension du domaine royal',
          periodId: 'p5_bouvines',
          hint: 'Grande victoire royale de 1214 face à une coalition européenne',
        },
        {
          id: 'ev5_centans',
          title: 'Intervention de Jeanne d’Arc à Orléans (1429) et fin de la guerre de Cent Ans (1453)',
          periodId: 'p5_centans',
          hint: 'Milieu du XVe siècle et sacre de Charles VII à Reims',
        },
        {
          id: 'ev5_capet',
          title: 'Élection et sacre d’Hugues Capet, fondateur de la dynastie capétienne',
          periodId: 'p5_capet',
          hint: '987 : début de la dynastie capétienne',
        },
        {
          id: 'ev5_bel',
          title: 'Philippe IV le Bel réunit les premiers états généraux et renforce l’administration royale',
          periodId: 'p5_bel',
          hint: 'Tournant des XIIIe et XIVe siècles (1285-1314)',
        },
      ],
    },
    correctAnswer: {
      ev5_bouvines: 'p5_bouvines',
      ev5_centans: 'p5_centans',
      ev5_capet: 'p5_capet',
      ev5_bel: 'p5_bel',
    },
    ruleTitle: 'Repères chronologiques : d’Hugues Capet (987) à la fin de la guerre de Cent Ans (1453)',
    explanation:
      '987 : avènement d’Hugues Capet. 1214 : victoire de Philippe Auguste à Bouvines. XIIIe siècle : justice royale sous Saint Louis, puis administration centralisée sous Philippe IV le Bel (1285-1314). 1429-1453 : épopée de Jeanne d’Arc et victoire finale de Charles VII mettant fin à la guerre de Cent Ans.',
    foxTip: 'Suis le renforcement progressif du pouvoir royal du Xe au XVe siècle : l’élection du fondateur de la dynastie, la grande victoire féodale du XIIIe siècle, la centralisation vers 1300, puis la fin du long conflit franco-anglais.',
    postAnswerMnemonic: 'Monarchie capétienne : 987 (Hugues Capet) ➔ 1214 (Bouvines) ➔ v. 1300 (Philippe le Bel) ➔ 1453 (fin guerre de Cent Ans).',
  },
  {
    prompt: 'Transformations de l’Europe aux XVe-XVIIe siècles : place ces 4 événements majeurs de l’époque moderne sur la frise :',
    textToSpeak: 'Place ces quatre repères de la Renaissance, des Réformes et de la monarchie absolue sur la frise.',
    timelinePayload: {
      periods: HGE_5E_PERIODS_MODERNITE,
      events: [
        {
          id: 'ev5_luther',
          title: 'Les 95 thèses de Martin Luther et naissance de la Réforme protestante',
          periodId: 'p5_reformes',
          hint: 'Rupture religieuse engagée en 1517 en Allemagne',
        },
        {
          id: 'ev5_louis14',
          title: 'Règne personnel de Louis XIV, installation de la cour à Versailles (1682) et révocation en 1685',
          periodId: 'p5_louis14',
          hint: 'Apogée de la monarchie absolue au XVIIe siècle (1661-1715)',
        },
        {
          id: 'ev5_colomb',
          title: 'Arrivée de Christophe Colomb en Amérique (1492) et tour du monde de Magellan (1519-1522)',
          periodId: 'p5_colomb',
          hint: 'Grandes découvertes maritimes autour de 1500',
        },
        {
          id: 'ev5_nantes',
          title: 'Signature de l’édit de Nantes par Henri IV rétablissant la paix religieuse en France',
          periodId: 'p5_nantes',
          hint: 'Pacification du royaume en 1598 à la fin du XVIe siècle',
        },
      ],
    },
    correctAnswer: {
      ev5_luther: 'p5_reformes',
      ev5_louis14: 'p5_louis14',
      ev5_colomb: 'p5_colomb',
      ev5_nantes: 'p5_nantes',
    },
    ruleTitle: 'Repères chronologiques : Grandes découvertes, Réformes et Absolutisme (XVe-XVIIe s.)',
    explanation:
      'Vers 1450-1453 : imprimerie de Gutenberg et chute de Constantinople. 1492 : Christophe Colomb atteint l’Amérique. 1517 : 95 thèses de Luther. 1598 : édit de Nantes d’Henri IV. 1661-1715 : règne personnel de Louis XIV (cour à Versailles en 1682, révocation de l’édit de Nantes en 1685).',
    foxTip: 'Ordonne les bouleversements de l’époque moderne du XVe au XVIIe siècle : les grandes découvertes maritimes, la rupture religieuse en Allemagne, la paix religieuse en France, puis la monarchie absolue à Versailles.',
    postAnswerMnemonic: 'Époque moderne (5ème) : 1492 (Colomb) ➔ 1517 (Luther) ➔ 1598 (Édit de Nantes) ➔ 1661-1715 (Louis XIV).',
  },
];

const HGE_5E_MAPS: Raw5emeMapItem[] = [
  {
    prompt: 'L’Europe de la Renaissance, des Réformes et des Grandes Découvertes (XVe-XVIe s.) : place sur la carte l’Italie (berceau de la Renaissance), le Portugal et l’Espagne (pionniers des grandes découvertes), l’Allemagne (Gutenberg, Luther) et la France (François Ier) :',
    textToSpeak: 'Place sur la carte d’Europe l’Italie, le Portugal, l’Espagne, l’Allemagne et la France.',
    europeMapPayload: {
      mode: 'place_countries',
      countriesToPlace: [
        { code: 'IT', name: 'Italie (Renaissance : Florence, Rome)' },
        { code: 'PT', name: 'Portugal (Vasco de Gama)' },
        { code: 'ES', name: 'Espagne (expédition de Colomb, 1492)' },
        { code: 'DE', name: 'Allemagne (Gutenberg, Luther)' },
        { code: 'FR', name: 'France (Chambord, François Ier)' },
      ],
    },
    correctAnswer: {
      IT: 'IT',
      PT: 'PT',
      ES: 'ES',
      DE: 'DE',
      FR: 'FR',
    },
    ruleTitle: 'Repères spatiaux 5ème : foyers de la Renaissance, des Réformes et des Grandes Découvertes',
    explanation:
      'Aux XVe et XVIe siècles, l’Italie (Florence, Rome, Venise) est le berceau artistique de la Renaissance ; le Portugal (facade atlantique) et l’Espagne lancent les grandes explorations océaniques ; l’espace germanique voit naître l’imprimerie (Mayence) et la Réforme luthérienne (1517) ; la France diffuse la Renaissance sous François Ier.',
    foxTip: 'Sur la péninsule Ibérique au sud-ouest : le Portugal borde l’Atlantique à l’ouest, tandis que l’Espagne occupe la majeure partie de la péninsule !',
  },
  {
    prompt: 'Géographie 5ème — Démographie, transition énergétique et adaptation aux risques en Europe : place les Pays-Bas (polders face au risque de submersion marine), l’Allemagne (État le plus peuplé de l’UE, vieillissement et Energiewende), le Danemark (pionnier de l’éolien) et la Norvège (hydroélectricité) :',
    textToSpeak: 'Place sur la carte les Pays-Bas, l’Allemagne, le Danemark et la Norvège.',
    europeMapPayload: {
      mode: 'place_countries',
      countriesToPlace: [
        { code: 'NL', name: 'Pays-Bas (digues & polders)' },
        { code: 'DE', name: 'Allemagne (vieillissement & transition)' },
        { code: 'DK', name: 'Danemark (éolien en mer)' },
        { code: 'NO', name: 'Norvège (hydroélectricité)' },
      ],
    },
    correctAnswer: {
      NL: 'NL',
      DE: 'DE',
      DK: 'DK',
      NO: 'NO',
    },
    ruleTitle: 'Repères spatiaux 5ème : gestion des risques littoraux, démographie et énergies en Europe du Nord-Ouest',
    explanation:
      'Les Pays-Bas (dont une grande partie est sous le niveau de la mer) protègent leurs polders grâce au plan Delta contre le risque de submersion. L’Allemagne (~84 millions d’hab.) illustre les défis du vieillissement démographique et de la transition énergétique. Le Danemark (péninsule au nord de l’Allemagne) et la Norvège (façade atlantique scandinave) produisent une part majeure d’électricité renouvelable (éolienne et hydraulique).',
    foxTip: 'Utilise le zoom pour bien distinguer les Pays-Bas (à l’ouest de l’Allemagne, sur la mer du Nord) et le Danemark (juste au nord de l’Allemagne) !',
  },
];

// ============================================================================
// 4. SCIENCES 5ÈME — PHYSIQUE-CHIMIE, SVT & TECHNOLOGIE
// (46 QUESTIONS : col5_sci_001 -> col5_sci_046) — Code : 'C4-5E-SC-EXP'
// ============================================================================

const SCIENCES_5E_QCM: Raw5emeQcm[] = [
  // --- Physique-Chimie 5ème (18 Q) ---
  [
    'Comment s’appelle le changement d’état physique de l’eau lorsqu’un glaçon (état solide) devient de l’eau liquide, et comment s’appelle le changement inverse ?',
    'De solide à liquide : la fusion ; de liquide à solide : la solidification',
    'De solide à liquide : la dissolution ; de liquide à solide : la liquéfaction',
    'De solide à liquide : la vaporisation ; de liquide à solide : la sublimation',
    'De solide à liquide : la liquéfaction ; de liquide à solide : la fusion',
    'Vocabulaire des changements d’état de la matière',
    'Ne confonds jamais « fusion » (un glaçon fond tout seul sous l’effet de la chaleur : solide → liquide) et « dissolution » (du sel ou du sucre se dissout dans un solvant liquide) ! Le passage liquide → solide est la solidification.',
    'Piège n°1 de chimie en 5ème : un glaçon FOND (fusion), tandis que le sucre SE DISSOUT (dissolution) !'
  ],
  [
    'Lorsque de la vapeur d’eau invisible (état gazeux) présente dans une salle de bain se transforme en fines gouttelettes d’eau liquide (buée) sur un miroir froid, quel changement d’état a lieu ?',
    'Une liquéfaction (parfois appelée condensation liquide)',
    'Une vaporisation (passage de l’état liquide à l’état gazeux)',
    'Une solidification (passage de l’état liquide à l’état solide)',
    'Une fusion (passage de l’état solide à l’état liquide)',
    'Vaporisation (liquide → gaz) et liquéfaction (gaz → liquide)',
    'Le passage de l’état liquide à l’état gazeux est la vaporisation (par évaporation lente ou par ébullition à 100 °C). Le passage inverse de l’état gazeux (vapeur d’eau) à l’état liquide (buée, nuages, rosée) est la liquéfaction.',
    'Vapeur d’eau (gaz invisible) → gouttelettes de buée sur une vitre froide (liquide) = LIQUÉFACTION !'
  ],
  [
    'Quel réactif chimique utilise-t-on au laboratoire pour prouver la présence d’eau dans un liquide ou un aliment, et quel changement de couleur observe-t-on ?',
    'Le sulfate de cuivre anhydre, qui passe du blanc au bleu au contact de l’eau',
    'L’eau de chaux, qui devient trouble et blanchâtre au contact de l’eau',
    'Le jus de chou rouge, qui devient noir en présence d’eau pure',
    'La teinture d’iode, qui devient orange vif au contact de l’eau',
    'Test d’identification de l’eau par le sulfate de cuivre anhydre',
    '« Anhydre » signifie « sans eau » : le sulfate de cuivre anhydre est une poudre blanche qui s’hydrate et bleuit dès qu’elle touche de l’eau (tandis que l’eau de chaux identifie le dioxyde de carbone CO₂).',
    'Deux tests à ne jamais mélanger : Sulfate de cuivre anhydre (blanc → bleu) = EAU ; Eau de chaux qui se trouble = CO₂ !'
  ],
  [
    'Lorsqu’on chauffe de l’eau pure sous pression atmosphérique normale jusqu’à ébullition, qu’observe-t-on sur la courbe de température pendant toute la durée de l’ébullition ?',
    'Un palier de température horizontal constant à 100 °C tant qu’il reste de l’eau liquide',
    'Une augmentation continue de la température jusqu’à 150 °C dans la casserole',
    'Une baisse brusque de la température à 50 °C dès la première bulle',
    'Des oscillations aléatoires entre 0 °C et 200 °C',
    'Palier de température lors du changement d’état d’un corps pur',
    'Caractéristique fondamentale d’un corps pur : son changement d’état (fusion à 0 °C ou ébullition à 100 °C pour l’eau pure) s’effectue à température constante (palier horizontal). Au contraire, un mélange (eau salée) n’a pas de palier horizontal net.',
    'Palier horizontal sur le graphique de température = changement d’état d’un CORPS PUR !'
  ],
  [
    'Emma place 200 g d’eau liquide dans une bouteille ouverte (ou un récipient souple fermé) au congélateur jusqu’à solidification complète. Que deviennent la masse et le volume de la glace obtenue ?',
    'La masse reste exactement égale à 200 g, mais le volume augmente (la glace prend plus de place que l’eau liquide)',
    'La masse augmente à 220 g et le volume reste exactement identique',
    'La masse diminue à 180 g et le volume diminue également',
    'La masse et le volume restent tous les deux strictement inchangés',
    'Conservation de la masse et variation du volume lors d’un changement d’état',
    'Lors d’un changement d’état, le nombre de molécules d’eau ne change pas : la masse se conserve (toujours 200 g). En revanche, l’eau a la particularité d’augmenter de volume en gelant (c’est pourquoi une bouteille en verre pleine éclate au congélateur !).',
    'Règle d’or : lors d’un changement d’état, la MASSE se conserve toujours, mais le VOLUME varie !'
  ],
  [
    'Lorsqu’on dissout 15 g de sel dans 200 g d’eau et qu’on obtient un liquide parfaitement limpide, quels sont les noms scientifiques du sel, de l’eau, du mélange obtenu, et quelle est sa masse totale ?',
    'Le sel est le soluté, l’eau est le solvant, le mélange homogène est une solution aqueuse de masse totale 215 g',
    'Le sel est le solvant, l’eau est le soluté, le mélange hétérogène pèse toujours 200 g',
    'Le sel disparaît totalement : la solution obtenue ne pèse plus que 200 g',
    'L’eau et le sel forment une émulsion de masse 185 g',
    'Dissolution (soluté, solvant, solution) et conservation de la masse',
    'Le corps dissous (le sel) est le soluté, le liquide qui dissout (l’eau) est le solvant, et le mélange homogène obtenu est une solution aqueuse. Le sel devient invisible à l’œil nu mais ses particules sont toujours là : la masse totale se conserve (200 g + 15 g = 215 g).',
    'Dissous ne veut jamais dire disparu : Masse de la solution = Masse du solvant + Masse du soluté !'
  ],
  [
    'La solubilité du sel de cuisine dans l’eau à 20 °C est d’environ 360 g/L. Que se passe-t-il si Léo verse 40 g de sel dans 100 mL (0,1 L) d’eau à 20 °C et agite longuement ?',
    'La solution est saturée : 36 g de sel se dissolvent au maximum et 4 g de sel restent solides au fond du bécher',
    'Les 40 g de sel se dissolvent entièrement car l’eau peut dissoudre une quantité infinie de sel',
    'Aucun grain de sel ne se dissout et les 40 g flottent à la surface',
    'L’eau entre immédiatement en ébullition à 100 °C',
    'Solubilité et saturation d’une solution',
    '360 g par litre équivaut, par proportionnalité, à 36 g pour 0,1 L (100 mL). Au-delà de cette limite, la solution est saturée : l’excédent (40 − 36 = 4 g) ne peut plus se dissoudre et forme un dépôt solide (mélange devenu hétérogène).',
    'Pense à convertir les mL en L : 100 mL = 0,1 L, donc la masse maximale dissoute est 360 × 0,1 = 36 g !'
  ],
  [
    'Quelle technique de séparation permet de récupérer les particules solides en suspension dans une eau boueuse après décantation ?',
    'La filtration à l’aide d’un entonnoir et d’un filtre en papier (qui laisse passer un liquide limpide appelé le filtrat)',
    'La congélation rapide à −20 °C afin de transformer toute la boue en glace homogène',
    'L’ajout de sulfate de cuivre anhydre dans le bécher pour absorber les particules solides',
    'L’aimantation avec un barreau de plastique chargé d’attirer les grains de sable',
    'Séparation d’un mélange hétérogène : décantation et filtration',
    'La décantation laisse reposer le mélange hétérogène pour que les particules lourdes tombent au fond ; la filtration retient ensuite les particules solides fines dans le filtre et laisse s’écouler un liquide homogène appelé le filtrat.',
    'Attention : un filtrat est limpide (homogène), mais ce n’est pas encore de l’eau pure (il contient encore des substances dissoutes) !'
  ],
  [
    'Un petit cube métallique a une masse m = 54 g pour un volume V = 20 cm³. Quelle est sa masse volumique ρ = m / V et flotte-t-il sur l’eau (ρ_eau = 1 g/cm³) ?',
    'Sa masse volumique vaut 2,7 g/cm³ (aluminium) ; comme 2,7 > 1, il coule au fond de l’eau',
    'Sa masse volumique vaut 0,37 g/cm³ ; comme 0,37 < 1, il flotte sur l’eau',
    'Sa masse volumique vaut 74 g/cm³ et il flotte entre deux eaux',
    'Sa masse volumique vaut 1 080 g/cm³ et il s’évapore',
    'Masse volumique (ρ = m / V) et flottabilité par rapport à l’eau',
    'On applique la formule ρ = m / V = 54 g ÷ 20 cm³ = 2,7 g/cm³ (valeur caractéristique de l’aluminium). Sa masse volumique étant supérieure à celle de l’eau (1 g/cm³), ce cube plein coule.',
    'Retiens la référence universelle : ρ(eau) = 1 g/cm³ (= 1 g/mL = 1 kg/L). Plus dense (> 1) → coule ; moins dense (< 1, comme l’huile ou le bois) → flotte !'
  ],
  [
    'Dans un circuit électrique simple comportant une pile, un interrupteur fermé, une lampe et un moteur, quel est le rôle de la pile et quel est le sens conventionnel du courant électrique ?',
    'La pile est le générateur ; à l’extérieur du générateur, le courant circule de sa borne positive (+) vers sa borne négative (−)',
    'La pile est un récepteur ; le courant circule de la borne (−) vers la borne (+) à l’extérieur de la pile',
    'La lampe fabrique le courant électrique et l’envoie vers les deux bornes de la pile',
    'Le courant circule même lorsque l’interrupteur est ouvert',
    'Générateur, récepteurs et sens conventionnel du courant électrique',
    'Le générateur (pile, batterie) fournit l’énergie électrique aux dipôles récepteurs (lampe, moteur, DEL). Par convention, lorsque le circuit est fermé, le courant électrique sort par la borne (+) du générateur et rentre par sa borne (−).',
    'Circuit OUVERT = pont-levis levé, le courant NE PASSE PAS ; Circuit FERMÉ = boucle continue, le courant circule du (+) vers le (−) !'
  ],
  [
    'En schématisation électrique normalisée, quel symbole représente une lampe ?',
    'Un cercle contenant une croix (×) relié à deux bornes',
    'Un cercle contenant la lettre M majuscule',
    'Deux traits verticaux parallèles, l’un long et fin (+), l’un court et épais (−)',
    'Un rectangle vide traversé par une flèche oblique',
    'Symboles normalisés des dipôles électriques',
    'En électricité : cercle avec une croix = lampe ; cercle avec M = moteur ; grand trait fin (+) et petit trait épais (−) = pile / générateur continu ; rectangle = résistor (dipôle ohmique).',
    'Un schéma électrique normalisé se trace toujours à la règle sous forme de rectangle propre, sans jamais placer de dipôle dans les coins !'
  ],
  [
    'Parmi ces quatre matériaux testés dans un circuit électrique, lequel est un bon conducteur électrique ?',
    'Une tige de cuivre (ou une mine de crayon en graphite)',
    'Une règle en plastique sec',
    'Une baguette en verre',
    'Un morceau de bois sec',
    'Matériaux conducteurs et matériaux isolants',
    'Tous les métaux (cuivre, fer, aluminium, or) ainsi que le graphite (carbone des mines de crayon) et l’eau salée conduisent le courant électrique. Le plastique, le verre, l’air, le caoutchouc et le bois sec sont des isolants.',
    'Exception célèbre en TP de 5ème : bien que non métallique, la mine de crayon à papier (en graphite) est CONDUCTRICE !'
  ],
  [
    'Deux lampes L1 et L2 sont branchées en SÉRIE avec une pile. Que se passe-t-il si la lampe L1 grille (ou est dévissée de sa douille) ?',
    'La lampe L2 s’éteint aussitôt, car l’unique boucle du circuit est désormais ouverte',
    'La lampe L2 reste allumée et brille exactement comme avant',
    'La lampe L2 brille dix fois plus fort indéfiniment',
    'La pile inverse automatiquement ses bornes (+) et (−)',
    'Propriété d’un circuit électrique en série (une seule boucle)',
    'Dans un montage en série, tous les dipôles forment une seule et même boucle : si un seul dipôle tombe en panne ou est débranché, la boucle est ouverte et le courant s’arrête partout.',
    'Montage en série = une seule boucle : une lampe grillée ouvre tout le circuit !'
  ],
  [
    'Dans l’installation électrique d’une maison (ou les phares d’une voiture), pourquoi branche-t-on les lampes en DÉRIVATION (en parallèle) plutôt qu’en série ?',
    'Parce qu’en dérivation chaque lampe possède sa propre boucle : si l’une grille, les autres continuent de fonctionner normalement',
    'Parce qu’en dérivation il est impossible d’utiliser un interrupteur',
    'Parce qu’en dérivation toutes les lampes s’éteignent dès qu’une seule grille',
    'Parce que le montage en dérivation fonctionne sans aucun générateur',
    'Avantages du montage en dérivation (plusieurs boucles)',
    'Dans un circuit en dérivation (comportant au moins deux boucles et des nœuds), chaque récepteur est alimenté indépendamment aux bornes du générateur : il brille normalement quel que soit le nombre d’autres branches et reste allumé si une autre lampe grille.',
    'À la maison, toutes les prises et lampes sont branchées en DÉRIVATION pour fonctionner de façon indépendante !'
  ],
  [
    'Pourquoi est-il très dangereux de relier directement les deux bornes (+) et (−) d’une pile ou d’une prise avec un simple fil conducteur (court-circuit du générateur) ?',
    'Parce que le courant devient très intense, ce qui provoque un fort échauffement des fils pouvant déclencher une brûlure ou un incendie',
    'Parce que la pile se transforme instantanément en bloc de glace',
    'Parce que cela recharge gratuitement la pile à 100 %',
    'Parce que les fils électriques deviennent des isolants en plastique',
    'Sécurité électrique : danger du court-circuit d’un générateur',
    'Le courant choisit toujours le chemin le plus facile (sans résistance) : court-circuiter un générateur fait grimper brutalement l’intensité du courant et chauffer les conducteurs (effet Joule). Dans une maison, le fusible ou le disjoncteur ouvre le circuit pour éviter l’incendie.',
    'Court-circuit du générateur = surintensité + échauffement brutal → risque d’incendie (protégé par les fusibles / disjoncteurs) !'
  ],
  [
    'En optique, quelle est la différence entre une « source primaire de lumière » et un « objet diffusant » ?',
    'Une source primaire produit et émet elle-même sa propre lumière (Soleil, étoile, flamme), alors qu’un objet diffusant renvoie une partie de la lumière qu’il reçoit (Lune, planète, livre)',
    'La Lune est une source primaire de lumière visible la nuit, tandis que le Soleil est un simple objet diffusant qui reflète les étoiles',
    'Un objet noir mat diffuse 100 % de la lumière qu’il reçoit et brille de lui-même dans l’obscurité totale sans aucune source extérieure',
    'Nos yeux émettent en permanence des rayons lumineux invisibles vers les objets pour les éclairer et permettre à notre cerveau de les voir',
    'Sources primaires de lumière et objets diffusants',
    'Pour voir un objet diffusant, deux conditions sont indispensables : il doit être éclairé par une source de lumière ET la lumière qu’il diffuse doit entrer dans l’œil de l’observateur sans être arrêtée par un obstacle opaque.',
    'Exemple classique : le Soleil (étoile) est une source PRIMAIRE ; la Lune et Mars n’émettent pas leur propre lumière, ce sont des objets DIFFUSANTS !'
  ],
  [
    'Dans un milieu transparent et homogène (comme l’air calme ou le vide spatial), comment se propage la lumière ?',
    'En ligne droite (propagation rectiligne de la lumière)',
    'En formant des zigzags autour des obstacles opaques',
    'En spirales circulaires ralentissant au bout de quelques mètres',
    'Uniquement vers le bas sous l’effet de la pesanteur',
    'Propagation rectiligne de la lumière et formation des ombres',
    'Dans un milieu transparent et homogène, la lumière se propage en ligne droite : on modélise son trajet par un rayon lumineux (segment fléché partant de la source vers le récepteur). C’est cette propagation rectiligne qui explique l’ombre propre, le cône d’ombre et l’ombre portée derrière un objet opaque.',
    'Sur un schéma d’optique, trace toujours les rayons lumineux à la règle avec une flèche qui part de la SOURCE vers l’ŒIL !'
  ],
  [
    'Comment sont alignés le Soleil, la Terre et la Lune lors d’une ÉCLIPSE SOLAIRE visible depuis une zone de la Terre ?',
    'La Lune passe exactement entre le Soleil et la Terre (Soleil — Lune — Terre) et projette son cône d’ombre sur une région de la Terre',
    'La Terre passe entre le Soleil et la Lune (Soleil — Terre — Lune)',
    'Le Soleil passe entre la Terre et la Lune (Terre — Soleil — Lune)',
    'La Lune s’éteint d’elle-même tous les mois lors de la pleine Lune',
    'Système Soleil-Terre-Lune : éclipse solaire vs éclipse lunaire',
    'Lors d’une éclipse solaire (en phase de nouvelle Lune), la Lune s’interpose entre le Soleil et la Terre et projette son ombre portée sur une bande étroite de la Terre. À l’inverse, lors d’une éclipse de Lune (pleine Lune), c’est la Terre qui est entre le Soleil et la Lune.',
    'Astuce mémo : Éclipse SOLAIRE = la Lune cache le Soleil (Lune au milieu) ; Éclipse LUNAIRE = la Terre fait de l’ombre à la Lune (Terre au milieu) !'
  ],

  // --- SVT 5ème (18 Q) ---
  [
    'Lors d’un effort physique (course en EPS), quelles modifications physiologiques observe-t-on immédiatement dans l’organisme d’Inès ?',
    'Les fréquences cardiaque et respiratoire ainsi que la température corporelle augmentent pour apporter davantage de dioxygène (O₂) et de glucose aux muscles',
    'Le rythme cardiaque ralentit tandis que la respiration s’arrête temporairement pour économiser l’énergie',
    'Les muscles fabriquent du glucose à partir du dioxyde de carbone inspiré',
    'Le sang cesse d’irriguer les muscles pour rester uniquement dans l’estomac',
    'Adaptations de l’organisme à l’effort musculaire',
    'En activité, les cellules musculaires ont besoin de beaucoup plus d’énergie : l’accélération de la ventilation pulmonaire et du débit cardiaque augmente l’apport sanguin en dioxygène (O₂) et en nutriments (glucose) vers les muscles tout en évacuant davantage de CO₂.',
    'Effort musculaire = besoin accru d’énergie → hausse du rythme cardiaque + hausse du rythme respiratoire + dégagement de chaleur !'
  ],
  [
    'Quelle réaction se produit en permanence dans une cellule musculaire pour libérer l’énergie nécessaire à sa contraction (et de la chaleur) ?',
    'Le muscle consomme du dioxygène (O₂) et des nutriments (glucose) prélevés dans le sang, et rejette du dioxyde de carbone (CO₂) dans le sang',
    'Le muscle consomme du dioxyde de carbone (CO₂) et rejette du dioxygène (O₂) et de l’amidon',
    'Le muscle consomme uniquement de l’azote (N₂) sans utiliser de nutriments',
    'Le muscle transforme directement la lumière en électricité',
    'Bilan énergétique de l’organe : O₂ + Glucose → Énergie (contraction + chaleur) + CO₂',
    'En comparant le sang entrant dans un muscle et le sang qui en sort, on constate que le sang sortant contient moins de dioxygène et moins de glucose, mais davantage de dioxyde de carbone (déchet) : cette réaction chimique libère l’énergie cellulaire.',
    'Schéma bilan vital en SVT 5ème : O₂ + Glucose ➔ ÉNERGIE (fonctionnement + chaleur) + Déchets (CO₂) !'
  ],
  [
    'Que représente la « VO₂ max » mesurée chez un sportif ?',
    'Le volume maximal de dioxygène que l’organisme peut consommer par unité de temps lors d’un effort intense (limite des capacités cardio-respiratoires)',
    'La vitesse maximale autorisée sur une piste d’athlétisme officielle lors d’une compétition internationale de sprint',
    'La quantité totale d’eau et de sucres lents contenue dans l’estomac d’un athlète juste avant le départ d’une course',
    'Le nombre exact d’os et d’articulations sollicités simultanément pendant une course de vitesse sur cent mètres',
    'Limites de l’organisme à l’effort et effets de l’entraînement',
    'L’organisme ne peut pas accélérer son cœur et sa respiration à l’infini : au-delà d’un certain effort, la consommation de dioxygène plafonne à une valeur limite appelée VO₂ max. Un entraînement régulier et un bon sommeil permettent de l’améliorer, tandis que le dopage met gravement la santé en danger.',
    'La VO₂ max mesure ton « plafond » de consommation d’O₂ : l’entraînement régulier la fait progresser naturellement !'
  ],
  [
    'Au cours de la digestion dans le tube digestif, quel est le rôle précis des « enzymes digestives » contenues dans la salive, le suc gastrique et les sucs pancréatique et intestinal ?',
    'Assurer la transformation chimique des grosses molécules des aliments (comme l’amidon ou les protéines) en petites molécules solubles : les nutriments',
    'Broyer mécaniquement les aliments à la place des dents',
    'Transporter directement le dioxygène depuis les poumons jusqu’au cerveau',
    'Détruire tous les nutriments pour empêcher leur passage dans le sang',
    'Action mécanique et action chimique des enzymes lors de la digestion',
    'La digestion associe une action mécanique (mastication par les dents, brassage de l’estomac) qui fragmente les aliments, et une action chimique réalisée par les enzymes des sucs digestifs qui découpent les macromolécules en nutriments solubles (ex : l’amylase salivaire découpe l’amidon en sucres simples).',
    'Imagine les enzymes digestives comme des « ciseaux chimiques » qui découpent les gros aliments en petits nutriments solubles !'
  ],
  [
    'Dans quel organe du système digestif a lieu l’absorption des nutriments vers le sang, et quelles structures microscopiques la rendent très efficace ?',
    'Dans l’intestin grêle, dont la paroi interne forme de nombreux replis et villosités intestinales très fines, immenses en surface et riches en capillaires sanguins',
    'Dans l’œsophage, grâce à une paroi musculaire très épaisse et imperméable qui filtre directement le bol alimentaire',
    'Dans le gros intestin (côlon) uniquement, un organe totalement dépourvu de vaisseaux sanguins et de replis internes',
    'Dans la trachée respiratoire au niveau des cordes vocales, grâce à des anneaux cartilagineux rigides qui absorbent les aliments',
    'L’absorption intestinale au niveau des villosités de l’intestin grêle',
    'Une bonne surface d’échange biologique réunit toujours 3 qualités : une très grande surface (les replis, villosités et microvillosités de l’intestin grêle couvrent l’équivalent d’un terrain de tennis !), une paroi très fine et une riche vascularisation par des capillaires sanguins.',
    'Les 3 critères d’une surface d’échange efficace en SVT (villosités intestinales ET alvéoles pulmonaires) : GRANDE surface + paroi FINE + nombreux CAPILLAIRES !'
  ],
  [
    'Que deviennent les aliments non digérés (comme les fibres végétales de cellulose) qui ne traversent pas la paroi de l’intestin grêle ?',
    'Ils poursuivent leur trajet dans le gros intestin (côlon), où une partie de l’eau est réabsorbée, avant d’être évacués sous forme d’excréments (selles)',
    'Ils remontent immédiatement dans l’estomac où ils sont stockés plusieurs mois en attendant une seconde digestion acide',
    'Ils passent directement de l’intestin vers les alvéoles pulmonaires pour être évacués lors de l’expiration sous forme de gaz',
    'Ils circulent dans les artères jusqu’aux reins, où ils sont filtrés avec le sang pour former l’urine dans la vessie',
    'Trajet des aliments dans le tube digestif',
    'Attention à ne pas confondre : les excréments (selles) proviennent des résidus alimentaires non digérés au bout du tube digestif (gros intestin → rectum → anus), tandis que l’urine est fabriquée par les reins qui filtrent les déchets présents dans le sang (comme l’urée).',
    'Les aliments ne passent JAMAIS dans les reins ni dans le foie/pancréas : le foie et le pancréas déversent simplement leurs sucs dans l’intestin grêle !'
  ],
  [
    'Quels organes respiratoires permettent respectivement à un poisson (dans l’eau), à un criquet (insecte en milieu aérien) et à un mammifère de prélever le dioxygène (O₂) ?',
    'Des branchies chez le poisson, des trachées (tubes ramifiés) chez le criquet, et des poumons chez le mammifère',
    'Des poumons chez le poisson, des branchies chez le criquet, et des trachées chez le mammifère',
    'Tous les animaux respirent exclusivement avec des poumons quel que soit leur milieu de vie',
    'Les insectes ne respirent aucun gaz tout au long de leur vie',
    'Diversité des appareils respiratoires selon les milieux de vie',
    'Respirer, pour tout être vivant, consiste à prélever du O₂ et rejeter du CO₂ : dans l’eau, les filaments très fins et irrigués des branchies captent le O₂ dissous ; chez les insectes, l’air entre par des stigmates dans un réseau de trachées allant directement aux organes (sans passer par le sang) ; chez les vertébrés aériens (et cétacés), l’air va dans des poumons.',
    'Poisson / moule = BRANCHIES (O₂ dissous dans l’eau) ; Insecte = TRACHÉES (air direct aux organes) ; Mammifère / oiseau / dauphin = POUMONS !'
  ],
  [
    'Chez un animal aquatique comme le dauphin ou la baleine, comment s’effectue la respiration ?',
    'Par des poumons : le dauphin doit remonter régulièrement en surface pour inspirer le dioxygène de l’air par son évent',
    'Par des branchies cachées sous ses nageoires pectorales',
    'Par absorption directe de l’eau salée dans l’estomac',
    'Par des trachées ouvertes sur sa nageoire caudale',
    'Milieu de vie aquatique mais respiration aérienne pulmonaire',
    'Le milieu de vie d’un animal ne suffit pas toujours à deviner son organe respiratoire : bien qu’il vive dans l’océan, le dauphin (mammifère cétacé, comme certains insectes aquatiques qui remontent respirer en surface) possède des poumons et respire l’air atmosphérique !',
    'Ne confonds pas « vivre dans l’eau » et « respirer dans l’eau » : le dauphin vit dans l’eau mais respire l’AIR avec des POUMONS !'
  ],
  [
    'Chez l’être humain, à quel niveau exact des poumons le dioxygène de l’air passe-t-il dans le sang tandis que le dioxyde de carbone du sang passe dans l’air expiré ?',
    'À travers la paroi très fine des millions d’alvéoles pulmonaires entourées de capillaires sanguins',
    'À l’intérieur des fosses nasales avant même d’entrer dans la trachée',
    'Dans l’œsophage juste au-dessus de l’estomac',
    'Directement à travers la peau de la cage thoracique',
    'Les échanges gazeux au niveau des alvéoles pulmonaires',
    'L’air inspiré parcourt les fosses nasales/bouche → la trachée → les deux bronches → les bronchioles → les sacs d’alvéoles pulmonaires (~300 millions d’alvéoles, paroi extrêmement fine tapissée de capillaires sanguins), où s’effectuent par diffusion les échanges d’O₂ et de CO₂.',
    'Trajet de l’air dans l’ordre : Nez/Bouche ➔ Trachée ➔ Bronches ➔ Bronchioles ➔ Alvéoles pulmonaires (échanges avec le sang) !'
  ],
  [
    'Pourquoi dit-on que le cœur humain fonctionne comme une « double pompe cloisonnée » où le sang riche en O₂ et le sang pauvre en O₂ ne se mélangent jamais ?',
    'Parce qu’une cloison sépare le cœur droit (qui envoie le sang pauvre en O₂ vers les poumons) et le cœur gauche (qui propulse le sang oxygéné vers tous les organes)',
    'Parce que l’être humain possède deux cœurs séparés situés l’un dans la poitrine et l’autre dans l’abdomen',
    'Parce que le sang fait des allers-retours dans le même vaisseau en changeant de sens toutes les secondes',
    'Parce que le cœur ne pompe que de l’air vers les muscles',
    'Organisation du cœur et double circulation sanguine en circuit fermé',
    'Le système cardiovasculaire est un circuit fermé à sens unique (grâce aux valvules cardiaques) : le cœur droit reçoit le sang pauvre en O₂ des organes et l’envoie aux poumons (circulation pulmonaire) ; le cœur gauche reçoit des poumons le sang réoxygéné et le propulse avec force vers tous les organes (circulation générale).',
    'Attention sur un schéma anatomique de face : le « cœur gauche » est dessiné à DROITE de ta feuille (comme la gauche d’une personne en face de toi) !'
  ],
  [
    'Quelle est la différence précise entre une artère, une veine et un capillaire sanguin ?',
    'Une artère conduit le sang du cœur vers les organes, une veine ramène le sang des organes vers le cœur, et les capillaires sont de minuscules vaisseaux d’échange dans les organes',
    'Une artère contient toujours du sang riche en O₂ et une veine contient toujours du sang pauvre en O₂ sans aucune exception',
    'Les veines partent des ventricules du cœur et les artères arrivent dans les oreillettes',
    'Les capillaires sont les plus gros tuyaux rigides situés uniquement autour du cœur',
    'Artères, veines et capillaires sanguins',
    'C’est le SENS de circulation par rapport au cœur qui définit le vaisseau : Cœur → Organes = ARTÈRE (paroi épaisse et élastique) ; Organes → Cœur = VEINE ; réseau fin au cœur des organes = CAPILLAIRES (lieu des échanges). Ainsi, l’artère pulmonaire transporte du sang pauvre en O₂ vers les poumons !',
    'Veine = Vient au cœur ; Artère = Arrive aux organes (part du cœur) !'
  ],
  [
    'Quel est le rôle vital des reins dans l’organisme humain ?',
    'Épurer le sang en filtrant les déchets toxiques (comme l’urée) et l’excès d’eau pour fabriquer l’urine stockée ensuite dans la vessie',
    'Sécréter de la bile et des sucs gastriques acides pour digérer directement les graisses dans l’estomac',
    'Oxygéner le sang pauvre en dioxygène à la place des alvéoles pulmonaires lors de chaque inspiration profonde',
    'Pomper le sang artériel vers les muscles des jambes et du tronc à chaque battement régulier du cycle cardiaque',
    'L’excrétion urinaire : épuration du sang par les reins',
    'Tandis que les poumons éliminent le CO₂ gazeux, les deux reins filtrent en continu le sang pour en retirer les déchets azotés produits par les cellules (comme l’urée) et réguler la quantité d’eau et de sels minéraux : cela forme l’urine, conduite par les uretères vers la vessie.',
    'Deux portes de sortie pour les déchets du sang : les POUMONS (pour le gaz CO₂) et les REINS (pour l’urée dissoute dans l’urine) !'
  ],
  [
    'En sciences de la Terre, quelle distinction fondamentale fait-on entre la « météorologie » et la « climatologie » ?',
    'La météo étudie le temps qu’il fait (température, pluie, vent) sur un lieu précis à court terme (quelques heures ou jours), tandis que le climat correspond aux moyennes atmosphériques établies sur au moins 30 ans à grande échelle',
    'Un été frais ou une journée de neige en avril prouve à lui seul que le réchauffement climatique mondial s’est arrêté',
    'La météorologie prévoit le temps précis qu’il fera un mardi après-midi dans 50 ans',
    'Ces deux mots désignent exactement la même échelle de temps et d’espace',
    'Distinguer météorologie (court terme, local) et climatologie (≥ 30 ans, global/régional)',
    'Une vague de froid de trois jours relève de la variabilité météorologique locale ; l’étude du climat analyse les moyennes et tendances de température et de précipitations calculées sur des séries d’au moins 30 années consécutives (zones climatiques tropicale, tempérée, polaire).',
    'Météo = « Quel manteau je mets aujourd’hui ou demain ? » (jours) ; Climat = « Quelle garde-robe moyenne sur 30 ans dans cette région ? » (décennies) !'
  ],
  [
    'Comment se forme le vent entre une zone de haute pression atmosphérique (anticyclone) et une zone de basse pression (dépression) ?',
    'L’air se déplace des zones de hautes pressions (anticyclone, temps généralement calme/sec) vers les zones de basses pressions (dépression, air ascendant formant nuages et pluies)',
    'L’air se déplace toujours des basses pressions vers les hautes pressions sans jamais créer de nuages',
    'Le vent est uniquement produit par la rotation des vagues à la surface des océans',
    'Un anticyclone correspond à un ouragan tropical violent de très basse pression',
    'Pressions atmosphériques, vents, anticyclones et dépressions',
    'Sous l’effet de l’inégale répartition de l’énergie solaire à la surface du globe, l’air chauffé s’élève (créant une dépression où la vapeur d’eau refroidit et se liquéfie en nuages/précipitations), tandis que l’air circule des hautes pressions (anticyclone) vers les basses pressions : c’est le vent.',
    'Anticyclone (A / H, haute pression) = air descendant, ciel souvent dégagé ; Dépression (D / L, basse pression) = air qui monte, nuages et perturbations !'
  ],
  [
    'Dans l’évolution des paysages (géodynamique externe), dans quel ordre logique agissent les trois grands processus exercés par l’eau sur les reliefs ?',
    '1) Altération et érosion de la roche ➔ 2) Transport des particules par les cours d’eau ➔ 3) Sédimentation (dépôt) formant plus tard des roches sédimentaires',
    '1) Sédimentation au sommet des montagnes ➔ 2) Transport vers les glaciers ➔ 3) Fusion volcanique',
    '1) Solidification de l’air ➔ 2) Évaporation du granite ➔ 3) Photosynthèse des galets',
    'Les reliefs rocheux ne subissent aucune modification par l’eau de pluie au cours du temps',
    'Géodynamique externe : altération, érosion, transport et sédimentation',
    'L’eau de pluie (et le gel/dégel, les racines) fissure et désagrège les roches (altération, par exemple du granite en arène granitique), arrache les débris (érosion), les emporte dans les rivières selon la vitesse du courant (transport), puis les dépose lorsque le courant ralentit (sédimentation dans les vallées, deltas et océans).',
    'Trio géologique de 5ème dans l’ordre du relief jusqu’à la mer : ÉROSION ➔ TRANSPORT ➔ SÉDIMENTATION !'
  ],
  [
    'Lorsqu’une rivière ralentit en arrivant dans une plaine ou un estuaire, dans quel ordre se déposent les particules qu’elle transporte ?',
    'Les éléments les plus lourds et gros (blocs, galets) se déposent d’abord, tandis que les particules fines (sables fins, argiles) sont emportées plus loin avant de sédimenter en eau calme',
    'Les argiles microscopiques se déposent dans les torrents rapides de haute montagne et les gros blocs flottent jusqu’au large de l’océan',
    'Toutes les particules se déposent exactement au même endroit quelle que soit la vitesse du courant',
    'Les galets se dissolvent entièrement dans l’eau douce en quelques minutes',
    'Vitesse du courant d’eau, transport et granoclassement des sédiments',
    'Plus la vitesse du courant d’eau est forte (torrent en pente, crue), plus il peut transporter des éléments grossiers. Dès que la pente et la vitesse diminuent, les galets s’arrêtent, puis les graviers, les sables, et enfin les boues argileuses très fines dans les eaux calmes.',
    'Courant fort = transporte gros ; courant faible = dépose d’abord le plus lourd !'
  ],
  [
    'Quelle action humaine aggrave fortement le risque d’inondation rapide et d’érosion des sols lors de fortes pluies ?',
    'L’imperméabilisation massive des sols (bétonnage, bitume) et la déforestation des pentes, qui empêchent l’eau de s’infiltrer et accélèrent le ruissellement',
    'La préservation de zones humides naturelles et de haies bocagères le long des champs',
    'L’interdiction de construire des lotissements dans le lit majeur inondable des rivières',
    'Le reboisement des versants montagneux fragiles',
    'Action humaine sur l’érosion et prévention des inondations en SVT',
    'Les racines des végétaux retiennent le sol et favorisent l’infiltration de l’eau, tout comme les prairies et zones humides. À l’inverse, arracher les haies, déboiser les pentes ou bétonner les vallées accélère brutalement le ruissellement des eaux de pluie et les coulées de boue.',
    'Haies + forêts + sols perméables = éponges naturelles qui freinent l’érosion et les crues !'
  ],
  [
    'Pourquoi une alimentation équilibrée doit-elle adapter les apports énergétiques aux dépenses réelles de l’individu ?',
    'Parce qu’un excès durable d’apports énergétiques (sucres rapides, graisses) par rapport aux dépenses physiques favorise le surpoids, l’obésité et les maladies cardiovasculaires ou le diabète, tandis qu’un déficit entraîne des carences',
    'Parce que tous les êtres humains doivent manger exactement la même quantité quel que soit leur âge ou leur activité sportive',
    'Parce qu’il faut supprimer totalement l’eau, les légumes et les féculents de ses repas',
    'Parce que les vitamines remplacent intégralement le besoin de respirer du dioxygène',
    'Éducation à la santé : équilibre alimentaire (apports vs besoins énergétiques)',
    'Les besoins énergétiques (exprimés en kilojoules kJ ou kilocalories kcal) varient selon l’âge, le sexe, la croissance et l’activité physique. L’équilibre alimentaire repose sur des repas variés couvrant les dépenses sans excès ni carence, accompagnés d’eau et d’activité physique régulière.',
    'Principe de la balance énergétique : Apports alimentaires adaptés aux Dépenses énergétiques + variété des groupes d’aliments !'
  ],

  // --- Technologie 5ème (10 Q) ---
  [
    'Dans la salle informatique du collège, quel équipement réseau permet de relier entre eux tous les ordinateurs fixes de la salle en étoile pour qu’ils communiquent au sein du réseau local (LAN) ?',
    'Un commutateur réseau (switch)',
    'Une imprimante jet d’encre',
    'Un vidéoprojecteur HDMI',
    'Un clavier sans fil',
    'Architecture d’un réseau local : le rôle du commutateur (switch)',
    'Chaque poste informatique de la salle est relié par un câble Ethernet RJ45 à un commutateur (switch), qui aiguille intelligemment les données uniquement vers l’ordinateur ou le serveur destinataire au sein du réseau local.',
    'Dans une salle du collège : câbles RJ45 des postes → branchés sur le SWITCH (commutateur) de la salle !'
  ],
  [
    'Dans le réseau informatique du collège ou d’une maison (box), quel est le rôle spécifique du « routeur » (passerelle) par rapport au simple commutateur (switch) ?',
    'Relier deux réseaux différents entre eux, notamment connecter le réseau local privé (LAN) du collège au réseau mondial Internet (WAN)',
    'Stocker tous les documents Word des élèves à la place du disque dur',
    'Refroidir les écrans des ordinateurs de la salle',
    'Traduire les textes français en anglais automatiquement',
    'Rôle du routeur (passerelle vers Internet) et du serveur',
    'Tandis que le switch relie les appareils d’un même réseau local et que le serveur stocke les sessions, fichiers partagés et droits d’accès des utilisateurs, le routeur joue le rôle de carrefour (« douanier / aiguilleur ») entre le réseau local et Internet.',
    'Retiens le trio réseau de 5ème : SWITCH = relie les postes de la salle ; SERVEUR = stocke sessions/fichiers ; ROUTEUR = ouvre la porte vers Internet !'
  ],
  [
    'À quoi sert l’« adresse IP » (ex : 192.168.1.24) attribuée à chaque appareil connecté à un réseau informatique ?',
    'À identifier de manière unique chaque machine sur le réseau afin d’acheminer les paquets de données au bon destinataire',
    'À indiquer la taille en pouces de l’écran de l’ordinateur',
    'À mesurer la consommation électrique de la batterie en watts',
    'À choisir le mot de passe personnel de l’élève sur l’ENT',
    'Identification d’un équipement sur un réseau : l’adresse IP',
    'Tout comme une adresse postale permet au facteur de livrer un courrier à la bonne maison, chaque équipement (poste, serveur, imprimante réseau, routeur) possède une adresse IP unique au sein du réseau local pour envoyer et recevoir des données.',
    'Adresse IP = « adresse postale numérique » unique d’un appareil sur le réseau !'
  ],
  [
    'Parmi ces trois supports de transmission utilisés dans les réseaux informatiques, lequel transporte l’information sous forme d’impulsions lumineuses à très haut débit et sur de longues distances ?',
    'La fibre optique',
    'Le câble Ethernet en cuivre (prise RJ45)',
    'La liaison sans fil Wi-Fi',
    'Le câble USB d’une souris filaire',
    'Supports de transmission des données : cuivre, ondes radio et fibre optique',
    'Dans un réseau : le câble Ethernet RJ45 transmet un signal électrique dans des fils de cuivre ; le Wi-Fi utilise des ondes électromagnétiques (radio) sans fil ; la fibre optique guide un signal lumineux dans un fil de verre très fin avec un débit très élevé et peu de pertes.',
    'Compare les supports physiques : le câble cuivre conduit un courant électrique, le Wi-Fi utilise des ondes radio, mais lequel guide des signaux lumineux dans un fil de verre très fin ?'
  ],
  [
    'En programmation par blocs (type Scratch), quelle est la différence entre la boucle « répéter 10 fois » et la structure « si <score > 50> alors ... sinon ... » ?',
    '« Répéter 10 fois » est une boucle bornée qui exécute 10 fois les mêmes instructions, tandis que « si ... alors ... sinon » est une instruction conditionnelle qui choisit une action selon qu’une condition est vraie ou fausse',
    '« Répéter 10 fois » teste une condition unique sans rien répéter et « si ... alors » tourne à l’infini',
    'Les deux blocs exécutent exactement le même programme dans tous les cas',
    'Une instruction conditionnelle sert uniquement à éteindre l’ordinateur',
    'Algorithmique : boucles itératives et structures conditionnelles',
    'En algorithmique, on distingue la séquence (instructions à la suite), la boucle (répétition bornée « répéter n fois » ou conditionnelle « répéter jusqu’à ce que... ») et l’alternative conditionnelle (« si <condition> alors <action A> sinon <action B> »).',
    'Répéter = BOUCLE ; Si ... alors ... sinon = CONDITION (choix entre deux chemins) !'
  ],
  [
    'Dans un programme Scratch, un élève écrit : [mettre points à 5] puis [répéter 3 fois : ajouter 4 à points]. Quelle valeur contient la variable « points » à la fin de l’exécution ?',
    '17',
    '9',
    '12',
    '60',
    'Suivre l’évolution d’une variable dans une boucle',
    'Au départ, points = 5. La boucle s’exécute 3 fois en ajoutant 4 à chaque tour : 1er tour → 5 + 4 = 9 ; 2e tour → 9 + 4 = 13 ; 3e tour → 13 + 4 = 17 (soit 5 + 3 × 4 = 17).',
    'Fais toujours un petit tableau de suivi tour par tour (départ : 5 → tour 1 : 9 → tour 2 : 13 → tour 3 : 17) !'
  ],
  [
    'En technologie de l’habitat et des ouvrages d’art, quelle est la différence entre la « fonction d’usage » et la « fonction d’estime » d’un objet ou d’un bâtiment ?',
    'La fonction d’usage répond à « À quoi ça sert ? » (besoin objectif, ex : franchir un fleuve pour un pont), tandis que la fonction d’estime dépend des goûts personnels (« Est-ce que cet objet me plaît ? » : design, couleur, style)',
    'La fonction d’estime indique uniquement le prix en euros et la fonction d’usage la couleur de la peinture',
    'Un pont ou une maison n’a jamais de fonction d’usage',
    'La fonction d’usage change d’une personne à l’autre selon sa couleur préférée',
    'Analyse fonctionnelle : fonction d’usage et fonction d’estime',
    'La fonction d’usage est identique pour tous les utilisateurs (une gourde sert à transporter et conserver une boisson). La fonction d’estime est liée à l’esthétique, à la forme, aux matériaux valorisants ou à l’image qui séduisent un acheteur.',
    'Usage = utilité pratique (« À quoi ça sert ? ») ; Estime = coup de cœur / esthétique (« Pourquoi sa forme et son style me plaisent ? ») !'
  ],
  [
    'Observe le principe mécanique d’un « pont à haubans » (comme le viaduc de Millau) : comment le poids de son tablier (la chaussée) est-il soutenu ?',
    'Par de nombreux câbles obliques rectilignes (les haubans) tendus directement depuis le sommet des pylônes jusqu’au tablier',
    'Uniquement par une voûte en pierres taillées appuyée sur les deux berges sans aucun câble',
    'Par deux gros câbles paraboliques porteurs auxquels pendent des suspentes verticales',
    'En flottant librement à la surface de l’eau sans aucun pilier ni pylône',
    'Structures des ouvrages d’art : pont à poutres, en arc, suspendu et à haubans',
    'En 5ème, on distingue 4 grandes familles de ponts : pont à poutres (repose sur des piles), pont en arc (efforts renvoyés vers les culées sur les rives), pont à haubans (câbles obliques droits partant directement des pylônes, ex : viaduc de Millau) et pont suspendu (câbles porteurs courbes + suspentes verticales, ex : Golden Gate, pont de Tancarville).',
    'Ne confonds pas : Haubans = câbles OBLIQUES droits en éventail depuis le pylône (Millau) ; Suspendu = grand câble COURBE + tiges verticales !'
  ],
  [
    'Dans la construction ou la rénovation d’une maison, quel est l’intérêt principal d’une bonne « isolation thermique » (toiture, murs, double vitrage) ?',
    'Limiter les transferts de chaleur entre l’intérieur et l’extérieur afin de réduire la consommation d’énergie de chauffage en hiver et de garder la fraîcheur en été',
    'Augmenter volontairement les fuites d’air chaud par le toit pour consommer plus d’électricité',
    'Remplacer la charpente porteuse par de la laine de verre qui soutient les tuiles',
    'Transformer les murs de la maison en panneaux photovoltaïques transparents',
    'Habitat durable : isolation thermique et économies d’énergie',
    'La toiture (~30 % des pertes) et les murs/fenêtres sont les principales sources de déperditions thermiques d’un logement non isolé. Des matériaux isolants (laine de bois, ouate de cellulose, laine de roche, double vitrage) freinent les fuites de chaleur, réduisant la facture énergétique et les émissions de CO₂.',
    'En rénovation thermique d’une maison, la priorité n°1 est d’isoler la TOITURE (car l’air chaud monte : ~30 % des pertes) !'
  ],
  [
    'Dans le « cycle de vie » d’un objet technique, pourquoi prend-on en compte dès sa conception (écoconception) l’origine de ses matériaux et sa fin de vie ?',
    'Pour réduire son impact environnemental global : économiser les matières premières, faciliter sa réparation et permettre le recyclage ou la valorisation de ses composants',
    'Pour qu’il tombe en panne le plus vite possible après l’achat (obsolescence accélérée)',
    'Pour mélanger définitivement des plastiques, métaux et batteries impossibles à démonter',
    'Pour obliger l’utilisateur à le jeter dans la nature après un seul usage',
    'Cycle de vie d’un objet technique et écoconception',
    'Le cycle de vie comprend 5 grandes étapes : extraction des matières premières → fabrication → transport/distribution → utilisation (et réparation) → fin de vie (réemploi, recyclage, valorisation, élimination). L’écoconception cherche à minimiser les pollutions et l’énergie consommée à chacune de ces étapes.',
    'Les 3 R de l’écocitoyen en technologie : Réduire, Réutiliser/Réparer, Recycler !'
  ],
];

// ============================================================================
// 5. ANGLAIS LV1 5ÈME (46 QUESTIONS : col5_ang_001 -> col5_ang_046)
// Code : 'C4-5E-LV-ANG' (Niveau CECRL A1+ -> A2 : 42 QCM + 4 reorder_sentence)
// ============================================================================

const ANGLAIS_5E_QCM: Raw5emeQcm[] = [
  // --- Prétérit simple (was/were, réguliers, irréguliers, did/didn't) (14 Q) ---
  [
    'Complète au prétérit : « Last weekend, Lucas and Hugo ___ in London with their English class. »',
    'were',
    'was',
    'are',
    'did',
    'Prétérit de BE : « was » vs « were »',
    '« Last weekend » situe la phrase dans le passé. Le sujet « Lucas and Hugo » correspond à la 3e personne du pluriel (« they ») : le verbe BE au prétérit se conjugue donc « were » (« was » s’emploie avec I, he, she, it).',
    'Repère « Last weekend » (prétérit) et le sujet pluriel (« Lucas and Hugo » = they) : choisis la forme plurielle du prétérit de BE.'
  ],
  [
    'Complète au prétérit : « Yesterday evening, Emma ___ a documentary about Scottish castles. »',
    'watched',
    'watchs',
    'watching',
    'did watched',
    'Prétérit des verbes réguliers en « -ed »',
    '« Yesterday evening » indique un moment passé terminé. « Watch » est un verbe régulier : à la forme affirmative du prétérit, on ajoute « -ed » à toutes les personnes (« watched »).',
    'Bonne nouvelle au prétérit anglais : la forme du verbe est exactement la même à toutes les personnes (pas de -s à la 3e personne) !'
  ],
  [
    'Quelle est l’orthographe exacte du verbe régulier « study » au prétérit dans : « She ___ Irish history last month » ?',
    'studied',
    'studyed',
    'studed',
    'studies',
    'Orthographe du prétérit : consonne + « -y » devient « -ied »',
    'Lorsqu’un verbe régulier se termine par une consonne suivie de « -y » (« study », « try », « cry »), le « y » se transforme en « i » devant « -ed » : « studied » (en revanche, après une voyelle comme « play », on garde le y : « played »).',
    'Règle orthographique du prétérit régulier : quand un verbe se termine par consonne + Y (comme « cry » → « cried »), le Y se transforme avant le « -ed ».'
  ],
  [
    'Complète avec le bon verbe irrégulier au prétérit : « Two years ago, my family ___ to Dublin by ferry. »',
    'went',
    'goed',
    'goes',
    'going',
    'Prétérit irrégulier de « to go » -> « went » + repère « ago »',
    '« Two years ago » (il y a deux ans) impose le prétérit. Le verbe « go » est irrégulier et devient « went » au prétérit (« goed » n’existe pas !).',
    '« Ago » se place TOUJOURS après la durée (« two years ago » = il y a deux ans) et appelle le prétérit !'
  ],
  [
    'Complète au prétérit : « During our trip to New York, we ___ the Statue of Liberty! »',
    'saw',
    'seed',
    'seen',
    'see',
    'Prétérit irrégulier de « to see » -> « saw »',
    'Le verbe irrégulier « see » (voir) donne « saw » au prétérit (« seen » est le participe passé, qui ne s’emploie jamais tout seul sans auxiliaire).',
    'L’action est datée dans le passé (« During our trip ») : choisis le prétérit irrégulier du verbe « to see » (à ne pas confondre avec le participe passé « seen »).'
  ],
  [
    'Complète au prétérit : « Inès ___ a warm tartan scarf in a little shop in Edinburgh. »',
    'bought',
    'buyed',
    'buys',
    'buying',
    'Prétérit irrégulier de « to buy » -> « bought »',
    'Le verbe « buy » (acheter) est irrégulier : son prétérit est « bought ».',
    'Verbe irrégulier « to buy » au prétérit : attention à la finale en « -ought » (comme « bring → brought »), sans confondre avec le verbe « bring ».'
  ],
  [
    'Complète au prétérit : « For Thanksgiving dinner, they ___ roast turkey and pumpkin pie. »',
    'ate',
    'eated',
    'eats',
    'eaten',
    'Prétérit irrégulier de « to eat » -> « ate »',
    'Le verbe « eat » (manger) est irrégulier et devient « ate » au prétérit (prononcé comme le chiffre « eight » !).',
    'Verbe irrégulier « to eat » au prétérit : il utilise exactement les trois mêmes lettres dans un autre ordre et se prononce comme le chiffre 8 en anglais !'
  ],
  [
    'Complète au prétérit : « Chloé ___ lots of great photos in the Scottish Highlands yesterday. »',
    'took',
    'taked',
    'made',
    'did',
    'Expression « take photos » au prétérit -> « took »',
    'En anglais, on dit « take a photo / take photos » (et non « make photos »). Au prétérit, le verbe irrégulier « take » devient « took ».',
    'En anglais, « prendre une photo » utilise le verbe « to take » (jamais « make ») : conjugue ce verbe irrégulier au prétérit (« yesterday »).'
  ],
  [
    'Complète au prétérit : « My grandfather ___ a delicious apple crumble last Sunday. »',
    'made',
    'maked',
    'did',
    'makes',
    'Prétérit irrégulier de « to make » -> « made »',
    'Pour cuisiner ou fabriquer un gâteau, on emploie « make » (fabriquer/créer), dont le prétérit irrégulier est « made ».',
    '« Make a cake » (fabriquer/préparer) → « made » ; « Do your homework » (effectuer une tâche) → « did » !'
  ],
  [
    'Choisis la forme négative correcte au prétérit : « Leo ___ tennis yesterday because it was raining. »',
    'didn’t play',
    'didn’t played',
    'don’t played',
    'wasn’t play',
    'Négation au prétérit : « didn’t + base verbale »',
    'À la forme négative du prétérit (pour tous les verbes autres que BE et les modaux), on utilise « didn’t » suivi de la BASE VERBALE sans « -ed » : « didn’t play ».',
    'Règle d’or : « didn’t » porte déjà la marque du passé, donc le verbe derrière retrouve sa forme nue (« didn’t play », JAMAIS « didn’t played ») !'
  ],
  [
    'Choisis la question correcte au prétérit : « ___ a good time at the summer camp last July? »',
    'Did you have',
    'Did you had',
    'Had you',
    'Were you have',
    'Question au prétérit : « Did + sujet + base verbale ? »',
    'Pour poser une question au prétérit avec l’expression « have a good time » (passer un bon moment), on utilise l’auxiliaire « Did » + sujet + base verbale « have » : « Did you have...? ».',
    'Dans une question au prétérit, l’auxiliaire porte déjà la marque du passé : le verbe principal derrière revient donc obligatoirement à la base verbale.'
  ],
  [
    'Complète la réponse courte : « — Did Emma visit the British Museum? — Yes, she ___. »',
    'did',
    'visited',
    'was',
    'does',
    'Réponses courtes (short answers) au prétérit',
    'En anglais, une réponse courte reprend toujours l’auxiliaire utilisé dans la question : « Did she...? » → « Yes, she did. » / « No, she didn’t. ».',
    'Regarde le premier mot de la question fermée : « Did...? » → réponds avec « did / didn’t » ; « Was...? » → réponds avec « was / wasn’t » !'
  ],
  [
    'Complète la question : « ___ was the weather like in Wales last week? »',
    'What',
    'How',
    'Who',
    'Where',
    'Demander le temps qu’il faisait : « What was the weather like? »',
    'Avec « like » à la fin de la question, on emploie obligatoirement le mot interrogatif « What » : « What is/was the weather like? » (Quel temps fait-il / faisait-il ?).',
    'Piège très fréquent : « WHAT was the weather LIKE? » (avec « like », utilise toujours « What », jamais « How ») !'
  ],
  [
    'Quel marqueur de temps correspond à une phrase au prétérit comme « We visited New York ___ » ?',
    'last spring',
    'tomorrow morning',
    'next week',
    'right now',
    'Marqueurs temporels du passé (yesterday, last..., ... ago, in 2021)',
    '« Last spring » (le printemps dernier) renvoie à une période passée révolue compatible avec « visited », alors que « tomorrow morning » et « next week » expriment le futur et « right now » le présent en cours.',
    'Les 4 signaux d’alarme du prétérit en 5ème : YESTERDAY, LAST (week/year/summer), ... AGO, IN + année passée !'
  ],

  // --- Comparatifs, quantifieurs, modaux, présent & be going to (14 Q) ---
  [
    'Complète avec le comparatif de supériorité : « Ben Nevis is ___ than Snowdon. » (adjectif court : « high »)',
    'higher',
    'more high',
    'highest',
    'as high',
    'Comparatif de supériorité d’un adjectif court : « adj-er + than »',
    '« High » est un adjectif court d’une syllabe : au comparatif de supériorité devant « than », on lui ajoute la terminaison « -er » → « higher than » (et jamais « more high »).',
    'Adjectif court (1 syllabe, ou 2 syllabes en -y comme happy → happier) = « -ER + than » !'
  ],
  [
    'Quelle est l’orthographe exacte du comparatif de supériorité de « big » dans : « London is ___ than Dublin » ?',
    'bigger',
    'biger',
    'more big',
    'biggest',
    'Doublement de la consonne finale (CVC) au comparatif : « bigger »',
    'Lorsqu’un adjectif court d’une syllabe se termine par Consonne-Voyelle-Consonne (« b-i-g », « h-o-t », « t-h-i-n »), on double la consonne finale avant d’ajouter « -er » : « bigger », « hotter », « thinner ».',
    'Adjectif court terminé par Consonne-Voyelle-Consonne (comme « hot → hotter ») : pense à doubler la consonne finale avant d’ajouter « -er ».'
  ],
  [
    'Complète avec le comparatif de supériorité : « Travelling by plane is often ___ than travelling by coach. » (adjectif long : « expensive »)',
    'more expensive',
    'expensiver',
    'most expensive',
    'as expensive',
    'Comparatif de supériorité d’un adjectif long : « more + adjectif + than »',
    '« Expensive » (cher) est un adjectif long (3 syllabes) : au comparatif de supériorité, on place « more » devant l’adjectif sans changer sa fin → « more expensive than ».',
    'Adjectif long (2 syllabes ou plus, hors fin en -y) = « MORE + adjectif + than » !'
  ],
  [
    'Complète avec le comparatif irrégulier de « good » : « Homemade pancakes are ___ than industrial biscuits! »',
    'better',
    'gooder',
    'more good',
    'best',
    'Comparatifs irréguliers : « good -> better » et « bad -> worse »',
    'Tout comme « bon → meilleur » en français, « good » a un comparatif de supériorité irrégulier en anglais : « better than » (« bad » donne « worse than »).',
    'Piège classique : « good » ne forme jamais un comparatif régulier en « -er » ni avec « more », il possède un comparatif irrégulier bien connu devant « than ».'
  ],
  [
    'Complète pour exprimer l’égalité (« aussi grand que ») : « Lucas is ___ tall ___ his older brother now. »',
    'as / as',
    'so / than',
    'more / as',
    'as / than',
    'Comparatif d’égalité : « as + adjectif + as »',
    'Pour dire « aussi ... que » en anglais, on encadre l’adjectif par « as ... as » : « as tall as ».',
    'Comparatif d’égalité = « AS + adjectif + AS » (sans « -er » et sans « than ») !'
  ],
  [
    'Choisis le bon quantifieur : « Are there ___ vegetarian dishes on the menu, and is there ___ apple juice left? »',
    'any / any',
    'some / a',
    'much / many',
    'a / some',
    'Quantifieurs « some » (affirmatif) vs « any » (interrogatif et négatif)',
    'Dans les vraies questions (« Are there...? », « Is there...? ») et les phrases négatives, on utilise « any » aussi bien devant un nom dénombrable pluriel (« dishes ») que devant un indénombrable (« apple juice »).',
    'Phrase affirmative → SOME ; Question ou phrase négative → ANY !'
  ],
  [
    'Complète les deux questions de quantité : « ___ milk do we need for the recipe, and ___ eggs should I buy? »',
    'How much / How many',
    'How many / How much',
    'How much / How much',
    'How many / How many',
    '« How much » (indénombrable) vs « How many » (dénombrable pluriel)',
    '« Milk » (du lait) est un nom indénombrable singulier → « How much milk...? ». « Eggs » (des œufs) est un nom dénombrable au pluriel → « How many eggs...? ».',
    'On peut compter 1, 2, 3 avec un « -s » au pluriel (eggs, books, cousins) → HOW MANY ; matière/liquide/argent indénombrable (milk, water, money) → HOW MUCH !'
  ],
  [
    'Complète le règlement du musée : « Visitors ___ take photos without a flash, but they ___ touch the ancient paintings! »',
    'can / mustn’t',
    'mustn’t / must',
    'can’t / must',
    'must / can',
    'Modaux : permission (« can »), obligation (« must ») et interdiction (« mustn’t »)',
    '« Can » exprime ici l’autorisation (les visiteurs peuvent photographier sans flash), tandis que « mustn’t » exprime une interdiction stricte (il est interdit de toucher les tableaux). Les modaux sont toujours suivis de la base verbale sans « to ».',
    'MUST = obligation (« il faut ») ; MUSTN’T = interdiction formelle (« il est interdit de ») ; CAN = permission ou capacité !'
  ],
  [
    'Complète la phrase sur une capacité dans le passé : « When King Arthur was a young boy, only he ___ pull the sword out of the stone. »',
    'could',
    'can',
    'must',
    'is going to',
    'Modal « could » (capacité au passé)',
    'Dans un récit au passé (« When King Arthur was... »), le prétérit du modal « can » (pouvoir / être capable de) est « could », suivi directement de la base verbale « pull ».',
    '« Can » au passé devient « COULD + base verbale » (et sert aussi à formuler une demande très polie : « Could you help me, please? ») !'
  ],
  [
    'Complète au futur proche (« be going to ») : « Next Saturday, we ___ visit our cousins in Manchester. »',
    'are going to',
    'is going to',
    'going to',
    'are go to',
    'Exprimer un projet prévu avec « be going to + base verbale »',
    'Pour exprimer une intention ou un projet déjà décidé pour l’avenir (« Next Saturday »), on conjugue l’auxiliaire BE au présent (« we are ») + « going to » + base verbale (« visit ») : « we are going to visit ».',
    'N’oublie jamais de conjuguer BE devant « going to » : I am / he is / we ARE going to + verbe !'
  ],
  [
    'Complète en choisissant le bon présent : « Quiet, please! Dad ___ to the weather forecast on the radio right now. »',
    'is listening',
    'listens',
    'listen',
    'listened',
    'Présent en BE + V-ing pour une action en cours au moment où l’on parle',
    'Les indices « Quiet, please! » et « right now » montrent que l’action est en train de se dérouler sous nos yeux : on emploie le présent en BE + V-ing (« is listening »).',
    '« Listen! / Look! / Quiet! / right now » → action en cours → BE conjugué + verbe-ING !'
  ],
  [
    'Quelle phrase place correctement l’adverbe de fréquence « usually » (habituellement) au présent simple ?',
    'Inès usually takes the bus to school, and she is never late.',
    'Inès takes usually the bus to school, and she never is late.',
    'Usually takes Inès the bus to school, and she is late never.',
    'Inès is usually taking the bus every day.',
    'Place des adverbes de fréquence (always, usually, often, sometimes, never)',
    'En anglais, l’adverbe de fréquence se place AVANT un verbe ordinaire (« usually takes »), mais APRÈS l’auxiliaire BE (« she is never late »).',
    'Règle de position : AVANT les verbes normaux (« I often read »), mais APRÈS BE (« I am always ready ») !'
  ],
  [
    'Complète le conseil donné à un ami malade : « You have a terrible sore throat: you ___ drink hot tea with honey. »',
    'should',
    'mustn’t',
    'couldn’t',
    'aren’t',
    'Donner un conseil avec le modal « should »',
    'Le modal « should + base verbale » (« tu devrais... ») sert à donner un conseil bienveillant (« You should drink... » ; négation : « You shouldn’t go out »).',
    'Il s’agit ici de donner un conseil amical (« tu devrais… ») : choisis le modal de conseil suivi de la base verbale.'
  ],
  [
    'Complète avec le bon pronom complément : « Those postcards from Ireland are lovely! Can you show ___ to ___, please? » (les montrer à moi)',
    'them / me',
    'they / I',
    'their / my',
    'it / mine',
    'Pronoms personnels compléments (me, you, him, her, it, us, them)',
    'Après un verbe (« show ») ou une préposition (« to »), on utilise les pronoms compléments : « Those postcards » (pluriel) est remplacé par « them », et « à moi » se dit « to me ».',
    'Après un verbe ou une préposition (to, for, with), utilise toujours les pronoms compléments : me, him, her, us, them !'
  ],

  // --- Vocabulaire thématique (voyages, alimentation, loisirs) & Culture anglophone 5ème (14 Q) ---
  [
    'À l’aéroport, quel document dois-tu présenter avec ton passeport à la porte d’embarquement avant de monter dans l’avion ?',
    'Your boarding pass',
    'Your school timetable',
    'Your recipe book',
    'Your pillowcase',
    'Vocabulaire des voyages : à l’aéroport (airport & travel)',
    '« To board a plane / a ferry » signifie embarquer : la carte d’embarquement s’appelle « a boarding pass » (et ta valise enregistrée : « a suitcase / luggage »).',
    'Lexique voyage 5ème : suitcase = valise ; passport = passeport ; boarding pass = carte d’embarquement ; flight = vol !'
  ],
  [
    'Pendant un voyage scolaire à petit budget au Royaume-Uni, comment appelle-t-on une « auberge de jeunesse » ?',
    'A youth hostel',
    'A skyscraper',
    'A department store',
    'A town hall',
    'Vocabulaire de l’hébergement et du tourisme',
    '« Youth » signifie la jeunesse et « hostel » une auberge : « a youth hostel » est une auberge de jeunesse (« a skyscraper » = un gratte-ciel, « a department store » = un grand magasin, « a town hall » = une mairie).',
    'Attention à une lettre qui change tout : associe le mot anglais pour « jeunesse » (« youth ») à un hébergement proche du mot « hotel » mais avec un S.'
  ],
  [
    'Au restaurant au Royaume-Uni, que désignent dans l’ordre « a starter », « a main course » et « the bill » ?',
    'Une entrée, un plat principal et l’addition',
    'Un dessert, une boisson fraîche et le menu enfant',
    'Un petit-déjeuner, un goûter et un pourboire',
    'Une fourchette, une assiette creuse et une serviette',
    'Vocabulaire du restaurant et de l’alimentation',
    'Sur une carte britannique : « starter » = entrée (qui démarre le repas), « main course » = plat principal, « dessert / pudding » = dessert, et à la fin « Can we have the bill, please? » = l’addition.',
    'Faux-ami : « main course » au restaurant ne veut pas dire « une course à pied », mais « le plat principal » !'
  ],
  [
    'Que signifie la phrase : « On sunny afternoons, Hugo loves going sightseeing and hiking » ?',
    'Les après-midis ensoleillés, Hugo adore visiter des monuments touristiques et faire de la randonnée',
    'Les après-midis pluvieux, Hugo déteste faire les magasins et cuisiner',
    'Le matin, Hugo préfère jouer aux échecs et regarder la télévision',
    'En hiver, Hugo va patiner sur le lac gelé',
    'Vocabulaire des loisirs et activités de vacances (sightseeing, hiking)',
    '« Go sightseeing » signifie faire du tourisme / visiter les sites et monuments célèbres d’une ville, et « go hiking » signifie faire de la randonnée à pied.',
    'Après « love / like / enjoy / hate », le verbe d’activité prend « -ing » : « loves going sightseeing / hiking / swimming » !'
  ],
  [
    'Aux États-Unis, quand célèbre-t-on la fête familiale de « Thanksgiving » et que commémore-t-elle traditionnellement ?',
    'Le quatrième jeudi de novembre, en souvenir de la première récolte partagée en 1621 par les pèlerins du Mayflower (Pilgrim Fathers) aidés par les Amérindiens Wampanoag',
    'Le 4 juillet en été, pour fêter l’anniversaire de la reine Victoria',
    'Le 31 octobre au soir, en se déguisant en fantômes pour réclamer des bonbons',
    'Le 17 mars au printemps, en s’habillant tout en vert à Dublin',
    'Culture américaine : Thanksgiving (4e jeudi de novembre)',
    'Arrivés d’Angleterre à bord du navire Mayflower en 1620 dans le Massachusetts, les Pilgrim Fathers survécurent grâce à l’aide des Amérindiens Wampanoag et partagèrent un grand repas de récolte à l’automne 1621. Aujourd’hui, les familles américaines se réunissent le 4e jeudi de novembre autour d’une dinde rôtie (roast turkey), de sauce aux canneberges (cranberry sauce) et de tarte à la citrouille (pumpkin pie).',
    'Ne confonds pas les dates US : 4th of July = Independence Day ; Oct 31st = Halloween ; 4th Thursday of November = Thanksgiving !'
  ],
  [
    'Quelle ville est la capitale fédérale des États-Unis (où se trouvent la Maison-Blanche et le Capitole), à ne pas confondre avec la plus grande métropole du pays ?',
    'Washington, D.C.',
    'New York City',
    'Los Angeles',
    'Chicago',
    'Repères géographiques des États-Unis : Washington, D.C. vs New York City',
    'New York City est la ville la plus peuplée des États-Unis (Statue de la Liberté, Manhattan, Central Park, Times Square), mais la capitale politique fédérale où réside le Président à la White House est Washington, D.C. (District of Columbia).',
    'Ne confonds pas la plus grande métropole économique (New York) avec la capitale politique fédérale qui porte le nom du premier président américain.'
  ],
  [
    'Quelle est la capitale de l’Écosse (Scotland), célèbre pour son château perché sur un rocher volcanique et ses festivals d’été ?',
    'Edinburgh (Édimbourg)',
    'Cardiff',
    'Belfast',
    'Sydney',
    'Culture britannique : l’Écosse (Scotland) et sa capitale Edinburgh',
    'Le Royaume-Uni (United Kingdom) réunit 4 nations : England (capitale London), Scotland (capitale Edinburgh), Wales / Pays de Galles (capitale Cardiff) et Northern Ireland (capitale Belfast).',
    'Mémorise les 4 capitales du Royaume-Uni : London (England), Edinburgh (Scotland), Cardiff (Wales), Belfast (Northern Ireland) !'
  ],
  [
    'Quels éléments culturels sont traditionnellement associés à l’Écosse et aux « Highland Games » ?',
    'Le kilt à motifs tartan, la cornemuse (bagpipes), le lancer de tronc (caber toss) et la légende de Nessie dans le Loch Ness',
    'Le surf sur la Grande Barrière de corail, le boomerang et les kangourous',
    'Le rodéo texan, le base-ball et le Grand Canyon du Colorado',
    'Le carnaval tropical et la forêt amazonienne',
    'Traditions écossaises : Highlands, kilt, tartan, bagpipes et lochs',
    'En Écosse, un « loch » désigne un lac (comme le célèbre Loch Ness dans les montagnes des Highlands). Lors des Highland Games, on porte le kilt en tissu écossais (tartan) au son des cornemuses (bagpipes).',
    'En anglais d’Écosse : « loch » = lac ; « bagpipes » = cornemuse ; « tartan » = motif à carreaux des clans écossais !'
  ],
  [
    'Le 17 mars, quelle fête nationale irlandaise célèbre-t-on à Dublin et dans le monde anglophone en portant du vert et un trèfle à trois feuilles (« a shamrock ») ?',
    'Saint Patrick’s Day',
    'Guy Fawkes Night',
    'Boxing Day',
    'Independence Day',
    'Culture irlandaise : l’Irlande, Dublin et Saint Patrick’s Day (17 mars)',
    'La République d’Irlande (capital : Dublin, surnommée « the Emerald Isle » pour ses paysages verdoyants) célèbre sa fête nationale le 17 mars lors de la Saint Patrick’s Day, avec pour emblèmes la couleur verte, le trèfle (shamrock) et la harpe celtique.',
    'Relie les trois indices culturels : la date du 17 mars, l’Irlande (Dublin) et le trèfle vert (« shamrock »), emblème du saint patron irlandais.'
  ],
  [
    'Dans les légendes arthuriennes britanniques, comment s’appellent l’épée magique du roi Arthur, son enchanteur conseiller et le château où siègent ses chevaliers autour de la Table ronde ?',
    'L’épée Excalibur, l’enchanteur Merlin et le château de Camelot (Knights of the Round Table)',
    'L’épée Durandal, le magicien Gandalf et le château de Nottingham',
    'L’arc de Robin des Bois, le shérif et la Tour de Londres',
    'Le marteau Mjöllnir, Odin et le château de Windsor',
    'Légendes britanniques : King Arthur, Excalibur, Merlin et Camelot',
    'Figure mythique de la Grande-Bretagne médiévale (en lien direct avec le programme de français de 5ème !), King Arthur règne à Camelot entouré de Merlin, de la reine Guinevere et des Knights of the Round Table (comme Sir Lancelot ou Sir Gawain), tous assis à égalité autour d’une table ronde.',
    'Pourquoi une table RONDE à Camelot ? Pour qu’aucun chevalier ne soit placé « au bout » : tous les Knights of the Round Table sont égaux !'
  ],
  [
    'Quel autre héros légendaire anglais du Moyen Âge vivait caché dans la forêt de Sherwood avec Little John pour défendre les pauvres face au shérif de Nottingham ?',
    'Robin Hood',
    'Sherlock Holmes',
    'Oliver Twist',
    'Robinson Crusoe',
    'Héros légendaires britanniques : Robin Hood et Sherwood Forest',
    'Dans le folklore anglais, Robin Hood (Robin des Bois) est l’archer hors-la-loi au grand cœur qui vit dans Sherwood Forest avec ses compagnons (Merry Men, Little John, Maid Marian) et tient tête au Prince John et au Sheriff of Nottingham.',
    'En anglais, ce célèbre archer médiéval de la forêt de Sherwood porte un nom composé de son prénom et du mot désignant sa capuche.'
  ],
  [
    'À Londres, comment les Britanniques appellent-ils familièrement leur métro souterrain (le plus ancien du monde, ouvert en 1863) ?',
    'The Underground (ou « the Tube »)',
    'The Highway',
    'The Sidewalk',
    'The Elevator',
    'Vocabulaire britannique des transports à Londres',
    'À Londres, le métro s’appelle officiellement « the Underground » et familièrement « the Tube » (à cause de la forme cylindrique de ses tunnels profonds), tandis qu’à New York on dit « the Subway ».',
    'Anglais britannique (UK) vs américain (US) : métro = the Underground / the Tube (UK) vs the Subway (US) !'
  ],
  [
    'Quelle monnaie utilise-t-on au Royaume-Uni (à Londres ou à Édimbourg), alors que la République d’Irlande (Dublin) utilise l’euro ?',
    'La livre sterling : the pound (£)',
    'Le dollar américain : the dollar ($)',
    'Le franc suisse : the Swiss franc',
    'Le yen : the yen (¥)',
    'Vie pratique au Royaume-Uni : la monnaie (pound sterling £)',
    'Au Royaume-Uni (Angleterre, Écosse, Pays de Galles, Irlande du Nord), la monnaie est la livre sterling (« pound », symbole £, divisée en 100 « pence »). En revanche, la République d’Irlande (État indépendant membre de l’UE) utilise l’euro (€).',
    'UK (London, Edinburgh, Belfast) = POUND (£) ; Republic of Ireland (Dublin) = EURO (€) ; USA = DOLLAR ($) !'
  ],
  [
    'Que signifie le faux-ami anglais « library » dans la phrase : « Emma borrowed two adventure novels from the school library » ?',
    'La bibliothèque (le CDI), où l’on emprunte des livres gratuitement',
    'La librairie commerciale où l’on achète des livres neufs',
    'La cantine scolaire du collège',
    'La salle de sport du quartier',
    'Faux-ami classique : « library » (bibliothèque) vs « bookshop » (librairie)',
    'Attention au faux-ami très fréquent : « a library » est une bibliothèque (on y emprunte des livres : « borrow books »), tandis qu’une librairie où l’on achète des livres se dit « a bookshop » (UK) ou « a bookstore » (US).',
    'Dans un BOOKSHOP il y a « SHOP » (magasin → on achète, c’est la librairie) ; LIBRARY = bibliothèque / CDI !'
  ],
];

const ANGLAIS_5E_REORDER: Raw5emeReorder[] = [
  [
    'Remets les mots dans l’ordre pour poser la question au prétérit : « Où es-tu allé(e) en vacances l’été dernier ? »',
    ['go', 'Where', 'summer?', 'on', 'did', 'last', 'you', 'holiday'],
    ['Where', 'did', 'you', 'go', 'on', 'holiday', 'last', 'summer?'],
    'Structure d’une question ouverte au prétérit (WH- + did + sujet + base verbale)',
    'Ordre immuable d’une question au prétérit : Mot interrogatif (« Where ») + auxiliaire (« did ») + sujet (« you ») + base verbale (« go ») + compléments (« on holiday last summer? »).',
    'Applique l’ordre canonique des questions au prétérit : mot interrogatif en WH- + auxiliaire du passé + sujet + base verbale + compléments (lieu puis temps).',
  ],
  [
    'Remets les mots dans l’ordre pour dire : « Emma n’a pas acheté de souvenirs au musée. »',
    ['any', 'buy', 'museum.', 'Emma', 'at', 'souvenirs', 'didn’t', 'the'],
    ['Emma', 'didn’t', 'buy', 'any', 'souvenirs', 'at', 'the', 'museum.'],
    'Phrase négative au prétérit avec « didn’t + base verbale » et « any »',
    'Sujet (« Emma ») + négation du prétérit (« didn’t ») + base verbale (« buy ») + quantifieur négatif (« any souvenirs ») + lieu (« at the museum. »).',
    'Dans une phrase négative : « didn’t + base verbale » + « ANY » devant le nom pluriel !',
  ],
  [
    'Remets les mots dans l’ordre pour dire : « Les trains sont souvent plus confortables que les autocars. »',
    ['comfortable', 'Trains', 'coaches.', 'more', 'than', 'often', 'are'],
    ['Trains', 'are', 'often', 'more', 'comfortable', 'than', 'coaches.'],
    'Comparatif de supériorité d’un adjectif long + place de l’adverbe après BE',
    'L’adverbe « often » se place après BE (« Trains are often »), suivi du comparatif d’adjectif long « more comfortable than coaches. ».',
    'Adverbe après « are » (« are often ») + comparatif long « more + adjectif + than » !',
  ],
  [
    'Remets les mots dans l’ordre pour dire : « Nous allons visiter le château d’Édimbourg demain. »',
    ['Edinburgh', 'going', 'tomorrow.', 'We', 'visit', 'Castle', 'to', 'are'],
    ['We', 'are', 'going', 'to', 'visit', 'Edinburgh', 'Castle', 'tomorrow.'],
    'Futur proche avec « be going to + base verbale »',
    'Sujet (« We ») + BE conjugué (« are ») + « going to » + base verbale (« visit ») + nom propre sans article (« Edinburgh Castle ») + repère de temps (« tomorrow. »).',
    'En anglais, pas de « the » devant un monument précédé d’un nom de ville : on dit directement « Edinburgh Castle » !',
  ],
];

// ============================================================================
// 6. ESPAGNOL LV2 5ÈME (46 QUESTIONS : col5_esp_001 -> col5_esp_046)
// Code : 'C4-5E-LV-ESP' (Niveau CECRL A1 débutant : 42 QCM + 4 reorder_sentence)
// ============================================================================

const ESPAGNOL_5E_QCM: Raw5emeQcm[] = [
  // --- Salutations, se présenter, prononciation & ponctuation, articles, genre/nombre (10 Q) ---
  [
    'En Espagne, quelle salutation emploies-tu poliment pour dire « Bonjour / Bon après-midi » vers 16 h 00 lorsque tu entres dans une boutique ?',
    '¡Buenas tardes!',
    '¡Buenos días!',
    '¡Buenas noches!',
    '¡Hasta mañana!',
    'Saluer selon le moment de la journée en espagnol',
    'En espagnol, on adapte la salutation à l’heure : « ¡Buenos días! » le matin (jusqu’au déjeuner, vers 14 h en Espagne), « ¡Buenas tardes! » l’après-midi et en début de soirée, et « ¡Buenas noches! » le soir/la nuit (ou pour souhaiter bonne nuit).',
    'Attention au genre : « BuenOS días » (masculin pluriel, car « el día » est masculin !) mais « BuenAS tardes » et « BuenAS noches » (féminin pluriel) !'
  ],
  [
    'Quelle particularité de ponctuation obligatoire caractérise toutes les phrases interrogatives et exclamatives écrites en espagnol (ex : « ¿Cómo te llamas? », « ¡Hola! ») ?',
    'Elles commencent par un point d’interrogation (¿) ou d’exclamation (¡) renversé à l’ouverture et se terminent par le signe normal (? ou !)',
    'Elles ne comportent jamais aucun point à la fin de la phrase',
    'Elles mettent deux points d’interrogation normaux côte à côte à la fin',
    'Elles commencent toujours par un point-virgule',
    'Ponctuation espagnole : signes ouvrants « ¿...? » et « ¡...! »',
    'En espagnol, un signe ouvrant retourné (« ¿ » ou « ¡ ») annonce dès le début de la question ou de l’exclamation l’intonation montante ou expressive à adopter à l’oral !',
    'En espagnol, ouvre toujours ta question avec « ¿ » (et ton exclamation avec « ¡ ») et vérifie l’accent sur le mot interrogatif (¿Qué?, ¿Cómo?, ¿Dónde?, ¿Cuántos?) !'
  ],
  [
    'Comment réponds-tu correctement en espagnol à la question « ¿Cómo te llamas? » (Comment t’appelles-tu ?) ?',
    'Me llamo Hugo.',
    'Me llama Hugo.',
    'Te llamas Hugo.',
    'Llamarse Hugo.',
    'Se présenter : le verbe pronominal « llamarse » au présent',
    'Le verbe « llamarse » (s’appeler) se conjugue au présent avec son pronom réfléchi devant le verbe : (yo) me llamo, (tú) te llamas, (él/ella) se llama, nos llamamos, os llamáis, se llaman.',
    'Question à « tú » (« ¿Cómo TE llamAS? ») → Réponse à « yo » (« ME llamO... » avec un -o final) !'
  ],
  [
    'En français on dit « J’ai douze ans », et en espagnol quel verbe utilise-t-on pour dire son âge à la question « ¿Cuántos años tienes? » ?',
    'Tengo doce años. (verbe « tener »)',
    'Soy doce años. (verbe « ser »)',
    'Estoy doce años. (verbe « estar »)',
    'Hago doce años. (verbe « hacer »)',
    'Exprimer son âge avec le verbe « tener » (avoir)',
    'Contrairement à l’anglais (« I am twelve »), l’espagnol utilise comme le français le verbe « avoir » (« tener ») suivi de « años » : (yo) tengo doce años, (tú) tienes doce años, (él/ella) tiene doce años.',
    'Mémorise les 3 personnes du singulier de « tener » : yo TENGO, tú TIENES, él/ella TIENE (et n’oublie jamais le tilde sur la lettre ñ de « años ») !'
  ],
  [
    'Complète la présentation d’Inès (une fille) : « Hola, soy Inés, soy ___ y vivo en Lyon. »',
    'francesa',
    'francés',
    'franceses',
    'francia',
    'Accord de l’adjectif de nationalité au féminin et minuscule initiale',
    'Les adjectifs de nationalité terminés par une consonne au masculin (« francés », « español », « inglés ») forment leur féminin en ajoutant un « -a » et perdent leur accent écrit : « francesa », « española », « inglesa ». De plus, ils s’écrivent avec une minuscule en espagnol.',
    'Masculin : « francés / español » → Féminin : « francesa / española » (et « Francia / España » avec majuscule pour le nom du pays) !'
  ],
  [
    'Quels sont les quatre articles définis (« le, la, les ») en espagnol ?',
    'el (masc. sing.), la (fém. sing.), los (masc. plur.), las (fém. plur.)',
    'el (masc. sing.), la (fém. sing.), les (masc. plur.), los (fém. plur.)',
    'lo (masc. sing.), la (fém. sing.), los (masc. plur.), les (fém. plur.)',
    'un (masc. sing.), una (fém. sing.), unos (masc. plur.), unas (fém. plur.)',
    'Les articles définis en espagnol : el, la, los, las',
    'Contrairement au français qui n’a qu’un seul pluriel (« les »), l’espagnol distingue le masculin pluriel « los » (ex : los libros) et le féminin pluriel « las » (ex : las mochilas). « Un, una, unos, unas » sont les articles indéfinis.',
    'Attention : le pluriel de « el » est « LOS » (jamais « els » ni « les » comme article défini) !'
  ],
  [
    'En espagnol, deux prépositions se contractent obligatoirement devant l’article masculin singulier « el ». Que deviennent « a + el » et « de + el » (ex : « Voy ___ colegio » / « Salgo ___ parque ») ?',
    '« al » et « del »',
    '« a el » et « de el »',
    '« au » et « du »',
    '« a los » et « de los »',
    'Les deux articles contractés espagnols : « al » (a + el) et « del » (de + el)',
    'Il n’existe que deux contractions en espagnol : « a + el = al » (« Voy al cine » = Je vais au cinéma) et « de + el = del » (« El libro del profesor » = Le livre du professeur). Devant « la, los, las », il n’y a pas de contraction (« a la playa », « de los amigos »).',
    'Interdit d’écrire « a el cine » ou « de el colegio » : contracte toujours en « AL cine » et « DEL colegio » !'
  ],
  [
    'Comment met-on correctement au pluriel le groupe nominal « el chico español » ?',
    'los chicos españoles',
    'los chicos españols',
    'les chicos españoles',
    'los chico españoles',
    'Formation du pluriel des noms et adjectifs (-s après voyelle, -es après consonne)',
    'En espagnol : 1) « el » devient « los » ; 2) un mot terminé par une voyelle prend « -s » (« chico → chicos ») ; 3) un mot terminé par une consonne prend « -es » (« español → españoles », « azul → azules »).',
    'Règle très régulière du pluriel : finit par une VOYELLE → ajoute « -S » ; finit par une CONSONNE → ajoute « -ES » !'
  ],
  [
    'Quelle est la forme exacte au pluriel du mot « un lápiz » (un crayon à papier) ?',
    'unos lápices',
    'unos lápizs',
    'unos lápizes',
    'unas lápices',
    'Pluriel des mots terminés par « -z » (-> « -ces »)',
    'Lorsqu’un nom ou adjectif espagnol se termine par la lettre « -z » (« el lápiz », « la actriz », « feliz »), le « z » se transforme en « c » devant « -es » au pluriel : « los lápices / unos lápices », « felices ».',
    'Fin en « -Z » au singulier (lápiz, feliz, pez) → « -CES » au pluriel (lápices, felices, peces) !'
  ],
  [
    'Comment s’accorde l’adjectif de couleur dans la phrase : « Emma tiene los ojos ___ y el pelo ___ » (les yeux verts et les cheveux bruns/châtains) ?',
    'verdes / castaño',
    'verde / castaños',
    'verdas / castaña',
    'verdes / castaños',
    'Accord des adjectifs et singularité du mot « el pelo » (les cheveux)',
    '1) « Verde » se termine par « -e » (identique au masculin et au féminin) et prend « -s » avec « los ojos » (masculin pluriel) → « verdes ». 2) En espagnol, pour désigner la chevelure (« les cheveux »), on utilise le nom collectif SINGULIER « el pelo » → « el pelo castaño / rubio / moreno ».',
    'Différence français / espagnol : « les cheveux » se dit au SINGULIER en espagnol → « el pelo corto / largo / rubio / castaño » !'
  ],

  // --- Conjugaison au présent (réguliers -ar/-er/-ir, ser vs estar, gustar, diphtongues, ir) (18 Q) ---
  [
    'Complète au présent de l’indicatif le verbe régulier en -AR « hablar » (parler) : « En clase, nosotros ___ en español con la profesora. »',
    'hablamos',
    'hablan',
    'habláis',
    'hablas',
    'Présent de l’indicatif des verbes réguliers du 1er groupe en -AR',
    'Les terminaisons des verbes réguliers en -AR au présent sont : -o, -as, -a, -amos, -áis, -an. Avec « nosotros » (1re personne du pluriel), on obtient « hablamos ».',
    'Chante les terminaisons en -AR : -o, -as, -a, -amos, -áis, -an (et remarque qu’on peut souvent omettre le pronom sujet « nosotros ») !'
  ],
  [
    'Complète au présent le verbe régulier en -ER « comer » (manger) : « Al mediodía, Lucas y su hermana ___ en la cantina del colegio. »',
    'comen',
    'come',
    'comemos',
    'coméis',
    'Présent de l’indicatif des verbes réguliers du 2e groupe en -ER',
    'Les terminaisons des verbes réguliers en -ER au présent sont : -o, -es, -e, -emos, -éis, -en. Le sujet « Lucas y su hermana » correspond à « ellos » (3e personne du pluriel) → « comen ».',
    'Verbes en -AR → voyelle A (-as, -a, -an) ; Verbes en -ER → voyelle E (-es, -e, -en) !'
  ],
  [
    'Complète au présent le verbe régulier en -IR « vivir » (vivre / habiter) : « ¿Dónde ___ vosotros? — ___ en Barcelona. »',
    'vivís / Vivimos',
    'viven / Viven',
    'vivéis / Vivemos',
    'vives / Vivo',
    'Présent de l’indicatif des verbes réguliers du 3e groupe en -IR',
    'Les terminaisons des verbes réguliers en -IR au présent sont : -o, -es, -e, -imos, -ís, -en. À la question posée à « vosotros » (« ¿Dónde vivís? », où habitez-vous ?), le groupe répond à « nosotros » : « Vivimos en Barcelona ».',
    'Entre -ER et -IR, seules « nosotros » et « vosotros » changent : comEMOS / comÉIS (-er) vs vivIMOS / vivÍS (-ir) !'
  ],
  [
    'Pourquoi dit-on « Soy alumno de quinto y soy simpático » avec le verbe SER, mais « Hoy estoy enfermo y estoy en casa » avec le verbe ESTAR ?',
    'SER exprime l’identité, l’origine et les caractéristiques essentielles, tandis qu’ESTAR exprime la localisation dans l’espace (« où l’on se trouve ») et un état passager (santé, humeur)',
    'SER ne s’utilise qu’au pluriel et ESTAR ne s’utilise qu’au singulier',
    'SER sert uniquement à localiser une ville sur une carte et ESTAR à dire sa nationalité',
    'Les deux verbes sont totalement interchangeables dans toutes les phrases',
    'Distinction fondamentale en espagnol : SER vs ESTAR',
    'L’espagnol possède deux verbes pour traduire « être » : SER (soy, eres, es, somos, sois, son) définit QUI l’on est (nom, nationalité, métier, caractère, physique durable, heure), tandis qu’ESTAR (estoy, estás, está, estamos, estáis, están) indique OÙ l’on se trouve et COMMENT on se sent momentanément.',
    'Règle d’or de 5ème : Identité / Origine / Caractère = SER ; Lieu où l’on se trouve / Humeur ou état passager = ESTAR !'
  ],
  [
    'Choisis entre SER et ESTAR pour situer une ville : « Madrid ___ la capital de España y ___ en el centro del país. »',
    'es / está',
    'está / es',
    'es / es',
    'está / está',
    'SER (définition) vs ESTAR (localisation géographique)',
    '1) « Madrid ES la capital » : c’est son identité / sa définition → SER (« es »). 2) « Madrid ESTÁ en el centro del país » : c’est sa localisation géographique sur la carte (même permanente !) → ESTAR (« está », avec accent sur le -á !).',
    'Piège classique : même si une ville ne bouge jamais sur la carte, toute LOCALISATION (« être situé à/en ») utilise TOUJOURS ESTAR (« Madrid está en España ») !'
  ],
  [
    'Comment traduit-on « Il y a vingt-six élèves dans ma classe » en espagnol ?',
    'Hay veintiséis alumnos en mi clase.',
    'Tiene veintiséis alumnos en mi clase.',
    'Es veintiséis alumnos en mi clase.',
    'Están veintiséis alumnos en mi clase.',
    'Exprimer l’existence non déterminée : « hay » (« il y a »)',
    'La forme invariable « hay » (issue du verbe haber, le « h » est muet et « ay » se prononce comme « aïe ») traduit « il y a » aussi bien devant un singulier (« Hay un perro ») que devant un pluriel (« Hay veintiséis alumnos »).',
    '« Il y a » (devant un, une, des, un nombre) = « HAY » invariable ; « Le collège est dans ma rue » (localiser un objet précis avec le/la/mon) = « ESTÁ » !'
  ],
  [
    'Complète correctement avec le verbe affectif « gustar » : « A mí me ___ el chocolate, pero me ___ más las frutas. »',
    'gusta / gustan',
    'gusto / gusto',
    'gustan / gusta',
    'gusta / gusta',
    'Fonctionnement du verbe « gustar » : « me gusta » vs « me gustan »',
    'En espagnol, « me gusta » signifie littéralement « (cela) me plaît » : le verbe s’accorde donc avec la CHOSE aimée (qui est le vrai sujet !). Devant un singulier ou un infinitif (« el chocolate », « bailar ») → « me gusta » ; devant un nom pluriel (« las frutas ») → « me gustan ».',
    'N’écris presque jamais « yo gusto » ! Regarde ce qui suit : nom singulier ou verbe à l’infinitif → GUSTA ; nom pluriel → GUSTAN !'
  ],
  [
    'Quel pronom complète la phrase à la 3e personne du singulier : « A mi hermano Leo ___ gusta mucho tocar la guitarra » ?',
    'le',
    'se',
    'me',
    'te',
    'Pronoms compléments de « gustar » : me, te, le, nos, os, les',
    'La tournure « gustar » utilise les pronoms COI : (a mí) ME gusta, (a ti) TE gusta, (a él / a ella / a Leo) LE gusta, (a nosotros) NOS gusta, (a vosotros) OS gusta, (a ellos / a ellas) LES gusta.',
    'Mémorise la comptine de gustar : ME, TE, LE, NOS, OS, LES + gusta (singulier/infinitif) ou gustan (pluriel) !'
  ],
  [
    'Complète au présent le verbe de mouvement « ir » (aller) : « Los sábados, yo ___ a la piscina y mis padres ___ al mercado. »',
    'voy / van',
    'vas / vamos',
    'ivo / ivan',
    'soy / son',
    'Le verbe irrégulier « ir » (aller) suivi de la préposition « a »',
    'Très fréquent dès la 5ème, le verbe « ir » (aller) est irrégulier au présent : voy, vas, va, vamos, vais, van, et il se construit avec la préposition « a » (« ir a la piscina », « ir al mercado »).',
    'Conjugaison complète de IR à savoir par cœur : VOY, VAS, VA, VAMOS, VAIS, VAN (+ préposition « a ») !'
  ],
  [
    'Complète avec le verbe à diphtongue « querer » (vouloir / aimer) à la 1re personne du singulier : « Mamá, ¿puedo salir? ___ jugar con mis amigos. »',
    'Quiero',
    'Quero',
    'Quiero yo-o',
    'Quiere',
    'Verbe à diphtongue (e -> ie) : « querer » -> « quiero »',
    'Dans les verbes à diphtongue comme « querer » (vouloir) ou « preferir » (préférer), la voyelle « e » du radical se dédouble en « ie » lorsqu’elle porte l’accent tonique : quiero, quieres, quiere, queremos (sans diphtongue !), queréis (sans diphtongue !), quieren.',
    'Astuce de la « chaussure » : les verbes à diphtongue changent à toutes les personnes SAUF à « nosotros » et « vosotros » (queremos, queréis) !'
  ],
  [
    'Complète avec le verbe à diphtongue « poder » (pouvoir) à la 2e personne du singulier : « Chloé, ¿___ repetir la pregunta, por favor? »',
    'puedes',
    'podes',
    'puedo',
    'podéis',
    'Verbe à diphtongue (o -> ue) : « poder » -> « puedo, puedes, puede... »',
    'Dans « poder » (pouvoir, comme dans « dormir → duermo » ou « volver → vuelvo »), le « o » du radical diphtongue en « ue » au présent (sauf à nosotros/vosotros) : puedo, puedes, puede, podemos, podéis, pueden.',
    '« Poder » (o → ue) : yo PUEDO, tú PUEDES, él PUEDE, mais nosotros PODEMOS, vosotros PODÉIS, ellos PUEDEN !'
  ],
  [
    'Complète avec le verbe « jugar » (jouer à un sport / un jeu) : « Mis primos ___ al baloncesto todos los viernes. »',
    'juegan',
    'jugan',
    'juego',
    'jugamos',
    'Verbe à diphtongue (u -> ue) : « jugar a » (jouer à un sport)',
    '« Jugar » est l’unique verbe espagnol dont le « u » diphtongue en « ue » : juego, juegas, juega, jugamos, jugáis, juegan. Pour un sport, on dit « jugar a + article » (« jugar al fútbol / al baloncesto »), alors que pour un instrument de musique on emploie « tocar » (« tocar el piano / la guitarra »).',
    'Distinction essentielle : JUGAR al fútbol (jouer à un sport/jeu) vs TOCAR la guitarra (jouer d’un instrument de musique) !'
  ],
  [
    'Complète le verbe irrégulier à la 1re personne « hacer » (faire) : « Por la tarde, yo ___ mis deberes antes de cenar. »',
    'hago',
    'haco',
    'haces',
    'hace',
    'Verbes en « -go » à la 1re personne du singulier : « hacer -> hago », « salir -> salgo », « tener -> tengo »',
    'Le verbe « hacer » (faire) est régulier aux autres personnes du présent (haces, hace, hacemos, hacéis, hacen), mais sa 1re personne du singulier est irrégulière en « -go » : « (yo) hago ».',
    'Au présent de l’indicatif avec « yo », ce verbe appartient à la famille des irréguliers terminés en « -go » (comme « tener → tengo », « salir → salgo »).'
  ],
  [
    'Quelle réponse indique correctement « Il est une heure et demie » puis « Il est quatre heures moins le quart » à la question « ¿Qué hora es? » ?',
    'Es la una y media. / Son las cuatro menos cuarto.',
    'Son la una y media. / Es las cuatro menos cuarto.',
    'Está una hora y media. / Están cuatro horas menos cuarto.',
    'Son las una y treinta. / Son las cuatro menos quince horas.',
    'Dire l’heure en espagnol : « Es la una » vs « Son las dos / tres... »',
    'Pour dire l’heure en espagnol, on utilise toujours le verbe SER + l’article féminin (sous-entendu « la hora / las horas ») : au singulier pour 1 h (« Es la una »), et au pluriel pour toutes les autres heures (« Son las dos, son las cuatro... »), avec « y cuarto » (et quart), « y media » (et demie), « menos cuarto » (moins le quart).',
    'Une seule heure au singulier : « ES LA una » ; dès 2 h jusqu’à 12 h : « SON LAS dos / tres / cuatro... » !'
  ],
  [
    'Dans la routine quotidienne, comment se conjugue un verbe pronominal comme « levantarse » (se lever) à la 1re personne : « Entre semana, ___ a las siete de la mañana » ?',
    'me levanto',
    'se levanto',
    'levanto me',
    'me levantarse',
    'Les verbes pronominaux de la vie quotidienne (levantarse, ducharse, acostarse)',
    'Pour décrire sa routine quotidienne au présent, le pronom réfléchi se place détaché devant le verbe conjugué : me levanto, te levantas, se levanta, nos levantamos, os levantáis, se levantan.',
    'Pronoms réfléchis dans l’ordre : ME, TE, SE, NOS, OS, SE placés devant le verbe conjugué !'
  ],
  [
    'Comment s’écrit en toutes lettres le nombre « 15 » et le nombre « 35 » en espagnol ?',
    'quince / treinta y cinco',
    'cinco / treinta cinco',
    'catorce / cuarenta y cinco',
    'quince / veinticinco',
    'Les nombres en espagnol de 0 à 100',
    '11 = once, 12 = doce, 13 = trece, 14 = catorce, 15 = quince. De 16 à 29, le nombre s’écrit en un seul mot (dieciséis, veinte, veinticinco), tandis qu’à partir de 31 jusqu’à 99 on sépare les dizaines et les unités avec « y » : « treinta y cinco » (35), « cuarenta y dos » (42).',
    'De 21 à 29 = UN SEUL mot (« veinticinco ») ; de 31 à 99 = TROIS mots avec « y » (« treinta y cinco ») !'
  ],
  [
    'Quels sont, dans l’ordre, les trois premiers jours de la semaine en espagnol (lundi, mardi, mercredi) ?',
    'lunes, martes, miércoles',
    'jueves, viernes, sábado',
    'enero, febrero, marzo',
    'primavera, verano, otoño',
    'Les sept jours de la semaine en espagnol',
    'La semaine espagnole : lunes, martes, miércoles (avec accent sur le é !), jueves, viernes, sábado (accent sur le á !), domingo. « Enero, febrero, marzo » sont les trois premiers mois, et « primavera, verano, otoño, invierno » les quatre saisons.',
    'Les cinq premiers jours de la semaine en espagnol finissent tous par « -es » et dérivent des mêmes planètes qu’en français (Lune, Mars, Mercure) !'
  ],
  [
    'Dans l’arbre généalogique d’une famille espagnole, que signifient « mis abuelos », « mis tíos » et « mis primos » ?',
    'mes grands-parents, mes oncles (ou oncle et tante) et mes cousins',
    'mes parents, mes frères et mes voisins',
    'mes professeurs, mes camarades et mes amis',
    'mes enfants, mes neveux et mes petits-enfants',
    'Vocabulaire de la famille (la familia)',
    'Repères clés de la famille en 5ème : los padres (les parents : el padre, la madre), los hermanos (el hermano = frère, la hermana = sœur), los abuelos (les grands-parents), los tíos (el tío = oncle, la tía = tante), los primos (el primo = cousin, la prima = cousine).',
    'Faux-ami rigolo : « mis primos » ne veut pas dire « mes premiers », mais « mes cousins » !'
  ],

  // --- Lexique du quotidien & Culture du monde hispanophone (14 Q) ---
  [
    'Dans ton sac à dos de collégien (« en mi mochila »), quels sont ces trois objets scolaires : « un cuaderno, un bolígrafo y un estuche » ?',
    'Un cahier, un stylo et une trousse',
    'Un livre, une gomme et une règle',
    'Un tableau, une chaise et un bureau',
    'Un dictionnaire, des ciseaux et un feutre',
    'Le matériel scolaire (el material escolar)',
    'Lexique de la classe : la mochila (le sac à dos), el estuche (la trousse), el cuaderno (le cahier), el libro (le livre), el bolígrafo / el boli (le stylo), el lápiz (le crayon), la goma (la gomme), la regla (la règle).',
    'En Espagne, les élèves disent très souvent « un boli » (abréviation familière de « un bolígrafo ») pour un stylo !'
  ],
  [
    'Que signifie le mot interrogatif « ¿Dónde? » par rapport à « ¿Cuándo? » et « ¿Quién? » ?',
    '« ¿Dónde? » = Où ?, « ¿Cuándo? » = Quand ? et « ¿Quién? » = Qui ?',
    '« ¿Dónde? » = Quand ?, « ¿Cuándo? » = Combien ? et « ¿Quién? » = Quoi ?',
    '« ¿Dónde? » = Pourquoi ?, « ¿Cuándo? » = Comment ? et « ¿Quién? » = Où ?',
    'Ces trois mots signifient tous « Combien ? »',
    'Les mots interrogatifs essentiels en espagnol',
    'Les grands mots interrogatifs portent tous un accent écrit : ¿Qué? (Quoi / Que ?), ¿Quién? (Qui ?), ¿Dónde? (Où ?), ¿Cuándo? (Quand ?), ¿Cómo? (Comment ?), ¿Cuánto / Cuántos? (Combien ?), ¿Por qué? (Pourquoi ? — réponse : « Porque... » en un mot sans accent !).',
    'Différence subtile à l’écrit : « ¿Por qué? » (Pourquoi ? en 2 mots avec accent) → réponse « Porque... » (Parce que... en 1 seul mot sans accent) !'
  ],
  [
    'Quelle est la capitale de l’Espagne et quel est le régime politique actuel de ce pays voisin de la France ?',
    'Madrid ; l’Espagne est une monarchie parlementaire démocratique (avec un roi et un chef du gouvernement élu)',
    'Barcelone ; l’Espagne est un empire dirigé par un calife',
    'Lisbonne ; l’Espagne est une république fédérale américaine',
    'Séville ; l’Espagne ne fait pas partie de l’Union européenne',
    'Repères sur l’Espagne : capitale Madrid et monarchie parlementaire',
    'Située au centre de la péninsule Ibérique, Madrid est la capitale de l’Espagne (membre de l’Union européenne depuis 1986 et de la zone euro). L’Espagne est une monarchie constitutionnelle et parlementaire (le roi actuel est Felipe VI).',
    'Attention : Lisbonne est la capitale du Portugal ; Barcelone est la capitale de la Catalogne ; la capitale de l’Espagne est MADRID !'
  ],
  [
    'Comment le territoire de l’Espagne est-il organisé administrativement (Catalogne, Andalousie, Pays basque, Galice, Madrid...) ?',
    'En 17 communautés autonomes (plus 2 villes autonomes, Ceuta et Melilla), dont certaines possèdent une langue coofficielle avec le castillan',
    'En 50 États fédérés dotés chacun d’un gouverneur, sur un modèle administratif identique à celui des États-Unis',
    'En une seule province centralisée dirigée depuis Madrid, sans aucune région autonome ni langue régionale officielle',
    'En 4 royaumes insulaires indépendants séparés par l’océan Atlantique et dotés de monnaies nationales distinctes',
    'Les 17 communautés autonomes et les langues d’Espagne',
    'La langue espagnole commune est le castillan (el castellano), langue officielle dans tout le pays. L’Espagne compte 17 Comunidades Autónomas, et certaines ont aussi une langue coofficielle régionale : le catalan (Catalogne, Baléares, Valence), le galicien (Galice) et le basque / euskera (Pays basque).',
    'En Espagne, « el español » s’appelle aussi « el castellano » (le castillan, né au Moyen Âge en Castille) !'
  ],
  [
    'Dans quelle communauté autonome du sud de l’Espagne se trouvent Séville, Cordoue et Grenade (célèbre pour son palais arabo-andalou de l’Alhambra) ?',
    'En Andalousie (Andalucía)',
    'En Galice (Galicia)',
    'Au Pays basque (País Vasco)',
    'Dans les Asturies (Asturias)',
    'Repères culturels d’Espagne : l’Andalousie (Séville, Cordoue, Grenade)',
    'Tout au sud de l’Espagne, l’Andalousie témoigne de la riche histoire médiévale d’Al-Andalus (étudiée aussi en Histoire 5ème !) avec la mosquée-cathédrale de Cordoue, la Giralda de Séville et les palais nasrides de l’Alhambra à Grenade, ainsi que l’art du flamenco.',
    'Pont Histoire / Espagnol 5ème : Cordoue, Séville et l’Alhambra de Grenade se trouvent en ANDALOUSIE, au sud de l’Espagne !'
  ],
  [
    'Quelle grande ville méditerranéenne, capitale de la Catalogne, est célèbre pour les monuments colorés et originaux de l’architecte Antoni Gaudí (la Sagrada Familia, le Parc Güell) ?',
    'Barcelone (Barcelona)',
    'Valence (Valencia)',
    'Salamanque (Salamanca)',
    'Bilbao',
    'Repères culturels d’Espagne : Barcelone et Antoni Gaudí',
    'Capitale de la Catalogne au nord-est de l’Espagne sur la mer Méditerranée, Barcelone est mondialement connue pour les œuvres modernistes d’Antoni Gaudí (la basilique de la Sagrada Familia, le Parc Güell, la Casa Batlló) et son avenue des Ramblas.',
    'Antoni Gaudí + Sagrada Familia + Parc Güell = BARCELONA (Catalogne) !'
  ],
  [
    'Environ combien de pays dans le monde ont l’espagnol pour langue officielle, et sur quel continent se trouve la grande majorité des locuteurs hispanophones ?',
    'Dans 21 pays environ, et la grande majorité des plus de 500 millions d’hispanophones vivent en Amérique latine (Mexique, Colombie, Argentine, Pérou...)',
    'Uniquement dans deux pays d’Europe occidentale, l’Espagne et le Portugal, où se concentre la totalité des locuteurs',
    'Dans 3 petits pays situés tous en Asie du Sud-Est, où l’espagnol est la seule langue parlée au quotidien',
    'Dans une dizaine de pays insulaires, principalement répartis en Océanie entre l’Australie et la Nouvelle-Zélande',
    'Le monde hispanophone (el mundo hispanohablante)',
    'Depuis les grandes découvertes de 1492 (vues en Histoire 5ème !), l’espagnol s’est diffusé en Amérique : il est langue officielle en Espagne, dans 19 pays d’Amérique latine (le Mexique étant le pays hispanophone le plus peuplé au monde avec ~130 millions d’habitants) et en Guinée équatoriale en Afrique.',
    'L’espagnol est parlé sur 3 continents (Europe, Amérique, Afrique) par ~500 millions de locuteurs natifs (2e langue maternelle au monde) !'
  ],
  [
    'Parmi ces quatre grands pays d’Amérique latine, lequel N’EST PAS un pays hispanophone (car on y parle le portugais) ?',
    'Le Brésil (Brasil)',
    'Le Mexique (México)',
    'L’Argentine (Argentina)',
    'La Colombie (Colombia)',
    'Amérique hispanophone vs Brésil lusophone',
    'Au Mexique (capitale Ciudad de México), en Colombie (Bogotá), en Argentine (Buenos Aires), au Pérou (Lima) ou au Chili (Santiago), la langue officielle est l’espagnol. En revanche, le Brésil, ancienne colonie portugaise (traité de Tordesillas, 1494), a pour langue officielle le portugais !',
    'Piège géographique n°1 en espagnol : en Amérique du Sud, presque tous les pays parlent espagnol SAUF le BRÉSIL (portugais) !'
  ],
  [
    'En Espagne, quelle particularité concerne les horaires des repas quotidiens (« la comida » le midi et « la cena » le soir) par rapport à la France ?',
    'Les Espagnols déjeunent et dînent généralement plus tard qu’en France : le déjeuner (« la comida ») a souvent lieu vers 14 h - 15 h et le dîner (« la cena ») vers 21 h - 22 h',
    'Les Espagnols déjeunent beaucoup plus tôt qu’en France, dès 10 h 30 du matin, et prennent leur dîner léger vers 17 h 00',
    'Il n’existe traditionnellement aucun repas du soir en Espagne : on s’arrête de manger après le goûter de l’après-midi',
    'Le mot « el desayuno » désigne un grand repas chaud pris obligatoirement à minuit dans toutes les familles espagnoles',
    'Vie quotidienne et rythmes horaires en Espagne',
    'Les quatre repas en espagnol sont : el desayuno (petit-déjeuner), la comida / el almuerzo (déjeuner, principal repas vers 14 h - 15 h), la merienda (le goûter vers 17 h 30 - 18 h) et la cena (dîner plus léger, vers 21 h - 22 h).',
    'Vocabulaire des repas : el desayuno (matin) → la comida (14 h) → la merienda (goûter) → la cena (21 h) !'
  ],
  [
    'Quelles spécialités culinaires sont typiquement originaires d’Espagne ?',
    'La paella (originaire de Valence, à base de riz et safran), la tortilla de patatas (omelette aux pommes de terre), le gazpacho et les tapas',
    'Le fish and chips britannique, le haggis écossais aux abats, le roast beef et la pumpkin pie américaine',
    'Les sushis japonais au poisson cru, les nems vietnamiens frits, le pad thaï et le couscous royal maghrébin',
    'La choucroute garnie alsacienne, la fondue savoyarde au fromage, la poutine et le sirop d’érable canadien',
    'Gastronomie espagnole : paella, tortilla, gazpacho, tapas et churros',
    'La tortilla española est une omelette épaisse aux pommes de terre (et souvent oignons) ; la paella vient de la région de Valence ; le gazpacho est une soupe froide andalouse de tomates et légumes ; les tapas sont de petites portions conviviales, et on déguste volontiers un « chocolate con churros ».',
    'Attention : en Espagne, « una tortilla » est une omelette aux pommes de terre, tandis qu’au Mexique c’est une galette de maïs !'
  ],
  [
    'En Espagne, quelle fête traditionnelle très attendue par les enfants a lieu dans la soirée du 5 janvier (défilé de chars « la Cabalgata ») et le matin du 6 janvier pour recevoir les cadeaux ?',
    'El Día de los Reyes Magos (la fête des Rois mages : Melchor, Gaspar y Baltasar)',
    'El Día de la Independencia (fête nationale commémorant l’indépendance)',
    'La Tomatina de Buñol (grande bataille de tomates organisée en août)',
    'Las fiestas de San Fermín à Pampelune (fête estivale du mois de juillet)',
    'Traditions espagnoles : Los Reyes Magos (5 et 6 janvier)',
    'Si Noël (Navidad, 25 décembre) est fêté en famille, ce sont traditionnellement les trois Rois mages (los Reyes Magos) qui défilent le 5 janvier au soir lors de la Cabalgata en lançant des bonbons et déposent les cadeaux des enfants le matin du 6 janvier, où l’on partage la couronne briochée « el Roscón de Reyes ».',
    'En Espagne, le grand jour traditionnel des cadeaux pour les enfants est le 6 JANVIER : « el Día de los Reyes Magos » !'
  ],
  [
    'Au Mexique, les 1er et 2 novembre, comment célèbre-t-on « el Día de Muertos » (inscrit au patrimoine culturel de l’UNESCO) ?',
    'Comme une fête familiale joyeuse et colorée où l’on honore la mémoire des proches disparus avec des autels (« ofrendas »), des fleurs orange et des « calaveras »',
    'Comme une fête d’épouvante strictement identique à Halloween, où l’on regarde uniquement des films d’horreur dans le noir sans aucun autel familial',
    'Par une bataille géante de tomates mûres dans les rues historiques du centre de Mexico, suivie d’un feu d’artifice nocturne',
    'En partant faire du ski alpin en famille dans les stations enneigées de la cordillère des Andes pendant tout le mois de novembre',
    'Culture mexicaine : El Día de Muertos (1er et 2 novembre)',
    'Issu du mélange entre traditions précolombiennes (aztèques) et calendrier catholique, el Día de Muertos au Mexique n’est pas triste : les familles décorent des autels avec les photos des ancêtres, leurs plats préférés, du « pan de muerto », du papier découpé coloré (« papel picado ») et des « calaveras ».',
    'El Día de Muertos (Mexique, 1-2 novembre) = fête joyeuse de la mémoire familiale (ofrendas, fleurs orange cempasúchil, calaveras) !'
  ],
  [
    'Complète avec le bon adjectif possessif : « Hugo vive con ___ padres y ___ hermana pequeña en Burdeos. » (« ses parents et sa petite sœur »)',
    'sus / su',
    'su / sus',
    'mis / mi',
    'tus / tu',
    'Adjectifs possessifs en espagnol : mi/mis, tu/tus, su/sus',
    'En espagnol, l’adjectif possessif de 3e personne (« son / sa / ses ») ne dépend que du NOMBRE du nom possédé (singulier ou pluriel), pas de son genre : « su hermana » (1 seule sœur → singulier « su ») et « sus padres » (pluriel → « sus »).',
    'Plus simple qu’en français : pas de différence masculin/féminin pour « mi, tu, su », on ajoute juste un « -S » au pluriel (« mis, tus, sus ») !'
  ],
  [
    'Dans une description physique ou de caractère, comment traduit-on : « Mon cousin porte des lunettes ; il est grand et très drôle » ?',
    'Mi primo lleva gafas; es alto y muy divertido.',
    'Mi primo porta lunetas; está grande y mucho divertido.',
    'Mi prima lleva gafas; soy alta y muy divertida.',
    'Mis primos llevan gafas; son bajos y muy tímidos.',
    'Décrire quelqu’un : « llevar gafas », « ser alto / bajo », « muy + adjectif »',
    'Pour les vêtements ou accessoires qu’on porte sur soi, on utilise « llevar » (« lleva gafas » = il porte des lunettes). La taille d’une personne se dit « alto / bajo » avec SER (« es alto »), et devant un adjectif (« divertido »), « très » se traduit par l’invariable « muy » (jamais « mucho » devant un adjectif !).',
    'Règle d’or : devant un adjectif ou un adverbe, « très » se dit toujours « MUY » (« muy simpático, muy bien »), tandis que « mucho » accompagne un verbe ou un nom !'
  ],
];

const ESPAGNOL_5E_REORDER: Raw5emeReorder[] = [
  [
    'Remets les mots dans l’ordre pour te présenter : « Salut, je m’appelle Lucas et j’ai douze ans. »',
    ['tengo', 'Hola,', 'doce', 'llamo', 'y', 'años.', 'Lucas', 'me'],
    ['Hola,', 'me', 'llamo', 'Lucas', 'y', 'tengo', 'doce', 'años.'],
    'Se présenter en espagnol (salutation + llamarse + tener ... años)',
    'On salue (« Hola, »), on donne son prénom avec le pronom réfléchi devant le verbe (« me llamo Lucas »), puis on indique son âge avec le verbe tener (« y tengo doce años. »).',
    'Les deux briques de base pour te présenter en 5ème : « Me llamo ... y tengo ... años » !',
  ],
  [
    'Remets les mots dans l’ordre pour dire : « Ma sœur aime beaucoup les animaux. »',
    ['mucho', 'hermana', 'animales.', 'A', 'gustan', 'los', 'mi', 'le'],
    ['A', 'mi', 'hermana', 'le', 'gustan', 'mucho', 'los', 'animales.'],
    'Construction de « gustar » à la 3e personne avec un nom pluriel',
    'Avec « gustar », la personne qui aime est introduite par « A » + reprise par le pronom COI « le » (« A mi hermana le... »), et le verbe s’accorde au pluriel avec « los animales » : « A mi hermana le gustan mucho los animales. ».',
    'Structure complète de gustar : « A + personne + le + gusta/gustan (+ mucho) + ce qui plaît » !',
  ],
  [
    'Remets les mots dans l’ordre pour dire : « La ville de Séville se trouve dans le sud de l’Espagne. »',
    ['sur', 'está', 'La', 'de', 'ciudad', 'en', 'España.', 'el', 'de', 'Sevilla'],
    ['La', 'ciudad', 'de', 'Sevilla', 'está', 'en', 'el', 'sur', 'de', 'España.'],
    'Localiser un lieu géographique avec « estar + en »',
    'Sujet (« La ciudad de Sevilla ») + verbe de localisation ESTAR avec accent (« está ») + préposition de lieu « en » + « el sur de España. ».',
    'Commence par le groupe sujet (« La ville de… »), puis le verbe de localisation géographique (estar), suivi de la préposition et du point cardinal.',
  ],
  [
    'Remets les mots dans l’ordre pour dire : « Le mercredi après-midi, je joue au football. »',
    ['tarde', 'juego', 'Los', 'fútbol.', 'por', 'miércoles', 'al', 'la'],
    ['Los', 'miércoles', 'por', 'la', 'tarde', 'juego', 'al', 'fútbol.'],
    'Habitude hebdomadaire + verbe à diphtongue « jugar » + contraction « al »',
    'En espagnol, « le mercredi (tous les mercredis) après-midi » se dit « Los miércoles por la tarde », suivi de « juego » (diphtongue u → ue de jugar, sans besoin de « yo ») et de la contraction « al fútbol. » (a + el).',
    'Place d’abord le complément de temps (le jour avec majuscule + le moment de la journée), puis le verbe conjugué, la contraction « al » et le sport.',
  ],
];

// ============================================================================
// ASSEMBLAGE COMPLET DE LA BANQUE 5ÈME (276 QUESTIONS : 46 PAR MATIÈRE)
// ============================================================================

function buildCollege5emeQuestions(): Question[] {
  const bank: Question[] = [];

  // --------------------------------------------------------------------------
  // 1. MATHÉMATIQUES (46 : col5_math_001 -> col5_math_046)
  // --------------------------------------------------------------------------
  let mathCounter = 1;

  for (const [competenceCode, prompt, correct, w1, w2, w3, ruleTitle, explanation, foxTip] of MATHS_5E_NUM_AND_LITT_QCM) {
    const id = makeCol5Id('math', mathCounter);
    const options = rotateOptions([correct, w1, w2, w3], mathCounter);
    bank.push({
      id,
      level: '5EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt,
      textToSpeak: prompt,
      options,
      correctAnswer: correct,
      ruleTitle,
      explanation,
      foxTip,
    });
    mathCounter++;
  }

  for (const item of MATHS_5E_GEOM_FIGURES) {
    const id = makeCol5Id('math', mathCounter);
    const options = rotateOptions(
      [item.correct, item.wrong[0], item.wrong[1], item.wrong[2]],
      mathCounter
    );
    bank.push({
      id,
      level: '5EME',
      category: 'brevet_maths',
      type: 'geometry_identification',
      competenceCode: item.competenceCode,
      prompt: item.prompt,
      textToSpeak: item.prompt,
      options,
      correctAnswer: item.correct,
      geometryPayload: item.geometryPayload,
      ruleTitle: item.ruleTitle,
      explanation: item.explanation,
      foxTip: item.foxTip,
    });
    mathCounter++;
  }

  for (const [competenceCode, prompt, correct, w1, w2, w3, ruleTitle, explanation, foxTip] of MATHS_5E_GEOM_QCM) {
    const id = makeCol5Id('math', mathCounter);
    const options = rotateOptions([correct, w1, w2, w3], mathCounter);
    bank.push({
      id,
      level: '5EME',
      category: 'brevet_maths',
      type: 'multiple_choice',
      competenceCode,
      prompt,
      textToSpeak: prompt,
      options,
      correctAnswer: correct,
      ruleTitle,
      explanation,
      foxTip,
    });
    mathCounter++;
  }

  // Helper générique pour les lots QCM à code de compétence unique
  const pushUniformSubjectQcm = (
    prefix: string,
    category: QuestionCategory,
    competenceCode: string,
    batch: Raw5emeQcm[],
    startNum = 1
  ): number => {
    let counter = startNum;
    for (const [prompt, correct, w1, w2, w3, ruleTitle, explanation, foxTip] of batch) {
      const id = makeCol5Id(prefix, counter);
      const options = rotateOptions([correct, w1, w2, w3], counter);
      bank.push({
        id,
        level: '5EME',
        category,
        type: 'multiple_choice',
        competenceCode,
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
    return counter;
  };

  // --------------------------------------------------------------------------
  // 2. FRANÇAIS (46 : col5_fr_001 -> col5_fr_046)
  // --------------------------------------------------------------------------
  pushUniformSubjectQcm('fr', 'brevet_francais', 'C4-5E-FR-LANG', FRANCAIS_5E_QCM, 1);

  // --------------------------------------------------------------------------
  // 3. HISTOIRE-GÉO-EMC (46 : col5_hge_001 -> col5_hge_046)
  // --------------------------------------------------------------------------
  let hgeCounter = pushUniformSubjectQcm(
    'hge',
    'brevet_histoire_geo_emc',
    'C4-5E-HG-MOD',
    HGE_5E_QCM,
    1
  );

  for (const tl of HGE_5E_TIMELINES) {
    bank.push({
      id: makeCol5Id('hge', hgeCounter),
      level: '5EME',
      category: 'brevet_histoire_geo_emc',
      type: 'interactive_timeline',
      competenceCode: 'C4-5E-HG-MOD',
      prompt: tl.prompt,
      textToSpeak: tl.textToSpeak,
      timelinePayload: tl.timelinePayload,
      correctAnswer: tl.correctAnswer,
      ruleTitle: tl.ruleTitle,
      explanation: tl.explanation,
      foxTip: tl.foxTip,
      ...(tl.postAnswerMnemonic ? { postAnswerMnemonic: tl.postAnswerMnemonic } : {}),
    });
    hgeCounter++;
  }

  for (const mp of HGE_5E_MAPS) {
    bank.push({
      id: makeCol5Id('hge', hgeCounter),
      level: '5EME',
      category: 'brevet_histoire_geo_emc',
      type: 'europe_map',
      competenceCode: 'C4-5E-HG-MOD',
      prompt: mp.prompt,
      textToSpeak: mp.textToSpeak,
      europeMapPayload: mp.europeMapPayload,
      correctAnswer: mp.correctAnswer,
      ruleTitle: mp.ruleTitle,
      explanation: mp.explanation,
      foxTip: mp.foxTip,
    });
    hgeCounter++;
  }

  // --------------------------------------------------------------------------
  // 4. SCIENCES — PC, SVT, TECHNO (46 : col5_sci_001 -> col5_sci_046)
  // --------------------------------------------------------------------------
  pushUniformSubjectQcm('sci', 'brevet_sciences', 'C4-5E-SC-EXP', SCIENCES_5E_QCM, 1);

  // --------------------------------------------------------------------------
  // 5. ANGLAIS LV1 (46 : col5_ang_001 -> col5_ang_046)
  // --------------------------------------------------------------------------
  let angCounter = pushUniformSubjectQcm(
    'ang',
    'brevet_anglais',
    'C4-5E-LV-ANG',
    ANGLAIS_5E_QCM,
    1
  );

  for (const [prompt, shuffledWords, orderedWords, ruleTitle, explanation, foxTip] of ANGLAIS_5E_REORDER) {
    bank.push({
      id: makeCol5Id('ang', angCounter),
      level: '5EME',
      category: 'brevet_anglais',
      type: 'reorder_sentence',
      competenceCode: 'C4-5E-LV-ANG',
      prompt,
      textToSpeak: prompt,
      options: shuffledWords,
      correctAnswer: orderedWords,
      ruleTitle,
      explanation,
      foxTip,
    });
    angCounter++;
  }

  // --------------------------------------------------------------------------
  // 6. ESPAGNOL LV2 (46 : col5_esp_001 -> col5_esp_046)
  // --------------------------------------------------------------------------
  let espCounter = pushUniformSubjectQcm(
    'esp',
    'brevet_espagnol',
    'C4-5E-LV-ESP',
    ESPAGNOL_5E_QCM,
    1
  );

  for (const [prompt, shuffledWords, orderedWords, ruleTitle, explanation, foxTip] of ESPAGNOL_5E_REORDER) {
    bank.push({
      id: makeCol5Id('esp', espCounter),
      level: '5EME',
      category: 'brevet_espagnol',
      type: 'reorder_sentence',
      competenceCode: 'C4-5E-LV-ESP',
      prompt,
      textToSpeak: prompt,
      options: shuffledWords,
      correctAnswer: orderedWords,
      ruleTitle,
      explanation,
      foxTip,
    });
    espCounter++;
  }

  return bank;
}

const COL5_NOTION_ID_BY_QUESTION_ID: Record<string, string> = {
  col5_ang_001: 'c4_5e_en_preterit',
  col5_ang_002: 'c4_5e_en_preterit',
  col5_ang_003: 'c4_5e_en_preterit',
  col5_ang_004: 'c4_5e_en_preterit',
  col5_ang_005: 'c4_5e_en_preterit',
  col5_ang_006: 'c4_5e_en_preterit',
  col5_ang_007: 'c4_5e_en_preterit',
  col5_ang_008: 'c4_5e_en_preterit',
  col5_ang_009: 'c4_5e_en_preterit',
  col5_ang_010: 'c4_5e_en_preterit',
  col5_ang_011: 'c4_5e_en_preterit',
  col5_ang_012: 'c4_5e_en_preterit',
  col5_ang_013: 'c4_5e_en_preterit',
  col5_ang_014: 'c4_5e_en_preterit',
  col5_ang_015: 'c4_5e_en_comparatifs_temps',
  col5_ang_016: 'c4_5e_en_comparatifs_temps',
  col5_ang_017: 'c4_5e_en_comparatifs_temps',
  col5_ang_018: 'c4_5e_en_comparatifs_temps',
  col5_ang_019: 'c4_5e_en_comparatifs_temps',
  col5_ang_020: 'c4_5e_en_modaux_quantifieurs',
  col5_ang_021: 'c4_5e_en_modaux_quantifieurs',
  col5_ang_022: 'c4_5e_en_modaux_quantifieurs',
  col5_ang_023: 'c4_5e_en_modaux_quantifieurs',
  col5_ang_024: 'c4_5e_en_comparatifs_temps',
  col5_ang_025: 'c4_5e_en_comparatifs_temps',
  col5_ang_026: 'c4_5e_en_comparatifs_temps',
  col5_ang_027: 'c4_5e_en_modaux_quantifieurs',
  col5_ang_028: 'c4_5e_en_comparatifs_temps',
  col5_ang_029: 'c4_5e_en_lexique_culture',
  col5_ang_030: 'c4_5e_en_lexique_culture',
  col5_ang_031: 'c4_5e_en_lexique_culture',
  col5_ang_032: 'c4_5e_en_lexique_culture',
  col5_ang_033: 'c4_5e_en_lexique_culture',
  col5_ang_034: 'c4_5e_en_lexique_culture',
  col5_ang_035: 'c4_5e_en_lexique_culture',
  col5_ang_036: 'c4_5e_en_lexique_culture',
  col5_ang_037: 'c4_5e_en_lexique_culture',
  col5_ang_038: 'c4_5e_en_lexique_culture',
  col5_ang_039: 'c4_5e_en_lexique_culture',
  col5_ang_040: 'c4_5e_en_lexique_culture',
  col5_ang_041: 'c4_5e_en_lexique_culture',
  col5_ang_042: 'c4_5e_en_lexique_culture',
  col5_ang_043: 'c4_5e_en_preterit',
  col5_ang_044: 'c4_5e_en_preterit',
  col5_ang_045: 'c4_5e_en_comparatifs_temps',
  col5_ang_046: 'c4_5e_en_comparatifs_temps',
  col5_esp_001: 'c4_5e_es_ser_estar_hay',
  col5_esp_002: 'c4_5e_es_ser_estar_hay',
  col5_esp_003: 'c4_5e_es_ser_estar_hay',
  col5_esp_004: 'c4_5e_es_ser_estar_hay',
  col5_esp_005: 'c4_5e_es_ser_estar_hay',
  col5_esp_006: 'c4_5e_es_present_regulier',
  col5_esp_007: 'c4_5e_es_present_regulier',
  col5_esp_008: 'c4_5e_es_present_regulier',
  col5_esp_009: 'c4_5e_es_present_regulier',
  col5_esp_010: 'c4_5e_es_present_regulier',
  col5_esp_011: 'c4_5e_es_present_regulier',
  col5_esp_012: 'c4_5e_es_present_regulier',
  col5_esp_013: 'c4_5e_es_present_regulier',
  col5_esp_014: 'c4_5e_es_ser_estar_hay',
  col5_esp_015: 'c4_5e_es_ser_estar_hay',
  col5_esp_016: 'c4_5e_es_ser_estar_hay',
  col5_esp_017: 'c4_5e_es_diphtongues_gustar',
  col5_esp_018: 'c4_5e_es_diphtongues_gustar',
  col5_esp_019: 'c4_5e_es_diphtongues_gustar',
  col5_esp_020: 'c4_5e_es_diphtongues_gustar',
  col5_esp_021: 'c4_5e_es_diphtongues_gustar',
  col5_esp_022: 'c4_5e_es_diphtongues_gustar',
  col5_esp_023: 'c4_5e_es_diphtongues_gustar',
  col5_esp_024: 'c4_5e_es_quotidien_heure',
  col5_esp_025: 'c4_5e_es_quotidien_heure',
  col5_esp_026: 'c4_5e_es_quotidien_heure',
  col5_esp_027: 'c4_5e_es_quotidien_heure',
  col5_esp_028: 'c4_5e_es_quotidien_heure',
  col5_esp_029: 'c4_5e_es_quotidien_heure',
  col5_esp_030: 'c4_5e_es_ser_estar_hay',
  col5_esp_031: 'c4_5e_es_culture_hispanique',
  col5_esp_032: 'c4_5e_es_culture_hispanique',
  col5_esp_033: 'c4_5e_es_culture_hispanique',
  col5_esp_034: 'c4_5e_es_culture_hispanique',
  col5_esp_035: 'c4_5e_es_culture_hispanique',
  col5_esp_036: 'c4_5e_es_culture_hispanique',
  col5_esp_037: 'c4_5e_es_culture_hispanique',
  col5_esp_038: 'c4_5e_es_culture_hispanique',
  col5_esp_039: 'c4_5e_es_culture_hispanique',
  col5_esp_040: 'c4_5e_es_culture_hispanique',
  col5_esp_041: 'c4_5e_es_present_regulier',
  col5_esp_042: 'c4_5e_es_quotidien_heure',
  col5_esp_043: 'c4_5e_es_ser_estar_hay',
  col5_esp_044: 'c4_5e_es_diphtongues_gustar',
  col5_esp_045: 'c4_5e_es_ser_estar_hay',
  col5_esp_046: 'c4_5e_es_diphtongues_gustar',
  col5_fr_001: 'c4_5e_fr_grammaire_adj',
  col5_fr_002: 'c4_5e_fr_grammaire_adj',
  col5_fr_003: 'c4_5e_fr_grammaire_adj',
  col5_fr_004: 'c4_5e_fr_grammaire_adj',
  col5_fr_005: 'c4_5e_fr_grammaire_adj',
  col5_fr_006: 'c4_5e_fr_grammaire_adj',
  col5_fr_007: 'c4_5e_fr_grammaire_adj',
  col5_fr_008: 'c4_5e_fr_grammaire_adj',
  col5_fr_009: 'c4_5e_fr_grammaire_adj',
  col5_fr_010: 'c4_5e_fr_grammaire_adj',
  col5_fr_011: 'c4_5e_fr_propositions_lexique',
  col5_fr_012: 'c4_5e_fr_grammaire_adj',
  col5_fr_013: 'c4_5e_fr_temps_voix',
  col5_fr_014: 'c4_5e_fr_temps_voix',
  col5_fr_015: 'c4_5e_fr_temps_voix',
  col5_fr_016: 'c4_5e_fr_temps_voix',
  col5_fr_017: 'c4_5e_fr_temps_voix',
  col5_fr_018: 'c4_5e_fr_temps_voix',
  col5_fr_019: 'c4_5e_fr_temps_voix',
  col5_fr_020: 'c4_5e_fr_temps_voix',
  col5_fr_021: 'c4_5e_fr_temps_voix',
  col5_fr_022: 'c4_5e_fr_temps_voix',
  col5_fr_023: 'c4_5e_fr_temps_voix',
  col5_fr_024: 'c4_5e_fr_temps_voix',
  col5_fr_025: 'c4_5e_fr_grammaire_adj',
  col5_fr_026: 'c4_5e_fr_grammaire_adj',
  col5_fr_027: 'c4_5e_fr_grammaire_adj',
  col5_fr_028: 'c4_5e_fr_grammaire_adj',
  col5_fr_029: 'c4_5e_fr_propositions_lexique',
  col5_fr_030: 'c4_5e_fr_propositions_lexique',
  col5_fr_031: 'c4_5e_fr_propositions_lexique',
  col5_fr_032: 'c4_5e_fr_propositions_lexique',
  col5_fr_033: 'c4_5e_fr_propositions_lexique',
  col5_fr_034: 'c4_5e_fr_propositions_lexique',
  col5_fr_035: 'c4_5e_fr_propositions_lexique',
  col5_fr_036: 'c4_5e_fr_litterature',
  col5_fr_037: 'c4_5e_fr_litterature',
  col5_fr_038: 'c4_5e_fr_litterature',
  col5_fr_039: 'c4_5e_fr_litterature',
  col5_fr_040: 'c4_5e_fr_litterature',
  col5_fr_041: 'c4_5e_fr_litterature',
  col5_fr_042: 'c4_5e_fr_litterature',
  col5_fr_043: 'c4_5e_fr_litterature',
  col5_fr_044: 'c4_5e_fr_litterature',
  col5_fr_045: 'c4_5e_fr_litterature',
  col5_fr_046: 'c4_5e_fr_litterature',
  col5_hge_001: 'c4_5e_hist_moyen_age',
  col5_hge_002: 'c4_5e_hist_moyen_age',
  col5_hge_003: 'c4_5e_hist_moyen_age',
  col5_hge_004: 'c4_5e_hist_moyen_age',
  col5_hge_005: 'c4_5e_hist_moyen_age',
  col5_hge_006: 'c4_5e_hist_moyen_age',
  col5_hge_007: 'c4_5e_hist_moyen_age',
  col5_hge_008: 'c4_5e_hist_moyen_age',
  col5_hge_009: 'c4_5e_hist_moyen_age',
  col5_hge_010: 'c4_5e_hist_moyen_age',
  col5_hge_011: 'c4_5e_hist_moyen_age',
  col5_hge_012: 'c4_5e_hist_moyen_age',
  col5_hge_013: 'c4_5e_hist_renaissance',
  col5_hge_014: 'c4_5e_hist_renaissance',
  col5_hge_015: 'c4_5e_hist_renaissance',
  col5_hge_016: 'c4_5e_hist_renaissance',
  col5_hge_017: 'c4_5e_hist_renaissance',
  col5_hge_018: 'c4_5e_hist_renaissance',
  col5_hge_019: 'c4_5e_hist_renaissance',
  col5_hge_020: 'c4_5e_geo_ressources',
  col5_hge_021: 'c4_5e_geo_ressources',
  col5_hge_022: 'c4_5e_geo_ressources',
  col5_hge_023: 'c4_5e_geo_ressources',
  col5_hge_024: 'c4_5e_geo_ressources',
  col5_hge_025: 'c4_5e_geo_ressources',
  col5_hge_026: 'c4_5e_geo_ressources',
  col5_hge_027: 'c4_5e_geo_ressources',
  col5_hge_028: 'c4_5e_geo_ressources',
  col5_hge_029: 'c4_5e_geo_ressources',
  col5_hge_030: 'c4_5e_geo_ressources',
  col5_hge_031: 'c4_5e_geo_ressources',
  col5_hge_032: 'c4_5e_geo_ressources',
  col5_hge_033: 'c4_5e_geo_ressources',
  col5_hge_034: 'c4_5e_emc_egalite',
  col5_hge_035: 'c4_5e_emc_egalite',
  col5_hge_036: 'c4_5e_emc_egalite',
  col5_hge_037: 'c4_5e_emc_egalite',
  col5_hge_038: 'c4_5e_emc_egalite',
  col5_hge_039: 'c4_5e_emc_egalite',
  col5_hge_040: 'c4_5e_emc_egalite',
  col5_hge_041: 'c4_5e_emc_egalite',
  col5_hge_042: 'c4_5e_hist_moyen_age',
  col5_hge_043: 'c4_5e_hist_moyen_age',
  col5_hge_044: 'c4_5e_hist_renaissance',
  col5_hge_045: 'c4_5e_hist_renaissance',
  col5_hge_046: 'c4_5e_geo_ressources',
  col5_math_001: 'c4_5e_ma_priorites_relatifs',
  col5_math_002: 'c4_5e_ma_priorites_relatifs',
  col5_math_003: 'c4_5e_ma_priorites_relatifs',
  col5_math_004: 'c4_5e_ma_fractions_divisibilite',
  col5_math_005: 'c4_5e_ma_fractions_divisibilite',
  col5_math_006: 'c4_5e_ma_fractions_divisibilite',
  col5_math_007: 'c4_5e_ma_fractions_divisibilite',
  col5_math_008: 'c4_5e_ma_priorites_relatifs',
  col5_math_009: 'c4_5e_ma_priorites_relatifs',
  col5_math_010: 'c4_5e_ma_priorites_relatifs',
  col5_math_011: 'c4_5e_ma_priorites_relatifs',
  col5_math_012: 'c4_5e_ma_priorites_relatifs',
  col5_math_013: 'c4_5e_ma_fractions_divisibilite',
  col5_math_014: 'c4_5e_ma_fractions_divisibilite',
  col5_math_015: 'c4_5e_ma_fractions_divisibilite',
  col5_math_016: 'c4_5e_ma_fractions_divisibilite',
  col5_math_017: 'c4_5e_ma_calcul_litteral',
  col5_math_018: 'c4_5e_ma_calcul_litteral',
  col5_math_019: 'c4_5e_ma_calcul_litteral',
  col5_math_020: 'c4_5e_ma_calcul_litteral',
  col5_math_021: 'c4_5e_ma_calcul_litteral',
  col5_math_022: 'c4_5e_ma_calcul_litteral',
  col5_math_023: 'c4_5e_ma_proportionnalite_probas',
  col5_math_024: 'c4_5e_ma_proportionnalite_probas',
  col5_math_025: 'c4_5e_ma_proportionnalite_probas',
  col5_math_026: 'c4_5e_ma_proportionnalite_probas',
  col5_math_027: 'c4_5e_ma_proportionnalite_probas',
  col5_math_028: 'c4_5e_ma_proportionnalite_probas',
  col5_math_029: 'c4_5e_ma_proportionnalite_probas',
  col5_math_030: 'c4_5e_ma_proportionnalite_probas',
  col5_math_031: 'c4_5e_ma_proportionnalite_probas',
  col5_math_032: 'c4_5e_ma_symetrie_triangles',
  col5_math_033: 'c4_5e_ma_symetrie_triangles',
  col5_math_034: 'c4_5e_ma_symetrie_triangles',
  col5_math_035: 'c4_5e_ma_parallelogrammes_solides',
  col5_math_036: 'c4_5e_ma_symetrie_triangles',
  col5_math_037: 'c4_5e_ma_symetrie_triangles',
  col5_math_038: 'c4_5e_ma_parallelogrammes_solides',
  col5_math_039: 'c4_5e_ma_parallelogrammes_solides',
  col5_math_040: 'c4_5e_ma_symetrie_triangles',
  col5_math_041: 'c4_5e_ma_symetrie_triangles',
  col5_math_042: 'c4_5e_ma_symetrie_triangles',
  col5_math_043: 'c4_5e_ma_symetrie_triangles',
  col5_math_044: 'c4_5e_ma_parallelogrammes_solides',
  col5_math_045: 'c4_5e_ma_parallelogrammes_solides',
  col5_math_046: 'c4_5e_ma_parallelogrammes_solides',
  col5_sci_001: 'c4_5e_sc_pc_matiere',
  col5_sci_002: 'c4_5e_sc_pc_matiere',
  col5_sci_003: 'c4_5e_sc_pc_matiere',
  col5_sci_004: 'c4_5e_sc_pc_matiere',
  col5_sci_005: 'c4_5e_sc_pc_matiere',
  col5_sci_006: 'c4_5e_sc_pc_matiere',
  col5_sci_007: 'c4_5e_sc_pc_matiere',
  col5_sci_008: 'c4_5e_sc_pc_matiere',
  col5_sci_009: 'c4_5e_sc_pc_matiere',
  col5_sci_010: 'c4_5e_sc_pc_electricite',
  col5_sci_011: 'c4_5e_sc_pc_electricite',
  col5_sci_012: 'c4_5e_sc_pc_electricite',
  col5_sci_013: 'c4_5e_sc_pc_electricite',
  col5_sci_014: 'c4_5e_sc_pc_electricite',
  col5_sci_015: 'c4_5e_sc_pc_electricite',
  col5_sci_016: 'c4_5e_sc_pc_electricite',
  col5_sci_017: 'c4_5e_sc_pc_electricite',
  col5_sci_018: 'c4_5e_sc_pc_electricite',
  col5_sci_019: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_020: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_021: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_022: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_023: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_024: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_025: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_026: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_027: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_028: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_029: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_030: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_031: 'c4_5e_sc_svt_meteo_climats',
  col5_sci_032: 'c4_5e_sc_svt_meteo_climats',
  col5_sci_033: 'c4_5e_sc_svt_meteo_climats',
  col5_sci_034: 'c4_5e_sc_svt_meteo_climats',
  col5_sci_035: 'c4_5e_sc_svt_meteo_climats',
  col5_sci_036: 'c4_5e_sc_svt_corps_nutrition',
  col5_sci_037: 'c4_5e_sc_techno',
  col5_sci_038: 'c4_5e_sc_techno',
  col5_sci_039: 'c4_5e_sc_techno',
  col5_sci_040: 'c4_5e_sc_techno',
  col5_sci_041: 'c4_5e_sc_techno',
  col5_sci_042: 'c4_5e_sc_techno',
  col5_sci_043: 'c4_5e_sc_techno',
  col5_sci_044: 'c4_5e_sc_techno',
  col5_sci_045: 'c4_5e_sc_techno',
  col5_sci_046: 'c4_5e_sc_techno',
};

const POST_ANSWER_MNEMONIC_BY_ID: Record<string, string> = {
  'col5_math_002': 'Calcul emboîté : progresser du centre vers l\'extérieur, ( ) puis [ ], avant d\'appliquer × ou ÷.',
  'col5_math_004': 'Divisibilité par 5 : unité 0 ou 5 • Par 3 : total des chiffres dans la table de 3.',
  'col5_math_006': 'Premiers à connaître : 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 • 1 est exclu, 2 seul pair.',
  'col5_math_007': 'Décomposition complète : chaque terme du produit doit être premier ; on divise successivement par 2, 3, 5, 7.',
  'col5_math_016': 'Haut > bas ⇒ quotient > 1 • Haut = bas ⇒ quotient = 1 • Haut < bas ⇒ quotient < 1.',
  'col5_math_017': 'Tarif variable (par unité) × x + forfait initial sans x = dépense globale (ax + b).',
  'col5_math_036': 'Parallélisme : repérer la lettre Z ou F sur la figure garantit l\'égalité exacte des ouvertures.',
  'col5_math_037': 'Réciproque : égalité d\'angles en F ou en Z ⇒ parallélisme assuré des deux droites.',
  'col5_math_042': 'Inégalité triangulaire : grand côté < petit1 + petit2 (égalité = alignement, supériorité = impossible).',
  'col5_math_044': 'Critère clé : même milieu pour [AC] et [BD] ⇔ parallélogramme (symétrie centrale en O).',
  'col5_math_046': 'Prisme droit et cylindre : V = B × h (unité cubique : cm² × cm = cm³).',
  'col5_fr_001': 'Enrichir le nom : mot qualifiant seul, préposition (de/à/en/sans) + nom, ou pronom (qui/que/dont) + verbe.',
  'col5_fr_004': 'Collé au nom = lié • Isolé par ponctuation, déplaçable et supprimable = apposition (épithète détachée).',
  'col5_fr_005': 'Degrés : « ... que » met deux éléments en balance • Article défini « le/la/les » isole le sommet d\'un ensemble.',
  'col5_fr_008': 'Remplace le verbe par « était » : si la phrase garde son sens, la qualité qui suit est attribut.',
  'col5_fr_009': 'Mot placé avant l\'action, jamais de -s final : équivaut à « à eux », donc complément indirect.',
  'col5_fr_012': 'Forme courte (ce/cet/cette/ces) accompagne un mot • Forme longue (celui/celle/ceux/celles) se suffit à elle-même.',
  'col5_fr_019': 'Chronologie : événement déjà achevé auparavant → temps composé en deux mots (avait/était + P.P.).',
  'col5_fr_020': 'Recette : prends la base du futur (avec double R pour pouvoir/voir/courir) + finale d\'imparfait.',
  'col5_fr_028': 'Regarde le mot suivant : action → jamais de -s ; objet unique → sans -s ; plusieurs objets → -s final.',
  'col5_fr_032': 'Hyperbole (grec hyper = au-delà) : amplification extrême et volontaire, à l\'opposé de la litote.',
  'col5_fr_039': 'Roncevaux : prouesse orgueilleuse de Roland (refus de l\'olifant) face à la prudence d\'Olivier.',
  'col5_fr_046': '4 ressorts comiques : Gestes (bâton), Mots (refrain/jeux), Situation (piège), Caractère (défaut moral).',
  'col5_hge_001': 'Trio impérial d\'Orient (527-565) : siège sur le Bosphore, souverain législateur et coupole monumentale.',
  'col5_hge_013': '3 jalons océaniques : 1492 Cap à l\'Ouest (Caraïbes) • 1498 Cap de Bonne-Espérance • 1519-1522 circumnavigation.',
  'col5_hge_021': 'Sigle SER (noté de 0 à 1) : longévité médicale + années d\'école + niveau de richesse individuel.',
  'col5_hge_026': 'Fossiles (charbon, pétrole, gaz) = finies + CO₂ • Renouvelables (soleil, vent, eau) = inépuisables + décarbonées.',
  'col5_hge_046': 'Europe du Nord-Ouest : NL (digues/polders), DE (puissance démographique), DK (vent), NO (barrages).',
  'col5_sci_001': 'Température qui monte = glaçon qui fond (fusion) • Température qui baisse = gel (solidification) • ≠ mélange.',
  'col5_sci_004': 'Graphique plat (stagnation thermique) = substance unique • Courbe qui grimpe sans arrêt = plusieurs espèces.',
  'col5_sci_005': 'Changement d\'état : masse identique (mêmes particules), mais volume modifié (la glace se dilate).',
  'col5_sci_008': 'Décantation = gravité (repos) • Filtration = tamis papier → filtrat clair (pas forcément pur).',
  'col5_sci_027': 'Alvéoles = zone d\'échange air/sang : O₂ entre dans les vaisseaux, CO₂ sort vers les voies aériennes.',
  'col5_sci_030': 'Deux filtres complémentaires : appareil respiratoire pour le gaz carbonique • organes rénaux pour l\'excrétion liquide.',
  'col5_sci_039': 'IP (Internet Protocol) = identifiant numérique unique (ex. 192.168.1.24) pour router les paquets.',
  'col5_sci_040': '3 supports : cuivre = électricité • Wi-Fi = radio • fibre optique = lumière (très haut débit, longue portée).',
  'col5_ang_001': 'Passé de BE : forme courte WAS (singulier) • forme longue WERE (avec YOU ou plusieurs personnes).',
  'col5_ang_006': 'Famille en -OUGHT : buy → bought (≠ bring → brought, qui garde le R de bring).',
  'col5_ang_007': 'EAT → ATE : anagramme exacte des trois lettres, homophone de 8 (eight).',
  'col5_ang_016': 'Règle CVC (1 syllabe) : on double la dernière lettre + -er (big → bigger, hot → hotter).',
  'col5_ang_017': 'Mot long (≥ 2 temps de voix hors -y) : ajouter MORE devant + THAN derrière, zéro suffixe -er.',
  'col5_ang_027': 'Recommandation amicale : SHOULD / SHOULDN\'T + verbe nu (jamais de « to » juste après).',
  'col5_ang_035': 'UK = 4 capitales : Londres (Angleterre), Édimbourg (Écosse), Cardiff (Galles), Belfast (Irlande du Nord).',
  'col5_ang_040': 'Deux rives de l\'Atlantique : britannique = Underground / Tube (cylindre) • américain = Subway.',
  'col5_ang_042': 'SHOP = magasin → BOOKSHOP = payer des ouvrages • LIBRARY = lieu de prêt gratuit (CDI).',
  'col5_ang_043': 'Formule WH- + DID + Sujet + BV : le passé est porté par DID, le verbe reste nu.',
  'col5_ang_045': 'Fréquence (always, often, never) : après BE, avant tout autre verbe ; puis MORE + adj. long + THAN.',
  'col5_esp_019': 'Présent de IR : toutes les formes débutent par V (voy → van), suivies de « a » (contraction a + el = al).',
  'col5_esp_021': 'Diphtongue en « chaussure » (o → ue) : 1-2-3 sing. + 3 plur. changent ; nosotros/vosotros gardent le o.',
  'col5_esp_022': 'Opposition clé : JUGAR a (activité ludique ou ballon, u → ue) ≠ TOCAR (pratique musicale).',
  'col5_esp_024': 'Seul 1 h reste accordé à l\'unité (Es la una) ; dès 2 h, tout passe au nombre multiple (Son las...).',
  'col5_esp_026': 'Frontière orthographique à 30 : bloc soudé avant (veinticinco) • liaison par « y » au-delà (treinta y cinco).',
  'col5_esp_030': 'Interrogatifs espagnols = toujours accentués : ¿Dónde? (lieu), ¿Cuándo? (temps), ¿Quién? (personne).',
  'col5_esp_031': 'Siège du pouvoir au cœur du pays : Madrid (≠ Barcelone ni Lisbonne) • Couronne + Parlement élu.',
  'col5_esp_033': 'Triangle méridional : trois cités phares (Séville, Cordoue, Grenade) berceau du patrimoine arabo-andalou.',
  'col5_esp_034': 'Port catalan célèbre pour ses mosaïques colorées et les flèches uniques imaginées par l\'architecte Gaudí.',
  'col5_esp_037': 'Horaires espagnols décalés de ~2 h : comida vers 14 h-15 h • cena vers 21 h-22 h.',
};
export const COLLEGE_5EME_QUESTIONS: Question[] = buildCollege5emeQuestions().map((q) => ({
  ...q,
  notionId: COL5_NOTION_ID_BY_QUESTION_ID[q.id],
  ...(POST_ANSWER_MNEMONIC_BY_ID[q.id] ? { postAnswerMnemonic: POST_ANSWER_MNEMONIC_BY_ID[q.id] } : {}),
}));
