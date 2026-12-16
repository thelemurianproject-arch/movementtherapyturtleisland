/* Train the breath (founder request 2026-12-09).
   A list of breathing exercises. Tapping one opens a full-screen glowing orb that grows on the in-breath, stays full on a
   hold, and shrinks on the out-breath, timed to that exercise. Pause, resume and end at any time.
   The orb's size is driven by CSS transitions whose length equals each phase, so it moves smoothly at any frame rate;
   the clock is checked against real time so the count stays right even if the phone is slow. */
(function () {
  "use strict";
  var IN = "in", HOLD = "hold", OUT = "out", REST = "rest";
  // phase: [kind, seconds, words shown, orb size at the end of the phase (0.42 small … 1 full)]
  var EX = [
    { id: "belly", name: "Belly breathing", level: "Start here", for: "Settling in",
      about: "Slow, easy breaths low into the belly. A good first practice and a good way to begin any session.",
      steps: ["Sit or lie down. One hand on your chest, one on your belly.", "Breathe in through your nose so the belly hand rises more than the chest hand.", "Breathe out slowly and let the belly fall."],
      phases: [[IN, 4, "Breathe in, belly rises", 1], [OUT, 4, "Breathe out, belly falls", 0.42]], mins: [2, 3, 5], def: 3 },
    { id: "box", name: "Box breathing", level: "Easy", for: "Calm focus",
      about: "Four equal sides: in, hold, out, hold. Steady and simple to follow.",
      steps: ["Breathe in for 4.", "Hold, full, for 4.", "Breathe out for 4.", "Hold, empty, for 4."],
      phases: [[IN, 4, "Breathe in", 1], [HOLD, 4, "Hold", 1], [OUT, 4, "Breathe out", 0.42], [REST, 4, "Hold", 0.42]], mins: [2, 4, 6], def: 4 },
    { id: "long-exhale", name: "Long exhale", level: "Easy", for: "Winding down",
      about: "Breathing out longer than you breathe in. Many people use it to slow down after training or before sleep.",
      steps: ["Breathe in through your nose for 4.", "Breathe out slowly, through the nose or soft lips, for 6."],
      phases: [[IN, 4, "Breathe in", 1], [OUT, 6, "Breathe out slowly", 0.42]], mins: [3, 5, 10], def: 5 },
    { id: "coherent", name: "Even breathing", level: "Easy", for: "Steady and balanced",
      about: "Long, even breaths: about five and a half in, five and a half out. Smooth, with no pauses.",
      steps: ["Breathe in gently for about 5½.", "Breathe out gently for about 5½.", "Keep it smooth and quiet, no straining."],
      phases: [[IN, 5.5, "Breathe in", 1], [OUT, 5.5, "Breathe out", 0.42]], mins: [3, 5, 10], def: 5 },
    { id: "sigh", name: "Double inhale, long exhale", level: "Easy", for: "Letting go of tension",
      about: "Two breaths in through the nose, the second a short top-up, then one long breath out through the mouth.",
      steps: ["Breathe in through your nose.", "Take a short second sip of air on top.", "Let it all out slowly through your mouth."],
      phases: [[IN, 2, "Breathe in", 0.86], [IN, 1, "Sip in a little more", 1], [OUT, 6, "Long breath out", 0.42]], mins: [1, 2, 3], def: 2 },
    { id: "478", name: "4-7-8 breathing", level: "Practice first", for: "Before sleep",
      about: "In for 4, hold for 7, out for 8. Start with 4 rounds. The long hold can feel like a lot at first.",
      steps: ["Breathe in quietly through your nose for 4.", "Hold for 7.", "Breathe out through your mouth for 8, with a soft whoosh."],
      phases: [[IN, 4, "Breathe in", 1], [HOLD, 7, "Hold", 1], [OUT, 8, "Breathe out, whoosh", 0.42]], rounds: [4, 8], def: 4,
      caution: "If the hold feels hard, make every count shorter and keep the same rhythm." },
    { id: "nostril", name: "Alternate nostril breathing", level: "Easy", for: "Centering",
      about: "Breathing through one nostril at a time, switching sides each breath.",
      steps: ["Use your right thumb to close the right nostril, and your ring finger to close the left.", "Breathe in on one side, close it, breathe out the other side.", "Then breathe in on that same side, and switch."],
      phases: [[IN, 4, "In through the left", 1], [OUT, 4, "Out through the right", 0.42], [IN, 4, "In through the right", 1], [OUT, 4, "Out through the left", 0.42]], mins: [3, 5], def: 3 }
  ];
  var SAFETY = "Breathe through your nose when you can. If you feel dizzy, tingly or short of breath, stop and breathe normally. Never practice breath holds in or near water, or while driving. If you are pregnant or have a heart, lung or blood-pressure condition, keep breaths gentle and skip the holds.";

  var e = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); };
  var fmt = function (s) { return s === 5.5 ? "5½" : String(s); };
  var word = { in: "In", hold: "Hold", out: "Out", rest: "Hold" };
  function pattern(x) {
    var seen = [], out = [];
    x.phases.forEach(function (p, i) {
      if (x.id === "sigh" && i === 1) { out[0] = "In 2 + 1"; return; }
      if (x.id === "nostril" && i > 1) return;
      out.push(word[p[0]] + " " + fmt(p[1]));
    });
    return out;
  }
  function cycleSecs(x) { return x.phases.reduce(function (n, p) { return n + p[1]; }, 0); }

  function render(v) {
    v.innerHTML = '<h1>Train the breath</h1><p class="lead">Pick a breathing practice. A glowing orb will grow as you breathe in, rest full on a hold, and shrink as you breathe out. Follow it.</p>' +
      '<ul class="brlist">' + EX.map(function (x) {
        return '<li><button type="button" class="card brcard" data-breath="' + x.id + '">' +
          '<span class="brorb" aria-hidden="true"></span><span class="brtxt"><span class="brk">' + e(x.for) + " · " + e(x.level) + '</span><b>' + e(x.name) + "</b>" +
          '<span class="brpat">' + pattern(x).map(function (p) { return "<span>" + e(p) + "</span>"; }).join("") + "</span>" +
          '<span class="brabout">' + e(x.about) + "</span></span></button></li>";
      }).join("") + "</ul>" +
      '<p class="note">' + e(SAFETY) + "</p>";
  }

  // ---------- the orb session ----------
  var S = null;   // { x, total, endAt, i, phaseEnd, paused, left, timer, round, rounds }
  var lock = null;
  function wake(on) {
    try {
      if (on && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { lock = l; }).catch(function () {});
      else if (!on && lock) { lock.release(); lock = null; }
    } catch (err) {}
  }
  function el(id) { return document.getElementById(id); }

  function open(id) {
    var x = EX.filter(function (k) { return k.id === id; })[0]; if (!x) return;
    var ov = el("brov");
    if (!ov) { ov = document.createElement("div"); ov.id = "brov"; document.body.appendChild(ov); }
    ov.className = "brov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "brname");
    var opts = x.rounds ? x.rounds.map(function (n) { return [n, n + " rounds"]; }) : x.mins.map(function (n) { return [n, n + " min"]; });
    ov.innerHTML = '<div class="brtop"><div><b id="brname">' + e(x.name) + '</b><span id="brinfo">' + pattern(x).map(e).join(" · ") + '</span></div><div class="brtopbtns">' + (vibe.can ? '<button type="button" class="brx brsnd" id="brvibe" aria-pressed="' + (vibe.on ? "true" : "false") + '" aria-label="Vibration">' + vibeIcon() + "</button>" : "") + '<button type="button" class="brx brsnd" id="brsnd" aria-pressed="' + (snd.on ? "true" : "false") + '" aria-label="Sound">' + sndIcon() + '</button><button type="button" class="brx" id="brend" aria-label="Close">✕</button></div></div>' +
      '<div class="brstage"><div class="brbeat" id="brbeat"><div class="brhalo" id="brhalo"></div><div class="brglow" id="brglow"><div class="brcore"></div></div></div><div class="brsay" id="brsay" aria-live="polite">Get comfortable</div><div class="brcount" id="brcount" aria-hidden="true"></div></div>' +
      '<div class="brbottom" id="brbottom">' +
        '<div class="brsteps"><ol>' + x.steps.map(function (s) { return "<li>" + e(s) + "</li>"; }).join("") + "</ol>" + (x.caution ? '<p class="brcaution">' + e(x.caution) + "</p>" : "") + "</div>" +
        '<div class="brlen" role="group" aria-label="How long">' + opts.map(function (o) { return '<button type="button" class="chip' + (o[0] === x.def ? " on" : "") + '" data-len="' + o[0] + '" aria-pressed="' + (o[0] === x.def) + '">' + e(o[1]) + "</button>"; }).join("") + "</div>" +
        '<button type="button" class="go brgo" id="brgo">Start</button></div>';
    S = { x: x, len: x.def, running: false, paused: false };
    try { snd.on = localStorage.getItem("nffb-breath-sound") !== "off"; } catch (err) {}
    try { vibe.on = localStorage.getItem("nffb-breath-vibe") !== "off"; } catch (err) {}
    if (snd.ctx && snd.out) snd.out.gain.value = snd.on ? VOL : 0;
    var vb = el("brvibe"); if (vb) { vb.setAttribute("aria-pressed", vibe.on ? "true" : "false"); vb.innerHTML = vibeIcon(); }
    var sb = el("brsnd"); if (sb) { sb.setAttribute("aria-pressed", snd.on ? "true" : "false"); sb.innerHTML = sndIcon(); }
    document.body.classList.add("brlock");
    setSize(0.42, 0);
    ov.hidden = false;
    var g = el("brgo"); if (g) g.focus();
  }

  // The orb's glow follows its size: brighter and wider as it fills, dimmer as it empties.
  function glowAt(scale) {
    var t = Math.max(0, Math.min(1, (scale - 0.42) / 0.58));
    return { halo: (0.08 + 0.92 * t).toFixed(2), filter: "brightness(" + (0.55 + 0.6 * t).toFixed(2) + ") saturate(" + (0.8 + 0.45 * t).toFixed(2) + ")", opacity: (0.6 + 0.4 * t).toFixed(2) };
  }
  function setSize(scale, secs) {
    var g = el("brglow"), h = el("brhalo"); if (!g) return;
    var ease = secs ? secs + "s cubic-bezier(.45,0,.55,1)" : "";
    g.style.transition = secs ? ["transform", "filter", "opacity"].map(function (p) { return p + " " + ease; }).join(", ") : "none";
    if (h) h.style.transition = secs ? "opacity " + ease + ", transform " + ease : "none";
    var gl = glowAt(scale);
    g.style.transform = "scale(" + scale + ")"; g.style.filter = gl.filter; g.style.opacity = gl.opacity;
    if (h) { h.style.opacity = gl.halo; h.style.transform = "scale(" + scale + ")"; }   // the halo around the orb: bright and wide when full, nearly gone when empty
  }
  function freeze() {
    var g = el("brglow"), h = el("brhalo"); if (!g) return;
    var cs = getComputedStyle(g), m = cs.transform, k = 0.42;
    if (m && m !== "none") { var v = m.match(/matrix\(([^,]+)/); if (v) k = parseFloat(v[1]); }
    var fl = cs.filter, op = cs.opacity, ho = h ? getComputedStyle(h).opacity : null;
    g.style.transition = "none"; g.style.transform = "scale(" + k + ")"; g.style.filter = fl; g.style.opacity = op;
    if (h) { h.style.transition = "none"; h.style.opacity = ho; h.style.transform = "scale(" + k + ")"; }
    beat(false);
  }
  // A soft pulse in the last second of a breath, so the change doesn't come as a surprise.
  function beat(on) { var b = el("brbeat"); if (!b) return; if (!on) { b.classList.remove("beat"); return; } if (!b.classList.contains("beat")) { b.classList.remove("beat"); void b.offsetWidth; b.classList.add("beat"); } }

  /* ---------- vibration before each change (Android phones; iPhones don't let websites vibrate) ----------
     It plays in the last moment of a breath and tells, by its rhythm, what comes next:
     breathing in: quickening taps · breathing out: slow, long, fading waves · hold: one still touch. */
  var vibe = { can: typeof navigator !== "undefined" && "vibrate" in navigator, on: (function () { try { return localStorage.getItem("nffb-breath-vibe") !== "off"; } catch (e) { return true; } })() };
  var RHYTHM = { in: [22, 110, 28, 80, 40], out: [70, 170, 55, 210, 35], hold: [30], rest: [30] };
  function upcoming() {
    if (!S) return null;
    var x = S.x, i = S.i + 1;
    if (i >= x.phases.length) { if (S.round >= S.rounds) return null; i = 0; }
    var k = x.phases[i][0];
    return k === x.phases[S.i][0] ? null : k;   // the second sip in carries on the same breath: no cue
  }
  // the cue is set for the exact moment, 1.2 s before the change
  function cueAt(ms) { clearTimeout(S.cueT); if (ms < 0) ms = 0; S.cueT = setTimeout(function () { if (S && S.running && !S.paused && !S.buzzed) { S.buzzed = true; buzzFor(upcoming()); } }, ms); }
  function buzzFor(kind) { if (!kind || !vibe.can || !vibe.on) return; try { navigator.vibrate(RHYTHM[kind]); } catch (err) {} }
  function vibeIcon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="4" width="8" height="16" rx="2"/>' + (vibe.on ? '<path d="M4.5 9v6M19.5 9v6M2 10.5v3M22 10.5v3"/>' : '<path d="M4 4l16 16"/>') + "</svg>";
  }
  function setVibe(on) {
    vibe.on = on; try { localStorage.setItem("nffb-breath-vibe", on ? "on" : "off"); } catch (e) {}
    var b = el("brvibe"); if (b) { b.setAttribute("aria-pressed", on ? "true" : "false"); b.innerHTML = vibeIcon(); }
    if (on) try { navigator.vibrate(30); } catch (err) {}
    else try { navigator.vibrate(0); } catch (err) {}
  }

  /* ---------- sound: a singing-bowl gong at each change, soft ocean waves underneath ----------
     Made in the browser with Web Audio (no sound files to download). On/off is remembered on this phone.
     Starts only after Start is tapped, as phones require. iPhones in silent mode keep it quiet. */
  var VOL = 1.7;   // overall loudness (the gong peaks around half of full scale on a phone)
  var snd = { on: (function () { try { return localStorage.getItem("nffb-breath-sound") !== "off"; } catch (e) { return true; } })(), ctx: null, out: null, sea: null };
  function sndIcon() {
    return snd.on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg>';
  }
  function actx() {
    if (!snd.ctx) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { snd.ctx = new C(); } catch (err) { return null; }
      snd.out = snd.ctx.createGain(); snd.out.gain.value = snd.on ? VOL : 0; snd.out.connect(snd.ctx.destination);
    }
    if (snd.ctx.state === "suspended") snd.ctx.resume();
    return snd.ctx;
  }
  function gong(soft) {
    var c = actx(); if (!c || !snd.on) return;
    var t = c.currentTime + 0.01, f = 174.6, vol = soft ? 0.5 : 1;
    // a struck bowl: a few out-of-tune partials, each with a twin a hair apart so it shimmers as it fades
    [[1, 0.5, 7], [2.71, 0.22, 5.5], [5.18, 0.09, 3.5], [8.47, 0.04, 2.2]].forEach(function (p) {
      [0, 1.3].forEach(function (d) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = "sine"; o.frequency.value = f * p[0] + d * p[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p[1] * 0.16 * vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
        o.connect(g); g.connect(snd.out); o.start(t); o.stop(t + p[2] + 0.1);
      });
    });
  }
  function seaOn() {
    var c = actx(); if (!c || snd.sea) return;
    var len = c.sampleRate * 6, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }   // brown noise: deep, soft hiss
    var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 650; lp.Q.value = 0.4;
    var swell = c.createGain(); swell.gain.value = 0.13;
    var lfo = c.createOscillator(); lfo.frequency.value = 0.105;   // a wave about every 9½ seconds
    var lfoVol = c.createGain(); lfoVol.gain.value = 0.08; lfo.connect(lfoVol); lfoVol.connect(swell.gain);
    var lfoTone = c.createGain(); lfoTone.gain.value = 380; lfo.connect(lfoTone); lfoTone.connect(lp.frequency);
    var fade = c.createGain(); fade.gain.setValueAtTime(0.0001, c.currentTime); fade.gain.exponentialRampToValueAtTime(1, c.currentTime + 2.5);
    src.connect(lp); lp.connect(swell); swell.connect(fade); fade.connect(snd.out);
    src.start(); lfo.start();
    snd.sea = { src: src, lfo: lfo, fade: fade };
  }
  function seaOff(now) {
    var s = snd.sea; if (!s || !snd.ctx) return; snd.sea = null;
    var t = snd.ctx.currentTime, end = now ? 0.05 : 1.8;
    try { s.fade.gain.cancelScheduledValues(t); s.fade.gain.setValueAtTime(Math.max(0.0001, s.fade.gain.value), t); s.fade.gain.exponentialRampToValueAtTime(0.0001, t + end); s.src.stop(t + end + 0.05); s.lfo.stop(t + end + 0.05); } catch (err) {}
  }
  function setSound(on) {
    snd.on = on; try { localStorage.setItem("nffb-breath-sound", on ? "on" : "off"); } catch (e) {}
    var b = el("brsnd"); if (b) { b.setAttribute("aria-pressed", on ? "true" : "false"); b.innerHTML = sndIcon(); }
    if (snd.ctx && snd.out) { var t = snd.ctx.currentTime; snd.out.gain.cancelScheduledValues(t); snd.out.gain.setTargetAtTime(on ? VOL : 0, t, 0.15); }
    if (on && S && S.running && !S.paused) seaOn();
  }

  function start() {
    var x = S.x;
    S.rounds = x.rounds ? S.len : Math.max(1, Math.round(S.len * 60 / cycleSecs(x)));
    S.round = 1; S.i = -1; S.running = true; S.paused = false;
    var b = el("brbottom");
    b.innerHTML = '<div class="brprog" id="brprog"></div><div class="btns brctl"><button type="button" class="go" id="brpause">Pause</button><button type="button" class="ghost" id="brstop">End</button></div>';
    wake(true);
    if (snd.on) { actx(); seaOn(); }
    // a short lead-in so they can settle before the first breath
    say("Get ready", ""); setSize(0.42, 0);
    var t0 = 3;
    el("brcount").textContent = t0;
    S.lead = setInterval(function () {
      if (S.paused) return;
      t0--;
      if (t0 < 0) { clearInterval(S.lead); S.lead = null; next(); return; }
      el("brcount").textContent = t0;   // 3, 2, 1, 0 over the same 3 seconds — the 0 is the moment before the first breath
    }, 750);
    prog();
  }
  // Every count runs down to 0: a 4-count breath shows 4, 3, 2, 1, 0, each for an equal share of the breath,
  // so the 0 is the moment to get ready to switch.
  function countFor(left) {
    var n = Math.max(1, Math.round(S.phaseLen / 1000)), step = S.phaseLen / (n + 1);
    return Math.max(0, Math.min(n, Math.ceil(left / step) - 1));
  }
  function say(t, n) { var s = el("brsay"); if (s && s.textContent !== t) s.textContent = t; var c = el("brcount"); if (c) c.textContent = n; }
  function prog() {
    var p = el("brprog"); if (!p || !S) return;
    p.textContent = "Round " + Math.min(S.round, S.rounds) + " of " + S.rounds;
  }
  function next() {
    var x = S.x;
    S.i++;
    if (S.i >= x.phases.length) { S.i = 0; S.round++; prog(); if (S.round > S.rounds) { finish(); return; } }
    var ph = x.phases[S.i], prev = S.kind; S.kind = ph[0];
    S.phaseLen = ph[1] * 1000; S.phaseEnd = performance.now() + S.phaseLen;
    beat(false);
    gong(prev === ph[0]);   // a softer strike when the breath carries on the same way (the second sip in)
    setSize(ph[3], ph[1]);
    say(ph[2], countFor(S.phaseLen));
    S.buzzed = false; cueAt(S.phaseLen - 1200);
    tick();
  }
  function tick() {
    clearTimeout(S.timer);
    if (S.paused || !S.running) return;
    var left = S.phaseEnd - performance.now();
    if (left <= 0) { next(); return; }
    var c = el("brcount"); if (c) c.textContent = countFor(left);
    if (left <= 1100 && S.phaseLen >= 2000) beat(true);
    S.timer = setTimeout(tick, Math.min(250, left));
  }
  function pause() {
    if (!S || !S.running) return;
    var b = el("brpause");
    if (!S.paused) {
      S.paused = true; clearTimeout(S.timer);
      S.left = S.phaseEnd ? S.phaseEnd - performance.now() : 0;
      clearTimeout(S.cueT); try { if (vibe.can) navigator.vibrate(0); } catch (err) {}
      freeze(); say("Paused", ""); if (b) b.textContent = "Resume"; wake(false); seaOff();
    } else {
      S.paused = false; if (b) b.textContent = "Pause"; wake(true); if (snd.on) seaOn();
      if (S.lead) { say("Get ready", ""); return; }
      var ph = S.x.phases[S.i];
      S.phaseEnd = performance.now() + S.left; if (!S.buzzed) cueAt(S.left - 1200);
      setSize(ph[3], Math.max(0.05, S.left / 1000));
      say(ph[2], countFor(S.left)); tick();
    }
  }
  function finish() {
    S.running = false; clearTimeout(S.timer); clearTimeout(S.cueT); wake(false); beat(false); seaOff(); gong(false);
    setSize(0.6, 3);
    say("Well done", "");
    var mins = Math.round(S.rounds * cycleSecs(S.x) / 60);
    el("brbottom").innerHTML = '<p class="brdone">' + e(S.rounds) + " rounds" + (mins ? " · about " + mins + " min" : "") + '. Breathe normally for a moment before you get up.</p><div class="btns brctl"><button type="button" class="go" id="bragain">Again</button><button type="button" class="ghost" id="brstop">Done</button></div>';
    var a = el("bragain"); if (a) a.focus();
  }
  function close() {
    if (S) { clearTimeout(S.timer); clearTimeout(S.cueT); if (S.lead) clearInterval(S.lead); }
    S = null; wake(false); seaOff(true);
    var ov = el("brov"); if (ov) { ov.hidden = true; ov.innerHTML = ""; }
    document.body.classList.remove("brlock");
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("button") : null; if (!t) return;
    if (t.dataset.breath) { open(t.dataset.breath); return; }
    if (!S) return;
    if (t.dataset.len) {
      S.len = Number(t.dataset.len);
      document.querySelectorAll("#brov [data-len]").forEach(function (b) { var on = b === t; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      return;
    }
    if (t.id === "brsnd") { setSound(!snd.on); return; }
    if (t.id === "brvibe") { setVibe(!vibe.on); return; }
    if (t.id === "brgo") { start(); return; }
    if (t.id === "brpause") { pause(); return; }
    if (t.id === "bragain") { var id = S.x.id, len = S.len; open(id); S.len = len; start(); return; }
    if (t.id === "brend" || t.id === "brstop") {
      if (S.running && !S.paused && t.id === "brstop" && t.textContent === "End") { t.textContent = "End now?"; setTimeout(function () { if (t.isConnected && t.textContent === "End now?") t.textContent = "End"; }, 3000); return; }
      close(); return;
    }
  });
  document.addEventListener("keydown", function (ev) {
    if (!S) return;
    if (ev.key === "Escape") close();
    if (ev.key === " " && S.running && ev.target.tagName !== "BUTTON") { ev.preventDefault(); pause(); }
  });
  // Leaving the page or the app pauses the session instead of letting it run unseen.
  document.addEventListener("visibilitychange", function () { if (document.hidden && S && S.running && !S.paused) pause(); });
  window.addEventListener("hashchange", function () { if (S) close(); });

  window.NFFBBreath = { render: render, list: EX, open: open };
})();
