/* Atlases: Caribbean area (Rule 5). One shared view; each atlas supplies its own caribbean.json.
   Tropical calendar, local names first, humanitarian wording only. */
(function(){
var CB=null,ES=null,TRS={},isl="",app;
var RG=[["pr-cordillera-central","pr","Cordillera Central & Sierra de Cayey","Cordillera Central y Sierra de Cayey","Cordillera Central et Sierra de Cayey","Cordillera Central ak Sierra de Cayey","Cordillera Central ו-Sierra de Cayey"],["pr-luquillo","pr","Sierra de Luquillo (El Yunque)","Sierra de Luquillo (El Yunque)","Sierra de Luquillo (El Yunque)","Sierra de Luquillo (El Yunque)","Sierra de Luquillo (El Yunque)"],["pr-northern-karst","pr","Northern karst","Carso del norte","Karst du nord","Zòn kalkè nan nò","הקארסט הצפוני"],["pr-north-coast","pr","Northern & eastern coastal plain","Llano costero del norte y del este","Plaine côtière du nord et de l'est","Plèn kotyè nò ak lès","מישור החוף הצפוני והמזרחי"],["pr-south-coast","pr","Southern coastal plain & dry forest","Llano costero del sur y bosque seco","Plaine côtière du sud et forêt sèche","Plèn kotyè sid ak forè sèk","מישור החוף הדרומי והיער היבש"],["pr-west","pr","Western valleys & coast","Valles y costa del oeste","Vallées et côte de l'ouest","Vale ak kòt lwès","העמקים והחוף המערבי"],["pr-vieques-culebra","pr","Vieques & Culebra","Vieques y Culebra","Vieques et Culebra","Vieques ak Culebra","Vieques ו-Culebra"],["pr-mona","pr","Mona, Monito & Desecheo","Mona, Monito y Desecheo","Mona, Monito et Desecheo","Mona, Monito ak Desecheo","Mona, Monito ו-Desecheo"],["vi-st-thomas","vi","St. Thomas & Water Island","St. Thomas y Water Island","St. Thomas et Water Island","St. Thomas ak Water Island","St. Thomas ו-Water Island"],["vi-st-john","vi","St. John","St. John","St. John","St. John","St. John"],["vi-st-croix","vi","St. Croix & its cays","St. Croix y sus cayos","St. Croix et ses îlots","St. Croix ak ti zile li yo","St. Croix והאיונים שלה"]];
var rg="";
var UI={"cb":["Caribbean","Caribe","Caraïbes","Karayib","הקריביים"],"atlas":["Atlas","Atlas","Atlas","Atlas","אטלס"],"seasons":["Tropical seasons","Estaciones tropicales","Saisons tropicales","Sezon twopikal","עונות טרופיות"],"dry":["Dry season","Temporada seca","Saison sèche","Sezon sèk","העונה היבשה"],"wet":["Wet season","Temporada de lluvias","Saison des pluies","Sezon lapli","עונת הגשמים"],"hur":["Hurricane season","Temporada de huracanes","Saison des ouragans","Sezon siklòn","עונת ההוריקנים"],"island":["Island","Isla","Île","Zile","אי"],"region":["Region","Región","Région","Rejyon","אזור"],"regions":["Regions","Regiones","Régions","Rejyon","אזורים"],"allr":["All regions","Todas las regiones","Toutes les régions","Tout rejyon yo","כל האזורים"],"both":["Both island groups","Ambos grupos de islas","Les deux groupes d'îles","Toude gwoup zile yo","שתי קבוצות האיים"],"live":["Check live","Ver en vivo","Voir en direct","Gade an dirèk","בדיקה בזמן אמת"],"anc":["Ancestral knowledge","Saber ancestral","Savoir ancestral","Konesans zansèt","ידע אבות"],"photo":["Photo","Foto","Photo","Foto","צילום"],"year":["Through the year","Durante el año","Au fil de l'année","Pandan ane a","לאורך השנה"],"know":["What to know","Lo que hay que saber","À savoir","Sa pou konnen","מה כדאי לדעת"],"care":["Take care","Cuidado","Prudence","Fè atansyon","זהירות"],"src":["Sources","Fuentes","Sources","Sous","מקורות"],"none":["No entries for this region yet.","Todavía no hay entradas para esta región.","Pas encore d'entrées pour cette région.","Poko gen antre pou rejyon sa a.","עדיין אין רשומות לאזור הזה."],"taino":["Credited to the Taíno people. Drawn from published archaeology, history and language records; not yet reviewed by Taíno organizations.","Se atribuye al pueblo Taíno. Tomado de registros publicados de arqueología, historia y lengua; aún no revisado por organizaciones Taíno.","Attribué au peuple Taíno. Tiré de travaux publiés d'archéologie, d'histoire et de langue ; pas encore relu par des organisations Taíno.","Se pèp Taíno a ki gen merit la. Sa soti nan dokiman ki pibliye sou akeyoloji, istwa ak lang; òganizasyon Taíno yo poko revize li.","מיוחס לעם Taíno. נלקח מתיעוד שפורסם בארכאולוגיה, היסטוריה ושפה; טרם נבדק על ידי ארגוני Taíno."],"mn":[["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],["Jan","Fév","Mar","Avr","Mai","Jui","Jul","Aoû","Sep","Oct","Nov","Déc"],["Jan","Fev","Mas","Avr","Me","Jen","Jiy","Out","Sep","Okt","Nov","Des"],["ינו","פבר","מרץ","אפר","מאי","יונ","יול","אוג","ספט","אוק","נוב","דצמ"]]};var LI={"en":0,"es":1,"fr":2,"ht":3,"he":4};function li(){var l=LI[lang()];return l==null?0:l}function T(k){return UI[k][li()]}
var PL={"Puerto Rico and Virgin Islands":["Puerto Rico and Virgin Islands","Puerto Rico y las Virgin Islands","Puerto Rico et les Virgin Islands","Puerto Rico ak Virgin Islands","Puerto Rico ו-Virgin Islands"],"Published for the species":["Published for the species","Publicado para la especie","Publié pour l'espèce","Pibliye pou espès la","פורסם עבור המין"],"Caribbean":["Caribbean","Caribe","Caraïbes","Karayib","הקריביים"],"St. Croix (early record)":["St. Croix (early record)","St. Croix (registro antiguo)","St. Croix (ancien relevé)","St. Croix (ansyen dosye)","St. Croix (תיעוד מוקדם)"],"Buck Island and St. Croix":["Buck Island and St. Croix","Buck Island y St. Croix","Buck Island et St. Croix","Buck Island ak St. Croix","Buck Island ו-St. Croix"],"Studied in Puerto Rico":["Studied in Puerto Rico","Estudiado en Puerto Rico","Étudié à Puerto Rico","Etidye nan Puerto Rico","נחקר ב-Puerto Rico"]};function PLc(s){return PL[s]?PL[s][li()]:s}

function rgName(id){for(var i=0;i<RG.length;i++)if(RG[i][0]===id)return RG[i][2+li()]||RG[i][2];return id}

function lang(){return (document.documentElement.getAttribute("lang")||"en").slice(0,2)}
function es(){var l=lang();ES=TRS[l]||null;return l!=="en"&&ES}
function M(k,d){return es()&&ES.meta[k]!=null?ES.meta[k]:d}
function tx(x){var t=es()&&ES.entries[x.id];if(!t)return x;var y=JSON.parse(JSON.stringify(x));["intro","status","kind","local","n"].forEach(function(k){if(t[k]!=null)y[k]=t[k]});if(t.pill)y.pill=[t.pill,x.pill[1]];if(t.facts)y.facts=x.facts.map(function(f,i){return t.facts[i]?[t.facts[i][0],t.facts[i][1],f[2]]:f});if(t.cal)y.cal=x.cal.map(function(c,i){return t.cal[i]?[t.cal[i][0],c[1],t.cal[i][1],t.cal[i][2]]:c});if(t.kindly)y.kindly=t.kindly;if(t.warn&&x.warn&&t.warn.length===x.warn.length)y.warn=t.warn;if(t.anc&&x.anc)y.anc=x.anc.map(function(q,i){return t.anc[i]?[t.anc[i],q[1]]:q});y._es=1;if(!t.facts&&ES.meta.contentNote)y._cn=ES.meta.contentNote;return y}
function ancBlock(a,srcs,empty){if(!a||!a.length)return '<p class="note">'+e(empty)+"</p>";
return '<div class="card cbtbl">'+a.map(function(f){return '<div class="cbf"><span>'+e(f[0])+"</span><small>"+e(f[1])+"</small></div>"}).join("")+"</div>"
+'<p style="font-size:13px">'+e(T("taino"))+'</p>'
+(es()?'<p style="font-size:13px;font-style:italic">'+e(ES.meta.ancNote)+"</p>":"")
+(srcs&&srcs.length?'<ul class="srcs">'+srcs.map(function(x){return '<li><a href="'+e(x[1])+'">'+e(x[0])+"</a></li>"}).join("")+"</ul>":"")}
function wnote(){return es()?'<p style="font-size:13px;font-style:italic">'+e(ES.meta.warnNote)+"</p>":""}
var NAMES=["Caribbean","Caribe","Karayib","Caraïbes","הקריביים"];
var MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var DRY=[11,0,1,2],WET=[3,4,5,6,7,8,9,10],HUR=[5,6,7,8,9,10];
var e=function(s){return String(s).replace(/[&<>"]/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
var css=document.createElement("style");
css.textContent=".cbf{display:flex;flex-direction:column;gap:2px;padding:12px 16px;border-top:2px solid #111}.cbf:first-child{border-top:0}.cbf small{font-size:12.5px;opacity:.8;font-style:italic}"
+".cbbar{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px}.cbbar i{height:20px;border:2px solid #111;border-radius:6px;background:#fff}.cbbar span{font-size:11px;font-weight:700;text-align:center}"
+".cbrow{display:flex;flex-direction:column;gap:4px}.cbrow b{font-size:14px}.cbrow small{font-size:12.5px;opacity:.8}"
+".cb-dry{background:#FFD400!important}.cb-wet{background:#00B8F0!important}.cb-hur{background:#FF5FB0!important}.cb-ev{background:#7BD88F!important}"
+".cbloc{font-family:var(--disp);text-transform:uppercase;font-size:19px;line-height:1.1;overflow-wrap:anywhere}.cbtbl{padding:0;overflow:hidden}";
document.head.appendChild(css);
function bar(months,cls){return '<div class="cbbar">'+MN.map(function(m,i){return '<i class="'+(months.indexOf(i)>=0?cls:"")+'"></i>'}).join("")+"</div>"}
function head(){return '<div class="cbbar">'+T("mn").map(function(m){return "<span>"+m+"</span>"}).join("")+"</div>"}
function seasons(){return '<div class="sec"><h2>'+T("seasons")+'</h2><div class="card strip" style="display:flex;flex-direction:column;gap:10px">'+head()
 +'<div class="cbrow"><b>'+T("dry")+'</b>'+bar(DRY,"cb-dry")+"</div>"
 +'<div class="cbrow"><b>'+T("wet")+'</b>'+bar(WET,"cb-wet")+"</div>"
 +'<div class="cbrow"><b>'+T("hur")+'</b>'+bar(HUR,"cb-hur")+"</div>"
 +'<p style="font-size:13px">'+e(M("seasonsText","The islands have no spring, summer, fall and winter. The driest months are usually December to March, rain is most regular from April to November, and hurricane season runs June 1 to November 30. The rainforest of El Yunque gets rain all year."))+'</p></div></div>'}
function top(back){return '<div class="top">'+(back?'<a class="back" href="#cb">&larr; '+T("cb")+'</a>':'<a class="back" href="#home">&larr; '+T("atlas")+'</a>')+'<a class="logo" href="#cb">'+T("cb")+'</a></div>'}
function pills(x){return '<span class="pill '+(x.pill[1]||"")+'">'+e(x.pill[0])+'</span><span class="pill">'+e(x.kind)+"</span>"+x.isl.map(function(i){return '<span class="pill">'+(i==="pr"?"Puerto Rico":"U.S. Virgin Islands")+"</span>"}).join("")}
function facts(a){return '<div class="card cbtbl">'+a.map(function(f){return '<div class="cbf"><strong>'+e(f[0])+"</strong><span>"+e(f[1])+"</span><small>"+e(f[2])+"</small></div>"}).join("")+"</div>"}
function ul(a){return "<ul>"+a.map(function(t){return "<li>"+e(t)+"</li>"}).join("")+"</ul>"}
function list(){
  var L=CB.entries.filter(function(x){return (!isl||x.isl.indexOf(isl)>=0)&&(!rg||(x.rg||[]).indexOf(rg)>=0)}).map(tx);
  var RS=RG.filter(function(r){return !isl||r[1]===isl});
  var chip=function(on,l,v){return '<button class="chip '+(on?"on":"")+'" aria-pressed="'+on+'" data-cbi="'+v+'">'+l+"</button>"};
  app.innerHTML='<div data-cb hidden></div>'+top()
  +'<div class="sec"><h1>'+T("cb")+'</h1><p>'+e(M("about",CB.about))+'</p><p class="note"><strong>'+e(M("firstSet","First set."))+'</strong> '+e(M("pilot",CB.pilot))+"</p></div>"
  +'<div class="sec"><p class="eyebrow">'+T("island")+'</p><div class="chips">'+chip(!isl,T("both"),"")+chip(isl==="pr","Puerto Rico","pr")+chip(isl==="vi","U.S. Virgin Islands","vi")+"</div></div>"
  +'<div class="sec"><p class="eyebrow">'+T("region")+'</p><div class="chips"><button class="chip '+(!rg?"on":"")+'" data-cbr="">'+T("allr")+'</button>'+RS.map(function(r){return '<button class="chip '+(rg===r[0]?"on":"")+'" aria-pressed="'+(rg===r[0])+'" data-cbr="'+r[0]+'">'+e(rgName(r[0]))+"</button>"}).join("")+"</div>"+(L.length?"":'<p class="note">'+e(T("none"))+"</p>")+"</div>"
  +(CB.health?'<div class="card warn sec"><h2>'+e(M("healthTitle",CB.healthTitle))+'</h2>'+wnote()+'<ul>'+CB.health.map(function(h,i){return '<li>'+e((es()&&ES.meta.health&&ES.meta.health[i])||h[0])+' <small>('+e(h[1])+')</small></li>'}).join('')+'</ul>'+(CB.healthSrc?'<ul class="srcs">'+CB.healthSrc.map(function(x){return '<li><a href="'+e(x[1])+'">'+e(x[0])+'</a></li>'}).join('')+'</ul>':'')+'</div>':'')
  +seasons()
  +'<div class="sec"><div class="list">'+L.map(function(x){return '<a class="card item'+(x.img?' has':'')+'" href="#cb-'+x.id+'">'+(x.img?'<img class="thumb" src="'+e(x.img.src)+'" alt="'+e(x.n)+'" loading="lazy"><div>':'')+'<div class="hd"><span class="cbloc">'+e(x.local||x.n)+'</span><span class="pill '+(x.pill[1]||"")+'">'+e(x.pill[0])+"</span></div>"+(x.local&&x.local!==x.n?"<p><strong>"+e(x.n)+"</strong></p>":"")+(x.sci?'<p class="sci">'+e(x.sci)+"</p>":"")+"<p>"+e(x.intro)+"</p>"+(x.img?"</div>":"")+"</a>"}).join("")+"</div></div>"
  +(CB.live&&CB.live.length?'<div class="sec"><p class="eyebrow">'+T("live")+'</p><div class="links">'+CB.live.map(function(l){return '<a class="btn" href="'+e(l[1])+'">'+e(l[0])+'<span aria-hidden="true">&rarr;</span></a>'}).join("")+"</div></div>":"")
  +'<div class="sec"><h2>'+T("anc")+'</h2>'+ancBlock(es()&&ES.meta.anc?CB.anc.map(function(q,i){return ES.meta.anc[i]?[ES.meta.anc[i],q[1]]:q}):CB.anc,CB.ancSrc,M("ancList","Nothing added yet beyond names in use. Taíno and other Caribbean knowledge will come only from published, named sources, credited to the specific people."))+'</div>'
  +'<div class="note"><p>'+e(M("foot",CB.foot))+"</p>"+wnote()+"</div>";
  [].forEach.call(app.querySelectorAll("[data-cbr]"),function(b){b.onclick=function(){rg=b.getAttribute("data-cbr");var y=window.scrollY;list();window.scrollTo(0,y)}});
  [].forEach.call(app.querySelectorAll("[data-cbi]"),function(b){b.onclick=function(){isl=b.getAttribute("data-cbi");if(rg&&rg.indexOf(isl)!==0)rg="";var y=window.scrollY;list();window.scrollTo(0,y)}});
}
function detail(id){
  var x=null;CB.entries.forEach(function(q){if(q.id===id)x=q}); if(!x) return list(); x=tx(x);
  app.innerHTML='<div data-cb hidden></div>'+top(1)
  +'<div class="card hero c">'+(x.img?'<div class="ph"><img src="'+e(x.img.src)+'" alt="'+e(x.n)+(x.sci?', '+e(x.sci):'')+'"></div>':'')+'<div class="chips" style="gap:6px">'+pills(x)+'</div><h1 style="overflow-wrap:anywhere">'+e(x.local||x.n)+"</h1>"+(x.local&&x.local!==x.n?"<p><strong>"+e(x.n)+"</strong></p>":"")+(x.sci?'<p class="sci">'+e(x.sci)+"</p>":"")+"<p>"+e(x.intro)+"</p>"+((x.rg&&x.rg.length)?'<p style="font-size:13px"><strong>'+T("regions")+':</strong> '+x.rg.map(function(r){return e(rgName(r))}).join(" · ")+"</p>":"")+(x._cn?'<p style="font-size:13px;font-style:italic">'+e(x._cn)+"</p>":"")+"</div>"+(x.img?'<p class="cred">'+T("photo")+': <a href="'+e(x.img.link)+'">'+e(x.img.credit)+'</a>, via Wikimedia Commons</p>':'')
  +(x.status?'<div class="card sec"><h2>'+e(x.pill[0])+"</h2><p>"+e(x.status)+"</p></div>":"")
  +(x.cal&&x.cal.length?'<div class="sec"><h2>'+T("year")+'</h2><div class="card strip" style="display:flex;flex-direction:column;gap:10px">'+head()+x.cal.map(function(c){return '<div class="cbrow"><b>'+e(c[0])+"</b><small>"+e(c[2])+" · <em>"+e(PLc(c[3]))+"</em></small>"+bar(c[1],"cb-ev")+"</div>"}).join("")+'<div class="cbrow"><b>'+T("wet")+'</b>'+bar(WET,"cb-wet")+'</div><div class="cbrow"><b>'+T("hur")+'</b>'+bar(HUR,"cb-hur")+"</div></div></div>":"")
  +'<div class="sec"><h2>'+T("know")+'</h2>'+facts(x.facts)+"</div>"
  +(x.warn&&x.warn.length?'<div class="card warn sec"><h2>'+T("care")+'</h2>'+wnote()+ul(x.warn)+"</div>":"")
  +(x.kindly&&x.kindly.length?'<div class="sec"><h2>'+e(M("kindTitle",CB.kindTitle||"Harvest kindly"))+'</h2>'+ul(x.kindly)+"</div>":"")
  +'<div class="sec"><h2>'+T("anc")+'</h2>'+ancBlock(x.anc,null,M("ancEntry","Nothing added yet."))+'</div>'
  +'<div class="sec"><h2>'+T("src")+'</h2><ul class="srcs">'+x.src.map(function(s){return '<li><a href="'+e(s[1])+'">'+e(s[0])+"</a></li>"}).join("")+'</ul><p style="font-size:13px">'+e(M("checked","Checked 24 November 2026."))+'</p></div>'
  +'<div class="note"><p>'+e(M("foot",CB.foot))+"</p>"+wnote()+"</div>";
  window.scrollTo(0,0);
}
function check(){
  if(!app||!CB) return;
  var h=location.hash;
  if(h.indexOf("#cb")===0){ if(!app.querySelector("[data-cb]")){ if(h.length>4) detail(h.slice(4)); else list(); } return; }
  [].forEach.call(app.querySelectorAll("span.chip.off"),function(s){
    var t=s.textContent||""; for(var i=0;i<NAMES.length;i++){ if(t.indexOf(NAMES[i])===0){ var a=document.createElement("a");a.className="chip";a.href="#cb";a.innerHTML="Caribbean<small>PR · VI</small>";s.parentNode.replaceChild(a,s);break } }
  });
}
function start(){app=document.getElementById("app"); if(!app) return;
  Promise.all(["es","ht","fr","he"].map(function(l){return fetch("caribbean."+l+".json").then(function(r){return r.ok?r.json():null}).then(function(d){if(d)TRS[l]=d}).catch(function(){})})).then(function(){return fetch("caribbean.json")}).then(function(r){return r.json()}).then(function(d){CB=d; new MutationObserver(function(){Promise.resolve().then(check)}).observe(app,{childList:true,subtree:true}); window.addEventListener("hashchange",function(){setTimeout(check,0)}); check()}).catch(function(){});
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
})();
