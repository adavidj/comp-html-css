/* ============================================================
   PIXEL QUEST — Landing page interactions
   ============================================================ */

(() => {
  PQ.initTheme();

  /* ---------- Mobile nav ---------- */
  const mobileBtn = document.querySelector(".mobile-nav-btn");
  const mobileNav = document.querySelector(".mobile-nav");
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      mobileNav.hidden = !open;
      mobileBtn.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a, button").forEach((el) =>
      el.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        mobileNav.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---------- Header scroll ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => header?.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Auth triggers ---------- */
  document.querySelectorAll("[data-auth]").forEach((btn) => {
    btn.addEventListener("click", () => PQ.openAuth(btn.dataset.auth, { redirect: true }));
  });

  /* ---------- Curriculum ---------- */
  const grid = document.getElementById("curriculumGrid");
  if (grid && typeof CURRICULUM !== "undefined") {
    grid.innerHTML = CURRICULUM.map(
      (chapter) => `
      <article class="chapter-card" style="--accent:${chapter.accent}">
        <div class="chapter-top">
          <span class="chapter-num">CHAPITRE ${chapter.number}</span>
          <span class="chapter-icon" aria-hidden="true">${PQ.escapeHtml(chapter.icon)}</span>
        </div>
        <h3>${PQ.escapeHtml(chapter.title)}</h3>
        <p>${PQ.escapeHtml(chapter.subtitle)}</p>
        <ul class="chapter-topics">
          ${chapter.topics.slice(0, 4).map((t) => `<li>${PQ.escapeHtml(t)}</li>`).join("")}
        </ul>
        <div class="chapter-meta">
          <span>${chapter.lessons.length} leçons</span>
          <b>${chapter.lessons.reduce((n, l) => n + l.xp, 0)} XP</b>
        </div>
      </article>`
    ).join("");
  }

  /* ---------- Demo window ---------- */
  const demos = {
    card: {
      lang: "HTML + CSS",
      file: "index.html",
      code: `<article class="card">
  <span class="badge">NOUVEAU</span>
  <h1>Salut, créateur·rice !</h1>
  <p>Je code mon premier composant.</p>
  <a class="btn" href="#">Découvrir</a>
</article>

<style>
  body {
    min-height: 100vh;
    margin: 0;
    display: grid;
    place-items: center;
    background: #0b0913;
    font-family: system-ui, sans-serif;
  }
  .card {
    padding: 30px;
    text-align: center;
    border-radius: 18px;
    background: #17131f;
    border: 1px solid #2c2540;
    color: #f6f3ff;
  }
  h1 { font-size: 22px; margin: 12px 0 6px; }
  p { color: #a7a1bd; font-size: 13px; margin: 0; }
  .badge {
    color: #c6ff4a;
    font: 700 9px monospace;
    letter-spacing: 0.12em;
  }
  .btn {
    display: inline-block;
    margin-top: 16px;
    padding: 9px 16px;
    border-radius: 8px;
    background: #c6ff4a;
    color: #101a00;
    font-size: 12px;
    font-weight: 700;
    text-decoration: none;
  }
</style>`,
      doc: `<!doctype html><html><head><style>
        *{box-sizing:border-box}body{min-height:100vh;margin:0;display:grid;place-items:center;background:#0b0913;font-family:system-ui,sans-serif}
        .card{padding:26px;text-align:center;border-radius:18px;background:#17131f;border:1px solid #2c2540;color:#f6f3ff;width:230px}
        h1{font-size:20px;margin:12px 0 6px}p{color:#a7a1bd;font-size:12px;margin:0}
        .badge{color:#c6ff4a;font:700 8px monospace;letter-spacing:.12em}
        .btn{display:inline-block;margin-top:14px;padding:8px 14px;border-radius:8px;background:#c6ff4a;color:#101a00;font-size:11px;font-weight:700;text-decoration:none}
      </style></head><body><article class="card"><span class="badge">NOUVEAU</span><h1>Salut, créateur·rice !</h1><p>Je code mon premier composant.</p><a class="btn" href="#">Découvrir</a></article></body></html>`,
    },
    button: {
      lang: "HTML + CSS",
      file: "button.html",
      code: `<button class="neon">Lancer la mission</button>

<style>
  body {
    min-height: 100vh;
    margin: 0;
    display: grid;
    place-items: center;
    background: #07060d;
  }
  .neon {
    padding: 16px 28px;
    border: 1px solid #c6ff4a;
    border-radius: 10px;
    background: transparent;
    color: #c6ff4a;
    font: 600 13px monospace;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    box-shadow: 0 0 18px rgba(198,255,74,.25);
    transition: 0.25s;
  }
  .neon:hover {
    background: #c6ff4a;
    color: #101a00;
    box-shadow: 0 0 40px rgba(198,255,74,.55);
    transform: translateY(-2px);
  }
</style>`,
      doc: `<!doctype html><html><head><style>
        body{min-height:100vh;margin:0;display:grid;place-items:center;background:#07060d}
        .neon{padding:15px 24px;border:1px solid #c6ff4a;border-radius:10px;background:transparent;color:#c6ff4a;font:600 11px monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;box-shadow:0 0 18px rgba(198,255,74,.25);transition:.25s}
        .neon:hover{background:#c6ff4a;color:#101a00;box-shadow:0 0 40px rgba(198,255,74,.55);transform:translateY(-2px)}
      </style></head><body><button class="neon">Lancer la mission</button></body></html>`,
    },
    grid: {
      lang: "HTML + CSS",
      file: "gallery.html",
      code: `<main class="gallery">
  <figure class="tile tall">01</figure>
  <figure class="tile">02</figure>
  <figure class="tile">03</figure>
  <figure class="tile wide">04</figure>
  <figure class="tile">05</figure>
</main>

<style>
  body {
    margin: 0;
    padding: 20px;
    background: #0b0913;
    font-family: monospace;
  }
  .gallery {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-auto-rows: 70px;
    gap: 8px;
  }
  .tile {
    margin: 0;
    display: grid;
    place-items: center;
    border-radius: 10px;
    background: #221c36;
    border: 1px solid #2c2540;
    color: #c6ff4a;
    font-size: 11px;
  }
  .tall { grid-row: span 2; }
  .wide { grid-column: span 2; }
</style>`,
      doc: `<!doctype html><html><head><style>
        body{margin:0;padding:18px;background:#0b0913;font-family:monospace}
        .gallery{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:64px;gap:8px}
        .tile{margin:0;display:grid;place-items:center;border-radius:10px;background:#221c36;border:1px solid #2c2540;color:#c6ff4a;font-size:11px}
        .tall{grid-row:span 2}.wide{grid-column:span 2}
      </style></head><body><main class="gallery"><figure class="tile tall">01</figure><figure class="tile">02</figure><figure class="tile">03</figure><figure class="tile wide">04</figure><figure class="tile">05</figure></main></body></html>`,
    },
  };

  const highlight = (code) => {
    let s = PQ.escapeHtml(code);
    s = s.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="c-muted">$1</span>');
    s = s.replace(/([a-zA-Z-]+)=(&quot;[^&]*?&quot;)/g, '<span class="c-cyan">$1</span>=<span class="c-lime">$2</span>');
    s = s.replace(/(&lt;\/?)([a-zA-Z0-9-]+)/g, '$1<span class="c-violet">$2</span>');
    s = s.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="c-muted">$1</span>');
    return s;
  };

  const codeEl = document.getElementById("demoCode");
  const fileEl = document.getElementById("demoFile");
  const langEl = document.getElementById("demoLang");
  const frame = document.getElementById("demoFrame");
  const tabs = document.querySelectorAll(".demo-tab");
  let activeDemo = "card";

  const renderDemo = (key) => {
    const demo = demos[key];
    if (!demo || !codeEl) return;
    activeDemo = key;
    codeEl.innerHTML = highlight(demo.code);
    if (fileEl) fileEl.textContent = demo.file;
    if (langEl) langEl.textContent = demo.lang;
    if (frame) frame.srcdoc = demo.doc;
    tabs.forEach((t) => {
      const active = t.dataset.demo === key;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
  };

  tabs.forEach((tab) => tab.addEventListener("click", () => renderDemo(tab.dataset.demo)));
  document.getElementById("demoRun")?.addEventListener("click", () => {
    if (!frame) return;
    frame.srcdoc = demos[activeDemo].doc;
    PQ.sound("click");
  });
  renderDemo("card");

  /* ---------- Animated counters ---------- */
  const stats = document.querySelectorAll(".stat strong");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const raw = el.textContent.trim();
        const match = raw.match(/^(\d+)(.*)$/);
        if (!match) return;
        const target = Number(match[1]);
        const suffix = match[2];
        let start = 0;
        const started = performance.now();
        const duration = 900;
        const tick = (now) => {
          const progress = Math.min(1, (now - started) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  stats.forEach((el) => observer.observe(el));

  /* ---------- Pending team invite ---------- */
  const params = new URLSearchParams(location.search);
  const teamCode = params.get("team");
  if (teamCode) PQ.setPendingTeam(teamCode.toUpperCase());
})();
