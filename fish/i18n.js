/* Atlases: language switch (Rule 4). English is the base; interface text is translated here.
   Content (descriptions, place names, warnings) stays English until fluent-reviewed translations are added. */
(function(){
var LANGS=[["en","English"],["es","Español"],["ht","Kreyòl"],["fr","Français"],["he","עברית"]];
var CODES=LANGS.map(function(l){return l[0]});
var L="en";
try{L=localStorage.getItem("nfb-lang")||""}catch(e){}
if(CODES.indexOf(L)<0){var n=(navigator.language||"en").slice(0,2).toLowerCase();if(n==="iw")n="he";L=CODES.indexOf(n)>=0?n:"en"}

/* [es, ht, fr, he] */
var D={
"Passing along the coast":["Pasando por la costa","Y ap pase sou kòt la","De passage le long de la côte","עוברים לאורך החוף"],
"Don't confuse them with":["No lo confunda con", "Pa konfonn li ak", "Ne le confondez pas avec", "אל תבלבלו אותו עם"],
"Before you eat them":["Antes de comerlo","Anvan ou manje l","Avant de le manger","לפני שאוכלים"],
"How they formed":["Cómo se formó","Kijan li fòme","Comment elle s'est formée","איך נוצרה"],
"How to know them":["Cómo reconocerlo","Kijan pou rekonèt li","Comment le reconnaître","איך לזהות"],
"How to prepare them":["Cómo prepararlo","Kijan pou prepare l","Comment le préparer","איך להכין"],
"Their life":["Su vida","Lavi li","Sa vie","מחזור החיים"],
"Their place on the land":["Su lugar en la tierra","Plas li sou tè a","Sa place sur la terre","מקומו בטבע"],
"Springs they feed on the Suwannee":["Manantiales que alimenta en el Suwannee","Sous li bay dlo sou Suwannee a","Sources qu'il alimente sur la Suwannee","מעיינות שהוא מזין לאורך הסוואני"],
"Where they grow in the Southeast":["Dónde crece en el Sureste","Kote li pouse nan Sidès","Où elle pousse dans le Sud-Est","היכן הוא גדל בדרום-מזרח"],
"Where they live":["Dónde vive","Kote li viv","Où il vit","היכן הוא חי"],
"Where they travel":["Por dónde viajan","Kote yo vwayaje","Où ils voyagent","לאן הם נודדים"],
"Data gap.":["Falta de datos.", "Done ki manke.", "Donnée manquante.", "פער בנתונים."],
"Source:":["Fuente:", "Sous:", "Source :", "מקור:"],
"Same species":["Misma especie", "Menm espès", "Même espèce", "אותו מין"],
"Close relative: eel, mixed species":["Pariente cercano: anguila, especies mezcladas", "Fanmi pwòch: zangi, espès melanje", "Proche parent : anguille, espèces mélangées", "קרוב: צלופח, מינים מעורבים"],
"Per 100 g raw edible portion":["Por 100 g de porción comestible cruda", "Pou 100 g pòsyon kri ki bon pou manje", "Pour 100 g de partie comestible crue", "ל-100 g של החלק האכיל, נא"],
"Per 100 g":["Por 100 g", "Pou 100 g", "Pour 100 g", "ל-100 g"],
"Energy":["Energía", "Enèji", "Énergie", "אנרגיה"],
"Protein":["Proteína", "Pwoteyin", "Protéines", "חלבון"],
"Fat":["Grasa", "Grès", "Lipides", "שומן"],
"Energy, raw":["Energía, crudo", "Enèji, kri", "Énergie, cru", "אנרגיה, נא"],
"Protein, raw":["Proteína, crudo", "Pwoteyin, kri", "Protéines, cru", "חלבון, נא"],
"Fat, raw":["Grasa, crudo", "Grès, kri", "Lipides, cru", "שומן, נא"],
"EPA, cooked (dry heat)":["EPA, cocido (calor seco)", "EPA, kwit (chalè sèk)", "EPA, cuit (chaleur sèche)", "EPA, מבושל (חום יבש)"],
"DHA, cooked (dry heat)":["DHA, cocido (calor seco)", "DHA, kwit (chalè sèk)", "DHA, cuit (chaleur sèche)", "DHA, מבושל (חום יבש)"],
"USDA has no separate entry for American eel. Values read from published copies of the USDA record; due a direct re-check against FoodData Central.":["El USDA no tiene una entrada aparte para la anguila americana. Valores leídos de copias publicadas del registro del USDA; pendientes de una nueva revisión directa en FoodData Central.", "USDA pa gen yon antre apa pou zangi ameriken. Valè yo li nan kopi pibliye dosye USDA a; yo dwe retcheke yo dirèkteman nan FoodData Central.", "L'USDA n'a pas de fiche distincte pour l'anguille d'Amérique. Valeurs lues dans des copies publiées de la fiche de l'USDA ; à revérifier directement dans FoodData Central.", "ל-USDA אין רשומה נפרדת לצלופח האמריקאי. הערכים נקראו מעותקים מפורסמים של רשומת USDA; ממתינים לבדיקה ישירה חוזרת ב-FoodData Central."],
"Values read from published copies of the USDA records; due a direct re-check against FoodData Central.":["Valores leídos de copias publicadas de los registros del USDA; pendientes de una nueva revisión directa en FoodData Central.", "Valè yo li nan kopi pibliye dosye USDA yo; yo dwe retcheke yo dirèkteman nan FoodData Central.", "Valeurs lues dans des copies publiées des fiches de l'USDA ; à revérifier directement dans FoodData Central.", "הערכים נקראו מעותקים מפורסמים של רשומות USDA; ממתינים לבדיקה ישירה חוזרת ב-FoodData Central."],

"Check today's reading on the river gauges.":["Revise la lectura de hoy en los medidores del río.", "Tcheke mezi jodi a sou jòj larivyè yo.", "Consultez le relevé du jour aux stations de mesure de la rivière.", "בדקו את קריאת היום במדי הנהר."],
"Checked 24 November 2026.":["Revisado el 24 de noviembre de 2026.", "Tcheke 24 novanm 2026.", "Vérifié le 24 novembre 2026.", "נבדק ב-24 בנובמבר 2026."],
"Checked 25 November 2026.":["Revisado el 25 de noviembre de 2026.", "Tcheke 25 novanm 2026.", "Vérifié le 25 novembre 2026.", "נבדק ב-25 בנובמבר 2026."],
"Checked 26 November 2026.":["Revisado el 26 de noviembre de 2026.", "Tcheke 26 novanm 2026.", "Vérifié le 26 novembre 2026.", "נבדק ב-26 בנובמבר 2026."],
"Checked 27 November 2026.":["Revisado el 27 de noviembre de 2026.", "Tcheke 27 novanm 2026.", "Vérifié le 27 novembre 2026.", "נבדק ב-27 בנובמבר 2026."],
"Checked 28 November 2026.":["Revisado el 28 de noviembre de 2026.", "Tcheke 28 novanm 2026.", "Vérifié le 28 novembre 2026.", "נבדק ב-28 בנובמבר 2026."],
"Don't confuse it with":["No lo confunda con", "Pa konfonn li ak", "Ne le confondez pas avec", "אל תבלבלו אותו עם"],
"Nothing added yet. Entries come only from published, named sources and are credited to the specific nation.":["Aún no se ha añadido nada. Las entradas vienen solo de fuentes publicadas y con nombre, y se atribuyen a la nación concreta.", "Poko gen anyen ki ajoute. Antre yo soti sèlman nan sous ki pibliye epi ki gen non, epi yo bay nasyon presi a kredi.", "Rien d'ajouté pour l'instant. Les entrées viennent seulement de sources publiées et nommées, et sont attribuées à la nation précise.", "עדיין לא נוסף דבר. רשומות מגיעות רק ממקורות שפורסמו ונקובים בשמם, ומיוחסות לאומה המסוימת."],
"Credited to the Taíno people. Drawn from published archaeology, history and language records; not yet reviewed by Taíno organizations.":["Se atribuye al pueblo Taíno. Tomado de registros publicados de arqueología, historia y lengua; aún no revisado por organizaciones Taíno.", "Se pèp Taíno a ki gen merit la. Sa soti nan dokiman ki pibliye sou akeyoloji, istwa ak lang; òganizasyon Taíno yo poko revize li.", "Attribué au peuple Taíno. Tiré de travaux publiés d'archéologie, d'histoire et de langue ; pas encore relu par des organisations Taíno.", "מיוחס לעם Taíno. נלקח מתיעוד שפורסם בארכאולוגיה, היסטוריה ושפה; טרם נבדק על ידי ארגוני Taíno."],
"A rare fish: shown for the whole river, never a spot.":["Un pez raro: se muestra para todo el río, nunca en un punto.", "Yon pwason ra: nou montre li pou tout larivyè a, pa janm yon kote presi.", "Un poisson rare : montré pour toute la rivière, jamais à un endroit précis.", "דג נדיר: מוצג לכל הנהר, לעולם לא בנקודה מסוימת."],
"For education only. Ask the local health department about eating fish from any river or gut, and ask a doctor about fish during pregnancy or for children.":["Solo con fines educativos. Pregunte al departamento de salud local antes de comer pescado de cualquier río o quebrada (gut), y pregunte a un médico sobre el pescado durante el embarazo o para niños.", "Se pou edikasyon sèlman. Mande depatman lasante lokal la anvan ou manje pwason ki soti nan nenpòt larivyè oswa ravin (gut), epi mande yon doktè sou pwason pandan gwosès oswa pou timoun.", "À titre éducatif seulement. Renseignez-vous auprès du service de santé local avant de manger du poisson de n'importe quelle rivière ou ravine (gut), et demandez à un médecin pour le poisson pendant la grossesse ou pour les enfants.", "לצורכי לימוד בלבד. שאלו את מחלקת הבריאות המקומית לפני אכילת דגים מכל נהר או ערוץ (gut), ושאלו רופא לגבי דגים בהיריון או לילדים."],
"For education only. Check your state health department's fish advice for the exact water before eating any wild-caught fish, and ask a doctor about fish during pregnancy or for children. Exact spawning sites of rare fish are never shown.":["Solo con fines educativos. Consulte los consejos sobre pescado del departamento de salud de su estado para esa agua exacta antes de comer cualquier pescado silvestre, y pregunte a un médico sobre el pescado durante el embarazo o para niños. Nunca se muestran los sitios exactos de desove de peces raros.", "Se pou edikasyon sèlman. Tcheke konsèy depatman lasante eta ou sou pwason pou dlo egzak la anvan ou manje nenpòt pwason sovaj, epi mande yon doktè sou pwason pandan gwosès oswa pou timoun. Nou pa janm montre kote egzak pwason ra yo ponn.", "À titre éducatif seulement. Consultez les conseils sur le poisson du service de santé de votre État pour cette eau précise avant de manger un poisson sauvage, et demandez à un médecin pour le poisson pendant la grossesse ou pour les enfants. Les frayères exactes des poissons rares ne sont jamais montrées.", "לצורכי לימוד בלבד. בדקו את המלצות מחלקת הבריאות של מדינתכם לגבי דגים מאותם מים בדיוק לפני אכילת דג בר, ושאלו רופא לגבי דגים בהיריון או לילדים. אתרי השרצה מדויקים של דגים נדירים לעולם אינם מוצגים."],
"The label in italics says how local each date is. \"Studied here\" was measured on one of this fish's rivers. Other labels are borrowed from nearby rivers or the whole range and are approximate here.":["La etiqueta en cursiva dice qué tan local es cada fecha. \"Estudiado aquí\" se midió en uno de los ríos de este pez. Las demás etiquetas se toman de ríos cercanos o de toda el área y aquí son aproximadas.", "Etikèt an italik la di jiska ki pwen chak dat lokal. \"Etidye isit la\" te mezire sou youn nan larivyè pwason sa a. Lòt etikèt yo soti nan larivyè ki toupre oswa nan tout zòn li epi yo apwoksimatif isit la.", "L'étiquette en italique indique à quel point chaque date est locale. « Étudié ici » a été mesuré sur une des rivières de ce poisson. Les autres étiquettes viennent de rivières voisines ou de toute l'aire et sont approximatives ici.", "התווית בכתב נטוי מציינת עד כמה כל תאריך מקומי. \"נחקר כאן\" נמדד באחד מנהרות הדג הזה. תוויות אחרות שאולות מנהרות סמוכות או מכל תחום התפוצה והן משוערות כאן."],
"All waters":["Todas las aguas", "Tout dlo", "Toutes les eaux", "כל המים"],
"Florida Gulf rivers":["Ríos del Golfo en Florida", "Rivyè Gòlf la nan Florid", "Rivières du Golfe en Floride", "נהרות המפרץ בפלורידה"],
"South Atlantic rivers":["Ríos del Atlántico sur", "Rivyè Atlantik sid", "Rivières de l'Atlantique sud", "נהרות דרום האטלנטי"],
"Georgia & North Florida Atlantic rivers":["Ríos atlánticos de Georgia y el norte de Florida", "Rivyè Atlantik Georgia ak nò Florid", "Rivières atlantiques de Géorgie et du nord de la Floride", "נהרות האטלנטי של ג'ורג'יה וצפון פלורידה"],
"Gulf of Maine rivers":["Ríos del golfo de Maine", "Rivyè Gòlf Maine", "Rivières du golfe du Maine", "נהרות מפרץ מיין"],
"Mid-Atlantic & southern New England rivers":["Ríos del Atlántico medio y el sur de Nueva Inglaterra", "Rivyè Atlantik mitan ak sid New England", "Rivières du centre de la côte atlantique et du sud de la Nouvelle-Angleterre", "נהרות מרכז החוף האטלנטי ודרום ניו אינגלנד"],
"Northeast coastal rivers":["Ríos costeros del Noreste", "Rivyè kòt Nòdès la", "Rivières côtières du Nord-Est", "נהרות החוף של הצפון-מזרח"],
"Mississippi & Gulf Slope rivers":["Ríos del Misisipi y de la vertiente del Golfo", "Rivyè Mississippi ak pant Gòlf la", "Rivières du Mississippi et du versant du Golfe", "נהרות המיסיסיפי ומדרון המפרץ"],
"Great Basin waters":["Aguas de la Gran Cuenca", "Dlo Great Basin", "Eaux du Grand Bassin", "מי האגן הגדול"],
"Colorado River basin":["Cuenca del río Colorado", "Basen rivyè Colorado", "Bassin du fleuve Colorado", "אגן נהר הקולורדו"],
"California rivers":["Ríos de California", "Rivyè Kalifòni", "Rivières de Californie", "נהרות קליפורניה"],
"Columbia & Snake rivers":["Ríos Columbia y Snake", "Rivyè Columbia ak Snake", "Fleuve Columbia et rivière Snake", "נהרות קולומביה וסנייק"],
"Puget Sound & Olympic waters":["Aguas de Puget Sound y de la península Olympic", "Dlo Puget Sound ak Olympic", "Eaux du Puget Sound et de la péninsule Olympic", "מי Puget Sound וחצי האי אולימפיק"],
"Oregon coast rivers":["Ríos de la costa de Oregón", "Rivyè kòt Oregon", "Rivières de la côte de l'Oregon", "נהרות חוף אורגון"],
"Klamath & Rogue rivers":["Ríos Klamath y Rogue", "Rivyè Klamath ak Rogue", "Rivières Klamath et Rogue", "נהרות קלמת' ורוג"],
"Northwest waters (not yet named)":["Aguas del Noroeste (aún sin nombrar)", "Dlo Nòdwès (poko gen non)", "Eaux du Nord-Ouest (pas encore nommées)", "מי הצפון-מערב (טרם נקבו בשמם)"],
"All":["Todo","Tout","Tout","הכול"],
"All Southeast":["Todo el Sureste","Tout Sidès","Tout le Sud-Est","כל הדרום-מזרח"],
"All types":["Todos los tipos","Tout kalite","Tous les types","כל הסוגים"],
"All uses":["Todos los usos","Tout itilizasyon","Tous les usages","כל השימושים"],
"Ancestral knowledge":["Saber ancestral","Konesans zansèt","Savoirs ancestraux","ידע אבות"],
"Aquifer":["Acuífero","Akifè","Aquifère","אקוויפר"],
"Aquifer underneath:":["Acuífero debajo:","Akifè anba a:","Aquifère en dessous :","אקוויפר מתחת:"],
"Aquifers":["Acuíferos","Akifè yo","Aquifères","אקוויפרים"],
"As food":["Como alimento","Kòm manje","Comme aliment","כמזון"],
"Before you drink or swim":["Antes de beber o nadar","Anvan ou bwè oswa naje","Avant de boire ou de nager","לפני ששותים או שוחים"],
"Before you eat it":["Antes de comerlo","Anvan ou manje l","Avant de le manger","לפני שאוכלים"],
"Before you go underground":["Antes de bajar a una cueva","Anvan ou antre anba tè","Avant d'aller sous terre","לפני שיורדים מתחת לאדמה"],
"BirdCast: tonight's bird migration":["BirdCast: la migración de aves de esta noche","BirdCast: migrasyon zwazo aswè a","BirdCast : la migration des oiseaux de ce soir","BirdCast: נדידת הציפורים הלילה"],
"Blooms":["Florece","Fleri","Floraison","פריחה"],
"In bloom":["En flor","An flè","En fleur","בפריחה"],
"Ready to gather":["Listo para recolectar","Pare pou ranmase","Prêt à cueillir","מוכן לקטיף"],
"Caribbean":["Caribe","Karayib","Caraïbes","הקריביים"],
"Southeast":["Sureste","Sidès","Sud-Est","דרום-מזרח"],
"Northeast":["Noreste","Nòdès","Nord-Est","צפון-מזרח"],
"Southwest":["Suroeste","Sidwès","Sud-Ouest","דרום-מערב"],
"Northwest":["Noroeste","Nòdwès","Nord-Ouest","צפון-מערב"],
"Quarter of America":["Región de América","Zòn Amerik","Région d'Amérique","אזור באמריקה"],
"Region":["Región","Rejyon","Région","אזור"],
"Check live":["Ver en vivo","Gade an dirèk","Voir en direct","בדיקה בזמן אמת"],
"Check live: drought and flow":["Ver en vivo: sequía y caudal","An dirèk: sechrès ak debi","En direct : sécheresse et débit","בזמן אמת: בצורת וזרימה"],
"Check live: groundwater":["Ver en vivo: agua subterránea","An dirèk: dlo anba tè","En direct : eaux souterraines","בזמן אמת: מי תהום"],
"Check live: river gauges":["Ver en vivo: medidores del río","An dirèk: aparèy mezi larivyè","En direct : stations de mesure","בזמן אמת: תחנות מדידה בנהר"],
"Cleaning gear between caves":["Limpiar el equipo entre cuevas","Netwaye ekipman ant twou wòch","Nettoyer l'équipement entre les grottes","ניקוי ציוד בין מערות"],
"Breeding":["Reproducción","Repwodiksyon","Reproduction","רבייה"],
"Eggs and young":["Huevos y crías","Ze ak pitit","Œufs et petits","ביצים וצאצאים"],
"Moving through":["De paso","Ap pase","De passage","בנדידה"],
"Dormant or denned":["En reposo o en guarida","Ap dòmi oswa nan kachèt","En dormance ou au gîte","בתרדמה או במאורה"],
"Moving upriver":["Subiendo el río","Ap monte larivyè","Remonte la rivière","עולה במעלה הנהר"],
"Spawning":["Desove","Ap ponn","Frai","הטלה"],
"In the river":["En el río","Nan larivyè a","Dans la rivière","בנהר"],
"Heading to sea":["Rumbo al mar","Ap desann lanmè","Vers la mer","בדרך לים"],
"Young on the move":["Crías en movimiento","Pitit k ap deplase","Jeunes en déplacement","צעירים בתנועה"],
"FWC hunter safety courses":["Cursos de seguridad para cazadores (FWC)","Kou sekirite pou chasè (FWC)","Cours de sécurité à la chasse (FWC)","קורסי בטיחות לציידים (FWC)"],
"Find my water · Suwannee River":["Encuentra mi agua · Río Suwannee","Jwenn dlo m · Rivyè Suwannee","Trouver mon eau · rivière Suwannee","מצא את המים שלי · נהר סוואני"],
"Fish passing here:":["Peces que pasan aquí:","Pwason ki pase isit:","Poissons qui passent ici :","דגים שעוברים כאן:"],
"Florida deer disease (CWD) updates":["Novedades sobre la enfermedad del venado en Florida (CWD)","Nouvèl sou maladi sèf nan Florid (CWD)","Mises à jour sur la maladie du cerf en Floride (MDC)","עדכונים על מחלת הצבאים בפלורידה (CWD)"],
"Florida fish advice for eating (by water)":["Consejos de Florida para comer pescado (por cuerpo de agua)","Konsèy Florid pou manje pwason (pa dlo)","Conseils de Floride pour manger du poisson (par plan d'eau)","המלצות פלורידה לאכילת דגים (לפי מקור מים)"],
"Florida hunting zones and season dates":["Zonas y fechas de caza en Florida","Zòn ak dat lachas nan Florid","Zones et dates de chasse en Floride","אזורי ציד ומועדי עונות בפלורידה"],
"Florida private well testing":["Análisis de pozos privados en Florida","Tès pi prive nan Florid","Analyse des puits privés en Floride","בדיקת בארות פרטיות בפלורידה"],
"Found here:":["Se encuentra aquí:","Sa ki la:","Trouvé ici :","נמצא כאן:"],
"Good to know":["Bueno saber","Bon pou konnen","Bon à savoir","טוב לדעת"],
"Grow and care":["Cultivo y cuidado","Plante ak swen","Culture et entretien","גידול וטיפוח"],
"Habitat:":["Hábitat:","Abita:","Habitat :","בית גידול:"],
"Range:":["Distribución:","Kote li viv:","Aire de répartition :","תפוצה:"],
"Learn about, don't take":["Aprende sobre él, no lo tomes","Aprann sou li, pa pran l","À découvrir, à ne pas prélever","ללמוד, לא לקחת"],
"How it formed":["Cómo se formó","Kijan li fòme","Comment elle s'est formée","איך נוצרה"],
"How to know it":["Cómo reconocerlo","Kijan pou rekonèt li","Comment le reconnaître","איך לזהות"],
"How to prepare it":["Cómo prepararlo","Kijan pou prepare l","Comment le préparer","איך להכין"],
"Its life":["Su vida","Lavi li","Sa vie","מחזור החיים"],
"Its place on the land":["Su lugar en la tierra","Plas li sou tè a","Sa place sur la terre","מקומו בטבע"],
"Karst":["Karst","Kas","Karst","קרסט"],
"Karst (hollow ground)":["Karst (suelo hueco)","Kas (tè ki gen twou)","Karst (sol creux)","קרסט (קרקע חלולה)"],
"Light:":["Luz:","Limyè:","Lumière :","אור:"],
"Soil:":["Suelo:","Tè:","Sol :","קרקע:"],
"Water:":["Agua:","Dlo:","Eau :","מים:"],
"Native Plant Atlas":["Atlas de Plantas Nativas","Atlas Plant Natif","Atlas des plantes indigènes","אטלס הצמחים המקומיים"],
"Land Animal Atlas":["Atlas de Animales Terrestres","Atlas Bèt Sou Tè","Atlas des animaux terrestres","אטלס בעלי החיים ביבשה"],
"Fish Migration Atlas":["Atlas de Migración de Peces","Atlas Migrasyon Pwason","Atlas des migrations de poissons","אטלס נדידת הדגים"],
"Water Atlas":["Atlas del Agua","Atlas Dlo","Atlas de l'eau","אטלס המים"],
"Mountain & Cave Atlas":["Atlas de Montañas y Cuevas","Atlas Mòn ak Twou Wòch","Atlas des montagnes et des grottes","אטלס ההרים והמערות"],
"Mountains":["Montañas","Mòn","Montagnes","הרים"],
"Caves":["Cuevas","Twou wòch","Grottes","מערות"],
"Caves here":["Cuevas aquí","Twou wòch isit","Grottes ici","מערות כאן"],
"Nesting season:":["Temporada de anidación:","Sezon fè nich:","Saison de nidification :","עונת קינון:"],
"Hunting season:":["Temporada de caza:","Sezon lachas:","Saison de chasse :","עונת ציד:"],
"Not yet known here.":["Aún no se sabe aquí.","Nou poko konnen sa isit.","Pas encore connu ici.","עדיין לא ידוע כאן."],
"Nothing added yet.":["Nada agregado todavía.","Poko gen anyen.","Rien d'ajouté pour l'instant.","עדיין לא נוסף דבר."],
"Nutrients":["Nutrientes","Eleman nitritif","Nutriments","רכיבים תזונתיים"],
"On the land":["En la tierra","Sou tè a","Sur le terrain","בשטח"],
"Photo:":["Foto:","Foto:","Photo :","צילום:"],
"Pick the stretch of river nearest you.":["Elige el tramo del río más cercano a ti.","Chwazi pati larivyè ki pi pre w la.","Choisissez le tronçon de rivière le plus proche.","בחרו את קטע הנהר הקרוב אליכם."],
"Pilot.":["Piloto.","Pilòt.","Pilote.","פיילוט."],
"Planting":["Siembra","Plantasyon","Plantation","שתילה"],
"Pollinators & insects":["Polinizadores e insectos","Polinizatè ak ensèk","Pollinisateurs et insectes","מאביקים וחרקים"],
"Problems to watch for":["Problemas a vigilar","Pwoblèm pou veye","Problèmes à surveiller","בעיות שכדאי לשים לב אליהן"],
"River water quality":["Calidad del agua del río","Kalite dlo larivyè a","Qualité de l'eau de la rivière","איכות מי הנהר"],
"Search":["Buscar","Chèche","Rechercher","חיפוש"],
"Season":["Temporada","Sezon","Saison","עונה"],
"Seasons":["Temporadas","Sezon yo","Saisons","עונות"],
"Spring":["Primavera","Prentan","Printemps","אביב"],
"Summer":["Verano","Ete","Été","קיץ"],
"Fall":["Otoño","Otòn","Automne","סתיו"],
"Winter":["Invierno","Ivè","Hiver","חורף"],
"Sharing the land":["Compartir la tierra","Pataje tè a","Partager la terre","לחלוק את השטח"],
"Show cave · published location":["Cueva turística · ubicación publicada","Twou wòch touristik · kote ki pibliye","Grotte touristique · emplacement publié","מערה לתיירים · מיקום מפורסם"],
"Show caves in the pilot":["Cuevas turísticas del piloto","Twou wòch touristik nan pilòt la","Grottes touristiques du pilote","מערות התיירות בפיילוט"],
"Showing timing for":["Mostrando fechas para","Dat pou","Calendrier pour","מוצג לוח זמנים עבור"],
"Sources":["Fuentes","Sous yo","Sources","מקורות"],
"Springs here":["Manantiales aquí","Sous isit","Sources ici","מעיינות כאן"],
"Springs it feeds on the Suwannee":["Manantiales que alimenta en el Suwannee","Sous li bay dlo sou Suwannee a","Sources qu'il alimente sur la Suwannee","מעיינות שהוא מזין לאורך הסוואני"],
"Stay safe on the water":["Mantente seguro en el agua","Rete an sekirite sou dlo a","Restez prudent sur l'eau","שמרו על בטיחות במים"],
"Stay safe up here":["Mantente seguro en las alturas","Rete an sekirite anlè a","Restez prudent en altitude","שמרו על בטיחות בגובה"],
"The hollow ground":["El suelo hueco","Tè ki gen twou","Le sol creux","הקרקע החלולה"],
"The land":["La tierra","Tè a","Le terrain","השטח"],
"Through the year":["A lo largo del año","Pandan tout ane a","Au fil de l'année","לאורך השנה"],
"Traditional timing":["Calendario tradicional","Dat tradisyonèl","Calendrier traditionnel","עיתוי מסורתי"],
"Use and type":["Uso y tipo","Itilizasyon ak kalite","Usage et type","שימוש וסוג"],
"Water temperature:":["Temperatura del agua:","Tanperati dlo:","Température de l'eau :","טמפרטורת המים:"],
"Water under the land":["El agua bajo la tierra","Dlo anba tè a","L'eau sous la terre","המים מתחת לאדמה"],
"Waters":["Aguas","Dlo yo","Eaux","מקווי מים"],
"Watershed:":["Cuenca:","Basen vèsan:","Bassin versant :","אגן ניקוז:"],
"Watersheds":["Cuencas","Basen vèsan yo","Bassins versants","אגני ניקוז"],
"What has been found":["Lo que se ha encontrado","Sa yo jwenn","Ce qui a été trouvé","מה נמצא"],
"What's found here":["Lo que hay aquí","Sa ki genyen isit","Ce qu'on trouve ici","מה יש כאן"],
"What's happening here in":["Lo que pasa aquí en","Sa k ap pase isit nan","Ce qui se passe ici en","מה קורה כאן ב"],
"What's passing here in":["Lo que pasa por aquí en","Sa k ap pase isit nan","Ce qui passe ici en","מה עובר כאן ב"],
"Where it grows in the Southeast":["Dónde crece en el Sureste","Kote li pouse nan Sidès","Où elle pousse dans le Sud-Est","היכן הוא גדל בדרום-מזרח"],
"Where it lives":["Dónde vive","Kote li viv","Où il vit","היכן הוא חי"],
"Where it travels":["Por dónde viaja","Kote li vwayaje","Où il voyage","לאן הוא נודד"],
"White-nose syndrome":["Síndrome de nariz blanca","Sendwòm nen blan","Syndrome du museau blanc","תסמונת האף הלבן"],
"White-nose syndrome map (by county)":["Mapa del síndrome de nariz blanca (por condado)","Kat sendwòm nen blan (pa konte)","Carte du syndrome du museau blanc (par comté)","מפת תסמונת האף הלבן (לפי מחוז)"],
"Whole Suwannee River":["Todo el río Suwannee","Tout rivyè Suwannee","Toute la rivière Suwannee","כל נהר הסוואני"],
"Whole river":["Todo el río","Tout larivyè a","Toute la rivière","כל הנהר"],
"Your well, your test":["Tu pozo, tu análisis","Pi w, tès ou","Votre puits, votre analyse","הבאר שלך, הבדיקה שלך"],
"Open to visit":["Abierta al público","Louvri pou vizitè","Ouverte au public","פתוחה למבקרים"],
"Ask first":["Preguntar primero","Mande anvan","Demander d'abord","לשאול קודם"],
"Closed":["Cerrada","Fèmen","Fermée","סגורה"],
"Status unknown":["Estado desconocido","Estati enkoni","Statut inconnu","מצב לא ידוע"],
"Group":["Grupo","Gwoup","Groupe","קבוצה"],
"Mammals":["Mamíferos","Mamifè","Mammifères","יונקים"],
"Birds":["Aves","Zwazo","Oiseaux","ציפורים"],
"Reptiles":["Reptiles","Reptil","Reptiles","זוחלים"],
"Amphibians":["Anfibios","Anfibyen","Amphibiens","דו-חיים"],
"Fruits & berries":["Frutas y bayas","Fwi ak bè","Fruits et baies","פירות ופירות יער"],
"Nuts":["Nueces","Nwa","Noix","אגוזים"],
"Greens & shoots":["Hojas y brotes","Fèy ak jèm","Feuilles et pousses","עלים ונבטים"],
"Roots & tubers":["Raíces y tubérculos","Rasin ak tibèrkil","Racines et tubercules","שורשים ופקעות"],
"Teas & seasonings":["Tés y condimentos","Te ak epis","Tisanes et assaisonnements","תה ותבלינים"],
"Medicine plants":["Plantas medicinales","Plant medsinal","Plantes médicinales","צמחי מרפא"],
"Food":["Alimento","Manje","Aliment","מזון"],
"Medicine":["Medicina","Medikaman","Médecine","רפואה"],
"soon":["pronto","talè","bientôt","בקרוב"],
"Fishing status to confirm":["Estado de pesca por confirmar", "Estati lapèch pou konfime", "Statut de pêche à confirmer", "מצב הדיג טרם אומת"],
"Fish with care":["Pescar con moderación", "Peche ak prekosyon", "Pêcher avec modération", "לדוג במשורה"],
"Fished for food":["Se pesca como alimento", "Peche pou manje", "Pêché pour se nourrir", "נדוג למאכל"],
"Fishing label":["Etiqueta de pesca", "Etikèt lapèch", "Étiquette de pêche", "תווית דיג"],
"Fish kindly":["Pescar con respeto", "Peche avèk respè", "Pêcher avec respect", "לדוג בעדינות"],
"Mobile Basin":["Cuenca de Mobile", "Basen Mobile", "Bassin de Mobile", "אגן Mobile"],
"Lower Mississippi & tributaries":["Bajo Mississippi y afluentes", "Ba Mississippi ak afluyan li yo", "Bas Mississippi et affluents", "Mississippi התחתון ויובליו"],
"Tennessee & Cumberland":["Tennessee y Cumberland", "Tennessee ak Cumberland", "Tennessee et Cumberland", "Tennessee ו-Cumberland"],
"Atlantic coast & estuaries":["Costa atlántica y estuarios", "Kòt Atlantik ak estyè", "Côte atlantique et estuaires", "החוף האטלנטי והשפכים"],
"Gulf coast & estuaries":["Costa del Golfo y estuarios", "Kòt Gòlf la ak estyè", "Côte du Golfe et estuaires", "חוף המפרץ והשפכים"],
"South Florida & Keys":["Sur de Florida y los Cayos", "Sid Florid ak Keys yo", "Sud de la Floride et les Keys", "דרום פלורידה וה-Keys"],
"later":["más adelante","pita","plus tard","בהמשך"],
"Animals":["Animales","Bèt","Animaux","בעלי חיים"],
"Fish":["Peces","Pwason","Poissons","דגים"],
"Water":["Agua","Dlo","Eau","מים"],
"Land":["Tierra","Tè","Terre","יבשה"],
"Plants":["Plantas","Plant","Plantes","צמחים"],
"Tropical seasons":["Estaciones tropicales","Sezon twopikal","Saisons tropicales","עונות טרופיות"],
"Dry season":["Temporada seca","Sezon sèk","Saison sèche","העונה היבשה"],
"Wet season":["Temporada de lluvias","Sezon lapli","Saison des pluies","העונה הגשומה"],
"Hurricane season":["Temporada de huracanes","Sezon siklòn","Saison des ouragans","עונת ההוריקנים"],
"Island":["Isla","Zile","Île","אי"],
"Both island groups":["Ambos grupos de islas","Tou de gwoup zile yo","Les deux groupes d'îles","שתי קבוצות האיים"],
"U.S. Virgin Islands":["Islas Vírgenes de EE. UU.","Zile Vyèj Etazini","Îles Vierges des États-Unis","איי הבתולה של ארה\"ב"],
"Puerto Rico":["Puerto Rico","Pòtoriko","Porto Rico","פוארטו ריקו"],
"What to know":["Lo que hay que saber","Sa pou konnen","À savoir","מה חשוב לדעת"],
"Take care":["Ten cuidado","Fè atansyon","Prudence","שימו לב"],
"First set.":["Primer grupo.","Premye gwoup.","Première série.","סדרה ראשונה."],
"← Caribbean":["← Caribe","← Karayib","← Caraïbes","→ הקריביים"],
"PR · VI":["PR · VI","PR · VI","PR · VI","PR · VI"],
"Medicine":["Medicina","Medikaman","Médecine","רפואה"],
"Declining":["En declive","Ap bese","En déclin","בירידה"],
"How to help":["Cómo ayudar","Kijan pou ede","Comment aider","איך לעזור"],
"All regions":["Todas las regiones","Tout rejyon yo","Toutes les régions","כל האזורים"],
"Regions":["Regiones","Rejyon","Régions","אזורים"],
"← Atlas":["← Atlas","← Atlas","← Atlas","→ אטלס"]
};
var MS={en:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
 es:["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],
 ht:["Jan","Fev","Mas","Avr","Me","Jen","Jiy","Out","Sep","Okt","Nov","Des"],
 fr:["janv","févr","mars","avr","mai","juin","juil","août","sept","oct","nov","déc"],
 he:["ינו","פבר","מרץ","אפר","מאי","יוני","יולי","אוג","ספט","אוק","נוב","דצמ"]};
var MF={en:["January","February","March","April","May","June","July","August","September","October","November","December"],
 es:["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],
 ht:["janvye","fevriye","mas","avril","me","jen","jiyè","out","septanm","oktòb","novanm","desanm"],
 fr:["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"],
 he:["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"]};
var NOW={es:"ahora",ht:"kounye a",fr:"maintenant",he:"עכשיו"};
var NOTE={es:"Traducción automática, aún sin revisar por una persona con dominio del idioma. Si no se pudo cargar la traducción de esta página, el texto se muestra en inglés.",
 ht:"Tradiksyon otomatik, yon moun ki byen pale lang lan poko revize li. Si tradiksyon paj sa a pa t ka chaje, tèks la parèt an angle.",
 fr:"Traduction automatique, pas encore relue par une personne maîtrisant la langue. Si la traduction de cette page n'a pas pu se charger, le texte s'affiche en anglais.",
 he:"תרגום מכונה, שטרם נבדק בידי דובר/ת השפה. אם לא ניתן היה לטעון את תרגום הדף, הטקסט מוצג באנגלית."};
var LABEL={en:"Language",es:"Idioma",ht:"Lang",fr:"Langue",he:"שפה"};
var idx=function(){return CODES.indexOf(L)-1};

var css=document.createElement("style");
css.textContent=":root{--disp:'Archivo Black','Heebo',Inter,sans-serif!important;--body:Inter,'Heebo',system-ui,sans-serif!important}"
+".nfb-langs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px}"
+".nfb-langs b{font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-inline-end:4px}"
+".nfb-langs button{min-height:36px;padding:0 12px;border:2px solid #111;border-radius:18px;background:#fff;font:inherit;font-weight:700;cursor:pointer;color:#111}"
+".nfb-langs button[aria-pressed=true]{background:#111;color:#fff}"
+".nfb-langs button:focus-visible{outline:3px solid #00B8F0;outline-offset:2px}"
+".nfb-tnote{font-size:13px;border:2px dashed #111;border-radius:14px;padding:10px 12px;background:#fff}"
+"[dir=rtl] .btn span[aria-hidden],[dir=rtl] .back{unicode-bidi:plaintext}"
+"[dir=rtl] .btn span[aria-hidden]{display:inline-block;transform:scaleX(-1)}"
+"[dir=rtl] .sci,[dir=rtl] a[href^=http]{unicode-bidi:isolate}"
+"[dir=rtl] h1,[dir=rtl] h2{letter-spacing:0}"
+"[dir=rtl] .chip small{margin-left:0;margin-right:6px}"
+"[dir=rtl] p,[dir=rtl] li,[dir=rtl] td,[dir=rtl] small,[dir=rtl] .fact span{unicode-bidi:plaintext;text-align:start}"
+"[lang=he] h1,[lang=he] h2,[lang=he] .logo,[lang=he] .back,[lang=he] .item .nm,[lang=he] .disp{font-weight:900}";
document.head.appendChild(css);
var fl=document.createElement("link");fl.rel="stylesheet";fl.href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;700;900&display=swap";document.head.appendChild(fl);

function tr(t){
  if(L==="en") return null;
  var i=idx();
  if(D[t]) return D[t][i];
  var k=MS.en.indexOf(t); if(k>=0) return MS[L][k];
  var m=t.match(/^(January|February|March|April|May|June|July|August|September|October|November|December)( · now)?([^A-Za-z]*)$/);
  if(m){var f=MF[L][MF.en.indexOf(m[1])];return f.charAt(0).toUpperCase()+f.slice(1)+(m[2]?" · "+NOW[L]:"")+m[3]}
  return null;
}
var app,busy=false,obs;
function apply(){
  if(busy||!app) return; busy=true; if(obs) obs.disconnect();
  document.documentElement.lang=L; document.documentElement.dir=(L==="he"?"rtl":"ltr");
  if(L!=="en"){
    var w=document.createTreeWalker(app,NodeFilter.SHOW_TEXT,null),n,list=[];
    while(n=w.nextNode()){ if(n.parentNode&&n.parentNode.closest&&n.parentNode.closest(".nfb-langs")) continue; list.push(n) }
    list.forEach(function(n){var raw=n.nodeValue,t=raw.trim(); if(!t) return; var r=tr(t); if(r!=null) n.nodeValue=raw.replace(t,r)});
  }
  var bar=app.querySelector(".nfb-langs");
  if(!bar){
    bar=document.createElement("nav");bar.className="nfb-langs";bar.setAttribute("aria-label",LABEL[L]);
    bar.innerHTML="<b>"+LABEL[L]+"</b>"+LANGS.map(function(l){return '<button type="button" lang="'+l[0]+'" data-lang="'+l[0]+'" aria-pressed="'+(l[0]===L)+'">'+l[1]+"</button>"}).join("");
    app.insertBefore(bar,app.firstChild);
    bar.addEventListener("click",function(ev){var b=ev.target.closest("[data-lang]"); if(!b) return; L=b.getAttribute("data-lang"); try{localStorage.setItem("nfb-lang",L)}catch(e){}
      var y=window.scrollY; window.dispatchEvent(new HashChangeEvent("hashchange")); window.scrollTo(0,y)});
  }
  var note=app.querySelector(".nfb-tnote");
  if(L!=="en"&&!note){note=document.createElement("p");note.className="nfb-tnote";note.setAttribute("role","note");note.textContent=(window.NFB_TNOTE&&window.NFB_TNOTE[L])||NOTE[L];bar.insertAdjacentElement("afterend",note)}
  if(L==="en"&&note) note.remove();
  busy=false; if(obs) obs.observe(app,{childList:true,subtree:true,characterData:false});
}
function start(){app=document.getElementById("app"); if(!app) return; obs=new MutationObserver(function(){ if(!busy) Promise.resolve().then(apply) }); apply();}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
})();
