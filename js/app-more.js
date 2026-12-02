/* ============================================================
   PIXEL QUEST — Arena (timed sprints) & Flashcards
   ============================================================ */

(() => {
  const A = App;
  const H = (s) => PQ.escapeHtml(s);

  /* ================= ARENA ================= */
  A.renderArena = (view) => {
    const p = PQ.currentProgress();
    const done = SPRINTS.filter((s) => p.sprints?.[s.id]?.passed).length;
    const remainingXp = SPRINTS.filter((s) => !p.sprints?.[s.id]?.passed).reduce((n, s) => n + s.xp, 0);
    const bestTotal = SPRINTS.reduce((n, s) => n + (p.sprints?.[s.id]?.best || 0), 0);

    view.innerHTML = `
      <div class="view-head">
        <div>
          <p class="eyebrow">L'ARÈNE</p>
          <h1>Des défis chronométrés. Zéro pression.</h1>
          <p class="sub">Quatre sprints pour muscler ta mémoire et ta vitesse. Tu peux recommencer autant de fois que tu veux : seul ton meilleur temps compte.</p>
        </div>
        <div class="view-head-actions">
          <span class="chip chip-pink">${done}/${SPRINTS.length} réussis</span>
          <span class="chip chip-lime">+${remainingXp} XP en jeu</span>
        </div>
      </div>

      <section class="dash-stats" style="margin-bottom:22px">
        <div class="dash-stat"><span class="dash-stat-icon" style="background:var(--pink-soft);color:var(--pink)">⚡</span><div><b>${done}</b><small>Sprints réussis</small></div></div>
        <div class="dash-stat"><span class="dash-stat-icon" style="background:var(--lime-soft);color:var(--lime)">⏱</span><div><b>${bestTotal ? Math.round(bestTotal) : 0}s</b><small>Temps cumulé record</small></div></div>
        <div class="dash-stat"><span class="dash-stat-icon" style="background:var(--violet-soft);color:var(--violet)">◈</span><div><b>${remainingXp}</b><small>XP à gagner</small></div></div>
        <div class="dash-stat"><span class="dash-stat-icon" style="background:var(--yellow-soft);color:var(--yellow)">🔥</span><div><b>${p.streak || 0}</b><small>Jours de série</small></div></div>
      </section>

      <div class="sprint-grid">
        ${SPRINTS.map((sprint, i) => {
          const result = p.sprints?.[sprint.id];
          const isDone = result?.passed;
          const accent = ["#ff5f9e", "#54e6e0", "#c6ff4a", "#9270ff"][i % 4];
          return `<article class="sprint-card ${isDone ? "done" : ""}" style="--accent:${accent}">
            <div class="sprint-top">
              <span class="sprint-icon">${isDone ? "✓" : String(i + 1).padStart(2, "0")}</span>
              <span class="chip ${isDone ? "chip-green" : ""}">${isDone ? `Record ${Math.round(result.best)}s` : `${sprint.time / 60} min`}</span>
            </div>
            <h3>${H(sprint.title)}</h3>
            <p>${H(sprint.brief)}</p>
            <div class="sprint-meta">
              <span>${H(sprint.tag)}</span>
              <span>+<b>${sprint.xp} XP</b></span>
              <button class="btn ${isDone ? "btn-ghost" : "btn-primary"} btn-sm" type="button" data-sprint="${sprint.id}">${isDone ? "Rejouer" : "Lancer"}</button>
            </div>
          </article>`;
        }).join("")}
      </div>

      <section class="panel-card" style="margin-top:18px">
        <div class="panel-card-head"><h2>Comment ça marche</h2><span class="chip">Fair-play</span></div>
        <div class="loop-steps" style="margin:0">
          <div class="loop-step"><span class="loop-num">01</span><div><b>Lis le brief</b><p>Un objectif précis, un chrono, un éditeur.</p></div></div>
          <div class="loop-step"><span class="loop-num">02</span><div><b>Code la solution</b><p>Les tests vérifient le rendu réel, pas la forme du code.</p></div></div>
          <div class="loop-step"><span class="loop-num">03</span><div><b>Gagne un bonus de vitesse</b><p>Plus tu termines tôt, plus le bonus XP est élevé.</p></div></div>
        </div>
      </section>`;

    view.querySelectorAll("[data-sprint]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const sprint = SPRINTS.find((s) => s.id === btn.dataset.sprint);
        if (sprint) A.openSprint(sprint);
      })
    );
  };

  A.openSprint = (sprint) => {
    const H2 = (s) => PQ.escapeHtml(s);
    let activeTab = "css";
    let html = sprint.starterHtml || "";
    let css = sprint.starterCss || "";
    let timeLeft = sprint.time;
    let timer = null;
    let finished = false;
    let attempts = 0;

    const modal = PQ.modal({
      className: "modal-wide",
      body: `
        <div class="sprint-modal-head">
          <div>
            <span class="chip chip-pink">SPRINT · ${H2(sprint.tag)}</span>
            <h2>${H2(sprint.title)}</h2>
            <p>${H2(sprint.brief)}</p>
          </div>
          <div class="sprint-timer" id="sprintTimer"><b>${String(Math.floor(timeLeft / 60)).padStart(2, "0")}:${String(timeLeft % 60).padStart(2, "0")}</b><span>TEMPS RESTANT</span></div>
        </div>
        <div class="sprint-workspace">
          <div class="workspace-card" style="box-shadow:none">
            <div class="editor-tabs" role="tablist" aria-label="Fichiers du sprint">
              <button class="editor-tab" type="button" data-sprint-tab="html" role="tab" aria-selected="false">index.html</button>
              <button class="editor-tab active" type="button" data-sprint-tab="css" role="tab" aria-selected="true">style.css</button>
            </div>
            <div class="editor-pane"><textarea id="sprintEditor" spellcheck="false" aria-label="Éditeur du sprint" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div>
            <div class="editor-actions"><span class="editor-hint">CTRL+↵ POUR VÉRIFIER</span><button class="editor-btn run" type="button" id="sprintRun">▶ Exécuter</button></div>
          </div>
          <div class="workspace-card" style="box-shadow:none">
            <div class="preview-bar"><span class="preview-dot"></span> Aperçu <span class="preview-actions"><button type="button" id="sprintFull">⛶</button></span></div>
            <iframe class="preview-frame" id="sprintPreview" title="Aperçu du sprint"></iframe>
          </div>
        </div>
        <div class="sprint-tests"><div class="checks-list" id="sprintChecks"></div></div>
        <div class="sprint-foot">
          <button class="btn btn-primary btn-sm" type="button" id="sprintVerify">Vérifier</button>
          <button class="hint-btn" type="button" id="sprintHintBtn">Indice</button>
          <span class="mono" id="sprintStatus">En attente</span>
        </div>
        <div class="challenge-hint" id="sprintHint" style="margin-top:10px">${H2(sprint.hint)}</div>`,
      onOpen: (root, close) => {
        const editor = root.querySelector("#sprintEditor");
        const frame = root.querySelector("#sprintPreview");
        const checksEl = root.querySelector("#sprintChecks");
        const statusEl = root.querySelector("#sprintStatus");
        const timerEl = root.querySelector("#sprintTimer");
        const verifyBtn = root.querySelector("#sprintVerify");
        const tabs = root.querySelectorAll("[data-sprint-tab]");
        const sync = () => {
          if (activeTab === "html") html = editor.value;
          else css = editor.value;
        };
        const renderPreview = () => {
          frame.srcdoc = A.buildDoc(html, css);
        };
        const syncTabs = () => {
          tabs.forEach((t) => {
            const active = t.dataset.sprintTab === activeTab;
            t.classList.toggle("active", active);
            t.setAttribute("aria-selected", String(active));
          });
          editor.value = activeTab === "html" ? html : css;
        };
        syncTabs();
        renderPreview();
        A.renderChecks(checksEl, sprint.checks);

        tabs.forEach((tab) =>
          tab.addEventListener("click", () => {
            sync();
            activeTab = tab.dataset.sprintTab;
            syncTabs();
          })
        );
        root.querySelector("#sprintRun")?.addEventListener("click", () => {
          sync();
          renderPreview();
        });
        root.querySelector("#sprintFull")?.addEventListener("click", () => frame.requestFullscreen?.());
        root.querySelector("#sprintHintBtn")?.addEventListener("click", () => root.querySelector("#sprintHint")?.classList.toggle("show"));
        editor.addEventListener("keydown", (e) => {
          if (e.key === "Tab") {
            e.preventDefault();
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            editor.value = `${editor.value.slice(0, start)}  ${editor.value.slice(end)}`;
            editor.selectionStart = editor.selectionEnd = start + 2;
            sync();
          }
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            verifyBtn.click();
          }
        });

        const updateTimer = () => {
          const mins = Math.floor(timeLeft / 60);
          const secs = timeLeft % 60;
          timerEl.querySelector("b").textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
          timerEl.classList.toggle("danger", timeLeft <= 30);
        };
        timer = setInterval(() => {
          if (!document.body.contains(root)) {
            clearInterval(timer);
            return;
          }
          if (finished) return;
          timeLeft--;
          updateTimer();
          if (timeLeft <= 0) {
            clearInterval(timer);
            finished = true;
            verifyBtn.disabled = true;
            statusEl.textContent = "Temps écoulé";
            PQ.sound("error");
            PQ.toast("Temps écoulé. Ferme et retente le sprint : tu connais maintenant le piège.", "error", "Chrono terminé");
          }
        }, 1000);

        let running = false;
        verifyBtn.addEventListener("click", async () => {
          if (running || finished) return;
          running = true;
          sync();
          renderPreview();
          attempts++;
          verifyBtn.disabled = true;
          verifyBtn.textContent = "Vérification…";
          statusEl.textContent = `Essai ${attempts}`;
          A.renderChecks(checksEl, sprint.checks);
          const results = await A.evaluateChecks(html, css, sprint.checks);
          A.renderChecks(checksEl, sprint.checks, results);
          const passed = results.filter((r) => r.pass).length;
          if (passed === results.length) {
            finished = true;
            clearInterval(timer);
            const res = PQ.recordSprint(sprint, { timeLeft, timeTotal: sprint.time, passed: true });
            PQ.sound("level");
            PQ.confetti(100);
            statusEl.textContent = `Réussi · +${res.xpGain} XP`;
            verifyBtn.textContent = "Sprint réussi ✓";
            const success = document.createElement("div");
            success.className = "success-banner show";
            success.style.marginTop = "12px";
            success.innerHTML = `<span class="success-ico">✓</span><div><b>Sprint validé en ${sprint.time - timeLeft}s !</b> +${res.xpGain} XP${res.speedBonus ? ` (dont ${res.speedBonus} de bonus vitesse)` : ""} · +${res.crystalGain} cristaux.${res.badges?.length ? ` Badge : ${res.badges.map((b) => b.icon + " " + b.name).join(", ")}.` : ""}</div>`;
            root.querySelector(".modal-content")?.appendChild(success);
            A.updateShell();
            setTimeout(() => {
              close();
              A.renderArena(document.getElementById("view"));
            }, 2200);
          } else {
            PQ.sound("error");
            statusEl.textContent = `${passed}/${results.length} tests`;
            PQ.toast(`${results.length - passed} test${results.length - passed > 1 ? "s" : ""} à corriger.`, "error", "Pas encore");
            verifyBtn.disabled = false;
            verifyBtn.textContent = "Vérifier";
            if (attempts >= 2) root.querySelector("#sprintHint")?.classList.add("show");
          }
          running = false;
        });
      },
    });
    return modal;
  };

  /* ================= FLASHCARDS ================= */
  A.startFlashSession = (chapterId = null, dueOnly = true) => {
    const p = PQ.currentProgress();
    let pool = FLASHCARDS.filter((c) => !chapterId || c.chapter === chapterId);
    if (dueOnly) {
      const due = A.dueCards(p).filter((c) => !chapterId || c.chapter === chapterId);
      if (due.length) pool = due;
    }
    pool = [...pool].sort(() => Math.random() - 0.5);
    A.state.flash = {
      queue: pool.map((c) => c.id),
      index: 0,
      chapter: chapterId,
      stats: { reviews: 0, xp: 0 },
      flipped: false,
    };
  };

  A.renderFlashcards = (view) => {
    const p = PQ.currentProgress();
    const due = A.dueCards(p);
    const mastered = FLASHCARDS.filter((c) => (p.cards?.[c.id]?.level || 0) >= 4).length;
    const totalReviews = Object.values(p.cards || {}).reduce((n, c) => n + (c.reps || 0), 0);
    const chapterNames = Object.fromEntries(CURRICULUM.map((c) => [c.id, c]));

    if (A.state.flash) {
      const f = A.state.flash;
      if (f.index >= f.queue.length) {
        const done = f.queue.length;
        view.innerHTML = `
          <div class="flash-review-shell">
            <div class="flash-empty panel-card" style="padding:48px 24px">
              <div class="empty-emoji">🎉</div>
              <h3>Session terminée.</h3>
              <p>${done} carte${done > 1 ? "s" : ""} révisée${done > 1 ? "s" : ""} · +${f.stats.xp} XP. La répétition espacée a mis à jour ton planning de révision.</p>
              <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                <button class="btn btn-primary" type="button" id="flashAgain">Nouvelle session</button>
                <a class="btn btn-ghost" href="#/dashboard">Retour au dashboard</a>
              </div>
            </div>
          </div>`;
        document.getElementById("flashAgain")?.addEventListener("click", () => {
          A.state.flash = null;
          A.startFlashSession(null, true);
          A.renderFlashcards(view);
        });
        return;
      }
      const card = FLASHCARDS.find((c) => c.id === f.queue[f.index]);
      if (!card) {
        A.state.flash = null;
        A.renderFlashcards(view);
        return;
      }
      const chapter = chapterNames[card.chapter];
      view.innerHTML = `
        <div class="flash-review-shell">
          <div class="flash-progress-row">
            <a class="back-link" href="#/flashcards" id="flashExit">← Quitter</a>
            <div class="progress"><i style="width:${((f.index) / f.queue.length) * 100}%"></i></div>
            <span>${f.index + 1} / ${f.queue.length}</span>
            <span class="chip">${H(chapter?.title || "Révision")}</span>
          </div>
          <div class="flashcard-shell">
            <div class="flashcard ${f.flipped ? "flipped" : ""}" id="flashcard" tabindex="0" role="button" aria-label="Retourner la carte">
              <div class="flash-face front">
                <span class="flash-kicker">QUESTION · ${H(chapter?.title || "")}</span>
                <div class="flash-question">${H(card.front)}</div>
                <span class="flash-flip-hint">Clique ou appuie sur Espace pour révéler</span>
              </div>
              <div class="flash-face back">
                <span class="flash-kicker">RÉPONSE</span>
                <div class="flash-answer">${H(card.back)}</div>
                <span class="flash-flip-hint">Choisis ton niveau de confiance</span>
              </div>
            </div>
          </div>
          <div class="flash-controls">
            <button class="flash-rate again" type="button" data-rate="again"><span>À revoir</span><small>1 · bientôt</small></button>
            <button class="flash-rate good" type="button" data-rate="good"><span>Bien</span><small>2 · dans quelques jours</small></button>
            <button class="flash-rate easy" type="button" data-rate="easy"><span>Facile</span><small>3 · plus tard</small></button>
          </div>
          <p style="text-align:center;font-family:var(--font-mono);font-size:8px;color:var(--muted-2);margin-top:10px;letter-spacing:.08em">ESPACE POUR RETOURNER · 1 / 2 / 3 POUR ÉVALUER</p>
        </div>`;
      const flip = () => {
        f.flipped = !f.flipped;
        document.getElementById("flashcard")?.classList.toggle("flipped", f.flipped);
      };
      const rate = (rating) => {
        const res = PQ.recordCardReview(card.id, rating);
        f.stats.reviews++;
        f.stats.xp += res.xpGain;
        f.index++;
        f.flipped = false;
        A.updateShell();
        A.renderFlashcards(view);
      };
      const cardEl = document.getElementById("flashcard");
      cardEl?.addEventListener("click", flip);
      cardEl?.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          flip();
        }
        if (e.key === "1") rate("again");
        if (e.key === "2") rate("good");
        if (e.key === "3") rate("easy");
      });
      view.querySelectorAll("[data-rate]").forEach((btn) => btn.addEventListener("click", () => rate(btn.dataset.rate)));
      document.getElementById("flashExit")?.addEventListener("click", (e) => {
        e.preventDefault();
        A.state.flash = null;
        A.renderFlashcards(view);
      });
      setTimeout(() => cardEl?.focus(), 50);
      return;
    }

    const decks = CURRICULUM.map((chapter) => {
      const cards = FLASHCARDS.filter((c) => c.chapter === chapter.id);
      const chapterDue = due.filter((c) => c.chapter === chapter.id).length;
      return `<button class="deck-card" type="button" data-deck="${chapter.id}" style="--accent:${chapter.accent}">
        <span class="deck-dot"></span>
        <b>${H(chapter.title.split("—")[0].trim())}</b>
        <small>${cards.length} cartes</small>
        <span class="deck-count">${chapterDue ? `${chapterDue} à réviser` : "à jour ✓"}</span>
      </button>`;
    }).join("");

    view.innerHTML = `
      <div class="view-head">
        <div>
          <p class="eyebrow">MÉMOIRE LONGUE DURÉE</p>
          <h1>Les flashcards qui travaillent pour toi.</h1>
          <p class="sub">Une répétition espacée simple : chaque carte revient au bon moment, pas trop tôt, pas trop tard. Quatre XP par carte, vingt cartes par jour.</p>
        </div>
        <div class="view-head-actions">
          ${
            due.length
              ? `<button class="btn btn-primary" type="button" id="reviewDue">Réviser ${due.length} carte${due.length > 1 ? "s" : ""} <span>→</span></button>`
              : `<button class="btn btn-ghost" type="button" disabled>À jour ✓</button>`
          }
          <button class="btn btn-ghost" type="button" id="reviewAll">Tout réviser</button>
        </div>
      </div>

      <section class="flash-stats">
        <div class="flash-stat accent"><b>${due.length}</b><small>À réviser aujourd'hui</small></div>
        <div class="flash-stat"><b>${mastered}</b><small>Cartes maîtrisées</small></div>
        <div class="flash-stat"><b>${totalReviews}</b><small>Révisions cumulées</small></div>
      </section>

      <div class="deck-grid">${decks}</div>

      <section class="panel-card">
        <div class="panel-card-head"><h2>Comment la répétition espacée fonctionne</h2><span class="chip chip-cyan">SRS</span></div>
        <div class="loop-steps" style="margin:0">
          <div class="loop-step"><span class="loop-num">01</span><div><b>Tu évalues ta confiance</b><p>« À revoir », « Bien » ou « Facile ».</p></div></div>
          <div class="loop-step"><span class="loop-num">02</span><div><b>La carte revient au bon moment</b><p>Le délai s'allonge à mesure que tu maîtrises.</p></div></div>
          <div class="loop-step"><span class="loop-num">03</span><div><b>Tu oublies moins</b><p>Quelques minutes par jour battent une nuit de bachotage.</p></div></div>
        </div>
      </section>`;

    document.getElementById("reviewDue")?.addEventListener("click", () => {
      A.startFlashSession(null, true);
      A.renderFlashcards(view);
    });
    document.getElementById("reviewAll")?.addEventListener("click", () => {
      A.startFlashSession(null, false);
      A.renderFlashcards(view);
    });
    view.querySelectorAll("[data-deck]").forEach((btn) =>
      btn.addEventListener("click", () => {
        A.startFlashSession(btn.dataset.deck, true);
        A.renderFlashcards(view);
      })
    );
  };
})();
