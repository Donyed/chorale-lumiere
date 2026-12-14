# Lumière — vision, analyse et feuille de route

## 1. Le modèle de référence : ChoirMate

> Le site choirmate.com n'a pas pu être consulté depuis l'environnement de développement (réseau restreint).
> Cette analyse s'appuie sur ce que l'on sait publiquement du produit ; elle est à confirmer en relisant le site.

**Ce que fait ChoirMate** : une application pour choristes centrée sur l'**apprentissage individuel de sa voix**.
- Pistes d'apprentissage par pupitre (soprano, alto, ténor, basse), avec la possibilité de faire ressortir ou couper une voix.
- Lecture avec réglage de la vitesse et répétition de passages.
- Partitions et paroles associées aux chants.
- Suivi de sa progression personnelle sur le répertoire.

**Ses limites pour une chorale d'église comme la nôtre** :
1. C'est un **outil d'apprentissage**, pas une **plateforme de vie de chorale** : rien sur les présences, les finances, les départements, la croissance spirituelle.
2. Il ne sert pas les **musiciens** (accords, structure, coupures, intervalles).
3. Il ne permet pas de **rattraper une répétition** (ce qui a été dit, devoirs) ni de **répéter en direct à distance**.
4. Il n'est pas pensé pour une **communauté de foi** (Parole, prière, mentorat, anniversaires).
5. Il n'est pas pensé pour notre contexte : connexion parfois faible, Mobile Money, français / kiswahili.

## 2. Positionnement de Lumière

> **La plateforme de réveil de la Chorale Lumière : répéter, grandir et servir ensemble, malgré la distance.**

Lumière réunit en un seul espace privé ce qui est aujourd'hui éparpillé entre WhatsApp, Facebook, des cahiers et des fichiers audio :

| Besoin | Réponse dans Lumière |
|---|---|
| Apprendre sa voix | Pistes S/A/T/B séparées, solo / muet, vitesse, boucles, paroles par pupitre |
| Servir les musiciens | Grille d'accords, notes d'entrée, intervalles, coupures et respirations |
| Répéter à distance | Salle en direct + voix-guide dans l'oreille + pointage à distance |
| Rattraper une absence | Enregistrement chapitré, « ce qui a été dit », devoirs |
| Discipline | Présence, ponctualité, retards, absences, excuses, tendances |
| Finances | Caisse, compte de chaque chantre, projets, transparence |
| Croissance spirituelle | Lumière Academy, grille de suivi, mentorat, méditations partagées |
| Communication | Annonces, communiqués, priorités de la semaine |
| Communauté | Forum privé, prière, témoignages, anniversaires |

## 3. Idées qui font la différence

1. **Indice Lumière** — un score sur 100 par membre (présence, grille de suivi, Academy). Il ne sert pas à juger mais à **repérer tôt** qui a besoin d'être accompagné (espace du Comité de suivi).
2. **Voix-guide dans l'oreille** pendant le direct — le membre à distance entend sa propre piste à bas volume, synchronisée avec le chef.
3. **« Le chef est sur… »** — en direct, le chant, la section et la mesure en cours s'affichent chez tous ; un toucher ouvre la partition au bon endroit.
4. **Import intelligent** — coller un lien YouTube ou Facebook : l'audio est séparé en voix, la tonalité, le tempo et les accords sont détectés, le chef de chœur valide avant publication.
5. **Auto-évaluation + enregistrement** — chaque choriste note sa maîtrise et peut s'enregistrer pour son chef de pupitre. La maîtrise par pupitre devient visible sur chaque chant.
6. **Mentorat Academy** — chaque membre a un mentor ; chaque mentor voit la progression de ceux qu'il accompagne.
7. **Mode données légères** — audio seul (10× moins de données que la vidéo), pistes téléchargeables pour l'écoute hors ligne.
8. **Mobile Money** — cotisations par M-Pesa, Orange Money, Airtel Money avec reçu automatique (via un agrégateur agréé).
9. **Rappels bienveillants** — rappels de cotisation et de devoirs formulés avec douceur, jamais de classement public des retardataires.

Pistes pour la suite : résumé automatique de la répétition à partir de l'enregistrement (transcription), chaîne de prière avec créneaux, tableau de bord du comité, calendrier des visites et prestations, badges de fidélité, version kiswahili de l'interface.

## 4. Organisation de la chorale dans l'app

**Commissions** (`src/data/organisation.ts`) : Comité de suivi, Chants & musique, Discipline, Intercession, Évangélisation, Finances, Développement.
Chacune a son **rôle en une phrase**, ce qu'elle fait (**quoi**), **pourquoi** (avec un verset), **comment**, ses **indicateurs** et son **rythme**.

**Rôles personnels** : président, vice-président, secrétaire, trésorier, maman, chef de chœur, chef de pupitre, responsable de commission, membre du comité, mentor, musicien, choriste.
Chaque membre voit dans « Mon espace » **ce qu'il doit faire, pourquoi et comment**, plus le socle commun à tout chantre.

**Le Comité de suivi**, particularité de Lumière : un espace confidentiel qui repère les membres à accompagner (jamais contactés ou pas depuis 30 jours, absences répétées, grille à évaluer, Academy pas commencée), garde le journal des contacts et les prochaines actions, et répartit les membres en petits groupes de suivi.

**Réunions** : chaque point de l'ordre du jour a un responsable et une échéance ; à chaque réunion on **réévalue sa faisabilité** (moyens, personnes, délai, de 1 à 5) et son avancement (0 à 100 %). L'historique montre si le point avance ou s'enlise.

**Carnet de suivi des activités** : chaque activité est planifiée puis clôturée par un bilan (participants, note, points forts, à améliorer, suite à donner).

## 5. Rôles d'accès et confidentialité

- **Membre** : ses chants, son espace, sa fiche, la famille.
- **Chef de pupitre** : pointage des présences.
- **Commission Finances** : écritures de caisse.
- **Comité** (président, vice-président, secrétaire, trésorier, maman, membres du comité, commission Comité de suivi) : espace du comité, évaluations, attribution des rôles, comptes rendus.

La grille de suivi spirituelle et le journal des contacts sont des données sensibles : visibles par le membre (sa grille) et le comité seulement.
Aujourd'hui ces règles sont appliquées dans l'interface ; avec le serveur, elles seront appliquées par la base de données.

## 6. Architecture technique proposée

- **Application** : Expo (déjà en place) — web, Android, iOS depuis une seule base de code.
- **Backend** : base de données PostgreSQL avec authentification par SMS, stockage de fichiers et temps réel (ex. Supabase), règles d'accès par rôle.
- **Séparation des voix** : service serveur (file d'attente + modèle open source de séparation de sources type Demucs, affiné pour les voix chorales) ; résultats stockés comme pistes audio compressées.
- **Direct** : service de visioconférence intégrable (WebRTC) ; enregistrement automatique de la séance.
- **Paiements** : agrégateur Mobile Money agréé en RDC.
- **Notifications** : notifications push Expo.

## 7. Feuille de route

| Étape | Contenu |
|---|---|
| **MVP 1 (fait)** | Toutes les interfaces de ce dépôt, vrais membres, données enregistrées sur l'appareil |
| **MVP 2 — web en production** | Comptes réels par SMS, membres, annonces, forum, présences, finances, Academy (contenus) |
| **MVP 3 — répétition** | Lecture audio réelle, pistes téléversées par le directeur musical, enregistrements des séances |
| **V1 — mobile** | Builds Android et iOS via EAS, notifications, écoute hors ligne |
| **V2 — intelligence** | Import YouTube / Facebook avec séparation des voix, direct avec voix-guide, résumé automatique, Mobile Money |

**À fournir par la chorale** : pupitre et commission de chaque membre, responsables des commissions, mentors, anniversaires, montant réel de la cotisation, règlement intérieur, logo en haute définition (fichier vectoriel).
