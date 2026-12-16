/* NFFB Nervous System Program — build-your-own workouts, accounts, saved workouts, rep logs. */
(function () {
  "use strict";
  const P = window.NFFBProgress, B = window.NFFBBuilder;
  const CFG = window.NFFB_CONFIG;
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

  const LEVELS = ["Beginner", "Intermediate", "Advanced"];
  const TIMES = [15, 30, 45, 60];
  const BLOCK_OF = { dynamic: "Dynamic", aerobic: "Aerobic", strength: "Circuit", static: "Static" };
  const COLOR = { dynamic: "Opening", aerobic: "Circuit", strength: "Strength", static: "Close" };
  const PICK_WORD = { dynamic: "dynamic stretch", aerobic: "aerobic", strength: "exercise", static: "static stretch" };

  const $ = (id) => document.getElementById(id);
  const e = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const fmtDate = (iso) => { try { return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); } catch (_) { return ""; } };
  const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : w.endsWith("h") ? "es" : "s"}`;

  let M = null, EQ = [], LIB = {}, TXT = {};
  const T_ = (k, d) => (typeof TXT[k] === "string" && TXT[k].trim() ? TXT[k] : d);
  // Page text the back office can change. Elements with data-txt take their text from here.
  function applyText() { for (const el of document.querySelectorAll("[data-txt]")) { if (!el.dataset.d) el.dataset.d = el.textContent; el.textContent = T_(el.dataset.txt, el.dataset.d); if (el.dataset.txt === "safety") linkSalt(el); } }
  // The word "salt" in the safety note links to Sodium in the Nutrient Atlas (built with DOM nodes, so edited text stays plain text).
  function linkSalt(el) {
    const t = el.textContent, m = /\bsalt\b/i.exec(t); if (!m) return;
    const a = document.createElement("a"); a.href = "/nutrient/#c-M04"; a.className = "saltlink"; a.textContent = m[0];
    el.textContent = ""; el.append(t.slice(0, m.index), a, t.slice(m.index + m[0].length));
  }
  let S = { level: "Beginner", day: 1, minutes: 30, eq: [], picks: {}, built: false, setup: false, dayOn: "" };
  try { const s = JSON.parse(localStorage.getItem("nffb-builder") || "null"); if (s && LEVELS.includes(s.level)) S = Object.assign(S, s); } catch (_) {}
  const save = () => { try { localStorage.setItem("nffb-builder", JSON.stringify(S)); } catch (_) {} };

  let user = null, profile = null, workouts = [], notes = [], openId = null, pending = false, isAdmin = false;

  // Sign-in by emailed code (founder 2026-12-02, "like Canva"). The email address waiting for a code is kept for an hour
  // in this tab, so switching to the mail app and back doesn't lose the code screen.
  function otpEmail() { try { const x = JSON.parse(sessionStorage.getItem("nffb-otp") || "null"); return x && Date.now() - x.t < 36e5 ? x.email : null; } catch { return null; } }
  function setOtpEmail(email) { try { email ? sessionStorage.setItem("nffb-otp", JSON.stringify({ email, t: Date.now() })) : sessionStorage.removeItem("nffb-otp"); } catch {} }
  function flash(text, err) { $("flash").innerHTML = text ? `<p class="msg${err ? " err" : ""}">${e(text)}</p>` : ""; }
  const friendly = (error) => (error && (error.message || error.error_description)) || "Something went wrong. Try again.";

  /* ---------- builder ---------- */
  const pkey = () => `${S.day}|${S.minutes}`;
  // Menus filtered to the person's level and equipment (moves that need missing gear are hidden).
  const FM = () => B.menusFor(M, S.day, S.level, S.eq);
  const menuFor = (c, fm) => ((fm = fm || FM()), (c === "strength" ? fm.strength[String(S.day)] : fm[c]) || []);
  // Current picks, with any move that's no longer available (equipment changed) dropped.
  const picks = () => {
    let p = S.picks[pkey()];
    if (!p) { p = { dynamic: [], aerobic: [], strength: [], static: [] }; S.picks[pkey()] = p; }
    const fm = FM();
    for (const c of B.COURSES) { const ok = new Set(menuFor(c, fm).map((x) => x.name)); p[c] = (p[c] || []).filter((n) => ok.has(n)); }
    return p;
  };
  const eqName = (k) => ((EQ.find((q) => q[0] === k) || [k, k])[1]);
  const orList = (ks) => ks.map(eqName).join(" or ");
  const swap = (name) => { const opts = LIB[name] || [], have = new Set(["bw", ...S.eq]); return opts.find((o) => have.has(o[0])) || null; };
  const verOf = (c, it) => (c === "strength" ? (it.v && it.v[S.level]) || it.name : it.name);

  function renderLevels() { $("levels").innerHTML = LEVELS.map((l) => `<button class="chip" type="button" data-l="${l}" aria-pressed="${l === S.level}">${l}</button>`).join(""); }
  /* Equipment as icon tiles. Icons are drawn here (no outside icon font). Moves added later get a plain "plus" icon. */
  const ICON = {
    band: "M3 12a9 4.5 0 1 0 18 0a9 4.5 0 1 0 -18 0M6 12a6 2 0 1 0 12 0a6 2 0 1 0 -12 0",
    db: "M3.5 8.5h3v7h-3zM17.5 8.5h3v7h-3zM6.5 6.5h2v11h-2zM15.5 6.5h2v11h-2zM8.5 12h7M1.5 12h2M20.5 12h2",
    bar: "M2 3.5h20M5 3.5v17M19 3.5v17M9 3.5l3 5 3-5M12 10.5a1.6 1.6 0 1 0 0.01 0M12 12.5v4.5M12 17l-2 3.5M12 17l2 3.5",
    dip: "M2.5 9h8M13.5 9h8M4 9v12M9 9v12M15 9v12M20 9v12M2.5 9.5l1.5 2M21.5 9.5l-1.5 2",
    rope: "M4 2.5h3v6H4zM17 2.5h3v6h-3zM5.5 8.5c0 14 13 14 13 0",
    ankle: "M2.5 9.5h19v6h-19zM6.5 9.5v6M10.5 9.5v6M14.5 9.5v6M18 9.5v6M21.5 12.5h1",
    mat: "M2.5 7.5h12a4.5 4.5 0 0 1 0 9h-12zM14.5 7.5a4.5 4.5 0 0 0 0 9M14.5 10.5a1.5 1.5 0 0 0 0 3",
    trail: "M14 3.5a1.6 1.6 0 1 0 0.01 0M9.5 21l3-6 3 2.5V21M6 12.5l3.5-3 4 .5 2.5 3M13.5 10l-1.5 5M2.5 21.5h19",
    gym: "M2.5 21V9.5L12 3l9.5 6.5V21zM7.5 15h9M7.5 13v4M16.5 13v4M5.5 21h13",
  };
  // Built-in names are long; tiles show a short form unless the back office renamed the item.
  const SHORT = { db: ["Dumbbells / kettlebell", "Dumbbells"], bar: ["Pull-up bar / rings / park bars", "Pull-up bar"] };
  const tileLabel = (k, lab) => (SHORT[k] && SHORT[k][0] === lab ? SHORT[k][1] : lab);
  function eqTiles(attr, have) {
    return `<div class="eqt">${EQ.filter((q) => q[0] !== "bw").map(([k, lab]) => `<button class="tile" type="button" ${attr}="${e(k)}" aria-pressed="${have.includes(k)}" aria-label="${e(lab)}" title="${e(lab)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k] || "M3.5 3.5h17v17h-17zM12 8v8M8 12h8"}"/></svg><span>${e(tileLabel(k, lab))}</span></button>`).join("")}</div>`;
  }

  function renderEq() { $("eqs").innerHTML = eqTiles("data-eq", S.eq); }
  function renderDays() { $("days").innerHTML = M.days.map((s, i) => `<button class="dy" type="button" data-d="${i + 1}" aria-pressed="${i + 1 === S.day}" aria-label="Day ${i + 1}, ${e(s)}"><b>${i + 1}</b><small>${e(s)}</small></button>`).join(""); }
  function renderTimes() { $("times").innerHTML = TIMES.map((t) => `<button class="chip" type="button" data-t="${t}" aria-pressed="${t === S.minutes}">${t} min</button>`).join(""); }

  // Ready workout (founder 2026-12-16): no picking. Whatever is missing is filled with a sensible mix;
  // what the person swapped in stays.
  function ensurePicks() {
    const p = picks(); if (B.complete(p, S.minutes)) return p;
    const sp = B.smartPicks({ menus: FM(), day: S.day, minutes: S.minutes, level: S.level, eq: S.eq, lib: LIB });
    const fm = FM();
    for (const c of B.COURSES) {
      const n = B.need(S.minutes, c); let cur = (p[c] || []).slice(0, n);
      for (const x of [...(sp[c] || []), ...menuFor(c, fm).map((y) => y.name)]) { if (cur.length >= n) break; if (!cur.includes(x)) cur.push(x); }
      p[c] = cur;
    }
    save(); return p;
  }
  let openSet = false;   // the settings panel, opened from the one-line summary
  function renderMenu() {
    const box = $("menu"); if (box) box.innerHTML = "";
    const setup = $("setup"), tw = $("tweak"), first = !S.setup;
    if (!setup || !tw || !M) return;
    setup.hidden = !(first || openSet);
    $("setupintro").hidden = !first;
    const rd = $("ready"); rd.textContent = first ? "Show my workout" : "Done"; rd.hidden = !(first || openSet);
    $("dayrow").hidden = first;   // the first time, today is simply used
    tw.hidden = first;
    tw.setAttribute("aria-expanded", String(openSet));
    const gear = S.eq.length ? S.eq.map((k) => tileLabel(k, eqName(k))).join(", ") : "No equipment";
    tw.innerHTML = `<span class="slt">${e(S.level)} · ${e(gear)}</span><span class="slc">${openSet ? "Close" : "Change"}</span>`;
    renderBar();
  }

  let W = null; // current built workout
  function workoutExercises() {
    const exercises = [];
    for (const s of W.sections) for (const it of s.items) {
      const sw = swap(it.name);
      exercises.push({ name: it.name, version: it.version || it.name, eqKey: sw ? sw[0] : "bw", equipment: sw && sw[0] !== "bw" ? sw[1] : "",
        sets: s.course === "strength" ? `${s.rounds} rounds` : "1", reps: s.course === "strength" ? it.reps : mmss(it.seconds),
        seconds: it.seconds, block: it.name === "Gather" ? "Opening" : BLOCK_OF[s.course], course: s.course });
    }
    return exercises;
  }
  // The sticky panel at the bottom of the page: while picking it shows progress and "Build my workout";
  // once built it becomes the day's workout, its length and "Start workout" (founder 2026-12-01).
  function renderBar() {
    const box = $("actionbar"); if (!box) return;
    if (!S.setup || !W || openSet) { box.innerHTML = ""; return; }   // out of the way while settings are open
    box.innerHTML = `<div class="pickbar ready startbar" id="pickbar"><div class="pbm"><span class="pbd">${S.day === todayDay() ? "Today" : "Day " + S.day} · ${e(M.days[S.day - 1])}</span><span class="pbt">${S.minutes}-minute workout · ${e(S.level)}</span></div>
        <div class="pbs"><button class="go" type="button" id="start">${e(T_("start", "Start workout"))}</button></div></div>`;
  }
  function renderBuilt() {
    const box = $("built");
    if (!S.setup) { box.innerHTML = ""; W = null; renderBar(); return; }
    ensurePicks();
    if (!B.complete(picks(), S.minutes)) { box.innerHTML = `<div class="card"><p>There aren't enough moves for this day with your equipment. Tap <b>Change</b> above and add what you have.</p></div>`; W = null; renderBar(); return; }
    W = B.build({ menus: FM(), day: S.day, minutes: S.minutes, level: S.level, picks: picks() });
    const isToday = S.day === todayDay();
    let h = `<div class="head" id="built-head"><span class="hk">${isToday ? "Today" : "Day " + S.day} · ${S.minutes} min</span><h2>${e(M.days[S.day - 1])}${M.light[S.day - 1] ? ` <span class="hlight">lighter day</span>` : ""}</h2>
<div class="sub">Tap any move to see how it's done or swap it.</div><div class="btns"><button class="ghost sm" type="button" id="auto">${e(T_("pick_for_me", "Shuffle moves"))}</button></div></div>`;
    for (const s of W.sections) {
      h += `<div class="blk ${COLOR[s.course]}"><div class="bh"><span class="tag">${e(s.label)}</span><span class="count">${s.minutes} min</span></div>`;
      if (s.course === "strength") h += `<p class="how">Circuit: do each exercise once, then the next. ${s.rounds} rounds, about ${s.slot}s per station.</p>`;
      h += s.items.map((it) => {
        const sw = swap(it.name), use = sw && sw[0] !== "bw" ? sw[1] : "";
        const dose = s.course === "strength" ? (it.timed ? `${s.rounds} rounds × ${it.reps}` : `${s.rounds} rounds × ${it.reps} reps`) : mmss(it.seconds);
        const tap = it.name === "Gather" ? "" : ` data-ic="${s.course}" data-in="${e(it.name)}"`;
        return `<button class="ex exb" type="button"${tap}${tap ? ` aria-label="Details and video: ${e(it.version || it.name)}"` : ""}><span class="nm">${e(use || it.version || it.name)}</span><span class="dose">${e(dose)}</span>${tap ? `<span class="info" aria-hidden="true">›</span>` : ""}</button>`;
      }).join("");
      h += `</div>`;
    }
    const def = `${M.days[S.day - 1]} · ${S.minutes} min`;
    h += user
      ? `<form class="card y" id="save-form"><div class="field"><label for="wname">Save this workout to your profile</label><input id="wname" type="text" maxlength="80" value="${e(def)}" required></div><div class="btns"><button class="go" type="submit">Save workout</button></div><p class="meta">Saved workouts track your reps from session to session.</p></form>`
      : `<div class="card y"><p>Sign in to save this workout and track your reps over time.</p><div class="btns"><a class="go" href="#account" style="display:inline-flex;align-items:center;text-decoration:none">Sign in</a></div></div>`;
    box.innerHTML = h; renderBar();
  }

  /* ---------- details pop-up ---------- */
  // A YouTube link (watch, shorts, youtu.be, embed) becomes a privacy-enhanced embed that plays inside the pop-up.
  const ytId = (url) => { const m = String(url || "").match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ""; };
  function openInfo(c, name, fromWorkout) {
    const it = menuFor(c).find((x) => x.name === name) || (c === "strength" ? (M.strength[String(S.day)] || []) : M[c] || []).find((x) => x.name === name);
    if (!it) return;
    const sw = swap(name), v = verOf(c, it), use = sw && sw[0] !== "bw" ? sw[1] : "";
    const on = (picks()[c] || []).includes(name), id = ytId(it.video);
    const note = it.easier ? `Easier version. Add ${orList(it.missing)} for the full one.` : it.noGear ? `No-equipment version. Add ${orList(it.missing)} for the full one.` : "";
    const lines = [
      c === "strength" ? `<p class="ilv">${e(S.level)}${v !== name ? ` · ${e(v)}` : ""}</p>` : "",
      use ? `<p class="iuse">With your equipment: ${e(use)}</p>` : "",
      note ? `<p class="inote">${e(note)}</p>` : "",
      it.cue ? `<p class="icue">${e(it.cue)}</p>` : "",
      c === "strength" && sw && P.isWeighted(sw[0]) ? `<p class="imeta">Weight: low to moderate. Finish each set with about 3 to 5 reps left in you.</p>` : "",
    ].join("");
    $("info-body").innerHTML = `<h2 id="info-title">${e(name)}</h2>${lines}
      <div class="vid">${id ? `<iframe src="https://www.youtube-nocookie.com/embed/${e(id)}?rel=0&playsinline=1&modestbranding=1" title="${e(name)} video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>` : `<p class="novid">Video coming soon</p>`}</div>
      ${fromWorkout ? swapHtml(c, name) : `<div class="btns"><button class="go" type="button" data-ipick="${e(c)}" data-iname="${e(name)}">${on ? "Unpick" : "Pick this"}</button></div>`}`;
    showDialog();
  }
  // Up to 4 other moves from the same part of the workout, to swap in with one tap.
  function swapHtml(c, name) {
    const p = picks(), alts = menuFor(c).filter((x) => !(p[c] || []).includes(x.name)).slice(0, 4);
    if (!alts.length) return "";
    return `<div class="swap"><p class="swl">Swap for</p>${alts.map((x) => `<button class="swb" type="button" data-swc="${e(c)}" data-swfrom="${e(name)}" data-swto="${e(x.name)}">${e(c === "strength" ? verOf(c, x) : x.name)}</button>`).join("")}</div>`;
  }
  function openHidden(c) {
    const gone = FM().hidden.filter((x) => x.course === c);
    $("info-body").innerHTML = `<h2 id="info-title">More with equipment</h2><p class="icue">Add the equipment in "What do you have today?" to unlock these.</p>
      <ul class="hl">${gone.map((x) => `<li><b>${e(x.name)}</b><span>${e(orList(x.needs))}</span></li>`).join("")}</ul>`;
    showDialog();
  }
  function showDialog() { const d = $("info"); if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute("open", ""); }
  function closeInfo() { const d = $("info"); $("info-body").innerHTML = ""; if (d.close) d.close(); else d.removeAttribute("open"); }

  function renderToday() { renderLevels(); renderEq(); renderDays(); renderTimes(); renderBuilt(); renderMenu(); }

  /* ---------- accounts ---------- */
  function renderAccount() {
    $("acct-tab").querySelector(".tl").textContent = user ? "Account" : "Sign in"; $("home-tab").hidden = !user; $("saved-tab").hidden = !user;
    const v = $("view-account");
    if (!user) {
      const sent = otpEmail();
      v.innerHTML = sent
        ? `<form class="card" id="code-form"><h2>Enter your code</h2><p class="meta">We emailed a sign-in code to <b>${e(sent)}</b>. Type it here. It may take a minute to arrive; check spam too.</p>
        <div class="field"><label for="otp">Code</label><input id="otp" class="otp" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="12" required></div>
        <div class="btns"><button class="go" type="submit">Sign in</button></div>
        <p class="otpalt"><button type="button" class="linkbtn" id="otp-resend">Send a new code</button> · <button type="button" class="linkbtn" id="otp-change">Use a different email</button></p></form>`
        : `<form class="card" id="signin-form"><h2>Sign in</h2>${peekPendingSave() ? `<p class="msg">Sign in to save <b>${e(peekPendingSave().rec.title)}</b>. It's saved as soon as you're in.</p>` : ""}<p class="meta">Enter your email and we'll send you a sign-in code. No password needed. New here? The same code creates your account.</p>
        <div class="field"><label for="email">Email</label><input id="email" type="email" autocomplete="email" required></div>
        <div class="btns"><button class="go" type="submit">Email me a code</button></div></form>`;
      return;
    }
    const p = profile || {};
    v.innerHTML = `<form class="card" id="profile-form"><h2>Your profile</h2><p class="who">Signed in as ${e(user.email)}</p>
      <div class="field"><label for="pname">Name</label><input id="pname" type="text" maxlength="80" value="${e(p.display_name || "")}"></div>
      <div class="field"><span class="lab">Level</span><div class="chips seg">${LEVELS.map((l) => `<button class="chip" type="button" data-pl="${l}" aria-pressed="${l === (p.level || S.level)}">${l}</button>`).join("")}</div></div>
      <div class="field"><span class="lab">Equipment you usually have</span>${eqTiles("data-pe", p.equipment || [])}</div>
      <label class="axck"><input type="checkbox" id="pnote"${p.note_emails === false ? "" : " checked"}> Email me when my coach leaves a note</label>
      <div class="btns"><button class="go" type="submit">Save profile</button><button class="ghost" type="button" id="signout">Sign out</button></div></form>
      <div class="card"><h2>Close account</h2><p class="meta">You'll be signed out and won't be able to sign in again. Your saved workouts and logs are kept, as NFFB keeps all records.</p>
      <div class="btns" id="close-box"><button class="ghost danger" type="button" id="close1">Close my account</button></div></div>`;
    if (window.NFFBCommunity) window.NFFBCommunity.account(v);   // trainers and vendors: their own Community page
  }

  async function checkAdmin() {
    isAdmin = false;
    if (user) { const { data, error } = await sb.rpc("is_admin"); isAdmin = !error && data === true; }
    $("admin-tab").hidden = !isAdmin;
    try { isAdmin ? localStorage.setItem("nffb-admin", "1") : localStorage.removeItem("nffb-admin"); } catch {}   // lets the site menu show Admin
  }

  async function loadProfile() {
    const { data, error } = await sb.from("profiles").select("id, display_name, level, equipment, closed_at, note_emails").eq("id", user.id).maybeSingle();
    if (error) { flash(friendly(error), true); return; }
    profile = data;
    if (profile && profile.closed_at) { await sb.auth.signOut(); flash("This account is closed. Contact NFFB to reopen it.", true); return; }
    if (profile) { if (LEVELS.includes(profile.level)) S.level = profile.level; if (Array.isArray(profile.equipment) && profile.equipment.length) S.eq = profile.equipment.slice(); save(); }
  }

  /* ---------- saved workouts ---------- */
  async function loadWorkouts() {
    const { data, error } = await sb.from("saved_workouts").select("id, name, level, day, source, equipment, exercises, created_at, updated_at, workout_logs(id, performed_at, entries, completed, minutes)").eq("user_id", user.id).order("updated_at", { ascending: false });
    if (error) { flash(friendly(error), true); workouts = []; return; }
    await loadNotes();
    workouts = (data || []).map((w) => Object.assign(w, { workout_logs: (w.workout_logs || []).sort((a, b) => String(b.performed_at).localeCompare(String(a.performed_at))) }));
  }

  async function loadNotes() {
    if (!user) { notes = []; return; }
    const nr = await sb.from("coach_notes").select("id, saved_workout_id, body, link, created_at, read_at").eq("user_id", user.id).order("created_at", { ascending: false });
    notes = nr.error ? [] : nr.data || [];
    noteAlert();
  }
  // Unread notes: a count on the My workouts tab and a line on the Build screen.
  function noteAlert() {
    const n = notes.filter((x) => !x.read_at).length, tab = document.querySelector('a.tab[data-view="mine"]');
    if (tab) tab.querySelector(".tl").innerHTML = `My workouts${n ? ` <span class="badge" aria-label="${n} new note${n === 1 ? "" : "s"}">${n}</span>` : ""}`;
    const d = $("mdot"); if (d) d.hidden = !n;   // dot on the menu button when there are unread notes
    const b = $("notebar"); if (b) { b.hidden = !n || /^#?me$/.test(location.hash); b.innerHTML = n ? `<a href="#mine">You have ${n} new note${n === 1 ? "" : "s"} from your coach. Read ${n === 1 ? "it" : "them"} →</a>` : ""; }
  }
  async function markNotesRead() {
    if (!notes.some((x) => !x.read_at)) return;
    const { error } = await sb.rpc("mark_notes_read");
    if (!error) { const now = new Date().toISOString(); setTimeout(() => { notes.forEach((x) => { x.read_at = x.read_at || now; }); noteAlert(); }, 4000); }
  }
  // Notes and links from the coach. Links must be https and open in a new tab.
  const safeLink = (u) => (/^https:\/\/[^\s"'<>]+$/.test(String(u || "")) ? u : "");
  function notesHtml(list, title) {
    if (!list.length) return "";
    return `<div class="card notes"><h3>${e(title)}</h3>${list.map((n) => `<div class="cn${n.read_at ? "" : " new"}">${n.read_at ? "" : `<span class="newtag">New</span>`}<p>${e(n.body)}</p>${safeLink(n.link) ? `<a href="${e(n.link)}" target="_blank" rel="noopener noreferrer">${e(n.link.replace(/^https:\/\//, "").slice(0, 60))}</a>` : ""}<span class="meta">${e(fmtDate(n.created_at))}</span></div>`).join("")}</div>`;
  }

  let WF = "all"; // My workouts filter: all, member (yours) or coach
  // Member home (founder 2026-12-02): where a signed-in member lands. Greeting, a new coach note, today's workout
  // (Monday = Day 1), this week at a glance, their last saved workouts, and links out to the rest of the site.
  const todayDay = () => ((new Date().getDay() + 6) % 7) + 1;
  function renderHome() {
    const v = $("view-me"); if (!v) return;
    const name = profile && profile.display_name ? profile.display_name.trim() : "";
    const now = new Date(), d = todayDay();
    const dateTxt = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    const lvl = profile && LEVELS.includes(profile.level) ? profile.level : S.level;
    const eqs = profile && Array.isArray(profile.equipment) && profile.equipment.length ? profile.equipment : S.eq;
    const eqTxt = eqs.filter((k) => k !== "bw").map(eqName).join(", ") || "No equipment";
    const logs = workouts.flatMap((w) => (w.workout_logs || []).map((l) => new Date(l.performed_at)));
    const sameDay = (x, y) => x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
    const doneToday = logs.some((x) => sameDay(x, now));
    const mon = new Date(now); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - (d - 1));
    const week = ["M", "T", "W", "T", "F", "S", "S"].map((l, i) => { const x = new Date(mon); x.setDate(x.getDate() + i); return { l, did: logs.some((y) => sameDay(x, y)), today: i === d - 1, past: i < d - 1 }; });
    const st = streak();
    const fresh = notes.filter((n) => !n.read_at).sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
    const noteHtml = fresh.length ? `<div class="card hnote"><span class="nnew">New</span><h2>Note from your coach</h2><p>${e(fresh[0].body)}</p><a class="hlink" href="#mine">${fresh.length > 1 ? `See all ${fresh.length} new notes` : "See your notes"} →</a></div>` : "";
    const recent = workouts.slice(0, 2);
    v.innerHTML = `<div class="hhead"><h1>${name ? `Welcome back, ${e(name)}` : "Welcome back"}</h1><p class="hdate">${e(dateTxt)}</p></div>
      ${noteHtml}
      <div class="card htoday${doneToday ? " done" : ""}"><span class="hk">Today · Day ${d}</span><h2>${e(M.days[d - 1])}${M.light[d - 1] ? ` <span class="hlight">lighter day</span>` : ""}</h2>
        <p class="hmeta">${e(lvl)} · ${S.minutes} min · ${e(eqTxt)}</p>
        ${doneToday ? `<p class="hdone">✓ You trained today. Rest well, or go again.</p>` : ""}
        <div class="btns"><button class="go" type="button" id="hbuild">${doneToday ? "Build another" : "Build today's workout"}</button><a class="hlink" href="#today">Choose a different day</a></div></div>
      <div class="card hweek"><h2>This week</h2><ol class="hdots" aria-label="This week">${week.map((x) => `<li class="${x.did ? "did" : ""}${x.today ? " now" : ""}${!x.did && x.past ? " miss" : ""}"><span class="hd" aria-hidden="true">${x.did ? "✓" : ""}</span><span class="hl">${x.l}</span><span class="fdsr2">${x.did ? "trained" : x.today ? "today" : x.past ? "no session" : "coming up"}</span></li>`).join("")}</ol>
        <div class="hstats"><div><b>${e(st.n)}</b><span>week${st.n === 1 ? "" : "s"} in a row</span></div><div><b>${e(st.thisWeek)}</b><span>this week</span></div><div><b>${e(st.total)}</b><span>in all</span></div></div></div>
      <a class="card hident" href="#identify"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span><b>Identify a plant</b><small>Take a photo. We'll suggest what it is and keep it in My plants.</small></span></a>
      ${recent.length ? `<div class="card hrecent"><h2>Pick up again</h2><ul class="wl">${recent.map((w) => { const l = (w.workout_logs || [])[0]; return `<li class="wr${w.source === "coach" ? " coach" : ""}"><div class="wrm"><span class="src">${w.source === "coach" ? "From your coach" : "Yours"}</span><h3>${e(w.name)}</h3><p class="meta">${l ? `Last ${e(fmtDate(l.performed_at))}` : "Not done yet"}</p></div><div class="wra"><button class="go sm" type="button" data-run="${e(w.id)}" aria-label="Start ${e(w.name)}">Start</button></div></li>`; }).join("")}</ul><a class="hlink" href="#mine">All my workouts →</a></div>` : ""}
      <div class="card hmore"><h2>More for you</h2><div class="hgrid"><a href="#identify">Identify a plant</a><a href="#saved">My saved</a><a href="../#practitioners">Find a trainer</a><a href="../nutrient/">Nutrient Atlas</a><a href="../plants/">Native Plant Atlas</a><a href="../#missions">Missions</a></div></div>`;
  }

  function renderMine() {
    const v = $("view-mine");
    if (!user) { v.innerHTML = `<div class="card"><h2>My workouts</h2><p>Sign in to save workouts and track your reps.</p><div class="btns"><a class="go" href="#account" style="display:inline-flex;align-items:center;text-decoration:none">Sign in</a></div></div>`; return; }
    if (!workouts.length) { v.innerHTML = `<div class="card"><h2>My workouts</h2><p>No saved workouts yet. Build one, then tap Save workout.</p></div>${notesHtml(notes, "Notes from your coach")}`; return; }
    const general = notes.filter((n) => !n.saved_workout_id), st = streak();
    const streakHtml = st.total ? `<div class="card streak"><div><b>${e(st.n)}</b><span>week${st.n === 1 ? "" : "s"} in a row</span></div><div><b>${e(st.thisWeek)}</b><span>session${st.thisWeek === 1 ? "" : "s"} this week</span></div><div><b>${e(st.total)}</b><span>sessions in all</span></div></div>` : "";
    const coach = workouts.filter((w) => w.source === "coach").length, mine = workouts.length - coach;
    const wf = coach && mine ? WF : "all";
    const shown = workouts.filter((w) => wf === "all" || (wf === "coach") === (w.source === "coach"));
    const filt = coach && mine ? `<div class="chips seg wf" role="group" aria-label="Show">${[["all", "All"], ["member", "Yours"], ["coach", "From coach"]].map(([k, l]) => `<button class="chip sm" type="button" data-wf="${k}" aria-pressed="${wf === k}">${l}</button>`).join("")}</div>` : "";
    v.innerHTML = `<h2>My workouts</h2>${streakHtml}${notesHtml(general, "Notes from your coach")}<div class="card wlist"><h3>Saved workouts</h3>${filt}<ul class="wl">${shown.map((w) => {
      const last = w.workout_logs[0], wn = notes.filter((n) => n.saved_workout_id === w.id), c = w.source === "coach", n = w.workout_logs.length;
      return `<li class="wr${c ? " coach" : ""}"><div class="wrm"><span class="src">${c ? "From your coach" : "Yours"}</span><h3>${e(w.name)}</h3>
        <p class="meta">${e(w.level)} · ${n ? `${n} session${n === 1 ? "" : "s"} · last ${e(fmtDate(last.performed_at))}` : "Not done yet"}${wn.length ? ` · <span class="cnc">${wn.length} note${wn.length === 1 ? "" : "s"}</span>` : ""}</p></div>
        <div class="wra"><button class="go sm" type="button" data-run="${e(w.id)}" aria-label="Start ${e(w.name)}">Start</button><a class="ghost sm" href="#log-${e(w.id)}" aria-label="Log ${e(w.name)}">Log</a></div></li>`;
    }).join("")}</ul></div>`;
  }

  // Overall consistency (founder 2026-11-28): sessions per week across all their workouts for the last 12 weeks,
  // finished sessions in green, unfinished in red, stacked. Replaces the small per-exercise charts on the workout page.
  const weekStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); };
  function consistencyHtml() {
    const WEEK = 7 * 864e5, now = weekStart(new Date()), N = 12;
    const weeks = Array.from({ length: N }, (_, k) => { const d = new Date(now); d.setDate(d.getDate() - 7 * (N - 1 - k)); return { t: weekStart(d), ok: 0, no: 0 }; });   // calendar weeks, so clock changes (DST) don't shift them
    for (const w of workouts) for (const l of w.workout_logs || []) {
      const b = weeks.find((x) => x.t === weekStart(l.performed_at)); if (b) b[sessionDone(l, w) ? "ok" : "no"]++;
    }
    const active = weeks.filter((x) => x.ok + x.no).length, total = weeks.reduce((s, x) => s + x.ok + x.no, 0);
    if (!total) return "";
    const top = Math.max(3, ...weeks.map((x) => x.ok + x.no)), W_ = 320, H = 120, bw = 18, gap = (W_ - 24 - N * bw) / (N - 1), base = H - 18;
    const y = (n) => Math.round((n / top) * (base - 8));
    const bars = weeks.map((x, k) => {
      const cx = 24 + k * (bw + gap), hOk = y(x.ok), hNo = y(x.no), lab = new Date(x.t).toLocaleDateString([], { month: "short", day: "numeric" });
      return `<g><title>Week of ${e(lab)}: ${x.ok} complete${x.no ? `, ${x.no} not finished` : ""}</title>
        ${x.ok ? `<rect class="cok" x="${cx}" y="${base - hOk}" width="${bw}" height="${hOk}" rx="4"/>` : ""}${x.no ? `<rect class="cno" x="${cx}" y="${base - hOk - hNo}" width="${bw}" height="${hNo}" rx="4"/>` : ""}
        ${!x.ok && !x.no ? `<rect class="c0" x="${cx}" y="${base - 3}" width="${bw}" height="3" rx="1.5"/>` : ""}
        ${(k % 3 === 0 && k < N - 2) || k === N - 1 ? `<text x="${k === N - 1 ? cx + bw : cx + bw / 2}" y="${H - 4}" text-anchor="${k === N - 1 ? "end" : "middle"}">${k === N - 1 ? "This wk" : e(lab)}</text>` : ""}</g>`;
    }).join("");
    const grid = [1, 2, 3].filter((n) => n <= top).map((n) => `<line x1="20" x2="${W_}" y1="${base - y(n)}" y2="${base - y(n)}"/><text class="cy" x="14" y="${base - y(n) + 4}" text-anchor="end">${n}</text>`).join("");
    const s = streak();
    return `<div class="card cons"><h3>Your consistency</h3>
      <p class="meta"><b>${active} of the last ${N} weeks</b> active · ${total} session${total === 1 ? "" : "s"} · ${s.n} week${s.n === 1 ? "" : "s"} in a row</p>
      <svg viewBox="0 0 ${W_} ${H}" role="img" aria-label="Sessions per week, all your workouts, last ${N} weeks: ${weeks.map((x) => x.ok + x.no).join(", ")}">${grid}${bars}</svg>
      <p class="meta legend"><span class="k ok"></span>Complete <span class="k no"></span>Not finished · all your workouts</p></div>`;
  }

  // One exercise's progress, in a pop-up (tap an exercise in Past sessions): reps per round across sessions,
  // with the level's rep range shaded so they can see themselves climb through it.
  const SESS_W = {};
  function openProgress(w, exName) {
    const ex = (w.exercises || []).find((x) => x.name === exName) || {}, timed = P.isTimed(ex.reps || ""), unit = timed ? "sec" : "reps";
    const pts = (w.workout_logs || []).slice().reverse().map((l) => {
      const ent = (l.entries || []).find((x) => x.exercise === exName), sets = ent ? (ent.sets || []).map((s) => +s.reps).filter(Number.isFinite) : [];
      const wt = ent && ent.sets && ent.sets[0] && ent.sets[0].weight !== undefined ? ent.sets[0].weight : null;
      return sets.length ? { d: l.performed_at, wt, sets, avg: sets.reduce((a, b) => a + b, 0) / sets.length, best: Math.max(...sets), ok: sessionDone(l, w) } : null;
    }).filter(Boolean).slice(-16);
    const rg = timed ? null : P.range(w.level), name = ex.version || exName;
    let body;
    if (!pts.length) body = `<p class="icue">No rounds logged for this one yet.</p>`;
    else {
      const W_ = 320, H = 170, L = 30, R = 10, T = 10, B = 26;
      const vals = pts.flatMap((p) => p.sets).concat(rg || []), lo = Math.max(0, Math.min(...vals) - 2), hi = Math.max(...vals) + 2;
      const X = (i) => pts.length === 1 ? (L + W_ - R) / 2 : L + (i / (pts.length - 1)) * (W_ - L - R), Y = (v) => T + (1 - (v - lo) / Math.max(1, hi - lo)) * (H - T - B);
      const band = rg ? `<rect class="band" x="${L}" y="${Y(rg[1])}" width="${W_ - L - R}" height="${Math.max(1, Y(rg[0]) - Y(rg[1]))}"/><text class="bl" x="${W_ - R - 4}" y="${Y(rg[1]) + 12}" text-anchor="end">${rg[0]}–${rg[1]} range</text>` : "";
      const ticks = [lo, Math.round((lo + hi) / 2), hi].map((v) => `<text class="cy" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`).join("");
      const dots = pts.map((p, i) => p.sets.map((s) => `<circle class="rd" cx="${X(i)}" cy="${Y(s)}" r="2"/>`).join("")).join("");
      const line = pts.length > 1 ? `<polyline points="${pts.map((p, i) => `${X(i).toFixed(1)},${Y(p.avg).toFixed(1)}`).join(" ")}"/>` : "";
      const avgs = pts.map((p, i) => `<circle class="${p.ok ? "pok" : "pno"}" cx="${X(i)}" cy="${Y(p.avg)}" r="5"><title>${e(fmtDate(p.d))}: ${p.sets.join(" / ")} ${unit}</title></circle>`).join("");
      const marks = pts.map((p, i) => (p.wt !== null && (i === 0 || p.wt !== pts[i - 1].wt)) ? `<line class="wl" x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${H - B}"/><text class="wlab" x="${X(i) > W_ - 50 ? X(i) - 3 : X(i) + 3}" y="${T + 9}" text-anchor="${X(i) > W_ - 50 ? "end" : "start"}">${e(typeof p.wt === "number" ? p.wt + " lb" : p.wt)}</text>` : "").join("");
      const xl = [0, pts.length - 1].filter((v, k, s) => s.indexOf(v) === k).map((i) => `<text x="${X(i)}" y="${H - 6}" text-anchor="${i === 0 && pts.length > 1 ? "start" : "end"}">${e(new Date(pts[i].d).toLocaleDateString([], { month: "short", day: "numeric" }))}</text>`).join("");
      const first = pts[0].avg, last = pts[pts.length - 1].avg, diff = Math.round((last - first) * 10) / 10, best = Math.max(...pts.map((p) => p.best));
      const where = rg ? (last >= rg[1] ? "at the top of your range: time to step up" : last >= rg[0] ? `inside your ${rg[0]}–${rg[1]} range` : `working up to your ${rg[0]}–${rg[1]} range`) : "";
      body = `<p class="ilv">${e(w.level)} · ${pts.length} session${pts.length === 1 ? "" : "s"}</p>
        <div class="pchart"><svg viewBox="0 0 ${W_} ${H}" role="img" aria-label="${e(name)}: average ${unit} per round each session: ${pts.map((p) => Math.round(p.avg * 10) / 10).join(", ")}">${band}${ticks}${marks}${dots}${line}${avgs}${xl}</svg></div>
        <div class="pstats"><div><b>${e(Math.round(last * 10) / 10)}</b><span>last avg / round</span></div><div><b>${e(best)}</b><span>best round</span></div><div><b class="${diff > 0 ? "up" : diff < 0 ? "dn" : ""}">${diff > 0 ? "+" : ""}${e(diff)}</b><span>since ${e(fmtDate(pts[0].d))}</span></div></div>
        ${where ? `<p class="icue">Now ${e(where)}.</p>` : ""}
        <p class="meta legend"><span class="k line"></span>Average per round <span class="k ok"></span>Complete <span class="k no"></span>Not finished${rg ? ` <span class="k band"></span>Rep range` : ""}</p>
        <ol class="plist">${pts.slice().reverse().slice(0, 6).map((p) => `<li><span class="${p.ok ? "ok" : "no"}">${e(fmtDate(p.d))}</span><span>${e(p.sets.join(" · "))} ${unit}${p.wt !== null ? ` @ ${e(typeof p.wt === "number" ? p.wt + " lb" : p.wt)}` : ""}</span></li>`).join("")}</ol>`;
    }
    $("info-body").innerHTML = `<h2 id="info-title">${e(name)}</h2>${body}`;
    showDialog();
  }
  // Weeks in a row with at least one logged session (this week counts once it has one).
  function streak() {
    const days = workouts.flatMap((w) => w.workout_logs.map((l) => new Date(l.performed_at)));
    const wk = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); };
    const weeks = new Set(days.map(wk)), now = wk(new Date());
    const prev = (t) => { const d = new Date(t); d.setDate(d.getDate() - 7); return wk(d); };   // calendar step, safe across clock changes
    let n = 0, cur = weeks.has(now) ? now : prev(now);
    while (weeks.has(cur)) { n++; cur = prev(cur); }
    return { n, thisWeek: days.filter((d) => wk(d) === now).length, total: days.length };
  }

  function lastSetsFor(w, exName) {
    for (const log of w.workout_logs) { const ent = (log.entries || []).find((x) => x.exercise === exName); if (ent) return ent.sets || []; }
    return null;
  }

  function renderLog() {
    const v = $("view-log"), w = workouts.find((x) => x.id === openId);
    if (!w) { v.innerHTML = `<div class="card"><p>That workout wasn't found.</p><div class="btns"><a class="ghost" href="#mine" style="display:inline-flex;align-items:center;text-decoration:none">Back to my workouts</a></div></div>`; return; }
    v.innerHTML = `<div class="head">${w.source === "coach" ? `<span class="src">From your coach</span>` : ""}<h2>${e(w.name)}</h2><div class="sub">${e(w.level)} · 3 rounds each · range ${P.range(w.level).join("–")} reps</div>
      <div class="btns"><button class="go" type="button" id="logtimer">Start workout</button></div><p class="meta">Goes through it one move at a time and records your reps as you go.</p></div>${notesHtml(notes.filter((n) => n.saved_workout_id === w.id), "Notes from your coach")}
      ${consistencyHtml()}
      ${w.workout_logs.length ? `<div class="card" id="past"><h2>Past sessions</h2>${sessionsHtml(w, ALLSESS)}</div>` : ""}<div class="btns" id="del-${e(w.id)}"><button class="linkbtn" type="button" data-del="${e(w.id)}">Delete this workout</button></div>`;
  }

  // Past sessions (founder 2026-11-28): finished sessions' dates in green, unfinished in red (with a word and icon too,
  // not colour alone), the time the workout ended, how long it took, and each exercise's reps as round-by-round chips.
  let ALLSESS = false;
  function sessionDone(l, w) {
    if (l.completed === true || l.completed === false) return l.completed;
    const need = (w.exercises || []).filter(P.loggable).map((x) => x.name), got = l.entries || [];
    return need.length > 0 && need.every((n) => { const x = got.find((y) => y.exercise === n); return x && (x.sets || []).length >= 3; });
  }
  const fmtTime = (iso) => { try { return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); } catch (_) { return ""; } };
  const fmtDay = (iso) => { try { return new Date(iso).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" }); } catch (_) { return fmtDate(iso); } };
  function sessionsHtml(w, all) {
    SESS_W[w.id] = w;
    const logs = w.workout_logs || [], shown = all ? logs : logs.slice(0, 10);
    const timed = (n) => (w.exercises || []).some((x) => x.name === n && /^\d+\s*s$/.test(String(x.reps || "")));
    // One line per session: date, time it ended, minutes, done or not. Tap it to see each exercise's reps (or seconds) per round.
    return `<ol class="ps">${shown.map((l) => {
        const ok = sessionDone(l, w), got = l.entries || [];
        const rows = ok ? got : [...got, ...(w.exercises || []).filter(P.loggable).filter((x) => !got.some((y) => y.exercise === x.name)).map((x) => ({ exercise: x.name, version: x.version, sets: [] }))];
        const mins = Number.isFinite(l.minutes) && l.minutes > 0 ? `${l.minutes} min` : "";
        return `<li class="${ok ? "ok" : "no"}"><details><summary><span class="psd"><span aria-hidden="true">${ok ? "✓" : "✕"}</span> ${e(fmtDay(l.performed_at))}</span>
          <span class="pst">${e(fmtTime(l.performed_at))}${mins ? ` · ${e(mins)}` : ""}</span><span class="psb">${ok ? "Complete" : "Not finished"}</span></summary>
          ${rows.length ? `<div class="pse">${rows.map((x) => { const s = timed(x.exercise) ? "s" : ""; return `<div class="psx"><button class="pxb" type="button" data-pw="${e(w.id)}" data-px="${e(x.exercise)}" aria-label="${e(x.version || x.exercise)}: show progress"><span>${e(x.version || x.exercise)}</span><span class="pxi" aria-hidden="true">📈</span></button><span class="psr">${[0, 1, 2].map((k) => { const r = (x.sets || [])[k]; return r ? `<b>${e(r.reps)}${s}${r.weight ? `<small>@${e(r.weight)}</small>` : ""}</b>` : `<b class="miss" aria-label="not done">–</b>`; }).join("")}</span></div>`; }).join("")}</div>` : `<p class="meta">No reps recorded.</p>`}</details></li>`;
      }).join("")}</ol>
      ${logs.length > 10 ? `<div class="btns"><button class="ghost sm" type="button" data-allsess="1">${all ? "Show recent only" : `Show all ${logs.length}`}</button></div>` : ""}`;
  }


  /* ---------- routing ---------- */
  function show(view) {
    for (const id of ["me", "today", "breath", "mine", "saved", "identify", "log", "account", "admin"]) $("view-" + id).hidden = id !== view;
    document.body.dataset.view = view;
    for (const a of document.querySelectorAll(".tab")) a.setAttribute("aria-current", a.dataset.view === (view === "log" ? "mine" : view) ? "page" : "false");
  }
  /* ---------- My saved + plant identifier (founder 2026-12-03) ---------- */
  // Members keep atlas pages in lists (My plants, My nutrients, ...). Every plant they photograph with the identifier is
  // kept in My plants with its photo (private to them). Saving from an atlas while signed out keeps the item on this
  // phone; it is saved right after they sign in.
  const LISTS = [["plants", "My plants"], ["nutrient", "My nutrients"], ["fish", "My fish"], ["water", "My water"], ["animals", "My animals"], ["caves", "My mountains & caves"]];
  const ATLAS_HOME = { plants: "../plants/", nutrient: "../nutrient/", fish: "../fish/", water: "../water/", animals: "../animals/", caves: "../caves/" };
  let savedItems = [], plantIds = [], photoUrls = {}, plantIndex = null;
  async function loadSaved() {
    const [a, b] = await Promise.all([
      sb.from("saved_items").select("id, atlas, item, title, url, created_at").order("created_at", { ascending: false }),
      sb.from("plant_ids").select("id, photo_path, sci_name, common_name, score, atlas_item, created_at").order("created_at", { ascending: false }),
    ]);
    if (a.error || b.error) { flash(friendly(a.error || b.error), true); }
    savedItems = a.data || []; plantIds = b.data || [];
    const paths = plantIds.map((p) => p.photo_path).filter((p) => p && !photoUrls[p]);
    if (paths.length) {
      const { data } = await sb.storage.from("plant-photos").createSignedUrls(paths, 3600);
      for (const x of data || []) if (x.signedUrl) photoUrls[x.path] = x.signedUrl;
    }
  }
  const safeUrl = (u) => (/^\/(nutrient|plants|fish|water|animals|caves)\/#[^\s<>"]+$/.test(u || "") ? ".." + u : "#saved");
  const pct = (s) => Math.round((Number(s) || 0) * 100);
  function plantRow(p) {
    const img = p.photo_path && photoUrls[p.photo_path] ? `<img class="pthumb" src="${e(photoUrls[p.photo_path])}" alt="">` : `<span class="pthumb none" aria-hidden="true"></span>`;
    const name = p.common_name || p.sci_name || "Not identified";
    return `<li class="srow prow">${img}<div class="sm"><b>${e(name)}</b>${p.sci_name && p.common_name ? `<i>${e(p.sci_name)}</i>` : ""}<span class="meta">${p.sci_name ? `About ${pct(p.score)}% sure · ` : ""}${e(fmtDate(p.created_at))}</span>${p.atlas_item ? `<a class="hlink" href="../plants/#p-${e(p.atlas_item)}">Open in the Native Plant Atlas →</a>` : ""}</div><button type="button" class="linkbtn sdel" data-delplant="${e(p.id)}" aria-label="Remove ${e(name)}">Remove</button></li>`;
  }
  function renderSaved() {
    const v = $("view-saved"); if (!v) return;
    const by = {}; for (const s of savedItems) (by[s.atlas] = by[s.atlas] || []).push(s);
    const any = savedItems.length || plantIds.length;
    v.innerHTML = `<h1>My saved</h1><p class="lead">Pages you saved from the atlases, and plants you identified. Only you can see these.</p>
      <div class="btns"><a class="go" href="#identify">Identify a plant</a></div>
      ${any ? "" : `<div class="card"><h2>Nothing saved yet</h2><p>Open any atlas page and tap <b>Save</b>, or photograph a plant to identify it.</p><div class="hgrid">${LISTS.map(([k, n]) => `<a href="${ATLAS_HOME[k]}">${e(n.replace("My ", "").replace(/^./, (c) => c.toUpperCase()))}</a>`).join("")}</div></div>`}
      ${LISTS.map(([k, n]) => {
        const items = by[k] || [], photos = k === "plants" ? plantIds : [];
        if (!items.length && !photos.length) return "";
        return `<section class="card slist" aria-labelledby="sl-${k}"><h2 id="sl-${k}">${e(n)} <span class="count">${items.length + photos.length}</span></h2>
          ${photos.length ? `<h3 class="sub">Plants you identified</h3><ul class="srows">${photos.map(plantRow).join("")}</ul>` : ""}
          ${items.length ? `${photos.length ? `<h3 class="sub">Saved from the atlas</h3>` : ""}<ul class="srows">${items.map((s) => `<li class="srow"><a class="sm" href="${e(safeUrl(s.url))}"><b>${e(s.title)}</b><span class="meta">Saved ${e(fmtDate(s.created_at))}</span></a><button type="button" class="linkbtn sdel" data-delsaved="${e(s.id)}" aria-label="Remove ${e(s.title)}">Remove</button></li>`).join("")}</ul>` : ""}
        </section>`;
      }).join("")}`;
  }
  async function plantList() {
    if (plantIndex) return plantIndex;
    try { const r = await fetch("../plants/plants.json"); const j = await r.json(); plantIndex = {}; for (const p of j) if (p.sci) plantIndex[String(p.sci).toLowerCase().trim()] = { id: p.id, n: p.n }; }
    catch { plantIndex = {}; }
    return plantIndex;
  }
  // After sign-in: finish a Save that was tapped on an atlas page while signed out.
  function takePendingSave() {
    try { const x = JSON.parse(localStorage.getItem("nffb-pending-save") || "null"); localStorage.removeItem("nffb-pending-save"); return x && Date.now() - x.t < 864e5 && x.rec ? x : null; } catch { return null; }
  }
  function peekPendingSave() { try { const x = JSON.parse(localStorage.getItem("nffb-pending-save") || "null"); return x && Date.now() - x.t < 864e5 ? x : null; } catch { return null; } }
  async function savePending(x) {
    const r = x.rec; if (!r || !/^\/(nutrient|plants|fish|water|animals|caves)\/#/.test(r.url || "")) return false;
    const { error } = await sb.from("saved_items").insert({ atlas: r.atlas, item: r.item, title: String(r.title || "").slice(0, 200) || r.item, url: r.url });
    return !error || /duplicate/i.test(error.message || "");
  }

  // Identifier: the photo is made smaller on the phone (longest side 1280 px), sent to the identify-plant server
  // function, then kept in the member's private folder with the best match. Other matches can replace it.
  let ID = { blob: null, url: null, organ: "auto", busy: false, row: null, results: [] };
  function renderIdentify() {
    const v = $("view-identify"); if (!v) return;
    v.innerHTML = `<h1>Identify a plant</h1><p class="lead">Take a clear, close photo of one leaf, flower or fruit. We'll suggest what it might be and keep the photo in My plants.</p>
      <div class="card">
        <input id="pphoto" class="fdsr2" type="file" accept="image/*" capture="environment">
        <label for="pphoto" class="go photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span>${ID.blob ? "Take a different photo" : "Take or choose a photo"}</span></label>
        <div id="ppreview">${ID.url ? `<img src="${e(ID.url)}" alt="Your plant photo">` : ""}</div>
        <fieldset class="organs"><legend>What's in the photo?</legend>${[["auto", "Not sure"], ["leaf", "Leaf"], ["flower", "Flower"], ["fruit", "Fruit"], ["bark", "Bark"]].map(([k, n]) => `<button type="button" class="chip${ID.organ === k ? " on" : ""}" data-organ="${k}" aria-pressed="${ID.organ === k}">${n}</button>`).join("")}</fieldset>
        <div class="btns"><button class="go" type="button" id="pgo"${ID.blob && !ID.busy ? "" : " disabled"}>${ID.busy ? "Identifying…" : "Identify"}</button></div>
      </div>
      <div id="presult" aria-live="polite"></div>
      <p class="note"><b>A photo match can be wrong.</b> Never eat a plant, touch it or use it as medicine because an app named it. Check with someone who knows plants, in person. Some plants that look alike are poisonous.</p>
      <p class="meta credit">Plant identification by Pl@ntNet.</p>
      <div class="btns"><a class="hlink" href="#saved">My saved →</a></div>`;
  }
  function renderIdResult() {
    const box = $("presult"); if (!box) return;
    const r = ID.results;
    if (!r) { box.innerHTML = ""; return; }
    if (!r.length) { box.innerHTML = `<div class="card"><h2>No match found</h2><p>We couldn't tell what this is. Try a closer photo of a single leaf or flower in good light. Your photo is kept in My plants as "Not identified".</p><div class="btns"><button type="button" class="go" id="pagain">Try another photo</button></div></div>`; return; }
    const top = r[0], idx = plantIndex || {}, inAtlas = (x) => idx[x.sci.toLowerCase()];
    const chosen = ID.row ? r.find((x) => x.sci === ID.row.sci_name) || top : top;
    const at = inAtlas(chosen);
    box.innerHTML = `<div class="card idtop"><span class="hk">${chosen === top ? "Best match" : "Your choice"}</span><h2>${e(chosen.common || chosen.sci)}</h2>${chosen.common ? `<p class="sci"><i>${e(chosen.sci)}</i>${chosen.family ? ` · ${e(chosen.family)}` : ""}</p>` : ""}
      <p class="meta">${chosen.score < 0.2 ? "Low match. Treat this as a guess." : `About ${pct(chosen.score)}% sure.`}</p>
      ${ID.row ? `<p class="hdone">✓ Saved to My plants</p>` : `<p class="meta">Not saved yet.</p>`}
      ${at ? `<a class="go" href="../plants/#p-${e(at.id)}">Open ${e(at.n)} in the Native Plant Atlas</a>` : `<p class="meta">This plant isn't in the Native Plant Atlas yet.</p>`}</div>
      ${r.length > 1 ? `<div class="card"><h2>Other possible matches</h2><ul class="srows">${r.filter((x) => x !== chosen).map((x) => `<li class="srow"><div class="sm"><b>${e(x.common || x.sci)}</b>${x.common ? `<i>${e(x.sci)}</i>` : ""}<span class="meta">About ${pct(x.score)}% sure${inAtlas(x) ? " · in the atlas" : ""}</span></div><button type="button" class="linkbtn" data-pick="${e(x.sci)}">It's this one</button></li>`).join("")}</ul></div>` : ""}
      <div class="btns"><button type="button" class="ghost" id="pagain">Identify another plant</button></div>`;
  }
  async function shrink(file) {
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) return file.type === "image/jpeg" && file.size < 5e6 ? file : null;
    const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85));
  }
  async function identify() {
    if (!ID.blob || ID.busy) return;
    ID.busy = true; ID.results = null; ID.row = null; renderIdentify(); flash("");
    try {
      const { data: s } = await sb.auth.getSession(); const token = s && s.session && s.session.access_token;
      if (!token) { flash("Sign in to identify plants.", true); return; }
      const fd = new FormData(); fd.append("image", ID.blob, "plant.jpg"); fd.append("organ", ID.organ); fd.append("lang", "en");
      const [res] = await Promise.all([fetch(CFG.supabaseUrl + "/functions/v1/identify-plant", { method: "POST", headers: { Authorization: "Bearer " + token, apikey: CFG.supabaseKey }, body: fd }), plantList()]);
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { flash(j.error || "The plant identifier didn't answer. Try again.", true); return; }
      ID.results = j.results || [];
      const top = ID.results[0], idx = plantIndex || {};
      const path = `${user.id}/${(crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36))}.jpg`;
      const up = await sb.storage.from("plant-photos").upload(path, ID.blob, { contentType: "image/jpeg", upsert: false });
      const rec = { photo_path: up.error ? null : path, sci_name: top ? top.sci : null, common_name: top ? (top.common || null) : null, score: top ? top.score : null, atlas_item: top && idx[top.sci.toLowerCase()] ? idx[top.sci.toLowerCase()].id : null };
      const ins = await sb.from("plant_ids").insert(rec).select("id, photo_path, sci_name, common_name, score, atlas_item, created_at").single();
      if (ins.error) flash("Identified, but couldn't save it to My plants. " + friendly(ins.error), true);
      else { ID.row = ins.data; plantIds.unshift(ins.data); if (up.error) flash("Identified and saved, but the photo itself couldn't be kept.", true); }
    } catch { flash("Something went wrong. Check your connection and try again.", true); }
    finally { ID.busy = false; renderIdentify(); renderIdResult(); const t = $("presult"); if (t && ID.results) t.scrollIntoView({ block: "start", behavior: "smooth" }); }
  }
  document.addEventListener("change", async (ev) => {
    if (ev.target.id !== "pphoto" || !ev.target.files || !ev.target.files[0]) return;
    const b = await shrink(ev.target.files[0]);
    if (!b) { flash("That file isn't a photo we can read. Try a JPG or PNG.", true); return; }
    if (ID.url) URL.revokeObjectURL(ID.url);
    ID.blob = b; ID.url = URL.createObjectURL(b); ID.results = null; ID.row = null; flash(""); renderIdentify(); renderIdResult();
    const g = $("pgo"); if (g) g.focus();
  });

  async function route() {
    const h = location.hash.replace(/^#/, "");
    if (h.startsWith("log-") && user) { openId = h.slice(4); if (!workouts.length) await loadWorkouts(); renderLog(); show("log"); return; }
    if (h === "me" || (h === "" && user)) {
      if (!user) { location.replace("#today"); return; }
      if (h === "") history.replaceState(null, "", "#me");
      await loadWorkouts(); renderHome(); show("me"); noteAlert(); return;
    }
    if (h === "breath") { if (window.NFFBBreath) NFFBBreath.render($("view-breath")); show("breath"); return; }
    if (h === "saved") {
      if (!user) { sessionStorage.setItem("nffb-after", "#saved"); location.replace("#account"); return; }
      await loadSaved(); renderSaved(); show("saved"); return;
    }
    if (h === "identify") {
      if (!user) { sessionStorage.setItem("nffb-after", "#identify"); location.replace("#account"); setTimeout(() => flash("Sign in to identify plants. Your identified plants are kept in My plants."), 50); return; }
      plantList(); renderIdentify(); renderIdResult(); show("identify"); return;
    }
    if (h === "mine") { if (user) await loadWorkouts(); renderMine(); show("mine"); if (user) markNotesRead(); return; }
    if (h === "account") { renderAccount(); show("account"); return; }
    if (h === "admin" || h.startsWith("admin-")) {
      if (isAdmin && window.NFFBAdmin) { show("admin"); await window.NFFBAdmin.route(h, $("view-admin")); return; }
      location.replace("#today"); return;
    }
    renderToday(); show("today"); noteAlert();
  }

  /* ---------- guided workout ---------- */
  // One move at a time (founder 2026-11-28). Rep moves: the move shows, the person presses Done (reps entered right there).
  // Timed moves (stretches, aerobic, holds): Start, then a countdown. After each exercise in the circuit, a rest counts down
  // and the next move appears. Done moves stay above, faint and crossed out; what's coming sits below, faint and smaller.
  // The screen stays on throughout. Times run from the clock, so they stay right if the phone is locked or the tab hidden.
  let T = { items: [], i: 0, phase: "ready", left: 0, endAt: 0, id: 0, ctx: null, lock: null, reps: {}, got: [], src: null, t0: 0, ending: 0, said: -1 };
  // A gong when a countdown ends: a low tone with a few overtones that fade slowly.
  function gong() {
    try {
      T.ctx = T.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = T.ctx, now = c.currentTime, out = c.createGain();
      out.gain.setValueAtTime(0.0001, now); out.gain.exponentialRampToValueAtTime(0.5, now + 0.02); out.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      out.connect(c.destination);
      [[98, 1], [196, 0.6], [293.7, 0.35], [415.3, 0.25], [587, 0.12]].forEach(([f, v]) => {
        const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f, now); o.frequency.exponentialRampToValueAtTime(f * 0.995, now + 3);
        g.gain.value = v; o.connect(g); g.connect(out); o.start(now); o.stop(now + 3.3);
      });
    } catch (_) {}
  }
  function beep(f, len) { try { T.ctx = T.ctx || new (window.AudioContext || window.webkitAudioContext)(); const o = T.ctx.createOscillator(), g = T.ctx.createGain(); o.frequency.value = f; o.connect(g); g.connect(T.ctx.destination); g.gain.setValueAtTime(0.25, T.ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, T.ctx.currentTime + len); o.start(); o.stop(T.ctx.currentTime + len); } catch (_) {} }
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {} };
  async function keepAwake() { try { if ("wakeLock" in navigator && !T.lock && document.visibilityState === "visible") { T.lock = await navigator.wakeLock.request("screen"); T.lock.addEventListener("release", () => { T.lock = null; }); } } catch (_) { T.lock = null; } }
  function letSleep() { try { if (T.lock) T.lock.release(); } catch (_) {} T.lock = null; }
  document.addEventListener("visibilitychange", () => { if (T.items.length && document.visibilityState === "visible") { keepAwake(); tick(); } });
  const running = () => T.items.length && $("timer").classList.contains("show") && $("tdone").hidden;

  // What to aim for in a round: last time + 1 (saved workouts), else the bottom of the level's range; timed moves: the hold time.
  function suggest(ex) {
    if (ex.timed) return ex.work;
    const src = T.src || {}, lv = src.level || S.level;
    const last = src.last && src.last[ex.name], t = P.targets({ level: lv, reps: `${P.range(lv).join("–")}`, lastSets: last || null });
    return t[ex.round - 1] || P.range(lv)[0];
  }
  // Weight for moves done with weights (dumbbells, ankle weights, gym): starts at last time's weight.
  // Weight (founder 2026-11-28): tap a common weight instead of counting up; − / + for in-between; picked on round 1 and
  // carried to rounds 2 and 3 ("change" if they drop it); starts at last time's weight, or the next one up when it's time to
  // add weight. Dumbbells are logged per dumbbell, ankle weights per ankle; bands by resistance, not pounds.
  const WT = {
    db: { unit: "lb per dumbbell", hint: "Kettlebell? Pick its weight.", list: [5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50], step: 2.5, max: 150 },
    ankle: { unit: "lb per ankle", list: [1, 2, 2.5, 3, 5, 7.5, 10], step: 0.5, max: 25 },
    gym: { unit: "lb on the machine or bar", list: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 140, 160, 180, 200, 225, 250], step: 5, max: 500 },
    band: { unit: "band", list: ["Light", "Medium", "Heavy", "X-heavy"], bands: true },
  };
  const wtKind = (ex) => (T.src && T.src.eq && WT[T.src.eq[ex.name]]) || null;
  const isWt = (ex) => !!wtKind(ex);
  const lastWt = (ex) => { const l = T.src && T.src.last && T.src.last[ex.name], w = l && l[0] && l[0].weight; return w === undefined || w === null || w === "" ? null : w; };
  const nextUp = (k, v) => { if (v === null || v === undefined) return null; if (k.bands) { const i = k.list.indexOf(v); return i >= 0 && i < k.list.length - 1 ? k.list[i + 1] : v; } const n = k.list.find((x) => x > +v); return n === undefined ? +v + k.step : n; };
  // The weight for this round: what they picked this round, else the round before, else last time (bumped up when the app says to add weight).
  function wtVal(ex) {
    const arr = T.wt[ex.name] || [];
    for (let r = ex.round - 1; r >= 0; r--) if (arr[r] !== undefined) return arr[r];
    const k = wtKind(ex), last = lastWt(ex), all = T.src && T.src.last && T.src.last[ex.name];
    const up = all && P.stepUp({ level: (T.src && T.src.level) || S.level, reps: "x", lastSets: all, equipmentKey: T.src.eq[ex.name], name: ex.name });
    return up && up.kind === "weight" && k ? nextUp(k, last) : last;
  }
  const setWt = (ex, v) => { (T.wt[ex.name] = T.wt[ex.name] || [])[ex.round - 1] = v; };
  const wtText = (k, v) => (v === null || v === undefined ? "–" : v === 0 ? "No weight" : k.bands ? `${v} band` : `${v} lb`);
  function weightHtml(ex) {
    const k = wtKind(ex), v = wtVal(ex), open = ex.round === 1 || (T.wtOpen[ex.name] || 0) >= ex.round;
    if (!open) return `<p class="wsum">${e(wtText(k, v))}${k.bands || v === 0 || v === null ? "" : ` <span>${e(k.unit.replace(/^lb /, ""))}</span>`} · <button class="linkbtn" type="button" data-wchg="1">Change</button></p>`;
    return `<div class="wpick"><p class="trl">${k.bands ? "Band" : `Weight · ${e(k.unit)}`}</p>
      <div class="wchips" role="group" aria-label="${k.bands ? "Band" : "Weight"}">${k.list.map((x) => `<button class="chip sm${x === v ? " on" : ""}" type="button" data-wv="${e(x)}" aria-pressed="${x === v}">${e(k.bands ? x : x)}</button>`).join("")}<button class="chip sm${v === 0 ? " on" : ""}" type="button" data-wv="0" aria-pressed="${v === 0}">No weight</button></div>
      ${k.bands ? "" : `<div class="trow wfine"><button class="tb sm" type="button" data-wt="-${k.step}" aria-label="Less weight">−</button><output id="twv" aria-live="polite">${e(wtText(k, v))}</output><button class="tb sm" type="button" data-wt="${k.step}" aria-label="More weight">+</button></div>`}
      ${k.hint ? `<p class="meta">${e(k.hint)}</p>` : ""}</div>`;
  }
  const repVal = (ex) => { const v = (T.reps[ex.name] || [])[ex.round - 1]; return v === undefined ? suggest(ex) : v; };
  const setRep = (ex, v) => { (T.reps[ex.name] = T.reps[ex.name] || [])[ex.round - 1] = v; };

  function startQueue(items, src) {
    clearInterval(T.id);
    T = Object.assign(T, { items: items.slice(), i: 0, phase: "ready", left: 0, endAt: 0, reps: {}, wt: {}, wtOpen: {}, got: [], src: src || null, t0: Date.now(), ending: 0, said: -1, pausedMs: 0, pausedAt: 0 });
    $("tdone").hidden = true; $("tlist").hidden = false; $("timer").classList.add("show");
    try { T.ctx = T.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (T.ctx.resume) T.ctx.resume(); } catch (_) {}
    keepAwake(); track("start");
    T.id = setInterval(tick, 250);
    enter(0);
  }
  // Make item i the current one.
  function enter(i) {
    T.i = i; T.phase = "ready"; T.ending = 0;
    const it = T.items[i];
    if (!it) return finishTimer();
    T.left = it.secs;
    draw();   // nothing starts on its own: each timed move waits for Start (founder 2026-12-01)
  }
  function run(secs) { T.phase = T.phase === "rest" ? "rest" : "run"; T.left = secs; T.endAt = Date.now() + secs * 1000; T.said = -1; draw(); }
  // Paused time is not counted in the session's minutes or the clock at the top.
  function pause() { if (T.phase === "run" || T.phase === "rest") { T.left = Math.max(0, Math.ceil((T.endAt - Date.now()) / 1000)); T.paused = T.phase; T.phase = "paused"; T.pausedAt = Date.now(); draw(); } }
  function resume() { if (T.phase === "paused") { T.phase = T.paused; T.endAt = Date.now() + T.left * 1000; T.pausedMs += Date.now() - (T.pausedAt || Date.now()); T.pausedAt = 0; draw(); } }
  const activeMs = () => Date.now() - T.t0 - T.pausedMs - (T.phase === "paused" && T.pausedAt ? Date.now() - T.pausedAt : 0);
  // The current move is finished (Done pressed, or its countdown ran out).
  function complete() {
    const it = T.items[T.i];
    // A timed move stopped early ("Finished early") records the seconds actually done, not the plan.
    let secsDone = it.secs;
    if (it.kind === "timed" && (T.phase === "run" || T.phase === "paused")) {
      const left = T.phase === "run" ? Math.max(0, Math.ceil((T.endAt - Date.now()) / 1000)) : T.left;
      secsDone = Math.max(1, Math.min(it.secs, it.secs - left));
      if (T.phase === "paused") resume();
    }
    if (it.ex) setRep(it.ex, it.kind === "reps" ? repVal(it.ex) : (secsDone < it.secs ? secsDone : it.ex.work));
    T.got[T.i] = it.kind === "reps" ? `${repVal(it.ex)} reps` : secsDone < it.secs ? fmtSecs(secsDone) : "✓";
    if (it.rest > 0) { T.phase = "rest"; run(it.rest); beep(760, 0.2); }
    else { beep(990, 0.2); enter(T.i + 1); }
  }
  function back() {
    if (T.phase === "rest" || (T.phase === "paused" && T.paused === "rest")) { T.got[T.i] = undefined; enter(T.i); return; }
    if (T.i > 0) { T.got[T.i - 1] = undefined; enter(T.i - 1); }
  }
  function tick() {
    if (!running()) return;
    $("tel").textContent = mmss(Math.floor(activeMs() / 1000));
    if (T.phase !== "run" && T.phase !== "rest") return;
    const left = Math.max(0, Math.ceil((T.endAt - Date.now()) / 1000));
    if (left !== T.left) {
      T.left = left;
      const c = $("tclock"); if (c) c.textContent = mmss(left);
      if (left <= 3 && left > 0 && T.said !== left) { T.said = left; beep(520, 0.08); }
    }
    if (left <= 0) {
      buzz([300, 120, 300]); gong();
      if (T.phase === "rest") { enter(T.i + 1); }
      else { T.phase = "over"; T.left = 0; draw(); }   // time's up: show Next (and Restart), don't move on by itself
    }
  }

  const fmtSecs = (s) => (s >= 60 ? mmss(s) : `${s} sec`);
  function draw() {
    const items = T.items, i = T.i, cur = items[i], resting = T.phase === "rest" || (T.phase === "paused" && T.paused === "rest");
    $("tprog").textContent = `${Math.min(i + (resting ? 1 : 0), items.length)} of ${items.length} done`;
    $("tback").disabled = i === 0 && !resting;
    let h = "", group = "";
    items.forEach((it, k) => {
      if (it.group !== group) { group = it.group; h += `<p class="tg${k < i || (k === i && resting) ? " past" : k > i ? " next" : ""}">${e(group)}</p>`; }
      if (k < i || (k === i && resting)) h += `<div class="ti done"><s>${e(it.name)}</s><span>${e(T.got[k] || "")}</span></div>`;
      if (k === i) h += resting ? restCard(items[i + 1]) : curCard(it);
      if (k > i) h += `<div class="ti next"><span>${e(it.name)}</span><span>${it.kind === "reps" ? e(it.reps) + " reps" : e(fmtSecs(it.secs))}</span></div>`;
    });
    $("tlist").innerHTML = h;
    const on = document.querySelector("#tcur .wchips .on"); if (on) { const r = on.parentElement; r.scrollLeft = on.offsetLeft - r.clientWidth / 2 + on.clientWidth / 2; }
    const c = $("tcur"); if (c) c.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function curCard(it) {
    const paused = T.phase === "paused", live = T.phase === "run" || paused;
    const kind = it.course === "strength" ? (it.kind === "reps" ? `Round ${it.ex.round} of 3` : `Hold · round ${it.ex.round} of 3`) : it.group;
    let body;
    if (it.kind === "reps") {
      const v = repVal(it.ex), last = T.src && T.src.last && T.src.last[it.ex.name] && T.src.last[it.ex.name][it.ex.round - 1];
      const lastAll = T.src && T.src.last && T.src.last[it.ex.name];
      const up = it.ex.round === 1 && lastAll ? P.stepUp({ level: (T.src && T.src.level) || S.level, reps: it.reps, lastSets: lastAll, equipmentKey: T.src && T.src.eq && T.src.eq[it.ex.name], name: it.ex.name }) : null;
      const lw = isWt(it.ex) && last && last.weight !== undefined && last.weight !== null ? ` @ ${wtText(wtKind(it.ex), last.weight)}` : "";
      body = `<p class="tsub">${e(it.reps)} reps${last && Number.isFinite(+last.reps) ? ` · last time ${e(last.reps)}${e(lw)}` : ""}</p>
        ${up ? `<p class="tup">${e(up.text)}</p>` : ""}
        ${isWt(it.ex) ? weightHtml(it.ex) : ""}
        <div class="repbox" role="group" aria-label="Reps done"><span class="replab">Reps done</span>
          <div class="repctl"><button class="repbtn" type="button" data-rep="-1" aria-label="One less">−</button><output id="trv" class="repnum" aria-live="polite">${e(v)}</output><button class="repbtn" type="button" data-rep="1" aria-label="One more">+</button></div></div>
        <button class="go tbig" type="button" id="tgo" data-act="done">Done</button>`;
    } else {
      const over = T.phase === "over";
      body = `<div class="tclock${over ? " up" : ""}" id="tclock">${mmss(live || over ? T.left : it.secs)}</div>
        ${over ? `<p class="tup2">Time's up</p><button class="go tbig" type="button" id="tgo" data-act="next">Next</button><div class="tsmall"><button class="linkbtn" type="button" data-act="restart">Restart this move</button></div>`
          : live ? `<button class="go tbig" type="button" id="tgo" data-act="${paused ? "resume" : "pause"}">${paused ? "Resume" : "Pause"}</button><div class="tsmall"><button class="linkbtn" type="button" data-act="restart">Restart</button><button class="linkbtn" type="button" data-act="finish">I'm done</button></div>`
          : `<button class="go tbig" type="button" id="tgo" data-act="start">Start</button>`}`;
    }
    const useTxt0 = it.ex && T.src && T.src.use && T.src.use[it.ex.name], useTxt = useTxt0 && useTxt0 !== it.name && useTxt0 !== it.ex.name ? useTxt0 : "";
    return `<div class="tcur${it.course === "strength" ? " work" : ""}" id="tcur" aria-live="polite"><p class="tk">${e(kind)}</p><h2>${e(it.name)}</h2>${useTxt ? `<p class="tuse">With your equipment: <b>${e(useTxt)}</b></p>` : ""}${it.cue ? `<p class="tcue">${e(it.cue)}</p>` : ""}${body}</div>`;
  }
  function restCard(next) {
    const paused = T.phase === "paused";
    return `<div class="tcur rest" id="tcur" aria-live="polite"><p class="tk">Rest</p><div class="tclock" id="tclock">${mmss(T.left)}</div>
      ${next ? `<p class="tsub">Next: <b>${e(next.name)}</b>${next.kind === "reps" ? ` · <span class="nb">${e(next.reps)} reps</span>` : ` · <span class="nb">${e(fmtSecs(next.secs))}</span>`}</p>` : ""}
      <div class="btns"><button class="tb" type="button" data-act="${paused ? "resume" : "pause"}">${paused ? "Resume" : "Pause"}</button><button class="tb" type="button" data-act="more">+15 sec</button><button class="go" type="button" data-act="skip">Skip rest</button></div></div>`;
  }
  function stopTimer() { clearInterval(T.id); T.items = []; letSleep(); $("timer").classList.remove("show"); $("tdone").hidden = true; }
  function finishTimer(early) {
    clearInterval(T.id); letSleep(); beep(660, 0.5); buzz(300); if (!early) track("finish");
    T.ended = new Date(); T.early = !!early;
    if (T.phase === "paused" && T.pausedAt) { T.pausedMs += Date.now() - T.pausedAt; T.pausedAt = 0; }
    T.activeMs = Date.now() - T.t0 - T.pausedMs;
    const mins = Math.max(1, Math.round(T.activeMs / 60000)), n = Object.keys(T.reps).length;
    $("tprog").textContent = `${T.got.filter(Boolean).length} of ${T.items.length} done`;
    $("tlist").hidden = true; $("tdone").hidden = false;
    $("tdone").innerHTML = `<h2>${early ? "Workout ended" : "Workout complete"}</h2>
      <p>${early ? "" : "Sit for a minute, breathe slowly, and drink some water. "}${mins} min · ${T.got.filter(Boolean).length} of ${T.items.length} moves done.</p>
      ${n ? `<div class="tsum">${Object.entries(T.reps).map(([name, sets]) => { const timed = T.items.some((x) => x.ex && x.ex.name === name && x.kind === "timed"); return `<div><span>${e((T.src && T.src.versions && T.src.versions[name]) || name)}</span><b>${e(sets.filter((x) => x !== undefined).join(" / "))}${timed ? " sec" : ""}${(() => { const ex = { name, round: 1 }; if (!isWt(ex)) return ""; const v = wtVal({ name, round: 3 }); return v ? ` @ ${wtText(wtKind(ex), v)}` : ""; })()}</b></div>`; }).join("")}</div>` : ""}
      <div id="tmsg" role="status" aria-live="polite"></div>
      <div class="btns">${n ? (user ? `<button class="go" type="button" id="tsave">Save this session</button>` : `<button class="go" type="button" id="tsignin">Sign in to save your reps</button>`) : ""}<button class="tb" type="button" id="tclose">Close</button></div>`;
    T.closing = 0;
  }
  // Save the reps from the workout as a session. A built (unsaved) workout is saved first so its progress can be tracked.
  // Everything needed to save the finished workout, so it can be saved now, after signing in, or later when there's signal.
  function sessionPayload() {
    const entries = Object.entries(T.reps).map(([exercise, sets]) => {
      const version = (T.src && T.src.versions && T.src.versions[exercise]) || exercise;
      const out = [];
      sets.forEach((r, k) => {
        if (r === undefined || !Number.isFinite(+r)) return;
        const ex = { name: exercise, round: k + 1 }, w = isWt(ex) ? wtVal(ex) : null;
        out.push(Object.assign({ reps: +r }, w !== null && w !== undefined && w !== 0 ? { weight: w } : {}));
      });
      return { exercise, version, sets: out };
    }).filter((x) => x.sets.length);
    if (!entries.length) return null;
    const wid = (T.src && T.src.savedId) || null;
    return {
      at: Date.now(), wid,
      newWorkout: !wid && W ? { name: `${M.days[S.day - 1]} · ${S.minutes} min`, level: S.level, day: S.day, equipment: S.eq, exercises: workoutExercises() } : null,
      log: { entries, performed_at: (T.ended || new Date()).toISOString(), completed: !T.early, minutes: Math.max(1, Math.round((T.activeMs || ((T.ended || new Date()) - T.t0)) / 60000)) },
    };
  }
  const isNetErr = (err) => navigator.onLine === false || !!(err && /fetch|network|Failed/i.test(err.message || ""));
  // Save a payload. Returns "saved", "queued" (kept on the phone until there's signal) or an error message.
  async function savePayload(p) {
    let wid = p.wid;
    const queue = (extra) => { setOutbox([...outbox(), Object.assign({ user: user && user.id }, extra, p.log)]); return "queued"; };
    if (!wid && p.newWorkout) {
      if (navigator.onLine === false) return queue({ newWorkout: p.newWorkout });
      const r = await sb.from("saved_workouts").insert(p.newWorkout).select("id").single();
      if (r.error || !r.data) return isNetErr(r.error) ? queue({ newWorkout: p.newWorkout }) : friendly(r.error);
      wid = r.data.id; p.wid = wid; p.newWorkout = null; track("save");
    }
    if (navigator.onLine === false) return queue({ saved_workout_id: wid });
    const { error } = await sb.from("workout_logs").insert(Object.assign({ saved_workout_id: wid }, p.log));
    if (isNetErr(error)) return queue({ saved_workout_id: wid });
    if (error) return friendly(error);
    track("log");
    await loadWorkouts(); if (location.hash.startsWith("#log-")) renderLog(); else if (location.hash === "#mine") renderMine();
    return "saved";
  }
  const SAVED_MSG = { saved: "Session saved. Your next targets are updated.", queued: "No signal. This session is saved on your phone and will upload when you're back online." };
  async function saveTimerSession() {
    const p = sessionPayload(); if (!p) return;
    const res = await savePayload(p);
    if (SAVED_MSG[res]) { stopTimer(); flash(SAVED_MSG[res]); return; }
    // Errors stay on the summary (the page behind is covered), and the reps are kept so they can try again.
    const m = $("tmsg"); if (m) m.innerHTML = `<p class="msg err">Not saved. ${e(res)} Your reps are still here; try again.</p>`;
    const b = $("tsave"); if (b) b.disabled = false;
  }
  // A workout finished while signed out waits on the phone (24 hours) until they sign in, then they can save it.
  const PENDING = "nffb-pending-session";
  const pendingSession = () => { try { const p = JSON.parse(localStorage.getItem(PENDING) || "null"); return p && Date.now() - p.at < 864e5 ? p : null; } catch (_) { return null; } };
  const setPending = (p) => { try { if (p) localStorage.setItem(PENDING, JSON.stringify(p)); else localStorage.removeItem(PENDING); } catch (_) {} };
  let pendingDrop = false;
  function pendingAlert() {
    const box = $("pendingbox"); if (!box) return;
    const p = user && pendingSession();
    box.hidden = !p;
    box.innerHTML = p ? `<p><b>You finished a workout before signing in.</b> ${e(new Date(p.log.performed_at).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" }))} · ${p.log.minutes} min · ${p.log.entries.length} exercise${p.log.entries.length === 1 ? "" : "s"} with reps.</p>
      <div class="btns"><button class="go" type="button" id="psave">Save it</button><button class="ghost" type="button" id="pdrop">${pendingDrop ? "Yes, discard it" : "Discard"}</button></div>` : "";
  }
  // Leaving the page mid-workout (Home, the site bar, closing the tab) asks first, so a workout isn't lost by accident.
  window.addEventListener("beforeunload", (ev) => { if (running()) { ev.preventDefault(); ev.returnValue = ""; } });
  $("timer").addEventListener("click", async (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const it = T.items[T.i];
    if (b.dataset.rep && it && it.ex) {
      setRep(it.ex, Math.max(0, Math.min(200, (+repVal(it.ex) || 0) + (+b.dataset.rep))));
      $("trv").textContent = repVal(it.ex); return;
    }
    if (b.dataset.wv !== undefined && it && it.ex) { const k = wtKind(it.ex); setWt(it.ex, k.bands && b.dataset.wv !== "0" ? b.dataset.wv : +b.dataset.wv); draw(); return; }
    if (b.dataset.wchg && it && it.ex) { T.wtOpen[it.ex.name] = it.ex.round; draw(); return; }
    if (b.dataset.wt && it && it.ex) {
      const k = wtKind(it.ex), cur = wtVal(it.ex), d = +b.dataset.wt;
      const next = cur === null || cur === undefined ? (d > 0 ? k.list[0] : null) : Math.max(0, Math.min(k.max, Math.round((+cur + d) * 2) / 2));
      setWt(it.ex, next); draw(); return;
    }
    const act = b.dataset.act;
    if (act === "start") { try { if (T.ctx && T.ctx.resume) T.ctx.resume(); } catch (_) {} run(it.secs); return; }
    if (act === "done" || act === "finish" || act === "next") { complete(); return; }
    if (act === "restart") { T.phase = "ready"; try { if (T.ctx && T.ctx.resume) T.ctx.resume(); } catch (_) {} if (T.pausedAt) { T.pausedMs += Date.now() - T.pausedAt; T.pausedAt = 0; } run(it.secs); return; }
    if (act === "pause") { pause(); return; }
    if (act === "resume") { resume(); return; }
    if (act === "skip") { enter(T.i + 1); return; }
    if (act === "more") { T.endAt += 15000; T.left += 15; if (T.phase === "paused") draw(); else $("tclock").textContent = mmss(T.left); return; }
    if (b.id === "tback") { back(); return; }
    if (b.id === "tstop") {
      // Two taps, so a stray tap doesn't end the workout.
      if (Date.now() - T.ending > 3000) { T.ending = Date.now(); b.textContent = "Tap again to end"; setTimeout(() => { if ($("tstop")) $("tstop").textContent = "End"; }, 3000); return; }
      if (Object.keys(T.reps).length) finishTimer(true); else stopTimer();
      return;
    }
    if (b.id === "tclose") {
      // Closing with reps that haven't been saved asks once more, so they aren't lost by accident.
      if (sessionPayload() && Date.now() - (T.closing || 0) > 3000) { T.closing = Date.now(); b.textContent = "Close without saving?"; setTimeout(() => { if ($("tclose")) $("tclose").textContent = "Close"; }, 3000); return; }
      stopTimer(); return;
    }
    if (b.id === "tsave") { b.disabled = true; await saveTimerSession(); return; }
    if (b.id === "tsignin") { const p = sessionPayload(); if (p) setPending(p); stopTimer(); location.hash = "#account"; setTimeout(() => flash("Sign in below. Your finished workout is kept on this phone, and you can save it once you're signed in."), 50); return; }
  });

  /* ---------- sessions: saved now, or kept on the phone until there's signal ---------- */
  const OUTBOX = "nffb-outbox";
  const outbox = () => { try { return JSON.parse(localStorage.getItem(OUTBOX) || "[]"); } catch (_) { return []; } };
  const setOutbox = (a) => { try { localStorage.setItem(OUTBOX, JSON.stringify(a)); } catch (_) {} };
  async function saveLog(row) {
    let error = null;
    if (navigator.onLine !== false) ({ error } = await sb.from("workout_logs").insert(row));
    if (navigator.onLine === false || (error && /fetch|network|Failed/i.test(error.message || ""))) {
      setOutbox([...outbox(), Object.assign({ user: user && user.id }, row)]);
      flash("No signal. This session is saved on your phone and will upload when you're back online.");
      return true;
    }
    if (error) { flash(friendly(error), true); return false; }
    track("log"); flash("Session saved. Your next targets are updated.");
    await loadWorkouts(); if (location.hash.startsWith("#log-")) renderLog(); else if (location.hash === "#mine") renderMine();
    return true;
  }
  let flushing = false;   // one upload at a time, so a session saved offline is never uploaded twice
  async function flushOutbox() {
    if (!user || navigator.onLine === false || flushing) return;
    flushing = true;
    try { await flushOutboxNow(); } finally { flushing = false; }
  }
  async function flushOutboxNow() {
    const mine = outbox().filter((r) => r.user === user.id), rest = outbox().filter((r) => r.user !== user.id);
    if (!mine.length) return;
    const left = [];
    for (const r of mine) {
      const { user: _u, newWorkout, ...row } = r;
      if (newWorkout && !row.saved_workout_id) {   // a workout built and finished with no signal: save the workout first
        const w = await sb.from("saved_workouts").insert(newWorkout).select("id").single();
        if (w.error || !w.data) { left.push(r); continue; }
        row.saved_workout_id = w.data.id;
      }
      const { error } = await sb.from("workout_logs").insert(row); if (error) left.push(Object.assign({ user: _u }, row));
    }
    setOutbox([...rest, ...left]);
    if (left.length < mine.length) { flash(`Uploaded ${mine.length - left.length} session${mine.length - left.length === 1 ? "" : "s"} saved while offline.`); await loadWorkouts(); }
  }
  window.addEventListener("online", flushOutbox);

  /* ---------- private usage stats (no account id, no personal details) ---------- */
  function track(kind, moves) {
    try {
      const row = { kind, day: S.day, minutes: S.minutes, level: S.level };
      if (moves) row.moves = moves.slice(0, 40);
      sb.from("usage_events").insert(row).then(() => {}, () => {});
    } catch (_) {}
  }

  /* ---------- events ---------- */
  const keepScroll = (fn) => { const y = window.scrollY; fn(); window.scrollTo(0, y); };
  document.addEventListener("click", async (ev) => {
    const t = ev.target.closest("button"); if (!t || !M) return;
    if (t.id === "info-x") { closeInfo(); return; }
    if (t.dataset.ic) { openInfo(t.dataset.ic, t.dataset.in, !!t.closest("#built")); return; }
    if (t.dataset.hid) { openHidden(t.dataset.hid); return; }
    if (t.dataset.ipick) {
      const c = t.dataset.ipick, n = t.dataset.iname, p = picks(), need = B.need(S.minutes, c);
      if (p[c].includes(n)) p[c] = p[c].filter((x) => x !== n);
      else if (p[c].length >= need) { closeInfo(); flash(`You've picked ${need}. Unpick one to choose another.`, true); return; }
      else p[c] = [...p[c], n];
      flash(""); S.built = S.built && B.complete(p, S.minutes); save(); closeInfo(); keepScroll(() => { renderMenu(); renderBuilt(); }); return;
    }
    if (t.dataset.l) { S.level = t.dataset.l; save(); keepScroll(renderToday); return; }
    if (t.dataset.eq) { const k = t.dataset.eq; S.eq = S.eq.includes(k) ? S.eq.filter((x) => x !== k) : [...S.eq, k]; save(); keepScroll(renderToday); return; }
    if (t.dataset.d) { S.day = +t.dataset.d; S.dayOn = new Date().toDateString(); save(); keepScroll(renderToday); return; }
    if (t.dataset.t) { S.minutes = +t.dataset.t; save(); keepScroll(renderToday); return; }
    if (t.dataset.swto) {
      const c = t.dataset.swc, p = picks(), i = (p[c] || []).indexOf(t.dataset.swfrom);
      if (i >= 0 && !p[c].includes(t.dataset.swto)) { p[c] = p[c].slice(); p[c][i] = t.dataset.swto; save(); }
      closeInfo(); keepScroll(() => { renderBuilt(); renderMenu(); }); flash(`Swapped in ${t.dataset.swto}.`); return;
    }
    if (t.id === "tweak") { openSet = !openSet; renderMenu(); if (openSet) $("setup").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.id === "ready") {
      const first = !S.setup; S.setup = true; S.built = true; openSet = false; save(); renderToday();
      if (first) track("build", B.COURSES.flatMap((c) => picks()[c] || []));
      const hd = $("built-head"); if (hd) hd.scrollIntoView({ behavior: "smooth", block: "start" }); return;
    }
    if (t.dataset.c) {
      const c = t.dataset.c, n = t.dataset.n, p = picks(), need = B.need(S.minutes, c);
      if (p[c].includes(n)) p[c] = p[c].filter((x) => x !== n);
      else if (p[c].length >= need) { flash(`You've picked ${need}. Unpick one to choose another.`, true); return; }
      else p[c] = [...p[c], n];
      flash(""); S.built = S.built && B.complete(p, S.minutes); save(); keepScroll(() => { renderMenu(); renderBuilt(); }); return;
    }
    if (t.dataset.delsaved || t.dataset.delplant) {
      if (t.textContent !== "Remove?") { t.textContent = "Remove?"; setTimeout(() => { if (t.isConnected) t.textContent = "Remove"; }, 4000); return; }
      t.disabled = true;
      if (t.dataset.delsaved) { const { error } = await sb.from("saved_items").delete().eq("id", t.dataset.delsaved); if (error) { flash(friendly(error), true); t.disabled = false; return; } savedItems = savedItems.filter((x) => x.id !== t.dataset.delsaved); }
      else {
        const p = plantIds.find((x) => x.id === t.dataset.delplant);
        const { error } = await sb.from("plant_ids").delete().eq("id", t.dataset.delplant); if (error) { flash(friendly(error), true); t.disabled = false; return; }
        if (p && p.photo_path) await sb.storage.from("plant-photos").remove([p.photo_path]);
        plantIds = plantIds.filter((x) => x.id !== t.dataset.delplant);
      }
      renderSaved(); flash("Removed."); return;
    }
    if (t.dataset.organ) { ID.organ = t.dataset.organ; renderIdentify(); renderIdResult(); return; }
    if (t.id === "pgo") { identify(); return; }
    if (t.id === "pagain") { if (ID.url) URL.revokeObjectURL(ID.url); ID = { blob: null, url: null, organ: "auto", busy: false, row: null, results: null }; renderIdentify(); renderIdResult(); window.scrollTo(0, 0); return; }
    if (t.dataset.pick && ID.row) {
      const x = (ID.results || []).find((r) => r.sci === t.dataset.pick); if (!x) return;
      const idx = plantIndex || {}, at = idx[x.sci.toLowerCase()];
      const { data, error } = await sb.from("plant_ids").update({ sci_name: x.sci, common_name: x.common || null, score: x.score, atlas_item: at ? at.id : null }).eq("id", ID.row.id).select("id, photo_path, sci_name, common_name, score, atlas_item, created_at").single();
      if (error) { flash(friendly(error), true); return; }
      ID.row = data; plantIds = plantIds.map((p) => (p.id === data.id ? data : p)); renderIdResult(); flash(""); return;
    }
    if (t.id === "otp-change") { setOtpEmail(null); flash(""); renderAccount(); const m = $("email"); if (m) m.focus(); return; }
    if (t.id === "otp-resend") {
      const email = otpEmail(); if (!email) { renderAccount(); return; }
      t.disabled = true;
      const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
      flash(error ? friendly(error) : `A new code is on its way to ${email}. Use the newest one.`, !!error);
      setTimeout(() => { t.disabled = false; }, 60000); return;
    }
    if (t.id === "hbuild") {
      S.day = todayDay();
      if (profile && LEVELS.includes(profile.level)) S.level = profile.level;
      if (profile && Array.isArray(profile.equipment) && profile.equipment.length) S.eq = profile.equipment.slice();
      if (!B.complete(picks(), S.minutes)) S.picks[pkey()] = B.smartPicks({ menus: FM(), day: S.day, minutes: S.minutes, level: S.level, eq: S.eq, lib: LIB });
      S.built = true; S.setup = true; save(); location.hash = "#today";
      setTimeout(() => { const hd = $("built-head"); if (hd) hd.scrollIntoView({ block: "start" }); }, 60); return;
    }
    if (t.id === "auto") {
      // A fresh, sensible mix each press (never the same set twice in a row when another is possible).
      const before = JSON.stringify(picks());
      let next = null;
      for (let i = 0; i < 6; i++) { next = B.smartPicks({ menus: FM(), day: S.day, minutes: S.minutes, level: S.level, eq: S.eq, lib: LIB }); if (JSON.stringify(next) !== before) break; }
      S.picks[pkey()] = next; save(); keepScroll(() => { renderBuilt(); renderMenu(); }); flash("Fresh set of moves."); return;
    }
    if (t.id === "psave") {
      const p = pendingSession(); if (!p) { pendingAlert(); return; }
      t.disabled = true; const res = await savePayload(p);
      if (SAVED_MSG[res]) { setPending(null); pendingDrop = false; pendingAlert(); flash(SAVED_MSG[res]); } else { t.disabled = false; flash(`Not saved. ${res}`, true); }
      return;
    }
    if (t.id === "pdrop") {
      if (!pendingDrop) { pendingDrop = true; pendingAlert(); setTimeout(() => { pendingDrop = false; pendingAlert(); }, 3000); return; }
      setPending(null); pendingDrop = false; pendingAlert(); flash("Discarded."); return;
    }
    if (t.id === "start" && W) {
      const versions = {}, eq = {}; for (const s of W.sections) for (const it of s.items) versions[it.name] = it.version || it.name;
      const use = {}; for (const x of workoutExercises()) { eq[x.name] = x.eqKey; use[x.name] = x.equipment; }
      startQueue(B.flow(W, S.level), { level: S.level, versions, eq, use }); return;
    }
    if (t.dataset.pw) { const w = SESS_W[t.dataset.pw]; if (w) openProgress(w, t.dataset.px); return; }
    if (t.dataset.allsess) { ALLSESS = !ALLSESS; const w = workouts.find((x) => x.id === openId); if (w && $("past")) $("past").innerHTML = `<h2>Past sessions</h2>${sessionsHtml(w, ALLSESS)}`; return; }
    if (t.dataset.wf) { WF = t.dataset.wf; renderMine(); return; }
    if (t.dataset.jump) { const c = $("course-" + t.dataset.jump); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.id === "logtimer" || t.dataset.run) {
      const w = workouts.find((x) => x.id === (t.dataset.run || openId)); if (!w) return;
      const last = {}, versions = {}, eq = {}, use = {};
      for (const x of w.exercises || []) { last[x.name] = lastSetsFor(w, x.name); versions[x.name] = x.version || x.name; eq[x.name] = x.eqKey; use[x.name] = x.equipment || ""; }
      startQueue(B.flow(B.savedToWorkout(w), w.level), { savedId: w.id, level: w.level, last, versions, eq, use }); return;
    }
    if (t.dataset.pl) { for (const b of document.querySelectorAll("[data-pl]")) b.setAttribute("aria-pressed", String(b === t)); return; }
    if (t.dataset.pe) { t.setAttribute("aria-pressed", String(t.getAttribute("aria-pressed") !== "true")); return; }
    if (t.id === "signout") { await sb.auth.signOut(); flash("Signed out."); location.hash = "#today"; return; }
    if (t.id === "close1") { $("close-box").innerHTML = `<button class="ghost danger" type="button" id="close2">Yes, close my account</button><button class="ghost" type="button" id="close0">Keep it</button>`; return; }
    if (t.id === "close0") { renderAccount(); return; }
    if (t.id === "close2") {
      const { error } = await sb.from("profiles").update({ closed_at: new Date().toISOString() }).eq("id", user.id);
      if (error) { flash(friendly(error), true); return; }
      await sb.auth.signOut(); flash("Your account is closed."); location.hash = "#today"; return;
    }
    if (t.dataset.del) { const id = t.dataset.del; $("del-" + id).innerHTML = `<button class="ghost danger" type="button" data-del2="${e(id)}">Yes, delete it and its history</button><button class="ghost" type="button" data-keep="1">Keep it</button>`; return; }
    if (t.dataset.keep) { if (openId && !$("view-log").hidden) renderLog(); else renderMine(); return; }
    if (t.dataset.del2) {
      const { error } = await sb.from("saved_workouts").delete().eq("id", t.dataset.del2);
      if (error) { flash(friendly(error), true); return; }
      flash("Workout deleted."); await loadWorkouts(); if (location.hash !== "#mine") location.hash = "#mine"; else renderMine(); return;
    }
  });

  document.addEventListener("submit", async (ev) => {
    ev.preventDefault(); if (pending) return;
    const f = ev.target; pending = true;
    try {
      if (f.id === "signin-form") {
        const email = $("email").value.trim();
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
        if (error) flash(friendly(error), true); else { setOtpEmail(email); flash(""); renderAccount(); const c = $("otp"); if (c) c.focus(); }
      }
      if (f.id === "code-form") {
        const email = otpEmail(), token = $("otp").value.replace(/\D/g, "");
        if (!email) { renderAccount(); return; }
        const { error } = await sb.auth.verifyOtp({ email, token, type: "email" });
        if (error) flash(/expired|invalid/i.test(error.message || "") ? "That code didn't work. It may be mistyped or older than an hour. Check it, or send a new code." : friendly(error), true);
        else {
          setOtpEmail(null); flash("");
          const ps = takePendingSave();
          if (ps && await savePending(ps)) { location.href = ".." + ps.rec.url; return; }
          const after = sessionStorage.getItem("nffb-after"); sessionStorage.removeItem("nffb-after");
          location.hash = after && /^#(saved|identify)$/.test(after) ? after : "#me";
        }
      }
      if (f.id === "profile-form") {
        const lv = (document.querySelector("[data-pl][aria-pressed=true]") || { dataset: {} }).dataset.pl || S.level;
        const eq = [...document.querySelectorAll("[data-pe][aria-pressed=true]")].map((b) => b.dataset.pe);
        const note_emails = $("pnote").checked;
        const { error } = await sb.from("profiles").update({ display_name: $("pname").value.trim() || null, level: lv, equipment: eq, note_emails }).eq("id", user.id);
        if (error) { flash(friendly(error), true); return; }
        profile = Object.assign(profile || {}, { display_name: $("pname").value.trim(), level: lv, equipment: eq, note_emails });
        S.level = lv; S.eq = eq; save(); flash("Profile saved.");
      }
      if (f.id === "save-form" && W) {
        const { error } = await sb.from("saved_workouts").insert({ name: $("wname").value.trim(), level: S.level, day: S.day, equipment: S.eq, exercises: workoutExercises() });
        if (error) { flash(friendly(error), true); return; }
        track("save"); flash("Workout saved. Find it under My workouts.");
      }
    } finally { pending = false; }
  });

  $("info").addEventListener("click", (ev) => { if (ev.target === $("info")) closeInfo(); });
  $("info").addEventListener("cancel", (ev) => { ev.preventDefault(); closeInfo(); });
  $("info").addEventListener("close", () => { $("info-body").innerHTML = ""; });
  // Menu (top right): Build, My workouts, Sign in / Account, and Admin for the founder.
  // The app's ☰ sits in the site header next to the language picker, like on every other page (founder 2026-12-13).
  (function placeMenu() {
    const btn = $("menubtn"), nav = $("appnav"), sel = document.getElementById("fdlang");
    if (!btn || !nav || !sel) return;
    const box = sel.parentNode;
    box.classList.add("fdmenuwrap");
    box.appendChild(btn); box.appendChild(nav);
    const top = document.querySelector("main .top, body > .top, .top");
    if (top && !top.querySelector("*")) top.hidden = true;
  })();
  function menu(open) {
    const btn = $("menubtn"), nav = $("appnav"); if (!btn || !nav) return;
    nav.hidden = !open; btn.setAttribute("aria-expanded", String(open));
    if (open) { const first = nav.querySelector('.tab[aria-current="page"]') || nav.querySelector(".tab:not([hidden])"); if (first) first.focus(); }
  }
  $("menubtn").addEventListener("click", (ev) => { ev.stopPropagation(); menu($("appnav").hidden); });
  $("appnav").addEventListener("click", (ev) => { if (ev.target.closest(".tab")) menu(false); });
  document.addEventListener("click", (ev) => { if (!$("appnav").hidden && !ev.target.closest("#appnav") && !ev.target.closest("#menubtn")) menu(false); });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !$("appnav").hidden) { menu(false); $("menubtn").focus(); } });

  window.addEventListener("hashchange", () => {
    // A sign-in link opened in a tab that already shows the app only changes the address after "#";
    // reload so the sign-in library reads the link and signs the person in.
    if (/(^|[#&])(access_token|error_description)=/.test(location.hash)) { location.reload(); return; }
    flash(""); route();
  });

  // Supabase advises not to await its own calls inside this callback, so the work is deferred.
  sb.auth.onAuthStateChange((event, session) => {
    setTimeout(async () => {
      const was = user && user.id;
      user = session ? session.user : null;
      if (user && user.id !== was) {
        await loadProfile(); await checkAdmin(); await loadNotes(); flushOutbox();
        const ps = takePendingSave();
        if (ps && await savePending(ps)) setTimeout(() => { $("flash").innerHTML = `<p class="msg">Saved ${e(ps.rec.title)} to ${e(ps.list || "My saved")}. <a href="${e(".." + ps.rec.url)}">Back to ${e(ps.rec.title)} →</a></p>`; }, 400);
      }
      pendingAlert();
      if (!user) { profile = null; workouts = []; notes = []; isAdmin = false; $("admin-tab").hidden = true; try { localStorage.removeItem("nffb-admin"); } catch {} noteAlert(); }
      if (M) { renderAccount(); await route(); }
    }, 0);
  });

  // Built-in program first, then any settings saved from the back office. A setting that fails its checks is ignored.
  function applyConfig(key, value) {
    if (key === "menus" && value && value.strength && !B.checkMenus(value).length) M = Object.assign({}, M, value, { days: M.days, light: M.light });
    else if (key === "lib" && value && typeof value === "object") LIB = value;
    else if (key === "eq" && Array.isArray(value) && value.some((q) => q[0] === "bw")) EQ = value;
    else if (key === "plans" && value && !B.checkPlans(value).length) B.configure({ plans: value });
    else if (key === "ranges" && value && !B.checkRanges(value).length) { B.configure({ ranges: value }); P.configure(value); }
    else if (key === "rest" && value && !B.checkRest(value).length) B.configure({ rest: value });
    else if (key === "text" && value && typeof value === "object") { TXT = value; applyText(); }
  }
  async function loadConfig() {
    try {
      const { data, error } = await sb.from("site_config").select("key, value");
      if (error || !Array.isArray(data)) return;
      for (const k of ["text", "eq", "lib", "plans", "ranges", "rest", "menus"]) { const row = data.find((r) => r.key === k); if (row) applyConfig(k, row.value); }
    } catch (_) {}
  }
  window.NFFBApp = {
    sb, B, P, LEVELS, e, flash, friendly, fmtDate, eqTiles, sessionsHtml,
    config: () => ({ menus: M, lib: LIB, eq: EQ, plans: B.PLANS, ranges: B.RANGES, rest: B.REST, text: TXT }),
    applyConfig, rerender: () => renderToday(),
  };

  try { if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (_) {}

  fetch("program.json").then((r) => r.json()).then(async (j) => {
    M = j.menus; EQ = j.eq; LIB = j.lib;
    await loadConfig();
    if (!Array.isArray(S.eq)) S.eq = [];
    if (!(S.day >= 1 && S.day <= 7)) S.day = 1;
    if (S.dayOn !== new Date().toDateString()) S.day = todayDay();   // the program moves to today on its own
    if (S.built && !S.setup) S.setup = true;   // people who built one before skip the questions
    if (!TIMES.includes(S.minutes)) S.minutes = 30;
    if (!S.picks || typeof S.picks !== "object") S.picks = {};
    const { data } = await sb.auth.getSession();
    user = data && data.session ? data.session.user : null;
    if (user) { await loadProfile(); await checkAdmin(); await loadNotes(); flushOutbox(); }
    pendingAlert();
    applyText(); renderAccount(); await route();
  }).catch(() => { $("menu").innerHTML = `<p class="note">The program could not load. Refresh the page to try again.</p>`; });
})();
