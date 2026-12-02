# Déployer Pixel Quest gratuitement

Pixel Quest est un site **100 % statique** (HTML, CSS, JavaScript). Aucun serveur, aucune base de données, aucun build. Il se déploie donc en quelques minutes sur n'importe quel hébergeur gratuit.

---

## ⚠️ À lire avant de partager le lien

Pixel Quest fonctionne **tout de suite**, sans configuration. Par défaut il est **local-first** : les comptes, la progression, les équipes et les classements sont stockés dans le `localStorage` **du navigateur de chaque personne**.

| Fonction | Sans Supabase (défaut) | Avec Supabase (gratuit) |
| --- | --- | --- |
| Leçons, XP, badges, flashcards | ✅ sur chaque appareil | ✅ synchronisé |
| Comptes (inscription/connexion) | ✅ locaux | ✅ vrais comptes |
| Équipes, chat, classement | ✅ démo locale | ✅ partagés entre appareils |
| Espace Coach (suivi des membres) | ❌ | ✅ |

Concrètement : **chaque membre du club progresse déjà sur son propre appareil** dès le déploiement. Pour qu'un code d'équipe partagé relie vraiment les membres, et pour que **tu voies l'avancée de chacun dans l'espace Coach**, ajoute Supabase (gratuit) : voir **[SUPABASE.md](SUPABASE.md)**. C'est un copier-coller de schéma SQL et deux clés à coller dans `js/config.js`.

---

## Option 1 — Netlify Drop (le plus simple, 2 minutes, sans compte)

1. Va sur **https://app.netlify.com/drop**
2. Glisse **le dossier complet** `learn-htmlcss` (pas seulement `index.html`) dans la zone de dépôt.
3. Netlify publie le site et te donne une adresse du type `https://nom-aleatoire.netlify.app`.
4. (Recommandé) Crée un compte gratuit Netlify pour **conserver** ce site et pouvoir le renommer / le mettre à jour.

Pour mettre à jour plus tard : re-glisse le dossier mis à jour sur la même page, ou connecte le projet à un dépôt Git.

> `netlify.toml` est déjà inclus : Netlify sert directement la racine du projet.

---

## Option 2 — GitHub Pages (gratuit, versionné, recommandé pour le club)

### 1. Créer le dépôt
Sur **https://github.com/new**, crée un dépôt **public** nommé par exemple `pixel-quest`.

### 2. Envoyer le projet
Dans le dossier du projet (PowerShell) :

```powershell
git init
git add .
git commit -m "Pixel Quest — académie HTML/CSS"
git branch -M main
git remote add origin https://github.com/TON_PSEUDO/pixel-quest.git
git push -u origin main
```

### 3. Activer Pages
Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.

Le workflow `.github/workflows/pages.yml` (déjà inclus) se lance à chaque `git push` sur `main`.

### 4. Ouvrir le site
Adresse : `https://TON_PSEUDO.github.io/pixel-quest/`

> Si le dépôt s'appelle `TON_PSEUDO.github.io`, l'adresse est simplement `https://TON_PSEUDO.github.io/`.

---

## Option 3 — Cloudflare Pages (gratuit, très rapide)

1. Va sur **https://dash.cloudflare.com** → **Workers & Pages** → **Create** → **Pages**.
2. Choisis **Connect to Git** (recommandé) ou **Direct Upload**.
3. Réglages :
   - **Build command** : *(vide)*
   - **Build output directory** : `/` (ou `.`)
4. **Deploy**. Adresse : `https://pixel-quest.pages.dev`.

---

## Option 4 — Vercel (gratuit)

1. Va sur **https://vercel.com/new** et importe le dépôt GitHub.
2. **Framework preset** : *Other*.
3. **Build command** : *(vide)* — **Output directory** : `.`
4. **Deploy**. Adresse : `https://pixel-quest.vercel.app`.

---

## Vérifications après le déploiement

- [ ] La page d'accueil s'affiche et la démo du hero fonctionne.
- [ ] « Créer un compte » puis « Se connecter » fonctionnent.
- [ ] Une leçon se valide (le défi passe au vert, l'XP augmente).
- [ ] Sur mobile, la navigation du bas fonctionne.
- [ ] Le lien d'invitation d'équipe utilise bien le domaine déployé.
- [ ] Le thème clair/sombre et les sons se règlent correctement.
- [ ] Si Supabase est configuré : deux comptes voient le même classement, et l'espace Coach affiche les membres.

---

## Mettre à jour le site

- **Netlify Drop** : re-glisse le dossier mis à jour.
- **GitHub Pages / Cloudflare Pages / Vercel** : `git push` sur `main`, le déploiement est automatique.

---

## Activer les vrais comptes, les classements partagés et l'espace Coach

Le code est prêt et **`js/config.js` contient déjà l'URL du projet et la clé publique**. Il reste deux actions dans Supabase :

1. exécuter **`supabase/schema.sql`** dans le **SQL Editor** (crée les tables et les règles RLS) ;
2. **désactiver « Confirm email »** (Authentication → Providers → Email) : l'envoi d'e-mails gratuit est très limité et bloquerait les inscriptions du club.

Puis redéploie. Le guide détaillé, avec le dépannage et la liste des adresses coach, est dans **[SUPABASE.md](SUPABASE.md)**. L'application reste utilisable en local-first tant que les clés sont vides, et repasse automatiquement en local si Supabase est injoignable.
