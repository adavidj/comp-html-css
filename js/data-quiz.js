/* ============================================================
   PIXEL QUEST — Quiz éclair
   Une question par leçon (deux pour css-1) pour vérifier que
   l'apprenant a compris, pas seulement fait passer les tests.
   ============================================================ */

const LESSON_QUIZ = {
  "html-1": [
    {
      q: "À quoi sert le `<head>` d'une page ?",
      options: [
        "À afficher le contenu visible de la page",
        "À contenir les informations invisibles : titre, encodage, styles",
        "À créer automatiquement le menu de navigation",
      ],
      answer: 1,
      why: "Le `head` prépare la page. Ce que les visiteurs voient se trouve dans le `body`.",
    },
  ],
  "html-2": [
    {
      q: "Quelle balise exprime une **insistance**, et pas seulement du gras visuel ?",
      options: ["`<b>`", "`<strong>`", "`<em>`"],
      answer: 2,
      why: "`<strong>` = importance, `<em>` = insistance. `<b>` ne porte aucun sens particulier.",
    },
  ],
  "html-3": [
    {
      q: "Une image purement décorative doit avoir…",
      options: ['`alt="image"`', '`alt=""`', "aucun attribut `alt`"],
      answer: 1,
      why: "`alt=\"\"` indique aux lecteurs d'écran d'ignorer l'image. Ce n'est pas un oubli, c'est un choix.",
    },
  ],
  "html-4": [
    {
      q: "Pour une suite d'étapes **dans l'ordre**, quelle liste utilises-tu ?",
      options: ["`<ul>`", "`<dl>`", "`<ol>`"],
      answer: 2,
      why: "`<ol>` = liste ordonnée. `<ul>` sert quand l'ordre n'a pas d'importance.",
    },
  ],
  "semantic-1": [
    {
      q: "Quelle balise contient le contenu principal et unique de la page ?",
      options: ["`<main>`", "`<section>`", "`<div>`"],
      answer: 0,
      why: "`<main>` délimite le contenu principal. Une page ne devrait avoir qu'un seul `main` visible.",
    },
  ],
  "semantic-2": [
    {
      q: "Comment relie-t-on correctement un `<label>` à son champ ?",
      options: [
        "Avec l'attribut `name` sur le label",
        "Avec `for` sur le label et `id` sur le champ",
        "En les plaçant simplement l'un sous l'autre",
      ],
      answer: 1,
      why: "`for` doit contenir exactement l'`id` du champ. Cliquer sur le label place alors le curseur dans le champ.",
    },
  ],
  "semantic-3": [
    {
      q: "À quoi sert `aria-label` ?",
      options: [
        "À donner un nom lisible à un élément qui n'a pas de texte visible",
        "À changer la couleur d'un bouton",
        "À créer un lien vers une autre page",
      ],
      answer: 0,
      why: "`aria-label` nomme l'élément pour les technologies d'assistance, sans ajouter de texte à l'écran.",
    },
  ],
  "semantic-4": [
    {
      q: "Quelle balise meta rend la page lisible sur mobile ?",
      options: ["`description`", "`charset`", "`viewport`"],
      answer: 2,
      why: "`<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">` adapte la largeur au téléphone.",
    },
  ],
  "css-1": [
    {
      q: "Où et comment branche-t-on `style.css` à `index.html` ?",
      options: [
        "Dans le `head` : `<link rel=\"stylesheet\" href=\"style.css\">`",
        "Dans le `body` : `<style href=\"style.css\">`",
        "Avec `<script src=\"style.css\">` en bas de page",
      ],
      answer: 0,
      why: "Le navigateur charge la feuille avant d'afficher la page. Le chemin est relatif au fichier HTML.",
    },
    {
      q: "Dans `h1 { color: lime; }`, que représente `h1` ?",
      options: ["Une propriété", "Un sélecteur", "Une valeur"],
      answer: 1,
      why: "`h1` cible les éléments, `color` est la propriété et `lime` la valeur.",
    },
  ],
  "css-2": [
    {
      q: "Quel interligne rend un paragraphe confortable à lire ?",
      options: ["`line-height: 0.8`", "`line-height: 1.6`", "`letter-spacing: 10px`"],
      answer: 1,
      why: "Entre 1.5 et 1.7, les lignes respirent sans se détacher. En dessous de 1.3, la lecture fatigue.",
    },
  ],
  "css-3": [
    {
      q: "Quelle est la différence entre `padding` et `margin` ?",
      options: [
        "`padding` est l'espace intérieur, `margin` l'espace extérieur",
        "`padding` est l'espace extérieur, `margin` l'espace intérieur",
        "Les deux font exactement la même chose",
      ],
      answer: 0,
      why: "Le padding pousse le contenu à l'intérieur de la boîte ; la margin éloigne la boîte de ses voisines.",
    },
  ],
  "css-4": [
    {
      q: "À quoi sert `@media (prefers-reduced-motion: reduce)` ?",
      options: [
        "À accélérer les animations pour tout le monde",
        "À changer les couleurs selon le thème",
        "À couper les animations si l'utilisateur les refuse",
      ],
      answer: 2,
      why: "Certaines personnes souffrent de troubles vestibulaires. Ce réglage respecte leur choix système.",
    },
  ],
  "layout-1": [
    {
      q: "En Flexbox, que contrôle `justify-content` ?",
      options: [
        "L'alignement sur l'axe secondaire",
        "La répartition sur l'axe principal",
        "La taille des éléments enfants",
      ],
      answer: 1,
      why: "L'axe principal dépend de `flex-direction` : horizontal par défaut, vertical en `column`.",
    },
  ],
  "layout-2": [
    {
      q: "Que fait `repeat(auto-fit, minmax(220px, 1fr))` ?",
      options: [
        "Crée autant de colonnes que possible, chacune faisant au moins 220px",
        "Crée toujours exactement trois colonnes",
        "Empêche la grille de passer à la ligne",
      ],
      answer: 0,
      why: "La grille s'adapte toute seule : les colonnes se replient quand la place manque, sans media query.",
    },
  ],
  "layout-3": [
    {
      q: "Pourquoi préférer `rem` à `px` pour les tailles de texte ?",
      options: [
        "Parce que `px` n'est pas valide en CSS moderne",
        "Parce que `rem` suit la taille de police choisie par l'utilisateur",
        "Parce que `rem` rend le site plus rapide",
      ],
      answer: 1,
      why: "`1rem` = la taille de police racine. Si l'utilisateur l'agrandit, toute la page s'adapte.",
    },
  ],
  "layout-4": [
    {
      q: "Un élément `position: absolute` se place par rapport à…",
      options: [
        "Son ancêtre positionné le plus proche",
        "Toujours le coin de la fenêtre",
        "Son voisin direct dans le HTML",
      ],
      answer: 0,
      why: "D'où le réflexe `position: relative` sur le parent : il devient le repère du badge absolu.",
    },
  ],
  "project-1": [
    {
      q: "Combien de `<h1>` doit-on trouver sur une page, en général ?",
      options: ["Un par section", "Autant que nécessaire", "Un seul"],
      answer: 2,
      why: "Un seul `h1` donne un titre clair au document. Les sections utilisent ensuite `h2`, puis `h3`.",
    },
  ],
  "project-2": [
    {
      q: "Pour une grille de cartes qui s'adapte seule, on combine Grid avec…",
      options: ["`auto-fit` et `minmax()`", "`position: absolute`", "`float: left`"],
      answer: 0,
      why: "`auto-fit` + `minmax()` crée des colonnes flexibles qui se replient quand l'écran rétrécit.",
    },
  ],
  "project-3": [
    {
      q: "Où déclare-t-on les variables CSS globales d'un thème ?",
      options: ["Dans chaque règle", "Dans `:root`", "Dans un fichier JavaScript"],
      answer: 1,
      why: "`:root` représente la racine du document ; les variables y sont héritées partout.",
    },
  ],
  "project-4": [
    {
      q: "À quoi sert un focus visible ?",
      options: [
        "À savoir où se trouve le clavier pour naviguer sans souris",
        "À décorer les boutons au repos",
        "À masquer le contour par défaut du navigateur",
      ],
      answer: 0,
      why: "Supprimer le focus sans le remplacer rend la navigation clavier impossible. On le style, on ne le cache pas.",
    },
  ],
  "project-5": [
    {
      q: "Avant de livrer une page, quel réflexe accessibilité adoptes-tu ?",
      options: [
        "Ajouter `!important` partout pour être sûr",
        "Supprimer les contours de focus",
        "Vérifier les `alt`, les labels et les contrastes",
      ],
      answer: 2,
      why: "Ces trois vérifications couvrent la majorité des blocages vécus par les utilisateurs.",
    },
  ],
};

(() => {
  if (typeof CURRICULUM === "undefined") return;
  CURRICULUM.forEach((chapter) =>
    chapter.lessons.forEach((lesson) => {
      if (LESSON_QUIZ[lesson.id]) lesson.quiz = LESSON_QUIZ[lesson.id];
    })
  );
})();
