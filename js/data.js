/* ============================================================
   PIXEL QUEST — Content data (part 1/2)
   Chapters 1 & 2 + shared game data
   ============================================================ */

const BADGES = [
  { id: "first-step", icon: "🌱", name: "Premier pas", desc: "Terminer sa première leçon", crystals: 25, test: (p) => Object.keys(p.completed || {}).length >= 1 },
  { id: "five-lessons", icon: "📚", name: "Sur une lancée", desc: "Terminer 5 leçons", crystals: 40, test: (p) => Object.keys(p.completed || {}).length >= 5 },
  { id: "chapter-one", icon: "🧱", name: "Fondations posées", desc: "Terminer le chapitre HTML", crystals: 60, test: (p) => CURRICULUM[0].lessons.every((l) => p.completed && p.completed[l.id]) },
  { id: "semantic", icon: "🏛️", name: "Architecte du sens", desc: "Terminer le chapitre sémantique", crystals: 60, test: (p) => CURRICULUM[1].lessons.every((l) => p.completed && p.completed[l.id]) },
  { id: "stylist", icon: "🎨", name: "Styliste", desc: "Terminer le chapitre CSS", crystals: 60, test: (p) => CURRICULUM[2].lessons.every((l) => p.completed && p.completed[l.id]) },
  { id: "layout", icon: "🧩", name: "Maître des layouts", desc: "Terminer le chapitre mise en page", crystals: 80, test: (p) => CURRICULUM[3].lessons.every((l) => p.completed && p.completed[l.id]) },
  { id: "graduate", icon: "🎓", name: "Diplômé Pixel Quest", desc: "Terminer toutes les leçons", crystals: 150, test: (p) => CURRICULUM.every((c) => c.lessons.every((l) => p.completed && p.completed[l.id])) },
  { id: "streak-3", icon: "🔥", name: "Série de 3", desc: "Apprendre 3 jours de suite", crystals: 35, test: (p) => (p.streak || 0) >= 3 },
  { id: "streak-7", icon: "☄️", name: "Semaine parfaite", desc: "Apprendre 7 jours de suite", crystals: 70, test: (p) => (p.streak || 0) >= 7 },
  { id: "xp-500", icon: "⚡", name: "Électrifié", desc: "Atteindre 500 XP", crystals: 50, test: (p) => (p.xp || 0) >= 500 },
  { id: "xp-1500", icon: "🚀", name: "En orbite", desc: "Atteindre 1 500 XP", crystals: 100, test: (p) => (p.xp || 0) >= 1500 },
  { id: "cards-20", icon: "🃏", name: "Mémoire de fer", desc: "Réviser 20 flashcards", crystals: 45, test: (p) => Object.values(p.cards || {}).reduce((n, c) => n + (c.reps || 0), 0) >= 20 },
  { id: "team-player", icon: "🤝", name: "Esprit d'équipe", desc: "Rejoindre ou créer une équipe", crystals: 40, test: (p) => !!p.teamId },
  { id: "boss", icon: "👑", name: "Boss final", desc: "Réussir le projet portfolio", crystals: 120, test: (p) => !!(p.completed && p.completed["project-4"]) },
];

const LAB_TEMPLATES = [
  {
    id: "profile",
    name: "Carte de profil",
    tag: "HTML + CSS",
    html: `<article class="profile-card">
  <div class="avatar">N</div>
  <h1>Nova Dev</h1>
  <p class="role">Apprentie front-end · Paris</p>
  <p>Je transforme des idées en interfaces accessibles et vivantes.</p>
  <div class="tags">
    <span>HTML</span><span>CSS</span><span>Flexbox</span>
  </div>
  <a class="btn" href="#">Me contacter</a>
</article>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #0b0913;
  font-family: system-ui, sans-serif;
  color: #f6f3ff;
}
.profile-card {
  width: 300px;
  padding: 30px;
  text-align: center;
  border-radius: 20px;
  background: #17131f;
  border: 1px solid #2c2540;
}
.avatar {
  width: 64px;
  height: 64px;
  margin: 0 auto 14px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, #c6ff4a, #54e6e0);
  color: #101a00;
  font-size: 24px;
  font-weight: 800;
}
h1 { font-size: 24px; margin: 0 0 4px; }
.role { color: #c6ff4a; font-size: 12px; margin: 0 0 14px; }
p { color: #a7a1bd; font-size: 13px; line-height: 1.6; }
.tags { display: flex; justify-content: center; gap: 6px; margin: 16px 0 20px; }
.tags span {
  padding: 4px 9px;
  border-radius: 99px;
  background: #221c36;
  font-size: 10px;
  color: #a7a1bd;
}
.btn {
  display: inline-block;
  padding: 10px 18px;
  border-radius: 9px;
  background: #c6ff4a;
  color: #101a00;
  font-weight: 700;
  font-size: 12px;
  text-decoration: none;
}`,
  },
  {
    id: "neon",
    name: "Bouton néon",
    tag: "Animation",
    html: `<button class="neon">Lancer la mission</button>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #07060d;
}
.neon {
  padding: 16px 30px;
  border: 1px solid #c6ff4a;
  border-radius: 10px;
  background: transparent;
  color: #c6ff4a;
  font-family: monospace;
  font-size: 14px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 0 18px rgba(198, 255, 74, 0.25), inset 0 0 18px rgba(198, 255, 74, 0.08);
  transition: 0.25s;
}
.neon:hover {
  background: #c6ff4a;
  color: #101a00;
  box-shadow: 0 0 40px rgba(198, 255, 74, 0.55);
  transform: translateY(-2px);
}`,
  },
  {
    id: "gallery",
    name: "Galerie Grid",
    tag: "CSS Grid",
    html: `<main class="gallery">
  <figure class="tile tall"><span>01</span></figure>
  <figure class="tile"><span>02</span></figure>
  <figure class="tile"><span>03</span></figure>
  <figure class="tile wide"><span>04</span></figure>
  <figure class="tile"><span>05</span></figure>
  <figure class="tile"><span>06</span></figure>
</main>`,
    css: `body {
  margin: 0;
  padding: 24px;
  background: #0b0913;
  font-family: monospace;
}
.gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 110px;
  gap: 10px;
}
.tile {
  margin: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(135deg, #221c36, #17131f);
  border: 1px solid #2c2540;
  color: #c6ff4a;
  font-size: 12px;
}
.tall { grid-row: span 2; }
.wide { grid-column: span 2; }`,
  },
  {
    id: "landing",
    name: "Mini landing",
    tag: "Layout",
    html: `<header class="nav">
  <strong>nova.</strong>
  <nav><a href="#">Projets</a><a href="#">À propos</a></nav>
</header>
<main class="hero">
  <p class="eyebrow">DÉVELOPPEUSE FRONT-END</p>
  <h1>Je construis des<br><em>interfaces vivantes.</em></h1>
  <p class="sub">HTML sémantique, CSS moderne, accessibilité par défaut.</p>
  <a class="cta" href="#">Voir mes projets →</a>
</main>`,
    css: `* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  padding: 22px;
  background: #0b0913;
  color: #f6f3ff;
  font-family: system-ui, sans-serif;
}
.nav { display: flex; align-items: center; justify-content: space-between; }
.nav strong { color: #c6ff4a; font-size: 18px; }
.nav nav { display: flex; gap: 16px; }
.nav a { color: #a7a1bd; font-size: 12px; text-decoration: none; }
.hero { padding: 64px 0 0; max-width: 520px; }
.eyebrow { color: #c6ff4a; font-size: 10px; letter-spacing: 0.18em; }
h1 { font-size: 44px; line-height: 1.02; letter-spacing: -0.04em; margin: 10px 0 16px; }
h1 em { color: #54e6e0; font-style: normal; }
.sub { color: #a7a1bd; font-size: 14px; line-height: 1.6; }
.cta {
  display: inline-block;
  margin-top: 14px;
  padding: 11px 18px;
  border-radius: 8px;
  background: #c6ff4a;
  color: #101a00;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}`,
  },
];

const SPRINTS = [
  {
    id: "sprint-center",
    title: "Centre parfait",
    tag: "Flexbox",
    time: 180,
    xp: 90,
    crystals: 25,
    brief: "Centre la carte horizontalement et verticalement dans la page, avec Flexbox.",
    hint: "Sur .stage : display: flex; justify-content: center; align-items: center; min-height: 100vh.",
    starterHtml: `<main class="stage">
  <article class="card">
    <h1>Au centre</h1>
    <p>Ni à gauche, ni en haut.</p>
  </article>
</main>`,
    starterCss: `body { margin: 0; font-family: system-ui, sans-serif; background: #0b0913; }
.stage {
  /* TODO : active flex et centre la carte */
}
.card {
  padding: 30px;
  border-radius: 16px;
  background: #17131f;
  color: #f6f3ff;
  text-align: center;
  border: 1px solid #2c2540;
}
h1 { margin: 0 0 6px; font-size: 24px; }
p { margin: 0; color: #a7a1bd; font-size: 13px; }`,
    solutionCss: `body { margin: 0; font-family: system-ui, sans-serif; background: #0b0913; }
.stage {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}
.card {
  padding: 30px;
  border-radius: 16px;
  background: #17131f;
  color: #f6f3ff;
  text-align: center;
  border: 1px solid #2c2540;
}
h1 { margin: 0 0 6px; font-size: 24px; }
p { margin: 0; color: #a7a1bd; font-size: 13px; }`,
    checks: [
      { type: "style", selector: ".stage", prop: "display", equals: "flex", label: "Le stage utilise display: flex" },
      { type: "style", selector: ".stage", prop: "justify-content", equals: "center", label: "La carte est centrée horizontalement" },
      { type: "style", selector: ".stage", prop: "align-items", equals: "center", label: "La carte est centrée verticalement" },
      { type: "custom", label: "Le stage occupe la hauteur de l'écran", fn: (doc) => { const el = doc.querySelector(".stage"); if (!el) return false; const win = doc.defaultView; return el.getBoundingClientRect().height >= (win?.innerHeight || 600) * 0.9; } },
    ],
  },
  {
    id: "sprint-card",
    title: "Carte accessible",
    tag: "Sémantique",
    time: 240,
    xp: 110,
    crystals: 30,
    brief: "Construis une carte de projet sémantique : article, image avec alt, titre h2, description et lien explicite.",
    hint: "Utilise <article>, <img alt=\"...\">, <h2>, <p> et <a href=\"...\">.",
    starterHtml: `<div class="card">
  <!-- TODO : structure sémantique + image + contenu -->
</div>`,
    starterCss: `.card {
  width: 280px;
  margin: 40px auto;
  padding: 16px;
  border-radius: 16px;
  background: #17131f;
  color: #f6f3ff;
  font-family: system-ui, sans-serif;
  border: 1px solid #2c2540;
}
img { width: 100%; border-radius: 10px; display: block; }
h2 { font-size: 20px; margin: 14px 0 6px; }
p { color: #a7a1bd; font-size: 13px; margin: 0 0 14px; }
a { color: #c6ff4a; font-size: 13px; }`,
    solutionHtml: `<article class="card">
  <img src="https://picsum.photos/seed/pixel/560/320" alt="Aperçu du projet Portfolio spatial" />
  <h2>Portfolio spatial</h2>
  <p>Une page personnelle responsive construite en HTML et CSS.</p>
  <a href="https://example.com">Voir le projet Portfolio spatial</a>
</article>`,
    checks: [
      { type: "exists", selector: "article", label: "La carte est un <article>" },
      { type: "exists", selector: "article img", label: "Une image est présente dans l'article" },
      { type: "attr", selector: "article img", name: "alt", truthy: true, label: "L'image possède un attribut alt rempli" },
      { type: "exists", selector: "article h2", label: "Le titre est un <h2>" },
      { type: "exists", selector: "article p", label: "Une description est présente" },
      { type: "text", selector: "article a", minLength: 8, label: "Le lien a un intitulé explicite" },
    ],
  },
  {
    id: "sprint-grid",
    title: "Grille 3 colonnes",
    tag: "CSS Grid",
    time: 240,
    xp: 100,
    crystals: 28,
    brief: "Transforme la liste en galerie de 3 colonnes égales, avec un espacement de 16px.",
    hint: ".grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }",
    starterHtml: `<section class="grid">
  <article class="tile">01</article>
  <article class="tile">02</article>
  <article class="tile">03</article>
  <article class="tile">04</article>
  <article class="tile">05</article>
  <article class="tile">06</article>
</section>`,
    starterCss: `body { margin: 0; padding: 24px; background: #0b0913; font-family: monospace; }
.grid {
  /* TODO : display grid + 3 colonnes + gap */
}
.tile {
  display: grid;
  place-items: center;
  min-height: 90px;
  border-radius: 12px;
  background: #221c36;
  border: 1px solid #2c2540;
  color: #c6ff4a;
}`,
    solutionCss: `body { margin: 0; padding: 24px; background: #0b0913; font-family: monospace; }
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.tile {
  display: grid;
  place-items: center;
  min-height: 90px;
  border-radius: 12px;
  background: #221c36;
  border: 1px solid #2c2540;
  color: #c6ff4a;
}`,
    checks: [
      { type: "style", selector: ".grid", prop: "display", equals: "grid", label: "La galerie utilise display: grid" },
      { type: "custom", label: "La grille a 3 colonnes", fn: (doc) => getComputedStyle(doc.querySelector(".grid")).gridTemplateColumns.split(" ").length === 3 },
      { type: "style", selector: ".grid", prop: "gap", equals: "16px", label: "L'espacement est de 16px" },
    ],
  },
  {
    id: "sprint-badge",
    title: "Badge en orbite",
    tag: "Position",
    time: 180,
    xp: 85,
    crystals: 22,
    brief: "Place le badge « NOUVEAU » en haut à droite de la carte, sans sortir de ses limites.",
    hint: ".card { position: relative; } .badge { position: absolute; top: 12px; right: 12px; }",
    starterHtml: `<article class="card">
  <span class="badge">NOUVEAU</span>
  <h1>Mission orbitale</h1>
  <p>Le badge doit flotter en haut à droite.</p>
</article>`,
    starterCss: `body { margin: 0; padding: 60px; background: #0b0913; font-family: system-ui, sans-serif; }
.card {
  width: 300px;
  margin: auto;
  padding: 26px;
  border-radius: 16px;
  background: #17131f;
  color: #f6f3ff;
  border: 1px solid #2c2540;
  /* TODO : position relative */
}
.badge {
  padding: 4px 8px;
  border-radius: 6px;
  background: #c6ff4a;
  color: #101a00;
  font-family: monospace;
  font-size: 9px;
  font-weight: 700;
  /* TODO : position absolute + top + right */
}
h1 { font-size: 22px; margin: 0 0 8px; }
p { color: #a7a1bd; font-size: 13px; margin: 0; }`,
    solutionCss: `body { margin: 0; padding: 60px; background: #0b0913; font-family: system-ui, sans-serif; }
.card {
  position: relative;
  width: 300px;
  margin: auto;
  padding: 26px;
  border-radius: 16px;
  background: #17131f;
  color: #f6f3ff;
  border: 1px solid #2c2540;
}
.badge {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 8px;
  border-radius: 6px;
  background: #c6ff4a;
  color: #101a00;
  font-family: monospace;
  font-size: 9px;
  font-weight: 700;
}
h1 { font-size: 22px; margin: 0 0 8px; }
p { color: #a7a1bd; font-size: 13px; margin: 0; }`,
    checks: [
      { type: "style", selector: ".card", prop: "position", equals: "relative", label: "La carte est positionnée en relative" },
      { type: "style", selector: ".badge", prop: "position", equals: "absolute", label: "Le badge est en position absolute" },
      { type: "style", selector: ".badge", prop: "top", contains: "px", label: "Le badge est décalé depuis le haut" },
      { type: "style", selector: ".badge", prop: "right", contains: "px", label: "Le badge est décalé depuis la droite" },
    ],
  },
];

const CURRICULUM = [
  {
    id: "html",
    number: "01",
    title: "HTML — Les fondations",
    subtitle: "Le squelette de toutes les pages web.",
    accent: "#c6ff4a",
    icon: "</>",
    topics: ["Balises", "Hiérarchie", "Liens", "Images", "Listes"],
    lessons: [
      {
        id: "html-1",
        title: "Anatomie d'une page HTML",
        duration: 8,
        xp: 40,
        level: "Débutant",
        summary: "Comprends le rôle du doctype, de head et de body, puis écris ta première vraie page.",
        objectives: ["Reconnaître la structure d'un document HTML", "Écrire un titre et un paragraphe", "Comprendre ce que le navigateur affiche"],
        content: [
          { p: "Une page web est un document **structuré**, pas une suite de texte mise en forme. Le navigateur lit ce document, comprend sa hiérarchie, puis l'affiche. Ton job : lui donner du sens." },
          { h: "Le squelette minimum" },
          { code: { lang: "html", code: `<!doctype html>\n<html lang="fr">\n  <head>\n    <meta charset="UTF-8" />\n    <title>Ma première page</title>\n  </head>\n  <body>\n    <h1>Bonjour le web</h1>\n    <p>Ceci est mon premier paragraphe.</p>\n  </body>\n</html>` } },
          { p: "Le `<!doctype html>` annonce un document HTML moderne. Le `head` contient les informations invisibles (titre d'onglet, encodage). Le `body` contient tout ce que les humains voient." },
          { tip: "Une balise s'ouvre et se ferme : `<h1>` puis `</h1>`. Certaines balises, comme `<img>` ou `<meta>`, n'ont pas de fermeture." },
          { h: "Les titres ont une hiérarchie" },
          { p: "`<h1>` est le titre principal. Il ne doit y en avoir qu'un par page. Ensuite viennent `<h2>`, `<h3>`… comme un sommaire de livre. On ne saute pas un niveau pour « faire plus petit » : on utilise le CSS pour la taille." },
        ],
        starterHtml: `<!-- Écris ta page dans <body> -->\n<body>\n  <!-- TODO : un <h1> et un <p> -->\n</body>`,
        starterCss: `body {\n  font-family: system-ui, sans-serif;\n  padding: 40px;\n  background: #0b0913;\n  color: #f6f3ff;\n}`,
        solutionHtml: `<h1>Bienvenue sur mon site</h1>\n<p>J'apprends le HTML et je construis ma première page.</p>`,
        solutionCss: `body {\n  font-family: system-ui, sans-serif;\n  padding: 40px;\n  background: #0b0913;\n  color: #f6f3ff;\n}\nh1 { color: #c6ff4a; }`,
        challenge: {
          prompt: "Dans l'aperçu, ajoute un titre principal contenant « Bienvenue » et un paragraphe qui parle de toi.",
          hint: "Utilise <h1>Bienvenue sur mon site</h1> puis <p>…</p>.",
          checks: [
            { type: "exists", selector: "h1", label: "Un titre <h1> est présent" },
            { type: "text", selector: "h1", contains: "bienvenue", label: "Le <h1> contient le mot « Bienvenue »" },
            { type: "exists", selector: "p", label: "Un paragraphe <p> est présent" },
            { type: "text", selector: "p", minLength: 12, label: "Le paragraphe contient une vraie phrase" },
          ],
        },
      },
      {
        id: "html-2",
        title: "Texte, emphases & hiérarchie",
        duration: 9,
        xp: 45,
        level: "Débutant",
        summary: "Structure un contenu long avec des titres, des paragraphes et les bonnes balises d'emphase.",
        objectives: ["Utiliser h1, h2, p ensemble", "Distinguer strong et em", "Éviter les <br> pour structurer"],
        content: [
          { p: "Un contenu lisible repose sur une hiérarchie. Un titre principal, des sections, des paragraphes. Le HTML possède des balises pour chaque niveau de sens." },
          { code: { lang: "html", code: `<h1>Mon carnet de bord</h1>\n<p>Bienvenue dans mon espace.</p>\n\n<h2>Cette semaine</h2>\n<p>J'ai appris <strong>les bases du HTML</strong> et\nje commence à comprendre <em>pourquoi</em> la sémantique compte.</p>` } },
          { p: "`<strong>` indique une importance forte. `<em>` indique une emphase, une insistance. Les deux sont lus différemment par les lecteurs d'écran. Ce ne sont pas des raccourcis pour « gras » et « italique » : pour ça, il y a le CSS." },
          { tip: "N'utilise pas `<br>` pour créer de l'espace entre deux blocs. Utilise plutôt des paragraphes séparés et `margin` en CSS." },
          { h: "Un titre = une idée" },
          { p: "Si tu as besoin de deux `<h1>`, c'est probablement que tu as deux pages ou deux sections. Dans ce cas, un `<h1>` et plusieurs `<h2>` sont plus justes." },
        ],
        starterHtml: `<h1>Mon carnet</h1>\n<p>Bienvenue.</p>\n<!-- TODO : ajoute un <h2>, un 2e <p>, un <strong> et un <em> -->`,
        starterCss: `body { font-family: system-ui, sans-serif; padding: 40px; background: #0b0913; color: #f6f3ff; line-height: 1.6; }\nh1 { color: #c6ff4a; }\nh2 { color: #54e6e0; margin-top: 28px; }\nstrong { color: #c6ff4a; }\nem { color: #ffd35c; }`,
        solutionHtml: `<h1>Mon carnet</h1>\n<p>Bienvenue dans mon espace.</p>\n<h2>Cette semaine</h2>\n<p>J'ai appris <strong>les bases du HTML</strong> et je comprends <em>pourquoi</em> la structure compte.</p>`,
        solutionCss: `body { font-family: system-ui, sans-serif; padding: 40px; background: #0b0913; color: #f6f3ff; line-height: 1.6; }\nh1 { color: #c6ff4a; }\nh2 { color: #54e6e0; margin-top: 28px; }\nstrong { color: #c6ff4a; }\nem { color: #ffd35c; }`,
        challenge: {
          prompt: "Ajoute un sous-titre <h2>, un deuxième paragraphe, puis mets un mot en <strong> et un autre en <em>.",
          hint: "Un <h2>Cette semaine</h2>, un <p>…</p>, et à l'intérieur <strong>important</strong> et <em>insister</em>.",
          checks: [
            { type: "exists", selector: "h1", label: "Un <h1> est présent" },
            { type: "exists", selector: "h2", label: "Un <h2> est présent" },
            { type: "count", selector: "p", min: 2, label: "Au moins deux paragraphes" },
            { type: "exists", selector: "strong", label: "Un mot est marqué avec <strong>" },
            { type: "exists", selector: "em", label: "Un mot est marqué avec <em>" },
          ],
        },
      },
      {
        id: "html-3",
        title: "Liens & images utiles",
        duration: 10,
        xp: 50,
        level: "Débutant",
        summary: "Connecte les pages entre elles et donne un sens aux images avec un alt pertinent.",
        objectives: ["Créer un lien avec href", "Insérer une image avec src", "Écrire un alt utile, pas décoratif"],
        content: [
          { p: "Le web est un réseau de liens. La balise `<a>` crée une navigation. Son attribut `href` indique la destination." },
          { code: { lang: "html", code: `<a href="https://developer.mozilla.org">Documentation MDN</a>\n\n<img\n  src="https://picsum.photos/seed/pixel/640/360"\n  alt="Un bureau en bois avec un ordinateur portable ouvert"\n/>` } },
          { p: "Un lien doit décrire sa destination. « Cliquez ici » ne dit rien à un lecteur d'écran qui parcourt la liste des liens. « Documentation MDN » est explicite." },
          { h: "Un alt, pas une décoration" },
          { p: "L'attribut `alt` décrit l'information portée par l'image. Si l'image est purement décorative, on met `alt=\"\"` (vide) pour que les lecteurs d'écran l'ignorent. Un alt comme « image » ou « photo » n'aide personne." },
          { tip: "Pour ouvrir un lien dans un nouvel onglet : `target=\"_blank\"`. Pense alors à ajouter `rel=\"noopener noreferrer\"` pour la sécurité." },
        ],
        starterHtml: `<h1>Mes ressources</h1>\n<p>Voici mes deux outils préférés.</p>\n<!-- TODO : ajoute un lien MDN et une image avec un alt utile -->`,
        starterCss: `body { font-family: system-ui, sans-serif; padding: 40px; background: #0b0913; color: #f6f3ff; line-height: 1.6; }\na { color: #c6ff4a; }\nimg { max-width: 100%; border-radius: 12px; margin-top: 18px; }`,
        solutionHtml: `<h1>Mes ressources</h1>\n<p>Voici mes deux outils préférés.</p>\n<a href="https://developer.mozilla.org">La documentation MDN</a>\n<img src="https://picsum.photos/seed/workspace/640/360" alt="Un bureau avec un ordinateur portable ouvert" />`,
        solutionCss: `body { font-family: system-ui, sans-serif; padding: 40px; background: #0b0913; color: #f6f3ff; line-height: 1.6; }\na { color: #c6ff4a; }\nimg { max-width: 100%; border-radius: 12px; margin-top: 18px; }`,
        challenge: {
          prompt: "Ajoute un lien vers MDN (https://developer.mozilla.org) et une image dont l'alt décrit vraiment son contenu.",
          hint: "Un <a href=\"https://developer.mozilla.org\">…</a> et un <img src=\"…\" alt=\"…\">.",
          checks: [
            { type: "exists", selector: "a", label: "Un lien <a> est présent" },
            { type: "attr", selector: "a", name: "href", contains: "http", label: "Le lien a une destination href" },
            { type: "text", selector: "a", minLength: 5, label: "Le lien a un intitulé explicite" },
            { type: "exists", selector: "img", label: "Une image est présente" },
            { type: "attr", selector: "img", name: "alt", minLength: 10, label: "L'alt décrit l'image (10 caractères min.)" },
          ],
        },
      },
      {
        id: "html-4",
        title: "Listes qui racontent",
        duration: 8,
        xp: 40,
        level: "Débutant",
        summary: "Utilise listes ordonnées et non ordonnées pour structurer des étapes ou des collections.",
        objectives: ["Créer une liste ul/li", "Créer une liste ol/li", "Choisir le bon type de liste"],
        content: [
          { p: "Une liste non ordonnée (`<ul>`) sert quand l'ordre n'importe pas : des compétences, des ingrédients. Une liste ordonnée (`<ol>`) sert quand l'ordre compte : des étapes, un classement." },
          { code: { lang: "html", code: `<h2>Mes compétences</h2>\n<ul>\n  <li>HTML sémantique</li>\n  <li>CSS moderne</li>\n  <li>Accessibilité</li>\n</ul>\n\n<h2>Mes étapes</h2>\n<ol>\n  <li>Apprendre les bases</li>\n  <li>Construire un projet</li>\n  <li>Le montrer au monde</li>\n</ol>` } },
          { p: "Chaque élément de liste est un `<li>`. Un `<li>` doit toujours être enfant direct d'un `<ul>` ou d'un `<ol>`. Pas de `<div>` intercalé sans raison." },
          { tip: "Les listes sont aussi un outil d'accessibilité : les lecteurs d'écran annoncent « liste de 3 éléments », ce qui aide à se repérer." },
        ],
        starterHtml: `<h2>Ma checklist</h2>\n<!-- TODO : une <ul> avec 3 <li> -->\n\n<h2>Mes étapes</h2>\n<!-- TODO : une <ol> avec 2 <li> -->`,
        starterCss: `body { font-family: system-ui, sans-serif; padding: 40px; background: #0b0913; color: #f6f3ff; line-height: 1.7; }\nh2 { color: #c6ff4a; font-size: 18px; margin-top: 28px; }\nli { color: #d7d2e8; }`,
        solutionHtml: `<h2>Ma checklist</h2>\n<ul>\n  <li>Comprendre les balises</li>\n  <li>Écrire du HTML sémantique</li>\n  <li>Styliser avec CSS</li>\n</ul>\n\n<h2>Mes étapes</h2>\n<ol>\n  <li>Terminer les fondations</li>\n  <li>Construire mon portfolio</li>\n</ol>`,
        solutionCss: `body { font-family: system-ui, sans-serif; padding: 40px; background: #0b0913; color: #f6f3ff; line-height: 1.7; }\nh2 { color: #c6ff4a; font-size: 18px; margin-top: 28px; }\nli { color: #d7d2e8; }`,
        challenge: {
          prompt: "Crée une liste non ordonnée de 3 éléments et une liste ordonnée de 2 éléments.",
          hint: "<ul><li>…</li><li>…</li><li>…</li></ul> puis <ol><li>…</li><li>…</li></ol>.",
          checks: [
            { type: "count", selector: "ul > li", min: 3, label: "La liste <ul> contient au moins 3 éléments" },
            { type: "count", selector: "ol > li", min: 2, label: "La liste <ol> contient au moins 2 éléments" },
            { type: "count", selector: "li", min: 5, label: "Il y a au moins 5 éléments de liste au total" },
          ],
        },
      },
    ],
  },
  {
    id: "semantic",
    number: "02",
    title: "Sémantique & accessibilité",
    subtitle: "Un site que tout le monde peut utiliser.",
    accent: "#54e6e0",
    icon: "A11Y",
    topics: ["Landmarks", "Formulaires", "Alt & labels", "Meta", "Validation"],
    lessons: [
      {
        id: "semantic-1",
        title: "Les balises qui ont du sens",
        duration: 10,
        xp: 50,
        level: "Débutant",
        summary: "Remplace les div par header, nav, main, section et footer pour structurer une page.",
        objectives: ["Identifier les landmarks", "Structurer une page avec header/main/footer", "Savoir quand un div reste utile"],
        content: [
          { p: "HTML propose des balises qui décrivent leur rôle : `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`. On les appelle des **landmarks**. Elles permettent aux lecteurs d'écran de naviguer de section en section." },
          { code: { lang: "html", code: `<header>\n  <nav aria-label="Navigation principale">\n    <a href="#projets">Projets</a>\n    <a href="#contact">Contact</a>\n  </nav>\n</header>\n\n<main>\n  <h1>Mon portfolio</h1>\n  <section id="projets">\n    <h2>Projets</h2>\n    <article>…</article>\n  </section>\n</main>\n\n<footer>© 2026 Nova</footer>` } },
          { p: "Un `<div>` n'a aucun sens sémantique : c'est une boîte neutre, utile pour le style ou le regroupement quand aucune balise ne convient. Si tu peux utiliser `<nav>` ou `<article>`, fais-le." },
          { tip: "Une page ne contient qu'un seul `<main>`. C'est le contenu principal, unique, de la page." },
          { h: "Article ou section ?" },
          { p: "Un `<article>` peut vivre seul (un billet, une carte produit). Une `<section>` regroupe un thème à l'intérieur d'une page. Dans le doute, une section avec un titre est un bon point de départ." },
        ],
        starterHtml: `<div class="page">\n  <div class="top">\n    <div class="menu">Accueil / Projets</div>\n  </div>\n  <div class="content">\n    <h1>Mon portfolio</h1>\n  </div>\n  <div class="bottom">© 2026</div>\n</div>`,
        starterCss: `body { font-family: system-ui, sans-serif; margin: 0; background: #0b0913; color: #f6f3ff; }\n.page { max-width: 640px; margin: auto; padding: 24px; }\n.top, .bottom { padding: 16px; background: #17131f; border-radius: 10px; }\n.menu { color: #c6ff4a; font-size: 13px; }\n.content { padding: 30px 0; }\nh1 { margin: 0; }`,
        solutionHtml: `<div class="page">\n  <header class="top">\n    <nav aria-label="Navigation principale" class="menu">Accueil / Projets</nav>\n  </header>\n  <main class="content">\n    <h1>Mon portfolio</h1>\n  </main>\n  <footer class="bottom">© 2026</footer>\n</div>`,
        solutionCss: `body { font-family: system-ui, sans-serif; margin: 0; background: #0b0913; color: #f6f3ff; }\n.page { max-width: 640px; margin: auto; padding: 24px; }\n.top, .bottom { padding: 16px; background: #17131f; border-radius: 10px; }\n.menu { color: #c6ff4a; font-size: 13px; }\n.content { padding: 30px 0; }\nh1 { margin: 0; }`,
        challenge: {
          prompt: "Remplace la structure par des balises sémantiques : header, nav, main et footer.",
          hint: "Le div .top devient <header>, .menu devient <nav>, .content devient <main>, .bottom devient <footer>.",
          checks: [
            { type: "exists", selector: "header", label: "Un <header> est présent" },
            { type: "exists", selector: "nav", label: "Un <nav> est présent" },
            { type: "exists", selector: "main", label: "Un <main> est présent" },
            { type: "exists", selector: "footer", label: "Un <footer> est présent" },
            { type: "exists", selector: "main h1", label: "Le titre principal est dans le <main>" },
          ],
        },
      },
      {
        id: "semantic-2",
        title: "Formulaires accessibles",
        duration: 11,
        xp: 55,
        level: "Intermédiaire",
        summary: "Associe chaque champ à un label, utilise les bons types et rends le formulaire utilisable au clavier.",
        objectives: ["Relier label et input avec for/id", "Choisir le bon type d'input", "Ajouter required et autocomplete"],
        content: [
          { p: "Un formulaire accessible commence par une règle simple : chaque champ a un label visible, associé par `for` et `id`." },
          { code: { lang: "html", code: `<form>\n  <label for="email">Adresse e-mail</label>\n  <input\n    id="email"\n    name="email"\n    type="email"\n    autocomplete="email"\n    required\n  />\n\n  <button type="submit">Recevoir la newsletter</button>\n</form>` } },
          { p: "Le `type` aide le navigateur mobile à afficher le bon clavier (email, tel, number). `required` bloque l'envoi si le champ est vide. `autocomplete` évite de tout retaper." },
          { tip: "Un placeholder n'est pas un label : il disparaît dès que l'on tape et il est mal lu par certaines technologies d'assistance. Garde toujours un vrai `<label>`." },
          { h: "Un bouton, pas un div" },
          { p: "Utilise `<button type=\"submit\">` pour envoyer. Un `<div onclick>` n'est pas focusable au clavier et n'a pas de rôle de bouton. Le HTML natif fait 80 % du travail." },
        ],
        starterHtml: `<form class="form">\n  <h1>Newsletter</h1>\n  <!-- TODO : label + input email + bouton submit -->\n</form>`,
        starterCss: `body { font-family: system-ui, sans-serif; margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0b0913; }\n.form { width: 320px; display: grid; gap: 10px; padding: 26px; background: #17131f; border: 1px solid #2c2540; border-radius: 16px; }\nh1 { color: #f6f3ff; font-size: 22px; margin: 0 0 8px; }\nlabel { color: #a7a1bd; font-size: 12px; }\ninput { padding: 11px; border-radius: 8px; border: 1px solid #2c2540; background: #0b0913; color: #fff; }\nbutton { padding: 11px; border: 0; border-radius: 8px; background: #c6ff4a; color: #101a00; font-weight: 700; }`,
        solutionHtml: `<form class="form">\n  <h1>Newsletter</h1>\n  <label for="email">Adresse e-mail</label>\n  <input id="email" name="email" type="email" autocomplete="email" required />\n  <button type="submit">Recevoir la newsletter</button>\n</form>`,
        solutionCss: `body { font-family: system-ui, sans-serif; margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0b0913; }\n.form { width: 320px; display: grid; gap: 10px; padding: 26px; background: #17131f; border: 1px solid #2c2540; border-radius: 16px; }\nh1 { color: #f6f3ff; font-size: 22px; margin: 0 0 8px; }\nlabel { color: #a7a1bd; font-size: 12px; }\ninput { padding: 11px; border-radius: 8px; border: 1px solid #2c2540; background: #0b0913; color: #fff; }\nbutton { padding: 11px; border: 0; border-radius: 8px; background: #c6ff4a; color: #101a00; font-weight: 700; }`,
        challenge: {
          prompt: "Crée un champ e-mail avec un label associé, le bon type, required, et un bouton de soumission.",
          hint: "<label for=\"email\">E-mail</label><input id=\"email\" type=\"email\" required><button type=\"submit\">…</button>",
          checks: [
            { type: "exists", selector: "label", label: "Un <label> est présent" },
            { type: "exists", selector: "input", label: "Un <input> est présent" },
            { type: "custom", label: "Le label est relié à l'input (for = id)", fn: (doc) => { const l = doc.querySelector("label"); const i = doc.querySelector("input"); return !!l && !!i && l.getAttribute("for") && l.getAttribute("for") === i.id; } },
            { type: "attr", selector: "input", name: "type", equals: "email", label: "L'input utilise type=\"email\"" },
            { type: "attr", selector: "input", name: "required", truthy: true, label: "Le champ est obligatoire (required)" },
            { type: "attr", selector: "button", name: "type", equals: "submit", label: "Le bouton est de type submit" },
          ],
        },
      },
      {
        id: "semantic-3",
        title: "Accessibilité concrète",
        duration: 10,
        xp: 50,
        level: "Intermédiaire",
        summary: "Ajoute les attributs qui changent vraiment l'expérience : alt, aria-label, focus visible.",
        objectives: ["Écrire des alt utiles", "Nommer les navigations", "Comprendre aria-label"],
        content: [
          { p: "L'accessibilité n'est pas une couche supplémentaire : c'est la qualité de ton HTML. Trois réflexes couvrent déjà beaucoup de cas." },
          { list: ["**Alt** : décris l'information de l'image, pas sa présence.", "**Nom accessible** : un bouton doit avoir un texte ou un `aria-label`.", "**Focus** : ne supprime jamais l'outline sans le remplacer par un style visible."] },
          { code: { lang: "html", code: `<nav aria-label="Réseaux sociaux">\n  <a href="https://github.com">\n    <span aria-hidden="true">↗</span>\n    GitHub\n  </a>\n</nav>\n\n<button aria-label="Fermer la fenêtre">\n  <span aria-hidden="true">×</span>\n</button>` } },
          { p: "`aria-label` donne un nom accessible quand le contenu visible ne suffit pas. Il ne remplace pas un texte visible pour tout le monde : il complète." },
          { tip: "Test rapide : navigue dans ta page uniquement avec Tab. Si tu ne vois pas où tu es, tes utilisateurs non plus." },
        ],
        starterHtml: `<header>\n  <nav>\n    <a href="#">Accueil</a>\n    <a href="#">Projets</a>\n  </nav>\n</header>\n<main>\n  <img src="https://picsum.photos/seed/a11y/640/300" alt="" />\n  <button>×</button>\n</main>`,
        starterCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 30px; background: #0b0913; color: #f6f3ff; }\nnav { display: flex; gap: 16px; margin-bottom: 24px; }\na { color: #c6ff4a; }\nimg { max-width: 100%; border-radius: 12px; }\nbutton { margin-top: 16px; padding: 8px 12px; border: 1px solid #2c2540; border-radius: 8px; background: #17131f; color: #fff; }`,
        solutionHtml: `<header>\n  <nav aria-label="Navigation principale">\n    <a href="#">Accueil</a>\n    <a href="#">Projets</a>\n  </nav>\n</header>\n<main>\n  <img src="https://picsum.photos/seed/a11y/640/300" alt="Un bureau minimaliste avec un ordinateur portable" />\n  <button aria-label="Fermer la fenêtre">×</button>\n</main>`,
        solutionCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 30px; background: #0b0913; color: #f6f3ff; }\nnav { display: flex; gap: 16px; margin-bottom: 24px; }\na { color: #c6ff4a; }\nimg { max-width: 100%; border-radius: 12px; }\nbutton { margin-top: 16px; padding: 8px 12px; border: 1px solid #2c2540; border-radius: 8px; background: #17131f; color: #fff; }`,
        challenge: {
          prompt: "Rends cette page accessible : nomme la navigation, écris un alt utile et donne un nom au bouton.",
          hint: "nav aria-label=\"…\", img alt=\"…\", button aria-label=\"…\".",
          checks: [
            { type: "attr", selector: "nav", name: "aria-label", truthy: true, label: "La navigation possède un aria-label" },
            { type: "attr", selector: "img", name: "alt", minLength: 10, label: "L'image a un alt descriptif" },
            { type: "custom", label: "Le bouton a un nom accessible", fn: (doc) => { const b = doc.querySelector("button"); return !!b && ((b.getAttribute("aria-label") || "").trim().length > 2 || b.textContent.trim().length > 2); } },
          ],
        },
      },
      {
        id: "semantic-4",
        title: "Meta, titre & validation",
        duration: 8,
        xp: 45,
        level: "Débutant",
        summary: "Configure les métadonnées qui rendent ta page lisible sur mobile et dans les moteurs de recherche.",
        objectives: ["Écrire un title unique", "Ajouter meta description", "Configurer le viewport"],
        content: [
          { p: "Le `<title>` est le premier texte que voient les utilisateurs dans un onglet ou un résultat de recherche. Il doit être unique et descriptif." },
          { code: { lang: "html", code: `<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <meta\n    name="description"\n    content="Portfolio de Nova, développeuse front-end spécialisée en HTML sémantique et CSS moderne."\n  />\n  <title>Nova — Portfolio front-end</title>\n</head>` } },
          { p: "La meta description n'est pas un facteur de classement direct, mais elle influence le taux de clic. Écris-la comme une phrase utile, pas comme une liste de mots-clés." },
          { tip: "Sur mobile, le viewport est indispensable. Sans lui, le navigateur simule un écran de 980px et ton design responsive paraît minuscule." },
          { h: "Valider, pas deviner" },
          { p: "Le validateur du W3C repère les balises mal fermées, les attributs dupliqués et les imbrications invalides. Prends l'habitude de le lancer avant de livrer." },
        ],
        starterHtml: `<head>\n  <meta charset="UTF-8" />\n  <!-- TODO : viewport, description, title -->\n</head>\n<body>\n  <h1>Mon portfolio</h1>\n</body>`,
        starterCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 40px; background: #0b0913; color: #f6f3ff; }\nh1 { color: #c6ff4a; }`,
        solutionHtml: `<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <meta name="description" content="Portfolio de Nova, développeuse front-end." />\n  <title>Nova — Portfolio front-end</title>\n</head>\n<body>\n  <h1>Mon portfolio</h1>\n</body>`,
        solutionCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 40px; background: #0b0913; color: #f6f3ff; }\nh1 { color: #c6ff4a; }`,
        challenge: {
          prompt: "Ajoute un viewport, une meta description et un title descriptif.",
          hint: "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">, <meta name=\"description\" content=\"…\">, <title>…</title>.",
          checks: [
            { type: "custom", label: "Un <title> descriptif est présent", fn: (doc) => (doc.title || "").trim().length >= 8 },
            { type: "exists", selector: "meta[name='viewport']", label: "La meta viewport est présente" },
            { type: "attr", selector: "meta[name='viewport']", name: "content", contains: "width=device-width", label: "Le viewport est configuré pour mobile" },
            { type: "exists", selector: "meta[name='description']", label: "La meta description est présente" },
            { type: "attr", selector: "meta[name='description']", name: "content", minLength: 30, label: "La description fait au moins 30 caractères" },
          ],
        },
      },
    ],
  },
];
