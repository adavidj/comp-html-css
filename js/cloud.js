/* ============================================================
   PIXEL QUEST — Cloud sync (Supabase, optionnel)
   ------------------------------------------------------------
   - Si js/config.js contient une URL + une clé anon, le mode
     cloud s'active : vrais comptes, progression synchronisée,
     équipes, classement et espace Coach.
   - Sinon, l'application reste exactement en mode local-first.
   ============================================================ */

window.PQ_CLOUD = (() => {
  const P = window.PQ;
  const cfg = window.PQ_CONFIG || {};
  const enabled = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const COACH_EMAILS = (cfg.coachEmails || []).map((e) => String(e).toLowerCase());

  let sb = null;
  let initialized = false;
  let authUser = null;
  let profilesCache = [];
  let pushTimer = null;
  let pendingPush = null;
  let pollTimer = null;
  let loading = null;

  /* ---------- Helpers ---------- */
  const makeCode = () => {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    return code;
  };

  // Repli si game.js n'est pas chargé (ex. page d'accueil légère).
  const defaultProgress = () =>
    typeof P.defaultProgress === "function"
      ? P.defaultProgress()
      : {
          xp: 0,
          crystals: 0,
          streak: 0,
          lastActive: null,
          completed: {},
          notes: {},
          drafts: {},
          cards: {},
          badges: [],
          sprints: {},
          teamId: null,
          activity: {},
          daily: { date: P.dayKey(), lessons: 0, cards: 0, xp: 0, challenges: 0, claimed: false },
          weekly: { start: P.weekKey(), xp: 0 },
          teamQuest: null,
          settings: { sound: true },
          onboarded: false,
          createdAt: Date.now(),
        };

  const clearSupabaseTokens = () => {
    try {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("sb-") && key.includes("auth-token")) localStorage.removeItem(key);
      });
    } catch {
      /* ignore */
    }
  };

  const mapError = (error) => {    const msg = String(error?.message || error || "").toLowerCase();
    if (msg.includes("invalid login credentials")) return "Adresse e-mail ou mot de passe incorrect.";
    if (msg.includes("user already registered") || msg.includes("already been registered")) return "Un compte existe déjà avec cette adresse.";
    if (msg.includes("password should be at least")) return "Le mot de passe doit contenir au moins 6 caractères.";
    if (msg.includes("unable to validate email")) return "Cette adresse e-mail n'est pas valide.";
    if (msg.includes("email not confirmed")) return "Confirme d'abord ton adresse e-mail, puis connecte-toi.";
    if (msg.includes("rate limit")) return "Trop de tentatives. Réessaie dans une minute.";
    return error?.message || "Une erreur est survenue avec le serveur.";
  };

  const loadSupabase = () => {
    if (window.supabase?.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-pq-supabase]');
      if (existing) {
        existing.addEventListener("load", resolve);
        existing.addEventListener("error", () => reject(new Error("Supabase indisponible.")));
        return;
      }
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.async = true;
      script.dataset.pqSupabase = "1";
      script.onload = resolve;
      script.onerror = () => reject(new Error("Impossible de charger Supabase."));
      document.head.appendChild(script);
    });
  };

  const init = () => {
    if (!enabled) return Promise.resolve(false);
    if (initialized) return Promise.resolve(true);
    if (loading) return loading;
    loading = (async () => {
      await loadSupabase();
      if (!window.supabase?.createClient) throw new Error("Client Supabase introuvable.");
      sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      });
      initialized = true;
      const { data } = await sb.auth.getSession();
      authUser = data?.session?.user || null;
      if (authUser) await hydrate(authUser);
      return true;
    })();
    return loading;
  };

  /* ---------- Local cache ---------- */
  const localUser = (user) => {
    const row = profilesCache.find((p) => p.id === user.id);
    const name = user.user_metadata?.name || row?.name || String(user.email || "").split("@")[0] || "Joueur";
    return {
      id: user.id,
      name,
      email: user.email,
      avatar: P.avatarFor({ name }),
      createdAt: Date.parse(user.created_at) || Date.now(),
    };
  };

  const toLocalProfile = (row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    avatar: P.avatarFor({ name: row.name }),
    createdAt: Date.parse(row.created_at || "") || Date.now(),
  });

  const syncProfiles = async ({ includeSelf = true } = {}) => {
    if (!sb) return [];
    const { data, error } = await sb
      .from("profiles")
      .select("id,name,email,xp,crystals,streak,lessons_done,weekly_xp,last_active,progress,updated_at,created_at")
      .order("xp", { ascending: false });
    if (error) throw error;
    profilesCache = data || [];

    // Cache des comptes (pour le classement / les équipes).
    P.saveUsers(profilesCache.map(toLocalProfile));

    // Cache des progressions (pour l'affichage synchrone).
    const all = P.read(P.KEYS.progress, {});
    profilesCache.forEach((row) => {
      if (!includeSelf && authUser && row.id === authUser.id) return;
      const remote = row.progress && typeof row.progress === "object" && Object.keys(row.progress).length ? row.progress : null;
      if (remote) all[row.id] = remote;
      else if (!all[row.id]) all[row.id] = {};
    });
    P.write(P.KEYS.progress, all);
    return profilesCache;
  };

  const syncTeams = async () => {
    if (!sb) return [];
    const [teamsRes, membersRes, msgsRes] = await Promise.all([
      sb.from("teams").select("id,name,code,owner_id,quest_target,created_at"),
      sb.from("team_members").select("team_id,user_id"),
      sb.from("messages").select("id,team_id,user_id,name,text,created_at").order("created_at", { ascending: true }).limit(800),
    ]);
    if (teamsRes.error) throw teamsRes.error;
    if (membersRes.error) throw membersRes.error;
    if (msgsRes.error) throw msgsRes.error;

    const members = membersRes.data || [];
    const messages = msgsRes.data || [];
    const teams = (teamsRes.data || []).map((t) => ({
      id: t.id,
      name: t.name,
      code: t.code,
      ownerId: t.owner_id,
      members: members.filter((m) => m.team_id === t.id).map((m) => m.user_id),
      createdAt: Date.parse(t.created_at) || Date.now(),
      questTarget: t.quest_target || 5000,
      messages: messages
        .filter((m) => m.team_id === t.id)
        .map((m) => ({ id: m.id, userId: m.user_id, name: m.name, text: m.text, date: Date.parse(m.created_at) })),
    }));
    P.write(P.KEYS.teams, teams);
    return teams;
  };

  /* ---------- Progress push ---------- */
  const pushNow = async (userId, progress, name, email) => {
    if (!sb || !authUser) return;
    const payload = {
      id: userId,
      name: name || P.currentUser().name,
      email: email || authUser.email || "",
      xp: Number(progress.xp) || 0,
      crystals: Number(progress.crystals) || 0,
      streak: Number(progress.streak) || 0,
      lessons_done: Object.keys(progress.completed || {}).length,
      weekly_xp: Number(progress.weekly?.xp) || 0,
      last_active: P.dayKey(),
      progress,
      updated_at: new Date().toISOString(),
    };
    const { error } = await sb.from("profiles").upsert(payload, { onConflict: "id" });
    if (error) console.warn("Pixel Quest — synchronisation :", error.message);
  };

  const queuePush = (userId, progress) => {
    if (!enabled || !authUser || userId !== authUser.id) return;
    pendingPush = { userId, progress };
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      const job = pendingPush;
      pendingPush = null;
      if (job) pushNow(job.userId, job.progress);
    }, 650);
  };

  /* ---------- Auth ---------- */
  const hydrate = async (user) => {
    authUser = user;
    const { data: row, error } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (error) throw error;
    if (!row) {
      const progress = defaultProgress();
      await pushNow(user.id, progress, user.user_metadata?.name || user.email, user.email);
    }
    await syncProfiles({ includeSelf: true });
    P.setSession(user.id);
    const local = localUser(user);
    window.dispatchEvent(new CustomEvent("pq:auth", { detail: local }));
    return local;
  };

  const signup = async ({ name, email, password }) => {
    await init();
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (cleanName.length < 2) throw new Error("Ton prénom doit contenir au moins 2 caractères.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Cette adresse e-mail n'est pas valide.");
    if (String(password || "").length < 6) throw new Error("Le mot de passe doit contenir au moins 6 caractères.");

    const { data, error } = await sb.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { name: cleanName } },
    });
    if (error) throw new Error(mapError(error));
    if (!data.session) {
      throw new Error("Compte créé ! Vérifie ton e-mail pour confirmer ton adresse, puis connecte-toi.");
    }

    authUser = data.user;
    // Migration du parcours invité.
    const all = P.read(P.KEYS.progress, {});
    const guest = all.guest;
    const progress = guest ? { ...defaultProgress(), ...guest } : defaultProgress();
    delete all.guest;
    all[data.user.id] = progress;
    P.write(P.KEYS.progress, all);

    await pushNow(data.user.id, progress, cleanName, cleanEmail);
    await syncProfiles({ includeSelf: true });
    P.setSession(data.user.id);
    const user = localUser(data.user);
    window.dispatchEvent(new CustomEvent("pq:auth", { detail: user }));
    return user;
  };

  const login = async ({ email, password }) => {
    await init();
    const { data, error } = await sb.auth.signInWithPassword({
      email: String(email || "").trim().toLowerCase(),
      password,
    });
    if (error) throw new Error(mapError(error));
    authUser = data.user;
    return hydrate(data.user);
  };

  const logout = async () => {
    clearSupabaseTokens();
    try {
      await sb?.auth.signOut();
    } catch {
      /* ignore */
    }
    authUser = null;
    profilesCache = [];
  };

  const signOutQuiet = () => {
    clearSupabaseTokens();
    try {
      sb?.auth.signOut();
    } catch {
      /* ignore */
    }
    authUser = null;
  };

  /* ---------- Teams ---------- */
  const teamFromCache = (id) => P.getTeams().find((t) => t.id === id) || null;

  const leaveTeamInternal = async (teamId) => {
    if (!sb || !authUser || !teamId) return;
    const { data: teamRow } = await sb.from("teams").select("owner_id").eq("id", teamId).maybeSingle();
    await sb.from("team_members").delete().eq("team_id", teamId).eq("user_id", authUser.id);
    if (teamRow?.owner_id === authUser.id) {
      const { data: remaining } = await sb.from("team_members").select("user_id").eq("team_id", teamId);
      if (!remaining || !remaining.length) await sb.from("teams").delete().eq("id", teamId);
      else await sb.from("teams").update({ owner_id: remaining[0].user_id }).eq("id", teamId);
    }
  };

  const createTeam = async (name) => {
    await init();
    if (!authUser) return { ok: false, reason: "guest" };
    const clean = String(name || "").trim();
    if (clean.length < 3) return { ok: false, reason: "name" };
    const p = P.getProgress();
    if (p.teamId) return { ok: false, reason: "already" };

    let lastError = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = makeCode();
      const { data, error } = await sb
        .from("teams")
        .insert({ name: clean.slice(0, 30), code, owner_id: authUser.id })
        .select()
        .single();
      if (!error) {
        await sb.from("team_members").insert({ team_id: data.id, user_id: authUser.id });
        p.teamId = data.id;
        P.saveProgress(p);
        await syncTeams();
        return { ok: true, team: teamFromCache(data.id) };
      }
      lastError = error;
      if (!String(error.message || "").toLowerCase().includes("duplicate")) break;
    }
    console.warn("Pixel Quest — création d'équipe :", lastError?.message);
    return { ok: false, reason: "error", error: lastError };
  };

  const joinTeam = async (code) => {
    await init();
    if (!authUser) return { ok: false, reason: "guest" };
    const clean = String(code || "").trim().toUpperCase();
    const { data: team, error } = await sb.from("teams").select("*").eq("code", clean).maybeSingle();
    if (error || !team) return { ok: false, reason: "notfound" };

    const { count } = await sb.from("team_members").select("*", { count: "exact", head: true }).eq("team_id", team.id);
    if ((count || 0) >= 8) return { ok: false, reason: "full" };

    const p = P.getProgress();
    if (p.teamId === team.id) {
      await syncTeams();
      return { ok: true, team: teamFromCache(team.id), already: true };
    }
    if (p.teamId) await leaveTeamInternal(p.teamId);

    const { error: joinError } = await sb.from("team_members").insert({ team_id: team.id, user_id: authUser.id });
    if (joinError) {
      console.warn("Pixel Quest — rejoindre :", joinError.message);
      return { ok: false, reason: "error", error: joinError };
    }
    p.teamId = team.id;
    P.saveProgress(p);
    await syncTeams();
    return { ok: true, team: teamFromCache(team.id) };
  };

  const leaveTeam = async () => {
    await init();
    if (!authUser) return { ok: false, reason: "guest" };
    const p = P.getProgress();
    if (!p.teamId) return { ok: true };
    await leaveTeamInternal(p.teamId);
    p.teamId = null;
    P.saveProgress(p);
    await syncTeams();
    return { ok: true };
  };

  const postTeamMessage = async (text) => {
    await init();
    if (!authUser) return { ok: false, reason: "guest" };
    const clean = String(text || "").trim().slice(0, 280);
    if (!clean) return { ok: false, reason: "empty" };
    const p = P.getProgress();
    if (!p.teamId) return { ok: false, reason: "team" };
    const { data, error } = await sb
      .from("messages")
      .insert({ team_id: p.teamId, user_id: authUser.id, name: P.currentUser().name, text: clean })
      .select()
      .single();
    if (error) {
      console.warn("Pixel Quest — message :", error.message);
      return { ok: false, reason: "error", error };
    }
    await syncTeams();
    return { ok: true, message: { id: data.id, userId: data.user_id, name: data.name, text: data.text, date: Date.parse(data.created_at) } };
  };

  /* ---------- Coach ---------- */
  const isCoach = () => {
    if (!enabled || !authUser) return false;
    return COACH_EMAILS.includes(String(authUser.email || "").toLowerCase());
  };

  const fetchProfiles = async () => {
    await init();
    await syncProfiles({ includeSelf: true });
    return profilesCache.map((row) => {
      const prog = row.progress && typeof row.progress === "object" ? row.progress : {};
      const weekXp = prog.weekly?.start === P.weekKey() ? Number(prog.weekly.xp) || 0 : 0;
      const xp = Number(prog.xp ?? row.xp) || 0;
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        xp,
        crystals: Number(prog.crystals ?? row.crystals) || 0,
        streak: Number(prog.streak ?? row.streak) || 0,
        lessonsDone: Object.keys(prog.completed || {}).length || Number(row.lessons_done) || 0,
        quizzes: Object.keys(prog.quiz || {}).length,
        weeklyXp: weekXp,
        lastActive: prog.lastActive || row.last_active,
        updatedAt: row.updated_at,
        level: P.levelInfo(xp),
      };
    });
  };

  const refresh = async () => {
    await init();
    await syncProfiles({ includeSelf: false });
    await syncTeams();
    window.dispatchEvent(new CustomEvent("pq:cloud"));
  };

  const startPolling = () => {
    if (!enabled || pollTimer) return;
    pollTimer = setInterval(() => {
      if (!authUser || document.hidden) return;
      refresh().catch(() => {});
    }, 25000);
  };

  return {
    enabled,
    init,
    signup,
    login,
    logout,
    signOutQuiet,
    queuePush,
    syncProfiles,
    syncTeams,
    createTeam,
    joinTeam,
    leaveTeam,
    postTeamMessage,
    isCoach,
    fetchProfiles,
    refresh,
    startPolling,
    get user() {
      return authUser;
    },
  };
})();

if (window.PQ) window.PQ.cloud = window.PQ_CLOUD;
