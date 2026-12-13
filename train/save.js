/* Save button for the atlases (founder request 2026-12-03).
   Loaded by every atlas page. On an item page (a plant, a nutrient or food, a fish, a water place, an animal, a cave or
   mountain, or a Caribbean entry) it puts a Save button under the page title. Saved items go to the member's own list
   (My plants, My nutrients, ...) in the workout app. Signed out: the item is kept on this phone, the person signs in,
   and the app saves it for them. On the Plant Atlas home it also adds a link to the plant identifier.
   Same origin as the app, so it shares the app's sign-in. Nothing loads from the database until it's needed. */
(function () {
  var seg = (location.pathname.split("/").filter(Boolean)[0] || "");
  var ATLAS = { nutrient: /^(c|f)-./, plants: /^(p|cb)-./, fish: /^(f|cb)-./, water: /^(q|s|v|cb)-./, animals: /^(a|cb)-./, caves: /^(r|k|c|cb)-./ };
  if (!ATLAS[seg]) return;
  var LIST = { nutrient: "My nutrients", plants: "My plants", fish: "My fish", water: "My water", animals: "My animals", caves: "My mountains & caves" };
  var L = (function () { try { return localStorage.getItem("nfb-lang") || "en"; } catch (e) { return "en"; } })();
  var T = {
    en: ["Save", "Saved", "Saving…", "Couldn't save. Try again.", "Identify a plant", "Sign in to save. It only takes an email code."],
    es: ["Guardar", "Guardado", "Guardando…", "No se pudo guardar. Inténtalo de nuevo.", "Identificar una planta", "Inicia sesión para guardar. Solo necesitas un código por correo."],
    ht: ["Kenbe", "Kenbe ✓", "M ap kenbe l…", "Pa t ka kenbe l. Eseye ankò.", "Idantifye yon plant", "Konekte pou kenbe. Se yon kòd pa imel sèlman."],
    fr: ["Enregistrer", "Enregistré", "Enregistrement…", "Impossible d'enregistrer. Réessayez.", "Identifier une plante", "Connectez-vous pour enregistrer. Un simple code par e-mail."],
    he: ["שמירה", "נשמר", "שומר…", "השמירה נכשלה. נסו שוב.", "זיהוי צמח", "התחברו כדי לשמור. רק קוד במייל."]
  }[L] || null;
  var W = T || ["Save", "Saved", "Saving…", "Couldn't save. Try again.", "Identify a plant", "Sign in to save. It only takes an email code."];
  var KEY = "sb-uipuvsrunpnxkjscggnt-auth-token";
  var signedIn = function () { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };

  var css = document.createElement("style");
  css.textContent = ".fdsave{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 16px;margin:10px 0 4px;border:2px solid currentColor;border-radius:999px;background:transparent;color:inherit;font:800 15px/1 Inter,Heebo,system-ui,sans-serif;cursor:pointer}" +
    ".fdsave svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2}.fdsave[aria-pressed=true]{background:#ff5fa2;border-color:#ff5fa2;color:#120d16}.fdsave[aria-pressed=true] svg{fill:currentColor}" +
    ".fdsave:focus-visible,.fdid:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}.fdsave:disabled{opacity:.6}" +
    ".fdsavemsg{display:block;font:600 13px/1.4 Inter,Heebo,system-ui,sans-serif;margin:2px 0 6px;opacity:.85}" +
    ".fdid{display:flex;width:max-content;max-width:100%;margin:0 0 14px;margin-inline-start:auto;align-items:center;gap:8px;min-height:48px;padding:8px 16px;border:3px solid #111;border-radius:14px;background:#ffd400;color:#111;box-shadow:3px 3px 0 #111;font:800 15px/1.15 Inter,Heebo,system-ui,sans-serif;text-decoration:none}.fdid svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}";
  document.head.appendChild(css);

  var heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
  var cam = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

  // Database client, loaded once and only for signed-in people.
  var client = null, saved = null;
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function db() {
    if (client) return Promise.resolve(client);
    return (window.supabase ? Promise.resolve() : load("../train/vendor/supabase.js"))
      .then(function () { return window.NFFB_CONFIG ? null : load("../train/config.js"); })
      .then(function () {
        var C = window.NFFB_CONFIG;
        client = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
        return client;
      });
  }
  function mine() {
    if (saved) return Promise.resolve(saved);
    return db().then(function (c) { return c.from("saved_items").select("item").eq("atlas", seg); })
      .then(function (r) { saved = new Set((r.data || []).map(function (x) { return x.item; })); return saved; });
  }

  function itemNow() { var h = (location.hash || "").slice(1); return ATLAS[seg].test(h) ? h : null; }
  function title(h1) { var t = (h1.textContent || "").trim().replace(/\s+/g, " ").slice(0, 200); return t.charAt(0).toUpperCase() + t.slice(1); }
  function paint(btn, on) { btn.setAttribute("aria-pressed", on ? "true" : "false"); btn.innerHTML = heart + "<span>" + (on ? W[1] : W[0]) + "</span>"; btn.title = on ? LIST[seg] : ""; }

  function place() {
    var app = document.getElementById("app") || document.body;
    var old = app.querySelector(".fdsavewrap"); var item = itemNow();
    if (seg === "plants" && !app.querySelector(".fdid")) {   // on every Plant Atlas page, at the top
      var a = document.createElement("a"); a.className = "fdid"; a.href = "../train/#identify"; a.innerHTML = cam + "<span>" + W[4] + "</span>";
      app.insertBefore(a, app.firstChild);
    }
    if (!item) { if (old) old.remove(); return; }
    var h1 = app.querySelector("h1"); if (!h1) return;
    if (old && old.dataset.item === item) return;
    if (old) old.remove();
    var wrap = document.createElement("div"); wrap.className = "fdsavewrap"; wrap.dataset.item = item;
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "fdsave"; paint(btn, false);
    var msg = document.createElement("span"); msg.className = "fdsavemsg"; msg.setAttribute("role", "status");
    wrap.appendChild(btn); wrap.appendChild(msg);
    h1.parentNode.insertBefore(wrap, h1.nextSibling);
    if (signedIn()) mine().then(function (s) { if (wrap.isConnected) paint(btn, s.has(item)); }).catch(function () {});
    btn.addEventListener("click", function () {
      var rec = { atlas: seg, item: item, title: title(h1), url: "/" + seg + "/#" + item };
      if (!signedIn()) {
        try { localStorage.setItem("nffb-pending-save", JSON.stringify({ rec: rec, list: LIST[seg], t: Date.now() })); } catch (e) {}
        msg.textContent = W[5];
        setTimeout(function () { location.href = "../train/#account"; }, 700);
        return;
      }
      var on = btn.getAttribute("aria-pressed") === "true";
      btn.disabled = true; msg.textContent = "";
      mine().then(function (s) {
        return db().then(function (c) {
          return on ? c.from("saved_items").delete().eq("atlas", seg).eq("item", item) : c.from("saved_items").insert(rec);
        }).then(function (r) {
          if (r.error && !/duplicate/i.test(r.error.message || "")) throw r.error;
          on ? s.delete(item) : s.add(item);
          paint(btn, !on); msg.textContent = on ? "" : LIST[seg];
        });
      }).catch(function (e) { msg.textContent = (e && /1,000/.test(e.message || "")) ? e.message : W[3]; })
        .then(function () { btn.disabled = false; });
    });
  }
  // Atlas pages redraw on every address change; put the button back after they do.
  var go = function () { setTimeout(place, 30); };
  window.addEventListener("hashchange", go);
  var app = document.getElementById("app");
  if (app && window.MutationObserver) new MutationObserver(go).observe(app, { childList: true });
  go();
})();
