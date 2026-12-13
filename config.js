/* Front door: every address and name the site shows lives here.
   The atlases are folders inside this same site (nutrient/, plants/, fish/, water/, animals/, caves/), so they open in the same tab. */
window.FD = {
  brand: "Movement Therapy Turtle Island",
  workout: "train/",
  /* order = order on the Atlases page; color picks the card's sticker shadow */
  atlases: [
    { id: "nutrient", path: "restore", color: "yellow", url: "nutrient/" },
    { id: "plant", path: "restore",    color: "green",  url: "plants/" },
    { id: "fish", path: "explore",     color: "cyan",   url: "fish/" },
    { id: "water", path: "explore",    color: "violet", url: "water/" },
    { id: "land", path: "explore",     color: "pink",   url: "animals/" },
    { id: "cave", path: "explore",     color: "yellow", url: "caves/" }
  ],
  /* Community categories, in dropdown order. group "vendors" sits under "Merchants & vendors". */
  categories: [
    { id: "trainers",    group: "people" },
    { id: "juicers",     group: "vendors" },
    { id: "farmers",     group: "vendors" },
    { id: "herbalists",  group: "vendors" },
    { id: "bodyworkers", group: "vendors" },
    { id: "builders",    group: "vendors" }
  ],
  /* Everyone registered. To add someone: give them a short id (used in their profile address, #p/<id>),
     their name and city (never translated) and one category id from the list above.
     Optional "profile": pin image, video (paste the trainer's YouTube intro link; empty shows a placeholder), program, and per-language text (helps = specialties under the name, bio, philosophy, program). See Moon for the shape. */
  members: [
    { id: "moon",  name: "Moon",  place: "Miami, Florida",      category: "trainers",
      /* DEMO profile: only name, city, pin and the nine-module program are confirmed (DEC-044). Everything in "text" is sample wording for Moon to replace. */
      profile: {
        "demo": true,
        "pin": "img/moon-pin.webp",
        "video": "",
        "program": true,
        "text": {
          "en": {
            "helps": [
              "Calm a busy nervous system",
              "Build lean strength",
              "Move well from the ground up",
              "Breathe with purpose"
            ],
            "bio": "Moon trains people to understand their bodies before they push them. Sessions mix breathwork, mobility and strength, often outdoors.",
            "philosophy": "Know your body first. Strength follows.",
            "program": "Moon's nine-module program"
          },
          "es": {
            "helps": [
              "Calmar un sistema nervioso acelerado",
              "Ganar fuerza magra",
              "Moverse bien desde la base",
              "Respirar con intención"
            ],
            "bio": "Moon entrena a las personas para que entiendan su cuerpo antes de exigirle. Las sesiones combinan respiración, movilidad y fuerza, a menudo al aire libre.",
            "philosophy": "Primero conoce tu cuerpo. La fuerza llega después.",
            "program": "El programa de nueve módulos de Moon"
          },
          "ht": {
            "helps": [
              "Kalme yon sistèm nève ki twò aktif",
              "Bati fòs mens",
              "Byen bouje depi atè",
              "Respire ak entansyon"
            ],
            "bio": "Moon antrene moun pou yo konprann kò yo anvan yo pouse l. Sesyon yo melanje respirasyon, mobilite ak fòs, souvan deyò.",
            "philosophy": "Konnen kò w anvan. Fòs la ap swiv.",
            "program": "Pwogram nèf modil Moon nan"
          },
          "fr": {
            "helps": [
              "Apaiser un système nerveux agité",
              "Gagner une force sèche",
              "Bien bouger à partir du sol",
              "Respirer avec intention"
            ],
            "bio": "Moon aide chacun à comprendre son corps avant de le pousser. Les séances mêlent respiration, mobilité et force, souvent en plein air.",
            "philosophy": "Connais d'abord ton corps. La force suit.",
            "program": "Le programme en neuf modules de Moon"
          },
          "he": {
            "helps": [
              "להרגיע מערכת עצבים עמוסה",
              "לבנות כוח רזה",
              "לנוע נכון מהקרקע ומעלה",
              "לנשום מתוך כוונה"
            ],
            "bio": "Moon מלמד אנשים להבין את הגוף לפני שדוחפים אותו. המפגשים משלבים נשימה, ניידות וכוח, הרבה פעמים בחוץ.",
            "philosophy": "קודם הכירו את הגוף. הכוח יבוא אחר כך.",
            "program": "תוכנית תשעת המודולים של Moon"
          }
        }
      } },
    { id: "samir", name: "Samir", place: "Tampa, Florida",      category: "trainers" },
    { id: "jr",    name: "JR",    place: "Roosevelt, New York", category: "trainers" }
  ],
  /* Live profiles come from here (public read-only key; the database's own rules protect everything else).
     Remove this block to run from config.js alone. */
  db: { url: "https://uipuvsrunpnxkjscggnt.supabase.co", key: "sb_publishable_BryyZFwxgX9UuZTYkSXtBQ_W6u1zzS4" },
  routes: ["home", "train", "restore", "explore", "missions", "practitioners", "articles", "about"]
};
