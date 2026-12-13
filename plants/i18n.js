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
"(calculated)":["(calculado)", "(kalkile)", "(calculé)", "(מחושב)"],
"(calculated from USDA cup value)":["(calculado a partir del valor por taza del USDA)", "(kalkile ak valè USDA pou yon tas)", "(calculé à partir de la valeur USDA par tasse)", "(מחושב מערך USDA לכוס)"],
"(calculated from USDA per-ounce value)":["(calculado a partir del valor por onza del USDA)", "(kalkile ak valè USDA pou chak ons)", "(calculé à partir de la valeur USDA par once)", "(מחושב מערך USDA לאונקיה)"],
"For education only. This is not medical advice. Never eat a wild plant unless you are certain what it is: check with a local expert or field guide. Ask a doctor or pharmacist before using any plant as medicine, especially if you take medicines, are pregnant or breastfeeding, or are giving it to a child.":["Solo con fines educativos. Esto no es consejo médico. Nunca coma una planta silvestre si no está seguro de qué es: consulte a un experto local o una guía de campo. Pregunte a un médico o farmacéutico antes de usar cualquier planta como medicina, sobre todo si toma medicamentos, está embarazada o amamantando, o se la va a dar a un niño.", "Se pou edikasyon sèlman. Sa a se pa konsèy medikal. Pa janm manje yon plant sovaj si ou pa sèten kisa li ye: tcheke ak yon ekspè lokal oswa yon gid jaden. Mande yon doktè oswa yon famasyen anvan ou sèvi ak nenpòt plant kòm remèd, sitou si w ap pran medikaman, si ou ansent oswa w ap bay tete, oswa si w ap bay yon timoun li.", "À titre éducatif seulement. Ceci n'est pas un avis médical. Ne mangez jamais une plante sauvage sans être certain de ce que c'est : vérifiez auprès d'un expert local ou d'un guide de terrain. Demandez à un médecin ou à un pharmacien avant d'utiliser une plante comme remède, surtout si vous prenez des médicaments, êtes enceinte ou allaitez, ou si c'est pour un enfant.", "לצורכי לימוד בלבד. זו אינה עצה רפואית. לעולם אל תאכלו צמח בר אם אינכם בטוחים מה הוא: בדקו עם מומחה מקומי או במדריך שדה. שאלו רופא או רוקח לפני שימוש בצמח כלשהו כתרופה, במיוחד אם אתם נוטלים תרופות, בהיריון או מניקות, או אם זה בשביל ילד."],
"Checked 27 November 2026.":["Revisado el 27 de noviembre de 2026.", "Tcheke 27 novanm 2026.", "Vérifié le 27 novembre 2026.", "נבדק ב-27 בנובמבר 2026."],
"Checked 26 November 2026.":["Revisado el 26 de noviembre de 2026.", "Tcheke 26 novanm 2026.", "Vérifié le 26 novembre 2026.", "נבדק ב-26 בנובמבר 2026."],
"Where it grows in the Southwest":["Dónde crece en el Suroeste", "Kote li pouse nan Sidwès", "Où elle pousse dans le Sud-Ouest", "היכן הוא גדל בדרום-מערב"],
"Where it grows in the Northeast":["Dónde crece en el Noreste", "Kote li pouse nan Nòdès", "Où elle pousse dans le Nord-Est", "היכן הוא גדל בצפון-מזרח"],
"Where it grows in the Northwest":["Dónde crece en el Noroeste", "Kote li pouse nan Nòdwès", "Où elle pousse dans le Nord-Ouest", "היכן הוא גדל בצפון-מערב"],
"Almanac tradition (\"planting by the signs\") says to plant crops that bear above ground while the moon is waxing, from new moon to full moon. Many families and some Indigenous traditions keep moon calendars for planting and gathering.":["La tradición del almanaque (\"sembrar por las señales\") dice que los cultivos que dan por encima de la tierra se siembran con la luna creciente, de luna nueva a luna llena. Muchas familias y algunas tradiciones indígenas siguen calendarios lunares para sembrar y recoger.", "Tradisyon almanak la (\"plante dapre siy yo\") di pou plante rekòt ki bay anlè tè a pandan lalin nan ap grandi, soti nouvèl lalin rive plenn lalin. Anpil fanmi ak kèk tradisyon endijèn kenbe kalandriye lalin pou plante ak ranmase.", "La tradition de l'almanach (« planter selon les signes ») dit de planter les cultures qui produisent au-dessus du sol pendant la lune croissante, de la nouvelle lune à la pleine lune. Beaucoup de familles et certaines traditions autochtones suivent des calendriers lunaires pour planter et cueillir.", "מסורת האלמנך (\"שתילה לפי הסימנים\") אומרת לשתול גידולים שמניבים מעל הקרקע כשהירח מתמלא, ממולד ועד ירח מלא. משפחות רבות וכמה מסורות ילידיות שומרות לוחות ירח לשתילה וללקט."],
"Almanac tradition (\"planting by the signs\") says to plant root crops while the moon is waning, from full moon to new moon. Many families and some Indigenous traditions keep moon calendars for planting and gathering.":["La tradición del almanaque (\"sembrar por las señales\") dice que los cultivos de raíz se siembran con la luna menguante, de luna llena a luna nueva. Muchas familias y algunas tradiciones indígenas siguen calendarios lunares para sembrar y recoger.", "Tradisyon almanak la (\"plante dapre siy yo\") di pou plante rekòt rasin pandan lalin nan ap diminye, soti plenn lalin rive nouvèl lalin. Anpil fanmi ak kèk tradisyon endijèn kenbe kalandriye lalin pou plante ak ranmase.", "La tradition de l'almanach (« planter selon les signes ») dit de planter les cultures-racines pendant la lune décroissante, de la pleine lune à la nouvelle lune. Beaucoup de familles et certaines traditions autochtones suivent des calendriers lunaires pour planter et cueillir.", "מסורת האלמנך (\"שתילה לפי הסימנים\") אומרת לשתול גידולי שורש כשהירח מתמעט, מירח מלא ועד מולד. משפחות רבות וכמה מסורות ילידיות שומרות לוחות ירח לשתילה וללקט."],
"What studies show: an extension review of over 120 scientific references found no consistent lunar effect on plants. Season, soil and water make the measurable difference.":["Lo que muestran los estudios: una revisión de extensión de más de 120 referencias científicas no halló un efecto lunar constante en las plantas. La temporada, el suelo y el agua son los que marcan una diferencia medible.", "Sa etid yo montre: yon revi ekstansyon sou plis pase 120 referans syantifik pa t jwenn okenn efè lalin ki konstan sou plant. Se sezon an, tè a ak dlo a ki fè diferans ou ka mezire.", "Ce que montrent les études : une synthèse de vulgarisation portant sur plus de 120 références scientifiques n'a trouvé aucun effet lunaire constant sur les plantes. La saison, le sol et l'eau font la différence mesurable.", "מה מראים המחקרים: סקירת הדרכה של יותר מ-120 מקורות מדעיים לא מצאה השפעה עקבית של הירח על צמחים. העונה, הקרקע והמים הם שעושים את ההבדל המדיד."],
"Hardiness zones:":["Zonas de rusticidad:", "Zòn rezistans:", "Zones de rusticité :", "אזורי עמידות:"],
"Traditional medicine":["Medicina tradicional", "Remèd tradisyonèl", "Médecine traditionnelle", "רפואה מסורתית"],
"Found in people":["Hallado en personas", "Sa yo jwenn nan moun", "Constaté chez les personnes", "נמצא בבני אדם"],
"Found in the lab":["Hallado en el laboratorio", "Sa yo jwenn nan laboratwa", "Constaté en laboratoire", "נמצא במעבדה"],
"Don't confuse it with":["No la confunda con", "Pa konfonn li ak", "Ne la confondez pas avec", "אל תבלבלו אותו עם"],
"Source:":["Fuente:", "Sous:", "Source :", "מקור:"],
"Sources:":["Fuentes:", "Sous yo:", "Sources :", "מקורות:"],
"No full nutrient profile has been published yet. Here is what studies have measured.":["Aún no se ha publicado un perfil nutricional completo. Esto es lo que han medido los estudios.", "Poko gen yon analiz nitrisyon konplè ki pibliye. Men sa etid yo te mezire.", "Aucun profil nutritionnel complet n'a encore été publié. Voici ce que les études ont mesuré.", "טרם פורסם פרופיל תזונתי מלא. הנה מה שמחקרים מדדו."],
"No full nutrient profile has been published yet. The figures below could not be traced to a lab study, so treat them with caution.":["Aún no se ha publicado un perfil nutricional completo. Las cifras de abajo no se pudieron rastrear hasta un estudio de laboratorio, así que tómelas con cautela.", "Poko gen yon analiz nitrisyon konplè ki pibliye. Nou pa t ka jwenn chif ki anba yo nan yon etid laboratwa, kidonk fè atansyon ak yo.", "Aucun profil nutritionnel complet n'a encore été publié. Les chiffres ci-dessous n'ont pas pu être reliés à une étude de laboratoire : prenez-les avec prudence.", "טרם פורסם פרופיל תזונתי מלא. לא ניתן היה לאתר את המספרים שלהלן במחקר מעבדה, לכן התייחסו אליהם בזהירות."],
"Data gap.":["Falta de datos.", "Done ki manke.", "Donnée manquante.", "פער בנתונים."],
"Pink: in bloom. Green: ready to gather. Timing runs later the higher you climb and the farther you are from the coast.":["Rosa: en flor. Verde: listo para recoger. La temporada llega más tarde cuanto más alto se sube y cuanto más lejos se está de la costa.", "Woz: an flè. Vèt: pare pou ranmase. Plis ou monte wo epi plis ou lwen kòt la, se plis sezon an rive ta.", "Rose : en fleur. Vert : prêt à cueillir. La saison arrive plus tard à mesure qu'on monte et qu'on s'éloigne de la côte.", "ורוד: בפריחה. ירוק: מוכן לליקוט. העיתוי מאוחר יותר ככל שעולים גבוה יותר ומתרחקים מהחוף."],
"Pink: in bloom. Green: ready to gather. Desert plants follow the rains and the elevation, so timing shifts from year to year and from valley to mountain.":["Rosa: en flor. Verde: listo para recoger. Las plantas del desierto siguen las lluvias y la altitud, así que la temporada cambia de un año a otro y del valle a la montaña.", "Woz: an flè. Vèt: pare pou ranmase. Plant dezè yo swiv lapli ak altitid, kidonk sezon an chanje sot yon ane a yon lòt ak sot nan fon rive sou mòn.", "Rose : en fleur. Vert : prêt à cueillir. Les plantes du désert suivent les pluies et l'altitude : la saison change d'une année à l'autre et de la vallée à la montagne.", "ורוד: בפריחה. ירוק: מוכן לליקוט. צמחי המדבר הולכים אחרי הגשמים והגובה, ולכן העיתוי משתנה משנה לשנה ומעמק להר."],
"Pink: in bloom. Green: ready to gather. Florida runs a few weeks earlier than the mountains.":["Rosa: en flor. Verde: listo para recoger. Florida va unas semanas antes que las montañas.", "Woz: an flè. Vèt: pare pou ranmase. Florid an avans kèk semèn sou mòn yo.", "Rose : en fleur. Vert : prêt à cueillir. La Florida a quelques semaines d'avance sur les montagnes.", "ורוד: בפריחה. ירוק: מוכן לליקוט. Florida מקדימה בכמה שבועות את ההרים."],
"Pink: in bloom. Green: ready to gather. The Mid-Atlantic coast runs a week or two earlier than the North Woods.":["Rosa: en flor. Verde: listo para recoger. La costa del Atlántico Medio va una o dos semanas antes que los bosques del norte.", "Woz: an flè. Vèt: pare pou ranmase. Kòt Mid-Atlantic la an avans youn oswa de semèn sou forè nò yo.", "Rose : en fleur. Vert : prêt à cueillir. La côte médio-atlantique a une ou deux semaines d'avance sur les forêts du Nord.", "ורוד: בפריחה. ירוק: מוכן לליקוט. חוף האטלנטי התיכון מקדים בשבוע או שבועיים את יערות הצפון."],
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
"Harvest season":["Temporada de cosecha","Sezon rekòt","Saison de récolte","עונת קטיף"],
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
"Harvest kindly":["Cosechar con cuidado","Rekòlte avèk respè","Récolter avec respect","לקטוף בעדינות"],
"Harvest label":["Etiqueta de cosecha","Etikèt rekòt","Étiquette de récolte","תווית קטיף"],
"Harvest status to confirm":["Estado de cosecha por confirmar","Estati rekòt pou konfime","Statut de récolte à confirmer","מצב הקטיף טרם אומת"],
"Harvest with care":["Cosechar con moderación","Rekòlte ak prekosyon","Récolter avec modération","לקטוף במשורה"],
"Harvested for food":["Se cosecha como alimento","Rekòlte pou manje","Récolté pour se nourrir","נקטף למאכל"],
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
  var q=t.match(/^(.*) (\(calculated[^)]*\))$/); if(q&&D[q[2]]) return q[1]+" "+D[q[2]][i];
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
