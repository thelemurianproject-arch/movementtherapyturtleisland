/* NFFB back office: members, exercises, time plans and rep ranges, equipment, page text.
   Only shown to admins; the database refuses every admin read or write from anyone else. */
(function () {
  "use strict";
  const A = () => window.NFFBApp;
  const e = (s) => A().e(s);
  const LV = ["Beginner", "Intermediate", "Advanced"];
  const COURSE = { dynamic: "Warm-up stretches", aerobic: "Aerobics", static: "Cool-down stretches" };
  const TABS = [["admin-members", "Members"], ["admin-exercises", "Exercises"], ["admin-times", "Time & reps"], ["admin-equipment", "Equipment"], ["admin-text", "Page text"], ["admin-history", "History"], ["admin-stats", "Stats"], ["admin-profiles", "Profiles"]];
  const KEYNAME = { menus: "Exercises", lib: "Equipment versions", plans: "Time plans", ranges: "Rep ranges", rest: "Rest times", eq: "Equipment list", text: "Page text" };
  const TEXT = [
    ["title", "Page heading", "Build your workout"],
    ["level_label", "Level label", "Level"], ["equipment_label", "Equipment question", "What do you have today?"],
    ["day_label", "Day label", "Day"], ["time_label", "Time question", "How much time do you have?"],
    ["pick_for_me", "Pick for me button", "Pick for me"], ["clear_picks", "Clear picks button", "Clear picks"],
    ["build", "Build button", "Build my workout"], ["start", "Start workout button", "Start workout"],
    ["safety", "Safety note (bottom of every page)", "Stop and rest if you feel dizzy, chest pain or sharp joint pain. Pain is a signal, not a challenge. Drink water with salt before and after every session."],
  ];
  let box = null, members = [], sel = "1", editing = null, confirmKey = null;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const cfg = () => A().config();
  const eqName = (k) => ((cfg().eq.find((q) => q[0] === k) || [k, k])[1]);
  const httpsOk = (u) => !u || /^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(u);
  // Accept links the way people paste them: add https:// when it's missing and upgrade http:// to https://.
  const fixLink = (u) => { u = String(u || "").trim(); if (!u) return ""; if (/^http:\/\//i.test(u)) u = "https://" + u.slice(7); else if (!/^https:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, ""); return u.replace(/^https:\/\//i, "https://"); };

  function head(active) {
    return `<div class="head"><h2>Back office</h2><div class="sub">Changes go live for everyone as soon as you save.</div></div>
      <nav class="anav" aria-label="Back office">${TABS.map(([h, l]) => `<a class="atab" href="#${h}" aria-current="${h === active ? "page" : "false"}">${l}</a>`).join("")}</nav>
      <div id="amsg" role="status" aria-live="polite"></div>`;
  }
  function msg(text, err) { const m = document.getElementById("amsg"); if (m) m.innerHTML = text ? `<p class="msg${err ? " err" : ""}">${e(text)}</p>` : ""; if (text) m.scrollIntoView({ block: "nearest" }); }
  const problems = (list) => `Not saved. ${list.slice(0, 4).join(" · ")}${list.length > 4 ? ` · and ${list.length - 4} more` : ""}`;
  async function saveConfig(key, value) {
    const { error } = await A().sb.from("site_config").upsert({ key, value });
    if (error) { msg(A().friendly(error), true); return false; }
    A().applyConfig(key, value); return true;
  }

  async function route(h, el) {
    box = el; confirmKey = null;
    if (h === "admin") h = "admin-members";
    if (h.startsWith("admin-member-")) return member(h.slice("admin-member-".length));
    if (h === "admin-exercises") return exercises();
    if (h === "admin-times") return times();
    if (h === "admin-equipment") return equipment();
    if (h === "admin-text") return text();
    if (h === "admin-history") return history();
    if (h === "admin-stats") return stats();
    if (h === "admin-profiles" && window.NFFBCommunity) return window.NFFBCommunity.admin(box, head, msg);
    return memberList();
  }

  /* ---------- Members ---------- */
  async function memberList(q) {
    box.innerHTML = head("admin-members") + `<p class="meta">Loading members…</p>`;
    const { data, error } = await A().sb.rpc("admin_members");
    if (error) { box.innerHTML = head("admin-members"); msg(A().friendly(error), true); return; }
    members = data || [];
    drawMembers(q || "");
  }
  function drawMembers(q) {
    const f = q.trim().toLowerCase();
    const rows = members.filter((m) => !f || String(m.email || "").toLowerCase().includes(f) || String(m.display_name || "").toLowerCase().includes(f));
    box.innerHTML = head("admin-members") + `
      <div class="field"><label for="msearch">Find a member</label><input id="msearch" type="search" value="${e(q)}" placeholder="Name or email" autocomplete="off"></div>
      <p class="meta">${members.length} member${members.length === 1 ? "" : "s"}${f ? ` · ${rows.length} shown` : ""}</p>
      <div class="list">${rows.map((m) => `<a class="card mrow" href="#admin-member-${e(m.id)}">
        <span class="mn"><b>${e(m.display_name || m.email || "No name")}</b><span class="meta">${e(m.email || "")}</span></span>
        <span class="mm">${e(m.level)} · ${e(m.workouts)} workout${+m.workouts === 1 ? "" : "s"} · ${e(m.sessions)} session${+m.sessions === 1 ? "" : "s"}${m.last_session ? ` · last ${e(A().fmtDate(m.last_session))}` : ""}</span>
        <span class="mm">Joined ${e(A().fmtDate(m.created_at))}${m.closed_at ? ` · <span class="closed">Closed</span>` : ""}</span></a>`).join("") || `<p class="meta">No members match.</p>`}</div>`;
    const s = document.getElementById("msearch");
    s.addEventListener("input", () => { const pos = s.selectionStart; drawMembers(s.value); const n = document.getElementById("msearch"); n.focus(); n.setSelectionRange(pos, pos); });
  }

  /* Dropdown choices for a member's workout: every move on the menus for that workout's day, and the reps or times that fit. */
  const BLOCK = { dynamic: "Dynamic", aerobic: "Aerobic", strength: "Circuit", static: "Static" };
  const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  const opt = (v, l, cur) => `<option value="${e(v)}"${String(v) === String(cur) ? " selected" : ""}>${e(l)}</option>`;
  function moveChoices(w) {
    const m = cfg().menus, day = String(w.day || 1), lv = w.level || "Beginner";
    const seen = new Set(), strength = [];
    for (const d of [day, ...m.days.map((_, i) => String(i + 1)).filter((x) => x !== day)]) {
      const label = `Exercises · ${m.days[+d - 1] || ""}`;
      let g = strength.find((x) => x[1] === label); if (!g) { g = ["strength", label, []]; strength.push(g); }
      for (const it of m.strength[d] || []) if (!seen.has(it.name)) { seen.add(it.name); g[2].push(it); }
    }
    const groups = [["dynamic", COURSE.dynamic, m.dynamic], ["aerobic", COURSE.aerobic, m.aerobic], ...strength.filter((g) => g[2].length), ["static", COURSE.static, m.static]];
    return groups.map(([c, label, list]) => ({ c, label, items: (list || []).map((it) => ({ name: it.name, version: c === "strength" ? ((it.v || {})[lv] || it.name) : it.name, timed: !!it.timed })) }));
  }
  function moveSelect(w, x, i) {
    const cur = `${x.course || ""}|${x.name}`;
    const groups = moveChoices(w);
    const known = groups.some((g) => g.items.some((it) => `${g.c}|${it.name}` === cur));
    return `<select aria-label="Move ${i + 1}" data-x="m" data-i="${i}">${known ? "" : opt(cur, x.version || x.name, cur)}${groups.map((g) => `<optgroup label="${e(g.label)}">${g.items.map((it) => opt(`${g.c}|${it.name}`, it.version === it.name ? it.name : `${it.name} · ${it.version}`, cur)).join("")}</optgroup>`).join("")}</select>`;
  }
  function repChoices(course, timed, cur, level) {
    let list;
    if (course === "strength" && !timed) {
      const R = cfg().ranges; list = LV.map((lv) => `${R[lv][0]}–${R[lv][1]}`);
      if (level && R[level]) list = [`${R[level][0]}–${R[level][1]}`, ...list.filter((x) => x !== `${R[level][0]}–${R[level][1]}`)];
    } else if (course === "strength") list = [15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 90].map((n) => `${n}s`);
    else list = [15, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300, 360, 420, 480, 600, 720].map(mmss);
    if (cur && !list.includes(cur)) list = [cur, ...list];
    return list;
  }
  function repSelect(w, x, i) {
    const it = moveChoices(w).flatMap((g) => g.items.map((y) => Object.assign({ c: g.c }, y))).find((y) => y.c === x.course && y.name === x.name);
    return `<select aria-label="Reps or time ${i + 1}" data-x="r" data-i="${i}">${repChoices(x.course, it ? it.timed : /s$/.test(x.reps || ""), x.reps, w.level).map((r) => opt(r, r, x.reps)).join("")}</select>`;
  }

  let M_ = null; // the member being viewed: { profile, workouts, notes }
  async function member(id) {
    box.innerHTML = head("admin-members") + `<p class="meta">Loading…</p>`;
    const sb = A().sb;
    const [p, w, n] = await Promise.all([
      sb.from("profiles").select("id, email, display_name, level, equipment, closed_at, created_at").eq("id", id).maybeSingle(),
      sb.from("saved_workouts").select("id, name, level, day, source, equipment, exercises, created_at, updated_at, workout_logs(id, performed_at, entries, completed, minutes)").eq("user_id", id).order("updated_at", { ascending: false }),
      sb.from("coach_notes").select("id, saved_workout_id, body, link, created_at, read_at").eq("user_id", id).order("created_at", { ascending: false }),
    ]);
    const err = p.error || w.error || n.error;
    if (err || !p.data) { box.innerHTML = head("admin-members"); msg(err ? A().friendly(err) : "That member wasn't found.", true); return; }
    M_ = { profile: p.data, workouts: (w.data || []).map((x) => Object.assign(x, { workout_logs: (x.workout_logs || []).sort((a, b) => String(b.performed_at).localeCompare(String(a.performed_at))) })), notes: n.data || [] };
    drawMember();
  }
  function drawMember() {
    const { profile: p, workouts, notes } = M_;
    const eq = cfg().eq.filter((q) => q[0] !== "bw");
    const wname = (id) => (workouts.find((w) => w.id === id) || {}).name || "a workout";
    box.innerHTML = head("admin-members") + `
      <p><a href="#admin-members">← All members</a></p>
      <form class="card" id="am-profile"><h3>${e(p.display_name || p.email || "Member")}</h3>
        <p class="meta">${e(p.email || "")} · joined ${e(A().fmtDate(p.created_at))}${p.closed_at ? ` · <span class="closed">Closed ${e(A().fmtDate(p.closed_at))}</span>` : ""}</p>
        <dl class="ro"><div><dt>Name</dt><dd>${e(p.display_name || "Not set")}</dd></div><div><dt>Level</dt><dd>${e(p.level || "Beginner")}</dd></div></dl>
        <p class="meta">Name and level are chosen by the member.</p>
        <div class="field"><span class="lab">Usual equipment</span>${A().eqTiles("data-am-e", p.equipment || [])}</div>
        <div class="btns"><button class="go" type="submit">Save equipment</button></div></form>
      <form class="card" id="am-note"><h3>Notes and links</h3><p class="meta">The member sees these under My workouts.</p>
        <div class="field"><label for="am-body">Note</label><textarea id="am-body" maxlength="2000" rows="3" required></textarea></div>
        <div class="field"><label for="am-link">Link (optional, https)</label><input id="am-link" type="text" inputmode="url" autocapitalize="off" spellcheck="false" maxlength="500" placeholder="Paste a link, like youtube.com/shorts/…"></div>
        <div class="field"><label for="am-about">About</label><select id="am-about"><option value="">Their workouts in general</option>${workouts.map((w) => `<option value="${e(w.id)}">${e(w.name)}</option>`).join("")}</select></div>
        <div class="btns"><button class="go" type="submit">Send note</button></div>
        ${notes.length ? `<div class="nl">${notes.map((n) => `<div class="cn"><p>${e(n.body)}</p>${n.link ? `<a href="${e(n.link)}" target="_blank" rel="noopener noreferrer">${e(n.link)}</a>` : ""}<span class="meta">${e(A().fmtDate(n.created_at))} · ${n.saved_workout_id ? e(wname(n.saved_workout_id)) : "general"} · ${n.read_at ? "seen" : "not seen yet"}</span><button class="ghost danger sm" type="button" data-am-delnote="${e(n.id)}">${confirmKey === "note" + n.id ? "Yes, delete" : "Delete"}</button></div>`).join("")}</div>` : ""}
      </form>
      ${suggestCard()}
      <h3>Saved workouts (${workouts.length})</h3><p class="meta">"Theirs" = saved by the member. "From you" = a workout you suggested. Tap one to see or edit it.</p>
      ${workouts.length ? workouts.map((w) => wForm(w)).join("") : `<p class="meta">No saved workouts yet.</p>`}
      <div class="card"><h3>Account</h3><p class="meta">${p.closed_at ? "Closed: they're signed out and can't sign in. Their records are kept." : "Open."}</p>
        <div class="btns" id="am-acct">${p.closed_at ? `<button class="go" type="button" data-am="reopen">Reopen account</button>` : `<button class="ghost danger" type="button" data-am="close1">Close account</button>`}</div></div>`;
  }

  // When each workout was last done, most recent first: the starting point for a suggestion.
  const lastDone = (w) => (w.workout_logs[0] ? String(w.workout_logs[0].performed_at) : "");
  function suggestCard() {
    const { profile: p, workouts, draft } = M_, who = e(p.display_name || "them");
    if (draft) return `<div class="card y" id="am-suggest"><h3>Suggest a workout</h3><p class="meta">Adjust the moves, then send. It shows on ${who === "them" ? "their" : who + "'s"} list as "From your coach".</p>${wForm(draft)}</div>`;
    const done = workouts.filter(lastDone).sort((x, y) => lastDone(y).localeCompare(lastDone(x)));
    const rest = workouts.filter((w) => !lastDone(w));
    const recent = workouts.flatMap((w) => w.workout_logs.map((l) => [l.performed_at, w.name])).sort((x, y) => String(y[0]).localeCompare(String(x[0]))).slice(0, 3);
    return `<div class="card y" id="am-suggest"><h3>Suggest a workout</h3>
      <p class="meta">Start from a workout they've completed, change the moves, and send it. It shows on their list as "From your coach".</p>
      ${recent.length ? `<p class="meta"><b>Recent sessions:</b> ${recent.map(([d, n]) => `${e(A().fmtDate(d))} · ${e(n)}`).join("; ")}</p>` : `<p class="meta">They haven't completed a workout yet.</p>`}
      <div class="field"><label for="am-from">Start from</label><select id="am-from">${done.map((w) => `<option value="${e(w.id)}">${e(w.name)} — last done ${e(A().fmtDate(lastDone(w)))}, ${w.workout_logs.length} session${w.workout_logs.length === 1 ? "" : "s"}</option>`).join("")}${rest.map((w) => `<option value="${e(w.id)}">${e(w.name)} — not done yet</option>`).join("")}<option value="">Start empty</option></select></div>
      <div class="btns"><button class="go" type="button" data-am="draft">Start a suggestion</button></div></div>`;
  }
  function wForm(w) {
    const draft = w.id === "draft", n = w.workout_logs.length;
    const meta = `${e(w.level)} · ${n ? `${n} session${n === 1 ? "" : "s"} · last ${e(A().fmtDate(lastDone(w)))}` : "not done yet"}`;
    const body = `<form class="amw" data-amw="${e(w.id)}">
        <div class="field"><label for="amw-n-${e(w.id)}">Workout name</label><input id="amw-n-${e(w.id)}" maxlength="80" value="${e(w.name)}" required></div>
        <div class="amx">${(w.exercises || []).map((x, i) => x.name === "Gather" ? `<div class="amxr"><span class="meta">Opening</span><span>Gather · ${e(x.reps || "0:30")}</span></div>` : `<div class="amxr"><span class="meta">${e(x.block || x.course || "")}</span>
          ${moveSelect(w, x, i)}${repSelect(w, x, i)}
          <label class="rm"><input type="checkbox" data-x="d" data-i="${i}"> Remove</label></div>`).join("")}
          <div class="amxr add"><span class="meta">Add a move</span><select aria-label="Add a move" data-x="add"><option value="">Choose a move…</option>${moveChoices(w).map((g) => `<optgroup label="${e(g.label)}">${g.items.map((it) => opt(`${g.c}|${it.name}`, it.version === it.name ? it.name : `${it.name} · ${it.version}`, "")).join("")}</optgroup>`).join("")}</select></div></div>
        ${draft ? `<div class="field"><label for="am-dmsg">Message with it (optional)</label><textarea id="am-dmsg" maxlength="2000" rows="2" placeholder="Why this workout, what to focus on…"></textarea></div>
          <div class="btns"><button class="go" type="submit">Send to ${e(M_.profile.display_name || "member")}</button><button class="ghost" type="button" data-am="discard">Discard</button></div>`
        : `<div class="btns"><button class="go" type="submit">Save workout</button></div>
        ${n ? `<details><summary>Past sessions</summary>${A().sessionsHtml(w, true)}</details>` : ""}`}
      </form>`;
    if (draft) return body;
    // Saved workouts are a list: one line each (whose, name, level, sessions); open one to edit it.
    return `<details class="card amwd${w.source === "coach" ? " coach" : ""}"${OPEN.has(w.id) ? " open" : ""} data-amwd="${e(w.id)}"><summary><span class="src${w.source === "coach" ? " c" : ""}">${w.source === "coach" ? "From you" : "Theirs"}</span><b>${e(w.name)}</b><span class="meta">${meta}</span></summary>${body}</details>`;
  }
  const OPEN = new Set(); // saved workouts left open in the back office
  document.addEventListener("toggle", (ev) => { const d = ev.target; if (d.dataset && d.dataset.amwd) { if (d.open) OPEN.add(d.dataset.amwd); else OPEN.delete(d.dataset.amwd); } }, true);
  const wOf = (id) => (id === "draft" ? M_ && M_.draft : M_ && M_.workouts.find((x) => x.id === id));
  // Reads a workout editor: changed moves, reps, removals, and the move to add.
  function readForm(f, w) {
    const flat = moveChoices(w).flatMap((g) => g.items.map((y) => Object.assign({ c: g.c }, y)));
    const pick = (val) => { const [c, ...rest] = String(val).split("|"); const name = rest.join("|"); return flat.find((y) => y.c === c && y.name === name); };
    const ex = clone(w.exercises || []).map((x, i) => {
      if (x.name === "Gather") return x;
      if (f.querySelector(`[data-x=d][data-i="${i}"]`).checked) return null;
      const m = pick(f.querySelector(`[data-x=m][data-i="${i}"]`).value), r = f.querySelector(`[data-x=r][data-i="${i}"]`).value;
      if (m && (m.c !== x.course || m.name !== x.name)) {
        const reps = m.c === "strength" ? repChoices("strength", m.timed, "", w.level)[0] : (m.c === x.course ? r : x.reps);
        return Object.assign(x, { name: m.name, version: m.version, course: m.c, block: BLOCK[m.c], eqKey: "bw", equipment: "", sets: m.c === "strength" ? "3 rounds" : "1", reps: m.c === x.course ? r : reps });
      }
      return Object.assign(x, { reps: r || x.reps });
    }).filter(Boolean);
    const add = pick(f.querySelector("[data-x=add]").value);
    if (add) { const rc = repChoices(add.c, add.timed, "", w.level); ex.push({ name: add.name, version: add.version, course: add.c, block: BLOCK[add.c], eqKey: "bw", equipment: "", sets: add.c === "strength" ? "3 rounds" : "1", reps: add.c !== "strength" && rc.includes("1:00") ? "1:00" : rc[0] }); }
    // keep the workout in course order: warm-up, aerobic, exercises, cool-down
    const ord = { dynamic: 1, aerobic: 2, strength: 3, static: 4 };
    return ex.map((x, i) => [x, i]).sort((p, q) => (p[0].name === "Gather" ? 0 : ord[p[0].course] || 3) - (q[0].name === "Gather" ? 0 : ord[q[0].course] || 3) || p[1] - q[1]).map((p) => p[0]);
  }

  /* ---------- Exercises ---------- */
  const listOf = (menus, s) => (COURSE[s] ? menus[s] : menus.strength[s]);
  function exercises() {
    const m = cfg().menus;
    const opts = [["dynamic", COURSE.dynamic], ["aerobic", COURSE.aerobic], ...[1, 2, 3, 4, 5, 6, 7].map((d) => [String(d), `Day ${d} · ${m.days[d - 1]}`]), ["static", COURSE.static]];
    const list = listOf(m, sel) || [];
    box.innerHTML = head("admin-exercises") + `
      <div class="field"><label for="ax-sel">Menu</label><select id="ax-sel">${opts.map(([k, l]) => `<option value="${k}"${k === sel ? " selected" : ""}>${e(l)}</option>`).join("")}</select></div>
      <div class="btns"><button class="go" type="button" data-ax-new="1">Add a move</button></div>
      <div class="list">${list.map((it) => `<div class="card axr"><div><b>${e(it.name)}</b><span class="meta">${it.video ? "Video · " : ""}${it.need ? "Needs equipment at some levels" : "No equipment needed"}</span></div>
        <button class="ghost" type="button" data-ax-edit="${e(it.name)}">Edit</button></div>`).join("")}</div>
      <div id="ax-form"></div>`;
    if (editing !== null) drawMoveForm();
  }
  function drawMoveForm() {
    const m = cfg().menus, lib = cfg().lib, strength = !COURSE[sel];
    const it = editing === "" ? { name: "", cue: "", v: {}, need: null, alt: {} } : (listOf(m, sel) || []).find((x) => x.name === editing);
    if (!it) { editing = null; return; }
    const eq = cfg().eq.filter((q) => q[0] !== "bw");
    const needAt = (lv) => (Array.isArray(it.need) ? it.need : (it.need && it.need[lv]) || []);
    const libOf = (k) => ((lib[it.name] || []).find((x) => x[0] === k) || [k, ""])[1];
    document.getElementById("ax-form").innerHTML = `<form class="card axf" id="ax-move"><h3>${editing ? `Edit ${e(it.name)}` : "New move"}</h3>
      <div class="field"><label for="ax-name">Name</label><input id="ax-name" maxlength="80" required value="${e(it.name)}"></div>
      <div class="field"><label for="ax-cue">Coaching cue</label><textarea id="ax-cue" maxlength="300" rows="2">${e(it.cue || "")}</textarea></div>
      <div class="field"><label for="ax-video">YouTube link</label><input id="ax-video" type="text" inputmode="url" autocapitalize="off" spellcheck="false" maxlength="300" placeholder="Paste a YouTube link" value="${e(it.video || "")}"></div>
      ${strength ? `<label class="axck"><input type="checkbox" id="ax-timed"${it.timed ? " checked" : ""}> Timed (seconds instead of reps)</label>
      ${LV.map((lv) => `<fieldset class="axl"><legend>${lv}</legend>
        <div class="field"><label for="ax-v-${lv}">Version</label><input id="ax-v-${lv}" maxlength="120" required value="${e((it.v || {})[lv] || "")}"></div>
        <div class="field"><span class="lab">Needs one of (leave all off if no equipment needed)</span><div class="chips">${eq.map(([k, l]) => `<button class="chip sm" type="button" data-ax-need="${lv}|${e(k)}" aria-pressed="${needAt(lv).includes(k)}">${e(l)}</button>`).join("")}</div></div>
        <div class="field"><label for="ax-alt-${lv}">No-equipment version at this level (optional; if blank and gear is missing, the move drops to an easier level or is hidden)</label><input id="ax-alt-${lv}" maxlength="120" value="${e((it.alt || {})[lv] || "")}"></div>
      </fieldset>`).join("")}` : `<div class="field"><span class="lab">Needs one of (leave all off if no equipment needed)</span><div class="chips">${eq.map(([k, l]) => `<button class="chip sm" type="button" data-ax-need="all|${e(k)}" aria-pressed="${needAt("Beginner").includes(k)}">${e(l)}</button>`).join("")}</div></div>`}
      <details><summary>Equipment versions (what people see when they have that equipment)</summary>
        ${[["bw", "No equipment"], ...eq].map(([k, l]) => `<div class="field"><label for="ax-lib-${e(k)}">${e(l)}</label><input id="ax-lib-${e(k)}" data-lib="${e(k)}" maxlength="120" value="${e(libOf(k))}"></div>`).join("")}
      </details>
      <div class="btns"><button class="go" type="submit">Save move</button><button class="ghost" type="button" data-ax-cancel="1">Cancel</button>
        ${editing ? `<button class="ghost danger" type="button" data-ax-del="1">${confirmKey === "move" ? "Yes, remove it" : "Remove move"}</button>` : ""}</div></form>`;
    document.getElementById("ax-form").scrollIntoView({ block: "start" });
  }
  async function saveMove() {
    const m = clone(cfg().menus), lib = clone(cfg().lib), strength = !COURSE[sel];
    const list = listOf(m, sel), old = editing ? list.find((x) => x.name === editing) : null;
    const val = (id) => (document.getElementById(id) || { value: "" }).value.trim();
    const name = val("ax-name"), video = fixLink(val("ax-video"));
    if (!name) return msg("Not saved. Give the move a name.", true);
    if (!httpsOk(video)) return msg("Not saved. That doesn't look like a web link. Paste the full YouTube address.", true);
    if (list.some((x) => x.name === name && x !== old)) return msg(`Not saved. "${name}" is already on this menu.`, true);
    const it = old ? Object.assign(old, {}) : {};
    it.name = name; it.cue = val("ax-cue");
    if (video) it.video = video; else delete it.video;
    const pressed = (lv) => [...document.querySelectorAll(`[data-ax-need^="${lv}|"][aria-pressed=true]`)].map((b) => b.dataset.axNeed.split("|")[1]);
    if (strength) {
      it.timed = document.getElementById("ax-timed").checked;
      it.v = {}; const need = {}, alt = {};
      for (const lv of LV) { it.v[lv] = val("ax-v-" + lv); const n = pressed(lv); if (n.length) need[lv] = n; const a = val("ax-alt-" + lv); if (a && n.length) alt[lv] = a; }
      if (Object.keys(need).length) it.need = need; else delete it.need;
      if (Object.keys(alt).length) it.alt = alt; else delete it.alt;
      if (!it.src) it.src = "back office";
    } else { const n = pressed("all"); if (n.length) it.need = n; else delete it.need; }
    if (!old) list.push(it);
    const versions = [...document.querySelectorAll("[data-lib]")].map((i) => [i.dataset.lib, i.value.trim()]).filter((x) => x[1]);
    if (old && editing !== name) delete lib[editing];
    if (versions.length) lib[name] = versions; else delete lib[name];
    const bad = A().B.checkMenus(m);
    if (bad.length) return msg(problems(bad), true);
    if (await saveConfig("menus", { dynamic: m.dynamic, aerobic: m.aerobic, static: m.static, strength: m.strength }) && await saveConfig("lib", lib)) {
      editing = null; exercises(); msg(`Saved "${name}". It's live now.`); A().rerender();
    }
  }
  async function removeMove() {
    const m = clone(cfg().menus), lib = clone(cfg().lib);
    if (COURSE[sel]) m[sel] = m[sel].filter((x) => x.name !== editing); else m.strength[sel] = m.strength[sel].filter((x) => x.name !== editing);
    const bad = A().B.checkMenus(m);
    if (bad.length) { confirmKey = null; drawMoveForm(); return msg(problems(bad), true); }
    const gone = editing; delete lib[gone];
    if (await saveConfig("menus", { dynamic: m.dynamic, aerobic: m.aerobic, static: m.static, strength: m.strength }) && await saveConfig("lib", lib)) {
      editing = null; confirmKey = null; exercises(); msg(`Removed "${gone}".`); A().rerender();
    }
  }

  /* ---------- Time & reps ---------- */
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  function times() {
    const P = cfg().plans, R = cfg().ranges, RS = cfg().rest, C = ["dynamic", "aerobic", "strength", "static"], L = A().B.LABEL;
    box.innerHTML = head("admin-times") + `<form class="card" id="at-form">
      <h3>Time plans</h3><p class="meta">For each time: how many picks and how many minutes per part. Minutes must add up to the time.</p>
      ${Object.keys(P).sort((a, b) => a - b).map((t) => `<fieldset class="atp" data-t-row="${e(t)}"><legend>${e(t)} minutes <span class="sum"></span></legend>
        ${C.map((c) => `<div class="atr"><span>${e(L[c])}</span><select data-at="${e(t)}|${c}|0" aria-label="${e(t)} minutes ${e(L[c])} picks">${range(1, 12).map((n) => opt(n, `${n} pick${n === 1 ? "" : "s"}`, P[t][c][0])).join("")}</select><select data-at="${e(t)}|${c}|1" aria-label="${e(t)} minutes ${e(L[c])} minutes">${range(1, 60).map((n) => opt(n, `${n} min`, P[t][c][1])).join("")}</select></div>`).join("")}
      </fieldset>`).join("")}
      <h3>Rep ranges</h3><p class="meta">Every exercise uses its level's range, 3 rounds.</p>
      ${LV.map((lv) => `<div class="field ar"><span class="lab">${lv}</span><select data-ar="${lv}|0" aria-label="${lv} low">${range(1, 60).map((n) => opt(n, n, R[lv][0])).join("")}</select> to <select data-ar="${lv}|1" aria-label="${lv} high">${range(2, 100).map((n) => opt(n, n, R[lv][1])).join("")}</select> reps</div>`).join("")}
      <h3>Rest in the guided workout</h3><p class="meta">After each exercise the rest counts down, then the next move appears. Rep moves wait for Done; timed moves wait for Start.</p>
      ${LV.map((lv) => `<div class="field ar"><span class="lab">${lv}</span><select data-ars="${lv}|0" aria-label="${lv} rest between moves">${[0, 10, 15, 20, 25, 30, 40, 45, 60, 75, 90, 120].map((n) => opt(n, `${n} sec`, RS[lv][0])).join("")}</select> between moves, <select data-ars="${lv}|1" aria-label="${lv} rest between rounds">${[0, 30, 45, 60, 75, 90, 120, 150, 180].map((n) => opt(n, `${n} sec`, RS[lv][1])).join("")}</select> between rounds</div>`).join("")}
      <div class="btns"><button class="go" type="submit">Save time plans, rep ranges and rest</button></div></form>`;
    sums();
  }
  // Shows each time's minutes adding up as you choose, so a plan that doesn't add up is visible before saving.
  function sums() {
    for (const fs of box.querySelectorAll("[data-t-row]")) {
      const t = +fs.dataset.tRow, total = [...fs.querySelectorAll('[data-at$="|1"]')].reduce((n, x) => n + (+x.value || 0), 0);
      const out = fs.querySelector(".sum");
      out.textContent = total === t ? `= ${total} ✓` : `= ${total} of ${t}`; out.classList.toggle("off", total !== t);
    }
  }
  async function saveTimes() {
    const plans = clone(cfg().plans), ranges = clone(cfg().ranges), rest = clone(cfg().rest);
    for (const i of document.querySelectorAll("[data-ars]")) { const [lv, k] = i.dataset.ars.split("|"); rest[lv][+k] = parseInt(i.value, 10); }
    for (const i of document.querySelectorAll("[data-at]")) { const [t, c, k] = i.dataset.at.split("|"); plans[t][c][+k] = parseInt(i.value, 10); }
    for (const i of document.querySelectorAll("[data-ar]")) { const [lv, k] = i.dataset.ar.split("|"); ranges[lv][+k] = parseInt(i.value, 10); }
    const bad = [...A().B.checkPlans(plans), ...A().B.checkRanges(ranges), ...A().B.checkRest(rest), ...A().B.checkMenus(cfg().menus, plans)];
    if (bad.length) return msg(problems(bad), true);
    if (await saveConfig("plans", plans) && await saveConfig("ranges", ranges) && await saveConfig("rest", rest)) { msg("Saved. New workouts use these now."); A().rerender(); }
  }

  /* ---------- Equipment ---------- */
  function usedBy(k) {
    const m = cfg().menus, lib = cfg().lib, out = new Set();
    const all = [...m.dynamic, ...m.aerobic, ...m.static, ...Object.values(m.strength).flat()];
    for (const it of all) { const n = Array.isArray(it.need) ? it.need : Object.values(it.need || {}).flat(); if (n.includes(k)) out.add(it.name); }
    for (const [name, rows] of Object.entries(lib)) if (rows.some((r) => r[0] === k)) out.add(name);
    return [...out];
  }
  function equipment() {
    const eq = cfg().eq.filter((q) => q[0] !== "bw");
    box.innerHTML = head("admin-equipment") + `<form class="card" id="ae-form"><h3>Equipment choices</h3><p class="meta">Rename any choice. To decide which moves use it, edit the moves under Exercises.</p>
      ${eq.map(([k, l]) => `<div class="field aer"><label for="ae-${e(k)}">${e(l)}</label><input id="ae-${e(k)}" data-ae="${e(k)}" maxlength="40" required value="${e(l)}">
        <button class="ghost danger sm" type="button" data-ae-del="${e(k)}">${confirmKey === "eq" + k ? "Yes, remove" : "Remove"}</button></div>`).join("")}
      <div class="field"><label for="ae-new">Add equipment</label><input id="ae-new" maxlength="40" placeholder="For example: Sandbag"></div>
      <div class="btns"><button class="go" type="submit">Save equipment</button></div></form>`;
  }
  async function saveEquipment(removeKey) {
    const cur = cfg().eq;
    let eq = cur.map(([k, l]) => { const i = document.querySelector(`[data-ae="${CSS.escape(k)}"]`); return [k, i ? i.value.trim() || l : l]; });
    if (removeKey) eq = eq.filter((q) => q[0] !== removeKey);
    const add = (document.getElementById("ae-new") || { value: "" }).value.trim();
    if (add && !removeKey) {
      let key = add.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20) || "item";
      while (eq.some((q) => q[0] === key)) key += "-2";
      if (eq.some((q) => q[1].toLowerCase() === add.toLowerCase())) return msg(`Not saved. "${add}" is already a choice.`, true);
      eq.push([key, add]);
    }
    if (await saveConfig("eq", eq)) { confirmKey = null; equipment(); msg(removeKey ? "Removed." : "Saved. The equipment choices are live."); A().rerender(); }
  }

  /* ---------- Page text ---------- */
  function text() {
    const t = cfg().text || {};
    box.innerHTML = head("admin-text") + `<form class="card" id="atx-form"><h3>Page text</h3><p class="meta">Leave a box empty to use the original wording, shown in grey.</p>
      ${TEXT.map(([k, l, d]) => `<div class="field"><label for="atx-${k}">${e(l)}</label>${k === "safety" ? `<textarea id="atx-${k}" data-atx="${k}" maxlength="400" rows="3" placeholder="${e(d)}">${e(t[k] || "")}</textarea>` : `<input id="atx-${k}" data-atx="${k}" maxlength="80" placeholder="${e(d)}" value="${e(t[k] || "")}">`}</div>`).join("")}
      <div class="btns"><button class="go" type="submit">Save page text</button></div></form>`;
  }
  async function saveText() {
    const out = {};
    for (const i of document.querySelectorAll("[data-atx]")) if (i.value.trim()) out[i.dataset.atx] = i.value.trim();
    if (await saveConfig("text", out)) { msg("Saved. The new wording is live."); A().rerender(); }
  }

  /* ---------- History: every settings change, with restore ---------- */
  let hist = [];
  const when = (iso) => { try { return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); } catch (_) { return ""; } };
  async function history() {
    box.innerHTML = head("admin-history") + `<p class="meta">Loading…</p>`;
    const { data, error } = await A().sb.from("site_config_history").select("id, key, value, action, changed_at").order("changed_at", { ascending: false }).limit(150);
    if (error) { box.innerHTML = head("admin-history"); return msg(A().friendly(error), true); }
    hist = data || []; drawHistory();
  }
  function drawHistory() {
    const live = {}; for (const h of hist) if (!(h.key in live)) live[h.key] = h.id;
    box.innerHTML = head("admin-history") + `<div class="card"><h3>Undo a change</h3><p class="meta">Every save in the back office is kept here. Restore puts that version back for everyone. "Original" goes back to the built-in program for that part.</p>
      <div class="btns">${Object.keys(KEYNAME).map((k) => `<button class="ghost sm" type="button" data-hreset="${k}">${confirmKey === "reset" + k ? `Yes, original ${e(KEYNAME[k].toLowerCase())}` : `Original ${e(KEYNAME[k].toLowerCase())}`}</button>`).join("")}</div></div>
      ${hist.length ? `<div class="list">${hist.map((h) => `<div class="card hrow"><div><b>${e(KEYNAME[h.key] || h.key)}</b><span class="meta">${h.action === "reset" ? "Back to original" : "Saved"} · ${e(when(h.changed_at))}${live[h.key] === h.id ? " · in use now" : ""}</span></div>
        ${live[h.key] === h.id ? "" : `<button class="ghost sm" type="button" data-hrestore="${e(h.id)}">${confirmKey === "h" + h.id ? "Yes, restore" : "Restore"}</button>`}</div>`).join("")}</div>` : `<p class="meta">No changes yet. Saves you make in the other tabs will appear here.</p>`}`;
  }
  async function restore(h) {
    const B = A().B;
    if (h.value === null) { const { error } = await A().sb.from("site_config").delete().eq("key", h.key); if (error) return msg(A().friendly(error), true); }
    else {
      const bad = h.key === "menus" ? B.checkMenus(h.value) : h.key === "plans" ? B.checkPlans(h.value) : h.key === "ranges" ? B.checkRanges(h.value) : h.key === "rest" ? B.checkRest(h.value) : [];
      if (bad.length) return msg(problems(bad), true);
      if (!(await saveConfig(h.key, h.value))) return;
    }
    confirmKey = null; msg(`Restored ${KEYNAME[h.key] || h.key}. Reload the page to see the original if you went back to it.`); await history(); msg(`Restored ${(KEYNAME[h.key] || h.key).toLowerCase()} from ${when(h.changed_at)}.`);
  }

  /* ---------- Stats: private totals, no names ---------- */
  let statDays = 30;
  async function stats() {
    box.innerHTML = head("admin-stats") + `<p class="meta">Loading…</p>`;
    const { data, error } = await A().sb.rpc("admin_stats", { p_days: statDays });
    if (error) { box.innerHTML = head("admin-stats"); return msg(A().friendly(error), true); }
    const d = data || {}, c = d.counts || {}, n = (k) => +(c[k] || 0), m = cfg().menus;
    const moves = Object.entries(d.moves || {}).sort((a, b) => b[1] - a[1]);
    const top = moves.slice(0, 10), most = top.length ? top[0][1] : 1;
    const all = [...m.dynamic, ...m.aerobic, ...m.static, ...Object.values(m.strength).flat()].map((x) => x.name);
    const never = [...new Set(all)].filter((x) => !(d.moves || {})[x]);
    const rows = (obj, label) => { const e2 = Object.entries(obj || {}).sort((a, b) => (+a[0] || a[0]) > (+b[0] || b[0]) ? 1 : -1), mx = Math.max(1, ...e2.map((x) => x[1])); return e2.length ? e2.map(([k, v]) => `<div class="bar"><span>${e(label(k))}</span><i style="width:${Math.round((v / mx) * 100)}%"></i><b>${e(v)}</b></div>`).join("") : `<p class="meta">No data yet.</p>`; };
    box.innerHTML = head("admin-stats") + `
      <div class="field"><label for="st-days">Period</label><select id="st-days">${[7, 30, 90, 365].map((x) => `<option value="${x}"${x === statDays ? " selected" : ""}>Last ${x} days</option>`).join("")}</select></div>
      <div class="kpis">${[["build", "Workouts built"], ["start", "Workouts started"], ["finish", "Workouts finished"], ["save", "Workouts saved"], ["log", "Sessions logged"]].map(([k, l]) => `<div class="card kpi"><b>${e(n(k))}</b><span>${e(l)}</span></div>`).join("")}
        <div class="card kpi"><b>${n("start") ? Math.round((n("finish") / n("start")) * 100) + "%" : "–"}</b><span>Finish rate</span></div></div>
      <div class="card"><h3>Most picked moves</h3>${top.length ? top.map(([k, v]) => `<div class="bar"><span>${e(k)}</span><i style="width:${Math.round((v / most) * 100)}%"></i><b>${e(v)}</b></div>`).join("") : `<p class="meta">No workouts built yet.</p>`}</div>
      <div class="card"><h3>Never picked</h3><p class="meta">${never.length && moves.length ? e(never.slice(0, 40).join(", ")) + (never.length > 40 ? ` and ${never.length - 40} more` : "") : moves.length ? "Every move has been picked at least once." : "No workouts built yet."}</p></div>
      <div class="card"><h3>Time chosen</h3>${rows(d.minutes, (k) => k + " min")}</div>
      <div class="card"><h3>Day</h3>${rows(d.day, (k) => "Day " + k + " · " + (m.days[+k - 1] || ""))}</div>
      <div class="card"><h3>Level</h3>${rows(d.level, (k) => k)}</div>
      <p class="meta">Counts only: no names, emails or accounts are stored with these. Visitors who aren't signed in are counted too.</p>`;
  }

  /* ---------- events ---------- */
  document.addEventListener("click", async (ev) => {
    const t = ev.target.closest("button"); if (!t || !box || !box.contains(t)) return;
    const sb = A().sb;
    if (t.dataset.amE || t.dataset.axNeed) { t.setAttribute("aria-pressed", String(t.getAttribute("aria-pressed") !== "true")); return; }
    if (t.dataset.am === "draft") {
      const base = M_.workouts.find((w) => w.id === document.getElementById("am-from").value), p = M_.profile;
      M_.draft = { id: "draft", name: base ? base.name : "", level: p.level || (base && base.level) || "Beginner", day: (base && base.day) || 1, equipment: base ? base.equipment : p.equipment || [], exercises: clone(base ? base.exercises || [] : []), workout_logs: [] };
      drawMember(); const n = document.getElementById("amw-n-draft"); if (n) { n.scrollIntoView({ block: "center" }); n.focus(); } return;
    }
    if (t.dataset.am === "discard") { M_.draft = null; drawMember(); return; }
    if (t.dataset.am === "close1") { document.getElementById("am-acct").innerHTML = `<button class="ghost danger" type="button" data-am="close2">Yes, close this account</button><button class="ghost" type="button" data-am="keep">Keep it open</button>`; return; }
    if (t.dataset.am === "keep") { drawMember(); return; }
    if (t.dataset.am === "close2" || t.dataset.am === "reopen") {
      const closed_at = t.dataset.am === "reopen" ? null : new Date().toISOString();
      const { error } = await sb.from("profiles").update({ closed_at }).eq("id", M_.profile.id);
      if (error) return msg(A().friendly(error), true);
      M_.profile.closed_at = closed_at; drawMember(); msg(closed_at ? "Account closed. They can't sign in; their records are kept." : "Account reopened. They can sign in again."); return;
    }
    if (t.dataset.amDelnote) {
      const id = t.dataset.amDelnote;
      if (confirmKey !== "note" + id) { confirmKey = "note" + id; drawMember(); return; }
      const { error } = await sb.from("coach_notes").delete().eq("id", id);
      if (error) return msg(A().friendly(error), true);
      confirmKey = null; M_.notes = M_.notes.filter((n) => n.id !== id); drawMember(); msg("Note deleted."); return;
    }
    if (t.dataset.hrestore) {
      const h = hist.find((x) => String(x.id) === t.dataset.hrestore); if (!h) return;
      if (confirmKey !== "h" + h.id) { confirmKey = "h" + h.id; drawHistory(); return; }
      await restore(h); return;
    }
    if (t.dataset.hreset) {
      const k = t.dataset.hreset;
      if (confirmKey !== "reset" + k) { confirmKey = "reset" + k; drawHistory(); return; }
      const { error } = await sb.from("site_config").delete().eq("key", k);
      if (error) return msg(A().friendly(error), true);
      confirmKey = null; await history(); msg(`${KEYNAME[k]} went back to the original. Reload the page to see it.`); return;
    }
    if (t.dataset.axNew) { editing = ""; confirmKey = null; drawMoveForm(); return; }
    if (t.dataset.axEdit) { editing = t.dataset.axEdit; confirmKey = null; drawMoveForm(); return; }
    if (t.dataset.axCancel) { editing = null; confirmKey = null; document.getElementById("ax-form").innerHTML = ""; return; }
    if (t.dataset.axDel) { if (confirmKey !== "move") { confirmKey = "move"; t.textContent = "Yes, remove it"; return; } await removeMove(); return; }
    if (t.dataset.aeDel) {
      const k = t.dataset.aeDel, used = usedBy(k);
      if (used.length) return msg(`Not removed. ${eqName(k)} is used by ${used.slice(0, 5).join(", ")}${used.length > 5 ? ` and ${used.length - 5} more` : ""}. Change those moves under Exercises first.`, true);
      if (confirmKey !== "eq" + k) { confirmKey = "eq" + k; t.textContent = "Yes, remove"; return; }
      await saveEquipment(k); return;
    }
  });
  document.addEventListener("change", (ev) => {
    if (ev.target.id === "ax-sel") { sel = ev.target.value; editing = null; exercises(); return; }
    if (ev.target.matches && ev.target.matches("[data-x=add]") && ev.target.closest("form[data-amw=draft]")) {
      const f = ev.target.closest("form"), nm = f.querySelector("#amw-n-draft").value, msgv = (document.getElementById("am-dmsg") || {}).value || "";
      M_.draft.exercises = readForm(f, M_.draft); M_.draft.name = nm; drawMember();
      const t = document.getElementById("am-dmsg"); if (t) t.value = msgv;
      const s = document.querySelector("form[data-amw=draft] [data-x=add]"); if (s) s.focus();
      return;
    }
    if (ev.target.id === "st-days") { statDays = +ev.target.value || 30; stats(); return; }
    if (ev.target.matches && ev.target.matches("[data-at]")) { sums(); return; }
    // Changing a move offers the reps or times that fit the new move.
    if (ev.target.matches && ev.target.matches("[data-x=m]")) {
      const f = ev.target.closest("form"), w = wOf(f.dataset.amw); if (!w) return;
      const [c, ...rest] = ev.target.value.split("|"), name = rest.join("|");
      const it = moveChoices(w).flatMap((g) => g.items.map((y) => Object.assign({ c: g.c }, y))).find((y) => y.c === c && y.name === name);
      const r = f.querySelector(`[data-x=r][data-i="${ev.target.dataset.i}"]`);
      if (it && r) { const cur = r.value, list = repChoices(c, it.timed, "", w.level); r.innerHTML = list.map((x) => opt(x, x, list.includes(cur) ? cur : list[0])).join(""); }
    }
  });
  document.addEventListener("submit", async (ev) => {
    const f = ev.target; if (!box || !box.contains(f)) return;
    ev.preventDefault();
    const sb = A().sb, btn = f.querySelector("button[type=submit]"); if (btn) btn.disabled = true;
    try {
      if (f.id === "am-profile") {
        const equipment = [...box.querySelectorAll("[data-am-e][aria-pressed=true]")].map((b) => b.dataset.amE);
        const { error } = await sb.from("profiles").update({ equipment }).eq("id", M_.profile.id);
        if (error) return msg(A().friendly(error), true);
        Object.assign(M_.profile, { equipment }); drawMember(); msg("Equipment saved.");
      }
      if (f.id === "am-note") {
        const body = document.getElementById("am-body").value.trim(), link = fixLink(document.getElementById("am-link").value), about = document.getElementById("am-about").value;
        if (!body) return msg("Write a note first.", true);
        if (!httpsOk(link)) return msg("That doesn't look like a web link. Paste the full address, like youtube.com/shorts/…", true);
        const row = { user_id: M_.profile.id, body, link: link || null, saved_workout_id: about || null };
        const ins = await sb.from("coach_notes").insert(row).select("id").single();
        if (ins.error) return msg(A().friendly(ins.error), true);
        let mail = "";
        try {
          const r = await sb.functions.invoke("notify-note", { body: { note_id: ins.data.id } });
          const d = r && r.data;
          mail = d && d.sent ? " They've been emailed too." : d && d.reason === "member turned off note emails" ? " (They've turned off note emails.)" : d && d.reason === "email not set up" ? " (Emails start once your email sender is connected.)" : "";
        } catch (_) {}
        const n = await sb.from("coach_notes").select("id, saved_workout_id, body, link, created_at, read_at").eq("user_id", M_.profile.id).order("created_at", { ascending: false });
        M_.notes = n.data || M_.notes; drawMember(); msg("Note sent. They'll see it under My workouts." + mail);
      }
      if (f.dataset.amw === "draft") {
        const d = M_.draft, name = f.querySelector("#amw-n-draft").value.trim(), note = document.getElementById("am-dmsg").value.trim();
        if (!name) return msg("Give the workout a name.", true);
        const ex = readForm(f, d);
        if (!ex.some((x) => x.name !== "Gather")) return msg("Add at least one move first.", true);
        const ins = await sb.from("saved_workouts").insert({ user_id: M_.profile.id, name, level: d.level, day: d.day, equipment: d.equipment || [], exercises: ex, source: "coach" }).select("id").single();
        if (ins.error) return msg(A().friendly(ins.error), true);
        let mail = "";
        const nt = await sb.from("coach_notes").insert({ user_id: M_.profile.id, saved_workout_id: ins.data.id, body: note || `I made you a new workout: ${name}`, link: null }).select("id").single();
        if (!nt.error) {
          try { const r = await sb.functions.invoke("notify-note", { body: { note_id: nt.data.id } }); mail = r && r.data && r.data.sent ? " They've been emailed too." : ""; } catch (_) {}
        }
        const id = M_.profile.id; M_.draft = null; await member(id);
        msg(`Sent "${name}". It's on their list as "From your coach", with a note so they see it.` + mail);
      } else if (f.dataset.amw) {
        const w = M_.workouts.find((x) => x.id === f.dataset.amw); if (!w) return;
        const name = f.querySelector(`#amw-n-${CSS.escape(w.id)}`).value.trim();
        if (!name) return msg("Give the workout a name.", true);
        const ex = readForm(f, w);
        const { error } = await sb.from("saved_workouts").update({ name, exercises: ex }).eq("id", w.id);
        if (error) return msg(A().friendly(error), true);
        Object.assign(w, { name, exercises: ex }); drawMember(); msg(`Saved "${name}". The member sees the change next time they open it.`);
      }
      if (f.id === "ax-move") await saveMove();
      if (f.id === "at-form") await saveTimes();
      if (f.id === "ae-form") await saveEquipment(null);
      if (f.id === "atx-form") await saveText();
    } finally { if (btn && document.body.contains(btn)) btn.disabled = false; }
  });

  window.NFFBAdmin = { route };
})();
