# Pixel Quest — l'académie HTML & CSS qui se joue

Une plateforme d'apprentissage **HTML & CSS en français**, pensée comme un jeu : leçons courtes, défis corrigés sur le vrai rendu, XP, niveaux, cristaux, séries, flashcards à répétition espacée, sprints chronométrés, équipes et classement.

Aucun serveur requis, aucune inscription obligatoire, aucun tracker. Tout fonctionne dans le navigateur et la progression reste sur l'appareil — et si tu ajoutes une clé Supabase gratuite, les comptes, les équipes et le classement deviennent **partagés entre les appareils du club**, avec un **espace Coach** pour suivre chaque membre.

## Lancer le projet

**Le plus simple :** ouvre `index.html` dans un navigateur récent (double-clic).

**Version recommandée** (évite les restrictions `file://` sur certains navigateurs) :

```powershell
# depuis le dossier du projet
npx --yes serve .
# ou
python -m http.server 4173
```

Puis ouvre l'adresse affichée (par exemple `http://localhost:4173`).

## Mettre en ligne (gratuit)

Le site est 100 % statique : **Netlify Drop**, GitHub Pages, Cloudflare Pages ou Vercel. Tout est détaillé dans **[DEPLOY.md](DEPLOY.md)**. Pour activer les comptes partagés et l'espace Coach, suis **[SUPABASE.md](SUPABASE.md)**.

## Ce qu'il y a dedans

### Parcours complet — 5 chapitres, 21 leçons
1. **HTML — Les fondations** : structure, texte, liens, images, listes. **100 % HTML, sans CSS** : on apprend les balises, leur rôle et leur imbrication, avec un aperçu brut comme dans un navigateur.
2. **Sémantique & accessibilité** : landmarks, formulaires, `alt`, `aria-label`, meta. Toujours sans CSS.
3. **CSS — Le style** : brancher `style.css`, anatomie d'une règle, sélecteurs, cascade, typographie, box model, pseudo-classes.
4. **Mise en page moderne** : Flexbox, Grid, responsive, positionnement.
5. **Projet final** : portfolio complet, variables CSS, thème, finitions accessibles, boss final à 10 vérifications.

Chaque leçon contient :
- une **mission en haut de page** : le but, les points à cocher et les XP en jeu, visibles avant même de lire la théorie ;
- des objectifs et une théorie courte, avec des exemples affichés **ligne par ligne** ;
- un atelier HTML/CSS avec aperçu en direct (HTML seul dans les deux premiers chapitres) ;
- un défi **auto-corrigé** qui inspecte le DOM, les styles calculés et le CSS réel ;
- des indices, une solution, des notes personnelles auto-sauvegardées ;
- des XP, des cristaux et un déblocage de badges.

### Boucle de jeu
- **XP & niveaux** : 8 titres, de *Curieux* à *Mythique*.
- **Cristaux** : gagnés avec les leçons, badges et quêtes.
- **Série quotidienne** : suivi des jours consécutifs.
- **Mission du jour** : 1 leçon, 5 flashcards, 100 XP → 60 cristaux + 30 XP.
- **15 badges** : progression, chapitres, séries, XP, flashcards, équipe, quiz, boss final.
- **Quiz éclair** : après chaque défi, une question ciblée avec explication. Bonne réponse = +5 XP et badge « Esprit clair » après 10 quiz. On ne valide pas seulement des tests : on vérifie qu'on sait expliquer. Le chemin affiche 🧠 quand le quiz est réussi.
- **Classement local** : cette semaine, XP totale et équipes.

### Arène — 4 sprints chronométrés
Centre parfait, carte accessible, grille 3 colonnes, badge en orbite. Tests réels, bonus de vitesse, records personnels.

### Flashcards — 34 cartes
Répétition espacée simple (À revoir / Bien / Facile), planning de révision, 4 XP par carte (20 cartes par jour), decks par chapitre.

### Code Lab
Bac à sable HTML/CSS avec 4 modèles, aperçu instantané, sauvegarde de snippets, téléchargement du rendu en `.html` et brouillon persistant.

### Comptes, équipes et données
- Comptes **locaux** : e-mail + mot de passe haché (SHA-256 + sel via `crypto.subtle`).
- **Mode invité** immédiat ; la progression invitée est migrée vers le nouveau compte à l'inscription.
- **Équipes** jusqu'à 8 membres : code d'invitation à 6 caractères, lien d'invitation, quête hebdomadaire de 5 000 XP, fil de discussion, classement d'équipes.
- **Profil** : badges, heatmap d'activité sur 20 semaines, notes, réglages, thème clair/sombre, sons.
- **Export / import JSON** de la progression, réinitialisation.

### Mode cloud partagé (optionnel, gratuit)
Dès que `js/config.js` contient une URL et une clé `anon` Supabase :
- **vrais comptes** e-mail / mot de passe, utilisables sur n'importe quel appareil ;
- progression synchronisée (XP, leçons, séries, cristaux) ;
- **équipes et classement réels** partagés entre les membres ;
- **espace Coach** réservé aux adresses de `coachEmails` : nombre de membres, XP cumulés, XP de la semaine, leçons validées, activité sur 7 jours, tableau trié et export CSV ;
- rafraîchissement automatique toutes les 25 secondes.

Sans clés Supabase, l'application reste **local-first** exactement comme avant. Guide pas à pas : **[SUPABASE.md](SUPABASE.md)**. Déploiement gratuit : **[DEPLOY.md](DEPLOY.md)**.

## Raccourcis

| Contexte | Raccourci |
| --- | --- |
| Éditeur | `Tab` insère 2 espaces |
| Atelier / sprint | `Ctrl` + `Entrée` vérifie le défi |
| Flashcards | `Espace` retourne la carte, `1` / `2` / `3` évaluent |
| Recherche | `Échap` ferme les résultats |

## Structure

```
index.html            Page d'accueil (démo interactive, programme, FAQ)
app.html              Application (tableau de bord, leçons, lab, arène…)
css/
  tokens.css          Design system : couleurs, boutons, formulaires, modales
  landing.css         Styles de la page d'accueil
  app.css             Coquille de l'app, dashboard, parcours, leçon
  app-views.css       Lab, arène, flashcards, équipe, classement, profil
js/
  data.js             Chapitres 1–2 + badges, modèles de lab, sprints
  data-2.js           Chapitres 3–5 (chargé après data.js)
  data-cards.js       34 flashcards
  core.js             Stockage, thème, sons, toasts, modales, auth locale
  game.js             XP, niveaux, séries, badges, quêtes, équipes, classement
  cloud.js            Mode Supabase : auth, sync progression, équipes, coach
  config.js           Clés Supabase (vides = local-first) + adresses coach
  app.js              Routeur, coquille, dashboard, parcours, moteur de tests
  app-lesson.js       Leçon (éditeur + défi) et Code Lab
  app-more.js         Arène et flashcards
  app-team.js         Équipe, classement, profil, espace Coach
  landing.js          Démo du hero, programme, navigation, compteurs
supabase/
  schema.sql          Tables, triggers et règles RLS (à exécuter dans Supabase)
```

## Limites assumées

- **Local-first par défaut** : sans Supabase, comptes, équipes et classements vivent dans le `localStorage` du navigateur. Deux appareils ne partagent rien.
- Avec Supabase, le partage est réel, mais l'offre gratuite a ses limites (quotas, mise en pause d'un projet inactif).
- Le hachage local des mots de passe protège le stockage du navigateur ; en mode cloud, l'authentification est gérée par Supabase.
- Le fil d'équipe est local sans Supabase ; en cloud, il est partagé via la base.
- Pas de récupération de mot de passe dans l'interface (à gérer depuis Supabase).
- Les données locales peuvent être effacées en vidant le stockage du navigateur ; l'export JSON sert de sauvegarde.

## Vérifications effectuées

- `node --check` sur tous les fichiers JS.
- Tests Playwright desktop et mobile : navigation complète, inscription, connexion depuis l'accueil **et** depuis l'app, déconnexion, migration invité, création et jointure d'équipe, lien d'invitation, chat, quête d'équipe, classement, flashcards (souris + clavier), quiz éclair, export/import JSON, réinitialisation, renommage, thème et sons.
- Tests cloud avec un Supabase simulé : inscription, connexion, envoi de progression, équipe partagée, chat, classement commun, espace Coach et export CSV.
- Test de bout en bout contre un **vrai projet Supabase** : deux inscriptions, leçons validées, quiz éclair, équipe rejointe par code, chat, classement partagé, espace Coach, export CSV — 28/28 vérifications, 0 erreur.
- Repli vérifié quand Supabase est injoignable : l'app s'ouvre en mode invité, sans erreur.
- Les **21 leçons** et les **4 sprints** sont validés automatiquement en chargeant leur solution : tous les tests passent.
- Audit des liens internes de l'accueil : aucun lien cassé.
- Thèmes sombre et clair vérifiés sur ordinateur et mobile.

## Stack

HTML, CSS et JavaScript vanilla. Aucune dépendance, aucun build. Polices Google Fonts (Space Grotesk, Inter, JetBrains Mono) avec repli système.
