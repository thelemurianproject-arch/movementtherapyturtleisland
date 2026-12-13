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
"Cared for by:":["A cargo de:", "Moun ki pran swen li:", "Géré par :", "באחריות:"],
"Region:":["Región:", "Rejyon:", "Région :", "אזור:"],
"Checked 24 November 2026.":["Revisado el 24 de noviembre de 2026.", "Tcheke 24 novanm 2026.", "Vérifié le 24 novembre 2026.", "נבדק ב-24 בנובמבר 2026."],
"Checked 25 November 2026.":["Revisado el 25 de noviembre de 2026.", "Tcheke 25 novanm 2026.", "Vérifié le 25 novembre 2026.", "נבדק ב-25 בנובמבר 2026."],
"Checked 26 November 2026.":["Revisado el 26 de noviembre de 2026.", "Tcheke 26 novanm 2026.", "Vérifié le 26 novembre 2026.", "נבדק ב-26 בנובמבר 2026."],
"Checked 27 November 2026.":["Revisado el 27 de noviembre de 2026.", "Tcheke 27 novanm 2026.", "Vérifié le 27 novembre 2026.", "נבדק ב-27 בנובמבר 2026."],
"Checked 28 November 2026.":["Revisado el 28 de noviembre de 2026.", "Tcheke 28 novanm 2026.", "Vérifié le 28 novembre 2026.", "נבדק ב-28 בנובמבר 2026."],
"Don't confuse it with":["No lo confunda con", "Pa konfonn li ak", "Ne le confondez pas avec", "אל תבלבלו אותו עם"],
"Nothing added yet. Entries come only from published, named sources and are credited to the specific nation.":["Aún no se ha añadido nada. Las entradas vienen solo de fuentes publicadas y con nombre, y se atribuyen a la nación concreta.", "Poko gen anyen ki ajoute. Antre yo soti sèlman nan sous ki pibliye epi ki gen non, epi yo bay nasyon presi a kredi.", "Rien d'ajouté pour l'instant. Les entrées viennent seulement de sources publiées et nommées, et sont attribuées à la nation précise.", "עדיין לא נוסף דבר. רשומות מגיעות רק ממקורות שפורסמו ונקובים בשמם, ומיוחסות לאומה המסוימת."],
"Credited to the Taíno people. Drawn from published archaeology, history and language records; not yet reviewed by Taíno organizations.":["Se atribuye al pueblo Taíno. Tomado de registros publicados de arqueología, historia y lengua; aún no revisado por organizaciones Taíno.", "Se pèp Taíno a ki gen merit la. Sa soti nan dokiman ki pibliye sou akeyoloji, istwa ak lang; òganizasyon Taíno yo poko revize li.", "Attribué au peuple Taíno. Tiré de travaux publiés d'archéologie, d'histoire et de langue ; pas encore relu par des organisations Taíno.", "מיוחס לעם Taíno. נלקח מתיעוד שפורסם בארכאולוגיה, היסטוריה ושפה; טרם נבדק על ידי ארגוני Taíno."],
"Bats: where a cave lists bats, stay out while they hibernate in winter or raise young in summer, even if the cave is open. Waking a hibernating bat burns the fat it needs to live through winter; disturbing a nursery can make mothers drop their young.":["Murciélagos: donde una cueva tiene murciélagos, no entre mientras hibernan en invierno o crían en verano, aunque la cueva esté abierta. Despertar a un murciélago que hiberna le gasta la grasa que necesita para sobrevivir el invierno; molestar una colonia de cría puede hacer que las madres dejen caer a sus crías.", "Chovsouri: kote yon gwòt gen chovsouri, pa antre pandan y ap dòmi nan sezon fredi oswa y ap elve pitit nan ete, menm si gwòt la louvri. Reveye yon chovsouri k ap dòmi fè li boule grès li bezwen pou li siviv sezon fredi a; deranje yon kote yo elve pitit ka fè manman yo lage pitit yo.", "Chauves-souris : là où une grotte abrite des chauves-souris, n'entrez pas pendant qu'elles hibernent l'hiver ou élèvent leurs petits l'été, même si la grotte est ouverte. Réveiller une chauve-souris en hibernation lui fait brûler la graisse dont elle a besoin pour passer l'hiver ; déranger une nurserie peut faire tomber les petits des mères.", "עטלפים: היכן שבמערה יש עטלפים, אל תיכנסו בזמן שהם נמים בחורף או מגדלים צאצאים בקיץ, גם אם המערה פתוחה. העלאת עטלף מתרדמה שורפת את השומן שהוא צריך כדי לשרוד את החורף; הפרעה למושבת המלטה עלולה לגרום לאימהות להפיל את הגורים."],
"Caves can kill without training and gear: floods, falls, getting lost and bad air. Never go alone, tell someone your plan, carry three lights.":["Las cuevas pueden matar sin entrenamiento y equipo: inundaciones, caídas, perderse y aire malo. Nunca vaya solo, cuéntele a alguien su plan, lleve tres luces.", "Gwòt ka touye moun ki pa gen fòmasyon ak ekipman: inondasyon, tonbe, pèdi chemen ak move lè. Pa janm ale pou kont ou, di yon moun plan ou, pote twa limyè.", "Les grottes peuvent tuer sans formation ni équipement : crues, chutes, se perdre et air vicié. N'y allez jamais seul, dites à quelqu'un votre plan, emportez trois lampes.", "מערות עלולות להרוג ללא הכשרה וציוד: שיטפונות, נפילות, היאבדות ואוויר רע. לעולם אל תלכו לבד, ספרו למישהו את התוכנית, קחו שלושה פנסים."],
"Caves can kill without training and gear: rain miles away can flood a cave, and cold water, falls, getting lost and bad air are all real risks. Never go alone, tell someone where you are and when you'll be back, carry three lights and check the weather.":["Las cuevas pueden matar sin entrenamiento y equipo: la lluvia a millas de distancia puede inundar una cueva, y el agua fría, las caídas, perderse y el aire malo son riesgos reales. Nunca vaya solo, dígale a alguien dónde está y cuándo volverá, lleve tres luces y revise el tiempo.", "Gwòt ka touye moun ki pa gen fòmasyon ak ekipman: lapli plizyè mil lwen ka inonde yon gwòt, epi dlo frèt, tonbe, pèdi chemen ak move lè se vrè danje. Pa janm ale pou kont ou, di yon moun ki kote ou ye ak ki lè w ap tounen, pote twa limyè epi tcheke tan an.", "Les grottes peuvent tuer sans formation ni équipement : une pluie à des miles peut inonder une grotte, et l'eau froide, les chutes, se perdre et l'air vicié sont des risques réels. N'y allez jamais seul, dites à quelqu'un où vous êtes et quand vous rentrez, emportez trois lampes et vérifiez la météo.", "מערות עלולות להרוג ללא הכשרה וציוד: גשם במרחק מיילים יכול להציף מערה, ומים קרים, נפילות, היאבדות ואוויר רע הם סיכונים אמיתיים. לעולם אל תלכו לבד, ספרו למישהו היכן אתם ומתי תחזרו, קחו שלושה פנסים ובדקו את מזג האוויר."],
"Dust from bat and bird droppings can cause a lung infection (histoplasmosis).":["El polvo de los excrementos de murciélagos y aves puede causar una infección pulmonar (histoplasmosis).", "Pousyè ki soti nan kaka chovsouri ak zwazo ka bay yon enfeksyon nan poumon (istoplasmoz).", "La poussière des fientes de chauves-souris et d'oiseaux peut causer une infection pulmonaire (histoplasmose).", "אבק מהפרשות עטלפים וציפורים יכול לגרום לזיהום ריאות (היסטופלסמוזיס)."],
"Dust from bat droppings can cause a lung infection (histoplasmosis).":["El polvo de los excrementos de murciélago puede causar una infección pulmonar (histoplasmosis).", "Pousyè ki soti nan kaka chovsouri ka bay yon enfeksyon nan poumon (istoplasmoz).", "La poussière des fientes de chauves-souris peut causer une infection pulmonaire (histoplasmose).", "אבק מהפרשות עטלפים יכול לגרום לזיהום ריאות (היסטופלסמוזיס)."],
"Formations take thousands of years to grow and stop growing where they are touched. Take nothing, leave nothing, no marks on the walls.":["Las formaciones tardan miles de años en crecer y dejan de crecer donde se tocan. No se lleve nada, no deje nada, ninguna marca en las paredes.", "Fòmasyon yo pran plizyè milye ane pou yo grandi epi yo sispann grandi kote moun manyen yo. Pa pran anyen, pa kite anyen, pa fè mak sou mi yo.", "Les concrétions mettent des milliers d'années à se former et cessent de croître là où on les touche. Ne prenez rien, ne laissez rien, aucune marque sur les parois.", "תצורות גדלות אלפי שנים ומפסיקות לגדול היכן שנוגעים בהן. אל תיקחו דבר, אל תשאירו דבר, שום סימן על הקירות."],
"Formations take thousands of years to grow. Take nothing, leave nothing, no marks on the walls.":["Las formaciones tardan miles de años en crecer. No se lleve nada, no deje nada, ninguna marca en las paredes.", "Fòmasyon yo pran plizyè milye ane pou yo grandi. Pa pran anyen, pa kite anyen, pa fè mak sou mi yo.", "Les concrétions mettent des milliers d'années à se former. Ne prenez rien, ne laissez rien, aucune marque sur les parois.", "תצורות גדלות אלפי שנים. אל תיקחו דבר, אל תשאירו דבר, שום סימן על הקירות."],
"Hot bat caves are dangerously hot and low in good air. Stay out, for your sake and the bats'.":["Las cuevas calientes de murciélagos son peligrosamente calurosas y tienen poco aire bueno. No entre, por su bien y el de los murciélagos.", "Gwòt chovsouri cho yo cho anpil epi yo pa gen ase bon lè. Pa antre, pou byen pa w ak pou chovsouri yo.", "Les grottes chaudes à chauves-souris sont dangereusement chaudes et pauvres en bon air. N'y entrez pas, pour vous comme pour les chauves-souris.", "מערות עטלפים חמות הן חמות באופן מסוכן ודלות באוויר טוב. אל תיכנסו, למענכם ולמען העטלפים."],
"Many caves are on someone's land. Ask the owner before you go; caves stay open to visitors only as long as owners can trust them.":["Muchas cuevas están en terrenos de alguien. Pregunte al dueño antes de ir; las cuevas siguen abiertas a los visitantes solo mientras los dueños puedan confiar en ellos.", "Anpil gwòt sou tè yon moun. Mande mèt tè a anvan ou ale; gwòt yo rete louvri pou vizitè sèlman toutotan mèt yo ka fè yo konfyans.", "Beaucoup de grottes sont sur le terrain de quelqu'un. Demandez au propriétaire avant d'y aller ; les grottes restent ouvertes aux visiteurs tant que les propriétaires peuvent leur faire confiance.", "מערות רבות נמצאות בשטח של מישהו. שאלו את הבעלים לפני שאתם הולכים; המערות נשארות פתוחות למבקרים רק כל עוד הבעלים יכולים לסמוך עליהם."],
"Mountain roads are steep and narrow, and heavy rain brings landslides and flash floods. Check the forecast and never cross a flooded road or river.":["Las carreteras de montaña son empinadas y estrechas, y las lluvias fuertes traen derrumbes e inundaciones repentinas. Revise el pronóstico y nunca cruce una carretera o un río inundados.", "Wout mòn yo apik epi etwat, epi gwo lapli pote glisman tè ak inondasyon sibit. Tcheke previzyon tan an epi pa janm travèse yon wout oswa yon larivyè ki inonde.", "Les routes de montagne sont raides et étroites, et les fortes pluies amènent glissements de terrain et crues soudaines. Consultez la météo et ne traversez jamais une route ou une rivière inondée.", "כבישי ההרים תלולים וצרים, וגשם כבד מביא מפולות ושיטפונות בזק. בדקו את התחזית ולעולם אל תחצו כביש או נהר מוצפים."],
"Nothing added yet beyond names the nations publish. Entries come only from published, named sources, credited to the specific nation. Sacred places are named as sacred, never with directions.":["Aún no se ha añadido nada más allá de los nombres que publican las naciones. Las entradas vienen solo de fuentes publicadas y con nombre, atribuidas a la nación concreta. Los lugares sagrados se nombran como sagrados, nunca con indicaciones para llegar.", "Poko gen anyen ki ajoute pase non nasyon yo pibliye. Antre yo soti sèlman nan sous ki pibliye epi ki gen non, epi yo bay nasyon presi a kredi. Nou nonmen kote ki sakre yo kòm sakre, pa janm ak direksyon.", "Rien d'ajouté pour l'instant au-delà des noms que publient les nations. Les entrées viennent seulement de sources publiées et nommées, attribuées à la nation précise. Les lieux sacrés sont nommés comme sacrés, jamais avec un itinéraire.", "עדיין לא נוסף דבר מעבר לשמות שהאומות מפרסמות. רשומות מגיעות רק ממקורות שפורסמו ונקובים בשמם, ומיוחסות לאומה המסוימת. מקומות קדושים מוזכרים כקדושים, לעולם לא עם הוראות הגעה."],
"Nothing added yet. Burial, ceremonial and ancestral places inside caves are described only as the managing agency or the nation publishes them.":["Aún no se ha añadido nada. Los lugares de entierro, ceremoniales y ancestrales dentro de las cuevas se describen solo como los publica la agencia que las administra o la nación.", "Poko gen anyen ki ajoute. Kote antèman, seremoni ak zansèt anndan gwòt yo dekri sèlman jan ajans ki jere yo oswa nasyon an pibliye yo.", "Rien d'ajouté pour l'instant. Les lieux de sépulture, de cérémonie et ancestraux dans les grottes ne sont décrits que tels que l'organisme gestionnaire ou la nation les publie.", "עדיין לא נוסף דבר. מקומות קבורה, טקס ואבות בתוך מערות מתוארים רק כפי שהגוף המנהל או האומה מפרסמים אותם."],
"Old mines are not caves: they collapse, flood and hold bad air. Stay out.":["Las minas viejas no son cuevas: se derrumban, se inundan y tienen aire malo. No entre.", "Ansyen min yo se pa gwòt: yo efondre, yo inonde epi yo gen move lè. Pa antre.", "Les vieilles mines ne sont pas des grottes : elles s'effondrent, s'inondent et retiennent un air vicié. N'y entrez pas.", "מכרות ישנים אינם מערות: הם קורסים, מוצפים ומכילים אוויר רע. אל תיכנסו."],
"Paths are wet and slippery and the walk is steep. Wear shoes with grip.":["Los senderos están mojados y resbalosos y la caminata es empinada. Use zapatos que agarren bien.", "Chemen yo mouye epi yo glise, epi mache a apik. Mete soulye ki kenbe byen.", "Les sentiers sont mouillés et glissants et la marche est raide. Portez des chaussures qui accrochent.", "השבילים רטובים וחלקלקים וההליכה תלולה. נעלו נעליים עם אחיזה טובה."],
"This atlas is for learning, not a guide to entering caves or climbing. Get training, the owner's OK and current conditions before you go.":["Este atlas es para aprender, no una guía para entrar en cuevas ni para escalar. Consiga entrenamiento, el visto bueno del dueño y las condiciones actuales antes de ir.", "Atlas sa a se pou aprann, se pa yon gid pou antre nan gwòt ni pou grenpe. Jwenn fòmasyon, dakò mèt tè a ak kondisyon jodi a anvan ou ale.", "Cet atlas sert à apprendre, ce n'est pas un guide pour entrer dans les grottes ou grimper. Obtenez une formation, l'accord du propriétaire et les conditions du moment avant d'y aller.", "האטלס הזה נועד ללמידה, לא כמדריך לכניסה למערות או לטיפוס. השיגו הכשרה, את הסכמת הבעלים ואת התנאים העדכניים לפני שאתם יוצאים."],
"White-nose syndrome has killed millions of bats. Clean or change your clothes and gear between caves so you don't carry the fungus.":["El síndrome de nariz blanca ha matado a millones de murciélagos. Limpie o cambie su ropa y su equipo entre una cueva y otra para no llevar el hongo.", "Maladi nen blan an touye plizyè milyon chovsouri. Netwaye oswa chanje rad ak ekipman ou ant chak gwòt pou ou pa pote chanpiyon an.", "Le syndrome du museau blanc a tué des millions de chauves-souris. Nettoyez ou changez vos vêtements et votre équipement entre deux grottes pour ne pas transporter le champignon.", "תסמונת האף הלבן הרגה מיליוני עטלפים. נקו או החליפו בגדים וציוד בין מערות כדי לא להעביר את הפטרייה."],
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

var SUF=[[" · old data, may be out of date", [" · datos antiguos, pueden estar desactualizados", " · done ki vye, yo ka pa ajou", " · données anciennes, peut-être dépassées", " · נתונים ישנים, ייתכן שאינם עדכניים"]], [" · figures from about 1980, may be out of date", [" · cifras de alrededor de 1980, pueden estar desactualizadas", " · chif ki soti anviwon 1980, yo ka pa ajou", " · chiffres d'environ 1980, peut-être dépassés", " · נתונים מסביבות 1980, ייתכן שאינם עדכניים"]], [" · figures from the 1940s to 1980s, may be out of date", [" · cifras de los años 1940 a 1980, pueden estar desactualizadas", " · chif ki soti nan ane 1940 yo rive nan ane 1980 yo, yo ka pa ajou", " · chiffres des années 1940 à 1980, peut-être dépassés", " · נתונים משנות ה-1940 עד שנות ה-1980, ייתכן שאינם עדכניים"]], [" · figures from the 1960s to 1980s, may be out of date", [" · cifras de los años 1960 a 1980, pueden estar desactualizadas", " · chif ki soti nan ane 1960 yo rive nan ane 1980 yo, yo ka pa ajou", " · chiffres des années 1960 à 1980, peut-être dépassés", " · נתונים משנות ה-1960 עד שנות ה-1980, ייתכן שאינם עדכניים"]], [" · 2005 counts, may be out of date", [" · conteos de 2005, pueden estar desactualizados", " · konte 2005, yo ka pa ajou", " · comptages de 2005, peut-être dépassés", " · ספירות מ-2005, ייתכן שאינן עדכניות"]]];
function tr(t){
  if(L==="en") return null;
  var i=idx();
  if(D[t]) return D[t][i];
  for(var s=0;s<SUF.length;s++){var e=SUF[s][0];if(t.length>e.length&&t.slice(-e.length)===e)return t.slice(0,-e.length)+SUF[s][1][i]}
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
