/* ==========================================================================
   ASTROLION — Mega Domande Rare e Difficili a Risposta Secca (Vittoria Istantanea!)
   60 domande impegnative con UNA sola risposta esatta + sinonimi + tolleranza refusi
   ========================================================================== */
(function () {
  "use strict";

  const ITALIAN_ARTICLES_RE = /^(il|lo|la|i|gli|le|un|uno|una|l|the|a|an)\s+/;

  function normalizeText(str) {
    if (window.AstroDB && typeof window.AstroDB.basicNormalize === "function") {
      return window.AstroDB.basicNormalize(str);
    }
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripArticle(s) {
    if (window.AstroDB && typeof window.AstroDB.stripLeadingArticles === "function") {
      return window.AstroDB.stripLeadingArticles(s);
    }
    return String(s || "").replace(ITALIAN_ARTICLES_RE, "").trim();
  }

  function damerau(a, b) {
    const al = a.length, bl = b.length;
    if (al === 0) return bl;
    if (bl === 0) return al;
    if (Math.abs(al - bl) > 2) return 99;
    const dp = [];
    for (let i = 0; i <= al; i++) dp[i] = [i];
    for (let j = 0; j <= bl; j++) dp[0][j] = j;
    for (let i = 1; i <= al; i++) {
      for (let j = 1; j <= bl; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          v = Math.min(v, dp[i - 2][j - 2] + cost);
        }
        dp[i][j] = v;
      }
    }
    return dp[al][bl];
  }

  const MEGA_QUESTIONS = [
    // ==================== SPAZIO, SCIENZA & TECH (15) ====================
    {
      id: "mega_sagittarius_a",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama il buco nero supermassiccio al centro della Via Lattea?",
      display: "Sagittarius A*",
      answers: ["sagittarius a", "sagittarius a*", "sagittario a", "sagittario a*", "sgr a", "sgr a*"]
    },
    {
      id: "mega_simbolo_w",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Quale elemento chimico ha come simbolo una sola lettera «W» nella tavola periodica?",
      display: "Tungsteno",
      answers: ["tungsteno", "wolframio", "volframio", "tungsten"]
    },
    {
      id: "mega_simbolo_sb",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Quale elemento chimico ha come simbolo «Sb» nella tavola periodica?",
      display: "Antimonio",
      answers: ["antimonio", "stibio", "antimony"]
    },
    {
      id: "mega_simbolo_sn",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Quale elemento chimico ha come simbolo «Sn» nella tavola periodica?",
      display: "Stagno",
      answers: ["stagno", "stannum", "tin"]
    },
    {
      id: "mega_osso_piu_piccolo",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama l'osso più piccolo del corpo umano (situato nell'orecchio medio)?",
      display: "Staffa",
      answers: ["staffa", "stapes"]
    },
    {
      id: "mega_stella_vicina",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Qual è la stella più vicina alla Terra dopo il Sole?",
      display: "Proxima Centauri",
      answers: ["proxima centauri", "proxima"]
    },
    {
      id: "mega_luna_saturno_atmosfera",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama la luna più grande di Saturno, unica nel Sistema Solare con un'atmosfera densa?",
      display: "Titano",
      answers: ["titano", "titan"]
    },
    {
      id: "mega_cerere",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Qual è l'unico pianeta nano situato nella fascia degli asteroidi tra Marte e Giove?",
      display: "Cerere",
      answers: ["cerere", "ceres"]
    },
    {
      id: "mega_inventore_web",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Chi ha inventato il World Wide Web al CERN nel 1989?",
      display: "Tim Berners-Lee",
      answers: ["tim berners lee", "berners lee", "timothy berners lee"]
    },
    {
      id: "mega_voyager_1",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama la prima sonda spaziale entrata nello spazio interstellare nel 2012?",
      display: "Voyager 1",
      answers: ["voyager 1", "voyager uno"]
    },
    {
      id: "mega_scala_mohs",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama la scala da 1 a 10 usata per misurare la durezza dei minerali?",
      display: "Scala di Mohs",
      answers: ["mohs", "scala di mohs", "scala mohs"]
    },
    {
      id: "mega_avogadro",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama la costante chimica pari a 6,022 × 10²³ particelle per mole?",
      display: "Numero di Avogadro",
      answers: ["avogadro", "numero di avogadro", "costante di avogadro"]
    },
    {
      id: "mega_ada_lovelace",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiamava la matematica inglese considerata la prima programmatrice informatica della storia?",
      display: "Ada Lovelace",
      answers: ["ada lovelace", "lovelace", "augusta ada lovelace", "ada byron"]
    },
    {
      id: "mega_afelio",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama in astronomia il punto dell'orbita in cui un pianeta è più LONTANO dal Sole?",
      display: "Afelio",
      answers: ["afelio", "aphelion"]
    },
    {
      id: "mega_ossa_corpo",
      pack: "space_sci",
      difficulty: "medium",
      prompt: "Quante ossa compongono esattamente lo scheletro di un essere umano adulto?",
      display: "206",
      answers: ["206", "duecentosei"],
      exactOnly: true
    },

    // ==================== GEOGRAFIA, NATURA & STORIA (15) ====================
    {
      id: "mega_bandiera_nepal",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Qual è l'unico Stato al mondo la cui bandiera NON è rettangolare né quadrata?",
      display: "Nepal",
      answers: ["nepal"]
    },
    {
      id: "mega_isola_borneo",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Quale grande isola asiatica è divisa politicamente tra 3 nazioni (Indonesia, Malesia e Brunei)?",
      display: "Borneo",
      answers: ["borneo", "kalimantan"]
    },
    {
      id: "mega_enclave_lesotho",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Quale Stato africano è completamente circondato dal territorio del Sudafrica?",
      display: "Lesotho",
      answers: ["lesotho", "regno del lesotho"]
    },
    {
      id: "mega_capitale_kazakistan",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Qual è la capitale ufficiale del Kazakistan?",
      display: "Astana",
      answers: ["astana", "nur sultan", "nursultan"]
    },
    {
      id: "mega_capitale_nuova_zelanda",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Qual è la capitale della Nuova Zelanda?",
      display: "Wellington",
      answers: ["wellington"]
    },
    {
      id: "mega_capitale_marocco",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Qual è la capitale ufficiale del Marocco?",
      display: "Rabat",
      answers: ["rabat"]
    },
    {
      id: "mega_stretto_bering",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Come si chiama lo stretto che separa la Russia dall'Alaska (Asia e Nord America)?",
      display: "Stretto di Bering",
      answers: ["bering", "stretto di bering"]
    },
    {
      id: "mega_lago_bajkal",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Come si chiama il lago più profondo della Terra (situato in Siberia)?",
      display: "Lago Bajkal",
      answers: ["bajkal", "baikal", "lago bajkal", "lago baikal"]
    },
    {
      id: "mega_mar_sargassi",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Qual è l'unico mare sulla Terra privo di coste, delimitato solo da correnti oceaniche?",
      display: "Mar dei Sargassi",
      answers: ["mar dei sargassi", "mare dei sargassi", "sargassi"]
    },
    {
      id: "mega_caduta_costantinopoli",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "In quale anno esatto cadde Costantinopoli ponendo fine all'Impero Romano d'Oriente?",
      display: "1453",
      answers: ["1453"],
      exactOnly: true
    },
    {
      id: "mega_rivoluzione_francese",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "In quale anno iniziò la Rivoluzione Francese con la presa della Bastiglia?",
      display: "1789",
      answers: ["1789"],
      exactOnly: true
    },
    {
      id: "mega_vallo_adriano",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Quale imperatore romano fece costruire il celebre vallo difensivo in Britannia?",
      display: "Adriano",
      answers: ["adriano", "publio elio adriano"]
    },
    {
      id: "mega_sudamerica_inglese",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Qual è l'unico Stato indipendente del Sud America in cui la lingua ufficiale è l'inglese?",
      display: "Guyana",
      answers: ["guyana", "guiana"]
    },
    {
      id: "mega_deserto_antartide",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Qual è il deserto più esteso della Terra includendo anche i deserti freddi?",
      display: "Antartide",
      answers: ["antartide", "antarctica", "polo sud"]
    },
    {
      id: "mega_capitale_islanda",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Qual è la capitale più settentrionale di uno Stato sovrano al mondo (capitale dell'Islanda)?",
      display: "Reykjavik",
      answers: ["reykjavik", "reikjavik", "rekjavik"]
    },

    // ==================== POP, GAMING, ANIME & INTERNET (15) ====================
    {
      id: "mega_doge_nome",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Come si chiamava davvero lo Shiba Inu diventato famoso come il meme «Doge»?",
      display: "Kabosu",
      answers: ["kabosu"]
    },
    {
      id: "mega_cheems_nome",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Qual era il vero nome del cane Shiba Inu protagonista del meme «Cheems»?",
      display: "Balltze",
      answers: ["balltze", "ball ball"]
    },
    {
      id: "mega_one_piece_nave",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Come si chiamava la prima storica nave della ciurma di Cappello di Paglia in One Piece?",
      display: "Going Merry",
      answers: ["going merry", "merry"]
    },
    {
      id: "mega_isla_nublar",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Come si chiama l'isola fittizia in cui sorge il primo Jurassic Park?",
      display: "Isla Nublar",
      answers: ["isla nublar", "nublar", "isola nublar"]
    },
    {
      id: "mega_youtube_anno",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "In quale anno esatto è stato caricato «Me at the zoo», il primissimo video su YouTube?",
      display: "2005",
      answers: ["2005"],
      exactOnly: true
    },
    {
      id: "mega_monopoli_costosa",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Qual è la proprietà più costosa del classico tabellone del Monopoli italiano?",
      display: "Parco della Vittoria",
      answers: ["parco della vittoria"]
    },
    {
      id: "mega_minecraft_anno",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "In quale anno Notch pubblicò per la prima volta la versione giocabile di Minecraft?",
      display: "2009",
      answers: ["2009"],
      exactOnly: true
    },
    {
      id: "mega_zelda_regno",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Come si chiama il regno fantasy in cui è ambientata quasi tutta la saga di The Legend of Zelda?",
      display: "Hyrule",
      answers: ["hyrule"]
    },
    {
      id: "mega_creatore_mario",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Come si chiama il game designer giapponese creatore di Super Mario e Zelda?",
      display: "Shigeru Miyamoto",
      answers: ["shigeru miyamoto", "miyamoto"]
    },
    {
      id: "mega_death_note_shinigami",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Come si chiama lo Shinigami amante delle mele che lascia cadere il diario in Death Note?",
      display: "Ryuk",
      answers: ["ryuk"]
    },
    {
      id: "mega_bioshock_citta",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Come si chiama la città distopica sottomarina in cui è ambientato il primo BioShock?",
      display: "Rapture",
      answers: ["rapture"]
    },
    {
      id: "mega_creatore_tetris",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Qual è il cognome (o nome completo) dell'ingegnere sovietico che creò Tetris nel 1984?",
      display: "Aleksej Pažitnov",
      answers: ["pajitnov", "pazitnov", "alexey pajitnov", "aleksej pazitnov", "alexei pajitnov", "pazhitnov"]
    },
    {
      id: "mega_cicciogamer_nome",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Qual è il vero nome e cognome dello YouTuber italiano CiccioGamer89?",
      display: "Mirko Alessandrini",
      answers: ["mirko alessandrini", "alessandrini"]
    },
    {
      id: "mega_creatore_one_piece",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Qual è il nome del mangaka creatore di One Piece?",
      display: "Eiichiro Oda",
      answers: ["eiichiro oda", "oda"]
    },
    {
      id: "mega_mewtwo_pokedex",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Qual è il numero esatto di Mewtwo nel Pokédex Nazionale?",
      display: "150",
      answers: ["150", "centocinquanta"],
      exactOnly: true
    },

    // ==================== ITALIA, ARTE & CURIOSITÀ TOSTE (15) ====================
    {
      id: "mega_appennini_cima",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Qual è il nome esatto della vetta più alta degli Appennini (nel massiccio del Gran Sasso)?",
      display: "Corno Grande",
      answers: ["corno grande", "gran sasso", "gran sasso d italia"]
    },
    {
      id: "mega_citta_tiramisu",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Quale città veneta è tradizionalmente considerata la patria del Tiramisù?",
      display: "Treviso",
      answers: ["treviso"]
    },
    {
      id: "mega_civita_regione",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "In quale regione italiana si trova il borgo di Civita di Bagnoregio («la città che muore»)?",
      display: "Lazio",
      answers: ["lazio"]
    },
    {
      id: "mega_tasti_pianoforte",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Quanti tasti ha in totale un pianoforte standard (bianchi + neri)?",
      display: "88",
      answers: ["88", "ottantotto"],
      exactOnly: true
    },
    {
      id: "mega_comune_piu_piccolo",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Come si chiama il comune più piccolo d'Italia per superficie (in Costiera Amalfitana)?",
      display: "Atrani",
      answers: ["atrani"]
    },
    {
      id: "mega_regione_piu_comuni",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Quale regione italiana possiede il maggior numero di comuni (oltre 1.500)?",
      display: "Lombardia",
      answers: ["lombardia"]
    },
    {
      id: "mega_passo_stelvio",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Come si chiama il passo alpino asfaltato più alto d'Italia (2.758 metri)?",
      display: "Passo dello Stelvio",
      answers: ["stelvio", "passo dello stelvio", "passo stelvio"]
    },
    {
      id: "mega_prima_capitale_italia",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "Quale città fu la prima capitale del Regno d'Italia nel 1861?",
      display: "Torino",
      answers: ["torino"]
    },
    {
      id: "mega_scuola_atene",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Quale celebre pittore rinascimentale affrescò la «Scuola di Atene» nei Musei Vaticani?",
      display: "Raffaello Sanzio",
      answers: ["raffaello", "raffaello sanzio", "sanzio"]
    },
    {
      id: "mega_apollo_dafne",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Quale scultore barocco scolpì il capolavoro in marmo «Apollo e Dafne» alla Galleria Borghese?",
      display: "Gian Lorenzo Bernini",
      answers: ["bernini", "gian lorenzo bernini", "gianlorenzo bernini"]
    },
    {
      id: "mega_capoluogo_piu_alto",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Qual è il capoluogo di provincia italiano situato all'altitudine più elevata (931 m)?",
      display: "Enna",
      answers: ["enna"]
    },
    {
      id: "mega_terza_isola_italia",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "Qual è la terza isola più grande d'Italia per superficie dopo Sicilia e Sardegna?",
      display: "Isola d'Elba",
      answers: ["elba", "isola d elba", "isola delba"]
    },
    {
      id: "mega_universita_antica",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "In quale città italiana venne fondata nel 1088 l'università più antica del mondo occidentale?",
      display: "Bologna",
      answers: ["bologna"]
    },
    {
      id: "mega_trattato_cee",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Come si chiama il trattato firmato in Italia nel 1957 che istituì la Comunità Economica Europea?",
      display: "Trattato di Roma",
      answers: ["trattato di roma", "trattati di roma", "roma"]
    },
    {
      id: "mega_cupola_firenze",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Quale architetto rinascimentale progettò la celebre Cupola di Santa Maria del Fiore a Firenze?",
      display: "Filippo Brunelleschi",
      answers: ["brunelleschi", "filippo brunelleschi"]
    }
  ];

  const BY_ID = Object.create(null);
  MEGA_QUESTIONS.forEach(function (q) {
    const norms = [];
    q.answers.forEach(function (a) {
      const n = normalizeText(a);
      if (n && norms.indexOf(n) === -1) norms.push(n);
      const b = stripArticle(n);
      if (b && norms.indexOf(b) === -1) norms.push(b);
    });
    q._normAnswers = norms;
    q._noSpaceAnswers = norms.map(function (n) { return n.replace(/\s+/g, ""); });
    BY_ID[q.id] = q;
  });

  function pickMegaQuestion(pack, difficulty, usedIds) {
    const used = usedIds || [];
    let pool = MEGA_QUESTIONS.slice();
    if (difficulty && difficulty !== "all") {
      const byDiff = pool.filter(function (q) { return q.difficulty === difficulty; });
      if (byDiff.length >= 4) pool = byDiff;
    }
    if (pack && pack !== "all") {
      const byPack = pool.filter(function (q) { return q.pack === pack; });
      if (byPack.length >= 4) pool = byPack;
    }
    const unused = pool.filter(function (q) { return used.indexOf(q.id) === -1; });
    const list = unused.length > 0 ? unused : pool;
    return list[Math.floor(Math.random() * list.length)];
  }

  function validateMegaAnswer(questionId, rawInput) {
    const q = BY_ID[questionId];
    if (!q) return { ok: false, message: "Domanda non trovata." };

    const normFull = normalizeText(rawInput);
    if (!normFull) return { ok: false, message: "Scrivi una risposta!" };
    const normBare = stripArticle(normFull);

    // 1. Corrispondenza esatta (con, senza articolo e senza spazi)
    const noSpaceFull = normFull.replace(/\s+/g, "");
    const noSpaceBare = normBare.replace(/\s+/g, "");
    for (let i = 0; i < q._normAnswers.length; i++) {
      const target = q._normAnswers[i];
      const targetNS = q._noSpaceAnswers[i];
      if (
        normFull === target ||
        (normBare && normBare === target) ||
        (noSpaceFull.length >= 4 && noSpaceFull === targetNS) ||
        (noSpaceBare.length >= 4 && noSpaceBare === targetNS)
      ) {
        return { ok: true, display: q.display };
      }
    }

    // 2. Tolleranza refusi SOLO per risposte testuali non numeriche
    if (!q.exactOnly) {
      const tries = [normFull];
      if (normBare && normBare !== normFull) tries.push(normBare);

      for (let t = 0; t < tries.length; t++) {
        const cand = tries[t];
        if (cand.length < 5) continue;
        const allowed = cand.length >= 9 ? 2 : 1;
        for (let i = 0; i < q._normAnswers.length; i++) {
          const target = q._normAnswers[i];
          if (target.length < 5 || /^\d+$/.test(target)) continue;
          if (Math.abs(cand.length - target.length) > allowed) continue;
          if (cand[0] !== target[0]) continue;
          if (damerau(cand, target) <= allowed) {
            return { ok: true, display: q.display };
          }
        }
      }
    }

    return { ok: false, message: "❌ Risposta sbagliata! Riprova subito!" };
  }

  function getMegaQuestionById(id) {
    return BY_ID[id] || null;
  }

  window.AstroMega = {
    QUESTIONS: MEGA_QUESTIONS,
    pickMegaQuestion: pickMegaQuestion,
    validateMegaAnswer: validateMegaAnswer,
    getMegaQuestionById: getMegaQuestionById
  };
})();
