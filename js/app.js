/* ============================================================
   PIXEL QUEST — App boot, shell, dashboard, path, search
   ============================================================ */

const App = {
  state: {
    route: { path: "dashboard", sub: "", query: {} },
    attempts: 0,
    usedSolution: false,
    activeTab: "html",
    labTab: "html",
    labHtml: "",
    labCss: "",
    labLoaded: false,
    flash: null,
    lbScope: "weekly",
    pendingTeam: null,
    lessonDirty: false,
  },
};

window.App = App;

const H = (s) => PQ.escapeHtml(s);
const N = (n) => PQ.formatNumber(n);

/* ---------- Content helpers ---------- */
App.flatLessons = () => CURRICULUM.flatMap((chapter) => chapter.lessons.map((lesson) => ({ ...lesson, chapter })));
App.findLesson = (id) => App.flatLessons().find((l) => l.id === id);
App.chapterOf = (id) => CURRICULUM.find((c) => c.lessons.some((l) => l.id === id));
App.lessonIndex = (id) => App.flatLessons().findIndex((l) => l.id === id);
App.nextLesson = (id) => {
  const all = App.flatLessons();
  const i = all.findIndex((l) => l.id === id);
  return i >= 0 && i < all.length - 1 ? all[i + 1] : null;
};
App.prevLesson = (id) => {
  const all = App.flatLessons();
  const i = all.findIndex((l) => l.id === id);
  return i > 0 ? all[i - 1] : null;
};
App.dueCards = (p) => {
  const today = PQ.dayKey();
  return FLASHCARDS.filter((card) => {
    const state = p.cards?.[card.id];
    return !state || !state.due || state.due <= today;
  });
};
App.pct = (value, total) => (total ? Math.round((value / total) * 100) : 0);

App.renderInline = (text = "") => {
  let s = H(text);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return s;
};

App.renderContent = (blocks = []) =>
  blocks
    .map((block) => {
      if (block.h) return `<h3>${H(block.h)}</h3>`;
      if (block.p) return `<p>${App.renderInline(block.p)}</p>`;
      if (block.tip)
        return `<div class="tip-card-app"><span aria-hidden="true">💡</span><div><strong>Astuce.</strong> ${App.renderInline(block.tip)}</div></div>`;
      if (block.list)
        return `<ul>${block.list.map((item) => `<li>${App.renderInline(item)}</li>`).join("")}</ul>`;
      if (block.code)
        return `<div class="code-card"><div class="code-card-head"><span>${H(block.code.lang || "code")}</span><span>exemple</span></div><pre><code>${H(block.code.code)}</code></pre></div>`;
      return "";
    })
    .join("");

/* ---------- Preview & test engine ---------- */
App.buildDoc = (html, css) => {
  const style = `<style>${css || ""}</style>`;
  const source = String(html || "");
  if (/<html[\s>]/i.test(source)) {
    if (/<\/head>/i.test(source)) return source.replace(/<\/head>/i, `${style}</head>`);
    return source.replace(/<html[^>]*>/i, (m) => `${m}<head>${style}</head>`);
  }
  if (/<head[\s>]/i.test(source)) {
    if (/<\/head>/i.test(source)) return `<!doctype html><html lang="fr">${source.replace(/<\/head>/i, `${style}</head>`)}</html>`;
    return `<!doctype html><html lang="fr"><head>${style}</head>${source}</html>`;
  }
  if (/<body[\s>]/i.test(source)) {
    return `<!doctype html><html lang="fr"><head><meta charset="UTF-8">${style}</head>${source}</html>`;
  }
  return `<!doctype html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">${style}</head><body>${source}</body></html>`;
};

App.evalCheck = (check, doc, css) => {
  const result = { label: check.label, pass: false };
  try {
    if (check.type === "exists") {
      result.pass = !!doc.querySelector(check.selector);
    } else if (check.type === "text") {
      const el = doc.querySelector(check.selector);
      if (el) {
        const text = PQ.normalize(el.textContent || "");
        if (check.equals !== undefined) result.pass = text === PQ.normalize(check.equals);
        else if (check.contains !== undefined) result.pass = text.includes(PQ.normalize(check.contains));
        else if (check.minLength !== undefined) result.pass = text.length >= check.minLength;
        else result.pass = text.length > 0;
      }
    } else if (check.type === "attr") {
      const el = doc.querySelector(check.selector);
      if (el) {
        if (check.truthy) {
          const booleanAttrs = ["required", "disabled", "checked", "selected", "multiple", "readonly", "autofocus", "novalidate", "open", "hidden"];
          const value = el.getAttribute(check.name);
          result.pass = el.hasAttribute(check.name) && (booleanAttrs.includes(check.name.toLowerCase()) || String(value).trim().length > 0);
        } else if (check.equals !== undefined) result.pass = el.getAttribute(check.name) === check.equals;
        else if (check.contains !== undefined) result.pass = String(el.getAttribute(check.name) || "").includes(check.contains);
        else if (check.minLength !== undefined) result.pass = String(el.getAttribute(check.name) || "").trim().length >= check.minLength;
        else result.pass = el.hasAttribute(check.name);
      }
    } else if (check.type === "count") {
      const count = doc.querySelectorAll(check.selector).length;
      if (check.min !== undefined && count < check.min) result.pass = false;
      else if (check.max !== undefined && count > check.max) result.pass = false;
      else if (check.equals !== undefined) result.pass = count === check.equals;
      else result.pass = count > 0;
    } else if (check.type === "style") {
      const el = doc.querySelector(check.selector);
      if (el) {
        const computed = getComputedStyle(el);
        let value = computed.getPropertyValue(check.prop);
        if (!value && check.prop in computed) value = computed[check.prop];
        value = String(value || "").trim();
        if (check.equals !== undefined) result.pass = value === check.equals;
        else if (check.contains !== undefined) result.pass = value.toLowerCase().includes(String(check.contains).toLowerCase());
        else if (check.oneOf !== undefined) result.pass = check.oneOf.includes(value);
        else if (check.notEquals !== undefined) result.pass = value !== check.notEquals;
        else result.pass = value.length > 0;
      }
    } else if (check.type === "css") {
      result.pass = (check.contains || []).every((token) => String(css || "").includes(token));
    } else if (check.type === "custom") {
      result.pass = !!check.fn(doc, css);
    }
  } catch {
    result.pass = false;
  }
  return result;
};

App.evaluateChecks = (html, css, checks) =>
  new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("title", "Vérification du code");
    frame.style.cssText = "position:fixed;left:-9999px;top:0;width:900px;height:700px;border:0;visibility:hidden";
    document.body.appendChild(frame);
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      let results = checks.map((check) => ({ label: check.label, pass: false }));
      try {
        results = checks.map((check) => App.evalCheck(check, frame.contentDocument, css));
      } catch {
        /* keep failures */
      }
      frame.remove();
      resolve(results);
    };
    frame.onload = () => setTimeout(finish, 80);
    frame.srcdoc = App.buildDoc(html, css);
    setTimeout(finish, 2000);
  });

App.renderChecks = (container, checks, results = null) => {
  if (!container) return;
  container.innerHTML = checks
    .map((check, i) => {
      const res = results?.[i];
      const cls = res ? (res.pass ? "pass" : "fail") : "pending";
      const ico = res ? (res.pass ? "✓" : "✕") : i + 1;
      return `<div class="check-item ${cls}"><span class="check-ico">${ico}</span><span>${H(check.label)}</span></div>`;
    })
    .join("");
};

/* ---------- Shell ---------- */
App.updateShell = () => {
  const user = PQ.currentUser();
  const p = PQ.currentProgress();
  const lvl = PQ.levelInfo(p.xp);
  const done = Object.keys(p.completed || {}).length;
  const total = App.flatLessons().length;
  const due = App.dueCards(p).length;
  const sprintsDone = Object.keys(p.sprints || {}).filter((id) => p.sprints[id]?.passed).length;

  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  set("sideName", user.name);
  set("sideLevel", `Niv. ${lvl.level} · ${lvl.title}`);
  set("sideLevelBadge", `NIV. ${lvl.level}`);
  set("sideXpLabel", `${N(p.xp)} / ${N(lvl.totalNext)} XP`);
  set("topCrystals", N(p.crystals));
  set("topXp", N(p.xp));
  set("navProgress", `${done}/${total}`);
  set("navCards", String(due));
  set("navSprints", String(Math.max(0, SPRINTS.length - sprintsDone)));
  set("sideStreak", String(p.streak || 0));
  set("sideStreakS", (p.streak || 0) > 1 ? "s" : "");
  set("sideStreakBest", `🔥 ${p.streak || 0}`);

  const bar = document.getElementById("sideXpBar");
  if (bar) bar.style.width = `${lvl.pct}%`;

  const sideAvatar = document.getElementById("sideAvatar");
  if (sideAvatar) {
    sideAvatar.textContent = PQ.initials(user.name);
    sideAvatar.style.background = PQ.avatarFor(user);
  }
  const topAvatar = document.getElementById("topAvatar");
  if (topAvatar) {
    topAvatar.textContent = PQ.initials(user.name);
    topAvatar.style.background = PQ.avatarFor(user);
    topAvatar.style.setProperty("--av", PQ.avatarFor(user));
  }
  const banner = document.getElementById("guestBanner");
  if (banner) banner.hidden = !user.guest;
  const coachNav = document.getElementById("coachNav");
  if (coachNav) coachNav.hidden = !PQ.cloud?.isCoach?.();
  const footerYear = document.getElementById("footerYear");
  if (footerYear) footerYear.textContent = new Date().getFullYear();
};

App.setActiveNav = (path) => {
  const key = path === "lecon" ? "parcours" : path;
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.classList.toggle("active", el.dataset.nav === key);
  });
};

App.setCrumb = (path) => {
  const labels = {
    dashboard: "Tableau de bord",
    parcours: "Parcours",
    lecon: "Leçon",
    lab: "Code Lab",
    arene: "Arène",
    flashcards: "Flashcards",
    equipe: "Équipe",
    classement: "Classement",
    coach: "Espace coach",
    profil: "Profil",
  };
  const crumb = document.getElementById("crumbPage");
  if (crumb) crumb.textContent = labels[path] || "Académie";
  document.title = `${labels[path] || "Académie"} — Pixel Quest`;
};

/* ---------- Router ---------- */
App.render = () => {
  const route = PQ.parseRoute();
  App.state.route = route;
  App.setActiveNav(route.path);
  App.setCrumb(route.path);
  App.updateShell();
  const view = document.getElementById("view");
  if (!view) return;
  view.innerHTML = "";
  try {
    if (route.path === "lecon") App.renderLesson(route.sub, view);
    else if (route.path === "parcours") App.renderPath(view);
    else if (route.path === "lab") App.renderLab(view);
    else if (route.path === "arene") App.renderArena(view);
    else if (route.path === "flashcards") App.renderFlashcards(view);
    else if (route.path === "equipe") App.renderTeam(view);
    else if (route.path === "classement") App.renderLeaderboard(view);
    else if (route.path === "coach") App.renderCoach(view);
    else if (route.path === "profil") App.renderProfile(view);
    else App.renderDashboard(view);
  } catch (err) {
    view.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠</span><h3>Un petit bug dans la matrice</h3><p>${H(
      err.message
    )}</p><a class="btn btn-primary" href="#/dashboard" data-link>Retour au tableau de bord</a></div>`;
    console.error(err);
  }
  window.scrollTo(0, 0);
};

/* ---------- Dashboard ---------- */
App.renderDashboard = (view) => {
  const p = PQ.currentProgress();
  const lvl = PQ.levelInfo(p.xp);
  const all = App.flatLessons();
  const doneCount = all.filter((l) => p.completed?.[l.id]).length;
  const next = all.find((l) => !p.completed?.[l.id]) || all[all.length - 1];
  const chapter = next?.chapter;
  const tasks = PQ.dailyTasks(p);
  const allTasksDone = tasks.every((t) => t.done);
  const due = App.dueCards(p).length;
  const badges = BADGES.map((b) => ({ ...b, unlocked: p.badges?.includes(b.id) })).filter((b) => b.unlocked).slice(0, 4);
  const lb = PQ.leaderboard("weekly").slice(0, 3);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
  const firstName = PQ.currentUser().name.split(" ")[0];
  const chapterRows = CURRICULUM.map((ch) => {
    const done = ch.lessons.filter((l) => p.completed?.[l.id]).length;
    return `<div class="chapter-mini">
      <div class="chapter-mini-row"><span class="chapter-dot" style="--accent:${ch.accent}"></span><b>${H(ch.title)}</b><span>${done}/${ch.lessons.length}</span></div>
      <div class="progress thin"><i style="width:${App.pct(done, ch.lessons.length)}%"></i></div>
    </div>`;
  }).join("");

  view.innerHTML = `
    <section class="dash-hero">
      <div class="dash-hero-copy">
        <p class="eyebrow">SAISON 01 · LES FONDATIONS DU WEB</p>
        <h1>${greeting}, ${H(firstName)}.</h1>
        <p>${doneCount === 0
          ? "Ta première mission t'attend. Quinze minutes suffisent pour poser la première brique de ton portfolio."
          : doneCount >= all.length
          ? "Tu as terminé le parcours. Il te reste le Lab, l'Arène et les flashcards pour affiner ta maîtrise."
          : `Tu as déjà validé ${doneCount} leçon${doneCount > 1 ? "s" : ""}. Continue : chaque défi te rapproche d'un vrai portfolio.`}</p>
        <div class="dash-hero-actions">
          <a class="btn btn-primary" href="#/lecon/${next.id}">${doneCount === 0 ? "Commencer la première leçon" : "Reprendre le parcours"} <span>→</span></a>
          <a class="btn btn-ghost" href="#/arene">Défi éclair <span>⚡</span></a>
        </div>
      </div>
      <div class="level-orb" title="Niveau ${lvl.level} — ${lvl.title}">
        <svg viewBox="0 0 42 42" aria-hidden="true">
          <circle class="track" cx="21" cy="21" r="17.5"></circle>
          <circle class="meter" id="orbMeter" cx="21" cy="21" r="17.5"></circle>
        </svg>
        <div class="level-orb-inner">
          <small>NIVEAU</small>
          <b>${lvl.level}</b>
          <span>${H(lvl.title)}</span>
        </div>
      </div>
    </section>

    <section class="dash-stats">
      <div class="dash-stat"><span class="dash-stat-icon" style="background:var(--lime-soft);color:var(--lime)">⚡</span><div><b>${N(p.xp)}</b><small>XP totale</small></div></div>
      <div class="dash-stat"><span class="dash-stat-icon" style="background:var(--violet-soft);color:var(--violet)">💎</span><div><b>${N(p.crystals)}</b><small>Cristaux</small></div></div>
      <div class="dash-stat"><span class="dash-stat-icon" style="background:var(--green-soft);color:var(--green)">✓</span><div><b>${doneCount}<span style="font-size:11px;color:var(--muted-2)"> / ${all.length}</span></b><small>Leçons validées</small></div></div>
      <div class="dash-stat"><span class="dash-stat-icon" style="background:var(--yellow-soft);color:var(--yellow)">🔥</span><div><b>${p.streak || 0}</b><small>Jour${(p.streak || 0) > 1 ? "s" : ""} de série</small></div></div>
    </section>

    <div class="dash-grid">
      <div class="dash-col">
        <section class="continue-lesson">
          <div>
            <span class="chip chip-${chapter?.id === "html" ? "lime" : chapter?.id === "semantic" ? "cyan" : chapter?.id === "css" ? "violet" : chapter?.id === "layout" ? "pink" : "yellow"}">${H(chapter?.title || "Parcours")}</span>
            <h3>${H(next.title)}</h3>
            <p>${H(next.summary)}</p>
            <div class="continue-meta">
              <span>⏱ ${next.duration} min</span>
              <span>⚡ +${next.xp} XP</span>
              <span>◈ ${H(next.level)}</span>
            </div>
          </div>
          <a class="continue-cta" href="#/lecon/${next.id}" aria-label="Ouvrir la leçon ${H(next.title)}">→</a>
        </section>

        <section class="panel-card">
          <div class="panel-card-head"><h2>Progression du parcours</h2><a class="chip chip-lime" href="#/parcours">Voir tout</a></div>
          <div class="chapter-mini-list">${chapterRows}</div>
        </section>

        <section class="panel-card">
          <div class="panel-card-head"><h2>Badges</h2><span class="chip">${p.badges?.length || 0}/${BADGES.length}</span></div>
          <div class="badge-strip">
            ${badges.length ? badges.map((b) => `<span class="badge-chip"><i>${b.icon}</i>${H(b.name)}</span>`).join("") : `<span class="empty-mini">Ton premier badge t'attend après la première leçon.</span>`}
            ${p.badges?.length > 4 ? `<a class="badge-chip" href="#/profil"><i>+</i>${p.badges.length - 4} autres</a>` : ""}
          </div>
        </section>
      </div>

      <div class="dash-col">
        <section class="panel-card">
          <div class="panel-card-head"><h2>Mission du jour</h2><span class="chip chip-yellow">+60 💎</span></div>
          <div class="daily-list">
            ${tasks.map((t) => `<div class="daily-row ${t.done ? "done" : ""}"><span class="daily-check">${t.done ? "✓" : "◌"}</span>${H(t.label)}<span class="daily-value">${t.id === "xp" ? `${N(t.value)}/${t.target}` : `${t.value}/${t.target}`}</span></div>`).join("")}
          </div>
          <div class="daily-reward">
            <span>Récompense : <b>60 cristaux + 30 XP</b></span>
            <button class="btn btn-sm ${allTasksDone && !p.daily.claimed ? "btn-primary" : "btn-ghost"}" id="claimDaily" ${!allTasksDone || p.daily.claimed ? "disabled" : ""}>${p.daily.claimed ? "Réclamée ✓" : "Réclamer"}</button>
          </div>
        </section>

        <section class="panel-card">
          <div class="panel-card-head"><h2>Flashcards</h2><span class="chip chip-cyan">${due} à réviser</span></div>
          <p style="font-size:11.5px;color:var(--muted);line-height:1.6;margin-bottom:12px">La répétition espacée ancre ce que tu apprends. ${due ? `${due} carte${due > 1 ? "s" : ""} t'attend${due > 1 ? "ent" : ""} aujourd'hui.` : "Tout est à jour. Reviens demain !"}</p>
          <a class="btn btn-ghost btn-block" href="#/flashcards">${due ? "Réviser maintenant" : "Ouvrir les flashcards"} <span>→</span></a>
        </section>

        <section class="panel-card">
          <div class="panel-card-head"><h2>Classement de la semaine</h2><a class="chip" href="#/classement">Tout voir</a></div>
          <div class="mini-lb">
            ${lb.length
              ? lb.map((row) => `<div class="mini-lb-row ${row.isCurrent ? "is-you" : ""}"><span class="mini-lb-rank">${row.rank}</span><span class="avatar" style="--av:${PQ.avatarFor(row.user)}">${H(PQ.initials(row.user.name))}</span><span class="mini-lb-name">${H(row.user.name)}${row.isCurrent ? " (toi)" : ""}</span><span class="mini-lb-xp">${N(row.weeklyXp)} XP</span></div>`).join("")
              : `<div class="empty-mini">Aucun autre joueur sur ce navigateur. Invite un ami pour lancer le classement.</div>`}
          </div>
        </section>
      </div>
    </div>`;

  const meter = document.getElementById("orbMeter");
  if (meter) {
    const circumference = 2 * Math.PI * 17.5;
    meter.style.strokeDasharray = String(circumference);
    meter.style.strokeDashoffset = String(circumference * (1 - lvl.pct / 100));
  }
  document.getElementById("claimDaily")?.addEventListener("click", () => {
    const res = PQ.claimDaily();
    if (res.ok) {
      PQ.confetti(90);
      PQ.sound("level");
      PQ.toast("+30 XP · +60 cristaux. Mission du jour accomplie !", "success", "Récompense réclamée");
      App.updateShell();
      App.renderDashboard(view);
    } else if (res.already) PQ.toast("Tu as déjà réclamé la récompense aujourd'hui.", "info");
    else PQ.toast("Termine les trois objectifs pour réclamer la récompense.", "info");
  });
};

/* ---------- Path ---------- */
App.renderPath = (view) => {
  const p = PQ.currentProgress();
  const all = App.flatLessons();
  const doneCount = all.filter((l) => p.completed?.[l.id]).length;
  const current = all.find((l) => !p.completed?.[l.id]);
  const totalXp = all.reduce((n, l) => n + l.xp, 0);
  const earnedXp = all.filter((l) => p.completed?.[l.id]).reduce((n, l) => n + l.xp, 0);

  const blocks = CURRICULUM.map((chapter) => {
    const done = chapter.lessons.filter((l) => p.completed?.[l.id]).length;
    const chapterXp = chapter.lessons.reduce((n, l) => n + l.xp, 0);
    const rows = chapter.lessons
      .map((lesson) => {
        const isDone = !!p.completed?.[lesson.id];
        const isCurrent = current?.id === lesson.id;
        return `<div class="lesson-row ${isDone ? "done" : ""} ${isCurrent ? "current" : ""}" data-lesson="${lesson.id}" role="link" tabindex="0" aria-label="Ouvrir la leçon ${H(lesson.title)}">
          <span class="lesson-status">${isDone ? "✓" : isCurrent ? "▶" : String(chapter.lessons.indexOf(lesson) + 1).padStart(2, "0")}</span>
          <div class="lesson-row-main"><h3>${H(lesson.title)}</h3><p>${H(lesson.summary)}</p></div>
          <div class="lesson-row-meta">${p.quiz?.[lesson.id] ? `<span class="chip chip-green" title="Quiz éclair réussi">🧠 Quiz ✓</span>` : ""}<span class="chip">${H(lesson.level)}</span><span>⏱ ${lesson.duration} min</span><span>+${lesson.xp} XP</span></div>
          <span class="lesson-row-go" aria-hidden="true">→</span>
        </div>`;
      })
      .join("");
    return `<section class="chapter-block" style="--accent:${chapter.accent}">
      <div class="chapter-block-head">
        <span class="chapter-block-icon" aria-hidden="true">${H(chapter.icon)}</span>
        <div><h2>${H(chapter.title)}</h2><p>${H(chapter.subtitle)}</p></div>
        <div class="chapter-block-progress"><span>${done}/${chapter.lessons.length} · ${chapterXp} XP</span><div class="progress thin"><i style="width:${App.pct(done, chapter.lessons.length)}%"></i></div></div>
      </div>
      ${rows}
    </section>`;
  }).join("");

  view.innerHTML = `
    <div class="view-head">
      <div>
        <p class="eyebrow">LE PARCOURS</p>
        <h1>De zéro à ton premier portfolio.</h1>
        <p class="sub">Cinq chapitres, vingt et une leçons. Chaque leçon = une mission, un défi auto-corrigé et un quiz éclair. Tu progresses, tu comprends, tu gagnes de l'XP.</p>
      </div>
      <div class="view-head-actions">
        <a class="btn btn-ghost btn-sm" href="#/arene">Arène <span>⚡</span></a>
        <a class="btn btn-primary btn-sm" href="${current ? `#/lecon/${current.id}` : "#/lab"}">${current ? "Continuer" : "Ouvrir le Lab"} <span>→</span></a>
      </div>
    </div>

    <section class="path-overview">
      <div>
        <h2>${doneCount === 0 ? "Le voyage commence ici." : doneCount >= all.length ? "Parcours terminé. Bravo." : "Tu es sur la bonne voie."}</h2>
        <p>${doneCount === 0 ? "Ouvre la première leçon, lis quelques minutes, puis code directement dans le navigateur." : `${doneCount} leçon${doneCount > 1 ? "s" : ""} validée${doneCount > 1 ? "s" : ""} sur ${all.length}. ${current ? `Prochaine étape : ${current.title}.` : "Tu peux maintenant personnaliser ton portfolio dans le Lab."}`}</p>
      </div>
      <div class="path-overview-stats">
        <div class="path-overview-stat"><b>${doneCount}/${all.length}</b><span>LEÇONS</span></div>
        <div class="path-overview-stat"><b>${N(earnedXp)}</b><span>XP GAGNÉS</span></div>
        <div class="path-overview-stat"><b>${App.pct(doneCount, all.length)}%</b><span>TERMINÉ</span></div>
      </div>
    </section>

    ${blocks}
    <p class="mono" style="font-size:8.5px;color:var(--muted-2);letter-spacing:.08em;margin-top:20px">TOTAL DU PARCOURS · ${N(totalXp)} XP · ~6 H DE PRATIQUE</p>`;

  view.querySelectorAll("[data-lesson]").forEach((row) => {
    const go = () => (location.hash = `#/lecon/${row.dataset.lesson}`);
    row.addEventListener("click", go);
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });
};

/* ---------- Search ---------- */
App.setupSearch = () => {
  const input = document.getElementById("lessonSearch");
  const results = document.getElementById("searchResults");
  if (!input || !results) return;
  const close = () => {
    results.hidden = true;
    results.innerHTML = "";
  };
  input.addEventListener("input", () => {
    const q = PQ.normalize(input.value);
    if (q.length < 2) return close();
    const matches = App.flatLessons()
      .filter((l) => PQ.normalize(`${l.title} ${l.summary} ${l.chapter.title}`).includes(q))
      .slice(0, 7);
    if (!matches.length) {
      results.innerHTML = `<div class="search-empty">Aucune leçon pour « ${H(input.value)} ».</div>`;
      results.hidden = false;
      return;
    }
    results.innerHTML = matches
      .map(
        (l) => `<div class="search-result" data-search="${l.id}" role="button" tabindex="0">
          <span class="sr-chapter">${H(l.chapter.number)}</span>
          <div><b>${H(l.title)}</b><span style="font-size:9.5px;color:var(--muted-2)">${H(l.chapter.title)}</span></div>
        </div>`
      )
      .join("");
    results.hidden = false;
    results.querySelectorAll("[data-search]").forEach((row) => {
      row.addEventListener("mousedown", (e) => {
        e.preventDefault();
        location.hash = `#/lecon/${row.dataset.search}`;
        input.value = "";
        close();
      });
    });
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      input.value = "";
      close();
      input.blur();
    }
    if (e.key === "Enter") {
      const first = results.querySelector("[data-search]");
      if (first) {
        location.hash = `#/lecon/${first.dataset.search}`;
        input.value = "";
        close();
      }
    }
  });
  input.addEventListener("blur", () => setTimeout(close, 160));
};

/* ---------- Boot ---------- */
App.setupShell = () => {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  const mobileBtn = document.getElementById("mobileSideBtn");
  const setSidebar = (open) => {
    sidebar?.classList.toggle("open", open);
    overlay?.classList.toggle("show", open);
    mobileBtn?.setAttribute("aria-expanded", String(open));
    if (document.body) document.body.style.overflow = open ? "hidden" : "";
  };
  mobileBtn?.addEventListener("click", () => setSidebar(!sidebar.classList.contains("open")));
  overlay?.addEventListener("click", () => setSidebar(false));
  document.querySelectorAll(".app-nav a, .mobile-bottom-nav a").forEach((link) =>
    link.addEventListener("click", () => setSidebar(false))
  );

  document.getElementById("sideLogout")?.addEventListener("click", () => {
    if (PQ.isGuest()) {
      PQ.openAuth("signup", { message: "Crée un compte pour sauvegarder ta progression et rejoindre une équipe." });
      return;
    }
    PQ.modal({
      title: "Se déconnecter ?",
      body: '<p class="muted" style="font-size:13px">Ta progression reste sauvegardée sur ce navigateur. Tu pourras te reconnecter à tout moment.</p>',
      actions: [
        { label: "Annuler", className: "btn-ghost" },
        {
          label: "Se déconnecter",
          className: "btn-primary",
          onClick: () => {
            PQ.logout();
            window.location.href = "index.html";
          },
        },
      ],
    });
  });
  document.getElementById("topAvatar")?.addEventListener("click", () => (location.hash = "#/profil"));
  document.getElementById("guestSignup")?.addEventListener("click", () =>
    PQ.openAuth("signup", {
      message: "Ton parcours invité sera transféré automatiquement vers ton nouveau compte.",
      onSuccess: () => {
        App.updateShell();
        App.render();
      },
    })
  );
  document.getElementById("guestLogin")?.addEventListener("click", () =>
    PQ.openAuth("login", {
      onSuccess: () => {
        App.updateShell();
        App.render();
      },
    })
  );
  App.setupSearch();
};

App.boot = async () => {
  PQ.initTheme();

  // Mode cloud optionnel : restaure la session Supabase avant de rendre l'app.
  if (window.PQ_CLOUD?.enabled) {
    try {
      await PQ_CLOUD.init();
    } catch (err) {
      console.warn("Pixel Quest — cloud indisponible, mode local :", err.message);
    }
  }

  if (!PQ.getSession()) PQ.continueAsGuest();
  PQ.touchStreak();

  const params = new URLSearchParams(location.search);
  const invite = params.get("team");
  if (invite) {
    PQ.setPendingTeam(invite.toUpperCase());
    history.replaceState(null, "", `${location.pathname}${location.hash}`);
  }

  const pending = PQ.getPendingTeam();
  if (pending) {
    App.state.pendingTeam = pending;
    if (!PQ.isGuest()) {
      const res = await PQ.joinTeam(pending);
      if (res.ok) {
        PQ.toast(`Tu as rejoint l'équipe ${res.team.name}.`, "success");
        App.state.pendingTeam = null;
      } else if (res.reason === "notfound") {
        PQ.toast("Le code d'invitation n'est pas valide.", "error");
        App.state.pendingTeam = null;
      }
    }
  }

  App.setupShell();
  App.render();

  window.addEventListener("hashchange", App.render);
  window.addEventListener("pq:auth", async (event) => {
    if (App.state.pendingTeam) {
      const res = await PQ.joinTeam(App.state.pendingTeam);
      if (res.ok) {
        PQ.toast(`Bienvenue dans l'équipe ${res.team.name} !`, "success");
        App.state.pendingTeam = null;
      }
    }
    PQ.touchStreak();
    App.updateShell();
    App.render();
  });
  window.addEventListener("pq:logout", () => (window.location.href = "index.html"));
  window.addEventListener("storage", (e) => {
    if (e.key?.startsWith("pq_")) {
      App.updateShell();
      App.render();
    }
  });
  window.addEventListener("pq:cloud", () => {
    const path = App.state.route.path;
    const active = document.activeElement;
    const typing = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
    const modalOpen = !!document.querySelector(".modal-backdrop, .modal");
    if (!typing && !modalOpen && ["coach", "classement", "equipe", "dashboard"].includes(path)) App.render();
    else App.updateShell();
  });
  PQ_CLOUD?.startPolling?.();
};
