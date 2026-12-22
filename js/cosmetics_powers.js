/* ==========================================================================
   ASTROLION — Negozio Cosmetici, Poteri Attivi & Sabotaggio Fantasma (v34)
   ========================================================================== */
(function () {
  "use strict";

  // ==================== 1. SCIE DELLA BOMBA ====================
  const TRAILS = [
    {
      id: "classic",
      name: "Plasma Base",
      desc: "Colore dinamico legato alla rarità",
      cost: 0,
      colors: ["#22e6ff", "#12f29d", "#ffe45e"],
      preview: "linear-gradient(90deg, #22e6ff, #12f29d, #ffe45e)"
    },
    {
      id: "frost",
      name: "Cometa Glaciale",
      desc: "Cristalli di ghiaccio bianco-ciano",
      cost: 100,
      colors: ["#e0f2fe", "#67e8f9", "#38bdf8", "#ffffff"],
      preview: "linear-gradient(90deg, #ffffff, #67e8f9, #38bdf8)"
    },
    {
      id: "solar",
      name: "Fiamma Solare",
      desc: "Scia infuocata oro, arancio e lava",
      cost: 110,
      colors: ["#ffe45e", "#ff9f1c", "#ff3370", "#ff5900"],
      preview: "linear-gradient(90deg, #ffe45e, #ff9f1c, #ff3370)"
    },
    {
      id: "matrix",
      name: "Matrix Neon",
      desc: "Impulsi digitali verde smeraldo",
      cost: 120,
      colors: ["#12f29d", "#4ade80", "#00ffa3", "#b9fbc0"],
      preview: "linear-gradient(90deg, #065f46, #12f29d, #b9fbc0)"
    },
    {
      id: "rainbow",
      name: "Arcobaleno Quasar",
      desc: "Scia prismatica multicolore",
      cost: 140,
      colors: ["#ff3370", "#ff9f1c", "#ffe45e", "#12f29d", "#22e6ff", "#df57f7"],
      preview: "linear-gradient(90deg, #ff3370, #ffe45e, #12f29d, #22e6ff, #df57f7)"
    },
    {
      id: "void",
      name: "Buco Nero",
      desc: "Energia oscura viola-magenta",
      cost: 160,
      colors: ["#a855f7", "#df57f7", "#6d28d9", "#f5d0fe"],
      preview: "linear-gradient(90deg, #3b0764, #a855f7, #f5d0fe)"
    }
  ];

  // ==================== 2. CORNICI POD ====================
  const FRAMES = [
    {
      id: "classic",
      name: "Standard",
      desc: "Scafo spaziale di ordinanza",
      cost: 0,
      border: "#384ea8",
      accent: "#22e6ff",
      thruster: "#22e6ff",
      bgTint: null
    },
    {
      id: "emerald",
      name: "Smeraldo Bio",
      desc: "Scafo smeraldo con propulsori verdi",
      cost: 100,
      border: "#12f29d",
      accent: "#6ee7b7",
      thruster: "#12f29d",
      bgTint: "rgba(10, 48, 40, 0.92)"
    },
    {
      id: "cyber",
      name: "Cyber Neon",
      desc: "Bordo olografico ciano alta tensione",
      cost: 110,
      border: "#22e6ff",
      accent: "#e0f2fe",
      thruster: "#67e8f9",
      bgTint: "rgba(8, 38, 66, 0.92)"
    },
    {
      id: "crimson",
      name: "Furia Nova",
      desc: "Corazza cremisi con reattori rossi",
      cost: 120,
      border: "#ff3370",
      accent: "#ff9f1c",
      thruster: "#ff5900",
      bgTint: "rgba(56, 14, 34, 0.92)"
    },
    {
      id: "gold",
      name: "Oro Reale",
      desc: "Cornice dorata da campione spaziale",
      cost: 130,
      border: "#ffe45e",
      accent: "#ffffff",
      thruster: "#ffc425",
      bgTint: "rgba(50, 36, 10, 0.92)"
    },
    {
      id: "prism",
      name: "Prisma Galattico",
      desc: "Bordo arcobaleno animato in orbita",
      cost: 180,
      border: "#df57f7",
      accent: "#22e6ff",
      thruster: "#df57f7",
      bgTint: "rgba(34, 16, 62, 0.92)",
      animatedPrism: true
    }
  ];

  // ==================== 3. TITOLI PILOTA ====================
  const TITLES = [
    { id: "", name: "Nessun Titolo", label: "", color: "#94a3b8", cost: 0 },
    { id: "cecchino", name: "Cecchino", label: "CECCHINO", color: "#22e6ff", cost: 60 },
    { id: "stella_oscura", name: "Stella Oscura", label: "STELLA OSCURA", color: "#df57f7", cost: 80 },
    { id: "piromane", name: "Piromane", label: "PIROMANE", color: "#ff9f1c", cost: 90 },
    { id: "genio_quasar", name: "Genio Quasar", label: "GENIO QUASAR", color: "#ffe45e", cost: 100 },
    { id: "immortale", name: "Immortale", label: "IMMORTALE", color: "#12f29d", cost: 140 },
    { id: "re_supernova", name: "Re Supernova", label: "RE SUPERNOVA", color: "#ff5e9c", cost: 200 }
  ];

  // ==================== 4. EMOTE EXTRA SBLOCCABILI ====================
  const EXTRA_EMOTES = [
    { id: "emote_ghost", emote: "👻", icon: "ghost", name: "Fantasma", cost: 50 },
    { id: "emote_sunglasses", emote: "😎", icon: "sunglasses", name: "Cool", cost: 65 },
    { id: "emote_meteor", emote: "☄️", icon: "meteor", name: "Meteora", cost: 75 },
    { id: "emote_cat", emote: "🐱", icon: "space_cat", name: "Astro-Gatto", cost: 90 }
  ];

  // ==================== 5. POTERI / GADGET ATTIVI (1 USO A PARTITA) ====================
  const POWERS = [
    {
      id: "shield_burst",
      name: "Scudo",
      fullName: "Scudo Rapido",
      icon: "shield",
      emoji: "🛡️",
      color: "#12f29d",
      turnOnly: false,
      desc: "Attiva subito uno Scudo che para la tua prossima esplosione."
    },
    {
      id: "skip_turn",
      name: "Salta",
      fullName: "Salta Turno",
      icon: "kangaroo",
      emoji: "🦘",
      color: "#22e6ff",
      turnOnly: true,
      desc: "Nel tuo turno passa subito la bomba al prossimo senza rispondere."
    },
    {
      id: "time_boost",
      name: "+5s",
      fullName: "Ricarica +5s",
      icon: "hourglass",
      emoji: "⏳",
      color: "#ffe45e",
      turnOnly: true,
      desc: "Nel tuo turno aggiunge +5 secondi alla miccia della bomba."
    },
    {
      id: "flip_dir",
      name: "Inverti",
      fullName: "Inversione",
      icon: "reverse",
      emoji: "🔄",
      color: "#df57f7",
      turnOnly: false,
      desc: "Inverte subito il senso di rotazione della bomba in orbita."
    },
    {
      id: "hint_letter",
      name: "Indizio",
      fullName: "Indizio Parola",
      icon: "lightbulb",
      emoji: "💡",
      color: "#ff9f1c",
      turnOnly: true,
      desc: "Nel tuo turno ti svela in segreto iniziale, finale e lunghezza di una risposta valida."
    },
    {
      id: "radar_jam",
      name: "Disturbo",
      fullName: "Disturbo Radar (•••)",
      icon: "glitch_eye",
      emoji: "📡",
      color: "#df57f7",
      turnOnly: false,
      offTurnOnly: true,
      notInRaid: true,
      desc: "Fuori turno sabota per 1 turno chi ha la bomba: vede solo •••• mentre scrive e parole usate offuscate!"
    },
    {
      id: "bounce_back",
      name: "Rimbalzo",
      fullName: "Rimbalzo al Mittente",
      icon: "boomerang",
      emoji: "🪃",
      color: "#ffc425",
      turnOnly: true,
      desc: "Nel tuo turno rispedisce subito la bomba indietro al pilota che te l'ha appena lanciata, senza rispondere!"
    },
    {
      id: "reroll_question",
      name: "Cambia",
      fullName: "Cambia Domanda",
      icon: "shuffle",
      emoji: "🔀",
      color: "#38bdf8",
      turnOnly: true,
      desc: "Nel tuo turno sostituisce all'istante la domanda con una nuova categoria, mantenendo la miccia dov'è!"
    },
    {
      id: "glacial_stasis",
      name: "Stasi 4s",
      fullName: "Stasi Glaciale (4s)",
      icon: "ice",
      emoji: "🧊",
      color: "#67e8f9",
      turnOnly: true,
      desc: "Nel tuo turno blocca completamente la miccia per 4 secondi mentre scrivi con calma!"
    },
    {
      id: "recycle_word",
      name: "Ricicla",
      fullName: "Parola Riciclata (Jolly)",
      icon: "star_badge",
      emoji: "★",
      color: "#12f29d",
      turnOnly: true,
      desc: "Nel tuo turno ti permette di ripetere 1 parola già usata nel round come risposta valida (10 pt)!"
    },
    {
      id: "orbital_chaos",
      name: "Caos",
      fullName: "Caos Orbitale",
      icon: "vortex",
      emoji: "🌀",
      color: "#a855f7",
      turnOnly: false,
      minAlive: 3,
      desc: "Rimescola all'istante la posizione di tutte le astronavi nell'orbita, cambiando subito il prossimo bersaglio!"
    }
  ];

  // ==================== 6. CATALOGO SCELTA MODIFICATORE FANTASMA ====================
  const GHOST_OFFER_CHANCE = 0.45;
  const GHOST_OFFER_CONSECUTIVE_CHANCE = 0.16;

  const GHOST_MOD_CATALOG = [
    {
      id: "blackout",
      icon: "blindfold",
      emoji: "🙈",
      title: "PAROLE NASCOSTE",
      shortDesc: "Risposte già usate oscurate!",
      color: "#5b7aff"
    },
    {
      id: "heal_hunt",
      icon: "green_heart",
      emoji: "💚",
      title: "RARA = +1 VITA",
      shortDesc: "Prima risposta 60+ pt cura +1 ♥",
      color: "#12f29d"
    },
    {
      id: "common_boomerang",
      icon: "warning",
      emoji: "⚠️",
      title: "BANALE = TOCCA A TE",
      shortDesc: "Risposta Comune: rispondi ancora!",
      color: "#ffc425"
    },
    {
      id: "hidden_fuse",
      icon: "bomb",
      emoji: "💣",
      title: "MICCIA NASCOSTA",
      shortDesc: "Nessun colore né beep accelerati",
      color: "#94a3b8"
    },
    {
      id: "no_buffer",
      icon: "hourglass",
      emoji: "⏳",
      title: "NO SCUDO 8s",
      shortDesc: "Il tempo residuo non risale mai",
      color: "#fb7185"
    },
    {
      id: "rare_shield",
      icon: "shield",
      emoji: "🛡️",
      title: "RARA = SCUDO",
      shortDesc: "Risposta 85+ pt para l'esplosione",
      color: "#22e6ff"
    },
    {
      id: "turbo",
      icon: "bolt",
      emoji: "⚡",
      title: "BOMBA 1.55x",
      shortDesc: "La miccia corre molto più veloce!",
      color: "#ff8c24"
    },
    {
      id: "zero_g",
      icon: "upside_down",
      emoji: "🙃",
      title: "ARENA CAPOVOLTA",
      shortDesc: "Schermo a testa in giù a 180°!",
      color: "#df57f7"
    },
    {
      id: "password_input",
      icon: "lock",
      emoji: "🔒",
      title: "SCRITTURA ••••",
      shortDesc: "Mentre scrivi vedi solo pallini!",
      color: "#df57f7"
    },
    {
      id: "reverse",
      icon: "reverse",
      emoji: "🔄",
      title: "GIRO AL CONTRARIO",
      shortDesc: "La bomba gira in senso antiorario",
      color: "#df57f7",
      minAlive: 3
    },
    {
      id: "random_target",
      icon: "dice",
      emoji: "🎲",
      title: "TURNI A CASO",
      shortDesc: "La bomba salta su un pilota a caso",
      color: "#22e6ff",
      minAlive: 3
    },
    {
      id: "critical_bomb",
      icon: "skull_bones",
      emoji: "☠️",
      title: "BOMBA -2 VITE",
      shortDesc: "Se esplode toglie 2 ♥ invece di 1!",
      color: "#ff3370",
      needMultiHeart: true
    },
    {
      id: "mistake_penalty",
      icon: "alarm",
      emoji: "⏰",
      title: "ERRORE = -2s MICCIA",
      shortDesc: "Ogni sbaglio brucia 2s di miccia!",
      color: "#ff3370"
    },
    {
      id: "growing_len",
      icon: "ruler",
      emoji: "📏",
      title: "SEMPRE PIÙ LUNGA",
      shortDesc: "Ogni parola lunga almeno quanto la prima",
      color: "#22e6ff"
    },
    {
      id: "escalate_round",
      icon: "fire",
      emoji: "🔥",
      title: "TURBO CRESCENTE",
      shortDesc: "Ogni passaggio accelera la miccia!",
      color: "#ff6b00"
    },
    {
      id: "no_backspace",
      icon: "forbidden",
      emoji: "🚫",
      title: "VIETATO CANCELLARE",
      shortDesc: "Backspace bloccato: svuota tutto o invia!",
      color: "#ff5e9c"
    },
    {
      id: "mirror_input",
      icon: "curse_orb",
      emoji: "🔮",
      title: "SCRITTURA SPECCHIATA",
      shortDesc: "Scrivi allo specchio orizzontale!",
      color: "#38bdf8"
    }
  ];

  function findById(list, id) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  function getTrailById(id) { return findById(TRAILS, id); }
  function getFrameById(id) { return findById(FRAMES, id); }
  function getTitleById(id) {
    for (let i = 0; i < TITLES.length; i++) {
      if (TITLES[i].id === id) return TITLES[i];
    }
    return TITLES[0];
  }
  function getPowerById(id) { return findById(POWERS, id); }
  function getGhostModById(id) {
    for (let i = 0; i < GHOST_MOD_CATALOG.length; i++) {
      if (GHOST_MOD_CATALOG[i].id === id) return GHOST_MOD_CATALOG[i];
    }
    return null;
  }

  function pickRandomPowerId(excludeId, opts) {
    const o = opts || {};
    const gameMode = o.gameMode || "ffa";
    const aliveCount = typeof o.aliveCount === "number" ? o.aliveCount : 4;
    let pool = POWERS.filter(function (pw) {
      if (pw.notInRaid && gameMode === "raid") return false;
      if (pw.minAlive && aliveCount < pw.minAlive) return false;
      return true;
    });
    if (!pool.length) pool = POWERS.slice();
    if (excludeId && pool.length > 1) {
      pool = pool.filter(function (pw) { return pw.id !== excludeId; });
    }
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  function pickGhostModOptions(count, opts) {
    const o = opts || {};
    const aliveCount = typeof o.aliveCount === "number" ? o.aliveCount : 3;
    const hasMultiHeart = !!o.hasMultiHeart;
    const excludeId = o.excludeId || null;
    const eligible = GHOST_MOD_CATALOG.filter(function (item) {
      if (item.minAlive && aliveCount < item.minAlive) return false;
      if (item.needMultiHeart && !hasMultiHeart) return false;
      if (excludeId && item.id === excludeId) return false;
      return true;
    });
    const copy = eligible.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy.slice(0, Math.min(count || 3, copy.length)).map(function (item) {
      return {
        id: item.id,
        icon: item.icon,
        emoji: item.emoji,
        title: item.title,
        shortDesc: item.shortDesc,
        color: item.color
      };
    });
  }

  function sampleTrailColor(trailId, stepIdx, fallbackColor) {
    if (!trailId || trailId === "classic") return fallbackColor || "#12f29d";
    const t = getTrailById(trailId);
    if (!t || !t.colors || !t.colors.length) return fallbackColor || "#12f29d";
    return t.colors[Math.abs(Math.floor(stepIdx)) % t.colors.length];
  }

  function resolvePodFrameVisual(frameId, nowMs) {
    const f = getFrameById(frameId);
    if (!f || f.id === "classic") return null;
    if (f.animatedPrism) {
      const palette = ["#ff3370", "#ff9f1c", "#ffe45e", "#12f29d", "#22e6ff", "#df57f7"];
      const idx = Math.floor((nowMs || 0) / 220) % palette.length;
      const nextIdx = (idx + 2) % palette.length;
      return {
        border: palette[idx],
        accent: palette[nextIdx],
        thruster: palette[idx],
        bgTint: f.bgTint
      };
    }
    return {
      border: f.border,
      accent: f.accent,
      thruster: f.thruster,
      bgTint: f.bgTint
    };
  }

  window.AstroExtras = {
    TRAILS: TRAILS,
    FRAMES: FRAMES,
    TITLES: TITLES,
    EXTRA_EMOTES: EXTRA_EMOTES,
    POWERS: POWERS,
    GHOST_OFFER_CHANCE: GHOST_OFFER_CHANCE,
    GHOST_OFFER_CONSECUTIVE_CHANCE: GHOST_OFFER_CONSECUTIVE_CHANCE,
    GHOST_MOD_CATALOG: GHOST_MOD_CATALOG,
    getTrailById: getTrailById,
    getFrameById: getFrameById,
    getTitleById: getTitleById,
    getPowerById: getPowerById,
    getGhostModById: getGhostModById,
    pickRandomPowerId: pickRandomPowerId,
    pickGhostModOptions: pickGhostModOptions,
    sampleTrailColor: sampleTrailColor,
    resolvePodFrameVisual: resolvePodFrameVisual
  };
})();
