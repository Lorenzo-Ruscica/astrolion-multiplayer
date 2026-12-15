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
    }
  ];

  // ==================== 6. AZIONI SABOTAGGIO FANTASMA ====================
  const GHOST_COOLDOWN_MS = 18000;
  const GHOST_ACTIONS = [
    {
      id: "meteor_storm",
      name: "Meteoriti",
      icon: "meteor",
      emoji: "☄️",
      color: "#ff9f1c",
      desc: "Scatena una pioggia di meteoriti sull'arena e fa tremare il bersaglio!"
    },
    {
      id: "screen_glitch",
      name: "Glitch",
      icon: "glitch_eye",
      emoji: "📡",
      color: "#22e6ff",
      desc: "Disturba lo schermo del bersaglio con interferenze olografiche per 4s!"
    },
    {
      id: "chaos_curse",
      name: "Maledici",
      icon: "curse_orb",
      emoji: "🔮",
      color: "#df57f7",
      desc: "Infesta il prossimo round garantendo un modificatore caotico!"
    }
  ];

  const GHOST_CURSE_MOD_IDS = [
    "zero_g",
    "password_input",
    "reverse",
    "turbo",
    "blackout",
    "blink_prompt",
    "random_target",
    "critical_bomb"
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
  function getGhostActionById(id) { return findById(GHOST_ACTIONS, id); }

  function pickRandomPowerId() {
    return POWERS[Math.floor(Math.random() * POWERS.length)].id;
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
    GHOST_ACTIONS: GHOST_ACTIONS,
    GHOST_COOLDOWN_MS: GHOST_COOLDOWN_MS,
    GHOST_CURSE_MOD_IDS: GHOST_CURSE_MOD_IDS,
    getTrailById: getTrailById,
    getFrameById: getFrameById,
    getTitleById: getTitleById,
    getPowerById: getPowerById,
    getGhostActionById: getGhostActionById,
    pickRandomPowerId: pickRandomPowerId,
    sampleTrailColor: sampleTrailColor,
    resolvePodFrameVisual: resolvePodFrameVisual
  };
})();
