# Lumière — la plateforme de la Chorale Lumière

**Chorale Lumière · 5e CELPA Bethel · Bukavu**
*Race royale — tout en nous dit sainteté* (1 Pierre 2.9)

Répéter, grandir et servir ensemble : que la distance ne soit jamais un frein.

Application Expo (React Native + Expo Router) : **une seule base de code pour le web, Android et iOS**.
Le MVP se lance d'abord en application web, puis sur les stores.

## Démarrer

```bash
npm install
npx expo start --web     # version web (MVP)
npx expo start           # puis scanner le QR code avec Expo Go (Android / iPhone)
```

Connexion : numéro de téléphone → code → « Qui es-tu ? » (choisir son nom dans la liste des 35 membres).
Le président (Denis), le vice-président (Don) et les autres rôles du comité ont accès à l'espace du Comité de suivi.

> **Données** : en attendant le serveur, tout est enregistré **sur l'appareil** (localStorage sur le web).
> Chaque téléphone a donc ses propres données ; le futur backend synchronisera ce même modèle entre tous les membres.

## Ce que contient l'application

| Espace | Écrans | Ce qu'on y fait |
|---|---|---|
| **Accueil** | `(tabs)/accueil` | Séance du jour, partage biblique, mon rôle, mes points de réunion, annonces et priorités, carnet, programme |
| **Mon espace** | `moi` | **Mon rôle : quoi faire, pourquoi (verset), comment** ; ce que tout chantre fait ; mes tâches (points de réunion, activités dont je suis responsable, mon tour de partage, tâches perso) ; pupitre, commission, anniversaire |
| **Répéter** | `(tabs)/repetitions`, `chant/[id]`, `seance/[id]`, `importer` | Pistes S/A/T/B + musique, solo/muet, vitesse, boucles, paroles par pupitre, onglet Musiciens (accords, notes d'entrée, intervalles, coupures). Rattrapage : compte rendu, devoirs, Parole partagée. Import YouTube / Facebook (simulé) |
| **Direct** | `direct/[id]` (bouton doré central) | Salle de répétition à distance, voix-guide, pointage « à distance », notes du secrétariat |
| **Academy** | `(tabs)/academy` | Lumière Academy sur les 5 volumes de *La Nouvelle Vie en Christ* : 63 leçons à cocher, versets à mémoriser, manuels PDF, mentor et disciples |
| **Famille** | `(tabs)/famille`, `discussion/[id]`, `partage` | Forum privé, anniversaires du mois, calendrier du partage biblique |
| **Comité de suivi** | `comite` | Espace confidentiel : membres à suivre (signaux), journal des appels/visites/entretiens, actions de la semaine, mon groupe de suivi |
| **Réunions** | `reunions`, `reunion/[id]` | Ordre du jour, points suivis avec responsable et échéance, **évaluation de faisabilité pas à pas** (moyens, personnes, délai, avancement), compte rendu |
| **Carnet de suivi** | `carnet`, `activite/[id]` | Toutes les activités (répétitions spéciales, veillées, visites, évangélisation…), avec bilan : participants, note, points forts, à améliorer, suite |
| **Commissions** | `commissions`, `commission/[id]` | Les 7 commissions : rôle, quoi / pourquoi / comment, indicateurs, responsable, membres, activités et réunions |
| **Gestion** | `membres`, `membre/[id]`, `presences`, `finances`, `publier` | Fiche de suivi (Indice Lumière, présence, grille, Academy, cotisations), pointage P/D/R/E/A, caisse et compte de chaque chantre, publication |

## Données réelles et exemples

- **Membres** : les 35 noms de la liste fournie (`src/data/members.ts`). Aucun chiffre de suivi n'est inventé : présences, évaluations, cotisations et leçons démarrent à zéro et se saisissent dans l'app.
- **Partage biblique** : le calendrier fourni (12 déc. 2026 → 10 avr. 2027).
- **Carnet** : la Nuit d'adoration du 6 novembre 2026 (« La délivrance par l'adoration », 2 Corinthiens 3.18).
- **Marqués « exemple »** (à supprimer ou remplacer) : les chants de démonstration du répertoire et la réunion « Réunion du comité (exemple) ».
- **Logo** : extrait de l'affiche de la Nuit d'adoration (`assets/images/`).

## Lumière Academy — source

*La Nouvelle Vie en Christ*, volumes 1 à 5, © Mark Robinson, Camino Global (newlifediscipleship.com).
Les manuels sont servis **sans modification** dans `public/academy/` avec leur source, comme l'autorise l'éditeur.
L'app ne reprend que la structure (titres des leçons, versets à mémoriser) pour suivre la progression.

## Développement

```bash
npx tsc --noEmit                 # types
npx expo lint                    # lint
npx expo export -p web           # build web statique (dossier dist/)
```

Code : écrans dans `src/app/` (Expo Router), composants dans `src/components/`, données et logique dans `src/data/`, thème dans `src/theme/`.
Voir `docs/VISION.md` pour la vision, l'organisation et la feuille de route.
