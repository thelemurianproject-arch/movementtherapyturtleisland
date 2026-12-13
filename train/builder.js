/* NFFB build-your-own workout: fits the person's picks into the time they chose. No DOM, no network. */
(function (root) {
  "use strict";
  // Founder's time plans (15-WORKOUT-BUILDER-SPEC): picks and minutes per course.
  const PLANS = {
    15: { dynamic: [3, 5], aerobic: [1, 3], strength: [2, 6], static: [1, 1] },
    30: { dynamic: [5, 5], aerobic: [1, 7], strength: [4, 15], static: [3, 3] },
    45: { dynamic: [3, 7], aerobic: [1, 10], strength: [5, 20], static: [3, 8] },
    60: { dynamic: [5, 8], aerobic: [2, 12], strength: [6, 30], static: [4, 10] },
  };
  const RANGES = { Beginner: [8, 12], Intermediate: [12, 20], Advanced: [15, 30] };
  const COURSES = ["dynamic", "aerobic", "strength", "static"];
  const LABEL = { dynamic: "Dynamic stretches", aerobic: "Aerobics", strength: "Exercises", static: "Static stretches" };
  const ROUNDS = 3, GATHER = 30, TRANSITION = 15;

  const ORDER = ["Beginner", "Intermediate", "Advanced"];
  // What a move needs at a level: a list of gear keys, any one of which is enough. Empty = nothing.
  const needOf = (it, level) => (Array.isArray(it.need) ? it.need : (it.need && it.need[level]) || []);
  const has = (needs, eq) => !needs.length || needs.some((k) => eq.includes(k));

  // Pick the version of a move this person can do: their level if they have the gear,
  // otherwise the nearest easier rung of the same move. Null when no rung is possible (move is hidden).
  function resolve(it, level, eq) {
    const start = Math.max(0, ORDER.indexOf(level));
    // The founder's own no-gear version at this level comes before dropping a level.
    const alt = it.alt && it.alt[level];
    if (alt && !has(needOf(it, level), eq)) return { level, version: alt, easier: false, noGear: true, missing: needOf(it, level) };
    for (let i = start; i >= 0; i--) {
      const lv = ORDER[i], needs = needOf(it, lv);
      if (has(needs, eq)) return { level: lv, easier: i < start, missing: i < start ? needOf(it, level) : [] };
    }
    return null;
  }

  // Menus for one person: hidden moves removed, easier rungs swapped in. Same shape as the full menus.
  function menusFor(menus, day, level, eq) {
    eq = eq || [];
    const hidden = [];
    const keep = (course, list) => (list || []).flatMap((it) => {
      const r = resolve(it, level, eq);
      if (!r) { hidden.push({ course, name: it.name, needs: needOf(it, "Beginner").length ? needOf(it, "Beginner") : needOf(it, level) }); return []; }
      if (course !== "strength") return [it];
      const v = Object.assign({}, it.v, { [level]: r.version || (it.v && it.v[r.level]) || it.name });
      return [Object.assign({}, it, { v, easier: r.easier, noGear: !!r.noGear, missing: r.missing })];
    });
    return {
      dynamic: keep("dynamic", menus.dynamic), aerobic: keep("aerobic", menus.aerobic), static: keep("static", menus.static),
      strength: { [String(day)]: keep("strength", menus.strength[String(day)]) },
      hidden,
    };
  }

  const plan = (minutes) => PLANS[minutes] || PLANS[30];
  const need = (minutes, course) => plan(minutes)[course][0];

  // Default picks: the first N of each menu (used by "Pick for me").
  function defaultPicks(menus, day, minutes) {
    const out = {};
    for (const c of COURSES) {
      const list = c === "strength" ? (menus.strength[String(day)] || []) : menus[c];
      out[c] = list.slice(0, need(minutes, c)).map((x) => x.name);
    }
    return out;
  }

  function complete(picks, minutes) {
    return COURSES.every((c) => (picks[c] || []).length === need(minutes, c));
  }

  // Turn picks into a timed workout. Returns sections with seconds per item and the strength circuit.
  function build({ menus, day, minutes, level, picks }) {
    const p = plan(minutes), range = RANGES[level] || RANGES.Beginner;
    const find = (c, name) => (c === "strength" ? menus.strength[String(day)] : menus[c]).find((x) => x.name === name);
    const sections = [];
    // Dynamic: Gather comes first inside the dynamic minutes.
    const dynSec = p.dynamic[1] * 60 - GATHER;
    sections.push({ course: "dynamic", label: LABEL.dynamic, minutes: p.dynamic[1], items: [
      { name: "Gather", cue: "Stand still, look up, name who you're training to become today.", seconds: GATHER },
      ...picks.dynamic.map((n) => ({ name: n, cue: (find("dynamic", n) || {}).cue || "", seconds: Math.floor(dynSec / picks.dynamic.length) })),
    ] });
    sections.push({ course: "aerobic", label: LABEL.aerobic, minutes: p.aerobic[1], items: picks.aerobic.map((n) => ({ name: n, cue: (find("aerobic", n) || {}).cue || "", seconds: Math.floor((p.aerobic[1] * 60) / picks.aerobic.length) })) });
    // Strength: a circuit of the picks, 3 rounds, equal slot per station.
    const slot = Math.floor((p.strength[1] * 60) / (ROUNDS * picks.strength.length));
    sections.push({ course: "strength", label: LABEL.strength, minutes: p.strength[1], rounds: ROUNDS, slot, items: picks.strength.map((n) => {
      const it = find("strength", n) || { v: {} };
      const work = Math.max(15, slot - TRANSITION);
      return { name: n, version: (it.v && it.v[level]) || n, cue: it.cue || "", timed: !!it.timed, reps: it.timed ? `${work}s` : `${range[0]}–${range[1]}`, work, seconds: slot };
    }) });
    sections.push({ course: "static", label: LABEL.static, minutes: p.static[1], items: [
      ...picks.static.map((n) => ({ name: n, cue: (find("static", n) || {}).cue || "", seconds: Math.floor((p.static[1] * 60) / picks.static.length) })),
    ] });
    const total = sections.reduce((s, x) => s + x.minutes, 0);
    return { minutes, total, level, day, sections };
  }

  // Rest after each exercise in the circuit, in seconds: [between moves, between rounds]. Editable in the back office.
  const REST = { Beginner: [45, 90], Intermediate: [30, 75], Advanced: [20, 60] };
  const REP_SECS = 40; // rough time to do one set of reps, only for the time estimate

  // The guided workout, one move at a time (founder 2026-11-28):
  //  - rep moves aren't timed: they show until the person presses Done;
  //  - timed moves (stretches, aerobic, holds) wait for Start, then count down;
  //  - after each exercise in the circuit comes a rest, then the next move appears.
  function flow(workout, level) {
    const rest = REST[level || workout.level] || REST.Beginner, out = [];
    for (const s of workout.sections) {
      if (s.course === "strength") {
        for (let r = 1; r <= s.rounds; r++) s.items.forEach((it, i) => {
          const lastMove = i === s.items.length - 1, lastRound = r === s.rounds;
          out.push({ kind: it.timed ? "timed" : "reps", name: it.version || it.name, base: it.name, cue: it.cue || "", course: "strength",
            group: `${LABEL.strength} · Round ${r} of ${s.rounds}`, secs: it.timed ? it.work : 0, reps: it.timed ? "" : it.reps,
            ex: { name: it.name, version: it.version || it.name, round: r, timed: !!it.timed, work: it.work },
            rest: lastMove && lastRound ? 0 : lastMove ? rest[1] : rest[0] });
        });
      } else for (const it of s.items) if (it.seconds > 0) out.push({ kind: "timed", name: it.name, cue: it.cue || "", course: it.name === "Gather" ? "gather" : s.course, group: it.name === "Gather" ? "Opening" : s.label, secs: it.seconds, rest: 0 });
    }
    return out;
  }
  // About how long a flow takes, in seconds (rep sets counted at about 40 seconds each).
  const estimate = (items) => items.reduce((s, x) => s + (x.kind === "reps" ? REP_SECS : x.secs) + x.rest, 0);

  // A saved workout back into a workout for the guided flow (stretches by their saved time; exercises as a 3-round circuit).
  function savedToWorkout(w) {
    const ex = w.exercises || [], by = (c) => ex.filter((x) => (x.course || "").toLowerCase() === c || (c === "strength" && /^(Circuit|Strength|Superset|Activation)$/.test(x.block || "")));
    const secs = (x) => { const m = String(x.reps || "").match(/^(\d+):(\d{2})$/); return Number(x.seconds) || (m ? +m[1] * 60 + +m[2] : 60); };
    const sections = [];
    for (const c of ["dynamic", "aerobic"]) { const items = by(c).map((x) => ({ name: x.version || x.name, seconds: secs(x) })); if (items.length) sections.push({ course: c, label: LABEL[c], items }); }
    const str = by("strength");
    if (str.length) {
      const slot = Math.max(30, Math.round(Number(str[0].seconds) || 60));
      sections.push({ course: "strength", label: LABEL.strength, rounds: ROUNDS, slot, items: str.map((x) => {
        const timed = /^\d+\s*s$/.test(String(x.reps || "")), work = timed ? parseInt(x.reps, 10) : Math.max(15, slot - TRANSITION);
        return { name: x.name, version: x.version || x.name, timed, reps: x.reps, work, seconds: slot };
      }) });
    }
    const st = by("static").map((x) => ({ name: x.version || x.name, seconds: secs(x) }));
    if (st.length) sections.push({ course: "static", label: LABEL.static, items: st });
    return { sections };
  }

  // "Pick for me": random each time, within sensible rules.
  // - Stretches spread across the body (upper, spine, lower) before doubling up on an area.
  // - Two-sided moves (left/right, forward/reverse) come as a pair.
  // - If the person chose equipment, at least one exercise uses it.
  // - Exercises mix reps and timed holds when both are on the menu.
  const PAIRS = [["Pilates leg raise — left", "Pilates leg raise — right"], ["Bear crawl — forward", "Bear crawl — reverse"]];
  function shuffle(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function spread(list, n, rng) {
    const groups = {};
    for (const it of shuffle(list, rng)) (groups[it.area || "other"] = groups[it.area || "other"] || []).push(it);
    const order = shuffle(Object.keys(groups), rng), out = [];
    while (out.length < n && order.some((k) => groups[k].length)) for (const k of order) if (groups[k].length && out.length < n) out.push(groups[k].shift());
    return out.map((x) => x.name);
  }
  function usesGear(it, level, eq, lib) {
    const gear = eq.filter((k) => k !== "bw");
    if (!gear.length) return false;
    const need = Array.isArray(it.need) ? it.need : (it.need && it.need[level]) || [];
    if (!it.noGear && !it.easier && need.some((k) => gear.includes(k))) return true;
    return ((lib || {})[it.name] || []).some((r) => gear.includes(r[0]));
  }
  function pickStrength(list, n, opts) {
    const { level, eq, lib, rng } = opts;
    const names = new Set(list.map((x) => x.name)), byName = Object.fromEntries(list.map((x) => [x.name, x]));
    const units = [], used = new Set();
    for (const it of shuffle(list, rng)) {
      if (used.has(it.name)) continue;
      const pair = PAIRS.find((p) => p.includes(it.name) && p.every((x) => names.has(x)));
      const u = pair ? pair.map((x) => byName[x]) : [it];
      u.forEach((x) => used.add(x.name)); units.push(u);
    }
    // One unit that uses the person's equipment goes first, when there is one.
    const g = units.findIndex((u) => u.some((x) => usesGear(x, level, eq || [], lib)));
    if (g > 0) units.unshift(units.splice(g, 1)[0]);
    const out = [];
    for (const u of units) if (out.length + u.length <= n) out.push(...u);
    // Mix reps and timed moves: if every pick is timed (or every one is reps) and the other kind exists, swap one in.
    const kinds = new Set(out.map((x) => !!x.timed));
    if (out.length > 1 && kinds.size === 1) {
      const want = !out[0].timed, swapIn = list.find((x) => !!x.timed === want && !out.includes(x) && !PAIRS.some((p) => p.includes(x.name)));
      const swapOut = [...out].reverse().find((x) => !PAIRS.some((p) => p.includes(x.name)) && !(out.indexOf(x) === 0 && g >= 0));
      if (swapIn && swapOut) out[out.indexOf(swapOut)] = swapIn;
    }
    return out.map((x) => x.name);
  }
  function smartPicks(o) {
    const rng = o.rng || Math.random, out = {};
    for (const c of COURSES) {
      const list = c === "strength" ? (o.menus.strength[String(o.day)] || []) : (o.menus[c] || []), n = need(o.minutes, c);
      out[c] = c === "strength" ? pickStrength(list, n, { level: o.level, eq: o.eq || [], lib: o.lib, rng })
        : c === "aerobic" ? shuffle(list, rng).slice(0, n).map((x) => x.name) : spread(list, n, rng);
    }
    return out;
  }

  // Settings from the back office replace the built-in plans and ranges (same objects, so every caller sees them).
  function configure(cfg) {
    cfg = cfg || {};
    if (cfg.plans) { for (const k of Object.keys(PLANS)) delete PLANS[k]; for (const [k, v] of Object.entries(cfg.plans)) PLANS[k] = v; }
    if (cfg.ranges) Object.assign(RANGES, cfg.ranges);
    if (cfg.rest) Object.assign(REST, cfg.rest);
  }
  // Time plans: each time's minutes add up exactly, whole numbers, at least one pick and one minute per course.
  function checkPlans(plans) {
    const out = [];
    for (const [t, p] of Object.entries(plans || {})) {
      let sum = 0;
      for (const c of COURSES) {
        const x = p[c];
        if (!Array.isArray(x) || !Number.isInteger(x[0]) || !Number.isInteger(x[1]) || x[0] < 1 || x[1] < 1) { out.push(`${t} min: ${LABEL[c]} needs at least 1 pick and 1 minute`); continue; }
        if (x[0] > 12) out.push(`${t} min: ${LABEL[c]} can't ask for more than 12 picks`);
        sum += x[1];
      }
      if (sum !== +t) out.push(`${t} min: the four parts add up to ${sum} minutes, not ${t}`);
    }
    return out;
  }
  // Rest settings: each level has [between moves, between rounds], whole seconds from 0 to 300.
  function checkRest(rest) {
    const out = [];
    if (!rest || typeof rest !== "object") return ["Rest times are missing"];
    for (const lv of ORDER) {
      const r = rest[lv];
      if (!Array.isArray(r) || r.length !== 2 || !r.every((x) => Number.isInteger(x) && x >= 0 && x <= 300)) out.push(`${lv}: rest times must be whole seconds from 0 to 300`);
    }
    return out;
  }
  function checkRanges(ranges) {
    const out = [];
    for (const lv of ORDER) {
      const r = (ranges || {})[lv];
      if (!Array.isArray(r) || !Number.isInteger(r[0]) || !Number.isInteger(r[1]) || r[0] < 1 || r[1] > 100 || r[0] >= r[1]) out.push(`${lv}: the low number must be smaller than the high number (1 to 100)`);
    }
    return out;
  }
  // Menus: every level, day and time must still build with no equipment, and names must be filled in and unique.
  function checkMenus(menus, plans) {
    const out = [], seen = new Set(), P = plans || PLANS;
    const lists = [["dynamic", menus.dynamic], ["aerobic", menus.aerobic], ["static", menus.static], ...Object.entries(menus.strength || {}).map(([d, l]) => ["Day " + d, l])];
    for (const [where, list] of lists) {
      const names = new Set();
      for (const it of list || []) {
        if (!it || !String(it.name || "").trim()) { out.push(`${where}: a move has no name`); continue; }
        if (names.has(it.name)) out.push(`${where}: "${it.name}" is listed twice`);
        names.add(it.name);
        if (where.startsWith("Day")) for (const lv of ORDER) if (!it.v || !String(it.v[lv] || "").trim()) out.push(`${where}: "${it.name}" has no ${lv} version`);
      }
    }
    for (let d = 1; d <= 7; d++) for (const lv of ORDER) {
      const fm = menusFor(menus, d, lv, []);
      for (const c of COURSES) {
        const have = (c === "strength" ? fm.strength[String(d)] : fm[c]).length;
        const most = Math.max(...Object.values(P).map((p) => p[c][0]));
        const key = `${c}|${c === "strength" ? d : ""}`;
        if (have < most && !seen.has(key + lv)) { seen.add(key + lv); out.push(`${c === "strength" ? `Day ${d} exercises` : LABEL[c]}: only ${have} for ${lv} with no equipment, but a workout can ask for ${most}`); }
      }
    }
    return out;
  }

  const api = { savedToWorkout, smartPicks, PAIRS, configure, checkPlans, checkRanges, checkMenus, ORDER, needOf, resolve, menusFor, PLANS, RANGES, COURSES, LABEL, ROUNDS, plan, need, defaultPicks, complete, build, flow, estimate, REST, checkRest };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NFFBBuilder = api;
})(typeof window !== "undefined" ? window : globalThis);
