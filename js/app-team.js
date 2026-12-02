/* ============================================================
   PIXEL QUEST — Team, leaderboard & profile views
   ============================================================ */

(() => {
  const A = App;
  const H = (s) => PQ.escapeHtml(s);

  const avatar = (user, cls = "") =>
    `<span class="avatar ${cls}" style="--av:${PQ.avatarFor(user)}">${H(PQ.initials(user.name))}</span>`;

  /* ================= TEAM ================= */
  A.renderTeam = (view) => {
    if (PQ.isGuest()) {
      view.innerHTML = `
        <div class="view-head">
          <div>
            <p class="eyebrow">ÉQUIPE</p>
            <h1>Apprendre ensemble change tout.</h1>
            <p class="sub">Crée une équipe, invite jusqu'à 8 personnes et suivez votre progression commune. La quête hebdomadaire se remplit avec les XP de toute l'équipe.</p>
          </div>
        </div>
        <section class="team-empty">
          <div class="team-form-card">
            <span class="chip chip-violet">COMPTE REQUIS</span>
            <h2>Crée ton compte joueur</h2>
            <p>Les équipes sont liées à un compte ${PQ.cloud?.enabled ? "du club" : "local"}. Ton parcours invité sera transféré automatiquement, sans rien perdre.</p>
            <button class="btn btn-primary btn-block" type="button" id="teamSignup">Créer mon compte gratuit</button>
            <p style="margin-top:12px;margin-bottom:0;font-size:10px;color:var(--muted-2)">Aucune carte bancaire. Aucun serveur. Tout reste dans ce navigateur.</p>
          </div>
          <div class="team-form-card">
            <span class="chip">DÉJÀ UN COMPTE ?</span>
            <h2>Se connecter</h2>
            <p>Retrouve ton équipe, tes badges et ta progression sauvegardée.</p>
            <button class="btn btn-ghost btn-block" type="button" id="teamLogin">Se connecter</button>
          </div>
        </section>`;
      document.getElementById("teamSignup")?.addEventListener("click", () =>
        PQ.openAuth("signup", {
          message: "Ton parcours invité sera transféré vers ton nouveau compte.",
          onSuccess: () => {
            App.updateShell();
            App.render();
          },
        })
      );
      document.getElementById("teamLogin")?.addEventListener("click", () =>
        PQ.openAuth("login", {
          onSuccess: () => {
            App.updateShell();
            App.render();
          },
        })
      );
      return;
    }

    const p = PQ.currentProgress();
    const team = p.teamId ? PQ.teamById(p.teamId) : null;

    if (!team) {
      view.innerHTML = `
        <div class="view-head">
          <div>
            <p class="eyebrow">ÉQUIPE</p>
            <h1>Apprendre ensemble change tout.</h1>
            <p class="sub">Crée une équipe, invite jusqu'à 8 personnes et suivez votre progression commune. La quête hebdomadaire se remplit avec les XP de toute l'équipe.</p>
          </div>
        </div>
        <section class="team-empty">
          <div class="team-form-card">
            <span class="chip chip-lime">CRÉER</span>
            <h2>Fonder une équipe</h2>
            <p>Choisis un nom, reçois un code d'invitation à 6 caractères et partage-le. Tu deviens le capitaine.</p>
            <div class="field">
              <label for="teamName">Nom de l'équipe</label>
              <input class="input" id="teamName" maxlength="30" placeholder="Les Flexbox Ninjas" autocomplete="off" />
            </div>
            <button class="btn btn-primary" type="button" id="createTeamBtn">Créer mon équipe <span>→</span></button>
          </div>
          <div class="team-form-card">
            <span class="chip chip-cyan">REJOINDRE</span>
            <h2>Entrer avec un code</h2>
            <p>Un ami t'a envoyé un code à 6 caractères ? Colle-le ici pour rejoindre son équipe.</p>
            <div class="field">
              <label for="teamCode">Code d'invitation</label>
              <input class="input mono-input" id="teamCode" maxlength="6" placeholder="ABC123" autocomplete="off" spellcheck="false" />
            </div>
            <button class="btn btn-ghost" type="button" id="joinTeamBtn">Rejoindre l'équipe</button>
          </div>
        </section>
        <section class="panel-card" style="margin-top:16px;max-width:820px;margin-inline:auto">
          <div class="panel-card-head"><h2>Comment fonctionne l'équipe ?</h2><span class="chip">${PQ.cloud?.enabled ? "CLUB" : "LOCAL"}</span></div>
          <div class="loop-steps" style="margin:0">
            <div class="loop-step"><span class="loop-num">01</span><div><b>Une quête commune</b><p>5 000 XP d'équipe par semaine, tous membres confondus.</p></div></div>
            <div class="loop-step"><span class="loop-num">02</span><div><b>Un classement d'équipes</b><p>${PQ.cloud?.enabled ? "Les équipes du club sont classées chaque semaine." : "Les équipes de ce navigateur sont classées chaque semaine."}</p></div></div>
            <div class="loop-step"><span class="loop-num">03</span><div><b>Un fil d'équipe</b><p>Encouragez-vous, partagez une astuce, célébrez un badge.</p></div></div>
          </div>
        </section>`;
      const create = async () => {
        const name = document.getElementById("teamName")?.value || "";
        const res = await PQ.createTeam(name);
        if (!res.ok) {
          if (res.reason === "name") PQ.toast("Le nom doit contenir au moins 3 caractères.", "error");
          else PQ.toast("Impossible de créer l'équipe pour le moment.", "error");
          return;
        }
        PQ.confetti(70);
        PQ.sound("level");
        PQ.toast(`Équipe « ${res.team.name} » créée. Code : ${res.team.code}`, "success", "Bienvenue capitaine");
        App.updateShell();
        A.renderTeam(view);
      };
      const join = async () => {
        const code = (document.getElementById("teamCode")?.value || "").trim().toUpperCase();
        if (code.length !== 6) {
          PQ.toast("Un code d'équipe contient 6 caractères.", "error");
          return;
        }
        const res = await PQ.joinTeam(code);
        if (!res.ok) {
          const messages = {
            notfound: "Aucune équipe ne correspond à ce code.",
            full: "Cette équipe est déjà complète (8 membres).",
            guest: "Crée un compte pour rejoindre une équipe.",
          };
          PQ.toast(messages[res.reason] || "Impossible de rejoindre l'équipe.", "error");
          return;
        }
        PQ.confetti(70);
        PQ.toast(`Tu as rejoint « ${res.team.name} ».`, "success", "Nouvelle équipe");
        App.updateShell();
        A.renderTeam(view);
      };
      document.getElementById("createTeamBtn")?.addEventListener("click", create);
      document.getElementById("joinTeamBtn")?.addEventListener("click", join);
      document.getElementById("teamCode")?.addEventListener("input", (e) => {
        e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      });
      document.getElementById("teamName")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") create();
      });
      document.getElementById("teamCode")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") join();
      });
      return;
    }

    const stats = PQ.teamStats(team);
    const isOwner = team.ownerId === PQ.currentUser().id;
    const questClaimed = p.teamQuest?.week === PQ.weekKey() && p.teamQuest?.teamId === team.id;
    const inviteUrl = `${location.origin}${location.pathname.replace(/[^/]+$/, "")}app.html?team=${team.code}`;
    const messages = (team.messages || []).slice(-30);

    view.innerHTML = `
      <section class="team-banner">
        <span class="team-emblem">${H(team.name.slice(0, 1).toUpperCase())}</span>
        <div>
          <span class="chip chip-violet">ÉQUIPE · NIV. ${stats.level}</span>
          <h1>${H(team.name)}</h1>
          <p>${stats.members.length} membre${stats.members.length > 1 ? "s" : ""} · ${PQ.formatNumber(stats.xp)} XP cumulés · Capitaine : ${H(
      stats.members.find((m) => m.id === team.ownerId)?.name || "—"
    )}</p>
        </div>
        <div class="team-banner-actions">
          <span class="team-code-box">${H(team.code)} <button type="button" id="copyCode" title="Copier le code">⧉</button></span>
          <button class="btn btn-sm btn-ghost" type="button" id="inviteTeam">Inviter</button>
          <button class="btn btn-sm btn-ghost" type="button" id="leaveTeam">${isOwner ? "Quitter" : "Quitter"}</button>
        </div>
      </section>

      <div class="team-layout">
        <div class="team-col">
          <section class="team-quest">
            <span class="chip chip-lime">QUÊTE HEBDOMADAIRE</span>
            <h2>5 000 XP à plusieurs</h2>
            <p>Chaque leçon, chaque sprint et chaque carte révisée compte pour toute l'équipe.</p>
            <div class="team-quest-row"><span>Progression de la semaine</span><b>${PQ.formatNumber(stats.weeklyXp)} / ${PQ.formatNumber(stats.questTarget)} XP</b></div>
            <div class="progress"><i style="width:${stats.questPct}%"></i></div>
            <small>${stats.questPct >= 100 ? "Quête accomplie. Bravo à toute l'équipe !" : `Encore ${PQ.formatNumber(Math.max(0, stats.questTarget - stats.weeklyXp))} XP pour valider la quête.`}</small>
            ${
              stats.questPct >= 100
                ? questClaimed
                  ? `<button class="btn btn-sm btn-ghost" type="button" disabled style="margin-top:12px">Récompense réclamée ✓</button>`
                  : `<button class="btn btn-sm btn-primary" type="button" id="claimTeamQuest" style="margin-top:12px">Réclamer 120 cristaux</button>`
                : ""
            }
          </section>

          <section class="panel-card">
            <div class="panel-card-head"><h2>Membres</h2><span class="chip">${stats.members.length}/8</span></div>
            <div class="member-list">
              ${stats.members
                .map(
                  (member) => `<div class="member-row">
                    ${avatar(member)}
                    <div class="member-info">
                      <b>${H(member.name)}${member.id === PQ.currentUser().id ? " (toi)" : ""}</b>
                      <small>Niv. ${member.levelInfo.level} · ${H(member.levelInfo.title)}</small>
                    </div>
                    ${member.id === team.ownerId ? '<span class="member-owner" title="Capitaine">★</span>' : ""}
                    <span class="member-xp">${PQ.formatNumber(member.progress.xp)} XP</span>
                  </div>`
                )
                .join("")}
            </div>
          </section>

          <section class="panel-card">
            <div class="panel-card-head"><h2>Fil d'équipe</h2><span class="chip chip-cyan">${messages.length} message${messages.length > 1 ? "s" : ""}</span></div>
            <div class="team-chat">
              <div class="chat-log" id="chatLog">
                ${messages.length
                  ? messages
                      .map((msg) => {
                        const member = stats.members.find((m) => m.id === msg.userId) || { name: msg.name };
                        return `<div class="chat-msg">${avatar(member)}<div class="chat-bubble"><b>${H(msg.name)}</b>${H(msg.text)}<small>${new Date(msg.date).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}</small></div></div>`;
                      })
                      .join("")
                  : `<div class="empty-mini">Aucun message. Lance la conversation !</div>`}
              </div>
              <form class="chat-form" id="chatForm">
                <input id="chatInput" maxlength="280" placeholder="Écris un message à ton équipe…" autocomplete="off" />
                <button type="submit">Envoyer</button>
              </form>
            </div>
          </section>
        </div>

        <div class="team-col">
          <section class="panel-card">
            <div class="panel-card-head"><h2>Classement des équipes</h2><span class="chip">SEMAINE</span></div>
            <div class="team-lb">
              ${PQ.teamLeaderboard()
                .slice(0, 8)
                .map(
                  (row) => `<div class="team-lb-row ${row.team.id === team.id ? "is-you" : ""}">
                    <span class="team-lb-rank">${row.rank}</span>
                    <b>${H(row.team.name)}${row.team.id === team.id ? " (toi)" : ""}</b>
                    <span>${PQ.formatNumber(row.stats.weeklyXp)} XP</span>
                  </div>`
                )
                .join("")}
            </div>
          </section>

          <section class="panel-card">
            <div class="panel-card-head"><h2>Code d'invitation</h2><span class="chip chip-lime">6 CARACTÈRES</span></div>
            <p style="font-size:11px;color:var(--muted);line-height:1.6;margin-bottom:12px">Partage ce code ou le lien ci-dessous. Un nouvel inscrit qui ouvre le lien rejoindra automatiquement l'équipe.</p>
            <div class="team-code-box" style="width:100%;justify-content:center;font-size:16px;padding:12px;letter-spacing:.3em">${H(team.code)}</div>
            <button class="btn btn-ghost btn-block" type="button" id="copyLink" style="margin-top:9px">Copier le lien d'invitation</button>
          </section>

          <section class="panel-card">
            <div class="panel-card-head"><h2>Récompenses d'équipe</h2><span class="chip">À VENIR</span></div>
            <p style="font-size:11px;color:var(--muted);line-height:1.7">Une quête validée rapporte <b style="color:var(--lime)">120 cristaux</b> à chaque membre actif. Le capitaine peut renommer l'équipe depuis les réglages du profil.</p>
          </section>
        </div>
      </div>`;

    document.getElementById("copyCode")?.addEventListener("click", () => PQ.copyText(team.code));
    document.getElementById("claimTeamQuest")?.addEventListener("click", () => {
      const res = PQ.claimTeamQuest();
      if (res.ok) {
        PQ.confetti(90);
        PQ.sound("level");
        PQ.toast("+120 cristaux pour toute l'équipe !", "success", "Quête hebdomadaire validée");
        App.updateShell();
        A.renderTeam(view);
      } else if (res.reason === "already") PQ.toast("La récompense de cette semaine est déjà réclamée.", "info");
      else PQ.toast("La quête n'est pas encore terminée.", "info");
    });
    document.getElementById("copyLink")?.addEventListener("click", () => PQ.copyText(inviteUrl));
    document.getElementById("inviteTeam")?.addEventListener("click", () => {
      PQ.modal({
        title: "Inviter dans l'équipe",
        body: `<p class="muted" style="font-size:12.5px;line-height:1.6;margin-bottom:12px">Envoie ce code à un ami. Il crée un compte puis le colle dans « Rejoindre une équipe ».</p>
          <div class="team-code-box" style="width:100%;justify-content:center;font-size:18px;padding:14px;letter-spacing:.3em">${H(team.code)}</div>
          <div class="field" style="margin-top:14px"><label for="inviteLink">Lien direct</label><input class="input" id="inviteLink" readonly value="${H(inviteUrl)}" /></div>`,
        actions: [
          { label: "Fermer", className: "btn-ghost" },
          {
            label: "Copier le lien",
            className: "btn-primary",
            onClick: () => PQ.copyText(inviteUrl),
            close: false,
          },
        ],
      });
    });

    document.getElementById("leaveTeam")?.addEventListener("click", () => {
      PQ.modal({
        title: "Quitter l'équipe ?",
        body: `<p class="muted" style="font-size:13px">Tu quitteras « ${H(team.name)} ». Ta progression personnelle reste intacte.${
          isOwner && stats.members.length > 1 ? " La capitainerie passera au membre suivant." : ""
        }</p>`,
        actions: [
          { label: "Rester", className: "btn-ghost" },
          {
            label: "Quitter",
            className: "btn-primary",
            onClick: async () => {
              await PQ.leaveTeam();
              PQ.toast("Tu as quitté l'équipe.", "info");
              App.updateShell();
              A.renderTeam(view);
            },
          },
        ],
      });
    });

    document.getElementById("chatForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("chatInput");
      const text = input?.value.trim();
      if (!text) return;
      await PQ.postTeamMessage(text);
      input.value = "";
      A.renderTeam(view);
    });

    const log = document.getElementById("chatLog");
    if (log) log.scrollTop = log.scrollHeight;
  };

  /* ================= LEADERBOARD ================= */
  A.renderLeaderboard = (view) => {
    const scope = A.state.lbScope || "weekly";
    const cloud = !!PQ.cloud?.enabled;
    const rows = PQ.leaderboard(scope === "teams" ? "weekly" : scope);
    const teams = PQ.teamLeaderboard();
    const isTeams = scope === "teams";
    const podiumRows = isTeams
      ? teams.slice(0, 3).map((t) => ({
          name: t.team.name,
          user: { name: t.team.name },
          xp: t.stats.weeklyXp,
          sub: `${t.stats.members.length} membre${t.stats.members.length > 1 ? "s" : ""}`,
          isCurrent: t.team.id === PQ.currentProgress().teamId,
        }))
      : rows.slice(0, 3).map((r) => ({
          name: r.user.name,
          user: r.user,
          xp: scope === "weekly" ? r.weeklyXp : r.progress.xp,
          sub: `Niv. ${r.levelInfo.level} · ${r.levelInfo.title}`,
          isCurrent: r.isCurrent,
        }));

    const order = [podiumRows[1], podiumRows[0], podiumRows[2]];
    const podium = order
      .map((row, index) => {
        if (!row) return `<div></div>`;
        const place = index === 1 ? 1 : index === 0 ? 2 : 3;
        return `<div class="podium-card ${place === 1 ? "first" : ""}">
          ${place === 1 ? '<div class="podium-crown" aria-hidden="true">👑</div>' : ""}
          <span class="podium-rank">${place === 1 ? "1ER" : `${place}E`}</span>
          ${avatar(row.user)}
          <b>${H(row.name)}${row.isCurrent ? " (toi)" : ""}</b>
          <small>${H(row.sub)}</small>
          <span class="podium-xp">${PQ.formatNumber(row.xp)} XP</span>
        </div>`;
      })
      .join("");

    const listRows = isTeams ? teams : rows;
    const me = PQ.currentUser();

    view.innerHTML = `
      <div class="view-head">
        <div>
          <p class="eyebrow">CLASSEMENT</p>
          <h1>${cloud ? "Le classement du club." : "La communauté de ce navigateur."}</h1>
          <p class="sub">${cloud
            ? "Les points de tous les membres du club sont synchronisés en direct. Chaque leçon, sprint et carte révisée fait bouger le classement."
            : "Pixel Quest est local-first : le classement rassemble les comptes créés sur cet appareil. Invite des amis à créer leur compte ici pour comparer vos parcours."}</p>
        </div>
        <div class="lb-tabs" role="tablist" aria-label="Période du classement">
          <button type="button" data-scope="weekly" class="${scope === "weekly" ? "active" : ""}" role="tab">Cette semaine</button>
          <button type="button" data-scope="xp" class="${scope === "xp" ? "active" : ""}" role="tab">XP totale</button>
          <button type="button" data-scope="teams" class="${scope === "teams" ? "active" : ""}" role="tab">Équipes</button>
        </div>
      </div>

      ${podiumRows.length ? `<div class="podium">${podium}</div>` : `<div class="empty-mini" style="margin:22px 0">Aucun joueur classé pour le moment. ${cloud ? "Invite les membres du club à créer leur compte." : "Crée un second compte sur ce navigateur pour lancer la compétition."}</div>`}

      <section class="panel-card">
        <div class="panel-card-head">
          <h2>${isTeams ? "Toutes les équipes" : scope === "weekly" ? "Classement hebdomadaire" : "Classement général"}</h2>
          <span class="chip">${isTeams ? teams.length : rows.length} entrée${(isTeams ? teams.length : rows.length) > 1 ? "s" : ""}</span>
        </div>
        <div class="lb-list">
          ${
            listRows.length
              ? listRows
                  .map((row) => {
                    if (isTeams) {
                      const mine = row.team.id === PQ.currentProgress().teamId;
                      return `<div class="lb-row ${mine ? "is-you" : ""}">
                        <span class="lb-rank">${row.rank}</span>
                        <span class="avatar" style="--av:linear-gradient(135deg,#9270ff,#ff5f9e)">${H(row.team.name.slice(0, 1).toUpperCase())}</span>
                        <span class="lb-name"><b>${H(row.team.name)}${mine ? " (toi)" : ""}</b><small>${row.stats.members.length} membres · Niv. ${row.stats.level}</small></span>
                        <span class="lb-xp"><b>${PQ.formatNumber(row.stats.weeklyXp)}</b> XP cette semaine</span>
                      </div>`;
                    }
                    const xp = scope === "weekly" ? row.weeklyXp : row.progress.xp;
                    return `<div class="lb-row ${row.isCurrent ? "is-you" : ""}">
                      <span class="lb-rank">${row.rank}</span>
                      ${avatar(row.user)}
                      <span class="lb-name"><b>${H(row.user.name)}${row.isCurrent ? " (toi)" : ""}</b><small>Niv. ${row.levelInfo.level} · ${H(row.levelInfo.title)}</small></span>
                      <span class="lb-xp"><b>${PQ.formatNumber(xp)}</b> XP</span>
                    </div>`;
                  })
                  .join("")
              : `<div class="empty-mini">Rien à afficher pour l'instant.</div>`
          }
        </div>
        <div class="lb-note">
          <span aria-hidden="true">ⓘ</span>
          <p>${cloud
            ? `Classement du club : les points sont synchronisés à chaque activité. Tu joues en tant que <b>${H(me.name)}</b>.`
            : `Classement local : il ne compare que les comptes enregistrés dans ce navigateur. Aucune donnée n'est envoyée à un serveur. ${
                PQ.isGuest() ? "Crée un compte pour apparaître dans le classement." : `Tu joues en tant que <b>${H(me.name)}</b>.`
              }`}</p>
        </div>
      </section>`;

    view.querySelectorAll("[data-scope]").forEach((btn) =>
      btn.addEventListener("click", () => {
        A.state.lbScope = btn.dataset.scope;
        A.renderLeaderboard(view);
      })
    );
  };

  /* ================= PROFILE ================= */
  const heatmapHtml = (activity = {}) => {
    const cells = [];
    const today = new Date();
    const start = new Date(today);
    start.setDate(start.getDate() - 139);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    for (let i = 0; i < 140; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = PQ.dayKey(d);
      const xp = activity[key] || 0;
      const level = xp === 0 ? 0 : xp < 25 ? 1 : xp < 50 ? 2 : xp < 100 ? 3 : 4;
      cells.push(`<span class="heat-cell" data-level="${level}" title="${key} · ${xp} XP"></span>`);
    }
    return `<div class="heatmap">${cells.join("")}</div>`;
  };

  A.renderProfile = (view) => {
    const user = PQ.currentUser();
    const p = PQ.currentProgress();
    const lvl = PQ.levelInfo(p.xp);
    const all = A.flatLessons();
    const done = all.filter((l) => p.completed?.[l.id]).length;
    const badges = BADGES.map((b) => ({ ...b, unlocked: (p.badges || []).includes(b.id) }));
    const notes = Object.entries(p.notes || {})
      .filter(([, text]) => text && text.trim())
      .map(([id, text]) => ({ id, text, lesson: A.findLesson(id) }))
      .filter((n) => n.lesson);
    const team = p.teamId ? PQ.teamById(p.teamId) : null;
    const theme = document.documentElement.dataset.theme || "dark";
    const soundOn = p.settings?.sound !== false;

    view.innerHTML = `
      <section class="profile-hero">
        ${avatar(user)}
        <div class="profile-identity">
          <span class="eyebrow">${user.guest ? "MODE INVITÉ" : "JOUEUR ENREGISTRÉ"}</span>
          <h1>${H(user.name)}</h1>
          <p>${user.guest ? "Progression sauvegardée sur ce navigateur uniquement." : H(user.email)}</p>
          <div class="profile-tags">
            <span class="chip chip-lime">Niv. ${lvl.level} · ${H(lvl.title)}</span>
            <span class="chip">${done}/${all.length} leçons</span>
            ${team ? `<span class="chip chip-violet">Équipe ${H(team.name)}</span>` : ""}
            ${user.guest ? `<span class="chip chip-yellow">Invité</span>` : ""}
          </div>
        </div>
        <div class="profile-level">
          <b>NIVEAU ${lvl.level}</b>
          <strong>${H(lvl.title)}</strong>
          <small>${PQ.formatNumber(lvl.remaining)} XP avant le niveau ${lvl.level + 1}</small>
        </div>
        <div class="profile-xp-bar">
          <div class="row"><span>${PQ.formatNumber(p.xp)} XP</span><span>${PQ.formatNumber(lvl.totalNext)} XP</span></div>
          <div class="progress"><i style="width:${lvl.pct}%"></i></div>
        </div>
      </section>

      <section class="profile-stats">
        <div class="profile-stat"><b>${PQ.formatNumber(p.xp)}</b><small>XP totale</small></div>
        <div class="profile-stat"><b>${PQ.formatNumber(p.crystals)}</b><small>Cristaux</small></div>
        <div class="profile-stat"><b>${p.badges?.length || 0}/${BADGES.length}</b><small>Badges</small></div>
        <div class="profile-stat"><b>${p.streak || 0}</b><small>Série actuelle</small></div>
      </section>

      <div class="profile-grid">
        <div class="dash-col">
          <section class="panel-card">
            <div class="panel-card-head"><h2>Activité des 20 dernières semaines</h2><span class="chip chip-lime">${Object.values(p.activity || {}).reduce((n, v) => n + v, 0)} XP cumulés</span></div>
            <div class="heatmap-wrap">${heatmapHtml(p.activity)}</div>
            <div class="heat-legend"><span>Moins</span><i></i><i></i><i></i><i></i><span>Plus</span></div>
          </section>

          <section class="panel-card">
            <div class="panel-card-head"><h2>Badges</h2><span class="chip">${p.badges?.length || 0}/${BADGES.length}</span></div>
            <div class="badge-grid">
              ${badges
                .map(
                  (b) => `<div class="badge-tile ${b.unlocked ? "" : "locked"}">
                    <i>${b.unlocked ? b.icon : "?"}</i>
                    <div><b>${H(b.name)}</b><small>${H(b.desc)}</small></div>
                  </div>`
                )
                .join("")}
            </div>
          </section>

          <section class="panel-card">
            <div class="panel-card-head"><h2>Mes notes de leçon</h2><span class="chip">${notes.length}</span></div>
            ${
              notes.length
                ? `<div class="profile-notes">${notes
                    .map(
                      (n) => `<div class="note-row"><b>${H(n.lesson.title)}</b><p>${H(n.text)}</p><small>${H(n.lesson.chapter.title)}</small></div>`
                    )
                    .join("")}</div>`
                : `<div class="empty-mini">Aucune note pour l'instant. Ouvre une leçon et clique sur « Mes notes ».</div>`
            }
          </section>
        </div>

        <div class="dash-col">
          <section class="panel-card">
            <div class="panel-card-head"><h2>Réglages</h2><span class="chip">LOCAL</span></div>
            <div class="settings-list">
              <div class="setting-row">
                <div><b>Thème</b><small>${theme === "light" ? "Clair" : "Sombre"}</small></div>
                <span class="setting-control"><button class="switch ${theme === "light" ? "on" : ""}" type="button" id="themeSwitch" aria-label="Basculer le thème"></button></span>
              </div>
              <div class="setting-row">
                <div><b>Sons</b><small>Petits retours audio</small></div>
                <span class="setting-control"><button class="switch ${soundOn ? "on" : ""}" type="button" id="soundSwitch" aria-label="Activer ou couper les sons"></button></span>
              </div>
              ${user.guest ? "" : `<div class="setting-row">
                <div><b>Nom affiché</b><small>${H(user.name)}</small></div>
                <span class="setting-control"><button class="btn btn-sm btn-ghost" type="button" id="renameBtn">Modifier</button></span>
              </div>`}
              ${user.guest ? "" : `<div class="setting-row"><div><b>Se déconnecter</b><small>Retour à l'accueil</small></div><span class="setting-control"><button class="btn btn-sm btn-ghost" type="button" id="profileLogout">Déconnexion</button></span></div>`}
            </div>
            ${user.guest ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn btn-ghost" type="button" id="profileLogin">Se connecter</button><button class="btn btn-primary" type="button" id="profileSignup">Créer un compte</button></div>` : ""}
          </section>

          <section class="panel-card">
            <div class="panel-card-head"><h2>Données</h2><span class="chip">JSON</span></div>
            <div class="settings-list">
              <div class="setting-row"><div><b>Exporter ma progression</b><small>Télécharge un fichier JSON</small></div><span class="setting-control"><button class="btn btn-sm btn-ghost" type="button" id="exportBtn">Exporter</button></span></div>
              <div class="setting-row"><div><b>Importer une progression</b><small>Restaure un fichier exporté</small></div><span class="setting-control"><button class="btn btn-sm btn-ghost" type="button" id="importBtn">Importer</button></span></div>
            </div>
            <input type="file" id="importFile" accept="application/json,.json" hidden />
            <div class="danger-zone">
              <b>Zone sensible</b>
              <p>Réinitialise XP, leçons, badges, notes et flashcards de ce compte. Cette action est irréversible.</p>
              <button class="btn btn-sm" type="button" id="resetBtn">Réinitialiser ma progression</button>
            </div>
          </section>

          <section class="panel-card">
            <div class="panel-card-head"><h2>À propos</h2><span class="chip">v1.0</span></div>
            <p style="font-size:11px;color:var(--muted);line-height:1.7">Pixel Quest est une académie HTML &amp; CSS local-first. Tes données restent dans <code style="font-family:var(--font-mono);font-size:10px;color:var(--lime)">localStorage</code> : aucun compte distant, aucun tracker, aucun envoi de code.</p>
            <a class="btn btn-ghost btn-block" href="index.html" style="margin-top:10px">Retour à l'accueil</a>
          </section>
        </div>
      </div>`;

    document.getElementById("themeSwitch")?.addEventListener("click", () => {
      PQ.applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
      A.renderProfile(view);
    });

    document.getElementById("soundSwitch")?.addEventListener("click", () => {
      const prog = PQ.currentProgress();
      prog.settings.sound = prog.settings?.sound === false;
      PQ.saveProgress(prog);
      if (prog.settings.sound) PQ.sound("click");
      PQ.toast(prog.settings.sound ? "Sons activés." : "Sons coupés.", "info");
      A.renderProfile(view);
    });

    document.getElementById("renameBtn")?.addEventListener("click", () => {
      PQ.modal({
        title: "Modifier ton nom",
        body: `<div class="field"><label for="newName">Nom affiché</label><input class="input" id="newName" maxlength="32" value="${H(user.name)}" /></div>`,
        actions: [
          { label: "Annuler", className: "btn-ghost" },
          {
            label: "Enregistrer",
            className: "btn-primary",
            onClick: (root) => {
              const name = root.querySelector("#newName")?.value.trim();
              if (!name || name.length < 2) {
                PQ.toast("Le nom doit contenir au moins 2 caractères.", "error");
                return;
              }
              const users = PQ.getUsers();
              const target = users.find((u) => u.id === user.id);
              if (target) {
                target.name = name;
                PQ.saveUsers(users);
                PQ.toast("Nom mis à jour.", "success");
                App.updateShell();
                A.renderProfile(view);
              }
            },
          },
        ],
      });
    });

    document.getElementById("profileSignup")?.addEventListener("click", () =>
      PQ.openAuth("signup", {
        message: "Ton parcours invité sera transféré vers ton nouveau compte.",
        onSuccess: () => {
          App.updateShell();
          A.renderProfile(view);
        },
      })
    );
    document.getElementById("profileLogin")?.addEventListener("click", () =>
      PQ.openAuth("login", {
        onSuccess: () => {
          App.updateShell();
          A.renderProfile(view);
        },
      })
    );

    document.getElementById("profileLogout")?.addEventListener("click", () => {
      PQ.logout();
      window.location.href = "index.html";
    });

    document.getElementById("exportBtn")?.addEventListener("click", () => PQ.exportProgress());
    document.getElementById("importBtn")?.addEventListener("click", () => document.getElementById("importFile")?.click());
    document.getElementById("importFile")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        await PQ.importProgress(file);
        App.updateShell();
        A.renderProfile(view);
      } catch {
        /* toast handled */
      }
      e.target.value = "";
    });

    document.getElementById("resetBtn")?.addEventListener("click", () => {
      PQ.modal({
        title: "Tout réinitialiser ?",
        body: '<p class="muted" style="font-size:13px">XP, leçons validées, badges, notes, flashcards et sprints de ce compte seront effacés. Ton compte et ton équipe restent, mais repartent de zéro.</p>',
        actions: [
          { label: "Annuler", className: "btn-ghost" },
          {
            label: "Tout effacer",
            className: "btn-primary",
            onClick: () => {
              PQ.resetProgress();
              App.updateShell();
              A.renderProfile(view);
            },
          },
        ],
      });
    });
  };
  /* ================= COACH ================= */
  A.renderCoach = (view) => {
    if (!PQ.cloud?.enabled) {
      view.innerHTML = `
        <div class="view-head">
          <div>
            <p class="eyebrow">ESPACE COACH</p>
            <h1>Le suivi du club, bientôt en ligne.</h1>
            <p class="sub">Cet espace affiche l'avancée de chaque membre dès que Supabase est configuré. En attendant, l'application fonctionne en mode local-first.</p>
          </div>
        </div>
        <section class="panel-card" style="max-width:760px">
          <div class="panel-card-head"><h2>Activer le suivi partagé</h2><span class="chip">SUPABASE</span></div>
          <p style="font-size:12px;color:var(--muted);line-height:1.7">Crée un projet gratuit sur <b>supabase.com</b>, exécute <code>supabase/schema.sql</code>, puis renseigne <code>js/config.js</code>. Le guide complet est dans <b>SUPABASE.md</b>.</p>
        </section>`;
      return;
    }
    if (!PQ.cloud.isCoach()) {
      view.innerHTML = `
        <div class="view-head">
          <div>
            <p class="eyebrow">ESPACE COACH</p>
            <h1>Accès réservé.</h1>
            <p class="sub">Cet espace est réservé aux responsables du club. Si tu penses que c'est une erreur, demande à l'administrateur d'ajouter ton adresse dans <code>js/config.js</code>.</p>
          </div>
        </div>`;
      return;
    }

    view.innerHTML = `
      <div class="view-head">
        <div>
          <p class="eyebrow">ESPACE COACH</p>
          <h1>L'avancée du club.</h1>
          <p class="sub">Suis les points, les leçons terminées, les quiz éclair et l'activité de chaque membre. Les données se mettent à jour automatiquement toutes les 25 secondes.</p>
        </div>
        <div class="view-head-actions">
          <button class="btn btn-ghost" type="button" id="coachRefresh">Actualiser</button>
          <button class="btn btn-primary" type="button" id="coachExport">Exporter CSV</button>
        </div>
      </div>
      <div id="coachBody"><div class="view-loading"><div class="loading-ring"></div><p>Chargement des membres…</p></div></div>`;

    const body = view.querySelector("#coachBody");

    const render = (rows) => {
      const sorted = [...rows].sort((a, b) => b.weeklyXp - a.weeklyXp || b.xp - a.xp);
      const totalXp = rows.reduce((n, r) => n + r.xp, 0);
      const weekXp = rows.reduce((n, r) => n + r.weeklyXp, 0);
      const totalLessons = rows.reduce((n, r) => n + r.lessonsDone, 0);
      const totalChecks = rows.reduce((n, r) => n + (r.quizzes || 0), 0);
      const active = rows.filter((r) => r.lastActive && PQ.daysBetween(r.lastActive, PQ.dayKey()) <= 7).length;
      const maxWeek = Math.max(1, ...rows.map((r) => r.weeklyXp));

      const rowHtml = sorted
        .map((r) => {
          const pct = Math.round((r.weeklyXp / maxWeek) * 100);
          return `<div class="coach-row">
            ${avatar(r)}
            <div class="coach-name"><b>${H(r.name)}</b><small>${H(r.email || "")}</small></div>
            <div class="coach-level"><span class="chip chip-lime">Niv. ${r.level.level}</span><small>${H(r.level.title)}</small></div>
            <div class="coach-metric"><b>${PQ.formatNumber(r.xp)}</b><small>XP totale</small></div>
            <div class="coach-week">
              <div class="coach-bar"><i style="width:${pct}%"></i></div>
              <small>${PQ.formatNumber(r.weeklyXp)} XP cette semaine</small>
            </div>
            <div class="coach-metric"><b>${r.lessonsDone}</b><small>leçons</small><em>🧠 ${r.quizzes || 0} quiz</em></div>
            <div class="coach-metric"><b>${r.streak}</b><small>série</small></div>
            <div class="coach-active"><small>${r.lastActive ? PQ.relativeDate(r.lastActive) : "jamais"}</small></div>
          </div>`;
        })
        .join("");

      body.innerHTML = `
        <section class="coach-stats">
          <div class="coach-stat"><span>👥</span><div><b>${rows.length}</b><small>membres</small></div></div>
          <div class="coach-stat"><span>⚡</span><div><b>${PQ.formatNumber(totalXp)}</b><small>XP cumulés</small></div></div>
          <div class="coach-stat"><span>📅</span><div><b>${PQ.formatNumber(weekXp)}</b><small>XP cette semaine</small></div></div>
          <div class="coach-stat"><span>✅</span><div><b>${totalLessons}</b><small>leçons validées</small></div></div>
          <div class="coach-stat"><span>🧠</span><div><b>${totalChecks}</b><small>quiz réussis</small></div></div>
          <div class="coach-stat"><span>🔥</span><div><b>${active}</b><small>actifs (7 j)</small></div></div>
        </section>
        <section class="panel-card">
          <div class="panel-card-head"><h2>Progression des membres</h2><span class="chip">${rows.length} compte${rows.length > 1 ? "s" : ""}</span></div>
          ${
            rows.length
              ? `<div class="coach-table">
                  <div class="coach-row coach-head">
                    <span></span><span>Membre</span><span>Niveau</span><span>XP</span><span>Semaine</span><span>Leçons</span><span>Série</span><span>Activité</span>
                  </div>
                  ${rowHtml}
                </div>`
              : `<div class="empty-mini">Aucun membre pour l'instant. Invite ton premier apprenant à créer son compte.</div>`
          }
          <div class="lb-note"><span aria-hidden="true">ⓘ</span><p>Espace visible uniquement par les responsables listés dans <code>js/config.js</code>. Les points et les quiz sont synchronisés à chaque leçon, sprint ou carte révisée.</p></div>
        </section>`;

      view.querySelector("#coachExport")?.addEventListener("click", () => {
        const header = "Nom;Email;Niveau;XP totale;XP semaine;Leçons;Quiz réussis;Série;Dernière activité";
        const lines = sorted.map((r) =>
          [r.name, r.email, r.level.level, r.xp, r.weeklyXp, r.lessonsDone, r.quizzes || 0, r.streak, r.lastActive || ""]
            .map((v) => String(v).replace(/;/g, ","))
            .join(";")
        );
        PQ.download(`pixelquest-club-${PQ.dayKey()}.csv`, [header, ...lines].join("\n"), "text/csv");
        PQ.toast("Rapport CSV exporté.", "success");
      });
    };

    const load = async () => {
      try {
        const rows = await PQ.cloud.fetchProfiles();
        render(rows);
      } catch (err) {
        body.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠</span><h3>Impossible de charger les membres</h3><p>${H(err.message)}</p><button class="btn btn-primary" type="button" id="coachRetry">Réessayer</button></div>`;
        body.querySelector("#coachRetry")?.addEventListener("click", load);
      }
    };

    view.querySelector("#coachRefresh")?.addEventListener("click", load);
    load();
  };
})();
