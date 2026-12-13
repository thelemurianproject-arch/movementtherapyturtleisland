/* Community profiles: trainers and vendors edit their own public page (Account), the founder edits all of them (back office › Profiles).
   The database decides who may change what (migration 008): owners can only change their own city, specialties,
   wellness philosophy, intro video and writing language; everything else is the founder's. */
(function () {
  "use strict";
  const A = () => window.NFFBApp;
  const e = (s) => A().e(s);
  const CATS = [["trainers", "Trainer"], ["juicers", "Juicer"], ["farmers", "Farmer"], ["herbalists", "Herbalist"], ["bodyworkers", "Bodyworker"], ["builders", "Sustainable contractor"]];
  const LANGS = [["en", "English"], ["es", "Español"], ["ht", "Kreyòl ayisyen"], ["fr", "Français"], ["he", "עברית"]];
  const role = (c) => (CATS.find((x) => x[0] === c) || [c, c])[1];
  const LIMIT = { place: 80, spec: 60, bio: 600, philosophy: 140, name: 80, program: 120 };
  const PUBLIC = "../#p/";
  const COLS = "id, name, place, category, specialties, bio, philosophy, video, lang, program, pin, hidden, demo, updated_at";

  // Same rule as the public page: a YouTube link (watch, youtu.be, Shorts, embed, live) or the bare 11-character id.
  function ytId(v) {
    v = String(v || "").trim(); if (!v) return null;
    if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/.exec(v);
    return m ? m[1] : null;
  }
  const fixVideo = (v) => { v = String(v || "").trim(); if (/^http:\/\//i.test(v)) v = "https://" + v.slice(7); else if (/^(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(v)) v = "https://" + v; return v; };
  const when = (iso) => { try { return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); } catch (_) { return ""; } };
  const forget = () => { try { sessionStorage.removeItem("fd-live"); } catch (_) {} };   // the Community pages fetch fresh next time

  /* ---------- the shared form: what an owner can change ---------- */
  function ownerFields(p, k) {
    const sp = (p.specialties || []).concat(["", "", "", ""]).slice(0, 4);
    return `<div class="field"><label for="${k}-place">City</label><input id="${k}-place" type="text" maxlength="${LIMIT.place}" value="${e(p.place || "")}" data-cp-f="place"></div>
      <fieldset class="field cp-spec"><legend class="lab">What you specialize in <span class="meta">(up to 4, a few words each)</span></legend>
        ${sp.map((s, i) => `<input type="text" maxlength="${LIMIT.spec}" aria-label="Specialty ${i + 1}" value="${e(s)}" data-cp-f="spec" placeholder="${["e.g. Calm a busy nervous system", "e.g. Build lean strength", "", ""][i]}">`).join("")}</fieldset>
      <div class="field"><label for="${k}-bio">Wellness philosophy <span class="meta">(who you are and why you do this work)</span></label>
        <textarea id="${k}-bio" rows="5" maxlength="${LIMIT.bio}" data-cp-f="bio">${e(p.bio || "")}</textarea><span class="meta cp-count" data-cp-count="bio"></span></div>
      <div class="field"><label for="${k}-phil">One line you live by</label><input id="${k}-phil" type="text" maxlength="${LIMIT.philosophy}" value="${e(p.philosophy || "")}" data-cp-f="philosophy" placeholder="e.g. Know your body first. Strength follows."></div>
      <div class="field"><label for="${k}-video">YouTube intro video link</label><input id="${k}-video" type="text" inputmode="url" autocomplete="off" spellcheck="false" value="${e(p.video || "")}" data-cp-f="video" placeholder="https://youtu.be/…">
        <span class="meta" data-cp-vid></span></div>
      <div class="field"><label for="${k}-lang">Language you're writing in</label><select id="${k}-lang" data-cp-f="lang">${LANGS.map(([c, l]) => `<option value="${c}"${(p.lang || "en") === c ? " selected" : ""}>${e(l)}</option>`).join("")}</select></div>`;
  }
  function read(form) {
    const v = (f) => { const el = form.querySelector(`[data-cp-f="${f}"]`); return el ? el.value : ""; };
    return {
      place: v("place").trim(), bio: v("bio").trim(), philosophy: v("philosophy").trim(), video: fixVideo(v("video")), lang: v("lang") || "en",
      specialties: [...form.querySelectorAll('[data-cp-f="spec"]')].map((i) => i.value.trim()).filter(Boolean),
    };
  }
  function problems(x) {
    const out = [];
    if (x.place.length > LIMIT.place) out.push(`City is over ${LIMIT.place} characters`);
    if (x.specialties.length > 4) out.push("Up to 4 specialties");
    if (x.specialties.some((s) => s.length > LIMIT.spec)) out.push(`Each specialty can be up to ${LIMIT.spec} characters`);
    if (x.bio.length > LIMIT.bio) out.push(`Wellness philosophy is over ${LIMIT.bio} characters`);
    if (x.philosophy.length > LIMIT.philosophy) out.push(`The one line is over ${LIMIT.philosophy} characters`);
    if (x.video && !ytId(x.video)) out.push("The video link isn't a YouTube link. Copy it from YouTube's Share button");
    return out;
  }
  // Live preview, drawn the way the public page shows it.
  function preview(form, base) {
    const x = read(form), box = form.querySelector("[data-cp-preview]"); if (!box) return;
    const name = (form.querySelector('[data-cp-a="name"]') || {}).value || base.name;
    const cat = (form.querySelector('[data-cp-a="category"]') || {}).value || base.category;
    box.innerHTML = `<p class="lab">Preview</p><div class="cp-prev"${x.lang === "he" ? ' dir="rtl"' : ""} lang="${e(x.lang)}"><b class="cp-name">${e(name)}</b><span class="cp-role">${e(role(cat))}</span><span class="meta">${e(x.place)}</span>
      ${x.specialties.length ? `<ul class="cp-chips">${x.specialties.map((s) => `<li>${e(s)}</li>`).join("")}</ul>` : ""}
      <div class="cp-vid">${ytId(x.video) ? "▶ Intro video" : "Intro video goes here"}</div>
      ${x.bio ? `<p>${e(x.bio)}</p>` : ""}${x.philosophy ? `<blockquote>${e(x.philosophy)}</blockquote>` : ""}</div>`;
    const c = form.querySelector('[data-cp-count="bio"]'); if (c) c.textContent = `${x.bio.length} / ${LIMIT.bio}`;
    const vm = form.querySelector("[data-cp-vid]");
    if (vm) vm.textContent = !x.video ? "Paste the link from YouTube's Share button. Leave empty for no video." : ytId(x.video) ? "Looks right. The video will show on your page." : "This isn't a YouTube link yet.";
    if (vm) vm.classList.toggle("bad", !!x.video && !ytId(x.video));
  }

  /* ---------- Account: the owner's own profile ---------- */
  let mine = [];
  async function account(view) {
    const slot = document.createElement("div"); slot.id = "cp-mine"; view.appendChild(slot);
    const { data, error } = await A().sb.rpc("my_community_profiles");
    if (error || !Array.isArray(data) || !data.length || !document.body.contains(slot)) { mine = []; return; }
    mine = data;
    slot.innerHTML = data.map((p) => `<form class="card y cp-form" data-cp="${e(p.id)}"><h2>Your Community profile</h2>
      <p class="meta">This is your public page under Community › ${e(role(p.category))}s. Saving puts your changes live right away. <a href="${PUBLIC}${e(p.id)}">See my page</a></p>
      ${p.demo ? `<p class="msg">Your page shows sample wording for now. Write your own and save to replace it.</p>` : ""}
      ${p.hidden ? `<p class="msg err">Your page is hidden from the public right now. NFFB can show it again.</p>` : ""}
      ${ownerFields(p.demo ? Object.assign({}, p, { specialties: [], bio: "", philosophy: "" }) : p, "cp-" + p.id)}
      <div data-cp-preview></div>
      <div class="btns"><button class="go" type="submit">Save my profile</button></div><div data-cp-msg role="status" aria-live="polite"></div></form>`).join("");
    for (const f of slot.querySelectorAll("form")) preview(f, mine.find((p) => p.id === f.dataset.cp));
  }
  async function saveMine(f) {
    const p = mine.find((x) => x.id === f.dataset.cp); if (!p) return;
    const x = read(f), bad = problems(x), out = f.querySelector("[data-cp-msg]");
    if (bad.length) { out.innerHTML = `<p class="msg err">Not saved. ${e(bad.join(" · "))}.</p>`; return; }
    const { error } = await A().sb.from("community_profiles").update(Object.assign({}, x, { demo: false })).eq("id", p.id);   // their own words now: no demo notice
    if (error) { out.innerHTML = `<p class="msg err">${e(A().friendly(error))}</p>`; return; }
    Object.assign(p, x, { demo: false }); forget();
    out.innerHTML = `<p class="msg">Saved. Your page is live. <a href="${PUBLIC}${e(p.id)}">See it</a></p>`;
    const demoNote = [...f.querySelectorAll(".msg")].find((m) => /sample wording/.test(m.textContent)); if (demoNote) demoNote.remove();
  }

  /* ---------- Back office › Profiles ---------- */
  let all = [], changes = [], open = null, adding = false, box = null, head = null, amsg = null;
  async function admin(el, h, m) {
    box = el; head = h; amsg = m;
    box.innerHTML = head("admin-profiles") + `<p class="meta">Loading profiles…</p>`;
    const [a, c] = await Promise.all([A().sb.rpc("admin_community_profiles"), A().sb.from("community_profile_changes").select("profile_id, by_email, by_owner, fields, changed_at").order("changed_at", { ascending: false }).limit(40)]);
    if (a.error) { box.innerHTML = head("admin-profiles"); return amsg(A().friendly(a.error), true); }
    all = a.data || []; changes = (c && c.data) || []; draw();
  }
  const FIELDNAME = { added: "added", owner_email: "owner", name: "name", place: "city", category: "category", specialties: "specialties", bio: "philosophy", philosophy: "one line", video: "video", lang: "language", program: "program", pin: "pin", sort: "order", hidden: "shown/hidden" };
  function draw() {
    const nameOf = (id) => (all.find((p) => p.id === id) || { name: id }).name;
    box.innerHTML = head("admin-profiles") + `<div class="card"><h3>Community profiles</h3>
        <p class="meta">Trainers and vendors in Community. Give each one an owner email: whoever signs in with that email can edit their own city, specialties, philosophy, video and language. You can edit everything. Changes go live at once.</p>
        <div class="btns"><button class="go" type="button" data-cpa="add">Add a profile</button></div>${adding ? addForm() : ""}</div>
      <div class="list">${all.map((p) => `<div class="card cp-row"><div class="hrow"><div><b>${e(p.name)}</b><span class="meta">${e(role(p.category))}${p.place ? " · " + e(p.place) : ""}</span>
          <span class="meta">${p.owner_email ? "Owner: " + e(p.owner_email) : "No owner yet"}${p.hidden ? " · <b>Hidden</b>" : ""}${p.demo ? " · Sample wording" : ""}</span></div>
          <div class="btns"><a class="ghost sm cp-view" href="${PUBLIC}${e(p.id)}">View</a><button class="ghost sm" type="button" data-cpa="edit" data-id="${e(p.id)}" aria-expanded="${open === p.id}">${open === p.id ? "Close" : "Edit"}</button></div></div>
          ${open === p.id ? editForm(p) : ""}</div>`).join("")}</div>
      <div class="card"><h3>Recent changes</h3>${changes.length ? `<div class="list">${changes.map((c) => `<div class="hrow"><div><b>${e(nameOf(c.profile_id))}</b><span class="meta">${e((c.fields || []).map((f) => FIELDNAME[f] || f).join(", "))} · ${c.by_owner ? "by the owner" : "by NFFB"}${c.by_email ? " (" + e(c.by_email) + ")" : ""} · ${e(when(c.changed_at))}</span></div></div>`).join("")}</div>` : `<p class="meta">No changes yet.</p>`}</div>`;
    for (const f of box.querySelectorAll("form.cp-admin")) preview(f, all.find((p) => p.id === f.dataset.cpa) || {});
  }
  function adminFields(p) {
    return `<div class="field"><label for="cpa-name">Name</label><input id="cpa-name" type="text" maxlength="${LIMIT.name}" value="${e(p.name || "")}" data-cp-a="name" required></div>
      <div class="field"><label for="cpa-cat">Category</label><select id="cpa-cat" data-cp-a="category">${CATS.map(([c, l]) => `<option value="${c}"${p.category === c ? " selected" : ""}>${e(l)}</option>`).join("")}</select></div>
      <div class="field"><label for="cpa-owner">Owner email <span class="meta">(they sign in with this to edit their page)</span></label><input id="cpa-owner" type="email" value="${e(p.owner_email || "")}" data-cp-a="owner_email"></div>`;
  }
  function addForm() {
    return `<form class="cp-new" id="cp-new"><div class="field"><label for="cpa-name">Name</label><input id="cpa-name" type="text" maxlength="${LIMIT.name}" data-cp-a="name" required></div>
      <div class="field"><label for="cpa-cat">Category</label><select id="cpa-cat" data-cp-a="category">${CATS.map(([c, l]) => `<option value="${c}">${e(l)}</option>`).join("")}</select></div>
      <div class="field"><label for="cpa-place">City</label><input id="cpa-place" type="text" maxlength="${LIMIT.place}" data-cp-a="place"></div>
      <div class="field"><label for="cpa-owner">Owner email</label><input id="cpa-owner" type="email" data-cp-a="owner_email"></div>
      <div class="btns"><button class="go" type="submit">Add profile</button><button class="ghost" type="button" data-cpa="cancel">Cancel</button></div></form>`;
  }
  function editForm(p) {
    return `<form class="cp-form cp-admin" data-cpa="${e(p.id)}">${adminFields(p)}${ownerFields(p, "cpa")}
      <div class="field"><label for="cpa-prog">Program title <span class="meta">(empty = no Programs section)</span></label><input id="cpa-prog" type="text" maxlength="${LIMIT.program}" value="${e(p.program || "")}" data-cp-a="program"></div>
      <div class="field"><label for="cpa-pin">Pin picture <span class="meta">(a file in the site's img folder, e.g. img/moon-pin.webp)</span></label><input id="cpa-pin" type="text" value="${e(p.pin || "")}" data-cp-a="pin"></div>
      <div class="field"><label for="cpa-sort">Order in the list <span class="meta">(smaller comes first)</span></label><input id="cpa-sort" type="number" step="1" value="${e(p.sort)}" data-cp-a="sort"></div>
      <label class="axck"><input type="checkbox" data-cp-a="demo"${p.demo ? " checked" : ""}> Show as a demo (sample wording notice)</label>
      <label class="axck"><input type="checkbox" data-cp-a="hidden"${p.hidden ? " checked" : ""}> Hide from the public</label>
      <div data-cp-preview></div>
      <div class="btns"><button class="go" type="submit">Save ${e(p.name)}</button></div></form>`;
  }
  const slug = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "profile";
  const emailOk = (s) => !s || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
  async function saveAdmin(f) {
    const p = all.find((x) => x.id === f.dataset.cpa); if (!p) return;
    const a = (k) => f.querySelector(`[data-cp-a="${k}"]`);
    const x = Object.assign(read(f), {
      name: a("name").value.trim(), category: a("category").value, owner_email: a("owner_email").value.trim().toLowerCase() || null,
      program: a("program").value.trim(), pin: a("pin").value.trim(), sort: parseInt(a("sort").value, 10) || 0, demo: a("demo").checked, hidden: a("hidden").checked,
    });
    const bad = problems(x);
    if (!x.name) bad.push("Add a name");
    if (!emailOk(x.owner_email)) bad.push("The owner email doesn't look right");
    if (x.pin && !/^img\/[a-z0-9-]+\.(webp|png|jpg)$/.test(x.pin)) bad.push("Pin picture must look like img/name.webp");
    if (bad.length) return amsg(`Not saved. ${bad.join(" · ")}.`, true);
    const { error } = await A().sb.from("community_profiles").update(x).eq("id", p.id);
    if (error) return amsg(A().friendly(error), true);
    forget(); open = null; await admin(box, head, amsg); amsg(`Saved ${x.name}. It's live.`);
  }
  async function add(f) {
    const a = (k) => f.querySelector(`[data-cp-a="${k}"]`);
    const name = a("name").value.trim(), owner = a("owner_email").value.trim().toLowerCase();
    if (!name) return amsg("Add a name.", true);
    if (!emailOk(owner)) return amsg("The owner email doesn't look right.", true);
    let id = slug(name); const taken = new Set(all.map((p) => p.id)); for (let n = 2; taken.has(id); n++) id = slug(name).slice(0, 36) + "-" + n;
    const row = { id, name, category: a("category").value, place: a("place").value.trim(), owner_email: owner || null, sort: 100 };
    const { error } = await A().sb.from("community_profiles").insert(row);
    if (error) return amsg(A().friendly(error), true);
    forget(); adding = false; open = id; await admin(box, head, amsg); amsg(`Added ${name}. Their page is at Community › ${role(row.category)}s.${owner ? ` ${owner} can now sign in and fill it in.` : ""}`);
  }

  document.addEventListener("input", (ev) => { const f = ev.target.closest && ev.target.closest("form.cp-form"); if (f) preview(f, mine.find((p) => p.id === f.dataset.cp) || all.find((p) => p.id === f.dataset.cpa) || {}); });
  document.addEventListener("change", (ev) => { const f = ev.target.closest && ev.target.closest("form.cp-form"); if (f) preview(f, mine.find((p) => p.id === f.dataset.cp) || all.find((p) => p.id === f.dataset.cpa) || {}); });
  document.addEventListener("click", (ev) => {
    const t = ev.target.closest && ev.target.closest("button[data-cpa]"); if (!t || !box || !box.contains(t)) return;
    if (t.dataset.cpa === "add") { adding = true; open = null; draw(); const n = document.getElementById("cpa-name"); if (n) n.focus(); }
    if (t.dataset.cpa === "cancel") { adding = false; draw(); }
    if (t.dataset.cpa === "edit") { open = open === t.dataset.id ? null : t.dataset.id; adding = false; draw(); }
  });
  document.addEventListener("submit", async (ev) => {
    const f = ev.target;
    if (!(f.classList.contains("cp-form") || f.id === "cp-new")) return;
    ev.preventDefault();
    const btn = f.querySelector("button[type=submit]"); if (btn) { if (btn.disabled) return; btn.disabled = true; }
    try { if (f.id === "cp-new") await add(f); else if (f.dataset.cpa) await saveAdmin(f); else if (f.dataset.cp) await saveMine(f); }
    finally { if (btn && document.body.contains(btn)) btn.disabled = false; }
  });

  window.NFFBCommunity = { account, admin, ytId };
})();
