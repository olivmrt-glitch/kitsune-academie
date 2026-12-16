import { Question, TimelinePeriod } from '../../types';

// ==========================================
// FRISES CHRONOLOGIQUES SPÉCIALES BREVET (3ÈME / DNB)
// ==========================================

export const DNB_PERIODS_1914_1919: TimelinePeriod[] = [
  { id: 'p_1914', name: 'Guerre de mouvement', startYear: 1914, endYear: 1914, color: '#B91C1C' },
  { id: 'p_1915_1916', name: 'Tranchées & Génocide', startYear: 1915, endYear: 1916, color: '#D97706' },
  { id: 'p_1917', name: 'Tournants de 1917', startYear: 1917, endYear: 1917, color: '#7C3AED' },
  { id: 'p_1918', name: 'Offensives & Armistice', startYear: 1918, endYear: 1918, color: '#2563EB' },
  { id: 'p_1919', name: 'Traités de paix', startYear: 1919, endYear: 1920, color: '#059669' },
];

export const DNB_PERIODS_1919_1945: TimelinePeriod[] = [
  { id: 'p_1920s', name: 'Après-guerre & URSS', startYear: 1919, endYear: 1928, color: '#6366F1' },
  { id: 'p_1929_1935', name: 'Crise & Nazisme', startYear: 1929, endYear: 1935, color: '#B45309' },
  { id: 'p_1936_1938', name: 'Front populaire', startYear: 1936, endYear: 1938, color: '#E11D48' },
  { id: 'p_1939_1941', name: 'Avancées de l\'Axe', startYear: 1939, endYear: 1941, color: '#374151' },
  { id: 'p_1942_1945', name: 'Tournant & Victoire', startYear: 1942, endYear: 1945, color: '#0D9488' },
];

export const DNB_PERIODS_GUERRE_FROIDE: TimelinePeriod[] = [
  { id: 'gf_rupture', name: 'Rupture bipolaire', startYear: 1947, endYear: 1949, color: '#DC2626' },
  { id: 'gf_crises', name: 'Coexistence & Crises', startYear: 1953, endYear: 1962, color: '#EA580C' },
  { id: 'gf_detente', name: 'La Détente', startYear: 1963, endYear: 1975, color: '#2563EB' },
  { id: 'gf_fraiche', name: 'Guerre fraîche', startYear: 1979, endYear: 1985, color: '#7C3AED' },
  { id: 'gf_fin', name: 'Fin du bloc de l\'Est', startYear: 1989, endYear: 1991, color: '#16A34A' },
];

export const DNB_PERIODS_EUROPE: TimelinePeriod[] = [
  { id: 'eu_six', name: 'Europe des Six', startYear: 1951, endYear: 1957, color: '#1D4ED8' },
  { id: 'eu_elarg_ouest', name: 'Europe à 9 puis 12', startYear: 1973, endYear: 1986, color: '#0284C7' },
  { id: 'eu_maastricht', name: 'Naissance de l\'UE', startYear: 1992, endYear: 1995, color: '#7E22CE' },
  { id: 'eu_euro', name: 'Monnaie unique', startYear: 1999, endYear: 2002, color: '#D97706' },
  { id: 'eu_est', name: 'Élargissement à l\'Est', startYear: 2004, endYear: 2013, color: '#059669' },
];

export const DNB_PERIODS_FRANCE_1944: TimelinePeriod[] = [
  { id: 'fr_gprf', name: 'GPRF & Libération', startYear: 1944, endYear: 1946, color: '#DC2626' },
  { id: 'fr_4rep', name: 'IVe République', startYear: 1946, endYear: 1958, color: '#D97706' },
  { id: 'fr_gaulle', name: 'Années de Gaulle', startYear: 1958, endYear: 1969, color: '#1D4ED8' },
  { id: 'fr_70s', name: 'Réformes sociétales', startYear: 1970, endYear: 1980, color: '#7C3AED' },
  { id: 'fr_81_2002', name: 'Alternances & Parité', startYear: 1981, endYear: 2002, color: '#059669' },
];

export const DNB_PERIODS_CITOYENNETE: TimelinePeriod[] = [
  { id: 'cit_rev', name: 'Droits & Suffrage masc.', startYear: 1789, endYear: 1848, color: '#B91C1C' },
  { id: 'cit_3rep', name: 'École & Laïcité', startYear: 1881, endYear: 1905, color: '#D97706' },
  { id: 'cit_lib', name: 'Citoyennes & Sécu', startYear: 1944, endYear: 1946, color: '#2563EB' },
  { id: 'cit_5rep', name: 'Ve Rép. & Majorité 18 ans', startYear: 1958, endYear: 1975, color: '#7C3AED' },
  { id: 'cit_mod', name: 'UE, Parité & Quinquennat', startYear: 1992, endYear: 2002, color: '#059669' },
];

export const BREVET_HISTOIRE_GEO_EMC_QUESTIONS: Question[] = [
  // ============================================================================
  // PARTIE 1 : HISTOIRE — THÈME 1 : L'EUROPE, UN THÉÂTRE MAJEUR DES GUERRES TOTALES (1914-1945)
  // ============================================================================
  {
    id: 'dnb_hge_001',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Pourquoi qualifie-t-on la Première Guerre mondiale (1914-1918) de « guerre totale » ?',
    textToSpeak: 'Pourquoi qualifie-t-on la Première Guerre mondiale de guerre totale ?',
    options: [
      'Parce qu\'elle mobilise toutes les ressources humaines, économiques, financières et morales des États belligérants, au front comme à l\'arrière',
      'Parce que tous les pays de la planète sans aucune exception se sont déclarés la guerre en août 1914',
      'Parce qu\'elle n\'a utilisé que des armes nucléaires et des bombardements stratégiques sur les capitales',
      'Parce qu\'elle a opposé uniquement des armées de métier sans jamais impliquer les civils',
    ],
    correctAnswer:
      'Parce qu\'elle mobilise toutes les ressources humaines, économiques, financières et morales des États belligérants, au front comme à l\'arrière',
    ruleTitle: 'La notion de « guerre totale » (1914-1918)',
    explanation:
      'Une guerre totale engage l\'ensemble de la société : mobilisation de millions de soldats au front, reconversion des usines (femmes « munitionnettes »), emprunts nationaux, rationnement, censure et propagande à l\'arrière.',
    foxTip: 'Au Brevet, retiens les 4 dimensions de la guerre totale : militaire, économique, financière et culturelle (propagande/censure) !',
  },
  {
    id: 'dnb_hge_002',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle grande bataille de février à décembre 1916 incarne l\'extrême violence de la guerre de position (tranchées) entre Français et Allemands ?',
    textToSpeak: 'Quelle grande bataille de 1916 incarne l\'extrême violence de la guerre des tranchées entre Français et Allemands ?',
    options: [
      'La bataille de la Marne',
      'La bataille de Verdun',
      'La bataille de Stalingrad',
      'La bataille d\'Austerlitz',
    ],
    correctAnswer: 'La bataille de Verdun',
    ruleTitle: 'La bataille de Verdun (février - décembre 1916)',
    explanation:
      'Pendant dix mois, Français (« poilus » ravitaillés par la Voie sacrée) et Allemands s\'affrontent sous un déluge d\'artillerie, de gaz et de lance-flammes à Verdun, faisant plus de 700 000 victimes (dont environ 300 000 morts) sans modifier le front.',
    foxTip: 'Verdun = 1916 (février-décembre), symbole de l\'enfer des tranchées et de la guerre d\'usure.',
  },
  {
    id: 'dnb_hge_003',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quel crime de masse planifié est perpétré en 1915-1916 par le gouvernement Jeunes-Turcs de l\'Empire ottoman ?',
    textToSpeak: 'Quel crime de masse planifié est perpétré en 1915-1916 par le gouvernement de l\'Empire ottoman ?',
    options: [
      'La dékoulakisation des paysans russes',
      'La rafle du Vélodrome d\'Hiver',
      'Le génocide des Arméniens',
      'Les procès de Moscou',
    ],
    correctAnswer: 'Le génocide des Arméniens',
    ruleTitle: 'Le génocide des Arméniens (1915-1916)',
    explanation:
      'Accusant à tort la minorité chrétienne arménienne de complicité avec la Russie, le gouvernement ottoman ordonne dès avril 1915 l\'arrestation des élites puis la déportation et l\'extermination systématique d\'environ 1,2 à 1,5 million d\'Arméniens dans le désert syrien.',
    foxTip: 'Définition clé du Brevet : un génocide est l\'extermination intentionnelle, systématique et programmée d\'un peuple en raison de ses origines ou de sa religion.',
  },
  {
    id: 'dnb_hge_004',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle est la conséquence majeure de la révolution bolchevique d\'octobre 1917 menée par Lénine en Russie ?',
    textToSpeak: 'Quelle est la conséquence majeure de la révolution bolchevique d\'octobre 1917 menée par Lénine en Russie ?',
    options: [
      'L\'entrée immédiate de la Russie aux côtés de la Triple-Entente jusqu\'en 1919',
      'L\'instauration d\'un régime communiste et la sortie de la guerre par la paix de Brest-Litovsk (mars 1918)',
      'Le rétablissement du tsar Nicolas II sur le trône impérial à Saint-Pétersbourg',
      'L\'adhésion de la Russie au plan Marshall proposé par les États-Unis',
    ],
    correctAnswer:
      'L\'instauration d\'un régime communiste et la sortie de la guerre par la paix de Brest-Litovsk (mars 1918)',
    ruleTitle: 'Les révolutions russes de 1917',
    explanation:
      'Épuisée par la guerre et les pénuries, la Russie connaît deux révolutions en 1917 : en février (abdication du tsar Nicolas II) puis en octobre (coup d\'État des bolcheviks de Lénine), qui instaurent une dictature communiste et signent l\'armistice puis le traité de Brest-Litovsk avec l\'Allemagne.',
    foxTip: '1917 est l\'année des deux grands tournants : entrée en guerre des États-Unis (avril) et révolutions russes (février et octobre) !',
  },
  {
    id: 'dnb_hge_005',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle date marque la signature de l\'armistice à Rethondes mettant fin aux combats de la Première Guerre mondiale ?',
    textToSpeak: 'Quelle date marque la signature de l\'armistice mettant fin aux combats de la Première Guerre mondiale ?',
    options: [
      'Le 28 juin 1914',
      'Le 11 novembre 1918',
      'Le 28 juin 1919',
      'Le 8 mai 1945',
    ],
    correctAnswer: 'Le 11 novembre 1918',
    ruleTitle: 'L\'armistice du 11 novembre 1918 et le bilan de la Grande Guerre',
    explanation:
      'Le 11 novembre 1918, l\'Allemagne signe l\'armistice avec les Alliés dans la clairière de Rethondes. La Première Guerre mondiale laisse l\'Europe exsangue avec près de 10 millions de soldats tués et 6 millions d\'invalides (dont les « gueules cassées »).',
    foxTip: 'Ne confonds jamais l\'armistice (arrêt des combats : 11 novembre 1918) et le traité de paix (conditions de la paix : traité de Versailles, 28 juin 1919) !',
  },
  {
    id: 'dnb_hge_006',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Pourquoi les Allemands qualifient-ils le traité de Versailles (28 juin 1919) de « Diktat » ?',
    textToSpeak: 'Pourquoi les Allemands qualifient-ils le traité de Versailles de Diktat ?',
    options: [
      'Parce qu\'il leur est imposé sans négociation, les déclare responsables de la guerre, ampute leur territoire, limite leur armée et exige de lourdes réparations',
      'Parce qu\'il oblige tous les citoyens allemands à parler français et anglais dans les écoles',
      'Parce qu\'il divise Berlin en quatre zones d\'occupation avec la construction d\'un mur',
      'Parce qu\'il rattache l\'Autriche et les Sudètes à l\'Allemagne contre sa volonté',
    ],
    correctAnswer:
      'Parce qu\'il leur est imposé sans négociation, les déclare responsables de la guerre, ampute leur territoire, limite leur armée et exige de lourdes réparations',
    ruleTitle: 'Le traité de Versailles (28 juin 1919) et la SDN',
    explanation:
      'Par le traité de Versailles, l\'Allemagne rend l\'Alsace-Lorraine à la France, perd ses colonies et une partie de son territoire à l\'Est (corridor de Dantzig), voit son armée limitée à 100 000 hommes et doit payer d\'importantes réparations financières. La Société des Nations (SDN) est créée pour préserver la paix, mais reste fragile.',
    foxTip: 'Cette humiliation du « Diktat » de Versailles sera exploitée par les nationalistes et par Adolf Hitler pour arriver au pouvoir.',
  },
  {
    id: 'dnb_hge_007',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'interactive_timeline',
    prompt: 'Place ces 4 repères majeurs de la Première Guerre mondiale et de l\'immédiat après-guerre sur la bonne période de la frise :',
    textToSpeak: 'Place ces quatre repères majeurs de la Première Guerre mondiale sur la frise chronologique.',
    timelinePayload: {
      periods: DNB_PERIODS_1914_1919,
      events: [
        {
          id: 'ev_versailles',
          title: 'Signature du traité de Versailles et création de la SDN',
          periodId: 'p_1919',
          hint: 'Paix imposée à l\'Allemagne dans la galerie des Glaces',
        },
        {
          id: 'ev_verdun_arm',
          title: 'Bataille de Verdun et génocide des Arméniens',
          periodId: 'p_1915_1916',
          hint: 'Guerre d\'usure dans les tranchées et extermination dans l\'Empire ottoman',
        },
        {
          id: 'ev_marne',
          title: 'Attentat de Sarajevo, mobilisation générale et 1re bataille de la Marne',
          periodId: 'p_1914',
          hint: 'Été et automne du déclenchement du conflit',
        },
        {
          id: 'ev_rev_russe',
          title: 'Révolutions russes (Lénine) et entrée en guerre des États-Unis',
          periodId: 'p_1917',
          hint: 'Basculement géopolitique décisif avant la dernière année du conflit',
        },
      ],
    },
    correctAnswer: {
      ev_versailles: 'p_1919',
      ev_verdun_arm: 'p_1915_1916',
      ev_marne: 'p_1914',
      ev_rev_russe: 'p_1917',
    },
    ruleTitle: 'Repères chronologiques de la Grande Guerre (1914-1919)',
    explanation:
      'Août-septembre 1914 : déclenchement et guerre de mouvement (Marne). 1915-1916 : génocide des Arméniens (dès 1915) et bataille de Verdun (1916). 1917 : révolutions russes et entrée en guerre américaine. 28 juin 1919 : traité de Versailles.',
    foxTip: 'Mémorise la séquence clé du DNB : 1914 (éclatement) ➔ 1915 (génocide arménien) ➔ 1916 (Verdun/Somme) ➔ 1917 (Russie/USA) ➔ 1918 (Armistice) ➔ 1919 (Versailles) !',
  },
  {
    id: 'dnb_hge_008',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'reorder_sentence',
    prompt: 'Remets ces 4 événements de la période 1914-1919 dans l\'ordre chronologique (du plus ancien au plus récent) :',
    textToSpeak: 'Remets ces quatre événements de la période 1914-1919 dans l\'ordre chronologique.',
    options: [
      'Bataille de Verdun',
      'Armistice de Rethondes',
      'Début du génocide des Arméniens',
      'Révolution bolchevique d\'octobre',
    ],
    correctAnswer: [
      'Début du génocide des Arméniens',
      'Bataille de Verdun',
      'Révolution bolchevique d\'octobre',
      'Armistice de Rethondes',
    ],
    ruleTitle: 'Ordonner les repères de la Première Guerre mondiale',
    explanation:
      '1. Avril 1915 : début du génocide des Arméniens. 2. Février-décembre 1916 : bataille de Verdun. 3. Octobre 1917 : révolution bolchevique en Russie. 4. 11 novembre 1918 : armistice de Rethondes.',
    foxTip: 'Associe chaque événement à son année : 1915 ➔ 1916 ➔ 1917 ➔ 1918 !',
  },
  {
    id: 'dnb_hge_009',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Où éclate la grande crise économique mondiale d\'octobre 1929 et quelle est sa principale conséquence politique en Europe ?',
    textToSpeak: 'Où éclate la grande crise économique d\'octobre 1929 et quelle est sa conséquence politique en Europe ?',
    options: [
      'À Moscou ; elle provoque l\'effondrement immédiat du régime communiste soviétique',
      'À la bourse de Wall Street (New York) ; elle engendre un chômage de masse qui fragilise les démocraties et favorise la montée des extrêmes',
      'À Berlin ; elle reste strictement limitée à l\'Allemagne sans toucher la France ni le Royaume-Uni',
      'À Tokyo ; elle entraîne la création immédiate de l\'Organisation des Nations unies',
    ],
    correctAnswer:
      'À la bourse de Wall Street (New York) ; elle engendre un chômage de masse qui fragilise les démocraties et favorise la montée des extrêmes',
    ruleTitle: 'La crise économique des années 1930',
    explanation:
      'Le krach boursier du « Jeudi noir » (24 octobre 1929) à New York provoque des faillites bancaires et industrielles qui se propagent à l\'Europe (retrait des capitaux américains). En Allemagne, les 6 millions de chômeurs en 1932 accélèrent l\'arrivée d\'Hitler au pouvoir.',
    foxTip: 'Crise économique de 1929 ➔ chômage et misère sociale ➔ crise politique des démocraties dans les années 1930.',
  },
  {
    id: 'dnb_hge_010',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'En URSS à partir de 1929, quelles mesures économiques Joseph Staline impose-t-il lors du « Grand Tournant » ?',
    textToSpeak: 'En URSS à partir de 1929, quelles mesures économiques Joseph Staline impose-t-il ?',
    options: [
      'La privatisation des usines et le libre-échange avec les États-Unis',
      'La collectivisation forcée des terres agricoles (kolkhozes) et la planification industrielle (plans quinquennaux)',
      'Le retour des terres aux grands propriétaires nobles et au clergé orthodoxe',
      'La suppression de l\'industrie lourde au profit du tourisme balnéaire',
    ],
    correctAnswer:
      'La collectivisation forcée des terres agricoles (kolkhozes) et la planification industrielle (plans quinquennaux)',
    ruleTitle: 'L\'économie dirigée dans l\'URSS de Staline',
    explanation:
      'Staline supprime la propriété privée : les paysans sont contraints de rejoindre des fermes collectives (kolkhozes) ou d\'État (sovkhozes) tandis que les paysans réfractaires (« koulaks ») sont déportés, provoquant de terribles famines (notamment en Ukraine en 1932-1933). L\'industrie lourde est dirigée par des plans quinquennaux.',
    foxTip: 'Deux mots-clés indispensables sur l\'économie stalinienne : collectivisation (kolkhozes) + planification (plans quinquennaux).',
  },
  {
    id: 'dnb_hge_011',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment s\'appellent les camps de travail forcé administrés par la police politique (NKVD) où sont déportés des millions d\'opposants réels ou supposés en URSS ?',
    textToSpeak: 'Comment s\'appellent les camps de travail forcé en URSS sous Staline ?',
    options: [
      'Le Goulag',
      'Les kolkhozes',
      'Les ghettos',
      'Les soviets',
    ],
    correctAnswer: 'Le Goulag',
    ruleTitle: 'La terreur totalitaire sous Staline (Grande Terreur 1937-1938)',
    explanation:
      'Le régime totalitaire stalinien repose sur le parti unique (PCUS), le culte de la personnalité du « Petit Père des peuples », l\'embrigadement de la jeunesse (Komsomols) et la terreur de masse : police politique (NKVD), procès truqués de Moscou, exécutions (Grande Terreur de 1937-1938) et déportation au Goulag.',
    foxTip: 'Ne confonds pas kolkhoze (ferme collective agricole) et Goulag (réseau de camps de concentration et de travail forcé en URSS) !',
  },
  {
    id: 'dnb_hge_012',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'De quelle manière Adolf Hitler accède-t-il au pouvoir en Allemagne le 30 janvier 1933 ?',
    textToSpeak: 'De quelle manière Adolf Hitler accède-t-il au pouvoir en Allemagne le 30 janvier 1933 ?',
    options: [
      'Il est nommé légalement chancelier par le président Hindenburg après les succès électoraux du parti nazi (NSDAP)',
      'Il renverse la monarchie allemande par une invasion militaire venue d\'Autriche',
      'Il est imposé par la Société des Nations lors d\'une conférence à Genève',
      'Il prend le pouvoir par une grève générale des syndicats communistes berlinois',
    ],
    correctAnswer:
      'Il est nommé légalement chancelier par le président Hindenburg après les succès électoraux du parti nazi (NSDAP)',
    ruleTitle: 'L\'arrivée d\'Hitler au pouvoir (30 janvier 1933) et la fin de la démocratie',
    explanation:
      'Après l\'échec de son putsch de 1923, Hitler conquiert le pouvoir par les urnes en profitant de la crise de 1929. Nommé chancelier le 30 janvier 1933, il exploite l\'incendie du Reichstag (février 1933) pour suspendre les libertés, obtenir les pleins pouvoirs (mars 1933) et interdire tous les autres partis.',
    foxTip: 'Point essentiel au Brevet : Hitler arrive légalement au pouvoir le 30 janvier 1933, puis détruit en quelques mois la démocratie (République de Weimar) pour instaurer la dictature du IIIe Reich.',
  },
  {
    id: 'dnb_hge_013',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels sont les fondements idéologiques spécifiques du régime totalitaire nazi exposés par Hitler dans Mein Kampf ?',
    textToSpeak: 'Quels sont les fondements idéologiques spécifiques du régime totalitaire nazi ?',
    options: [
      'L\'égalité de tous les peuples, le pacifisme et l\'abolition des frontières nationales',
      'Le racisme (« race aryenne » prétendue supérieure), l\'antisémitisme d\'État et la conquête d\'un « espace vital » (Lebensraum)',
      'La suppression de la propriété privée et la dictature internationale du prolétariat ouvrier',
      'Le parlementarisme multipartite et le respect de la Société des Nations',
    ],
    correctAnswer:
      'Le racisme (« race aryenne » prétendue supérieure), l\'antisémitisme d\'État et la conquête d\'un « espace vital » (Lebensraum)',
    ruleTitle: 'L\'idéologie nazie : racisme, antisémitisme et pangermanisme',
    explanation:
      'Le nazisme classe l\'humanité en « races » inégales, place les « Aryens » au sommet, désigne les Juifs comme boucs émissaires à éliminer et veut réunir tous les germanophones (pangermanisme) tout en conquérant par la guerre un « espace vital » en Europe de l\'Est.',
    foxTip: 'À la différence du totalitarisme stalinien (fondé sur la lutte des classes), le totalitarisme nazi est fondé sur le racisme biologique et l\'antisémitisme.',
  },
  {
    id: 'dnb_hge_014',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Que décident les lois de Nuremberg promulguées par le régime nazi en septembre 1935 ?',
    textToSpeak: 'Que décident les lois de Nuremberg promulguées par le régime nazi en septembre 1935 ?',
    options: [
      'Elles jugent les criminels de guerre nazis après la défaite de l\'Allemagne',
      'Elles retirent la citoyenneté allemande aux Juifs et interdisent les mariages entre Juifs et « Allemands de sang »',
      'Elles accordent deux semaines de congés payés aux ouvriers allemands',
      'Elles décident le partage de la Pologne avec l\'Union soviétique',
    ],
    correctAnswer:
      'Elles retirent la citoyenneté allemande aux Juifs et interdisent les mariages entre Juifs et « Allemands de sang »',
    ruleTitle: 'L\'exclusion antisémite : lois de Nuremberg (1935) et Nuit de Cristal (1938)',
    explanation:
      'Dès 1933, les Juifs allemands subissent boycotts et interdictions professionnelles. En 1935, les lois de Nuremberg les excluent de la citoyenneté allemande. La violence culmine avant-guerre lors du pogrom de la Nuit de Cristal (9-10 novembre 1938 : synagogues incendiées, magasins pillés, 30 000 Juifs internés en camps de concentration).',
    foxTip: 'Attention au piège fréquent : Lois de Nuremberg (1935) = lois antisémites d\'Hitler ; Procès de Nuremberg (1945-1946) = jugement des dirigeants nazis par les Alliés !',
  },
  {
    id: 'dnb_hge_015',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels points communs caractérisent les régimes totalitaires des années 1930 (URSS stalinienne, Italie fasciste, Allemagne nazie) ?',
    textToSpeak: 'Quels points communs caractérisent les régimes totalitaires des années 1930 ?',
    options: [
      'Séparation des pouvoirs, liberté de la presse, pluralisme syndical et élections libres',
      'Parti unique, culte du chef, propagande d\'État, encadrement de la jeunesse et terreur policière contre toute opposition',
      'Monarchie constitutionnelle parlementaire et neutralité militaire permanente',
      'Absence d\'armée nationale et autogestion démocratique des communes',
    ],
    correctAnswer:
      'Parti unique, culte du chef, propagande d\'État, encadrement de la jeunesse et terreur policière contre toute opposition',
    ruleTitle: 'Les caractéristiques d\'un régime totalitaire',
    explanation:
      'Un régime totalitaire ne se contente pas d\'interdire l\'opposition : il cherche à obtenir la soumission et l\'adhésion totale de la société par une idéologie officielle, un parti unique, le culte d\'un chef charismatique, l\'embrigadement dès l\'enfance (Jeunesses hitlériennes, Komsomols) et la terreur policière (Gestapo/SS, NKVD).',
    foxTip: 'Pour un développement construit sur les régimes totalitaires : 1. Idéologie & Parti unique/Chef, 2. Propagande & Embrigadement, 3. Terreur & Répression.',
  },
  {
    id: 'dnb_hge_016',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qu\'est-ce que le Front populaire qui remporte les élections législatives en France au printemps 1936 ?',
    textToSpeak: 'Qu\'est-ce que le Front populaire qui remporte les élections législatives en France en 1936 ?',
    options: [
      'Une coalition des ligues d\'extrême droite réclamant un régime autoritaire après le 6 février 1934',
      'Une alliance électorale des partis de gauche (SFIO, Parti radical, PCF) dirigée par Léon Blum pour défendre la République et améliorer le sort des travailleurs',
      'Un gouvernement d\'union militaire présidé par le maréchal Pétain à Vichy',
      'Un mouvement indépendantiste réclamant la fin immédiate de l\'Empire colonial français',
    ],
    correctAnswer:
      'Une alliance électorale des partis de gauche (SFIO, Parti radical, PCF) dirigée par Léon Blum pour défendre la République et améliorer le sort des travailleurs',
    ruleTitle: 'Le Front populaire (1936) et la défense de la République',
    explanation:
      'Face à la crise économique des années 1930 et à la menace des ligues antiparlementaires d\'extrême droite (émeute du 6 février 1934), les radicaux, les socialistes (SFIO) et les communistes (PCF) s\'unissent sous le slogan « Pain, Paix, Liberté ». Après la victoire de mai 1936, Léon Blum devient président du Conseil.',
    foxTip: 'Retiens la cause directe de l\'union des gauches : la manifestation antiparlementaire des ligues le 6 février 1934 à Paris.',
  },
  {
    id: 'dnb_hge_017',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles grandes avancées sociales sont obtenues en juin 1936 sous le gouvernement de Léon Blum (accords Matignon et lois sociales) ?',
    textToSpeak: 'Quelles grandes avancées sociales sont obtenues en juin 1936 sous le gouvernement de Léon Blum ?',
    options: [
      'Le droit de vote des femmes, la Sécurité sociale et le revenu minimum d\'insertion',
      'Les hausses de salaires, les conventions collectives, la semaine de 40 heures et 2 semaines de congés payés',
      'L\'abolition de la peine de mort, la retraite à 60 ans et la semaine de 35 heures',
      'L\'école primaire gratuite, la liberté de la presse et l\'autorisation des syndicats',
    ],
    correctAnswer:
      'Les hausses de salaires, les conventions collectives, la semaine de 40 heures et 2 semaines de congés payés',
    ruleTitle: 'Les réformes sociales de juin 1936 (Accords Matignon)',
    explanation:
      'Accompagnant une vague massive de « grèves joyeuses » avec occupation d\'usines, le gouvernement du Front populaire fait signer les accords Matignon (7-8 juin 1936 : hausses des salaires, délégués du personnel, conventions collectives), suivis des lois instituant la semaine de 40 heures et les 15 jours de congés payés annuels.',
    foxTip: '1936 = Front populaire = Léon Blum = Accords Matignon + 40 heures + 2 semaines de congés payés !',
  },
  {
    id: 'dnb_hge_018',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quel événement déclenche la Seconde Guerre mondiale en Europe le 1er septembre 1939, et pourquoi parle-t-on de « guerre d\'anéantissement » ?',
    textToSpeak: 'Quel événement déclenche la Seconde Guerre mondiale le premier septembre 1939, et pourquoi parle-t-on de guerre d\'anéantissement ?',
    options: [
      'L\'attaque japonaise de Pearl Harbor ; une guerre limitée aux flottes navales du Pacifique',
      'L\'invasion de la Pologne par l\'Allemagne nazie ; un conflit idéologique visant à détruire totalement l\'adversaire sans distinction entre militaires et civils',
      'L\'assassinat de l\'archiduc François-Ferdinand à Sarajevo ; une guerre de tranchées statique',
      'Le blocus de Berlin par l\'URSS ; un affrontement indirect sans combat direct entre grandes puissances',
    ],
    correctAnswer:
      'L\'invasion de la Pologne par l\'Allemagne nazie ; un conflit idéologique visant à détruire totalement l\'adversaire sans distinction entre militaires et civils',
    ruleTitle: 'La Seconde Guerre mondiale (1939-1945) : une guerre d\'anéantissement',
    explanation:
      'Le 1er septembre 1939, Hitler envahit la Pologne (guerre éclair ou Blitzkrieg), entraînant l\'entrée en guerre de la France et du Royaume-Uni le 3 septembre. Ce conflit planétaire (Axe contre Alliés) est une guerre d\'anéantissement idéologique qui fait plus de 60 millions de morts, en majorité des civils (bombardements massifs, massacres, génocides).',
    foxTip: 'Différence clé au Brevet : 1914-1918 = guerre totale ; 1939-1945 = guerre totale ET guerre d\'anéantissement (objectif d\'éradiquer l\'ennemi et des populations entières).',
  },
  {
    id: 'dnb_hge_019',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle grande bataille acharnée sur le front de l\'Est (été 1942 - février 1943) marque un tournant décisif avec la capitulation d\'une armée allemande face à l\'Armée rouge ?',
    textToSpeak: 'Quelle grande bataille sur le front de l\'Est entre 1942 et février 1943 marque un tournant décisif de la Seconde Guerre mondiale ?',
    options: [
      'La bataille de Stalingrad',
      'La bataille de la Somme',
      'La bataille d\'Angleterre',
      'La bataille de Diên Biên Phu',
    ],
    correctAnswer: 'La bataille de Stalingrad',
    ruleTitle: 'La bataille de Stalingrad (1942-1943) : tournant de la guerre en Europe',
    explanation:
      'Après l\'invasion de l\'URSS par Hitler en juin 1941 (opération Barbarossa), la Wehrmacht s\'épuise dans les combats urbains maison par maison à Stalingrad. Encerclée par la contre-offensive soviétique, la VIe armée allemande du maréchal Paulus capitule le 2 février 1943 après des pertes colossales des deux côtés.',
    foxTip: 'Les 3 grands tournants de 1942-1943 : Midway (Pacifique), El-Alamein (Afrique du Nord) et surtout Stalingrad (Europe de l\'Est) !',
  },
  {
    id: 'dnb_hge_020',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment le régime nazi met-il en œuvre le génocide des Juifs (la Shoah) et des Tziganes d\'Europe entre 1941 et 1945 ?',
    textToSpeak: 'Comment le régime nazi met-il en œuvre le génocide des Juifs et des Tziganes entre 1941 et 1945 ?',
    options: [
      'Uniquement par l\'expulsion des populations hors d\'Europe vers le continent américain',
      'Par l\'enfermement dans des ghettos, les fusillades de masse des Einsatzgruppen à l\'Est et la déportation vers des camps d\'extermination comme Auschwitz-Birkenau',
      'Par des amendes financières sans déportation hors des frontières allemandes',
      'Par l\'envoi exclusif dans les mines de charbon de la Ruhr en échange d\'un salaire réduit',
    ],
    correctAnswer:
      'Par l\'enfermement dans des ghettos, les fusillades de masse des Einsatzgruppen à l\'Est et la déportation vers des camps d\'extermination comme Auschwitz-Birkenau',
    ruleTitle: 'Le génocide des Juifs (Shoah) et des Tziganes',
    explanation:
      'Après l\'enfermement dans les ghettos polonais, l\'invasion de l\'URSS en 1941 s\'accompagne de la « Shoah par balles » menée par les Einsatzgruppen. Coordonnée à la conférence de Wannsee (janvier 1942), la « Solution finale » industrialise la mise à mort dans des centres d\'extermination par chambres à gaz (Auschwitz-Birkenau, Treblinka, Sobibor...), assassinant environ 6 millions de Juifs et 250 000 Tziganes.',
    foxTip: 'Distingue bien les camps de concentration (travail forcé et détention : Dachau, Buchenwald) et les centres de mise à mort / camps d\'extermination (situés en Pologne occupée : Auschwitz-Birkenau, Treblinka).',
  },
  {
    id: 'dnb_hge_021',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Que se passe-t-il en France en juin-juillet 1940 à la suite de l\'offensive éclair allemande (« débâcle ») ?',
    textToSpeak: 'Que se passe-t-il en France en juin et juillet 1940 à la suite de la défaite militaire ?',
    options: [
      'Le gouvernement français poursuit le combat depuis Alger et proclame la IVe République dès juillet 1940',
      'Le maréchal Pétain signe l\'armistice du 22 juin 1940, obtient les pleins pouvoirs le 10 juillet et remplace la IIIe République par le régime autoritaire de Vichy',
      'Léon Blum dissout l\'armée allemande grâce à l\'intervention immédiate des troupes américaines',
      'La France tout entière est annexée au Reich sans aucun gouvernement français',
    ],
    correctAnswer:
      'Le maréchal Pétain signe l\'armistice du 22 juin 1940, obtient les pleins pouvoirs le 10 juillet et remplace la IIIe République par le régime autoritaire de Vichy',
    ruleTitle: 'La défaite de 1940 et la fin de la IIIe République',
    explanation:
      'Submergée en mai-juin 1940 tandis que des millions de civils fuient sur les routes (l\'Exode), la France appelle au pouvoir Philippe Pétain, qui signe l\'armistice du 22 juin 1940 : la France est coupée en deux par une ligne de démarcation. Le 10 juillet 1940, les parlementaires réunis à Vichy votent les pleins pouvoirs constituants à Pétain, mettant fin à la République.',
    foxTip: 'Deux dates clés de l\'été 1940 : 22 juin 1940 = signature de l\'armistice ; 10 juillet 1940 = pleins pouvoirs à Pétain et naissance de l\'« État français » (régime de Vichy).',
  },
  {
    id: 'dnb_hge_022',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle devise remplace « Liberté, Égalité, Fraternité » sous le régime de Vichy (« Révolution nationale ») dirigé par le maréchal Pétain ?',
    textToSpeak: 'Quelle devise remplace Liberté, Égalité, Fraternité sous le régime de Vichy ?',
    options: [
      '« Pain, Paix, Liberté »',
      '« Travail, Famille, Patrie »',
      '« Ordre, Empire, Victoire »',
      '« Unité, Progrès, Nation »',
    ],
    correctAnswer: '« Travail, Famille, Patrie »',
    ruleTitle: 'Le régime de Vichy (1940-1944) : un régime antidémocratique et antisémite',
    explanation:
      'L\'« État français » installé à Vichy mène une idéologie traditionaliste, autoritaire et xénophobe appelée « Révolution nationale », résumée par la devise « Travail, Famille, Patrie ». Les élections, les syndicats et les libertés sont supprimés, et dès octobre 1940 Vichy promulgue de sa propre initiative un « statut des Juifs » les excluant de nombreuses professions.',
    foxTip: 'Retiens que le premier statut des Juifs (octobre 1940) a été adopté spontanément par le régime de Vichy, sans même attendre d\'ordre allemand.',
  },
  {
    id: 'dnb_hge_023',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Lequel de ces événements illustre directement la collaboration d\'État du régime de Vichy avec l\'occupant nazi dans la déportation des Juifs ?',
    textToSpeak: 'Lequel de ces événements illustre la collaboration d\'État du régime de Vichy dans la déportation des Juifs ?',
    options: [
      'La rafle du Vél\' d\'Hiv\' (16-17 juillet 1942), organisée par la police française à Paris',
      'La création du Conseil national de la Résistance en mai 1943',
      'La signature des accords de Grenelle avec les syndicats',
      'L\'ordonnance d\'Alger accordant le droit de vote aux citoyennes',
    ],
    correctAnswer:
      'La rafle du Vél\' d\'Hiv\' (16-17 juillet 1942), organisée par la police française à Paris',
    ruleTitle: 'La collaboration d\'État du régime de Vichy (Montoire, STO, Vel\' d\'Hiv\', Milice)',
    explanation:
      'Engagée officiellement par Pétain lors de l\'entrevue de Montoire avec Hitler (24 octobre 1940) et accentuée par Pierre Laval, la collaboration est économique (livraisons, Service du travail obligatoire — STO en 1943) et policière : création de la Milice contre les résistants, et arrestation de plus de 13 000 Juifs (dont plus de 4 000 enfants) par la police française lors de la rafle du Vel\' d\'Hiv\' avant leur déportation vers Auschwitz.',
    foxTip: 'Exemples précis à citer au Brevet pour la collaboration de Vichy : entrevue de Montoire (oct. 1940), rafle du Vel\' d\'Hiv\' (juillet 1942), STO (1943) et Milice.',
  },
  {
    id: 'dnb_hge_024',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quel est le sens de l\'Appel lancé le 18 juin 1940 à la radio de la BBC depuis Londres par le général Charles de Gaulle ?',
    textToSpeak: 'Quel est le sens de l\'Appel du 18 juin 1940 lancé depuis Londres par le général de Gaulle ?',
    options: [
      'Il appelle les Français à accepter la défaite et à soutenir la politique de collaboration avec l\'Allemagne',
      'Il refuse l\'armistice, affirme que la guerre est mondiale et appelle les militaires et spécialistes français à le rejoindre pour continuer le combat (France libre)',
      'Il annonce le débarquement immédiat des armées alliées sur les plages de Normandie dès juillet 1940',
      'Il proclame la création de la Communauté économique européenne avec l\'Italie et l\'Allemagne',
    ],
    correctAnswer:
      'Il refuse l\'armistice, affirme que la guerre est mondiale et appelle les militaires et spécialistes français à le rejoindre pour continuer le combat (France libre)',
    ruleTitle: 'L\'Appel du 18 juin 1940 et la France libre',
    explanation:
      'Refusant la défaite et l\'armistice demandé par Pétain, le général de Gaulle lance le 18 juin 1940 sur les ondes de la BBC l\'acte fondateur de la Résistance extérieure : il crée la France libre et les Forces françaises libres (FFL), ralliées par une partie de l\'Empire colonial (Afrique équatoriale française).',
    foxTip: 'Distingue toujours les deux branches de la Résistance : la Résistance extérieure (France libre / FFL autour de De Gaulle à Londres puis Alger) et la Résistance intérieure (mouvements, réseaux et maquis en France occupée).',
  },
  {
    id: 'dnb_hge_025',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle mission cruciale Jean Moulin accomplit-il en mai 1943 au nom du général de Gaulle avant d\'être arrêté à Caluire par la Gestapo ?',
    textToSpeak: 'Quelle mission cruciale Jean Moulin accomplit-il en mai 1943 au nom du général de Gaulle ?',
    options: [
      'Il unifie les mouvements de Résistance, syndicats et partis politiques au sein du Conseil national de la Résistance (CNR)',
      'Il négocie les accords Matignon avec le patronat français',
      'Il commande le débarquement anglo-américain sur les plages d\'Utah et Omaha Beach',
      'Il rédige la Constitution de la Ve République soumise au référendum de 1958',
    ],
    correctAnswer:
      'Il unifie les mouvements de Résistance, syndicats et partis politiques au sein du Conseil national de la Résistance (CNR)',
    ruleTitle: 'Jean Moulin et l\'unification de la Résistance (CNR, mai 1943)',
    explanation:
      'Ancien préfet révoqué par Vichy, Jean Moulin est parachuté en France par de Gaulle pour unifier la Résistance intérieure sous son autorité. Le 27 mai 1943 à Paris, il préside la première réunion du CNR (Conseil national de la Résistance), qui adoptera en mars 1944 un grand programme de réformes démocratiques et sociales pour l\'après-guerre. Les résistants armés formeront les FFI en 1944.',
    foxTip: 'Jean Moulin = unification de la Résistance intérieure = création du CNR (27 mai 1943).',
  },
  {
    id: 'dnb_hge_026',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels événements militaires combinés permettent la Libération de la majeure partie du territoire français à l\'été 1944 ?',
    textToSpeak: 'Quels événements militaires combinés permettent la Libération de la France à l\'été 1944 ?',
    options: [
      'Les débarquements alliés de Normandie (6 juin 1944) et de Provence (15 août 1944), appuyés par les actions des FFI et des FFL',
      'La signature d\'une paix amiable entre le régime de Vichy et le gouvernement britannique',
      'Une offensive terrestre de l\'Armée rouge soviétique traversant les Alpes et les Pyrénées',
      'Le largage d\'une bombe atomique américaine sur la ville de Berlin en juin 1944',
    ],
    correctAnswer:
      'Les débarquements alliés de Normandie (6 juin 1944) et de Provence (15 août 1944), appuyés par les actions des FFI et des FFL',
    ruleTitle: 'La Libération de la France (juin - août 1944)',
    explanation:
      'L\'opération Overlord débute le 6 juin 1944 sur les plages de Normandie, complétée le 15 août 1944 par le débarquement de Provence (avec la 1re armée française). Sabotages et insurrections des FFI accélèrent la libération des villes : Paris s\'insurge et est libéré le 25 août 1944 avec la 2e DB du général Leclerc.',
    foxTip: '6 juin 1944 = Débarquement de Normandie ; 15 août 1944 = Débarquement de Provence ; 25 août 1944 = Libération de Paris !',
  },
  {
    id: 'dnb_hge_027',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment s\'achève la Seconde Guerre mondiale en Europe puis en Asie-Pacifique en 1945 ?',
    textToSpeak: 'Comment s\'achève la Seconde Guerre mondiale en Europe puis en Asie en 1945 ?',
    options: [
      'Par la capitulation de l\'Allemagne le 8 mai 1945, puis par celle du Japon le 2 septembre 1945 après les bombardements atomiques américains d\'Hiroshima et Nagasaki (6 et 9 août)',
      'Par la capitulation simultanée du Japon et de l\'Allemagne dès le 6 juin 1944 à Londres',
      'Par un armistice signé à Versailles le 11 novembre 1945 sans défaite totale des puissances de l\'Axe',
      'Par la prise de Tokyo par l\'armée française et la prise de Rome par l\'armée chinoise',
    ],
    correctAnswer:
      'Par la capitulation de l\'Allemagne le 8 mai 1945, puis par celle du Japon le 2 septembre 1945 après les bombardements atomiques américains d\'Hiroshima et Nagasaki (6 et 9 août)',
    ruleTitle: 'Les capitulations de 1945 et l\'entrée dans l\'ère nucléaire',
    explanation:
      'Prise en étau entre les Occidentaux et les Soviétiques qui s\'emparent de Berlin (suicide d\'Hitler le 30 avril), l\'Allemagne capitule sans condition le 8 mai 1945. En Asie, le Japon refuse de se rendre jusqu\'aux bombardements atomiques américains ordonnés par Truman sur Hiroshima (6 août 1945) et Nagasaki (9 août 1945), avant de capituler le 2 septembre 1945.',
    foxTip: '8 mai 1945 = fin de la guerre en Europe ; 6 et 9 août 1945 = Hiroshima et Nagasaki ; 2 septembre 1945 = capitulation du Japon (fin de la 2de Guerre mondiale).',
  },
  {
    id: 'dnb_hge_028',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle organisation internationale est fondée le 26 juin 1945 à San Francisco pour maintenir la paix mondiale, tandis que s\'ouvre le procès de Nuremberg ?',
    textToSpeak: 'Quelle organisation internationale est fondée en juin 1945 à San Francisco pour maintenir la paix mondiale ?',
    options: [
      'La Société des Nations (SDN)',
      'L\'Organisation des Nations unies (ONU)',
      'L\'Organisation du traité de l\'Atlantique Nord (OTAN)',
      'La Communauté européenne du charbon et de l\'acier (CECA)',
    ],
    correctAnswer: 'L\'Organisation des Nations unies (ONU)',
    ruleTitle: '1945 : fondation de l\'ONU et définition du crime contre l\'humanité à Nuremberg',
    explanation:
      'Remplaçant la SDN impuissante, l\'ONU est créée par la Charte de San Francisco (juin 1945) pour garantir la paix, la sécurité collective (Conseil de sécurité avec 5 membres permanents disposant du droit de veto : États-Unis, URSS, Royaume-Uni, France, Chine) et les droits de l\'homme (DUDH en 1948). En 1945-1946, le tribunal militaire international de Nuremberg juge les dirigeants nazis notamment pour « crime contre l\'humanité ».',
    foxTip: '1919 = SDN (échec face aux années 1930) ; juin 1945 = ONU (dotée d\'un Conseil de sécurité et de Casques bleus).',
  },
  {
    id: 'dnb_hge_029',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'interactive_timeline',
    prompt: 'Place ces 4 événements clés de l\'entre-deux-guerres et de la Seconde Guerre mondiale (1919-1945) sur la bonne période :',
    textToSpeak: 'Place ces quatre événements clés de la période 1919-1945 sur la frise chronologique.',
    timelinePayload: {
      periods: DNB_PERIODS_1919_1945,
      events: [
        {
          id: 'ev_stalingrad_lib',
          title: 'Bataille de Stalingrad, Débarquement de Normandie et capitulations de l\'Axe',
          periodId: 'p_1942_1945',
          hint: 'Reflux des armées de l\'Axe jusqu\'à la victoire finale des Alliés',
        },
        {
          id: 'ev_hitler_33',
          title: 'Krach de Wall Street, arrivée d\'Hitler au pouvoir et lois de Nuremberg',
          periodId: 'p_1929_1935',
          hint: 'Grande Dépression économique et installation de la dictature nazie',
        },
        {
          id: 'ev_front_pop',
          title: 'Victoire du Front populaire (Léon Blum), accords Matignon et congés payés',
          periodId: 'p_1936_1938',
          hint: 'Grandes réformes sociales en France avant l\'éclatement du conflit mondial',
        },
        {
          id: 'ev_juin_40',
          title: 'Invasion de la Pologne, Appel du 18 juin de De Gaulle et régime de Vichy',
          periodId: 'p_1939_1941',
          hint: 'Début de la guerre éclair en Europe et défaite de la France',
        },
      ],
    },
    correctAnswer: {
      ev_stalingrad_lib: 'p_1942_1945',
      ev_hitler_33: 'p_1929_1935',
      ev_front_pop: 'p_1936_1938',
      ev_juin_40: 'p_1939_1941',
    },
    ruleTitle: 'Repères chronologiques majeurs de 1929 à 1945',
    explanation:
      '1929-1935 : crise de 1929, Hitler chancelier (1933), lois de Nuremberg (1935). 1936 : Front populaire en France. 1939-1940 : début de la guerre (sept. 1939), Appel du 18 juin et régime de Vichy (1940). 1942-1945 : Stalingrad (1942-1943), Libération (1944), capitulations (mai et sept. 1945).',
    foxTip: 'Vérifie toujours l\'enchaînement : 1929 (Crise) ➔ 1933 (Hitler) ➔ 1936 (Front populaire) ➔ 1939-40 (Guerre & Vichy/18 juin) ➔ 1942-45 (Stalingrad/Libération/Victoire).',
  },

  // ============================================================================
  // HISTOIRE — THÈME 2 : LE MONDE DEPUIS 1945
  // ============================================================================
  {
    id: 'dnb_hge_030',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment se manifeste en 1947 l\'entrée dans la Guerre froide et la bipolarisation du monde ?',
    textToSpeak: 'Comment se manifeste en 1947 l\'entrée dans la Guerre froide et la bipolarisation du monde ?',
    options: [
      'Par l\'opposition entre le bloc occidental mené par les États-Unis (doctrine Truman d\'endiguement, plan Marshall, puis OTAN) et le bloc communiste mené par l\'URSS (doctrine Jdanov, Kominform, puis pacte de Varsovie)',
      'Par une guerre nucléaire directe détruisant Washington et Moscou dès l\'hiver 1947',
      'Par l\'alliance militaire commune entre Staline et Truman contre le Royaume-Uni',
      'Par la réunification immédiate de l\'Allemagne autour d\'un gouvernement neutre à Berlin',
    ],
    correctAnswer:
      'Par l\'opposition entre le bloc occidental mené par les États-Unis (doctrine Truman d\'endiguement, plan Marshall, puis OTAN) et le bloc communiste mené par l\'URSS (doctrine Jdanov, Kominform, puis pacte de Varsovie)',
    ruleTitle: '1947 : la rupture et le monde bipolaire de la Guerre froide',
    explanation:
      'L\'Europe est coupée par le « rideau de fer » (expression de Churchill en 1946). En 1947, le président américain Truman propose d\'endiguer le communisme (*containment*) en aidant économiquement l\'Europe (plan Marshall), ce à quoi l\'URSS réplique par la doctrine Jdanov dénonçant l\'« impérialisme américain ». Deux alliances militaires se font face : l\'OTAN (1949) et le pacte de Varsovie (1955).',
    foxTip: 'Guerre froide (1947-1991) = affrontement idéologique, géopolitique et économique entre deux superpuissances (USA vs URSS) SANS conflit armé direct entre elles grâce à la dissuasion nucléaire.',
  },
  {
    id: 'dnb_hge_031',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles sont les deux grandes crises de la Guerre froide ayant pour cadre la ville de Berlin en 1948-1949 puis en août 1961 ?',
    textToSpeak: 'Quelles sont les deux grandes crises de la Guerre froide ayant pour cadre Berlin en 1948-1949 puis en 1961 ?',
    options: [
      'Le blocus de Berlin-Ouest par Staline (déjoué par un pont aérien occidental et suivi de la naissance de la RFA et de la RDA en 1949), puis la construction du Mur de Berlin par la RDA en août 1961',
      'L\'installation de missiles soviétiques à Berlin-Ouest en 1948, puis le bombardement de la ville par l\'ONU en 1961',
      'Le rattachement de Berlin à la Pologne en 1949, puis son indépendance complète en 1961',
      'La chute du Mur de Berlin en 1948, puis sa reconstruction par les États-Unis en 1961',
    ],
    correctAnswer:
      'Le blocus de Berlin-Ouest par Staline (déjoué par un pont aérien occidental et suivi de la naissance de la RFA et de la RDA en 1949), puis la construction du Mur de Berlin par la RDA en août 1961',
    ruleTitle: 'Allemagne et Berlin au cœur de la Guerre froide (1948-1989)',
    explanation:
      'En 1948-1949, Staline bloque les accès terrestres à Berlin-Ouest (enclavée en zone soviétique), mais les Occidentaux ravitaillent la ville par un pont aérien ; en 1949 naissent deux États allemands : la RFA (démocratie libérale à l\'Ouest) et la RDA (dictature communiste à l\'Est). Dans la nuit du 12 au 13 août 1961, la RDA érige le Mur de Berlin (« mur de la honte ») pour stopper l\'exode massif des Allemands de l\'Est vers Berlin-Ouest.',
    foxTip: '3 dates berlinoises incontournables au DNB : 1948-1949 (Blocus + RFA/RDA), août 1961 (construction du Mur), 9 novembre 1989 (chute du Mur) !',
  },
  {
    id: 'dnb_hge_032',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Pourquoi la crise des missiles de Cuba en octobre 1962 est-elle considérée comme le paroxysme de la Guerre froide ?',
    textToSpeak: 'Pourquoi la crise des missiles de Cuba en octobre 1962 est-elle considérée comme le paroxysme de la Guerre froide ?',
    options: [
      'Parce que le monde frôle une guerre nucléaire directe entre Kennedy et Khrouchtchev après la découverte de rampes de missiles soviétiques à Cuba, avant un compromis ouvrant la Détente',
      'Parce que Fidel Castro envahit la Floride avec l\'armée chinoise pendant six mois',
      'Parce qu\'elle provoque la dissolution immédiate de l\'OTAN et l\'effondrement de l\'URSS dès 1963',
      'Parce que les États-Unis et l\'URSS utilisent des armes atomiques dans la mer des Caraïbes',
    ],
    correctAnswer:
      'Parce que le monde frôle une guerre nucléaire directe entre Kennedy et Khrouchtchev après la découverte de rampes de missiles soviétiques à Cuba, avant un compromis ouvrant la Détente',
    ruleTitle: 'La crise des missiles de Cuba (octobre 1962) et le début de la Détente',
    explanation:
      'En octobre 1962, un avion espion américain U-2 repère à Cuba (alliée de Moscou sous Fidel Castro) des rampes de missiles nucléaires soviétiques pointées vers les États-Unis. John F. Kennedy décrète la « quarantaine » navale de l\'île ; Nikita Khrouchtchev accepte finalement de retirer les missiles contre la promesse américaine de ne pas envahir Cuba (et le retrait discret de missiles américains en Turquie). La peur de l\'apocalypse ouvre la période de la Détente (« téléphone rouge » en 1963).',
    foxTip: 'Octobre 1962 = Cuba = Kennedy vs Khrouchtchev = pic du péril nucléaire ➔ prise de conscience ➔ Détente !',
  },
  {
    id: 'dnb_hge_033',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels événements de 1989 à 1991 mettent définitivement fin à la Guerre froide et au monde bipolaire ?',
    textToSpeak: 'Quels événements de 1989 à 1991 mettent définitivement fin à la Guerre froide ?',
    options: [
      'La chute du Mur de Berlin (9 novembre 1989), la réunification allemande (octobre 1990) et la dislocation de l\'URSS (décembre 1991)',
      'Les accords d\'Évian, l\'indépendance de l\'Inde et la conférence de Bandung',
      'La signature du traité de Rome et l\'entrée en vigueur du plan Marshall',
      'Les attentats du 11 septembre 2001 et l\'intervention américaine en Irak',
    ],
    correctAnswer:
      'La chute du Mur de Berlin (9 novembre 1989), la réunification allemande (octobre 1990) et la dislocation de l\'URSS (décembre 1991)',
    ruleTitle: '1989-1991 : chute du Mur de Berlin et effondrement de l\'URSS',
    explanation:
      'Affaiblie économiquement malgré les réformes de Mikhaïl Gorbatchev (Glasnost et Perestroïka, dès 1985), l\'URSS renonce à réprimer les peuples d\'Europe de l\'Est. Le Mur de Berlin tombe le 9 novembre 1989, l\'Allemagne est réunifiée le 3 octobre 1990, et le 25 décembre 1991 Gorbatchev démissionne : l\'URSS éclate en 15 républiques indépendantes.',
    foxTip: '9 novembre 1989 = chute du Mur de Berlin ; 1990 = réunification de l\'Allemagne ; décembre 1991 = disparition de l\'URSS !',
  },
  {
    id: 'dnb_hge_034',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment l\'Empire des Indes britanniques accède-t-il à l\'indépendance en août 1947, et que revendique la conférence de Bandung en 1955 ?',
    textToSpeak: 'Comment l\'Inde accède-t-elle à l\'indépendance en 1947, et que revendique la conférence de Bandung en 1955 ?',
    options: [
      'Par une négociation (après la désobéissance civile non-violente de Gandhi) mais au prix d\'une partition sanglante entre l\'Union indienne et le Pakistan ; Bandung affirme l\'émergence du Tiers-Monde et le refus d\'alignement sur les deux blocs',
      'Après dix ans de guerre nucléaire contre Londres ; Bandung demande l\'adhésion de toute l\'Asie au pacte de Varsovie',
      'Par un référendum maintenant le roi d\'Angleterre à la tête d\'un État unique sans division religieuse ; Bandung crée la zone euro',
      'Par une conquête militaire américaine ; Bandung impose la colonisation de l\'Afrique par l\'Asie',
    ],
    correctAnswer:
      'Par une négociation (après la désobéissance civile non-violente de Gandhi) mais au prix d\'une partition sanglante entre l\'Union indienne et le Pakistan ; Bandung affirme l\'émergence du Tiers-Monde et le refus d\'alignement sur les deux blocs',
    ruleTitle: 'Décolonisation en Asie (Inde, 1947) et affirmation du Tiers-Monde (Bandung, 1955)',
    explanation:
      'Après la Seconde Guerre mondiale qui affaiblit les métropoles européennes, l\'Inde obtient son indépendance de manière négociée en août 1947 (action de Gandhi et Nehru), mais se divise dans la violence entre l\'Union indienne (majorité hindoue) et le Pakistan (majorité musulmane). En avril 1955 à Bandung (Indonésie), 29 États nouvellement indépendants d\'Asie et d\'Afrique condamnent le colonialisme et préparent le mouvement des non-alignés (Belgrade, 1961).',
    foxTip: 'Deux modalités de décolonisation à connaître au DNB : négociée (ex. Inde 1947, Afrique noire francophone 1960) ou par une guerre de libération (ex. Indochine 1946-1954, Algérie 1954-1962).',
  },
  {
    id: 'dnb_hge_035',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels accords signés le 18 mars 1962 mettent fin à la guerre d\'Algérie (déclenchée le 1er novembre 1954) et conduisent à l\'indépendance algérienne ?',
    textToSpeak: 'Quels accords signés le 18 mars 1962 mettent fin à la guerre d\'Algérie ?',
    options: [
      'Les accords de Genève',
      'Les accords d\'Évian',
      'Les accords Matignon',
      'Les accords de Munich',
    ],
    correctAnswer: 'Les accords d\'Évian',
    ruleTitle: 'La guerre d\'Algérie (1954-1962) et les accords d\'Évian',
    explanation:
      'Colonie de peuplement divisée en départements français, l\'Algérie entre en guerre le 1er novembre 1954 (« Toussaint rouge », attentats du FLN). Le conflit, très meurtrier (envoi du contingent d\'appelés, attentats, usage de la torture, crise du 13 mai 1958 ramenant de Gaulle au pouvoir, terrorisme de l\'OAS), s\'achève par le cessez-le-feu des accords d\'Évian (18 mars 1962) et l\'indépendance le 5 juillet 1962, entraînant l\'exode de près d\'un million de « pieds-noirs » et le drame des harkis.',
    foxTip: 'Dates clés de la guerre d\'Algérie : 1er novembre 1954 (Toussaint rouge) ➔ mai 1958 (retour de De Gaulle) ➔ 18 mars 1962 (accords d\'Évian) ➔ juillet 1962 (indépendance).',
  },
  {
    id: 'dnb_hge_036',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quel traité signé le 25 mars 1957 par six États européens (France, RFA, Italie, Belgique, Pays-Bas, Luxembourg) fonde le marché commun de la CEE ?',
    textToSpeak: 'Quel traité signé le 25 mars 1957 par six États européens fonde la Communauté économique européenne ?',
    options: [
      'Le traité de Versailles',
      'Le traité de Rome',
      'Le traité de Brest-Litovsk',
      'Le traité de Washington',
    ],
    correctAnswer: 'Le traité de Rome',
    ruleTitle: 'Les débuts de la construction européenne : CECA (1951) et CEE (traité de Rome, 1957)',
    explanation:
      'Pour garantir une paix durable par la réconciliation franco-allemande (déclaration de Robert Schuman le 9 mai 1950, inspirée par Jean Monnet), six États créent d\'abord la CECA (Communauté européenne du charbon et de l\'acier) en 1951, puis signent le traité de Rome le 25 mars 1957 donnant naissance à la CEE (Communauté économique européenne : libre circulation des marchandises et création future de la PAC en 1962).',
    foxTip: 'Astuce mémo pour les 6 pays fondateurs de 1951/1957 : France + RFA + Italie + Benelux (Belgique, Pays-Bas, Luxembourg) !',
  },
  {
    id: 'dnb_hge_037',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles avancées majeures apporte le traité de Maastricht signé en février 1992 dans la construction européenne ?',
    textToSpeak: 'Quelles avancées majeures apporte le traité de Maastricht signé en 1992 ?',
    options: [
      'La transformation de la CEE en Union européenne (UE), la création d\'une citoyenneté européenne et le lancement du projet de monnaie unique (l\'euro, mis en circulation fiduciaire en 2002)',
      'L\'adhésion des États-Unis et de la Russie au Parlement européen de Strasbourg',
      'La suppression de toutes les élections nationales dans les États membres',
      'La création d\'une armée européenne unique remplaçant définitivement les armées nationales',
    ],
    correctAnswer:
      'La transformation de la CEE en Union européenne (UE), la création d\'une citoyenneté européenne et le lancement du projet de monnaie unique (l\'euro, mis en circulation fiduciaire en 2002)',
    ruleTitle: 'Du traité de Maastricht (1992) à l\'euro (2002)',
    explanation:
      'Signé par 12 États membres en 1992, le traité de Maastricht transforme la CEE économique en une Union européenne (UE) également politique : il institue la citoyenneté européenne (droit de circuler, voter aux municipales et européennes), renforce les coopérations et prépare l\'Union économique et monétaire qui aboutit aux pièces et billets en euros le 1er janvier 2002.',
    foxTip: '1957 = Traité de Rome (CEE) ; 1992 = Traité de Maastricht (UE + citoyenneté européenne) ; 2002 = billets et pièces en euros !',
  },
  {
    id: 'dnb_hge_038',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment évolue l\'ordre géopolitique mondial après la fin de la Guerre froide (1991) et les attentats du 11 septembre 2001 ?',
    textToSpeak: 'Comment évolue l\'ordre géopolitique mondial après 1991 et les attentats du 11 septembre 2001 ?',
    options: [
      'Après une brève période d\'hyperpuissance américaine dans les années 1990, le monde devient multipolaire (affirmation de la Chine et des puissances émergentes) et marqué par de nouvelles menaces (terrorisme islamiste, conflits régionaux)',
      'L\'ONU impose une paix universelle totale sans aucun conflit armé sur la planète depuis 1991',
      'Le monde redevient strictement bipolaire entre la France et le Japon',
      'Tous les États-nations disparaissent au profit d\'un gouvernement mondial unique',
    ],
    correctAnswer:
      'Après une brève période d\'hyperpuissance américaine dans les années 1990, le monde devient multipolaire (affirmation de la Chine et des puissances émergentes) et marqué par de nouvelles menaces (terrorisme islamiste, conflits régionaux)',
    ruleTitle: 'Enjeux et conflits dans le monde après 1989 : vers un monde multipolaire',
    explanation:
      'Dans les années 1990, les États-Unis apparaissent comme la seule « hyperpuissance », mais de violents conflits éclatent (ex-Yougoslavie, génocide des Tutsis au Rwanda en 1994). Le 11 septembre 2001, les attentats d\'Al-Qaïda aux États-Unis ouvrent des interventions en Afghanistan (2001) et en Irak (2003). Au XXIe siècle s\'affirme un monde multipolaire (essor économique et stratégique de la Chine, retour des tensions avec la Russie, rôle de l\'UE et des puissances émergentes).',
    foxTip: 'Vocabulaire du Brevet : Monde bipolaire (1947-1991) ➔ Monde unipolaire / hyperpuissance américaine (années 1990) ➔ Monde multipolaire (depuis les années 2000).',
  },
  {
    id: 'dnb_hge_039',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'interactive_timeline',
    prompt: 'Place ces 4 événements majeurs de la Guerre froide (1947-1991) sur la bonne période de la frise :',
    textToSpeak: 'Place ces quatre événements majeurs de la Guerre froide sur la frise chronologique.',
    timelinePayload: {
      periods: DNB_PERIODS_GUERRE_FROIDE,
      events: [
        {
          id: 'ev_mur_cuba',
          title: 'Construction du Mur de Berlin et crise des missiles de Cuba',
          periodId: 'gf_crises',
          hint: 'Deux crises paroxystiques coup sur coup sous Kennedy et Khrouchtchev',
        },
        {
          id: 'ev_chute_urss',
          title: 'Chute du Mur de Berlin, réunification allemande et dislocation de l\'URSS',
          periodId: 'gf_fin',
          hint: 'Effondrement final du bloc communiste est-européen',
        },
        {
          id: 'ev_truman_berlin',
          title: 'Doctrines Truman / Jdanov, plan Marshall, blocus de Berlin et création de l\'OTAN',
          periodId: 'gf_rupture',
          hint: 'Formation des deux blocs antagonistes au lendemain de la guerre',
        },
        {
          id: 'ev_salt_detente',
          title: 'Installation du « téléphone rouge » et premiers accords SALT de limitation des armes nucléaires',
          periodId: 'gf_detente',
          hint: 'Dialogue relatif entre les deux Grands après la peur nucléaire cubaine',
        },
      ],
    },
    correctAnswer: {
      ev_mur_cuba: 'gf_crises',
      ev_chute_urss: 'gf_fin',
      ev_truman_berlin: 'gf_rupture',
      ev_salt_detente: 'gf_detente',
    },
    ruleTitle: 'Chronologie de la Guerre froide (1947-1991)',
    explanation:
      '1947-1949 : rupture (doctrines Truman/Jdanov, plan Marshall 1947, blocus de Berlin 1948-49, OTAN 1949). 1961-1962 : construction du Mur de Berlin (août 1961) et crise de Cuba (oct. 1962). 1963-1975 : Détente (téléphone rouge 1963, accords SALT I 1972). 1989-1991 : chute du Mur (nov. 1989) et fin de l\'URSS (déc. 1991).',
    foxTip: 'Retiens les deux bornes exactes de la Guerre froide : 1947 (rupture Truman/Jdanov) ➔ 1991 (dislocation de l\'URSS).',
  },
  {
    id: 'dnb_hge_040',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'interactive_timeline',
    prompt: 'Place ces 4 grandes étapes de la construction européenne sur la bonne période de la frise :',
    textToSpeak: 'Place ces quatre grandes étapes de la construction européenne sur la frise chronologique.',
    timelinePayload: {
      periods: DNB_PERIODS_EUROPE,
      events: [
        {
          id: 'ev_maastricht_92',
          title: 'Signature du traité de Maastricht créant l\'Union européenne et la citoyenneté européenne',
          periodId: 'eu_maastricht',
          hint: 'Au lendemain de la fin de la Guerre froide, l\'Europe devient une union politique',
        },
        {
          id: 'ev_ceca_rome',
          title: 'Création de la CECA puis signature du traité de Rome fondant la CEE',
          periodId: 'eu_six',
          hint: 'Les 6 pays fondateurs lancent le marché commun',
        },
        {
          id: 'ev_est_2004',
          title: 'Adhésion de 10 nouveaux États (dont la Pologne et les pays baltes), réunifiant le continent',
          periodId: 'eu_est',
          hint: 'Intégration d\'anciens pays d\'Europe centrale et orientale',
        },
        {
          id: 'ev_euro_billets',
          title: 'Mise en circulation des pièces et des billets en euros dans 12 États membres',
          periodId: 'eu_euro',
          hint: 'Passage concret des citoyens européens à la monnaie unique',
        },
      ],
    },
    correctAnswer: {
      ev_maastricht_92: 'eu_maastricht',
      ev_ceca_rome: 'eu_six',
      ev_est_2004: 'eu_est',
      ev_euro_billets: 'eu_euro',
    },
    ruleTitle: 'Grandes étapes de la construction européenne (1951 à nos jours)',
    explanation:
      '1951 et 1957 : CECA puis traité de Rome (CEE des Six). 1973-1986 : élargissements au Royaume-Uni/Irlande/Danemark (1973), à la Grèce (1981), à l\'Espagne et au Portugal (1986). 1992 : traité de Maastricht (UE). 2002 : pièces et billets en euros. 2004-2013 : grand élargissement à l\'Europe centrale et orientale.',
    foxTip: 'Deux concepts à associer : « approfondissement » (plus d\'intégration : CEE ➔ UE ➔ Euro) et « élargissement » (de 6 pays en 1957 à 27 pays aujourd\'hui après le Brexit de 2020).',
  },

  // ============================================================================
  // HISTOIRE — THÈME 3 : FRANÇAISES ET FRANÇAIS DANS UNE RÉPUBLIQUE REPENSÉE (1944 À NOS JOURS)
  // ============================================================================
  {
    id: 'dnb_hge_041',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles réformes majeures refondent la démocratie et l\'État-providence en France à la Libération sous le GPRF (1944-1946) ?',
    textToSpeak: 'Quelles réformes majeures refondent la démocratie et l\'État-providence en France à la Libération ?',
    options: [
      'Le droit de vote et d\'éligibilité des femmes (1944), la création de la Sécurité sociale (1945) et la nationalisation de secteurs clés (Renault, EDF-GDF, banques)',
      'La suppression des syndicats, le retour au suffrage censitaire et la privatisation des mines',
      'L\'élection du Président au suffrage universel direct et le passage au quinquennat',
      'La séparation des Églises et de l\'État ainsi que les lois scolaires de Jules Ferry',
    ],
    correctAnswer:
      'Le droit de vote et d\'éligibilité des femmes (1944), la création de la Sécurité sociale (1945) et la nationalisation de secteurs clés (Renault, EDF-GDF, banques)',
    ruleTitle: '1944-1946 : refonder la République et la démocratie sociale (GPRF)',
    explanation:
      'Appliquant le programme du CNR, le Gouvernement provisoire de la République française (GPRF, dirigé par de Gaulle de 1944 à janvier 1946) rétablit la légalité républicaine, accorde le droit de vote aux femmes (ordonnance du 21 avril 1944 ; premier vote aux municipales d\'avril 1945), crée la Sécurité sociale (octobre 1945 : maladie, retraite, famille) et nationalise des entreprises stratégiques.',
    foxTip: '1944 = Droit de vote des Françaises (le suffrage devient enfin réellement universel !) ; 1945 = Création de la Sécurité sociale (État-providence).',
  },
  {
    id: 'dnb_hge_042',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Dans quel contexte naît la Ve République en 1958, et quelle réforme constitutionnelle majeure le général de Gaulle fait-il adopter par référendum en 1962 ?',
    textToSpeak: 'Dans quel contexte naît la Cinquième République en 1958, et quelle réforme est adoptée en 1962 ?',
    options: [
      'Dans le contexte de la crise du 13 mai 1958 liée à la guerre d\'Algérie qui emporte la IVe République ; en 1962 est adoptée l\'élection du Président de la République au suffrage universel direct',
      'À la suite de Mai 1968 ; en 1962 est votée la suppression du Sénat et du poste de Premier ministre',
      'Lors de la chute du Mur de Berlin ; en 1962 la durée du mandat présidentiel passe à deux ans',
      'Pendant le Front populaire ; en 1962 le droit de dissolution est retiré au chef de l\'État',
    ],
    correctAnswer:
      'Dans le contexte de la crise du 13 mai 1958 liée à la guerre d\'Algérie qui emporte la IVe République ; en 1962 est adoptée l\'élection du Président de la République au suffrage universel direct',
    ruleTitle: 'La fondation de la Ve République (1958) et la réforme de 1962',
    explanation:
      'Paralysée par l\'instabilité ministérielle et incapable de résoudre la guerre d\'Algérie (coup de force d\'Alger le 13 mai 1958), la IVe République rappelle de Gaulle, qui fait adopter par référendum le 28 septembre 1958 la Constitution de la Ve République renforçant le pouvoir exécutif. En octobre 1962, un nouveau référendum instaure l\'élection du Président au suffrage universel direct (appliquée pour la première fois en 1965).',
    foxTip: 'Deux dates institutionnelles capitales du Brevet : 1958 = Constitution de la Ve République ; 1962 = élection du Président au suffrage universel direct !',
  },
  {
    id: 'dnb_hge_043',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment se déroule la crise de Mai 1968 en France et quelles en sont les principales issues ?',
    textToSpeak: 'Comment se déroule la crise de Mai 1968 en France et quelles en sont les principales issues ?',
    options: [
      'Une triple crise étudiante, sociale (grève générale de près de 9 millions de salariés) et politique, débouchant sur les accords de Grenelle (hausse de 35 % du SMIG), la dissolution de l\'Assemblée et une libéralisation des mœurs',
      'Une guerre civile militaire qui renverse la Ve République et instaure une monarchie constitutionnelle',
      'Une révolte paysanne contre la PAC qui entraîne la sortie immédiate de la France de la CEE',
      'Une manifestation uniquement parisienne d\'une journée sans aucune conséquence sociale ni culturelle',
    ],
    correctAnswer:
      'Une triple crise étudiante, sociale (grève générale de près de 9 millions de salariés) et politique, débouchant sur les accords de Grenelle (hausse de 35 % du SMIG), la dissolution de l\'Assemblée et une libéralisation des mœurs',
    ruleTitle: 'Mai 1968 : une crise étudiante, sociale, politique et culturelle',
    explanation:
      'Partie des universités (Nanterre puis Quartier latin à Paris) où la jeunesse issue du baby-boom conteste l\'autorité traditionnelle, la révolte gagne les ouvriers (grève générale et occupations d\'usines). Les accords de Grenelle (27 mai 1968) augmentent fortement le SMIG (+35 %) et reconnaissent la section syndicale d\'entreprise ; de Gaulle dissout l\'Assemblée nationale (victoire de la droite en juin 1968), mais démissionnera en avril 1969 après l\'échec d\'un référendum.',
    foxTip: 'Retiens les 3 volets de Mai 68 : crise étudiante/culturelle + crise sociale (accords de Grenelle) + crise politique (dissolution).',
  },
  {
    id: 'dnb_hge_044',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles grandes réformes de société sont adoptées au milieu des années 1970 sous la présidence de Valéry Giscard d\'Estaing, notamment grâce à la ministre de la Santé Simone Veil ?',
    textToSpeak: 'Quelles grandes réformes de société sont adoptées en 1974 et 1975 sous la présidence de Valéry Giscard d\'Estaing ?',
    options: [
      'L\'abaissement de l\'âge de la majorité de 21 à 18 ans (1974), la légalisation de l\'interruption volontaire de grossesse — loi Veil (1975) et le divorce par consentement mutuel (1975)',
      'Le droit de vote des femmes, la création des congés payés et la nationalisation des chemins de fer',
      'L\'instauration du septennat présidentiel et le rétablissement de la censure de la presse',
      'La création des départements français et la rédaction du Code civil',
    ],
    correctAnswer:
      'L\'abaissement de l\'âge de la majorité de 21 à 18 ans (1974), la légalisation de l\'interruption volontaire de grossesse — loi Veil (1975) et le divorce par consentement mutuel (1975)',
    ruleTitle: 'Les mutations de la société française dans les années 1970 (Majorité à 18 ans, loi Veil)',
    explanation:
      'Accompagnant l\'émancipation des femmes (loi Neuwirth sur la contraception en 1967, autorité parentale conjointe en 1970) et des jeunes après Mai 68, les réformes de 1974-1975 abaissent la majorité civique et civile à 18 ans (juillet 1974), dépénalisent et encadrent médicalement l\'IVG (loi portée par Simone Veil, promulguée le 17 janvier 1975), instaurent le divorce par consentement mutuel et le collège unique (loi Haby, 1975).',
    foxTip: 'Repères incontournables : 1974 = majorité à 18 ans ; janvier 1975 = loi Simone Veil sur l\'IVG !',
  },
  {
    id: 'dnb_hge_045',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Que désigne-t-on par « première alternance » sous la Ve République le 10 mai 1981, et quelles réformes emblématiques l\'accompagnent ?',
    textToSpeak: 'Que désigne-t-on par première alternance le 10 mai 1981, et quelles réformes l\'accompagnent ?',
    options: [
      'L\'élection du socialiste François Mitterrand après 23 ans de gouvernements de droite, suivie de l\'abolition de la peine de mort (portée par Robert Badinter en 1981), de la 5e semaine de congés payés, de la retraite à 60 ans et des lois de décentralisation (1982)',
      'Le partage simultané de la présidence entre deux chefs d\'État élus le même jour',
      'Le retour du général de Gaulle au pouvoir pour instaurer une VIe République parlementaire',
      'La nomination d\'un Premier ministre communiste par Valéry Giscard d\'Estaing en 1978',
    ],
    correctAnswer:
      'L\'élection du socialiste François Mitterrand après 23 ans de gouvernements de droite, suivie de l\'abolition de la peine de mort (portée par Robert Badinter en 1981), de la 5e semaine de congés payés, de la retraite à 60 ans et des lois de décentralisation (1982)',
    ruleTitle: '1981 : l\'alternance politique et ses grandes réformes',
    explanation:
      'Le 10 mai 1981, l\'élection de François Mitterrand prouve que les institutions de la Ve République permettent le passage démocratique du pouvoir de la droite à la gauche (l\'alternance). Dès 1981-1982 sont votées l\'abolition de la peine de mort (loi Badinter, octobre 1981), la semaine de 39 heures, la 5e semaine de congés payés, la retraite à 60 ans, l\'autorisation des radios libres et les lois Defferre de décentralisation.',
    foxTip: 'Ne confonds pas « alternance » (changement de majorité politique à la tête de l\'État, ex. 1981) et « cohabitation » (un Président et un Premier ministre de camps politiques opposés, ex. 1986-1988 Mitterrand/Chirac) !',
  },
  {
    id: 'dnb_hge_046',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles évolutions institutionnelles et civiques majeures ont été adoptées en France en l\'an 2000 ?',
    textToSpeak: 'Quelles évolutions institutionnelles et civiques majeures ont été adoptées en France en l\'an 2000 ?',
    options: [
      'Le passage du septennat au quinquennat présidentiel (mandat de 5 ans) par référendum et la loi sur la parité favorisant l\'égal accès des femmes et des hommes aux mandats électoraux',
      'Le retour au mandat présidentiel de 7 ans et la suppression des élections municipales',
      'L\'abaissement du droit de vote à 14 ans et l\'instauration du vote obligatoire sous peine de prison',
      'La fusion de l\'Assemblée nationale et du Sénat en une chambre unique',
    ],
    correctAnswer:
      'Le passage du septennat au quinquennat présidentiel (mandat de 5 ans) par référendum et la loi sur la parité favorisant l\'égal accès des femmes et des hommes aux mandats électoraux',
    ruleTitle: 'L\'an 2000 : quinquennat présidentiel et loi sur la parité',
    explanation:
      'Après trois périodes de cohabitation (1986-1988, 1993-1995, 1997-2002 sous Jacques Chirac et Lionel Jospin), le référendum de septembre 2000 réduit le mandat du Président de la République de 7 ans (septennat) à 5 ans (quinquennat), aligné sur celui des députés pour limiter le risque de cohabitation. La même année, la loi du 6 juin 2000 impose la parité femmes-hommes sur la plupart des listes électorales.',
    foxTip: 'An 2000 = 2 réformes à retenir pour le Brevet : Quinquennat (mandat présidentiel de 5 ans) + Loi sur la parité politique femmes-hommes !',
  },
  {
    id: 'dnb_hge_047',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'interactive_timeline',
    prompt: 'Place ces 4 grands repères de l\'histoire politique et sociale de la France depuis 1944 sur la bonne période de la frise :',
    textToSpeak: 'Place ces quatre grands repères de l\'histoire de la France depuis 1944 sur la frise chronologique.',
    timelinePayload: {
      periods: DNB_PERIODS_FRANCE_1944,
      events: [
        {
          id: 'ev_1981_2000',
          title: 'Élection de F. Mitterrand (alternance), abolition de la peine de mort et instauration du quinquennat',
          periodId: 'fr_81_2002',
          hint: 'Alternances démocratiques, cohabitations et modernisation des institutions',
        },
        {
          id: 'ev_1944_45',
          title: 'Droit de vote des femmes et création de la Sécurité sociale',
          periodId: 'fr_gprf',
          hint: 'Mesures issues du programme du CNR au lendemain de la Libération',
        },
        {
          id: 'ev_1974_75',
          title: 'Majorité abaissée à 18 ans et loi Simone Veil légalisant l\'IVG',
          periodId: 'fr_70s',
          hint: 'Grandes réformes sociétales sous la présidence de V. Giscard d\'Estaing',
        },
        {
          id: 'ev_1958_68',
          title: 'Constitution de la Ve République, élection du Président au SUD et crise de Mai 68',
          periodId: 'fr_gaulle',
          hint: 'Refondation institutionnelle par le général de Gaulle puis contestation sociale',
        },
      ],
    },
    correctAnswer: {
      ev_1981_2000: 'fr_81_2002',
      ev_1944_45: 'fr_gprf',
      ev_1974_75: 'fr_70s',
      ev_1958_68: 'fr_gaulle',
    },
    ruleTitle: 'Repères de la République française de 1944 aux années 2000',
    explanation:
      '1944-1945 (GPRF) : vote des femmes et Sécurité sociale. 1958-1968 : Constitution de la Ve République (1958), suffrage universel direct présidentiel (1962), Mai 68. 1974-1975 : majorité à 18 ans et loi Veil. 1981-2000 : première alternance et abolition de la peine de mort (1981), parité et quinquennat (2000).',
    foxTip: 'Cette frise couvre tout le Thème 3 d\'Histoire de 3ème : idéal pour réussir l\'exercice de repères au Brevet !',
  },
  {
    id: 'dnb_hge_048',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'reorder_sentence',
    prompt: 'Remets ces 4 repères de l\'histoire de la République française dans l\'ordre chronologique (du plus ancien au plus récent) :',
    textToSpeak: 'Remets ces quatre repères de l\'histoire de la République française dans l\'ordre chronologique.',
    options: [
      'Loi Simone Veil sur l\'IVG',
      'Constitution de la Ve République',
      'Droit de vote des femmes',
      'Première alternance (F. Mitterrand) et abolition de la peine de mort',
    ],
    correctAnswer: [
      'Droit de vote des femmes',
      'Constitution de la Ve République',
      'Loi Simone Veil sur l\'IVG',
      'Première alternance (F. Mitterrand) et abolition de la peine de mort',
    ],
    ruleTitle: 'Chronologie politique et sociale de la France contemporaine',
    explanation:
      '1. 1944 : droit de vote des femmes. 2. 1958 : Constitution de la Ve République. 3. 1975 : loi Simone Veil sur l\'IVG. 4. 1981 : élection de François Mitterrand et abolition de la peine de mort.',
    foxTip: 'Associe immédiatement les dates repères : 1944 ➔ 1958 ➔ 1975 ➔ 1981 !',
  },

  // ============================================================================
  // PARTIE 2 : GÉOGRAPHIE — THÈME 1 : DYNAMIQUES TERRITORIALES DE LA FRANCE CONTEMPORAINE
  // ============================================================================
  {
    id: 'dnb_hge_049',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle part approximative de la population française vit aujourd\'hui dans un espace urbain ou sous l\'influence d\'une ville (aire d\'attraction des villes / aire urbaine) ?',
    textToSpeak: 'Quelle part approximative de la population française vit aujourd\'hui dans un espace urbain ou sous l\'influence d\'une ville ?',
    options: [
      'Environ 25 % de la population',
      'Environ 50 % de la population',
      'Plus de 80 % de la population (et plus de 90 % dans une aire d\'attraction des villes)',
      'Moins de 10 % de la population',
    ],
    correctAnswer:
      'Plus de 80 % de la population (et plus de 90 % dans une aire d\'attraction des villes)',
    ruleTitle: 'Une France fortement urbanisée',
    explanation:
      'En France, environ 81 % des habitants résident en ville (unités urbaines) et plus de 90 % vivent dans l\'aire d\'influence d\'une ville (aires urbaines / aires d\'attraction des villes définies par l\'INSEE). Les modes de vie urbains se sont diffusés sur la quasi-totalité du territoire.',
    foxTip: 'Chiffre clé à placer dans l\'introduction d\'un développement construit sur les aires urbaines : plus de 8 Français sur 10 vivent dans un espace urbain !',
  },
  {
    id: 'dnb_hge_050',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels sont les trois espaces concentriques qui composent le schéma classique d\'une aire urbaine en France ?',
    textToSpeak: 'Quels sont les trois espaces qui composent une aire urbaine en France ?',
    options: [
      'La ville-centre et sa banlieue (qui forment ensemble le pôle urbain), entourées par la couronne périurbaine',
      'Le centre historique, la zone industrielle maritime et la haute montagne',
      'La capitale nationale, les départements d\'outre-mer et les pays frontaliers',
      'Le village agricole, la forêt domaniale et le parc national',
    ],
    correctAnswer:
      'La ville-centre et sa banlieue (qui forment ensemble le pôle urbain), entourées par la couronne périurbaine',
    ruleTitle: 'La structure d\'une aire urbaine : pôle urbain et couronne périurbaine',
    explanation:
      'Une aire urbaine comprend : 1) le pôle urbain (offrant au moins 10 000 emplois), constitué de la ville-centre dense et de ses banlieues (pavillonnaires, grands ensembles, zones d\'activités) ; 2) la couronne périurbaine, formée de communes rurales sous influence urbaine dont au moins 40 % des actifs travaillent dans le pôle urbain.',
    foxTip: 'Pour ton croquis ou schéma au Brevet : Ville-centre + Banlieue = Pôle urbain ; autour = Couronne périurbaine ; flèches double sens = Mobilités pendulaires !',
  },
  {
    id: 'dnb_hge_051',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment appelle-t-on l\'extension des espaces urbains sur les campagnes environnantes, et quels problèmes environnementaux cela pose-t-il ?',
    textToSpeak: 'Comment appelle-t-on l\'extension des villes sur les campagnes environnantes, et quels problèmes cela pose-t-il ?',
    options: [
      'La désertification rurale ; elle provoque le reboisement intégral des centres-villes',
      'L\'étalement urbain (ou périurbanisation) ; il entraîne l\'artificialisation des terres agricoles, l\'allongement des déplacements en voiture et une hausse des émissions de gaz à effet de serre',
      'La littoralisation ; elle fait disparaître toutes les autoroutes françaises',
      'La gentrification ; elle transforme les banlieues en champs de blé intensifs',
    ],
    correctAnswer:
      'L\'étalement urbain (ou périurbanisation) ; il entraîne l\'artificialisation des terres agricoles, l\'allongement des déplacements en voiture et une hausse des émissions de gaz à effet de serre',
    ruleTitle: 'Périurbanisation et étalement urbain : causes et enjeux durables',
    explanation:
      'Attirés par des loyers/terrains moins chers et le désir d\'une maison individuelle avec jardin, de nombreux ménages s\'installent dans la couronne périurbaine. Cet étalement urbain grignote les terres agricoles (artificialisation des sols, mitage) et accroît la dépendance à l\'automobile.',
    foxTip: 'Terme géographique très valorisé au DNB : « l\'artificialisation des sols » (transformation de terres agricoles ou naturelles en lotissements, routes et zones commerciales).',
  },
  {
    id: 'dnb_hge_052',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Que désignent les « mobilités pendulaires » au sein d\'une aire urbaine ?',
    textToSpeak: 'Que désignent les mobilités pendulaires au sein d\'une aire urbaine ?',
    options: [
      'Les départs définitifs des retraités vers le littoral méditerranéen',
      'Les déplacements quotidiens aller-retour des habitants entre leur domicile (souvent en banlieue ou couronne périurbaine) et leur lieu de travail (souvent dans le pôle urbain)',
      'Les voyages touristiques internationaux pendant les vacances d\'été',
      'Les rotations maritimes de porte-conteneurs entre Le Havre et l\'Asie',
    ],
    correctAnswer:
      'Les déplacements quotidiens aller-retour des habitants entre leur domicile (souvent en banlieue ou couronne périurbaine) et leur lieu de travail (souvent dans le pôle urbain)',
    ruleTitle: 'Les mobilités pendulaires et l\'aménagement des transports urbains',
    explanation:
      'Comme le balancier d\'une pendule, des millions d\'actifs effectuent chaque matin et chaque soir le trajet domicile-travail. La prédominance de l\'automobile individuelle provoque saturation routière (embouteillages) et pollution atmosphérique, poussant les métropoles à développer transports en commun (tramways, RER, BHNS), parkings-relais et mobilités douces.',
    foxTip: 'Mobilités pendulaires = trajets quotidiens domicile ↔ travail !',
  },
  {
    id: 'dnb_hge_053',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qu\'est-ce que le phénomène de « métropolisation » qui marque le territoire français dans le contexte de la mondialisation ?',
    textToSpeak: 'Qu\'est-ce que le phénomène de métropolisation qui marque le territoire français ?',
    options: [
      'La concentration croissante des populations, des emplois hautement qualifiés, des richesses et des fonctions de commandement (politiques, économiques, culturelles) dans les plus grandes villes',
      'La construction d\'un métro souterrain dans tous les villages de moins de 500 habitants',
      'Le départ massif des sièges sociaux des grandes entreprises vers la haute montagne',
      'L\'interdiction de construire des immeubles de bureaux à Paris et à Lyon',
    ],
    correctAnswer:
      'La concentration croissante des populations, des emplois hautement qualifiés, des richesses et des fonctions de commandement (politiques, économiques, culturelles) dans les plus grandes villes',
    ruleTitle: 'La métropolisation et le poids dominant de Paris',
    explanation:
      'La mondialisation favorise les grandes métropoles bien connectées (aéroports internationaux, gares TGV, universités, quartiers d\'affaires comme La Défense). En France, le réseau urbain est macrocéphale : l\'aire urbaine de Paris (~13 millions d\'habitants, seule « ville mondiale » française) domine largement les métropoles régionales (Lyon, Marseille-Aix, Toulouse, Bordeaux, Lille, Nantes...).',
    foxTip: 'Pense à citer le quartier d\'affaires de La Défense (près de Paris) ou Euralille / La Part-Dieu (Lyon) pour illustrer les fonctions de commandement d\'une métropole !',
  },
  {
    id: 'dnb_hge_054',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles régions et métropoles françaises connaissent aujourd\'hui la plus forte croissance démographique et la plus grande attractivité ?',
    textToSpeak: 'Quelles régions et métropoles françaises connaissent aujourd\'hui la plus forte attractivité démographique ?',
    options: [
      'Uniquement les espaces ruraux isolés des Ardennes et du nord du Massif central',
      'Les métropoles des façades atlantique et méditerranéenne (Nantes, Rennes, Bordeaux, Toulouse, Montpellier) ainsi que Lyon, dynamisées par les hautes technologies et le cadre de vie (héliotropisme)',
      'Exclusivement les anciennes vallées minières et sidérurgiques sans reconversion',
      'Les zones de haute montagne situées au-dessus de 3 000 mètres d\'altitude',
    ],
    correctAnswer:
      'Les métropoles des façades atlantique et méditerranéenne (Nantes, Rennes, Bordeaux, Toulouse, Montpellier) ainsi que Lyon, dynamisées par les hautes technologies et le cadre de vie (héliotropisme)',
    ruleTitle: 'Inégale attractivité des métropoles : littoralisation et héliotropisme',
    explanation:
      'Les flux migratoires internes en France privilégient l\'Ouest atlantique et le Sud méditerranéen : on parle de littoralisation (attrait des côtes) et d\'héliotropisme (attrait des régions ensoleillées au cadre de vie agréable), combinés au dynamisme des emplois tertiaires et de haute technologie (ex. Toulouse, Bordeaux, Nantes, Montpellier, Lyon).',
    foxTip: 'Deux mots de vocabulaire géographique qui font la différence sur une copie de Brevet : « littoralisation » et « héliotropisme » !',
  },
  {
    id: 'dnb_hge_055',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qu\'est-ce qu\'un technopôle (ou pôle de compétitivité de haute technologie), comme Aerospace Valley à Toulouse ou Sophia-Antipolis près de Nice ?',
    textToSpeak: 'Qu\'est-ce qu\'un technopôle ou pôle de compétitivité comme Aerospace Valley à Toulouse ?',
    options: [
      'Un espace productif concentrant sur un même territoire entreprises innovantes de pointe, centres de recherche et universités/grandes écoles en synergie',
      'Une ancienne mine de charbon abandonnée et transformée en réserve naturelle fermée au public',
      'Un marché agricole local réservé uniquement à la vente directe de fruits et légumes',
      'Un port de pêche artisanale situé dans une île bretonne',
    ],
    correctAnswer:
      'Un espace productif concentrant sur un même territoire entreprises innovantes de pointe, centres de recherche et universités/grandes écoles en synergie',
    ruleTitle: 'Les espaces productifs industriels innovants : technopôles et pôles de compétitivité',
    explanation:
      'Face à la concurrence mondiale, l\'industrie française mise sur l\'innovation et la R&D (recherche-développement). Les pôles de compétitivité associent industries de pointe, laboratoires et universités avec le soutien de l\'État : par exemple Aerospace Valley à Toulouse (Airbus, spatial CNES, sous-traitants, écoles d\'ingénieurs), Sophia-Antipolis (numérique près de Nice) ou Paris-Saclay.',
    foxTip: 'Exemple parfait d\'espace productif industriel à développer au Brevet : Aerospace Valley à Toulouse (aéronautique Airbus + spatial + recherche universitaire, connecté à l\'Europe et au monde) !',
  },
  {
    id: 'dnb_hge_056',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle évolution ont connue les anciennes régions d\'industrie lourde du Nord et du Grand Est (mines, textile, sidérurgie) depuis les années 1970 ?',
    textToSpeak: 'Quelle évolution ont connue les anciennes régions d\'industrie lourde du Nord et du Grand Est depuis les années 1970 ?',
    options: [
      'Une désindustrialisation marquée (fermetures d\'usines, friches industrielles, chômage), suivie de politiques de reconversion vers l\'automobile, la logistique, le tertiaire ou la culture (ex. musée du Louvre-Lens)',
      'L\'ouverture de centaines de nouvelles mines de charbon employant la moitié des actifs français',
      'Une spécialisation exclusive dans la riziculture tropicale irriguée',
      'Aucune évolution : toutes les usines sidérurgiques de 1950 fonctionnent exactement à l\'identique',
    ],
    correctAnswer:
      'Une désindustrialisation marquée (fermetures d\'usines, friches industrielles, chômage), suivie de politiques de reconversion vers l\'automobile, la logistique, le tertiaire ou la culture (ex. musée du Louvre-Lens)',
    ruleTitle: 'Désindustrialisation et reconversion des anciens bassins industriels',
    explanation:
      'Frappés par la concurrence internationale et l\'épuisement des gisements depuis les années 1970, les bassins miniers, textiles et sidérurgiques des Hauts-de-France et de Lorraine ont connu une forte désindustrialisation. L\'État, l\'UE et les collectivités soutiennent leur reconversion (plateformes logistiques au carrefour européen, technopôles, Euratechnologies à Lille, tourisme culturel avec le Louvre-Lens ou le Centre Pompidou-Metz).',
    foxTip: 'En géographie des espaces industriels, oppose toujours : 1) anciens bassins en reconversion (Nord / Est), 2) métropoles et technopôles attractifs de l\'Ouest et du Sud, 3) ZIP littorales.',
  },
  {
    id: 'dnb_hge_057',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles régions françaises incarnent le modèle de l\'agriculture productiviste (intensive et fortement mécanisée) intégrée aux industries agroalimentaires ?',
    textToSpeak: 'Quelles régions françaises incarnent le modèle de l\'agriculture productiviste intégrée aux industries agroalimentaires ?',
    options: [
      'Le Bassin parisien / la Beauce (grandes cultures céréalières) et la Bretagne (élevage intensif hors-sol porcins, volailles et lait)',
      'La haute montagne alpine de Chamonix et les calanques rocheuses de Cassis',
      'Le quartier d\'affaires de La Défense et le plateau de Saclay',
      'Les îlots coralliens inhabités du Pacifique Sud',
    ],
    correctAnswer:
      'Le Bassin parisien / la Beauce (grandes cultures céréalières) et la Bretagne (élevage intensif hors-sol porcins, volailles et lait)',
    ruleTitle: 'Les espaces productifs agricoles : puissance productiviste et limites environnementales',
    explanation:
      'La France est la 1re puissance agricole de l\'Union européenne. L\'agriculture productiviste recherche de hauts rendements grâce à la mécanisation, aux engrais/pesticides et à l\'intégration dans la filière agroalimentaire : openfields céréaliers de la Beauce (« grenier à blé » exportateur) et élevage intensif breton. Mais ce modèle génère des pollutions (nitrates et marées vertes en Bretagne, atteinte à la biodiversité).',
    foxTip: 'Deux exemples précis d\'agriculture productiviste au Brevet : la Beauce (céréales intensives) et la Bretagne (élevage intensif hors-sol + agroalimentaire) !',
  },
  {
    id: 'dnb_hge_058',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles orientations permettent aujourd\'hui aux espaces agricoles français de concilier haute valeur ajoutée et développement durable ?',
    textToSpeak: 'Quelles orientations permettent aujourd\'hui aux espaces agricoles français de concilier valeur ajoutée et développement durable ?',
    options: [
      'Les cultures spécialisées sous labels de qualité (AOP/AOC comme les grands vignobles de Champagne, Bordeaux ou Bourgogne), l\'essor de l\'agriculture biologique et les circuits courts (AMAP, vente directe)',
      'L\'abandon total de la viticulture et de l\'élevage laitier sur l\'ensemble du territoire',
      'L\'utilisation illimitée d\'engrais chimiques et l\'assèchement de toutes les zones humides',
      'Le remplacement de toutes les exploitations familiales par des mines à ciel ouvert',
    ],
    correctAnswer:
      'Les cultures spécialisées sous labels de qualité (AOP/AOC comme les grands vignobles de Champagne, Bordeaux ou Bourgogne), l\'essor de l\'agriculture biologique et les circuits courts (AMAP, vente directe)',
    ruleTitle: 'Agriculture de qualité (AOP/AOC), agriculture biologique et circuits courts',
    explanation:
      'À côté du modèle productiviste, la France valorise ses terroirs grâce aux labels AOP/AOC (vins de Champagne, du Bordelais ou de Bourgogne, fromages) très exportés dans le monde, tout en développant l\'agriculture raisonnée ou biologique (label AB) et les circuits courts de proximité répondant aux attentes des consommateurs.',
    foxTip: 'Pour nuancer ton développement sur les espaces agricoles : 1) modèle productiviste intégré à la mondialisation, 2) cultures spécialisées à haute valeur ajoutée (vignobles AOP), 3) transition durable (bio, circuits courts).',
  },
  {
    id: 'dnb_hge_059',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle place occupe le secteur tertiaire (services, commerces, tourisme) dans l\'emploi en France, et quel est le rang mondial de la France pour l\'accueil de touristes internationaux ?',
    textToSpeak: 'Quelle place occupe le secteur tertiaire dans l\'emploi en France, et quel est le rang touristique mondial de la France ?',
    options: [
      'Près de 80 % des emplois français ; la France est la 1re destination touristique mondiale en nombre de visiteurs internationaux',
      'Environ 15 % des emplois français ; la France est classée au 45e rang touristique mondial',
      'Moins de 5 % des emplois français ; le tourisme international est interdit sur les littoraux',
      'Environ 40 % des emplois français, loin derrière le secteur agricole primaire',
    ],
    correctAnswer:
      'Près de 80 % des emplois français ; la France est la 1re destination touristique mondiale en nombre de visiteurs internationaux',
    ruleTitle: 'Les espaces productifs de services et touristiques en France',
    explanation:
      'L\'économie française est fortement tertiarisée (~78 à 80 % des actifs). Les services supérieurs se concentrent dans les métropoles (quartier d\'affaires de La Défense : 1er quartier d\'affaires européen). Première destination touristique mondiale (~90 à 100 millions de visiteurs étrangers/an), la France s\'appuie sur Paris, ses littoraux (Côte d\'Azur, Atlantique), ses stations de ski alpines, son patrimoine (châteaux de la Loire, Mont-Saint-Michel) et ses parcs de loisirs (Disneyland Paris, Futuroscope).',
    foxTip: 'Exemples clés d\'espaces productifs tertiaires/touristiques : La Défense (affaires), Disneyland Paris ou Courchevel / Côte d\'Azur (tourisme) !',
  },
  {
    id: 'dnb_hge_060',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qu\'est-ce qu\'une ZIP (Zone industrialo-portuaire) comme Le Havre (Haropa), Marseille-Fos ou Dunkerque ?',
    textToSpeak: 'Qu\'est-ce qu\'une zone industrialo-portuaire comme Le Havre ou Marseille-Fos ?',
    options: [
      'Un espace littoral associant installations portuaires à grand tirant d\'eau (porte-conteneurs, pétroliers), industries lourdes ou chimiques et plateformes logistiques connectées à l\'arrière-pays',
      'Une station balnéaire exclusivement réservée aux bateaux à voile de plaisance',
      'Une zone de montagne protégée où toute activité industrielle est proscrite',
      'Un aéroport régional intérieur destiné aux vols domestiques courts',
    ],
    correctAnswer:
      'Un espace littoral associant installations portuaires à grand tirant d\'eau (porte-conteneurs, pétroliers), industries lourdes ou chimiques et plateformes logistiques connectées à l\'arrière-pays',
    ruleTitle: 'Les ZIP : interfaces maritimes des espaces productifs dans la mondialisation',
    explanation:
      'Dans le contexte de la mondialisation et de la maritimisation des échanges, les grandes ZIP françaises (Haropa Le Havre-Rouen-Paris, Marseille-Fos, Dunkerque, Saint-Nazaire) importent matières premières et hydrocarbures, les transforment sur place (raffinage, pétrochimie, sidérurgie) et redistribuent les conteneurs vers l\'hinterland (arrière-pays) par rail, fleuve et autoroute.',
    foxTip: 'ZIP = interface maritime connectant les espaces productifs français et européens au commerce mondial !',
  },
  {
    id: 'dnb_hge_061',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment définit-on en France un « espace de faible densité » et où se situe principalement cet ensemble sur la carte métropolitaine ?',
    textToSpeak: 'Comment définit-on en France un espace de faible densité et où se situe-t-il principalement ?',
    options: [
      'Un espace comptant moins de 30 habitants par km², formant notamment la « diagonale des faibles densités » qui s\'étire des Ardennes aux Pyrénées en passant par le Massif central (ainsi que les Alpes du Sud et l\'intérieur de la Corse)',
      'Un espace comptant entre 500 et 2 000 habitants par km², situé uniquement le long de la vallée du Rhône et sur la Côte d\'Azur',
      'Un espace totalement inhabité correspondant au bassin de l\'Île-de-France',
      'Uniquement les îles bretonnes et la façade maritime des Hauts-de-France',
    ],
    correctAnswer:
      'Un espace comptant moins de 30 habitants par km², formant notamment la « diagonale des faibles densités » qui s\'étire des Ardennes aux Pyrénées en passant par le Massif central (ainsi que les Alpes du Sud et l\'intérieur de la Corse)',
    ruleTitle: 'Les espaces de faible densité (< 30 hab./km²) en France',
    explanation:
      'Alors que la densité moyenne en France métropolitaine avoisine 120 hab./km², les espaces de faible densité (< 30 hab./km²) couvrent plus de 40 % du territoire mais n\'abritent qu\'environ 6,5 % de la population. Ils dessinent la « diagonale des faibles densités » du nord-est (Ardennes, Meuse, Champagne sèche) au sud-ouest intérieur en traversant le Morvan, le Limousin, le Massif central (Lozère, Cantal) jusqu\'aux Pyrénées.',
    foxTip: 'Au Brevet, utilise l\'expression officielle « diagonale des faibles densités » plutôt que « diagonale du vide » (jugée trop péjorative car ces espaces ont aussi des dynamiques et des atouts) !',
  },
  {
    id: 'dnb_hge_062',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles sont les principales fragilités auxquelles sont confrontés certains espaces ruraux isolés de faible densité en France ?',
    textToSpeak: 'Quelles sont les principales fragilités auxquelles sont confrontés certains espaces ruraux isolés de faible densité ?',
    options: [
      'Le vieillissement démographique, la déprise agricole, le recul des services publics de proximité, la « désertification médicale » et parfois la fracture numérique (« zones blanches »)',
      'La surpopulation extrême, le manque d\'espaces naturels et la saturation quotidienne des lignes de métro',
      'La concentration excessive des sièges sociaux du CAC 40 et des ministères',
      'L\'interdiction légale d\'y pratiquer le tourisme ou l\'agriculture',
    ],
    correctAnswer:
      'Le vieillissement démographique, la déprise agricole, le recul des services publics de proximité, la « désertification médicale » et parfois la fracture numérique (« zones blanches »)',
    ruleTitle: 'Contraintes et fragilités des espaces de faible densité',
    explanation:
      'L\'exode rural ancien et le départ des jeunes pour les études ou l\'emploi ont entraîné un vieillissement marqué dans certaines campagnes isolées (Creuse, Cantal, Meuse). La faible population fragilise le maintien des écoles, maternités, bureaux de poste, commerces et médecins (déserts médicaux), auxquels l\'État répond par les maisons France Services, les maisons de santé pluridisciplinaires et le déploiement de la fibre/4G.',
    foxTip: 'Deux expressions clés pour décrire ces fragilités : « désertification médicale » et « fracture numérique » (zones blanches) !',
  },
  {
    id: 'dnb_hge_063',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qui appelle-t-on les « néoruraux » et quels atouts attirent de nouveaux habitants et visiteurs dans de nombreux espaces de faible densité ?',
    textToSpeak: 'Qui appelle-t-on les néoruraux et quels atouts valorisent les espaces de faible densité ?',
    options: [
      'D\'anciens citadins qui choisissent de s\'installer durablement à la campagne (cadre de vie préservé, immobilier abordable, télétravail, reconversion), complétant le dynamisme du tourisme vert, des parcs nationaux/régionaux et de l\'agriculture de terroir',
      'Des agriculteurs qui quittent définitivement leur village pour aller travailler dans une usine en centre-ville',
      'Des touristes étrangers qui ne passent que deux heures dans un aéroport parisien',
      'Des étudiants qui résident uniquement dans des tours universitaires au cœur des métropoles',
    ],
    correctAnswer:
      'D\'anciens citadins qui choisissent de s\'installer durablement à la campagne (cadre de vie préservé, immobilier abordable, télétravail, reconversion), complétant le dynamisme du tourisme vert, des parcs nationaux/régionaux et de l\'agriculture de terroir',
    ruleTitle: 'Renouveau et atouts des espaces de faible densité (néoruraux, tourisme vert)',
    explanation:
      'Loin d\'être tous en déclin, beaucoup d\'espaces de faible densité (notamment au sud de la diagonale : Cévennes, Périgord, Drôme, Lot, Aveyron) gagnent des habitants grâce à l\'arrivée de néoruraux (actifs en télétravail, artisans, porteurs de projets agro-écologiques, retraités). Leurs atouts reposent sur la qualité paysagère (11 parcs nationaux comme les Cévennes ou la Vanoise, PNR), le tourisme vert ou blanc (stations de ski) et les produits AOP.',
    foxTip: 'Définition indispensable du Brevet : Néoruraux = citadins qui quittent la ville pour venir s\'installer à la campagne !',
  },
  {
    id: 'dnb_hge_064',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qu\'appelle-t-on un « conflit d\'usage » dans un espace rural ou périurbain ?',
    textToSpeak: 'Qu\'appelle-t-on un conflit d\'usage dans un espace rural ou périurbain ?',
    options: [
      'Une rivalité ou opposition entre différents acteurs (agriculteurs, néoruraux, touristes, chasseurs, défenseurs de l\'environnement, élus) autour de l\'utilisation ou de l\'aménagement d\'un même espace',
      'Une guerre frontalière militaire entre deux États membres de l\'Union européenne',
      'Une panne informatique temporaire sur le réseau ferroviaire à grande vitesse',
      'Un accord unanime signé entre une mairie et une entreprise locale',
    ],
    correctAnswer:
      'Une rivalité ou opposition entre différents acteurs (agriculteurs, néoruraux, touristes, chasseurs, défenseurs de l\'environnement, élus) autour de l\'utilisation ou de l\'aménagement d\'un même espace',
    ruleTitle: 'La multifonctionnalité des campagnes et les conflits d\'usage',
    explanation:
      'Les campagnes françaises sont devenues multifonctionnelles (fonctions agricole, résidentielle, récréative/touristique et environnementale). Cette cohabitation peut générer des conflits d\'usage : nuisances agricoles reprochées par des néoruraux, partage de la ressource en eau (retenues / irrigation), implantation d\'éoliennes, fréquentation touristique dans un parc naturel ou retour de grands prédateurs (loup, ours) face au pastoralisme.',
    foxTip: 'Penser aux « conflits d\'usage » montre au correcteur du Brevet que tu maîtrises le raisonnement géographique par acteurs !',
  },
  {
    id: 'dnb_hge_065',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'reorder_sentence',
    prompt: 'Du cœur de l\'agglomération vers les campagnes éloignées, remets dans l\'ordre spatial les 4 espaces traversés lorsque l\'on quitte le centre d\'une grande aire urbaine :',
    textToSpeak: 'Du cœur de l\'agglomération vers les campagnes éloignées, remets dans l\'ordre les quatre espaces traversés.',
    options: [
      'Couronne périurbaine',
      'Ville-centre',
      'Espace rural de faible densité',
      'Banlieue du pôle urbain',
    ],
    correctAnswer: [
      'Ville-centre',
      'Banlieue du pôle urbain',
      'Couronne périurbaine',
      'Espace rural de faible densité',
    ],
    ruleTitle: 'Le gradient urbain-rural autour d\'une métropole française',
    explanation:
      'En partant du centre vers l\'extérieur, on traverse successivement : 1. la ville-centre, 2. la banlieue (formant avec la ville-centre le pôle urbain), 3. la couronne périurbaine (communes sous influence urbaine marquées par les mobilités pendulaires), puis 4. l\'espace rural hors influence directe des grandes villes.',
    foxTip: 'Visualise les cercles concentriques de ton schéma d\'aire urbaine : Centre ➔ Banlieue ➔ Couronne périurbaine ➔ Rural !',
  },

  // ============================================================================
  // GÉOGRAPHIE — THÈME 2 : POURQUOI ET COMMENT AMÉNAGER LE TERRITOIRE ?
  // ============================================================================
  {
    id: 'dnb_hge_066',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels sont les trois grands objectifs des politiques d\'aménagement du territoire en France aujourd\'hui ?',
    textToSpeak: 'Quels sont les trois grands objectifs des politiques d\'aménagement du territoire en France aujourd\'hui ?',
    options: [
      'Réduire les inégalités territoriales et sociales (équité), renforcer la compétitivité et l\'attractivité économique des territoires, et promouvoir le développement durable (transition écologique)',
      'Concentrer 100 % des habitants, des hôpitaux et des emplois uniquement à l\'intérieur de Paris intra-muros',
      'Supprimer tous les réseaux de transport ferroviaire et fermer les façades maritimes',
      'Interdire l\'intervention des régions, des communes et de l\'Union européenne dans les projets locaux',
    ],
    correctAnswer:
      'Réduire les inégalités territoriales et sociales (équité), renforcer la compétitivité et l\'attractivité économique des territoires, et promouvoir le développement durable (transition écologique)',
    ruleTitle: 'Pourquoi aménager le territoire ? Compétitivité, cohésion et durabilité',
    explanation:
      'Face aux déséquilibres créés par la métropolisation et la désindustrialisation, l\'aménagement du territoire vise à : 1) assurer la cohésion et l\'égalité d\'accès aux services publics/numériques partout (y compris dans les quartiers prioritaires de la politique de la ville, les campagnes isolées et l\'outre-mer) ; 2) soutenir la compétitivité face à la mondialisation ; 3) accélérer la transition écologique.',
    foxTip: 'Les 3 piliers à citer pour tout sujet d\'aménagement : Égalité/cohésion territoriale + Compétitivité économique + Développement durable !',
  },
  {
    id: 'dnb_hge_067',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels sont les principaux acteurs publics et privés qui participent aujourd\'hui au financement et à la réalisation d\'un grand projet d\'aménagement en France ?',
    textToSpeak: 'Quels sont les principaux acteurs qui participent à un projet d\'aménagement du territoire en France ?',
    options: [
      'Uniquement le Président de la République décidant seul sans budget local ni concertation',
      'Une pluralité d\'acteurs à différentes échelles : l\'Union européenne (fonds FEDER), l\'État (ANCT), les collectivités territoriales (régions, départements, intercommunalités/communes), les entreprises privées et les citoyens (concertation/débat public)',
      'Uniquement les banques étrangères américaines et japonaises',
      'Exclusivement les associations sportives municipales',
    ],
    correctAnswer:
      'Une pluralité d\'acteurs à différentes échelles : l\'Union européenne (fonds FEDER), l\'État (ANCT), les collectivités territoriales (régions, départements, intercommunalités/communes), les entreprises privées et les citoyens (concertation/débat public)',
    ruleTitle: 'Les acteurs multi-échelles de l\'aménagement du territoire',
    explanation:
      'Depuis la décentralisation et l\'intégration européenne, l\'État n\'est plus le seul aménageur : il pilote les grandes orientations (via l\'ANCT — Agence nationale de la cohésion des territoires) en cofinançant les projets avec l\'UE (fonds structurels comme le FEDER), les régions, les départements, les intercommunalités (EPCI/métropoles), des partenaires privés (concessions, PPP) et en consultant les citoyens (CNDP).',
    foxTip: 'Méthode Brevet : classe toujours les acteurs par échelle géographique : Européenne (UE/FEDER) ➔ Nationale (État) ➔ Régionale/Locale (Région, Département, Intercommunalité, Commune) + Entreprises & Citoyens !',
  },
  {
    id: 'dnb_hge_068',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qu\'est-ce que la « décentralisation » engagée en France à partir de 1982 et renforcée en 2003 et 2015 (loi NOTRe) ?',
    textToSpeak: 'Qu\'est-ce que la décentralisation engagée en France depuis 1982 ?',
    options: [
      'Le transfert de compétences, de pouvoirs décisionnels et de moyens financiers de l\'État central vers les collectivités territoriales élues (communes, départements, régions)',
      'Le déménagement obligatoire de tous les ministères parisiens dans des villages alpins',
      'La suppression des régions et des maires au profit de gouverneurs militaires',
      'La vente des musées nationaux à des entreprises multinationales',
    ],
    correctAnswer:
      'Le transfert de compétences, de pouvoirs décisionnels et de moyens financiers de l\'État central vers les collectivités territoriales élues (communes, départements, régions)',
    ruleTitle: 'La décentralisation et les 18 régions françaises (13 en métropole + 5 DROM)',
    explanation:
      'Lancée par les lois Defferre (1982), inscrite dans la Constitution (2003) et approfondie par la loi NOTRe (2015), la décentralisation transfère des compétences de l\'État aux collectivités élues. Depuis 2016, la France compte 18 régions (13 en métropole, agrandies pour peser à l\'échelle européenne, et 5 régions d\'outre-mer) chargées notamment du développement économique, de l\'aménagement durable, des lycées et des transports régionaux.',
    foxTip: 'Ne confonds pas « décentralisation » (transfert de pouvoirs à des collectivités élues comme la région) et « délocalisation » (déplacement d\'une usine par une entreprise vers un autre pays) !',
  },
  {
    id: 'dnb_hge_069',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment est organisé le réseau français de lignes à grande vitesse (LGV / TGV) et quelle critique géographique lui adresse-t-on parfois ?',
    textToSpeak: 'Comment est organisé le réseau français de lignes à grande vitesse et quelle limite présente-t-il ?',
    options: [
      'Il est organisé en étoile principalement centrée sur Paris : il rapproche les grandes métropoles (ex. Bordeaux à 2 h de Paris), mais peut accentuer la polarisation parisienne et délaisser les villes moyennes ou territoires ruraux intermédiaires (« effet tunnel »)',
      'Il relie uniquement les petits villages de montagne entre eux sans jamais desservir Paris ni Lyon',
      'Il est exclusivement réservé au transport de charbon et interdit aux voyageurs',
      'Il couvre de manière strictement identique chaque commune de France métropolitaine et d\'outre-mer',
    ],
    correctAnswer:
      'Il est organisé en étoile principalement centrée sur Paris : il rapproche les grandes métropoles (ex. Bordeaux à 2 h de Paris), mais peut accentuer la polarisation parisienne et délaisser les villes moyennes ou territoires ruraux intermédiaires (« effet tunnel »)',
    ruleTitle: 'Les réseaux de transport (LGV, autoroutes) et l\'inégalité d\'accessibilité',
    explanation:
      'Les réseaux autoroutier et LGV (ex. LGV Sud Europe Atlantique Paris-Bordeaux ouverte en 2017) dessinent une architecture radioconcentrique (en étoile depuis Paris) qui renforce les métropoles et les relie au réseau européen (Eurostar, Thalys/Eurostar Nord, Lyon-Turin en projet). Toutefois, les territoires traversés sans arrêt subissent l\'« effet tunnel » et les liaisons transversales de province à province restent plus lentes.',
    foxTip: 'Exemple concret d\'aménagement national très apprécié au DNB : la LGV SEA (Tours-Bordeaux), qui met Bordeaux à 2h04 de Paris (coût ~7,8 milliards €, cofinancé par État, UE, collectivités et concessionnaire privé LISEA) !',
  },
  {
    id: 'dnb_hge_070',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels aménagements locaux visent à réduire les fractures sociales et l\'empreinte écologique à l\'intérieur des aires urbaines françaises ?',
    textToSpeak: 'Quels aménagements locaux visent à réduire les fractures sociales et l\'empreinte écologique dans les villes françaises ?',
    options: [
      'La rénovation urbaine des quartiers prioritaires (ANRU : mixité sociale, transports, services), la création d\'écoquartiers économes en énergie et le développement de transports collectifs propres (tramways, pistes cyclables)',
      'La construction d\'autoroutes urbaines à 8 voies au milieu des centres historiques piétons',
      'La suppression de tous les logements sociaux et des parcs urbains végétalisés',
      'L\'obligation pour chaque habitant d\'utiliser une voiture individuelle diesel pour tout trajet de moins de 2 km',
    ],
    correctAnswer:
      'La rénovation urbaine des quartiers prioritaires (ANRU : mixité sociale, transports, services), la création d\'écoquartiers économes en énergie et le développement de transports collectifs propres (tramways, pistes cyclables)',
    ruleTitle: 'Aménager des villes plus durables et plus solidaires',
    explanation:
      'À l\'échelle locale, la politique de la ville (via l\'ANRU — Agence nationale pour la rénovation urbaine) réhabilite et désenclave les quartiers prioritaires en difficulté (chômage élevé, habitat dégradé). Parallèlement, les métropoles luttent contre l\'étalement urbain en densifiant la ville sur elle-même (friches réhabilitées en écoquartiers comme Confluence à Lyon ou Clichy-Batignolles à Paris) et en favorisant les mobilités décarbonées.',
    foxTip: 'Cite un exemple précis d\'écoquartier (ex. Lyon-Confluence, Bordeaux Bastide-Niel, Grenoble De Bonne) pour illustrer l\'aménagement urbain durable !',
  },
  {
    id: 'dnb_hge_071',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels sont les cinq DROM (Départements et régions d\'outre-mer) français où s\'appliquent les mêmes lois qu\'en métropole et qui ont le statut de RUP (Régions ultrapériphériques) de l\'Union européenne ?',
    textToSpeak: 'Quels sont les cinq départements et régions d\'outre-mer français ?',
    options: [
      'La Guadeloupe, la Martinique, la Guyane, La Réunion et Mayotte',
      'La Corse, la Sardaigne, les Baléares, Madère et les Açores',
      'Le Québec, l\'Algérie, le Sénégal, Madagascar et le Viêt Nam',
      'Tahiti, la Nouvelle-Calédonie, Saint-Pierre-et-Miquelon, Monaco et Andorre',
    ],
    correctAnswer: 'La Guadeloupe, la Martinique, la Guyane, La Réunion et Mayotte',
    ruleTitle: 'Localiser et distinguer les territoires ultramarins français (DROM et COM)',
    explanation:
      'Peuplés d\'environ 2,8 millions d\'habitants, les territoires ultramarins comprennent : 1) les 5 DROM (Guadeloupe et Martinique dans les Antilles, Guyane en Amérique du Sud, La Réunion et Mayotte dans l\'océan Indien), qui font pleinement partie de l\'UE en tant que RUP ; 2) les COM (Polynésie française, Wallis-et-Futuna, Saint-Pierre-et-Miquelon, Saint-Martin, Saint-Barthélemy), la Nouvelle-Calédonie (statut particulier) et les TAAF (terres australes et antarctiques inhabitées).',
    foxTip: 'Moyen mnémotechnique pour les 5 DROM : 3 en Atlantique/Amérique (Guadeloupe, Martinique, Guyane) + 2 dans l\'océan Indien (La Réunion, Mayotte) !',
  },
  {
    id: 'dnb_hge_072',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles contraintes géographiques et naturelles majeures caractérisent la plupart des territoires ultramarins français ?',
    textToSpeak: 'Quelles contraintes géographiques et naturelles caractérisent la plupart des territoires ultramarins français ?',
    options: [
      'L\'éloignement de la métropole ( milliers de kilomètres), l\'insularité (sauf la Guyane couverte par la forêt équatoriale), des reliefs montagneux volcaniques contraignants et une forte exposition aux aléas naturels (cyclones tropicaux, séismes, éruptions)',
      'Un climat polaire glacial permanent dans l\'ensemble des Antilles et à La Réunion',
      'L\'absence totale de littoral maritime et l\'enclavement au centre du continent eurasiatique',
      'Un relief intégralement plat et désertique dépourvu de toute végétation et de toute ressource en eau',
    ],
    correctAnswer:
      'L\'éloignement de la métropole ( milliers de kilomètres), l\'insularité (sauf la Guyane couverte par la forêt équatoriale), des reliefs montagneux volcaniques contraignants et une forte exposition aux aléas naturels (cyclones tropicaux, séismes, éruptions)',
    ruleTitle: 'Contraintes physiques et aléas naturels des territoires ultramarins',
    explanation:
      'Situés à 7 000 à 17 000 km de Paris, les territoires ultramarins cumulent éloignement et exigüité insulaire (concentration des populations et des routes sur d\'étroits littoraux autour de volcans actifs comme le Piton de la Fournaise à La Réunion ou la montagne Pelée en Martinique, exception faite de l\'immense Guyane amazonienne). La prévention des risques naturels (cyclones, tsunamis, séismes) y est un enjeu majeur d\'aménagement.',
    foxTip: 'Attention à l\'exception géographique classique au Brevet : tous les territoires ultramarins habitées sont des îles SAUF la Guyane (située sur le continent sud-américain, frontalière du Brésil et du Suriname) !',
  },
  {
    id: 'dnb_hge_073',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelles difficultés socio-économiques persistent dans les DROM et qu\'appelle-t-on le principe de « continuité territoriale » ?',
    textToSpeak: 'Quelles difficultés socio-économiques persistent dans les DROM et qu\'appelle-t-on la continuité territoriale ?',
    options: [
      'Un taux de chômage et de pauvreté plus élevé qu\'en métropole ainsi qu\'une vie chère liée à la dépendance aux importations ; la continuité territoriale désigne les aides publiques (transports, câbles numériques, services publics) visant à relier l\'outre-mer à l\'Hexagone et à réduire les inégalités',
      'Une pénurie totale de main-d\'œuvre avec 0 % de chômage ; la continuité territoriale consiste à construire un pont routier transatlantique entre Brest et la Guadeloupe',
      'L\'absence d\'écoles, d\'hôpitaux et d\'euros dans les DROM ; la continuité territoriale interdit les liaisons aériennes',
      'Une économie reposant uniquement sur l\'exportation de blé et de charbon vers l\'Hexagone',
    ],
    correctAnswer:
      'Un taux de chômage et de pauvreté plus élevé qu\'en métropole ainsi qu\'une vie chère liée à la dépendance aux importations ; la continuité territoriale désigne les aides publiques (transports, câbles numériques, services publics) visant à relier l\'outre-mer à l\'Hexagone et à réduire les inégalités',
    ruleTitle: 'Spécificités socio-économiques de l\'outre-mer et continuité territoriale',
    explanation:
      'L\'étroitesse des marchés locaux et l\'éloignement entraînent un surcoût des produits importés (« vie chère ») et un chômage élevé (souvent deux à trois fois supérieur à la moyenne métropolitaine, surtout chez les jeunes). L\'État (aide à la mobilité LADOM, défiscalisation, infrastructures sanitaires/scolaires) et l\'Union européenne (fonds FEDER/FEADER pour les RUP) financent le rattrapage et la continuité territoriale.',
    foxTip: 'Exemple remarquable d\'aménagement ultramarin à citer : la Nouvelle Route du Littoral (NRL) à La Réunion (viaduc maritime sécurisant la liaison Saint-Denis / La Possession face aux éboulements de falaise et à la houle cyclonique, cofinancé par la Région, l\'État et l\'UE).',
  },
  {
    id: 'dnb_hge_074',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels atouts exceptionnels les territoires ultramarins apportent-ils à la puissance et au rayonnement de la France et de l\'Union européenne dans le monde ?',
    textToSpeak: 'Quels atouts exceptionnels les territoires ultramarins apportent-ils à la France et à l\'Union européenne ?',
    options: [
      'Une présence géostratégique sur 3 océans, le 2e domaine maritime mondial (ZEE de plus de 10 millions de km²), une biodiversité unique, le tourisme tropical et le Centre spatial guyanais de Kourou',
      'Les plus grandes réserves mondiales de pétrole du Moyen-Orient et de gaz sibérien',
      'Le monopole mondial de la fabrication de microprocesseurs informatiques',
      'Une frontière terrestre directe avec la Chine, l\'Inde et la Russie',
    ],
    correctAnswer:
      'Une présence géostratégique sur 3 océans, le 2e domaine maritime mondial (ZEE de plus de 10 millions de km²), une biodiversité unique, le tourisme tropical et le Centre spatial guyanais de Kourou',
    ruleTitle: 'Les territoires ultramarins : des atouts mondiaux pour la France et l\'UE',
    explanation:
      'Grâce à l\'outre-mer (97 % de la ZEE française !), la France possède la 2e Zone économique exclusive mondiale (~10,2 millions de km², juste derrière les États-Unis), dispose de bases militaires sur les océans Atlantique, Indien et Pacifique, abrite 80 % de la biodiversité nationale (récifs coralliens, forêt amazonienne), exporte nickel calédonien ou productions tropicales (banane, canne à sucre) et lance les fusées européennes Ariane depuis Kourou en Guyane.',
    foxTip: 'Chiffre choc pour le Brevet : l\'outre-mer représente **97 %** de la ZEE française, propulsant la France au **2e rang maritime mondial** !',
  },
  {
    id: 'dnb_hge_075',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qu\'est-ce qu\'une ZEE (Zone économique exclusive) selon le droit international de la mer ?',
    textToSpeak: 'Qu\'est-ce qu\'une zone économique exclusive selon le droit international de la mer ?',
    options: [
      'Un espace maritime s\'étendant jusqu\'à 200 milles marins (environ 370 km) des côtes d\'un État, dans lequel celui-ci dispose de droits souverains pour explorer, exploiter et protéger les ressources (pêche, énergies, fonds marins)',
      'Une zone portuaire terrestre fermée par des barbelés et exonérée de toute taxe douanière',
      'Un espace maritime où la navigation de tous les navires étrangers est strictement interdite',
      'L\'ensemble des États européens utilisant l\'euro comme monnaie commune',
    ],
    correctAnswer:
      'Un espace maritime s\'étendant jusqu\'à 200 milles marins (environ 370 km) des côtes d\'un État, dans lequel celui-ci dispose de droits souverains pour explorer, exploiter et protéger les ressources (pêche, énergies, fonds marins)',
    ruleTitle: 'Définition de la ZEE (Zone économique exclusive)',
    explanation:
      'Définie par la convention de Montego Bay (1982), la ZEE s\'étend jusqu\'à 200 milles marins (~370 km) au large du littoral. L\'État côtier y possède l\'exclusivité de l\'exploitation économique (ressources halieutiques/pêche, hydrocarbures, nodules polymétalliques, énergies marines renouvelables) et la responsabilité de sa protection environnementale, tout en laissant libre la circulation maritime internationale.',
    foxTip: '200 milles marins = ~370 km des côtes = souveraineté sur les ressources marines !',
  },

  // ============================================================================
  // GÉOGRAPHIE — THÈME 3 : LA FRANCE ET L'UNION EUROPÉENNE
  // ============================================================================
  {
    id: 'dnb_hge_076',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Combien d\'États membres compte l\'Union européenne depuis le départ du Royaume-Uni (Brexit en 2020), et quels contrastes territoriaux observe-t-on en son sein ?',
    textToSpeak: 'Combien d\'États membres compte l\'Union européenne aujourd\'hui, et quels contrastes observe-t-on en son sein ?',
    options: [
      '27 États membres (~450 millions d\'habitants) ; un pôle économique mondial majeur mais marqué par des écarts de richesse entre les régions d\'Europe de l\'Ouest/du Nord (plus riches) et celles d\'Europe centrale, orientale ou méridionale',
      '6 États membres ; une égalité parfaite de PIB par habitant entre toutes les régions d\'Europe',
      '50 États membres incluant la Russie, la Suisse, la Norvège et la Turquie',
      '12 États membres ayant supprimé leurs frontières extérieures avec le reste du monde',
    ],
    correctAnswer:
      '27 États membres (~450 millions d\'habitants) ; un pôle économique mondial majeur mais marqué par des écarts de richesse entre les régions d\'Europe de l\'Ouest/du Nord (plus riches) et celles d\'Europe centrale, orientale ou méridionale',
    ruleTitle: 'L\'Union européenne à 27 : puissance économique et contrastes régionaux',
    explanation:
      'Avec 27 États membres depuis le Brexit (31 janvier 2020) et près de 450 millions d\'habitants, l\'UE forme l\'un des trois grands pôles économiques et commerciaux mondiaux aux côtés de l\'Amérique du Nord et de l\'Asie orientale. Cependant, le PIB/habitant reste nettement plus élevé au cœur de l\'Europe du Nord-Ouest (Luxembourg, Irlande, Pays-Bas, Allemagne, pays nordiques) qu\'en Europe de l\'Est (Bulgarie, Roumanie) ou dans certaines régions du Sud et RUP.',
    foxTip: 'Attention au chiffre actualisé : **27 États membres** dans l\'UE (le Royaume-Uni est sorti en 2020, et ni la Suisse ni la Norvège ne sont membres de l\'UE) !',
  },
  {
    id: 'dnb_hge_077',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qu\'appelle-t-on la « Mégalopole européenne » (ou « Dorsale européenne ») ?',
    textToSpeak: 'Qu\'appelle-t-on la Mégalopole européenne ou Dorsale européenne ?',
    options: [
      'Le cœur économique et démographique très dense de l\'Europe, s\'étirant du sud-est de l\'Angleterre au nord de l\'Italie (Milan) en passant par le Benelux, l\'axe rhénan allemand et la Suisse',
      'Une chaîne de montagnes inhabitées reliant le Portugal à la Finlande',
      'Une ville unique regroupant Madrid, Lisbonne et Athènes sur la mer Méditerranée',
      'L\'ensemble des régions ultrapériphériques situées dans la mer des Caraïbes',
    ],
    correctAnswer:
      'Le cœur économique et démographique très dense de l\'Europe, s\'étirant du sud-est de l\'Angleterre au nord de l\'Italie (Milan) en passant par le Benelux, l\'axe rhénan allemand et la Suisse',
    ruleTitle: 'La Mégalopole européenne : centre moteur de l\'espace européen',
    explanation:
      'La Mégalopole européenne concentre de fortes densités de population, un réseau serré de métropoles (Londres, Bruxelles, Amsterdam/Rotterdam — première façade portuaire européenne *Northern Range*, Francfort, Zurich, Milan), des sièges d\'institutions et d\'entreprises ainsi que de grands axes fluviaux (le Rhin), ferroviaires et autoroutiers. L\'Île-de-France (Paris) lui est étroitement intégrée.',
    foxTip: 'Sur un croquis de l\'UE au Brevet, la Mégalopole européenne et la façade maritime de la *Northern Range* (du Havre à Hambourg, avec Rotterdam et Anvers) constituent le centre moteur du continent !',
  },
  {
    id: 'dnb_hge_078',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle est la différence exacte entre l\'« espace Schengen » et la « zone euro » en Europe ?',
    textToSpeak: 'Quelle est la différence exacte entre l\'espace Schengen et la zone euro ?',
    options: [
      'L\'espace Schengen permet la libre circulation des personnes sans contrôles permanents aux frontières intérieures (et inclut certains non-membres de l\'UE comme la Suisse ou la Norvège), tandis que la zone euro réunit les États membres de l\'UE ayant adopté l\'euro comme monnaie unique',
      'L\'espace Schengen est une alliance militaire nucléaire, tandis que la zone euro regroupe les 50 pays du continent européen',
      'Ce sont deux expressions strictement synonymes désignant exactement les 27 mêmes États sans aucune exception',
      'L\'espace Schengen concerne uniquement le transport aérien de marchandises hors d\'Europe',
    ],
    correctAnswer:
      'L\'espace Schengen permet la libre circulation des personnes sans contrôles permanents aux frontières intérieures (et inclut certains non-membres de l\'UE comme la Suisse ou la Norvège), tandis que la zone euro réunit les États membres de l\'UE ayant adopté l\'euro comme monnaie unique',
    ruleTitle: 'Une Europe à géométrie variable : UE, zone euro et espace Schengen',
    explanation:
      'Tous les États européens ne participent pas à toutes les politiques : on parle d\'« Europe à géométrie variable ». La zone euro compte une vingtaine d\'États de l\'UE (mais ni la Pologne, ni la Suède, ni le Danemark n\'ont adopté l\'euro). L\'espace Schengen supprime les contrôles aux frontières intérieures (tout en renforçant la surveillance des frontières extérieures via l\'agence Frontex) : l\'Irlande n\'en fait pas partie, tandis que la Suisse, la Norvège et l\'Islande (hors UE) en sont membres !',
    foxTip: 'Piège classique du Brevet : Suisse et Norvège = dans Schengen MAIS hors de l\'UE ! Irlande = dans l\'UE et la zone euro MAIS hors de Schengen !',
  },
  {
    id: 'dnb_hge_079',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Dans quelles villes siègent les principales institutions de l\'Union européenne (Commission européenne, Parlement européen, Banque centrale européenne) ?',
    textToSpeak: 'Dans quelles villes siègent les principales institutions de l\'Union européenne ?',
    options: [
      'Bruxelles (Commission européenne et Conseil de l\'UE), Strasbourg (siège officiel des sessions plénières du Parlement européen) et Francfort (Banque centrale européenne — BCE), ainsi que Luxembourg (Cour de justice de l\'UE)',
      'Londres, Genève, Oslo et Kiev',
      'Madrid, Lisbonne, Athènes et Dublin',
      'Uniquement Paris pour la totalité des institutions européennes',
    ],
    correctAnswer:
      'Bruxelles (Commission européenne et Conseil de l\'UE), Strasbourg (siège officiel des sessions plénières du Parlement européen) et Francfort (Banque centrale européenne — BCE), ainsi que Luxembourg (Cour de justice de l\'UE)',
    ruleTitle: 'Les capitales institutionnelles de l\'Union européenne',
    explanation:
      'Les grandes capitales décisionnelles de l\'UE se situent toutes le long ou à proximité de la Mégalopole européenne : Bruxelles (pouvoir exécutif/initiative des lois avec la Commission européenne, et Conseil de l\'UE), Strasbourg en France (Parlement européen élu au suffrage universel direct tous les 5 ans, symbole de la réconciliation franco-allemande), Luxembourg (Cour de justice) et Francfort en Allemagne (BCE gérant l\'euro).',
    foxTip: 'Retiens le trio majeur : **Bruxelles** (Commission) + **Strasbourg** (Parlement européen) + **Francfort** (BCE) !',
  },
  {
    id: 'dnb_hge_080',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'À quoi servent les fonds structurels européens comme le FEDER (Fonds européen de développement régional) et le FSE, ainsi que la PAC ?',
    textToSpeak: 'À quoi servent les fonds structurels européens comme le FEDER et la Politique agricole commune ?',
    options: [
      'Le FEDER et le FSE financent la politique de cohésion pour réduire les inégalités de développement entre régions européennes (infrastructures, innovation, emploi), tandis que la PAC soutient les agriculteurs et la transition agro-écologique',
      'Ils servent exclusivement à financer des expéditions spatiales vers la planète Mars',
      'Ils financent uniquement les dépenses militaires des États-Unis au sein de l\'OTAN',
      'Ils versent des subventions réservées aux seules capitales les plus riches d\'Europe de l\'Ouest',
    ],
    correctAnswer:
      'Le FEDER et le FSE financent la politique de cohésion pour réduire les inégalités de développement entre régions européennes (infrastructures, innovation, emploi), tandis que la PAC soutient les agriculteurs et la transition agro-écologique',
    ruleTitle: 'Les politiques européennes d\'aménagement et de solidarité (FEDER, PAC)',
    explanation:
      'Environ deux tiers du budget de l\'Union européenne sont consacrés aux territoires : 1) la politique de cohésion régionale (FEDER, FSE, Fonds de cohésion) aide prioritairement les régions en retard de développement (Europe de l\'Est, du Sud, DROM français) et les coopérations transfrontalières (programme Interreg / eurorégions) ; 2) la PAC (créée en 1962) soutient les revenus agricoles, la souveraineté alimentaire et l\'environnement.',
    foxTip: 'Sigle magique en Géographie au DNB : **FEDER** = Fonds européen de développement régional (cohésion entre régions riches et moins riches de l\'UE) !',
  },
  {
    id: 'dnb_hge_081',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'En quoi la situation géographique de la France constitue-t-elle un atout majeur d\'intégration au sein du territoire européen ?',
    textToSpeak: 'En quoi la situation géographique de la France constitue-t-elle un atout majeur en Europe ?',
    options: [
      'Située sur l\'« isthme européen », la France est un carrefour terrestre entre l\'Europe du Nord et l\'Europe méditerranéenne (péninsule Ibérique/Italie), ouvert sur trois façades maritimes (Manche/mer du Nord, Atlantique, Méditerranée) et relié par de dynamiques espaces transfrontaliers (ex. Eurométropole Lille-Kortrijk-Tournai, Strasbourg-Kehl)',
      'La France est une île isolée à l\'extrême nord de l\'Europe sans aucune frontière terrestre avec un autre État de l\'UE',
      'La France ne possède aucun accès à la mer et dépend entièrement des ports suisses',
      'La France n\'est traversée par aucun corridor européen de transport routier ou ferroviaire',
    ],
    correctAnswer:
      'Située sur l\'« isthme européen », la France est un carrefour terrestre entre l\'Europe du Nord et l\'Europe méditerranéenne (péninsule Ibérique/Italie), ouvert sur trois façades maritimes (Manche/mer du Nord, Atlantique, Méditerranée) et relié par de dynamiques espaces transfrontaliers (ex. Eurométropole Lille-Kortrijk-Tournai, Strasbourg-Kehl)',
    ruleTitle: 'La France, un territoire carrefour en Europe et des régions transfrontalières actives',
    explanation:
      'Pont géographique entre l\'Europe du Nord-Ouest (Royaume-Uni via le tunnel sous la Manche, Benelux, Allemagne) et l\'Europe du Sud (Espagne, Italie), la France est traversée par les grands corridors du réseau transeuropéen de transport (RTE-T). Ses frontières intérieures apaisées grâce à Schengen favorisent le travail frontalier (vers le Luxembourg, la Suisse, l\'Allemagne, la Belgique) et les eurorégions.',
    foxTip: 'Exemple précis de coopération transfrontalière à citer : l\'Eurométropole Lille-Kortrijk-Tournai (franco-belge) ou l\'Eurodistrict Strasbourg-Ortenau (pont et tramway reliant Strasbourg à Kehl en Allemagne) !',
  },
  {
    id: 'dnb_hge_082',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Sur quels leviers reposent l\'influence géopolitique, diplomatique et militaire de la France dans le monde ?',
    textToSpeak: 'Sur quels leviers reposent l\'influence diplomatique et militaire de la France dans le monde ?',
    options: [
      'Un siège de membre permanent avec droit de veto au Conseil de sécurité de l\'ONU, le statut de puissance dotée de la dissuasion nucléaire, le 3e réseau diplomatique mondial (ambassades/consulats) et des bases militaires outre-mer et à l\'étranger',
      'Le premier budget militaire mondial devant les États-Unis et la Chine réunis',
      'Une neutralité absolue interdisant à la France de siéger à l\'ONU ou dans l\'OTAN',
      'Le commandement exclusif de toutes les armées du continent asiatique',
    ],
    correctAnswer:
      'Un siège de membre permanent avec droit de veto au Conseil de sécurité de l\'ONU, le statut de puissance dotée de la dissuasion nucléaire, le 3e réseau diplomatique mondial (ambassades/consulats) et des bases militaires outre-mer et à l\'étranger',
    ruleTitle: 'La France dans le monde : une puissance diplomatique et militaire à vocation mondiale',
    explanation:
      'Puissance moyenne par sa population (~68 millions d\'habitants), la France exerce une influence mondiale grâce à son siège permanent au Conseil de sécurité de l\'ONU (l\'un des 5 avec droit de veto, le seul de l\'Union européenne depuis le Brexit), sa force de dissuasion nucléaire, ses interventions extérieures (OPEX), sa ZEE géante et son vaste réseau d\'ambassades (3e au monde après les États-Unis et la Chine).',
    foxTip: 'Pour organiser un paragraphe sur l\'influence mondiale de la France, distingue toujours *hard power* (ONU/veto, armée/nucléaire, ZEE, FTN) et *soft power* (Francophonie, culture, tourisme, diplomatie) !',
  },
  {
    id: 'dnb_hge_083',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels éléments illustrent le rayonnement culturel et économique mondial (*soft power* et puissance économique) de la France ?',
    textToSpeak: 'Quels éléments illustrent le rayonnement culturel et économique mondial de la France ?',
    options: [
      'La Francophonie (plus de 320 millions de locuteurs sur 5 continents, OIF, lycées français AEFE, Instituts français), l\'attractivité touristique (1er rang mondial), la gastronomie/le luxe et de grandes firmes transnationales (LVMH, L\'Oréal, TotalEnergies, Airbus, Michelin)',
      'L\'utilisation du français comme unique langue officielle de la Chine, de l\'Inde et du Brésil',
      'L\'absence totale d\'entreprises françaises implantées à l\'étranger',
      'Le refus d\'accueillir des étudiants étrangers ou des événements sportifs internationaux comme les Jeux olympiques',
    ],
    correctAnswer:
      'La Francophonie (plus de 320 millions de locuteurs sur 5 continents, OIF, lycées français AEFE, Instituts français), l\'attractivité touristique (1er rang mondial), la gastronomie/le luxe et de grandes firmes transnationales (LVMH, L\'Oréal, TotalEnergies, Airbus, Michelin)',
    ruleTitle: 'Le rayonnement culturel (Francophonie) et économique (FTN) de la France',
    explanation:
      'Cinquième langue la plus parlée au monde et présente sur tous les continents (notamment en Afrique subsaharienne, au Maghreb, en Europe et au Québec), le français fédère 88 États et gouvernements au sein de l\'OIF (Organisation internationale de la Francophonie), relayé par les médias internationaux (France 24, RFI, TV5 Monde) et les lycées français à l\'étranger. Sur le plan économique (7e économie mondiale), la France rayonne par ses FTN du luxe, de l\'aéronautique, de l\'agroalimentaire et de l\'énergie, ainsi que par les quelque 1,7 à 2,5 millions de Français établis hors de France.',
    foxTip: 'Cite l\'**OIF** (Francophonie, > 320 millions de francophones) + 2 ou 3 **FTN françaises** (LVMH, L\'Oréal, TotalEnergies, Airbus) pour briller au Brevet !',
  },
  {
    id: 'dnb_hge_084',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'europe_map',
    prompt: 'Construction européenne : place sur la carte les 5 pays fondateurs de la CECA (1951) et de la CEE (traité de Rome, 1957) représentés ici (auxquels s\'ajoute le Luxembourg) :',
    textToSpeak: 'Place sur la carte d\'Europe la France, l\'Allemagne, l\'Italie, la Belgique et les Pays-Bas, pays fondateurs de la CEE.',
    europeMapPayload: {
      mode: 'place_countries',
      countriesToPlace: [
        { code: 'FR', name: 'France' },
        { code: 'DE', name: 'Allemagne (RFA en 1957)' },
        { code: 'IT', name: 'Italie' },
        { code: 'BE', name: 'Belgique' },
        { code: 'NL', name: 'Pays-Bas' },
      ],
    },
    correctAnswer: {
      FR: 'FR',
      DE: 'DE',
      IT: 'IT',
      BE: 'BE',
      NL: 'NL',
    },
    ruleTitle: 'Repère spatial DNB : les 6 pays fondateurs de la CECA (1951) et de la CEE (1957)',
    explanation:
      'L\'« Europe des Six » fondée en 1951 (CECA) et 1957 (traité de Rome créant la CEE) rassemble la France, l\'Allemagne de l\'Ouest (RFA, aujourd\'hui Allemagne réunifiée), l\'Italie et les trois États du Benelux : Belgique, Pays-Bas et Luxembourg. Utilise le bouton loupe pour placer avec précision la Belgique et les Pays-Bas !',
    foxTip: 'Sur le Benelux, attention à la position nord/sud : la Belgique (Bruxelles) touche le nord de la France, et les Pays-Bas (Amsterdam) sont juste au nord de la Belgique !',
  },
  {
    id: 'dnb_hge_085',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'europe_map',
    prompt: 'Élargissements vers l\'Ouest et la Méditerranée (1973-1986) : place sur la carte l\'Irlande (1973), la Grèce (1981), l\'Espagne (1986) et le Portugal (1986) :',
    textToSpeak: 'Place sur la carte l\'Irlande, la Grèce, l\'Espagne et le Portugal.',
    europeMapPayload: {
      mode: 'place_countries',
      countriesToPlace: [
        { code: 'IE', name: 'Irlande (1973)' },
        { code: 'GR', name: 'Grèce (1981)' },
        { code: 'ES', name: 'Espagne (1986)' },
        { code: 'PT', name: 'Portugal (1986)' },
      ],
    },
    correctAnswer: {
      IE: 'IE',
      GR: 'GR',
      ES: 'ES',
      PT: 'PT',
    },
    ruleTitle: 'Repère spatial DNB : les élargissements de la CEE entre 1973 et 1986',
    explanation:
      'En 1973, la CEE s\'élargit à l\'Irlande, au Danemark et au Royaume-Uni (qui quittera l\'UE en 2020). Après la chute de leurs dictatures et le retour à la démocratie, les pays d\'Europe méditerranéenne rejoignent la Communauté : la Grèce en 1981, puis l\'Espagne et le Portugal en 1986 (Europe des Douze).',
    foxTip: 'Point historique lié à la carte : la Grèce (1981), l\'Espagne et le Portugal (1986) ont adhéré à la CEE pour consolider leur jeune démocratie après la fin de leurs régimes dictatoriaux !',
  },
  {
    id: 'dnb_hge_086',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'europe_map',
    prompt: 'Élargissements de l\'Union européenne après la Guerre froide (1995 et 2004) : place sur la carte l\'Autriche, la Suède, la Finlande (1995) et la Pologne (2004) :',
    textToSpeak: 'Place sur la carte l\'Autriche, la Suède, la Finlande et la Pologne.',
    europeMapPayload: {
      mode: 'place_countries',
      countriesToPlace: [
        { code: 'AT', name: 'Autriche (1995)' },
        { code: 'SE', name: 'Suède (1995)' },
        { code: 'FI', name: 'Finlande (1995)' },
        { code: 'PL', name: 'Pologne (2004)' },
      ],
    },
    correctAnswer: {
      AT: 'AT',
      SE: 'SE',
      FI: 'FI',
      PL: 'PL',
    },
    ruleTitle: 'Repère spatial DNB : élargissements au Nord (1995) et à l\'Est (2004)',
    explanation:
      'La fin de la Guerre froide permet à des pays jusque-là neutres d\'adhérer à l\'UE en 1995 : Autriche, Suède et Finlande (attention : la Norvège, tout à l\'ouest de la péninsule scandinave, a refusé l\'adhésion par référendum !). En 2004, le grand élargissement à 10 États intègre d\'anciens pays du bloc de l\'Est, dont la Pologne (à l\'est de l\'Allemagne).',
    foxTip: 'En Scandinavie du gauche à droite : Norvège (hors UE) ➔ Suède (UE) ➔ Finlande (UE + zone euro) !',
  },
  {
    id: 'dnb_hge_087',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'europe_map',
    prompt: 'La Mégalopole européenne et l\'axe rhénan : place sur la carte ces 4 États traversés par la Dorsale européenne (Pays-Bas, Allemagne, Suisse et Italie) :',
    textToSpeak: 'Place sur la carte les Pays-Bas, l\'Allemagne, la Suisse et l\'Italie, traversés par la Mégalopole européenne.',
    europeMapPayload: {
      mode: 'place_countries',
      countriesToPlace: [
        { code: 'NL', name: 'Pays-Bas (Rotterdam)' },
        { code: 'DE', name: 'Allemagne (Francfort)' },
        { code: 'CH', name: 'Suisse (hors UE, dans Schengen)' },
        { code: 'IT', name: 'Italie (Milan)' },
      ],
    },
    correctAnswer: {
      NL: 'NL',
      DE: 'DE',
      CH: 'CH',
      IT: 'IT',
    },
    ruleTitle: 'Repère spatial DNB : les États de la Dorsale / Mégalopole européenne',
    explanation:
      'Du port de Rotterdam (Pays-Bas, 1er port européen sur la *Northern Range*) à la plaine du Pô autour de Milan (Italie du Nord), l\'axe rhénan traverse l\'ouest de l\'Allemagne (Ruhr, Francfort) et la Suisse (Zurich, Bâle — État enclavé au cœur de l\'Europe, membre de Schengen mais non membre de l\'UE).',
    foxTip: 'Repère bien la Suisse entre la France, l\'Allemagne, l\'Autriche et l\'Italie : bien qu\'au milieu de la carte de l\'UE, elle n\'est pas un État membre de l\'Union européenne !',
  },
  {
    id: 'dnb_hge_088',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quel État insulaire mis en évidence en orange sur la carte, entré dans la CEE en 1973, a officiellement quitté l\'Union européenne en 2020 (« Brexit ») ?',
    textToSpeak: 'Quel État mis en évidence sur la carte a quitté l\'Union européenne en 2020 lors du Brexit ?',
    europeMapPayload: {
      mode: 'highlight',
      highlightedCountry: 'GB',
      showHighlightedName: false,
    },
    options: [
      'L\'Irlande',
      'Le Royaume-Uni',
      'Le Danemark',
      'La Norvège',
    ],
    correctAnswer: 'Le Royaume-Uni',
    ruleTitle: 'Le Brexit (2016-2020) : premier départ d\'un État membre de l\'UE',
    explanation:
      'À la suite du référendum britannique de juin 2016 (51,9 % en faveur du *Leave*), le Royaume-Uni est devenu le premier État à quitter l\'Union européenne le 31 janvier 2020 (Brexit), ramenant l\'UE de 28 à 27 États membres. Sa voisine à l\'ouest, la République d\'Irlande (Dublin), est restée membre de l\'UE et de la zone euro.',
    foxTip: 'Brexit = contraction de *British Exit* (référendum en 2016, sortie officielle le 31 janvier 2020).',
  },
  {
    id: 'dnb_hge_089',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quelle capitale située dans le pays mis en évidence sur la carte accueille le siège de la Commission européenne et du Conseil de l\'Union européenne ?',
    textToSpeak: 'Quelle capitale située dans le pays mis en évidence sur la carte accueille le siège de la Commission européenne ?',
    europeMapPayload: {
      mode: 'highlight',
      highlightedCountry: 'BE',
      showHighlightedName: false,
    },
    options: [
      'Amsterdam (Pays-Bas)',
      'Bruxelles (Belgique)',
      'Strasbourg (France)',
      'Vienne (Autriche)',
    ],
    correctAnswer: 'Bruxelles (Belgique)',
    ruleTitle: 'Bruxelles, principale capitale institutionnelle de l\'Union européenne',
    explanation:
      'Le pays mis en évidence entre le nord de la France, l\'Allemagne et les Pays-Bas est la Belgique. Sa capitale, Bruxelles, est le principal centre décisionnel de l\'UE (siège de la Commission européenne, du Conseil européen et du Conseil de l\'Union européenne, ainsi que du quartier général de l\'OTAN).',
    foxTip: 'Belgique = Bruxelles = Commission européenne (tandis que le siège officiel du Parlement européen est en France, à Strasbourg !).',
  },

  // ============================================================================
  // PARTIE 3 : EMC (ENSEIGNEMENT MORAL ET CIVIQUE) — LA RÉPUBLIQUE, LA CITOYENNETÉ & LA DÉFENSE
  // ============================================================================
  {
    id: 'dnb_hge_090',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Que signifient concrètement les trois valeurs de la devise républicaine « Liberté, Égalité, Fraternité » inscrites au fronton des mairies et des écoles ?',
    textToSpeak: 'Que signifient concrètement les trois valeurs de la devise Liberté, Égalité, Fraternité ?',
    options: [
      'Liberté = droits fondamentaux (expression, conscience, circulation) dans le respect d\'autrui et de la loi ; Égalité = mêmes droits et devoirs devant la loi sans discrimination ; Fraternité = solidarité entre les citoyens (entraide, protection sociale)',
      'Liberté = droit de ne respecter aucune loi ; Égalité = salaire strictement identique pour toutes les professions ; Fraternité = obligation d\'appartenir au même parti politique',
      'Ce sont trois symboles décoratifs hérités de la monarchie absolue sans aucune valeur juridique dans la Constitution',
      'Elles s\'appliquent uniquement aux élus du Parlement et aux magistrats',
    ],
    correctAnswer:
      'Liberté = droits fondamentaux (expression, conscience, circulation) dans le respect d\'autrui et de la loi ; Égalité = mêmes droits et devoirs devant la loi sans discrimination ; Fraternité = solidarité entre les citoyens (entraide, protection sociale)',
    ruleTitle: 'Les valeurs de la République française : Liberté, Égalité, Fraternité',
    explanation:
      'Héritée de la Révolution française (DDHC du 26 août 1789) et adoptée définitivement en 1848 puis sous la IIIe République, la devise résume l\'idéal républicain : la liberté s\'arrête là où commence celle d\'autrui (fixée par la loi), l\'égalité interdit toute discrimination (origine, sexe, religion...), et la fraternité fonde le lien civique et la solidarité nationale.',
    foxTip: 'En EMC au Brevet, ne confonds jamais les **valeurs** (Liberté, Égalité, Fraternité), les **4 principes** (indivisible, laïque, démocratique, sociale) et les **symboles** (drapeau, Marseillaise, Marianne...) !',
  },
  {
    id: 'dnb_hge_091',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels sont les quatre principes fondamentaux affirmés par l\'article 1er de la Constitution de la Ve République (1958) : « La France est une République... » ?',
    textToSpeak: 'Quels sont les quatre principes fondamentaux affirmés par l\'article premier de la Constitution de 1958 ?',
    options: [
      '« ... indivisible, laïque, démocratique et sociale »',
      '« ... fédérale, religieuse, parlementaire et libérale »',
      '« ... impériale, catholique, censitaire et militaire »',
      '« ... décentralisée, européenne, monarchique et solidaire »',
    ],
    correctAnswer: '« ... indivisible, laïque, démocratique et sociale »',
    ruleTitle: 'Les 4 principes constitutionnels de la République (Article 1er)',
    explanation:
      '1) **Indivisible** : la souveraineté et la loi sont les mêmes sur tout le territoire national (et le français est la langue de la République). 2) **Laïque** : neutralité religieuse de l\'État et liberté de conscience. 3) **Démocratique** : « gouvernement du peuple, par le peuple et pour le peuple » (suffrage universel, pluralisme, séparation des pouvoirs). 4) **Sociale** : réduction des inégalités et protection contre les risques de la vie (Sécurité sociale, aides sociales, école gratuite).',
    foxTip: 'Apprends par cœur les 4 adjectifs exacts de l\'article 1er : **Indivisible, Laïque, Démocratique, Sociale** !',
  },
  {
    id: 'dnb_hge_092',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Que garantit le principe de laïcité instauré par la loi du 9 décembre 1905 de séparation des Églises et de l\'État ?',
    textToSpeak: 'Que garantit le principe de laïcité instauré par la loi du 9 décembre 1905 ?',
    options: [
      'L\'interdiction de toutes les religions dans la vie privée et la fermeture des lieux de culte en France',
      'La liberté de conscience (croire, ne pas croire ou changer de religion), le libre exercice des cultes dans le respect de l\'ordre public, ainsi que la neutralité de l\'État qui ne reconnaît ni ne salarie aucun culte',
      'La désignation d\'une religion officielle d\'État enseignée obligatoirement dans les collèges publics',
      'L\'obligation pour chaque citoyen de déclarer sa religion sur sa carte nationale d\'identité',
    ],
    correctAnswer:
      'La liberté de conscience (croire, ne pas croire ou changer de religion), le libre exercice des cultes dans le respect de l\'ordre public, ainsi que la neutralité de l\'État qui ne reconnaît ni ne salarie aucun culte',
    ruleTitle: 'La laïcité et la loi du 9 décembre 1905',
    explanation:
      'La laïcité n\'est pas l\'opposition aux religions : c\'est un principe de liberté et d\'égalité ! Fondée sur la loi du 9 décembre 1905, elle garantit à chacun la liberté de conscience (être croyant, athée ou agnostique) et de culte, tout en imposant la stricte neutralité de l\'État et de tous les agents du service public afin que tous les citoyens soient traités à égalité.',
    foxTip: 'Date repère d\'EMC + Histoire : **9 décembre 1905** = loi de séparation des Églises et de l\'État (journée nationale de la laïcité le 9 décembre) !',
  },
  {
    id: 'dnb_hge_093',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment s\'applique spécifiquement la laïcité dans les écoles, collèges et lycées publics français (loi du 15 mars 2004 et Charte de la laïcité à l\'École de 2013) ?',
    textToSpeak: 'Comment s\'applique la laïcité dans les écoles, collèges et lycées publics français ?',
    options: [
      'Les personnels sont soumis à un devoir de stricte neutralité, les enseignements sont laïques (aucun élève ne peut contester un cours au nom de ses convictions) et le port de signes ou tenues manifestant ostensiblement une appartenance religieuse est interdit aux élèves',
      'Les élèves peuvent refuser d\'assister aux cours de SVT, d\'Histoire ou d\'EPS selon leurs croyances personnelles',
      'Seuls les enseignants ont le droit de porter des signes religieux ostensibles en classe',
      'Il est interdit d\'étudier le fait religieux dans les cours d\'Histoire ou de Français',
    ],
    correctAnswer:
      'Les personnels sont soumis à un devoir de stricte neutralité, les enseignements sont laïques (aucun élève ne peut contester un cours au nom de ses convictions) et le port de signes ou tenues manifestant ostensiblement une appartenance religieuse est interdit aux élèves',
    ruleTitle: 'La laïcité à l\'École publique (loi de 2004 et Charte de la laïcité de 2013)',
    explanation:
      'Afin de protéger la liberté de conscience des élèves mineurs de toute pression ou prosélytisme, la loi du 15 mars 2004 interdit dans les écoles, collèges et lycées publics le port de signes ou tenues par lesquels les élèves manifestent ostensiblement une appartenance religieuse. La Charte de la laïcité à l\'École (affichée dans tous les établissements depuis 2013) rappelle aussi que l\'enseignement du fait religieux (culturel et historique) est parfaitement laïque et qu\'aucun élève ne peut se soustraire à un enseignement.',
    foxTip: 'Distingue bien : **usagers adultes d\'un service public** (mairie, hôpital) = libres de porter un signe religieux tant qu\'ils ne troublent pas le service ; **agents publics** = neutralité absolue ; **élèves de l\'école publique** = pas de signes religieux ostensibles (loi de 2004) !',
  },
  {
    id: 'dnb_hge_094',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Lesquels de ces éléments constituent les symboles officiels de la République française (dont certains figurent à l\'article 2 de la Constitution) ?',
    textToSpeak: 'Lesquels de ces éléments constituent les symboles de la République française ?',
    options: [
      'Le drapeau tricolore bleu, blanc, rouge, l\'hymne national La Marseillaise, la devise « Liberté, Égalité, Fraternité », ainsi que Marianne (coiffée du bonnet phrygien), la fête nationale du 14 Juillet, le Grand Sceau et le coq gaulois',
      'La fleur de lys dorée sur fond blanc, la couronne royale et le sceptre de Charlemagne',
      'Le drapeau bleu à 50 étoiles blanches et l\'aigle impérial',
      'Uniquement la tour Eiffel et l\'Arc de Triomphe',
    ],
    correctAnswer:
      'Le drapeau tricolore bleu, blanc, rouge, l\'hymne national La Marseillaise, la devise « Liberté, Égalité, Fraternité », ainsi que Marianne (coiffée du bonnet phrygien), la fête nationale du 14 Juillet, le Grand Sceau et le coq gaulois',
    ruleTitle: 'Les symboles de la République française et leur origine historique',
    explanation:
      'L\'article 2 de la Constitution mentionne l\'emblème national (le drapeau tricolore, unissant en 1789 le blanc royal aux couleurs bleue et rouge de Paris), l\'hymne national (*La Marseillaise*, composée par Rouget de Lisle en 1792) et la devise. La tradition républicaine y associe Marianne (allégorie féminine de la République et de la Liberté avec le bonnet phrygien des esclaves affranchis), le 14 Juillet (prise de la Bastille 1789 et fête de la Fédération 1790), le Grand Sceau et le faisceau de licteur.',
    foxTip: 'Pense aussi aux symboles de l\'**Union européenne** si un document les montre : drapeau bleu à 12 étoiles d\'or en cercle (harmonie), hymne *L\'Ode à la joie* (Beethoven), devise « Unie dans la diversité » et journée de l\'Europe le 9 mai !',
  },
  {
    id: 'dnb_hge_095',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Concrètement, comment la République française met-elle en œuvre le principe de « République sociale » ?',
    textToSpeak: 'Comment la République française met-elle en œuvre le principe de République sociale ?',
    options: [
      'Par la redistribution des richesses via l\'impôt progressif, la protection sociale (Sécurité sociale financée par les cotisations et l\'impôt : maladie, retraite, allocations familiales), les aides de solidarité (RSA, bourses, APL) et la gratuité des services publics comme l\'École',
      'En supprimant tout impôt et en laissant chaque citoyen payer intégralement le coût réel de l\'école et de l\'hôpital',
      'En réservant l\'accès aux soins hospitaliers aux seuls citoyens propriétaires d\'un logement',
      'En interdisant les syndicats de salariés et le droit de grève',
    ],
    correctAnswer:
      'Par la redistribution des richesses via l\'impôt progressif, la protection sociale (Sécurité sociale financée par les cotisations et l\'impôt : maladie, retraite, allocations familiales), les aides de solidarité (RSA, bourses, APL) et la gratuité des services publics comme l\'École',
    ruleTitle: 'Une République « sociale » : solidarité nationale et protection sociale',
    explanation:
      'Conformément au Préambule de la Constitution de 1946 (intégré au bloc de constitutionnalité), la Nation assure à l\'individu et à la famille les conditions nécessaires à leur développement (droit à la santé, à l\'instruction, à un revenu décent). La Sécurité sociale (1945) fonctionne selon le principe de solidarité : chacun cotise selon ses moyens et reçoit selon ses besoins.',
    foxTip: 'Principe de la Sécurité sociale à citer mot pour mot : « chacun cotise selon ses moyens et reçoit selon ses besoins » !',
  },
  {
    id: 'dnb_hge_096',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Pourquoi la séparation des trois pouvoirs (exécutif, législatif, judiciaire) théorisée par Montesquieu est-elle indispensable dans une démocratie ?',
    textToSpeak: 'Pourquoi la séparation des pouvoirs exécutif, législatif et judiciaire est-elle indispensable en démocratie ?',
    options: [
      'Pour éviter la concentration de tous les pouvoirs entre les mains d\'un seul homme ou d\'un seul organe (dictature/arbitraire) et garantir ainsi les libertés des citoyens par un équilibre des pouvoirs',
      'Pour empêcher définitivement le vote de toute nouvelle loi en France',
      'Pour permettre aux juges de rédiger seuls le budget de l\'État et de commander l\'armée',
      'Pour que le Président de la République puisse juger lui-même les procès pénaux',
    ],
    correctAnswer:
      'Pour éviter la concentration de tous les pouvoirs entre les mains d\'un seul homme ou d\'un seul organe (dictature/arbitraire) et garantir ainsi les libertés des citoyens par un équilibre des pouvoirs',
    ruleTitle: 'La séparation des pouvoirs, fondement de l\'État de droit démocratique',
    explanation:
      'L\'article 16 de la DDHC de 1789 proclame que « toute société dans laquelle la garantie des droits n\'est pas assurée, ni la séparation des pouvoirs déterminée, n\'a point de Constitution ». En France : le **pouvoir législatif** (Parlement) discute et vote la loi et contrôle le gouvernement ; le **pouvoir exécutif** (Président et Gouvernement) fait appliquer les lois et conduit la politique nationale ; l\'**autorité judiciaire** (magistrats indépendants) veille au respect des lois et sanctionne les infractions.',
    foxTip: 'Mémorise le triptyque : Législatif = **fait la loi** ; Exécutif = **applique la loi** ; Judiciaire = **juge selon la loi** !',
  },
  {
    id: 'dnb_hge_097',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qui exerce le pouvoir exécutif sous la Ve République et quels sont les rôles respectifs de ses deux têtes ?',
    textToSpeak: 'Qui exerce le pouvoir exécutif sous la Cinquième République et quels sont leurs rôles respectifs ?',
    options: [
      'Le Président de la République (élu pour 5 ans au suffrage universel direct : chef des armées, promulgue les lois, nomme le Premier ministre, peut dissoudre l\'Assemblée nationale ou organiser un référendum) et le Gouvernement dirigé par le Premier ministre (qui conduit la politique de la Nation et est responsable devant l\'Assemblée nationale)',
      'Le président du Sénat et le président du Conseil constitutionnel élus pour 9 ans',
      'Les 577 députés de l\'Assemblée nationale réunis avec les préfets de région',
      'Uniquement le Premier ministre élu directement par les maires des communes françaises',
    ],
    correctAnswer:
      'Le Président de la République (élu pour 5 ans au suffrage universel direct : chef des armées, promulgue les lois, nomme le Premier ministre, peut dissoudre l\'Assemblée nationale ou organiser un référendum) et le Gouvernement dirigé par le Premier ministre (qui conduit la politique de la Nation et est responsable devant l\'Assemblée nationale)',
    ruleTitle: 'Le pouvoir exécutif bicéphale de la Ve République (Élysée et Matignon)',
    explanation:
      'Sous la Ve République, l\'exécutif a deux têtes (bicéphale) : 1) le **Président de la République** (Palais de l\'Élysée), clé de voûte des institutions, élu au suffrage universel direct pour un quinquennat (5 ans) ; 2) le **Premier ministre** (Hôtel de Matignon) et les ministres, nommés par le Président, qui dirigent l\'administration, proposent des projets de loi et prennent les décrets d\'application, mais peuvent être renversés par une motion de censure de l\'Assemblée nationale.',
    foxTip: 'Attention : le Président peut dissoudre l\'**Assemblée nationale**, mais il ne peut JAMAIS dissoudre le Sénat ! Et l\'Assemblée nationale peut renverser le **Gouvernement** (motion de censure), mais pas le Président !',
  },
  {
    id: 'dnb_hge_098',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'De quelles assemblées se compose le Parlement français (pouvoir législatif) et comment leurs membres sont-ils élus ?',
    textToSpeak: 'De quelles assemblées se compose le Parlement français et comment leurs membres sont-ils élus ?',
    options: [
      'De l\'Assemblée nationale (577 députés élus au suffrage universel direct pour 5 ans) et du Sénat (348 sénateurs élus au suffrage universel indirect pour 6 ans par les « grands électeurs », principalement des élus locaux)',
      'De la Commission européenne et de la Cour des comptes nommées à vie',
      'Du Conseil des ministres et du Conseil économique, social et environnemental',
      'D\'une chambre unique de 1 000 conseillers régionaux tirés au sort chaque année',
    ],
    correctAnswer:
      'De l\'Assemblée nationale (577 députés élus au suffrage universel direct pour 5 ans) et du Sénat (348 sénateurs élus au suffrage universel indirect pour 6 ans par les « grands électeurs », principalement des élus locaux)',
    ruleTitle: 'Le Parlement bicaméral : Assemblée nationale et Sénat',
    explanation:
      'Le Parlement français est bicaméral (deux chambres) : l\'**Assemblée nationale** (Palais Bourbon) compte 577 députés élus directement par les citoyens dans chaque circonscription pour 5 ans ; le **Sénat** (Palais du Luxembourg) compte 348 sénateurs élus pour 6 ans (renouvelés par moitié tous les 3 ans) au suffrage universel indirect par environ 162 000 grands électeurs (conseillers municipaux délégués, départementaux, régionaux, députés) et représente les collectivités territoriales.',
    foxTip: 'Députés = **577**, suffrage universel **direct** (5 ans) ; Sénateurs = **348**, suffrage universel **indirect** par les grands électeurs (6 ans) !',
  },
  {
    id: 'dnb_hge_099',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Lors de l\'élaboration d\'une loi, quelle est la différence entre un « projet de loi » et une « proposition de loi », et qu\'appelle-t-on la « navette parlementaire » ?',
    textToSpeak: 'Quelle est la différence entre un projet de loi et une proposition de loi, et qu\'est-ce que la navette parlementaire ?',
    options: [
      'Un projet de loi émane du Gouvernement tandis qu\'une proposition de loi émane des parlementaires (députés ou sénateurs) ; la navette parlementaire est l\'aller-retour du texte entre l\'Assemblée nationale et le Sénat jusqu\'à l\'adoption d\'un texte identique (l\'Assemblée pouvant avoir le dernier mot)',
      'Un projet de loi est voté par les maires tandis qu\'une proposition de loi est rédigée par les juges ; la navette est le bus transportant les députés',
      'Une proposition de loi s\'applique immédiatement sans vote, alors qu\'un projet de loi nécessite toujours un référendum national',
      'En cas de désaccord persistant lors de la navette parlementaire, c\'est toujours le Sénat qui a le dernier mot',
    ],
    correctAnswer:
      'Un projet de loi émane du Gouvernement tandis qu\'une proposition de loi émane des parlementaires (députés ou sénateurs) ; la navette parlementaire est l\'aller-retour du texte entre l\'Assemblée nationale et le Sénat jusqu\'à l\'adoption d\'un texte identique (l\'Assemblée pouvant avoir le dernier mot)',
    ruleTitle: 'La fabrique de la loi : initiative, amendements et navette parlementaire',
    explanation:
      'L\'initiative des lois est partagée entre le Premier ministre/Gouvernement (**projet de loi**) et les députés ou sénateurs (**proposition de loi**). Le texte est examiné en commission puis débattu et modifié par des **amendements** en séance publique. Il circule entre l\'Assemblée nationale et le Sénat (**navette parlementaire**). S\'ils ne parviennent pas à un accord après une Commission mixte paritaire (CMP), le Gouvernement peut donner le dernier mot à l\'Assemblée nationale (élue au suffrage direct).',
    foxTip: 'Astuce mémo infaillible : Pro**J**et de loi = **G**ouvernement (sons proches J/G) ; Pro**P**osition de loi = **P**arlementaires (P/P) !',
  },
  {
    id: 'dnb_hge_100',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quel est le rôle essentiel du Conseil constitutionnel dans les institutions de la Ve République ?',
    textToSpeak: 'Quel est le rôle essentiel du Conseil constitutionnel dans les institutions de la Cinquième République ?',
    options: [
      'Vérifier que les lois votées sont conformes à la Constitution (et à la DDHC de 1789 / Charte de l\'environnement) avant leur promulgation ou via une QPC, et veiller à la régularité des élections nationales et référendums',
      'Nommer et révoquer chaque semaine les ministres du Gouvernement',
      'Diriger la politique étrangère de la France et commander les opérations militaires extérieures',
      'Juger en appel les délits routiers et les litiges de voisinage entre citoyens',
    ],
    correctAnswer:
      'Vérifier que les lois votées sont conformes à la Constitution (et à la DDHC de 1789 / Charte de l\'environnement) avant leur promulgation ou via une QPC, et veiller à la régularité des élections nationales et référendums',
    ruleTitle: 'Le Conseil constitutionnel, gardien de la Constitution et des libertés',
    explanation:
      'Composé de 9 membres nommés pour 9 ans (plus les anciens Présidents de la République de droit), le Conseil constitutionnel contrôle la conformité des lois au « bloc de constitutionnalité » (Constitution de 1958, DDHC de 1789, Préambule de 1946, Charte de l\'environnement de 2004). Depuis 2010, tout justiciable lors d\'un procès peut aussi soulever une QPC (Question prioritaire de constitutionnalité) si une loi porte atteinte à ses droits fondamentaux. Il proclame également les résultats de l\'élection présidentielle.',
    foxTip: 'Hiérarchie des normes en France : la **Constitution** est au sommet ; aucune loi votée par le Parlement ne peut la contredire !',
  },
  {
    id: 'dnb_hge_101',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment se répartissent les compétences scolaires entre les trois échelons de collectivités territoriales en France (commune, département, région), l\'État gardant les programmes et la rémunération des enseignants ?',
    textToSpeak: 'Comment se répartissent la construction et l\'entretien des écoles, collèges et lycées entre la commune, le département et la région ?',
    options: [
      'La commune gère les écoles maternelles et élémentaires, le département gère les collèges, et la région gère les lycées',
      'La région gère les écoles maternelles, la commune gère les lycées, et le département gère les universités',
      'Le département gère à lui seul toutes les écoles, tous les collèges et tous les lycées',
      'L\'Union européenne gère directement tous les collèges français depuis Bruxelles',
    ],
    correctAnswer:
      'La commune gère les écoles maternelles et élémentaires, le département gère les collèges, et la région gère les lycées',
    ruleTitle: 'La démocratie locale : communes, départements et régions',
    explanation:
      'Les citoyens élisent au suffrage universel direct pour 6 ans leurs représentants locaux : 1) le conseil municipal (qui élit le **maire** : état civil, urbanisme, écoles primaires) ; 2) le conseil départemental (**département** : action sociale/RSA/personnes âgées/handicap, routes départementales, **collèges**) ; 3) le conseil régional (**région** : développement économique, transports TER, **lycées**). L\'État reste garant de l\'égalité républicaine (programmes nationaux, diplômes comme le DNB, recrutement et salaire des professeurs).',
    foxTip: 'Mémo ultra-simple : Commune = Écoles primaires ; Département = **Collèges** (ton établissement !) ; Région = Lycées !',
  },
  {
    id: 'dnb_hge_102',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'reorder_sentence',
    prompt: 'Remets dans l\'ordre chronologique les 4 grandes étapes du parcours d\'adoption et d\'entrée en vigueur d\'une loi en France :',
    textToSpeak: 'Remets dans l\'ordre les quatre étapes de l\'adoption et de l\'entrée en vigueur d\'une loi en France.',
    options: [
      'Navette parlementaire et amendements entre l\'Assemblée nationale et le Sénat',
      'Promulgation par le Président de la République et publication au Journal officiel',
      'Dépôt d\'un projet de loi (Gouvernement) ou d\'une proposition de loi (parlementaires)',
      'Vote définitif du texte par le Parlement (et contrôle éventuel du Conseil constitutionnel)',
    ],
    correctAnswer: [
      'Dépôt d\'un projet de loi (Gouvernement) ou d\'une proposition de loi (parlementaires)',
      'Navette parlementaire et amendements entre l\'Assemblée nationale et le Sénat',
      'Vote définitif du texte par le Parlement (et contrôle éventuel du Conseil constitutionnel)',
      'Promulgation par le Président de la République et publication au Journal officiel',
    ],
    ruleTitle: 'Les étapes de fabrication de la loi sous la Ve République',
    explanation:
      '1. Initiative : dépôt du projet ou de la proposition de loi. 2. Discussion, amendements et navette parlementaire entre les deux chambres. 3. Adoption définitive du texte (suivie éventuellement d\'une saisine du Conseil constitutionnel). 4. Promulgation dans les 15 jours par le Président de la République et publication au *Journal officiel* qui rend la loi applicable à tous.',
    foxTip: 'N\'oublie jamais la dernière étape au Brevet : une loi votée n\'entre en vigueur qu\'après sa **promulgation** par le Président et sa publication au **Journal officiel** !',
  },
  {
    id: 'dnb_hge_103',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Par quels principaux modes une personne peut-elle posséder ou acquérir la nationalité française (qui conditionne la citoyenneté nationale à 18 ans) ?',
    textToSpeak: 'Par quels principaux modes une personne peut-elle posséder ou acquérir la nationalité française ?',
    options: [
      'Par le droit du sang (au moins un parent français), par le droit du sol (naissance en France de parents étrangers, acquise à 18 ans sous condition de résidence en France), par mariage ou par décret de naturalisation',
      'Uniquement si ses quatre grands-parents sont nés dans la même commune française',
      'Automatiquement dès la première semaine de vacances touristiques passée sur le territoire français',
      'Exclusivement en achetant un bien immobilier d\'une valeur supérieure à un million d\'euros',
    ],
    correctAnswer:
      'Par le droit du sang (au moins un parent français), par le droit du sol (naissance en France de parents étrangers, acquise à 18 ans sous condition de résidence en France), par mariage ou par décret de naturalisation',
    ruleTitle: 'Nationalité et citoyenneté françaises : droit du sang, droit du sol, naturalisation',
    explanation:
      'Être citoyen français suppose d\'avoir la nationalité française et d\'être majeur (18 ans, en jouissant de ses droits civiques). La France combine : 1) le **droit du sang** (filiation : est français dès la naissance l\'enfant dont au moins un parent est français) ; 2) le **droit du sol** (l\'enfant né en France de parents étrangers devient français à 18 ans — ou dès 13/16 ans sur déclaration — s\'il a résidé au moins 5 ans en France depuis l\'âge de 11 ans) ; 3) la déclaration par **mariage** (après 4 ans de vie commune) et la **naturalisation** (après au moins 5 ans de résidence régulière, maîtrise du français et adhésion aux valeurs de la République).',
    foxTip: 'Droit du sang = par les **parents** ; Droit du sol = par la **naissance et la résidence en France** ; Naturalisation = décision de l\'État pour un étranger résidant durablement en France !',
  },
  {
    id: 'dnb_hge_104',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels sont les principaux droits politiques et civils attachés à la qualité de citoyen français majeur ?',
    textToSpeak: 'Quels sont les principaux droits politiques et civils attachés à la qualité de citoyen français majeur ?',
    options: [
      'Le droit de vote et d\'éligibilité aux élections nationales et locales (suffrage universel, égal et secret), l\'accès à tous les emplois publics de souveraineté, ainsi que les libertés fondamentales (expression, presse, association loi 1901, syndicat, manifestation)',
      'Le droit de ne pas payer d\'impôts et d\'être au-dessus du Code pénal lorsqu\'on vote à chaque élection',
      'Le droit de voter plusieurs fois lors d\'un même scrutin en fonction de son niveau de diplôme',
      'Uniquement le droit de circuler dans sa propre commune de naissance',
    ],
    correctAnswer:
      'Le droit de vote et d\'éligibilité aux élections nationales et locales (suffrage universel, égal et secret), l\'accès à tous les emplois publics de souveraineté, ainsi que les libertés fondamentales (expression, presse, association loi 1901, syndicat, manifestation)',
    ruleTitle: 'Les droits civils, politiques et sociaux du citoyen',
    explanation:
      'Si les droits civils (liberté d\'expression, sûreté, propriété, liberté d\'association — loi de 1901) et sociaux (santé, éducation) appartiennent à toute personne vivant en France, les **droits politiques** nationaux (voter à l\'élection présidentielle, aux législatives ou aux référendums, être éligible comme député/maire/président, concourir aux fonctions régaliennes comme magistrat, policier ou militaire) sont liés à la citoyenneté française dès 18 ans.',
    foxTip: 'Rappelle les caractéristiques constitutionnelles du suffrage en France (art. 3) : il est **universel, égal et secret** (passage obligatoire par l\'isoloir) !',
  },
  {
    id: 'dnb_hge_105',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Pourquoi le paiement de l\'impôt est-il un devoir civique fondamental du citoyen, et quels sont ses autres devoirs envers la collectivité ?',
    textToSpeak: 'Pourquoi le paiement de l\'impôt est-il un devoir fondamental du citoyen, et quels sont ses autres devoirs ?',
    options: [
      'L\'impôt finance les services publics communs (écoles, hôpitaux, justice, police, armée, infrastructures) et réduit les inégalités ; le citoyen a aussi le devoir de respecter la loi, de participer à la défense nationale (recensement/JDC), de siéger comme juré d\'assises s\'il est tiré au sort et de porter secours à autrui',
      'L\'impôt est facultatif et sert uniquement aux loisirs privés des parlementaires',
      'Seuls les citoyens qui ne votent pas ont le devoir de respecter les lois et le Code de la route',
      'Les devoirs du citoyen ne commencent qu\'à l\'âge de la retraite à 64 ans',
    ],
    correctAnswer:
      'L\'impôt finance les services publics communs (écoles, hôpitaux, justice, police, armée, infrastructures) et réduit les inégalités ; le citoyen a aussi le devoir de respecter la loi, de participer à la défense nationale (recensement/JDC), de siéger comme juré d\'assises s\'il est tiré au sort et de porter secours à autrui',
    ruleTitle: 'Les devoirs du citoyen : respect de la loi, impôt et solidarité civique',
    explanation:
      'Dès la DDHC de 1789 (art. 13), la « contribution commune » est répartie entre les citoyens en raison de leurs facultés : payer ses impôts (TVA, impôt sur le revenu, impôts locaux) finance l\'intérêt général et les services publics. Le citoyen a également des devoirs juridiques et moraux : respecter les lois et la politesse/civilité, accomplir le parcours de citoyenneté (recensement, JDC), participer à la justice s\'il est tiré au sort comme juré de cour d\'assises, assister une personne en danger et exercer son droit de vote de façon responsable.',
    foxTip: 'En EMC, associe toujours **Droits ET Devoirs** : les devoirs des uns garantissent l\'effectivité des droits de tous !',
  },
  {
    id: 'dnb_hge_106',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qui possède la « citoyenneté européenne » créée en 1992 par le traité de Maastricht, et quels droits concrets accorde-t-elle ?',
    textToSpeak: 'Qui possède la citoyenneté européenne créée en 1992, et quels droits concrets accorde-t-elle ?',
    options: [
      'Toute personne ayant la nationalité d\'un des 27 États membres de l\'UE ; elle permet de circuler, étudier (Erasmus+) et travailler librement dans l\'UE, de voter et d\'être éligible aux élections municipales et européennes dans son État membre de résidence, de lancer une initiative citoyenne européenne et d\'être protégé par le consulat d\'un autre État membre hors de l\'UE',
      'Elle remplace et supprime la nationalité française et permet de voter à l\'élection présidentielle allemande ou espagnole',
      'Il faut passer un examen payant à Bruxelles à l\'âge de 25 ans pour l\'obtenir',
      'Elle est accordée à tous les habitants du continent américain et asiatique',
    ],
    correctAnswer:
      'Toute personne ayant la nationalité d\'un des 27 États membres de l\'UE ; elle permet de circuler, étudier (Erasmus+) et travailler librement dans l\'UE, de voter et d\'être éligible aux élections municipales et européennes dans son État membre de résidence, de lancer une initiative citoyenne européenne et d\'être protégé par le consulat d\'un autre État membre hors de l\'UE',
    ruleTitle: 'La citoyenneté européenne : une citoyenneté de superposition (Maastricht, 1992)',
    explanation:
      'La citoyenneté de l\'Union européenne s\'ajoute à la citoyenneté nationale sans la remplacer. Un citoyen portugais ou allemand résidant en France peut ainsi voter en France aux **élections municipales** et aux **élections européennes** (mais PAS à l\'élection présidentielle ni aux législatives françaises !). Elle offre aussi le droit de pétition devant le Parlement européen, le recours au Médiateur européen et le droit d\'initiative citoyenne européenne (1 million de signatures dans au moins 7 États).',
    foxTip: 'Piège ultra-fréquent au Brevet : un citoyen d\'un autre pays de l\'UE vivant en France peut voter en France aux **municipales** et aux **européennes**, mais JAMAIS à la présidentielle ni aux législatives !',
  },
  {
    id: 'dnb_hge_107',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quel rôle jouent les médias libres et pluralistes en démocratie, et quelle attitude un citoyen responsable doit-il adopter face à l\'information sur Internet et les réseaux sociaux ?',
    textToSpeak: 'Quel rôle jouent les médias en démocratie, et quelle attitude adopter face à l\'information sur les réseaux sociaux ?',
    options: [
      'Garantie par la loi de 1881, la liberté de la presse éclaire le débat démocratique (dans le respect de la loi : interdiction de la diffamation et de l\'incitation à la haine) ; face aux infox (fake news), bulles de filtres et théories du complot, le citoyen doit exercer son esprit critique en vérifiant l\'auteur, la date et en croisant des sources fiables',
      'Tout ce qui est partagé par des milliers d\'internautes sur les réseaux sociaux est automatiquement vrai et vérifié par l\'État',
      'La liberté d\'expression sur Internet autorise le cyberharcèlement, l\'injure raciste et la diffamation dès lors qu\'on utilise un pseudonyme',
      'En démocratie, un seul journal officiel contrôlé par le Gouvernement doit exister pour éviter les débats',
    ],
    correctAnswer:
      'Garantie par la loi de 1881, la liberté de la presse éclaire le débat démocratique (dans le respect de la loi : interdiction de la diffamation et de l\'incitation à la haine) ; face aux infox (fake news), bulles de filtres et théories du complot, le citoyen doit exercer son esprit critique en vérifiant l\'auteur, la date et en croisant des sources fiables',
    ruleTitle: 'Opinion publique, médias, liberté d\'expression et esprit critique',
    explanation:
      'Protégée par la DDHC (art. 11) et la loi du 29 juillet 1881 sur la liberté de la presse, l\'indépendance et le pluralisme des médias permettent aux citoyens de se forger une opinion éclairée avant de voter. Mais cette liberté a des limites légales (interdiction de l\'injure, de la diffamation, du cyberharcèlement, de l\'incitation à la haine ou de l\'apologie du terrorisme). Sur les réseaux sociaux, où les algorithmes favorisent le sensationnel (« bulles de filtres ») et les infox, il faut toujours identifier la source, vérifier la date/l\'image et croiser les informations.',
    foxTip: '3 réflexes d\'esprit critique à citer au DNB face à une publication virale : **1. Identifier l\'auteur/la source**, **2. Vérifier la date et le contexte de l\'image**, **3. Croiser avec plusieurs médias journalistiques reconnus** !',
  },
  {
    id: 'dnb_hge_108',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Comment un jeune (même avant 18 ans !) ou un citoyen adulte peut-il s\'engager concrètement dans la vie démocratique, sociale ou environnementale en dehors du seul vote ?',
    textToSpeak: 'Comment un jeune ou un citoyen peut-il s\'engager concrètement dans la vie démocratique et solidaire ?',
    options: [
      'Au collège (délégué de classe, éco-délégué, Conseil de la vie collégienne — CVC), dans une association (loi de 1901 : bénévolat humanitaire, sportif, culturel, écologique, création d\'une Junior Association dès 11 ans), par le Service civique (16-25 ans), la réserve opérationnelle/citoyenne, un syndicat ou un parti politique',
      'Aucun engagement civique ou associatif n\'est autorisé par la loi française avant l\'âge de 25 ans',
      'Uniquement en devenant ministre ou préfet de département',
      'L\'engagement citoyen se limite strictement à regarder le journal télévisé une fois par an',
    ],
    correctAnswer:
      'Au collège (délégué de classe, éco-délégué, Conseil de la vie collégienne — CVC), dans une association (loi de 1901 : bénévolat humanitaire, sportif, culturel, écologique, création d\'une Junior Association dès 11 ans), par le Service civique (16-25 ans), la réserve opérationnelle/citoyenne, un syndicat ou un parti politique',
    ruleTitle: 'L\'engagement citoyen : associations (loi de 1901), démocratie scolaire et bénévolat',
    explanation:
      'La citoyenneté ne se réduit pas au bulletin de vote : c\'est une pratique active de la fraternité et de la démocratie au quotidien ! Dès le collège, l\'élève apprend la démocratie représentative (élection des délégués de classe, CVC, éco-délégués). La France compte plus d\'1,5 million d\'associations (loi du 1er juillet 1901, ex. Restos du Cœur, Croix-Rouge, Secours populaire, WWF) reposant sur des millions de bénévoles, et les jeunes de 16 à 25 ans peuvent accomplir un Service civique ou devenir sapeurs-pompiers volontaires.',
    foxTip: 'Au Brevet, on demande très souvent dans la question d\'EMC de « proposer un exemple concret d\'engagement à ton échelle de collégien » : pense à **éco-délégué**, **délégué au CVC**, **collecte solidaire avec une association loi 1901** ou **jeune sapeur-pompier** !',
  },
  {
    id: 'dnb_hge_109',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Quels principes fondamentaux garantissent une justice équitable en France, et quelle particularité existe pour les mineurs délinquants ?',
    textToSpeak: 'Quels principes garantissent une justice équitable en France, et quelle particularité existe pour les mineurs ?',
    options: [
      'L\'indépendance des magistrats, la présomption d\'innocence, le droit à un avocat et le droit de faire appel ; pour les moins de 18 ans, une justice spécialisée (juge des enfants, tribunal pour enfants) privilégie les mesures éducatives sur la répression',
      'Toute personne accusée est présumée coupable sans avocat et aucun jugement ne peut jamais être contesté en appel',
      'Les mineurs de 13 à 17 ans sont jugés directement par le conseil municipal de leur ville en séance publique télévisée',
      'La justice pénale française est rendue directement par le ministre de l\'Intérieur sans tribunal',
    ],
    correctAnswer:
      'L\'indépendance des magistrats, la présomption d\'innocence, le droit à un avocat et le droit de faire appel ; pour les moins de 18 ans, une justice spécialisée (juge des enfants, tribunal pour enfants) privilégie les mesures éducatives sur la répression',
    ruleTitle: 'La Justice en France : garanties de l\'État de droit et justice des mineurs',
    explanation:
      'En France, la justice est rendue « au nom du peuple français » : elle distingue la justice civile (litiges entre personnes), la justice pénale (infractions punies par la loi : contraventions ➔ tribunal de police ; délits ➔ tribunal correctionnel ; crimes ➔ cour d\'assises / cour criminelle) et la justice administrative. Elle garantit la gratuité, la **présomption d\'innocence**, les droits de la défense (avocat) et le double degré de juridiction (**appel**). Pour les mineurs (Code de la justice pénale des mineurs, héritier de l\'ordonnance de 1945), le juge des enfants protège aussi les mineurs en danger et privilégie l\'éducation et la réinsertion.',
    foxTip: '3 niveaux d\'infractions pénales à ne pas confondre : **Contravention** (amende) ➔ **Délit** (tribunal correctionnel) ➔ **Crime** (cour d\'assises, avec jurés citoyens tirés au sort) !',
  },
  {
    id: 'dnb_hge_110',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Qui est le « chef des armées » selon l\'article 15 de la Constitution de la Ve République, et quelles sont les grandes missions de la Défense nationale aujourd\'hui ?',
    textToSpeak: 'Qui est le chef des armées en France, et quelles sont les grandes missions de la Défense nationale ?',
    options: [
      'Le Président de la République (qui détient seul le pouvoir d\'engager la dissuasion nucléaire) ; la Défense protège le territoire, la population et les intérêts français (opération Sentinelle, surveillance maritime/aérienne, cyberdéfense, secours lors de catastrophes) et participe à la stabilité internationale (OPEX)',
      'Le président de l\'Assemblée nationale ; l\'armée française a uniquement le droit d\'intervenir lors du défilé du 14 Juillet',
      'Le secrétaire général de l\'OTAN ; la France a supprimé son armée nationale depuis 1997',
      'Les maires des grandes métropoles, qui commandent chacun une flotte de sous-marins nucléaires',
    ],
    correctAnswer:
      'Le Président de la République (qui détient seul le pouvoir d\'engager la dissuasion nucléaire) ; la Défense protège le territoire, la population et les intérêts français (opération Sentinelle, surveillance maritime/aérienne, cyberdéfense, secours lors de catastrophes) et participe à la stabilité internationale (OPEX)',
    ruleTitle: 'L\'organisation et les missions de la Défense nationale et de la sécurité globale',
    explanation:
      'Depuis la suspension du service militaire obligatoire en 1997 (sous Jacques Chirac), la France dispose d\'une **armée professionnelle** (armée de Terre, Marine nationale, armée de l\'Air et de l\'Espace, appuyées par la Gendarmerie et la cyberdéfense). Le **Président de la République** est le chef des armées (art. 15), le Premier ministre est responsable de la Défense nationale (art. 21) et le Parlement autorise la prolongation des interventions extérieures (OPEX) au-delà de 4 mois (art. 35). Face aux nouvelles menaces (terrorisme avec le plan Vigipirate et l\'opération Sentinelle, cyberattaques, pandémies, catastrophes climatiques), la défense est globale.',
    foxTip: 'Exemples concrets de missions des armées à citer au Brevet : **opération Sentinelle** (protection antiterroriste sur le territoire national), **OPEX** (opérations extérieures), **dissuasion nucléaire**, **cyberdéfense** et aide aux populations (cyclones outre-mer) !',
  },
  {
    id: 'dnb_hge_111',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'En quoi consiste le « parcours de citoyenneté » obligatoire pour tous les jeunes Françaises et Français depuis la suspension du service national en 1997 ?',
    textToSpeak: 'En quoi consiste le parcours de citoyenneté obligatoire pour tous les jeunes Français ?',
    options: [
      'Trois étapes obligatoires : 1) l\'enseignement de défense au collège et au lycée, 2) le recensement citoyen à 16 ans (en mairie ou en ligne), 3) la Journée Défense et Citoyenneté (JDC) avant 18 ans',
      'Deux années obligatoires de caserne militaire entre 16 et 18 ans pour tous les lycéens',
      'Une inscription facultative réservée uniquement aux garçons souhaitant devenir militaires de carrière',
      'Un stage obligatoire d\'un mois au Parlement européen de Strasbourg à l\'âge de 14 ans',
    ],
    correctAnswer:
      'Trois étapes obligatoires : 1) l\'enseignement de défense au collège et au lycée, 2) le recensement citoyen à 16 ans (en mairie ou en ligne), 3) la Journée Défense et Citoyenneté (JDC) avant 18 ans',
    ruleTitle: 'Le parcours de citoyenneté : enseignement de défense, recensement à 16 ans et JDC',
    explanation:
      'Pour maintenir le lien Armée-Nation auprès de tous les jeunes (filles et garçons), la loi de 1997 a instauré le parcours de citoyenneté en 3 étapes : 1) l\'**enseignement de défense** dans les programmes d\'Histoire-EMC de 3e et du lycée ; 2) le **recensement citoyen obligatoire à 16 ans** (qui permet aussi l\'inscription automatique sur les listes électorales à 18 ans !) ; 3) la **JDC** (Journée Défense et Citoyenneté : présentation des enjeux de défense, test de lecture, gestes de premiers secours). Le certificat de recensement puis celui de la JDC sont indispensables pour s\'inscrire au baccalauréat, au permis de conduire ou aux concours publics !',
    foxTip: 'Sujet classique du DNB ! Retiens pourquoi le recensement à 16 ans et la JDC sont indispensables dans ta vie quotidienne : sans l\'attestation, impossible de passer le **permis de conduire** ou le **baccalauréat**, et le recensement déclenche ton **inscription automatique sur les listes électorales à 18 ans** !',
  },
  {
    id: 'dnb_hge_112',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'reorder_sentence',
    prompt: 'Remets dans l\'ordre chronologique de la vie d\'un jeune Français les 4 étapes qui jalonnent le parcours de citoyenneté jusqu\'à l\'exercice du droit de vote :',
    textToSpeak: 'Remets dans l\'ordre les quatre étapes du parcours de citoyenneté d\'un jeune Français jusqu\'au droit de vote.',
    options: [
      'Journée Défense et Citoyenneté (JDC) avant 18 ans',
      'Enseignement de défense au collège (classe de 3e)',
      'Inscription automatique sur les listes électorales et droit de vote à 18 ans',
      'Recensement citoyen obligatoire à la mairie (ou en ligne) à 16 ans',
    ],
    correctAnswer: [
      'Enseignement de défense au collège (classe de 3e)',
      'Recensement citoyen obligatoire à la mairie (ou en ligne) à 16 ans',
      'Journée Défense et Citoyenneté (JDC) avant 18 ans',
      'Inscription automatique sur les listes électorales et droit de vote à 18 ans',
    ],
    ruleTitle: 'Les 4 jalons chronologiques du parcours citoyen du jeune Français',
    explanation:
      '1. Au collège (3e, vers 14-15 ans) : enseignement de défense en cours d\'Histoire-EMC. 2. Dès 16 ans (dans les 3 mois suivant le 16e anniversaire) : recensement citoyen obligatoire. 3. Entre 16 et 18 ans (vers 17 ans) : convocation à la Journée Défense et Citoyenneté (JDC). 4. À 18 ans : inscription d\'office sur les listes électorales et pleine citoyenneté politique.',
    foxTip: '14-15 ans (Enseignement de défense) ➔ 16 ans (Recensement) ➔ ~17 ans (JDC) ➔ 18 ans (Listes électorales & Vote) !',
  },
  {
    id: 'dnb_hge_113',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'multiple_choice',
    prompt: 'Dans quels cadres internationaux la France engage-t-elle ses armées pour participer à la sécurité collective et au maintien de la paix dans le monde ?',
    textToSpeak: 'Dans quels cadres internationaux la France engage-t-elle ses armées pour le maintien de la paix dans le monde ?',
    options: [
      'Au sein de l\'ONU (missions de maintien de la paix des « Casques bleus » décidées par le Conseil de sécurité), de l\'OTAN (alliance militaire de défense collective transatlantique) et de la Politique de sécurité et de défense commune (PSDC) de l\'Union européenne, ainsi que par des accords bilatéraux',
      'Exclusivement de manière solitaire, la France n\'appartenant à aucune organisation internationale ni alliance militaire',
      'Sous le commandement du pacte de Varsovie dirigé depuis Moscou',
      'Uniquement sous les ordres de la Banque centrale européenne de Francfort',
    ],
    correctAnswer:
      'Au sein de l\'ONU (missions de maintien de la paix des « Casques bleus » décidées par le Conseil de sécurité), de l\'OTAN (alliance militaire de défense collective transatlantique) et de la Politique de sécurité et de défense commune (PSDC) de l\'Union européenne, ainsi que par des accords bilatéraux',
    ruleTitle: 'Défense française, sécurité collective internationale (ONU, OTAN) et défense européenne',
    explanation:
      'La sécurité de la France est indissociable de ses engagements internationaux : 1) l\'**ONU** (membre permanent du Conseil de sécurité, contribution financière et militaire aux opérations de maintien de la paix des Casques bleus, comme la FINUL au Liban) ; 2) l\'**OTAN** (Organisation du traité de l\'Atlantique Nord, créée en 1949 : solidarité militaire entre alliés nord-américains et européens, réassurance sur le flanc Est de l\'Europe) ; 3) l\'**Union européenne** (missions civiles et militaires de la PSDC, lutte contre la piraterie maritime, formation).',
    foxTip: 'Retiens les 3 cercles internationaux de la Défense française : **ONU** (maintien de la paix mondiale / Casques bleus) + **OTAN** (alliance défensive euro-atlantique) + **UE / PSDC** (coopération européenne de défense) !',
  },
  {
    id: 'dnb_hge_114',
    level: '3EME',
    category: 'brevet_histoire_geo_emc',
    type: 'interactive_timeline',
    prompt: 'EMC & Histoire de la République : place ces 4 grandes conquêtes des droits, de la laïcité et de la citoyenneté en France sur la bonne période de la frise :',
    textToSpeak: 'Place ces quatre grandes conquêtes de la République et de la citoyenneté en France sur la frise chronologique.',
    timelinePayload: {
      periods: DNB_PERIODS_CITOYENNETE,
      events: [
        {
          id: 'ev_cit_1905',
          title: 'Lois Jules Ferry (école gratuite, laïque et obligatoire), liberté de la presse et loi de séparation des Églises et de l\'État',
          periodId: 'cit_3rep',
          hint: 'Enracinement des libertés républicaines et de la laïcité sous la IIIe République',
        },
        {
          id: 'ev_cit_1992_2000',
          title: 'Instauration de la citoyenneté européenne (Maastricht), suspension du service militaire (JDC) et loi sur la parité politique',
          periodId: 'cit_mod',
          hint: 'Élargissement européen de la citoyenneté et égalité femmes-hommes aux élections',
        },
        {
          id: 'ev_cit_1789_1848',
          title: 'Déclaration des droits de l\'homme et du citoyen (DDHC), abolition définitive de l\'esclavage et suffrage universel masculin',
          periodId: 'cit_rev',
          hint: 'Fondations révolutionnaires des droits et premier suffrage masculin',
        },
        {
          id: 'ev_cit_1944_1945',
          title: 'Droit de vote et d\'éligibilité des femmes françaises et création de la Sécurité sociale',
          periodId: 'cit_lib',
          hint: 'Universalité complète du suffrage et naissance de la République sociale à la Libération',
        },
      ],
    },
    correctAnswer: {
      ev_cit_1905: 'cit_3rep',
      ev_cit_1992_2000: 'cit_mod',
      ev_cit_1789_1848: 'cit_rev',
      ev_cit_1944_1945: 'cit_lib',
    },
    ruleTitle: 'Les grandes étapes de la construction de la citoyenneté républicaine en France',
    explanation:
      '1789 et 1848 : DDHC (26 août 1789), abolition définitive de l\'esclavage et suffrage universel masculin (1848). 1881-1905 : liberté de la presse (1881), école laïque Jules Ferry (1881-1882), liberté d\'association (1901) et loi de séparation des Églises et de l\'État (9 décembre 1905). 1944-1945 : vote des femmes et Sécurité sociale. 1992-2000 : citoyenneté européenne (1992), parcours de citoyenneté/JDC (1997), parité et quinquennat (2000).',
    foxTip: 'Cette frise relie parfaitement l\'Histoire et l\'EMC pour mobiliser des repères historiques précis dans tes réponses argumentées du Brevet !',
  },
];

