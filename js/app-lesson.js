/* ============================================================
   PIXEL QUEST — Lesson workspace & Code Lab
   ============================================================ */

(() => {
  const A = App;
  const H = A.renderInline ? (s) => PQ.escapeHtml(s) : (s) => s;
  const chapterChip = { html: "lime", semantic: "cyan", css: "violet", layout: "pink", project: "yellow" };

  /* ================= LESSON ================= */
  A.renderLesson = (lessonId, view) => {
    const lesson = A.findLesson(lessonId);
    if (!lesson) {
      view.innerHTML = `<div class="empty-state"><span class="empty-icon">🔍</span><h3>Leçon introuvable</h3><p>Cette leçon n'existe pas (ou plus).</p><a class="btn btn-primary" href="#/parcours">Retour au parcours</a></div>`;
      return;
    }
    const chapter = lesson.chapter;
    const noCss = Boolean(chapter.noCss);
    const p = PQ.currentProgress();
    const saved = p.drafts?.[lesson.id];
    A.state.attempts = 0;
    A.state.usedSolution = false;
    A.state.activeTab = "html";
    A.state.draftHtml = saved?.html ?? lesson.starterHtml ?? "";
    A.state.draftCss = noCss ? "" : saved?.css ?? lesson.starterCss ?? "";
    A.state.lessonDirty = false;
    const completed = p.completed?.[lesson.id];
    const prev = A.prevLesson(lesson.id);
    const next = A.nextLesson(lesson.id);
    const note = p.notes?.[lesson.id] || "";

    view.innerHTML = `
      <div class="lesson-top">
        <a class="back-link" href="#/parcours">← Parcours</a>
        <span class="chip">Chapitre ${chapter.number}</span>
        <span class="chip chip-${chapterChip[chapter.id] || "lime"}">${H(chapter.title)}</span>
        <span class="chip chip-lime">+${lesson.xp} XP</span>
        <span class="chip chip-green" id="lessonStatusChip" ${completed ? "" : "hidden"}>✓ Validée</span>
        <button class="lesson-jump" type="button" id="jumpWorkspace">Aller à l'atelier ↓</button>
      </div>

      <section class="mission-card" aria-labelledby="missionTitle">
        <div class="mission-main">
          <span class="mission-ico" aria-hidden="true">🎯</span>
          <div class="mission-copy">
            <p class="eyebrow" id="missionTitle">Ta mission</p>
            <p class="mission-prompt">${H(lesson.challenge.prompt)}</p>
            <div class="mission-rewards">
              <span class="chip chip-lime">+${lesson.xp} XP</span>
              <span class="chip">🧠 Quiz éclair +5 XP</span>
              ${noCss ? `<span class="chip">HTML pur · aucun CSS</span>` : ""}
            </div>
          </div>
          <button class="btn btn-primary btn-sm mission-cta" type="button" id="missionCode">Coder ↓</button>
        </div>
        <div class="checks-list" id="lessonChecks"></div>
      </section>

      <div class="lesson-layout">
        <article class="lesson-theory">
          <header class="lesson-heading">
            <p class="eyebrow">${H(chapter.title)}</p>
            <h1>${H(lesson.title)}</h1>
            <p>${H(lesson.summary)}</p>
            <div class="lesson-meta">
              <span class="chip">⏱ ${lesson.duration} min</span>
              <span class="chip">◈ ${H(lesson.level)}</span>
              <span class="chip">Leçon ${A.lessonIndex(lesson.id) + 1}/${A.flatLessons().length}</span>
            </div>
          </header>

          <div class="lesson-objectives">
            <b>À la fin de cette leçon, tu sauras</b>
            <ul>${lesson.objectives.map((o) => `<li>${H(o)}</li>`).join("")}</ul>
          </div>

          <div class="theory-body">${A.renderContent(lesson.content)}</div>

          <div class="lesson-theory-footer">
            <button class="note-toggle" type="button" id="noteToggle">✎ Mes notes</button>
            <span id="noteSaved" style="font-size:9.5px;color:var(--muted-2);margin-left:auto">${note ? "Note enregistrée" : "Prends des notes, elles restent ici"}</span>
          </div>
          <div class="lesson-note ${note ? "open" : ""}" id="lessonNote">
            <textarea id="noteArea" placeholder="Ce que j'ai compris, ce que je veux retenir, une question à creuser…">${H(note)}</textarea>
            <small>Auto-sauvegardé dans ton navigateur. Exportable depuis ton profil.</small>
          </div>

          <nav class="lesson-pager" aria-label="Navigation entre les leçons">
            ${prev ? `<a class="pager-link" href="#/lecon/${prev.id}"><span>←</span><span><small>PRÉCÉDENT</small><b>${H(prev.title)}</b></span></a>` : `<span></span>`}
            ${next ? `<a class="pager-link next" href="#/lecon/${next.id}"><span><small>SUIVANT</small><b>${H(next.title)}</b></span><span>→</span></a>` : `<a class="pager-link next" href="#/lab"><span><small>TERMINÉ</small><b>Ouvrir le Code Lab</b></span><span>→</span></a>`}
          </nav>
        </article>

        <div class="lesson-workspace">
          <div class="workspace-card">
            <div class="workspace-head"><span class="dot"></span><b>Atelier de code</b><span class="chip">${noCss ? "HTML pur" : "Défi auto-corrigé"}</span></div>
            <div class="challenge-block challenge-block-top">
              <div class="challenge-actions">
                <button class="btn btn-primary" type="button" id="verifyLesson">Vérifier mes tests</button>
                <button class="hint-btn" type="button" id="hintLesson">Indice</button>
                <button class="solution-btn" type="button" id="revealLesson">Voir la solution</button>
                <span id="verifyStatus" style="margin-left:auto;font-family:var(--font-mono);font-size:8.5px;color:var(--muted-2)"></span>
              </div>
              <div class="challenge-hint" id="lessonHint">${H(lesson.challenge.hint)}</div>
              <div class="success-banner" id="lessonSuccess"></div>
              <div class="quiz-block" id="lessonQuiz"></div>
            </div>
            <div class="editor-tabs" role="tablist" aria-label="Fichiers">
              <button class="editor-tab active" type="button" data-lesson-tab="html" role="tab" aria-selected="true">index.html</button>
              ${noCss ? "" : `<button class="editor-tab" type="button" data-lesson-tab="css" role="tab" aria-selected="false">style.css</button>`}
            </div>
            <div class="editor-pane">
              <textarea id="lessonEditor" spellcheck="false" aria-label="Éditeur de code" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
            </div>
            <div class="editor-actions">
              <span class="editor-hint">TAB = 2 espaces · CTRL+↵ = vérifier</span>
              <button class="editor-btn" type="button" id="resetLesson">Réinitialiser</button>
              <button class="editor-btn" type="button" id="solutionLesson">Solution</button>
              <button class="editor-btn verify" type="button" id="verifyLessonBottom">✓ Vérifier</button>
              <button class="editor-btn run" type="button" id="runLesson">▶ Exécuter</button>
            </div>
            <div class="preview-block">
              <div class="preview-bar"><span class="preview-dot"></span> ${noCss ? "Aperçu brut · sans CSS" : "Aperçu en direct"}
                <span class="preview-actions"><button type="button" id="fullLesson" title="Plein écran">⛶</button></span>
              </div>
              <iframe class="preview-frame" id="lessonPreview" title="Aperçu de ton code"></iframe>
            </div>
          </div>
        </div>
      </div>`;

    const editor = document.getElementById("lessonEditor");
    const checksEl = document.getElementById("lessonChecks");
    A.renderChecks(checksEl, lesson.challenge.checks);
    editor.value = A.state.activeTab === "html" ? A.state.draftHtml : A.state.draftCss;
    const preview = document.getElementById("lessonPreview");
    if (preview) preview.srcdoc = A.buildDoc(A.state.draftHtml, A.state.draftCss);

    let saveTimer = null;
    let previewTimer = null;
    const saveDraft = () => {
      const prog = PQ.currentProgress();
      prog.drafts[lesson.id] = { html: A.state.draftHtml, css: A.state.draftCss, updated: Date.now() };
      PQ.saveProgress(prog);
    };
    const refreshPreview = () => {
      if (preview) preview.srcdoc = A.buildDoc(A.state.draftHtml, A.state.draftCss);
    };
    const syncEditor = () => {
      if (!editor) return;
      if (A.state.activeTab === "html") A.state.draftHtml = editor.value;
      else A.state.draftCss = editor.value;
    };

    editor?.addEventListener("input", () => {
      syncEditor();
      A.state.lessonDirty = true;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveDraft, 500);
      clearTimeout(previewTimer);
      previewTimer = setTimeout(refreshPreview, 450);
    });
    editor?.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = `${editor.value.slice(0, start)}  ${editor.value.slice(end)}`;
        editor.selectionStart = editor.selectionEnd = start + 2;
        syncEditor();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        document.getElementById("verifyLesson")?.click();
      }
    });

    view.querySelectorAll("[data-lesson-tab]").forEach((tab) =>
      tab.addEventListener("click", () => {
        syncEditor();
        A.state.activeTab = tab.dataset.lessonTab;
        view.querySelectorAll("[data-lesson-tab]").forEach((t) => {
          const active = t.dataset.lessonTab === A.state.activeTab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        editor.value = A.state.activeTab === "html" ? A.state.draftHtml : A.state.draftCss;
        editor.focus();
      })
    );

    document.getElementById("runLesson")?.addEventListener("click", () => {
      syncEditor();
      refreshPreview();
      PQ.sound("click");
    });
    document.getElementById("jumpWorkspace")?.addEventListener("click", () => {
      document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => editor?.focus(), 450);
    });
    document.getElementById("missionCode")?.addEventListener("click", () => {
      document.querySelector(".lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => editor?.focus(), 450);
    });
    document.getElementById("fullLesson")?.addEventListener("click", () => preview?.requestFullscreen?.());
    document.getElementById("hintLesson")?.addEventListener("click", () => document.getElementById("lessonHint")?.classList.toggle("show"));
    document.getElementById("noteToggle")?.addEventListener("click", () => {
      document.getElementById("lessonNote")?.classList.toggle("open");
    });
    let noteTimer = null;
    document.getElementById("noteArea")?.addEventListener("input", (e) => {
      clearTimeout(noteTimer);
      const noteSaved = document.getElementById("noteSaved");
      if (noteSaved) noteSaved.textContent = "Enregistrement…";
      noteTimer = setTimeout(() => {
        const prog = PQ.currentProgress();
        prog.notes[lesson.id] = e.target.value;
        PQ.saveProgress(prog);
        if (noteSaved) noteSaved.textContent = "Note enregistrée ✓";
      }, 500);
    });

    document.getElementById("resetLesson")?.addEventListener("click", () => {
      PQ.modal({
        title: "Réinitialiser l'atelier ?",
        body: "<p class=\"muted\" style=\"font-size:13px\">Ton code actuel sera remplacé par le code de départ de la leçon.</p>",
        actions: [
          { label: "Annuler", className: "btn-ghost" },
          {
            label: "Réinitialiser",
            className: "btn-primary",
            onClick: () => {
              A.state.draftHtml = lesson.starterHtml || "";
              A.state.draftCss = noCss ? "" : lesson.starterCss || "";
              A.state.usedSolution = false;
              editor.value = A.state.activeTab === "html" ? A.state.draftHtml : A.state.draftCss;
              refreshPreview();
              saveDraft();
              A.renderChecks(checksEl, lesson.challenge.checks);
              PQ.toast("Atelier réinitialisé.", "info");
            },
          },
        ],
      });
    });

    const revealSolution = () => {
      PQ.modal({
        title: "Voir la solution ?",
        body: "<p class=\"muted\" style=\"font-size:13px\">La solution sera chargée dans l'éditeur. Tu pourras toujours valider le défi pour gagner l'XP, mais l'objectif est d'essayer d'abord.</p>",
        actions: [
          { label: "Pas encore", className: "btn-ghost" },
          {
            label: "Afficher la solution",
            className: "btn-primary",
            onClick: () => {
              A.state.draftHtml = lesson.solutionHtml || A.state.draftHtml;
              A.state.draftCss = noCss ? "" : lesson.solutionCss || A.state.draftCss;
              A.state.usedSolution = true;
              A.state.activeTab = "html";
              view.querySelectorAll("[data-lesson-tab]").forEach((t) => {
                t.classList.toggle("active", t.dataset.lessonTab === "html");
                t.setAttribute("aria-selected", String(t.dataset.lessonTab === "html"));
              });
              editor.value = A.state.draftHtml;
              refreshPreview();
              saveDraft();
              PQ.toast("Solution chargée. Lis-la, puis réessaie par toi-même.", "info");
            },
          },
        ],
      });
    };
    document.getElementById("solutionLesson")?.addEventListener("click", revealSolution);
    document.getElementById("revealLesson")?.addEventListener("click", revealSolution);

    let running = false;
    const renderQuiz = () => {
      const block = document.getElementById("lessonQuiz");
      if (!block || !Array.isArray(lesson.quiz) || !lesson.quiz.length) return;
      const prog = PQ.currentProgress();
      if (prog.quiz?.[lesson.id]) {
        block.classList.add("show", "is-done");
        block.innerHTML = `<div class="quiz-done"><span aria-hidden="true">🧠</span><div><b>Quiz éclair réussi</b><small>+5 XP gagnés. Tu sais expliquer ce que tu as codé, pas seulement le faire.</small></div></div>`;
        return;
      }
      if (!prog.completed?.[lesson.id]) {
        block.classList.remove("show");
        return;
      }
      const answered = lesson.quiz.map(() => false);
      block.classList.add("show");
      block.classList.remove("is-done");
      block.innerHTML = `
        <div class="quiz-head">
          <span class="quiz-ico" aria-hidden="true">🧠</span>
          <div><b>Quiz éclair · +5 XP</b><small>Une bonne réponse et c'est gagné. Si tu te trompes, lis l'explication et retente : c'est comme ça qu'on progresse.</small></div>
        </div>
        ${lesson.quiz
          .map(
            (item, qi) => `
          <div class="quiz-item" data-quiz="${qi}">
            <p class="quiz-q">${A.renderInline(item.q)}</p>
            <div class="quiz-options">
              ${item.options
                .map(
                  (opt, oi) =>
                    `<button class="quiz-option" type="button" data-q="${qi}" data-o="${oi}">${A.renderInline(opt)}</button>`
                )
                .join("")}
            </div>
            <p class="quiz-why" hidden></p>
          </div>`
          )
          .join("")}
        <p class="quiz-foot" hidden>✓ Compris ! <b>+5 XP</b> ajoutés.</p>`;
      block.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qi = Number(btn.dataset.q);
          const oi = Number(btn.dataset.o);
          const item = lesson.quiz[qi];
          const wrap = block.querySelector(`[data-quiz="${qi}"]`);
          if (!wrap || wrap.dataset.locked === "1") return;
          const why = wrap.querySelector(".quiz-why");
          if (oi !== item.answer) {
            btn.classList.add("wrong");
            PQ.sound("error");
            why.hidden = false;
            why.classList.remove("ok");
            why.innerHTML = `<b>Pas tout à fait.</b> ${A.renderInline(item.why)}`;
            return;
          }
          wrap.dataset.locked = "1";
          wrap.querySelectorAll(".quiz-option").forEach((b, i) => {
            b.disabled = true;
            if (i === item.answer) b.classList.add("correct");
          });
          why.hidden = false;
          why.classList.add("ok");
          why.innerHTML = `<b>Exact.</b> ${A.renderInline(item.why)}`;
          PQ.sound("success");
          answered[qi] = true;
          if (answered.every(Boolean)) {
            const res = PQ.markQuiz(lesson.id);
            const foot = block.querySelector(".quiz-foot");
            if (foot) {
              foot.hidden = false;
              foot.innerHTML = res?.already
                ? "✓ Quiz éclair déjà réussi."
                : "✓ Compris ! <b>+5 XP</b> ajoutés.";
              if (res?.badges?.length) {
                foot.innerHTML += ` Badge${res.badges.length > 1 ? "s" : ""} : ${res.badges
                  .map((b) => b.icon + " " + b.name)
                  .join(", ")}.`;
              }
            }
            PQ.confetti(40);
            if (!res?.already) PQ.toast("+5 XP · quiz éclair", "success", "Tu sais expliquer");
            A.updateShell();
            if (res?.levelUp) PQ.toast(`Niveau ${res.level} atteint. Continue comme ça !`, "success", "Level up");
          }
        });
      });
    };
    renderQuiz();

    const runTests = async () => {
      if (running) return;
      running = true;
      syncEditor();
      saveDraft();
      refreshPreview();
      A.state.attempts++;
      const btn = document.getElementById("verifyLesson");
      const btnBottom = document.getElementById("verifyLessonBottom");
      const status = document.getElementById("verifyStatus");
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Vérification…";
      }
      if (btnBottom) btnBottom.disabled = true;
      if (status) status.textContent = `Essai ${A.state.attempts}`;
      A.renderChecks(checksEl, lesson.challenge.checks);
      const results = await A.evaluateChecks(A.state.draftHtml, A.state.draftCss, lesson.challenge.checks);
      A.renderChecks(checksEl, lesson.challenge.checks, results);
      const passed = results.filter((r) => r.pass).length;
      if (status) status.textContent = `${passed}/${results.length} tests`;
      if (btn) {
        btn.disabled = false;
        btn.textContent = passed === results.length ? "Rejouer les tests" : "Vérifier mes tests";
      }
      if (btnBottom) btnBottom.disabled = false;
      if (passed === results.length) {
        const res = PQ.completeLesson(lesson, { attempts: A.state.attempts, usedSolution: A.state.usedSolution });
        PQ.sound("success");
        PQ.confetti(80);
        const statusChip = document.getElementById("lessonStatusChip");
        if (statusChip) statusChip.hidden = false;
        const banner = document.getElementById("lessonSuccess");
        if (banner) {
          banner.classList.add("show");
          banner.innerHTML = `<span class="success-ico">✓</span><div><b>Défi validé ! 🔥</b> ${res.first ? `+${res.xpGain} XP et +${res.crystalGain} cristaux.` : "Bien rejoué — tu gagnes +10 XP de pratique."}${res.badges?.length ? ` Badge${res.badges.length > 1 ? "s" : ""} : ${res.badges.map((b) => b.icon + " " + b.name).join(", ")}.` : ""} ${next ? "" : "Tu as terminé la dernière leçon. Respect."}</div>${next ? `<a class="btn btn-sm btn-primary" href="#/lecon/${next.id}">Suivant →</a>` : `<a class="btn btn-sm btn-primary" href="#/lab">Lab →</a>`}`;
        }
        if (res.first) PQ.toast(`+${res.xpGain} XP · +${res.crystalGain} cristaux`, "success", "Leçon validée");
        renderQuiz();
        const quizBlock = document.getElementById("lessonQuiz");
        if (quizBlock?.classList.contains("show")) {
          setTimeout(() => {
            const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
            quizBlock.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
          }, 450);
        }
        A.updateShell();
        if (res.levelUp) {
          PQ.toast(`Niveau ${res.level} atteint. Continue comme ça !`, "success", "Level up");
        }
      } else {
        PQ.sound("error");
        PQ.toast(`${results.length - passed} test${results.length - passed > 1 ? "s" : ""} à corriger. Lis le détail et réessaie.`, "error", "Presque !");
        if (A.state.attempts >= 2) document.getElementById("lessonHint")?.classList.add("show");
        setTimeout(() => {
          const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
          document.getElementById("lessonMission")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }, 350);
      }
      running = false;
    };
    document.getElementById("verifyLesson")?.addEventListener("click", runTests);
    document.getElementById("verifyLessonBottom")?.addEventListener("click", runTests);
  };

  /* ================= LAB ================= */
  const SNIPPETS_KEY = "pq_snippets_v1";
  const LAB_DRAFT_KEY = "pq_lab_draft_v1";

  A.getSnippets = () => {
    const all = PQ.read(SNIPPETS_KEY, {});
    return all[PQ.currentUser().id] || [];
  };
  A.saveSnippets = (snippets) => {
    const all = PQ.read(SNIPPETS_KEY, {});
    all[PQ.currentUser().id] = snippets.slice(0, 20);
    PQ.write(SNIPPETS_KEY, all);
  };

  A.renderLab = (view) => {
    if (!A.state.labLoaded) {
      const draft = PQ.read(LAB_DRAFT_KEY, null);
      const tpl = LAB_TEMPLATES[0];
      A.state.labHtml = draft?.html ?? tpl.html;
      A.state.labCss = draft?.css ?? tpl.css;
      A.state.labTab = "html";
      A.state.labLoaded = true;
    }
    const snippets = A.getSnippets();

    view.innerHTML = `
      <div class="view-head">
        <div>
          <p class="eyebrow">CODE LAB</p>
          <h1>Construis. Regarde. Recommence.</h1>
          <p class="sub">Un bac à sable HTML/CSS avec aperçu instantané. Pars d'un modèle, casse tout, comprends pourquoi.</p>
        </div>
        <div class="view-head-actions">
          <button class="btn btn-ghost btn-sm" type="button" id="labReset">Réinitialiser</button>
          <button class="btn btn-ghost btn-sm" type="button" id="labSave">Sauvegarder</button>
          <button class="btn btn-primary btn-sm" type="button" id="labDownload">Télécharger <span>↓</span></button>
        </div>
      </div>

      <section class="panel-card" style="margin-bottom:16px">
        <div class="panel-card-head"><h2>Modèles de départ</h2><span class="chip">Clique pour charger</span></div>
        <div class="template-row">
          ${LAB_TEMPLATES.map((tpl) => `<button class="template-btn" type="button" data-template="${tpl.id}"><i>${H(tpl.tag.slice(0, 3).toUpperCase())}</i><span><b>${H(tpl.name)}</b><small>${H(tpl.tag)}</small></span></button>`).join("")}
        </div>
      </section>

      <div class="lab-grid">
        <section class="lab-panel">
          <div class="lab-panel-head"><span class="dot"></span> Éditeur <span class="spacer"></span><span class="chip">AUTO-SAVE</span></div>
          <div class="lab-tabs" role="tablist" aria-label="Fichiers du lab">
            <button class="active" type="button" data-lab-tab="html" role="tab" aria-selected="true">index.html</button>
            <button type="button" data-lab-tab="css" role="tab" aria-selected="false">style.css</button>
          </div>
          <textarea class="lab-editor" id="labEditor" spellcheck="false" aria-label="Éditeur du lab" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
          <div class="lab-toolbar">
            <span class="mono">TAB = 2 ESPACES · APERÇU AUTO</span>
            <button class="btn btn-sm btn-ghost" type="button" id="labFullscreen">⛶ Plein écran</button>
            <button class="btn btn-sm btn-primary" type="button" id="labRun">▶ Exécuter</button>
          </div>
        </section>

        <section class="lab-panel">
          <div class="lab-panel-head"><span class="dot" style="background:var(--green)"></span> Aperçu <span class="spacer"></span><span class="chip chip-green">LIVE</span></div>
          <iframe class="lab-preview" id="labPreview" title="Aperçu du lab"></iframe>
        </section>
      </div>

      <section class="panel-card" style="margin-top:16px">
        <div class="panel-card-head"><h2>Tes snippets</h2><span class="chip">${snippets.length}/20</span></div>
        ${snippets.length
          ? `<div class="snippet-list">${snippets.map((s) => `<div class="snippet-row"><b>${H(s.name)}</b><small>${PQ.formatDate(s.date)}</small><button type="button" data-load-snippet="${s.id}" title="Charger">↗</button><button type="button" data-del-snippet="${s.id}" title="Supprimer">✕</button></div>`).join("")}</div>`
          : `<div class="empty-mini">Sauvegarde ton premier bout de code pour le retrouver ici.</div>`}
      </section>`;

    const editor = document.getElementById("labEditor");
    const frame = document.getElementById("labPreview");
    editor.value = A.state.labTab === "html" ? A.state.labHtml : A.state.labCss;
    frame.srcdoc = A.buildDoc(A.state.labHtml, A.state.labCss);

    let saveTimer = null;
    let previewTimer = null;
    const sync = () => {
      if (A.state.labTab === "html") A.state.labHtml = editor.value;
      else A.state.labCss = editor.value;
    };
    const persist = () => PQ.write(LAB_DRAFT_KEY, { html: A.state.labHtml, css: A.state.labCss });
    const preview = () => {
      frame.srcdoc = A.buildDoc(A.state.labHtml, A.state.labCss);
    };
    editor.addEventListener("input", () => {
      sync();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(persist, 400);
      clearTimeout(previewTimer);
      previewTimer = setTimeout(preview, 450);
    });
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
        sync();
        preview();
      }
    });
    view.querySelectorAll("[data-lab-tab]").forEach((tab) =>
      tab.addEventListener("click", () => {
        sync();
        A.state.labTab = tab.dataset.labTab;
        view.querySelectorAll("[data-lab-tab]").forEach((t) => {
          const active = t.dataset.labTab === A.state.labTab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        editor.value = A.state.labTab === "html" ? A.state.labHtml : A.state.labCss;
        editor.focus();
      })
    );
    document.getElementById("labRun")?.addEventListener("click", () => {
      sync();
      preview();
      PQ.sound("click");
    });
    document.getElementById("labFullscreen")?.addEventListener("click", () => frame.requestFullscreen?.());

    view.querySelectorAll("[data-template]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const tpl = LAB_TEMPLATES.find((t) => t.id === btn.dataset.template);
        if (!tpl) return;
        PQ.modal({
          title: `Charger « ${tpl.name} » ?`,
          body: '<p class="muted" style="font-size:13px">Le contenu actuel de l\'éditeur sera remplacé. Pense à sauvegarder si tu y tiens.</p>',
          actions: [
            { label: "Annuler", className: "btn-ghost" },
            {
              label: "Charger le modèle",
              className: "btn-primary",
              onClick: () => {
                A.state.labHtml = tpl.html;
                A.state.labCss = tpl.css;
                A.state.labTab = "html";
                persist();
                A.renderLab(view);
                PQ.toast(`Modèle « ${tpl.name} » chargé.`, "info");
              },
            },
          ],
        });
      })
    );

    document.getElementById("labReset")?.addEventListener("click", () => {
      const tpl = LAB_TEMPLATES[0];
      A.state.labHtml = tpl.html;
      A.state.labCss = tpl.css;
      A.state.labTab = "html";
      persist();
      A.renderLab(view);
      PQ.toast("Lab réinitialisé sur le modèle Carte de profil.", "info");
    });

    document.getElementById("labSave")?.addEventListener("click", () => {
      sync();
      PQ.modal({
        title: "Sauvegarder ce snippet",
        body: '<div class="field"><label for="snippetName">Nom du snippet</label><input class="input" id="snippetName" maxlength="40" placeholder="Ma carte néon" /></div>',
        actions: [
          { label: "Annuler", className: "btn-ghost" },
          {
            label: "Sauvegarder",
            className: "btn-primary",
            onClick: (root) => {
              const name = root.querySelector("#snippetName")?.value.trim() || "Sans titre";
              const list = A.getSnippets();
              list.unshift({ id: PQ.uid("snip"), name, html: A.state.labHtml, css: A.state.labCss, date: PQ.dayKey() });
              A.saveSnippets(list);
              PQ.toast(`« ${name} » sauvegardé.`, "success");
              A.renderLab(view);
            },
          },
        ],
      });
    });

    document.getElementById("labDownload")?.addEventListener("click", () => {
      sync();
      PQ.download("pixelquest-lab.html", A.buildDoc(A.state.labHtml, A.state.labCss), "text/html");
      PQ.toast("Fichier HTML téléchargé.", "info");
    });

    view.querySelectorAll("[data-load-snippet]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const snippet = A.getSnippets().find((s) => s.id === btn.dataset.loadSnippet);
        if (!snippet) return;
        A.state.labHtml = snippet.html;
        A.state.labCss = snippet.css;
        A.state.labTab = "html";
        persist();
        A.renderLab(view);
        PQ.toast(`Snippet « ${snippet.name} » chargé.`, "info");
      })
    );
    view.querySelectorAll("[data-del-snippet]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const list = A.getSnippets().filter((s) => s.id !== btn.dataset.delSnippet);
        A.saveSnippets(list);
        A.renderLab(view);
        PQ.toast("Snippet supprimé.", "info");
      })
    );
  };
})();
