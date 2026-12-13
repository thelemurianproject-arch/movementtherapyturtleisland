/* Shared site bars for every atlas and the workout app.
   Top: the site header (logo + language) with the back strip right under it. Bottom: the site bar (Home, Community, Articles), always visible, same as the front door.
   Same origin: uses the front door's language setting (nfb-lang). Sets --fdbar (bottom bar height) and --fdtop (Home strip height) on <html> so pages can keep their own bottom bars above it. */
(function(){
  var T={en:["Home","Missions","Community","Articles"],es:["Inicio","Misiones","Comunidad","Artículos"],ht:["Akèy","Misyon","Kominote","Atik"],fr:["Accueil","Missions","Communauté","Articles"],he:["בית","משימות","קהילה","מאמרים"]};
  var l="en";try{l=localStorage.getItem("nfb-lang")||"en"}catch(e){}
  if(!T[l])l="en";
  var W=T[l],rtl=l==="he";
  var base=document.currentScript?document.currentScript.getAttribute("data-home")||"../":"../";
  var I={
    home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    missions:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    practitioners:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.500 3.500-5.500 6.500-5.500s5.500 2 6.500 5.500"/><circle cx="17" cy="9" r="2.800"/><path d="M16 14.600c2.800-.300 4.800 1.500 5.500 4.400"/>',
    articles:'<path d="M4 4.500h6a2 2 0 0 1 2 2V20a2 2 0 0 0-2-2H4z"/><path d="M20 4.500h-6a2 2 0 0 0-2 2V20a2 2 0 0 1 2-2h6z"/>'
  };
  var css=".fdtopwrap{position:sticky;top:0;z-index:50}"+
    ".fdhead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;background:#120d16;border-bottom:2px solid rgba(255,251,242,.18);color:#fffbf2}"+
    ".fdmark{display:flex;flex-direction:column;text-decoration:none;line-height:1;color:#fffbf2}.fdmark b{font:400 15px/1 'Archivo Black','Arial Black',sans-serif;letter-spacing:.02em;text-transform:uppercase}.fdmark span{font:400 11px/1 'Archivo Black','Arial Black',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#ffd400;margin-top:3px}"+
    ".fdlang{appearance:none;-webkit-appearance:none;background:#2b2233 url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23fffbf2' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E\") no-repeat right 10px center;color:#fffbf2;border:2px solid #fffbf2;border-radius:10px;font:700 14px Inter,Heebo,system-ui,sans-serif;padding:8px 30px 8px 12px;min-height:40px;margin:0}"+
    "[dir=rtl] .fdlang{padding:8px 12px 8px 30px;background-position:left 10px center}"+
    ".fdsr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}"+
    ".nfb-langs{display:none!important}"+
    ".fdatlas #app>.top,.fdatlas #app .top{display:none!important}"+
    ".fdhome{display:flex;align-items:center;min-height:44px;padding:0 14px;background:#0d0d0d;border-bottom:2px solid #f5f0e6}.fdhome a{display:inline-flex;align-items:center;min-height:44px;color:#f5f0e6;font:700 15px/1 Inter,system-ui,sans-serif;text-decoration:none;gap:6px}"+
    ".fdbar{position:fixed;left:0;right:0;bottom:0;z-index:60;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:#120d16;border-top:2px solid rgba(255,251,242,.22);padding:6px 4px calc(8px + env(safe-area-inset-bottom,0px));margin:0}"+
    ".fdbar a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:52px;padding:4px 0;border-radius:10px;color:#cfc4d6;font:700 10.5px/1.1 Inter,Heebo,system-ui,sans-serif;text-decoration:none;text-align:center}"+
    ".fdbar svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"+
    ".fdhome a:focus-visible,.fdbar a:focus-visible,.fdmark:focus-visible,.fdlang:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}"+
    "@media(min-width:721px){.fdbar{grid-auto-columns:max-content;justify-content:center;gap:6px;padding:6px 12px calc(6px + env(safe-area-inset-bottom,0px))}.fdbar a{flex-direction:row;min-height:44px;padding:8px 14px;font-size:14px;gap:8px}.fdbar svg{width:20px;height:20px}}";
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  // Same header as the front door on every page: logo + language, then the back strip right under it.
  var LN=[["en","English"],["es","Español"],["ht","Kreyòl"],["fr","Français"],["he","עברית"]];
  var LL={en:"Language",es:"Idioma",ht:"Lang",fr:"Langue",he:"שפה"};
  var top=document.createElement("div");top.className="fdtopwrap";
  var hd=document.createElement("header");hd.className="fdhead";hd.dir=rtl?"rtl":"ltr";
  hd.innerHTML='<a class="fdmark" href="'+base+'#home"><b>Movement Therapy</b><span>Turtle Island</span></a><div><label class="fdsr" for="fdlang">'+LL[l]+'</label><select id="fdlang" class="fdlang">'+LN.map(function(x){return '<option value="'+x[0]+'" lang="'+x[0]+'"'+(x[0]===l?" selected":"")+'>'+x[1]+'</option>';}).join("")+'</select></div>';
  hd.querySelector("select").addEventListener("change",function(ev){try{localStorage.setItem("nfb-lang",ev.target.value)}catch(e){}location.reload();});
  var d=document.createElement("nav");d.className="fdhome";d.setAttribute("aria-label",W[0]);
  d.dir=rtl?"rtl":"ltr";top.appendChild(hd);top.appendChild(d);
  // The top strip goes back one level: Restore atlases → Restore, Explore atlases → Explore, the workout app → Home.
  var PARENT={nutrient:"restore",plants:"restore",fish:"explore",water:"explore",animals:"explore",caves:"explore"};
  var PN={en:{restore:"Restore",explore:"Explore"},es:{restore:"Restaurar",explore:"Explorar"},ht:{restore:"Retabli",explore:"Eksplore"},fr:{restore:"Restaurer",explore:"Explorer"},he:{restore:"התחדשות",explore:"חקירה"}};
  var seg=(location.pathname.split("/").filter(Boolean).slice(-1)[0]||"").toLowerCase();
  if(/\.html?$/.test(seg)){seg=(location.pathname.split("/").filter(Boolean).slice(-2)[0]||"").toLowerCase();}
  var up=PARENT[seg];
  // Back strip (founder 2026-12-04): goes back one page at a time, to the page this tab was on before, and names it.
  // The pages visited in this tab are kept in sessionStorage "fd-trail" (the front door adds to it too).
  // Opened fresh with nothing before it: inside an atlas it goes to that atlas's home; on an atlas home, up to Restore/Explore.
  var AN={"en": {"nutrient": "Nutrient Atlas", "plants": "Native Plant Atlas", "fish": "Fish Migration Atlas", "water": "Water Atlas", "animals": "Land Animal Atlas", "caves": "Mountain & Cave Atlas"}, "es": {"nutrient": "Atlas de Nutrientes", "plants": "Atlas de Plantas Nativas", "fish": "Atlas de Migración de Peces", "water": "Atlas del Agua", "animals": "Atlas de Animales Terrestres", "caves": "Atlas de Montañas y Cuevas"}, "ht": {"nutrient": "Atlas Nitriman", "plants": "Atlas Plant Natif", "fish": "Atlas Migrasyon Pwason", "water": "Atlas Dlo", "animals": "Atlas Bèt Tè", "caves": "Atlas Mòn ak Twou Wòch"}, "fr": {"nutrient": "Atlas des nutriments", "plants": "Atlas des plantes indigènes", "fish": "Atlas des migrations de poissons", "water": "Atlas de l'eau", "animals": "Atlas des animaux terrestres", "caves": "Atlas des montagnes et des grottes"}, "he": {"nutrient": "אטלס הרכיבים התזונתיים", "plants": "אטלס הצמחים המקומיים", "fish": "אטלס נדידת הדגים", "water": "אטלס המים", "animals": "אטלס בעלי החיים ביבשה", "caves": "אטלס הרים ומערות"}};
  var arrow='<span aria-hidden="true">'+(rtl?"→":"←")+'</span> ';
  var esc=function(x){return String(x).replace(/[&<>"]/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m];});};
  var here=function(){var p=location.pathname.replace(/index\.html?$/,""),h=location.hash||"";return p+(h&&h!=="#home"?h:"");};
  var readT=function(){try{return JSON.parse(sessionStorage.getItem("fd-trail")||"[]");}catch(e){return [];}};
  var writeT=function(tr){try{sessionStorage.setItem("fd-trail",JSON.stringify(tr.slice(-50)));}catch(e){}};
  function step(){
    var cur=here(),tr=readT();
    var upd=false;try{upd=sessionStorage.getItem("fd-up")==="1";sessionStorage.removeItem("fd-up");}catch(e){}
    if(upd&&tr.length)tr[tr.length-1]={u:cur,t:""};   // went "up" from a page opened directly: replace, don't stack
    else if(tr.length>=2&&tr[tr.length-2].u===cur)tr.pop();
    else if(!tr.length||tr[tr.length-1].u!==cur)tr.push({u:cur,t:""});
    writeT(tr);return tr;
  }
  function nameOf(e){
    if(e.t)return e.t;
    var m=/^\/([a-z]+)\/(#.*)?$/.exec(e.u);
    if(m&&AN[l]&&AN[l][m[1]]&&!m[2])return AN[l][m[1]];
    if(/^\/#(restore|explore)$/.test(e.u))return PN[l][e.u.slice(2)];
    if(e.u==="/")return W[0];
    return ({en:"Back",es:"Atrás",ht:"Retounen",fr:"Retour",he:"חזרה"})[l]||"Back";
  }
  function strip(){
    var trk=!!up||seg==="train",tr=trk?step():readT(),h=(location.hash||"").replace(/^#/,""),inner=!!up&&h!==""&&h!=="home";
    var prev=tr.length>=2?tr[tr.length-2]:null;
    if(trk&&prev){d.innerHTML='<a href="'+esc(prev.u)+'" data-up="back">'+arrow+esc(nameOf(prev))+'</a>';}
    else if(inner&&/^cb-/.test(h)){d.innerHTML='<a href="#cb" data-up="cb">'+arrow+({en:"Caribbean",es:"Caribe",ht:"Karayib",fr:"Caraïbes",he:"הקריביים"}[l]||"Caribbean")+'</a>';}
    else if(inner){d.innerHTML='<a href="#home" data-up="atlas">'+arrow+((AN[l]||AN.en)[seg]||"Atlas")+'</a>';}
    else{d.innerHTML='<a href="'+base+'#'+(up||"home")+'" data-up="'+(up||"home")+'">'+arrow+(up?PN[l][up]:W[0])+'</a>';}
    if(trk){var cap=function(){var t=readT(),c=here(),top=t[t.length-1];if(!top)return;
      if(top.u!==c&&top.u.split("#")[0]===c.split("#")[0])top.u=c;   // the app swapped its own address without a page change
      var h1=document.querySelector("#app h1")||[].filter.call(document.querySelectorAll("main h1"),function(x){return x.offsetParent!==null;})[0];
      if(top.u===c&&h1){var x=(h1.textContent||"").trim().replace(/\s+/g," ").slice(0,60);if(x){top.t=x.charAt(0).toUpperCase()+x.slice(1);writeT(t);}}};
      setTimeout(cap,150);setTimeout(cap,900);}
  }
  d.addEventListener("click",function(ev){
    var a=ev.target.closest&&ev.target.closest('a[data-up="back"]');
    if(a&&history.length>1){ev.preventDefault();history.back();}
    var u=ev.target.closest&&ev.target.closest('a[data-up="atlas"],a[data-up="cb"]');
    if(u){ev.preventDefault();try{sessionStorage.setItem("fd-up","1");}catch(e){}location.replace(u.getAttribute("href"));}
  });
  strip(); if(up){document.documentElement.classList.add("fdatlas");} if(up||seg==="train"){window.addEventListener("hashchange",strip);}
  var b=document.createElement("nav");b.className="fdbar";b.dir=rtl?"rtl":"ltr";b.setAttribute("aria-label",W.join(" · "));
  var R=[["home","home"],["missions","missions"],["practitioners","practitioners"],["articles","articles"]];
  b.innerHTML=R.map(function(r,i){return '<a href="'+base+'#'+r[0]+'" data-route="'+r[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+I[r[1]]+'</svg><span>'+W[i]+'</span></a>';}).join("");
  function mount(){
    document.body.insertBefore(top,document.body.firstChild);
    document.body.appendChild(b);
    var root=document.documentElement;
    function size(){var h=b.offsetHeight;root.style.setProperty("--fdbar",h+"px");root.style.setProperty("--fdtop",top.offsetHeight+"px");document.body.style.paddingBottom=(h+8)+"px";}
    size();window.addEventListener("resize",size);
  }
  // Remember this place so opening the site fresh brings them back here (sign-in links and other tokens are never stored).
  function remember(){try{var h=location.hash||"";if(!/^#[A-Za-z0-9_-]*$/.test(h))h="";localStorage.setItem("fd-last",seg+"/"+h);}catch(e){}}
  if(seg&&/^[a-z]+$/.test(seg)){remember();window.addEventListener("hashchange",remember);}
  if(document.body){mount();}else{document.addEventListener("DOMContentLoaded",mount);}
})();
