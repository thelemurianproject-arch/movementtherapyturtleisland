/* Front door router and renderer. No dependencies.
   Routes are plain hash names (#home, #restore, #explore, #practitioners, #articles, #about).
   Bottom bar: Home, Missions, Community (the practitioners page), Articles. */
(function () {
  "use strict";
  var FD = window.FD, I18N = window.I18N, LANGS = window.LANGS;
  var ROUTES = FD.routes;
  var TABS = ["home", "missions", "practitioners", "articles"];
  var PATHS = ["train", "restore", "explore", "practitioners"];
  var ALIAS = { atlases: "explore", community: "practitioners", blog: "articles" };
  /* Train is the workout app itself: no page of ours sits in between. */
  function hrefFor(r) { return "#" + r; }

  function store(k, v) { try { if (v === undefined) { return localStorage.getItem(k); } localStorage.setItem(k, v); } catch (e) { /* storage may be missing */ } return null; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function codeOk(c) { return LANGS.some(function (l) { return l.code === c; }); }

  /* first visit uses the device language when it is one of the five, otherwise English */
  function pickLang() {
    var saved = (store("nfb-lang") || store("fd-lang"));
    if (saved && codeOk(saved)) { return saved; }
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var c = String(list[i]).toLowerCase().split("-")[0];
      if (codeOk(c)) { return c; }
    }
    return "en";
  }
  var lang = pickLang();

  function t(key) { var d = I18N[lang]; var v = (d && d[key] !== undefined && d[key] !== "") ? d[key] : I18N.en[key]; return v === undefined ? key : v; }
  function dirOf(code) { return LANGS.filter(function (l) { return l.code === code; })[0].dir; }

  var ICON = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    train: '<path d="M6 4v16M12 8v12M18 12v8"/>',
    breath: '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="7" opacity=".55"/><circle cx="12" cy="12" r="10.4" opacity=".3"/>',
    atlases: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14 14 0 0 1 3.6 9.5A14 14 0 0 1 12 21.5 14 14 0 0 1 8.4 12 14 14 0 0 1 12 2.5z"/>',
    practitioners: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.500 3.500-5.500 6.500-5.500s5.500 2 6.500 5.500"/><circle cx="17" cy="9" r="2.800"/><path d="M16 14.600c2.800-.300 4.800 1.500 5.500 4.400"/>',
    missions: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    cat_trainers: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
    cat_juicers: '<path d="M7 4h10l-1.5 16h-7z"/><path d="M7.5 9h9"/><path d="M13 4l2-2"/>',
    cat_farmers: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/><path d="M5 21h14"/>',
    cat_herbalists: '<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z"/><path d="M5 19l9-9"/>',
    cat_bodyworkers: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v5"/><path d="M10 10V4.5a1.5 1.5 0 0 1 3 0V10"/><path d="M13 10V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2.5-4.5a1.5 1.5 0 0 1 2.6-1.5L7 13.5"/>',
    cat_builders: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    articles: '<path d="M4 4.500h6a2 2 0 0 1 2 2V20a2 2 0 0 0-2-2H4z"/><path d="M20 4.500h-6a2 2 0 0 0-2 2V20a2 2 0 0 1 2-2h6z"/>',
    about: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.5"/>',
    restore: '<path d="M12 21c-4-2-7-5.5-7-10 0-3 2-5 4.5-5 1.2 0 2.1.5 2.5 1.2.4-.7 1.3-1.2 2.5-1.2C17 6 19 8 19 11c0 4.500-3 8-7 10z"/>',
    explore: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14 14 0 0 1 3.6 9.5A14 14 0 0 1 12 21.5 14 14 0 0 1 8.4 12 14 14 0 0 1 12 2.5z"/>',
    nutrient: '<path d="M12 21c-4-2-7-5.5-7-10 0-3 2-5 4.5-5 1.2 0 2.1.5 2.5 1.2.4-.7 1.3-1.2 2.5-1.2C17 6 19 8 19 11c0 4.500-3 8-7 10z"/>',
    plant: '<path d="M12 21v-9"/><path d="M12 12C12 7 8 5 4 5c0 4 2 7 8 7z"/><path d="M12 14c0-4 3-6 8-6 0 4-2 6-8 6z"/>',
    fish: '<path d="M2 12c3-5 8-6 12-4l4 4-4 4c-4 2-9 1-12-4z"/><path d="M18 12l4-3v6z"/><path d="M8 11.500v.01"/>',
    water: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
    land: '<path d="M3 20l5-9 4 6 3-4 6 7z"/><circle cx="17" cy="6" r="2"/>',
    cave: '<path d="M3 20h18"/><path d="M5 20c0-9 3-14 7-14s7 5 7 14"/><path d="M10 20c0-4 1-6 2-6s2 2 2 6"/>',
    chev: '<path d="M9 5l7 7-7 7"/>'
  };
  function svg(name, cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICON[name] + "</svg>"; }

  function extLink(url, inner, cls) {
    /* the atlases live in this same site, so they open in the same tab */
    return '<a class="' + cls + '" href="' + esc(url) + '" data-atlas="1">' + inner + "</a>";
  }
  function pathCard(route, color) {
    return '<a class="card c-' + color + '" href="' + esc(hrefFor(route)) + '" data-path="' + route + '"><span class="ico">' + svg(route) + "</span>" +
      '<span class="ctext"><span class="cname">' + esc(t("p_" + route + "_n")) + '</span><span class="cdesc">' + esc(t("p_" + route + "_d")) + "</span></span>" + svg("chev", "chev") + "</a>";
  }


  function nextLink(route, key, color) {
    return '<div class="row next"><a class="btn big c-' + color + '" href="#' + route + '" data-path="' + route + '">' + esc(t(key)) + svg("chev", "chev") + "</a></div>";
  }
  function atlasCards(path) {
    return FD.atlases.filter(function (x) { return x.path === path; }).map(function (x) {
      return '<div class="card atlas c-' + x.color + '"><span class="ico">' + svg(x.id) + '</span><span class="cname">' + esc(t("a_" + x.id + "_t")) +
        '</span><span class="cdesc">' + esc(t("a_" + x.id + "_d")) + "</span>" + '<div class="abtns">' + extLink(x.url, esc(t("a_open")) + svg("chev", "chev"), "btn c-" + x.color) +
        (x.id === "plant" ? '<a class="btn ghost idbtn" href="train/#identify"><svg class="cam" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>' + esc(t("a_identify")) + "</a>" : "") + "</div></div>";
    }).join("");
  }
  function atlasPage(route, leadKey, nextHtml, bare) {
    return '<section><h1 id="h1" tabindex="-1">' + esc(t("p_" + route + "_n")) + "</h1>" +
      '<p class="motto">' + esc(t("p_" + route + "_d")) + '</p><p class="lede">' + esc(t(leadKey)) + '</p><p class="muted">' + esc(t("a_areas")) + "</p></section>" +
      '<section><div class="grid2">' + atlasCards(route) + "</div>" +
      (bare ? "" : '<p class="callout">' + esc(t("a_note")) + "</p>") + nextHtml + "</section>";
  }

  var VIEWS = {
    home: function () {
      return '<section><h1 id="h1" tabindex="-1">' + esc(t("home_h1")) + "</h1>" +
        '<p class="lede">' + esc(t("home_lede")) + "</p>" +
        '<p class="motto">' + esc(t("home_motto")) + "</p></section>" +
        '<section aria-labelledby="ask"><h2 id="ask">' + esc(t("home_ask")) + "</h2>" +
        '<div class="stack">' + pathCard("train", "yellow") + pathCard("restore", "pink") + pathCard("explore", "cyan") + "</div></section>";
    },
    restore: function () { return atlasPage("restore", "r_lead", "", true); },
    explore: function () { return atlasPage("explore", "e_lead", nextLink("practitioners", "next_practitioners", "yellow")); },
    practitioners: function () {
      var cat = currentCat(), city = currentCity();
      return '<section><h1 id="h1" tabindex="-1">' + esc(t("pr_h")) + "</h1>" +
        '<p class="tagline">' + esc(t("pr_tag")) + '</p><p class="lede">' + esc(t("pr_lead")) + '</p><p class="lede">' + esc(t("pr_lead2")) + '</p><p class="motto">' + esc(t("pr_motto")) + "</p></section>" +
        '<section aria-labelledby="find"><h2 id="find">' + esc(t("pr_near")) + "</h2>" +
        '<label class="catlabel" for="city">' + esc(t("pr_city")) + '</label><select id="city" class="catpick">' + cityOptions(city) + "</select>" +
        '<div class="cattiles" role="group" aria-labelledby="find">' + FD.categories.map(function (c) {
          return '<button type="button" class="ctile" data-pickcat="' + c.id + '" aria-pressed="' + (c.id === cat) + '" aria-label="' + esc(t("cat_" + c.id)) + '">' + svg("cat_" + c.id) + "<span>" + esc(t("cshort_" + c.id)) + "</span></button>";
        }).join("") + "</div>" +
        '<div id="catlist" aria-live="polite">' + peopleList(cat, city) + "</div>" +
        '<p class="muted gap">' + esc(t("pr_soon")) + "</p></section>" +
        "<section><h2>" + esc(t("pr_how_h")) + '</h2><ol class="steps"><li>' + esc(t("pr_how1")) + "</li><li>" + esc(t("pr_how2")) + "</li><li>" + esc(t("pr_how3")) + "</li></ol>" +
        '<div class="row"><a class="btn c-yellow" href="#train" data-path="train">' + esc(t("p_train_n")) + '</a><a class="btn c-pink" href="#restore" data-path="restore">' + esc(t("p_restore_n")) + '</a><a class="btn c-cyan" href="#explore" data-path="explore">' + esc(t("p_explore_n")) + "</a></div></section>";
    },
    profile: function () {
      var m = memberFromHash();
      var colors = ["yellow", "cyan", "pink"];
      var i = FD.members.indexOf(m);
      var pf = m.profile;
      if (!pf) {
        return '<section class="profile c-' + colors[i % 3] + '"><span class="avatar big" aria-hidden="true">' + esc(m.name.charAt(0)) + "</span>" +
          '<h1 id="h1" tabindex="-1">' + esc(m.name) + '</h1><p class="motto">' + esc(t("role_" + m.category)) + '</p><p class="lede">' + esc(m.place) + "</p></section>" +
          '<section><p class="callout">' + esc(t("pr_profile_soon")) + "</p>" +
          (m.category === "trainers" ? '<div class="row">' + '<a class="btn c-yellow" href="#train" data-path="train">' + esc(t("p_train_n")) + "</a></div>" : "") + "</section>";
      }
      var x = pf.text[lang] || (pf.written && pf.text[pf.written]) || pf.text.en || {};
      var helps = x.helps || [];
      var tag = pf.demo ? ' <span class="sample">' + esc(t("pf_sample")) + "</span>" : "";
      var other = !pf.text[lang] && pf.written ? LANGS.filter(function (l) { return l.code === pf.written; })[0] : null;
      function li(arr) { return arr.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join(""); }
      return (pf.demo ? '<p class="demo" role="note">' + esc(t("pf_demo")) + "</p>" : "") +
        (other ? '<p class="written" role="note" lang="' + other.code + '">' + esc(t("pf_written").replace("{name}", m.name).replace("{lang}", t("lang_" + other.code))) + "</p>" : "") +
        '<section class="pfhead c-' + colors[i % 3] + '"' + (other ? ' lang="' + other.code + '" dir="' + (other.code === "he" ? "rtl" : "ltr") + '"' : "") + ">" +
          (pf.pin ? '<img class="pin" src="' + esc(pf.pin) + '" alt="" width="137" height="175">' : "") +
          '<div class="pfid"><h1 id="h1" tabindex="-1">' + esc(m.name) + '</h1><p class="motto">' + esc(t("role_" + m.category)) + '</p><p class="lede">' + esc(m.place) + "</p>" +
          (helps.length ? '<ul class="chips">' + li(helps) + "</ul>" + tag : "") + "</div></section>" +
        '<section>' + (ytId(pf.video) ?
          '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + ytId(pf.video) + '?rel=0" title="' + esc(t("pf_video_title")) + " · " + esc(m.name) + '" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' :
          '<div class="photo" role="img" aria-label="' + esc(t("pf_video")) + '"><span>' + esc(t("pf_video")) + "</span></div>") + "</section>" +
        (x.bio || x.philosophy ? "<section" + (other ? ' lang="' + other.code + '" dir="' + (other.code === "he" ? "rtl" : "ltr") + '"' : "") + "><h2>" + esc(t("pf_philosophy")) + tag + "</h2>" + (x.bio ? '<p class="lede">' + esc(x.bio) + "</p>" : "") + (x.philosophy ? '<blockquote class="quote">' + esc(x.philosophy) + "</blockquote>" : "") + "</section>" : "") +
        (pf.program ? "<section><h2>" + esc(t("pf_programs")) + '</h2><div class="card prog c-pink"><span class="cname">' + esc(x.program || (pf.text.en || {}).program || "") + '</span><span class="cdesc">' + esc(t("pf_prog_soon")) + "</span></div>" +
          '<div class="row"><a class="btn c-yellow" href="' + esc(FD.workout) + '#today" data-path="train">' + esc(t("pf_access")) + svg("chev", "chev") + "</a></div></section>" : "") +
        "<section><h2>" + esc(t("pf_missions")) + '</h2><p class="callout empty">' + esc(t("pf_no_missions")) + "</p></section>" +
        "<section><h2>" + esc(t("pf_articles")) + '</h2><p class="muted">' + esc(t("pf_no_articles")) + '</p></section>';
    },
    missions: function () {
      return '<section><h1 id="h1" tabindex="-1">' + esc(t("ms_h")) + "</h1>" +
        '<p class="lede">' + esc(t("ms_lead")) + "</p></section>" +
        '<section><p class="callout empty">' + esc(t("ms_none")) + "</p>" +
        '<div class="row"><a class="btn c-yellow" href="#practitioners" data-cat="trainers">' + esc(t("ms_meet")) + svg("chev", "chev") + "</a></div></section>" +
        "<section><h2>" + esc(t("ms_how_h")) + '</h2><ol class="steps"><li>' + esc(t("ms_b1")) + "</li><li>" + esc(t("ms_b2")) + "</li><li>" + esc(t("ms_b3")) + "</li></ol></section>";
    },
    articles: function () {
      return '<section><h1 id="h1" tabindex="-1">' + esc(t("ar_h")) + "</h1>" +
        '<p class="lede">' + esc(t("ar_lead")) + "</p></section>" +
        '<section><p class="callout">' + esc(t("ar_soon")) + "</p>" +
        '<div class="row"><a class="btn c-yellow" href="#train" data-path="train">' + esc(t("p_train_n")) + '</a><a class="btn c-pink" href="#restore" data-path="restore">' + esc(t("p_restore_n")) + '</a><a class="btn c-cyan" href="#explore" data-path="explore">' + esc(t("p_explore_n")) + "</a></div></section>";
    },
    train: function () {
      return '<section><h1 id="h1" tabindex="-1">' + esc(t("tr_h")) + '</h1><p class="lede">' + esc(t("tr_lead")) + "</p>" +
        '<div class="stack"><a class="card c-yellow" href="' + esc(FD.workout) + '#today" data-path="body"><span class="ico">' + svg("train") + '</span><span class="ctext"><span class="cname">' + esc(t("tr_body_n")) + '</span><span class="cdesc">' + esc(t("tr_body_d")) + "</span></span>" + svg("chev", "chev") + "</a>" +
        '<a class="card c-cyan" href="' + esc(FD.workout) + '#breath" data-path="breath"><span class="ico">' + svg("breath") + '</span><span class="ctext"><span class="cname">' + esc(t("tr_breath_n")) + '</span><span class="cdesc">' + esc(t("tr_breath_d")) + "</span></span>" + svg("chev", "chev") + "</a></div></section>";
    },
    about: function () {
      return '<section><h1 id="h1" tabindex="-1">' + esc(t("ab_h")) + "</h1>" +
        '<p class="lede">' + esc(t("ab_p")) + "</p></section>" +
        "<section><h2>" + esc(t("ab_how_h")) + '</h2><ul class="facts"><li>' + esc(t("ab_b1")) + "</li><li>" + esc(t("ab_b2")) + "</li><li>" + esc(t("ab_b3")) + "</li><li>" + esc(t("ab_b4")) + "</li></ul></section>";
    }
  };

  /* Community: the chosen category is remembered for this visit; profiles live at #p/<id>. */
  function currentCat() {
    var c = null; try { c = sessionStorage.getItem("fd-cat"); } catch (e) { /* ignore */ }
    return FD.categories.some(function (x) { return x.id === c; }) ? c : "trainers";
  }
  function setCat(c) { try { sessionStorage.setItem("fd-cat", c); } catch (e) { /* ignore */ } }
  // City filter: "All cities" plus every city someone is listed in. Remembered for this visit.
  function cities() { var seen = {}; return FD.members.map(function (m) { return m.place; }).filter(function (p) { if (!p || seen[p]) { return false; } seen[p] = 1; return true; }).sort(); }
  function currentCity() { var c = null; try { c = sessionStorage.getItem("fd-city"); } catch (e) { /* ignore */ } return c && cities().indexOf(c) > -1 ? c : ""; }
  function setCity(c) { try { sessionStorage.setItem("fd-city", c); } catch (e) { /* ignore */ } }
  function cityOptions(city) { return '<option value="">' + esc(t("pr_allcities")) + "</option>" + cities().map(function (p) { return '<option value="' + esc(p) + '"' + (p === city ? " selected" : "") + ">" + esc(p) + "</option>"; }).join(""); }
  function peopleList(cat, city) {
    var colors = ["yellow", "cyan", "pink"];
    var list = FD.members.filter(function (m) { return m.category === cat && (!city || m.place === city); });
    if (!list.length) { return '<p class="callout empty">' + esc(t("pr_none")) + "</p>"; }
    return '<ul class="people">' + list.map(function (p, i) {
      return '<li><a class="person c-' + colors[i % 3] + '" href="#p/' + esc(p.id) + '"><span class="avatar" aria-hidden="true">' + esc(p.name.charAt(0)) + '</span><span class="ctext"><span class="cname">' + esc(p.name) + '</span><span class="cdesc">' + esc(p.place) + "</span></span>" + svg("chev", "chev") + "</a></li>";
    }).join("") + "</ul>";
  }
  /* Intro videos: a YouTube link (watch, youtu.be, shorts, embed) or the bare 11-character id. Anything else is ignored. */
  function ytId(v) {
    if (!v) { return null; }
    v = String(v).trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(v)) { return v; }
    var m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#\/].*)?$/.exec(v);
    return m ? m[1] : null;
  }
  window.FD_ytId = ytId;

  /* Live profiles. Owners edit them in the app (Account), the founder in the back office.
     The page draws from config.js first (and from the last copy this visit), then swaps in the live list.
     If the database can't be reached, config.js stays in use. */
  function fromRow(r) {
    var base = FD.seedMembers.filter(function (x) { return x.id === r.id; })[0];
    var m = { id: r.id, name: r.name, place: r.place || "", category: r.category };
    var spec = (r.specialties || []).filter(Boolean);
    var has = spec.length || r.bio || r.philosophy || r.video || r.program || r.pin || r.demo;
    if (!has) { return m; }
    var text = {};
    // A demo row still holding the starting sample shows the five-language sample from config.js;
    // once the founder or the owner changes the wording, the database text is shown as written.
    var seed = base && base.profile && base.profile.text;
    if (r.demo && seed && seed.en && r.bio === seed.en.bio && r.philosophy === seed.en.philosophy) { text = seed; }
    else { text[r.lang || "en"] = { helps: spec, bio: r.bio || "", philosophy: r.philosophy || "", program: r.program || "" }; }
    m.profile = { demo: !!r.demo, pin: r.pin || "", video: r.video || "", program: !!r.program, written: r.demo ? null : (r.lang || "en"), text: text };
    return m;
  }
  function useRows(rows) {
    var cats = FD.categories.map(function (c) { return c.id; });
    FD.members = rows.filter(function (r) { return r && r.id && r.name && cats.indexOf(r.category) > -1; }).map(fromRow);
  }
  function loadLive() {
    FD.seedMembers = FD.members.slice();
    try { var c = JSON.parse(sessionStorage.getItem("fd-live") || "null"); if (Array.isArray(c)) { useRows(c); } } catch (e) { /* ignore */ }
    if (!FD.db || !window.fetch || !/^https?:$/.test(location.protocol) && !FD.db.anyOrigin) { return; }
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) { ctl.abort(); } }, 6000);
    var cols = "id,name,place,category,specialties,bio,philosophy,video,lang,program,pin,sort,demo";
    fetch(FD.db.url + "/rest/v1/community_profiles?select=" + cols + "&order=sort.asc,name.asc", {
      headers: { apikey: FD.db.key, Authorization: "Bearer " + FD.db.key }, signal: ctl ? ctl.signal : undefined
    }).then(function (res) { return res.ok ? res.json() : null; }).then(function (rows) {
      clearTimeout(timer);
      if (!Array.isArray(rows)) { return; }
      var json = JSON.stringify(rows), was = null;
      try { was = sessionStorage.getItem("fd-live"); sessionStorage.setItem("fd-live", json); } catch (e) { /* ignore */ }
      if (json === was) { return; }   // already showing this list: don't redraw under the visitor's fingers
      useRows(rows);
      var r = routeFromHash();
      if (r === "practitioners" || r === "profile") { render(false); }
    }).catch(function () { clearTimeout(timer); });
  }

  function memberFromHash() {
    var m = /^#p\/([a-z0-9-]+)$/.exec(location.hash || "");
    return m ? FD.members.filter(function (x) { return x.id === m[1]; })[0] || null : null;
  }

  function routeFromHash() {
    var h = (location.hash || "").replace(/^#/, "");
    if (ALIAS[h]) { h = ALIAS[h]; }
    if (/^p\//.test(h)) { return memberFromHash() ? "profile" : "practitioners"; }
    return ROUTES.indexOf(h) > -1 ? h : "home";
  }

  /* Back goes to the previous in-app page; a page opened directly goes Home. */
  var idx = 0;
  function track(first) {
    var st = null;
    try { st = history.state; } catch (e) { /* ignore */ }
    if (st && typeof st.i === "number") { idx = st.i; return; }
    if (!first) { idx += 1; }
    try { history.replaceState({ i: idx }, ""); } catch (e) { /* ignore */ }
  }
  function goBack() {
    if (idx > 0) { history.back(); } else { location.hash = "#home"; }
  }
  // The back strip under the header names where it goes: a profile goes up to Community, every other page up to Home.
  function upStrip(route) {
    var up = els.up; if (!up) return;
    if (route === "home") { up.hidden = true; up.innerHTML = ""; return; }
    var to = route === "profile" ? "practitioners" : "home";
    up.hidden = false; up.dir = dirOf(lang);
    up.setAttribute("aria-label", t("back"));
    up.innerHTML = '<a id="back" href="#' + to + '"><span aria-hidden="true">' + (dirOf(lang) === "rtl" ? "→" : "←") + "</span> " + esc(t(to === "home" ? "nav_home" : "nav_community")) + "</a>";
  }

  var els = {};
  function chrome() {
    document.documentElement.lang = lang;
    document.documentElement.dir = dirOf(lang);
    els.skip.textContent = t("skip");
    els.langLabel.textContent = t("langLabel");
    els.tabs.innerHTML = TABS.map(function (r) {
      return '<a class="tab" href="' + esc(hrefFor(r)) + '" data-route="' + r + '">' + svg(r) + "<span>" + esc(t(r === "practitioners" ? "nav_community" : "nav_" + r)) + "</span></a>";
    }).join("");
    els.footerP.textContent = t("edu");
    els.aboutLink.textContent = t("nav_about");
    var n = t("notice");
    els.notice.textContent = n;
    els.notice.hidden = !n;
    els.select.value = lang;
  }

  // Pages visited in this tab, shared with the atlases (homebar.js), so an atlas's back strip can return here.
  function trail(title) {
    try {
      var cur = "/" + (location.hash && location.hash !== "#home" ? location.hash : ""), tr = JSON.parse(sessionStorage.getItem("fd-trail") || "[]");
      if (tr.length >= 2 && tr[tr.length - 2].u === cur) tr.pop();
      else if (!tr.length || tr[tr.length - 1].u !== cur) tr.push({ u: cur, t: "" });
      tr[tr.length - 1].t = String(title).trim().replace(/\s+/g, " ").slice(0, 60);
      sessionStorage.setItem("fd-trail", JSON.stringify(tr.slice(-50)));
    } catch (e) {}
  }
  function render(moveFocus) {
    var route = routeFromHash();
    store("fd-last", route === "home" ? "#home" : (location.hash || "#home"));   // where to bring them back next time
    upStrip(route);
    els.main.innerHTML = VIEWS[route]();
    trail(route === "home" ? t("nav_home") : ((document.getElementById("h1") || {}).textContent || ""));
    var tabs = els.tabs.querySelectorAll(".tab");
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute("data-route") === (route === "profile" ? "practitioners" : route)) { tabs[i].setAttribute("aria-current", "page"); } else { tabs[i].removeAttribute("aria-current"); }
    }
    if (route === "about") { els.aboutLink.setAttribute("aria-current", "page"); } else { els.aboutLink.removeAttribute("aria-current"); }
    document.title = (route === "profile" ? memberFromHash().name : t("title_" + route)) + " · " + FD.brand;
    if (moveFocus) {
      var h = document.getElementById("h1");
      if (h) { h.focus({ preventScroll: true }); }
      window.scrollTo(0, 0);
    }
  }

  /* Opening the site fresh (no page named in the address) brings them back to where they were last:
     a front-door page, an atlas, or the workout app. Moving around inside the site never triggers this. */
  function returnToLast() {
    if (location.hash && location.hash !== "#") { return false; }
    var ref = ""; try { ref = document.referrer || ""; } catch (e) { /* ignore */ }
    if (ref && ref.indexOf(location.origin) === 0 && location.origin !== "null") { return false; }
    var last = store("fd-last");
    if (!last || last === "#home" || !/^(#[A-Za-z0-9/_-]+|[a-z]+\/(#[A-Za-z0-9_-]*)?)$/.test(last)) { return false; }
    location.replace(last);
    return last.charAt(0) !== "#";   // leaving for an atlas or the app: skip drawing this page
  }

  function init() {
    if (returnToLast()) { return; }
    els.skip = document.getElementById("skip");
    els.langLabel = document.getElementById("lang-label");
    els.up = document.getElementById("up");
    els.select = document.getElementById("lang");
    els.tabs = document.getElementById("tabs");
    els.main = document.getElementById("main");
    els.notice = document.getElementById("notice");
    els.footerP = document.getElementById("edu");
    els.aboutLink = document.getElementById("about-link");
    els.select.innerHTML = LANGS.map(function (l) { return '<option value="' + l.code + '" lang="' + l.code + '">' + esc(l.label) + "</option>"; }).join("");
    els.select.addEventListener("change", function () {
      lang = els.select.value; store("nfb-lang", lang); chrome(); render(false);
    });
    els.main.addEventListener("click", function (e) {

      var pc = e.target.closest ? e.target.closest("[data-pickcat]") : null;
      if (pc) {
        setCat(pc.getAttribute("data-pickcat"));
        var ts = document.querySelectorAll("[data-pickcat]"); for (var k = 0; k < ts.length; k++) { ts[k].setAttribute("aria-pressed", String(ts[k] === pc)); }
        document.getElementById("catlist").innerHTML = peopleList(currentCat(), currentCity()); return;
      }
      var sc = e.target.closest ? e.target.closest("[data-cat]") : null;
      if (sc) { setCat(sc.getAttribute("data-cat")); }
      var a = e.target.closest ? e.target.closest("[data-path]") : null;
      if (a) { store("fd-path", a.getAttribute("data-path")); }
    });
    els.tabs.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("[data-route]") : null;
      if (a) { var r = a.getAttribute("data-route"); if (PATHS.indexOf(r) > -1) { store("fd-path", r); } }
    });
    els.main.addEventListener("change", function (e) {
      if (e.target && e.target.id === "city") { setCity(e.target.value); document.getElementById("catlist").innerHTML = peopleList(currentCat(), e.target.value); }
    });
    window.addEventListener("hashchange", function () { track(false); render(true); });
    track(true);
    chrome();
    loadLive();
    render(false);
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
