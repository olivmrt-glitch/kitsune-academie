# Cahier des Charges — « Kitsune Académie » (Application Éducative du CE1 à la 3ème)

## 1. Vision et Objectifs du Projet
Développer une application web interactive, ludique et bienveillante destinée aux **élèves du primaire et du collège**, construite sur les programmes officiels de l'Éducation nationale (**CE1, CE2, CM1, CM2 et 3ème – Brevet DNB**).
L'application repose sur quatre piliers :
1. **Remédiation ciblée et adaptée à la dysorthographie** : consolider les fondamentaux en français, calcul mental, mesures, lecture de l'heure, géométrie, histoire, géographie et langues sans surcharge cognitive, avec un poids majeur accordé à l'orthographe grammaticale et lexicale.
2. **Compagnonnage ludique** : intégrer une mascotte animée (SVG) adaptée à l'âge de l'élève (renard kawaï cartoon en primaire, coach d'étude en 3ème) qui réagit en temps réel selon l'activité.
3. **Bascule automatique de rythme scolaire** : alterner automatiquement entre le **Mode Entraînement** bienveillant et le **Mode Évaluation Temps d'écran** sur les jours configurés par les parents.
4. **Gestion saine et ritualisée du temps d'écran** : chronomètre pleine page avec sas de préparation de 3 minutes, alerte sonore et vocale de fin de session à 00:00, et seconde chance de rattrapage.

---

## 2. Ergonomie, Design et Accessibilité (Accessibilité Dysorthographie)

### 2.1 Charte Graphique et Typographie
* **Police de caractères** : Chargement de `Lexend` via Google Fonts pour maximiser la lisibilité et limiter les confusions de lettres (b/d, p/q).
* **Tailles et espacements** :
  * Texte courant et énoncés : minimum `18px` à `20px`, interlignage `1.6`, espacement des lettres `0.03em`.
  * Zones interactives (boutons, cartes, étiquettes) : hauteur minimale `52px`, coins arrondis (`rounded-2xl`).
* **Code couleur grammatical strict et invariable** :
  * **Verbe** : Rouge corail (`#EF4444` / fond `#FEE2E2`)
  * **Sujet** : Bleu azur (`#3B82F6` / fond `#DBEAFE`)
  * **Compléments** : Vert émeraude (`#10B981` / fond `#D1FAE5`)

### 2.2 Assistance Vocale (Web Speech API)
* Bouton haut-parleur **🔊 « Écouter »** intégré sur chaque consigne, phrase, explication de correction et règle à retenir.
* Utilisation de `window.speechSynthesis` en français (`fr-FR`) avec un débit posé (`rate: 0.92`).
* Annonce automatique à 00:00 du chronomètre de temps d'écran : *« Ton temps de jeu est terminé. »*

---

## 3. Rythme Hebdomadaire : Mode Entraînement vs Mode Évaluation

L'application détecte automatiquement le jour de la semaine selon le planning défini dans l'Espace Parent (avec possibilité de forcer un mode pour les tests) :

### 3.1 Mode Entraînement
* **Ambiance visuelle** : Thème bleu/vert émeraude serein et apaisant.
* **Badge** : *« 📚 Mode Entraînement — Exercices comme à l'école »*.
* **Mécanique** : Les séries de 20 questions font gagner des étoiles (⭐) et vident la file de révision sans stress de compteur ni malus.

### 3.2 Mode Évaluation
* **Ambiance visuelle** : Thème ambre/violet/bleu nuit distinctif.
* **Badge** : *« 🎮 Mode Évaluation — Défi Temps d'écran »*.
* **Bandeau d'alerte** : Rappel explicite à l'élève que ses réponses déterminent son temps d'écran du jour.

---

## 4. Renforcement de l'Orthographe & Remédiation Pédagogique

L'orthographe représente une part majeure des questions des séries mixtes au primaire, ciblant spécifiquement les difficultés de la dysorthographie :

1. **Infinitif en -er vs Participe passé en -é / Terminaison conjuguée (-ez, -ait)** :
   * Astuce mnémotechnique systématique : remplacement mental par le verbe du 3e groupe **« vendre »** (infinitif) ou **« vendu »** (participe).
2. **Accords dans le groupe nominal** :
   * Déterminants, noms et adjectifs au pluriel (-s, pluriels en -eau/-x, pluriels en -ail/-aux).
   * Féminins réguliers et irréguliers (-eux $\rightarrow$ -euse, etc.).
3. **Homophones grammaticaux fréquents** :
   * a / à, et / est, son / sont, on / ont, ou / où, ce / se, ces / ses.
4. **Mots invariables fréquents et dictées** :
   * Intégration de l'échelle Dubois-Buyse (mots et phrases du CE1 au CM2) en saisie clavier et d'un mode **Mots de la semaine** personnalisable.
5. **Panneau de correction renforcé à chaque erreur** :
   * Affichage de la réponse de l'élève barrée en rouge et de la **bonne réponse en vert**.
   * Encadré mis en avant **« Règle à retenir »** expliquant simplement la règle orthographique/grammaticale appliquée, avec bouton de lecture audio 🔊.
   * Bouton obligatoire **« J'ai compris, question suivante »**.

---

## 5. Compteur Temps d'Écran Pleine Page & Minuteur Ritualisé

Une fois l'évaluation terminée, l'élève accède au rituel complet de sa session :

### Étape 1 : Sas de préparation (3 minutes offertes)
* Décompte pleine page de 03:00 (180 s) permettant de préparer l'équipement sans entamer le crédit officiel.
* Bouton d'accès immédiat pour lancer directement le temps d'écran.

### Étape 2 : Chronomètre pleine page
* Affichage très grand format (`MM:SS`) et jauge circulaire animée SVG.
* Boutons Pause / Reprendre / Quitter.

### Étape 3 : Alerte de fin de temps à 00:00
* L'écran passe instantanément en **rouge vif** avec animation d'alerte.
* **Sonnerie d'alerte claire** générée via **Web Audio API** native (pas de fichier audio externe).
* Annonce vocale automatique en français : *« Ton temps de jeu est terminé. »*

---

## 6. Espace Parent Sécurisé (PIN par défaut : `1234`)

* **Configuration du Temps d'écran** : durée quotidienne de référence et sélection des jours de la semaine autorisés.
* **Sélecteur de mode** : Automatique, Forcer Mode Entraînement, ou Forcer Mode Évaluation.
* **Gestion des mots de la semaine** : ajout/suppression des mots à réviser en dictée vocale.
* **Gestion des lacunes actives** : consultation et suppression dans la file de répétition espacée.
* **Export / Import JSON** de la sauvegarde complète.

---

## 7. Dojo Primaire & Niveau « 3ème – Préparation au Brevet (DNB) »

* **Dojo des Tables de Multiplication (CE1–CM2)** : 6 formats d'exercices interactifs variés, fiches mémo vocales et Table de Pythagore interactive.
* **Niveau « 3ème – Préparation au Brevet (DNB) »** :
  * Cloisonnement strict par rapport aux niveaux primaires.
  * **6 grands pôles conformes aux attendus Éduscol fin de Cycle 4 / DNB / CECRL (A2–B1)** avec plus de 700 questions statiques commentées + générateurs procéduraux d'automatismes :
    1. **Mathématiques DNB** (nombres, calcul littéral, fonctions, géométrie avec figures SVG, statistiques/probabilités, algorithmique).
    2. **Français DNB** (grammaire, conjugaison, orthographe, réécriture, lexique et extraits d'annales sur les figures de style).
    3. **Histoire-Géographie & EMC** (QCM, frises chronologiques interactives, cartes d'Europe).
    4. **Sciences DNB** (Physique-Chimie, SVT, Technologie).
    5. **Anglais LV1** (A2 → B1).
    6. **Espagnol LV2** (A2).
  * **Exercice Quotidien (20 questions)** et **Mode Brevet Blanc Complet (40 questions)** proportionnels à la durée des épreuves avec notes sur 20, calcul des coefficients officiels et mention.
