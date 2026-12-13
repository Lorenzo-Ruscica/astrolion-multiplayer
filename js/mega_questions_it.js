/* ==========================================================================
   ASTROLION — Mega Domande Rare a Risposta Secca (Vittoria Istantanea!)
   60 domande con UNA sola risposta esatta + alias/sinonimi + tolleranza refusi
   ========================================================================== */
(function () {
  "use strict";

  const ITALIAN_ARTICLES_RE = /^(il|lo|la|i|gli|le|un|uno|una|l)\s+/;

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
    // ==================== SPAZIO, SCIENZA & TECH ====================
    {
      id: "mega_sagittarius_a",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama il buco nero supermassiccio al centro della Via Lattea?",
      display: "Sagittarius A*",
      answers: ["sagittarius a", "sagittarius a*", "sagittario a", "sagittario a*", "sgr a", "sgr a*"]
    },
    {
      id: "mega_venere_rotazione",
      pack: "space_sci",
      difficulty: "medium",
      prompt: "Quale pianeta del Sistema Solare ruota su se stesso in senso opposto alla Terra (il Sole sorge a Ovest)?",
      display: "Venere",
      answers: ["venere", "venus"]
    },
    {
      id: "mega_monte_olimpo",
      pack: "space_sci",
      difficulty: "medium",
      prompt: "Come si chiama il vulcano più alto dell'intero Sistema Solare (su Marte)?",
      display: "Monte Olimpo",
      answers: ["monte olimpo", "olympus mons", "olimpo"]
    },
    {
      id: "mega_simbolo_au",
      pack: "space_sci",
      difficulty: "easy",
      prompt: "Quale elemento chimico ha come simbolo «Au» nella tavola periodica?",
      display: "Oro",
      answers: ["oro", "aurum", "gold"]
    },
    {
      id: "mega_simbolo_w",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Quale elemento chimico ha come simbolo una sola lettera «W»?",
      display: "Tungsteno",
      answers: ["tungsteno", "wolframio", "volframio", "tungsten"]
    },
    {
      id: "mega_cuori_polpo",
      pack: "space_sci",
      difficulty: "medium",
      prompt: "Quanti cuori possiede un polpo?",
      display: "3",
      answers: ["3", "tre"],
      exactOnly: true
    },
    {
      id: "mega_primo_pari",
      pack: "space_sci",
      difficulty: "easy",
      prompt: "Qual è l'unico numero primo pari esistente?",
      display: "2",
      answers: ["2", "due"],
      exactOnly: true
    },
    {
      id: "mega_ossa_corpo",
      pack: "space_sci",
      difficulty: "medium",
      prompt: "Quante ossa compongono lo scheletro di un essere umano adulto?",
      display: "206",
      answers: ["206", "duecentosei"],
      exactOnly: true
    },
    {
      id: "mega_primo_uomo_spazio",
      pack: "space_sci",
      difficulty: "medium",
      prompt: "Come si chiamava il primo essere umano ad andare nello spazio (1961)?",
      display: "Yuri Gagarin",
      answers: ["yuri gagarin", "gagarin", "jurij gagarin", "juri gagarin"]
    },
    {
      id: "mega_apollo_anno",
      pack: "space_sci",
      difficulty: "easy",
      prompt: "In che anno l'uomo mise piede per la prima volta sulla Luna (Apollo 11)?",
      display: "1969",
      answers: ["1969", "millenovecentosessantanove"],
      exactOnly: true
    },
    {
      id: "mega_metallo_liquido",
      pack: "space_sci",
      difficulty: "easy",
      prompt: "Qual è l'unico metallo che è liquido a temperatura ambiente?",
      display: "Mercurio",
      answers: ["mercurio", "hg"]
    },
    {
      id: "mega_stella_vicina",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Qual è la stella più vicina alla Terra dopo il Sole?",
      display: "Proxima Centauri",
      answers: ["proxima centauri", "alfa centauri", "alpha centauri", "proxima"]
    },
    {
      id: "mega_osso_piu_piccolo",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Come si chiama l'osso più piccolo del corpo umano (si trova nell'orecchio)?",
      display: "Staffa",
      answers: ["staffa", "stapes"]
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
      id: "mega_cane_spazio",
      pack: "space_sci",
      difficulty: "easy",
      prompt: "Come si chiamava la cagnolina sovietica mandata in orbita sullo Sputnik 2 nel 1957?",
      display: "Laika",
      answers: ["laika", "lajka"]
    },

    // ==================== GEOGRAFIA, NATURA & STORIA ====================
    {
      id: "mega_bandiera_nepal",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Qual è l'unico Stato al mondo la cui bandiera NON è rettangolare né quadrata?",
      display: "Nepal",
      answers: ["nepal"]
    },
    {
      id: "mega_capitale_australia",
      pack: "geo_nat",
      difficulty: "easy",
      prompt: "Qual è la capitale ufficiale dell'Australia?",
      display: "Canberra",
      answers: ["canberra"]
    },
    {
      id: "mega_capitale_brasile",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Qual è la capitale del Brasile?",
      display: "Brasilia",
      answers: ["brasilia", "brasileira"]
    },
    {
      id: "mega_capitale_canada",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Qual è la capitale del Canada?",
      display: "Ottawa",
      answers: ["ottawa"]
    },
    {
      id: "mega_isola_borneo",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Quale grande isola asiatica è divisa tra 3 nazioni (Indonesia, Malesia e Brunei)?",
      display: "Borneo",
      answers: ["borneo", "kalimantan"]
    },
    {
      id: "mega_fossa_marianne",
      pack: "geo_nat",
      difficulty: "easy",
      prompt: "Come si chiama il punto più profondo degli oceani terrestri?",
      display: "Fossa delle Marianne",
      answers: ["fossa delle marianne", "marianne", "abisso challenger", "challenger deep"]
    },
    {
      id: "mega_stato_piu_piccolo",
      pack: "geo_nat",
      difficulty: "easy",
      prompt: "Qual è lo Stato indipendente più piccolo al mondo per superficie?",
      display: "Città del Vaticano",
      answers: ["citta del vaticano", "vaticano", "stato della citta del vaticano"]
    },
    {
      id: "mega_muro_berlino",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "In che anno è caduto il Muro di Berlino?",
      display: "1989",
      answers: ["1989"],
      exactOnly: true
    },
    {
      id: "mega_scoperta_america",
      pack: "geo_nat",
      difficulty: "easy",
      prompt: "In che anno Cristoforo Colombo sbarcò in America?",
      display: "1492",
      answers: ["1492"],
      exactOnly: true
    },
    {
      id: "mega_mammifero_vola",
      pack: "geo_nat",
      difficulty: "easy",
      prompt: "Qual è l'unico mammifero capace di volare attivamente?",
      display: "Pipistrello",
      answers: ["pipistrello", "pipistrelli", "chirottero", "chirotteri"]
    },
    {
      id: "mega_capitale_turchia",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Qual è la capitale della Turchia?",
      display: "Ankara",
      answers: ["ankara"]
    },
    {
      id: "mega_deserto_piu_grande",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Qual è il deserto caldo più grande della Terra?",
      display: "Sahara",
      answers: ["sahara", "deserto del sahara"]
    },
    {
      id: "mega_fiume_egitto",
      pack: "geo_nat",
      difficulty: "easy",
      prompt: "Come si chiama il fiume più lungo dell'Africa?",
      display: "Nilo",
      answers: ["nilo", "fiume nilo"]
    },
    {
      id: "mega_capitale_islanda",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Qual è la capitale dell'Islanda?",
      display: "Reykjavik",
      answers: ["reykjavik", "reikjavik", "rekjavik"]
    },
    {
      id: "mega_titanic_anno",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "In che anno affondò il Titanic?",
      display: "1912",
      answers: ["1912"],
      exactOnly: true
    },

    // ==================== POP, GAMING, ANIME & INTERNET ====================
    {
      id: "mega_villaggio_naruto",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Come si chiama il villaggio natale di Naruto Uzumaki?",
      display: "Konoha",
      answers: ["konoha", "villaggio della foglia", "konohagakure", "foglia"]
    },
    {
      id: "mega_doge_nome",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Come si chiamava davvero lo Shiba Inu diventato famoso come il meme «Doge»?",
      display: "Kabosu",
      answers: ["kabosu"]
    },
    {
      id: "mega_youtube_anno",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "In che anno è nato YouTube (con il primo video «Me at the zoo»)?",
      display: "2005",
      answers: ["2005"],
      exactOnly: true
    },
    {
      id: "mega_favij_nome",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Qual è il vero nome (o nome e cognome) dello YouTuber italiano Favij?",
      display: "Lorenzo Ostuni",
      answers: ["lorenzo ostuni", "lorenzo", "ostuni"]
    },
    {
      id: "mega_minecraft_creatore",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Con quale soprannome è conosciuto il creatore originale di Minecraft (Markus Persson)?",
      display: "Notch",
      answers: ["notch", "markus persson", "persson"]
    },
    {
      id: "mega_minecraft_boss",
      pack: "pop_game",
      difficulty: "easy",
      prompt: "Come si chiama il drago boss finale della dimensione End in Minecraft?",
      display: "Ender Drago",
      answers: ["ender drago", "ender dragon", "drago dell end", "enderdragon", "enderdrago"]
    },
    {
      id: "mega_isla_nublar",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Come si chiama l'isola fittizia dove sorge il primo Jurassic Park?",
      display: "Isla Nublar",
      answers: ["isla nublar", "nublar", "isola nublar"]
    },
    {
      id: "mega_pikachu_numero",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Qual è il numero di Pikachu nel Pokédex Nazionale?",
      display: "25",
      answers: ["25", "venticinque", "025"],
      exactOnly: true
    },
    {
      id: "mega_zelda_protagonista",
      pack: "pop_game",
      difficulty: "easy",
      prompt: "Come si chiama il protagonista con la tunica verde della saga The Legend of Zelda?",
      display: "Link",
      answers: ["link"]
    },
    {
      id: "mega_death_note_protagonista",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Come si chiama lo studente protagonista di Death Note?",
      display: "Light Yagami",
      answers: ["light yagami", "light", "yagami", "kira"]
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
      id: "mega_goku_pianeta",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Come si chiamava il pianeta natale dei Saiyan in Dragon Ball?",
      display: "Pianeta Vegeta",
      answers: ["vegeta", "pianeta vegeta", "plant"]
    },
    {
      id: "mega_gta5_citta",
      pack: "pop_game",
      difficulty: "easy",
      prompt: "Come si chiama la città principale in cui è ambientato GTA V?",
      display: "Los Santos",
      answers: ["los santos"]
    },
    {
      id: "mega_harry_potter_gufo",
      pack: "pop_game",
      difficulty: "easy",
      prompt: "Come si chiama la civetta bianca di Harry Potter?",
      display: "Edvige",
      answers: ["edvige", "hedwig"]
    },
    {
      id: "mega_fnaf_pizzeria",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Come si chiama l'orso animatronico mascotte di Five Nights at Freddy's?",
      display: "Freddy Fazbear",
      answers: ["freddy fazbear", "freddy"]
    },
    {
      id: "mega_rickroll_cantante",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Chi è il cantante della canzone meme del «Rickroll» (Never Gonna Give You Up)?",
      display: "Rick Astley",
      answers: ["rick astley", "astley"]
    },
    {
      id: "mega_tetris_paese",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "In quale Paese (allora repubblica sovietica) è stato inventato Tetris nel 1984?",
      display: "Russia",
      answers: ["russia", "unione sovietica", "urss"]
    },
    {
      id: "mega_monopoli_prigione",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Qual è la proprietà più costosa del classico Monopoli italiano?",
      display: "Parco della Vittoria",
      answers: ["parco della vittoria"]
    },

    // ==================== ITALIA, CIBO & QUOTIDIANO ====================
    {
      id: "mega_regioni_italia",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Quante sono le regioni d'Italia?",
      display: "20",
      answers: ["20", "venti"],
      exactOnly: true
    },
    {
      id: "mega_fiume_italia",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Qual è il fiume più lungo d'Italia?",
      display: "Po",
      answers: ["po", "fiume po"],
      exactOnly: true
    },
    {
      id: "mega_appennini_cima",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Qual è la vetta più alta degli Appennini (in Abruzzo)?",
      display: "Corno Grande (Gran Sasso)",
      answers: ["corno grande", "gran sasso", "gran sasso d italia"]
    },
    {
      id: "mega_lago_piu_grande",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Qual è il lago più grande d'Italia per superficie?",
      display: "Lago di Garda",
      answers: ["lago di garda", "garda", "benaco"]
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
      id: "mega_formaggio_carbonara",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Qual è il formaggio della ricetta tradizionale romana della Carbonara?",
      display: "Pecorino Romano",
      answers: ["pecorino romano", "pecorino"]
    },
    {
      id: "mega_dante_guida",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "Quale poeta latino guida Dante attraverso l'Inferno e il Purgatorio nella Divina Commedia?",
      display: "Virgilio",
      answers: ["virgilio", "publio virgilio marone"]
    },
    {
      id: "mega_italia_repubblica",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "In che anno si tenne il referendum che fece nascere la Repubblica Italiana?",
      display: "1946",
      answers: ["1946"],
      exactOnly: true
    },
    {
      id: "mega_mondiali_italia_2006",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "In quale stadio/città l'Italia vinse i Mondiali di calcio del 2006?",
      display: "Berlino",
      answers: ["berlino", "olympiastadion", "stadio olimpico di berlino"]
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
      id: "mega_alfabeto_italiano",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "Quante lettere ha l'alfabeto italiano tradizionale (escluse J, K, W, X, Y)?",
      display: "21",
      answers: ["21", "ventuno"],
      exactOnly: true
    }
  ];

  const BY_ID = Object.create(null);
  MEGA_QUESTIONS.forEach(function (q) {
    q._normAnswers = q.answers.map(function (a) { return normalizeText(a); }).filter(Boolean);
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

    // 1. Corrispondenza esatta
    for (let i = 0; i < q._normAnswers.length; i++) {
      const target = q._normAnswers[i];
      if (normFull === target || (normBare && normBare === target)) {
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
