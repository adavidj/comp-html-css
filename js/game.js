/* ============================================================
   PIXEL QUEST — Game engine: progression, streaks, teams
   ============================================================ */

(() => {
  const P = PQ;

  const defaultProgress = () => ({
    xp: 0,
    crystals: 0,
    streak: 0,
    lastActive: null,
    completed: {},
    quiz: {},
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
  });

  const normalizeProgress = (raw) => {
    const base = defaultProgress();
    const p = { ...base, ...(raw || {}) };
    p.completed = { ...(raw?.completed || {}) };
    p.quiz = { ...(raw?.quiz || {}) };
    p.notes = { ...(raw?.notes || {}) };
    p.drafts = { ...(raw?.drafts || {}) };
    p.cards = { ...(raw?.cards || {}) };
    p.sprints = { ...(raw?.sprints || {}) };
    p.activity = { ...(raw?.activity || {}) };
    p.badges = Array.isArray(raw?.badges) ? [...raw.badges] : [];
    p.daily = { ...base.daily, ...(raw?.daily || {}) };
    p.weekly = { ...base.weekly, ...(raw?.weekly || {}) };
    p.settings = { ...base.settings, ...(raw?.settings || {}) };
    const today = P.dayKey();
    if (p.daily.date !== today) {
      p.daily = { date: today, lessons: 0, cards: 0, xp: 0, challenges: 0, claimed: false };
    }
    const week = P.weekKey();
    if (p.weekly.start !== week) {
      p.weekly = { start: week, xp: 0 };
    }
    return p;
  };

  const getProgress = (userId) => {
    const id = userId || P.currentUser().id;
    const all = P.read(P.KEYS.progress, {});
    return normalizeProgress(all[id]);
  };

  const saveProgress = (progress, userId) => {
    const id = userId || P.currentUser().id;
    const all = P.read(P.KEYS.progress, {});
    all[id] = progress;
    P.write(P.KEYS.progress, all);
    if (window.PQ_CLOUD?.enabled) window.PQ_CLOUD.queuePush?.(id, progress);
    return progress;
  };

  const levelInfo = (xp = 0) => {
    const safeXp = Math.max(0, Number(xp) || 0);
    const level = Math.floor(Math.sqrt(safeXp / 50)) + 1;
    const base = 50 * (level - 1) ** 2;
    const next = 50 * level ** 2;
    const pct = Math.min(100, Math.max(0, ((safeXp - base) / (next - base)) * 100));
    return {
      level,
      title: P.LEVEL_TITLES[Math.min(level - 1, P.LEVEL_TITLES.length - 1)],
      current: safeXp - base,
      next: next - base,
      remaining: Math.max(0, next - safeXp),
      pct,
      totalNext: next,
    };
  };

  const touchStreak = (p) => {
    const today = P.dayKey();
    if (p.lastActive === today) return false;
    if (p.lastActive && P.daysBetween(p.lastActive, today) === 1) p.streak = (p.streak || 0) + 1;
    else p.streak = 1;
    p.lastActive = today;
    return true;
  };

  const award = (p, xp = 0, crystals = 0) => {
    const before = p.xp || 0;
    p.xp = before + xp;
    p.crystals = (p.crystals || 0) + crystals;
    p.weekly.xp = (p.weekly.xp || 0) + xp;
    p.daily.xp = (p.daily.xp || 0) + xp;
    const today = P.dayKey();
    p.activity[today] = (p.activity[today] || 0) + xp;
    touchStreak(p);
    const beforeLevel = levelInfo(before).level;
    const afterLevel = levelInfo(p.xp).level;
    return { xp, crystals, levelUp: afterLevel > beforeLevel, beforeLevel, afterLevel, totalXp: p.xp };
  };

  const checkBadges = () => {
    const p = getProgress();
    const newBadges = [];
    BADGES.forEach((badge) => {
      if (p.badges.includes(badge.id)) return;
      let unlocked = false;
      try {
        unlocked = badge.test(p);
      } catch {
        unlocked = false;
      }
      if (unlocked) {
        p.badges.push(badge.id);
        p.crystals = (p.crystals || 0) + badge.crystals;
        newBadges.push(badge);
      }
    });
    if (newBadges.length) {
      saveProgress(p);
      newBadges.forEach((badge) => {
        P.toast(`${badge.icon} ${badge.desc} · +${badge.crystals} cristaux`, "success", `Badge débloqué — ${badge.name}`);
        P.sound("level");
      });
      if (newBadges.length > 1) P.confetti(60);
    }
    return newBadges;
  };

  const addXp = (amount, { crystals = 0, silent = false, reason = "" } = {}) => {
    const p = getProgress();
    const result = award(p, Number(amount) || 0, Number(crystals) || 0);
    saveProgress(p);
    const badges = checkBadges();
    if (!silent) {
      P.toast(
        `+${result.xp} XP${result.crystals ? ` · +${result.crystals} cristaux` : ""}${reason ? ` · ${reason}` : ""}`,
        "success",
        result.levelUp ? `Niveau ${result.afterLevel} atteint !` : "Progression enregistrée"
      );
    }
    if (result.levelUp) P.sound("level");
    return { ...result, badges };
  };

  const completeLesson = (lesson, { attempts = 1, usedSolution = false } = {}) => {
    const p = getProgress();
    const existing = p.completed[lesson.id];
    const first = !existing;
    const replays = existing?.replays || 0;
    const xpGain = first ? lesson.xp : replays < 2 ? 10 : 0;
    const crystalGain = first ? 12 : 0;
    const result = award(p, xpGain, crystalGain);
    p.completed[lesson.id] = {
      date: P.dayKey(),
      xp: (existing?.xp || 0) + xpGain,
      attempts: (existing?.attempts || 0) + attempts,
      replays: replays + (first ? 0 : 1),
      usedSolution: usedSolution || existing?.usedSolution || false,
    };
    if (first) p.daily.lessons = (p.daily.lessons || 0) + 1;
    p.daily.challenges = (p.daily.challenges || 0) + 1;
    saveProgress(p);
    const badges = checkBadges();
    return {
      first,
      xpGain,
      crystalGain,
      levelUp: result.levelUp,
      level: result.afterLevel,
      badges,
      totalXp: result.totalXp,
    };
  };

  const markQuiz = (lessonId) => {
    const p = getProgress();
    if (!p.completed?.[lessonId]) return { ok: false, reason: "locked", bonus: 0, badges: [] };
    p.quiz = p.quiz || {};
    if (p.quiz[lessonId]) return { ok: true, already: true, bonus: 0, badges: [] };
    p.quiz[lessonId] = { date: P.dayKey() };
    const result = award(p, 5, 0);
    saveProgress(p);
    const badges = checkBadges();
    return {
      ok: true,
      already: false,
      bonus: 5,
      xp: result.totalXp,
      levelUp: result.levelUp,
      level: result.afterLevel,
      badges,
    };
  };

  const cardInterval = (level) => [0, 1, 3, 7, 14, 30][Math.min(5, Math.max(0, level))];

  const recordCardReview = (cardId, rating = "good") => {
    const p = getProgress();
    const current = p.cards[cardId] || { level: 0, reps: 0 };
    let level = current.level || 0;
    if (rating === "again") level = 0;
    else if (rating === "easy") level = Math.min(5, level + 2);
    else level = Math.min(5, level + 1);
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + cardInterval(level));
    p.cards[cardId] = {
      level,
      reps: (current.reps || 0) + 1,
      last: P.dayKey(),
      due: P.dayKey(dueDate),
    };
    p.daily.cards = (p.daily.cards || 0) + 1;
    const xpGain = p.daily.cards <= 20 ? 4 : 0;
    award(p, xpGain, 0);
    saveProgress(p);
    checkBadges();
    return { xpGain, level, due: p.cards[cardId].due };
  };

  const recordSprint = (sprint, { timeLeft = 0, timeTotal = 1, passed = true } = {}) => {
    const p = getProgress();
    const existing = p.sprints[sprint.id];
    const first = !existing?.passed;
    const speedBonus = first ? Math.round(sprint.xp * 0.2 * Math.max(0, Math.min(1, timeLeft / timeTotal))) : 0;
    const xpGain = first ? sprint.xp + speedBonus : 5;
    const crystalGain = first ? sprint.crystals : 1;
    const result = award(p, xpGain, crystalGain);
    p.sprints[sprint.id] = {
      passed: true,
      best: Math.min(existing?.best ?? Infinity, Math.max(0, timeTotal - timeLeft)),
      attempts: (existing?.attempts || 0) + 1,
      date: P.dayKey(),
    };
    p.daily.challenges = (p.daily.challenges || 0) + 1;
    saveProgress(p);
    const badges = checkBadges();
    return { first, xpGain, speedBonus, crystalGain, levelUp: result.levelUp, badges };
  };

  const dailyTasks = (p) => {
    const prog = p || getProgress();
    return [
      { id: "lesson", label: "Terminer une leçon", value: Math.min(prog.daily.lessons || 0, 1), target: 1, done: (prog.daily.lessons || 0) >= 1 },
      { id: "cards", label: "Réviser 5 flashcards", value: Math.min(prog.daily.cards || 0, 5), target: 5, done: (prog.daily.cards || 0) >= 5 },
      { id: "xp", label: "Gagner 100 XP aujourd'hui", value: Math.min(prog.daily.xp || 0, 100), target: 100, done: (prog.daily.xp || 0) >= 100 },
    ];
  };

  const claimDaily = () => {
    const p = getProgress();
    const tasks = dailyTasks(p);
    if (p.daily.claimed) return { ok: false, already: true, tasks };
    if (!tasks.every((t) => t.done)) return { ok: false, tasks };
    p.daily.claimed = true;
    const result = award(p, 30, 60);
    saveProgress(p);
    checkBadges();
    return { ok: true, xp: 30, crystals: 60, levelUp: result.levelUp, tasks };
  };

  const claimTeamQuest = () => {
    const p = getProgress();
    const team = p.teamId ? teamById(p.teamId) : null;
    if (!team) return { ok: false, reason: "team" };
    const stats = teamStats(team);
    if (stats.weeklyXp < stats.questTarget) return { ok: false, reason: "progress", stats };
    const week = P.weekKey();
    if (p.teamQuest && p.teamQuest.week === week && p.teamQuest.teamId === team.id) {
      return { ok: false, reason: "already" };
    }
    p.teamQuest = { week, teamId: team.id, date: P.dayKey() };
    const result = award(p, 0, 120);
    saveProgress(p);
    checkBadges();
    return { ok: true, crystals: 120, levelUp: result.levelUp, stats };
  };

  const getTeams = () => P.read(P.KEYS.teams, []);
  const saveTeams = (teams) => P.write(P.KEYS.teams, teams);
  const teamById = (id) => getTeams().find((t) => t.id === id) || null;

  const teamStats = (team) => {
    if (!team) return { xp: 0, weeklyXp: 0, members: [], questPct: 0, questTarget: 5000 };
    const users = P.getUsers();
    const members = (team.members || [])
      .map((id) => {
        const user = users.find((u) => u.id === id);
        if (!user) return null;
        const progress = getProgress(id);
        return {
          ...user,
          progress,
          levelInfo: levelInfo(progress.xp),
          weeklyXp: progress.weekly?.xp || 0,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.progress.xp - a.progress.xp);
    const xp = members.reduce((sum, m) => sum + (m.progress.xp || 0), 0);
    const weeklyXp = members.reduce((sum, m) => sum + (m.weeklyXp || 0), 0);
    const questTarget = team.questTarget || 5000;
    return {
      xp,
      weeklyXp,
      members,
      questTarget,
      questPct: Math.min(100, Math.round((weeklyXp / questTarget) * 100)),
      level: levelInfo(xp).level,
    };
  };

  const makeCode = () => {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    return code;
  };

  const createTeam = (name) => {
    if (window.PQ_CLOUD?.enabled) return window.PQ_CLOUD.createTeam(name);
    if (P.isGuest()) return { ok: false, reason: "guest" };
    const clean = String(name || "").trim();
    if (clean.length < 3) return { ok: false, reason: "name" };
    const p = getProgress();
    if (p.teamId) return { ok: false, reason: "already" };
    const teams = getTeams();
    let code = makeCode();
    while (teams.some((t) => t.code === code)) code = makeCode();
    const team = {
      id: P.uid("team"),
      name: clean.slice(0, 30),
      code,
      ownerId: P.currentUser().id,
      members: [P.currentUser().id],
      createdAt: Date.now(),
      messages: [],
      questTarget: 5000,
    };
    teams.push(team);
    saveTeams(teams);
    p.teamId = team.id;
    saveProgress(p);
    checkBadges();
    return { ok: true, team };
  };

  const joinTeam = (code) => {
    if (window.PQ_CLOUD?.enabled) return window.PQ_CLOUD.joinTeam(code);
    if (P.isGuest()) return { ok: false, reason: "guest" };
    const clean = String(code || "").trim().toUpperCase();
    const teams = getTeams();
    const team = teams.find((t) => t.code === clean);
    if (!team) return { ok: false, reason: "notfound" };
    if (team.members.length >= 8) return { ok: false, reason: "full" };
    const p = getProgress();
    if (p.teamId === team.id) return { ok: true, team, already: true };
    if (p.teamId) {
      const old = teams.find((t) => t.id === p.teamId);
      if (old) {
        old.members = old.members.filter((id) => id !== P.currentUser().id);
        if (!old.members.length) teams.splice(teams.indexOf(old), 1);
        else if (old.ownerId === P.currentUser().id) old.ownerId = old.members[0];
      }
    }
    if (!team.members.includes(P.currentUser().id)) team.members.push(P.currentUser().id);
    p.teamId = team.id;
    saveProgress(p);
    saveTeams(teams);
    checkBadges();
    return { ok: true, team };
  };

  const leaveTeam = () => {
    if (window.PQ_CLOUD?.enabled) return window.PQ_CLOUD.leaveTeam();
    const p = getProgress();
    const teams = getTeams();
    const team = teams.find((t) => t.id === p.teamId);
    if (!team) {
      p.teamId = null;
      saveProgress(p);
      return { ok: true };
    }
    team.members = team.members.filter((id) => id !== P.currentUser().id);
    if (!team.members.length) teams.splice(teams.indexOf(team), 1);
    else if (team.ownerId === P.currentUser().id) team.ownerId = team.members[0];
    p.teamId = null;
    saveProgress(p);
    saveTeams(teams);
    return { ok: true, team };
  };

  const postTeamMessage = (text) => {
    if (window.PQ_CLOUD?.enabled) return window.PQ_CLOUD.postTeamMessage(text);
    const clean = String(text || "").trim().slice(0, 280);
    if (!clean) return { ok: false };
    const p = getProgress();
    const teams = getTeams();
    const team = teams.find((t) => t.id === p.teamId);
    if (!team) return { ok: false };
    team.messages = team.messages || [];
    team.messages.push({
      id: P.uid("msg"),
      userId: P.currentUser().id,
      name: P.currentUser().name,
      text: clean,
      date: Date.now(),
    });
    if (team.messages.length > 60) team.messages = team.messages.slice(-60);
    saveTeams(teams);
    return { ok: true, message: team.messages[team.messages.length - 1] };
  };

  const leaderboard = (scope = "xp") => {
    const users = P.getUsers().filter((u) => !u.guest);
    return users
      .map((user) => {
        const progress = getProgress(user.id);
        return {
          user,
          progress,
          levelInfo: levelInfo(progress.xp),
          weeklyXp: progress.weekly?.xp || 0,
          isCurrent: user.id === P.currentUser().id,
        };
      })
      .sort((a, b) => (scope === "weekly" ? b.weeklyXp - a.weeklyXp : b.progress.xp - a.progress.xp))
      .map((row, index) => ({ ...row, rank: index + 1 }));
  };

  const teamLeaderboard = () =>
    getTeams()
      .map((team) => ({ team, stats: teamStats(team) }))
      .sort((a, b) => b.stats.weeklyXp - a.stats.weeklyXp || b.stats.xp - a.stats.xp)
      .map((row, index) => ({ ...row, rank: index + 1 }));

  const exportProgress = () => {
    const user = P.currentUser();
    const payload = {
      app: "pixel-quest",
      version: 1,
      exportedAt: new Date().toISOString(),
      user: { name: user.name, email: user.email },
      progress: getProgress(),
    };
    P.download(`pixelquest-${P.dayKey()}.json`, JSON.stringify(payload, null, 2));
    P.toast("Ta progression a été exportée en JSON.", "info");
  };

  const importProgress = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!data || !data.progress || typeof data.progress !== "object") throw new Error("Fichier invalide.");
          const p = normalizeProgress(data.progress);
          p.daily = { ...defaultProgress().daily };
          p.weekly = { start: P.weekKey(), xp: 0 };
          saveProgress(p);
          resolve(p);
          P.toast("Progression importée avec succès.", "success");
        } catch (err) {
          reject(err);
          P.toast("Impossible d'importer ce fichier.", "error");
        }
      };
      reader.onerror = () => reject(new Error("Lecture impossible."));
      reader.readAsText(file);
    });
  };

  const resetProgress = () => {
    saveProgress(defaultProgress());
    P.toast("Progression réinitialisée.", "info");
  };

  const badgeById = (id) => BADGES.find((b) => b.id === id);

  Object.assign(P, {
    defaultProgress,
    getProgress,
    saveProgress,
    currentProgress: () => getProgress(),
    levelInfo,
    touchStreak: () => {
      const p = getProgress();
      const changed = touchStreak(p);
      if (changed) saveProgress(p);
      return p.streak;
    },
    addXp,
    completeLesson,
    markQuiz,
    recordCardReview,
    recordSprint,
    dailyTasks,
    claimDaily,
    claimTeamQuest,
    checkBadges,
    getTeams,
    saveTeams,
    teamById,
    teamStats,
    createTeam,
    joinTeam,
    leaveTeam,
    postTeamMessage,
    leaderboard,
    teamLeaderboard,
    exportProgress,
    importProgress,
    resetProgress,
    badgeById,
  });
})();
