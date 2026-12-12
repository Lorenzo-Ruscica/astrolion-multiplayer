/* ==========================================================================
   ASTROLION — Intelligenza Artificiale Bot Spaziali Italiani
   Simulano piloti reali: digitazione lettera per lettera, scelta pesata per rarità,
   cambio risposta se un altro giocatore "ruba" la parola, ed esitazioni realistiche!
   ========================================================================== */
(function () {
  "use strict";

  const BOT_POOL = [
    { name: "CosmoGianni", avatar: "cosmonauta", baseElo: 1020 },
    { name: "NebulaSara", avatar: "medusa_nebula", baseElo: 1160 },
    { name: "QuasarMarco", avatar: "re_quasar", baseElo: 1390 },
    { name: "AstroGiulia", avatar: "micio_quantico", baseElo: 1090 },
    { name: "PulsarLeo", avatar: "pulsar_bot", baseElo: 1210 },
    { name: "CometaVale", avatar: "drago_halley", baseElo: 1280 },
    { name: "KrillOscuro", avatar: "krill_oscuro", baseElo: 1320 },
    { name: "ZorgMatteo", avatar: "alieno_zorg", baseElo: 940 },
    { name: "SondaChiara", avatar: "sonda_dorado", baseElo: 1050 },
    { name: "SolareEnzo", avatar: "paladino_solare", baseElo: 1180 },
    { name: "VuotoElena", avatar: "entita_vuoto", baseElo: 1350 },
    { name: "KrillPippo", avatar: "astro_krill", baseElo: 890 },
    { name: "OrbitAle", avatar: "cosmonauta", baseElo: 1010 },
    { name: "NovaSofia", avatar: "medusa_nebula", baseElo: 1140 },
    { name: "RazzoFede", avatar: "pulsar_bot", baseElo: 975 }
  ];

  const SKILL_PROFILES = {
    easy: {
      thinkMinMs: 1650,
      thinkMaxMs: 4200,
      charIntervalMs: 145,
      stumbleChance: 0.22, // probabilità di esitare troppo se restano poche risposte facili
      tierWeights: { 10: 65, 15: 25, 30: 25, 60: 6, 85: 1, 100: 0 }
    },
    normal: {
      thinkMinMs: 1050,
      thinkMaxMs: 2850,
      charIntervalMs: 105,
      stumbleChance: 0.11,
      tierWeights: { 10: 42, 15: 18, 30: 35, 60: 18, 85: 6, 100: 2 }
    },
    hard: {
      thinkMinMs: 620,
      thinkMaxMs: 1800,
      charIntervalMs: 74,
      stumbleChance: 0.04,
      tierWeights: { 10: 24, 15: 10, 30: 32, 60: 28, 85: 18, 100: 9 }
    }
  };

  let botCounter = 1;

  function createBotPlayer(existingNames, skillKey) {
    const used = new Set(existingNames || []);
    let template = null;
    const shuffled = BOT_POOL.slice().sort(function () { return Math.random() - 0.5; });
    for (let i = 0; i < shuffled.length; i++) {
      if (!used.has(shuffled[i].name)) {
        template = shuffled[i];
        break;
      }
    }
    if (!template) {
      template = {
        name: "AstroBot" + (botCounter++),
        avatar: "pulsar_bot",
        baseElo: 1000
      };
    }

    let elo = template.baseElo;
    if (skillKey === "easy") elo = Math.min(elo, 940);
    if (skillKey === "hard") elo = Math.max(elo, 1260);

    return {
      id: "bot_" + Math.random().toString(36).slice(2, 9),
      name: template.name,
      avatar: template.avatar,
      elo: elo,
      isBot: true,
      skill: skillKey || "normal"
    };
  }

  function stripBotArticle(normStr) {
    return String(normStr || "").replace(/^(il|lo|la|i|gli|le|un|uno|una|l)\s+/, "").trim();
  }

  function pickBotAnswer(categoryId, usedCanonicalMap, skillKey, options) {
    const cat = window.AstroDB.getCategoryById(categoryId);
    if (!cat) return null;
    const profile = SKILL_PROFILES[skillKey] || SKILL_PROFILES.normal;
    const used = usedCanonicalMap || {};
    const opt = options || {};
    const forbid = opt.forbiddenInitial ? String(opt.forbiddenInitial).toLowerCase() : "";
    const reqChar = opt.requiredChar ? String(opt.requiredChar).toLowerCase() : "";
    const minLen = Number(opt.minLen) || 0;
    const maxLen = Number(opt.maxLen) || 0;
    const minTier = Number(opt.minTier) || 0;
    const avoidTier10 = !!opt.avoidTier10 && skillKey === "hard";

    const available = [];
    let totalWeight = 0;

    for (let i = 0; i < cat.entries.length; i++) {
      const e = cat.entries[i];
      if (used[e.canonicalKey]) continue;
      const cleanLetters = String(e.canonicalKey || "").replace(/[^a-z0-9]/g, "");
      if (forbid) {
        const bare = stripBotArticle(e.canonicalKey);
        if ((e.canonicalKey && e.canonicalKey[0] === forbid) || (bare && bare[0] === forbid)) {
          continue;
        }
      }
      if (minLen && cleanLetters.length < minLen) continue;
      if (maxLen && cleanLetters.length > maxLen) continue;
      if (reqChar && cleanLetters.indexOf(reqChar) === -1) continue;
      if (minTier && e.tier < minTier) continue;

      let w = profile.tierWeights[e.tier] || 0;
      if (minTier && w === 0 && e.tier >= minTier) w = 1;
      if (avoidTier10 && e.tier <= 10) w = Math.floor(w * 0.15);
      if (w <= 0) continue;
      available.push({ entry: e, weight: w });
      totalWeight += w;
    }

    if (available.length === 0) return null;

    let roll = Math.random() * totalWeight;
    for (let i = 0; i < available.length; i++) {
      roll -= available[i].weight;
      if (roll <= 0) {
        return available[i].entry.canonical;
      }
    }
    return available[available.length - 1].entry.canonical;
  }

  /**
   * Pianifica e simula la digitazione in tempo reale del bot durante il suo turno.
   * Restituisce una funzione cancel() da invocare se il turno finisce o esplode la Supernova.
   */
  function scheduleBotTurn(params) {
    const skillKey = params.skill || "normal";
    const profile = SKILL_PROFILES[skillKey] || SKILL_PROFILES.normal;
    let cancelled = false;
    const timers = [];

    function later(fn, ms) {
      const t = setTimeout(function () {
        if (!cancelled) fn();
      }, ms);
      timers.push(t);
    }

    const speedMult = Math.max(1.0, Number(params.speedMult) || 1.0);
    const paceDiv = 1 + (speedMult - 1) * 0.48;
    const usedCount = Object.keys(params.usedCanonicalMap || {}).length;
    const extraPressureDelay = Math.min(2200, usedCount * 95) / paceDiv;
    const stumbled = Math.random() < profile.stumbleChance + Math.min(0.25, usedCount * 0.012) + Math.max(0, speedMult - 1.5) * 0.08;

    const chosenWord = pickBotAnswer(params.categoryId, params.usedCanonicalMap, skillKey, {
      forbiddenInitial: params.forbiddenInitial || null,
      minLen: params.minLen || 0,
      maxLen: params.maxLen || 0,
      requiredChar: params.requiredChar || null,
      minTier: params.minTier || 0,
      avoidTier10: !!params.avoidTier10
    });
    const thinkMs =
      (profile.thinkMinMs + Math.random() * (profile.thinkMaxMs - profile.thinkMinMs)) / paceDiv +
      extraPressureDelay +
      (stumbled ? 2600 : 0);

    if (!chosenWord) {
      // Il bot non conosce altre risposte: balbetta sulla tastiera nel panico
      later(function () {
        if (params.onTyping) params.onTyping("ehm...");
      }, 900);
      return function () {
        cancelled = true;
        timers.forEach(clearTimeout);
      };
    }

    // Simulazione digitazione carattere per carattere
    let cursor = 0;
    later(function startTyping() {
      function stepChar() {
        if (cancelled) return;
        cursor++;
        const slice = chosenWord.slice(0, cursor);
        if (params.onTyping) params.onTyping(slice);

        if (cursor < chosenWord.length) {
          const jitter = (profile.charIntervalMs / paceDiv) * (0.65 + Math.random() * 0.75);
          later(stepChar, jitter);
        } else {
          later(function () {
            if (params.onSubmit) params.onSubmit(chosenWord);
          }, 140 + Math.random() * 180);
        }
      }
      stepChar();
    }, thinkMs);

    return function cancelBotTurn() {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }

  window.AstroBots = {
    createBotPlayer: createBotPlayer,
    scheduleBotTurn: scheduleBotTurn
  };
})();
