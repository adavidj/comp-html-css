/* ============================================================
   PIXEL QUEST — Core: storage, auth, UI primitives
   ============================================================ */

const PQ = (() => {
  const KEYS = {
    users: "pq_users_v1",
    session: "pq_session_v1",
    progress: "pq_progress_v1",
    teams: "pq_teams_v1",
    theme: "pq_theme_v1",
    pendingTeam: "pq_pending_team_v1",
  };

  const GUEST = {
    id: "guest",
    name: "Invité",
    email: "guest@pixelquest.local",
    guest: true,
    createdAt: Date.now(),
  };

  const LEVEL_TITLES = [
    "Curieux",
    "Apprenti",
    "Bricoleur",
    "Artisan",
    "Architecte",
    "Maître",
    "Légende",
    "Mythique",
  ];

  const AVATAR_GRADIENTS = [
    "linear-gradient(135deg,#ffb35f,#e6689b)",
    "linear-gradient(135deg,#54e6e0,#3d7bff)",
    "linear-gradient(135deg,#c6ff4a,#4ee6a0)",
    "linear-gradient(135deg,#9270ff,#ff5f9e)",
    "linear-gradient(135deg,#ffd35c,#ff8b5e)",
    "linear-gradient(135deg,#8f6bff,#54e6e0)",
  ];

  const read = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  };

  const uid = (prefix = "id") =>
    `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

  const dayKey = (d = new Date()) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const weekKey = (d = new Date()) => {
    const copy = new Date(d);
    const day = (copy.getDay() + 6) % 7;
    copy.setHours(0, 0, 0, 0);
    copy.setDate(copy.getDate() - day);
    return dayKey(copy);
  };

  const daysBetween = (a, b) => {
    if (!a || !b) return Infinity;
    const da = new Date(`${a}T12:00:00`);
    const db = new Date(`${b}T12:00:00`);
    return Math.round((db - da) / 86400000);
  };

  const escapeHtml = (str = "") =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const normalize = (str = "") =>
    String(str)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const initials = (name = "?") =>
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "?";

  const avatarFor = (user = {}) => {
    if (user.avatar) return user.avatar;
    const str = user.name || user.email || "?";
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
  };

  const formatNumber = (n = 0) => new Intl.NumberFormat("fr-FR").format(n);

  const formatDate = (value) => {
    if (!value) return "—";
    const d = typeof value === "number" ? new Date(value) : new Date(`${value}T12:00:00`);
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  };

  const relativeDate = (value) => {
    if (!value) return "—";
    const diff = daysBetween(dayKey(new Date(value)), dayKey());
    if (diff <= 0) return "aujourd'hui";
    if (diff === 1) return "hier";
    if (diff < 7) return `il y a ${diff} jours`;
    return formatDate(value);
  };

  /* ---------- Theme ---------- */
  const applyTheme = (theme) => {
    const next = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    write(KEYS.theme, next);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const isLight = next === "light";
      btn.setAttribute("aria-label", isLight ? "Passer au thème sombre" : "Passer au thème clair");
      btn.innerHTML = isLight
        ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
        : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "light" ? "#f7f4ec" : "#08070e");
  };

  const initTheme = () => {
    const saved = read(KEYS.theme, null);
    const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)").matches;
    applyTheme(saved || (prefersLight ? "light" : "dark"));
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
      });
    });
  };

  /* ---------- Sound ---------- */
  let audioCtx = null;
  const soundEnabled = () => {
    try {
      const p = PQ.getProgress(PQ.currentUser().id);
      return p.settings?.sound !== false;
    } catch {
      return true;
    }
  };
  const sound = (type = "click") => {
    if (!soundEnabled()) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const notes =
        type === "success" ? [523.25, 659.25, 783.99] : type === "level" ? [659.25, 880, 1046.5] : type === "error" ? [220, 174.61] : [392];
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type === "error" ? "sawtooth" : "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.055, now + i * 0.07 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.18);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.2);
      });
    } catch {
      /* audio unavailable */
    }
  };

  /* ---------- Toast ---------- */
  const toast = (message, type = "success", title = "") => {
    let stack = document.getElementById("toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    const icon = type === "error" ? "!" : type === "info" ? "i" : "✓";
    const heading = title || (type === "error" ? "Oups" : type === "info" ? "Info" : "Bien joué");
    el.innerHTML = `<span class="toast-icon" aria-hidden="true">${icon}</span><div><strong>${escapeHtml(
      heading
    )}</strong><span></span></div>`;
    el.querySelector("span:last-child").textContent = message;
    stack.appendChild(el);
    while (stack.children.length > 3) stack.firstElementChild.remove();
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 280);
    }, 3400);
  };

  /* ---------- Confetti ---------- */
  const confetti = (count = 70) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const layer = document.createElement("div");
    layer.className = "confetti-layer";
    const colors = ["#c6ff4a", "#9270ff", "#54e6e0", "#ff5f9e", "#ffd35c", "#4ee6a0"];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("i");
      piece.className = "confetti";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty("--dx", `${(Math.random() - 0.5) * 240}px`);
      piece.style.setProperty("--rot", `${Math.random() * 900 - 450}deg`);
      piece.style.setProperty("--dur", `${1.6 + Math.random() * 1.4}s`);
      piece.style.animationDelay = `${Math.random() * 0.3}s`;
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 3400);
  };

  /* ---------- Modal ---------- */
  let openModalCount = 0;
  const modal = ({ title = "", body = "", actions = [], className = "", closable = true, onOpen } = {}) => {
    const root = document.createElement("div");
    root.className = "modal show";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.innerHTML = `
      <div class="modal-card ${className}" role="document">
        ${closable ? '<button class="modal-close" type="button" aria-label="Fermer">×</button>' : ""}
        <div class="modal-content"></div>
      </div>`;
    const content = root.querySelector(".modal-content");
    content.innerHTML = body;
    if (title) {
      const h = document.createElement("h2");
      h.textContent = title;
      h.style.fontSize = "26px";
      h.style.marginBottom = "8px";
      content.prepend(h);
    }
    if (actions.length) {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-top:22px";
      actions.forEach((action) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn ${action.className || "btn-ghost"}`;
        btn.innerHTML = action.label;
        btn.addEventListener("click", () => {
          if (action.onClick) action.onClick(root);
          if (action.close !== false) close();
        });
        row.appendChild(btn);
      });
      content.appendChild(row);
    }
    const close = () => {
      root.classList.remove("show");
      setTimeout(() => root.remove(), 240);
      openModalCount = Math.max(0, openModalCount - 1);
      document.body.style.overflow = openModalCount ? "hidden" : "";
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (e) => {
      if (e.key === "Escape" && closable) close();
    };
    root.addEventListener("click", (e) => {
      if (e.target === root && closable) close();
    });
    root.querySelector(".modal-close")?.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(root);
    openModalCount++;
    document.body.style.overflow = "hidden";
    setTimeout(() => root.querySelector("input, button, textarea")?.focus(), 80);
    onOpen?.(root, close);
    return { root, close };
  };

  /* ---------- Auth storage ---------- */
  const getUsers = () => read(KEYS.users, []);
  const saveUsers = (users) => write(KEYS.users, users);
  const getSession = () => read(KEYS.session, null);
  const setSession = (userId) => (userId ? write(KEYS.session, userId) : localStorage.removeItem(KEYS.session));
  const isGuest = () => currentUser().guest === true;
  const currentUser = () => {
    const id = getSession();
    if (!id || id === "guest") return { ...GUEST };
    return getUsers().find((u) => u.id === id) || { ...GUEST };
  };

  const randomSalt = () => {
    try {
      const arr = new Uint8Array(16);
      crypto.getRandomValues(arr);
      return [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
    } catch {
      return Math.random().toString(36).slice(2) + Date.now().toString(36);
    }
  };

  const hashPassword = async (password, salt) => {
    const input = `${salt}:${password}`;
    try {
      if (window.crypto?.subtle) {
        const data = new TextEncoder().encode(input);
        const buf = await crypto.subtle.digest("SHA-256", data);
        return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {
      /* fallback below */
    }
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    return `${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
  };

  const signup = async ({ name, email, password }) => {
    if (window.PQ_CLOUD?.enabled) return window.PQ_CLOUD.signup({ name, email, password });
    const users = getUsers();
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (cleanName.length < 2) throw new Error("Ton prénom doit contenir au moins 2 caractères.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Cette adresse e-mail n'est pas valide.");
    if (users.some((u) => u.email === cleanEmail)) throw new Error("Un compte existe déjà avec cette adresse.");
    if (String(password || "").length < 6) throw new Error("Le mot de passe doit contenir au moins 6 caractères.");
    const salt = randomSalt();
    const user = {
      id: uid("usr"),
      name: cleanName,
      email: cleanEmail,
      salt,
      passHash: await hashPassword(password, salt),
      avatar: avatarFor({ name: cleanName }),
      createdAt: Date.now(),
    };
    users.push(user);
    saveUsers(users);
    migrateGuestProgress(user.id);
    setSession(user.id);
    dispatchAuth(user);
    return user;
  };

  const login = async ({ email, password }) => {
    if (window.PQ_CLOUD?.enabled) return window.PQ_CLOUD.login({ email, password });
    const users = getUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const user = users.find((u) => u.email === cleanEmail);
    if (!user) throw new Error("Aucun compte trouvé avec cette adresse.");
    const hash = await hashPassword(password, user.salt);
    if (hash !== user.passHash) throw new Error("Mot de passe incorrect.");
    setSession(user.id);
    dispatchAuth(user);
    return user;
  };

  const logout = () => {
    if (window.PQ_CLOUD?.enabled) window.PQ_CLOUD.logout();
    setSession(null);
    window.dispatchEvent(new CustomEvent("pq:logout"));
  };

  const continueAsGuest = () => {
    if (window.PQ_CLOUD?.enabled) window.PQ_CLOUD.signOutQuiet?.();
    setSession("guest");
    const user = { ...GUEST };
    dispatchAuth(user);
    return user;
  };

  const dispatchAuth = (user) => {
    window.dispatchEvent(new CustomEvent("pq:auth", { detail: user }));
  };

  const migrateGuestProgress = (userId) => {
    const all = read(KEYS.progress, {});
    if (!all.guest) return;
    const guest = all.guest;
    const existing = all[userId];
    if (!existing || Object.keys(existing.completed || {}).length === 0) {
      all[userId] = { ...guest };
    } else {
      all[userId].xp = Math.max(all[userId].xp || 0, guest.xp || 0);
      all[userId].crystals = Math.max(all[userId].crystals || 0, guest.crystals || 0);
      all[userId].completed = { ...(guest.completed || {}), ...(all[userId].completed || {}) };
      all[userId].notes = { ...(guest.notes || {}), ...(all[userId].notes || {}) };
      all[userId].drafts = { ...(guest.drafts || {}), ...(all[userId].drafts || {}) };
    }
    delete all.guest;
    write(KEYS.progress, all);
  };

  /* ---------- Auth modal ---------- */
  const openAuth = (mode = "signup", { onSuccess, redirect = true, message = "" } = {}) => {
    let activeMode = mode === "login" ? "login" : "signup";
    const { root, close } = modal({
      className: "auth-card",
      body: `
        <div class="auth-brand"><span class="brand-mark">&lt;/&gt;</span> pixelquest</div>
        <h2 id="auth-title"></h2>
        <p id="auth-sub"></p>
        ${message ? `<div class="form-error show" style="margin-bottom:14px;background:var(--violet-soft);color:var(--violet)">${escapeHtml(message)}</div>` : ""}
        <div class="auth-tabs" role="tablist">
          <button type="button" data-auth-tab="signup" role="tab">Créer un compte</button>
          <button type="button" data-auth-tab="login" role="tab">Se connecter</button>
        </div>
        <form class="auth-form" novalidate>
          <div class="field" data-name-field>
            <label for="auth-name">Prénom ou pseudo</label>
            <input class="input" id="auth-name" name="name" autocomplete="nickname" placeholder="Nova" maxlength="32" />
          </div>
          <div class="field">
            <label for="auth-email">Adresse e-mail</label>
            <input class="input" id="auth-email" name="email" type="email" autocomplete="email" placeholder="toi@exemple.com" />
          </div>
          <div class="field">
            <label for="auth-password">Mot de passe</label>
            <input class="input" id="auth-password" name="password" type="password" autocomplete="current-password" placeholder="6 caractères minimum" />
          </div>
          <div class="form-error" role="alert"></div>
          <button class="btn btn-primary btn-block" type="submit" data-submit></button>
        </form>
        <div class="auth-switch">
          <span data-switch-text></span>
          <button type="button" data-switch></button>
        </div>
        <button class="auth-guest" type="button" data-guest>Continuer sans compte (progression locale)</button>
        <p class="form-note" style="margin-top:12px;text-align:center">Tes données restent dans ce navigateur. Aucun serveur, aucun tracker.</p>
      `,
      onOpen: (rootEl) => {
        const form = rootEl.querySelector("form");
        const error = rootEl.querySelector(".form-error[role='alert']");
        const title = rootEl.querySelector("#auth-title");
        const sub = rootEl.querySelector("#auth-sub");
        const submit = rootEl.querySelector("[data-submit]");
        const nameField = rootEl.querySelector("[data-name-field]");
        const switchText = rootEl.querySelector("[data-switch-text]");
        const switchBtn = rootEl.querySelector("[data-switch]");
        const tabs = rootEl.querySelectorAll("[data-auth-tab]");

        const sync = () => {
          const isLogin = activeMode === "login";
          tabs.forEach((t) => {
            const active = t.dataset.authTab === activeMode;
            t.classList.toggle("active", active);
            t.setAttribute("aria-selected", active ? "true" : "false");
          });
          nameField.style.display = isLogin ? "none" : "";
          title.textContent = isLogin ? "Content de te revoir." : "Crée ton profil de joueur.";
          sub.textContent = isLogin
            ? "Retrouve ta progression, tes badges et ton équipe."
            : "20 secondes. Pas de carte bancaire. Tu peux changer d'avis.";
          submit.textContent = isLogin ? "Se connecter" : "Créer mon compte";
          switchText.textContent = isLogin ? "Pas encore de compte ?" : "Déjà un compte ?";
          switchBtn.textContent = isLogin ? "S'inscrire" : "Se connecter";
          error.classList.remove("show");
        };

        tabs.forEach((tab) =>
          tab.addEventListener("click", () => {
            activeMode = tab.dataset.authTab;
            sync();
            rootEl.querySelector("input:not([type=hidden])")?.focus();
          })
        );
        switchBtn.addEventListener("click", () => {
          activeMode = activeMode === "login" ? "signup" : "login";
          sync();
        });
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          error.classList.remove("show");
          submit.disabled = true;
          const original = submit.textContent;
          submit.textContent = activeMode === "login" ? "Connexion…" : "Création…";
          try {
            const data = Object.fromEntries(new FormData(form));
            const user = activeMode === "login" ? await login(data) : await signup(data);
            sound("success");
            close();
            toast(activeMode === "login" ? `Ravi de te revoir, ${user.name} !` : `Bienvenue, ${user.name} ! Ton aventure commence.`);
            if (onSuccess) onSuccess(user);
            else if (redirect) window.location.href = "app.html#/dashboard";
          } catch (err) {
            error.textContent = err.message || "Une erreur est survenue.";
            error.classList.add("show");
            sound("error");
            submit.disabled = false;
            submit.textContent = original;
          }
        });
        rootEl.querySelector("[data-guest]").addEventListener("click", () => {
          continueAsGuest();
          close();
          toast("Mode invité activé. Ta progression est sauvegardée sur ce navigateur.", "info");
          if (onSuccess) onSuccess(currentUser());
          else if (redirect) window.location.href = "app.html#/dashboard";
        });
        sync();
      },
    });
    return { root, close };
  };

  const requireAccount = (message = "Crée un compte gratuit pour utiliser cette fonctionnalité.") => {
    if (!isGuest()) return true;
    openAuth("signup", { message });
    return false;
  };

  /* ---------- Misc UI ---------- */
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copié dans le presse-papiers.");
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      toast("Copié dans le presse-papiers.");
      return true;
    }
  };

  const download = (filename, content, type = "application/json") => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const parseRoute = () => {
    const hash = location.hash.replace(/^#\/?/, "");
    const [pathPart, queryPart] = hash.split("?");
    const segments = pathPart.split("/").filter(Boolean);
    const query = Object.fromEntries(new URLSearchParams(queryPart || ""));
    return { path: segments[0] || "dashboard", sub: segments[1] || "", query };
  };

  const setPendingTeam = (code) => code && write(KEYS.pendingTeam, code);
  const getPendingTeam = () => {
    const code = read(KEYS.pendingTeam, null);
    if (code) localStorage.removeItem(KEYS.pendingTeam);
    return code;
  };

  return {
    KEYS,
    GUEST,
    LEVEL_TITLES,
    AVATAR_GRADIENTS,
    read,
    write,
    uid,
    dayKey,
    weekKey,
    daysBetween,
    escapeHtml,
    normalize,
    initials,
    avatarFor,
    formatNumber,
    formatDate,
    relativeDate,
    applyTheme,
    initTheme,
    sound,
    soundEnabled,
    toast,
    confetti,
    modal,
    getUsers,
    saveUsers,
    getSession,
    setSession,
    currentUser,
    isGuest,
    signup,
    login,
    logout,
    continueAsGuest,
    openAuth,
    requireAccount,
    copyText,
    download,
    parseRoute,
    setPendingTeam,
    getPendingTeam,
    // Attached by game.js
    getProgress: () => ({}),
    saveProgress: () => {},
    currentProgress: () => ({}),
    levelInfo: () => ({ level: 1, title: "Curieux", pct: 0, current: 0, next: 50, remaining: 50 }),
    addXp: () => ({}),
    completeLesson: () => ({}),
    recordCardReview: () => ({}),
    recordSprint: () => ({}),
    claimDaily: () => ({}),
    checkBadges: () => [],
    touchStreak: () => {},
    getTeams: () => [],
    teamById: () => null,
    createTeam: () => {},
    joinTeam: () => {},
    leaveTeam: () => {},
    teamStats: () => ({ xp: 0, weeklyXp: 0, members: [], questPct: 0 }),
    leaderboard: () => [],
    teamLeaderboard: () => [],
    postTeamMessage: () => {},
    exportProgress: () => {},
    importProgress: () => {},
    resetProgress: () => {},
  };
})();

window.PQ = PQ;
