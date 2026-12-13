/* NFFB progress rules — shared by the app and the tests. No DOM, no network. */
(function (root) {
  "use strict";
  const RANGES = { Beginner: [8, 12], Intermediate: [12, 20], Advanced: [15, 30] };
  const WEIGHTED = new Set(["band", "db", "gym", "ankle"]);
  const SETS = 3;

  // Lower body rotator ladders (approved 2026-11-26). Each row: Beginner -> Intermediate -> Advanced.
  const LADDERS = [
    ["Lateral lunge", "Assisted Cossack squat", "Cossack squat"],
    ["90/90 sit, hands behind you", "90/90 hip switch, no hands", "90/90 switch with rear-leg lift-off"],
    ["Shin box sit", "Shin box switch", "Shin box get-up"],
    ["Clamshell", "Banded clamshell", "Side-plank clamshell"],
    ["Fire hydrant", "Banded fire hydrant", "Quadruped hip circles"],
    ["Hip circle holding a wall", "Hip circle, light fingertip support", "Hip circle, no support"],
    ["Supported hip airplane", "Hip airplane, hands free", "Full hip airplane, slow open and close"],
    ["Side-lying inner-thigh lift", "Copenhagen plank, knee on bench", "Copenhagen plank, foot on bench, with leg lift"],
    ["Side-lying leg lift", "Banded side-lying leg lift", "Side plank with top-leg lift (star plank)"],
    ["Side steps, no band", "Banded side walk (band at the knees)", "Banded side walk in a low squat (band at the ankles)"],
    ["Lying figure-4 stretch", "Pigeon stretch", "Active pigeon (lift the back knee)"],
    ["Seated ankle circles", "Standing ankle circles + tibialis raise", "Single-leg balance with ankle circles, eyes closed"],
    ["Lateral step and hold", "Skater step", "Skater hops"],
  ];
  // Program names that sit on a ladder rung (program name -> [row, rung]).
  const ON_LADDER = {
    "lateral lunge": [0, 0], "cossack squat": [0, 2],
    "90/90 hip switch": [1, 1], "clamshell": [3, 0], "fire hydrant": [4, 0],
    "hip airplane": [6, 1], "copenhagen side plank": [7, 1],
    "lateral band walk": [9, 1], "tibialis raise": [11, 1], "skater hops": [12, 2],
  };

  const norm = (s) => String(s || "").trim().toLowerCase();
  const range = (level) => RANGES[level] || RANGES.Beginner;
  const isTimed = (reps) => /\d+\s*s\b|\bmin\b/.test(String(reps || ""));
  const isWeighted = (key) => WEIGHTED.has(key);
  const seconds = (reps) => { const m = String(reps || "").match(/(\d+)\s*s\b/); return m ? +m[1] : 0; };

  function ladderNext(name) {
    const hit = ON_LADDER[norm(name)];
    if (!hit) return null;
    const row = LADDERS[hit[0]];
    return hit[1] < row.length - 1 ? row[hit[1] + 1] : null;
  }

  // Numbers a person typed for one exercise last time -> clean array of numbers.
  function clean(sets) {
    return (Array.isArray(sets) ? sets : []).map((s) => Number(s && typeof s === "object" ? s.reps : s)).filter((n) => Number.isFinite(n) && n >= 0);
  }

  // Target for each of the 3 sets next session.
  function targets({ level, reps, lastSets }) {
    const last = clean(lastSets);
    if (isTimed(reps)) {
      const base = seconds(reps) || 30;
      return Array.from({ length: SETS }, (_, i) => (last[i] ? last[i] + 5 : base));
    }
    const [lo, hi] = range(level);
    return Array.from({ length: SETS }, (_, i) => {
      const prev = last[i];
      if (!Number.isFinite(prev) || prev < lo) return lo;
      return Math.min(hi, prev + 1);
    });
  }

  // Step-up advice once every set reached the top of the level's range.
  function stepUp({ level, reps, lastSets, equipmentKey, name }) {
    if (isTimed(reps)) return null;
    const last = clean(lastSets);
    const [lo, hi] = range(level);
    if (last.length < SETS || !last.slice(0, SETS).every((n) => n >= hi)) return null;
    if (isWeighted(equipmentKey)) {
      return { kind: "weight", text: `All ${SETS} sets reached ${hi}. Next time add a little weight, still low to moderate, and start again at ${lo} reps.` };
    }
    const next = ladderNext(name);
    if (next) return { kind: "rung", next, text: `All ${SETS} sets reached ${hi}. Move up to ${next} and start again at ${lo} reps.` };
    return { kind: "harder", text: `All ${SETS} sets reached ${hi}. Move up to a harder version (the next level's version, or slow the lowering to 3 seconds) and start again at ${lo} reps.` };
  }

  // Exercises worth logging (not the shared opening/close).
  const LOGGED = new Set(["Strength", "Superset", "Circuit", "Activation"]);
  const loggable = (ex) => !!ex && LOGGED.has(ex.block);

  // Rep ranges from the back office replace the built-in ones.
  const configure = (ranges) => { if (ranges) Object.assign(RANGES, ranges); };
  const api = { configure, RANGES, LADDERS, SETS, range, isTimed, isWeighted, seconds, ladderNext, targets, stepUp, loggable };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NFFBProgress = api;
})(typeof window !== "undefined" ? window : globalThis);
