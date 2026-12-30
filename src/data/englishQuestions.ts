import { Question, PrimaryLevel } from '../types';

type RawEnglishMC = [
  prompt: string,
  correct: string,
  w1: string,
  w2: string,
  w3: string,
  ruleTitle: string,
  explanation: string,
  foxTip: string,
  postAnswerMnemonic?: string
];

type RawEnglishReorder = [
  prompt: string,
  shuffledWords: string[],
  orderedWords: string[],
  ruleTitle: string,
  explanation: string,
  foxTip: string,
  postAnswerMnemonic?: string
];

const ENGLISH_MC_RAW: Record<PrimaryLevel, RawEnglishMC[]> = {
  // =========================================================
  // CE1 — 40 QCM + 4 PHRASES À REMETTRE DANS L'ORDRE = 44 QUESTIONS
  // =========================================================
  CE1: [
    ['Comment dit-on « Bonjour » en anglais ?', 'Hello', 'Goodbye', 'Thank you', 'Please', 'Saluer en anglais', '« Hello » (ou « Hi ») veut dire Bonjour ! « Goodbye » veut dire Au revoir.', 'C’est la salutation la plus célèbre au monde quand on rencontre quelqu’un ou qu’on décroche le téléphone !'],
    ['Comment dit-on « Au revoir » en anglais ?', 'Goodbye', 'Hello', 'Good morning', 'Yes', 'Prendre congé', '« Goodbye » (ou « Bye ») signifie Au revoir.', 'Pense à la petite formule « Bye-bye ! » que l’on dit en faisant coucou de la main au moment de partir.', 'Un coucou de la main au départ : GOODBYE, c\'est le salut pour partir !'],
    ['Que signifie « Thank you » en français ?', 'Merci', 'S’il te plaît', 'Pardon', 'Bonsoir', 'La politesse en anglais', '« Thank you » veut dire « Merci » !', 'On répond souvent "You’re welcome" après "Thank you" !'],
    ['Comment dit-on « S’il te plaît » en anglais ?', 'Please', 'Thanks', 'Sorry', 'No', 'Les mots magiques de politesse', '« Please » signifie « S’il te plaît » ou « S’il vous plaît ».', 'C’est le mot magique de politesse que l’on ajoute à la fin d’une demande (il commence par la lettre P) !'],
    ['Comment dit-on « Oui » et « Non » en anglais ?', 'Yes / No', 'Hi / Bye', 'Up / Down', 'In / Out', 'Répondre par oui ou non', '« Yes » veut dire Oui, et « No » veut dire Non.', 'Pense aux deux réponses courtes les plus connues pour accepter ou refuser en anglais (comme « ok » / « non »).', 'Pouce en l\'air : YES ! Tête qui refuse : NO !'],
    ['Quelle couleur correspond au mot anglais « Red » ?', 'Rouge', 'Bleu', 'Vert', 'Jaune', 'Les couleurs : Red', '« Red » signifie Rouge (comme les célèbres bus de Londres !).', 'En anglais comme en français, cette couleur vive (celle des fraises) commence par R !'],
    ['Quelle couleur correspond au mot anglais « Blue » ?', 'Bleu', 'Blanc', 'Noir', 'Brun', 'Les couleurs : Blue', '« Blue » veut dire Bleu (la couleur du ciel et de la mer), avec les mêmes lettres que « bleu ».', 'C’est un mot presque transparent : il s’écrit avec les mêmes 4 lettres que la couleur du ciel en français, juste inversées à la fin !'],
    ['Comment dit-on la couleur « Vert » en anglais ?', 'Green', 'Grey', 'Yellow', 'Pink', 'Les couleurs : Green', '« Green » signifie Vert (comme l’herbe).', 'Pense à la couleur de l’herbe, des feuilles et des terrains de golf : en anglais, ce mot commence par GR !', 'GREEN rime avec la grenouille verte qui saute sur son nénuphar !'],
    ['Comment dit-on la couleur « Jaune » en anglais ?', 'Yellow', 'Orange', 'White', 'Purple', 'Les couleurs : Yellow', '« Yellow » veut dire Jaune (comme le Soleil ou un citron).', 'Pense à la couleur lumineuse du soleil, d’un citron ou d’un poussin : en anglais, ce mot commence par la lettre Y !', 'YELLOW brille d\'un beau jaune poussin comme un rayon d\'or !'],
    ['Que signifie la couleur « Black » ?', 'Noir', 'Blanc', 'Bleu', 'Gris', 'Noir et Blanc', '« Black » signifie Noir, et « White » signifie Blanc.', 'Attention à ne pas confondre Black (Noir) et Blanc (White) !', 'BLACK comme une panthère noire la nuit, tout l\'inverse de la neige !'],
    ['Comment dit-on « Blanc » en anglais ?', 'White', 'Black', 'Brown', 'Pink', 'Les couleurs : White', '« White » veut dire Blanc (comme la neige).', 'Pense au titre anglais du célèbre conte « Blanche-Neige » (Snow …) : c’est la couleur de la neige !', 'WHITE comme une colombe toute blanche dans les nuages !'],
    ['Quelle couleur est « Pink » ?', 'Rose', 'Violet', 'Marron', 'Gris', 'Les couleurs : Pink', '« Pink » signifie Rose en anglais (comme les flamants roses ou « The Pink Panther »).', 'Pense à la célèbre panthère de dessin animé (The Pink Panther) ou à la couleur des flamants !', 'PINK = rose bonbon, comme une barbe à papa toute sucrée !'],
    ['Quelle couleur est « Purple » ?', 'Violet', 'Rose', 'Jaune', 'Vert', 'Les couleurs : Purple', '« Purple » signifie Violet.', 'C’est la couleur que l’on obtient en mélangeant du rouge et du bleu, comme les raisins ou la lavande !'],
    ['Quelle couleur est « Brown » ?', 'Marron / Brun', 'Bleu', 'Blanc', 'Noir', 'Les couleurs : Brown', '« Brown » veut dire Marron ou Brun (comme un ours brun : a brown bear).', 'Brown ressemble au mot français "brun" !'],
    ['Quel nombre est « Three » ?', '3', '2', '4', '13', 'Compter en anglais (1 à 10)', 'One (1), Two (2), Three (3) !', 'One, two, three = 1, 2, 3 !', 'THREE = 3, comme les 3 petits cochons qui comptent sur leurs doigts !'],
    ['Comment écrit-on le nombre « 5 » en anglais ?', 'Five', 'Four', 'Six', 'Seven', 'Compter en anglais', 'Four = 4, Five = 5, Six = 6.', 'Pense à l’expression sportive « High … ! » quand on tape dans la main avec ses 5 doigts ouverts !', 'High FIVE ! On tape dans la main avec ses 5 doigts ouverts !'],
    ['Quel nombre correspond à « Seven » ?', '7', '6', '8', '9', 'Compter en anglais', 'En anglais, on compte : Five (5), Six (6), Seven (7), Eight (8). « Seven » vaut donc 7.', 'Six (6), Seven (7), Eight (8) !', 'SEVEN = 7, comme les 7 nains ou les 7 jours de la semaine !'],
    ['Comment dit-on « 10 » en anglais ?', 'Ten', 'Nine', 'Two', 'Twelve', 'Compter jusqu’à 10', 'Eight (8), Nine (9), Ten (10) !', 'Compte sur tes doigts en anglais : Eight (8), Nine (9)… quel petit mot de 3 lettres arrive juste après ?', 'TEN = 10, tous les doigts de tes mains bien tendus !'],
    ['Quel nombre est « One » ?', '1', '10', '11', '0', 'Le chiffre 1 en anglais', '« One » signifie 1 : c’est le premier nombre quand on compte (One, Two, Three).', 'Number one = numéro 1 !'],
    ['Quel nombre est « Eight » ?', '8', '7', '9', '4', 'Les nombres de 1 à 10', '« Eight » signifie 8 en anglais : il se place juste entre Seven (7) et Nine (9).', 'Seven, Eight, Nine = 7, 8, 9 !', 'EIGHT = 8, comme les 8 pattes d\'une pieuvre dans l\'océan !'],
    ['Quel animal est « a cat » ?', 'Un chat', 'Un chien', 'Un oiseau', 'Un poisson', 'Les animaux familiers', '« A cat » signifie un chat.', 'C’est un mot très proche du français : enlève juste la lettre H au nom de cet animal qui ronronne et adore le lait !'],
    ['Comment dit-on « un chien » en anglais ?', 'A dog', 'A duck', 'A pig', 'A cow', 'Les animaux familiers', '« A dog » veut dire un chien (pense au hot-dog ou au bouledogue).', 'Pense au mot « hot-… » ou « boule-… » : un petit mot de 3 lettres qui désigne le fidèle compagnon qui aboie !', 'A DOG = un chien qui aboie « wouaf ! » et remue la queue.'],
    ['Quel animal est « a fox » (comme notre mascotte Kitsune !) ?', 'Un renard', 'Un loup', 'Un ours', 'Un lion', 'Les animaux de la forêt', '« A fox » signifie un renard en anglais !', 'Observe notre mascotte Kitsune à la fourrure rousse et à la grande queue touffue : quel animal de la forêt est-ce ?', 'A FOX = la rusée renarde rousse à queue touffue, comme Kitsune !'],
    ['Quel animal est « a rabbit » ?', 'Un lapin', 'Une souris', 'Une grenouille', 'Une tortue', 'Les animaux', '« A rabbit » veut dire un lapin.', 'C’est un petit animal à longues oreilles qui adore les carottes et saute partout dans les prés !'],
    ['Comment dit-on « un oiseau » en anglais ?', 'A bird', 'A fish', 'A bee', 'A bear', 'Les animaux', '« A bird » signifie un oiseau.', 'Cherche le mot anglais qui commence par B et désigne l’animal à plumes qui vole dans le ciel !', 'A BIRD bat des ailes comme un oisillon à plumes dans le ciel !'],
    ['Quel animal nage dans l’eau et s’appelle « a fish » ?', 'Un poisson', 'Un cheval', 'Un mouton', 'Un singe', 'Les animaux aquatiques', '« A fish » veut dire un poisson.', 'Pense au célèbre plat anglais « … and chips » : un animal à nageoires qui vit dans la mer ou un aquarium !', 'A FISH nage parmi les poissons, comme dans le plat fish and chips !'],
    ['Quel animal de la ferme est « a horse » ?', 'Un cheval', 'Une vache', 'Une poule', 'Un cochon', 'Les animaux de la ferme', '« A horse » signifie un cheval.', 'Pense à l’animal de l’équitation qui galope dans les prés et porte une selle !', 'A HORSE galope au vent avec les chevaux dans le pré !'],
    ['Qui est « Mum » (ou « Mother ») dans la famille ?', 'Maman (la mère)', 'Papa (le père)', 'La sœur', 'La tante', 'La famille en anglais', '« Mum » signifie Maman, et « Mother » signifie la mère.', 'Observe la ressemblance des sons : « Mum » et « Mother » commencent tous deux par M, comme le mot français !', 'MUM et MOTHER commencent par M, comme les mamans tendres !'],
    ['Qui est « Dad » (ou « Father ») ?', 'Papa (le père)', 'Le frère', 'L’oncle', 'Le grand-père', 'La famille en anglais', '« Dad » signifie Papa, et « Father » signifie le père.', 'C’est le mot affectueux très court qui désigne le parent masculin dans la famille !'],
    ['Que veut dire « My sister » ?', 'Ma sœur', 'Mon frère', 'Ma cousine', 'Ma mère', 'Frère et sœur', '« Sister » = sœur, et « Brother » = frère.', 'Sister = sœur, Brother = frère !', 'SISTER commence par S, comme ta sœur qui te sourit !'],
    ['Que veut dire « My brother » ?', 'Mon frère', 'Mon père', 'Mon ami', 'Mon chien', 'La famille', '« Brother » signifie frère.', 'Élimine les mots qui désignent les parents ou les animaux : ce mot anglais désigne le garçon de la même fratrie !', 'BROTHER commence par B, comme un super grand frangin (les frères) !'],
    ['Que signifie la question « What is your name? » ?', 'Comment t’appelles-tu ?', 'Quel âge as-tu ?', 'Où habites-tu ?', 'Quelle heure est-il ?', 'Se présenter en anglais', '« Name » veut dire prénom/nom : « What is your name? » = Comment t’appelles-tu ? On répond : « My name is... ».', 'Repère le mot « name » dans la question : il ressemble beaucoup au mot français qui sert à se présenter !', 'Pour demander l\'identité d\'un ami, retiens le mot-clé NAME (prénom) !'],
    ['Que réponds-tu si on te demande « How are you? » (Comment ça va ?) ?', 'I am fine, thank you!', 'My name is Leo.', 'Goodbye!', 'It is blue.', 'Dire comment on va', '« How are you? » = Comment vas-tu ? -> « I am fine, thank you! » (Je vais bien, merci !).', 'I’m fine = Je vais bien !', 'Sourire aux lèvres, on répond « I am FINE, thank you! » quand la forme est au top !'],
    ['Quand dit-on « Good morning! » en anglais ?', 'Le matin', 'Le soir avant de dormir', 'Seulement à minuit', 'Pour dire au revoir', 'Les moments de la journée', '« Morning » est le matin : on dit « Good morning » pour souhaiter une bonne matinée / dire bonjour le matin.', 'C’est le moment de la journée où le soleil se lève, au réveil et au petit-déjeuner !'],
    ['Quand dit-on « Good night! » ?', 'Pour souhaiter une bonne nuit', 'Au petit-déjeuner', 'À midi à la cantine', 'Quand on arrive à l’école', 'Les salutations du soir', '« Night » signifie la nuit : « Good night » = Bonne nuit !', 'Repère le mot « night » (la fin de la journée quand les étoiles brillent) : quand prononce-t-on cette formule ?', 'Pyjama prêt et étoiles qui brillent : on glisse un doux NIGHT avant les rêves !'],
    ['Quelle partie du corps est « the head » ?', 'La tête', 'La main', 'Le pied', 'Le ventre', 'Le corps humain (Head, shoulders, knees and toes)', 'Dans la célèbre chanson : « Head » = la tête !', 'Pense à la célèbre chanson anglaise « Head, shoulders, knees and toes » : on commence tout en haut du corps !', 'HEAD tout en haut du corps : on pose les mains sur son crâne !'],
    ['Que désignent « eyes » sur ton visage ?', 'Les yeux', 'Les oreilles', 'Les dents', 'Les cheveux', 'Le visage en anglais', '« Eyes » = les yeux, « Nose » = le nez, « Mouth » = la bouche, « Ears » = les oreilles.', 'C’est la paire d’organes sur ton visage qui te permet de voir les couleurs et de lire !'],
    ['Que signifie « a hand » ?', 'Une main', 'Un pied', 'Une jambe', 'Un nez', 'Le corps humain', '« Hand » signifie la main (pense au sport le handball, où on joue à la main !).', 'Pense au sport collectif le « hand-ball », où l’on lance le ballon sans utiliser les pieds !', 'HAND = la main, exactement comme les joueurs de handball qui lancent la balle !'],
    ['Quel fruit est « an apple » ?', 'Une pomme', 'Une poire', 'Une fraise', 'Une cerise', 'Les fruits en anglais', '« An apple » signifie une pomme.', 'Pense au célèbre logo d’ordinateurs qui représente un fruit croqué bien connu des vergers !', 'AN APPLE croque sous la dent comme les pommes rouges du verger !'],
    ['Que veut dire l’adjectif « big » (opposé à « small ») ?', 'Grand / Gros', 'Petit', 'Rapide', 'Triste', 'Les adjectifs de base', '« Big » veut dire grand/gros (ex: Big Ben), et « small » (ou « little ») veut dire petit.', 'Big = grand, Small = petit !', 'BIG = géant comme un éléphant, face au minuscule souriceau SMALL !'],
  ],

  // =========================================================
  // CE2 — 40 QCM + 4 PHRASES À REMETTRE DANS L'ORDRE = 44 QUESTIONS
  // =========================================================
  CE2: [
    ['Quel jour de la semaine est « Monday » ?', 'Lundi', 'Mardi', 'Mercredi', 'Dimanche', 'Les jours de la semaine en anglais', 'Monday = Lundi (jour de la Lune : Moon).', 'Attention au piège de la première lettre M : ce mot vient de « Moon » (la Lune) et désigne le tout premier jour de la semaine !', 'MONDAY lance la semaine d\'école juste après le dimanche, sous le signe de la Lune !'],
    ['Comment dit-on « Mercredi » en anglais ?', 'Wednesday', 'Tuesday', 'Thursday', 'Friday', 'Les jours de la semaine', 'Monday (Lun), Tuesday (Mar), Wednesday (Mer), Thursday (Jeu), Friday (Ven).', 'Récite la semaine anglaise dans l’ordre : Monday (1), Tuesday (2)… quel jour arrive en 3e position ?', 'WEDNESDAY se cache pile au milieu de la semaine, entre mardi et jeudi !'],
    ['Quel jour est « Friday » ?', 'Vendredi', 'Jeudi', 'Samedi', 'Mardi', 'Les jours de la semaine', '« Friday » est Vendredi (pense au Black Friday !).', 'Pense au « Black … » ou au dernier jour d’école juste avant le week-end !', 'FRIDAY sonne la cloche du dernier jour d\'école juste avant le week-end !'],
    ['Quel jour du week-end est « Sunday » ?', 'Dimanche', 'Samedi', 'Lundi', 'Vendredi', 'Le week-end en anglais', 'Saturday = Samedi, Sunday = Dimanche (le jour du Soleil : Sun !).', 'Observe le début du mot : « Sun » veut dire Soleil ! C’est le tout dernier jour du week-end.', 'SUNDAY brille de mille feux : c\'est le repos ensoleillé qui clôt le week-end !'],
    ['Attention à ces deux jours proches : lequel veut dire « Mardi » ?', 'Tuesday', 'Thursday', 'Saturday', 'Monday', 'Ne pas confondre Tuesday et Thursday', '« Tuesday » = Mardi (2e jour), « Thursday » = Jeudi.', 'Tuesday = Mardi ; Thursday = Jeudi !', 'TUESDAY (sans H) arrive en 2e position ; le jeudi prend un H au début !'],
    ['Quel temps fait-il quand on dit « It is sunny! » ?', 'Il fait beau / il y a du soleil', 'Il pleut', 'Il neige', 'Il y a du brouillard', 'La météo (The weather)', '« Sun » = le soleil -> « It is sunny » = Il fait ensoleillé !', 'Sun = Soleil -> Sunny = ensoleillé !', 'SUNNY brille de mille rayons : vite, on sort les lunettes et la casquette !'],
    ['Que signifie « It is raining » (ou « It is rainy ») ?', 'Il pleut', 'Il fait très chaud', 'Il y a du vent', 'Il fait beau', 'La météo en anglais', '« Rain » = la pluie (comme dans rainbow, l’arc-en-ciel). Donc « It is raining » = Il pleut !', 'Pense au mot « rainbow » (arc-en-ciel) qui contient « rain » : quel temps fait-il quand on sort son parapluie ?', 'IT IS RAINING ! Les gouttes tombent du ciel, vite on ouvre le parapluie !'],
    ['Que signifie « It is cold » ?', 'Il fait froid', 'Il fait chaud', 'Il neige', 'Il fait nuit', 'Chaud et froid', '« Cold » = froid, et son contraire est « Hot » = très chaud.', 'Cold = froid, Hot = chaud !', 'COLD fait claquer des dents sous la neige ; HOT brûle comme le désert !'],
    ['Quel objet de ta trousse est « a pencil » ?', 'Un crayon à papier', 'Une règle', 'Des ciseaux', 'Un cartable', 'Le matériel scolaire', '« A pencil » = un crayon à papier ; « a pen » = un stylo.', 'Pencil = crayon, Pen = stylo !', 'PENCIL (6 lettres) laisse une trace de mine grise ; PEN (3 lettres) écrit à l\'encre !'],
    ['Que signifie « a book » ?', 'Un livre', 'Un bureau', 'Un tableau', 'Une gomme', 'À l’école', '« A book » veut dire un livre.', 'Pense au mot « e-book » ou « notebook » : c’est l’objet rempli de pages que l’on lit en classe ou avant de dormir !', 'A BOOK renferme mille histoires sur ses pages, comme un e-book !'],
    ['Comment appelle-t-on « un cartable / sac d’école » en anglais ?', 'A schoolbag', 'A classroom', 'A ruler', 'A rubber', 'Les mots composés anglais', '« School » (école) + « bag » (sac) = « schoolbag » (sac d’école / cartable) !', 'School (école) + bag (sac) = cartable !', 'SCHOOLBAG = le sac que tu portes sur le dos chaque matin en classe !'],
    ['Qui est « the teacher » dans la classe ?', 'Le maître ou la maîtresse (professeur)', 'Un élève de la classe (camarade)', 'Le directeur ou la directrice de l’école', 'Le médecin ou l’infirmière scolaire', 'À l’école', '« To teach » veut dire enseigner -> « the teacher » est l’enseignant(e).', 'Teacher = professeur / maître / maîtresse !'],
    ['Quel nombre est « Twelve » ?', '12', '20', '11', '2', 'Compter de 11 à 20', 'Eleven = 11, Twelve = 12 ! (Attention : Twenty = 20).', 'Eleven (11), Twelve (12) !', 'TWELVE = 12, comme les 12 coups de minuit sur l\'horloge !'],
    ['Quel nombre est « Fifteen » ?', '15', '50', '5', '14', 'Les nombres en -teen (13 à 19)', 'Les nombres en « -teen » vont de 13 à 19 : Fifteen = 15 (tandis que Fifty = 50).', 'Les nombres qui finissent par « -teen » vont de 13 à 19 (ne confonds pas avec « -ty » pour les dizaines) : pense à 5 + 10 !'],
    ['Comment dit-on « 20 » en anglais ?', 'Twenty', 'Twelve', 'Ten', 'Thirty', 'Les dizaines en -ty', '« Twenty » signifie 20 (et « Thirty » signifie 30).', 'Les dizaines anglaises se terminent en « -ty » (contrairement à « twelve » qui vaut 12) : cherche la dizaine qui commence par TW !'],
    ['Que demandes-tu avec la question « How old are you? » ?', 'Quel âge as-tu ?', 'Comment vas-tu ?', 'Où es-tu ?', 'Qui es-tu ?', 'Demander et dire son âge', 'En anglais, on demande « Combien vieux es-tu ? » (« How old are you? ») et on répond avec le verbe être : « I am nine years old » !', 'En anglais, on "est" âgé de 9 ans : I am 9 !'],
    ['Comment répond un enfant de 9 ans à « How old are you? » ?', 'I am nine years old.', 'I have nine years.', 'My name is nine.', 'It is nine o’clock.', 'Dire son âge avec I am (et jamais I have !)', 'En anglais, on utilise TOUJOURS « I am » (et jamais « I have ») pour dire son âge : « I am nine » ou « I am nine years old ».', 'Piège n°1 en anglais : on dit "I AM nine", jamais "I have" !', 'Piège d\'âge : l\'anglais dit toujours « je SUIS » (I AM) et bannit « j\'ai » !'],
    ['Quelle boisson est « milk » ?', 'Du lait', 'De l’eau', 'Du jus de pomme', 'Du thé', 'La nourriture et les boissons', '« Milk » = le lait (pense au milk-shake !).', 'Pense au « milk-shake » : c’est la boisson blanche du petit-déjeuner qui vient de la vache !', 'MILK coule tout blanc dans le bol du petit-déjeuner, tout droit sorti de la vache !'],
    ['Comment dit-on « de l’eau » en anglais ?', 'Water', 'Bread', 'Cheese', 'Butter', 'Les boissons', '« Water » signifie l’eau.', 'Pense au sport aquatique « …-polo » : c’est la boisson transparente indispensable à la vie !', 'WATER rafraîchit comme une cascade claire ou le sport du water-polo !'],
    ['Quel aliment est « bread » ?', 'Du pain', 'Du fromage', 'De la viande', 'Du riz', 'Au repas', '« Bread » veut dire du pain.', 'C’est l’aliment de base que l’on achète chez le boulanger pour faire des tartines ou des sandwichs !'],
    ['Quel aliment adore la souris et s’appelle « cheese » ?', 'Du fromage', 'Du gâteau', 'Du poisson', 'Une carotte', 'La nourriture', '« Cheese » veut dire fromage (comme dans un cheeseburger !).', 'Pense au « cheeseburger » ou à l’expression « Say cheese! » devant l’appareil photo : quel aliment adore la souris ?', 'CHEESE ! On sourit devant l\'appareil photo en pensant aux fromages des souris !'],
    ['Quel vêtement portes-tu aux pieds : « shoes » ?', 'Des chaussures', 'Un chapeau', 'Un manteau', 'Des gants', 'Les vêtements (Clothes)', '« Shoes » = des chaussures, « Socks » = des chaussettes.', 'C’est l’accessoire en paire que l’on lace avant de sortir marcher dehors !'],
    ['Quel vêtement mets-tu sur la tête : « a hat » ?', 'Un chapeau / bonnet', 'Un pantalon', 'Une chemise', 'Une jupe', 'Les vêtements', '« A hat » signifie un chapeau.', 'Observe bien la consigne : c’est un vêtement qui protège le haut du corps du soleil ou du froid !', 'A HAT se pose fièrement sur le sommet du crâne contre le soleil ou le vent !'],
    ['Que signifie « I am happy! » ?', 'Je suis heureux / content !', 'Je suis triste.', 'J’ai faim.', 'Je suis fatigué.', 'Les émotions (Feelings)', '« Happy » = heureux / joyeux (comme dans Happy Birthday !).', 'Pense à la chanson « Happy Birthday » ou au petit smiley qui sourit jusqu’aux oreilles !', 'HAPPY affiche un grand sourire radieux, comme le jour de sa fête !'],
    ['Quel est le contraire de « happy » (heureux) en anglais ?', 'Sad (triste)', 'Tall (grand)', 'Fast (rapide)', 'Clean (propre)', 'Les émotions', '« Sad » veut dire triste.', 'Cherche le petit adjectif anglais de 3 lettres qui exprime l’émotion inverse de la joie quand on a envie de pleurer !', 'SAD, 3 petites lettres grises comme une larme quand on a du chagrin.'],
    ['Que veut dire « I am hungry! » ?', 'J’ai faim !', 'Je suis en colère !', 'J’ai sommeil !', 'J’ai froid !', 'Exprimer un besoin', 'Attention : « hungry » (avec un u) veut dire « affamé / j’ai faim » (à ne pas confondre avec « angry » = en colère !).', 'Hungry = j’ai faim ; Thirsty = j’ai soif !'],
    ['Que veut dire « I am thirsty! » ?', 'J’ai soif !', 'J’ai trente ans !', 'Je suis prêt !', 'J’ai peur !', 'Exprimer un besoin', '« Thirsty » signifie avoir soif : « I am thirsty, can I have some water please? ».', 'Thirsty = avoir soif !', 'I AM THIRSTY ! Vite un grand verre bien frais pour calmer la gorge sèche !'],
    ['Quel animal sauvage est « a lion » ?', 'Un lion', 'Un tigre', 'Un singe', 'Un éléphant', 'Les animaux sauvages', '« A lion » s’écrit exactement comme en français (mais se prononce "laï-eune") !', 'Même écriture qu’en français : lion !', 'A LION rugit avec la même orthographe dans les deux langues, mais se dit « laï-eune » !'],
    ['Quel animal grimpe aux arbres et adore les bananes : « a monkey » ?', 'Un singe', 'Un âne', 'Un canard', 'Un mouton', 'Les animaux du zoo', '« A monkey » signifie un singe.', 'Pense à cet animal malicieux de la jungle qui se balance de liane en liane avec sa longue queue !', 'A MONKEY se balance de liane en liane avec les singes malicieux fous de bananes !'],
    ['Quel oiseau de la mare fait coin-coin et s’appelle « a duck » ?', 'Un canard', 'Une poule', 'Un hibou', 'Un aigle', 'Les animaux', '« A duck » signifie un canard (comme Donald Duck !).', 'Pense au célèbre personnage de dessin animé Donald Duck, qui a un bec plat et vit près de l’eau !', 'A DUCK barbote sur la mare en faisant « coin-coin ! » avec les canards !'],
    ['Quelle partie du corps est « the foot » (pluriel « feet ») ?', 'Le pied', 'Le bras', 'Le doigt', 'L’épaule', 'Le corps humain', '« Foot » = le pied (d’où le sport football : balle au pied !).', 'Pense au sport le « football » : quelle partie du bas du corps utilise-t-on pour frapper le ballon ?', 'THE FOOT (pluriel : feet) frappe dans le ballon rond au football !'],
    ['Que signifie la consigne de classe « Sit down, please! » ?', 'Assieds-toi / Asseyez-vous, s’il vous plaît !', 'Lève-toi / Levez-vous, s’il vous plaît !', 'Ouvre ton cahier / Ouvrez vos livres !', 'Écoute bien / Écoutez la consigne !', 'Les consignes de classe (Classroom English)', '« Sit down » = s’asseoir ; « Stand up » = se lever.', 'Sit down = s’asseoir ; Stand up = se lever !', 'SIT DOWN : on descend se poser sur sa chaise, alors que UP fait bondir debout !'],
    ['Que signifie la consigne « Listen! » ?', 'Écoute / Écoutez !', 'Regarde !', 'Écris !', 'Répète !', 'Les consignes de classe', '« Listen! » (le t est muet : "li-seun") veut dire « Écoute ! ».', 'Listen = Écoute ; Look = Regarde !'],
    ['Que signifie la consigne « Open your book! » ?', 'Ouvre ton livre !', 'Ferme la porte !', 'Prends ton stylo !', 'Lève la main !', 'Les consignes de classe', '« Open » = ouvrir (contraire : « Close » = fermer).', 'Open = ouvrir, Close = fermer !', 'OPEN ouvre grand les pages du cahier ; CLOSE les referme d\'un coup sec !'],
    ['En anglais, où place-t-on toujours l’adjectif de couleur ? Exemple pour « une voiture rouge » :', 'A red car (la couleur AVANT le nom)', 'A car red', 'Red a car', 'Car a red', 'Place de l’adjectif en anglais', 'Règle d’or en anglais : l’adjectif (couleur, taille) se place TOUJOURS AVANT le nom : « a red car », « a big dog », « a blue pen » !', 'En anglais, la couleur passe toujours DEVANT le nom : a red car !', 'En anglais, l\'adjectif fonce en première position devant l\'objet : « a red car » !'],
    ['Complète avec « a » ou « an » : « ... orange » / « ... apple »', 'an (devant un son voyelle)', 'a', 'two', 'some', 'L’article indéfini a / an', '« Un / une » se dit « a » devant une consonne (a banana), mais devient « an » devant une voyelle pour faciliter la prononciation (an apple, an orange) !', 'Devant a, e, i, o, u, "a" devient "an" : an apple !', 'Juste avant un son voyelle (a, e, i, o, u), le petit N sonore aide à glisser : AN apple !'],
    ['Que signifie « I have got a bike » ?', 'J’ai un vélo', 'Je vois un vélo', 'Je veux un vélo', 'Je répare un vélo', 'Le verbe avoir (have got) et les objets', '« I have got » = J’ai / Je possède, et « a bike » (ou « bicycle ») = un vélo.', 'Repère « have got » (posséder) et le mot « bike » (raccourci de « bicycle ») : de quel objet à deux roues s’agit-il ?', 'A BIKE est le diminutif malin de bicyclette : deux roues prêtes à pédaler !'],
    ['Que veut dire « Good afternoon! » ?', 'Bonjour (l’après-midi)', 'Bonne nuit', 'Bon appétit', 'Bon anniversaire', 'Les moments de la journée', 'Après midi (noon), on salue en disant « Good afternoon » !', 'After (après) + noon (midi) = l’après-midi !', 'AFTERNOON combine « après » et « midi » : la salutation parfaite dès que le déjeuner est fini !'],
    ['Comment souhaite-t-on « Joyeux anniversaire ! » en anglais ?', 'Happy Birthday!', 'Merry Christmas!', 'Good luck!', 'Well done!', 'Les fêtes en anglais', '« Birth » (naissance) + « day » (jour) : « Happy Birthday! » = Joyeux anniversaire !', 'Happy Birthday to you!', 'HAPPY BIRTHDAY ! On souffle les bougies du gâteau en chantant ce refrain mondial !'],
    ['Que signifie « Merry Christmas! » ?', 'Joyeux Noël !', 'Bonne année !', 'Joyeuses Pâques !', 'Bonnes vacances !', 'Les fêtes en anglais', '« Merry Christmas! » signifie Joyeux Noël !', 'C’est la grande fête d’hiver du 25 décembre avec le sapin et les cadeaux !'],
  ],

  // =========================================================
  // CM1 — 40 QCM + 4 PHRASES À REMETTRE DANS L'ORDRE = 44 QUESTIONS
  // =========================================================
  CM1: [
    ['Quelle saison est « Summer » ?', 'L’été', 'L’hiver', 'Le printemps', 'L’automne', 'Les 4 saisons en anglais', 'Spring = printemps, Summer = été, Autumn (ou Fall) = automne, Winter = hiver.', 'C’est la saison la plus chaude de l’année, celle des grandes vacances et de la plage !'],
    ['Comment dit-on « le printemps » en anglais ?', 'Spring', 'Winter', 'Autumn', 'Summer', 'Les 4 saisons', '« Spring » est le printemps, et « Winter » est l’hiver.', 'Spring = printemps, Winter = hiver !', 'SPRING fait bondir les fleurs hors de terre au retour des beaux jours !'],
    ['Quel mois de l’année est « July » ?', 'Juillet', 'Juin', 'Janvier', 'Mai', 'Les mois de l’année en anglais', 'June = Juin, July = Juillet, August = Août ! (En anglais, les mois et les jours prennent TOUJOURS une majuscule).', 'Attention à ne pas confondre « June » (le 6e mois) et « July » (le 7e mois, celui de la fête nationale en France) !', 'JULY lance les grandes vacances d\'été et les feux d\'artifice du 14 juillet !'],
    ['Quel mois de l’année est « January » ?', 'Janvier', 'Février', 'Avril', 'Octobre', 'Les mois de l’année', 'January = Janvier, February = Février, March = Mars.', 'Mot presque transparent avec le français : c’est le tout premier mois de l’année, en plein hiver !'],
    ['Dans quelle pièce de la maison prépare-t-on les repas : « the kitchen » ?', 'La cuisine', 'La chambre', 'La salle de bain', 'Le jardin', 'Les pièces de la maison (The house)', '« The kitchen » = la cuisine (attention au faux-ami : « bedroom » est la chambre, avec « bed » = lit !).', 'Attention au faux-ami : on y prépare les repas et on y trouve le four et le réfrigérateur !', 'THE KITCHEN abrite le four et les casseroles où mijotent les bons petits plats !'],
    ['Dans quelle pièce dort-on : « the bedroom » ?', 'La chambre', 'Le salon', 'Le garage', 'Le grenier', 'Les pièces de la maison', '« Bed » (lit) + « room » (pièce) = « bedroom » (la chambre à coucher).', 'Décompose ce mot en deux parties : « bed » (le lit) + « room » (la pièce) !', 'THE BEDROOM, c\'est l\'espace douillet du matelas et de l\'oreiller pour dormir !'],
    ['Où poussent les fleurs autour de la maison : « the garden » ?', 'Dans le jardin', 'Dans la salle de bain', 'Dans l’escalier', 'Sur le toit', 'La maison', '« The garden » signifie le jardin.', 'Garden ressemble à jardin !', 'GARDEN ressemble presque lettre pour lettre aux jardins fleuris pleins de gazon !'],
    ['Prépositions : « The cat is UNDER the table. » Où est le chat ?', 'Sous la table', 'Sur la table', 'Dans la boîte', 'Derrière la porte', 'Les prépositions de lieu (in, on, under)', '« On » = sur, « In » = dans, « Under » = sous !', 'On = sur, In = dans, Under = sous !', 'Trio lieu : IN dedans, ON dessus, et le métro UNDERGROUND roule bien caché dessous !'],
    ['Prépositions : « The book is ON the desk. » Où est le livre ?', 'Sur le bureau', 'Sous le bureau', 'À côté de la chaise', 'Devant le tableau', 'Prépositions de lieu', '« On » veut dire « posé sur », et « desk » veut dire un bureau d’écolier.', 'Distingue bien la préposition « on » (posé dessus) de « under » (dessous), puis traduis « desk » (la table d’écolier) !', 'ON = posé dessus, DESK = la table d\'école où l\'on écrit ses cahiers !'],
    ['Prépositions : « The pen is IN the pencil case. » Où est le stylo ?', 'Dans la trousse', 'Sous la trousse', 'Derrière la trousse', 'Loin de la trousse', 'Prépositions de lieu', '« In » = à l’intérieur de / dans, et « pencil case » = la trousse.', 'Imagine que le stylo se trouve à l’intérieur de l’objet qui le protège dans ton cartable !', 'IN range l\'objet dedans : ton stylo dort bien caché dans sa TROUSSE !'],
    ['Que signifie « I can swim » ?', 'Je sais nager', 'Je sais voler', 'Je déteste nager', 'Je vais dormir', 'Exprimer la capacité avec CAN / CAN’T', '« Can » exprime ce qu’on sait ou peut faire : « I can swim » = Je sais nager. (« I can’t swim » = Je ne sais pas nager).', 'Can = savoir / pouvoir faire ; Swim = nager !', 'CAN = super-pouvoir de capacité : « I CAN… » annonce un talent ou un sport maîtrisé !'],
    ['Complète logiquement : « A bird ... fly, but a dog ... fly. »', 'can ... can’t', 'can’t ... can', 'is ... isn’t', 'have ... haven’t', 'Can (peut) vs Can’t (ne peut pas)', 'Un oiseau peut voler (« can fly »), mais un chien ne peut pas voler (« can’t fly »).', 'Can = peut ; Can’t (cannot) = ne peut pas !'],
    ['Que signifie « I like strawberries, but I don’t like spinach » ?', 'J’aime les fraises, mais je n’aime pas les épinards', 'Je mange des épinards et des fraises', 'J’achète des pommes et des poires', 'Je préfère les épinards aux fraises', 'Exprimer ses goûts (I like / I don’t like)', '« I like » = j’aime ; « I don’t like » = je n’aime pas ; « strawberries » = les fraises.', 'I like 😊 / I don’t like 😖 !', 'Pouce haut = I LIKE (j\'adore) ; pouce bas = I DON\'T LIKE (beurk, je déteste) !'],
    ['Conjugue le verbe être (TO BE) : « She ... my best friend. »', 'is', 'am', 'are', 'be', 'Le verbe TO BE au présent (am / is / are)', 'I am, You are, He/She/It IS, We are, They are ! Avec « She » (elle), c’est « is ».', 'I am / He, She, It IS / You, We, They ARE !', 'Trio singulier en S : He / She / It prennent tous IS au présent !'],
    ['Conjugue TO BE : « They ... in the garden. »', 'are', 'is', 'am', 'has', 'TO BE au pluriel', '« They » signifie « Ils / Elles ». Avec They, We et You, le verbe être est toujours « are ».', 'Avec un sujet pluriel (« They » = Ils/Elles), le verbe TO BE prend sa forme du pluriel (la même qu’avec You et We) !', 'Au pluriel (ils, elles, nous), le verbe TO BE choisit toujours la forme ARE !'],
    ['Choisis la bonne forme (HAVE GOT) : « He ... blue eyes. »', 'has got', 'have got', 'am got', 'are got', 'Avoir en anglais : have got vs has got', 'À la 3e personne du singulier (He, She, It), « have got » devient « HAS got » : « He has got blue eyes » (Il a les yeux bleus).', 'Avec He / She / It, "have" devient "HAS" !', 'Avec il ou elle, le S final s\'invite aussitôt : « have » passe à HAS !'],
    ['Quelle heure est-il en anglais quand on dit : « It’s four o’clock » ?', 'Il est 4h00 pile', 'Il est 4h30', 'Il est 4h15', 'Il est 14h40', 'Lire l’heure en anglais (o’clock)', '« O’clock » s’utilise uniquement pour les heures piles : « four o’clock » = 4h00.', 'O’clock = heure pile !'],
    ['Quelle heure est-il quand on dit : « It’s half past three » ?', '3h30 (3 heures et demie)', '3h15', '2h30', '4h30', 'Lire la demie en anglais (half past)', '« Half » = la moitié/demie, « past » = passée après : « half past three » = une demie passée après 3h = 3h30 !', 'Décompose l’expression : « half » veut dire la moitié (demie) et « past » indique qu’elle est passée après 3 heures !', 'HALF PAST = 30 minutes écoulées après l\'heure pile : on ajoute donc 30 min (ex. 3h30) !'],
    ['Quel nombre correspond à « Forty-five » ?', '45', '54', '14', '405', 'Les nombres de 20 à 100', 'Forty = 40 (attention à l’orthographe sans u : f-o-r-t-y !) et five = 5 -> 45.', 'Décompose les deux morceaux du nombre composé : la dizaine « forty » (40) ajoutée à l’unité « five » (5) !'],
    ['Comment dit-on « 100 » en anglais ?', 'One hundred', 'One thousand', 'Twenty', 'Ninety', 'Les grands nombres', '« Hundred » signifie cent (100), et « Thousand » signifie mille (1 000).', 'Ne confonds pas le mot qui désigne la centaine (commençant par H) avec celui du millier (« thousand ») !'],
    ['Que signifie « Where do you live? » ?', 'Où habites-tu ?', 'Que manges-tu ?', 'Quelle est ta couleur préférée ?', 'Quand pars-tu ?', 'Demander le lieu d’habitation', '« Where » = Où, « live » = habiter/vivre. On répond par exemple : « I live in France ».', 'Where = Où ? -> I live in... = J’habite à/en...', 'WHERE? demande l\'endroit exact ; « I LIVE in… » indique ta ville ou ton pays !'],
    ['Comment répond-on à « Have you got any brothers or sisters? » si on a un frère ?', 'Yes, I have got one brother.', 'Yes, I am one brother.', 'No, thank you.', 'It is sunny.', 'Parler de sa fratrie', 'À une question en « Have you got...? », on répond avec « Yes, I have... » ou « No, I haven’t ».', 'Question avec Have -> Réponse avec Have !', 'Effet miroir : quand on t\'interroge avec « HAVE…? », tu réponds en reprenant « Yes, I HAVE » !'],
    ['Quel verbe d’action signifie « courir » ?', 'To run', 'To read', 'To sleep', 'To draw', 'Les verbes d’action courants', 'Run = courir, Read = lire, Sleep = dormir, Draw = dessiner.', 'Running = course à pied -> Run = courir !'],
    ['Que signifie « She is reading a book » ?', 'Elle est en train de lire un livre', 'Elle écrit dans un cahier', 'Elle achète un cartable', 'Elle range sa chambre', 'Verbes d’action', '« Read » veut dire lire : « She is reading a book » = Elle lit un livre.', 'Read = lire, Write = écrire !'],
    ['Quel vêtement d’hiver est « a coat » ?', 'Un manteau', 'Un short', 'Un maillot de bain', 'Une casquette', 'Les vêtements selon la météo', '« A coat » est un manteau (et « a raincoat » est un imperméable de pluie !).', 'C’est un vêtement chaud à manches longues que l’on enfile par-dessus son pull quand il fait froid dehors !'],
    ['Que désigne « trousers » (ou « pants » aux États-Unis) ?', 'Un pantalon', 'Une écharpe', 'Des lunettes', 'Une robe', 'Les vêtements', '« Trousers » est toujours pluriel en anglais parce qu’un pantalon a deux jambes ! (« A dress » = une robe).', 'Ce vêtement porte toujours un S en anglais parce qu’il couvre les deux jambes !'],
    ['Quel repas de la journée est « breakfast » ?', 'Le petit-déjeuner (du matin)', 'Le déjeuner de midi', 'Le goûter', 'Le dîner du soir', 'Les repas en anglais', 'Breakfast = petit-déjeuner ; Lunch = déjeuner de midi ; Dinner = dîner du soir.', 'Breakfast = matin, Lunch = midi, Dinner = soir !', 'BREAKFAST rompt le jeûne dès le réveil, avant le repas de midi et le souper !'],
    ['À midi, les élèves anglais prennent leur repas : comment s’appelle le déjeuner ?', 'Lunch', 'Breakfast', 'Night', 'Shower', 'Les repas en anglais', '« Lunch » est le repas de midi (pense à la « lunch box », la boîte à repas !).', 'Pense à la « … box », la boîte-repas que les écoliers britanniques apportent pour manger à midi !', 'LUNCH sonne l\'heure de la cantine en plein milieu de journée, entre petit-déjeuner et dîner !'],
    ['Quel moyen de transport est « a plane » ?', 'Un avion', 'Un bateau', 'Un train', 'Un bus', 'Les transports', '« A plane » (airplane) = un avion ; « a boat / ship » = un bateau.', 'C’est un raccourci du mot « airplane » : ce moyen de transport possède des ailes et vole dans les nuages !'],
    ['Attention au pluriel irrégulier en anglais : « one child » (un enfant) -> « two ... »', 'children', 'childs', 'childes', 'boys', 'Pluriels irréguliers célèbres', 'En anglais, « un enfant » = « a child », mais au pluriel « des enfants » = « children » (sans s) !', 'Attention au piège : ce mot anglais ne prend PAS de S au pluriel, il ajoute la terminaison irrégulière « -ren » !', 'Exception célèbre sans S : « one child » devient « two CHILDREN » dès qu\'ils sont plusieurs !'],
    ['Quel est le pluriel irrégulier de « one tooth » (une dent) en anglais ?', 'teeth', 'tooths', 'toothes', 'mouths', 'Pluriels irréguliers : oo -> ee', 'One tooth -> two teeth (tout comme one foot -> two feet !).', 'Même règle irrégulière que « foot / feet » : au pluriel, les deux « o » du milieu se transforment en deux « e » !'],
    ['Que signifie « Turn left » et « Turn right » pour indiquer un chemin ?', 'Tourne à gauche / Tourne à droite', 'Monte / Descends', 'Avance / Recule', 'Assieds-toi / Lève-toi', 'S’orienter en anglais', '« Left » = gauche, « Right » = droite, « Go straight on » = va tout droit !', 'Left = Gauche, Right = Droite !', 'LEFT pointe côté gaucher, RIGHT pointe côté droitier pour ne jamais perdre le nord !'],
    ['Choisis le bon adjectif possessif : « Tom has a dog. ... dog is cute! » (Son chien à lui)', 'His', 'Her', 'My', 'Your', 'His (à lui) vs Her (à elle)', 'En anglais, « son/sa » dépend du possesseur : si c’est un garçon (Tom) -> « HIS » ; si c’est une fille -> « HER » !', 'En anglais, le possessif s’accorde avec le possesseur : ici Tom est un garçon, choisis donc le possessif masculin !'],
    ['Choisis le bon adjectif possessif : « Emma has a cat. ... cat is white. » (Son chat à elle)', 'Her', 'His', 'Our', 'Their', 'His vs Her', 'Le chat appartient à Emma (une fille), on utilise donc « HER » : « Her cat ».', 'En anglais, le possessif dépend de la personne qui possède l’animal : ici Emma est une fille, choisis le possessif féminin !'],
    ['Que signifie « There is a spider in the bathroom! » ?', 'Il y a une araignée dans la salle de bain !', 'L’araignée aime la cuisine !', 'Où est la salle de bain ?', 'Il n’y a personne dans le jardin.', 'There is / There are (Il y a)', '« There is » = Il y a (au singulier) ; « spider » = araignée (Spider-Man !) ; « bathroom » = salle de bain.', 'There is = Il y a ; Spider = araignée !', 'THERE IS présente un seul élément, ici une petite bête à huit pattes dans la douche !'],
    ['Complète avec « There is » ou « There are » : « ... three apples on the table. »', 'There are', 'There is', 'It is', 'She is', 'There is (singulier) vs There are (pluriel)', 'Devant un pluriel (« three apples »), « il y a » se dit « There ARE » ! Devant un singulier, on dit « There IS ».', 'Regarde le nombre d’objets qui suit (« three apples ») : au pluriel, on utilise la forme plurielle de TO BE après « There » !', 'Accord logique : un seul objet → There IS ; plusieurs objets → There ARE !'],
    ['Quelle est la nationalité en anglais d’une personne qui vient de France ?', 'French', 'France', 'English', 'Spanish', 'Pays et nationalités', 'France -> French ; England -> English ; Spain -> Spanish.', 'Ne confonds pas le nom du pays avec l’adjectif de nationalité qui se termine par « -ch » !'],
    ['Que signifie « What’s the weather like today? » ?', 'Quel temps fait-il aujourd’hui ?', 'Quel jour sommes-nous ?', 'Quelle heure est-il ?', 'Que veux-tu manger ?', 'Parler de la météo', '« Weather » = le temps météo, « today » = aujourd’hui.', 'Weather = la météo, Today = aujourd’hui !', '« WHAT\'S THE WEATHER LIKE? » interroge le ciel (soleil, pluie, vent) de la journée !'],
    ['Quel sport anglais consiste à jouer avec « a racket and a yellow ball » ?', 'Tennis', 'Swimming', 'Football', 'Cycling', 'Les sports en anglais', 'Une raquette (« racket ») et une balle jaune (« yellow ball ») : c’est le tennis ! (« Swimming » = la natation).', 'Relie les deux indices matériels de la phrase : une raquette (« racket ») et une petite balle jaune (« yellow ball ») !', 'Sur le court, un filet et une raquette suffisent pour reconnaître le TENNIS !'],
    ['Que veut dire « Well done! » quand ton professeur te félicite ?', 'Bravo / Bien joué !', 'Recommence !', 'Plus fort !', 'À demain !', 'Les encouragements en anglais', '« Well done! » ou « Good job! » signifie « Bravo, très bon travail ! ».', 'Traduis mot à mot : « well » (bien) + « done » (fait) — c’est une formule de félicitation très positive !'],
  ],

  // =========================================================
  // CM2 — 40 QCM + 4 PHRASES À REMETTRE DANS L'ORDRE = 44 QUESTIONS
  // =========================================================
  CM2: [
    ['Mot interrogatif : « ... is your favourite sport? — Football! »', 'What', 'Where', 'Who', 'When', 'Les mots interrogatifs en WH-', 'What = Quoi / Quel ; Where = Où ; Who = Qui ; When = Quand ; Why = Pourquoi.', 'Regarde la réponse (« Football! ») : elle désigne une chose/activité, pas un lieu, ni une personne, ni une date !', 'WHAT? interroge un objet, une activité ou un goût (un sport, une couleur, un jeu) !'],
    ['Mot interrogatif : « ... is that boy? — He is my cousin Sam. »', 'Who', 'Where', 'When', 'How much', 'Poser une question sur une personne (Who)', 'La réponse désigne une personne (mon cousin Sam), on utilise donc « Who » (Qui) !', 'Regarde la réponse (« my cousin Sam ») : on parle d’une personne, choisis donc le mot interrogatif en WH- correspondant !', 'WHO? sert à identifier un individu (ami, voisin, membre de la famille) !'],
    ['Mot interrogatif : « ... is your birthday? — It’s in October! »', 'When', 'Who', 'Where', 'Why', 'Poser une question sur le moment (When)', 'La réponse indique une date/un mois (en octobre), on utilise « When » (Quand) !', 'Regarde la réponse (« in October ») : elle indique un moment dans l’année, choisis le mot interrogatif de temps !', 'WHEN? pointe directement le calendrier ou l\'horloge pour trouver le moment précis !'],
    ['Mot interrogatif : « ... are you laughing? — Because the joke is funny! »', 'Why', 'Where', 'Who', 'How many', 'Pourquoi (Why) et Parce que (Because)', 'Quand la réponse commence par « Because » (Parce que), la question commence toujours par « Why » (Pourquoi) !', 'La réponse commence par « Because » (parce que) ! Quel mot interrogatif en WH- demande toujours une raison ?', 'Duo inséparable : WHY? (interrogation sur la cause) ↔ BECAUSE… (explication de la raison) !'],
    ['Mot interrogatif : « ... books are there on the shelf? — Ten books! »', 'How many', 'How old', 'Who', 'Where', 'Demander une quantité dénombrable (How many)', '« How many » veut dire « Combien de... » devant un nom au pluriel.', 'Regarde la réponse (« Ten books! ») : on compte un nombre précis d’objets, élimine les questions sur l’âge ou le lieu !', 'HOW MANY? interroge un nombre précis d\'objets comptables (1, 2, 3…) toujours suivis d\'un S !'],
    ['Présent simple (3e personne) : « Every morning, she ... to school by bus. (go) »', 'goes', 'go', 'going', 'gos', 'Le -S obligatoire au présent simple avec He / She / It', 'Au présent simple (habitude : every morning), avec He / She / It, le verbe prend -s (ou -es pour go/do/watch) : « she goes » !', 'Règle vitale de CM2 : He / She / It + verbe au présent = n’oublie jamais le -S / -ES !'],
    ['Présent simple : « My brother ... football on Saturdays. (play) »', 'plays', 'play', 'playing', 'is play', 'Présent simple des habitudes', '« on Saturdays » indique une habitude chaque samedi. Avec « My brother » (he), « play » prend un -s : « plays ».', 'Au présent simple, « My brother » correspond à « He » : n’oublie jamais la lettre finale obligatoire à la 3e personne du singulier !'],
    ['Forme négative au présent simple : « She ... like coffee. »', 'doesn’t', 'don’t', 'isn’t', 'haven’t', 'Don’t vs Doesn’t au présent simple', 'I/You/We/They -> « don’t like », mais avec He/She/It -> « DOESN’T like » (et le verbe derrière perd son -s) !', 'Avec « She » (3e personne du singulier), l’auxiliaire négatif du présent simple prend une marque en « -es » !'],
    ['Action en cours (BE + -ING) : « Look! Kitsune ... a delicious cake right now! (eat) »', 'is eating', 'eat', 'eats', 'are eating', 'Le présent en BE + V-ing (action sous nos yeux)', '« Look! » et « right now » montrent que l’action se déroule en ce moment même : on utilise BE + verbe en -ing -> « is eating » !', 'Look! / Listen! / Now -> is/are + verbe en -ING !', 'Scène en direct sous nos yeux (Look!) = auxiliaire BE collé à la terminaison -ING !'],
    ['Routine du matin : que signifie « I wake up at seven o’clock and brush my teeth » ?', 'Je me réveille à 7h00 et je me brosse les dents', 'Je me couche à 7h00 après le dîner', 'Je pars à l’école à 8h00 en vélo', 'Je fais mes devoirs à 19h00', 'Daily routine (La routine quotidienne)', '« Wake up » = se réveiller ; « get up » = se lever ; « brush my teeth » = se brosser les dents.', 'Brush my teeth = se brosser les dents !', 'Routine matinale : WAKE UP ouvre les yeux, BRUSH MY TEETH fait briller le sourire !'],
    ['Que signifie « I do my homework after school » ?', 'Je fais mes devoirs après l’école', 'Je nettoie la maison le matin', 'Je rentre à l’école dimanche', 'Je joue dehors avant la classe', 'Daily routine : les devoirs', '« Homework » (home = maison + work = travail) signifie « les devoirs scolaires » !', 'Home + work = le travail à la maison (les devoirs) !', 'HOMEWORK colle « maison » et « travail » pour désigner les exercices du soir !'],
    ['Lieux de la ville : attention au faux-ami ! Qu’est-ce que « a library » en anglais ?', 'Une bibliothèque (pour emprunter des livres)', 'Une librairie où l’on achète uniquement des journaux', 'Une boulangerie', 'Une gare', 'Faux-ami célèbre : Library vs Bookshop', 'Piège classique ! « A library » est une BIBLIOTHÈQUE (on y emprunte des livres gratuitement). Pour acheter un livre en librairie, on va dans « a bookshop » !', 'Library = Bibliothèque ; Bookshop = Librairie !', 'Faux-ami piégeur : on emprunte à la LIBRARY, mais on paie ses achats au BOOKSHOP !'],
    ['Dans quel lieu de la ville prend-on le train : « the train station » ?', 'À la gare', 'À l’aéroport', 'À l’hôpital', 'À la poste', 'Les lieux de la ville (Places in town)', '« The train station » = la gare ferroviaire.', 'Décompose les deux mots transparents : « train » + « station » — où monte-t-on dans un wagon ?', 'TRAIN STATION rassemble quais, rails et locomotives où montent les voyageurs !'],
    ['Quel métier exerce « a baker » ?', 'Boulanger / Boulangère', 'Médecin', 'Pompier', 'Facteur', 'Les métiers (Jobs)', '« To bake » veut dire cuire au four -> « a baker » est un boulanger / pâtissier (« bakery » = boulangerie).', 'Bake (cuire au four) -> Baker = boulanger !', 'A BAKER façonne pains chauds et croissants dorés au four dès l\'aube !'],
    ['Quel métier exerce « a firefighter » ?', 'Pompier', 'Policier', 'Pilote d’avion', 'Vétérinaire', 'Les métiers', '« Fire » (feu) + « fighter » (combattant) = « firefighter » (combattant du feu = pompier) !', 'Décompose ce mot composé : « fire » (le feu) + « fighter » (celui qui combat) !'],
    ['Qui soigne les animaux malades et s’appelle « a vet » (veterinarian) ?', 'Un(e) vétérinaire', 'Un(e) dentiste', 'Un(e) cuisinier(ère)', 'Un(e) jardinier(ère)', 'Les métiers', '« A vet » est l’abréviation courante de vétérinaire en anglais.', 'C’est l’abréviation anglaise de « veterinarian » : un mot très proche du métier français qui soigne les animaux !'],
    ['Comparatif : « An elephant is ... than a mouse. (big) »', 'bigger', 'smallest', 'more small', 'big', 'Le comparatif de supériorité (-er than)', 'Pour comparer avec un adjectif court en anglais, on ajoute « -er + than » : big -> « bigger than » (plus gros que) !', 'Pour former le comparatif d’un adjectif court (« big ») devant « than », double la consonne finale et ajoute « -er » !'],
    ['Comparatif : « A plane is ... than a bike. (fast) »', 'faster', 'slower', 'fastest', 'fast', 'Comparer en anglais (-er than)', '« Fast » (rapide) -> « faster than » (plus rapide que). « Slow » (lent) -> « slower than ».', 'Pour dire « plus rapide que » avec un adjectif court (« fast »), ajoute simplement la terminaison « -er » devant « than » !'],
    ['Quelle heure est-il quand un Anglais dit : « It’s a quarter to nine » ?', '8h45 (9 heures moins le quart)', '9h15 (9 heures et quart)', '9h45', '8h15', 'Quarter past (et quart) vs Quarter to (moins le quart)', '« Quarter PAST nine » = 9h15 (un quart passé après 9h). « Quarter TO nine » = 8h45 (un quart avant d’arriver à 9h) !', 'PAST = après (et quart) ; TO = vers l’heure suivante (moins le quart) !'],
    ['Quelle heure est-il quand on dit : « It’s a quarter past six » ?', '6h15 (6 heures et quart)', '5h45', '6h30', '6h45', 'Lire l’heure : quarter past', '« Quarter past six » = un quart d’heure après 6 heures = 6h15.', 'Quarter past 6 = 6h15 !', 'QUARTER PAST ajoute exactement 15 minutes après le chiffre annoncé (un quart écoulé) !'],
    ['Culture britannique : quelle est la monnaie utilisée au Royaume-Uni (Londres) ?', 'La livre sterling (Pound — £)', 'Le dollar ($)', 'L’euro (€)', 'Le yen (¥)', 'Culture du monde anglophone (UK)', 'Au Royaume-Uni, la monnaie est la livre sterling : « the Pound » (symbole £). Le dollar ($) est utilisé aux États-Unis, au Canada ou en Australie.', 'Royaume-Uni = Pound (£) ; États-Unis = Dollar ($) !', 'À Londres, on règle ses achats en POUNDS (£), jamais en euros ni en billets verts !'],
    ['Culture britannique : qu’est-ce que « Big Ben » à Londres ?', 'La célèbre cloche et tour de l’horloge du Parlement', 'Un grand pont rouge', 'Le palais de la famille royale', 'Un musée de dinosaures', 'Monuments de Londres', 'Big Ben surnomme la célèbre tour de l’horloge (Elizabeth Tower) et sa grande cloche au bord de la Tamise à Londres.', 'Big Ben = la grande tour de l’horloge de Londres !', 'BIG BEN résonne au sommet du Parlement britannique pour rythmer les heures londoniennes !'],
    ['Comment s’appelle le fleuve qui traverse Londres ?', 'La Tamise (The River Thames)', 'La Seine', 'Le Mississippi', 'Le Danube', 'Géographie de Londres', 'Londres est traversée par la Tamise, appelée « The River Thames » en anglais.', 'Paris = la Seine ; Londres = la Tamise (Thames) !', 'Paris a la Seine, la capitale anglaise a la TAMISE (« River Thames ») sous ses ponts !'],
    ['Combien de nations composent le Royaume-Uni (The United Kingdom) ?', '4 nations (Angleterre, Écosse, Pays de Galles, Irlande du Nord)', '2 nations (Angleterre et Écosse uniquement)', '3 nations (Angleterre, Écosse et Irlande)', '50 États fédérés réunis sous un même drapeau', 'Découvrir le Royaume-Uni', 'Le Royaume-Uni réunit 4 nations : England, Scotland, Wales et Northern Ireland. (Les 50 États sont aux États-Unis : USA !).', 'UK = England + Scotland + Wales + Northern Ireland (4) !', 'Quatre drapeaux sous une même couronne : Angleterre, Écosse, Pays de Galles et Irlande du Nord !'],
    ['Dans une boutique à Londres, comment demandes-tu le prix : « Combien ça coûte ? »', 'How much is it?', 'How old is it?', 'Where are you from?', 'What time is it?', 'Faire un achat en anglais', 'Pour demander un prix, on dit « How much is it? » (Combien est-ce ?).', 'How much = Combien (pour un prix) !', 'À la caisse d\'une boutique, « HOW MUCH is it? » sert à connaître le tarif !'],
    ['Que signifie « Where are you from? — I am from France! » ?', 'D’où viens-tu ? — Je viens de France !', 'Où vas-tu ? — Je vais en vacances !', 'Quel âge as-tu ? — J’ai dix ans !', 'Comment vas-tu ? — Très bien !', 'Dire son pays d’origine', '« From » indique l’origine/la provenance : « Where are you from? » = D’où viens-tu ?.', 'From = en provenance de -> I’m from France !', 'Le petit mot FROM en fin de question interroge toujours ton pays natal (ex. France) !'],
    ['Adverbes de fréquence : que signifie « always » dans « He always wears a helmet » ?', 'Toujours', 'Jamais', 'Parfois', 'Rarement', 'Always / Sometimes / Never', '« Always » = toujours (100 %) ; « Sometimes » = parfois ; « Never » = jamais (0 %).', 'Sur l’échelle de fréquence (0 % à 100 %), cet adverbe représente 100 % du temps, sans aucune exception !'],
    ['Que signifie « never » dans « I never drink coffee » ?', 'Jamais (Je ne bois jamais de café)', 'Toujours', 'Souvent', 'Tous les matins', 'Les adverbes de fréquence', '« Never » signifie « ne... jamais ».', 'Sur l’échelle de fréquence, cet adverbe exprime 0 % (le contraire exact de « always ») !'],
    ['Passé simple (Prétérit de BE) : « Yesterday, I ... at the cinema. »', 'was', 'am', 'is', 'are', 'Parler d’hier avec WAS / WERE', '« Yesterday » veut dire « Hier » (passé !). « I am » devient au passé « I WAS » (et « you/we/they were »).', 'Repère « Yesterday » (hier, temps du passé) et le sujet singulier « I » : choisis le prétérit singulier de TO BE !'],
    ['Que veut dire le mot de temps « Yesterday » ?', 'Hier', 'Aujourd’hui', 'Demain', 'La semaine prochaine', 'Hier, aujourd’hui, demain en anglais', 'Yesterday = Hier ; Today = Aujourd’hui ; Tomorrow = Demain !', 'Yesterday (hier) -> Today (aujourd’hui) -> Tomorrow (demain) !', 'Frise du temps : YESTERDAY (la veille) → TODAY (ce jour) → TOMORROW (le lendemain) !'],
    ['Que veut dire le mot de temps « Tomorrow » ?', 'Demain', 'Hier', 'Maintenant', 'Autrefois', 'Se repérer dans le temps en anglais', '« Tomorrow » signifie Demain (ex: « See you tomorrow! » = À demain !).', 'Situe ce mot sur la ligne du temps : « Yesterday » est avant aujourd’hui, et celui-ci désigne le jour qui vient juste après !'],
    ['Futur proche : que signifie « I am going to visit London next summer » ?', 'Je vais visiter Londres l’été prochain', 'J’ai visité Londres l’hiver dernier', 'J’habite à Londres depuis longtemps', 'Je ne connais pas Londres', 'Exprimer un projet futur (be going to)', '« I am going to + verbe » exprime le futur proche (« Je vais faire quelque chose »), et « next summer » = l’été prochain.', 'Be going to = aller faire quelque chose dans le futur !', '« BE GOING TO + verbe » annonce un projet déjà décidé dans l\'agenda !'],
    ['Impératif négatif : que signifie le panneau « Don’t walk on the grass! » dans un parc ?', 'Ne marchez pas sur la pelouse !', 'Arrosez les fleurs !', 'Courez vite sur le chemin !', 'Bienvenue dans le jardin !', 'Comprendre une interdiction (Don’t...)', 'Pour interdire ou dire « Ne fais pas... » en anglais, on met simplement « Don’t » devant le verbe : « Don’t run! », « Don’t touch! ». « Grass » = l’herbe/la pelouse.', 'Don’t + verbe = Ne fais pas... ! Grass = l’herbe.', 'Panneau interdit = « DON\'T + verbe » ; ici, on laisse les brins d\'herbe tranquilles !'],
    ['Corps & Santé : que veut dire « I have a headache » ?', 'J’ai mal à la tête', 'J’ai faim', 'Je suis très content', 'J’ai un nouveau chapeau', 'Exprimer une douleur (-ache)', '« Head » (tête) + « ache » (douleur) = « headache » (mal de tête). De même : « stomachache » (mal au ventre), « toothache » (mal aux dents) !', 'Head + ache = mal de tête !', 'Suffixe douleur « -ACHE » : collez-le à une partie du corps (HEADACHE = migraine) !'],
    ['Que signifie « Can you help me, please? » ?', 'Peux-tu m’aider, s’il te plaît ?', 'Peux-tu répéter la phrase ?', 'Quel est ton numéro ?', 'Veux-tu jouer avec moi ?', 'Demander de l’aide poliment', '« Help » veut dire aider / au secours : « Can you help me, please? » = Peux-tu m’aider, s’il te plaît ?.', 'Pense au célèbre appel « Help! » quand quelqu’un a besoin d’un coup de main !', 'Formule polie pour obtenir un coup de main : « CAN YOU HELP me, please? » !'],
    ['En classe d’anglais, comment demandes-tu « Comment dit-on cela en anglais ? »', 'How do you say this in English?', 'What time is the lesson?', 'Where is my copybook?', 'Who is the teacher?', 'Phrases utiles pour progresser', '« To say » = dire -> « How do you say ... in English? ».', 'Say = dire -> How do you say...?', 'Verbe clé « SAY » (prononcer) : parfait pour demander la traduction d\'un terme en classe !'],
    ['Nombres ordinaux (pour la date !) : que signifient « 1st, 2nd, 3rd » (First, Second, Third) ?', 'Premier, Deuxième, Troisième', 'Dix, Vingt, Trente', 'Un demi, Un tiers, Un quart', 'Cent, Mille, Million', 'Écrire la date en anglais', 'Pour dire la date ou un classement sur un podium, l’anglais utilise les ordinaux : 1st (first = 1er), 2nd (second = 2e), 3rd (third = 3e), 4th (fourth = 4e)...', '1st = First (1er), 2nd = Second (2e), 3rd = Third (3e) !', 'Retiens les trois finales spéciales des médailles : -ST (1er), -ND (2e), -RD (3e), puis -TH partout !'],
    ['Sens de la phrase : « My sister is taller than me, but I run faster than her. »', 'Ma sœur est plus grande que moi, mais je cours plus vite qu’elle.', 'Mon frère est plus petit que moi et marche lentement.', 'Ma sœur court plus vite que moi parce qu’elle est grande.', 'Nous avons exactement la même taille.', 'Comprendre une phrase complète avec comparatifs', '« Taller than me » = plus grande (en taille) que moi ; « but » = mais ; « I run faster than her » = je cours plus vite qu’elle.', 'Tall = grand (en taille) -> taller = plus grand(e) !'],
    ['Quelle fête anglo-saxonne célèbre-t-on le 31 octobre avec des citrouilles (« pumpkins ») ?', 'Halloween', 'Thanksgiving', 'Easter (Pâques)', 'Valentine’s Day', 'Fêtes et traditions anglophones', 'Le 31 octobre, les enfants disent « Trick or treat! » (Un bonbon ou un sort !) avec des lanternes-citrouilles.', 'Relie la date du 31 octobre et l’indice des citrouilles (« pumpkins ») pour reconnaître cette fête automnale !'],
    ['Que signifie « See you soon! » à la fin d’une lettre ou d’une conversation ?', 'À bientôt !', 'Bon voyage !', 'De rien !', 'Enchanté !', 'Prendre congé avec naturel', '« See you » = on se voit, « soon » = bientôt -> « See you soon! » = À bientôt !', '« See you » signifie « on se voit » et « soon » indique un délai très court : quelle formule emploie-t-on en se quittant ?', 'SOON annonce des retrouvailles toutes proches : parfait pour saluer un ami qui part !'],
  ],
};

const ENGLISH_REORDER_RAW: Record<PrimaryLevel, RawEnglishReorder[]> = {
  CE1: [
    [
      'Remets les mots anglais dans l’ordre pour dire « Je m’appelle Tom. » :',
      ['is', 'My', 'Tom.', 'name'],
      ['My', 'name', 'is', 'Tom.'],
      'Se présenter : My name is...',
      'En anglais, pour dire son prénom on dit : « My name is Tom. » (Mon prénom est Tom).',
      'Commence par la majuscule "My", puis "name is..." !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « Le chat est noir. » :',
      ['black.', 'The', 'is', 'cat'],
      ['The', 'cat', 'is', 'black.'],
      'Construire une phrase simple en anglais',
      '« The cat » (Le chat) + « is » (est) + « black. » (noir).',
      'The cat (Sujet) + is (Verbe) + black. !', 'Ordre anglais gagnant : sujet (The cat) → verbe être → couleur à la fin !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « C’est un renard rouge. » :',
      ['red', 'It', 'is', 'a', 'fox.'],
      ['It', 'is', 'a', 'red', 'fox.'],
      'La couleur se place avant l’animal !',
      '« It is a red fox. » — souviens-toi que la couleur « red » vient avant « fox » !',
      'Attention : "a red fox" (la couleur AVANT le nom en anglais) !', 'En anglais, l\'adjectif passe devant l\'animal : on écrit « a RED fox » !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « Merci beaucoup ! » :',
      ['much!', 'Thank', 'very', 'you'],
      ['Thank', 'you', 'very', 'much!'],
      'Remercier poliment',
      '« Thank you very much! » signifie « Merci beaucoup ! ».',
      'Thank you + very much! !', 'Pour remercier chaleureusement, on ajoute « VERY MUCH! » à la toute fin !',
    ],
  ],
  CE2: [
    [
      'Remets les mots dans l’ordre pour dire « J’ai neuf ans. » :',
      ['nine', 'I', 'years', 'am', 'old.'],
      ['I', 'am', 'nine', 'years', 'old.'],
      'Dire son âge en anglais',
      'On dit toujours « I am nine years old. » avec le verbe être « am » !',
      'I am + l’âge + years old. !', 'Formule magique de l\'âge : I AM + le chiffre + YEARS OLD (jamais « have ») !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « J’ai un vélo bleu. » :',
      ['got', 'blue', 'I', 'have', 'a', 'bike.'],
      ['I', 'have', 'got', 'a', 'blue', 'bike.'],
      'Avoir un objet d’une couleur',
      '« I have got » (J’ai) + « a blue bike. » (un vélo bleu, couleur avant le nom !).',
      'Commence par le sujet et l’auxiliaire de possession, puis place la couleur AVANT le nom de l’objet !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « Aujourd’hui, il fait beau (ensoleillé). » :',
      ['is', 'Today,', 'sunny.', 'it'],
      ['Today,', 'it', 'is', 'sunny.'],
      'Parler de la météo',
      'En anglais, la météo s’exprime avec « It is + adjectif » : « Today, it is sunny. » (Aujourd’hui, il fait beau).',
      'Repère d’abord le mot qui porte la majuscule et la virgule, puis construis la phrase météo (sujet + verbe + adjectif) !', 'Pour décrire le ciel, on démarre par la majuscule + virgule : « Today, it is sunny. »',
    ],
    [
      'Remets les mots dans l’ordre pour demander « Comment vas-tu aujourd’hui ? » :',
      ['you', 'How', 'today?', 'are'],
      ['How', 'are', 'you', 'today?'],
      'Poser une question pour prendre des nouvelles',
      '« How are you today? » signifie « Comment vas-tu aujourd’hui ? ».',
      'Commence par le mot interrogatif avec majuscule, suivi du verbe puis du pronom, et garde le mot avec « ? » pour la toute fin !',
    ],
  ],
  CM1: [
    [
      'Remets les mots dans l’ordre pour dire « Le chien est sous la table. » :',
      ['under', 'dog', 'The', 'is', 'the', 'table.'],
      ['The', 'dog', 'is', 'under', 'the', 'table.'],
      'Situer avec une préposition (under)',
      '« The dog is under the table. » (Le chien est sous la table).',
      'The dog + is + under + the table. !', 'Ordre logique : sujet (le chien) → verbe être → préposition (UNDER) → meuble final !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « Elle sait très bien nager. » :',
      ['swim', 'She', 'very', 'can', 'well.'],
      ['She', 'can', 'swim', 'very', 'well.'],
      'Exprimer un talent avec CAN',
      '« She can swim very well. » (« can » est suivi directement du verbe « swim »).',
      'Sujet (She) + can + verbe (swim) + very well. !', 'L\'auxiliaire CAN chasse le « to » : l\'action le suit aussitôt (« She can swim ») !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « J’habite dans une petite ville. » :',
      ['live', 'small', 'I', 'in', 'a', 'town.'],
      ['I', 'live', 'in', 'a', 'small', 'town.'],
      'Dire où l’on habite',
      '« I live in a small town. » (l’adjectif « small » se place devant « town »).',
      'Commence par le sujet et le verbe d’habitation, puis place la préposition et l’adjectif AVANT le nom de lieu !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « Il y a deux livres dans mon cartable. » :',
      ['two', 'There', 'are', 'in', 'books', 'my', 'schoolbag.'],
      ['There', 'are', 'two', 'books', 'in', 'my', 'schoolbag.'],
      'Utiliser There are + préposition in',
      '« There are two books in my schoolbag. »',
      'Commence par l’expression « Il y a » au pluriel (majuscule), puis le nombre d’objets, puis le lieu à la fin !',
    ],
  ],
  CM2: [
    [
      'Remets les mots dans l’ordre pour demander « Quelle est ta matière préférée à l’école ? » :',
      ['favourite', 'What', 'is', 'your', 'subject?'],
      ['What', 'is', 'your', 'favourite', 'subject?'],
      'Poser une question sur les goûts scolaires',
      '« What is your favourite subject? » (« subject » = matière scolaire).',
      'Commence par le mot interrogatif avec majuscule suivi du verbe, puis place l’adjectif possessif et « favourite » AVANT le nom !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « Il prend toujours le bus pour aller à l’école. » :',
      ['takes', 'He', 'the', 'always', 'bus', 'to', 'school.'],
      ['He', 'always', 'takes', 'the', 'bus', 'to', 'school.'],
      'Place de l’adverbe « always » AVANT le verbe !',
      'En anglais, « always / never / sometimes » se place AVANT le verbe d’action : « He always takes the bus to school. ».',
      'En anglais, "always" se met ENTRE le sujet (He) et le verbe (takes) !', 'L\'adverbe de fréquence (always) se glisse pile entre le sujet (He) et l\'action (takes) !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « Nous allons visiter Londres demain. » :',
      ['going', 'We', 'are', 'to', 'visit', 'London', 'tomorrow.'],
      ['We', 'are', 'going', 'to', 'visit', 'London', 'tomorrow.'],
      'Le futur proche en BE GOING TO',
      '« We are going to visit London tomorrow. »',
      'Construis le futur proche : sujet + auxiliaire « are » + « going to » + verbe à l’infinitif + lieu + mot de temps à la fin !',
    ],
    [
      'Remets les mots dans l’ordre pour dire « Un train est plus rapide qu’un vélo. » :',
      ['faster', 'A', 'train', 'is', 'than', 'a', 'bike.'],
      ['A', 'train', 'is', 'faster', 'than', 'a', 'bike.'],
      'Le comparatif en -er than',
      '« A train is faster than a bike. »',
      'A train + is + faster than + a bike. !', 'Formule du comparatif court : adjectif + -ER + THAN (ici « plus rapide que ») !',
    ],
  ],
};

function resolveCe1EnglishMcNotionId(num: number): string {
  if (num <= 5 || (num >= 32 && num <= 35)) return 'ce1_en_salutations';
  if (num >= 6 && num <= 20) return 'ce1_en_nombres_couleurs';
  if (num >= 21 && num <= 31) return 'ce1_en_animaux_famille';
  return 'ce1_en_corps_routine';
}

const CE1_ENGLISH_REORDER_NOTION_IDS: Record<number, string> = {
  1: 'ce1_en_salutations',
  2: 'ce1_en_nombres_couleurs',
  3: 'ce1_en_nombres_couleurs',
  4: 'ce1_en_salutations',
};

function resolveCe2EnglishMcNotionId(num: number): string {
  if (num >= 1 && num <= 8) return 'ce2_en_temps_meteo';
  if ((num >= 9 && num <= 12) || (num >= 18 && num <= 23) || (num >= 32 && num <= 37)) {
    return 'ce2_en_ecole_maison';
  }
  if ((num >= 13 && num <= 15) || (num >= 28 && num <= 31)) {
    return 'ce2_en_animaux_nombres';
  }
  return 'ce2_en_salutations_presentation';
}

const CE2_ENGLISH_REORDER_NOTION_IDS: Record<number, string> = {
  1: 'ce2_en_salutations_presentation',
  2: 'ce2_en_ecole_maison',
  3: 'ce2_en_temps_meteo',
  4: 'ce2_en_salutations_presentation',
};

function resolveCm1EnglishMcNotionId(num: number): string {
  if ((num >= 1 && num <= 4) || (num >= 17 && num <= 20) || num === 38) {
    return 'cm1_en_nombres_temps';
  }
  if ((num >= 5 && num <= 10) || (num >= 25 && num <= 29) || num === 32 || num === 35 || num === 36) {
    return 'cm1_en_quotidien_ecole';
  }
  if ((num >= 11 && num <= 13) || num === 23 || num === 24 || num === 30 || num === 31 || num === 39) {
    return 'cm1_en_animaux_corps';
  }
  return 'cm1_lv_ang';
}

const CM1_ENGLISH_REORDER_NOTION_IDS: Record<number, string> = {
  1: 'cm1_en_quotidien_ecole',
  2: 'cm1_en_animaux_corps',
  3: 'cm1_lv_ang',
  4: 'cm1_en_quotidien_ecole',
};

function resolveCm2EnglishMcNotionId(num: number): string {
  if (
    (num >= 1 && num <= 5) ||
    num === 17 ||
    num === 18 ||
    num === 29 ||
    num === 32 ||
    num === 33 ||
    num === 38
  ) {
    return 'cm2_en_grammaire_questions';
  }
  if (
    (num >= 6 && num <= 11) ||
    num === 19 ||
    num === 20 ||
    num === 27 ||
    num === 28 ||
    num === 30 ||
    num === 31 ||
    num === 37
  ) {
    return 'cm2_en_routines_temps';
  }
  if ((num >= 12 && num <= 16) || num === 25 || num === 34) {
    return 'cm2_en_vie_quotidienne';
  }
  return 'cm2_en_culture_lexique';
}

const CM2_ENGLISH_REORDER_NOTION_IDS: Record<number, string> = {
  1: 'cm2_en_vie_quotidienne',
  2: 'cm2_en_routines_temps',
  3: 'cm2_en_grammaire_questions',
  4: 'cm2_en_grammaire_questions',
};

function buildEnglishBank(): Question[] {
  const levels: PrimaryLevel[] = ['CE1', 'CE2', 'CM1', 'CM2'];
  const result: Question[] = [];

  for (const lvl of levels) {
    ENGLISH_MC_RAW[lvl].forEach(([prompt, correct, w1, w2, w3, ruleTitle, explanation, foxTip, postAnswerMnemonic], idx) => {
      const notionId =
        lvl === 'CE1'
          ? resolveCe1EnglishMcNotionId(idx + 1)
          : lvl === 'CE2'
            ? resolveCe2EnglishMcNotionId(idx + 1)
            : lvl === 'CM1'
              ? resolveCm1EnglishMcNotionId(idx + 1)
              : lvl === 'CM2'
                ? resolveCm2EnglishMcNotionId(idx + 1)
                : undefined;
      result.push({
        id: `eng_mc_${lvl.toLowerCase()}_${idx + 1}`,
        level: lvl,
        ...(notionId ? { notionId } : {}),
        category: 'anglais_initiation',
        type: 'multiple_choice',
        prompt,
        textToSpeak: prompt,
        options: [correct, w1, w2, w3],
        correctAnswer: correct,
        ruleTitle,
        explanation,
        foxTip,
        ...(postAnswerMnemonic ? { postAnswerMnemonic } : {}),
      });
    });

    ENGLISH_REORDER_RAW[lvl].forEach(([prompt, shuffledWords, orderedWords, ruleTitle, explanation, foxTip, postAnswerMnemonic], idx) => {
      const notionId =
        lvl === 'CE1'
          ? CE1_ENGLISH_REORDER_NOTION_IDS[idx + 1]
          : lvl === 'CE2'
            ? CE2_ENGLISH_REORDER_NOTION_IDS[idx + 1]
            : lvl === 'CM1'
              ? CM1_ENGLISH_REORDER_NOTION_IDS[idx + 1]
              : lvl === 'CM2'
                ? CM2_ENGLISH_REORDER_NOTION_IDS[idx + 1]
                : undefined;
      result.push({
        id: `eng_ord_${lvl.toLowerCase()}_${idx + 1}`,
        level: lvl,
        ...(notionId ? { notionId } : {}),
        category: 'anglais_initiation',
        type: 'reorder_sentence',
        prompt,
        textToSpeak: prompt,
        options: shuffledWords,
        correctAnswer: orderedWords,
        ruleTitle,
        explanation,
        foxTip,
        ...(postAnswerMnemonic ? { postAnswerMnemonic } : {}),
      });
    });
  }

  return result;
}

export const ENGLISH_QUESTIONS: Question[] = buildEnglishBank();
