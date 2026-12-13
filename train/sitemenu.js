/* Site menu (☰) in the header next to the language picker, on the front door and the atlases (founder 2026-12-11).
   Holds the three paths (Train, Restore, Explore) and then the member pages.
   Signed in or not is read from the app's saved sign-in on this phone; Admin shows only if the app has confirmed
   this person is the admin. The list is built each time it opens, so it always follows the current language. */
(function () {
  var seg = (location.pathname.split("/").filter(Boolean)[0] || "");
  var base = seg ? "../" : "";
  var T = {
    en: { train: "Train", restore: "Restore", explore: "Explore", menu: "Menu", me: "My home", mine: "My workouts", saved: "My saved", acct: "Account", admin: "Admin", signin: "Sign in" },
    es: { train: "Entrenar", restore: "Restaurar", explore: "Explorar", menu: "Menú", me: "Mi inicio", mine: "Mis entrenamientos", saved: "Mis guardados", acct: "Cuenta", admin: "Administración", signin: "Iniciar sesión" },
    ht: { train: "Antrene", restore: "Retabli", explore: "Eksplore", menu: "Meni", me: "Lakay mwen", mine: "Antrennman mwen", saved: "Sa m kenbe", acct: "Kont", admin: "Administrasyon", signin: "Konekte" },
    fr: { train: "S'entraîner", restore: "Restaurer", explore: "Explorer", menu: "Menu", me: "Mon accueil", mine: "Mes entraînements", saved: "Mes enregistrements", acct: "Compte", admin: "Administration", signin: "Se connecter" },
    he: { train: "אימון", restore: "התחדשות", explore: "חקירה", menu: "תפריט", me: "הבית שלי", mine: "האימונים שלי", saved: "השמורים שלי", acct: "חשבון", admin: "ניהול", signin: "התחברות" }
  };
  var lang = function () { try { return localStorage.getItem("nfb-lang") || "en"; } catch (e) { return "en"; } };
  var has = function (k) { try { return !!localStorage.getItem(k); } catch (e) { return false; } };

  var css = document.createElement("style");
  css.textContent =
    ".fdmenuwrap{position:relative;display:flex;flex-wrap:nowrap;align-items:center;gap:8px;flex:none;min-width:0}.fdmenuwrap>*{flex:none}" +
    "@media (max-width:374px){.fdmenuwrap select{max-width:112px;font-size:14px!important;padding-inline-start:10px!important}.fdmenubtn{width:40px;height:40px}header.top .mark b,.fdmark b{font-size:13px}header.top .mark span,.fdmark span{font-size:10px}}" +
    ".fdmenubtn{flex:none;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border:2px solid #fffbf2;border-radius:10px;background:#2b2233;color:#fffbf2;cursor:pointer;padding:0}" +
    ".fdmenubtn svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}" +
    ".fdmenubtn:focus-visible,.fdmenu a:focus-visible{outline:3px solid #ffd400;outline-offset:2px}" +
    ".fdmenu{position:absolute;top:calc(100% + 10px);inset-inline-end:0;z-index:300;min-width:240px;max-width:calc(100vw - 24px);background:#1c1622;border:2px solid #fffbf2;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.5);padding:6px;margin:0;list-style:none}" +
    ".fdmenu[hidden]{display:none}" +
    ".fdmenu a{display:flex;align-items:center;min-height:46px;padding:8px 14px;border-radius:10px;color:#fffbf2;text-decoration:none;font:700 16px/1.2 Inter,Heebo,system-ui,sans-serif}" +
    ".fdmenu a:hover{background:rgba(255,251,242,.1)}" +
    ".fdmenu .sep{height:1px;margin:6px 8px;background:rgba(255,251,242,.2)}";
  document.head.appendChild(css);

  function items() {
    var w = T[lang()] || T.en, inn = has("sb-uipuvsrunpnxkjscggnt-auth-token");
    var L = [["train", "#train"], ["restore", "#restore"], ["explore", "#explore"], null];
    if (inn) { L.push(["me", "train/#me"], ["mine", "train/#mine"], ["saved", "train/#saved"], ["acct", "train/#account"]); if (has("nffb-admin")) L.push(["admin", "train/#admin"]); }
    else L.push(["signin", "train/#account"]);
    return L.map(function (x) { return x ? '<li><a href="' + base + x[1] + '">' + w[x[0]] + "</a></li>" : '<li class="sep" role="separator"></li>'; }).join("");
  }

  function mount(header) {
    if (header.querySelector(".fdmenubtn")) return;
    var right = header.querySelector(".langs") || (header.querySelector("select") || {}).parentNode || header;
    var wrap = document.createElement("div"); wrap.className = "fdmenuwrap";
    right.parentNode.insertBefore(wrap, right); wrap.appendChild(right);
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "fdmenubtn"; btn.id = "fdmenubtn";
    btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "fdmenu");
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    var list = document.createElement("ul"); list.className = "fdmenu"; list.id = "fdmenu"; list.hidden = true;
    wrap.appendChild(btn); wrap.appendChild(list);
    var label = function () { btn.setAttribute("aria-label", (T[lang()] || T.en).menu); };
    label();
    function set(open) {
      if (open) { list.innerHTML = items(); label(); }
      list.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { var a = list.querySelector("a"); if (a) a.focus(); }
    }
    btn.addEventListener("click", function (ev) { ev.stopPropagation(); set(list.hidden); });
    document.addEventListener("click", function (ev) { if (!list.hidden && !wrap.contains(ev.target)) set(false); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !list.hidden) { set(false); btn.focus(); } });
    list.addEventListener("click", function (ev) { if (ev.target.closest("a")) set(false); });
    var sel = header.querySelector("select"); if (sel) sel.addEventListener("change", function () { setTimeout(label, 50); });
  }

  function find() { return document.querySelector("header.top") || document.querySelector(".fdhead"); }
  var h = find();
  if (h) mount(h);
  else {
    var tries = 0, t = setInterval(function () { var x = find(); if (x || ++tries > 40) { clearInterval(t); if (x) mount(x); } }, 50);
  }
})();
