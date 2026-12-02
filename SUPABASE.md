# Activer le partage entre appareils avec Supabase (gratuit)

Par défaut, Pixel Quest est **local-first** : chaque navigateur garde ses données. Pour que les membres du club aient de **vrais comptes**, un **classement partagé**, des **équipes réelles** et un **espace Coach** où tu vois l'avancée de chacun, on ajoute Supabase.

> Supabase est gratuit pour un club : base Postgres, authentification et API. L'offre gratuite suffit largement (jusqu'à 50 000 utilisateurs actifs par mois).

---

## 1. Créer le projet

1. Va sur **https://supabase.com** et crée un compte gratuit.
2. Clique sur **New project**.
3. Choisis un nom (ex. `pixel-quest-club`), un mot de passe de base de données, et la région la plus proche.
4. Attends 1 à 2 minutes que le projet soit prêt.

---

## 2. Créer les tables

1. Dans le menu de gauche : **SQL Editor** → **New query**.
2. Ouvre le fichier **`supabase/schema.sql`** de ce projet, copie tout son contenu.
3. Colle-le dans l'éditeur et clique sur **Run**.
4. Tu dois voir « Success ». Les tables `profiles`, `teams`, `team_members` et `messages` sont créées, avec les règles de sécurité (RLS).

---

## 3. Régler l'authentification

1. Menu de gauche : **Authentication** → **Providers** → **Email**.
2. Pour un club, **désactive « Confirm email »** : les membres peuvent se connecter immédiatement après l'inscription.
   - ⚠️ L'envoi d'e-mails intégré à l'offre gratuite Supabase est **très limité** (quelques messages par heure). Avec la confirmation activée, les inscriptions du club seront bloquées après quelques membres. La désactiver évite ce problème.
   - Si tu laisses la confirmation activée, chaque membre devra cliquer sur un lien reçu par e-mail avant sa première connexion.
3. Vérifie que **Email** est bien activé.

---

## 4. Récupérer les clés

1. Menu de gauche : **Project Settings** (roue crantée) → **API**.
2. Copie :
   - **Project URL** (ex. `https://abcdefgh.supabase.co`)
   - **anon public** key (une longue chaîne)
3. Ouvre **`js/config.js`** et colle-les :

```js
window.PQ_CONFIG = {
  supabaseUrl: "https://abcdefgh.supabase.co",
  supabaseAnonKey: "eyJhbGciOi...",
  coachEmails: ["davidaidasso252@gmail.com"],
};
```

> ⚠️ Utilise uniquement la clé **anon public**. Ne colle **jamais** la clé `service_role` dans le navigateur : elle contourne toutes les règles de sécurité.

4. Ajoute dans `coachEmails` les adresses des responsables qui doivent voir l'espace Coach.

---

## 5. Déployer

Le mode cloud fonctionne sur n'importe quel hébergeur statique (voir `DEPLOY.md`). Après avoir modifié `js/config.js` :

- **Netlify Drop** : re-glisse le dossier.
- **GitHub / Cloudflare / Vercel** : `git push`.

---

## 6. Tester avec deux comptes

1. Ouvre le site déployé, crée un compte (ex. toi).
2. Termine une leçon : tes XP doivent apparaître.
3. Dans un autre navigateur (ou navigation privée), crée un second compte.
4. Termine une autre leçon.
5. Retourne sur le premier compte → **Classement** : les deux comptes apparaissent.
6. Avec l'adresse listée dans `coachEmails`, ouvre **Espace coach** : tu vois la progression des deux membres, les XP de la semaine, les leçons validées et la dernière activité.
7. Depuis **Équipe**, crée une équipe, copie le code, et rejoins-la avec le second compte : les deux membres et le fil de discussion sont partagés.

---

## Ce que fait l'espace Coach

- Nombre de membres, XP cumulés, XP de la semaine, leçons validées, **quiz éclair réussis**, membres actifs sur 7 jours.
- Tableau trié par XP de la semaine : niveau, XP totale, barre de progression hebdomadaire, leçons, quiz, série, dernière activité.
- Bouton **Actualiser** + rafraîchissement automatique toutes les 25 secondes.
- Export **CSV** pour un bilan de club.

Seules les adresses de `coachEmails` voient cet espace. Les autres membres voient le classement normal.

---

## Sécurité et limites

- La clé `anon` est **publique par conception** ; ce sont les règles RLS qui protègent les données.
- Chaque membre ne peut modifier que **son propre profil**.
- Les profils sont lisibles par les membres connectés (nécessaire pour le classement et l'espace Coach).
- Les messages sont lisibles par les membres connectés et écrits au nom de leur auteur.
- Pas de récupération de mot de passe intégrée à l'interface : elle se gère depuis Supabase (Authentication → Users) ou en ajoutant un flux « mot de passe oublié ».

---

## Dépannage

| Problème | Cause probable | Solution |
| --- | --- | --- |
| « Invalid API key » | URL ou clé mal copiée | Recopie les valeurs depuis **Project Settings → API**. |
| « Email not confirmed » | Confirmation d'e-mail activée | Confirme l'e-mail ou désactive « Confirm email ». |
| Le classement reste vide | Schéma SQL non exécuté / RLS | Réexécute `supabase/schema.sql`. |
| `permission denied for table profiles` | Droits d'accès manquants (GRANT) | Réexécute `supabase/schema.sql` : la section 7 accorde les droits aux rôles de l'API. |
| Les points ne se mettent pas à jour | Clé `service_role` utilisée ou policies manquantes | Utilise la clé `anon` et vérifie les policies. |
| L'espace Coach est invisible | Adresse absente de `coachEmails` | Ajoute l'adresse exacte du compte dans `js/config.js`. |
| « Supabase indisponible » | CDN bloqué | Vérifie la connexion ; le site repasse automatiquement en mode local. |

---

## Revenir au mode local

Vide `supabaseUrl` et `supabaseAnonKey` dans `js/config.js`. L'application repasse instantanément en local-first, sans rien casser.
