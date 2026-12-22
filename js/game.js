/* ==========================================================================
   ASTROLION — Controller Gameplay Multiplayer (Testi Essenziali & Leggibili)
   ========================================================================== */
(function () {
  "use strict";

  const PROFILE_KEY = "astrolion_profile_it_v2";
  const SEEN_CATS_KEY = "astrolion_seen_cats_v1";
  const SEEN_MEGA_KEY = "astrolion_seen_mega_v1";
  const SEEN_CATS_MAX = 500;
  const SEEN_MEGA_MAX = 120;

  function secureRandFloat() {
    try {
      if (window.crypto && typeof window.crypto.getRandomValues === "function") {
        const buf = new Uint32Array(1);
        window.crypto.getRandomValues(buf);
        return buf[0] / 4294967296;
      }
    } catch (e) {}
    return Math.random();
  }

  function shuffleArrayCopy(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(secureRandFloat() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function loadIdHistory(key, maxLen) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Mantiene solo stringhe non vuote deduplicate conservando l'ordine più recente
      const seen = Object.create(null);
      const dedupRev = [];
      for (let i = parsed.length - 1; i >= 0; i--) {
        const id = parsed[i];
        if (typeof id === "string" && id.trim() && !seen[id]) {
          seen[id] = true;
          dedupRev.push(id);
        }
      }
      dedupRev.reverse();
      return dedupRev.length > maxLen ? dedupRev.slice(dedupRev.length - maxLen) : dedupRev;
    } catch (e) {
      return [];
    }
  }

  function saveIdHistory(key, arr, maxLen) {
    try {
      const trimmed = arr.length > maxLen ? arr.slice(arr.length - maxLen) : arr;
      localStorage.setItem(key, JSON.stringify(trimmed));
    } catch (e) {}
  }

  let persistentSeenCats = loadIdHistory(SEEN_CATS_KEY, SEEN_CATS_MAX);
  let persistentSeenMega = loadIdHistory(SEEN_MEGA_KEY, SEEN_MEGA_MAX);
  let lastPickedCatId = persistentSeenCats.length ? persistentSeenCats[persistentSeenCats.length - 1] : null;
  let lastPickedMegaId = persistentSeenMega.length ? persistentSeenMega[persistentSeenMega.length - 1] : null;
  let activeCategoryDeck = { key: "", ids: [] };
  let activeMegaDeck = { key: "", ids: [] };

  function pushUniqueChrono(arr, id, maxLen) {
    const existingIdx = arr.indexOf(id);
    if (existingIdx !== -1 && existingIdx === arr.length - 1) return false;
    if (existingIdx !== -1) arr.splice(existingIdx, 1);
    arr.push(id);
    if (arr.length > maxLen) arr.splice(0, arr.length - maxLen);
    return true;
  }

  function recordSeenCategoryId(id) {
    if (!id || typeof id !== "string") return;
    lastPickedCatId = id;
    const deckIdx = activeCategoryDeck.ids.indexOf(id);
    if (deckIdx !== -1) activeCategoryDeck.ids.splice(deckIdx, 1);
    const changed = pushUniqueChrono(persistentSeenCats, id, SEEN_CATS_MAX);
    if (changed) saveIdHistory(SEEN_CATS_KEY, persistentSeenCats, SEEN_CATS_MAX);
    if (room) {
      if (!Array.isArray(room.usedCategoryIds)) room.usedCategoryIds = persistentSeenCats.slice();
      pushUniqueChrono(room.usedCategoryIds, id, SEEN_CATS_MAX);
    }
  }

  function recordSeenMegaId(id) {
    if (!id || typeof id !== "string") return;
    lastPickedMegaId = id;
    const deckIdx = activeMegaDeck.ids.indexOf(id);
    if (deckIdx !== -1) activeMegaDeck.ids.splice(deckIdx, 1);
    const changed = pushUniqueChrono(persistentSeenMega, id, SEEN_MEGA_MAX);
    if (changed) saveIdHistory(SEEN_MEGA_KEY, persistentSeenMega, SEEN_MEGA_MAX);
    if (room) {
      if (!Array.isArray(room.usedMegaIds)) room.usedMegaIds = persistentSeenMega.slice();
      pushUniqueChrono(room.usedMegaIds, id, SEEN_MEGA_MAX);
    }
  }

  function drawFromPersistentDeck(opts) {
    const pool = opts.pool || [];
    if (!pool.length) return null;
    if (pool.length === 1) {
      opts.recordFn(pool[0].id);
      return pool[0];
    }

    const deckRef = opts.deckRef;
    const seenArr = opts.seenArr;
    const roomUsedArr = opts.roomUsedArr;
    const excludeId = opts.excludeId || null;
    const lastId = opts.lastId || null;
    const cooldownMax = opts.cooldownMax || 12;

    const poolById = Object.create(null);
    const poolIdSet = Object.create(null);
    for (let i = 0; i < pool.length; i++) {
      poolById[pool[i].id] = pool[i];
      poolIdSet[pool[i].id] = true;
    }

    const seenSet = Object.create(null);
    for (let i = 0; i < seenArr.length; i++) seenSet[seenArr[i]] = true;
    if (Array.isArray(roomUsedArr)) {
      for (let i = 0; i < roomUsedArr.length; i++) seenSet[roomUsedArr[i]] = true;
    }

    if (deckRef.key !== opts.deckKey) {
      deckRef.key = opts.deckKey;
      deckRef.ids = [];
    } else {
      deckRef.ids = deckRef.ids.filter(function (id) {
        return !!poolIdSet[id] && !seenSet[id] && id !== excludeId;
      });
    }

    if (deckRef.ids.length === 0) {
      const unseenIds = [];
      for (let i = 0; i < pool.length; i++) {
        const cid = pool[i].id;
        if (!seenSet[cid] && cid !== excludeId) unseenIds.push(cid);
      }

      if (unseenIds.length > 0) {
        deckRef.ids = shuffleArrayCopy(unseenIds);
      } else {
        // Tutto il pool è stato giocato al 100%: sblocca SOLO le domande più vecchie di questo pool,
        // mantenendo in cooldown le ultime giocate così non tornano mai subito indietro.
        const combinedChrono = seenArr.slice();
        if (Array.isArray(roomUsedArr)) {
          for (let i = 0; i < roomUsedArr.length; i++) {
            const rid = roomUsedArr[i];
            if (combinedChrono.indexOf(rid) === -1) combinedChrono.push(rid);
          }
        }
        const poolHistory = combinedChrono.filter(function (id) { return !!poolIdSet[id]; });
        const keepRecentCount = Math.min(cooldownMax, Math.floor(pool.length / 2));
        const keepSet = Object.create(null);
        const startKeep = Math.max(0, poolHistory.length - keepRecentCount);
        for (let i = startKeep; i < poolHistory.length; i++) {
          keepSet[poolHistory[i]] = true;
        }
        if (excludeId && poolIdSet[excludeId] && Object.keys(keepSet).length < pool.length - 1) {
          keepSet[excludeId] = true;
        }

        // Rimuove dalla cronologia SOLO le domande sbloccate di questo pool (non tocca altri pacchetti/difficoltà!)
        for (let i = seenArr.length - 1; i >= 0; i--) {
          const sid = seenArr[i];
          if (poolIdSet[sid] && !keepSet[sid]) seenArr.splice(i, 1);
        }
        if (Array.isArray(roomUsedArr)) {
          for (let i = roomUsedArr.length - 1; i >= 0; i--) {
            const rid = roomUsedArr[i];
            if (poolIdSet[rid] && !keepSet[rid]) roomUsedArr.splice(i, 1);
          }
        }
        saveIdHistory(opts.storageKey, seenArr, opts.maxLen);

        let freshIds = [];
        for (let i = 0; i < pool.length; i++) {
          const cid = pool[i].id;
          if (!keepSet[cid] && cid !== excludeId) freshIds.push(cid);
        }
        if (freshIds.length === 0) {
          for (let i = 0; i < pool.length; i++) {
            if (pool[i].id !== excludeId) freshIds.push(pool[i].id);
          }
        }
        deckRef.ids = shuffleArrayCopy(freshIds);
      }

      // Evita che la prima estratta del nuovo mazzo coincida con l'ultima appena giocata
      if (deckRef.ids.length > 1) {
        const topIdx = deckRef.ids.length - 1;
        if (deckRef.ids[topIdx] === lastId || deckRef.ids[topIdx] === excludeId) {
          const swapIdx = Math.floor(secureRandFloat() * topIdx);
          const tmp = deckRef.ids[topIdx];
          deckRef.ids[topIdx] = deckRef.ids[swapIdx];
          deckRef.ids[swapIdx] = tmp;
        }
      }
    }

    const chosenId = deckRef.ids.pop();
    const chosen = poolById[chosenId] || pool[0];
    if (chosen) opts.recordFn(chosen.id);
    return chosen;
  }

  function getQuestionDeckStats() {
    const allCats = (window.AstroDB && window.AstroDB.CATEGORIES) ? window.AstroDB.CATEGORIES : [];
    const seenCatSet = Object.create(null);
    for (let i = 0; i < persistentSeenCats.length; i++) seenCatSet[persistentSeenCats[i]] = true;
    let seenCatsInDb = 0;
    for (let i = 0; i < allCats.length; i++) {
      if (seenCatSet[allCats[i].id]) seenCatsInDb++;
    }

    const allMega = (window.AstroMega && window.AstroMega.QUESTIONS) ? window.AstroMega.QUESTIONS : [];
    const seenMegaSet = Object.create(null);
    for (let i = 0; i < persistentSeenMega.length; i++) seenMegaSet[persistentSeenMega[i]] = true;
    let seenMegaInDb = 0;
    for (let i = 0; i < allMega.length; i++) {
      if (seenMegaSet[allMega[i].id]) seenMegaInDb++;
    }

    const stats = {
      categoriesTotal: allCats.length,
      categoriesSeen: seenCatsInDb,
      categoriesRemaining: Math.max(0, allCats.length - seenCatsInDb),
      megaTotal: allMega.length,
      megaSeen: seenMegaInDb,
      megaRemaining: Math.max(0, allMega.length - seenMegaInDb)
    };
    if (room && room.settings && window.AstroDB) {
      const pool = window.AstroDB.getCategoriesForPack(room.settings.pack, room.settings.qDiff);
      let seenInPool = 0;
      for (let i = 0; i < pool.length; i++) {
        if (seenCatSet[pool[i].id]) seenInPool++;
      }
      stats.currentPool = {
        pack: room.settings.pack,
        difficulty: room.settings.qDiff,
        total: pool.length,
        seen: seenInPool,
        remaining: Math.max(0, pool.length - seenInPool)
      };
    }
    console.log(
      "[ASTROLION] Mazzo domande — Categorie viste: " + stats.categoriesSeen + "/" + stats.categoriesTotal +
      " (rimanenti: " + stats.categoriesRemaining + ") | Mega viste: " +
      stats.megaSeen + "/" + stats.megaTotal + " (rimanenti: " + stats.megaRemaining + ")"
    );
    return stats;
  }

  function resetQuestionHistory() {
    persistentSeenCats.length = 0;
    persistentSeenMega.length = 0;
    lastPickedCatId = null;
    lastPickedMegaId = null;
    activeCategoryDeck = { key: "", ids: [] };
    activeMegaDeck = { key: "", ids: [] };
    if (room) {
      room.usedCategoryIds = [];
      room.usedMegaIds = [];
    }
    try {
      localStorage.removeItem(SEEN_CATS_KEY);
      localStorage.removeItem(SEEN_MEGA_KEY);
    } catch (e) {}
    console.log("[ASTROLION] Cronologia domande azzerata! Tutte le categorie e Mega Domande sono tornate disponibili.");
    return true;
  }

  const FUSE_PRESETS = {
    fast: { minMs: 8000, maxMs: 18000 },
    classic: { minMs: 10000, maxMs: 30000 },
    long: { minMs: 15000, maxMs: 38000 },
    escalating: { minMs: 14000, maxMs: 25000 }
  };

  function computeEscalationSpeed(fuseType, sequenceNum, passesInSeq) {
    if (fuseType !== "escalating") return 1.0;
    // Ogni nuova domanda riparte sempre da 1.0x (velocità normale) e accelera solo durante la domanda corrente
    const raw = 1.0 + Math.max(0, passesInSeq) * 0.16;
    return Math.min(3.2, Number(raw.toFixed(2)));
  }

  function loadProfile() {
    const fallback = {
      nickname: "Pilota" + Math.floor(10 + Math.random() * 89),
      avatar: "astro_krill",
      unlockedAvatars: ["astro_krill", "cosmonauta", "alieno_zorg"],
      trail: "classic",
      unlockedTrails: ["classic"],
      frame: "classic",
      unlockedFrames: ["classic"],
      title: "",
      unlockedTitles: [""],
      unlockedEmotes: [],
      selectedPower: "shield_burst",
      shards: 90,
      elo: 1000,
      preferredDiff: "all",
      matchesPlayed: 0,
      wins: 0,
      winStreak: 0,
      bestStreak: 0,
      totalAnswers: 0,
      totalPoints: 0,
      quasarHits: 0,
      rarestEver: null,
      settings: { sfx: true, music: true, crt: false, shake: true, modifiers: true, powers: true, keyboardMode: "auto", renderMode: "2d", cameraMode: "dynamic" },
      renderDefault2DMigrated: true
    };
    try {
      const raw = localStorage.getItem(PROFILE_KEY) || localStorage.getItem("astrolion_profile_it_v1");
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, fallback, parsed, {
        settings: Object.assign({}, fallback.settings, parsed.settings || {})
      });
      if (!parsed.renderDefault2DMigrated) {
        merged.settings.renderMode = "2d";
        merged.renderDefault2DMigrated = true;
      }
      if (!Array.isArray(merged.unlockedTrails) || merged.unlockedTrails.indexOf("classic") === -1) {
        merged.unlockedTrails = ["classic"].concat(Array.isArray(merged.unlockedTrails) ? merged.unlockedTrails : []);
      }
      if (!Array.isArray(merged.unlockedFrames) || merged.unlockedFrames.indexOf("classic") === -1) {
        merged.unlockedFrames = ["classic"].concat(Array.isArray(merged.unlockedFrames) ? merged.unlockedFrames : []);
      }
      if (!Array.isArray(merged.unlockedTitles) || merged.unlockedTitles.indexOf("") === -1) {
        merged.unlockedTitles = [""].concat(Array.isArray(merged.unlockedTitles) ? merged.unlockedTitles : []);
      }
      if (!Array.isArray(merged.unlockedEmotes)) merged.unlockedEmotes = [];
      if (!merged.selectedPower) merged.selectedPower = "shield_burst";
      if (parsed && !localStorage.getItem(PROFILE_KEY)) {
        merged.settings.crt = false; // disattiva righe CRT di default per massima leggibilità
      }
      if (parsed && parsed.totalLightYears && !parsed.totalPoints) {
        merged.totalPoints = parsed.totalLightYears;
      }
      return merged;
    } catch (e) {
      return fallback;
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (e) {}
  }

  function getRankTitle(elo) {
    if (elo >= 1600) return "Ammiraglio Quasar";
    if (elo >= 1400) return "Comandante Nova";
    if (elo >= 1250) return "Esploratore";
    if (elo >= 1100) return "Pilota Stellare";
    if (elo >= 950) return "Cadetto";
    return "Recluta";
  }

  const profile = loadProfile();

  const publicRoomsMap = Object.create(null);
  let room = null;
  let roomHandlerRef = null;
  let joinTimeoutTimer = null;
  let joinRetryTimer = null;
  let matchmakingTimer = null;
  let directoryAnnounceInterval = null;
  let hostTickInterval = null;
  let cancelActiveBotFn = null;
  let activeHangarTab = "avatars";
  const CUP_AUTO_START_SEC = 7;
  let cupAutoTimer = null;
  let cupAutoRemainingSec = 0;
  let cupAutoTotalSec = CUP_AUTO_START_SEC;
  let cupAutoNextLabel = "";
  let cupAutoPaused = false;

  function getCupStageName(stageNum, totalStages) {
    if (stageNum >= totalStages) return "FINALE";
    if (totalStages === 3) {
      return stageNum === 1 ? "ORBITA" : (stageNum === 2 ? "NEBULOSA" : "FINALE");
    }
    if (totalStages === 5) {
      const names = ["ORBITA", "ASTEROIDI", "NEBULOSA", "QUASAR", "FINALE"];
      return names[Math.max(0, Math.min(4, stageNum - 1))];
    }
    return "TAPPA " + stageNum;
  }

  function clearCupAutoTimer() {
    if (cupAutoTimer) {
      clearInterval(cupAutoTimer);
      cupAutoTimer = null;
    }
    cupAutoRemainingSec = 0;
    cupAutoPaused = false;
    const bar = $("cup-autostart-bar");
    if (bar) {
      bar.classList.add("hidden");
      bar.classList.remove("is-paused");
    }
  }

  function updateCupAutoBarUI() {
    const bar = $("cup-autostart-bar");
    const lbl = $("cup-auto-label");
    const fill = $("cup-auto-fill");
    const pauseBtn = $("btn-cup-pause");
    if (!bar) return;
    bar.classList.toggle("is-paused", cupAutoPaused);
    if (lbl) {
      if (cupAutoPaused) {
        lbl.textContent = "In pausa · Prossima tappa: " + cupAutoNextLabel;
      } else {
        lbl.textContent = "Prossima tappa (" + cupAutoNextLabel + ") tra " + Math.max(0, cupAutoRemainingSec) + "s...";
      }
    }
    if (fill) {
      const pct = cupAutoTotalSec > 0 ? Math.max(0, Math.min(100, (cupAutoRemainingSec / cupAutoTotalSec) * 100)) : 0;
      fill.style.width = pct.toFixed(1) + "%";
    }
    if (pauseBtn) {
      pauseBtn.textContent = cupAutoPaused ? "Riprendi" : "Pausa";
    }
  }

  function hostLaunchNextCupStageNow() {
    if (!room || !room.isHost || !room.cup || room.cup.finished) return;
    clearCupAutoTimer();
    room.cup.currentStage = Math.min(room.cup.totalStages, (room.cup.currentStage || 1) + 1);
    hostStartMatch();
  }

  function startCupAutoCountdown(totalSec, nextStageName) {
    clearCupAutoTimer();
    cupAutoTotalSec = Math.max(3, totalSec || CUP_AUTO_START_SEC);
    cupAutoRemainingSec = cupAutoTotalSec;
    cupAutoNextLabel = nextStageName || "PROSSIMA";
    cupAutoPaused = false;

    const bar = $("cup-autostart-bar");
    const goNowBtn = $("btn-cup-go-now");
    const pauseBtn = $("btn-cup-pause");
    if (bar) bar.classList.remove("hidden");
    const isHost = !!(room && room.isHost);
    if (goNowBtn) goNowBtn.classList.toggle("hidden", !isHost);
    if (pauseBtn) pauseBtn.classList.toggle("hidden", !isHost);
    updateCupAutoBarUI();

    cupAutoTimer = setInterval(function () {
      if (!room || room.state !== "RESULTS") {
        clearCupAutoTimer();
        return;
      }
      if (cupAutoPaused) return;
      cupAutoRemainingSec--;
      updateCupAutoBarUI();
      if (cupAutoRemainingSec <= 0) {
        clearCupAutoTimer();
        if (room && room.isHost && room.cup && !room.cup.finished && room.state === "RESULTS") {
          hostLaunchNextCupStageNow();
        }
      }
    }, 1000);
  }
  let modIntroTimer = null;
  let nextSeqTimer = null;
  let megaBotTimers = [];
  let lastBeepAt = 0;
  let pendingUpdateVer = null;
  let notifiedUpdateVer = null;

  // ==================== GESTIONE TABLET, VISUAL VIEWPORT & TASTIERA PIXEL ====================
  let pixelKbCollapsed = false;
  let pixelKbPage = "alpha";
  let hardwareKeyboardDetected = false;
  let usedDrawerOpen = false;
  let bkspDelayTimer = null;
  let bkspRepeatTimer = null;
  const orientationMaxHeight = { L: 0, P: 0 };
  let lastViewportOrient = "";
  let lastViewportWidth = 0;

  const SUPPORTS_TEXT_SECURITY = (function () {
    try {
      return !!(window.CSS && typeof window.CSS.supports === "function" && window.CSS.supports("-webkit-text-security", "disc"));
    } catch (e) {
      return false;
    }
  })();

  function isTouchDevice() {
    try {
      const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      const noHover = window.matchMedia && window.matchMedia("(hover: none)").matches;
      const hasTouch = (navigator.maxTouchPoints || 0) > 0 || ("ontouchstart" in window);
      const minSide = Math.min(window.innerWidth || 1280, window.innerHeight || 800);
      return !!(coarse || (hasTouch && noHover) || (hasTouch && minSide <= 1024));
    } catch (e) {
      return false;
    }
  }

  function isLocalPlayerAliveInMatch() {
    if (!room || !room.match) return false;
    const me = room.match.players.find(function (p) { return p.id === window.AstroNet.peerId; });
    return !!(me && me.alive);
  }

  function shouldUsePixelKeyboard() {
    if (!document.body.classList.contains("in-arena")) return false;
    if (!isLocalPlayerAliveInMatch()) return false;
    const mode = (profile && profile.settings && profile.settings.keyboardMode) || "auto";
    if (mode === "pixel") return true;
    if (mode === "system") return false;
    return isTouchDevice() && !hardwareKeyboardDetected;
  }

  let lastAllowedInputVal = "";
  let clearInputBypassFlag = false;

  function isNoBackspaceActive() {
    if (!room || room.state !== "PLAYING" || !room.match) return false;
    const m = room.match;
    return !!(m.activeModifier && m.activeModifier.id === "no_backspace" && (m.phase === "TURN" || m.phase === "MOD_INTRO"));
  }

  function triggerNoBackspaceBlockedFeedback() {
    window.AstroAudio.playReject();
    const consoleEl = $("arena-console");
    if (consoleEl) {
      consoleEl.classList.remove("bksp-denied-shake");
      void consoleEl.offsetWidth;
      consoleEl.classList.add("bksp-denied-shake");
    }
    const fb = $("answer-feedback");
    if (fb) {
      fb.innerHTML = window.AstroIcons.emojifyText("🚫 Backspace bloccato! Usa SVUOTA o Esc", "px-icon-xs");
      fb.className = "answer-feedback err";
    }
  }

  function updateConsoleLengthCounter() {
    const pill = $("console-len-counter");
    const inp = $("input-answer");
    const clr = $("btn-clear-answer");
    const consoleEl = $("arena-console");
    if (!pill || !inp) return;
    const m = room && room.match;
    const mod = m && m.activeModifier;
    let mode = "";
    let target = 0;
    if (mod && mod.id === "growing_len") {
      mode = "min";
      target = mod.minLen || 0;
    } else if (mod && mod.id === "min_len_7") {
      mode = "min";
      target = 7;
    } else if (mod && mod.id === "max_len_6") {
      mode = "max";
      target = 6;
    }
    if (!mode || !document.body.classList.contains("in-arena")) {
      pill.classList.add("hidden");
      pill.classList.remove("is-ok", "is-warn", "shift-right");
      if (consoleEl) consoleEl.classList.remove("has-len-counter");
      return;
    }
    const cleanLen = String(inp.value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "").length;
    if (mode === "min") {
      pill.textContent = target > 0 ? (cleanLen + "/" + target + (cleanLen >= target ? " ✓" : "")) : (cleanLen + "L");
      pill.classList.toggle("is-ok", target === 0 ? cleanLen > 0 : cleanLen >= target);
      pill.classList.toggle("is-warn", target > 0 && cleanLen > 0 && cleanLen < target);
    } else {
      pill.textContent = cleanLen + "/" + target;
      pill.classList.toggle("is-ok", cleanLen > 0 && cleanLen <= target);
      pill.classList.toggle("is-warn", cleanLen > target);
    }
    pill.classList.toggle("shift-right", !clr || clr.classList.contains("hidden"));
    pill.classList.remove("hidden");
    if (consoleEl) consoleEl.classList.add("has-len-counter");
  }

  function syncClearAnswerButton() {
    const inp = $("input-answer");
    const clr = $("btn-clear-answer");
    if (!inp || !clr) return;
    const hasVal = !!inp.value && !inp.disabled;
    const noBksp = isNoBackspaceActive();
    clr.classList.toggle("hidden", !hasVal);
    clr.classList.toggle("is-wipe-mode", noBksp);
    clr.textContent = noBksp ? "SVUOTA" : "✕";
    clr.title = noBksp ? "Svuota tutto (Backspace bloccato)" : "Cancella";
    if (!hasVal) lastAllowedInputVal = "";
    updateConsoleLengthCounter();
  }

  function setPixelKbPage(page) {
    pixelKbPage = page === "num" ? "num" : "alpha";
    const alphaEl = $("pk-page-alpha");
    const numEl = $("pk-page-num");
    if (alphaEl) alphaEl.classList.toggle("hidden", pixelKbPage !== "alpha");
    if (numEl) numEl.classList.toggle("hidden", pixelKbPage !== "num");
  }

  function stopBackspaceRepeat() {
    if (bkspDelayTimer) { clearTimeout(bkspDelayTimer); bkspDelayTimer = null; }
    if (bkspRepeatTimer) { clearInterval(bkspRepeatTimer); bkspRepeatTimer = null; }
  }

  function updatePixelKeyboardHints() {
    const kb = $("pixel-keyboard");
    if (!kb) return;
    const keys = kb.querySelectorAll(".pk-key[data-key]");
    const m = room && room.match;
    const mod = m && m.activeModifier;
    const forbidLetter = (mod && mod.id === "forbid_letter" && mod.letter) ? String(mod.letter).toLowerCase() : "";
    const reqChar = (mod && mod.id === "must_contain_char" && mod.requiredChar) ? String(mod.requiredChar).toLowerCase() : "";

    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const ch = (k.dataset.key || "").toLowerCase();
      k.classList.toggle("pk-key-forbid", !!forbidLetter && ch === forbidLetter);
      k.classList.toggle("pk-key-required", !!reqChar && ch === reqChar);
    }

    const bkspLocked = isNoBackspaceActive();
    const bkspKeys = kb.querySelectorAll('.pk-key[data-action="backspace"]');
    for (let i = 0; i < bkspKeys.length; i++) {
      bkspKeys[i].classList.toggle("pk-key-locked", bkspLocked);
      bkspKeys[i].textContent = bkspLocked ? "🔒" : "⌫";
    }

    const enterBtn = $("pk-key-enter");
    if (enterBtn && m) {
      const meAlive = isLocalPlayerAliveInMatch();
      const isMegaRace = m.phase === "MEGA_RACE" && meAlive;
      const isMyTurn = (m.phase === "TURN" && m.holderId === window.AstroNet.peerId && meAlive) || isMegaRace;
      enterBtn.classList.toggle("is-my-turn", isMyTurn && !isMegaRace);
      enterBtn.classList.toggle("is-mega", isMegaRace);
      enterBtn.classList.toggle("is-disabled", !isMyTurn);
    }
  }

  let lastRenderedUsedSig = "";
  let lastAnimatedPromptKey = "";
  let lastAnimatedModBarSig = "";
  const resultsCelebration = {
    openedAt: 0,
    celebrateConfetti: true,
    isGrandFinale: false,
    secondWaveFired: false,
    lastAmbientSpawnAt: 0,
    confetti: [],
    hero: null,
    podium: []
  };

  function getEffectiveRenderMode() {
    if (room) {
      if (room.state === "PLAYING" && room.match && (room.match.renderMode === "2d" || room.match.renderMode === "3d")) {
        return room.match.renderMode;
      }
      if (room.settings && (room.settings.renderMode === "2d" || room.settings.renderMode === "3d")) {
        return room.settings.renderMode;
      }
      return "2d";
    }
    return profile.settings.renderMode === "3d" ? "3d" : "2d";
  }

  function is3DRenderActive() {
    return getEffectiveRenderMode() === "3d" &&
      !!(window.AstroVoxel3D && window.AstroVoxel3D.isAvailable());
  }

  function syncRenderModeState() {
    const active3d = is3DRenderActive();
    const modeVal = active3d ? "3d" : "2d";
    const localPref = profile.settings.renderMode === "3d" ? "3d" : "2d";
    const canEditRoomRender = !room || !!room.isHost;

    document.body.classList.toggle("render-3d", active3d);
    document.body.classList.toggle("render-2d", !active3d);

    if (window.AstroVoxel3D) {
      window.AstroVoxel3D.setPaused(!active3d);
      window.AstroVoxel3D.bindRoomAndProfile(room, profile);
    }

    updateSegmentedControl("home-rendermode", localPref, true);
    updateSegmentedControl("set-rendermode", modeVal, canEditRoomRender);
    updateSegmentedControl("opt-render-mode", modeVal, canEditRoomRender);

    if (!active3d) {
      resizeArenaCanvas();
    }
    updateHolderStripUI();
  }

  function setRenderModePreference(val, announceToast) {
    if (room && !room.isHost) {
      showToast("Solo l'host può cambiare la grafica della partita");
      return;
    }
    const next = val === "3d" ? "3d" : "2d";
    if (next === "3d" && !(window.AstroVoxel3D && window.AstroVoxel3D.isAvailable())) {
      showToast("Modalità 3D non supportata su questo dispositivo");
      return;
    }
    profile.settings.renderMode = next;
    saveProfile();

    if (room && room.isHost) {
      if (!room.settings) room.settings = {};
      room.settings.renderMode = next;
      if (room.match) room.match.renderMode = next;
      syncRenderModeState();
      if (room.state === "LOBBY") {
        syncLobbyToClients();
      } else {
        broadcastRoomPacket({
          type: "RENDER_MODE_SYNC",
          renderMode: next
        });
      }
    } else {
      syncRenderModeState();
    }

    if (announceToast) {
      showToast(next === "3d" ? "Grafica: 3D" : "Grafica: 2D");
    }
  }

  function syncUsedWordsDrawerVisibility() {
    const toggleBtn = $("btn-used-words-toggle");
    const drawer = $("used-words-drawer");
    const emptyHint = $("used-empty-hint");
    const inlineStrip = $("inline-used-strip");
    const m = room && room.match;
    const count = m && Array.isArray(m.usedWordsList) ? m.usedWordsList.length : 0;
    const pillCnt = $("arena-used-pill-count");
    const drawerCnt = $("used-drawer-count");
    const subCnt = $("used-sub-count");
    if (pillCnt) pillCnt.textContent = String(count);
    if (drawerCnt) drawerCnt.textContent = String(count);
    if (subCnt) {
      subCnt.textContent = String(count);
      subCnt.classList.remove("hidden");
    }
    if (emptyHint) {
      emptyHint.classList.toggle("hidden", count > 0);
    }
    if (inlineStrip) {
      inlineStrip.classList.toggle("has-words", count > 0);
      inlineStrip.classList.toggle("hidden", count === 0);
    }

    const sig = m && Array.isArray(m.usedWordsList)
      ? (m.sequenceNum + "|" + m.categoryId + "|" + count + "|" + (m.usedWordsList[0] || ""))
      : "empty";
    if (sig !== lastRenderedUsedSig) {
      lastRenderedUsedSig = sig;
      syncUsedWordsDrawerChips();
    }

    const showPill = document.body.classList.contains("in-arena") && count > 0;
    if (toggleBtn) {
      toggleBtn.classList.toggle("hidden", !showPill);
      toggleBtn.setAttribute("aria-expanded", showPill && usedDrawerOpen ? "true" : "false");
    }
    if (drawer) {
      if (!showPill) usedDrawerOpen = false;
      drawer.classList.toggle("hidden", !(showPill && usedDrawerOpen));
    }
  }

  function syncUsedWordsDrawerChips() {
    const listWrap = $("used-answers-list");
    const drawerChips = $("used-drawer-chips");
    const inlineChips = $("inline-used-chips");
    if (listWrap) listWrap.innerHTML = "";
    if (drawerChips) drawerChips.innerHTML = "";
    if (inlineChips) inlineChips.innerHTML = "";

    const m = room && room.match;
    if (!m || !Array.isArray(m.usedWordsList)) return;
    for (let i = 0; i < m.usedWordsList.length; i++) {
      const w = m.usedWordsList[i];
      if (listWrap) {
        const c1 = document.createElement("span");
        c1.className = "used-chip";
        c1.textContent = w;
        listWrap.appendChild(c1);
      }
      if (drawerChips) {
        const c2 = document.createElement("span");
        c2.className = "used-chip";
        c2.textContent = w;
        drawerChips.appendChild(c2);
      }
      if (inlineChips) {
        const c3 = document.createElement("span");
        c3.className = "used-chip";
        c3.textContent = w;
        inlineChips.appendChild(c3);
      }
    }
  }

  function syncPixelKeyboardState() {
    const isArena = document.body.classList.contains("in-arena");
    const meAlive = isLocalPlayerAliveInMatch();
    const usePixel = isArena && meAlive && shouldUsePixelKeyboard();
    const showPixelKb = usePixel && !pixelKbCollapsed;

    const kbEl = $("pixel-keyboard");
    const collapseBtn = $("btn-kb-collapse");
    const modeBtn = $("btn-arena-kb-mode");
    const modeLabel = $("arena-kb-mode-label");
    const inputEl = $("input-answer");
    const consoleEl = $("arena-console");

    if (kbEl) kbEl.classList.toggle("hidden", !showPixelKb);
    if (!showPixelKb) stopBackspaceRepeat();

    if (collapseBtn) {
      collapseBtn.classList.toggle("hidden", !usePixel);
      collapseBtn.textContent = pixelKbCollapsed ? "▲" : "▼";
      collapseBtn.title = pixelKbCollapsed ? "Mostra tastiera" : "Nascondi tastiera";
    }

    if (modeBtn) modeBtn.classList.toggle("is-pixel-active", usePixel);
    if (modeLabel) modeLabel.textContent = usePixel ? "Pixel" : "Sistema";

    if (inputEl) {
      if (usePixel) {
        inputEl.readOnly = true;
        inputEl.setAttribute("inputmode", "none");
        if (document.activeElement === inputEl) {
          inputEl.blur();
        }
      } else {
        inputEl.readOnly = false;
        inputEl.setAttribute("inputmode", "text");
      }
    }

    if (consoleEl) consoleEl.classList.toggle("pk-ready", showPixelKb);
    document.body.classList.toggle("pixel-kb-open", showPixelKb);

    updatePixelKeyboardHints();
    syncClearAnswerButton();
    syncViewportMetrics();
  }

  function syncViewportMetrics() {
    const vv = window.visualViewport;
    const vvW = Math.round(vv ? vv.width : (window.innerWidth || 1280));
    const vvH = Math.round(vv ? vv.height : (window.innerHeight || 760));
    const vvTop = Math.round(vv ? vv.offsetTop : 0);
    const vvLeft = Math.round(vv ? vv.offsetLeft : 0);

    const orient = vvW > vvH ? "L" : "P";
    if (orient !== lastViewportOrient || Math.abs(vvW - lastViewportWidth) > 80) {
      orientationMaxHeight[orient] = vvH;
      lastViewportOrient = orient;
      lastViewportWidth = vvW;
    } else if (vvH > orientationMaxHeight[orient]) {
      orientationMaxHeight[orient] = vvH;
    }

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--vv-width", vvW + "px");
    rootStyle.setProperty("--vv-height", vvH + "px");
    rootStyle.setProperty("--vv-top", vvTop + "px");
    rootStyle.setProperty("--vv-left", vvLeft + "px");

    const touch = isTouchDevice();
    document.body.classList.toggle("touch-device", touch);

    const activeEl = document.activeElement;
    const isEditableFocused = !!(
      activeEl &&
      (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA") &&
      !activeEl.readOnly &&
      !activeEl.disabled
    );
    const heightDropLayout = (window.innerHeight || vvH) - vvH;
    const heightDropOrient = orientationMaxHeight[orient] - vvH;
    const pixelKbOpen = document.body.classList.contains("pixel-kb-open");
    const sysKbOpen = !pixelKbOpen && (
      heightDropLayout > 120 ||
      (touch && isEditableFocused && heightDropOrient > 125)
    );
    document.body.classList.toggle("sys-kb-open", sysKbOpen);

    if (document.body.classList.contains("in-arena")) {
      const dockEl = $("arena-bottom-dock");
      const dockH = dockEl ? Math.ceil(dockEl.offsetHeight + 12) : 118;
      rootStyle.setProperty("--arena-dock-h", dockH + "px");

      const estPlayH = vvH - dockH;
      const isCompact = sysKbOpen || pixelKbOpen || touch || vvH < 700 || estPlayH < 480 || vvW <= 1120;
      const isUltraCompact = estPlayH < 305 || vvH < 430;
      document.body.classList.toggle("arena-compact", isCompact);
      document.body.classList.toggle("arena-ultra-compact", isUltraCompact);

      if (vvTop === 0 && window.scrollY > 0) {
        try { window.scrollTo(0, 0); } catch (e) {}
      }

      syncUsedWordsDrawerVisibility();
      resizeArenaCanvas();
    } else {
      document.body.classList.remove("arena-compact");
      document.body.classList.remove("arena-ultra-compact");
    }
  }

  function copyTextSafe(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(text).catch(function () {
          fallbackCopyText(text);
        });
        return;
      }
    } catch (e) {}
    fallbackCopyText(text);
  }

  function fallbackCopyText(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = String(text || "");
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) {}
  }

  const MOD_ROUND_INTRO_MS = 3000;
  const MOD_MID_INTRO_MS = 2200;
  const MEGA_INTRO_MS = 3500;
  const MEGA_DURATION_MS = 7000;
  const MEGA_CHANCE = 0.08; // raro: 8% a ogni round dal 2° in poi (max 1 a partita)

  function cancelMegaBots() {
    for (let i = 0; i < megaBotTimers.length; i++) {
      clearTimeout(megaBotTimers[i]);
    }
    megaBotTimers = [];
  }

  function fxNowMs() {
    return (typeof performance !== "undefined" && typeof performance.now === "function")
      ? performance.now()
      : Date.now();
  }

  const arenaFx = {
    particles: [],
    shockwaves: [],
    floatingTexts: [],
    boltTrail: [],
    ambientSparks: [],
    floatingEmotes: [],
    meteors: [],
    ghostBeams: [],
    bossBeams: [],
    bossHitUntil: 0,
    bossHitAt: -99999,
    bossHitDirX: 0,
    bossHitDirY: 0,
    lastRenderedBossPhase: 1,
    passBolt: null,
    flashColor: "#ffffff",
    flashAlpha: 0,
    explodingUntil: 0,
    explodingAt: -99999,
    explodingDuration: 0,
    coreKickAt: -99999,
    coreLookX: 0,
    coreLookY: 0,
    hitStopUntil: -99999,
    coreFlares: [],
    explosionDebris: [],
    detonationArcs: [],
    scheduledBursts: [],
    lastResultSummary: null,
    seatReactions: Object.create(null),
    heartPieces: [],
    shieldShards: [],
    thrusterSparks: [],
    powerEffects: [],
    rarityEffects: [],
    catchLocks: [],
    orbitFlipAt: -99999,
    lastOrbitDir: 1,
    beamFromIdx: -1,
    beamToIdx: -1,
    beamSwitchAt: -99999,
    beamSwitchDur: 260,
    coreQuasarAt: -99999,
    diceRoll: null,
    lenStepPulseAt: -99999
  };

  function getSeatReaction(playerId) {
    if (!playerId) return null;
    let rx = arenaFx.seatReactions[playerId];
    if (!rx) {
      rx = {
        jumpAt: -99999,
        jumpTier: 10,
        catchAt: -99999,
        rejectAt: -99999,
        rejectReason: "",
        hitAt: -99999,
        hitSeverity: 1.0,
        koAt: -99999,
        shieldBlockAt: -99999,
        healAt: -99999,
        healedHeartIdx: -1,
        powerAt: -99999,
        powerId: "",
        powerColor: "#22e6ff",
        typingTapAt: -99999,
        lastTypedLen: 0,
        lastHitSparkAt: -99999,
        lastThrustSparkAt: -99999
      };
      arenaFx.seatReactions[playerId] = rx;
    }
    return rx;
  }

  function $(id) {
    return document.getElementById(id);
  }

  function showToast(msg) {
    const el = $("global-toast");
    if (!el) return;
    el.innerHTML = window.AstroIcons.emojifyText(msg, "px-icon-sm");
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      el.classList.add("hidden");
    }, 2400);
  }

  function switchScreen(screenId) {
    if (screenId !== "screen-results") {
      clearCupAutoTimer();
    }
    const screens = document.querySelectorAll(".screen");
    for (let i = 0; i < screens.length; i++) {
      screens[i].classList.toggle("active", screens[i].id === screenId);
    }
    const isArena = screenId === "screen-arena";
    document.body.classList.toggle("in-arena", isArena);
    if (window.AstroVoxel3D) {
      window.AstroVoxel3D.bindRoomAndProfile(room, profile);
      const modeMap = {
        "screen-home": "HOME",
        "screen-lobby": "LOBBY",
        "screen-arena": "ARENA",
        "screen-results": "RESULTS"
      };
      window.AstroVoxel3D.setSceneMode(modeMap[screenId] || "HOME");
    }
    if (isArena) {
      usedDrawerOpen = false;
      syncPixelKeyboardState();
      resizeArenaCanvas();
    } else {
      usedDrawerOpen = false;
      stopBackspaceRepeat();
      document.body.classList.remove("pixel-kb-open", "arena-compact", "arena-ultra-compact");
      if ($("pixel-keyboard")) $("pixel-keyboard").classList.add("hidden");
      if ($("used-words-drawer")) $("used-words-drawer").classList.add("hidden");
      if ($("input-answer")) {
        $("input-answer").readOnly = false;
        $("input-answer").setAttribute("inputmode", "text");
      }
      if (window.AstroSprites && window.AstroSprites.setStarfieldTelemetry) {
        window.AstroSprites.setStarfieldTelemetry({
          mood: "normal",
          heat: 0,
          bombSpeed: 1.0,
          direction: 1,
          modId: "",
          inArena: false
        });
      } else if (window.AstroSprites && window.AstroSprites.setStarfieldMood) {
        window.AstroSprites.setStarfieldMood("normal");
      }
      syncViewportMetrics();
    }
    if (screenId === "screen-home" && pendingUpdateVer && !room) {
      applyForcedUpdate(pendingUpdateVer);
    }
  }

  function applyForcedUpdate(newVer) {
    try {
      const targetStr = String(newVer);
      if (sessionStorage.getItem("astrolion_reloaded_ver") === targetStr) return;
      sessionStorage.setItem("astrolion_reloaded_ver", targetStr);
      const url = new URL(window.location.href);
      url.searchParams.set("v", targetStr);
      window.location.replace(url.toString());
    } catch (e) {
      window.location.reload();
    }
  }

  function initAutoUpdater() {
    if (typeof fetch !== "function") return;
    const currentVer = Number(window.ASTROLION_VERSION) || 18;

    function checkVersion() {
      fetch("version.json?t=" + Date.now(), { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (!data || !data.version) return;
          const latest = Number(data.version);
          if (latest > currentVer) {
            pendingUpdateVer = latest;
            if (!room) {
              showToast("🔄 Aggiornamento v" + latest + " in corso...");
              setTimeout(function () { applyForcedUpdate(latest); }, 350);
            } else if (notifiedUpdateVer !== latest) {
              notifiedUpdateVer = latest;
              showToast("🆕 Nuova versione pronta (si aggiorna al menu)");
            }
          }
        })
        .catch(function () {});
    }

    setTimeout(checkVersion, 1200);
    setInterval(checkVersion, 30000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) checkVersion();
    });
  }

  function renderEmoteStrips() {
    const baseLobby = [
      { emote: "🚀", icon: "rocket", title: "Razzo" },
      { emote: "🔥", icon: "fire", title: "Fuoco" },
      { emote: "👾", icon: "alien", title: "Alieno" },
      { emote: "⚡", icon: "bolt", title: "Fulmine" },
      { emote: "😱", icon: "scream", title: "Panico" },
      { emote: "👑", icon: "crown", title: "Corona" }
    ];
    const baseArena = [
      { emote: "😱", icon: "scream", title: "Panico" },
      { emote: "🔥", icon: "fire", title: "Fuoco" },
      { emote: "💀", icon: "skull", title: "KO" },
      { emote: "⚡", icon: "bolt", title: "Fulmine" },
      { emote: "🛸", icon: "ufo", title: "UFO" },
      { emote: "👏", icon: "clap", title: "Applauso" }
    ];
    const extras = [];
    if (window.AstroExtras && Array.isArray(profile.unlockedEmotes)) {
      window.AstroExtras.EXTRA_EMOTES.forEach(function (ex) {
        if (profile.unlockedEmotes.indexOf(ex.id) !== -1) {
          extras.push({ emote: ex.emote, icon: ex.icon, title: ex.name });
        }
      });
    }

    function fillStrip(stripId, list) {
      const el = $(stripId);
      if (!el) return;
      el.innerHTML = list.map(function (item) {
        return (
          '<button type="button" class="emote-btn" data-emote="' + escapeHtml(item.emote) +
          '" title="' + escapeHtml(item.title) + '">' +
          window.AstroIcons.imgHtml(item.icon, "px-icon-emote", item.title) +
          '</button>'
        );
      }).join("");
    }

    fillStrip("lobby-emote-strip", baseLobby.concat(extras));
    fillStrip("arena-emote-strip", baseArena.concat(extras));
  }

  function syncMyProfileToLobby() {
    if (!room || room.state !== "LOBBY") return;
    const myId = window.AstroNet.peerId;
    if (room.isHost) {
      const me = room.players.find(function (p) { return p.id === myId; });
      if (me) {
        me.avatar = profile.avatar;
        me.trail = profile.trail || "classic";
        me.frame = profile.frame || "classic";
        me.title = profile.title || "";
      }
      syncLobbyToClients();
    } else {
      sendRoomPacket({
        type: "PLAYER_COSMETICS_SYNC",
        avatar: profile.avatar,
        trail: profile.trail || "classic",
        frame: profile.frame || "classic",
        title: profile.title || ""
      });
    }
  }

  // ==================== PROFILO & TOPBAR ====================
  function refreshProfileUI() {
    $("top-shards").textContent = profile.shards;
    $("top-elo").textContent = profile.elo;
    $("input-nickname").value = profile.nickname;
    $("home-rank-badge").textContent = getRankTitle(profile.elo);

    const titleChip = $("home-title-chip");
    if (titleChip && window.AstroExtras) {
      const tObj = window.AstroExtras.getTitleById(profile.title);
      if (tObj && tObj.label) {
        titleChip.textContent = tObj.label;
        titleChip.style.color = tObj.color;
        titleChip.style.borderColor = tObj.color;
        titleChip.classList.remove("hidden");
      } else {
        titleChip.textContent = "";
        titleChip.classList.add("hidden");
      }
    }

    $("home-stats-mini").innerHTML = window.AstroIcons.emojifyText(
      "🏆 " + profile.wins +
      (profile.winStreak > 0 ? " · " + profile.winStreak + "🔥" : ""),
      "px-icon-sm"
    );

    window.AstroSprites.renderAvatarToCanvas($("home-avatar-canvas"), profile.avatar);
    window.AstroSprites.renderAvatarToCanvas($("brand-icon-canvas"), "re_quasar");

    document.body.classList.toggle("crt-on", !!profile.settings.crt);
    $("opt-sfx").checked = !!profile.settings.sfx;
    $("opt-music").checked = !!profile.settings.music;
    $("opt-crt").checked = !!profile.settings.crt;
    $("opt-shake").checked = !!profile.settings.shake;
    if ($("opt-modifiers")) $("opt-modifiers").checked = profile.settings.modifiers !== false;
    if ($("opt-powers")) $("opt-powers").checked = profile.settings.powers !== false;
    $("audio-btn-label").innerHTML = window.AstroIcons.imgHtml(
      profile.settings.sfx || profile.settings.music ? "sound_on" : "sound_off",
      "px-icon-md",
      "Audio"
    );

    renderEmoteStrips();

    window.AstroAudio.setSfx(profile.settings.sfx);
    window.AstroAudio.setMusic(profile.settings.music);
    updateSegmentedControl("opt-keyboard-mode", String(profile.settings.keyboardMode || "auto"), true);
    const camMode = profile.settings.cameraMode === "fixed" ? "fixed" : "dynamic";
    updateSegmentedControl("opt-camera-mode", camMode, true);
    if ($("arena-cam-mode-label")) {
      $("arena-cam-mode-label").textContent = camMode === "fixed" ? "Cam Fissa" : "Cam Dinamica";
    }
    if (window.AstroVoxel3D) {
      window.AstroVoxel3D.setCameraStyle(camMode);
    }
    syncRenderModeState();
    syncPixelKeyboardState();
  }

  // ==================== LISTA STANZE PUBBLICHE ====================
  function initDirectoryRadar() {
    window.AstroNet.subscribe(window.AstroNet.DIRECTORY_TOPIC, function (msg) {
      if (!msg || !msg.code) return;
      if (msg.closed) {
        delete publicRoomsMap[msg.code];
      } else {
        publicRoomsMap[msg.code] = {
          code: msg.code,
          hostId: msg.hostId,
          hostName: msg.hostName,
          mode: msg.mode || "custom",
          count: msg.count || 1,
          max: msg.max || 8,
          pack: msg.pack || "all",
          inProgress: !!msg.inProgress,
          ts: Date.now()
        };
      }
      renderPublicRoomsList();
    });

    setInterval(function () {
      const now = Date.now();
      let changed = false;
      Object.keys(publicRoomsMap).forEach(function (code) {
        if (now - publicRoomsMap[code].ts > 8500) {
          delete publicRoomsMap[code];
          changed = true;
        }
      });
      if (changed) renderPublicRoomsList();
    }, 3000);
  }

  function renderPublicRoomsList() {
    const listEl = $("public-room-list");
    const countEl = $("public-rooms-count");
    if (!listEl) return;

    const activeRooms = Object.values(publicRoomsMap).filter(function (r) {
      return !r.inProgress && r.count < r.max;
    });

    countEl.textContent = String(activeRooms.length);

    if (activeRooms.length === 0) {
      listEl.innerHTML = '<div class="empty-rooms">Nessuna stanza aperta</div>';
      return;
    }

    listEl.innerHTML = "";
    activeRooms.forEach(function (r) {
      const row = document.createElement("div");
      row.className = "public-room-item";
      const modeTag = r.mode === "ranked" ? "1v1 Elo" : (r.mode === "accel" ? "⚡ Accelerazione" : (r.mode === "quick" ? "Rapida" : "Pubblica"));
      row.innerHTML =
        '<div class="public-room-meta">' +
          '<strong>' + escapeHtml(r.hostName) + ' (' + r.code + ')</strong>' +
          '<small>' + window.AstroIcons.emojifyText(modeTag, "px-icon-xs") + ' · ' + r.count + '/' + r.max + ' giocatori</small>' +
        '</div>';
      const btn = document.createElement("button");
      btn.className = "pixel-btn btn-cyan btn-mini";
      btn.textContent = "Entra";
      btn.addEventListener("click", function () {
        window.AstroAudio.playClick();
        joinRoomByCode(r.code);
      });
      row.appendChild(btn);
      listEl.appendChild(row);
    });
  }

  function announceRoomOnDirectory(closed) {
    if (!room || !room.isHost) return;
    const shouldBroadcast = room.settings.visibility === "public" || room.mode === "quick" || room.mode === "accel" || room.mode === "ranked";
    if (!shouldBroadcast && !closed) return;

    window.AstroNet.publish(window.AstroNet.DIRECTORY_TOPIC, {
      code: room.code,
      hostId: window.AstroNet.peerId,
      hostName: profile.nickname,
      mode: room.mode,
      count: room.players.length,
      max: room.settings.maxPlayers,
      pack: room.settings.pack,
      inProgress: room.state !== "LOBBY",
      closed: !!closed
    }, true);
  }

  // ==================== CREAZIONE & INGRESSO STANZE ====================
  function syncNicknameFromInput() {
    const val = ($("input-nickname").value || "").trim().slice(0, 14);
    if (val) {
      profile.nickname = val;
      saveProfile();
    }
  }

  function pickBalancedTeam(players) {
    let cyan = 0, red = 0;
    (players || []).forEach(function (p) {
      if (p.team === "red") red++;
      else cyan++;
    });
    return cyan <= red ? "cyan" : "red";
  }

  function makeLocalPlayerObj() {
    syncNicknameFromInput();
    return {
      id: window.AstroNet.peerId,
      name: profile.nickname,
      avatar: profile.avatar,
      trail: profile.trail || "classic",
      frame: profile.frame || "classic",
      title: profile.title || "",
      team: "cyan",
      elo: profile.elo,
      isBot: false,
      isHost: false
    };
  }

  function teardownCurrentRoom() {
    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    cancelMegaBots();
    if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }
    if (nextSeqTimer) { clearTimeout(nextSeqTimer); nextSeqTimer = null; }
    clearCupAutoTimer();
    hideModIntroOverlay();
    if ($("input-answer")) $("input-answer").type = "text";
    if (hostTickInterval) { clearInterval(hostTickInterval); hostTickInterval = null; }
    if (directoryAnnounceInterval) { clearInterval(directoryAnnounceInterval); directoryAnnounceInterval = null; }
    if (matchmakingTimer) { clearInterval(matchmakingTimer); matchmakingTimer = null; }
    if (joinTimeoutTimer) { clearTimeout(joinTimeoutTimer); joinTimeoutTimer = null; }
    if (joinRetryTimer) { clearInterval(joinRetryTimer); joinRetryTimer = null; }

    if (room) {
      if (room.isHost) {
        announceRoomOnDirectory(true);
        broadcastRoomPacket({ type: "HOST_CLOSED" });
      } else {
        sendRoomPacket({ type: "PLAYER_LEAVE", peerId: window.AstroNet.peerId });
      }
      if (roomHandlerRef) {
        window.AstroNet.unsubscribe(window.AstroNet.roomTopic(room.code), roomHandlerRef);
        roomHandlerRef = null;
      }
      room = null;
    }
    syncRenderModeState();
  }

  function createHostedRoom(mode, presetOverrides) {
    teardownCurrentRoom();
    const code = window.AstroNet.generateRoomCode();
    const me = makeLocalPlayerObj();
    me.isHost = true;

    const defaults = {
      visibility: (mode === "custom" || mode === "teams" || mode === "raid" || mode === "cup") ? "private" : "public",
      maxPlayers: mode === "ranked" ? 2 : ((mode === "quick" || mode === "accel") ? 6 : 8),
      gameMode: mode === "teams" ? "teams" : (mode === "raid" ? "raid" : "ffa"),
      cupStages: mode === "cup" ? 3 : 1,
      lives: 2,
      fuse: mode === "accel" ? "escalating" : "classic",
      minBuffer: 8, // Regola degli 8 secondi sempre attiva automaticamente
      qDiff: "all",
      pack: "all",
      botSkill: mode === "ranked" ? (profile.elo >= 1200 ? "hard" : "normal") : "normal",
      liveTyping: true,
      modifiers: profile.settings.modifiers !== false,
      powers: profile.settings.powers !== false,
      renderMode: profile.settings.renderMode === "3d" ? "3d" : "2d"
    };

    room = {
      code: code,
      mode: mode,
      isHost: true,
      hostId: window.AstroNet.peerId,
      state: "LOBBY",
      settings: Object.assign(defaults, presetOverrides || {}),
      players: [me],
      chat: [],
      match: null,
      cup: null,
      usedCategoryIds: persistentSeenCats.slice(),
      usedMegaIds: persistentSeenMega.slice()
    };

    roomHandlerRef = function (pkt, senderId) {
      handleRoomPacket(pkt, senderId);
    };
    window.AstroNet.subscribe(window.AstroNet.roomTopic(code), roomHandlerRef);

    directoryAnnounceInterval = setInterval(function () {
      announceRoomOnDirectory(false);
    }, 2400);
    announceRoomOnDirectory(false);

    enterLobbyScreen();
    addChatLine("Sistema", "Stanza " + code + " pronta.");
  }

  function startMatchmakingCountdown() {
    const banner = $("matchmaking-banner");
    banner.classList.remove("hidden");
    let leftSec = room.mode === "ranked" ? 4 : 5;

    function updateText() {
      if (!room) return;
      $("mm-status-title").textContent = room.mode === "ranked"
        ? "Ricerca avversario 1v1..."
        : "Ricerca giocatori...";
      $("mm-status-sub").textContent = leftSec > 0 ? "Avvio tra " + leftSec + "s" : "Avvio partita...";
    }

    updateText();
    matchmakingTimer = setInterval(function () {
      if (!room || room.state !== "LOBBY") {
        clearInterval(matchmakingTimer);
        matchmakingTimer = null;
        return;
      }
      if (room.mode === "ranked" && room.players.length >= 2) {
        clearInterval(matchmakingTimer);
        matchmakingTimer = null;
        hostStartMatch();
        return;
      }
      leftSec--;
      updateText();
      if (leftSec <= 0) {
        clearInterval(matchmakingTimer);
        matchmakingTimer = null;
        fillMatchmakingBotsAndLaunch();
      }
    }, 1000);
  }

  function fillMatchmakingBotsAndLaunch() {
    if (!room || !room.isHost || room.state !== "LOBBY") return;
    const targetCount = room.mode === "ranked" ? 2 : Math.min(room.settings.maxPlayers, 6);
    while (room.players.length < targetCount) {
      const existingNames = room.players.map(function (p) { return p.name; });
      const skill = room.mode === "ranked"
        ? (profile.elo >= 1220 ? "hard" : (profile.elo < 940 ? "easy" : "normal"))
        : room.settings.botSkill;
      const botObj = window.AstroBots.createBotPlayer(existingNames, skill);
      botObj.team = pickBalancedTeam(room.players);
      room.players.push(botObj);
    }
    syncLobbyToClients();
    hostStartMatch();
  }

  function startQuickPlay() {
    const openRoom = Object.values(publicRoomsMap).find(function (r) {
      return !r.inProgress && r.mode === "quick" && r.count < r.max && r.hostId !== window.AstroNet.peerId;
    });
    if (openRoom) {
      joinRoomByCode(openRoom.code);
    } else {
      createHostedRoom("quick");
    }
  }

  function startAccelPlay() {
    const openRoom = Object.values(publicRoomsMap).find(function (r) {
      return !r.inProgress && r.mode === "accel" && r.count < r.max && r.hostId !== window.AstroNet.peerId;
    });
    if (openRoom) {
      joinRoomByCode(openRoom.code);
    } else {
      createHostedRoom("accel", { fuse: "escalating" });
    }
  }

  function startRankedPlay() {
    const openRanked = Object.values(publicRoomsMap).find(function (r) {
      return !r.inProgress && r.mode === "ranked" && r.count < 2 && r.hostId !== window.AstroNet.peerId;
    });
    if (openRanked) {
      joinRoomByCode(openRanked.code);
    } else {
      createHostedRoom("ranked");
    }
  }

  function joinRoomByCode(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const fb = $("join-feedback");
    if (code.length !== 4) {
      if (fb) fb.textContent = "Inserisci un codice di 4 lettere.";
      window.AstroAudio.playReject();
      return;
    }

    teardownCurrentRoom();
    if (fb) fb.textContent = "Connessione a " + code + "...";

    const me = makeLocalPlayerObj();
    room = {
      code: code,
      mode: "custom",
      isHost: false,
      hostId: null,
      state: "JOINING",
      settings: {
        visibility: "private",
        maxPlayers: 8,
        lives: 2,
        fuse: "classic",
        minBuffer: 8,
        qDiff: "all",
        pack: "all",
        botSkill: "normal",
        liveTyping: true,
        modifiers: true,
        renderMode: "2d"
      },
      players: [me],
      chat: [],
      match: null
    };

    roomHandlerRef = function (pkt, senderId) {
      handleRoomPacket(pkt, senderId);
    };
    window.AstroNet.subscribe(window.AstroNet.roomTopic(code), roomHandlerRef);

    const sendJoinReq = function () {
      sendRoomPacket({ type: "JOIN_REQ", player: me });
    };
    sendJoinReq();
    joinRetryTimer = setInterval(sendJoinReq, 650);

    joinTimeoutTimer = setTimeout(function () {
      if (room && room.state === "JOINING") {
        teardownCurrentRoom();
        if (fb) fb.textContent = "Stanza " + code + " non trovata.";
        window.AstroAudio.playReject();
        switchScreen("screen-home");
      }
    }, 2800);
  }

  function sendRoomPacket(payload) {
    if (!room) return;
    window.AstroNet.publish(window.AstroNet.roomTopic(room.code), payload, false);
  }

  function broadcastRoomPacket(payload) {
    if (!room) return;
    window.AstroNet.publish(window.AstroNet.roomTopic(room.code), payload, false);
  }

  // ==================== MESSAGGI DI STANZA ====================
  function handleRoomPacket(pkt, senderId) {
    if (!room || !pkt || !pkt.type) return;

    if (room.isHost) {
      if (pkt.type === "JOIN_REQ" && pkt.player) {
        if (room.state !== "LOBBY") {
          broadcastRoomPacket({
            type: "JOIN_DENIED",
            targetId: pkt.player.id,
            reason: "Partita già iniziata."
          });
          return;
        }
        const exists = room.players.find(function (p) { return p.id === pkt.player.id; });
        if (!exists) {
          if (room.players.length >= room.settings.maxPlayers) {
            const botIdx = room.players.findIndex(function (p) { return p.isBot; });
            if (botIdx !== -1) {
              room.players.splice(botIdx, 1);
            } else {
              broadcastRoomPacket({
                type: "JOIN_DENIED",
                targetId: pkt.player.id,
                reason: "Stanza piena."
              });
              return;
            }
          }
          room.players.push({
            id: pkt.player.id,
            name: String(pkt.player.name || "Pilota").slice(0, 14),
            avatar: pkt.player.avatar || "astro_krill",
            trail: pkt.player.trail || "classic",
            frame: pkt.player.frame || "classic",
            title: pkt.player.title || "",
            team: pickBalancedTeam(room.players),
            elo: pkt.player.elo || 1000,
            isBot: false,
            isHost: false
          });
          addChatLine("Sistema", pkt.player.name + " è entrato.");
          window.AstroAudio.playClick();
        }
        syncLobbyToClients();
        announceRoomOnDirectory(false);
      } else if (pkt.type === "PLAYER_LEAVE" && pkt.peerId) {
        const idx = room.players.findIndex(function (p) { return p.id === pkt.peerId; });
        if (idx !== -1) {
          const leftName = room.players[idx].name;
          room.players.splice(idx, 1);
          addChatLine("Sistema", leftName + " è uscito.");
          if (room.state === "LOBBY") {
            syncLobbyToClients();
          } else if (room.state === "PLAYING") {
            hostHandlePlayerDisconnectInMatch(pkt.peerId);
          }
        }
      } else if (pkt.type === "CHAT_MSG") {
        addChatLine(pkt.author, pkt.text);
        broadcastRoomPacket(pkt);
      } else if (pkt.type === "EMOTE") {
        triggerFloatingEmote(pkt.playerId, pkt.emote);
        broadcastRoomPacket(pkt);
      } else if (pkt.type === "LIVE_TYPING" && room.state === "PLAYING" && room.match) {
        if (room.match.holderId === senderId && room.settings.liveTyping) {
          room.match.liveTypingText = String(pkt.text || "").slice(0, 42);
          updateHolderStripUI();
          broadcastRoomPacket({
            type: "TYPING_SYNC",
            holderId: senderId,
            text: room.match.liveTypingText
          });
        }
      } else if (pkt.type === "SET_TEAM" && room.state === "LOBBY" && pkt.team) {
        const pl = room.players.find(function (p) { return p.id === senderId; });
        if (pl) {
          pl.team = pkt.team === "red" ? "red" : "cyan";
          syncLobbyToClients();
        }
      } else if (pkt.type === "PLAYER_COSMETICS_SYNC" && room.state === "LOBBY") {
        const pl = room.players.find(function (p) { return p.id === senderId; });
        if (pl) {
          if (pkt.avatar) pl.avatar = pkt.avatar;
          if (typeof pkt.trail === "string") pl.trail = pkt.trail;
          if (typeof pkt.frame === "string") pl.frame = pkt.frame;
          if (typeof pkt.title === "string") pl.title = pkt.title;
          syncLobbyToClients();
        }
      } else if (pkt.type === "USE_POWER" && room.state === "PLAYING") {
        hostProcessPowerUse(senderId);
      } else if (pkt.type === "GHOST_MOD_PICK" && room.state === "PLAYING") {
        hostProcessGhostModPick(senderId, pkt.seqNum, pkt.modId);
      } else if (pkt.type === "SUBMIT_ANSWER" && room.state === "PLAYING") {
        if (room.match && room.match.phase === "MEGA_RACE") {
          hostProcessMegaAnswer(senderId, pkt.answer);
        } else {
          hostProcessAnswerSubmission(senderId, pkt.answer);
        }
      }
      return;
    }

    // LATO CLIENT
    if (pkt.type === "JOIN_DENIED" && pkt.targetId === window.AstroNet.peerId) {
      teardownCurrentRoom();
      $("join-feedback").textContent = pkt.reason || "Accesso negato.";
      switchScreen("screen-home");
      return;
    }

    if (pkt.type === "LOBBY_SYNC") {
      const wasJoining = room.state === "JOINING";
      room.hostId = pkt.hostId;
      room.mode = pkt.mode;
      room.settings = pkt.settings;
      room.players = pkt.players;
      room.cup = pkt.cup || null;
      room.state = "LOBBY";

      if (joinTimeoutTimer) { clearTimeout(joinTimeoutTimer); joinTimeoutTimer = null; }
      if (joinRetryTimer) { clearInterval(joinRetryTimer); joinRetryTimer = null; }
      $("join-feedback").textContent = "";

      if (wasJoining) {
        enterLobbyScreen();
        addChatLine("Sistema", "Connesso alla stanza " + room.code + ".");
      } else {
        renderLobbyUI();
      }
      syncRenderModeState();
    } else if (pkt.type === "HOST_CLOSED") {
      showToast("Stanza chiusa dall'host.");
      teardownCurrentRoom();
      switchScreen("screen-home");
    } else if (pkt.type === "CHAT_MSG") {
      addChatLine(pkt.author, pkt.text);
    } else if (pkt.type === "EMOTE") {
      triggerFloatingEmote(pkt.playerId, pkt.emote);
    } else if (pkt.type === "MATCH_START") {
      room.state = "PLAYING";
      room.match = pkt.match;
      if (room.match && (room.match.renderMode === "2d" || room.match.renderMode === "3d")) {
        if (!room.settings) room.settings = {};
        room.settings.renderMode = room.match.renderMode;
      }
      if (room.match && room.match.categoryId) {
        recordSeenCategoryId(room.match.categoryId);
      }
      enterArenaScreen();
    } else if (pkt.type === "RENDER_MODE_SYNC") {
      const nextRm = pkt.renderMode === "3d" ? "3d" : "2d";
      if (!room.settings) room.settings = {};
      room.settings.renderMode = nextRm;
      if (room.match) room.match.renderMode = nextRm;
      syncRenderModeState();
      showToast(nextRm === "3d" ? "Grafica partita: 3D" : "Grafica partita: 2D");
    } else if (pkt.type === "MATCH_TICK" && room.match) {
      room.match.heat = pkt.heat;
      room.match.holderId = pkt.holderId;
      if (pkt.speedMult) room.match.speedMult = pkt.speedMult;
      if (pkt.modSpeedMult) room.match.modSpeedMult = pkt.modSpeedMult;
      if (pkt.direction) room.match.direction = pkt.direction;
      if (typeof pkt.megaRemainingSec === "number") room.match.megaRemainingSec = pkt.megaRemainingSec;
      if (typeof pkt.stasisMs === "number") {
        room.match.stasisUntilLocal = pkt.stasisMs > 60 ? (Date.now() + pkt.stasisMs) : 0;
      }
    } else if (pkt.type === "MODIFIER_SYNC" && room.match) {
      room.match.modifiersEnabled = !!pkt.modifiersEnabled;
      room.match.activeModifier = pkt.activeModifier || null;
      room.match.direction = pkt.direction || 1;
      room.match.modSpeedMult = pkt.modSpeedMult || 1.0;
      if (!pkt.modifiersEnabled) {
        room.match.ghostOffer = null;
      }
      if (pkt.resumeTurn && room.match.phase === "MOD_INTRO") {
        applyTurnResumeEvent({
          sequenceNum: room.match.sequenceNum,
          holderIndex: room.match.holderIndex,
          holderId: room.match.holderId
        });
      } else {
        updateModifierUI();
        updateHolderStripUI();
        updateGhostPanelUI();
      }
    } else if (pkt.type === "FORCED_MODIFIER" && room.match) {
      applyForcedModifierEvent(pkt);
    } else if (pkt.type === "TURN_RESUME" && room.match) {
      applyTurnResumeEvent(pkt);
    } else if (pkt.type === "MEGA_START" && room.match) {
      applyMegaStartEvent(pkt);
    } else if (pkt.type === "MEGA_SOLVED" && room.match) {
      applyMegaSolvedEvent(pkt);
    } else if (pkt.type === "MEGA_TIMEOUT" && room.match) {
      applyMegaTimeoutEvent(pkt);
    } else if (pkt.type === "TYPING_SYNC" && room.match) {
      room.match.liveTypingText = pkt.text || "";
      updateHolderStripUI();
    } else if (pkt.type === "ANSWER_REJECTED") {
      triggerPlayerRejectReaction(pkt.targetId, pkt.reason);
      if (pkt.penaltyMs > 0 && room.match) {
        if (typeof pkt.newHeat === "number") room.match.heat = pkt.newHeat;
        applyMistakePenaltyFX(pkt.targetId, pkt.penaltyMs);
      }
      if (pkt.targetId === window.AstroNet.peerId) {
        showLocalAnswerRejected(pkt.message, pkt.reason);
      }
    } else if (pkt.type === "ANSWER_ACCEPTED" && room.match) {
      applyAcceptedAnswerEvent(pkt);
    } else if (pkt.type === "SUPERNOVA_POP" && room.match) {
      applySupernovaPopEvent(pkt);
    } else if (pkt.type === "NEW_SEQUENCE" && room.match) {
      applyNewSequenceEvent(pkt);
    } else if (pkt.type === "POWERS_SYNC" && room.match) {
      room.match.powersEnabled = !!pkt.powersEnabled;
      if (pkt.roundPowers) {
        applyRoundPowersMap(room.match, pkt.roundPowers);
      }
      updatePowerButtonUI(true);
    } else if (pkt.type === "POWER_USED" && room.match) {
      applyPowerUsedEvent(pkt);
    } else if (pkt.type === "POWER_HINT" && pkt.targetId === window.AstroNet.peerId) {
      showPowerHintFeedback(pkt.hintText);
    } else if (pkt.type === "GHOST_OFFER_UPDATE" && room.match) {
      applyGhostOfferUpdateEvent(pkt);
    } else if (pkt.type === "CUP_AUTO_SYNC") {
      cupAutoPaused = !!pkt.paused;
      if (typeof pkt.remainingSec === "number") cupAutoRemainingSec = pkt.remainingSec;
      updateCupAutoBarUI();
    } else if (pkt.type === "MATCH_OVER") {
      applyMatchOverEvent(pkt);
    }
  }

  function syncLobbyToClients() {
    if (!room || !room.isHost) return;
    renderLobbyUI();
    broadcastRoomPacket({
      type: "LOBBY_SYNC",
      hostId: room.hostId,
      mode: room.mode,
      settings: room.settings,
      players: room.players,
      cup: room.cup || null
    });
  }

  // ==================== LOBBY UI ====================
  function enterLobbyScreen() {
    $("lobby-chat-feed").innerHTML = "";
    if ($("matchmaking-banner")) {
      $("matchmaking-banner").classList.add("hidden");
    }
    switchScreen("screen-lobby");
    renderLobbyUI();
  }

  function renderLobbyUI() {
    if (!room) return;

    const gm = room.settings.gameMode || "ffa";
    const modeLabels = {
      quick: "Partita Rapida",
      accel: "⚡ Accelerazione",
      ranked: "Classificata 1v1",
      teams: "🟦 🟥 Squadre (Rosso vs Ciano)",
      raid: "👹 Raid Supernova (Boss)",
      cup: "🏅 Torneo Coppa",
      custom: gm === "teams"
        ? "🟦 🟥 Squadre (Rosso vs Ciano)"
        : (gm === "raid" ? "👹 Raid Supernova (Boss)" : (room.settings.visibility === "public" ? "Stanza Pubblica" : "Stanza Privata"))
    };
    $("lobby-mode-title").innerHTML = window.AstroIcons.emojifyText(modeLabels[gm === "ffa" ? room.mode : gm] || "Stanza", "px-icon-sm");
    $("lobby-code-display").textContent = room.code;
    $("lobby-player-count").textContent = room.players.length + "/" + room.settings.maxPlayers;

    // Banner Coppa in corso in Lobby
    const cupBanner = $("lobby-cup-banner");
    const resetCupBtn = $("btn-reset-cup");
    if (cupBanner) {
      const cupActive = !!(room.cup && room.cup.active && !room.cup.finished);
      cupBanner.classList.toggle("hidden", !cupActive);
      if (cupActive) {
        $("lobby-cup-title").textContent =
          "COPPA IN CORSO · TAPPA " + room.cup.currentStage + "/" + room.cup.totalStages;
        if (resetCupBtn) resetCupBtn.classList.toggle("hidden", !room.isHost);
      }
    }

    const grid = $("lobby-slots-grid");
    grid.innerHTML = "";
    const totalSlots = room.settings.maxPlayers;

    let cyanCount = 0;
    let redCount = 0;
    room.players.forEach(function (pl) {
      if (!pl.team) pl.team = pickBalancedTeam(room.players);
      if (pl.team === "red") redCount++;
      else cyanCount++;
    });

    function buildLobbySlotCard(p, showTeamPill) {
      const card = document.createElement("div");
      if (p) {
        const teamCls = gm === "teams" ? (p.team === "red" ? " team-red" : " team-cyan") : "";
        card.className = "lobby-slot-card" + (p.id === window.AstroNet.peerId ? " is-me" : "") + teamCls;
        const avCanvas = document.createElement("canvas");
        avCanvas.width = 40;
        avCanvas.height = 40;
        window.AstroSprites.renderAvatarToCanvas(avCanvas, p.avatar);
        card.appendChild(avCanvas);

        const info = document.createElement("div");
        info.className = "slot-info";
        const tag = p.isHost ? "Host" : (p.isBot ? "Bot" : "Giocatore");
        const tObj = window.AstroExtras ? window.AstroExtras.getTitleById(p.title) : null;
        const teamBadgeHtml = showTeamPill
          ? '<span class="slot-team-pill" style="color:' + (p.team === "red" ? "#ff3370" : "#22e6ff") + '">' +
              window.AstroIcons.imgHtml(p.team === "red" ? "team_red" : "team_cyan", "px-icon-xs") +
              (p.team === "red" ? " ROSSA" : " CIANO") + '</span>'
          : "";
        const badgesHtml = teamBadgeHtml +
          (tObj && tObj.label ? '<span class="slot-title-pill" style="color:' + tObj.color + '">' + escapeHtml(tObj.label) + '</span>' : '');
        info.innerHTML =
          '<span class="slot-name">' + escapeHtml(p.name) + '</span>' +
          '<span class="slot-sub">' + tag + ' · ' + (p.elo || 1000) + ' Elo</span>' +
          (badgesHtml ? '<div class="slot-badges-line">' + badgesHtml + '</div>' : '');
        card.appendChild(info);
      } else {
        card.className = "lobby-slot-card empty-slot";
        card.innerHTML = '<div class="slot-info"><span class="slot-name">Libero</span></div>';
      }
      return card;
    }

    if (gm === "teams") {
      grid.classList.add("is-teams-split");
      const cyanPlayers = room.players.filter(function (p) { return p.team !== "red"; });
      const redPlayers = room.players.filter(function (p) { return p.team === "red"; });
      const perSideSlots = Math.max(2, Math.ceil(totalSlots / 2), cyanPlayers.length, redPlayers.length);

      function buildTeamCol(sideId, titleText, iconId, list) {
        const col = document.createElement("div");
        col.className = "lobby-team-col col-" + sideId;
        const head = document.createElement("div");
        head.className = "lobby-team-col-head";
        head.innerHTML =
          '<span style="display:inline-flex;align-items:center;gap:6px">' +
            window.AstroIcons.imgHtml(iconId, "px-icon-sm") +
            '<strong>' + titleText + '</strong>' +
          '</span>' +
          '<span>' + list.length + '/' + perSideSlots + '</span>';
        col.appendChild(head);
        for (let s = 0; s < perSideSlots; s++) {
          col.appendChild(buildLobbySlotCard(list[s] || null, false));
        }
        return col;
      }

      grid.appendChild(buildTeamCol("cyan", "SQUADRA CIANO", "team_cyan", cyanPlayers));
      grid.appendChild(buildTeamCol("red", "SQUADRA ROSSA", "team_red", redPlayers));
    } else {
      grid.classList.remove("is-teams-split");
      for (let i = 0; i < totalSlots; i++) {
        grid.appendChild(buildLobbySlotCard(room.players[i] || null, false));
      }
    }

    // Selettore Squadre in Lobby
    const teamBar = $("lobby-team-bar");
    if (teamBar) {
      teamBar.classList.toggle("hidden", gm !== "teams");
      if (gm === "teams") {
        const meInRoom = room.players.find(function (pl) { return pl.id === window.AstroNet.peerId; });
        const myTeam = (meInRoom && meInRoom.team) || "cyan";
        if ($("team-cyan-count")) $("team-cyan-count").textContent = String(cyanCount);
        if ($("team-red-count")) $("team-red-count").textContent = String(redCount);
        if ($("btn-pick-team-cyan")) $("btn-pick-team-cyan").classList.toggle("active", myTeam === "cyan");
        if ($("btn-pick-team-red")) $("btn-pick-team-red").classList.toggle("active", myTeam === "red");
        if ($("btn-balance-teams")) $("btn-balance-teams").classList.toggle("hidden", !room.isHost);
      }
    }

    const isHost = room.isHost;
    $("host-bot-controls").classList.toggle("hidden", !isHost);
    $("btn-start-match").classList.toggle("hidden", !isHost);
    $("client-wait-msg").classList.toggle("hidden", isHost);
    $("btn-start-match").disabled = room.players.length < 2;
    if (room.cup && room.cup.active && !room.cup.finished) {
      $("btn-start-match").textContent = "Avvia Tappa " + room.cup.currentStage + "/" + room.cup.totalStages;
    } else if (Number(room.settings.cupStages) > 1) {
      $("btn-start-match").textContent = "Avvia Coppa (" + room.settings.cupStages + " Tappe)";
    } else {
      $("btn-start-match").textContent = "Avvia Partita";
    }

    updateSegmentedControl("set-gamemode", String(gm), isHost && room.mode !== "ranked");
    updateSegmentedControl("set-cup", String(room.settings.cupStages || 1), isHost && room.mode !== "ranked");
    updateSegmentedControl("set-visibility", String(room.settings.visibility), isHost && room.mode !== "ranked" && room.mode !== "quick");
    updateSegmentedControl("set-maxplayers", String(room.settings.maxPlayers), isHost && room.mode !== "ranked");
    updateSegmentedControl("set-lives", String(room.settings.lives), isHost && room.mode !== "ranked");
    updateSegmentedControl("set-fuse", String(room.settings.fuse), isHost && room.mode !== "ranked");
    updateSegmentedControl("set-qdiff", String(room.settings.qDiff || "all"), isHost);
    updateSegmentedControl("set-botskill", String(room.settings.botSkill), isHost);
    syncRenderModeState();

    $("set-pack").value = room.settings.pack;
    $("set-pack").disabled = !isHost || room.mode === "ranked";
    $("chk-live-typing").checked = !!room.settings.liveTyping;
    $("chk-live-typing").disabled = !isHost;
    if ($("chk-modifiers")) {
      $("chk-modifiers").checked = room.settings.modifiers !== false;
      $("chk-modifiers").disabled = !isHost;
    }
    if ($("chk-powers")) {
      $("chk-powers").checked = room.settings.powers !== false;
      $("chk-powers").disabled = !isHost;
    }
  }

  function updateSegmentedControl(containerId, activeVal, enabled) {
    const wrap = $(containerId);
    if (!wrap) return;
    const btns = wrap.querySelectorAll(".seg-btn");
    for (let i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("active", btns[i].dataset.val === activeVal);
      btns[i].disabled = !enabled;
    }
  }

  function addChatLine(author, text) {
    const feed = $("lobby-chat-feed");
    if (!feed) return;
    const line = document.createElement("div");
    const color = author === "Sistema" ? "#ffc425" : "#22e6ff";
    line.innerHTML = '<strong style="color:' + color + '">' + escapeHtml(author) + ':</strong> ' + window.AstroIcons.emojifyText(text, "px-icon-md");
    feed.appendChild(line);
    feed.scrollTop = feed.scrollHeight;
  }

  // ==================== MODIFICATORI CASUALI ====================
  function stripModArticle(normStr) {
    return String(normStr || "").replace(/^(il|lo|la|i|gli|le|un|uno|una|l)\s+/, "").trim();
  }

  function pickForbiddenLetterForCategory(categoryId) {
    const cat = window.AstroDB.getCategoryById(categoryId);
    if (!cat || !cat.entries || cat.entries.length < 30) return null;

    const total = cat.entries.length;
    const stats = Object.create(null);

    for (let i = 0; i < total; i++) {
      const e = cat.entries[i];
      const f1 = e.canonicalKey ? e.canonicalKey[0] : "";
      const bare = stripModArticle(e.canonicalKey);
      const f2 = bare ? bare[0] : "";
      const seen = Object.create(null);
      if (f1 >= "a" && f1 <= "z") seen[f1] = true;
      if (f2 >= "a" && f2 <= "z") seen[f2] = true;
      Object.keys(seen).forEach(function (ch) {
        if (!stats[ch]) stats[ch] = { total: 0, common: 0 };
        stats[ch].total++;
        if (e.tier <= 30) stats[ch].common++;
      });
    }

    const candidates = Object.keys(stats).filter(function (ch) {
      return stats[ch].common >= 2 && (total - stats[ch].total) >= 22;
    });
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function getCategoryModifierStats(categoryId) {
    const cat = window.AstroDB.getCategoryById(categoryId);
    const res = { minLen7Ok: false, maxLen6Ok: false, noCommonOk: false, requiredChar: null };
    if (!cat || !cat.entries || cat.entries.length < 25) return res;

    const total = cat.entries.length;
    let len7Total = 0, len7Common = 0;
    let len6Total = 0, len6Common = 0;
    let tier30Plus = 0;
    const lenBuckets = Object.create(null);
    const reqLetters = ["r", "t", "s", "n", "l", "c", "m", "p", "d", "v", "g", "b"];
    const charCounts = Object.create(null);
    reqLetters.forEach(function (ch) { charCounts[ch] = { total: 0, common: 0 }; });

    for (let i = 0; i < total; i++) {
      const e = cat.entries[i];
      const clean = String(e.canonicalKey || "").replace(/[^a-z0-9]/g, "");
      for (let gL = 5; gL <= 11; gL++) {
        if (clean.length >= gL) {
          if (!lenBuckets[gL]) lenBuckets[gL] = { total: 0, common: 0 };
          lenBuckets[gL].total++;
          if (e.tier <= 30) lenBuckets[gL].common++;
        }
      }
      if (clean.length >= 7) {
        len7Total++;
        if (e.tier <= 30) len7Common++;
      }
      if (clean.length <= 6 && clean.length >= 2) {
        len6Total++;
        if (e.tier <= 30) len6Common++;
      }
      if (e.tier >= 30) tier30Plus++;

      for (let j = 0; j < reqLetters.length; j++) {
        const ch = reqLetters[j];
        if (clean.indexOf(ch) !== -1) {
          charCounts[ch].total++;
          if (e.tier <= 30) charCounts[ch].common++;
        }
      }
    }

    res.minLen7Ok = len7Total >= 20 && len7Common >= 4;
    res.maxLen6Ok = len6Total >= 18 && len6Common >= 4;
    res.noCommonOk = tier30Plus >= 22;
    res.growingMaxLen = 0;
    for (let gL = 10; gL >= 6; gL--) {
      if (lenBuckets[gL] && lenBuckets[gL].total >= 8 && lenBuckets[gL].common >= 3) {
        res.growingMaxLen = gL;
        break;
      }
    }

    const validReq = reqLetters.filter(function (ch) {
      return charCounts[ch].total >= 22 && charCounts[ch].common >= 6 && (total - charCounts[ch].total) >= Math.max(5, Math.floor(total * 0.2));
    });
    if (validReq.length > 0) {
      res.requiredChar = validReq[Math.floor(Math.random() * validReq.length)];
    }
    return res;
  }

  function computeSafeGrowingMinLen(categoryId, usedMap, desiredMin, maxCap) {
    const cap = Math.max(5, Math.min(11, maxCap || 8));
    let target = Math.min(cap, Math.max(0, desiredMin || 0));
    if (target <= 0) return 0;
    const cat = window.AstroDB && window.AstroDB.getCategoryById(categoryId);
    if (!cat || !Array.isArray(cat.entries)) return target;
    const used = usedMap || {};
    while (target > 0) {
      let avail = 0;
      for (let i = 0; i < cat.entries.length; i++) {
        const e = cat.entries[i];
        if (used[e.canonicalKey]) continue;
        const cleanLen = String(e.canonicalKey || "").replace(/[^a-z0-9]/g, "").length;
        if (cleanLen >= target) {
          avail++;
          if (avail >= 2) return target;
        }
      }
      target--;
    }
    return 0;
  }

  function getActiveValidationOptions(m) {
    const mod = m && m.activeModifier;
    if (!mod) return {};
    return {
      forbiddenInitial: mod.id === "forbid_letter" ? mod.letter : null,
      minLen: mod.id === "min_len_7" ? 7 : (mod.id === "growing_len" ? (mod.minLen || 0) : 0),
      maxLen: mod.id === "max_len_6" ? 6 : 0,
      requiredChar: mod.id === "must_contain_char" ? mod.requiredChar : null,
      minTier: mod.id === "no_common" ? 30 : 0,
      avoidTier10: mod.id === "common_boomerang"
    };
  }

  function findLeaderAliveIndex(players) {
    let bestIdx = -1;
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (!p.alive) continue;
      if (bestIdx === -1) {
        bestIdx = i;
      } else {
        const cur = players[bestIdx];
        if (p.hearts > cur.hearts || (p.hearts === cur.hearts && (p.points || 0) > (cur.points || 0))) {
          bestIdx = i;
        }
      }
    }
    return bestIdx === -1 ? 0 : bestIdx;
  }

  function shufflePlayersArray(players) {
    if (!players || players.length < 3) return;
    const before = players.map(function (p) { return p.id; }).join(",");
    for (let attempt = 0; attempt < 5; attempt++) {
      for (let i = players.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = players[i];
        players[i] = players[j];
        players[j] = tmp;
      }
      if (players.map(function (p) { return p.id; }).join(",") !== before) break;
    }
  }

  function rollRoundModifier(players, categoryId, lastModId, enabled, sequenceNum, roundsWithoutMod, hadRoundModPrev) {
    if (!enabled) return null;

    let chance = sequenceNum <= 1 ? 0.25 : 0.34;
    if (hadRoundModPrev) {
      chance = 0.12; // raro ma possibile avere due round di fila con modificatore
    } else if ((roundsWithoutMod || 0) >= 2) {
      chance = 0.60; // evita troppi round di fila senza eventi
    }
    if (Math.random() > chance) return null;

    const alive = players.filter(function (p) { return p.alive; });
    const aliveCount = alive.length;
    const hasMultiHeart = alive.some(function (p) { return p.hearts >= 2; });
    const forbiddenLetter = pickForbiddenLetterForCategory(categoryId);
    const catStats = getCategoryModifierStats(categoryId);

    const pool = [
      {
        id: "blackout",
        icon: "🙈",
        title: "PAROLE NASCOSTE",
        desc: "Risposte già usate oscurate: vai a memoria!",
        color: "#5b7aff",
        sound: "default",
        stageClass: "",
        turnsLeft: 0
      },
      {
        id: "heal_hunt",
        icon: "💚",
        title: "RISPOSTA RARA = +1 ♥",
        desc: "Prima risposta da 60+ pt cura +1 vita (o +50 pt)",
        color: "#12f29d",
        sound: "heal",
        stageClass: "",
        turnsLeft: 0,
        healedDone: false
      },
      {
        id: "common_boomerang",
        icon: "⚠️",
        title: "PAROLA BANALE = TOCCA ANCORA A TE",
        desc: "Se dai una risposta Comune (10 pt) devi risponderne un'altra!",
        color: "#ffc425",
        sound: "danger",
        stageClass: "",
        turnsLeft: 0
      },
      {
        id: "hidden_fuse",
        icon: "💣",
        title: "MICCIA NASCOSTA",
        desc: "La bomba non cambia colore né accelera i beep: tensione pura!",
        color: "#94a3b8",
        sound: "danger",
        stageClass: "mod-hidden-fuse",
        turnsLeft: 0
      },
      {
        id: "no_buffer",
        icon: "⏳",
        title: "NIENTE SCUDO 8 SECONDI",
        desc: "Passando la bomba il tempo residuo NON si rialza a 8 secondi!",
        color: "#fb7185",
        sound: "danger",
        stageClass: "mod-no-buffer",
        turnsLeft: 0
      },
      {
        id: "rare_shield",
        icon: "🛡️",
        title: "RISPOSTA RARA = SCUDO",
        desc: "Con una risposta Molto Rara (85+) pari la tua prossima esplosione!",
        color: "#22e6ff",
        sound: "heal",
        stageClass: "",
        turnsLeft: 0
      },
      {
        id: "mistake_penalty",
        icon: "⏰",
        title: "ERRORE = -2s MICCIA",
        desc: "Ogni risposta sbagliata o già usata brucia 2 secondi di miccia!",
        color: "#ff3370",
        sound: "danger",
        stageClass: "mod-danger-rule",
        turnsLeft: 0
      }
    ];

    if (catStats.growingMaxLen >= 6) {
      pool.push({
        id: "growing_len",
        icon: "📏",
        title: "SEMPRE PIÙ LUNGA",
        desc: "Ogni risposta deve essere lunga almeno quanto la precedente!",
        color: "#22e6ff",
        sound: "default",
        stageClass: "mod-tech-rule",
        minLen: 0,
        maxCap: catStats.growingMaxLen,
        lastLen: 0,
        turnsLeft: 0
      });
    }

    if (!room || !room.settings || room.settings.fuse !== "escalating") {
      pool.push({
        id: "escalate_round",
        icon: "🔥",
        title: "TURBO CRESCENTE",
        desc: "Ogni passaggio accelera la miccia di +0.25x fino a 3.0x!",
        color: "#ff6b00",
        sound: "danger",
        stageClass: "mod-turbo",
        step: 0.25,
        maxMult: 3.0,
        turnsLeft: 0
      });
    }

    if (forbiddenLetter) {
      const upper = forbiddenLetter.toUpperCase();
      pool.push({
        id: "forbid_letter",
        icon: "🚫",
        title: "VIETATA LA LETTERA " + upper,
        desc: "Niente risposte che iniziano con «" + upper + "»!",
        color: "#ff3370",
        sound: "danger",
        stageClass: "",
        letter: forbiddenLetter,
        turnsLeft: 0
      });
    }

    if (catStats.minLen7Ok) {
      pool.push({
        id: "min_len_7",
        icon: "📏",
        title: "MINIMO 7 LETTERE",
        desc: "Valgono solo risposte lunghe almeno 7 lettere!",
        color: "#22e6ff",
        sound: "default",
        stageClass: "",
        turnsLeft: 0
      });
    }

    if (catStats.maxLen6Ok) {
      pool.push({
        id: "max_len_6",
        icon: "🤏",
        title: "MASSIMO 6 LETTERE",
        desc: "Valgono solo risposte corte da massimo 6 lettere!",
        color: "#ffc425",
        sound: "default",
        stageClass: "",
        turnsLeft: 0
      });
    }

    if (catStats.requiredChar) {
      const reqUp = catStats.requiredChar.toUpperCase();
      pool.push({
        id: "must_contain_char",
        icon: "🔤",
        title: "DEVE CONTENERE LA «" + reqUp + "»",
        desc: "Ogni risposta deve contenere la lettera «" + reqUp + "»!",
        color: "#df57f7",
        sound: "default",
        stageClass: "",
        requiredChar: catStats.requiredChar,
        turnsLeft: 0
      });
    }

    if (catStats.noCommonOk) {
      pool.push({
        id: "no_common",
        icon: "🎯",
        title: "VIETATE LE RISPOSTE BANALI",
        desc: "Le risposte Comuni (10) e Scontate (15) non valgono: serve 30+!",
        color: "#ff3370",
        sound: "danger",
        stageClass: "",
        turnsLeft: 0
      });
    }

    if (aliveCount >= 3) {
      pool.push({
        id: "random_target",
        icon: "🎲",
        title: "TURNI A CASO",
        desc: "La bomba salta su un giocatore casuale!",
        color: "#22e6ff",
        sound: "default",
        stageClass: "",
        turnsLeft: 0
      });
      pool.push({
        id: "reverse",
        icon: "🔄",
        title: "GIRO AL CONTRARIO",
        desc: "La bomba gira in senso antiorario!",
        color: "#df57f7",
        sound: "default",
        stageClass: "mod-reverse",
        turnsLeft: 0
      });
    }

    if (hasMultiHeart) {
      pool.push({
        id: "critical_bomb",
        icon: "☠️",
        title: "BOMBA -2 VITE",
        desc: "Se esplode toglie 2 ♥ invece di 1!",
        color: "#ff3370",
        sound: "danger",
        stageClass: "mod-critical",
        turnsLeft: 0
      });
    }

    const filtered = pool.filter(function (item) { return item.id !== lastModId; });
    const list = filtered.length > 0 ? filtered : pool;
    return list[Math.floor(Math.random() * list.length)];
  }

  function rollFuseDiceOutcome(m, forcedSign) {
    const lucky = forcedSign === "+"
      ? true
      : (forcedSign === "-" ? false : (Math.random() < 0.5));
    const deltaMs = lucky ? 5000 : -4000;
    if (lucky) {
      m._fuseRemainingMs = (m._fuseRemainingMs || 8000) + deltaMs;
      m._fuseTotalMs = Math.max(m._fuseTotalMs || 14000, m._fuseRemainingMs);
    } else {
      m._fuseRemainingMs = Math.max(2600, (m._fuseRemainingMs || 8000) + deltaMs);
    }
    m.heat = Math.max(0.08, Math.min(0.98, 1 - Math.max(0, m._fuseRemainingMs) / Math.max(6000, m._fuseTotalMs || 14000)));
    return {
      lucky: lucky,
      deltaSec: lucky ? 5 : -4,
      face: lucky ? 6 : 1,
      heat: m.heat,
      color: lucky ? "#12f29d" : "#ff3370",
      sound: lucky ? "heal" : "danger",
      title: lucky ? "DADO DELLA MICCIA: +5s!" : "DADO DELLA MICCIA: -4s!",
      desc: lucky
        ? "Colpo di fortuna! Il dado aggiunge +5 secondi di respiro alla miccia!"
        : "Tiro critico! Il dado taglia -4 secondi dalla miccia all'istante!"
    };
  }

  function maybeRollMidTurnModifier(m, prevIndex, player) {
    const out = {
      midEvent: null,
      skipSteps: 1,
      forceSelf: false,
      doShuffle: false,
      swappedCategory: null,
      fuseDice: null,
      introMs: MOD_MID_INTRO_MS
    };
    if (!m.modifiersEnabled) return out;
    // Massimo 1 modificatore/imprevisto per round e mai sovrapposto a un modificatore attivo
    if (m._hadRoundMod || m.activeModifier) return out;
    if ((m._midEventsInSeq || 0) >= 1) return out;
    if (m.passesInSeq < 3) return out;

    const aliveCount = m.players.filter(function (p) { return p.alive; }).length;
    if (aliveCount < 2) return out;

    const chance = m._hadAnyModPrevSeq ? 0.10 : 0.16;
    if (Math.random() > chance) return out;

    const pool = [
      "turbo", "freeze", "zero_g", "blackout", "boomerang",
      "swap_prompt", "double_answer", "password_input", "hidden_fuse",
      "no_backspace", "mirror_input", "fuse_dice"
    ];
    if (aliveCount >= 3) {
      pool.push("reverse", "hyper_skip", "random_target", "shuffle_seats", "hunt_leader");
    }

    const filtered = pool.filter(function (id) { return id !== m._lastModId; });
    const list = filtered.length > 0 ? filtered : pool;
    const chosen = list[Math.floor(Math.random() * list.length)];

    m._lastMidModPass = m.passesInSeq;
    m._lastModId = chosen;
    m._midEventsInSeq = (m._midEventsInSeq || 0) + 1;
    m._hadAnyModInSeq = true;
    m._roundsWithoutMod = 0;

    if (chosen === "turbo") {
      m.activeModifier = {
        id: "turbo",
        icon: "⚡",
        title: "BOMBA VELOCE 1.55x",
        desc: "La miccia corre molto più veloce!",
        color: "#ff8c24",
        sound: "danger",
        stageClass: "mod-turbo",
        turnsLeft: 3
      };
      m.modSpeedMult = 1.55;
      out.midEvent = {
        id: "turbo",
        icon: "⚡",
        text: "BOMBA VELOCE 1.55x! Per 3 turni!",
        color: "#ff8c24",
        sound: "danger"
      };
    } else if (chosen === "freeze") {
      m.activeModifier = {
        id: "freeze",
        icon: "🧊",
        title: "BOMBA LENTA 0.55x",
        desc: "La miccia rallenta quasi a metà!",
        color: "#67e8f9",
        sound: "freeze",
        stageClass: "mod-freeze",
        turnsLeft: 3
      };
      m.modSpeedMult = 0.55;
      out.midEvent = {
        id: "freeze",
        icon: "🧊",
        text: "BOMBA LENTA 0.55x! Respiro per 3 turni!",
        color: "#67e8f9",
        sound: "freeze"
      };
    } else if (chosen === "zero_g") {
      m.activeModifier = {
        id: "zero_g",
        icon: "🙃",
        title: "ARENA CAPOVOLTA",
        desc: "Schermo a testa in giù a 180°!",
        color: "#df57f7",
        sound: "default",
        stageClass: "mod-zero-g",
        turnsLeft: 3
      };
      out.midEvent = {
        id: "zero_g",
        icon: "🙃",
        text: "ARENA CAPOVOLTA! Schermo a testa in giù!",
        color: "#df57f7",
        sound: "default"
      };
    } else if (chosen === "blackout") {
      m.activeModifier = {
        id: "blackout",
        icon: "🙈",
        title: "PAROLE NASCOSTE",
        desc: "Risposte già usate oscurate!",
        color: "#5b7aff",
        sound: "default",
        stageClass: "",
        turnsLeft: 3
      };
      out.midEvent = {
        id: "blackout",
        icon: "🙈",
        text: "PAROLE NASCOSTE! Tutto oscurato per 3 turni!",
        color: "#5b7aff",
        sound: "default"
      };
    } else if (chosen === "random_target") {
      m.activeModifier = {
        id: "random_target",
        icon: "🎲",
        title: "TURNI A CASO",
        desc: "La bomba salta su un giocatore casuale!",
        color: "#22e6ff",
        sound: "default",
        stageClass: "",
        turnsLeft: 4
      };
      out.midEvent = {
        id: "random_target",
        icon: "🎲",
        text: "TURNI A CASO! Prossimi 4 bersagli casuali!",
        color: "#22e6ff",
        sound: "default"
      };
    } else if (chosen === "reverse") {
      m.direction = -(m.direction || 1);
      m.activeModifier = {
        id: "reverse",
        icon: "🔄",
        title: "GIRO AL CONTRARIO",
        desc: m.direction === -1 ? "La bomba gira in senso antiorario!" : "Senso orario ripristinato!",
        color: "#df57f7",
        sound: "default",
        stageClass: m.direction === -1 ? "mod-reverse" : "",
        turnsLeft: 0
      };
      out.midEvent = {
        id: "reverse",
        icon: "🔄",
        text: "GIRO AL CONTRARIO! La bomba cambia senso!",
        color: "#df57f7",
        sound: "default"
      };
    } else if (chosen === "hyper_skip") {
      const skippedIdx = getNextAliveIndex(prevIndex, m.direction || 1, 1);
      const skippedName = m.players[skippedIdx] ? m.players[skippedIdx].name : "";
      out.skipSteps = 2;
      out.midEvent = {
        id: "hyper_skip",
        icon: "🦘",
        text: "SALTA UN GIOCATORE! Saltato " + skippedName + "!",
        color: "#12f29d",
        sound: "default"
      };
    } else if (chosen === "boomerang") {
      out.forceSelf = true;
      out.midEvent = {
        id: "boomerang",
        icon: "🪃",
        text: "TOCCA ANCORA A " + player.name + "! Rispondi di nuovo!",
        color: "#ffc425",
        sound: "danger"
      };
    } else if (chosen === "swap_prompt") {
      const newCat = pickNextCategory(m.categoryId);
      if (newCat && newCat.id !== m.categoryId) {
        m.categoryId = newCat.id;
        m.prompt = newCat.prompt;
        m.usedCanonicalMap = Object.create(null);
        m.usedWordsList = [];
        out.swappedCategory = { categoryId: newCat.id, prompt: newCat.prompt };
        out.introMs = 2800;
        out.midEvent = {
          id: "swap_prompt",
          icon: "🌀",
          text: "CAMBIO DOMANDA AL VOLO! " + newCat.prompt,
          color: "#22e6ff",
          sound: "danger"
        };
      } else {
        out.forceSelf = true;
        out.midEvent = {
          id: "boomerang",
          icon: "🪃",
          text: "TOCCA ANCORA A " + player.name + "! Rispondi di nuovo!",
          color: "#ffc425",
          sound: "danger"
        };
      }
    } else if (chosen === "double_answer") {
      m.activeModifier = {
        id: "double_answer",
        icon: "⚡",
        title: "2 RISPOSTE PER PASSARE",
        desc: "Servono 2 parole valide di fila per passare la bomba!",
        color: "#ffc425",
        sound: "danger",
        stageClass: "",
        turnsLeft: 3,
        comboLeft: 2
      };
      out.midEvent = {
        id: "double_answer",
        icon: "⚡",
        text: "2 RISPOSTE PER PASSARE! Per i prossimi 3 turni!",
        color: "#ffc425",
        sound: "danger"
      };
    } else if (chosen === "shuffle_seats") {
      out.doShuffle = true;
      out.midEvent = {
        id: "shuffle_seats",
        icon: "🔀",
        text: "TUTTI MESCOLATI! Ordine sul cerchio rimescolato!",
        color: "#12f29d",
        sound: "default"
      };
    } else if (chosen === "hunt_leader") {
      const leaderIdx = findLeaderAliveIndex(m.players);
      const leaderName = m.players[leaderIdx] ? m.players[leaderIdx].name : "il leader";
      m.activeModifier = {
        id: "hunt_leader",
        icon: "👑",
        title: "TUTTI CONTRO IL LEADER",
        desc: "La bomba rimbalza sempre verso " + leaderName + "!",
        color: "#ffc425",
        sound: "danger",
        stageClass: "mod-leader",
        turnsLeft: 4
      };
      out.midEvent = {
        id: "hunt_leader",
        icon: "👑",
        text: "TUTTI CONTRO IL LEADER! Bersaglio su " + leaderName + "!",
        color: "#ffc425",
        sound: "danger"
      };
    } else if (chosen === "password_input") {
      m.activeModifier = {
        id: "password_input",
        icon: "🔒",
        title: "SCRITTURA NASCOSTA (••••)",
        desc: "Mentre scrivi vedi solo pallini: fidati della tastiera!",
        color: "#df57f7",
        sound: "default",
        stageClass: "",
        turnsLeft: 3
      };
      out.midEvent = {
        id: "password_input",
        icon: "🔒",
        text: "SCRITTURA NASCOSTA! Input oscurato per 3 turni!",
        color: "#df57f7",
        sound: "default"
      };
    } else if (chosen === "hidden_fuse") {
      m.activeModifier = {
        id: "hidden_fuse",
        icon: "💣",
        title: "MICCIA NASCOSTA",
        desc: "La bomba non cambia colore né accelera i beep!",
        color: "#94a3b8",
        sound: "danger",
        stageClass: "mod-hidden-fuse",
        turnsLeft: 3
      };
      out.midEvent = {
        id: "hidden_fuse",
        icon: "💣",
        text: "MICCIA NASCOSTA! Nessun segnale per 3 turni!",
        color: "#94a3b8",
        sound: "danger"
      };
    } else if (chosen === "no_backspace") {
      m.activeModifier = {
        id: "no_backspace",
        icon: "🚫",
        title: "VIETATO CANCELLARE",
        desc: "Tasto Backspace bloccato! Svuota tutto o invia così!",
        color: "#ff5e9c",
        sound: "danger",
        stageClass: "mod-danger-rule",
        turnsLeft: 3
      };
      out.midEvent = {
        id: "no_backspace",
        icon: "🚫",
        text: "VIETATO CANCELLARE! Backspace bloccato per 3 turni!",
        color: "#ff5e9c",
        sound: "danger"
      };
    } else if (chosen === "mirror_input") {
      m.activeModifier = {
        id: "mirror_input",
        icon: "🔮",
        title: "SCRITTURA SPECCHIATA",
        desc: "La casella di testo è allo specchio: scrivi normale e fidati!",
        color: "#38bdf8",
        sound: "default",
        stageClass: "mod-mirror",
        turnsLeft: 3
      };
      out.midEvent = {
        id: "mirror_input",
        icon: "🔮",
        text: "SCRITTURA SPECCHIATA! Input allo specchio per 3 turni!",
        color: "#38bdf8",
        sound: "default"
      };
    } else if (chosen === "fuse_dice") {
      const diceRes = rollFuseDiceOutcome(m);
      out.fuseDice = diceRes;
      out.introMs = 2300;
      out.midEvent = {
        id: "fuse_dice",
        icon: "🎲",
        text: diceRes.title + " " + diceRes.desc,
        color: diceRes.color,
        sound: diceRes.sound,
        fuseDice: diceRes
      };
    }

    return out;
  }

  // ==================== GAMEPLAY HOST ====================
  function pickNextCategory(excludeId) {
    const pack = (room && room.settings && room.settings.pack) || "all";
    const qDiff = (room && room.settings && room.settings.qDiff) || "all";
    const pool = window.AstroDB.getCategoriesForPack(pack, qDiff);
    if (!pool || !pool.length) return null;
    if (room && !Array.isArray(room.usedCategoryIds)) {
      room.usedCategoryIds = persistentSeenCats.slice();
    }
    return drawFromPersistentDeck({
      pool: pool,
      deckKey: pack + "|" + qDiff + "|" + pool.length,
      deckRef: activeCategoryDeck,
      seenArr: persistentSeenCats,
      roomUsedArr: room ? room.usedCategoryIds : null,
      excludeId: excludeId || null,
      lastId: lastPickedCatId,
      cooldownMax: 12,
      storageKey: SEEN_CATS_KEY,
      maxLen: SEEN_CATS_MAX,
      recordFn: recordSeenCategoryId
    });
  }

  function pickNextMegaQuestion(pack, qDiff) {
    if (!window.AstroMega || !Array.isArray(window.AstroMega.QUESTIONS)) return null;
    const p = pack || "all";
    const d = qDiff || "all";
    let pool = window.AstroMega.QUESTIONS.slice();
    if (d !== "all") {
      const byDiff = pool.filter(function (q) { return q.difficulty === d; });
      if (byDiff.length >= 4) pool = byDiff;
    }
    if (p !== "all") {
      const byPack = pool.filter(function (q) { return q.pack === p; });
      if (byPack.length >= 4) pool = byPack;
    }
    if (!pool.length) return null;
    if (room && !Array.isArray(room.usedMegaIds)) {
      room.usedMegaIds = persistentSeenMega.slice();
    }
    return drawFromPersistentDeck({
      pool: pool,
      deckKey: p + "|" + d + "|" + pool.length,
      deckRef: activeMegaDeck,
      seenArr: persistentSeenMega,
      roomUsedArr: room ? room.usedMegaIds : null,
      excludeId: null,
      lastId: lastPickedMegaId,
      cooldownMax: 10,
      storageKey: SEEN_MEGA_KEY,
      maxLen: SEEN_MEGA_MAX,
      recordFn: recordSeenMegaId
    });
  }

  function rollHiddenFuseMs() {
    const preset = FUSE_PRESETS[room.settings.fuse] || FUSE_PRESETS.classic;
    return Math.round(preset.minMs + Math.random() * (preset.maxMs - preset.minMs));
  }

  function ensureCupReadyForMatch() {
    const totalStages = Number(room.settings.cupStages) || 1;
    const gm = room.settings.gameMode || "ffa";
    if (totalStages <= 1) {
      room.cup = null;
      return;
    }
    if (!room.cup || room.cup.finished || room.cup.totalStages !== totalStages || room.cup.gameMode !== gm) {
      room.cup = {
        active: true,
        totalStages: totalStages,
        currentStage: 1,
        finished: false,
        gameMode: gm,
        scores: Object.create(null),
        teamWins: { cyan: 0, red: 0 },
        raidWins: 0,
        history: []
      };
    }
    room.players.forEach(function (p) {
      if (!room.cup.scores[p.id]) {
        room.cup.scores[p.id] = {
          id: p.id,
          name: p.name,
          avatar: p.avatar,
          team: p.team || "cyan",
          wins: 0,
          points: 0,
          bossDamage: 0
        };
      } else {
        room.cup.scores[p.id].name = p.name;
        room.cup.scores[p.id].avatar = p.avatar;
        room.cup.scores[p.id].team = p.team || "cyan";
      }
    });
  }

  function hostStartMatch() {
    if (!room || !room.isHost) return;
    if (room.players.length < 2) {
      showToast("Servono almeno 2 giocatori.");
      return;
    }
    if (matchmakingTimer) { clearInterval(matchmakingTimer); matchmakingTimer = null; }
    clearCupAutoTimer();

    const gameMode = room.settings.gameMode || "ffa";
    ensureCupReadyForMatch();

    // In modalità Squadre garantisce almeno 1 giocatore per squadra
    if (gameMode === "teams") {
      let cCnt = 0, rCnt = 0;
      room.players.forEach(function (p) {
        if (!p.team) p.team = pickBalancedTeam(room.players);
        if (p.team === "red") rCnt++;
        else cCnt++;
      });
      if (cCnt === 0 || rCnt === 0) {
        room.players.forEach(function (p, idx) {
          p.team = idx % 2 === 0 ? "cyan" : "red";
        });
        showToast("Squadre bilanciate automaticamente!");
      }
    }

    room.state = "PLAYING";
    announceRoomOnDirectory(false);

    const cat = pickNextCategory();
    const startIdx = Math.floor(Math.random() * room.players.length);
    const fuseMs = rollHiddenFuseMs(1);
    const initSpeed = computeEscalationSpeed(room.settings.fuse, 1, 0);
    const livesSetting = Number(room.settings.lives) || 2;

    // In modalità Squadre alterna i turni Ciano <-> Rossa (C1, R1, C2, R2...) così la bomba attraversa sempre il campo!
    let orderedSource = room.players.slice();
    if (gameMode === "teams") {
      const cList = orderedSource.filter(function (p) { return p.team !== "red"; });
      const rList = orderedSource.filter(function (p) { return p.team === "red"; });
      orderedSource = [];
      const maxLen = Math.max(cList.length, rList.length);
      for (let k = 0; k < maxLen; k++) {
        if (cList[k]) orderedSource.push(cList[k]);
        if (rList[k]) orderedSource.push(rList[k]);
      }
    }

    const matchPlayers = orderedSource.map(function (p) {
      return {
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        trail: p.trail || "classic",
        frame: p.frame || "classic",
        title: p.title || "",
        powerId: null,
        powerUsed: false,
        team: p.team === "red" ? "red" : "cyan",
        bossDamage: 0,
        elo: p.elo || 1000,
        isBot: !!p.isBot,
        skill: p.skill || room.settings.botSkill,
        hearts: livesSetting,
        maxHearts: livesSetting,
        shield: false,
        alive: true,
        answersCount: 0,
        points: 0,
        shardsEarned: 0,
        eliminatedOrder: 0
      };
    });

    let teamHearts = null;
    let teamMaxHearts = 0;
    if (gameMode === "teams") {
      const cyanCnt = matchPlayers.filter(function (p) { return p.team === "cyan"; }).length;
      const redCnt = matchPlayers.filter(function (p) { return p.team === "red"; }).length;
      teamMaxHearts = Math.max(livesSetting, Math.min(10, livesSetting * Math.max(cyanCnt, redCnt)));
      teamHearts = { cyan: teamMaxHearts, red: teamMaxHearts };
    }

    let bossMaxHp = 0;
    let bossHp = 0;
    if (gameMode === "raid") {
      const diffScale = room.settings.qDiff === "easy" ? 0.85 : (room.settings.qDiff === "hard" ? 1.15 : 1.0);
      bossMaxHp = Math.round((340 + matchPlayers.length * 130) * diffScale);
      bossHp = bossMaxHp;
    }

    const modifiersOn = room.settings.modifiers !== false;
    const powersOn = room.settings.powers !== false;
    const initMod = rollRoundModifier(matchPlayers, cat.id, null, modifiersOn, 1, 0, false);
    const initDir = (initMod && initMod.id === "reverse") ? -1 : 1;
    const initPhase = initMod ? "MOD_INTRO" : "TURN";

    room.match = {
      sequenceNum: 1,
      phase: initPhase,
      introMs: initMod ? MOD_ROUND_INTRO_MS : 0,
      gameMode: gameMode,
      teamHearts: teamHearts,
      teamMaxHearts: teamMaxHearts,
      _teamHealDone: { cyan: false, red: false },
      bossHp: bossHp,
      bossMaxHp: bossMaxHp,
      bossPhase: 1,
      cupStage: room.cup ? room.cup.currentStage : 0,
      cupTotal: room.cup ? room.cup.totalStages : 1,
      categoryId: cat.id,
      prompt: cat.prompt,
      players: matchPlayers,
      holderIndex: startIdx,
      holderId: matchPlayers[startIdx].id,
      liveTypingText: "",
      usedCanonicalMap: Object.create(null),
      usedWordsList: [],
      feedEntries: [],
      rarestInMatch: null,
      rareAnswersLog: [],
      eliminationCounter: 0,
      passesInSeq: 0,
      speedMult: initSpeed,
      modSpeedMult: 1.0,
      direction: initDir,
      modifiersEnabled: modifiersOn,
      powersEnabled: powersOn,
      renderMode: room.settings.renderMode === "3d" ? "3d" : "2d",
      activeModifier: initMod,
      ghostOffer: null,
      _ghostOfferLastSeq: 0,
      _botPowerCheckedKey: "",
      _lastModId: initMod ? initMod.id : null,
      _lastMidModPass: 0,
      _hadRoundMod: !!initMod,
      _hadAnyModInSeq: !!initMod,
      _hadAnyModPrevSeq: false,
      _roundsWithoutMod: initMod ? 0 : 1,
      _midEventsInSeq: 0,
      _megaQuestionDone: false,
      isMegaRound: false,
      megaQuestionId: null,
      megaRemainingSec: 0,
      isEscalating: room.settings.fuse === "escalating",
      _fuseTotalMs: fuseMs,
      _fuseRemainingMs: fuseMs,
      heat: 0.08,
      lastSenderId: null,
      radarJamTargetId: null,
      stasisUntilMs: 0,
      stasisUntilLocal: 0,
      recycleActiveForId: null
    };

    // Assegna subito 1 potere casuale a ogni giocatore per il Round 1 (se Poteri attivi)
    hostRollRoundPowers(room.match);

    broadcastRoomPacket({ type: "MATCH_START", match: buildPublicMatchSnapshot() });
    enterArenaScreen();
    startHostGameLoop();
    if (initPhase === "MOD_INTRO") {
      hostScheduleModIntroResume(MOD_ROUND_INTRO_MS);
    } else {
      scheduleBotIfNeeded();
    }
  }

  function hostScheduleModIntroResume(durationMs) {
    if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }
    modIntroTimer = setTimeout(function () {
      modIntroTimer = null;
      if (!room || !room.isHost || room.state !== "PLAYING" || !room.match) return;
      if (room.match.phase !== "MOD_INTRO") return;
      const m = room.match;

      if (m.isMegaRound) {
        const megaStartPkt = {
          type: "MEGA_START",
          sequenceNum: m.sequenceNum,
          durationMs: MEGA_DURATION_MS
        };
        applyMegaStartEvent(megaStartPkt);
        broadcastRoomPacket(megaStartPkt);
        scheduleMegaBots();
        return;
      }

      const payload = {
        type: "TURN_RESUME",
        sequenceNum: m.sequenceNum,
        holderIndex: m.holderIndex,
        holderId: m.holderId
      };
      applyTurnResumeEvent(payload);
      broadcastRoomPacket(payload);
      scheduleBotIfNeeded();
    }, durationMs || MOD_ROUND_INTRO_MS);
  }

  function scheduleMegaBots() {
    cancelMegaBots();
    if (!room || !room.isHost || !room.match) return;
    const m = room.match;
    if (m.phase !== "MEGA_RACE" || !m.megaQuestionId || !window.AstroMega) return;
    const q = window.AstroMega.getMegaQuestionById(m.megaQuestionId);
    if (!q) return;

    m.players.forEach(function (p) {
      if (!p.isBot || !p.alive) return;
      const sk = p.skill || room.settings.botSkill || "normal";
      // Domande molto difficili: i bot raramente le sanno e impiegano tempo realistico
      const knowChance = sk === "hard" ? 0.34 : (sk === "easy" ? 0.10 : 0.20);
      if (Math.random() > knowChance) return;

      const minDelay = sk === "hard" ? 3200 : (sk === "easy" ? 4800 : 4000);
      const maxDelay = sk === "hard" ? 5800 : (sk === "easy" ? 6600 : 6300);
      const delayMs = Math.round(minDelay + Math.random() * (maxDelay - minDelay));

      const t = setTimeout(function () {
        if (!room || !room.isHost || room.state !== "PLAYING" || !room.match) return;
        if (room.match.phase !== "MEGA_RACE" || room.match.megaQuestionId !== q.id) return;
        hostProcessMegaAnswer(p.id, q.display);
      }, delayMs);
      megaBotTimers.push(t);
    });
  }

  function hostProcessMegaAnswer(playerId, rawText) {
    if (!room || !room.isHost || !room.match || !window.AstroMega) return;
    const m = room.match;
    if (m.phase !== "MEGA_RACE" || !m.megaQuestionId) return;

    const player = m.players.find(function (p) { return p.id === playerId; });
    if (!player || !player.alive) return;

    const check = window.AstroMega.validateMegaAnswer(m.megaQuestionId, rawText);
    if (!check.ok) {
      triggerPlayerRejectReaction(playerId, "not_found");
      if (playerId === window.AstroNet.peerId) {
        showLocalAnswerRejected(check.message, "not_found");
      }
      if (!player.isBot) {
        broadcastRoomPacket({
          type: "ANSWER_REJECTED",
          targetId: playerId,
          reason: "not_found",
          message: check.message
        });
      }
      return;
    }

    // MEGA DOMANDA RISOLTA: chi indovina si salva, TUTTI GLI ALTRI vivi perdono -1 ♥!
    cancelMegaBots();
    m.phase = "MEGA_SOLVED";

    const bonusPts = 150;
    player.answersCount++;
    player.points += bonusPts;
    player.shardsEarned += 30;

    const victims = [];
    let raidBossDmg = 0;
    let raidBossDefeated = false;
    let teamDamaged = null;
    let teamWinning = null;

    if (m.gameMode === "raid") {
      // In Raid Boss Co-op, risolvere la Mega Domanda infligge un MEGA CRITICO al Boss (-220 HP)!
      raidBossDmg = 220;
      m.bossHp = Math.max(0, m.bossHp - raidBossDmg);
      player.bossDamage = (player.bossDamage || 0) + raidBossDmg;
      const ratio = m.bossMaxHp > 0 ? (m.bossHp / m.bossMaxHp) : 0;
      m.bossPhase = ratio <= 0.30 ? 3 : (ratio <= 0.60 ? 2 : 1);
      raidBossDefeated = m.bossHp <= 0;
    } else if (m.gameMode === "teams" && m.teamHearts) {
      // In Squadre, colpisce la squadra avversaria (-1 ♥ di squadra)
      const oppTeam = player.team === "red" ? "cyan" : "red";
      teamDamaged = oppTeam;
      m.teamHearts[oppTeam] = Math.max(0, m.teamHearts[oppTeam] - 1);
      if (m.teamHearts[oppTeam] <= 0) {
        teamWinning = player.team;
        m.players.forEach(function (p, idx) {
          if (p.team === oppTeam && p.alive) {
            p.alive = false;
            p.hearts = 0;
            m.eliminationCounter++;
            p.eliminatedOrder = m.eliminationCounter;
            victims.push({ id: p.id, index: idx, name: p.name, remainingHearts: 0, shieldBlocked: false, eliminated: true });
          }
        });
      }
    } else {
      m.players.forEach(function (p, idx) {
        if (!p.alive || p.id === player.id) return;
        let shieldBlocked = false;
        let eliminated = false;
        if (p.shield) {
          p.shield = false;
          shieldBlocked = true;
        } else {
          p.hearts = Math.max(0, p.hearts - 1);
          if (p.hearts <= 0) {
            p.alive = false;
            m.eliminationCounter++;
            p.eliminatedOrder = m.eliminationCounter;
            eliminated = true;
          }
        }
        victims.push({
          id: p.id,
          index: idx,
          name: p.name,
          remainingHearts: p.hearts,
          shieldBlocked: shieldBlocked,
          eliminated: eliminated
        });
      });
    }

    const megaRecord = {
      word: check.display,
      playerName: player.name,
      playerId: player.id,
      tier: 120,
      points: bonusPts,
      tierLabel: "🌟 MEGA DOMANDA!",
      cssClass: "t-mega",
      prompt: m.prompt
    };
    if (!m.rareAnswersLog) m.rareAnswersLog = [];
    m.rareAnswersLog.push(megaRecord);
    m.rarestInMatch = megaRecord;

    const solvedPkt = {
      type: "MEGA_SOLVED",
      winnerId: player.id,
      winnerName: player.name,
      answer: check.display,
      points: bonusPts,
      prompt: m.prompt,
      victims: victims,
      raidBossDmg: raidBossDmg,
      bossHp: m.bossHp,
      bossMaxHp: m.bossMaxHp,
      bossPhase: m.bossPhase,
      teamHearts: m.teamHearts ? Object.assign({}, m.teamHearts) : null,
      teamDamaged: teamDamaged,
      playerStats: {
        answersCount: player.answersCount,
        points: player.points
      }
    };

    applyMegaSolvedEvent(solvedPkt);
    broadcastRoomPacket(solvedPkt);

    const survivors = m.players.filter(function (p) { return p.alive; });
    if (nextSeqTimer) clearTimeout(nextSeqTimer);
    nextSeqTimer = setTimeout(function () {
      nextSeqTimer = null;
      if (!room || !room.isHost || room.state !== "PLAYING") return;
      if (m.gameMode === "raid") {
        if (raidBossDefeated) {
          hostFinishMatch(player, false, { raidVictory: true });
        } else {
          hostStartNextSequence();
        }
      } else if (m.gameMode === "teams") {
        if (teamWinning) {
          hostFinishMatch(player, false, { winningTeam: teamWinning });
        } else {
          hostStartNextSequence();
        }
      } else if (survivors.length <= 1) {
        hostFinishMatch(survivors[0] || player, false);
      } else {
        hostStartNextSequence();
      }
    }, 2600);
  }

  function hostMegaTimeout() {
    if (!room || !room.isHost || !room.match || !window.AstroMega) return;
    const m = room.match;
    if (m.phase !== "MEGA_RACE") return;

    cancelMegaBots();
    m.phase = "MEGA_TIMEOUT";
    const q = window.AstroMega.getMegaQuestionById(m.megaQuestionId);
    const ans = q ? q.display : "—";

    let bossHeal = 0;
    if (m.gameMode === "raid" && m.bossHp > 0) {
      bossHeal = 50;
      m.bossHp = Math.min(m.bossMaxHp, m.bossHp + bossHeal);
    }

    const timeoutPkt = {
      type: "MEGA_TIMEOUT",
      answer: ans,
      bossHeal: bossHeal,
      bossHp: m.bossHp
    };
    applyMegaTimeoutEvent(timeoutPkt);
    broadcastRoomPacket(timeoutPkt);

    if (nextSeqTimer) clearTimeout(nextSeqTimer);
    nextSeqTimer = setTimeout(function () {
      nextSeqTimer = null;
      if (!room || !room.isHost || room.state !== "PLAYING") return;
      hostStartNextSequence();
    }, 2600);
  }

  function buildPublicMatchSnapshot() {
    const m = room.match;
    return {
      sequenceNum: m.sequenceNum,
      phase: m.phase,
      introMs: m.introMs || 0,
      gameMode: m.gameMode || "ffa",
      teamHearts: m.teamHearts ? Object.assign({}, m.teamHearts) : null,
      teamMaxHearts: m.teamMaxHearts || 0,
      bossHp: m.bossHp || 0,
      bossMaxHp: m.bossMaxHp || 0,
      bossPhase: m.bossPhase || 1,
      cupStage: m.cupStage || 0,
      cupTotal: m.cupTotal || 1,
      categoryId: m.categoryId,
      prompt: m.prompt,
      players: m.players,
      holderIndex: m.holderIndex,
      holderId: m.holderId,
      liveTypingText: m.liveTypingText,
      usedCanonicalMap: m.usedCanonicalMap,
      usedWordsList: m.usedWordsList,
      feedEntries: m.feedEntries,
      rarestInMatch: m.rarestInMatch,
      speedMult: m.speedMult || 1.0,
      modSpeedMult: m.modSpeedMult || 1.0,
      direction: m.direction || 1,
      modifiersEnabled: !!m.modifiersEnabled,
      powersEnabled: m.powersEnabled !== false,
      renderMode: m.renderMode || (room.settings && room.settings.renderMode === "3d" ? "3d" : "2d"),
      activeModifier: m.activeModifier ? Object.assign({}, m.activeModifier) : null,
      ghostOffer: m.ghostOffer ? JSON.parse(JSON.stringify(m.ghostOffer)) : null,
      isEscalating: !!m.isEscalating,
      heat: m.heat,
      lastSenderId: m.lastSenderId || null,
      radarJamTargetId: m.radarJamTargetId || null,
      stasisUntilLocal: m.stasisUntilLocal || 0,
      recycleActiveForId: m.recycleActiveForId || null
    };
  }

  function startHostGameLoop() {
    if (hostTickInterval) clearInterval(hostTickInterval);
    let lastMs = Date.now();
    let netSyncAccum = 0;

    hostTickInterval = setInterval(function () {
      if (!room || !room.isHost || room.state !== "PLAYING" || !room.match) {
        clearInterval(hostTickInterval);
        hostTickInterval = null;
        return;
      }

      const now = Date.now();
      const dt = now - lastMs;
      lastMs = now;
      const m = room.match;

      if (m.phase === "MEGA_RACE") {
        m._fuseRemainingMs -= dt;
        const rawMegaRatio = 1 - Math.max(0, m._fuseRemainingMs) / MEGA_DURATION_MS;
        m.heat = Math.max(0.08, Math.min(0.98, rawMegaRatio));
        m.megaRemainingSec = Math.max(0, Math.ceil(m._fuseRemainingMs / 1000));

        netSyncAccum += dt;
        if (netSyncAccum >= 200) {
          netSyncAccum = 0;
          broadcastRoomPacket({
            type: "MATCH_TICK",
            heat: m.heat,
            holderId: m.holderId,
            megaRemainingSec: m.megaRemainingSec
          });
        }

        if (m._fuseRemainingMs <= 0) {
          hostMegaTimeout();
        }
        return;
      }

      if (m.phase !== "TURN") return;

      const spd = m.speedMult || 1.0;
      const modSpd = m.modSpeedMult || 1.0;
      const bossSpd = m.gameMode === "raid" ? (m.bossPhase >= 3 ? 1.28 : (m.bossPhase === 2 ? 1.14 : 1.0)) : 1.0;
      const stasisRem = Math.max(0, (m.stasisUntilMs || 0) - now);
      if (stasisRem > 0) {
        m.stasisUntilLocal = m.stasisUntilMs;
      } else {
        if (m.stasisUntilMs) {
          m.stasisUntilMs = 0;
          m.stasisUntilLocal = 0;
        }
        m._fuseRemainingMs -= dt * spd * modSpd * bossSpd;
        const rawRatio = 1 - Math.max(0, m._fuseRemainingMs) / Math.max(6000, m._fuseTotalMs);
        m.heat = Math.max(0.08, Math.min(0.98, rawRatio));
      }

      netSyncAccum += dt;
      if (netSyncAccum >= 220) {
        netSyncAccum = 0;
        broadcastRoomPacket({
          type: "MATCH_TICK",
          heat: m.heat,
          holderId: m.holderId,
          speedMult: spd,
          modSpeedMult: modSpd,
          direction: m.direction || 1,
          stasisMs: stasisRem
        });
      }

      if (m._fuseRemainingMs <= 0) {
        hostTriggerSupernovaExplosion();
        return;
      }

      // I Bot usano tatticamente il proprio Potere quando la miccia scotta (o fuori turno per Disturbo Radar)
      if (m.powersEnabled) {
        const holder = m.players[m.holderIndex];
        const turnKey = m.sequenceNum + ":" + m.passesInSeq;
        if (m.heat >= 0.72 && holder && holder.isBot && holder.alive && !holder.powerUsed && m._botPowerCheckedKey !== turnKey) {
          m._botPowerCheckedKey = turnKey;
          const pid = holder.powerId;
          const aliveCntBot = m.players.filter(function (pl) { return pl.alive; }).length;
          const canBotUse =
            (pid === "shield_burst" && !holder.shield) ||
            pid === "time_boost" ||
            pid === "skip_turn" ||
            pid === "flip_dir" ||
            pid === "bounce_back" ||
            (pid === "glacial_stasis" && stasisRem <= 0) ||
            pid === "reroll_question" ||
            (pid === "orbital_chaos" && aliveCntBot >= 3);
          if (canBotUse && Math.random() < 0.45) {
            hostProcessPowerUse(holder.id);
          }
        } else if (m.heat >= 0.35 && m.heat <= 0.78 && holder && holder.alive && m.radarJamTargetId !== holder.id && m._botOffTurnPowerKey !== turnKey) {
          m._botOffTurnPowerKey = turnKey;
          const jammerBot = m.players.find(function (pl) {
            if (!pl.isBot || !pl.alive || pl.powerUsed || pl.id === holder.id) return false;
            if (pl.powerId !== "radar_jam") return false;
            if (m.gameMode === "raid") return false;
            if (m.gameMode === "teams" && pl.team === holder.team) return false;
            return true;
          });
          if (jammerBot && Math.random() < 0.34) {
            hostProcessPowerUse(jammerBot.id);
          }
        }
      }
    }, 80);
  }

  // ==================== POTERI CASUALI PER ROUND & SCELTA MODIFICATORE FANTASMA (v38) ====================
  function hostRollRoundPowers(m) {
    const map = Object.create(null);
    if (!m || !Array.isArray(m.players)) return map;
    if (!m.powersEnabled || !window.AstroExtras) {
      m.players.forEach(function (p) {
        p.powerId = null;
        p.powerUsed = true;
      });
      return map;
    }
    const aliveCountForRoll = m.players.filter(function (pl) { return pl.alive; }).length;
    m.players.forEach(function (p) {
      if (!p.alive) {
        p.powerId = null;
        p.powerUsed = true;
        return;
      }
      const nextId = window.AstroExtras.pickRandomPowerId(p.powerId, {
        gameMode: m.gameMode || "ffa",
        aliveCount: aliveCountForRoll
      });
      p.powerId = nextId;
      p.powerUsed = false; // 1 solo utilizzo valido in questo round; se non usato viene sostituito al prossimo!
      map[p.id] = nextId;
    });
    return map;
  }

  function applyRoundPowersMap(m, roundPowers) {
    if (!m || !Array.isArray(m.players)) return;
    if (!m.powersEnabled || !roundPowers) {
      m.players.forEach(function (p) {
        if (!m.powersEnabled || !p.alive) {
          p.powerId = null;
          p.powerUsed = true;
        }
      });
      return;
    }
    m.players.forEach(function (p) {
      if (p.alive && roundPowers[p.id]) {
        p.powerId = roundPowers[p.id];
        p.powerUsed = false;
      } else if (!p.alive) {
        p.powerId = null;
        p.powerUsed = true;
      }
    });
  }

  function buildGhostModifierById(modId) {
    const map = {
      blackout: {
        id: "blackout", icon: "🙈", title: "PAROLE NASCOSTE",
        desc: "Risposte già usate oscurate: vai a memoria!",
        color: "#5b7aff", sound: "default", stageClass: "", turnsLeft: 0
      },
      heal_hunt: {
        id: "heal_hunt", icon: "💚", title: "RISPOSTA RARA = +1 ♥",
        desc: "Prima risposta da 60+ pt cura +1 vita (o +50 pt)",
        color: "#12f29d", sound: "heal", stageClass: "", turnsLeft: 0, healedDone: false
      },
      common_boomerang: {
        id: "common_boomerang", icon: "⚠️", title: "PAROLA BANALE = TOCCA ANCORA A TE",
        desc: "Se dai una risposta Comune (10 pt) devi risponderne un'altra!",
        color: "#ffc425", sound: "danger", stageClass: "", turnsLeft: 0
      },
      hidden_fuse: {
        id: "hidden_fuse", icon: "💣", title: "MICCIA NASCOSTA",
        desc: "La bomba non cambia colore né accelera i beep: tensione pura!",
        color: "#94a3b8", sound: "danger", stageClass: "mod-hidden-fuse", turnsLeft: 0
      },
      no_buffer: {
        id: "no_buffer", icon: "⏳", title: "NIENTE SCUDO 8 SECONDI",
        desc: "Passando la bomba il tempo residuo NON si rialza a 8 secondi!",
        color: "#fb7185", sound: "danger", stageClass: "mod-no-buffer", turnsLeft: 0
      },
      rare_shield: {
        id: "rare_shield", icon: "🛡️", title: "RISPOSTA RARA = SCUDO",
        desc: "Con una risposta Molto Rara (85+) pari la tua prossima esplosione!",
        color: "#22e6ff", sound: "heal", stageClass: "", turnsLeft: 0
      },
      turbo: {
        id: "turbo", icon: "⚡", title: "BOMBA VELOCE 1.55x",
        desc: "La miccia corre molto più veloce!",
        color: "#ff8c24", sound: "danger", stageClass: "mod-turbo", turnsLeft: 0
      },
      zero_g: {
        id: "zero_g", icon: "🙃", title: "ARENA CAPOVOLTA",
        desc: "Schermo a testa in giù a 180°!",
        color: "#df57f7", sound: "default", stageClass: "mod-zero-g", turnsLeft: 0
      },
      password_input: {
        id: "password_input", icon: "🔒", title: "SCRITTURA NASCOSTA (••••)",
        desc: "Mentre scrivi vedi solo pallini: fidati della tastiera!",
        color: "#df57f7", sound: "default", stageClass: "", turnsLeft: 0
      },
      reverse: {
        id: "reverse", icon: "🔄", title: "GIRO AL CONTRARIO",
        desc: "La bomba gira in senso antiorario!",
        color: "#df57f7", sound: "default", stageClass: "mod-reverse", turnsLeft: 0
      },
      random_target: {
        id: "random_target", icon: "🎲", title: "TURNI A CASO",
        desc: "La bomba salta su un giocatore casuale!",
        color: "#22e6ff", sound: "default", stageClass: "", turnsLeft: 0
      },
      critical_bomb: {
        id: "critical_bomb", icon: "☠️", title: "BOMBA -2 VITE",
        desc: "Se esplode toglie 2 ♥ invece di 1!",
        color: "#ff3370", sound: "danger", stageClass: "mod-critical", turnsLeft: 0
      },
      mistake_penalty: {
        id: "mistake_penalty", icon: "⏰", title: "ERRORE = -2s MICCIA",
        desc: "Ogni risposta sbagliata o già usata brucia 2 secondi di miccia!",
        color: "#ff3370", sound: "danger", stageClass: "mod-danger-rule", turnsLeft: 0
      },
      growing_len: {
        id: "growing_len", icon: "📏", title: "SEMPRE PIÙ LUNGA",
        desc: "Ogni risposta deve essere lunga almeno quanto la precedente!",
        color: "#22e6ff", sound: "default", stageClass: "mod-tech-rule",
        minLen: 0, maxCap: 9, lastLen: 0, turnsLeft: 0
      },
      escalate_round: {
        id: "escalate_round", icon: "🔥", title: "TURBO CRESCENTE",
        desc: "Ogni passaggio accelera la miccia di +0.25x fino a 3.0x!",
        color: "#ff6b00", sound: "danger", stageClass: "mod-turbo",
        step: 0.25, maxMult: 3.0, turnsLeft: 0
      },
      no_backspace: {
        id: "no_backspace", icon: "🚫", title: "VIETATO CANCELLARE",
        desc: "Tasto Backspace bloccato! Svuota tutto o invia così!",
        color: "#ff5e9c", sound: "danger", stageClass: "mod-danger-rule", turnsLeft: 0
      },
      mirror_input: {
        id: "mirror_input", icon: "🔮", title: "SCRITTURA SPECCHIATA",
        desc: "La casella di testo è allo specchio: scrivi normale e fidati!",
        color: "#38bdf8", sound: "default", stageClass: "mod-mirror", turnsLeft: 0
      }
    };
    return map[modId] ? Object.assign({}, map[modId]) : null;
  }

  function buildMaskedHintForCategory(categoryId, usedMap, valOpts) {
    const cat = window.AstroDB && window.AstroDB.getCategoryById(categoryId);
    if (!cat || !Array.isArray(cat.entries)) return null;
    const good = [];
    const fallback = [];
    for (let i = 0; i < cat.entries.length; i++) {
      const e = cat.entries[i];
      if (!e || !e.canonical || usedMap[e.canonicalKey]) continue;
      if (window.AstroValidator) {
        const chk = window.AstroValidator.validateAnswer(categoryId, e.canonical, usedMap, valOpts);
        if (!chk.ok) continue;
      }
      if (e.tier >= 15 && e.tier <= 60) good.push(e.canonical);
      else fallback.push(e.canonical);
    }
    const pool = good.length > 0 ? good : fallback;
    if (!pool.length) return null;
    const raw = pool[Math.floor(Math.random() * pool.length)];
    const cleanLen = raw.replace(/[^a-zA-Z0-9àèéìòùÀÈÉÌÒÙ]/g, "").length;
    const words = raw.split(/\s+/);
    const masked = words.map(function (w) {
      if (w.length <= 2) return w[0].toUpperCase() + (w.length === 2 ? "_" : "");
      return w[0].toUpperCase() + " " + "_ ".repeat(Math.min(7, w.length - 2)) + w[w.length - 1].toUpperCase();
    }).join("  ·  ");
    return masked + " (" + cleanLen + " lett.)";
  }

  function hostProcessPowerUse(playerId) {
    if (!room || !room.isHost || !room.match || !window.AstroExtras) return;
    const m = room.match;
    if (!m.powersEnabled || m.phase !== "TURN" || m.isMegaRound) return;

    const pIdx = m.players.findIndex(function (p) { return p.id === playerId; });
    if (pIdx === -1) return;
    const player = m.players[pIdx];
    if (!player.alive || player.powerUsed) return;

    const pw = window.AstroExtras.getPowerById(player.powerId);
    if (!pw) return;

    const isHolder = m.holderId === playerId;
    if (pw.turnOnly && !isHolder) {
      if (playerId === window.AstroNet.peerId) showToast("Usabile solo nel tuo turno!");
      return;
    }
    if (pw.offTurnOnly && isHolder) {
      if (playerId === window.AstroNet.peerId) showToast("Usabile solo quando la bomba è di un altro pilota!");
      return;
    }
    if (pw.notInRaid && m.gameMode === "raid") return;
    const aliveCount = m.players.filter(function (p) { return p.alive; }).length;
    if (pw.minAlive && aliveCount < pw.minAlive) {
      if (playerId === window.AstroNet.peerId) showToast("Servono almeno " + pw.minAlive + " piloti in vita!");
      return;
    }

    if (pw.id === "shield_burst") {
      if (player.shield) {
        if (playerId === window.AstroNet.peerId) showToast("Hai già uno Scudo attivo!");
        return;
      }
      player.shield = true;
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " attiva SCUDO RAPIDO!",
        floatText: "🛡️ SCUDO!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      return;
    }

    if (pw.id === "flip_dir") {
      m.direction = (m.direction === -1) ? 1 : -1;
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        direction: m.direction,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " inverte il giro!",
        floatText: "🔄 INVERSO!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      return;
    }

    if (pw.id === "time_boost") {
      m._fuseRemainingMs += 5000;
      if (m._fuseRemainingMs > m._fuseTotalMs) m._fuseTotalMs = m._fuseRemainingMs;
      const rawRatio = 1 - Math.max(0, m._fuseRemainingMs) / Math.max(6000, m._fuseTotalMs);
      m.heat = Math.max(0.08, Math.min(0.98, rawRatio));
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        heat: m.heat,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " ricarica +5s alla miccia!",
        floatText: "⏳ +5s!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      return;
    }

    if (pw.id === "skip_turn") {
      if (aliveCount < 2) return;
      if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
      const useRand = !!(m.activeModifier && m.activeModifier.id === "random_target");
      const nextIdx = useRand
        ? pickRandomAliveIndex(pIdx)
        : getNextAliveIndex(pIdx, m.direction || 1, 1);
      m.lastSenderId = player.id;
      m.radarJamTargetId = null;
      m.recycleActiveForId = null;
      m.holderIndex = nextIdx;
      m.holderId = m.players[nextIdx].id;
      m.liveTypingText = "";
      m.passesInSeq = (m.passesInSeq || 0) + 1;
      player.powerUsed = true;

      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        nextHolderIndex: nextIdx,
        nextHolderId: m.holderId,
        clearTurnStates: true,
        passKind: "skip",
        trailId: player.trail || "classic",
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " usa SALTA TURNO!",
        floatText: "🦘 SALTA!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      scheduleBotIfNeeded();
      return;
    }

    if (pw.id === "hint_letter") {
      const hint = buildMaskedHintForCategory(m.categoryId, m.usedCanonicalMap, getActiveValidationOptions(m));
      if (!hint) {
        if (playerId === window.AstroNet.peerId) showToast("Nessun indizio disponibile ora.");
        return;
      }
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " consulta un INDIZIO segreto!",
        floatText: "💡 INDIZIO!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);

      if (playerId === window.AstroNet.peerId) {
        showPowerHintFeedback(hint);
      } else if (!player.isBot) {
        broadcastRoomPacket({
          type: "POWER_HINT",
          targetId: playerId,
          hintText: hint
        });
      }
      return;
    }

    if (pw.id === "radar_jam") {
      const targetHolder = m.players[m.holderIndex];
      if (!targetHolder || !targetHolder.alive || targetHolder.id === player.id) return;
      if (m.gameMode === "teams" && targetHolder.team === player.team) {
        if (playerId === window.AstroNet.peerId) showToast("Non puoi sabotare un compagno di squadra!");
        return;
      }
      if (m.radarJamTargetId === targetHolder.id) {
        if (playerId === window.AstroNet.peerId) showToast("Il radar di questo pilota è già disturbato!");
        return;
      }
      m.radarJamTargetId = targetHolder.id;
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        jamTargetId: targetHolder.id,
        targetIndex: m.holderIndex,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " DISTURBA il radar di " + escapeHtml(targetHolder.name) + "!",
        floatText: "📡 DISTURBO!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      return;
    }

    if (pw.id === "bounce_back") {
      if (aliveCount < 2) return;
      if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
      let targetIdx = -1;
      if (m.lastSenderId && m.lastSenderId !== player.id) {
        const sIdx = m.players.findIndex(function (pl) { return pl.id === m.lastSenderId && pl.alive; });
        if (sIdx !== -1) targetIdx = sIdx;
      }
      if (targetIdx === -1) {
        targetIdx = getNextAliveIndex(pIdx, -(m.direction || 1), 1);
      }
      if (targetIdx === pIdx) targetIdx = getNextAliveIndex(pIdx, m.direction || 1, 1);
      const targetPlayer = m.players[targetIdx];
      m.lastSenderId = player.id;
      m.radarJamTargetId = null;
      m.recycleActiveForId = null;
      m.holderIndex = targetIdx;
      m.holderId = targetPlayer.id;
      m.liveTypingText = "";
      m.passesInSeq = (m.passesInSeq || 0) + 1;
      player.powerUsed = true;

      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        nextHolderIndex: targetIdx,
        nextHolderId: m.holderId,
        clearTurnStates: true,
        passKind: "boomerang",
        trailId: player.trail || "classic",
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " RIMBALZA la bomba a " + escapeHtml(targetPlayer.name) + "!",
        floatText: "🪃 RIMBALZO!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      scheduleBotIfNeeded();
      return;
    }

    if (pw.id === "reroll_question") {
      if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
      const newCat = pickNextCategory(m.categoryId);
      if (!newCat) return;
      m.categoryId = newCat.id;
      m.prompt = newCat.prompt;
      m.usedCanonicalMap = Object.create(null);
      m.usedWordsList = [];
      m.liveTypingText = "";
      m.recycleActiveForId = null;
      if (m._fuseRemainingMs < 3500) {
        m._fuseRemainingMs = 3500;
        const rawR = 1 - Math.max(0, m._fuseRemainingMs) / Math.max(6000, m._fuseTotalMs || 14000);
        m.heat = Math.max(0.08, Math.min(0.98, rawR));
      }
      if (m.activeModifier) {
        const nStats = getCategoryModifierStats(newCat.id);
        if (m.activeModifier.id === "growing_len") {
          m.activeModifier.minLen = 0;
          m.activeModifier.lastLen = 0;
          m.activeModifier.maxCap = Math.max(6, nStats.growingMaxLen || 8);
          m.activeModifier.desc = "Ogni risposta deve essere lunga almeno quanto la precedente!";
        } else if (m.activeModifier.id === "forbid_letter") {
          const fl = nStats.forbidLetters && nStats.forbidLetters[0];
          if (fl) {
            m.activeModifier.letter = fl;
            m.activeModifier.title = "VIETATA LA «" + fl.toUpperCase() + "»";
            m.activeModifier.desc = "Nessuna risposta può iniziare con la lettera «" + fl.toUpperCase() + "»!";
          } else {
            m.activeModifier = null;
          }
        } else if (m.activeModifier.id === "must_contain_char") {
          const rc = nStats.requiredChars && nStats.requiredChars[0];
          if (rc) {
            m.activeModifier.requiredChar = rc;
            m.activeModifier.title = "DEVE CONTENERE «" + rc.toUpperCase() + "»";
            m.activeModifier.desc = "Ogni risposta deve avere almeno una lettera «" + rc.toUpperCase() + "»!";
          } else {
            m.activeModifier = null;
          }
        }
      }
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        swappedCategory: { categoryId: newCat.id, prompt: newCat.prompt },
        activeModifier: m.activeModifier ? Object.assign({}, m.activeModifier) : null,
        heat: m.heat,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " CAMBIA LA DOMANDA!",
        floatText: "🔀 CAMBIA!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      scheduleBotIfNeeded();
      return;
    }

    if (pw.id === "glacial_stasis") {
      if (m.stasisUntilMs && m.stasisUntilMs > Date.now()) {
        if (playerId === window.AstroNet.peerId) showToast("La miccia è già in Stasi Glaciale!");
        return;
      }
      const stasisDur = 4000;
      m.stasisUntilMs = Date.now() + stasisDur;
      m.stasisUntilLocal = m.stasisUntilMs;
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        stasisMs: stasisDur,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " CONGELA la miccia per 4 secondi!",
        floatText: "🧊 STASI 4s!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      return;
    }

    if (pw.id === "recycle_word") {
      if (!m.usedWordsList || m.usedWordsList.length === 0) {
        if (playerId === window.AstroNet.peerId) showToast("Nessuna parola usata da riciclare ancora!");
        return;
      }
      if (m.recycleActiveForId === player.id) {
        if (playerId === window.AstroNet.peerId) showToast("Parola Riciclata è già attiva per questo turno!");
        return;
      }
      m.recycleActiveForId = player.id;
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: pIdx,
        playerName: player.name,
        powerId: pw.id,
        recycleActiveForId: player.id,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " attiva PAROLA RICICLATA (Jolly)!",
        floatText: "★ RICICLO!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      return;
    }

    if (pw.id === "orbital_chaos") {
      if (aliveCount < 3) return;
      const prevOrder = m.players.map(function (pl) { return pl.id; }).join(",");
      const keepHolderId = m.holderId;
      for (let tries = 0; tries < 6; tries++) {
        shufflePlayersArray(m.players);
        if (m.players.map(function (pl) { return pl.id; }).join(",") !== prevOrder) break;
      }
      const newHolderIdx = m.players.findIndex(function (pl) { return pl.id === keepHolderId; });
      if (newHolderIdx !== -1) m.holderIndex = newHolderIdx;
      const shuffledIds = m.players.map(function (pl) { return pl.id; });
      const newCasterIdx = m.players.findIndex(function (pl) { return pl.id === player.id; });
      player.powerUsed = true;
      const ev = {
        type: "POWER_USED",
        playerId: player.id,
        playerIndex: newCasterIdx !== -1 ? newCasterIdx : pIdx,
        playerName: player.name,
        powerId: pw.id,
        shuffledPlayerIds: shuffledIds,
        holderIndex: m.holderIndex,
        holderId: m.holderId,
        icon: pw.emoji,
        color: pw.color,
        bannerText: pw.emoji + " " + escapeHtml(player.name) + " scatena CAOS ORBITALE!",
        floatText: "🌀 CAOS!"
      };
      applyPowerUsedEvent(ev);
      broadcastRoomPacket(ev);
      return;
    }
  }

  function showPowerHintFeedback(hintText) {
    const fb = $("answer-feedback");
    if (fb) {
      fb.innerHTML = window.AstroIcons.emojifyText("💡 Indizio: " + hintText, "px-icon-xs");
      fb.className = "answer-feedback ok";
    }
    showToast("💡 Indizio: " + hintText);
  }

  function applyPowerUsedEvent(ev) {
    if (!room || !room.match) return;
    const m = room.match;

    if (Array.isArray(ev.shuffledPlayerIds) && ev.shuffledPlayerIds.length === m.players.length) {
      const byId = Object.create(null);
      m.players.forEach(function (pl) { byId[pl.id] = pl; });
      const reordered = [];
      ev.shuffledPlayerIds.forEach(function (id) {
        if (byId[id]) reordered.push(byId[id]);
      });
      if (reordered.length === m.players.length) {
        m.players = reordered;
      }
      if (typeof ev.holderIndex === "number") m.holderIndex = ev.holderIndex;
      if (ev.holderId) m.holderId = ev.holderId;
    }

    const pIdx = m.players.findIndex(function (p) { return p.id === ev.playerId; });
    const resolvedIdx = pIdx !== -1 ? pIdx : (typeof ev.playerIndex === "number" ? ev.playerIndex : -1);
    const player = resolvedIdx !== -1 ? m.players[resolvedIdx] : null;
    if (player) {
      player.powerUsed = true;
      if (ev.powerId === "shield_burst") player.shield = true;
    }
    if (ev.clearTurnStates) {
      m.radarJamTargetId = null;
      m.recycleActiveForId = null;
    }
    if (ev.jamTargetId) {
      m.radarJamTargetId = ev.jamTargetId;
    }
    if (typeof ev.stasisMs === "number" && ev.stasisMs > 0) {
      m.stasisUntilLocal = Date.now() + ev.stasisMs;
    }
    if (ev.recycleActiveForId) {
      m.recycleActiveForId = ev.recycleActiveForId;
    }
    if (ev.activeModifier !== undefined) {
      m.activeModifier = ev.activeModifier;
    }
    if (ev.swappedCategory && ev.swappedCategory.categoryId) {
      m.categoryId = ev.swappedCategory.categoryId;
      m.prompt = ev.swappedCategory.prompt;
      recordSeenCategoryId(ev.swappedCategory.categoryId);
      m.usedCanonicalMap = Object.create(null);
      m.usedWordsList = [];
      m.liveTypingText = "";
      m.recycleActiveForId = null;
      lastRenderedUsedSig = "";
      lastAnimatedPromptKey = "";
      $("used-answers-list").innerHTML = "";
      if ($("used-drawer-chips")) $("used-drawer-chips").innerHTML = "";
      if ($("inline-used-chips")) $("inline-used-chips").innerHTML = "";
      $("arena-answer-feed").innerHTML = "";
      $("input-answer").value = "";
      syncClearAnswerButton();
      $("answer-feedback").textContent = "";
      const pBox = $("arena-prompt-box");
      if (pBox) {
        pBox.classList.remove("prompt-reroll-pop");
        void pBox.offsetWidth;
        pBox.classList.add("prompt-reroll-pop");
      }
    }
    if (typeof ev.direction === "number") m.direction = ev.direction;
    if (typeof ev.heat === "number") m.heat = ev.heat;
    if (typeof ev.nextHolderIndex === "number") {
      if (player) m.lastSenderId = player.id;
      m.holderIndex = ev.nextHolderIndex;
      m.holderId = ev.nextHolderId;
      m.liveTypingText = "";
      if (resolvedIdx !== -1) {
        launchArenaPassBolt({
          fromIdx: resolvedIdx,
          toIdx: ev.nextHolderIndex,
          color: ev.color || "#22e6ff",
          trailId: ev.trailId || (player && player.trail) || "classic",
          tier: 60,
          kind: ev.passKind || "skip"
        });
      }
      if (ev.nextHolderId === window.AstroNet.peerId) {
        window.AstroAudio.playTurnAlert();
      }
    }

    const col = ev.color || "#22e6ff";
    const geo = getArenaGeometry();
    if (player) {
      const prx = getSeatReaction(player.id);
      if (prx) {
        prx.powerAt = fxNowMs();
        prx.powerId = ev.powerId || "";
        prx.powerColor = col;
        if (ev.powerId === "skip_turn" || ev.powerId === "bounce_back") {
          prx.jumpAt = fxNowMs();
          prx.jumpTier = 70;
        }
      }
      if (arenaFx.powerEffects.length >= 12) arenaFx.powerEffects.shift();
      arenaFx.powerEffects.push({
        playerId: player.id,
        targetId: ev.jamTargetId || null,
        powerId: ev.powerId || "",
        color: col,
        startAt: fxNowMs(),
        duration: ev.powerId === "orbital_chaos" ? 820 : (ev.powerId === "glacial_stasis" ? 780 : 660)
      });
    }
    if (ev.powerId === "radar_jam" && ev.jamTargetId) {
      const tIdx = m.players.findIndex(function (pl) { return pl.id === ev.jamTargetId; });
      if (tIdx !== -1) {
        const tSeat = getSeatCoords(tIdx, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
        spawnShockwave(tSeat.x, tSeat.y, "#df57f7", 150, 6.4, 3);
        spawnSeatBurst(tIdx, "#df57f7", 14);
        spawnFloatingCombatText(tIdx, "📡 JAM •••", "#df57f7", false);
      }
      if (ev.jamTargetId === window.AstroNet.peerId) {
        const fb = $("answer-feedback");
        if (fb) {
          fb.innerHTML = window.AstroIcons.emojifyText("📡 RADAR DISTURBATO! Scrivi alla cieca questo turno!", "px-icon-xs");
          fb.className = "answer-feedback err";
        }
      }
    }
    if (ev.powerId === "glacial_stasis") {
      spawnShockwave(geo.cx, geo.cy, "#67e8f9", 260, 8.2, 4);
      triggerArenaFlash("#67e8f9", 0.22);
    }
    if (ev.powerId === "recycle_word" && ev.recycleActiveForId === window.AstroNet.peerId) {
      const fbR = $("answer-feedback");
      if (fbR) {
        fbR.innerHTML = window.AstroIcons.emojifyText("★ RICICLO ATTIVO: puoi ripetere una parola già usata (+10 pt)!", "px-icon-xs");
        fbR.className = "answer-feedback ok";
      }
    }
    if (ev.powerId === "orbital_chaos") {
      spawnShockwave(geo.cx, geo.cy, "#a855f7", 360, 9.4, 4);
      triggerArenaFlash("#a855f7", 0.20);
      m.players.forEach(function (pl, idx) {
        if (!pl.alive) return;
        const sRx = getSeatReaction(pl.id);
        if (sRx) {
          sRx.jumpAt = fxNowMs();
          sRx.jumpTier = 60;
        }
        spawnSeatBurst(idx, "#a855f7", 10);
      });
    }
    if (typeof ev.nextHolderIndex === "number" && ev.nextHolderId && !arenaFx.passBolt) {
      const nRx = getSeatReaction(ev.nextHolderId);
      if (nRx) nRx.catchAt = fxNowMs() + 140;
    }
    if (resolvedIdx !== -1) {
      spawnSeatBurst(resolvedIdx, col, 16);
      spawnFloatingCombatText(resolvedIdx, ev.floatText || "⚡ POTERE!", col, true);
      const seat = getSeatCoords(resolvedIdx, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
      spawnShockwave(seat.x, seat.y, col, 175, 6.8, 4);
    }
    if (ev.bannerText) showArenaFloatingBanner(ev.bannerText, col, 2200);
    if (window.AstroAudio && window.AstroAudio.playPower) {
      window.AstroAudio.playPower(ev.powerId);
    } else {
      window.AstroAudio.playModifier(ev.powerId === "shield_burst" || ev.powerId === "time_boost" ? "freeze" : "default");
    }
    refreshArenaHUD();
    focusInputIfMyTurn();
  }

  function updatePowerButtonUI(triggerFreshAnim) {
    const btn = $("btn-use-power");
    if (!btn || !window.AstroExtras) return;
    if (!room || !room.match || !room.match.powersEnabled || room.match.phase === "ENDED" || room.match.isMegaRound) {
      btn.classList.add("hidden");
      return;
    }
    const m = room.match;
    const me = m.players.find(function (p) { return p.id === window.AstroNet.peerId; });
    if (!me || !me.alive || !me.powerId) {
      btn.classList.add("hidden");
      return;
    }
    const pw = window.AstroExtras.getPowerById(me.powerId);
    if (!pw) {
      btn.classList.add("hidden");
      return;
    }
    btn.classList.remove("hidden");
    const isMyTurn = m.phase === "TURN" && m.holderId === me.id;
    const curHolder = m.players.find(function (p) { return p.id === m.holderId; });
    const aliveCount = m.players.filter(function (p) { return p.alive; }).length;
    const isStasisNow = !!(m.stasisUntilLocal && m.stasisUntilLocal > Date.now());
    const radarFriendlyBlocked = pw.id === "radar_jam" && m.gameMode === "teams" && curHolder && curHolder.team === me.team;
    const radarAlreadyJammed = pw.id === "radar_jam" && curHolder && m.radarJamTargetId === curHolder.id;
    const recycleNoWords = pw.id === "recycle_word" && (!m.usedWordsList || m.usedWordsList.length === 0);
    const minAliveBlocked = !!(pw.minAlive && aliveCount < pw.minAlive);

    const canActivate =
      !me.powerUsed &&
      m.phase === "TURN" &&
      (!pw.turnOnly || isMyTurn) &&
      (!pw.offTurnOnly || (!isMyTurn && !!curHolder && curHolder.alive)) &&
      !(pw.id === "shield_burst" && me.shield) &&
      !radarFriendlyBlocked &&
      !radarAlreadyJammed &&
      !(pw.id === "glacial_stasis" && isStasisNow) &&
      !recycleNoWords &&
      !(pw.id === "recycle_word" && m.recycleActiveForId === me.id) &&
      !minAliveBlocked;

    btn.classList.remove("is-ready", "is-wait", "is-used");
    if (me.powerUsed) {
      btn.classList.add("is-used");
      btn.disabled = true;
      btn.innerHTML = window.AstroIcons.imgHtml(pw.icon, "px-icon-xs", pw.name) + "<span>Usato</span>";
      btn.title = pw.fullName + " — già usato in questo round (nuovo potere al prossimo round!)";
    } else if (canActivate) {
      btn.classList.add("is-ready");
      btn.disabled = false;
      btn.innerHTML = window.AstroIcons.imgHtml(pw.icon, "px-icon-xs", pw.name) + "<span>" + escapeHtml(pw.name) + "</span>";
      btn.title = pw.fullName + " (1 uso in questo round) — " + pw.desc;
    } else {
      btn.classList.add("is-wait");
      btn.disabled = true;
      btn.innerHTML = window.AstroIcons.imgHtml(pw.icon, "px-icon-xs", pw.name) + "<span>" + escapeHtml(pw.name) + "</span>";
      if (pw.id === "shield_burst" && me.shield) {
        btn.title = "Hai già uno Scudo attivo!";
      } else if (radarFriendlyBlocked) {
        btn.title = "Non puoi sabotare un compagno di squadra!";
      } else if (radarAlreadyJammed) {
        btn.title = "Il radar di questo pilota è già disturbato!";
      } else if (pw.offTurnOnly) {
        btn.title = "Usabile quando la bomba è di un altro pilota (" + pw.fullName + ")";
      } else if (recycleNoWords) {
        btn.title = "Usabile appena c'è almeno 1 parola già detta in questo round!";
      } else if (pw.id === "glacial_stasis" && isStasisNow) {
        btn.title = "Miccia già congelata in Stasi Glaciale!";
      } else if (minAliveBlocked) {
        btn.title = "Servono almeno " + pw.minAlive + " piloti in vita (" + pw.fullName + ")";
      } else {
        btn.title = pw.turnOnly ? "Usabile nel tuo turno (" + pw.fullName + " · 1 uso in questo round)" : "Attendi il turno attivo";
      }
    }

    if (triggerFreshAnim) {
      btn.classList.remove("is-fresh-roll");
      void btn.offsetWidth;
      btn.classList.add("is-fresh-roll");
    }
  }

  function resolveGhostOfferWinner(offer) {
    if (!offer) return null;
    if (offer.lockedModId) {
      return { modId: offer.lockedModId, voterName: offer.lockedByName || "Fantasmi" };
    }
    const votes = offer.votes || {};
    const counts = Object.create(null);
    let maxVotes = 0;
    Object.keys(votes).forEach(function (pid) {
      const mid = votes[pid];
      if (!mid) return;
      counts[mid] = (counts[mid] || 0) + 1;
      if (counts[mid] > maxVotes) maxVotes = counts[mid];
    });
    if (maxVotes <= 0) return null;
    const leaders = Object.keys(counts).filter(function (mid) { return counts[mid] === maxVotes; });
    const winId = leaders[Math.floor(secureRandFloat() * leaders.length)];
    return { modId: winId, voterName: "Fantasmi" };
  }

  function hostRollGhostOfferForRound(m) {
    if (!m || !m.modifiersEnabled || m.isMegaRound || !window.AstroExtras) {
      if (m) m.ghostOffer = null;
      return null;
    }
    const alivePlayers = m.players.filter(function (p) { return p.alive; });
    const humanGhosts = m.players.filter(function (p) { return !p.alive && !p.isBot; });
    if (alivePlayers.length < 2 || humanGhosts.length === 0) {
      m.ghostOffer = null;
      return null;
    }

    // Possibilità CASUALE (non ogni round!): probabilità ridotta se il round precedente aveva già l'offerta
    const wasPrevOffer = m._ghostOfferLastSeq === (m.sequenceNum - 1);
    const chance = wasPrevOffer
      ? (window.AstroExtras.GHOST_OFFER_CONSECUTIVE_CHANCE || 0.16)
      : (window.AstroExtras.GHOST_OFFER_CHANCE || 0.45);
    if (secureRandFloat() > chance) {
      m.ghostOffer = null;
      return null;
    }

    const hasMultiHeart = alivePlayers.some(function (p) { return p.hearts >= 2; });
    const options = window.AstroExtras.pickGhostModOptions(3, {
      aliveCount: alivePlayers.length,
      hasMultiHeart: hasMultiHeart,
      excludeId: m.activeModifier ? m.activeModifier.id : m._lastModId
    });
    if (!options || options.length < 3) {
      m.ghostOffer = null;
      return null;
    }

    m._ghostOfferLastSeq = m.sequenceNum;
    m.ghostOffer = {
      seqNum: m.sequenceNum,
      options: options,
      votes: {},
      lockedModId: null,
      lockedByName: null
    };
    return m.ghostOffer;
  }

  function hostProcessGhostModPick(ghostId, seqNum, modId) {
    if (!room || !room.isHost || !room.match) return;
    const m = room.match;
    if (m.phase === "ENDED" || !m.modifiersEnabled || !m.ghostOffer) return;
    const offer = m.ghostOffer;
    if (offer.seqNum !== seqNum || offer.lockedModId) return;

    const ghost = m.players.find(function (p) { return p.id === ghostId; });
    if (!ghost || ghost.alive) return; // Solo gli eliminati (Fantasmi) possono scegliere!

    const validOpt = offer.options.find(function (o) { return o.id === modId; });
    if (!validOpt) return;

    if (!offer.votes) offer.votes = {};
    offer.votes[ghost.id] = modId;

    // Se tutti i fantasmi umani hanno espresso la scelta (es. 1 solo fantasma -> lock immediato!)
    const humanGhosts = m.players.filter(function (p) { return !p.alive && !p.isBot; });
    const allVoted = humanGhosts.length > 0 && humanGhosts.every(function (g) { return !!offer.votes[g.id]; });
    if (allVoted) {
      const winner = resolveGhostOfferWinner(offer);
      if (winner) {
        offer.lockedModId = winner.modId;
        offer.lockedByName = humanGhosts.length === 1 ? ghost.name : "Fantasmi";
      }
    }

    const ev = {
      type: "GHOST_OFFER_UPDATE",
      ghostOffer: JSON.parse(JSON.stringify(offer))
    };
    applyGhostOfferUpdateEvent(ev);
    broadcastRoomPacket(ev);
  }

  function applyGhostOfferUpdateEvent(ev) {
    if (!room || !room.match) return;
    room.match.ghostOffer = ev.ghostOffer || null;
    updateGhostPanelUI();
  }

  function updateGhostPanelUI() {
    const bar = $("ghost-sabotage-bar");
    const form = $("answer-form");
    const headingEl = $("ghost-bar-heading");
    const pillEl = $("ghost-status-pill");
    const waitEl = $("ghost-wait-msg");
    const choicesEl = $("ghost-mod-choices");
    if (!bar || !form) return;

    const m = room && room.match;
    const me = m ? m.players.find(function (p) { return p.id === window.AstroNet.peerId; }) : null;
    const isGhostMode = !!(m && m.phase !== "ENDED" && me && !me.alive);

    bar.classList.toggle("hidden", !isGhostMode);
    form.classList.toggle("hidden", isGhostMode);
    if (!isGhostMode) return;

    const offer = m.ghostOffer;
    if (!m.modifiersEnabled) {
      if (headingEl) headingEl.textContent = "MODALITÀ FANTASMA";
      if (pillEl) {
        pillEl.textContent = "SPETTATORE";
        pillEl.className = "ghost-cd-pill";
      }
      if (waitEl) {
        waitEl.textContent = "Sei eliminato · I modificatori sono disattivati in questa stanza.";
        waitEl.classList.remove("hidden");
      }
      if (choicesEl) choicesEl.classList.add("hidden");
      return;
    }

    if (!offer || !Array.isArray(offer.options) || offer.options.length === 0) {
      if (headingEl) headingEl.textContent = "MODALITÀ FANTASMA";
      if (pillEl) {
        pillEl.textContent = "IN ATTESA";
        pillEl.className = "ghost-cd-pill";
      }
      if (waitEl) {
        waitEl.textContent = "Nessuna scelta in questo round · A caso potrai scegliere il prossimo modificatore!";
        waitEl.classList.remove("hidden");
      }
      if (choicesEl) choicesEl.classList.add("hidden");
      return;
    }

    const myId = window.AstroNet.peerId;
    const myVote = offer.votes ? offer.votes[myId] : null;
    const locked = !!offer.lockedModId;

    if (headingEl) {
      headingEl.textContent = locked
        ? "FANTASMA · MODIFICATORE PRONTO!"
        : "FANTASMA · SCEGLI IL PROSSIMO MODIFICATORE";
    }
    if (pillEl) {
      if (locked) {
        pillEl.textContent = "SCELTO ✓";
        pillEl.className = "ghost-cd-pill is-done";
      } else if (myVote) {
        pillEl.textContent = "VOTATO ✓";
        pillEl.className = "ghost-cd-pill is-done";
      } else {
        pillEl.textContent = "SCEGLI 1 SU 3";
        pillEl.className = "ghost-cd-pill is-active";
      }
    }
    if (waitEl) waitEl.classList.add("hidden");

    if (choicesEl) {
      choicesEl.classList.remove("hidden");
      const voteCounts = Object.create(null);
      if (offer.votes) {
        Object.keys(offer.votes).forEach(function (pid) {
          const mid = offer.votes[pid];
          if (mid) voteCounts[mid] = (voteCounts[mid] || 0) + 1;
        });
      }
      const rKey = offer.seqNum + "|" + (offer.lockedModId || "") + "|" + (myVote || "") + "|" + JSON.stringify(voteCounts);
      if (choicesEl.dataset.renderKey !== rKey) {
        choicesEl.dataset.renderKey = rKey;
        choicesEl.innerHTML = "";
        offer.options.forEach(function (opt) {
          const btn = document.createElement("button");
          btn.type = "button";
          const isWinner = locked && offer.lockedModId === opt.id;
          const isMyPick = !locked && myVote === opt.id;
          const isMuted = (locked && !isWinner) || (!locked && !!myVote && !isMyPick);
          btn.className = "ghost-mod-card" + (isWinner ? " is-winner" : "") + (isMyPick ? " is-voted" : "") + (isMuted ? " is-muted" : "");
          btn.disabled = locked;
          const vCnt = voteCounts[opt.id] || 0;
          const badgeTxt = isWinner
            ? "PROSSIMO ROUND!"
            : (vCnt > 0 ? (vCnt + (vCnt === 1 ? " voto" : " voti")) : "");
          btn.innerHTML =
            window.AstroIcons.imgHtml(opt.icon || "dice", "px-icon-sm", opt.title) +
            '<strong class="ghost-mod-title" style="color:' + (opt.color || "#ffffff") + '">' + escapeHtml(opt.title) + '</strong>' +
            '<span class="ghost-mod-desc">' + escapeHtml(opt.shortDesc || "") + '</span>' +
            (badgeTxt ? '<span class="ghost-mod-vote-pill">' + escapeHtml(badgeTxt) + '</span>' : '');
          btn.addEventListener("click", function () {
            if (locked) return;
            window.AstroAudio.playClick();
            if (room && room.isHost) {
              hostProcessGhostModPick(myId, offer.seqNum, opt.id);
            } else {
              sendRoomPacket({
                type: "GHOST_MOD_PICK",
                seqNum: offer.seqNum,
                modId: opt.id
              });
            }
          });
          choicesEl.appendChild(btn);
        });
      }
    }
  }

  function getNextAliveIndex(fromIdx, dir, steps) {
    const players = room.match.players;
    const n = players.length;
    const stepDir = dir === -1 ? -1 : 1;
    const targetSteps = Math.max(1, steps || 1);
    let found = 0;
    let lastAlive = fromIdx;
    for (let s = 1; s <= n * 2; s++) {
      const idx = ((fromIdx + s * stepDir) % n + n) % n;
      if (players[idx].alive) {
        lastAlive = idx;
        found++;
        if (found >= targetSteps) return idx;
      }
    }
    return lastAlive;
  }

  function pickRandomAliveIndex(excludeIdx) {
    const players = room.match.players;
    const candidates = [];
    for (let i = 0; i < players.length; i++) {
      if (players[i].alive && i !== excludeIdx) candidates.push(i);
    }
    if (candidates.length === 0) return excludeIdx;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function hostProcessAnswerSubmission(playerId, rawText) {
    if (!room || !room.isHost || !room.match) return;
    const m = room.match;
    if (m.phase !== "TURN" || m.holderId !== playerId) return;

    const player = m.players[m.holderIndex];
    if (!player || !player.alive) return;

    const valOpts = getActiveValidationOptions(m);
    if (m.recycleActiveForId === player.id) {
      valOpts.allowDuplicate = true;
    }
    const result = window.AstroValidator.validateAnswer(m.categoryId, rawText, m.usedCanonicalMap, valOpts);

    if (!result.ok) {
      let penaltyMs = 0;
      let errMessage = result.message;
      if (m.activeModifier && m.activeModifier.id === "mistake_penalty" && result.reason !== "empty") {
        penaltyMs = 2000;
        m._fuseRemainingMs = Math.max(0, (m._fuseRemainingMs || 0) - penaltyMs);
        m.heat = Math.max(0.08, Math.min(0.98, 1 - Math.max(0, m._fuseRemainingMs) / Math.max(6000, m._fuseTotalMs || 14000)));
        errMessage = result.message + " · ⏰ -2s MICCIA!";
      }

      triggerPlayerRejectReaction(playerId, result.reason);
      if (penaltyMs > 0) {
        applyMistakePenaltyFX(playerId, penaltyMs);
      }
      if (playerId === window.AstroNet.peerId) {
        showLocalAnswerRejected(errMessage, result.reason);
      }
      if (!player.isBot) {
        broadcastRoomPacket({
          type: "ANSWER_REJECTED",
          targetId: playerId,
          reason: result.reason,
          message: errMessage,
          penaltyMs: penaltyMs,
          newHeat: penaltyMs > 0 ? m.heat : undefined
        });
      }
      if (penaltyMs > 0 && m._fuseRemainingMs <= 0) {
        hostTriggerSupernovaExplosion();
      }
      return;
    }

    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }

    m.usedCanonicalMap[result.canonicalKey] = player.name;
    m.usedWordsList.unshift(result.canonical);

    let earnedPoints = result.points;
    const earnedShards = result.shards;

    let healedInfo = null;
    if (m.activeModifier && m.activeModifier.id === "heal_hunt" && !m.activeModifier.healedDone && result.tier >= 60) {
      m.activeModifier.healedDone = true;
      if (player.hearts < player.maxHearts) {
        player.hearts++;
        healedInfo = { type: "heart", playerName: player.name };
      } else {
        earnedPoints += 50;
        healedInfo = { type: "bonus", playerName: player.name, bonus: 50 };
      }
    }

    let shieldGainedName = null;
    if (m.activeModifier && m.activeModifier.id === "rare_shield" && result.tier >= 85 && !player.shield) {
      player.shield = true;
      shieldGainedName = player.name;
    }

    player.answersCount++;
    player.points += earnedPoints;
    player.shardsEarned += earnedShards;

    const answerRecord = {
      word: result.canonical,
      playerName: player.name,
      playerId: player.id,
      tier: result.tier,
      points: result.points,
      tierLabel: result.tierLabel,
      cssClass: result.cssClass,
      prompt: m.prompt
    };
    if (!m.rareAnswersLog) m.rareAnswersLog = [];
    m.rareAnswersLog.push(answerRecord);

    if (!m.rarestInMatch || result.points > m.rarestInMatch.points) {
      m.rarestInMatch = answerRecord;
    }

    m.passesInSeq = (m.passesInSeq || 0) + 1;
    m.speedMult = computeEscalationSpeed(room.settings.fuse, m.sequenceNum, m.passesInSeq);

    // Modificatore "SEMPRE PIÙ LUNGA": alza la lunghezza minima in modo sicuro (anti-softlock!)
    if (m.activeModifier && m.activeModifier.id === "growing_len") {
      const ansCleanLen = String(result.canonicalKey || "").replace(/[^a-z0-9]/g, "").length;
      const desiredMin = Math.max(m.activeModifier.minLen || 0, ansCleanLen);
      const safeMin = computeSafeGrowingMinLen(m.categoryId, m.usedCanonicalMap, desiredMin, m.activeModifier.maxCap || 9);
      m.activeModifier.lastLen = ansCleanLen;
      m.activeModifier.minLen = safeMin;
      m.activeModifier.desc = safeMin > 0
        ? ("Almeno " + safeMin + " lettere! (tetto " + (m.activeModifier.maxCap || 9) + ")")
        : "Qualsiasi lunghezza (poche parole lunghe rimaste)!";
    }

    // Modificatore "TURBO CRESCENTE": ogni passaggio accelera la miccia di +0.25x fino a 3.0x
    if (m.activeModifier && m.activeModifier.id === "escalate_round") {
      const stepV = m.activeModifier.step || 0.25;
      const maxV = m.activeModifier.maxMult || 3.0;
      m.modSpeedMult = Math.min(maxV, Number(((m.modSpeedMult || 1.0) + stepV).toFixed(2)));
    }

    const prevIndex = m.holderIndex;
    let commonBounceNotice = null;
    let comboHoldNotice = null;
    let holdSamePlayer = false;

    // Modificatore "2 RISPOSTE PER PASSARE"
    if (m.activeModifier && m.activeModifier.id === "double_answer") {
      if ((m.activeModifier.comboLeft || 2) > 1) {
        m.activeModifier.comboLeft = 1;
        holdSamePlayer = true;
        comboHoldNotice = "⚡ " + player.name + " (1/2) — Un'altra risposta per passare!";
      } else {
        m.activeModifier.turnsLeft--;
        if (m.activeModifier.turnsLeft <= 0) {
          m.activeModifier = null;
        } else {
          m.activeModifier.comboLeft = 2;
        }
      }
    } else if (m.activeModifier && m.activeModifier.turnsLeft > 0) {
      // Decrementa gli altri modificatori temporanei a turni
      m.activeModifier.turnsLeft--;
      if (m.activeModifier.turnsLeft <= 0) {
        if (m.activeModifier.id === "turbo" || m.activeModifier.id === "freeze") {
          m.modSpeedMult = 1.0;
        }
        m.activeModifier = null;
      }
    }

    // Sinergia modalità SQUADRE: risposta Rara (60+) cura +1 ♥ di squadra (1 volta a round) oppure scuda un alleato!
    let teamSynergyInfo = null;
    if (m.gameMode === "teams" && m.teamHearts && result.tier >= 60) {
      const myTeam = player.team === "red" ? "red" : "cyan";
      if (m.teamHearts[myTeam] < m.teamMaxHearts && (!m._teamHealDone || !m._teamHealDone[myTeam])) {
        if (!m._teamHealDone) m._teamHealDone = { cyan: false, red: false };
        m._teamHealDone[myTeam] = true;
        m.teamHearts[myTeam] = Math.min(m.teamMaxHearts, m.teamHearts[myTeam] + 1);
        teamSynergyInfo = { type: "team_heal", team: myTeam, playerName: player.name };
      } else {
        const ally = m.players.find(function (pl) { return pl.alive && pl.team === myTeam && !pl.shield && pl.id !== player.id; }) || (!player.shield ? player : null);
        if (ally) {
          ally.shield = true;
          teamSynergyInfo = { type: "team_shield", team: myTeam, targetId: ally.id, targetName: ally.name, playerName: player.name };
        }
      }
    }

    // Danno al BOSS in modalità RAID SUPERNOVA (Co-op!)
    let bossDmg = 0;
    let bossDefeated = false;
    if (m.gameMode === "raid" && m.bossHp > 0) {
      const dmgTable = { 10: 18, 15: 28, 30: 48, 60: 85, 85: 130, 100: 195 };
      bossDmg = dmgTable[result.tier] || 20;
      m.bossHp = Math.max(0, m.bossHp - bossDmg);
      player.bossDamage = (player.bossDamage || 0) + bossDmg;
      const hpRatio = m.bossMaxHp > 0 ? (m.bossHp / m.bossMaxHp) : 0;
      m.bossPhase = hpRatio <= 0.30 ? 3 : (hpRatio <= 0.60 ? 2 : 1);
      if (m.bossHp <= 0) {
        bossDefeated = true;
        m.phase = "BOSS_DEFEATED";
      }
    }

    // Modificatore "PAROLA BANALE = TOCCA ANCORA A TE" (non punisce una Parola Riciclata!)
    if (!holdSamePlayer && !result.recycled && m.activeModifier && m.activeModifier.id === "common_boomerang" && result.tier <= 10) {
      holdSamePlayer = true;
      commonBounceNotice = "⚠️ «" + result.canonical + "» è troppo banale! Tocca ancora a " + player.name + "!";
    }

    // Possibile imprevisto casuale durante la partita (solo se il turno sta passando)
    const midRes = holdSamePlayer
      ? { midEvent: null, skipSteps: 1, forceSelf: false, doShuffle: false, swappedCategory: null, fuseDice: null, introMs: 0 }
      : maybeRollMidTurnModifier(m, prevIndex, player);

    // Regola degli 8 secondi (disattivata con "NIENTE SCUDO 8 SECONDI" o nel turno del "DADO DELLA MICCIA")
    const isNoBuffer = !!(m.activeModifier && m.activeModifier.id === "no_buffer");
    if (!isNoBuffer && !midRes.fuseDice) {
      const minBufferMs = (Number(room.settings.minBuffer) || 8) * 1000;
      if (m._fuseRemainingMs < minBufferMs) {
        m._fuseRemainingMs = minBufferMs;
      }
    } else if (isNoBuffer && (midRes.forceSelf || midRes.swappedCategory)) {
      if (m._fuseRemainingMs < 3500) m._fuseRemainingMs = 3500;
    }

    let nextIndex;
    if (holdSamePlayer || midRes.forceSelf) {
      nextIndex = prevIndex;
    } else if (m.activeModifier && m.activeModifier.id === "hunt_leader") {
      const leaderIdx = findLeaderAliveIndex(m.players);
      nextIndex = leaderIdx !== prevIndex
        ? leaderIdx
        : getNextAliveIndex(prevIndex, m.direction || 1, 1);
    } else if (m.activeModifier && m.activeModifier.id === "random_target") {
      nextIndex = pickRandomAliveIndex(prevIndex);
    } else {
      nextIndex = getNextAliveIndex(prevIndex, m.direction || 1, midRes.skipSteps);
    }

    let shuffledPlayerIds = null;
    const targetNextId = m.players[nextIndex].id;
    if (midRes.doShuffle) {
      shufflePlayersArray(m.players);
      shuffledPlayerIds = m.players.map(function (pl) { return pl.id; });
      const newIdx = m.players.findIndex(function (pl) { return pl.id === targetNextId; });
      if (newIdx !== -1) nextIndex = newIdx;
    }

    if (!holdSamePlayer && !midRes.forceSelf && m.players[nextIndex] && m.players[nextIndex].id !== player.id) {
      m.lastSenderId = player.id;
    }
    m.radarJamTargetId = null;
    m.recycleActiveForId = null;
    m.holderIndex = nextIndex;
    m.holderId = m.players[nextIndex].id;
    m.liveTypingText = "";

    const pauseForMod = !bossDefeated && !!midRes.midEvent;
    const pauseDuration = pauseForMod ? (midRes.introMs || MOD_MID_INTRO_MS) : 0;
    if (pauseForMod) {
      m.phase = "MOD_INTRO";
    }

    const eventPayload = {
      type: "ANSWER_ACCEPTED",
      playerId: player.id,
      playerName: player.name,
      canonical: result.canonical,
      canonicalKey: result.canonicalKey,
      tier: result.tier,
      tierKey: result.tierKey,
      tierLabel: result.tierLabel,
      points: earnedPoints,
      shards: earnedShards,
      cssClass: result.cssClass,
      recycled: !!result.recycled,
      autocorrected: result.autocorrected,
      fromIndex: prevIndex,
      nextHolderIndex: nextIndex,
      nextHolderId: m.holderId,
      speedMult: m.speedMult,
      modSpeedMult: m.modSpeedMult || 1.0,
      direction: m.direction || 1,
      activeModifier: m.activeModifier ? Object.assign({}, m.activeModifier) : null,
      midEvent: bossDefeated ? null : midRes.midEvent,
      swappedCategory: bossDefeated ? null : midRes.swappedCategory,
      shuffledPlayerIds: bossDefeated ? null : shuffledPlayerIds,
      fuseDice: bossDefeated ? null : midRes.fuseDice,
      comboHoldNotice: comboHoldNotice,
      commonBounceNotice: commonBounceNotice,
      isRandomJump: !holdSamePlayer && !midRes.forceSelf && !!(m.activeModifier && m.activeModifier.id === "random_target"),
      pauseForMod: pauseForMod,
      introMs: pauseDuration,
      healedInfo: healedInfo,
      shieldGainedName: shieldGainedName,
      playerShield: !!player.shield,
      teamHearts: m.teamHearts ? Object.assign({}, m.teamHearts) : null,
      teamSynergyInfo: teamSynergyInfo,
      bossDmg: bossDmg,
      bossHp: m.bossHp,
      bossMaxHp: m.bossMaxHp,
      bossPhase: m.bossPhase,
      bossDefeated: bossDefeated,
      playerHearts: player.hearts,
      playerStats: {
        answersCount: player.answersCount,
        points: player.points
      },
      rarestInMatch: m.rarestInMatch
    };

    applyAcceptedAnswerEvent(eventPayload);
    broadcastRoomPacket(eventPayload);
    if (bossDefeated) {
      if (nextSeqTimer) clearTimeout(nextSeqTimer);
      nextSeqTimer = setTimeout(function () {
        nextSeqTimer = null;
        if (!room || !room.isHost || room.state !== "PLAYING") return;
        const mvp = m.players.slice().sort(function (a, b) { return (b.bossDamage || 0) - (a.bossDamage || 0); })[0] || player;
        hostFinishMatch(mvp, false, { raidVictory: true });
      }, 2200);
    } else if (pauseForMod) {
      hostScheduleModIntroResume(pauseDuration);
    } else {
      scheduleBotIfNeeded();
    }
  }

  function hostTriggerSupernovaExplosion() {
    if (!room || !room.isHost || !room.match) return;
    const m = room.match;
    if (m.phase !== "TURN") return;

    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }

    m.phase = "EXPLOSION";
    const victim = m.players[m.holderIndex];
    let dmg = (m.activeModifier && m.activeModifier.id === "critical_bomb") ? 2 : 1;
    let shieldBlocked = false;
    if (victim.shield) {
      victim.shield = false;
      dmg = 0;
      shieldBlocked = true;
    }

    let eliminated = false;
    let winningTeam = null;
    let bossHeal = 0;

    if (m.gameMode === "teams" && m.teamHearts) {
      const vTeam = victim.team === "red" ? "red" : "cyan";
      if (!shieldBlocked) {
        m.teamHearts[vTeam] = Math.max(0, m.teamHearts[vTeam] - dmg);
        if (m.teamHearts[vTeam] <= 0) {
          eliminated = true;
          winningTeam = vTeam === "red" ? "cyan" : "red";
          m.players.forEach(function (pl) {
            if (pl.team === vTeam) {
              pl.alive = false;
              pl.hearts = 0;
              m.eliminationCounter++;
              pl.eliminatedOrder = m.eliminationCounter;
            }
          });
        }
      }
    } else {
      victim.hearts = Math.max(0, victim.hearts - dmg);
      if (victim.hearts <= 0) {
        victim.alive = false;
        m.eliminationCounter++;
        victim.eliminatedOrder = m.eliminationCounter;
        eliminated = true;
      }
      if (m.gameMode === "raid" && !shieldBlocked && m.bossHp > 0) {
        bossHeal = 45 * Math.max(1, dmg);
        m.bossHp = Math.min(m.bossMaxHp, m.bossHp + bossHeal);
        const ratio = m.bossMaxHp > 0 ? (m.bossHp / m.bossMaxHp) : 1;
        m.bossPhase = ratio <= 0.30 ? 3 : (ratio <= 0.60 ? 2 : 1);
      }
    }

    const popPayload = {
      type: "SUPERNOVA_POP",
      victimId: victim.id,
      victimName: victim.name,
      victimIndex: m.holderIndex,
      victimTeam: victim.team || "cyan",
      damage: dmg,
      shieldBlocked: shieldBlocked,
      remainingHearts: victim.hearts,
      eliminated: eliminated,
      teamHearts: m.teamHearts ? Object.assign({}, m.teamHearts) : null,
      winningTeam: winningTeam,
      bossHeal: bossHeal,
      bossHp: m.bossHp,
      bossPhase: m.bossPhase
    };

    applySupernovaPopEvent(popPayload);
    broadcastRoomPacket(popPayload);

    const aliveBots = m.players.filter(function (p) { return p.isBot && p.alive && p.id !== victim.id; });
    if (aliveBots.length > 0 && Math.random() < 0.6) {
      const b = aliveBots[Math.floor(Math.random() * aliveBots.length)];
      const ems = ["😱", "🔥", "💀", "⚡"];
      setTimeout(function () {
        if (room && room.state === "PLAYING") {
          const em = ems[Math.floor(Math.random() * ems.length)];
          triggerFloatingEmote(b.id, em);
          broadcastRoomPacket({ type: "EMOTE", playerId: b.id, emote: em });
        }
      }, 450);
    }

    const survivors = m.players.filter(function (p) { return p.alive; });
    if (nextSeqTimer) clearTimeout(nextSeqTimer);
    nextSeqTimer = setTimeout(function () {
      nextSeqTimer = null;
      if (!room || !room.isHost || room.state !== "PLAYING") return;
      if (m.gameMode === "teams") {
        if (winningTeam) {
          const teamMvp = m.players
            .filter(function (pl) { return pl.team === winningTeam; })
            .sort(function (a, b) { return (b.points || 0) - (a.points || 0); })[0] || survivors[0];
          hostFinishMatch(teamMvp, false, { winningTeam: winningTeam });
        } else {
          hostStartNextSequence();
        }
      } else if (m.gameMode === "raid") {
        if (survivors.length === 0) {
          hostFinishMatch(null, false, { raidVictory: false });
        } else {
          hostStartNextSequence();
        }
      } else if (survivors.length <= 1) {
        hostFinishMatch(survivors[0] || victim);
      } else {
        hostStartNextSequence();
      }
    }, 2200);
  }

  function hostLaunchMegaQuestion(megaQ, nextIdx, nextSeqNum) {
    if (!room || !room.isHost || !room.match || !megaQ) return false;
    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }
    if (nextSeqTimer) { clearTimeout(nextSeqTimer); nextSeqTimer = null; }
    cancelMegaBots();

    const m = room.match;
    recordSeenMegaId(megaQ.id);

    m._megaQuestionDone = true;
    m.isMegaRound = true;
    m.megaQuestionId = megaQ.id;
    m.megaRemainingSec = Math.ceil(MEGA_DURATION_MS / 1000);
    m.sequenceNum = nextSeqNum;
    m.passesInSeq = 0;
    m.speedMult = 1.0;
    m.modSpeedMult = 1.0;
    m.direction = 1;
    m.activeModifier = {
      id: "mega_question",
      icon: "🌟",
      title: "MEGA DOMANDA · -1 ♥ AGLI ALTRI!",
      desc: "Una sola risposta: chi indovina si salva, tutti gli altri -1 ♥! Se nessuno risponde, 0 ♥ persi.",
      color: "#ffe45e",
      sound: "jackpot",
      stageClass: "mod-mega",
      turnsLeft: 0
    };
    m._hadRoundMod = true;
    m._hadAnyModInSeq = true;
    m._roundsWithoutMod = 0;
    m._midEventsInSeq = 0;
    m.phase = "MOD_INTRO";
    m.introMs = MEGA_INTRO_MS;
    m.categoryId = null;
    m.prompt = megaQ.prompt;
    m.holderIndex = nextIdx;
    m.holderId = m.players[nextIdx].id;
    m.liveTypingText = "";
    m.usedCanonicalMap = Object.create(null);
    m.usedWordsList = [];
    m._fuseTotalMs = MEGA_DURATION_MS;
    m._fuseRemainingMs = MEGA_DURATION_MS;
    m.heat = 0.08;
    m.ghostOffer = null;

    const megaSeqPayload = {
      type: "NEW_SEQUENCE",
      sequenceNum: m.sequenceNum,
      phase: "MOD_INTRO",
      introMs: MEGA_INTRO_MS,
      isMegaRound: true,
      megaQuestionId: m.megaQuestionId,
      megaRemainingSec: m.megaRemainingSec,
      categoryId: null,
      prompt: m.prompt,
      holderIndex: m.holderIndex,
      holderId: m.holderId,
      speedMult: 1.0,
      modSpeedMult: 1.0,
      direction: 1,
      activeModifier: Object.assign({}, m.activeModifier),
      ghostOffer: null
    };

    applyNewSequenceEvent(megaSeqPayload);
    broadcastRoomPacket(megaSeqPayload);
    hostScheduleModIntroResume(MEGA_INTRO_MS);
    return true;
  }

  function hostForceMegaQuestion(query) {
    if (!window.AstroMega) {
      console.warn("[ASTROLION] Modulo Mega Domande non caricato.");
      return false;
    }

    if (typeof query === "string" && (query.trim().toLowerCase() === "list" || query.trim() === "?")) {
      const rows = window.AstroMega.QUESTIONS.map(function (q) {
        return { id: q.id, diff: q.difficulty, pack: q.pack, prompt: q.prompt };
      });
      if (console.table) console.table(rows);
      else console.log(rows);
      return rows.map(function (r) { return r.id; });
    }

    if (!room || room.state !== "PLAYING" || !room.match) {
      console.warn("[ASTROLION] Avvia prima una partita per forzare una Mega Domanda.");
      return false;
    }
    if (!room.isHost) {
      console.warn("[ASTROLION] Solo l'host della stanza può forzare una Mega Domanda.");
      return false;
    }

    const m = room.match;
    if (m.phase === "MEGA_WON" || m.phase === "ENDED") {
      console.warn("[ASTROLION] La partita è già terminata.");
      return false;
    }

    const aliveCount = m.players.filter(function (p) { return p.alive; }).length;
    if (aliveCount < 2) {
      console.warn("[ASTROLION] Servono almeno 2 giocatori in vita per la Mega Domanda.");
      return false;
    }

    let megaQ = null;
    if (typeof query === "string" && query.trim()) {
      const qStr = query.trim().toLowerCase();
      megaQ = window.AstroMega.getMegaQuestionById(qStr) ||
        window.AstroMega.QUESTIONS.find(function (q) {
          return q.id.toLowerCase().indexOf(qStr) !== -1 || q.prompt.toLowerCase().indexOf(qStr) !== -1;
        }) || null;
      if (!megaQ) {
        console.warn("[ASTROLION] Mega Domanda non trovata per «" + query + "». Usa forceMega('list') per vedere gli ID.");
        return false;
      }
    } else {
      megaQ = pickNextMegaQuestion(room.settings.pack, room.settings.qDiff);
    }

    if (!megaQ) return false;
    const nextIdx = (m.players[m.holderIndex] && m.players[m.holderIndex].alive)
      ? m.holderIndex
      : getNextAliveIndex(m.holderIndex, 1, 1);

    hostLaunchMegaQuestion(megaQ, nextIdx, m.sequenceNum + 1);
    console.log("🌟 [ASTROLION] Mega Domanda forzata:", megaQ.id, "—", megaQ.prompt);
    return { ok: true, id: megaQ.id, prompt: megaQ.prompt };
  }

  const ALL_MODIFIERS_META = [
    { id: "blackout",          kind: "round",   icon: "🙈", title: "PAROLE NASCOSTE",                   desc: "Risposte già usate oscurate: vai a memoria!" },
    { id: "heal_hunt",         kind: "round",   icon: "💚", title: "RISPOSTA RARA = +1 ♥",              desc: "Prima risposta da 60+ pt cura +1 vita (o +50 pt)" },
    { id: "common_boomerang",  kind: "round",   icon: "⚠️", title: "PAROLA BANALE = TOCCA ANCORA A TE", desc: "Se dai una risposta Comune (10 pt) devi risponderne un'altra!" },
    { id: "hidden_fuse",       kind: "round",   icon: "💣", title: "MICCIA NASCOSTA",                   desc: "La bomba non cambia colore né accelera i beep: tensione pura!" },
    { id: "no_buffer",         kind: "round",   icon: "⏳", title: "NIENTE SCUDO 8 SECONDI",            desc: "Passando la bomba il tempo residuo NON si rialza a 8 secondi!" },
    { id: "rare_shield",       kind: "round",   icon: "🛡️", title: "RISPOSTA RARA = SCUDO",             desc: "Con una risposta Molto Rara (85+) pari la tua prossima esplosione!" },
    { id: "forbid_letter",     kind: "round",   icon: "🚫", title: "VIETATA UNA LETTERA",               desc: "Niente risposte che iniziano con la lettera vietata (opz: lettera)" },
    { id: "min_len_7",         kind: "round",   icon: "📏", title: "MINIMO 7 LETTERE",                  desc: "Valgono solo risposte lunghe almeno 7 lettere!" },
    { id: "max_len_6",         kind: "round",   icon: "🤏", title: "MASSIMO 6 LETTERE",                 desc: "Valgono solo risposte corte da massimo 6 lettere!" },
    { id: "must_contain_char", kind: "round",   icon: "🔤", title: "DEVE CONTENERE UNA LETTERA",        desc: "Ogni risposta deve contenere una lettera scelta (opz: lettera)" },
    { id: "no_common",         kind: "round",   icon: "🎯", title: "VIETATE LE RISPOSTE BANALI",        desc: "Le risposte Comuni (10) e Scontate (15) non valgono: serve 30+!" },
    { id: "random_target",     kind: "round",   icon: "🎲", title: "TURNI A CASO",                      desc: "La bomba salta su un giocatore casuale!" },
    { id: "reverse",           kind: "round",   icon: "🔄", title: "GIRO AL CONTRARIO",                 desc: "Inverte il senso di rotazione della bomba!" },
    { id: "critical_bomb",     kind: "round",   icon: "☠️", title: "BOMBA -2 VITE",                     desc: "Se esplode toglie 2 ♥ invece di 1!" },
    { id: "mistake_penalty",   kind: "round",   icon: "⏰", title: "ERRORE = -2s MICCIA",               desc: "Ogni risposta sbagliata o già usata brucia 2 secondi di miccia!" },
    { id: "growing_len",       kind: "round",   icon: "📏", title: "SEMPRE PIÙ LUNGA",                  desc: "Ogni risposta deve essere lunga almeno quanto la precedente!" },
    { id: "escalate_round",    kind: "round",   icon: "🔥", title: "TURBO CRESCENTE",                   desc: "Ogni passaggio accelera la miccia di +0.25x fino a 3.0x!" },
    { id: "turbo",             kind: "temp",    icon: "⚡", title: "BOMBA VELOCE 1.55x",                desc: "La miccia corre molto più veloce (3 turni)!" },
    { id: "freeze",            kind: "temp",    icon: "🧊", title: "BOMBA LENTA 0.55x",                 desc: "La miccia rallenta quasi a metà (3 turni)!" },
    { id: "zero_g",            kind: "temp",    icon: "🙃", title: "ARENA CAPOVOLTA",                   desc: "Schermo a testa in giù a 180° (3 turni)!" },
    { id: "double_answer",     kind: "temp",    icon: "⚡", title: "2 RISPOSTE PER PASSARE",            desc: "Servono 2 parole valide di fila per passare la bomba (3 turni)!" },
    { id: "password_input",    kind: "temp",    icon: "🔒", title: "SCRITTURA NASCOSTA (••••)",         desc: "Mentre scrivi vedi solo pallini (3 turni)!" },
    { id: "no_backspace",      kind: "temp",    icon: "🚫", title: "VIETATO CANCELLARE",                desc: "Tasto Backspace bloccato: svuota tutto o invia così (3 turni)!" },
    { id: "mirror_input",      kind: "temp",    icon: "🔮", title: "SCRITTURA SPECCHIATA",              desc: "Casella di testo allo specchio orizzontale (3 turni)!" },
    { id: "hunt_leader",       kind: "temp",    icon: "👑", title: "TUTTI CONTRO IL LEADER",            desc: "La bomba rimbalza sempre verso il primo in classifica (4 turni)!" },
    { id: "swap_prompt",       kind: "instant", icon: "🌀", title: "CAMBIO DOMANDA AL VOLO",            desc: "Cambia subito la domanda del round azzerando le parole usate!" },
    { id: "shuffle_seats",     kind: "instant", icon: "🔀", title: "TUTTI MESCOLATI",                   desc: "Rimescola subito le posizioni dei giocatori sul cerchio (3+ giocatori)!" },
    { id: "hyper_skip",        kind: "instant", icon: "🦘", title: "SALTA UN GIOCATORE",                desc: "Sposta subito la bomba saltando un giocatore!" },
    { id: "boomerang",         kind: "instant", icon: "🪃", title: "TOCCA ANCORA A TE",                 desc: "Rimbalza la bomba sul giocatore attuale!" },
    { id: "fuse_dice",         kind: "instant", icon: "🎲", title: "DADO DELLA MICCIA",                 desc: "Tira un dado cosmico: 50% +5s di respiro, 50% -4s (opz: '+' o '-')!" }
  ];

  function hostForceModifier(query, extraArg) {
    if (typeof query === "string" && (query.trim().toLowerCase() === "list" || query.trim() === "?")) {
      const rows = ALL_MODIFIERS_META.map(function (item) {
        return { id: item.id, tipo: item.kind, titolo: item.icon + " " + item.title, effetto: item.desc };
      });
      if (console.table) console.table(rows);
      else console.log(rows);
      console.log("💡 Usa forceMod('off') per rimuovere il modificatore attivo, oppure forceMod() per uno casuale.");
      return rows.map(function (r) { return r.id; });
    }

    if (!room || room.state !== "PLAYING" || !room.match) {
      console.warn("[ASTROLION] Avvia prima una partita per forzare un modificatore.");
      return false;
    }
    if (!room.isHost) {
      console.warn("[ASTROLION] Solo l'host della stanza può forzare un modificatore.");
      return false;
    }

    const m = room.match;
    if (m.phase === "MEGA_WON" || m.phase === "ENDED") {
      console.warn("[ASTROLION] La partita è già terminata.");
      return false;
    }
    if (m.isMegaRound) {
      console.warn("[ASTROLION] Mega Domanda in corso! Attendi che finisca prima di forzare un modificatore.");
      return false;
    }

    // Rimozione manuale: forceMod("off") / forceMod("clear") / forceMod("none") / forceMod(null)
    if (query === null || (typeof query === "string" && /^(off|none|clear|reset|stop)$/i.test(query.trim()))) {
      if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }
      m.activeModifier = null;
      m.direction = 1;
      m.modSpeedMult = 1.0;
      let resumeTurn = false;
      if (m.phase === "MOD_INTRO") {
        resumeTurn = true;
        applyTurnResumeEvent({
          sequenceNum: m.sequenceNum,
          holderIndex: m.holderIndex,
          holderId: m.holderId
        });
        scheduleBotIfNeeded();
      } else {
        updateModifierUI();
        updateHolderStripUI();
      }
      broadcastRoomPacket({
        type: "MODIFIER_SYNC",
        modifiersEnabled: !!m.modifiersEnabled,
        activeModifier: null,
        direction: 1,
        modSpeedMult: 1.0,
        resumeTurn: resumeTurn
      });
      console.log("🧹 [ASTROLION] Modificatore attivo rimosso.");
      return { ok: true, id: "off" };
    }

    let chosenMeta = null;
    if (typeof query === "string" && query.trim()) {
      const qStr = query.trim().toLowerCase();
      chosenMeta = ALL_MODIFIERS_META.find(function (x) { return x.id === qStr; }) ||
        ALL_MODIFIERS_META.find(function (x) {
          return x.id.indexOf(qStr) !== -1 || x.title.toLowerCase().indexOf(qStr) !== -1;
        }) || null;
      if (!chosenMeta) {
        console.warn("[ASTROLION] Modificatore non trovato per «" + query + "». Usa forceMod('list') per vedere i " + ALL_MODIFIERS_META.length + " ID.");
        return false;
      }
    } else {
      const currentId = m.activeModifier ? m.activeModifier.id : null;
      const eligible = ALL_MODIFIERS_META.filter(function (x) {
        if (x.id === currentId) return false;
        if (x.id === "shuffle_seats" && m.players.length < 3) return false;
        return true;
      });
      chosenMeta = eligible[Math.floor(Math.random() * eligible.length)] || ALL_MODIFIERS_META[0];
    }

    const chosen = chosenMeta.id;
    if (chosen === "shuffle_seats" && m.players.length < 3) {
      console.warn("[ASTROLION] Servono almeno 3 giocatori nella stanza per 'shuffle_seats'.");
      return false;
    }

    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }
    if (nextSeqTimer) { clearTimeout(nextSeqTimer); nextSeqTimer = null; }
    cancelMegaBots();

    const customLetter = (typeof extraArg === "string" && /^[a-z]$/i.test(extraArg.trim()))
      ? extraArg.trim().toLowerCase()
      : null;

    // Ripristina velocità e direzione prima di applicare il nuovo modificatore (eccetto reverse che inverte)
    m.modSpeedMult = 1.0;
    if (chosen !== "reverse") m.direction = 1;

    let overlayIcon = chosenMeta.icon;
    let overlayTitle = chosenMeta.title;
    let overlayDesc = chosenMeta.desc;
    let overlayColor = "#22e6ff";
    let overlaySound = "default";
    let introMs = MOD_MID_INTRO_MS;
    let swappedCategory = null;
    let shuffledPlayerIds = null;
    let fuseDice = null;

    if (chosen === "blackout") {
      m.activeModifier = { id: "blackout", icon: "🙈", title: "PAROLE NASCOSTE", desc: "Risposte già usate oscurate: vai a memoria!", color: "#5b7aff", sound: "default", stageClass: "", turnsLeft: 0 };
    } else if (chosen === "heal_hunt") {
      m.activeModifier = { id: "heal_hunt", icon: "💚", title: "RISPOSTA RARA = +1 ♥", desc: "Prima risposta da 60+ pt cura +1 vita (o +50 pt)", color: "#12f29d", sound: "heal", stageClass: "", turnsLeft: 0, healedDone: false };
    } else if (chosen === "common_boomerang") {
      m.activeModifier = { id: "common_boomerang", icon: "⚠️", title: "PAROLA BANALE = TOCCA ANCORA A TE", desc: "Se dai una risposta Comune (10 pt) devi risponderne un'altra!", color: "#ffc425", sound: "danger", stageClass: "", turnsLeft: 0 };
    } else if (chosen === "hidden_fuse") {
      m.activeModifier = { id: "hidden_fuse", icon: "💣", title: "MICCIA NASCOSTA", desc: "La bomba non cambia colore né accelera i beep: tensione pura!", color: "#94a3b8", sound: "danger", stageClass: "mod-hidden-fuse", turnsLeft: 0 };
    } else if (chosen === "no_buffer") {
      m.activeModifier = { id: "no_buffer", icon: "⏳", title: "NIENTE SCUDO 8 SECONDI", desc: "Passando la bomba il tempo residuo NON si rialza a 8 secondi!", color: "#fb7185", sound: "danger", stageClass: "mod-no-buffer", turnsLeft: 0 };
    } else if (chosen === "rare_shield") {
      m.activeModifier = { id: "rare_shield", icon: "🛡️", title: "RISPOSTA RARA = SCUDO", desc: "Con una risposta Molto Rara (85+) pari la tua prossima esplosione!", color: "#22e6ff", sound: "heal", stageClass: "", turnsLeft: 0 };
    } else if (chosen === "forbid_letter") {
      const ch = customLetter || pickForbiddenLetterForCategory(m.categoryId) || "s";
      const up = ch.toUpperCase();
      m.activeModifier = { id: "forbid_letter", icon: "🚫", title: "VIETATA LA LETTERA " + up, desc: "Niente risposte che iniziano con «" + up + "»!", color: "#ff3370", sound: "danger", stageClass: "", letter: ch, turnsLeft: 0 };
    } else if (chosen === "min_len_7") {
      m.activeModifier = { id: "min_len_7", icon: "📏", title: "MINIMO 7 LETTERE", desc: "Valgono solo risposte lunghe almeno 7 lettere!", color: "#22e6ff", sound: "default", stageClass: "", turnsLeft: 0 };
    } else if (chosen === "max_len_6") {
      m.activeModifier = { id: "max_len_6", icon: "🤏", title: "MASSIMO 6 LETTERE", desc: "Valgono solo risposte corte da massimo 6 lettere!", color: "#ffc425", sound: "default", stageClass: "", turnsLeft: 0 };
    } else if (chosen === "must_contain_char") {
      const stats = getCategoryModifierStats(m.categoryId);
      const req = customLetter || stats.requiredChar || "r";
      const reqUp = req.toUpperCase();
      m.activeModifier = { id: "must_contain_char", icon: "🔤", title: "DEVE CONTENERE LA «" + reqUp + "»", desc: "Ogni risposta deve contenere la lettera «" + reqUp + "»!", color: "#df57f7", sound: "default", stageClass: "", requiredChar: req, turnsLeft: 0 };
    } else if (chosen === "no_common") {
      m.activeModifier = { id: "no_common", icon: "🎯", title: "VIETATE LE RISPOSTE BANALI", desc: "Le risposte Comuni (10) e Scontate (15) non valgono: serve 30+!", color: "#ff3370", sound: "danger", stageClass: "", turnsLeft: 0 };
    } else if (chosen === "random_target") {
      m.activeModifier = { id: "random_target", icon: "🎲", title: "TURNI A CASO", desc: "La bomba salta su un giocatore casuale!", color: "#22e6ff", sound: "default", stageClass: "", turnsLeft: 0 };
    } else if (chosen === "reverse") {
      m.direction = -(m.direction || 1);
      m.activeModifier = { id: "reverse", icon: "🔄", title: "GIRO AL CONTRARIO", desc: m.direction === -1 ? "La bomba gira in senso antiorario!" : "Senso orario ripristinato!", color: "#df57f7", sound: "default", stageClass: m.direction === -1 ? "mod-reverse" : "", turnsLeft: 0 };
    } else if (chosen === "critical_bomb") {
      m.activeModifier = { id: "critical_bomb", icon: "☠️", title: "BOMBA -2 VITE", desc: "Se esplode toglie 2 ♥ invece di 1!", color: "#ff3370", sound: "danger", stageClass: "mod-critical", turnsLeft: 0 };
    } else if (chosen === "turbo") {
      m.modSpeedMult = 1.55;
      m.activeModifier = { id: "turbo", icon: "⚡", title: "BOMBA VELOCE 1.55x", desc: "La miccia corre molto più veloce!", color: "#ff8c24", sound: "danger", stageClass: "mod-turbo", turnsLeft: 3 };
    } else if (chosen === "freeze") {
      m.modSpeedMult = 0.55;
      m.activeModifier = { id: "freeze", icon: "🧊", title: "BOMBA LENTA 0.55x", desc: "La miccia rallenta quasi a metà!", color: "#67e8f9", sound: "freeze", stageClass: "mod-freeze", turnsLeft: 3 };
    } else if (chosen === "zero_g") {
      m.activeModifier = { id: "zero_g", icon: "🙃", title: "ARENA CAPOVOLTA", desc: "Schermo a testa in giù a 180°!", color: "#df57f7", sound: "default", stageClass: "mod-zero-g", turnsLeft: 3 };
    } else if (chosen === "double_answer") {
      m.activeModifier = { id: "double_answer", icon: "⚡", title: "2 RISPOSTE PER PASSARE", desc: "Servono 2 parole valide di fila per passare la bomba!", color: "#ffc425", sound: "danger", stageClass: "", turnsLeft: 3, comboLeft: 2 };
    } else if (chosen === "password_input") {
      m.activeModifier = { id: "password_input", icon: "🔒", title: "SCRITTURA NASCOSTA (••••)", desc: "Mentre scrivi vedi solo pallini: fidati della tastiera!", color: "#df57f7", sound: "default", stageClass: "", turnsLeft: 3 };
    } else if (chosen === "hunt_leader") {
      const leaderIdx = findLeaderAliveIndex(m.players);
      const leaderName = m.players[leaderIdx] ? m.players[leaderIdx].name : "il leader";
      m.activeModifier = { id: "hunt_leader", icon: "👑", title: "TUTTI CONTRO IL LEADER", desc: "La bomba rimbalza sempre verso " + leaderName + "!", color: "#ffc425", sound: "danger", stageClass: "mod-leader", turnsLeft: 4 };
    } else if (chosen === "swap_prompt") {
      m.activeModifier = null;
      const newCat = pickNextCategory(m.categoryId);
      if (newCat) {
        m.categoryId = newCat.id;
        m.prompt = newCat.prompt;
        m.usedCanonicalMap = Object.create(null);
        m.usedWordsList = [];
        swappedCategory = { categoryId: newCat.id, prompt: newCat.prompt };
        overlayDesc = newCat.prompt;
        overlayColor = "#22e6ff";
        overlaySound = "danger";
        introMs = 2800;
      }
    } else if (chosen === "shuffle_seats") {
      m.activeModifier = null;
      const curHolderId = m.holderId;
      shufflePlayersArray(m.players);
      shuffledPlayerIds = m.players.map(function (pl) { return pl.id; });
      const newIdx = m.players.findIndex(function (pl) { return pl.id === curHolderId; });
      if (newIdx !== -1) m.holderIndex = newIdx;
      overlayColor = "#12f29d";
    } else if (chosen === "hyper_skip") {
      m.activeModifier = null;
      const skippedIdx = getNextAliveIndex(m.holderIndex, m.direction || 1, 1);
      const skippedName = m.players[skippedIdx] ? m.players[skippedIdx].name : "";
      const targetIdx = getNextAliveIndex(m.holderIndex, m.direction || 1, 2);
      m.holderIndex = targetIdx;
      m.holderId = m.players[targetIdx].id;
      overlayDesc = "Saltato " + skippedName + "! Tocca a " + m.players[targetIdx].name + "!";
      overlayColor = "#12f29d";
    } else if (chosen === "boomerang") {
      m.activeModifier = null;
      const curName = m.players[m.holderIndex] ? m.players[m.holderIndex].name : "te";
      overlayDesc = "La bomba torna su " + curName + "! Rispondi ancora!";
      overlayColor = "#ffc425";
      overlaySound = "danger";
    } else if (chosen === "mistake_penalty") {
      m.activeModifier = { id: "mistake_penalty", icon: "⏰", title: "ERRORE = -2s MICCIA", desc: "Ogni risposta sbagliata o già usata brucia 2 secondi di miccia!", color: "#ff3370", sound: "danger", stageClass: "mod-danger-rule", turnsLeft: 0 };
    } else if (chosen === "growing_len") {
      const gStats = getCategoryModifierStats(m.categoryId);
      const gCap = Math.max(6, gStats.growingMaxLen || 8);
      m.activeModifier = { id: "growing_len", icon: "📏", title: "SEMPRE PIÙ LUNGA", desc: "Ogni risposta deve essere lunga almeno quanto la precedente!", color: "#22e6ff", sound: "default", stageClass: "mod-tech-rule", minLen: 0, maxCap: gCap, lastLen: 0, turnsLeft: 0 };
    } else if (chosen === "escalate_round") {
      m.activeModifier = { id: "escalate_round", icon: "🔥", title: "TURBO CRESCENTE", desc: "Ogni passaggio accelera la miccia di +0.25x fino a 3.0x!", color: "#ff6b00", sound: "danger", stageClass: "mod-turbo", step: 0.25, maxMult: 3.0, turnsLeft: 0 };
    } else if (chosen === "no_backspace") {
      m.activeModifier = { id: "no_backspace", icon: "🚫", title: "VIETATO CANCELLARE", desc: "Tasto Backspace bloccato! Svuota tutto o invia così!", color: "#ff5e9c", sound: "danger", stageClass: "mod-danger-rule", turnsLeft: 3 };
    } else if (chosen === "mirror_input") {
      m.activeModifier = { id: "mirror_input", icon: "🔮", title: "SCRITTURA SPECCHIATA", desc: "La casella di testo è allo specchio: scrivi normale e fidati!", color: "#38bdf8", sound: "default", stageClass: "mod-mirror", turnsLeft: 3 };
    } else if (chosen === "fuse_dice") {
      m.activeModifier = null;
      const signArg = (extraArg === "+" || extraArg === "-") ? extraArg : null;
      fuseDice = rollFuseDiceOutcome(m, signArg);
      overlayIcon = "🎲";
      overlayTitle = fuseDice.title;
      overlayDesc = fuseDice.desc;
      overlayColor = fuseDice.color;
      overlaySound = fuseDice.sound;
      introMs = 2300;
    }

    if (m.activeModifier) {
      overlayIcon = m.activeModifier.icon;
      overlayTitle = m.activeModifier.title;
      overlayDesc = m.activeModifier.desc;
      overlayColor = m.activeModifier.color;
      overlaySound = m.activeModifier.sound;
    }

    if (!fuseDice && m._fuseRemainingMs < 6000) m._fuseRemainingMs = 6000;
    m.phase = "MOD_INTRO";
    m.liveTypingText = "";
    m._lastModId = chosen;
    m._hadAnyModInSeq = true;

    const forcedPkt = {
      type: "FORCED_MODIFIER",
      modId: chosen,
      icon: overlayIcon,
      title: overlayTitle,
      desc: overlayDesc,
      color: overlayColor,
      sound: overlaySound,
      introMs: introMs,
      activeModifier: m.activeModifier ? Object.assign({}, m.activeModifier) : null,
      direction: m.direction || 1,
      modSpeedMult: m.modSpeedMult || 1.0,
      holderIndex: m.holderIndex,
      holderId: m.holderId,
      swappedCategory: swappedCategory,
      shuffledPlayerIds: shuffledPlayerIds,
      fuseDice: fuseDice
    };

    applyForcedModifierEvent(forcedPkt);
    broadcastRoomPacket(forcedPkt);
    hostScheduleModIntroResume(introMs);
    console.log("🎲 [ASTROLION] Modificatore forzato:", chosen, "—", overlayTitle);
    return { ok: true, id: chosen, title: overlayTitle };
  }

  function hostStartNextSequence() {
    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }
    if (nextSeqTimer) { clearTimeout(nextSeqTimer); nextSeqTimer = null; }
    cancelMegaBots();
    const m = room.match;
    const nextIdx = m.players[m.holderIndex].alive ? m.holderIndex : getNextAliveIndex(m.holderIndex, 1, 1);
    const nextSeqNum = m.sequenceNum + 1;
    const aliveCount = m.players.filter(function (p) { return p.alive; }).length;

    const hasGhostPick = !!resolveGhostOfferWinner(m.ghostOffer);

    // Raro evento speciale: 🌟 MEGA DOMANDA a risposta unica (dal round 2+, max 1 a partita, mai se i fantasmi hanno scelto un modificatore)
    const shouldTriggerMega =
      m.modifiersEnabled &&
      !hasGhostPick &&
      !m._megaQuestionDone &&
      nextSeqNum >= 2 &&
      aliveCount >= 2 &&
      window.AstroMega &&
      Math.random() <= MEGA_CHANCE;

    if (shouldTriggerMega) {
      const megaQ = pickNextMegaQuestion(room.settings.pack, room.settings.qDiff);
      if (megaQ) {
        hostLaunchMegaQuestion(megaQ, nextIdx, nextSeqNum);
        return;
      }
    }

    const cat = pickNextCategory(m.categoryId);
    const newFuse = rollHiddenFuseMs(nextSeqNum);
    const prevHadAnyMod = !!m._hadAnyModInSeq;
    const roundsDry = prevHadAnyMod ? 0 : (m._roundsWithoutMod || 0);
    let nextMod = null;
    const prevGhostPick = resolveGhostOfferWinner(m.ghostOffer);
    m.ghostOffer = null;
    if (prevGhostPick && m.modifiersEnabled) {
      nextMod = buildGhostModifierById(prevGhostPick.modId);
      if (nextMod) {
        if (nextMod.id === "growing_len") {
          const gStats = getCategoryModifierStats(cat.id);
          nextMod.maxCap = Math.max(6, gStats.growingMaxLen || 8);
        }
        nextMod.chosenByGhosts = true;
        nextMod.ghostVoterName = prevGhostPick.voterName || "Fantasmi";
      }
    }
    if (!nextMod) {
      nextMod = rollRoundModifier(m.players, cat.id, m._lastModId, m.modifiersEnabled, nextSeqNum, roundsDry, !!m._hadRoundMod);
    }
    const nextDir = (nextMod && nextMod.id === "reverse") ? -1 : 1;
    const nextPhase = nextMod ? "MOD_INTRO" : "TURN";

    m.isMegaRound = false;
    m.megaQuestionId = null;
    m.megaRemainingSec = 0;
    m.sequenceNum = nextSeqNum;
    m.passesInSeq = 0;
    m._botPowerCheckedKey = "";
    m._teamHealDone = { cyan: false, red: false };
    m.speedMult = computeEscalationSpeed(room.settings.fuse, m.sequenceNum, 0);
    m.modSpeedMult = (nextMod && nextMod.id === "turbo") ? 1.55 : 1.0;
    m.direction = nextDir;
    m.activeModifier = nextMod;
    if (nextMod) m._lastModId = nextMod.id;
    m._lastMidModPass = 0;
    m._hadAnyModPrevSeq = prevHadAnyMod;
    m._hadRoundMod = !!nextMod;
    m._hadAnyModInSeq = !!nextMod;
    m._roundsWithoutMod = nextMod ? 0 : (roundsDry + 1);
    m._midEventsInSeq = 0;
    m.phase = nextPhase;
    m.introMs = nextMod ? MOD_ROUND_INTRO_MS : 0;
    m.categoryId = cat.id;
    m.prompt = cat.prompt;
    m.holderIndex = nextIdx;
    m.holderId = m.players[nextIdx].id;
    m.liveTypingText = "";
    m.usedCanonicalMap = Object.create(null);
    m.usedWordsList = [];
    m._fuseTotalMs = newFuse;
    m._fuseRemainingMs = newFuse;
    m.heat = 0.08;
    m.lastSenderId = null;
    m.radarJamTargetId = null;
    m.stasisUntilMs = 0;
    m.stasisUntilLocal = 0;
    m.recycleActiveForId = null;
    m._botOffTurnPowerKey = "";

    // 1. Assegna nuovi Poteri casuali per questo round (se non usati nel round prima, si perdono!)
    const roundPowers = hostRollRoundPowers(m);
    // 2. Eventualmente (casualmente, non ogni round!) proponi 3 modificatori ai Fantasmi
    hostRollGhostOfferForRound(m);

    const seqPayload = {
      type: "NEW_SEQUENCE",
      sequenceNum: m.sequenceNum,
      phase: m.phase,
      introMs: m.introMs,
      categoryId: m.categoryId,
      prompt: m.prompt,
      holderIndex: m.holderIndex,
      holderId: m.holderId,
      speedMult: m.speedMult,
      modSpeedMult: m.modSpeedMult,
      direction: m.direction,
      activeModifier: m.activeModifier ? Object.assign({}, m.activeModifier) : null,
      roundPowers: roundPowers,
      ghostOffer: m.ghostOffer ? JSON.parse(JSON.stringify(m.ghostOffer)) : null
    };

    applyNewSequenceEvent(seqPayload);
    broadcastRoomPacket(seqPayload);
    if (nextPhase === "MOD_INTRO") {
      hostScheduleModIntroResume(MOD_ROUND_INTRO_MS);
    } else {
      scheduleBotIfNeeded();
    }
  }

  function hostHandlePlayerDisconnectInMatch(peerId) {
    if (!room || !room.match) return;
    const m = room.match;
    const idx = m.players.findIndex(function (p) { return p.id === peerId; });
    if (idx === -1 || !m.players[idx].alive) return;

    m.players[idx].hearts = 0;
    m.players[idx].alive = false;
    m.eliminationCounter++;
    m.players[idx].eliminatedOrder = m.eliminationCounter;

    const survivors = m.players.filter(function (p) { return p.alive; });
    if (survivors.length <= 1) {
      hostFinishMatch(survivors[0]);
    } else if (m.holderId === peerId && !m.isMegaRound) {
      hostStartNextSequence();
    }
  }

  function hostFinishMatch(winner, wonByMega, extraMeta) {
    if (!room || !room.isHost || !room.match) return;
    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }
    if (nextSeqTimer) { clearTimeout(nextSeqTimer); nextSeqTimer = null; }
    cancelMegaBots();
    const m = room.match;
    const meta = extraMeta || {};
    const gameMode = m.gameMode || "ffa";
    m.phase = "ENDED";
    room.state = "RESULTS";

    const standings = m.players.slice().sort(function (a, b) {
      if (gameMode === "raid") {
        if ((b.bossDamage || 0) !== (a.bossDamage || 0)) return (b.bossDamage || 0) - (a.bossDamage || 0);
        return (b.points || 0) - (a.points || 0);
      }
      if (gameMode === "teams" && meta.winningTeam) {
        const aWin = a.team === meta.winningTeam;
        const bWin = b.team === meta.winningTeam;
        if (aWin !== bWin) return aWin ? -1 : 1;
        return (b.points || 0) - (a.points || 0);
      }
      if (!!a.megaWinner !== !!b.megaWinner) return a.megaWinner ? -1 : 1;
      if (a.alive !== b.alive) return a.alive ? -1 : 1;
      if (a.eliminatedOrder !== b.eliminatedOrder) return b.eliminatedOrder - a.eliminatedOrder;
      return b.points - a.points;
    });

    // Aggiorna classifica cumulativa Coppa / Scalata Galattica se attiva (con delta posizioni & Finale x1.5!)
    let cupSnapshot = null;
    if (room.cup && room.cup.active) {
      const cup = room.cup;
      const prevRankOrder = Object.keys(cup.scores).map(function (k) { return cup.scores[k]; }).sort(function (a, b) {
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (gameMode === "raid" && b.bossDamage !== a.bossDamage) return b.bossDamage - a.bossDamage;
        return b.points - a.points;
      });
      const prevRankById = Object.create(null);
      const prevPtsById = Object.create(null);
      prevRankOrder.forEach(function (entry, idx) {
        prevRankById[entry.id] = idx + 1;
        prevPtsById[entry.id] = gameMode === "raid" ? (entry.bossDamage || 0) : (entry.points || 0);
      });

      const isFinaleStage = cup.currentStage >= cup.totalStages;
      const stageMult = isFinaleStage ? 1.5 : 1.0;

      m.players.forEach(function (p) {
        if (!cup.scores[p.id]) {
          cup.scores[p.id] = { id: p.id, name: p.name, avatar: p.avatar, team: p.team || "cyan", wins: 0, points: 0, bossDamage: 0 };
        }
        const entry = cup.scores[p.id];
        entry.name = p.name;
        entry.avatar = p.avatar;
        entry.team = p.team || "cyan";

        let wonStage = false;
        if (gameMode === "teams" && meta.winningTeam && p.team === meta.winningTeam) wonStage = true;
        else if (gameMode === "raid" && meta.raidVictory) wonStage = true;
        else if (gameMode === "ffa" && winner && winner.id === p.id) wonStage = true;

        const rawPtsGain = (p.points || 0) + (wonStage ? 100 : 0);
        const scaledPtsGain = Math.round(rawPtsGain * stageMult);
        const dmgGain = p.bossDamage || 0;

        entry.prevPoints = prevPtsById[p.id] || 0;
        entry.lastGain = gameMode === "raid" ? dmgGain : scaledPtsGain;
        entry.points += scaledPtsGain;
        entry.bossDamage += dmgGain;
        if (wonStage) entry.wins += 1;
      });

      if (gameMode === "teams" && meta.winningTeam) {
        cup.teamWins[meta.winningTeam] = (cup.teamWins[meta.winningTeam] || 0) + 1;
      }
      if (gameMode === "raid" && meta.raidVictory) {
        cup.raidWins = (cup.raidWins || 0) + 1;
      }

      const stageLabel = gameMode === "teams"
        ? (meta.winningTeam === "red" ? "Squadra Rossa" : "Squadra Ciano")
        : (gameMode === "raid" ? (meta.raidVictory ? "Raid Vinto!" : "Boss Vince") : (winner ? winner.name : "—"));
      cup.history.push({
        stage: cup.currentStage,
        stageName: getCupStageName(cup.currentStage, cup.totalStages),
        winnerLabel: stageLabel
      });

      cup.finished = cup.currentStage >= cup.totalStages;
      const cupRanking = Object.keys(cup.scores).map(function (k) { return cup.scores[k]; }).sort(function (a, b) {
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (gameMode === "raid" && b.bossDamage !== a.bossDamage) return b.bossDamage - a.bossDamage;
        return b.points - a.points;
      }).map(function (entry, newIdx) {
        const oldR = prevRankById[entry.id];
        return Object.assign({}, entry, {
          rankDelta: (cup.currentStage > 1 && oldR) ? (oldR - (newIdx + 1)) : 0
        });
      });

      const cupWinningTeam = gameMode === "teams"
        ? (cup.teamWins.cyan === cup.teamWins.red ? (meta.winningTeam || "cyan") : (cup.teamWins.cyan > cup.teamWins.red ? "cyan" : "red"))
        : null;

      cupSnapshot = {
        active: true,
        currentStage: cup.currentStage,
        totalStages: cup.totalStages,
        stageName: getCupStageName(cup.currentStage, cup.totalStages),
        nextStageName: !cup.finished ? getCupStageName(cup.currentStage + 1, cup.totalStages) : null,
        isFinaleStage: isFinaleStage,
        autoStartSec: !cup.finished ? CUP_AUTO_START_SEC : 0,
        finished: cup.finished,
        gameMode: gameMode,
        teamWins: Object.assign({}, cup.teamWins),
        raidWins: cup.raidWins || 0,
        history: cup.history.slice(),
        ranking: cupRanking,
        champion: cup.finished ? (cupRanking[0] || null) : null,
        winningTeam: cup.finished ? cupWinningTeam : null
      };
    }

    const seenRareKeys = Object.create(null);
    const rarestRanking = (m.rareAnswersLog || [])
      .slice()
      .sort(function (a, b) {
        if ((b.tier || 0) !== (a.tier || 0)) return (b.tier || 0) - (a.tier || 0);
        if ((b.points || 0) !== (a.points || 0)) return (b.points || 0) - (a.points || 0);
        return String(b.word || "").length - String(a.word || "").length;
      })
      .filter(function (item) {
        const key = (item.playerId || item.playerName) + "|" + String(item.word || "").toLowerCase();
        if (seenRareKeys[key]) return false;
        seenRareKeys[key] = true;
        return true;
      })
      .slice(0, 8);

    const overPayload = {
      type: "MATCH_OVER",
      winner: winner,
      wonByMega: !!wonByMega,
      gameMode: gameMode,
      winningTeam: meta.winningTeam || null,
      raidVictory: typeof meta.raidVictory === "boolean" ? meta.raidVictory : null,
      bossHpRemaining: m.bossHp || 0,
      bossMaxHp: m.bossMaxHp || 0,
      cup: cupSnapshot,
      standings: standings,
      totalPlayers: m.players.length,
      sequencesPlayed: m.sequenceNum,
      rarestInMatch: m.rarestInMatch,
      rarestRanking: rarestRanking,
      mode: room.mode
    };

    applyMatchOverEvent(overPayload);
    broadcastRoomPacket(overPayload);
  }

  function scheduleBotIfNeeded() {
    if (!room || !room.isHost || !room.match) return;
    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    const m = room.match;
    if (m.phase !== "TURN") return;
    const holder = m.players[m.holderIndex];
    if (!holder || !holder.isBot || !holder.alive) return;

    const botOpts = getActiveValidationOptions(m);

    cancelActiveBotFn = window.AstroBots.scheduleBotTurn({
      categoryId: m.categoryId,
      usedCanonicalMap: m.usedCanonicalMap,
      skill: holder.skill || room.settings.botSkill,
      speedMult: (m.speedMult || 1.0) * (m.modSpeedMult || 1.0),
      forbiddenInitial: botOpts.forbiddenInitial || null,
      minLen: botOpts.minLen || 0,
      maxLen: botOpts.maxLen || 0,
      requiredChar: botOpts.requiredChar || null,
      minTier: botOpts.minTier || 0,
      avoidTier10: !!botOpts.avoidTier10,
      onTyping: function (partial) {
        if (!room || !room.match || room.match.holderId !== holder.id) return;
        if (room.settings.liveTyping) {
          room.match.liveTypingText = partial;
          updateHolderStripUI();
          broadcastRoomPacket({
            type: "TYPING_SYNC",
            holderId: holder.id,
            text: partial
          });
        }
      },
      onSubmit: function (word) {
        hostProcessAnswerSubmission(holder.id, word);
      }
    });
  }

  // ==================== UI ARENA PULITA ====================
  function hideModIntroOverlay() {
    const ov = $("arena-mod-intro");
    if (ov) ov.classList.add("hidden");
  }

  function showModIntroOverlay(opts) {
    const ov = $("arena-mod-intro");
    const card = $("mod-intro-card");
    const fill = $("mod-intro-progress-fill");
    if (!ov || !card) return;

    const color = opts.color || "#df57f7";
    const dur = Math.max(800, opts.durationMs || MOD_ROUND_INTRO_MS);
    const isMegaOverlay = !!(room && room.match && room.match.isMegaRound) || String(opts.kicker || "").indexOf("RARISSIMO") !== -1;

    const kickerEl = $("mod-intro-kicker");
    if (kickerEl) {
      if (isMegaOverlay) {
        kickerEl.innerHTML = window.AstroIcons.emojifyText("🌟 EVENTO RARO", "px-icon-sm");
        kickerEl.classList.remove("hidden");
      } else if (room && room.match && room.match.activeModifier && room.match.activeModifier.cursedBy) {
        kickerEl.innerHTML = window.AstroIcons.emojifyText("🔮 MALEDIZIONE DI " + room.match.activeModifier.cursedBy.toUpperCase(), "px-icon-sm");
        kickerEl.classList.remove("hidden");
      } else {
        kickerEl.textContent = "";
        kickerEl.classList.add("hidden");
      }
    }
    $("mod-intro-icon").innerHTML = window.AstroIcons.imgHtml(opts.icon || "⚡", "px-icon-hero");
    $("mod-intro-title").innerHTML = window.AstroIcons.emojifyText(opts.title || "MODIFICATORE", "px-icon-md");
    $("mod-intro-title").style.color = color;
    $("mod-intro-desc").innerHTML = window.AstroIcons.emojifyText(opts.desc || "", "px-icon-xs");
    const hintEl = $("mod-intro-hint");
    if (hintEl) {
      hintEl.textContent = "";
      hintEl.classList.add("hidden");
    }
    card.style.borderColor = color;
    card.style.setProperty("--mod-accent", color);
    card.classList.toggle("is-mega-card", isMegaOverlay);

    const geo = getArenaGeometry();
    spawnShockwave(geo.cx, geo.cy, color, isMegaOverlay ? 360 : 260, isMegaOverlay ? 9.0 : 7.2, 4);
    triggerArenaFlash(color, isMegaOverlay ? 0.24 : 0.14);

    if (fill) {
      fill.style.transition = "none";
      fill.style.background = color;
      fill.style.transform = "scaleX(1)";
      void fill.offsetWidth;
      fill.style.transition = "transform " + dur + "ms linear";
      fill.style.transform = "scaleX(0)";
    }

    ov.classList.remove("mod-overlay-enter");
    card.classList.remove("mod-card-enter");
    ov.classList.remove("hidden");
    void card.offsetWidth;
    ov.classList.add("mod-overlay-enter");
    card.classList.add("mod-card-enter");
    window.AstroAudio.playModifier(opts.sound || "default");
  }

  function applyTurnResumeEvent(ev) {
    hideModIntroOverlay();
    if (!room || !room.match) return;
    const m = room.match;
    if (ev && typeof ev.holderIndex === "number") m.holderIndex = ev.holderIndex;
    if (ev && ev.holderId) m.holderId = ev.holderId;
    m.phase = "TURN";

    if (m.holderId) {
      const hRx = getSeatReaction(m.holderId);
      if (hRx) hRx.catchAt = fxNowMs();
    }
    if (m.holderId === window.AstroNet.peerId) {
      window.AstroAudio.playTurnAlert();
    }
    refreshArenaHUD();
    focusInputIfMyTurn();
  }

  function applyMegaStartEvent(ev) {
    hideModIntroOverlay();
    if (!room || !room.match) return;
    const m = room.match;
    m.phase = "MEGA_RACE";
    m.isMegaRound = true;
    m.megaRemainingSec = Math.ceil((ev.durationMs || MEGA_DURATION_MS) / 1000);
    m.heat = 0.08;
    $("input-answer").value = "";
    syncClearAnswerButton();
    $("answer-feedback").textContent = "";
    $("answer-feedback").className = "answer-feedback";

    const geo = getArenaGeometry();
    window.AstroAudio.playTurnAlert();
    spawnShockwave(geo.cx, geo.cy, "#ffe45e", 380, 9.8, 4);
    spawnShockwave(geo.cx, geo.cy, "#df57f7", 270, 6.8, 4);
    triggerArenaFlash("#ffe45e", 0.22);
    refreshArenaHUD();
    focusInputIfMyTurn();
  }

  function trimFloatingAnswerFeed() {
    const feed = $("arena-answer-feed");
    if (!feed) return;
    while (feed.children.length > 4) {
      feed.removeChild(feed.lastElementChild);
    }
  }

  function applyMegaSolvedEvent(ev) {
    hideModIntroOverlay();
    if (!room || !room.match) return;
    const m = room.match;
    m.phase = "MEGA_SOLVED";

    const winnerIdx = m.players.findIndex(function (pl) { return pl.id === ev.winnerId; });
    const winnerPlayer = winnerIdx !== -1 ? m.players[winnerIdx] : null;
    if (winnerPlayer && ev.playerStats) {
      winnerPlayer.answersCount = ev.playerStats.answersCount;
      winnerPlayer.points = ev.playerStats.points;
    }

    const entryEl = document.createElement("div");
    entryEl.className = "feed-entry feed-mega";
    entryEl.innerHTML =
      '<div class="feed-entry-top">' +
        '<span class="feed-word">' + escapeHtml(ev.answer) + '</span>' +
        '<span class="tier-pill t-mega">' + window.AstroIcons.imgHtml("mega_star", "px-icon-xs") + ' +' + (ev.points || 150) + '</span>' +
      '</div>' +
      '<small style="color:#ffe45e">' + escapeHtml(ev.winnerName) + '</small>';
    $("arena-answer-feed").prepend(entryEl);
    trimFloatingAnswerFeed();

    const geo = getArenaGeometry();
    spawnSupernovaParticles("#ffe45e");
    spawnShockwave(geo.cx, geo.cy, "#ffe45e", 420, 10.5, 5);
    spawnShockwave(geo.cx, geo.cy, "#ff3370", 300, 7.6, 4);
    triggerArenaFlash("#ffe45e", 0.30);

    if (winnerIdx !== -1) {
      if (winnerPlayer) {
        const wRx = getSeatReaction(winnerPlayer.id);
        if (wRx) {
          wRx.jumpAt = fxNowMs();
          wRx.jumpTier = 120;
        }
      }
      spawnSeatBurst(winnerIdx, "#ffe45e", 26);
      spawnFloatingCombatText(winnerIdx, "🌟 SALVO! +" + (ev.points || 150), "#ffe45e", true);
    }

    let anyDamaged = false;
    let myVictimInfo = null;
    const victims = Array.isArray(ev.victims) ? ev.victims : [];
    victims.forEach(function (v) {
      const vpIdx = m.players.findIndex(function (pl) { return pl.id === v.id; });
      const vp = vpIdx !== -1 ? m.players[vpIdx] : null;
      const prevH = vp ? vp.hearts : 0;
      if (vp) {
        vp.hearts = v.remainingHearts;
        if (v.shieldBlocked) vp.shield = false;
        if (v.eliminated) vp.alive = false;
        const vr = getSeatReaction(vp.id);
        if (vr) {
          if (v.shieldBlocked) {
            vr.shieldBlockAt = fxNowMs();
          } else {
            vr.hitAt = fxNowMs();
            vr.hitSeverity = 1.0;
            if (v.eliminated) vr.koAt = fxNowMs();
          }
        }
      }
      if (v.id === window.AstroNet.peerId) {
        myVictimInfo = v;
      }
      if (vpIdx !== -1) {
        const vSeat = getSeatCoords(vpIdx, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
        if (v.shieldBlocked) {
          spawnShieldShatterFX(vpIdx);
          spawnShockwave(vSeat.x, vSeat.y, "#12f29d", 170, 7.4, 4);
          spawnSeatBurst(vpIdx, "#12f29d", 20);
          spawnFloatingCombatText(vpIdx, "🛡️ PARATO!", "#12f29d", true);
        } else {
          anyDamaged = true;
          if (vp) spawnHeartBreakFX(vpIdx, prevH, v.remainingHearts, vp.maxHearts || 2);
          spawnShockwave(vSeat.x, vSeat.y, "#ff3370", 175, 7.2, 4);
          spawnSeatBurst(vpIdx, "#ff3370", 22);
          spawnFloatingCombatText(vpIdx, v.eliminated ? "💀 KO!" : "💥 -1 ♥", "#ff3370", true);
        }
      }
    });

    if (anyDamaged) {
      const tMega = fxNowMs();
      arenaFx.explodingAt = tMega;
      arenaFx.explodingDuration = 950;
      arenaFx.explodingUntil = tMega + 950;
      victims.forEach(function (v) {
        if (v.shieldBlocked) return;
        const vIdx = m.players.findIndex(function (pl) { return pl.id === v.id; });
        if (vIdx !== -1) {
          if (arenaFx.detonationArcs.length >= 6) arenaFx.detonationArcs.shift();
          arenaFx.detonationArcs.push({
            targetIdx: vIdx,
            color: "#ffe45e",
            startAt: tMega,
            duration: 280
          });
        }
      });
      if (profile.settings.shake) {
        const stage = $("orbital-stage-wrap");
        stage.classList.remove("screen-shake");
        void stage.offsetWidth;
        stage.classList.add("screen-shake");
      }
    }

    arenaFx.coreKickAt = fxNowMs();
    window.AstroAudio.playModifier("jackpot");
    if (myVictimInfo && myVictimInfo.eliminated) {
      window.AstroAudio.playEliminated();
    } else if (anyDamaged) {
      window.AstroAudio.playExplosion();
    }

    if (ev.teamHearts) {
      m.teamHearts = Object.assign({}, ev.teamHearts);
      if (!ev.shieldBlocked && ev.victimTeam) pulseTeamHudSide(ev.victimTeam);
    }
    if (typeof ev.bossHp === "number") m.bossHp = ev.bossHp;
    if (typeof ev.bossPhase === "number") m.bossPhase = ev.bossPhase;

    if (ev.raidBossDmg > 0) {
      const tHit = fxNowMs();
      arenaFx.bossHitAt = tHit;
      arenaFx.bossHitUntil = tHit + 450;
      if (winnerIdx !== -1) {
        const wSeat = getSeatCoords(winnerIdx, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
        const hdx = geo.cx - wSeat.x;
        const hdy = geo.cy - wSeat.y;
        const hLen = Math.max(1, Math.hypot(hdx, hdy));
        arenaFx.bossHitDirX = hdx / hLen;
        arenaFx.bossHitDirY = hdy / hLen;
      }
      triggerBossBarHitFlash();
      if (winnerIdx !== -1) {
        arenaFx.bossBeams.push({ fromIdx: winnerIdx, color: "#ffe45e", tier: 120, life: 28, maxLife: 28 });
        if (is3DRenderActive()) window.AstroVoxel3D.triggerBeam(winnerIdx, -1, "#ffe45e", 28);
      }
      arenaFx.floatingTexts.push({ x: geo.cx, y: geo.cy - 24, dy: 0, text: "🌟 -" + ev.raidBossDmg + " HP!", color: "#ffe45e", big: true, life: 64 });
      if (is3DRenderActive()) window.AstroVoxel3D.spawnFloatingTextAtSeat(-1, "🌟 -" + ev.raidBossDmg + " HP!", "#ffe45e", true);
      showArenaFloatingBanner(
        "🌟 " + escapeHtml(ev.winnerName) + " · «" + escapeHtml(ev.answer) + "» (-" + ev.raidBossDmg + " HP al Boss!)",
        "#ffe45e",
        2600
      );
    } else if (ev.teamDamaged) {
      const tName = ev.teamDamaged === "red" ? "Squadra Rossa" : "Squadra Ciano";
      showArenaFloatingBanner(
        "🌟 " + escapeHtml(ev.winnerName) + " · «" + escapeHtml(ev.answer) + "» (-1 ♥ a " + tName + "!)",
        "#ffe45e",
        2500
      );
    } else {
      showArenaFloatingBanner(
        "🌟 " + escapeHtml(ev.winnerName) + " · «" + escapeHtml(ev.answer) + "» (-1 ♥ agli altri!)",
        "#ffe45e",
        2500
      );
    }

    if (ev.winnerId === window.AstroNet.peerId) {
      $("input-answer").value = "";
      syncClearAnswerButton();
      $("answer-feedback").innerHTML = window.AstroIcons.emojifyText("🌟 ESATTA! Tutti gli altri -1 ♥", "px-icon-xs");
      $("answer-feedback").className = "answer-feedback ok";
    } else if (myVictimInfo) {
      $("answer-feedback").innerHTML = window.AstroIcons.emojifyText(
        myVictimInfo.shieldBlocked
          ? "🛡️ Scudo! Vita salvata!"
          : (myVictimInfo.eliminated ? "💀 Eliminato! (" + ev.winnerName + ")" : "💥 -1 ♥ (" + ev.winnerName + " ha indovinato)"),
        "px-icon-xs"
      );
      $("answer-feedback").className = myVictimInfo.shieldBlocked ? "answer-feedback ok" : "answer-feedback err";
    }
    refreshArenaHUD();
  }

  function applyMegaTimeoutEvent(ev) {
    hideModIntroOverlay();
    if (!room || !room.match) return;
    const m = room.match;
    m.phase = "MEGA_TIMEOUT";
    m.megaRemainingSec = 0;

    if (typeof ev.bossHp === "number") m.bossHp = ev.bossHp;
    window.AstroAudio.playReject();
    showArenaFloatingBanner(
      ev.bossHeal > 0
        ? "⏰ Era: «" + escapeHtml(ev.answer || "—") + "» · Il Boss recupera +" + ev.bossHeal + " HP!"
        : "⏰ Era: «" + escapeHtml(ev.answer || "—") + "» · 0 ♥ persi",
      "#ffc425",
      2500
    );
    $("answer-feedback").textContent = "";
    $("answer-feedback").className = "answer-feedback";
    refreshArenaHUD();
  }

  function applyForcedModifierEvent(ev) {
    if (!room || !room.match) return;
    const m = room.match;

    if (Array.isArray(ev.shuffledPlayerIds) && ev.shuffledPlayerIds.length === m.players.length) {
      const byId = Object.create(null);
      m.players.forEach(function (pl) { byId[pl.id] = pl; });
      const reordered = [];
      ev.shuffledPlayerIds.forEach(function (id) {
        if (byId[id]) reordered.push(byId[id]);
      });
      if (reordered.length === m.players.length) {
        m.players = reordered;
      }
    }

    if (ev.swappedCategory && ev.swappedCategory.categoryId) {
      m.categoryId = ev.swappedCategory.categoryId;
      m.prompt = ev.swappedCategory.prompt;
      recordSeenCategoryId(ev.swappedCategory.categoryId);
      m.usedCanonicalMap = Object.create(null);
      m.usedWordsList = [];
      lastRenderedUsedSig = "";
      $("used-answers-list").innerHTML = "";
      if ($("used-drawer-chips")) $("used-drawer-chips").innerHTML = "";
      if ($("inline-used-chips")) $("inline-used-chips").innerHTML = "";
      $("arena-answer-feed").innerHTML = "";
      $("input-answer").value = "";
      syncClearAnswerButton();
      $("answer-feedback").textContent = "";
    }

    if (typeof ev.holderIndex === "number") m.holderIndex = ev.holderIndex;
    if (ev.holderId) m.holderId = ev.holderId;
    m.direction = ev.direction || 1;
    m.modSpeedMult = typeof ev.modSpeedMult === "number" ? ev.modSpeedMult : 1.0;
    m.activeModifier = ev.activeModifier || null;
    if (ev.fuseDice && typeof ev.fuseDice.heat === "number") {
      m.heat = ev.fuseDice.heat;
    }
    m.liveTypingText = "";
    m.phase = "MOD_INTRO";

    refreshArenaHUD();
    if (ev.fuseDice) {
      triggerFuseDiceFX(ev.fuseDice);
    }
    showModIntroOverlay({
      kicker: "IMPREVISTO IN ARRIVO!",
      icon: ev.icon || "⚡",
      title: ev.title || "MODIFICATORE",
      desc: ev.desc || "",
      color: ev.color || "#22e6ff",
      sound: ev.sound || "default",
      durationMs: ev.introMs || MOD_MID_INTRO_MS,
      hint: "Leggi l'effetto: il round riprende tra poco..."
    });
  }

  function enterArenaScreen() {
    arenaFx.particles = [];
    arenaFx.shockwaves = [];
    arenaFx.floatingTexts = [];
    arenaFx.boltTrail = [];
    arenaFx.ambientSparks = [];
    arenaFx.meteors = [];
    arenaFx.ghostBeams = [];
    arenaFx.bossBeams = [];
    arenaFx.bossHitUntil = 0;
    arenaFx.bossHitAt = -99999;
    arenaFx.bossHitDirX = 0;
    arenaFx.bossHitDirY = 0;
    arenaFx.lastRenderedBossPhase = (room && room.match && room.match.bossPhase) || 1;
    arenaFx.passBolt = null;
    arenaFx.flashAlpha = 0;
    arenaFx.explodingUntil = 0;
    arenaFx.explodingAt = -99999;
    arenaFx.explodingDuration = 0;
    arenaFx.coreKickAt = -99999;
    arenaFx.coreLookX = 0;
    arenaFx.coreLookY = 0;
    arenaFx.hitStopUntil = -99999;
    arenaFx.coreFlares = [];
    arenaFx.explosionDebris = [];
    arenaFx.detonationArcs = [];
    arenaFx.scheduledBursts = [];
    arenaFx.seatReactions = Object.create(null);
    arenaFx.heartPieces = [];
    arenaFx.shieldShards = [];
    arenaFx.thrusterSparks = [];
    arenaFx.powerEffects = [];
    arenaFx.rarityEffects = [];
    arenaFx.catchLocks = [];
    arenaFx.orbitFlipAt = -99999;
    arenaFx.lastOrbitDir = (room && room.match && room.match.direction) || 1;
    arenaFx.beamFromIdx = -1;
    arenaFx.beamToIdx = -1;
    arenaFx.beamSwitchAt = -99999;
    arenaFx.beamSwitchDur = 260;
    arenaFx.coreQuasarAt = -99999;
    arenaFx.diceRoll = null;
    arenaFx.lenStepPulseAt = -99999;
    lastAllowedInputVal = "";
    lastRenderedUsedSig = "";
    lastAnimatedPromptKey = "";
    lastAnimatedModBarSig = "";
    if (window.AstroVoxel3D) {
      window.AstroVoxel3D.clearEffects();
      window.AstroVoxel3D.bindRoomAndProfile(room, profile);
    }

    $("used-answers-list").innerHTML = "";
    if ($("used-drawer-chips")) $("used-drawer-chips").innerHTML = "";
    $("arena-answer-feed").innerHTML = "";
    $("input-answer").value = "";
    syncClearAnswerButton();
    $("answer-feedback").textContent = "";
    $("arena-event-banner").classList.add("hidden");
    hideModIntroOverlay();
    pixelKbCollapsed = false;
    setPixelKbPage("alpha");

    switchScreen("screen-arena");
    syncRenderModeState();
    refreshArenaHUD();
    focusInputIfMyTurn();

    if (room && room.match && room.match.phase === "MOD_INTRO" && room.match.activeModifier) {
      const mod = room.match.activeModifier;
      showModIntroOverlay({
        kicker: "MODIFICATORE DEL ROUND",
        icon: mod.icon,
        title: mod.title,
        desc: mod.desc,
        color: mod.color,
        sound: mod.sound,
        durationMs: room.match.introMs || MOD_ROUND_INTRO_MS,
        hint: "Leggi l'effetto: il round parte tra poco..."
      });
    }
  }

  function updateModifierUI() {
    const bar = $("arena-modifier-bar");
    const stage = $("orbital-stage-wrap");
    const usedWrap = $("used-answers-list");
    const usedDrawerChips = $("used-drawer-chips");
    const inlineChips = $("inline-used-chips");
    const feedWrap = $("arena-answer-feed");
    const promptBox = $("arena-prompt-box");
    const consoleEl = $("arena-console");
    const inputEl = $("input-answer");
    if (!bar || !stage || !usedWrap) return;

    const shell = stage.parentElement;
    if (shell) shell.classList.remove("is-zero-g");
    const modClasses = [
      "mod-zero-g", "mod-turbo", "mod-freeze", "mod-critical", "mod-reverse",
      "mod-hidden-fuse", "mod-no-buffer", "mod-leader", "mod-mega",
      "mod-danger-rule", "mod-tech-rule", "mod-heal-aura", "mod-combo-stage", "mod-mirror"
    ];
    modClasses.forEach(function (c) { stage.classList.remove(c); });
    usedWrap.classList.remove("mod-blackout");
    if (usedDrawerChips) usedDrawerChips.classList.remove("mod-blackout");
    if (inlineChips) inlineChips.classList.remove("mod-blackout");
    if (feedWrap) feedWrap.classList.remove("mod-blackout");
    if (promptBox) {
      promptBox.classList.remove("mod-mega-prompt");
    }
    if (consoleEl) {
      consoleEl.classList.remove("mod-password", "mod-mirror", "mod-no-bksp", "mod-growing", "mod-penalty", "mod-radar-jam", "mod-recycle");
    }
    usedWrap.classList.remove("mod-recycle-list");

    let wantPasswordFallback = false;

    if (!room || !room.match) {
      if (inputEl && inputEl.type !== "text") inputEl.type = "text";
      bar.classList.add("hidden");
      updatePixelKeyboardHints();
      return;
    }

    const m = room.match;
    const mod = m.activeModifier;

    if (mod) {
      $("arena-modifier-icon").innerHTML = window.AstroIcons.imgHtml(mod.icon || "⚡", "px-icon-mod");
      $("arena-modifier-title").innerHTML = window.AstroIcons.emojifyText(mod.title || "MODIFICATORE", "px-icon-xs");
      $("arena-modifier-desc").innerHTML = window.AstroIcons.emojifyText(mod.desc || "", "px-icon-xs");
      bar.style.borderColor = mod.color || "#df57f7";
      $("arena-modifier-title").style.color = mod.color || "#df57f7";

      const turnsEl = $("arena-modifier-turns");
      if (mod.id === "double_answer" && mod.turnsLeft > 0) {
        const stepTag = (mod.comboLeft === 1) ? " · 1/2" : "";
        turnsEl.textContent = mod.turnsLeft + "t" + stepTag;
        turnsEl.style.color = mod.color || "#ffc425";
        turnsEl.classList.remove("hidden");
      } else if (mod.id === "growing_len") {
        turnsEl.textContent = (mod.minLen && mod.minLen > 0) ? ("≥ " + mod.minLen + " LETT") : "LIBERA";
        turnsEl.style.color = (mod.minLen && mod.minLen >= 7) ? "#12f29d" : "#22e6ff";
        turnsEl.classList.remove("hidden");
      } else if (mod.id === "escalate_round") {
        const curEffSpd = (m.speedMult || 1.0) * (m.modSpeedMult || 1.0);
        turnsEl.textContent = curEffSpd.toFixed(2) + "x";
        turnsEl.style.color = curEffSpd >= 2.2 ? "#ff3370" : (curEffSpd >= 1.5 ? "#ff8c24" : "#ffe45e");
        turnsEl.classList.remove("hidden");
      } else if (mod.id === "mistake_penalty") {
        turnsEl.textContent = "-2s";
        turnsEl.style.color = "#ff3370";
        turnsEl.classList.remove("hidden");
      } else if (mod.turnsLeft && mod.turnsLeft > 0) {
        turnsEl.textContent = mod.turnsLeft + "t";
        turnsEl.style.color = mod.color || "#df57f7";
        turnsEl.classList.remove("hidden");
      } else if (mod.id === "heal_hunt" && mod.healedDone) {
        turnsEl.innerHTML = window.AstroIcons.imgHtml("check", "px-icon-xs");
        turnsEl.style.color = "#12f29d";
        turnsEl.classList.remove("hidden");
      } else {
        turnsEl.classList.add("hidden");
      }

      bar.classList.remove("hidden");
      const fallbackStageMap = {
        forbid_letter: "mod-danger-rule",
        no_common: "mod-danger-rule",
        mistake_penalty: "mod-danger-rule",
        no_backspace: "mod-danger-rule",
        common_boomerang: "mod-combo-stage",
        double_answer: "mod-combo-stage",
        min_len_7: "mod-tech-rule",
        max_len_6: "mod-tech-rule",
        growing_len: "mod-tech-rule",
        escalate_round: "mod-turbo",
        mirror_input: "mod-mirror",
        must_contain_char: "mod-reverse",
        random_target: "mod-tech-rule",
        heal_hunt: "mod-heal-aura",
        rare_shield: "mod-heal-aura",
        blackout: "mod-hidden-fuse",
        password_input: "mod-reverse"
      };
      const resolvedStageClass = mod.stageClass || fallbackStageMap[mod.id] || "";
      if (resolvedStageClass) stage.classList.add(resolvedStageClass);
      if (mod.id === "zero_g" && shell) {
        shell.classList.add("is-zero-g");
      }
      if (mod.id === "blackout") {
        usedWrap.classList.add("mod-blackout");
        if (usedDrawerChips) usedDrawerChips.classList.add("mod-blackout");
        if (inlineChips) inlineChips.classList.add("mod-blackout");
        if (feedWrap) feedWrap.classList.add("mod-blackout");
      }
      if (mod.id === "mega_question" && promptBox) {
        promptBox.classList.add("mod-mega-prompt");
      }
      if (mod.id === "password_input") {
        if (consoleEl) consoleEl.classList.add("mod-password");
        // Su tablet/Safari/Chrome usa CSS -webkit-text-security: disc senza mai cambiare input.type
        // (evita popup Gestore Password e chiusura della tastiera virtuale!).
        if (!SUPPORTS_TEXT_SECURITY && !isTouchDevice()) {
          wantPasswordFallback = true;
        }
      }
      if (mod.id === "mirror_input" && consoleEl) {
        consoleEl.classList.add("mod-mirror");
      }
      if (mod.id === "no_backspace" && consoleEl) {
        consoleEl.classList.add("mod-no-bksp");
      }
      if (mod.id === "growing_len" && consoleEl) {
        consoleEl.classList.add("mod-growing");
      }
      if (mod.id === "mistake_penalty" && consoleEl) {
        consoleEl.classList.add("mod-penalty");
      }
    } else if (m.direction === -1) {
      $("arena-modifier-icon").innerHTML = window.AstroIcons.imgHtml("reverse", "px-icon-mod");
      $("arena-modifier-title").textContent = "GIRO AL CONTRARIO";
      $("arena-modifier-desc").textContent = "La bomba gira in senso antiorario!";
      bar.style.borderColor = "#df57f7";
      $("arena-modifier-title").style.color = "#df57f7";
      $("arena-modifier-turns").classList.add("hidden");
      bar.classList.remove("hidden");
      stage.classList.add("mod-reverse");
    } else {
      bar.classList.add("hidden");
    }

    if (m.direction === -1 && !stage.classList.contains("mod-reverse")) {
      stage.classList.add("mod-reverse");
    }

    // Poteri attivi sul turno locale: DISTURBO RADAR (••• + blackout parole) e PAROLA RICICLATA (evidenza smeraldo)
    const myPeerId = window.AstroNet.peerId;
    const isLocalJammed = m.phase === "TURN" && m.holderId === myPeerId && m.radarJamTargetId === myPeerId;
    if (isLocalJammed) {
      if (consoleEl) consoleEl.classList.add("mod-password", "mod-radar-jam");
      if (!SUPPORTS_TEXT_SECURITY && !isTouchDevice()) {
        wantPasswordFallback = true;
      }
      usedWrap.classList.add("mod-blackout");
      if (usedDrawerChips) usedDrawerChips.classList.add("mod-blackout");
      if (inlineChips) inlineChips.classList.add("mod-blackout");
      if (feedWrap) feedWrap.classList.add("mod-blackout");
    }
    const isLocalRecycle = m.phase === "TURN" && m.holderId === myPeerId && m.recycleActiveForId === myPeerId;
    if (isLocalRecycle) {
      if (consoleEl) consoleEl.classList.add("mod-recycle");
      usedWrap.classList.add("mod-recycle-list");
    }

    const curModBarSig = mod ? (mod.id + ":" + (mod.title || "")) : (m.direction === -1 ? "dir:-1" : "");
    if (!curModBarSig) {
      lastAnimatedModBarSig = "";
      bar.classList.remove("mod-bar-enter");
    } else if (curModBarSig !== lastAnimatedModBarSig) {
      lastAnimatedModBarSig = curModBarSig;
      bar.classList.remove("mod-bar-enter");
      void bar.offsetWidth;
      bar.classList.add("mod-bar-enter");
    }

    if (inputEl) {
      const targetType = wantPasswordFallback ? "password" : "text";
      if (inputEl.type !== targetType) inputEl.type = targetType;
    }
    syncClearAnswerButton();
    updatePixelKeyboardHints();
  }

  function triggerBossBarHitFlash() {
    const bar = $("arena-boss-bar");
    if (!bar) return;
    bar.classList.remove("boss-hit");
    void bar.offsetWidth;
    bar.classList.add("boss-hit");
  }

  function pulseTeamHudSide(teamId) {
    const el = $(teamId === "red" ? "teams-hud-red" : "teams-hud-cyan");
    if (!el) return;
    el.classList.remove("hud-pulse");
    void el.offsetWidth;
    el.classList.add("hud-pulse");
  }

  function renderTeamHeartsPips(containerEl, cur, max) {
    if (!containerEl) return;
    const safeMax = Math.max(1, max || 2);
    const safeCur = Math.max(0, Math.min(safeMax, cur || 0));
    if (safeMax <= 6) {
      let html = "";
      for (let i = 0; i < safeMax; i++) {
        html += '<span class="team-pip-heart ' + (i < safeCur ? "filled" : "empty") + '"></span>';
      }
      containerEl.innerHTML = html;
    } else {
      containerEl.innerHTML = '<span class="team-pip-heart filled"></span><strong class="team-hearts-num">' + safeCur + '</strong>';
    }
  }

  function refreshArenaHUD() {
    if (!room || !room.match) return;
    const m = room.match;

    const aliveCount = m.players.filter(function (p) { return p.alive; }).length;
    const isTeams = m.gameMode === "teams" && !!m.teamHearts;
    const aliveChip = $("arena-alive-chip");
    const aliveEl = $("arena-alive-counter");
    if (aliveChip) aliveChip.classList.toggle("hidden", isTeams);
    if (!isTeams && aliveEl) {
      aliveEl.textContent = aliveCount + "/" + m.players.length;
    }

    const teamsHud = $("arena-teams-hud");
    if (teamsHud) {
      teamsHud.classList.toggle("hidden", !isTeams);
      if (isTeams) {
        renderTeamHeartsPips($("teams-hearts-cyan"), m.teamHearts.cyan, m.teamMaxHearts);
        renderTeamHeartsPips($("teams-hearts-red"), m.teamHearts.red, m.teamMaxHearts);
      }
    }

    const cupPill = $("arena-cup-pill");
    if (cupPill) {
      const showCup = (m.cupTotal || 1) > 1;
      cupPill.classList.toggle("hidden", !showCup);
      if (showCup && $("arena-cup-label")) {
        const curS = m.cupStage || 1;
        const totS = m.cupTotal || 3;
        const isFin = curS >= totS;
        cupPill.classList.toggle("is-finale", isFin);
        let dots = "";
        for (let ds = 1; ds <= totS; ds++) dots += ds <= curS ? "●" : "○";
        $("arena-cup-label").textContent = isFin
          ? "FINALE! " + dots
          : curS + "/" + totS + " · " + dots;
      }
    }

    const bossBar = $("arena-boss-bar");
    const arenaShell = document.querySelector(".arena-shell");
    if (arenaShell) {
      arenaShell.classList.toggle("is-raid-mode", m.gameMode === "raid");
      arenaShell.classList.toggle("is-teams-mode", isTeams);
    }
    if (bossBar) {
      const isRaid = m.gameMode === "raid";
      bossBar.classList.toggle("hidden", !isRaid);
      if (isRaid) {
        const hp = Math.max(0, m.bossHp || 0);
        const maxHp = Math.max(1, m.bossMaxHp || 1);
        const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
        if ($("arena-boss-hp-text")) $("arena-boss-hp-text").textContent = hp + " / " + maxHp + " HP";
        if ($("arena-boss-hp-fill")) $("arena-boss-hp-fill").style.width = pct.toFixed(1) + "%";
        const ph = m.bossPhase || 1;
        bossBar.classList.toggle("boss-phase-2", ph === 2);
        bossBar.classList.toggle("boss-phase-3", ph >= 3);
        if ($("arena-boss-phase-label")) {
          $("arena-boss-phase-label").textContent =
            hp <= 0 ? "BOSS SCONFITTO!" : (ph >= 3 ? "BOSS · COLLASSO!" : (ph === 2 ? "BOSS · FURIA SOLARE" : "BOSS SUPERNOVA"));
        }
      }
    }

    $("arena-prompt-text").textContent = m.prompt;
    const promptKey = (m.sequenceNum || 0) + "::" + (m.isMegaRound ? "MEGA:" : "NORM:") + (m.categoryId || "") + "::" + (m.prompt || "");
    if (m.prompt && promptKey !== lastAnimatedPromptKey) {
      const wasMidRoundSwap = lastAnimatedPromptKey !== "" &&
        lastAnimatedPromptKey.indexOf((m.sequenceNum || 0) + "::NORM:") === 0 &&
        !m.isMegaRound;
      lastAnimatedPromptKey = promptKey;
      const pBox = $("arena-prompt-box");
      if (pBox) {
        pBox.classList.remove("prompt-px-enter", "prompt-px-swap", "prompt-px-mega");
        void pBox.offsetWidth;
        pBox.classList.add(m.isMegaRound ? "prompt-px-mega" : (wasMidRoundSwap ? "prompt-px-swap" : "prompt-px-enter"));
      }
    }
    const usedCnt = m.usedWordsList.length;
    const usedCntEl = $("used-sub-count");
    if (usedCntEl) {
      usedCntEl.textContent = String(usedCnt);
      usedCntEl.classList.toggle("hidden", usedCnt === 0);
    }

    const me = m.players.find(function (p) { return p.id === window.AstroNet.peerId; });
    const isMegaRace = m.phase === "MEGA_RACE";
    const isMyTurn = (m.phase === "TURN" && m.holderId === window.AstroNet.peerId) || (isMegaRace && !!(me && me.alive));
    const consoleEl = $("arena-console");
    consoleEl.classList.toggle("my-turn", isMyTurn && !isMegaRace);
    consoleEl.classList.toggle("mod-mega-turn", isMegaRace && !!(me && me.alive));

    if (!me || !me.alive) {
      $("input-answer").placeholder = "Eliminato";
      $("input-answer").disabled = true;
      $("btn-submit-answer").disabled = true;
    } else if (m.phase === "MOD_INTRO") {
      $("input-answer").placeholder = "...";
      $("input-answer").disabled = false;
      $("btn-submit-answer").disabled = true;
    } else if (isMegaRace) {
      $("input-answer").placeholder = "MEGA DOMANDA: risposta unica...";
      $("input-answer").disabled = false;
      $("btn-submit-answer").disabled = false;
    } else if (isMyTurn) {
      $("input-answer").placeholder = "Tocca a te...";
      $("input-answer").disabled = false;
      $("btn-submit-answer").disabled = false;
    } else {
      $("input-answer").placeholder = "Risposta...";
      $("input-answer").disabled = false;
      $("btn-submit-answer").disabled = true;
    }

    updateModifierUI();
    updateHolderStripUI();
    updatePowerButtonUI();
    updateGhostPanelUI();
    syncPixelKeyboardState();
    syncUsedWordsDrawerVisibility();
  }

  function updateHolderStripUI() {
    const strip = $("holder-live-strip");
    if (!room || !room.match || !strip) return;
    if (is3DRenderActive()) {
      strip.classList.add("hidden");
      return;
    }
    const m = room.match;
    const holder = m.players.find(function (p) { return p.id === m.holderId; });
    const isMyTurn = m.phase === "TURN" && m.holderId === window.AstroNet.peerId;
    const isBlackout = !!(m.activeModifier && m.activeModifier.id === "blackout");
    const isPassword = !!(m.activeModifier && m.activeModifier.id === "password_input") || !!(m.radarJamTargetId && m.radarJamTargetId === m.holderId);
    const isMirror = !!(m.activeModifier && m.activeModifier.id === "mirror_input");

    // Mostra la pillola sopra l'input SOLO quando un altro giocatore sta scrivendo in tempo reale
    const previewEl = $("holder-typing-preview");
    if (previewEl) previewEl.classList.toggle("is-mirrored", isMirror && !isBlackout && !isPassword);
    if (m.phase === "TURN" && !isMyTurn && holder && m.liveTypingText) {
      $("holder-name-label").textContent = holder.name + ":";
      if (previewEl) {
        previewEl.textContent = isBlackout
          ? "???"
          : (isPassword ? "•".repeat(m.liveTypingText.length) : m.liveTypingText + "▌");
      }
      strip.classList.remove("hidden");
    } else {
      $("holder-name-label").textContent = "";
      if (previewEl) previewEl.textContent = "";
      strip.classList.add("hidden");
    }
  }

  function focusInputIfMyTurn() {
    if (!room || !room.match) return;
    if (shouldUsePixelKeyboard()) return;
    const me = room.match.players.find(function (p) { return p.id === window.AstroNet.peerId; });
    if (me && me.alive) {
      setTimeout(function () {
        if (shouldUsePixelKeyboard()) return;
        const inp = $("input-answer");
        if (!inp || inp.disabled || inp.readOnly) return;
        try {
          inp.focus({ preventScroll: true });
        } catch (e) {
          inp.focus();
        }
      }, 40);
    }
  }

  function showArenaFloatingBanner(htmlText, borderColor, durationMs) {
    const b = $("arena-event-banner");
    b.innerHTML = window.AstroIcons.emojifyHtml(htmlText, "px-icon-sm");
    b.style.borderColor = borderColor || "#fde047";
    b.style.color = borderColor || "#fde047";
    b.classList.remove("banner-px-enter");
    b.classList.remove("hidden");
    void b.offsetWidth;
    b.classList.add("banner-px-enter");
    clearTimeout(showArenaFloatingBanner._t);
    showArenaFloatingBanner._t = setTimeout(function () {
      b.classList.add("hidden");
    }, durationMs || 2000);
  }

  function showLocalAnswerRejected(message, reason) {
    const fb = $("answer-feedback");
    fb.innerHTML = window.AstroIcons.emojifyText(message, "px-icon-xs");
    fb.className = "answer-feedback err";
    if (reason === "duplicate") {
      window.AstroAudio.playDuplicate();
    } else {
      window.AstroAudio.playReject();
    }
    const consoleEl = $("arena-console");
    if (consoleEl) {
      consoleEl.classList.remove("console-reject-shake");
      void consoleEl.offsetWidth;
      consoleEl.classList.add("console-reject-shake");
    }
    const inp = $("input-answer");
    if (inp) {
      syncClearAnswerButton();
      // Su touch/tablet evita .select() per non far comparire la barra OS Copia/Incolla sopra la partita
      if (!isTouchDevice() && !shouldUsePixelKeyboard()) {
        inp.select();
      } else if (!inp.readOnly && !inp.disabled) {
        try {
          inp.focus({ preventScroll: true });
          const endPos = inp.value.length;
          inp.setSelectionRange(endPos, endPos);
        } catch (e) {}
      }
    }
  }

  function applyAcceptedAnswerEvent(ev) {
    const m = room.match;
    if (!m) return;

    if (Array.isArray(ev.shuffledPlayerIds) && ev.shuffledPlayerIds.length === m.players.length) {
      const byId = Object.create(null);
      m.players.forEach(function (pl) { byId[pl.id] = pl; });
      const reordered = [];
      ev.shuffledPlayerIds.forEach(function (id) {
        if (byId[id]) reordered.push(byId[id]);
      });
      if (reordered.length === m.players.length) {
        m.players = reordered;
      }
    }

    if (ev.swappedCategory && ev.swappedCategory.categoryId) {
      m.categoryId = ev.swappedCategory.categoryId;
      m.prompt = ev.swappedCategory.prompt;
      recordSeenCategoryId(ev.swappedCategory.categoryId);
      m.usedCanonicalMap = Object.create(null);
      m.usedWordsList = [];
      lastRenderedUsedSig = "";
      $("used-answers-list").innerHTML = "";
      if ($("used-drawer-chips")) $("used-drawer-chips").innerHTML = "";
      if ($("inline-used-chips")) $("inline-used-chips").innerHTML = "";
      $("arena-answer-feed").innerHTML = "";
      $("input-answer").value = "";
      syncClearAnswerButton();
      $("answer-feedback").textContent = "";
    } else {
      m.usedCanonicalMap[ev.canonicalKey] = ev.playerName;
      if (m.usedWordsList.indexOf(ev.canonical) === -1) {
        m.usedWordsList.unshift(ev.canonical);
      }
    }
    m.holderIndex = ev.nextHolderIndex;
    m.holderId = ev.nextHolderId;
    if (ev.playerId && ev.nextHolderId && ev.playerId !== ev.nextHolderId) {
      m.lastSenderId = ev.playerId;
    }
    m.radarJamTargetId = null;
    m.recycleActiveForId = null;
    const prevModSpd = m.modSpeedMult || 1.0;
    const prevGrowMin = (m.activeModifier && m.activeModifier.id === "growing_len") ? (m.activeModifier.minLen || 0) : 0;
    if (ev.speedMult) m.speedMult = ev.speedMult;
    if (typeof ev.modSpeedMult === "number") m.modSpeedMult = ev.modSpeedMult;
    if (ev.direction) m.direction = ev.direction;
    if (ev.activeModifier !== undefined) m.activeModifier = ev.activeModifier;
    const activeDice = ev.fuseDice || (ev.midEvent && ev.midEvent.fuseDice) || null;
    if (activeDice && typeof activeDice.heat === "number") {
      m.heat = activeDice.heat;
    }
    if (m.activeModifier && m.activeModifier.id === "growing_len" && (m.activeModifier.minLen || 0) > prevGrowMin) {
      arenaFx.lenStepPulseAt = fxNowMs();
    }
    if (m.activeModifier && m.activeModifier.id === "escalate_round" && (m.modSpeedMult || 1.0) > prevModSpd + 0.01) {
      const geoSpd = getArenaGeometry();
      spawnShockwave(geoSpd.cx, geoSpd.cy, (m.modSpeedMult || 1.0) >= 2.2 ? "#ff3370" : "#ff9f1c", 165, 8.6, 3);
    }
    m.liveTypingText = "";
    m.rarestInMatch = ev.rarestInMatch;

    const p = m.players.find(function (pl) { return pl.id === ev.playerId; });
    if (p && ev.playerStats) {
      p.answersCount = ev.playerStats.answersCount;
      p.points = ev.playerStats.points;
    }
    if (p && typeof ev.playerHearts === "number") {
      p.hearts = ev.playerHearts;
    }
    if (p && typeof ev.playerShield === "boolean") {
      p.shield = ev.playerShield;
    }

    if (!ev.swappedCategory) {
      syncUsedWordsDrawerChips();
      lastRenderedUsedSig = m.sequenceNum + "|" + m.categoryId + "|" + m.usedWordsList.length + "|" + (m.usedWordsList[0] || "");
    }

    const entryEl = document.createElement("div");
    const highTierClass = ev.recycled ? " feed-recycle" : (ev.tier >= 100 ? " feed-quasar" : (ev.tier >= 85 ? " feed-deep" : (ev.tier >= 60 ? " feed-rare" : "")));
    entryEl.className = "feed-entry" + highTierClass;
    const pillInner = ev.recycled
      ? (window.AstroIcons.imgHtml("star_badge", "px-icon-xs") + " +" + ev.points)
      : ("+" + ev.points);
    entryEl.innerHTML =
      '<div class="feed-entry-top">' +
        '<span class="feed-word">' + escapeHtml(ev.canonical) + '</span>' +
        '<span class="tier-pill ' + (ev.recycled ? "t-recycle" : ev.cssClass) + '">' + pillInner + '</span>' +
      '</div>';
    $("arena-answer-feed").prepend(entryEl);
    trimFloatingAnswerFeed();

    const tierSpec = resolveTierVisualSpec(ev.tier, ev.points);
    const tierCol = ev.recycled ? "#12f29d" : tierSpec.color;
    const combatTag = ev.recycled ? ("★ RICICLATA +" + ev.points) : tierSpec.tag;
    const thrower = m.players[ev.fromIndex];
    const passKind = ev.commonBounceNotice
      ? "boomerang"
      : (ev.comboHoldNotice
        ? "combo"
        : (ev.isRandomJump ? "random" : "normal"));
    const boltInfo = launchArenaPassBolt({
      fromIdx: ev.fromIndex,
      toIdx: ev.nextHolderIndex,
      color: tierCol,
      trailId: (thrower && thrower.trail) || "classic",
      tier: ev.tier || 10,
      kind: passKind
    });
    arenaFx.coreKickAt = fxNowMs();

    const isBlackoutMod = !!(m.activeModifier && m.activeModifier.id === "blackout");
    const canonEcho = (!isBlackoutMod && ev.tier >= 85 && ev.canonical)
      ? ("«" + String(ev.canonical).slice(0, 16) + (String(ev.canonical).length > 16 ? "…" : "") + "»")
      : "";
    spawnFloatingCombatText(ev.fromIndex, combatTag, tierCol, ev.tier >= 60 || !!ev.recycled, {
      tier: ev.tier || 10,
      subText: canonEcho,
      durationMs: ev.tier >= 100 ? 1500 : (ev.tier >= 85 ? 1280 : (ev.tier >= 60 ? 1080 : 880)),
      maxRise: ev.tier >= 100 ? 48 : (ev.tier >= 60 ? 42 : 34)
    });
    spawnSeatBurst(ev.fromIndex, tierCol, tierSpec.burstCount);

    const actorRx = getSeatReaction(ev.playerId);
    if (actorRx) {
      if (ev.commonBounceNotice) {
        actorRx.rejectAt = fxNowMs();
        actorRx.rejectReason = "duplicate";
      } else {
        actorRx.jumpAt = fxNowMs();
        actorRx.jumpTier = ev.tier || 10;
      }
    }
    if (ev.nextHolderId && ev.nextHolderId !== ev.playerId && !ev.pauseForMod) {
      const nextRx = getSeatReaction(ev.nextHolderId);
      if (nextRx) nextRx.catchAt = boltInfo ? (boltInfo.startAt + boltInfo.duration - 25) : (fxNowMs() + 140);
    }

    const geo = getArenaGeometry();
    const tFx = fxNowMs();
    if (ev.tier >= 30) {
      if (arenaFx.rarityEffects.length >= 10) arenaFx.rarityEffects.shift();
      arenaFx.rarityEffects.push({
        playerIdx: ev.fromIndex,
        tier: ev.tier,
        color: tierCol,
        accent: tierSpec.accent,
        startAt: tFx,
        duration: tierSpec.durationMs
      });
    }
    if (ev.tier >= 100) {
      arenaFx.coreQuasarAt = tFx;
      spawnShockwave(geo.cx, geo.cy, "#df57f7", 360, 9.8, 4);
      spawnShockwave(geo.cx, geo.cy, "#ffe45e", 260, 7.0, 4);
      triggerArenaFlash("#df57f7", 0.25);
    } else if (ev.tier >= 85) {
      const sCoords = getSeatCoords(ev.fromIndex, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
      spawnShockwave(sCoords.x, sCoords.y, "#ffe45e", 215, 7.6, 4);
      spawnShockwave(sCoords.x, sCoords.y, "#ff5e9c", 145, 5.4, 4);
    } else if (ev.tier >= 60) {
      const sCoords = getSeatCoords(ev.fromIndex, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
      spawnShockwave(sCoords.x, sCoords.y, tierCol, 170, 6.4, 4);
    }

    if (ev.healedInfo) {
      if (ev.healedInfo.type === "heart" && p) {
        const hRx = getSeatReaction(p.id);
        if (hRx) {
          hRx.healAt = fxNowMs();
          hRx.healedHeartIdx = Math.max(0, (p.hearts || 1) - 1);
        }
        spawnSeatBurst(ev.fromIndex, "#12f29d", 8);
      }
      spawnFloatingCombatText(ev.fromIndex, ev.healedInfo.type === "heart" ? "💚 +1 ♥" : "💚 +" + ev.healedInfo.bonus + " PT", "#12f29d", true);
    }
    if (ev.shieldGainedName) {
      if (p) {
        const sRx = getSeatReaction(p.id);
        if (sRx) {
          sRx.powerAt = fxNowMs();
          sRx.powerId = "shield_burst";
          sRx.powerColor = "#12f29d";
        }
        if (arenaFx.powerEffects.length >= 12) arenaFx.powerEffects.shift();
        arenaFx.powerEffects.push({
          playerId: p.id,
          powerId: "shield_burst",
          color: "#12f29d",
          startAt: fxNowMs(),
          duration: 640
        });
      }
      spawnFloatingCombatText(ev.fromIndex, "🛡️ SCUDO!", "#12f29d", true);
    }

    if (ev.teamHearts) {
      m.teamHearts = Object.assign({}, ev.teamHearts);
      if (!ev.shieldBlocked && ev.victimTeam) pulseTeamHudSide(ev.victimTeam);
    }
    if (typeof ev.bossHp === "number") m.bossHp = ev.bossHp;
    if (typeof ev.bossPhase === "number") m.bossPhase = ev.bossPhase;
    if (ev.bossDefeated) m.phase = "BOSS_DEFEATED";

    if (ev.teamSynergyInfo) {
      if (ev.teamSynergyInfo.type === "team_heal") {
        m.players.forEach(function (pl) {
          if (pl.alive && pl.team === ev.teamSynergyInfo.team) {
            const tmRx = getSeatReaction(pl.id);
            if (tmRx) tmRx.healAt = fxNowMs();
          }
        });
        pulseTeamHudSide(ev.teamSynergyInfo.team);
        spawnFloatingCombatText(ev.fromIndex, "💚 +1 ♥ SQUADRA!", "#12f29d", true);
        showArenaFloatingBanner(
          "💚 " + escapeHtml(ev.teamSynergyInfo.playerName) + " cura +1 ♥ alla " +
            (ev.teamSynergyInfo.team === "red" ? "Squadra Rossa" : "Squadra Ciano") + "!",
          "#12f29d",
          2400
        );
      } else if (ev.teamSynergyInfo.type === "team_shield" && ev.teamSynergyInfo.targetId) {
        const allyIdx = m.players.findIndex(function (pl) { return pl.id === ev.teamSynergyInfo.targetId; });
        if (allyIdx !== -1) {
          m.players[allyIdx].shield = true;
          const ally = m.players[allyIdx];
          const aRx = getSeatReaction(ally.id);
          if (aRx) {
            aRx.powerAt = fxNowMs();
            aRx.powerId = "shield_burst";
            aRx.powerColor = "#12f29d";
          }
          if (arenaFx.powerEffects.length >= 12) arenaFx.powerEffects.shift();
          arenaFx.powerEffects.push({
            playerId: ally.id,
            powerId: "shield_burst",
            color: "#12f29d",
            startAt: fxNowMs(),
            duration: 640
          });
          spawnFloatingCombatText(allyIdx, "🛡️ SCUDO ALLEATO!", "#12f29d", true);
        }
        showArenaFloatingBanner(
          "🛡️ " + escapeHtml(ev.teamSynergyInfo.playerName) + " scuda " + escapeHtml(ev.teamSynergyInfo.targetName) + "!",
          "#22e6ff",
          2400
        );
      }
    }

    if (ev.bossDmg > 0) {
      const tHit = fxNowMs();
      const fromSeatB = getSeatCoords(ev.fromIndex, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
      const bdx = geo.cx - fromSeatB.x;
      const bdy = geo.cy - fromSeatB.y;
      const bLen = Math.max(1, Math.hypot(bdx, bdy));
      arenaFx.bossHitAt = tHit;
      arenaFx.bossHitUntil = tHit + 340;
      arenaFx.bossHitDirX = bdx / bLen;
      arenaFx.bossHitDirY = bdy / bLen;
      triggerBossBarHitFlash();
      arenaFx.bossBeams.push({ fromIdx: ev.fromIndex, color: tierCol, tier: ev.tier || 10, life: 22, maxLife: 22 });
      if (is3DRenderActive()) {
        window.AstroVoxel3D.triggerBeam(ev.fromIndex, -1, tierCol, 22);
        window.AstroVoxel3D.spawnFloatingTextAtSeat(
          -1,
          (ev.tier >= 60 ? "💥 -" : "-") + ev.bossDmg + " HP",
          ev.tier >= 85 ? "#ffe45e" : "#ff7aa3",
          ev.tier >= 60
        );
      }
      spawnShockwave(geo.cx, geo.cy, ev.bossDefeated ? "#ffe45e" : tierCol, ev.bossDefeated ? 440 : 180, ev.bossDefeated ? 11 : 7.5, 4);
      arenaFx.floatingTexts.push({
        x: geo.cx + Math.round((Math.random() - 0.5) * 34),
        y: geo.cy - 20,
        dy: 0,
        text: (ev.tier >= 60 ? "💥 -" : "-") + ev.bossDmg + " HP",
        color: ev.tier >= 85 ? "#ffe45e" : "#ff7aa3",
        big: ev.tier >= 60,
        life: 52
      });

      // Transizione di fase del Boss: esplosione di corazza spettacolare!
      if (!ev.bossDefeated && (m.bossPhase || 1) > (arenaFx.lastRenderedBossPhase || 1)) {
        const phaseCol = m.bossPhase >= 3 ? "#ff3370" : "#ff9f1c";
        arenaFx.lastRenderedBossPhase = m.bossPhase;
        triggerMultistageExplosion({ cx: geo.cx, cy: geo.cy, tint: phaseCol, isPhaseBreak: true });
        spawnShockwave(geo.cx, geo.cy, "#ffffff", 190, 9.5, 4);
        spawnShockwave(geo.cx, geo.cy, phaseCol, 310, 8.2, 5);
        triggerArenaFlash(phaseCol, 0.26);
      }

      if (ev.bossDefeated) {
        const t0 = fxNowMs();
        arenaFx.explodingAt = t0;
        arenaFx.explodingDuration = 2200;
        arenaFx.explodingUntil = t0 + 2200;
        arenaFx.scheduledBursts.push(
          { triggerAt: t0 + 110, ox: -22, oy: -16, tint: "#ff9f1c", isPhaseBreak: true },
          { triggerAt: t0 + 250, ox: 24, oy: 14, tint: "#ff3370", isPhaseBreak: true },
          { triggerAt: t0 + 400, ox: 0, oy: -18, tint: "#ffe45e", isBossDefeat: true }
        );
        triggerMultistageExplosion({ cx: geo.cx, cy: geo.cy, tint: "#ffe45e", isBossDefeat: true });
        spawnSupernovaParticles("#ffe45e");
        triggerArenaFlash("#ffe45e", 0.42);
        window.AstroAudio.playExplosion();
        showArenaFloatingBanner("👹 BOSS SUPERNOVA SCONFITTO! Vittoria del Raid!", "#ffe45e", 2600);
      }
    }

    window.AstroAudio.playRarity(ev.tierKey);

    if (ev.pauseForMod) {
      m.phase = "MOD_INTRO";
    }

    if (ev.healedInfo) {
      window.AstroAudio.playModifier("heal");
      const healMsg = ev.healedInfo.type === "heart"
        ? "💚 " + escapeHtml(ev.healedInfo.playerName) + " recupera +1 ♥!"
        : "💚 " + escapeHtml(ev.healedInfo.playerName) + " full vite: +" + ev.healedInfo.bonus + " pt bonus!";
      showArenaFloatingBanner(healMsg, "#12f29d", 2400);
    } else if (ev.shieldGainedName) {
      window.AstroAudio.playModifier("heal");
      showArenaFloatingBanner("🛡️ " + escapeHtml(ev.shieldGainedName) + " ottiene uno SCUDO!", "#22e6ff", 2400);
    } else if (ev.commonBounceNotice) {
      window.AstroAudio.playModifier("danger");
      showArenaFloatingBanner(escapeHtml(ev.commonBounceNotice), "#ffc425", 2200);
    } else if (ev.comboHoldNotice) {
      showArenaFloatingBanner(escapeHtml(ev.comboHoldNotice), "#ffc425", 1800);
    }

    if (activeDice) {
      triggerFuseDiceFX(activeDice);
    }

    if (ev.pauseForMod && ev.midEvent) {
      const mod = m.activeModifier;
      let introTitle = "";
      let introDesc = "";
      if (mod && mod.id === ev.midEvent.id) {
        introTitle = mod.title;
        introDesc = mod.desc;
      } else {
        const parts = String(ev.midEvent.text || "").split("!");
        introTitle = (parts[0] || "IMPREVISTO").trim() + "!";
        introDesc = parts.slice(1).join("!").trim();
      }
      showModIntroOverlay({
        kicker: "⚡ IMPREVISTO IN CORSA!",
        icon: ev.midEvent.icon,
        title: introTitle,
        desc: introDesc,
        color: ev.midEvent.color || "#df57f7",
        sound: ev.midEvent.sound || "default",
        durationMs: ev.introMs || MOD_MID_INTRO_MS,
        hint: "Miccia in pausa: si riparte tra poco..."
      });
    } else if (ev.midEvent) {
      window.AstroAudio.playModifier(ev.midEvent.sound);
      showArenaFloatingBanner(
        ev.midEvent.icon + " " + escapeHtml(ev.midEvent.text),
        ev.midEvent.color || "#df57f7",
        2500
      );
    } else if (!ev.healedInfo && !ev.shieldGainedName && !ev.commonBounceNotice && !ev.comboHoldNotice && ev.tier === 100) {
      showArenaFloatingBanner(
        "✦ UNO SU UN QUASAR! «" + escapeHtml(ev.canonical) + "» (" + escapeHtml(ev.playerName) + ")",
        "#df57f7",
        2600
      );
    }

    if (ev.playerId === window.AstroNet.peerId) {
      clearInputBypassFlag = true;
      $("input-answer").value = "";
      lastAllowedInputVal = "";
      clearInputBypassFlag = false;
      syncClearAnswerButton();
      const fb = $("answer-feedback");
      if (ev.commonBounceNotice) {
        fb.innerHTML = window.AstroIcons.emojifyText("⚠️ Troppo banale! Un'altra!", "px-icon-xs");
        fb.className = "answer-feedback err";
      } else if (ev.comboHoldNotice) {
        fb.innerHTML = window.AstroIcons.emojifyText("⚡ 1/2 — ancora una!", "px-icon-xs");
        fb.className = "answer-feedback ok";
      } else {
        fb.innerHTML = window.AstroIcons.emojifyText("✓ " + ev.canonical + " +" + ev.points, "px-icon-xs");
        fb.className = "answer-feedback ok";
      }
    } else if (ev.nextHolderId === window.AstroNet.peerId && !ev.pauseForMod) {
      window.AstroAudio.playTurnAlert();
      const draft = $("input-answer").value.trim();
      if (draft) {
        const check = window.AstroValidator.validateAnswer(m.categoryId, draft, m.usedCanonicalMap, getActiveValidationOptions(m));
        if (!check.ok && (check.reason === "duplicate" || check.reason === "modifier_blocked")) {
          const fb = $("answer-feedback");
          fb.innerHTML = window.AstroIcons.emojifyText(
            check.reason === "modifier_blocked"
              ? check.message
              : "⚠ Parola appena usata, cambiala!",
            "px-icon-xs"
          );
          fb.className = "answer-feedback err";
        }
      }
    }

    refreshArenaHUD();
    focusInputIfMyTurn();
  }

  function applySupernovaPopEvent(ev) {
    const m = room.match;
    if (!m) return;
    m.phase = "EXPLOSION";
    m.heat = 1.0;
    m.liveTypingText = "";
    m.radarJamTargetId = null;
    m.recycleActiveForId = null;
    m.stasisUntilMs = 0;
    m.stasisUntilLocal = 0;
    m.lastSenderId = null;

    if (ev.teamHearts) {
      m.teamHearts = Object.assign({}, ev.teamHearts);
      if (!ev.shieldBlocked && ev.victimTeam) pulseTeamHudSide(ev.victimTeam);
    }
    if (typeof ev.bossHp === "number") m.bossHp = ev.bossHp;
    if (typeof ev.bossPhase === "number") m.bossPhase = ev.bossPhase;

    const victim = m.players.find(function (p) { return p.id === ev.victimId; });
    const prevVictimHearts = victim ? victim.hearts : 0;
    const dmg = ev.damage || 1;
    if (victim) {
      victim.hearts = ev.remainingHearts;
      if (ev.shieldBlocked) victim.shield = false;
      if (ev.eliminated) victim.alive = false;
      const vRx = getSeatReaction(victim.id);
      if (vRx) {
        if (ev.shieldBlocked) {
          vRx.shieldBlockAt = fxNowMs();
        } else {
          vRx.hitAt = fxNowMs();
          vRx.hitSeverity = dmg >= 2 ? 1.35 : 1.0;
          if (ev.eliminated) vRx.koAt = fxNowMs();
        }
      }
    }
    if (ev.winningTeam && m.gameMode === "teams") {
      const loseTeam = ev.winningTeam === "red" ? "cyan" : "red";
      m.players.forEach(function (pl) {
        if (pl.team === loseTeam) {
          pl.alive = false;
          pl.hearts = 0;
        }
      });
    }
    if (ev.bossHeal > 0) {
      const geoH = getArenaGeometry();
      arenaFx.floatingTexts.push({
        x: geoH.cx,
        y: geoH.cy - 22,
        dy: 0,
        text: "💚 +" + ev.bossHeal + " HP BOSS",
        color: "#12f29d",
        big: true,
        life: 56
      });
      if (is3DRenderActive()) {
        window.AstroVoxel3D.spawnFloatingTextAtSeat(-1, "💚 +" + ev.bossHeal + " HP BOSS", "#12f29d", true);
      }
    }

    const victimIdx = typeof ev.victimIndex === "number"
      ? ev.victimIndex
      : m.players.findIndex(function (p) { return p.id === ev.victimId; });

    const geo = getArenaGeometry();
    if (ev.shieldBlocked) {
      const tBlk = fxNowMs();
      arenaFx.explodingAt = tBlk;
      arenaFx.explodingDuration = 700;
      arenaFx.explodingUntil = tBlk + 700;
      if (victimIdx !== -1) {
        const vSeat = getSeatCoords(victimIdx, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
        if (arenaFx.detonationArcs.length >= 6) arenaFx.detonationArcs.shift();
        arenaFx.detonationArcs.push({
          targetIdx: victimIdx,
          color: "#12f29d",
          startAt: tBlk,
          duration: 260
        });
        spawnShieldShatterFX(victimIdx);
        spawnShockwave(vSeat.x, vSeat.y, "#12f29d", 220, 8.5, 4);
        spawnShockwave(vSeat.x, vSeat.y, "#22e6ff", 150, 6.0, 4);
        spawnSeatBurst(victimIdx, "#12f29d", 26);
        spawnFloatingCombatText(victimIdx, "🛡️ PARATO!", "#12f29d", true);
      }
      triggerArenaFlash("#12f29d", 0.24);
      window.AstroAudio.playModifier("heal");
    } else {
      const tPop = fxNowMs();
      arenaFx.explodingAt = tPop;
      arenaFx.explodingDuration = 1900;
      arenaFx.explodingUntil = tPop + 1900;
      triggerMultistageExplosion({
        cx: geo.cx,
        cy: geo.cy,
        tint: dmg >= 2 ? "#ffe45e" : "#ff3370",
        victimIdx: victimIdx,
        isCritical: dmg >= 2
      });
      spawnSupernovaParticles();
      spawnShockwave(geo.cx, geo.cy, "#ffffff", 210, 14.0, 4);
      spawnShockwave(geo.cx, geo.cy, "#ff3370", 390, 11.0, 5);
      spawnShockwave(geo.cx, geo.cy, "#ffc425", 280, 7.8, 4);
      triggerArenaFlash("#ff3370", 0.36);
      if (victimIdx !== -1) {
        const vSeat = getSeatCoords(victimIdx, m.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
        if (victim) spawnHeartBreakFX(victimIdx, prevVictimHearts, ev.remainingHearts, victim.maxHearts || 2);
        spawnShockwave(vSeat.x, vSeat.y, "#ff3370", 190, 7.4, 4);
        spawnSeatBurst(victimIdx, "#ff3370", 28);
        spawnFloatingCombatText(
          victimIdx,
          ev.eliminated ? "💀 KO!" : (dmg >= 2 ? "☠️ -2 ♥" : "💥 -1 ♥"),
          "#ff3370",
          true
        );
      }
      window.AstroAudio.playExplosion();
    }

    if (profile.settings.shake && !ev.shieldBlocked) {
      const stage = $("orbital-stage-wrap");
      stage.classList.remove("screen-shake");
      void stage.offsetWidth;
      stage.classList.add("screen-shake");
    }
    if (ev.shieldBlocked) {
      showArenaFloatingBanner(
        "🛡️ SCUDO! " + escapeHtml(ev.victimName) + " para l'esplosione!",
        "#22e6ff",
        2100
      );
    } else if (ev.eliminated) {
      if (ev.victimId === window.AstroNet.peerId) {
        window.AstroAudio.playEliminated();
      }
      showArenaFloatingBanner(
        (dmg >= 2 ? "☠️ " : "💥 ") + escapeHtml(ev.victimName) + " eliminato!",
        "#ff3370",
        2000
      );
    } else {
      showArenaFloatingBanner(
        (dmg >= 2 ? "☠️ Esplosione CRITICA su " : "💥 Esplosa su ") +
          escapeHtml(ev.victimName) + " (-" + dmg + " ♥)",
        dmg >= 2 ? "#ff3370" : "#ffc425",
        1900
      );
    }

    refreshArenaHUD();
  }

  function applyNewSequenceEvent(ev) {
    const m = room.match;
    if (!m) return;
    hideModIntroOverlay();
    m.sequenceNum = ev.sequenceNum;
    m.phase = ev.phase || "TURN";
    m.isMegaRound = !!ev.isMegaRound;
    m.megaRemainingSec = ev.megaRemainingSec || 0;
    if (ev.categoryId) recordSeenCategoryId(ev.categoryId);
    if (ev.isMegaRound && ev.megaQuestionId) recordSeenMegaId(ev.megaQuestionId);
    m.categoryId = ev.categoryId;
    m.prompt = ev.prompt;
    m.holderIndex = ev.holderIndex;
    m.holderId = ev.holderId;
    if (ev.speedMult) m.speedMult = ev.speedMult;
    m.modSpeedMult = typeof ev.modSpeedMult === "number" ? ev.modSpeedMult : 1.0;
    m.direction = ev.direction || 1;
    m.activeModifier = ev.activeModifier || null;
    m.ghostOffer = ev.ghostOffer || null;
    if (ev.roundPowers) {
      applyRoundPowersMap(m, ev.roundPowers);
    }
    m.liveTypingText = "";
    m.usedCanonicalMap = Object.create(null);
    m.usedWordsList = [];
    m.heat = 0.08;
    m.lastSenderId = null;
    m.radarJamTargetId = null;
    m.stasisUntilMs = 0;
    m.stasisUntilLocal = 0;
    m.recycleActiveForId = null;

    lastRenderedUsedSig = "";
    lastAnimatedPromptKey = "";
    lastAnimatedModBarSig = "";
    $("used-answers-list").innerHTML = "";
    if ($("used-drawer-chips")) $("used-drawer-chips").innerHTML = "";
    if ($("inline-used-chips")) $("inline-used-chips").innerHTML = "";
    $("arena-answer-feed").innerHTML = "";
    usedDrawerOpen = false;
    $("input-answer").value = "";
    syncClearAnswerButton();
    $("answer-feedback").textContent = "";

    if (m.phase === "TURN" && ev.holderId) {
      const nRx = getSeatReaction(ev.holderId);
      if (nRx) nRx.catchAt = fxNowMs();
    }
    if (m.phase === "TURN" && ev.holderId === window.AstroNet.peerId) {
      window.AstroAudio.playTurnAlert();
    }

    refreshArenaHUD();
    if (ev.roundPowers && m.powersEnabled) {
      updatePowerButtonUI(true);
    }
    focusInputIfMyTurn();

    if (m.phase === "MOD_INTRO" && m.activeModifier) {
      const modKicker = m.isMegaRound
        ? "🌟 EVENTO RARISSIMO! 🌟"
        : (m.activeModifier.chosenByGhosts ? "👻 SCELTO DAI FANTASMI!" : "MODIFICATORE DEL ROUND");
      showModIntroOverlay({
        kicker: modKicker,
        icon: m.activeModifier.icon,
        title: m.activeModifier.title,
        desc: m.activeModifier.desc,
        color: m.activeModifier.color,
        sound: m.activeModifier.sound,
        durationMs: ev.introMs || (m.isMegaRound ? MEGA_INTRO_MS : MOD_ROUND_INTRO_MS),
        hint: m.isMegaRound
          ? "Mani sulla tastiera! Tra poco si parte tutti insieme..."
          : "Leggi l'effetto: il round parte tra poco..."
      });
    } else if (m.activeModifier) {
      window.AstroAudio.playModifier(m.activeModifier.sound);
      showArenaFloatingBanner(
        m.activeModifier.icon + " " + escapeHtml(m.activeModifier.title) + " · " + escapeHtml(m.activeModifier.desc),
        m.activeModifier.color,
        2600
      );
    }
  }

  // ==================== RISULTATI & PODIO ====================
  function applyMatchOverEvent(ev) {
    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    hideModIntroOverlay();
    if (room) room.state = "RESULTS";

    window.AstroAudio.playVictory();

    const myStandingIdx = ev.standings.findIndex(function (p) { return p.id === window.AstroNet.peerId; });
    const meInMatch = myStandingIdx !== -1 ? ev.standings[myStandingIdx] : null;
    const gm = ev.gameMode || "ffa";
    const iWon = gm === "teams"
      ? !!(meInMatch && ev.winningTeam && meInMatch.team === ev.winningTeam)
      : (gm === "raid" ? !!ev.raidVictory : !!(ev.winner && ev.winner.id === window.AstroNet.peerId));

    let earnedShards = 12;
    let eloDelta = 0;

    if (meInMatch) {
      const pts = meInMatch.points || 0;
      profile.matchesPlayed++;
      profile.totalAnswers += meInMatch.answersCount || 0;
      profile.totalPoints += pts;
      earnedShards += Math.floor(pts / 15);

      if (iWon) {
        profile.wins++;
        profile.winStreak++;
        if (profile.winStreak > profile.bestStreak) profile.bestStreak = profile.winStreak;
        earnedShards += (gm === "raid" ? 45 : 35);
      } else {
        profile.winStreak = 0;
      }

      if (ev.cup && ev.cup.finished) {
        const isCupChamp = (gm === "teams" && ev.cup.winningTeam && meInMatch.team === ev.cup.winningTeam) ||
          (gm === "raid" && ev.cup.raidWins > 0) ||
          (ev.cup.champion && ev.cup.champion.id === window.AstroNet.peerId);
        if (isCupChamp) earnedShards += 40;
      }

      if (ev.standings.length >= 2 && gm === "ffa") {
        const oppAvgElo =
          ev.standings
            .filter(function (p) { return p.id !== window.AstroNet.peerId; })
            .reduce(function (acc, p) { return acc + (p.elo || 1000); }, 0) /
          (ev.standings.length - 1);

        const expected = 1 / (1 + Math.pow(10, (oppAvgElo - profile.elo) / 400));
        const placementScore = 1 - myStandingIdx / (ev.standings.length - 1);
        const kFactor = ev.mode === "ranked" ? 34 : 16;
        eloDelta = Math.round(kFactor * (placementScore - expected));
        profile.elo = Math.max(600, profile.elo + eloDelta);
      }

      if (ev.rarestInMatch && ev.rarestInMatch.points === 100 && ev.rarestInMatch.playerName === profile.nickname) {
        profile.quasarHits++;
      }
      if (
        ev.rarestInMatch &&
        ev.rarestInMatch.playerName === profile.nickname &&
        (!profile.rarestEver || ev.rarestInMatch.points >= profile.rarestEver.points)
      ) {
        profile.rarestEver = ev.rarestInMatch;
      }
    }

    profile.shards += earnedShards;
    saveProfile();
    refreshProfileUI();

    const isCup = !!(ev.cup && ev.cup.active);
    const c = isCup ? ev.cup : null;
    const isCupFinale = !!(c && c.finished);

    let heroKicker = "";
    let resTitle = "";
    let resSub = "";
    let heroAvatarId = "astro_krill";
    let heroCrown = true;

    const spotlightPlayer = (isCupFinale && c && c.champion)
      ? c.champion
      : (ev.winner || ev.standings[0] || null);
    heroAvatarId = spotlightPlayer ? (spotlightPlayer.avatar || "astro_krill") : "astro_krill";

    if (isCupFinale) {
      heroKicker = "🏆 GRAN FINALE COPPA · " + c.totalStages + " TAPPE";
      if (gm === "teams") {
        const winRed = c.winningTeam === "red";
        resTitle = (winRed ? "🟥 " : "🟦 ") + "CAMPIONE: " + (winRed ? "SQUADRA ROSSA" : "SQUADRA CIANO");
        resSub = "Tappe vinte " + ((c.teamWins && c.teamWins.cyan) || 0) + " - " + ((c.teamWins && c.teamWins.red) || 0) + " · " + ev.totalPlayers + " giocatori";
      } else if (gm === "raid") {
        resTitle = "🏆 RAID COMPLETATI: " + (c.raidWins || 0) + "/" + c.totalStages;
        resSub = (spotlightPlayer ? "MVP: " + spotlightPlayer.name + " · " : "") + ev.totalPlayers + " eroi";
        heroCrown = (c.raidWins || 0) > 0;
      } else {
        const champName = c.champion ? c.champion.name : "Campione";
        const iAmChamp = !!(c.champion && c.champion.id === window.AstroNet.peerId);
        resTitle = iAmChamp ? "🏆 SEI IL CAMPIONE!" : "👑 " + champName;
        resSub = (c.champion ? (c.champion.points || 0) + " pt totali · " + (c.champion.wins || 0) + " tappe vinte · " : "") + ev.totalPlayers + " giocatori";
      }
    } else if (gm === "teams" && ev.winningTeam) {
      const teamLabel = ev.winningTeam === "red" ? "SQUADRA ROSSA" : "SQUADRA CIANO";
      const teamIcon = ev.winningTeam === "red" ? "🟥" : "🟦";
      heroKicker = isCup ? ("🏆 COPPA · TAPPA " + c.currentStage + "/" + c.totalStages + " (" + (c.stageName || "") + ")") : "PARTITA A SQUADRE";
      resTitle = teamIcon + " Vince " + teamLabel + "!";
      resSub = (iWon ? "Vittoria di squadra! · " : "Sconfitta · ") + ev.totalPlayers + " giocatori · " + ev.sequencesPlayed + " round";
    } else if (gm === "raid") {
      heroKicker = isCup ? ("🏆 COPPA RAID · TAPPA " + c.currentStage + "/" + c.totalStages) : "RAID SUPERNOVA";
      resTitle = ev.raidVictory ? "🏆 BOSS SCONFITTO!" : "👹 IL BOSS HA VINTO!";
      resSub = ev.raidVictory
        ? "Completato in " + ev.sequencesPlayed + " round" + (spotlightPlayer ? " · MVP: " + spotlightPlayer.name : "")
        : "Boss rimasto a " + (ev.bossHpRemaining || 0) + "/" + (ev.bossMaxHp || 0) + " HP · " + ev.sequencesPlayed + " round";
      heroCrown = !!ev.raidVictory;
    } else {
      heroKicker = isCup
        ? ("🏆 COPPA · TAPPA " + c.currentStage + "/" + c.totalStages + " (" + (c.stageName || "") + ")")
        : (ev.wonByMega ? "🌟 MEGA DOMANDA" : (iWon ? "VITTORIA" : "FINE PARTITA"));
      resTitle = iWon
        ? "🏆 Hai vinto!"
        : "👑 Vince " + (ev.winner ? ev.winner.name : "il campione");
      const winnerStats = spotlightPlayer
        ? (spotlightPlayer.answersCount + " risp. · " + (spotlightPlayer.points || 0) + " pt · ")
        : "";
      resSub = winnerStats + ev.totalPlayers + " giocatori · " + ev.sequencesPlayed + " round";
    }

    const heroBox = $("results-hero");
    if (heroBox) heroBox.classList.toggle("is-cup-finale", isCupFinale);
    const rMain = document.querySelector(".results-main");
    if (rMain) {
      rMain.classList.remove("results-enter");
      void rMain.offsetWidth;
      rMain.classList.add("results-enter");
    }
    const podiumCanvases = [];
    if ($("results-kicker")) {
      $("results-kicker").innerHTML = window.AstroIcons.emojifyText(heroKicker, "px-icon-xs");
    }
    $("results-winner-title").innerHTML = window.AstroIcons.emojifyText(resTitle, "px-icon-md");
    $("results-subtitle").innerHTML = window.AstroIcons.emojifyText(resSub, "px-icon-xs");

    window.AstroSprites.renderAvatarToCanvas(
      $("winner-avatar-canvas"),
      heroAvatarId,
      { crown: heroCrown }
    );
    if (window.AstroVoxel3D) {
      window.AstroVoxel3D.setSceneMode("RESULTS", {
        winner: spotlightPlayer || { avatar: heroAvatarId, frame: "gold" }
      });
    }

    const eloSign = eloDelta >= 0 ? "+" + eloDelta : String(eloDelta);
    $("results-rewards-row").innerHTML =
      '<span class="reward-chip">+' + earnedShards + ' ' + window.AstroIcons.imgHtml("shard", "px-icon-xs") + '</span>' +
      (gm === "ffa" ? '<span class="reward-chip">Elo ' + eloSign + ' (' + profile.elo + ')</span>' : '');

    // SCALATA GALATTICA + PODIO + CLASSIFICA UNIFICATA (v38 pulita, nessuna tabella duplicata!)
    const nextCupBtn = $("btn-next-cup-stage");
    const trackEl = $("cup-climb-track");
    const podiumEl = $("cup-podium-stage");
    const cupListEl = $("cup-standings-list");
    const tableEl = $("results-standings");
    const primaryCard = document.querySelector(".results-primary-card");
    const primaryTitleEl = $("results-primary-title");
    const finBadge = $("cup-finale-badge");

    clearCupAutoTimer();
    if (primaryCard) primaryCard.classList.toggle("is-cup-active", isCup);

    if (isCup && c) {
      if (primaryTitleEl) {
        primaryTitleEl.textContent = isCupFinale ? "Podio & Classifica Coppa" : "Scalata Galattica";
      }
      if (finBadge) {
        const nextIsFinale = !c.finished && (c.currentStage + 1 === c.totalStages);
        const showFinBadge = nextIsFinale || !!c.isFinaleStage;
        finBadge.classList.toggle("hidden", !showFinBadge);
        if (showFinBadge) {
          finBadge.textContent = nextIsFinale ? "PROSSIMA: FINALE x1.5" : "FINALE · x1.5 PT";
        }
      }

      // 1. Percorso Compatto Tappe in cima
      if (trackEl) {
        trackEl.classList.remove("hidden");
        trackEl.innerHTML = "";
        const histByStage = Object.create(null);
        (c.history || []).forEach(function (h) { histByStage[h.stage] = h; });
        for (let s = 1; s <= c.totalStages; s++) {
          if (s > 1) {
            const conn = document.createElement("div");
            conn.className = "cup-node-connector" + (s <= c.currentStage + (c.finished ? 0 : 1) ? " is-lit" : "");
            trackEl.appendChild(conn);
          }
          const isDone = s <= c.currentStage;
          const isNext = !c.finished && s === c.currentStage + 1;
          const isFinNode = s === c.totalStages;
          const node = document.createElement("div");
          node.className = "cup-node" + (isDone ? " is-done" : (isNext ? " is-next" : "")) + (isFinNode ? " is-finale-node" : "");
          const stName = getCupStageName(s, c.totalStages);
          const iconId = isDone ? "check" : (isNext ? "rocket" : (isFinNode ? "cup_flag" : "star_badge"));
          const subTxt = isDone
            ? (histByStage[s] ? histByStage[s].winnerLabel : "OK")
            : (isNext ? "PROSSIMA" : (isFinNode ? "x1.5 PT" : "Tappa " + s));
          node.innerHTML =
            window.AstroIcons.imgHtml(iconId, "px-icon-sm", stName) +
            '<div class="cup-node-text">' +
              '<strong class="cup-node-name">' + s + '. ' + escapeHtml(stName) + '</strong>' +
              '<span class="cup-node-winner">' + escapeHtml(subTxt) + '</span>' +
            '</div>';
          trackEl.appendChild(node);
        }
      }

      // 2. Podio Compatto 3 Gradini (solo al Gran Finale)
      if (podiumEl) {
        podiumEl.innerHTML = "";
        if (c.finished) {
          podiumEl.classList.remove("hidden");
          if (c.gameMode === "teams") {
            const winCyan = c.winningTeam !== "red";
            const slot = document.createElement("div");
            slot.className = "podium-slot rank-1";
            slot.style.flex = "0 1 190px";
            slot.innerHTML =
              '<div class="podium-avatar-wrap">' + window.AstroIcons.imgHtml(winCyan ? "team_cyan" : "team_red", "px-icon-mode") + '</div>' +
              '<strong class="podium-name" style="color:' + (winCyan ? "#22e6ff" : "#ff3370") + '">' + (winCyan ? "SQUADRA CIANO" : "SQUADRA ROSSA") + '</strong>' +
              '<div class="podium-block">' +
                window.AstroIcons.imgHtml("crown", "px-icon-sm") +
                '<span class="podium-pts">' + ((c.teamWins && c.teamWins.cyan) || 0) + ' - ' + ((c.teamWins && c.teamWins.red) || 0) + '</span>' +
              '</div>';
            podiumEl.appendChild(slot);
          } else {
            const top3 = (c.ranking || []).slice(0, 3);
            const order = top3.length >= 3 ? [1, 0, 2] : (top3.length === 2 ? [1, 0] : [0]);
            order.forEach(function (idx) {
              const pl = top3[idx];
              if (!pl) return;
              const rankNum = idx + 1;
              const slot = document.createElement("div");
              slot.className = "podium-slot rank-" + rankNum;
              slot.style.setProperty("--slot-delay", rankNum === 3 ? "40ms" : (rankNum === 2 ? "120ms" : "210ms"));
              const avWrap = document.createElement("div");
              avWrap.className = "podium-avatar-wrap";
              const cv = document.createElement("canvas");
              cv.width = rankNum === 1 ? 52 : 42;
              cv.height = rankNum === 1 ? 52 : 42;
              window.AstroSprites.renderAvatarToCanvas(cv, pl.avatar || "astro_krill", { crown: rankNum === 1 });
              podiumCanvases.push({
                canvas: cv,
                avatarId: pl.avatar || "astro_krill",
                crown: rankNum === 1,
                rankNum: rankNum,
                seed: rankNum * 19
              });
              avWrap.appendChild(cv);
              slot.appendChild(avWrap);
              const nm = document.createElement("strong");
              nm.className = "podium-name";
              nm.textContent = pl.name;
              slot.appendChild(nm);
              const blk = document.createElement("div");
              blk.className = "podium-block";
              const medId = rankNum === 1 ? "medal_1" : (rankNum === 2 ? "medal_2" : "medal_3");
              const scoreTxt = c.gameMode === "raid" ? ((pl.bossDamage || 0) + " dmg") : ((pl.points || 0) + " pt");
              blk.innerHTML = window.AstroIcons.imgHtml(medId, "px-icon-sm") + '<span class="podium-pts">' + scoreTxt + '</span>';
              slot.appendChild(blk);
              podiumEl.appendChild(slot);
            });
          }
        } else {
          podiumEl.classList.add("hidden");
        }
      }

      // 3. Classifica Coppa Animata (sostituisce la tabella singola così non c'è duplicazione!)
      if (tableEl) tableEl.classList.add("hidden");
      if (cupListEl) {
        cupListEl.classList.remove("hidden");
        cupListEl.innerHTML = "";
        const pendingBarAnims = [];
        if (c.gameMode === "teams") {
          const teamsRows = [
            { id: "cyan", name: "Squadra Ciano", icon: "team_cyan", color: "#22e6ff", wins: (c.teamWins && c.teamWins.cyan) || 0 },
            { id: "red", name: "Squadra Rossa", icon: "team_red", color: "#ff3370", wins: (c.teamWins && c.teamWins.red) || 0 }
          ].sort(function (a, b) { return b.wins - a.wins; });
          const maxW = Math.max(1, c.totalStages);
          teamsRows.forEach(function (tr, ti) {
            const rEl = document.createElement("div");
            rEl.className = "cup-climb-row" + (ti === 0 ? " is-leader" : "") + (tr.id === "red" ? " is-team-red" : "");
            rEl.style.setProperty("--row-delay", Math.min(ti * 40, 260) + "ms");
            const pct = Math.max(8, Math.round((tr.wins / maxW) * 100));
            rEl.innerHTML =
              '<div class="cup-climb-row-top">' +
                '<span class="cup-climb-who" style="color:' + tr.color + '">' +
                  window.AstroIcons.imgHtml(ti === 0 ? "medal_1" : "medal_2", "px-icon-medal") +
                  window.AstroIcons.imgHtml(tr.icon, "px-icon-sm") +
                  '<strong>' + tr.name + '</strong>' +
                '</span>' +
                '<span class="cup-climb-nums">' +
                  '<strong style="color:#ffe45e">' + tr.wins + ' / ' + c.totalStages + ' tappe</strong>' +
                '</span>' +
              '</div>' +
              '<div class="cup-bar-track"><div class="cup-bar-fill" style="width:0%"></div></div>';
            cupListEl.appendChild(rEl);
            pendingBarAnims.push({ el: rEl.querySelector(".cup-bar-fill"), toPct: pct });
          });
        } else {
          const ranking = c.ranking || [];
          const maxVal = Math.max(1, ranking.reduce(function (mx, cp) {
            const v = c.gameMode === "raid" ? (cp.bossDamage || 0) : (cp.points || 0);
            return v > mx ? v : mx;
          }, 1));
          ranking.forEach(function (cp, ci) {
            const rEl = document.createElement("div");
            const isMe = cp.id === window.AstroNet.peerId;
            rEl.className = "cup-climb-row" + (ci === 0 ? " is-leader" : "") + (isMe ? " is-me" : "");
            rEl.style.setProperty("--row-delay", Math.min(ci * 40, 260) + "ms");
            const med = ci === 0 ? window.AstroIcons.imgHtml("medal_1", "px-icon-medal")
              : (ci === 1 ? window.AstroIcons.imgHtml("medal_2", "px-icon-medal")
                : (ci === 2 ? window.AstroIcons.imgHtml("medal_3", "px-icon-medal") : "#" + (ci + 1)));
            const curVal = c.gameMode === "raid" ? (cp.bossDamage || 0) : (cp.points || 0);
            const prevVal = cp.prevPoints || 0;
            const fromPct = Math.max(4, Math.min(100, Math.round((prevVal / maxVal) * 100)));
            const toPct = Math.max(6, Math.min(100, Math.round((curVal / maxVal) * 100)));
            const delta = cp.rankDelta || 0;
            const deltaHtml = c.currentStage > 1
              ? (delta > 0
                ? '<span class="cup-rank-delta up">▲ +' + delta + '</span>'
                : (delta < 0 ? '<span class="cup-rank-delta down">▼ ' + delta + '</span>' : '<span class="cup-rank-delta same">•</span>'))
              : "";
            const gainHtml = (cp.lastGain || 0) > 0
              ? '<span class="cup-gain-pill">+' + cp.lastGain + (c.gameMode === "raid" ? " dmg" : " pt") + '</span>'
              : "";
            const topDiv = document.createElement("div");
            topDiv.className = "cup-climb-row-top";
            const whoSpan = document.createElement("span");
            whoSpan.className = "cup-climb-who";
            whoSpan.innerHTML = med;
            const miniAv = document.createElement("canvas");
            miniAv.width = 24;
            miniAv.height = 24;
            window.AstroSprites.renderAvatarToCanvas(miniAv, cp.avatar || "astro_krill");
            whoSpan.appendChild(miniAv);
            const nameStrong = document.createElement("strong");
            nameStrong.textContent = cp.name;
            whoSpan.appendChild(nameStrong);
            if (deltaHtml) {
              const dWrap = document.createElement("span");
              dWrap.innerHTML = deltaHtml;
              whoSpan.appendChild(dWrap.firstChild);
            }
            topDiv.appendChild(whoSpan);

            const numsSpan = document.createElement("span");
            numsSpan.className = "cup-climb-nums";
            numsSpan.innerHTML =
              gainHtml +
              '<span style="color:#12f29d">' + cp.wins + 'v</span>' +
              '<strong style="color:#ffe45e">' + curVal + (c.gameMode === "raid" ? " dmg" : " pt") + '</strong>';
            topDiv.appendChild(numsSpan);
            rEl.appendChild(topDiv);

            const track = document.createElement("div");
            track.className = "cup-bar-track";
            const fill = document.createElement("div");
            fill.className = "cup-bar-fill";
            fill.style.width = fromPct + "%";
            track.appendChild(fill);
            rEl.appendChild(track);
            cupListEl.appendChild(rEl);
            pendingBarAnims.push({ el: fill, toPct: toPct });
          });
        }
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            pendingBarAnims.forEach(function (item) {
              if (item.el) item.el.style.width = item.toPct + "%";
            });
          });
        });
      }

      // 4. Auto-Avvio tra tappe o Nuova Coppa al Finale
      if (!c.finished) {
        startCupAutoCountdown(c.autoStartSec || CUP_AUTO_START_SEC, c.nextStageName || ("TAPPA " + (c.currentStage + 1)));
        if (nextCupBtn) nextCupBtn.classList.add("hidden");
      } else {
        if (nextCupBtn) {
          const canRestartCup = !!(room && room.isHost);
          nextCupBtn.classList.toggle("hidden", !canRestartCup);
          if (canRestartCup) nextCupBtn.textContent = "Nuova Coppa →";
        }
      }
    } else {
      // Partita singola (non Coppa): nasconde elementi Coppa e mostra classifica pulita
      if (trackEl) trackEl.classList.add("hidden");
      if (podiumEl) podiumEl.classList.add("hidden");
      if (cupListEl) cupListEl.classList.add("hidden");
      if (finBadge) finBadge.classList.add("hidden");
      if (nextCupBtn) nextCupBtn.classList.add("hidden");
      if (primaryTitleEl) primaryTitleEl.textContent = "Classifica Giocatori";
      if (tableEl) {
        tableEl.classList.remove("hidden");
        tableEl.innerHTML = "";
        ev.standings.forEach(function (p, i) {
          const row = document.createElement("div");
          const isMe = p.id === window.AstroNet.peerId;
          row.className = "standing-row" + (i === 0 ? " is-first" : "") + (isMe ? " is-mine" : "");
          row.style.setProperty("--row-delay", Math.min(i * 40, 260) + "ms");
          const medal = i === 0
            ? window.AstroIcons.imgHtml("medal_1", "px-icon-medal", "#1")
            : (i === 1
              ? window.AstroIcons.imgHtml("medal_2", "px-icon-medal", "#2")
              : (i === 2 ? window.AstroIcons.imgHtml("medal_3", "px-icon-medal", "#3") : "#" + (i + 1)));
          const teamTagHtml = gm === "teams"
            ? window.AstroIcons.imgHtml(p.team === "red" ? "team_red" : "team_cyan", "px-icon-xs")
            : "";
          const rightStat = gm === "raid"
            ? '<span style="color:#ff9f1c">' + (p.bossDamage || 0) + ' dmg</span>'
            : '<span style="color:#ffe45e">' + (p.points || 0) + ' pt</span>';
          const posSpan = document.createElement("span");
          posSpan.className = "standing-pos";
          posSpan.innerHTML = medal;
          row.appendChild(posSpan);

          const whoSpan = document.createElement("span");
          whoSpan.className = "standing-who";
          const miniAv = document.createElement("canvas");
          miniAv.width = 24;
          miniAv.height = 24;
          window.AstroSprites.renderAvatarToCanvas(miniAv, p.avatar || "astro_krill");
          whoSpan.appendChild(miniAv);
          if (teamTagHtml) {
            const tWrap = document.createElement("span");
            tWrap.innerHTML = teamTagHtml;
            whoSpan.appendChild(tWrap.firstChild);
          }
          const nmEl = document.createElement("strong");
          nmEl.textContent = p.name + (p.isBot ? " (Bot)" : "");
          whoSpan.appendChild(nmEl);
          row.appendChild(whoSpan);

          const ansSpan = document.createElement("span");
          ansSpan.style.color = "#22e6ff";
          ansSpan.textContent = p.answersCount + " risp.";
          row.appendChild(ansSpan);

          const ptWrap = document.createElement("span");
          ptWrap.innerHTML = rightStat;
          row.appendChild(ptWrap.firstChild);

          tableEl.appendChild(row);
        });
      }
    }

    const rareListEl = $("rarest-ranking-list");
    const rareList = Array.isArray(ev.rarestRanking) && ev.rarestRanking.length > 0
      ? ev.rarestRanking
      : (ev.rarestInMatch ? [ev.rarestInMatch] : []);

    if (rareListEl) {
      rareListEl.innerHTML = "";
      if (rareList.length === 0) {
        rareListEl.innerHTML = '<div class="rarest-empty">Nessuna risposta registrata.</div>';
      } else {
        rareList.forEach(function (item, idx) {
          const row = document.createElement("div");
          const isMine = item.playerId && item.playerId === window.AstroNet.peerId;
          row.className = "rarest-row" + (idx === 0 ? " is-top" : "") + (isMine ? " is-mine" : "");
          row.style.setProperty("--row-delay", Math.min(idx * 40, 260) + "ms");
          const medal = idx === 0
            ? window.AstroIcons.imgHtml("medal_1", "px-icon-medal", "#1")
            : (idx === 1
              ? window.AstroIcons.imgHtml("medal_2", "px-icon-medal", "#2")
              : (idx === 2 ? window.AstroIcons.imgHtml("medal_3", "px-icon-medal", "#3") : "#" + (idx + 1)));
          const promptText = item.prompt ? " · " + escapeHtml(item.prompt) : "";
          row.innerHTML =
            '<span class="rarest-pos">' + medal + '</span>' +
            '<div class="rarest-info">' +
              '<span class="rarest-word">«' + escapeHtml(item.word) + '»</span>' +
              '<span class="rarest-meta" title="' + escapeHtml(item.prompt || "") + '">di <strong>' + escapeHtml(item.playerName) + '</strong>' + promptText + '</span>' +
            '</div>' +
            '<span class="tier-pill ' + escapeHtml(item.cssClass || "t-plankton") + '">' +
              window.AstroIcons.emojifyText(item.tierLabel || "Comune", "px-icon-xs") + ' · ' + (item.points || item.tier || 10) +
            '</span>';
          rareListEl.appendChild(row);
        });
      }
    }

    const rankPos = myStandingIdx !== -1 ? myStandingIdx + 1 : 1;
    const heartsIcons = meInMatch && meInMatch.hearts > 0 ? "❤️".repeat(meInMatch.hearts) : "💥";
    const topRareLine = rareList.length > 0
      ? "\nParola più rara: «" + rareList[0].word + "» (" + rareList[0].playerName + " · " + rareList[0].tierLabel + ")"
      : "";
    arenaFx.lastResultSummary =
      "🪐 ASTROLION 🇮🇹\n" +
      "Posizione: #" + rankPos + "/" + ev.totalPlayers + " " + heartsIcons + "\n" +
      "Risposte: " + (meInMatch ? meInMatch.answersCount : 0) +
      " · Punti: " + (meInMatch ? meInMatch.points || 0 : 0) +
      topRareLine + "\n" +
      "Elo: " + profile.elo + " (" + eloSign + ")";

    const celebNow = performance.now();
    resultsCelebration.openedAt = celebNow;
    resultsCelebration.celebrateConfetti = !(gm === "raid" && !ev.raidVictory);
    resultsCelebration.isGrandFinale = !!(isCupFinale || ev.wonByMega || (gm === "raid" && ev.raidVictory));
    resultsCelebration.secondWaveFired = false;
    resultsCelebration.lastAmbientSpawnAt = celebNow;
    resultsCelebration.confetti = [];
    resultsCelebration.hero = {
      canvas: $("winner-avatar-canvas"),
      avatarId: heroAvatarId,
      crown: heroCrown,
      celebrateHop: resultsCelebration.celebrateConfetti
    };
    resultsCelebration.podium = podiumCanvases;

    $("share-toast").classList.add("hidden");
    switchScreen("screen-results");

    const confCv = $("results-confetti-canvas");
    if (confCv) {
      confCv.width = Math.max(1, window.innerWidth);
      confCv.height = Math.max(1, window.innerHeight);
      if (resultsCelebration.celebrateConfetti && !is3DRenderActive()) {
        spawnResultsConfettiCannon(confCv.width, confCv.height, resultsCelebration.isGrandFinale);
      } else {
        const cCtx = confCv.getContext("2d");
        if (cCtx) cCtx.clearRect(0, 0, confCv.width, confCv.height);
      }
    }
  }

  // ==================== RENDERING CANVAS ARENA (PIXEL BATTLE EDITION) ====================
  function resolveTierColor(tier) {
    if (tier >= 120) return "#ffe45e";
    if (tier >= 100) return "#df57f7";
    if (tier >= 85) return "#fcd34d";
    if (tier >= 60) return "#38bdf8";
    if (tier >= 30) return "#4ade80";
    if (tier >= 15) return "#d8a4ff";
    return "#b4c6f0";
  }

  function resolveTierVisualSpec(tier, points) {
    const t = Number(tier) || 10;
    const pts = typeof points === "number" ? points : t;
    if (t >= 100) {
      return { color: "#f5d0fe", accent: "#ffe45e", tag: "✦ +" + pts + " QUASAR!", burstCount: 24, durationMs: 780 };
    }
    if (t >= 85) {
      return { color: "#ffe45e", accent: "#ff5e9c", tag: "★ +" + pts + " MOLTO RARA", burstCount: 20, durationMs: 580 };
    }
    if (t >= 60) {
      return { color: "#38bdf8", accent: "#fde047", tag: "◆ +" + pts + " RARA", burstCount: 14, durationMs: 460 };
    }
    if (t >= 30) {
      return { color: "#4ade80", accent: "#a7f3d0", tag: "+" + pts, burstCount: 11, durationMs: 360 };
    }
    if (t >= 15) {
      return { color: "#7dd3fc", accent: "#e0f2fe", tag: "+" + pts, burstCount: 8, durationMs: 280 };
    }
    return { color: "#cbd5e1", accent: "#94a3b8", tag: "+" + pts, burstCount: 6, durationMs: 220 };
  }

  function launchArenaPassBolt(opts) {
    if (!opts) return null;
    const fromIdx = typeof opts.fromIdx === "number" ? opts.fromIdx : 0;
    const toIdx = typeof opts.toIdx === "number" ? opts.toIdx : fromIdx;
    const isSelfLoop = fromIdx === toIdx;
    const startAt = fxNowMs();
    const duration = isSelfLoop ? 340 : 275;
    const kind = opts.kind || (isSelfLoop ? "boomerang" : "normal");
    const passBoltData = {
      fromIdx: fromIdx,
      toIdx: toIdx,
      progress: 0,
      startAt: startAt,
      duration: duration,
      lastStep: -1,
      isSelfLoop: isSelfLoop,
      kind: kind,
      color: opts.color || "#12f29d",
      trailId: opts.trailId || "classic",
      tier: opts.tier || 10
    };
    arenaFx.passBolt = passBoltData;
    arenaFx.beamFromIdx = fromIdx;
    arenaFx.beamToIdx = toIdx;
    arenaFx.beamSwitchAt = startAt;
    arenaFx.beamSwitchDur = duration;

    if (room && room.match && Array.isArray(room.match.players) && room.match.players[fromIdx]) {
      const geo = getArenaGeometry();
      const sFrom = getSeatCoords(fromIdx, room.match.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
      spawnShockwave(sFrom.x, sFrom.y, passBoltData.color, 95, 7.2, 3);
    }
    if (is3DRenderActive()) window.AstroVoxel3D.triggerPassBolt(passBoltData);
    return passBoltData;
  }

  function spawnShockwave(x, y, color, maxRadius, speed, blockPx) {
    if (is3DRenderActive()) {
      const geo = getArenaGeometry();
      if (Math.abs(x - geo.cx) < 12 && Math.abs(y - geo.cy) < 12) {
        window.AstroVoxel3D.spawnShockwaveCenter(color, (maxRadius || 280) / 48);
      } else if (room && room.match && Array.isArray(room.match.players)) {
        const total = room.match.players.length;
        let bestIdx = -1;
        let bestDist = 1e9;
        for (let i = 0; i < total; i++) {
          const st = getSeatCoords(i, total, geo.cx, geo.cy, geo.rx, geo.ry);
          const d = Math.hypot(st.x - x, st.y - y);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        window.AstroVoxel3D.spawnShockwaveAtSeat(bestIdx, color, 3.2);
      }
      return;
    }
    if (arenaFx.shockwaves.length > 10) arenaFx.shockwaves.shift();
    arenaFx.shockwaves.push({
      x: Math.round(x),
      y: Math.round(y),
      r: 18,
      maxR: maxRadius || 240,
      speed: speed || 7.2,
      color: color || "#22e6ff",
      px: blockPx || 4
    });
  }

  function triggerArenaFlash(color, alpha) {
    if (is3DRenderActive()) {
      window.AstroVoxel3D.triggerFlash(color, alpha);
      return;
    }
    arenaFx.flashColor = color || "#ffffff";
    arenaFx.flashAlpha = Math.max(arenaFx.flashAlpha || 0, alpha || 0.22);
  }

  function resizeArenaCanvas() {
    const canvas = $("arena-canvas");
    if (!canvas) return;
    const stage = $("orbital-stage-wrap");
    const vv = window.visualViewport;
    const rawW = (stage && stage.clientWidth > 0) ? stage.clientWidth : (vv ? vv.width : (window.innerWidth || 1280));
    const rawH = (stage && stage.clientHeight > 0) ? stage.clientHeight : (vv ? vv.height : (window.innerHeight || 760));
    const nw = Math.max(320, Math.round(rawW));
    const nh = Math.max(200, Math.round(rawH));
    if (canvas.width !== nw || canvas.height !== nh) {
      canvas.width = nw;
      canvas.height = nh;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.imageSmoothingEnabled = false;
    }
  }

  let lastArenaCssVars = { cx: "", cy: "" };

  function getArenaGeometry() {
    const canvas = $("arena-canvas");
    const w = (canvas && canvas.width > 0) ? canvas.width : (window.innerWidth || 1280);
    const h = (canvas && canvas.height > 0) ? canvas.height : (window.innerHeight || 760);

    const topZone = $("arena-top-bar-zone");
    const topSafe = (topZone && topZone.offsetHeight > 0)
      ? Math.ceil(topZone.offsetTop + topZone.offsetHeight + 16)
      : 118;

    const dockEl = $("arena-bottom-dock");
    const dockH = (dockEl && dockEl.offsetHeight > 0) ? Math.ceil(dockEl.offsetHeight + 14) : 118;
    const bottomSafe = Math.max(topSafe + 140, h - dockH - 12);

    const sideFeedEl = $("arena-side-feed");
    const sideVisible = !!(sideFeedEl && window.getComputedStyle(sideFeedEl).display !== "none" && sideFeedEl.offsetWidth > 0);
    const sideLeft = sideVisible
      ? Math.max(220, (sideFeedEl.offsetLeft > 0 ? sideFeedEl.offsetLeft : (w - sideFeedEl.offsetWidth - 12)) - 14)
      : (w - 16);

    const cx = Math.floor(w * 0.5);
    const halfAvailW = Math.max(120, Math.min(cx - 16, sideLeft - cx));
    const freeW = halfAvailW * 2;
    const freeH = Math.max(140, bottomSafe - topSafe);

    const cy = Math.floor(topSafe + freeH * 0.5);

    const scale = Math.max(0.55, Math.min(1.0, Math.min(freeH / 410, freeW / 760)));
    const podHalfW = Math.round(58 * scale);
    const podHalfH = Math.round(62 * scale);

    const rx = Math.max(92, Math.min(430, Math.floor(halfAvailW - podHalfW - 10)));
    const ry = Math.max(46, Math.min(235, Math.floor(freeH * 0.5 - podHalfH - 8)));
    const gapHalf = rx < 220 ? 0.92 : 0.78;

    const cxStr = cx + "px";
    const cyStr = cy + "px";
    if (canvas) {
      if (lastArenaCssVars.cx !== cxStr) {
        canvas.style.setProperty("--arena-cx", cxStr);
        lastArenaCssVars.cx = cxStr;
      }
      if (lastArenaCssVars.cy !== cyStr) {
        canvas.style.setProperty("--arena-cy", cyStr);
        lastArenaCssVars.cy = cyStr;
      }
    }

    return { w: w, h: h, cx: cx, cy: cy, rx: rx, ry: ry, topSafe: topSafe, scale: scale, gapHalf: gapHalf, compact: scale < 0.92 };
  }

  function triggerMultistageExplosion(opts) {
    if (is3DRenderActive()) return;
    const o = opts || {};
    const geo = getArenaGeometry();
    const ox = typeof o.cx === "number" ? o.cx : geo.cx;
    const oy = typeof o.cy === "number" ? o.cy : geo.cy;
    const tint = o.tint || (o.isCritical ? "#ffe45e" : "#ff3370");
    const tNow = fxNowMs();

    // Micro Hit-Stop arcade (65ms) per dare vero peso all'impatto
    if (!o.isPhaseBreak) {
      arenaFx.hitStopUntil = Math.max(arenaFx.hitStopUntil || -99999, tNow + 65);
    }

    // Cross-flare centrale a 8 punte pixelate
    if (arenaFx.coreFlares.length >= 12) arenaFx.coreFlares.shift();
    arenaFx.coreFlares.push({
      x: ox,
      y: oy,
      color: tint,
      startAt: tNow,
      duration: o.isBossDefeat ? 420 : (o.isPhaseBreak ? 300 : 280),
      maxLen: o.isBossDefeat ? 135 : (o.isCritical ? 110 : 88)
    });

    // Detriti solidi rotanti con scia 2-step
    const debrisCount = o.isBossDefeat ? 26 : (o.isPhaseBreak ? 16 : 20);
    const dCols = [tint, "#ffe45e", "#ff9f1c", "#ff2a6d", "#94a3b8"];
    for (let i = 0; i < debrisCount; i++) {
      if (arenaFx.explosionDebris.length >= 40) arenaFx.explosionDebris.shift();
      const ang = (i / debrisCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = (o.isBossDefeat ? 3.2 : 2.5) + Math.random() * 5.2;
      const life = 36 + Math.floor(Math.random() * 19);
      arenaFx.explosionDebris.push({
        x: ox,
        y: oy,
        prevX: ox,
        prevY: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        drag: 0.94,
        grav: 0.06,
        shape: i % 3,
        rotStep: i % 4,
        rotTimer: 0,
        color: dCols[i % dCols.length],
        coreColor: "#fff3b0",
        life: life,
        maxLife: life
      });
    }

    // Sbuffi di fumo cosmico che salgono e svaniscono dolcemente
    const smokeCols = ["#312e81", "#334155", "#4c1d95"];
    for (let sm = 0; sm < 10; sm++) {
      if (arenaFx.particles.length >= 165) arenaFx.particles.shift();
      const sAng = Math.random() * Math.PI * 2;
      const sDist = 6 + Math.random() * 24;
      const sLife = 36 + Math.floor(Math.random() * 22);
      arenaFx.particles.push({
        x: ox + Math.cos(sAng) * sDist,
        y: oy + Math.sin(sAng) * sDist,
        vx: Math.cos(sAng) * (0.4 + Math.random() * 0.7),
        vy: -(0.6 + Math.random() * 0.7),
        size: 7 + (sm % 4),
        color: smokeCols[sm % smokeCols.length],
        isSmoke: true,
        life: sLife,
        maxLife: sLife
      });
    }

    // Fulmine di detonazione direzionale dal centro verso il Pod della vittima
    if (typeof o.victimIdx === "number" && o.victimIdx >= 0) {
      if (arenaFx.detonationArcs.length >= 6) arenaFx.detonationArcs.shift();
      arenaFx.detonationArcs.push({
        targetIdx: o.victimIdx,
        color: o.isCritical ? "#ffe45e" : "#ff3370",
        startAt: tNow,
        duration: 280
      });
    }
  }

  function spawnSupernovaParticles(primaryTint) {
    if (is3DRenderActive()) {
      window.AstroVoxel3D.spawnSupernovaExplosion(primaryTint);
      return;
    }
    const geo = getArenaGeometry();
    const cols = primaryTint
      ? [primaryTint, "#ffffff", "#ffe45e", "#df57f7", "#22e6ff"]
      : ["#ff3370", "#ffc425", "#ffffff", "#22e6ff", "#df57f7"];
    for (let i = 0; i < 76; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.8 + Math.random() * 6.8;
      arenaFx.particles.push({
        x: geo.cx,
        y: geo.cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.random() < 0.45 ? 4 : (Math.random() < 0.8 ? 6 : 8),
        color: cols[i % cols.length],
        life: 34 + Math.floor(Math.random() * 26)
      });
    }
  }

  function spawnSeatBurst(playerIdx, color, count) {
    if (!room || !room.match) return;
    if (is3DRenderActive()) {
      window.AstroVoxel3D.spawnSeatBurst(playerIdx, color, count);
      return;
    }
    const total = room.match.players.length;
    if (playerIdx < 0 || playerIdx >= total) return;
    const geo = getArenaGeometry();
    const seat = getSeatCoords(playerIdx, total, geo.cx, geo.cy, geo.rx, geo.ry);
    const n = count || 14;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 1.4 + Math.random() * 3.8;
      arenaFx.particles.push({
        x: seat.x,
        y: seat.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: i % 3 === 0 ? 5 : 3,
        color: i % 4 === 0 ? "#ffffff" : (color || "#22e6ff"),
        life: 20 + Math.floor(Math.random() * 14)
      });
    }
  }

  function spawnHeartBreakFX(playerIdx, prevHearts, newHearts, maxHearts) {
    if (!room || !room.match || playerIdx < 0) return;
    const m = room.match;
    const total = m.players.length;
    if (playerIdx >= total) return;
    const geo = getArenaGeometry();
    const podScale = Math.max(0.66, Math.min(1.0, geo.scale || 1.0));
    const seat = getSeatCoords(playerIdx, total, geo.cx, geo.cy, geo.rx, geo.ry);
    const pieceScale = Math.max(1.5, 2 * podScale);

    function emitPair(wx, wy) {
      for (let side = -1; side <= 1; side += 2) {
        if (arenaFx.heartPieces.length >= 24) arenaFx.heartPieces.shift();
        arenaFx.heartPieces.push({
          x: wx + side * 2,
          y: wy,
          vx: side * (1.8 + Math.random() * 1.1),
          vy: -(3.2 + Math.random() * 1.2),
          side: side,
          rot: 0,
          vRot: side * (0.07 + Math.random() * 0.04),
          scale: pieceScale,
          life: 46,
          maxLife: 46
        });
      }
      for (let sp = 0; sp < 6; sp++) {
        if (arenaFx.particles.length >= 160) arenaFx.particles.shift();
        const a = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
        const spd = 1.4 + Math.random() * 2.6;
        arenaFx.particles.push({
          x: wx,
          y: wy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: sp % 2 === 0 ? 3 : 2,
          color: sp % 3 === 0 ? "#ffd6e4" : "#ff2a6d",
          life: 20 + Math.floor(Math.random() * 12)
        });
      }
    }

    if (m.gameMode === "teams") {
      emitPair(seat.x, seat.y + 18 * podScale);
      return;
    }

    const startIdx = Math.max(0, newHearts || 0);
    const endIdx = Math.min(maxHearts || 2, prevHearts || 0) - 1;
    if (endIdx < startIdx) return;
    const totalW = (maxHearts || 2) * 16 - 2;
    for (let hIdx = startIdx; hIdx <= endIdx; hIdx++) {
      const localHxCenter = (seat.x - Math.floor(totalW / 2)) + hIdx * 16 + 7;
      const worldHx = seat.x + (localHxCenter - seat.x) * podScale;
      const worldHy = seat.y + 21 * podScale;
      emitPair(worldHx, worldHy);
    }
  }

  function spawnShieldShatterFX(playerIdx) {
    if (!room || !room.match || playerIdx < 0) return;
    const total = room.match.players.length;
    if (playerIdx >= total) return;
    const geo = getArenaGeometry();
    const podScale = Math.max(0.66, Math.min(1.0, geo.scale || 1.0));
    const seat = getSeatCoords(playerIdx, total, geo.cx, geo.cy, geo.rx, geo.ry);
    const cols = ["#12f29d", "#22e6ff", "#a7f3d0", "#ffffff"];
    for (let i = 0; i < 14; i++) {
      if (arenaFx.shieldShards.length >= 36) arenaFx.shieldShards.shift();
      const ang = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const rxS = 44 * podScale;
      const ryS = 35 * podScale;
      const sx = seat.x + Math.cos(ang) * rxS;
      const sy = seat.y + Math.sin(ang) * ryS;
      const spd = 2.1 + Math.random() * 2.2;
      arenaFx.shieldShards.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.6,
        size: i % 3 === 0 ? 5 : 4,
        rot: ang,
        vRot: (i % 2 === 0 ? 1 : -1) * (0.12 + Math.random() * 0.08),
        color: cols[i % cols.length],
        life: 36,
        maxLife: 36
      });
    }
  }

  function triggerPlayerRejectReaction(playerId, reason) {
    if (!room || !room.match || !playerId) return;
    const pIdx = room.match.players.findIndex(function (p) { return p.id === playerId; });
    if (pIdx === -1) return;
    const rx = getSeatReaction(playerId);
    if (rx) {
      rx.rejectAt = fxNowMs();
      rx.rejectReason = reason || "invalid";
    }
    const geo = getArenaGeometry();
    const podScale = Math.max(0.66, Math.min(1.0, geo.scale || 1.0));
    const seat = getSeatCoords(pIdx, room.match.players.length, geo.cx, geo.cy, geo.rx, geo.ry);
    const sparkCol = reason === "duplicate" ? "#ffc425" : "#ff3370";
    for (let i = 0; i < 7; i++) {
      if (arenaFx.particles.length >= 160) arenaFx.particles.shift();
      const side = i % 2 === 0 ? 1 : -1;
      arenaFx.particles.push({
        x: seat.x + side * 34 * podScale,
        y: seat.y + (Math.random() - 0.5) * 26 * podScale,
        vx: side * (1.8 + Math.random() * 1.9),
        vy: (Math.random() - 0.5) * 1.6,
        size: i % 3 === 0 ? 4 : 3,
        color: i === 0 ? "#ffffff" : sparkCol,
        life: 16 + Math.floor(Math.random() * 10)
      });
    }
  }

  function applyMistakePenaltyFX(playerId, penaltyMs) {
    if (!room || !room.match || !playerId) return;
    const pIdx = room.match.players.findIndex(function (p) { return p.id === playerId; });
    const geo = getArenaGeometry();
    const secLabel = "-" + Math.max(1, Math.round((penaltyMs || 2000) / 1000)) + "s";
    arenaFx.coreKickAt = fxNowMs();
    spawnShockwave(geo.cx, geo.cy, "#ff3370", 185, 8.8, 4);
    triggerArenaFlash("#ff3370", 0.16);
    if (pIdx !== -1) {
      if (arenaFx.detonationArcs.length >= 6) arenaFx.detonationArcs.shift();
      arenaFx.detonationArcs.push({
        targetIdx: pIdx,
        color: "#ff9f1c",
        startAt: fxNowMs(),
        duration: 240
      });
      spawnFloatingCombatText(pIdx, "⏰ " + secLabel + "!", "#ff3370", true, {
        durationMs: 920,
        maxRise: 40
      });
      if (is3DRenderActive()) {
        window.AstroVoxel3D.triggerBeam(pIdx, -1, "#ff3370", 16);
        window.AstroVoxel3D.spawnShockwaveCenter("#ff3370", 3.6);
      }
    }
  }

  function triggerFuseDiceFX(diceData) {
    if (!diceData) return;
    const tNow = fxNowMs();
    arenaFx.diceRoll = {
      startAt: tNow,
      rollDuration: 880,
      totalDuration: 2250,
      revealed: false,
      lucky: !!diceData.lucky,
      deltaSec: diceData.deltaSec || (diceData.lucky ? 5 : -4),
      face: diceData.face || (diceData.lucky ? 6 : 1),
      color: diceData.color || (diceData.lucky ? "#12f29d" : "#ff3370")
    };
    if (is3DRenderActive()) {
      const col = diceData.lucky ? "#12f29d" : "#ff3370";
      window.AstroVoxel3D.spawnShockwaveCenter(col, 5.2);
      window.AstroVoxel3D.triggerFlash(col, 0.22);
      window.AstroVoxel3D.spawnFloatingTextAtSeat(-1, "🎲 " + (diceData.lucky ? "+5s!" : "-4s!"), col, true);
    }
  }

  function spawnFloatingCombatText(playerIdx, text, color, big, extraOpts) {
    if (!room || !room.match) return;
    if (is3DRenderActive()) {
      window.AstroVoxel3D.spawnFloatingTextAtSeat(playerIdx, text, color, big);
      return;
    }
    const total = room.match.players.length;
    if (playerIdx < 0 || playerIdx >= total) return;
    const ex = extraOpts || {};
    const geo = getArenaGeometry();
    const seat = getSeatCoords(playerIdx, total, geo.cx, geo.cy, geo.rx, geo.ry);
    const tNow = fxNowMs();
    let offsetY = 0;
    for (let i = 0; i < arenaFx.floatingTexts.length; i++) {
      const prevFt = arenaFx.floatingTexts[i];
      const recent = typeof prevFt.startAt === "number"
        ? (tNow - prevFt.startAt < 420)
        : (prevFt.dy < 18);
      if (Math.abs(prevFt.x - seat.x) < 34 && recent) {
        offsetY += prevFt.subText ? 28 : 20;
      }
    }
    const durationMs = ex.durationMs || 920;
    arenaFx.floatingTexts.push({
      x: seat.x,
      y: seat.y - 46 - offsetY,
      dy: 0,
      maxRise: ex.maxRise || 36,
      startAt: tNow,
      durationMs: durationMs,
      text: text,
      subText: ex.subText || "",
      tier: ex.tier || 0,
      color: color || "#ffe45e",
      big: !!big,
      life: 56,
      maxLife: 56
    });
  }

  function triggerFloatingEmote(playerId, emote) {
    window.AstroAudio.playEmote();
    if (is3DRenderActive()) {
      window.AstroVoxel3D.triggerEmote(playerId, emote);
      return;
    }
    arenaFx.floatingEmotes.push({
      playerId: playerId,
      emote: emote,
      life: 75,
      dy: 0
    });
  }

  function getSeatCoords(index, total, cx, cy, rx, ry) {
    // In modalità SQUADRE (Rosso vs Ciano): campo diviso nettamente!
    // Squadra Ciano sempre a SINISTRA, Squadra Rossa sempre a DESTRA (corridoio domanda in alto sempre libero!)
    if (room && room.match && room.match.gameMode === "teams" && Array.isArray(room.match.players) && room.match.players[index]) {
      const players = room.match.players;
      const isRed = players[index].team === "red";
      const sideIndices = [];
      for (let pi = 0; pi < players.length; pi++) {
        if ((players[pi].team === "red") === isRed) sideIndices.push(pi);
      }
      const posInSide = sideIndices.indexOf(index);
      const count = Math.max(1, sideIndices.length);
      if (count === 1) {
        return {
          x: Math.round(cx + (isRed ? 1 : -1) * rx * 0.88),
          y: cy
        };
      }
      const halfSpread = count === 2 ? 0.56 : (count === 3 ? 0.82 : Math.min(1.04, 0.76 + (count - 2) * 0.09));
      const frac = posInSide / (count - 1); // 0 = in alto, 1 = in basso
      const angle = isRed
        ? (-halfSpread + frac * (2 * halfSpread))
        : (Math.PI + halfSpread - frac * (2 * halfSpread));
      return {
        x: Math.round(cx + Math.cos(angle) * rx),
        y: Math.round(cy + Math.sin(angle) * ry)
      };
    }

    if (total <= 1) {
      return { x: Math.round(cx + rx * 0.85), y: cy };
    }
    if (total === 2) {
      // 1v1 faccia a faccia a sinistra e destra della stella centrale (spazio sopra libero per la domanda!)
      return {
        x: Math.round(cx + (index === 0 ? -1 : 1) * rx * 0.84),
        y: cy
      };
    }
    // Arco aperto in alto: lascia sempre un corridoio libero subito sopra la Stella Centrale per la scritta della domanda!
    const gapHalf = rx < 220 ? 1.0 : 0.88;
    const span = Math.PI * 2 - gapHalf * 2;
    const angle = -Math.PI / 2 + gapHalf + (index / (total - 1)) * span;
    return {
      x: Math.round(cx + Math.cos(angle) * rx),
      y: Math.round(cy + Math.sin(angle) * ry)
    };
  }

  function resolveCoreVisualMode(m) {
    if (m.isMegaRound || m.phase === "MEGA_RACE" || m.phase === "MEGA_SOLVED" || m.phase === "MEGA_WON") return "mega";
    if (m.stasisUntilLocal && m.stasisUntilLocal > Date.now()) return "freeze";
    const modId = m.activeModifier ? m.activeModifier.id : "";
    if (modId === "freeze") return "freeze";
    if (modId === "turbo" || modId === "escalate_round") return "turbo";
    if (modId === "critical_bomb" || modId === "no_buffer" || modId === "mistake_penalty") return "critical";
    if (modId === "hidden_fuse" || modId === "blackout") return "stealth";
    if (modId === "heal_hunt") return "gold";
    return "normal";
  }

  function drawPixelCornerBrackets(ctx, x, y, w, h, len, thick, color) {
    ctx.fillStyle = color;
    // Alto-Sx
    ctx.fillRect(x, y, len, thick);
    ctx.fillRect(x, y, thick, len);
    // Alto-Dx
    ctx.fillRect(x + w - len, y, len, thick);
    ctx.fillRect(x + w - thick, y, thick, len);
    // Basso-Sx
    ctx.fillRect(x, y + h - thick, len, thick);
    ctx.fillRect(x, y + h - len, thick, len);
    // Basso-Dx
    ctx.fillRect(x + w - len, y + h - thick, len, thick);
    ctx.fillRect(x + w - thick, y + h - len, thick, len);
  }

  function drawPixelPodBox(ctx, cx, cy, w, h, bgCol, borderCol, topShineCol, cutPx) {
    const x = Math.round(cx - w / 2);
    const y = Math.round(cy - h / 2);
    const c = cutPx || 4;

    // Ombra pixel netta sotto al pod
    ctx.fillStyle = "rgba(2, 3, 10, 0.85)";
    ctx.fillRect(x + c, y + 4, w - c * 2, h);
    ctx.fillRect(x, y + c + 4, w, h - c * 2);

    // Cornice esterna smussata a gradini pixel
    ctx.fillStyle = borderCol;
    ctx.fillRect(x + c, y, w - c * 2, h);
    ctx.fillRect(x, y + c, w, h - c * 2);

    // Interno del pod
    const t = 3;
    ctx.fillStyle = bgCol;
    ctx.fillRect(x + c, y + t, w - c * 2, h - t * 2);
    ctx.fillRect(x + t, y + c, w - t * 2, h - c * 2);

    // Luce superiore pixelata stile arcade
    if (topShineCol) {
      ctx.fillStyle = topShineCol;
      ctx.fillRect(x + c + 2, y + t, w - (c + 2) * 2, 2);
    }
  }

  function startArenaRenderLoop() {
    const canvas = $("arena-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    window.addEventListener("resize", resizeArenaCanvas);
    resizeArenaCanvas();

    function render(now) {
      if (is3DRenderActive()) {
        window.AstroVoxel3D.bindRoomAndProfile(room, profile);
        if (room && room.state === "PLAYING" && room.match) {
          const m3 = room.match;
          const mod3 = m3.activeModifier ? m3.activeModifier.id : "";
          const isHidden3 = mod3 === "hidden_fuse";
          const effSpd3 = (m3.speedMult || 1.0) * (m3.modSpeedMult || 1.0);
          const isStasis3 = !!(m3.stasisUntilLocal && m3.stasisUntilLocal > Date.now());
          if ((m3.phase === "TURN" || m3.phase === "MEGA_RACE") && !isStasis3) {
            if (isHidden3) {
              if (now - lastBeepAt >= 760) {
                lastBeepAt = now;
                window.AstroAudio.playTick(0.14);
              }
            } else {
              const spdFactor3 = Math.sqrt(Math.max(0.4, effSpd3));
              const intervalMs3 = Math.max(115, (880 - (m3.heat || 0) * 670) / spdFactor3);
              if (now - lastBeepAt >= intervalMs3) {
                lastBeepAt = now;
                window.AstroAudio.playTick(Math.min(1, (m3.heat || 0) * spdFactor3 * 0.9));
              }
            }
          }
        }
        requestAnimationFrame(render);
        return;
      }

      if (room && room.state === "PLAYING" && room.match) {
        resizeArenaCanvas();
        const m = room.match;
        const geo = getArenaGeometry();
        const w = geo.w;
        const h = geo.h;
        const cx = geo.cx;
        const cy = geo.cy;
        const rx = geo.rx;
        const ry = geo.ry;
        const arenaScale = geo.scale || 1.0;
        const isCompactArena = !!geo.compact;

        ctx.clearRect(0, 0, w, h);

        const dir = m.direction || 1;
        const modId = m.activeModifier ? m.activeModifier.id : "";
        const isHiddenFuse = modId === "hidden_fuse";
        const displayHeat = isHiddenFuse ? 0.22 : m.heat;
        const coreMode = resolveCoreVisualMode(m);
        const effectiveSpd = (m.speedMult || 1.0) * (m.modSpeedMult || 1.0);

        // Sincronizza telemetria continua dello sfondo stellare con tensione, velocità e modificatore
        const starMood = coreMode === "mega"
          ? "mega"
          : (coreMode === "freeze"
            ? "freeze"
            : (coreMode === "turbo"
              ? "turbo"
              : (coreMode === "stealth"
                ? "stealth"
                : ((coreMode === "critical" || displayHeat > 0.72)
                  ? "danger"
                  : ((dir === -1 || modId === "mirror_input") ? "reverse" : "normal")))));
        if (window.AstroSprites && window.AstroSprites.setStarfieldTelemetry) {
          window.AstroSprites.setStarfieldTelemetry({
            mood: starMood,
            heat: displayHeat,
            bombSpeed: effectiveSpd,
            direction: dir,
            modId: modId,
            cx: cx,
            cy: cy,
            inArena: true
          });
        } else if (window.AstroSprites && window.AstroSprites.setStarfieldMood) {
          window.AstroSprites.setStarfieldMood(starMood);
        }

        // Tick audio della miccia (sospeso in silenzio glaciale durante STASI 4s!)
        const isStasisNow = !!(m.stasisUntilLocal && m.stasisUntilLocal > Date.now());
        if ((m.phase === "TURN" || m.phase === "MEGA_RACE") && !isStasisNow) {
          if (isHiddenFuse) {
            if (now - lastBeepAt >= 760) {
              lastBeepAt = now;
              window.AstroAudio.playTick(0.14);
            }
          } else {
            const spdFactor = Math.sqrt(Math.max(0.4, effectiveSpd));
            const intervalMs = Math.max(115, (880 - m.heat * 670) / spdFactor);
            if (now - lastBeepAt >= intervalMs) {
              lastBeepAt = now;
              window.AstroAudio.playTick(Math.min(1, m.heat * spdFactor * 0.9));
            }
          }
        }

        // Elabora eventuali scoppi a catena schedulati (es. sconfitta Raid Boss)
        for (let sbi = arenaFx.scheduledBursts.length - 1; sbi >= 0; sbi--) {
          const sb = arenaFx.scheduledBursts[sbi];
          if (now >= sb.triggerAt) {
            triggerMultistageExplosion({
              cx: cx + (sb.ox || 0),
              cy: cy + (sb.oy || 0),
              tint: sb.tint || "#ffe45e",
              isPhaseBreak: !!sb.isPhaseBreak,
              isBossDefeat: !!sb.isBossDefeat
            });
            spawnShockwave(cx + (sb.ox || 0), cy + (sb.oy || 0), sb.tint || "#ffe45e", sb.isBossDefeat ? 360 : 210, 9.5, 4);
            arenaFx.scheduledBursts.splice(sbi, 1);
          }
        }
        const hitStopActive = now < (arenaFx.hitStopUntil || -99999);

        // ==================== 1. GRIGLIA TATTICA RADAR SPAZIALE PIXEL ====================
        const isFreezeAtmos = modId === "freeze" || coreMode === "freeze";
        const isTurboAtmos = modId === "turbo" || modId === "escalate_round" || coreMode === "turbo";
        const isCritAtmos = modId === "critical_bomb" || modId === "mistake_penalty";
        const isMegaAtmos = coreMode === "mega" || m.phase === "MEGA_RACE";
        const isReverseAtmos = dir === -1 || modId === "reverse";
        const isGrowingAtmos = modId === "growing_len";
        const isMirrorAtmos = modId === "mirror_input";
        const isNoBkspAtmos = modId === "no_backspace";

        const radarCol = isMegaAtmos
          ? "rgba(255, 228, 94, 0.11)"
          : (isFreezeAtmos || isGrowingAtmos
            ? "rgba(103, 232, 249, 0.12)"
            : (isTurboAtmos
              ? "rgba(255, 140, 36, 0.12)"
              : (isCritAtmos || isNoBkspAtmos || coreMode === "critical" || displayHeat > 0.74
                ? "rgba(255, 51, 112, 0.13)"
                : (isReverseAtmos || isMirrorAtmos
                  ? "rgba(223, 87, 247, 0.12)"
                  : "rgba(91, 122, 255, 0.08)"))));
        ctx.fillStyle = radarCol;
        for (let gx = 40; gx < w - 30; gx += 16) {
          ctx.fillRect(gx, cy, 4, 2);
        }
        for (let gy = 30; gy < h - 30; gy += 16) {
          ctx.fillRect(cx, gy, 2, 4);
        }
        // Anello radar interno tratteggiato a pixel (aperto nello spazio, nessun riquadro esterno!)
        const lenPulseElapsed = now - (arenaFx.lenStepPulseAt || -99999);
        const lenPulseFrac = (lenPulseElapsed >= 0 && lenPulseElapsed < 520) ? (1 - lenPulseElapsed / 520) : 0;
        for (let rStep = 0; rStep < 36; rStep++) {
          const ra = (rStep / 36) * Math.PI * 2 - now * 0.00018 * dir;
          const rScaleBoost = isGrowingAtmos ? (0.52 + lenPulseFrac * 0.07) : 0.52;
          const ix = Math.round((cx + Math.cos(ra) * (rx * rScaleBoost)) / 3) * 3;
          const iy = Math.round((cy + Math.sin(ra) * (ry * rScaleBoost)) / 3) * 3;
          if (isGrowingAtmos && lenPulseFrac > 0.05 && rStep % 3 === 0) {
            ctx.fillStyle = rStep % 6 === 0 ? "#ffffff" : "#12f29d";
            ctx.fillRect(ix, iy, 4, 4);
            ctx.fillStyle = radarCol;
          } else {
            ctx.fillRect(ix, iy, 3, 3);
          }
        }
        // Asse speculare olografico leggero per "SCRITTURA SPECCHIATA" (lascia pulita la domanda)
        if (isMirrorAtmos) {
          const mShim = 0.20 + Math.sin(now * 0.005) * 0.08;
          ctx.save();
          ctx.globalAlpha = mShim;
          for (let my = Math.round(cy + 62 * arenaScale); my < Math.round(cy + ry + 32); my += 10) {
            ctx.fillStyle = (my % 20 === 0) ? "#38bdf8" : "#df57f7";
            ctx.fillRect(Math.round(cx) - 1, my, 2, 5);
          }
          ctx.restore();
        }
        // Tacche di misura ascendenti leggere per "SEMPRE PIÙ LUNGA"
        if (isGrowingAtmos && m.activeModifier) {
          const gTarget = m.activeModifier.minLen || 0;
          const gCap = Math.max(6, m.activeModifier.maxCap || 9);
          const notches = Math.min(10, gCap);
          ctx.save();
          for (let nIdx = 0; nIdx < notches; nIdx++) {
            const na = Math.PI * 0.16 + (nIdx / Math.max(1, notches - 1)) * (Math.PI * 0.68);
            const lit = nIdx < gTarget;
            const nx = Math.round((cx + Math.cos(na) * (rx * 0.60)) / 3) * 3;
            const ny = Math.round((cy + Math.sin(na) * (ry * 0.60)) / 3) * 3;
            ctx.globalAlpha = lit ? 0.85 : 0.22;
            ctx.fillStyle = lit ? (nIdx >= gTarget - 1 ? "#12f29d" : "#22e6ff") : "#64748b";
            ctx.fillRect(nx - 2, ny - 2, lit ? 4 : 3, lit ? 4 : 3);
          }
          ctx.restore();
        }
        // Secondo anello radar pulsante cremisi per Bomba -2 Vite
        if (isCritAtmos) {
          const critPulse = 0.5 + Math.sin(now * 0.008) * 0.5;
          ctx.save();
          ctx.fillStyle = "#ff2a5f";
          ctx.globalAlpha = 0.12 + critPulse * 0.18;
          const crScale = 0.61 + critPulse * 0.04;
          for (let cStep = 0; cStep < 28; cStep++) {
            const ca2 = (cStep / 28) * Math.PI * 2 + now * 0.00035;
            const crx = Math.round((cx + Math.cos(ca2) * (rx * crScale)) / 3) * 3;
            const cry = Math.round((cy + Math.sin(ca2) * (ry * crScale)) / 3) * 3;
            ctx.fillRect(crx, cry, 3, 3);
          }
          ctx.restore();
        }

        // ==================== 2. ATMOSFERE DEDICATE AI MODIFICATORI (Blocco 4, v47) ====================
        // Effetti orbitali strutturali per i 5 modificatori principali
        if (isFreezeAtmos && window.AstroSprites && window.AstroSprites.drawPixelSnowflake) {
          // 8 cristalli di brina orbitanti sull'anello radar interno
          for (let fc = 0; fc < 8; fc++) {
            const fa = (fc / 8) * Math.PI * 2 - now * 0.00024;
            const fx = cx + Math.cos(fa) * (rx * 0.52);
            const fy = cy + Math.sin(fa) * (ry * 0.52);
            const twinkleF = 0.36 + Math.abs(Math.sin(now * 0.002 + fc * 1.1)) * 0.32;
            window.AstroSprites.drawPixelSnowflake(ctx, fx, fy, fc % 2 === 0 ? 1 : 2, "#67e8f9", "#ffffff", twinkleF);
          }
        }

        if (isMegaAtmos && window.AstroSprites && window.AstroSprites.drawPixelStar4) {
          // Corona di 10 stelle dorate a 4 punte controrotanti (attenuate dietro la domanda in alto)
          for (let ms = 0; ms < 10; ms++) {
            const ma = (ms / 10) * Math.PI * 2 - now * 0.00032;
            const mTopDist = Math.abs(Math.atan2(Math.sin(ma + Math.PI / 2), Math.cos(ma + Math.PI / 2)));
            if (mTopDist < 0.62) continue;
            const mx = cx + Math.cos(ma) * (rx * 0.68);
            const my = cy + Math.sin(ma) * (ry * 0.68);
            const mArm = 3 + Math.round(Math.abs(Math.sin(now * 0.0045 + ms * 0.9)) * 2);
            ctx.save();
            ctx.globalAlpha = mTopDist < 0.85 ? 0.35 : 0.78;
            window.AstroSprites.drawPixelStar4(ctx, mx, my, mArm, 2, ms % 2 === 0 ? "#ffe45e" : "#f5d0fe", "#ffffff");
            ctx.restore();
          }
        }

        if (isReverseAtmos) {
          // 3 onde ellittiche viola che si contraggono verso il centro in senso antiorario!
          ctx.save();
          for (let wIdx = 0; wIdx < 3; wIdx++) {
            const wavePhase = 1 - (((now * 0.00055) + wIdx / 3) % 1);
            const scaleW = 0.28 + wavePhase * 0.80;
            const wAlpha = Math.sin(wavePhase * Math.PI) * 0.42;
            if (wAlpha <= 0.03) continue;
            const wDots = 28;
            const wCol = wIdx === 0 ? "#df57f7" : (wIdx === 1 ? "#c084fc" : "#f5d0fe");
            for (let wd = 0; wd < wDots; wd++) {
              if (wd % 2 === 1) continue;
              const wa = (wd / wDots) * Math.PI * 2 - now * 0.0016 + wIdx * 0.4;
              const wTopDist = Math.abs(Math.atan2(Math.sin(wa + Math.PI / 2), Math.cos(wa + Math.PI / 2)));
              if (wTopDist < 0.72) continue;
              const wx = Math.round((cx + Math.cos(wa) * rx * scaleW) / 3) * 3;
              const wy = Math.round((cy + Math.sin(wa) * ry * scaleW) / 3) * 3;
              ctx.fillStyle = wCol;
              ctx.globalAlpha = wAlpha;
              ctx.fillRect(wx, wy, 3, 3);
            }
          }
          ctx.restore();
        }

        // Particelle atmosferiche dinamiche (capped <= 44 per 60fps fluidi su tablet)
        if (arenaFx.ambientSparks.length < 44) {
          if (isFreezeAtmos && arenaFx.ambientSparks.length < 28 && Math.random() < 0.36) {
            const variant = Math.random() < 0.34 ? 0 : (Math.random() < 0.65 ? 1 : 2);
            arenaFx.ambientSparks.push({
              kind: "snowflake",
              variant: variant,
              x: 24 + Math.random() * Math.max(40, w - 48),
              y: -8,
              vx: 0,
              vy: 0.35 + Math.random() * 0.50,
              swayAmp: 0.35 + Math.random() * 0.55,
              phase: Math.random() * Math.PI * 2,
              color: Math.random() < 0.55 ? "#a5f3fc" : "#38bdf8",
              life: 240 + Math.floor(Math.random() * 140),
              maxLife: 380
            });
          } else if (isTurboAtmos && arenaFx.ambientSparks.length < 30 && Math.random() < Math.min(0.82, 0.36 + Math.max(0, effectiveSpd - 1.0) * 0.32)) {
            if (Math.random() < 0.72) {
              // Scia arancione tangenziale lungo la fascia orbitale
              const tAng = Math.random() * Math.PI * 2;
              const band = 0.72 + Math.random() * 0.42;
              const sx = cx + Math.cos(tAng) * rx * band;
              const sy = cy + Math.sin(tAng) * ry * band;
              const tx = -Math.sin(tAng) * dir;
              const ty = Math.cos(tAng) * dir * (ry / Math.max(1, rx));
              const tl = Math.max(0.01, Math.hypot(tx, ty));
              const spd = 2.8 + Math.random() * 2.2;
              arenaFx.ambientSparks.push({
                kind: "turbo_streak",
                x: sx,
                y: sy,
                vx: (tx / tl) * spd,
                vy: (ty / tl) * spd,
                len: 14 + Math.floor(Math.random() * 10),
                color: Math.random() < 0.5 ? "#ffe45e" : "#ff9f1c",
                tailColor: "#ff6b00",
                life: 20 + Math.floor(Math.random() * 12),
                maxLife: 32
              });
            } else {
              // Scia esterna di vento iper-veloce
              const fromLeft = Math.random() < 0.5;
              const spdX = (3.8 + Math.random() * 2.4) * (fromLeft ? 1 : -1);
              arenaFx.ambientSparks.push({
                kind: "turbo_streak",
                x: fromLeft ? -16 : (w + 16),
                y: 44 + Math.random() * Math.max(40, h - 120),
                vx: spdX,
                vy: 0,
                len: 16 + Math.floor(Math.random() * 12),
                color: "#ffd166",
                tailColor: "#ea580c",
                life: 36 + Math.floor(Math.random() * 20),
                maxLife: 56
              });
            }
          } else if (isCritAtmos && arenaFx.ambientSparks.length < 30 && Math.random() < 0.45) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.4 + Math.random() * 1.8;
            arenaFx.ambientSparks.push({
              kind: "crit_spark",
              x: cx + Math.cos(ang) * 34 * arenaScale,
              y: cy + Math.sin(ang) * 34 * arenaScale,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              flipEvery: 4 + Math.floor(Math.random() * 3),
              tick: 0,
              size: Math.random() < 0.5 ? 3 : 2,
              color: Math.random() < 0.3 ? "#ffe45e" : "#ff2a5f",
              life: 28 + Math.floor(Math.random() * 18),
              maxLife: 46
            });
          } else if (isMegaAtmos && arenaFx.ambientSparks.length < 32 && Math.random() < 0.48) {
            arenaFx.ambientSparks.push({
              kind: "mega_sparkle",
              x: 32 + Math.random() * Math.max(40, w - 64),
              y: h - 16 - Math.random() * 26,
              vx: (Math.random() - 0.5) * 0.45,
              vy: -(0.85 + Math.random() * 1.25),
              phase: Math.random() * Math.PI * 2,
              arm: Math.random() < 0.42 ? 4 : (Math.random() < 0.78 ? 3 : 2),
              color: Math.random() < 0.68 ? "#ffe45e" : (Math.random() < 0.5 ? "#fef08a" : "#f5d0fe"),
              life: 75 + Math.floor(Math.random() * 35),
              maxLife: 110
            });
          } else if (isReverseAtmos && arenaFx.ambientSparks.length < 28 && Math.random() < 0.42) {
            const rAng = Math.random() * Math.PI * 2;
            const rBand = 0.78 + Math.random() * 0.32;
            const rx0 = cx + Math.cos(rAng) * rx * rBand;
            const ry0 = cy + Math.sin(rAng) * ry * rBand;
            const rtx = Math.sin(rAng); // antiorario
            const rty = -Math.cos(rAng) * (ry / Math.max(1, rx));
            const rtl = Math.max(0.01, Math.hypot(rtx, rty));
            arenaFx.ambientSparks.push({
              kind: "reverse_mote",
              x: rx0,
              y: ry0,
              vx: (rtx / rtl) * 1.45 - Math.cos(rAng) * 0.35,
              vy: (rty / rtl) * 1.45 - Math.sin(rAng) * 0.35,
              size: Math.random() < 0.5 ? 3 : 2,
              color: Math.random() < 0.6 ? "#df57f7" : "#c084fc",
              life: 32 + Math.floor(Math.random() * 18),
              maxLife: 50
            });
          } else if (isMirrorAtmos && arenaFx.ambientSparks.length < 22 && Math.random() < 0.24) {
            const offX = 48 + Math.random() * Math.max(60, rx * 0.9);
            const offY = (Math.random() - 0.35) * ry * 1.1;
            const driftY = -(0.35 + Math.random() * 0.45);
            arenaFx.ambientSparks.push({
              kind: "mirror_twin",
              x: cx - offX,
              y: cy + offY,
              vx: -0.2,
              vy: driftY,
              size: 3,
              color: "#38bdf8",
              life: 48,
              maxLife: 48
            });
            arenaFx.ambientSparks.push({
              kind: "mirror_twin",
              x: cx + offX,
              y: cy + offY,
              vx: 0.2,
              vy: driftY,
              size: 3,
              color: "#df57f7",
              life: 48,
              maxLife: 48
            });
          } else if (isGrowingAtmos && arenaFx.ambientSparks.length < 16 && Math.random() < 0.20) {
            arenaFx.ambientSparks.push({
              kind: "ruler_step",
              x: cx + (Math.random() - 0.5) * rx * 1.5,
              y: cy + ry * 0.85,
              vx: 0,
              vy: -(0.65 + Math.random() * 0.55),
              size: 3,
              color: Math.random() < 0.5 ? "#22e6ff" : "#12f29d",
              life: 52,
              maxLife: 52
            });
          } else if (isNoBkspAtmos && arenaFx.ambientSparks.length < 16 && Math.random() < 0.22) {
            const bAng = Math.random() * Math.PI * 2;
            arenaFx.ambientSparks.push({
              kind: "bksp_lock",
              x: cx + Math.cos(bAng) * rx * 0.54,
              y: cy + Math.sin(bAng) * ry * 0.54,
              vx: Math.cos(bAng) * 0.5,
              vy: Math.sin(bAng) * 0.5,
              size: 3,
              color: Math.random() < 0.5 ? "#ff5e9c" : "#ffe45e",
              life: 32,
              maxLife: 32
            });
          } else if ((modId === "heal_hunt" || modId === "rare_shield") && arenaFx.ambientSparks.length < 18 && Math.random() < 0.25) {
            arenaFx.ambientSparks.push({
              kind: "bio_spark",
              x: 40 + Math.random() * Math.max(40, w - 80),
              y: h - 20,
              vx: (Math.random() - 0.5) * 0.3,
              vy: -(0.55 + Math.random() * 0.7),
              size: Math.random() < 0.5 ? 3 : 2,
              color: Math.random() < 0.6 ? "#12f29d" : "#22e6ff",
              life: 62 + Math.floor(Math.random() * 24),
              maxLife: 86
            });
          } else if (displayHeat > 0.62 && arenaFx.ambientSparks.length < 24 && Math.random() < 0.32 + (displayHeat - 0.62) * 0.6) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.0 + Math.random() * 1.5;
            arenaFx.ambientSparks.push({
              kind: "ember",
              x: cx + Math.cos(ang) * 28,
              y: cy + Math.sin(ang) * 28,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 0.35,
              size: Math.random() < 0.45 ? 3 : 2,
              color: Math.random() < 0.55 ? "#ff3370" : "#ffc425",
              life: 30 + Math.floor(Math.random() * 16),
              maxLife: 46
            });
          }
        }

        for (let ai = arenaFx.ambientSparks.length - 1; ai >= 0; ai--) {
          const sp = arenaFx.ambientSparks[ai];
          sp.life--;
          if (sp.kind === "snowflake") {
            sp.x += Math.sin(now * 0.002 + sp.phase) * sp.swayAmp;
            sp.y += sp.vy;
            const sAlpha = Math.min(0.88, sp.life / 34);
            if (window.AstroSprites && window.AstroSprites.drawPixelSnowflake) {
              window.AstroSprites.drawPixelSnowflake(ctx, sp.x, sp.y, sp.variant, sp.color, "#ffffff", sAlpha);
            }
            if (sp.life <= 0 || sp.y > h + 16) arenaFx.ambientSparks.splice(ai, 1);
          } else if (sp.kind === "turbo_streak") {
            sp.x += sp.vx;
            sp.y += sp.vy;
            const tAlpha = Math.min(0.86, sp.life / Math.max(8, sp.maxLife * 0.45));
            if (window.AstroSprites && window.AstroSprites.drawPixelTurboStreak) {
              window.AstroSprites.drawPixelTurboStreak(ctx, sp.x, sp.y, sp.vx, sp.vy, sp.len, sp.color, sp.tailColor, tAlpha);
            }
            if (sp.life <= 0 || sp.x < -60 || sp.x > w + 60 || sp.y < -60 || sp.y > h + 60) {
              arenaFx.ambientSparks.splice(ai, 1);
            }
          } else if (sp.kind === "crit_spark") {
            sp.tick++;
            if (sp.tick % sp.flipEvery === 0) {
              sp.vx += (Math.random() - 0.5) * 1.1;
              sp.vy += (Math.random() - 0.5) * 1.1;
            }
            sp.x += sp.vx;
            sp.y += sp.vy;
            ctx.fillStyle = sp.color;
            ctx.globalAlpha = Math.min(0.95, sp.life / 16);
            ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
            ctx.globalAlpha = 1;
            if (sp.life <= 0) arenaFx.ambientSparks.splice(ai, 1);
          } else if (sp.kind === "mega_sparkle") {
            sp.x += sp.vx + Math.sin(now * 0.0028 + sp.phase) * 0.3;
            sp.y += sp.vy;
            const pulseArm = Math.max(2, Math.round(sp.arm * (0.7 + Math.abs(Math.sin(now * 0.008 + sp.phase)) * 0.5)));
            const mAlpha = Math.min(0.92, sp.life / 26);
            ctx.save();
            ctx.globalAlpha = mAlpha;
            if (window.AstroSprites && window.AstroSprites.drawPixelStar4) {
              window.AstroSprites.drawPixelStar4(ctx, sp.x, sp.y, pulseArm, 2, sp.color, "#ffffff");
            }
            ctx.restore();
            if (sp.life <= 0 || sp.y < -16) arenaFx.ambientSparks.splice(ai, 1);
          } else {
            sp.x += sp.vx;
            sp.y += sp.vy;
            ctx.fillStyle = sp.color;
            ctx.globalAlpha = Math.min(0.85, sp.life / 22);
            ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size || 3, sp.size || 3);
            ctx.globalAlpha = 1;
            if (sp.life <= 0 || sp.y < -20) arenaFx.ambientSparks.splice(ai, 1);
          }
        }

        // ==================== 3. ANELLO ORBITALE + TERRITORI SQUADRE ====================
        const isTeamsArena = m.gameMode === "teams";
        if (isTeamsArena) {
          // Sfumatura spaziale leggerissima Sinistra Ciano / Destra Rossa + linea di metà campo tratteggiata discreta
          const leftGrad = ctx.createRadialGradient(cx - rx * 0.92, cy, 10, cx - rx * 0.82, cy, Math.max(rx * 1.15, 220));
          leftGrad.addColorStop(0, "rgba(34, 230, 255, 0.11)");
          leftGrad.addColorStop(1, "rgba(34, 230, 255, 0)");
          ctx.fillStyle = leftGrad;
          ctx.fillRect(0, 0, Math.ceil(cx), h);

          const rightGrad = ctx.createRadialGradient(cx + rx * 0.92, cy, 10, cx + rx * 0.82, cy, Math.max(rx * 1.15, 220));
          rightGrad.addColorStop(0, "rgba(255, 51, 112, 0.11)");
          rightGrad.addColorStop(1, "rgba(255, 51, 112, 0)");
          ctx.fillStyle = rightGrad;
          ctx.fillRect(Math.floor(cx), 0, w - Math.floor(cx), h);

          // Sottile linea verticale pixel di divisione campo (lascia libero il nucleo e la domanda)
          ctx.fillStyle = "rgba(186, 214, 255, 0.18)";
          for (let ly = Math.round(cy + 66 * arenaScale); ly < Math.round(cy + ry + 24); ly += 12) {
            ctx.fillRect(Math.round(cx) - 1, ly, 2, 5);
          }
        }

        const orbitColor = (m.phase === "MEGA_RACE" || modId === "mega_question")
          ? "#ffe45e"
          : (modId === "freeze"
            ? "#67e8f9"
            : (modId === "turbo" || modId === "escalate_round"
              ? "#ff8c24"
              : (modId === "critical_bomb" || modId === "no_buffer" || modId === "forbid_letter" || modId === "no_common" || modId === "mistake_penalty"
                ? "#ff3370"
                : (modId === "no_backspace"
                  ? "#ff5e9c"
                  : (modId === "growing_len"
                    ? "#22e6ff"
                    : (modId === "hunt_leader"
                      ? "#ffe45e"
                      : (modId === "heal_hunt" || modId === "rare_shield"
                        ? "#12f29d"
                        : (isHiddenFuse || modId === "blackout"
                          ? "#94a3b8"
                          : (dir === -1 || modId === "must_contain_char" || modId === "password_input" || modId === "mirror_input"
                            ? "#df57f7"
                            : "#5271ff")))))))));

        // Rileva inversione di direzione per l'onda luminosa sull'anello orbitale
        if (dir !== arenaFx.lastOrbitDir) {
          arenaFx.lastOrbitDir = dir;
          arenaFx.orbitFlipAt = now;
        }
        const orbitFlipElapsed = now - (arenaFx.orbitFlipAt || -99999);
        const orbitFlipU = (orbitFlipElapsed >= 0 && orbitFlipElapsed < 560) ? (orbitFlipElapsed / 560) : -1;

        const orbitSpin = now * 0.00028 * dir * Math.min(2.4, Math.max(0.45, effectiveSpd));
        for (let d = 0; d < 64; d++) {
          const a = (d / 64) * Math.PI * 2 + orbitSpin;
          // Attenua i puntini dell'orbita nel varco superiore occupato dalla domanda sopra la stella
          const topDist = Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2)));
          const inTopArch = topDist < 0.72;
          const ox = Math.round((cx + Math.cos(a) * rx) / 3) * 3;
          const oy = Math.round((cy + Math.sin(a) * ry) / 3) * 3;
          // Doppia onda d'inversione viola/bianca lungo i 64 nodi orbitali
          const flipFrac = d / 64;
          const flipMirror = (1 - flipFrac + 0.5) % 1;
          const flipHit = orbitFlipU >= 0 && (
            Math.abs(flipFrac - orbitFlipU) < 0.11 ||
            Math.abs(flipMirror - orbitFlipU) < 0.08
          );
          const frostGlint = isFreezeAtmos && !inTopArch && ((d + Math.floor(now / 260)) % 8 === 0);
          // In Squadre l'anello orbitale si colora Ciano a sinistra e Cremisi a destra; in Specchio bicolore Ciano/Viola
          const dotColor = flipHit
            ? (d % 2 === 0 ? "#ffffff" : "#df57f7")
            : (frostGlint
              ? "#e0f2fe"
              : ((isTeamsArena && m.phase !== "MEGA_RACE")
                ? (Math.cos(a) < 0 ? "#22e6ff" : "#ff3370")
                : (isMirrorAtmos && m.phase !== "MEGA_RACE"
                  ? (Math.cos(a) < 0 ? "#38bdf8" : "#df57f7")
                  : orbitColor)));
          ctx.fillStyle = dotColor;
          ctx.globalAlpha = inTopArch ? 0.08 : (flipHit ? 0.98 : (frostGlint ? 0.95 : ((d % 4 === 0) ? 0.85 : 0.36)));
          const dotSz = flipHit ? 5 : (frostGlint ? 5 : (d % 4 === 0 ? 4 : 3));
          ctx.fillRect(ox, oy, dotSz, dotSz);
        }
        ctx.globalAlpha = 1;

        // Frecce pixelate lungo l'orbita + scia afterimage in Turbo!
        if (m.phase === "TURN" || m.phase === "MOD_INTRO") {
          const arrowBoost = orbitFlipU >= 0 ? (1 - orbitFlipU) : 0;
          const aSz = arrowBoost > 0.25 ? 5 : 4;
          const wSz = arrowBoost > 0.25 ? 4 : 3;
          const ghostCount = isTurboAtmos ? 3 : 0;
          for (let cIdx = 0; cIdx < 4; cIdx++) {
            const baseCa = (cIdx / 4) * Math.PI * 2 + orbitSpin * 2.4;
            for (let gh = ghostCount; gh >= 0; gh--) {
              const ca = baseCa - gh * 0.085 * dir;
              const cTopDist = Math.abs(Math.atan2(Math.sin(ca + Math.PI / 2), Math.cos(ca + Math.PI / 2)));
              if (cTopDist < 0.78) continue;
              const px0 = cx + Math.cos(ca) * rx;
              const py0 = cy + Math.sin(ca) * ry;
              const tx = -Math.sin(ca) * dir;
              const ty = Math.cos(ca) * dir * (ry / rx);
              const tLen = Math.max(0.01, Math.hypot(tx, ty));
              const ux = tx / tLen;
              const uy = ty / tLen;
              const nx = -uy;
              const ny = ux;
              if (gh > 0) {
                ctx.globalAlpha = Math.max(0.12, 0.55 - gh * 0.14);
                ctx.fillStyle = gh === 1 ? "#ffb74d" : "#ea580c";
              } else {
                ctx.globalAlpha = 1;
                ctx.fillStyle = arrowBoost > 0.4 ? "#ffffff" : (arrowBoost > 0 ? "#df57f7" : orbitColor);
              }
              ctx.fillRect(Math.round(px0), Math.round(py0), aSz, aSz);
              ctx.fillRect(Math.round(px0 - ux * 5 + nx * 4), Math.round(py0 - uy * 5 + ny * 4), wSz, wSz);
              ctx.fillRect(Math.round(px0 - ux * 5 - nx * 4), Math.round(py0 - uy * 5 - ny * 4), wSz, wSz);
            }
          }
          ctx.globalAlpha = 1;
        }

        const total = m.players.length;
        const holderSeat = getSeatCoords(m.holderIndex, total, cx, cy, rx, ry);

        // Scariche elettriche rosse dedicate a Bomba -2 Vite (attorno al nucleo e vicino al detentore)
        if (isCritAtmos && window.AstroSprites && window.AstroSprites.drawPixelLightningArc) {
          const arcSeedBase = Math.floor(now / 90);
          const critR = Math.round(54 * arenaScale);
          for (let ac = 0; ac < 2; ac++) {
            const a1 = ((arcSeedBase * 1.9 + ac * 3.1) % (Math.PI * 2));
            const a2 = a1 + 0.95 + ((arcSeedBase + ac) % 3) * 0.25;
            window.AstroSprites.drawPixelLightningArc(
              ctx,
              cx + Math.cos(a1) * critR,
              cy + Math.sin(a1) * critR * 0.85,
              cx + Math.cos(a2) * (critR + 14 * arenaScale),
              cy + Math.sin(a2) * (critR + 12 * arenaScale) * 0.85,
              2,
              "#ff2a5f",
              ac === 0 ? "#ffe45e" : "#ffffff",
              arcSeedBase * 7 + ac * 19
            );
          }
          // Scarica occasionale sul lato esterno dell'anello vicino al detentore (mai sopra nome/avatar!)
          if (m.phase === "TURN" && holderSeat && ((arcSeedBase % 3) !== 0)) {
            const hAng = Math.atan2((holderSeat.y - cy) / Math.max(1, ry), (holderSeat.x - cx) / Math.max(1, rx));
            const oA1 = hAng - 0.26;
            const oA2 = hAng + 0.26;
            const hTop1 = Math.abs(Math.atan2(Math.sin(oA1 + Math.PI / 2), Math.cos(oA1 + Math.PI / 2)));
            const hTop2 = Math.abs(Math.atan2(Math.sin(oA2 + Math.PI / 2), Math.cos(oA2 + Math.PI / 2)));
            if (hTop1 > 0.72 && hTop2 > 0.72) {
              const outR = 1.07;
              window.AstroSprites.drawPixelLightningArc(
                ctx,
                cx + Math.cos(oA1) * rx * outR,
                cy + Math.sin(oA1) * ry * outR,
                cx + Math.cos(oA2) * rx * outR,
                cy + Math.sin(oA2) * ry * outR,
                2,
                "#ff2a5f",
                "#ffe45e",
                arcSeedBase * 13 + 5
              );
            }
          }
        }

        // Pre-calcola posizione/tangente del passBolt attivo (usata anche dalla frusta plasma!)
        let activeBoltPos = null;
        if (arenaFx.passBolt) {
          const pbPre = arenaFx.passBolt;
          if (typeof pbPre.startAt !== "number") pbPre.startAt = now;
          if (!pbPre.duration) pbPre.duration = pbPre.fromIdx === pbPre.toIdx ? 340 : 275;
          const rawT = Math.max(0, Math.min(1, (now - pbPre.startAt) / pbPre.duration));
          const isSelf = pbPre.fromIdx === pbPre.toIdx;
          const easeT = isSelf ? rawT : (1 - Math.pow(1 - rawT, 2.15));
          const pFrom = getSeatCoords(pbPre.fromIdx, total, cx, cy, rx, ry);
          const pTo = getSeatCoords(pbPre.toIdx, total, cx, cy, rx, ry);

          function sampleBoltPoint(u) {
            if (isSelf) {
              const vx = cx - pFrom.x;
              const vy = cy - pFrom.y;
              const vl = Math.max(1, Math.hypot(vx, vy));
              const ux = vx / vl;
              const uy = vy / vl;
              const pxn = -uy;
              const pyn = ux;
              const loopOut = Math.sin(u * Math.PI) * 52 * arenaScale;
              const loopSide = Math.sin(u * Math.PI * 2) * 22 * arenaScale;
              return { x: pFrom.x + ux * loopOut + pxn * loopSide, y: pFrom.y + uy * loopOut + pyn * loopSide };
            }
            const crossesTopArch = pFrom.y < cy && pTo.y < cy && ((pFrom.x - cx) * (pTo.x - cx) < 0);
            const midX = crossesTopArch ? cx : ((pFrom.x + pTo.x) * 0.5 + (pFrom.y - pTo.y) * 0.16);
            const midY = crossesTopArch ? (cy + Math.round(78 * arenaScale)) : ((pFrom.y + pTo.y) * 0.5 + (pTo.x - pFrom.x) * 0.16);
            const omt = 1 - u;
            let bx = omt * omt * pFrom.x + 2 * omt * u * midX + u * u * pTo.x;
            let by = omt * omt * pFrom.y + 2 * omt * u * midY + u * u * pTo.y;
            if (pbPre.kind === "random") {
              const dX = pTo.x - pFrom.x;
              const dY = pTo.y - pFrom.y;
              const dL = Math.max(1, Math.hypot(dX, dY));
              const zig = Math.sin(u * Math.PI * 6) * 10 * arenaScale * Math.sin(u * Math.PI);
              bx += (-dY / dL) * zig;
              by += (dX / dL) * zig;
            }
            return { x: bx, y: by };
          }

          const ptCur = sampleBoltPoint(easeT);
          const ptNext = sampleBoltPoint(Math.min(1, easeT + 0.04));
          const ang = Math.atan2(ptNext.y - ptCur.y, ptNext.x - ptCur.x);
          activeBoltPos = { rawT: rawT, easeT: easeT, x: ptCur.x, y: ptCur.y, angle: ang, sample: sampleBoltPoint, pFrom: pFrom, pTo: pTo };
        }

        // ==================== 4. RAGGI D'ENERGIA PLASMA / MEGA DOMANDA ====================
        if (m.phase === "MEGA_RACE") {
          // Raggi dorati simultanei dal Nucleo Quasar a TUTTI i piloti vivi!
          for (let pi = 0; pi < total; pi++) {
            if (!m.players[pi].alive) continue;
            const pSeat = getSeatCoords(pi, total, cx, cy, rx, ry);
            const steps = 16;
            for (let s = 3; s < steps - 2; s++) {
              if ((s + Math.floor(now / 55) + pi) % 2 !== 0) continue;
              const t = s / steps;
              const bx = Math.round((cx + (pSeat.x - cx) * t) / 4) * 4;
              const by = Math.round((cy + (pSeat.y - cy) * t) / 4) * 4;
              ctx.fillStyle = s % 4 === 0 ? "#ffffff" : "#ffe45e";
              ctx.fillRect(bx - 2, by - 2, 4, 4);
            }
          }
          // Arco pixelato del conto alla rovescia attorno al Nucleo Mega
          const secRatio = Math.max(0, Math.min(1, (m._fuseRemainingMs || (m.megaRemainingSec * 1000) || 0) / MEGA_DURATION_MS));
          const gaugeDots = 28;
          const litDots = Math.ceil(secRatio * gaugeDots);
          for (let gd = 0; gd < gaugeDots; gd++) {
            const ga = -Math.PI / 2 + (gd / gaugeDots) * Math.PI * 2;
            const gx = Math.round((cx + Math.cos(ga) * 64) / 3) * 3;
            const gy = Math.round((cy + Math.sin(ga) * 56) / 3) * 3;
            if (gd < litDots) {
              ctx.fillStyle = (m.megaRemainingSec <= 3) ? "#ff3370" : "#ffe45e";
              ctx.fillRect(gx - 2, gy - 2, 4, 4);
            } else {
              ctx.fillStyle = "rgba(255, 228, 94, 0.16)";
              ctx.fillRect(gx - 1, gy - 1, 2, 2);
            }
          }
        } else if (m.phase === "TURN") {
          // Raggio plasma crepitante con frusta magnetica fluida durante il passaggio + 2 impulsi viaggianti
          const beamSteps = 22;
          const holderObj = m.players[m.holderIndex];
          const beamPrimary = isHiddenFuse
            ? "#94a3b8"
            : (isTeamsArena && holderObj
              ? (m.heat > 0.74 ? "#ffe45e" : (holderObj.team === "red" ? "#ff3370" : "#22e6ff"))
              : (m.heat > 0.72 ? "#ff3370" : (m.heat > 0.38 ? "#ffc425" : "#22e6ff")));
          const beamCore = isHiddenFuse ? "#e2e8f0" : "#ffffff";
          const switchingNow = !!(activeBoltPos && (now - arenaFx.beamSwitchAt) < arenaFx.beamSwitchDur);
          const beamEndX = switchingNow ? activeBoltPos.x : holderSeat.x;
          const beamEndY = switchingNow ? activeBoltPos.y : holderSeat.y;
          const dx = beamEndX - cx;
          const dy = beamEndY - cy;
          const len = Math.max(1, Math.hypot(dx, dy));
          const perpX = -dy / len;
          const perpY = dx / len;
          const crackleAmp = isHiddenFuse ? 2 : (2 + displayHeat * 8);

          for (let s = 3; s < beamSteps - 2; s++) {
            const t = s / beamSteps;
            const wave = Math.sin(now * (0.016 + displayHeat * 0.025) + s * 1.35) * crackleAmp * Math.sin(t * Math.PI);
            const bx = Math.round((cx + dx * t + perpX * wave) / 3) * 3;
            const by = Math.round((cy + dy * t + perpY * wave) / 3) * 3;
            ctx.fillStyle = beamPrimary;
            ctx.fillRect(bx - 3, by - 3, 6, 6);
            if ((s + Math.floor(now / 50)) % 2 === 0) {
              ctx.fillStyle = beamCore;
              ctx.fillRect(bx - 1, by - 1, 3, 3);
            }
          }

          // 2 impulsi energetici che corrono dal Nucleo verso il Pod attivo
          const pulseRate = isHiddenFuse ? 0.0007 : (0.0009 + displayHeat * 0.0018) * Math.min(2.2, Math.max(0.6, effectiveSpd));
          for (let pIdx = 0; pIdx < 2; pIdx++) {
            const ptU = 0.16 + (((now * pulseRate + pIdx * 0.5) % 1) * 0.68);
            const pWave = Math.sin(now * (0.016 + displayHeat * 0.025) + ptU * beamSteps * 1.35) * crackleAmp * Math.sin(ptU * Math.PI);
            const pbx = Math.round(cx + dx * ptU + perpX * pWave);
            const pby = Math.round(cy + dy * ptU + perpY * pWave);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(pbx - 4, pby - 2, 8, 4);
            ctx.fillRect(pbx - 2, pby - 4, 4, 8);
          }

          // Innesto crepitante sul bordo del Pod ricevente (senza coprire l'avatar)
          if (!switchingNow) {
            const dockX = Math.round(cx + dx * 0.84);
            const dockY = Math.round(cy + dy * 0.84);
            const dockTick = Math.floor(now / 60) % 2;
            ctx.fillStyle = dockTick === 0 ? "#ffffff" : beamPrimary;
            ctx.fillRect(dockX - 3, dockY - 3, 6, 6);
            ctx.fillRect(dockX - 5 + dockTick * 2, dockY - 1, 2, 2);
            ctx.fillRect(dockX + 3 - dockTick * 2, dockY - 1, 2, 2);
          }
        }

        // ==================== 5. COMETA DI PASSAGGIO CURVA + SCIA COSMETICA PIXEL ====================
        if (arenaFx.passBolt && activeBoltPos) {
          const pb = arenaFx.passBolt;
          const totalSteps = 20;
          const curStep = Math.floor(activeBoltPos.easeT * totalSteps);
          const tid = pb.trailId || "classic";

          for (let st = (pb.lastStep + 1); st <= curStep; st++) {
            const su = Math.max(0, Math.min(1, st / totalSteps));
            const sp = activeBoltPos.sample(su);
            const sp2 = activeBoltPos.sample(Math.min(1, su + 0.03));
            const sdx = sp2.x - sp.x;
            const sdy = sp2.y - sp.y;
            const sdl = Math.max(1, Math.hypot(sdx, sdy));
            const nx = -sdy / sdl;
            const ny = sdx / sdl;

            const stepCol = window.AstroExtras
              ? window.AstroExtras.sampleTrailColor(tid, st, pb.color || "#12f29d")
              : (pb.color || "#12f29d");
            const stepCol2 = window.AstroExtras
              ? window.AstroExtras.sampleTrailColor(tid, st + 2, stepCol)
              : stepCol;

            function pushTrailPt(pt) {
              if (arenaFx.boltTrail.length >= 96) arenaFx.boltTrail.shift();
              arenaFx.boltTrail.push(pt);
            }

            if (tid === "frost") {
              pushTrailPt({
                x: sp.x, y: sp.y, vx: (Math.random() - 0.5) * 0.25, vy: 0.18 + Math.random() * 0.2,
                color: stepCol, trailId: "frost", isGlint: st % 3 === 0, life: 20, maxLife: 20
              });
              if (st % 2 === 0) {
                const side = st % 4 === 0 ? 1 : -1;
                pushTrailPt({
                  x: sp.x + nx * side * 6, y: sp.y + ny * side * 6, vx: nx * side * 0.35, vy: 0.35,
                  color: "#e0f2fe", trailId: "frost", isGlint: false, life: 14, maxLife: 14
                });
              }
            } else if (tid === "solar") {
              for (let fi = 0; fi < 2; fi++) {
                pushTrailPt({
                  x: sp.x + (Math.random() - 0.5) * 8,
                  y: sp.y + (Math.random() - 0.5) * 6,
                  vx: (Math.random() - 0.5) * 0.5,
                  vy: -(0.55 + Math.random() * 0.75),
                  color: fi === 0 ? stepCol : stepCol2,
                  trailId: "solar",
                  life: 16 + Math.floor(Math.random() * 5),
                  maxLife: 20
                });
              }
            } else if (tid === "matrix") {
              pushTrailPt({
                x: Math.round((sp.x + (Math.random() - 0.5) * 6) / 2) * 2,
                y: Math.round(sp.y / 2) * 2,
                vx: 0,
                vy: 0.65 + Math.random() * 0.55,
                color: stepCol,
                trailId: "matrix",
                glyphBit: st % 2,
                life: 21,
                maxLife: 21
              });
            } else if (tid === "rainbow") {
              pushTrailPt({
                x: sp.x + nx * 4, y: sp.y + ny * 4, vx: nx * 0.2, vy: ny * 0.2,
                color: stepCol, trailId: "rainbow", isStar: st % 3 === 0, life: 19, maxLife: 19
              });
              pushTrailPt({
                x: sp.x - nx * 4, y: sp.y - ny * 4, vx: -nx * 0.2, vy: -ny * 0.2,
                color: stepCol2, trailId: "rainbow", isStar: false, life: 16, maxLife: 16
              });
            } else if (tid === "void") {
              pushTrailPt({
                x: sp.x, y: sp.y, vx: 0, vy: 0,
                color: "#a855f7", trailId: "void", life: 18, maxLife: 18
              });
              const offAng = st * 1.4;
              const ox = Math.cos(offAng) * 9;
              const oy = Math.sin(offAng) * 9;
              pushTrailPt({
                x: sp.x + ox, y: sp.y + oy, vx: -ox * 0.08, vy: -oy * 0.08,
                color: stepCol, trailId: "void", life: 14, maxLife: 14
              });
            } else {
              // classic — Plasma Base
              pushTrailPt({
                x: sp.x, y: sp.y, vx: 0, vy: 0,
                color: pb.color || "#12f29d", trailId: "classic", life: 16, maxLife: 16
              });
              if ((pb.tier || 10) >= 60 && st % 2 === 0) {
                const side = st % 4 === 0 ? 1 : -1;
                pushTrailPt({
                  x: sp.x + nx * side * 6, y: sp.y + ny * side * 6,
                  vx: nx * side * 0.25, vy: ny * side * 0.25,
                  color: "#ffffff", trailId: "classic", life: 12, maxLife: 12
                });
              }
            }
          }
          pb.lastStep = Math.max(pb.lastStep, curStep);

          const headCol = window.AstroExtras
            ? window.AstroExtras.sampleTrailColor(tid, curStep, pb.color || "#12f29d")
            : (pb.color || "#12f29d");
          window.AstroSprites.drawPassBombProjectile(ctx, activeBoltPos.x, activeBoltPos.y, activeBoltPos.angle, {
            color: tid === "classic" ? (pb.color || headCol) : headCol,
            trailId: tid,
            tier: pb.tier || 10,
            kind: pb.kind || "normal",
            timeMs: now,
            scale: Math.max(0.82, Math.min(1.08, arenaScale))
          });

          if (activeBoltPos.rawT >= 1) {
            const impactCol = tid === "classic" ? (pb.color || headCol) : headCol;
            spawnSeatBurst(pb.toIdx, impactCol, (pb.tier || 10) >= 85 ? 18 : 12);
            if (arenaFx.catchLocks.length >= 6) arenaFx.catchLocks.shift();
            arenaFx.catchLocks.push({
              playerIdx: pb.toIdx,
              color: impactCol,
              startAt: now,
              duration: 250
            });
            arenaFx.passBolt = null;
          }
        }

        for (let bi = arenaFx.boltTrail.length - 1; bi >= 0; bi--) {
          const bt = arenaFx.boltTrail[bi];
          if (!hitStopActive) {
            bt.x += (bt.vx || 0);
            bt.y += (bt.vy || 0);
            bt.life--;
          }
          window.AstroSprites.drawTrailParticle(ctx, bt, now);
          if (bt.life <= 0) arenaFx.boltTrail.splice(bi, 1);
        }

        // ==================== 6. ONDE D'URTO STRATIFICATE ====================
        for (let si = arenaFx.shockwaves.length - 1; si >= 0; si--) {
          const sw = arenaFx.shockwaves[si];
          if (!hitStopActive) sw.r += sw.speed;
          const progress = sw.r / Math.max(1, sw.maxR);
          const alpha = Math.max(0, 1 - progress);
          const dots = 28;
          const bpx = sw.px || 4;
          ctx.fillStyle = sw.color;
          ctx.globalAlpha = alpha * 0.85;
          for (let d = 0; d < dots; d++) {
            const a = (d / dots) * Math.PI * 2;
            const sx = Math.round((sw.x + Math.cos(a) * sw.r) / bpx) * bpx;
            const sy = Math.round((sw.y + Math.sin(a) * sw.r * 0.78) / bpx) * bpx;
            ctx.fillStyle = (progress < 0.30 && d % 2 === 0) ? "#ffffff" : sw.color;
            ctx.fillRect(sx - Math.floor(bpx / 2), sy - Math.floor(bpx / 2), bpx, bpx);
          }
          // Cresta bianca interna nei primi 30% di espansione
          if (progress < 0.30) {
            ctx.fillStyle = "#ffffff";
            ctx.globalAlpha = (1 - progress / 0.30) * 0.75;
            const innerR = Math.max(10, sw.r * 0.84);
            for (let d2 = 0; d2 < 20; d2++) {
              const a2 = (d2 / 20) * Math.PI * 2;
              const ix = Math.round((sw.x + Math.cos(a2) * innerR) / 3) * 3;
              const iy = Math.round((sw.y + Math.sin(a2) * innerR * 0.78) / 3) * 3;
              ctx.fillRect(ix - 1, iy - 1, 3, 3);
            }
          }
          ctx.globalAlpha = 1;
          if (sw.r >= sw.maxR) arenaFx.shockwaves.splice(si, 1);
        }

        // ==================== 6b. FULMINI DI DETONAZIONE CENTRO -> VITTIMA ====================
        for (let dai = arenaFx.detonationArcs.length - 1; dai >= 0; dai--) {
          const da = arenaFx.detonationArcs[dai];
          const du = (now - da.startAt) / da.duration;
          if (du >= 1) {
            arenaFx.detonationArcs.splice(dai, 1);
            continue;
          }
          if (da.targetIdx >= 0 && da.targetIdx < total) {
            const vSeatD = getSeatCoords(da.targetIdx, total, cx, cy, rx, ry);
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - du);
            window.AstroSprites.drawPixelLightningArc(
              ctx,
              cx,
              cy,
              vSeatD.x,
              vSeatD.y,
              4,
              da.color || "#ff3370",
              "#ffffff",
              Math.floor(now / 45) * 19 + dai * 37
            );
            ctx.restore();
          }
        }

        // ==================== 7. NUCLEO SUPERNOVA / RAID BOSS CENTRALE ====================
        // Interpolazione morbida dello sguardo verso il giocatore attivo
        let goalLX = 0;
        let goalLY = 0;
        if ((m.phase === "TURN" || m.phase === "MOD_INTRO") && total > 0) {
          const lookDX = holderSeat.x - cx;
          const lookDY = holderSeat.y - cy;
          const lookLen = Math.max(1, Math.hypot(lookDX, lookDY));
          goalLX = lookDX / lookLen;
          goalLY = lookDY / lookLen;
        } else if (m.phase === "MEGA_RACE") {
          goalLX = Math.cos(now * 0.004);
          goalLY = Math.sin(now * 0.004);
        }
        arenaFx.coreLookX = (arenaFx.coreLookX || 0) + (goalLX - (arenaFx.coreLookX || 0)) * 0.18;
        arenaFx.coreLookY = (arenaFx.coreLookY || 0) + (goalLY - (arenaFx.coreLookY || 0)) * 0.18;

        const explodeElapsed = now - (arenaFx.explodingAt || -99999);
        const isExploding = explodeElapsed >= 0 && explodeElapsed < (arenaFx.explodingDuration || 0);
        const kickElapsed = now - (arenaFx.coreKickAt || -99999);
        const coreScale = Math.max(0.56, Math.min(1.0, arenaScale));

        ctx.save();
        ctx.translate(cx, cy);
        if (coreScale < 0.98) ctx.scale(coreScale, coreScale);
        if (m.gameMode === "raid") {
          window.AstroSprites.drawRaidBossCore(ctx, 0, 0, now, {
            phase: m.bossPhase || 1,
            hpRatio: m.bossMaxHp > 0 ? (m.bossHp / m.bossMaxHp) : 1,
            heat: displayHeat,
            hitElapsedMs: now - (arenaFx.bossHitAt || -99999),
            hitDirX: arenaFx.bossHitDirX || 0,
            hitDirY: arenaFx.bossHitDirY || 0,
            defeated: m.phase === "BOSS_DEFEATED" || (typeof m.bossHp === "number" && m.bossHp <= 0),
            explodeElapsedMs: isExploding ? explodeElapsed : -1,
            lookX: arenaFx.coreLookX,
            lookY: arenaFx.coreLookY
          });
        } else {
          window.AstroSprites.drawSupernovaCore(ctx, 0, 0, displayHeat, now, isExploding, {
            mode: coreMode,
            direction: dir,
            speedMult: effectiveSpd,
            lookX: arenaFx.coreLookX,
            lookY: arenaFx.coreLookY,
            kickElapsedMs: kickElapsed,
            explosionElapsedMs: isExploding ? explodeElapsed : -1
          });
        }
        ctx.restore();

        // Effetto visivo STASI GLACIALE (cristalli rotanti + timer ghiacciato sotto il Nucleo)
        const stasisRemVis = (m.stasisUntilLocal || 0) - Date.now();
        if (stasisRemVis > 0 && m.phase === "TURN") {
          const stSec = (stasisRemVis / 1000).toFixed(1) + "s";
          ctx.save();
          for (let ic = 0; ic < 6; ic++) {
            const ia = now * 0.0028 + (ic / 6) * Math.PI * 2;
            const ix = Math.round(cx + Math.cos(ia) * 54 * coreScale);
            const iy = Math.round(cy + Math.sin(ia) * 44 * coreScale);
            ctx.fillStyle = "#040612";
            ctx.fillRect(ix - 4, iy - 4, 8, 8);
            ctx.fillStyle = ic % 2 === 0 ? "#67e8f9" : "#e0f2fe";
            ctx.fillRect(ix - 3, iy - 1, 6, 2);
            ctx.fillRect(ix - 1, iy - 3, 2, 6);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(ix - 1, iy - 1, 2, 2);
          }
          const badgeY = Math.round(cy + 58 * coreScale);
          drawPixelPodBox(ctx, cx, badgeY, 84, 20, "rgba(8, 36, 58, 0.94)", "#67e8f9", "#e0f2fe", 3);
          ctx.font = "bold 10px Silkscreen, monospace";
          window.AstroIcons.drawCanvasTextWithIcons(ctx, "🧊 " + stSec, cx, badgeY + 4, {
            iconSize: 12,
            fillStyle: "#e0f2fe",
            align: "center"
          });
          ctx.restore();
        }

        // Corona prismatica attorno al Nucleo durante risposta "UNO SU UN QUASAR!"
        const quasarElapsed = now - (arenaFx.coreQuasarAt || -99999);
        if (quasarElapsed >= 0 && quasarElapsed < 740) {
          const qu = quasarElapsed / 740;
          const qPal = ["#df57f7", "#ffe45e", "#22e6ff", "#f5d0fe"];
          const qAlpha = qu < 0.25 ? (qu / 0.25) : (1 - (qu - 0.25) / 0.75);
          ctx.save();
          ctx.globalAlpha = qAlpha;
          const qr = Math.round((56 + qu * 28) * coreScale);
          for (let qk = 0; qk < 4; qk++) {
            const qa = now * 0.006 + (qk / 4) * Math.PI * 2;
            const qx = cx + Math.cos(qa) * qr;
            const qy = cy + Math.sin(qa) * (qr * 0.78);
            window.AstroSprites.drawPixelStar4(ctx, qx, qy, 8, 2, qPal[qk % qPal.length], "#ffffff");
          }
          ctx.restore();
        }

        // Animazione 2D Dado Cosmico per "DADO DELLA MICCIA" (rotolamento + rivelazione + scarica al Nucleo)
        if (arenaFx.diceRoll) {
          const dr = arenaFx.diceRoll;
          const elapsed = now - dr.startAt;
          if (elapsed >= dr.totalDuration) {
            arenaFx.diceRoll = null;
          } else if (elapsed >= 0) {
            const isRolling = elapsed < dr.rollDuration;
            if (!isRolling && !dr.revealed) {
              dr.revealed = true;
              spawnShockwave(cx, cy, dr.color, 250, 9.2, 4);
              triggerArenaFlash(dr.color, dr.lucky ? 0.18 : 0.24);
              if (!dr.lucky) arenaFx.coreKickAt = now;
              arenaFx.floatingTexts.push({
                x: cx,
                y: cy - Math.round(52 * coreScale),
                dy: 0,
                maxRise: 34,
                startAt: now,
                durationMs: 1250,
                text: "🎲 " + (dr.lucky ? "+5s MICCIA!" : "-4s MICCIA!"),
                subText: "",
                tier: 85,
                color: dr.color,
                big: true,
                life: 60,
                maxLife: 60
              });
            }
            const dieX = cx + Math.round((isRolling ? Math.sin(elapsed * 0.015) * 18 : 0) * coreScale);
            const bounceY = isRolling
              ? Math.abs(Math.sin(elapsed * 0.014)) * 24
              : Math.sin(Math.min(1, (elapsed - dr.rollDuration) / 260) * Math.PI) * 10;
            const dieY = cy + Math.round((46 - bounceY) * coreScale);
            const showFace = isRolling ? ((Math.floor(elapsed / 75) % 6) + 1) : dr.face;
            const rot = isRolling ? (elapsed * 0.016) : 0;
            const popS = isRolling
              ? 1.0
              : (elapsed - dr.rollDuration < 240 ? (1 + Math.sin(((elapsed - dr.rollDuration) / 240) * Math.PI) * 0.34) : 1.0);
            const dieAlpha = elapsed > dr.totalDuration - 320 ? Math.max(0, (dr.totalDuration - elapsed) / 320) : 1;
            if (window.AstroSprites && window.AstroSprites.drawPixelCosmicDie) {
              window.AstroSprites.drawPixelCosmicDie(ctx, dieX, dieY, Math.round(34 * coreScale), showFace, {
                rolling: isRolling,
                lucky: dr.lucky,
                rotRad: rot,
                scale: popS,
                alpha: dieAlpha
              });
            }
          }
        }

        // Cross-flare centrale di detonazione (8 punte pixelate bianco/oro)
        for (let cfi = arenaFx.coreFlares.length - 1; cfi >= 0; cfi--) {
          const cf = arenaFx.coreFlares[cfi];
          const fu = (now - cf.startAt) / cf.duration;
          if (fu >= 1) {
            arenaFx.coreFlares.splice(cfi, 1);
            continue;
          }
          const grow = fu < 0.28 ? (fu / 0.28) : (1 - (fu - 0.28) / 0.72);
          const fLen = Math.round(cf.maxLen * Math.max(0.15, grow));
          const fThick = Math.max(2, Math.round((fu < 0.3 ? 10 : 8 * (1 - fu))));
          ctx.save();
          ctx.translate(Math.round(cf.x), Math.round(cf.y));
          ctx.globalAlpha = Math.max(0, fu < 0.3 ? 1 : (1 - (fu - 0.3) / 0.7));
          // Punte cardinali
          ctx.fillStyle = cf.color;
          ctx.fillRect(-fLen, -Math.floor(fThick / 2), fLen * 2, fThick);
          ctx.fillRect(-Math.floor(fThick / 2), -fLen, fThick, fLen * 2);
          // Punte diagonali a blocchetti
          const diagLen = Math.round(fLen * 0.62);
          for (let ds = 8; ds <= diagLen; ds += 6) {
            ctx.fillRect(ds - 2, ds - 2, 5, 5);
            ctx.fillRect(-ds - 2, ds - 2, 5, 5);
            ctx.fillRect(ds - 2, -ds - 2, 5, 5);
            ctx.fillRect(-ds - 2, -ds - 2, 5, 5);
          }
          // Nucleo bianco accecante
          ctx.fillStyle = "#ffffff";
          const iLen = Math.round(fLen * 0.55);
          const iTh = Math.max(2, Math.floor(fThick * 0.55));
          ctx.fillRect(-iLen, -Math.floor(iTh / 2), iLen * 2, iTh);
          ctx.fillRect(-Math.floor(iTh / 2), -iLen, iTh, iLen * 2);
          ctx.restore();
        }

        // Raggi Laser Giocatore -> Boss Supernova potenziati (muzzle flash + onda + slash X d'impatto)
        for (let bbi = arenaFx.bossBeams.length - 1; bbi >= 0; bbi--) {
          const bb = arenaFx.bossBeams[bbi];
          bb.life--;
          const pFrom = getSeatCoords(bb.fromIdx, total, cx, cy, rx, ry);
          const alpha = Math.max(0, bb.life / bb.maxLife);
          const dxB = cx - pFrom.x;
          const dyB = cy - pFrom.y;
          const lenB = Math.max(1, Math.hypot(dxB, dyB));
          const perpBX = -dyB / lenB;
          const perpBY = dxB / lenB;
          ctx.save();
          ctx.globalAlpha = alpha;
          // Muzzle flash a croce sul Pod di partenza
          const mSize = Math.round(8 + alpha * 8);
          ctx.fillStyle = bb.color;
          ctx.fillRect(Math.round(pFrom.x) - mSize, Math.round(pFrom.y) - 3, mSize * 2, 6);
          ctx.fillRect(Math.round(pFrom.x) - 3, Math.round(pFrom.y) - mSize, 6, mSize * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(Math.round(pFrom.x) - 4, Math.round(pFrom.y) - 4, 8, 8);
          // Fascio sinusoidale con anima bianca
          const bSteps = 18;
          for (let s = 1; s < bSteps; s++) {
            const u = s / bSteps;
            const wave = Math.sin(u * Math.PI * 3 - now * 0.04) * 5 * Math.sin(u * Math.PI);
            const lx = Math.round(pFrom.x + dxB * u + perpBX * wave);
            const ly = Math.round(pFrom.y + dyB * u + perpBY * wave);
            ctx.fillStyle = bb.color;
            ctx.fillRect(lx - 4, ly - 4, 8, 8);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(lx - 2, ly - 2, 4, 4);
          }
          // Slash d'impatto a X pixelata sulla corazza del Boss
          const xSpan = Math.round(10 + (1 - alpha) * 14);
          for (let xs = -xSpan; xs <= xSpan; xs += 4) {
            ctx.fillStyle = xs === 0 ? "#ffffff" : bb.color;
            ctx.fillRect(cx + xs - 2, cy + xs - 2, 5, 5);
            ctx.fillRect(cx + xs - 2, cy - xs - 2, 5, 5);
          }
          ctx.restore();
          if (bb.life <= 0) arenaFx.bossBeams.splice(bbi, 1);
        }
        // Badge minimali SOTTO il Nucleo (scalati proporzionalmente in modalità compatta)
        const coreBadgeOff1 = Math.round(64 * coreScale);
        const coreBadgeOff2 = Math.round(90 * coreScale);
        let hasPrimaryBottomBadge = false;
        if (m.phase === "MEGA_RACE") {
          hasPrimaryBottomBadge = true;
          const secLeft = typeof m.megaRemainingSec === "number" ? m.megaRemainingSec : Math.ceil(MEGA_DURATION_MS / 1000);
          const megaText = "🌟 " + secLeft + "s";
          ctx.font = "bold 13px Silkscreen, monospace";
          const mw = Math.ceil(window.AstroIcons.measureCanvasTextWithIcons(ctx, megaText, 16)) + 20;
          drawPixelPodBox(ctx, cx, cy + coreBadgeOff1, mw, 24, "rgba(18, 10, 36, 0.96)", secLeft <= 3 ? "#ff3370" : "#ffe45e", "#ffffff", 3);
          window.AstroIcons.drawCanvasTextWithIcons(ctx, megaText, cx, cy + coreBadgeOff1 + 5, {
            iconSize: 16,
            fillStyle: secLeft <= 3 ? "#ff7aa3" : "#ffe45e"
          });
        } else if (m.isEscalating || (m.modSpeedMult && m.modSpeedMult !== 1.0)) {
          hasPrimaryBottomBadge = true;
          const spdVal = effectiveSpd.toFixed(1) + "x";
          const spdIcon = effectiveSpd < 0.95 ? "🧊 " : "⚡ ";
          const spdText = spdIcon + spdVal;
          ctx.font = "bold 13px Silkscreen, monospace";
          const bw = Math.ceil(window.AstroIcons.measureCanvasTextWithIcons(ctx, spdText, 15)) + 16;
          const spdCol = effectiveSpd < 0.95
            ? "#67e8f9"
            : (effectiveSpd >= 2.0 ? "#ff3370" : (effectiveSpd >= 1.4 ? "#ffc425" : "#df57f7"));
          drawPixelPodBox(ctx, cx, cy + coreBadgeOff1, bw, 22, "rgba(6, 9, 24, 0.95)", spdCol, null, 3);
          window.AstroIcons.drawCanvasTextWithIcons(ctx, spdText, cx, cy + coreBadgeOff1 + 5, {
            iconSize: 15,
            fillStyle: spdCol
          });
        }

        if (dir === -1) {
          const revText = "↺ INVERSO";
          ctx.font = "bold 11px Silkscreen, monospace";
          const rw = Math.ceil(window.AstroIcons.measureCanvasTextWithIcons(ctx, revText, 14)) + 16;
          const revY = hasPrimaryBottomBadge ? (cy + coreBadgeOff2) : (cy + coreBadgeOff1);
          drawPixelPodBox(ctx, cx, revY, rw, 20, "rgba(18, 8, 34, 0.95)", "#df57f7", null, 3);
          window.AstroIcons.drawCanvasTextWithIcons(ctx, revText, cx, revY + 4, {
            iconSize: 14,
            fillStyle: "#f5d0fe"
          });
        }

        // ==================== 8. POD DA BATTAGLIA DEI PILOTI (ANIMAZIONI 2D v44) ====================
        const avatarSize = total > 10 ? 34 : 42;
        const podScale = Math.max(0.66, Math.min(1.0, arenaScale));
        const leaderIdx = modId === "hunt_leader" ? findLeaderAliveIndex(m.players) : -1;

        // Scintille propulsori e fumo di danno (dietro/sotto i Pod)
        for (let tsi = arenaFx.thrusterSparks.length - 1; tsi >= 0; tsi--) {
          const ts = arenaFx.thrusterSparks[tsi];
          ts.x += ts.vx;
          ts.y += ts.vy;
          ts.life--;
          const tsAlpha = Math.max(0, Math.min(1, ts.life / ts.maxLife));
          ctx.save();
          ctx.globalAlpha = tsAlpha;
          ctx.fillStyle = ts.color;
          const tsz = Math.max(1, Math.round(ts.size * tsAlpha + 0.5));
          ctx.fillRect(Math.round(ts.x), Math.round(ts.y), tsz, tsz);
          ctx.restore();
          if (ts.life <= 0) arenaFx.thrusterSparks.splice(tsi, 1);
        }

        for (let i = 0; i < total; i++) {
          const p = m.players[i];
          const seat = getSeatCoords(i, total, cx, cy, rx, ry);
          const isMegaActive = m.phase === "MEGA_RACE" && p.alive;
          const isHolder = i === m.holderIndex && m.phase === "TURN";
          const isMe = p.id === window.AstroNet.peerId;
          const isHuntedLeader = i === leaderIdx && p.alive;
          const rxState = getSeatReaction(p.id);

          // Rileva nuova lettera digitata per il micro-bounce dell'avatar
          const curTypedLen = (isHolder && m.phase === "TURN")
            ? ((isMe && $("input-answer")) ? $("input-answer").value.length : (m.liveTypingText ? m.liveTypingText.length : 0))
            : 0;
          if (rxState) {
            if (curTypedLen > (rxState.lastTypedLen || 0)) {
              rxState.typingTapAt = now;
            }
            rxState.lastTypedLen = curTypedLen;
          }

          // Cinematica combinata Pod & Avatar
          let podOffX = 0;
          let podOffY = p.alive
            ? Math.round(Math.sin(now * 0.0028 + i * 1.3) * 1.5)
            : Math.round(Math.sin(now * 0.0022 + i * 1.1) * 2.5);
          let avOffX = 0;
          let avOffY = 0;
          let avScaleX = 1;
          let avScaleY = 1;
          let avTilt = 0;
          let avFlashWhite = false;
          let avTintCol = null;
          let avTintAlpha = 0;
          let isJumping = false;
          let isAfterburner = false;
          let panicLevel = 0;

          if (p.alive) {
            const breath = Math.sin(now * 0.0038 + i * 1.7);
            avScaleY *= (1 + breath * 0.035);
            avScaleX *= (1 - breath * 0.025);
          }

          if (isHolder && p.alive && displayHeat > 0.50) {
            panicLevel = Math.max(0, Math.min(1, (displayHeat - 0.50) / 0.45));
            if (panicLevel > 0.35) {
              podOffX += Math.round(Math.sin(now * 0.075 + i) * (panicLevel > 0.72 ? 2.0 : 1.1));
            }
            avOffX += Math.round(Math.sin(now * 0.095 + i * 2) * (1 + panicLevel * 1.5));
            avScaleY *= (1 - panicLevel * 0.05);
            avScaleX *= (1 + panicLevel * 0.04);
          }

          if (rxState) {
            const catchElapsed = now - rxState.catchAt;
            if (catchElapsed >= 0 && catchElapsed < 300) {
              const ct = catchElapsed / 300;
              podOffY += Math.round(Math.sin(ct * Math.PI) * (1 - ct * 0.5) * 3.5);
              const cSq = Math.sin(ct * Math.PI * 2) * (1 - ct);
              avScaleX *= (1 + cSq * 0.16);
              avScaleY *= (1 - cSq * 0.15);
            }

            const tapElapsed = now - rxState.typingTapAt;
            if (tapElapsed >= 0 && tapElapsed < 135) {
              const tt = tapElapsed / 135;
              const tPop = Math.sin(tt * Math.PI);
              avScaleY *= (1 + tPop * 0.07);
              avScaleX *= (1 - tPop * 0.05);
              avOffY -= Math.round(tPop * 1.5);
            }

            const jumpElapsed = now - rxState.jumpAt;
            if (jumpElapsed >= 0 && jumpElapsed < 470) {
              const jt = jumpElapsed / 470;
              const jTier = rxState.jumpTier || 10;
              const jHeight = jTier >= 100 ? 17 : (jTier >= 85 ? 14 : (jTier >= 60 ? 12 : 9));
              if (jt < 0.16) {
                const u = jt / 0.16;
                const s = Math.sin(u * Math.PI * 0.5);
                avScaleX *= (1 + 0.20 * s);
                avScaleY *= (1 - 0.20 * s);
                podOffY += Math.round(2.5 * s);
              } else if (jt < 0.66) {
                const u = (jt - 0.16) / 0.50;
                const arc = Math.sin(u * Math.PI);
                avOffY -= Math.round(arc * jHeight);
                avScaleX *= (1 - 0.13 * arc);
                avScaleY *= (1 + 0.18 * arc);
                avTilt += Math.sin(u * Math.PI * 2) * (jTier >= 100 ? 0.22 : 0.11);
                isJumping = arc > 0.25;
              } else {
                const u = (jt - 0.66) / 0.34;
                const damp = Math.sin(u * Math.PI) * (1 - u * 0.5);
                avScaleX *= (1 + 0.13 * damp);
                avScaleY *= (1 - 0.12 * damp);
                podOffY += Math.round(1.8 * damp);
              }
              if (jumpElapsed < 280) isAfterburner = true;
              if (jTier >= 60 && jt < 0.45) {
                avTintCol = resolveTierColor(jTier);
                avTintAlpha = (1 - jt / 0.45) * 0.35;
              }
            }

            const rejElapsed = now - rxState.rejectAt;
            if (rejElapsed >= 0 && rejElapsed < 380) {
              const rt = rejElapsed / 380;
              const shakeX = Math.round(Math.sin(rt * Math.PI * 5) * (1 - rt) * 6.5);
              podOffX += shakeX;
              avOffX += Math.round(shakeX * 0.4);
              avScaleX *= (1 + (1 - rt) * 0.10);
              avScaleY *= (1 - (1 - rt) * 0.08);
              avTintCol = rxState.rejectReason === "duplicate" ? "#ffc425" : "#ff3370";
              avTintAlpha = (1 - rt) * 0.55;
            }

            const hitElapsed = now - rxState.hitAt;
            if (hitElapsed >= 0 && hitElapsed < 700) {
              const ht = hitElapsed / 700;
              const sev = rxState.hitSeverity || 1.0;
              const radAng = Math.atan2(seat.y - cy, seat.x - cx);
              const kb = Math.sin(Math.min(1, ht * 1.6) * Math.PI) * (1 - ht * 0.55) * 14 * sev;
              const jitter = (1 - ht) * 3.5;
              podOffX += Math.round(Math.cos(radAng) * kb + Math.sin(now * 0.12) * jitter);
              podOffY += Math.round(Math.sin(radAng) * kb + Math.cos(now * 0.11) * jitter);
              if (ht < 0.28) {
                avFlashWhite = (Math.floor(ht * 24) % 2 === 0);
              } else if (ht < 0.65) {
                avTintCol = "#ff2a6d";
                avTintAlpha = (1 - (ht - 0.28) / 0.37) * 0.55;
              }
              const impSq = ht < 0.22 ? Math.sin((ht / 0.22) * Math.PI) : 0;
              avScaleX *= (1 + impSq * 0.28);
              avScaleY *= (1 - impSq * 0.24);
              avTilt += (seat.x >= cx ? 1 : -1) * Math.sin(ht * Math.PI) * 0.24;
              if (ht < 0.60 && now - (rxState.lastHitSparkAt || 0) > 65) {
                rxState.lastHitSparkAt = now;
                if (arenaFx.thrusterSparks.length >= 32) arenaFx.thrusterSparks.shift();
                arenaFx.thrusterSparks.push({
                  x: seat.x + (Math.random() - 0.5) * 38 * podScale,
                  y: seat.y + (Math.random() - 0.5) * 20 * podScale,
                  vx: (Math.random() - 0.5) * 1.4,
                  vy: -(0.8 + Math.random() * 1.1),
                  size: Math.random() < 0.5 ? 5 : 4,
                  color: Math.random() < 0.45 ? "#ff5e3a" : "#64748b",
                  life: 24,
                  maxLife: 24
                });
              }
            }

            const sbElapsed = now - rxState.shieldBlockAt;
            if (sbElapsed >= 0 && sbElapsed < 540) {
              const sbt = sbElapsed / 540;
              const radAng = Math.atan2(seat.y - cy, seat.x - cx);
              podOffX += Math.round(Math.cos(radAng) * Math.sin(sbt * Math.PI) * 5);
              podOffY += Math.round(Math.sin(radAng) * Math.sin(sbt * Math.PI) * 5);
              avScaleY *= (1 + Math.sin(sbt * Math.PI) * 0.10);
              avTintCol = "#12f29d";
              avTintAlpha = (1 - sbt) * 0.45;
            }

            const hlElapsed = now - rxState.healAt;
            if (hlElapsed >= 0 && hlElapsed < 680) {
              const hlt = hlElapsed / 680;
              avTintCol = "#12f29d";
              avTintAlpha = Math.max(avTintAlpha, (1 - hlt) * 0.40);
            }
          }

          const drawX = seat.x + podOffX;
          const drawY = seat.y + podOffY;

          ctx.save();
          if (podScale < 0.98) {
            ctx.translate(drawX, drawY);
            ctx.scale(podScale, podScale);
            ctx.translate(-drawX, -drawY);
          }

          const podW = 74;
          const podH = 56;
          const frameVis = p.alive && window.AstroExtras
            ? window.AstroExtras.resolvePodFrameVisual(p.frame, now)
            : null;

          const isTeamMatch = m.gameMode === "teams";
          const isRedTeam = p.team === "red";
          const teamBorderCol = isTeamMatch ? (isRedTeam ? "#ff3370" : "#22e6ff") : null;
          const teamBgCol = isTeamMatch
            ? (isRedTeam
              ? (isHolder ? "rgba(86, 16, 46, 0.96)" : "rgba(56, 12, 34, 0.92)")
              : (isHolder ? "rgba(12, 54, 88, 0.96)" : "rgba(8, 34, 62, 0.92)"))
            : null;

          const rejFlashActive = !!(rxState && now - rxState.rejectAt >= 0 && now - rxState.rejectAt < 320);
          const healFlashActive = !!(rxState && now - rxState.healAt >= 0 && now - rxState.healAt < 420);
          const hitFlashActive = !!(rxState && now - rxState.hitAt >= 0 && now - rxState.hitAt < 360);

          const podBg = !p.alive
            ? "rgba(22, 12, 42, 0.72)"
            : (isMegaActive
              ? "rgba(58, 36, 10, 0.92)"
              : (teamBgCol
                ? teamBgCol
                : (isHolder
                  ? (displayHeat > 0.7 ? "rgba(88, 12, 38, 0.94)" : "rgba(62, 16, 46, 0.92)")
                  : (frameVis && frameVis.bgTint ? frameVis.bgTint : (isMe ? "rgba(12, 38, 68, 0.92)" : "rgba(16, 23, 56, 0.90)")))));

          // In Squadre il bordo del Pod conserva SEMPRE il colore fazione (Ciano/Rosso) salvo flash rapidi < 350ms
          let podBorder = !p.alive
            ? "#4c2b7a"
            : (isMegaActive
              ? "#ffe45e"
              : (isTeamMatch
                ? (p.shield ? "#12f29d" : teamBorderCol)
                : (isHolder
                  ? (displayHeat > 0.7 && Math.floor(now / 120) % 2 === 0 ? "#ffe45e" : "#ff3370")
                  : (p.shield
                    ? "#12f29d"
                    : (isHuntedLeader
                      ? "#ffc425"
                      : (frameVis ? frameVis.border : (isMe ? "#22e6ff" : "#384ea8")))))));
          if (p.alive && rejFlashActive && Math.floor(now / 70) % 2 === 0) {
            podBorder = rxState.rejectReason === "duplicate" ? "#ffc425" : "#ff3370";
          } else if (p.alive && healFlashActive && Math.floor(now / 85) % 2 === 0) {
            podBorder = "#12f29d";
          } else if (p.alive && hitFlashActive && Math.floor(now / 65) % 2 === 0) {
            podBorder = "#ffffff";
          }

          const shipAccent = !p.alive
            ? "#6d28d9"
            : (isMegaActive
              ? "#ffe45e"
              : (isTeamMatch
                ? (isRedTeam ? "#ff7aa3" : "#67e8f9")
                : (isHolder ? "#ffe45e" : (frameVis ? frameVis.accent : (isMe ? "#67e8f9" : "#7dd3fc")))));

          const flameCol = isMegaActive
            ? "#ffe45e"
            : (isTeamMatch
              ? (isRedTeam ? "#ff5e9c" : "#22e6ff")
              : (isHolder ? (displayHeat > 0.7 ? "#ff9f1c" : "#ff3370") : (frameVis ? frameVis.thruster : "#22e6ff")));

          // Micro-scintille di scarico occasionali sotto gli ugelli centrali e alari
          if (p.alive) {
            const baseLen = isAfterburner
              ? 13
              : ((isHolder || panicLevel > 0.2) ? 7 + Math.round(panicLevel * 4) : 5);
            const sparkCooldown = isAfterburner ? 45 : (panicLevel > 0.35 ? 110 : 320);
            if (rxState && now - (rxState.lastThrustSparkAt || 0) > sparkCooldown && Math.random() < (isAfterburner ? 0.9 : 0.45)) {
              rxState.lastThrustSparkAt = now;
              if (arenaFx.thrusterSparks.length >= 32) arenaFx.thrusterSparks.shift();
              const spSideChoices = [-34, -9, 9, 34];
              const spSide = spSideChoices[Math.floor(Math.random() * spSideChoices.length)];
              const isWingSp = Math.abs(spSide) > 15;
              arenaFx.thrusterSparks.push({
                x: seat.x + (podOffX + spSide) * podScale,
                y: seat.y + (podOffY + (isWingSp ? 30 : 32) + baseLen * 0.55) * podScale,
                vx: (Math.random() - 0.5) * 0.5,
                vy: 1.0 + Math.random() * 1.1,
                size: isAfterburner ? 3 : 2,
                color: Math.random() < 0.4 ? "#fef08a" : flameCol,
                life: isAfterburner ? 16 : 12,
                maxLife: isAfterburner ? 16 : 12
              });
            }
          }

          // Astronave Pixel-Art 2D con ali a freccia, gondole motore, prua e cabina panoramica
          window.AstroSprites.drawPixelSpaceshipPod(ctx, drawX, drawY, {
            timeMs: now,
            scale: 1,
            alive: p.alive,
            frameId: p.frame || "classic",
            bgCol: podBg,
            borderCol: podBorder,
            accentCol: shipAccent,
            flameCol: flameCol,
            isHolder: isHolder,
            isMega: isMegaActive,
            isAfterburner: isAfterburner,
            panicLevel: panicLevel,
            seed: i + 1
          });

          // Mirino TARGET LOCK pulsante attorno all'astronave che ha la bomba (oro brillante in Squadre!)
          if (isHolder || isMegaActive) {
            const expand = Math.floor(Math.sin(now * 0.014) * 2) + 3;
            const lockW = 114;
            const lockH = 68;
            const lockCol = isMegaActive
              ? "#ffe45e"
              : (isTeamMatch
                ? (displayHeat > 0.72 && Math.floor(now / 120) % 2 === 0 ? "#ffffff" : "#ffe45e")
                : (displayHeat > 0.7 ? "#ffe45e" : "#ff3370"));
            drawPixelCornerBrackets(
              ctx,
              drawX - Math.floor(lockW / 2) - expand,
              drawY - Math.floor(lockH / 2) - 2 - expand,
              lockW + expand * 2,
              lockH + expand * 2,
              10,
              3,
              lockCol
            );
          }

          // Cupola energetica pixelata rotante attorno alle astronavi con SCUDO attivo
          if (p.shield && p.alive) {
            for (let sd = 0; sd < 18; sd++) {
              const sa = (sd / 18) * Math.PI * 2 + now * 0.003;
              const sx = Math.round((drawX + Math.cos(sa) * 58) / 2) * 2;
              const sy = Math.round((drawY - 2 + Math.sin(sa) * 42) / 2) * 2;
              ctx.fillStyle = sd % 2 === 0 ? "#12f29d" : "#22e6ff";
              ctx.fillRect(sx - 2, sy - 2, 3, 3);
            }
          }

          // Afterimages olografiche per lo scatto "Salta Turno"
          if (rxState && rxState.powerId === "skip_turn" && now - rxState.powerAt >= 0 && now - rxState.powerAt < 420) {
            const skFade = 1 - (now - rxState.powerAt) / 420;
            for (let ai = 2; ai >= 1; ai--) {
              ctx.save();
              ctx.globalAlpha = skFade * (0.34 / ai);
              window.AstroSprites.drawAvatar(ctx, p.avatar, drawX + avOffX - ai * 6 * dir, drawY - 5 + avOffY + ai * 2, avatarSize, {
                anchorBottom: true,
                tintColor: "#22e6ff",
                tintAlpha: 0.78,
                scaleX: avScaleX,
                scaleY: avScaleY
              });
              ctx.restore();
            }
          }

          window.AstroSprites.drawAvatar(ctx, p.avatar, drawX + avOffX, drawY - 5 + avOffY, avatarSize, {
            anchorBottom: true,
            scaleX: avScaleX,
            scaleY: avScaleY,
            tiltRad: avTilt,
            animTimeMs: now,
            seed: i + 1,
            isJumping: isJumping,
            isTyping: curTypedLen > 0,
            panicLevel: (isHolder && p.alive) ? panicLevel : 0,
            flashWhite: avFlashWhite,
            tintColor: avTintCol,
            tintAlpha: avTintAlpha,
            ghostMode: !p.alive,
            grayscale: !p.alive,
            highlightColor: isMegaActive ? "#ffe45e" : (isHolder ? "#ff3370" : null),
            auraAlpha: isMegaActive ? 0.28 : 0.22,
            crown: isHuntedLeader
          });

          // Bordo frontale della cabina + mini riflesso d'angolo (mai sopra il personaggio!)
          window.AstroSprites.drawPixelSpaceshipCanopyRim(ctx, drawX, drawY, {
            scale: 1,
            alive: p.alive,
            borderCol: podBorder,
            accentCol: shipAccent
          });

          // Badge errore visibile a tutti durante lo shake di risposta rifiutata
          if (rxState && now - rxState.rejectAt >= 0 && now - rxState.rejectAt < 360) {
            const isDup = rxState.rejectReason === "duplicate";
            const bx = drawX + 30;
            const by = drawY - 34;
            ctx.fillStyle = "#04050e";
            ctx.fillRect(bx - 1, by - 1, 14, 14);
            ctx.fillStyle = isDup ? "#ffc425" : "#ff3370";
            ctx.fillRect(bx, by, 12, 12);
            ctx.fillStyle = "#04050e";
            ctx.font = "bold 10px Silkscreen, monospace";
            ctx.textAlign = "center";
            ctx.fillText(isDup ? "≠" : "✕", bx + 6, by + 10);
          }

          // Stemma fazione pulito accanto alla prua in modalità Squadre
          if (isTeamMatch) {
            window.AstroIcons.drawCanvasIcon(ctx, isRedTeam ? "team_red" : "team_cyan", drawX - 36, drawY - 28, 20);
          }
          if (!p.alive) {
            const gBob = Math.floor(Math.sin(now * 0.006 + i) * 3);
            if (!window.AstroIcons.drawCanvasIcon(ctx, "ghost", drawX + 34, drawY - 28 + gBob, 22)) {
              window.AstroSprites.drawPixelSkull(ctx, drawX + 32, drawY - 26, 2);
            }
          } else {
            if (p.shield) {
              window.AstroSprites.drawPixelShieldBadge(ctx, drawX + 36, drawY - 28, 2, now);
            }
            // Aura glitch viola per DISTURBO RADAR (•••) attiva sull'astronave bersaglio (fuori dal volto del pilota!)
            if (isHolder && m.radarJamTargetId === p.id) {
              ctx.save();
              ctx.globalAlpha = 0.72;
              const jSeed = Math.floor(now / 75);
              ctx.fillStyle = "#df57f7";
              ctx.fillRect(drawX - 46 + ((jSeed * 7) % 8), drawY - 24, 14, 2);
              ctx.fillRect(drawX + 30 - ((jSeed * 5) % 8), drawY - 12, 16, 2);
              ctx.fillStyle = "#f5d0fe";
              ctx.fillRect(drawX - 42 + ((jSeed * 3) % 6), drawY + 2, 10, 2);
              window.AstroIcons.drawCanvasIcon(ctx, "glitch_eye", drawX + 38, drawY - 30, 18);
              ctx.restore();
            }
            // Scintille smeraldo attorno all'astronave con PAROLA RICICLATA (Jolly) attiva
            if (isHolder && m.recycleActiveForId === p.id) {
              ctx.save();
              for (let rk = 0; rk < 4; rk++) {
                const ra = now * 0.005 + (rk / 4) * Math.PI * 2;
                const rxP = Math.round(drawX + Math.cos(ra) * 44);
                const ryP = Math.round(drawY - 2 + Math.sin(ra) * 32);
                window.AstroSprites.drawPixelStar4(ctx, rxP, ryP, 4, 2, "#12f29d", "#ffffff");
              }
              ctx.restore();
            }
            if (isHolder && displayHeat > 0.65 && Math.floor(now / 140) % 2 === 0) {
              // Punto esclamativo pixel di pericolo imminente!
              ctx.fillStyle = "#04050e";
              ctx.fillRect(drawX - 42, drawY - 30, 8, 16);
              ctx.fillStyle = "#ffe45e";
              ctx.fillRect(drawX - 40, drawY - 28, 4, 8);
              ctx.fillRect(drawX - 40, drawY - 18, 4, 3);
            }
            // Fumetto pixel "..." quando il giocatore di turno sta digitando
            if (isHolder && m.liveTypingText && m.liveTypingText.length > 0) {
              const dotsAnim = (Math.floor(now / 180) % 3) + 1;
              ctx.fillStyle = "#040612";
              ctx.fillRect(drawX + 24, drawY - 2, 20, 11);
              ctx.fillStyle = "#22e6ff";
              ctx.fillRect(drawX + 23, drawY - 3, 20, 11);
              ctx.fillStyle = "#040612";
              ctx.fillRect(drawX + 25, drawY - 1, 16, 7);
              ctx.fillStyle = "#ffffff";
              for (let dt = 0; dt < dotsAnim; dt++) {
                ctx.fillRect(drawX + 27 + dt * 5, drawY + 1, 3, 3);
              }
            }
          }

          // Cuori pixel reattivi (battito lub-dub sull'ultimo cuore, heal glow, oppure barra Squadre)
          if (isTeamMatch) {
            const teamFlashHit = !!(rxState && now - rxState.hitAt >= 0 && now - rxState.hitAt < 450 && Math.floor(now / 70) % 2 === 0);
            ctx.fillStyle = "#040612";
            ctx.fillRect(drawX - 22, drawY + 18, 44, 5);
            ctx.fillStyle = teamFlashHit ? "#ffffff" : (isRedTeam ? "#ff3370" : "#22e6ff");
            ctx.fillRect(drawX - 21, drawY + 19, 42, 3);
          } else {
            const heartScale = 2;
            const totalW = p.maxHearts * 16 - 2;
            let hx = drawX - Math.floor(totalW / 2);
            const critHearts = modId === "critical_bomb" && isHolder;
            const hlEl = rxState ? (now - rxState.healAt) : -1;
            for (let hIdx = 0; hIdx < p.maxHearts; hIdx++) {
              let pulseScale = 1;
              let healGlow = 0;
              if (p.alive && p.hearts === 1 && p.maxHearts > 1 && hIdx === 0) {
                const hbPhase = (now % 920) / 920;
                if (hbPhase < 0.14) pulseScale = 1 + Math.sin((hbPhase / 0.14) * Math.PI) * 0.24;
                else if (hbPhase >= 0.20 && hbPhase < 0.34) pulseScale = 1 + Math.sin(((hbPhase - 0.20) / 0.14) * Math.PI) * 0.18;
              } else if (isHolder && p.alive && displayHeat > 0.70 && hIdx === p.hearts - 1) {
                pulseScale = 1 + Math.sin(now * 0.03) * 0.14;
              }
              if (hlEl >= 0 && hlEl < 650 && hIdx === rxState.healedHeartIdx) {
                const ht = hlEl / 650;
                pulseScale = Math.max(pulseScale, 1 + Math.sin(ht * Math.PI) * 0.38);
                healGlow = 1 - ht;
              }
              window.AstroSprites.drawPixelHeart(ctx, hx, drawY + 15, heartScale, hIdx < p.hearts, {
                critical: critHearts,
                pulseScale: pulseScale,
                healGlow: healGlow
              });
              hx += 16;
            }
          }

          // Targhetta Nome Pilota in font pixel nitido con bordo dedicato
          const tagPrefix = isMe ? "★ " : "";
          const displayName = tagPrefix + p.name;
          ctx.font = "bold 12px Silkscreen, monospace";
          const textW = Math.ceil(window.AstroIcons.measureCanvasTextWithIcons(ctx, displayName, 13)) + 14;
          const tagX = Math.round(drawX - textW / 2);
          const tagY = drawY - 62;
          ctx.fillStyle = "rgba(4, 6, 16, 0.94)";
          ctx.fillRect(tagX, tagY, textW, 18);
          ctx.fillStyle = !p.alive
            ? "#243056"
            : (isMegaActive
              ? "#ffe45e"
              : (isTeamMatch
                ? (isHolder ? "#ffe45e" : (isRedTeam ? "#ff3370" : "#22e6ff"))
                : (isHolder ? "#ff3370" : (isMe ? "#22e6ff" : "#324696"))));
          ctx.fillRect(tagX, tagY, textW, 2);
          const nameColor = !p.alive
            ? "#7583a8"
            : (isMegaActive
              ? "#ffe45e"
              : (isHolder
                ? "#ffe45e"
                : (isTeamMatch
                  ? (isRedTeam ? "#fda4af" : "#7dd3fc")
                  : (isMe ? "#22e6ff" : "#ffffff"))));
          window.AstroIcons.drawCanvasTextWithIcons(ctx, displayName, drawX, tagY + 14, {
            iconSize: 13,
            fillStyle: nameColor
          });

          // Mini Titolo Cosmetico sotto al Pod (se equipaggiato)
          if (p.title && window.AstroExtras) {
            const tObj = window.AstroExtras.getTitleById(p.title);
            if (tObj && tObj.label) {
              ctx.font = "bold 9px Silkscreen, monospace";
              const tw = Math.ceil(ctx.measureText(tObj.label).width) + 10;
              const tx = Math.round(drawX - tw / 2);
              const ty = drawY + 36;
              ctx.fillStyle = "rgba(4, 6, 18, 0.88)";
              ctx.fillRect(tx, ty, tw, 13);
              ctx.fillStyle = tObj.color;
              ctx.textAlign = "center";
              ctx.fillText(tObj.label, drawX, ty + 10);
            }
          }
          ctx.restore();
        }

        // ==================== 8a. EFFETTI DEDICATI POTERI, RARITÀ, CATCH LOCK, SCHEGGE & CUORI ====================
        // Parentesi angolari che si stringono sul Pod che riceve la bomba
        for (let cli = arenaFx.catchLocks.length - 1; cli >= 0; cli--) {
          const cl = arenaFx.catchLocks[cli];
          const cu = (now - cl.startAt) / cl.duration;
          if (cu >= 1) {
            arenaFx.catchLocks.splice(cli, 1);
            continue;
          }
          if (cl.playerIdx >= 0 && cl.playerIdx < total) {
            const cSeat = getSeatCoords(cl.playerIdx, total, cx, cy, rx, ry);
            const pad = Math.round((20 - 16 * cu) * podScale);
            const wB = Math.round(114 * podScale) + pad * 2;
            const hB = Math.round(68 * podScale) + pad * 2;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - cu * 0.85);
            drawPixelCornerBrackets(
              ctx,
              Math.round(cSeat.x - wB / 2),
              Math.round(cSeat.y - hB / 2 - 2 * podScale),
              wB,
              hB,
              Math.round(10 * podScale),
              cu < 0.28 ? 4 : 3,
              cu < 0.22 ? "#ffffff" : (cl.color || "#22e6ff")
            );
            ctx.restore();
          }
        }

        // Effetti rarità scalari (Buona / Rara / Molto Rara / Uno su un Quasar!)
        for (let rei = arenaFx.rarityEffects.length - 1; rei >= 0; rei--) {
          const re = arenaFx.rarityEffects[rei];
          const ru = (now - re.startAt) / re.duration;
          if (ru >= 1) {
            arenaFx.rarityEffects.splice(rei, 1);
            continue;
          }
          if (re.playerIdx < 0 || re.playerIdx >= total) continue;
          const rSeat = getSeatCoords(re.playerIdx, total, cx, cy, rx, ry);
          const fade = ru < 0.72 ? 1 : (1 - (ru - 0.72) / 0.28);

          ctx.save();
          if (re.tier >= 100) {
            // Filamento energetico prismatico Pod -> Nucleo
            const fColPal = ["#df57f7", "#ffe45e", "#22e6ff"];
            ctx.globalAlpha = Math.max(0, (1 - ru) * 0.9);
            const fSteps = 12;
            for (let fs = 1; fs < fSteps; fs++) {
              const fu = fs / fSteps;
              const fx = Math.round(rSeat.x + (cx - rSeat.x) * fu);
              const fy = Math.round(rSeat.y + (cy - rSeat.y) * fu);
              ctx.fillStyle = fColPal[(fs + Math.floor(now / 65)) % 3];
              ctx.fillRect(fx - 2, fy - 2, 4, 4);
            }
          }

          ctx.translate(rSeat.x, rSeat.y);
          ctx.scale(podScale, podScale);
          ctx.globalAlpha = fade;

          if (re.tier >= 100) {
            // Singolarità Quasar: anello di accrescimento + getti polari + costellazione di 5 stelle
            const qPal = ["#df57f7", "#ffe45e", "#22e6ff", "#f5d0fe"];
            const aRadX = 52 + ru * 22;
            const aRadY = 20 + ru * 8;
            for (let ak = 0; ak < 18; ak++) {
              const aa = (ak / 18) * Math.PI * 2 + ru * 4.2;
              ctx.fillStyle = qPal[(ak + Math.floor(now / 80)) % qPal.length];
              ctx.fillRect(Math.round(Math.cos(aa) * aRadX) - 2, Math.round(Math.sin(aa) * aRadY) - 2, 4, 4);
            }
            // 2 getti polari diagonali pixelati
            const jLen = Math.round(24 + Math.sin(ru * Math.PI) * 58);
            for (let js = 10; js <= jLen; js += 6) {
              ctx.fillStyle = js % 12 === 0 ? "#ffffff" : "#22e6ff";
              ctx.fillRect(-js - 2, -js - 2, 4, 4);
              ctx.fillRect(js - 2, js - 2, 4, 4);
            }
            // Costellazione di 5 stelle collegate in sequenza
            const cPts = [[-44, -22], [-18, -42], [14, -36], [42, -16], [24, 18]];
            const litCount = Math.min(cPts.length, Math.floor(ru * 7) + 1);
            for (let ci = 0; ci < litCount - 1; ci++) {
              const a = cPts[ci];
              const b = cPts[ci + 1];
              for (let ls = 1; ls < 5; ls++) {
                const lu = ls / 5;
                ctx.fillStyle = "#f5d0fe";
                ctx.fillRect(Math.round(a[0] + (b[0] - a[0]) * lu) - 1, Math.round(a[1] + (b[1] - a[1]) * lu) - 1, 2, 2);
              }
            }
            for (let ci = 0; ci < litCount; ci++) {
              const cp = cPts[ci];
              window.AstroSprites.drawPixelStar4(ctx, cp[0], cp[1], ci === litCount - 1 ? 8 : 6, 2, qPal[ci % qPal.length], "#ffffff");
            }
          } else if (re.tier >= 85) {
            // Molto Rara: 8-Ray Solar Flare dietro il Pod + 10 stelline dorate ascendenti
            const fMax = Math.round(30 + Math.sin(ru * Math.PI) * 34);
            ctx.globalAlpha = fade * 0.85;
            for (let rIdx = 0; rIdx < 8; rIdx++) {
              const ra = (rIdx / 8) * Math.PI * 2 + ru * 1.1;
              const rLen = rIdx % 2 === 0 ? fMax : Math.round(fMax * 0.68);
              for (let step = 18; step <= rLen; step += 6) {
                ctx.fillStyle = step === rLen ? "#ffffff" : (rIdx % 2 === 0 ? "#ffe45e" : "#ff5e9c");
                ctx.fillRect(Math.round(Math.cos(ra) * step) - 2, Math.round(Math.sin(ra) * step) - 2, 4, 4);
              }
            }
            ctx.globalAlpha = fade;
            for (let st = 0; st < 10; st++) {
              const sa = (st / 10) * Math.PI * 2;
              const sx = Math.cos(sa) * (30 + ru * 28);
              const sy = Math.sin(sa) * (18 + ru * 14) - ru * 32;
              window.AstroSprites.drawPixelStar4(ctx, sx, sy, st % 2 === 0 ? 5 : 4, 2, st % 3 === 0 ? "#ff5e9c" : "#ffe45e", "#ffffff");
            }
          } else if (re.tier >= 60) {
            // Rara: 4-Point Crystal Starburst + 6 stelline azzurre/oro
            const len = Math.round(24 + Math.sin(ru * Math.PI) * 30);
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(-len, -2, len * 2, 4);
            ctx.fillRect(-2, -len, 4, len * 2);
            ctx.fillStyle = "#ffffff";
            const il = Math.round(len * 0.55);
            ctx.fillRect(-il, -1, il * 2, 2);
            ctx.fillRect(-1, -il, 2, il * 2);
            for (let st = 0; st < 6; st++) {
              const sa = (st / 6) * Math.PI * 2 + ru * 0.9;
              const sr = 28 + ru * 26;
              window.AstroSprites.drawPixelStar4(ctx, Math.cos(sa) * sr, Math.sin(sa) * sr * 0.82, 5, 2, st % 2 === 0 ? "#38bdf8" : "#fde047", "#ffffff");
            }
          } else {
            // Buona (30): anello romboidale smeraldo espansivo
            const dr = Math.round(26 + ru * 30);
            for (let dk = 0; dk < 8; dk++) {
              const da = (dk / 8) * Math.PI * 2;
              const vx = Math.round(Math.cos(da) * dr);
              const vy = Math.round(Math.sin(da) * dr * 0.78);
              ctx.fillStyle = dk % 2 === 0 ? "#4ade80" : "#a7f3d0";
              ctx.fillRect(vx - 2, vy - 2, 5, 5);
            }
          }
          ctx.restore();
        }

        for (let pei = arenaFx.powerEffects.length - 1; pei >= 0; pei--) {
          const ef = arenaFx.powerEffects[pei];
          const u = (now - ef.startAt) / ef.duration;
          if (u >= 1) {
            arenaFx.powerEffects.splice(pei, 1);
            continue;
          }
          const ownerIdx = m.players.findIndex(function (pl) { return pl.id === ef.playerId; });
          if (ownerIdx === -1) continue;
          const pSeat = getSeatCoords(ownerIdx, total, cx, cy, rx, ry);
          ctx.save();
          ctx.translate(pSeat.x, pSeat.y);
          ctx.scale(podScale, podScale);
          if (ef.powerId === "shield_burst") {
            const ease = 1 - Math.pow(1 - u, 3);
            const rX = 58 - 14 * ease;
            const rY = 48 - 13 * ease;
            ctx.globalAlpha = u < 0.7 ? 1 : (1 - u) / 0.3;
            for (let k = 0; k < 16; k++) {
              const ka = (k / 16) * Math.PI * 2 + u * 2.2;
              const px = Math.round(Math.cos(ka) * rX);
              const py = Math.round(Math.sin(ka) * rY);
              ctx.fillStyle = k % 2 === 0 ? "#12f29d" : "#22e6ff";
              ctx.fillRect(px - 2, py - 2, 5, 5);
            }
            if (u < 0.4) {
              ctx.fillStyle = "#ecfdf5";
              ctx.globalAlpha = (1 - u / 0.4) * 0.75;
              ctx.fillRect(-14, -2, 28, 4);
              ctx.fillRect(-2, -14, 4, 28);
            }
          } else if (ef.powerId === "time_boost") {
            ctx.globalAlpha = 1 - u;
            const rr = 26 + u * 38;
            for (let k = 0; k < 12; k++) {
              const ka = (k / 12) * Math.PI * 2 - u * 1.4;
              ctx.fillStyle = k % 2 === 0 ? "#ffe45e" : "#fef08a";
              ctx.fillRect(Math.round(Math.cos(ka) * rr) - 2, Math.round(Math.sin(ka) * rr * 0.8) - 2, 4, 4);
            }
            // Quadrante cronometro pixel sopra alla targhetta nome del Pod con lancetta all'indietro
            const qy = -62;
            ctx.globalAlpha = u < 0.75 ? 0.96 : (1 - u) / 0.25;
            ctx.fillStyle = "#040612";
            ctx.fillRect(-10, qy - 10, 20, 20);
            ctx.fillStyle = "#ffe45e";
            ctx.fillRect(-8, qy - 8, 16, 2);
            ctx.fillRect(-8, qy + 6, 16, 2);
            ctx.fillRect(-8, qy - 8, 2, 16);
            ctx.fillRect(6, qy - 8, 2, 16);
            const handAng = -Math.PI / 2 - u * Math.PI * 3;
            for (let st = 0; st <= 5; st++) {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(Math.round(Math.cos(handAng) * st) - 1, Math.round(qy + Math.sin(handAng) * st) - 1, 2, 2);
            }
          } else if (ef.powerId === "skip_turn") {
            ctx.globalAlpha = 1 - u;
            const ringW = 18 + u * 44;
            ctx.fillStyle = "#22e6ff";
            ctx.fillRect(Math.round(-ringW), 22, Math.round(ringW * 2), 3);
            ctx.fillStyle = "#cffafe";
            ctx.fillRect(-26, Math.round(14 - u * 34), 3, 14);
            ctx.fillRect(23, Math.round(10 - u * 38), 3, 14);
            ctx.fillRect(-12, Math.round(20 - u * 42), 2, 10);
          } else if (ef.powerId === "flip_dir") {
            ctx.globalAlpha = 1 - u * 0.85;
            for (let k = 0; k < 4; k++) {
              const ka = (k / 4) * Math.PI * 2 - u * Math.PI * 4;
              const ax = Math.round(Math.cos(ka) * 44);
              const ay = Math.round(Math.sin(ka) * 34);
              ctx.fillStyle = k % 2 === 0 ? "#df57f7" : "#f5d0fe";
              ctx.fillRect(ax - 4, ay - 2, 8, 4);
              ctx.fillRect(ax - 2, ay - 4, 4, 8);
            }
          } else if (ef.powerId === "hint_letter") {
            const scanY = Math.round(28 - u * 62);
            ctx.globalAlpha = 1 - u * 0.65;
            ctx.fillStyle = "rgba(255, 159, 28, 0.25)";
            ctx.fillRect(-40, scanY, 80, 10);
            ctx.fillStyle = "#ffe45e";
            ctx.fillRect(-42, scanY, 84, 3);
            for (let r = -1; r <= 1; r++) {
              ctx.fillStyle = "#ff9f1c";
              ctx.fillRect(r * 16 - 1, Math.round(-56 - u * 12), 3, 8);
            }
          } else if (ef.powerId === "radar_jam") {
            // Onde radar viola concentriche emesse dal sabotatore
            ctx.globalAlpha = 1 - u;
            const rRad = 18 + u * 54;
            for (let k = 0; k < 12; k++) {
              const ka = (k / 12) * Math.PI * 2 + u * 2.6;
              ctx.fillStyle = k % 2 === 0 ? "#df57f7" : "#f5d0fe";
              ctx.fillRect(Math.round(Math.cos(ka) * rRad) - 3, Math.round(Math.sin(ka) * rRad * 0.72) - 2, 6, 4);
            }
            ctx.fillStyle = "#df57f7";
            ctx.fillRect(-38, Math.round(-22 + u * 44), 76, 3);
          } else if (ef.powerId === "bounce_back") {
            // Scia ad arco dorata del Boomerang di ritorno al mittente
            ctx.globalAlpha = 1 - u * 0.85;
            for (let k = 0; k < 6; k++) {
              const ka = (k / 6) * Math.PI * 2 + u * Math.PI * 5;
              const bx = Math.round(Math.cos(ka) * (24 + u * 30));
              const by = Math.round(Math.sin(ka) * (18 + u * 22));
              ctx.fillStyle = k % 2 === 0 ? "#ffc425" : "#ffffff";
              ctx.fillRect(bx - 4, by - 2, 8, 4);
              ctx.fillRect(bx - 2, by - 4, 4, 8);
            }
          } else if (ef.powerId === "reroll_question") {
            // Carte olografiche ciano che vorticando cambiano la categoria
            ctx.globalAlpha = 1 - u;
            for (let k = 0; k < 4; k++) {
              const ka = (k / 4) * Math.PI * 2 + u * Math.PI * 3.5;
              const cxR = Math.round(Math.cos(ka) * (18 + u * 38));
              const cyR = Math.round(Math.sin(ka) * (14 + u * 28)) - Math.round(u * 20);
              ctx.fillStyle = "#040612";
              ctx.fillRect(cxR - 6, cyR - 8, 12, 16);
              ctx.fillStyle = k % 2 === 0 ? "#38bdf8" : "#e0f2fe";
              ctx.fillRect(cxR - 5, cyR - 7, 10, 14);
              ctx.fillStyle = "#082f49";
              ctx.fillRect(cxR - 3, cyR - 4, 6, 2);
              ctx.fillRect(cxR - 3, cyR, 6, 2);
            }
          } else if (ef.powerId === "glacial_stasis") {
            // Esplosione di cristalli di ghiaccio a stella sull'astronave
            ctx.globalAlpha = 1 - u * 0.8;
            const iceR = 22 + u * 44;
            for (let k = 0; k < 8; k++) {
              const ka = (k / 8) * Math.PI * 2 + u * 1.2;
              const ix = Math.round(Math.cos(ka) * iceR);
              const iy = Math.round(Math.sin(ka) * iceR * 0.8);
              window.AstroSprites.drawPixelStar4(ctx, ix, iy, 5, 2, "#67e8f9", "#ffffff");
            }
          } else if (ef.powerId === "recycle_word") {
            // Anello smeraldo Jolly ascendente attorno all'astronave
            ctx.globalAlpha = 1 - u * 0.85;
            for (let k = 0; k < 6; k++) {
              const ka = (k / 6) * Math.PI * 2 - u * 3.2;
              const rx = Math.round(Math.cos(ka) * (26 + u * 24));
              const ry = Math.round(Math.sin(ka) * (20 + u * 18) - u * 14);
              window.AstroSprites.drawPixelStar4(ctx, rx, ry, 5, 2, "#12f29d", "#ffffff");
            }
          } else if (ef.powerId === "orbital_chaos") {
            // Spirale viola cosmica di rimescolamento orbitale
            ctx.globalAlpha = 1 - u;
            for (let k = 0; k < 10; k++) {
              const ka = (k / 10) * Math.PI * 2 + u * Math.PI * 4.5;
              const vr = 14 + u * 56;
              ctx.fillStyle = k % 2 === 0 ? "#a855f7" : "#f5d0fe";
              ctx.fillRect(Math.round(Math.cos(ka) * vr) - 3, Math.round(Math.sin(ka) * vr * 0.78) - 3, 6, 6);
            }
          }
          ctx.restore();
        }

        // Schegge cristalline dello scudo infranto
        for (let ssi = arenaFx.shieldShards.length - 1; ssi >= 0; ssi--) {
          const sh = arenaFx.shieldShards[ssi];
          sh.x += sh.vx;
          sh.y += sh.vy;
          sh.vy += 0.10;
          sh.rot += sh.vRot;
          sh.life--;
          ctx.save();
          ctx.globalAlpha = Math.max(0, sh.life / sh.maxLife);
          ctx.translate(Math.round(sh.x), Math.round(sh.y));
          ctx.rotate(sh.rot);
          ctx.fillStyle = sh.life > sh.maxLife - 5 ? "#ffffff" : sh.color;
          ctx.fillRect(-Math.floor(sh.size / 2), -Math.floor(sh.size / 2), sh.size, sh.size);
          ctx.restore();
          if (sh.life <= 0) arenaFx.shieldShards.splice(ssi, 1);
        }

        // Metà dei cuori spezzati con rotazione, flash bianco e gravità
        for (let hpi = arenaFx.heartPieces.length - 1; hpi >= 0; hpi--) {
          const hp = arenaFx.heartPieces[hpi];
          hp.x += hp.vx;
          hp.y += hp.vy;
          hp.vy += 0.21;
          hp.rot += hp.vRot;
          hp.life--;
          const hpAlpha = hp.life < 12 ? Math.max(0, hp.life / 12) : 1;
          const hpFlash = hp.life > hp.maxLife - 6;
          window.AstroSprites.drawBrokenHeartHalf(ctx, hp.x, hp.y, hp.scale, hp.side, hp.rot, hpAlpha, hpFlash);
          if (hp.life <= 0) arenaFx.heartPieces.splice(hpi, 1);
        }

        // ==================== 8b. RAGGI SPETTRALI & TEMPESTA DI METEORITI ====================
        for (let gi = arenaFx.ghostBeams.length - 1; gi >= 0; gi--) {
          const gb = arenaFx.ghostBeams[gi];
          gb.life--;
          const pFrom = getSeatCoords(gb.fromIdx, total, cx, cy, rx, ry);
          const pTo = gb.toIdx >= 0 ? getSeatCoords(gb.toIdx, total, cx, cy, rx, ry) : { x: cx, y: cy };
          const alpha = Math.max(0, gb.life / gb.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          const steps = 16;
          for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            const jitter = Math.sin(u * Math.PI * 4 + now * 0.03) * 8;
            const gx = Math.round(pFrom.x + (pTo.x - pFrom.x) * u + jitter);
            const gy = Math.round(pFrom.y + (pTo.y - pFrom.y) * u - jitter * 0.5);
            ctx.fillStyle = gb.color;
            ctx.fillRect(gx - 3, gy - 3, 6, 6);
            if (s % 2 === 0) {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(gx - 1, gy - 1, 2, 2);
            }
          }
          ctx.restore();
          if (gb.life <= 0) arenaFx.ghostBeams.splice(gi, 1);
        }

        for (let mi = arenaFx.meteors.length - 1; mi >= 0; mi--) {
          const mt = arenaFx.meteors[mi];
          mt.x += mt.vx;
          mt.y += mt.vy;
          mt.life--;
          ctx.save();
          ctx.globalAlpha = Math.min(1, mt.life / 16);
          for (let tail = 4; tail >= 1; tail--) {
            ctx.fillStyle = tail <= 2 ? "#ffe45e" : mt.color;
            const tx = Math.round(mt.x - mt.vx * tail * 1.4);
            const ty = Math.round(mt.y - mt.vy * tail * 1.4);
            const tsz = Math.max(3, mt.size - tail);
            ctx.fillRect(tx, ty, tsz, tsz);
          }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(Math.round(mt.x), Math.round(mt.y), mt.size, mt.size);
          ctx.restore();
          if (mt.life <= 0 || mt.y > h + 60 || mt.x < -80) {
            arenaFx.meteors.splice(mi, 1);
          }
        }

        // ==================== 9. PARTICELLE ESPLOSIONI, DETRITI ROTANTI & FUMO ====================
        for (let di = arenaFx.explosionDebris.length - 1; di >= 0; di--) {
          const db = arenaFx.explosionDebris[di];
          if (!hitStopActive) {
            db.prevX = db.x;
            db.prevY = db.y;
            db.x += db.vx;
            db.y += db.vy;
            db.vx *= db.drag;
            db.vy = db.vy * db.drag + db.grav;
            db.rotTimer++;
            if (db.rotTimer >= 4) {
              db.rotTimer = 0;
              db.rotStep = (db.rotStep + 1) % 4;
            }
            db.life--;
          }
          const dAlpha = db.life < 14 ? Math.max(0, db.life / 14) : 1;
          ctx.save();
          ctx.globalAlpha = dAlpha * 0.45;
          ctx.fillStyle = db.coreColor;
          ctx.fillRect(Math.round(db.prevX) - 1, Math.round(db.prevY) - 1, 3, 3);
          ctx.globalAlpha = dAlpha;
          ctx.translate(Math.round(db.x), Math.round(db.y));
          ctx.rotate(db.rotStep * (Math.PI / 2));
          ctx.fillStyle = "#04050e";
          if (db.shape === 1) {
            ctx.fillRect(-4, -2, 9, 5);
            ctx.fillStyle = db.life > db.maxLife - 6 ? "#ffffff" : db.color;
            ctx.fillRect(-4, -2, 8, 4);
          } else if (db.shape === 2) {
            ctx.fillRect(-3, -3, 7, 7);
            ctx.fillStyle = db.life > db.maxLife - 6 ? "#ffffff" : db.color;
            ctx.fillRect(-3, -3, 6, 3);
            ctx.fillRect(-3, 0, 3, 3);
          } else {
            ctx.fillRect(-3, -3, 7, 7);
            ctx.fillStyle = db.life > db.maxLife - 6 ? "#ffffff" : db.color;
            ctx.fillRect(-3, -3, 6, 6);
          }
          ctx.restore();
          if (db.life <= 0) arenaFx.explosionDebris.splice(di, 1);
        }

        for (let i = arenaFx.particles.length - 1; i >= 0; i--) {
          const pt = arenaFx.particles[i];
          if (!hitStopActive) {
            pt.x += pt.vx;
            pt.y += pt.vy;
            if (!pt.isSmoke) {
              pt.vx *= 0.95;
              pt.vy *= 0.95;
            }
            pt.life--;
          }
          if (pt.isSmoke) {
            const smAlpha = Math.max(0, (pt.life / (pt.maxLife || 40)) * 0.55);
            ctx.save();
            ctx.globalAlpha = smAlpha;
            ctx.fillStyle = pt.color;
            ctx.fillRect(Math.round(pt.x - pt.size / 2), Math.round(pt.y - pt.size / 2), pt.size, pt.size);
            ctx.restore();
          } else {
            ctx.fillStyle = "#04050e";
            ctx.fillRect(Math.round(pt.x) + 1, Math.round(pt.y) + 1, pt.size, pt.size);
            ctx.fillStyle = pt.color;
            ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
          }
          if (pt.life <= 0) arenaFx.particles.splice(i, 1);
        }

        // ==================== 10. POPUP ARCADE PUNTEGGI, TARGHE RARITÀ & ANTI-CLIPPING ====================
        for (let fi = arenaFx.floatingTexts.length - 1; fi >= 0; fi--) {
          const ft = arenaFx.floatingTexts[fi];
          const hasTiming = typeof ft.startAt === "number" && ft.durationMs > 0;
          let alpha = 1;
          let popScale = 1;
          let rise = 0;
          let expired = false;

          if (hasTiming) {
            const u = Math.max(0, (now - ft.startAt) / ft.durationMs);
            if (u >= 1) {
              expired = true;
            } else {
              if (u < 0.14) {
                const pu = u / 0.14;
                popScale = 0.62 + 0.58 * Math.sin(pu * Math.PI * 0.65);
              } else if (u < 0.24) {
                const pu2 = (u - 0.14) / 0.10;
                popScale = 1.20 - 0.20 * pu2;
              }
              rise = (ft.maxRise || 36) * (1 - Math.pow(1 - u, 2.3));
              alpha = u > 0.78 ? Math.max(0, (1 - u) / 0.22) : 1;
            }
          } else {
            ft.dy += 0.62;
            ft.life--;
            rise = ft.dy;
            alpha = ft.life < 16 ? (ft.life / 16) : 1;
            expired = ft.life <= 0;
          }

          if (expired) {
            arenaFx.floatingTexts.splice(fi, 1);
            continue;
          }

          const tierNum = ft.tier || 0;
          const isPlaque = tierNum >= 60;
          const minTopY = (geo.topSafe || 110) + (ft.subText ? 26 : 16);
          const drawX = Math.round(Math.max(78, Math.min(w - 78, ft.x)));
          const drawY = Math.round(Math.max(minTopY, ft.y - rise));
          const showSub = !!(ft.subText && modId !== "blackout");

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(drawX, drawY);
          if (popScale !== 1) ctx.scale(popScale, popScale);
          ctx.font = ft.big ? "bold 13px Silkscreen, monospace" : "bold 12px Silkscreen, monospace";

          if (isPlaque) {
            const icSz = ft.big ? 16 : 14;
            const mainW = Math.ceil(window.AstroIcons.measureCanvasTextWithIcons(ctx, ft.text, icSz));
            let subW = 0;
            if (showSub) {
              ctx.font = "bold 9px Silkscreen, monospace";
              subW = Math.ceil(ctx.measureText(ft.subText).width);
              ctx.font = ft.big ? "bold 13px Silkscreen, monospace" : "bold 12px Silkscreen, monospace";
            }
            const boxW = Math.max(mainW, subW) + 20;
            const boxH = showSub ? 36 : 24;
            const prismPal = ["#df57f7", "#ffe45e", "#22e6ff"];
            const borderCol = tierNum >= 100
              ? prismPal[Math.floor(now / 110) % 3]
              : (tierNum >= 85 ? "#ffe45e" : "#38bdf8");
            const bgCol = tierNum >= 100
              ? "rgba(28, 8, 46, 0.96)"
              : (tierNum >= 85 ? "rgba(42, 26, 6, 0.96)" : "rgba(8, 28, 48, 0.95)");
            drawPixelPodBox(ctx, 0, showSub ? -2 : -5, boxW, boxH, bgCol, borderCol, "#ffffff", 3);
            if (tierNum >= 85) {
              ctx.strokeStyle = tierNum >= 100 ? prismPal[(Math.floor(now / 110) + 1) % 3] : "#ff5e9c";
              ctx.lineWidth = 1;
              ctx.strokeRect(Math.round(-boxW / 2) - 2, Math.round((showSub ? -2 : -5) - boxH / 2) - 2, boxW + 4, boxH + 4);
            }
            window.AstroIcons.drawCanvasTextWithIcons(ctx, ft.text, 0, showSub ? -5 : 0, {
              iconSize: icSz,
              fillStyle: ft.color,
              shadow: true
            });
            if (showSub) {
              ctx.font = "bold 9px Silkscreen, monospace";
              ctx.textAlign = "center";
              ctx.fillStyle = "#ffffff";
              ctx.fillText(ft.subText, 0, 10);
            }
          } else {
            window.AstroIcons.drawCanvasTextWithIcons(ctx, ft.text, 0, 0, {
              iconSize: ft.big ? 18 : 15,
              fillStyle: ft.color,
              shadow: true
            });
          }
          ctx.restore();
        }

        // ==================== 11. EMOTE FLUTTUANTI ====================
        for (let i = arenaFx.floatingEmotes.length - 1; i >= 0; i--) {
          const fe = arenaFx.floatingEmotes[i];
          const pIdx = m.players.findIndex(function (pl) { return pl.id === fe.playerId; });
          if (pIdx !== -1) {
            const seat = getSeatCoords(pIdx, total, cx, cy, rx, ry);
            const emAlpha = fe.life < 18 ? (fe.life / 18) : 1;
            ctx.save();
            ctx.globalAlpha = emAlpha;
            const drawn = window.AstroIcons.drawCanvasIcon(ctx, fe.emote, seat.x, seat.y - 60 - fe.dy, 32);
            if (!drawn) {
              ctx.font = "22px sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(fe.emote, seat.x, seat.y - 54 - fe.dy);
            }
            ctx.restore();
          }
          fe.dy += 0.55;
          fe.life--;
          if (fe.life <= 0) arenaFx.floatingEmotes.splice(i, 1);
        }

        // ==================== 12. FLASH D'IMPATTO PIXEL ====================
        if (arenaFx.flashAlpha > 0.01) {
          ctx.fillStyle = arenaFx.flashColor || "#ffffff";
          ctx.globalAlpha = arenaFx.flashAlpha;
          ctx.fillRect(0, 0, w, h);
          ctx.globalAlpha = 1;
          arenaFx.flashAlpha *= 0.86;
          if (arenaFx.flashAlpha < 0.015) arenaFx.flashAlpha = 0;
        }
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  // ==================== NEGOZIO COSMETICI & HANGAR (v34 / v46 Preview Scie) ====================
  let hangarTrailPreviewRaf = null;

  function stopHangarTrailPreviewLoop() {
    if (hangarTrailPreviewRaf !== null) {
      cancelAnimationFrame(hangarTrailPreviewRaf);
      hangarTrailPreviewRaf = null;
    }
  }

  function startHangarTrailPreviewLoop() {
    if (hangarTrailPreviewRaf !== null) return;
    function tick(now) {
      const modal = $("modal-hangar");
      if (!modal || modal.classList.contains("hidden") || (activeHangarTab !== "trails" && activeHangarTab !== "frames")) {
        hangarTrailPreviewRaf = null;
        return;
      }
      if (activeHangarTab === "trails") {
        const canvases = modal.querySelectorAll(".cosmetic-trail-canvas[data-trail-id]");
        if (canvases.length && window.AstroSprites && window.AstroSprites.drawTrailPreviewCanvas) {
          for (let i = 0; i < canvases.length; i++) {
            const cv = canvases[i];
            window.AstroSprites.drawTrailPreviewCanvas(cv, cv.dataset.trailId || "classic", now + i * 240);
          }
        }
      } else if (activeHangarTab === "frames" && window.AstroExtras) {
        const fCanvases = modal.querySelectorAll(".cosmetic-frame-canvas[data-frame-id]");
        if (fCanvases.length && window.AstroSprites && window.AstroSprites.drawSpaceshipFramePreview) {
          for (let i = 0; i < fCanvases.length; i++) {
            const cv = fCanvases[i];
            const frObj = window.AstroExtras.getFrameById(cv.dataset.frameId || "classic");
            window.AstroSprites.drawSpaceshipFramePreview(cv, frObj, profile.avatar, now + i * 210);
          }
        }
      }
      hangarTrailPreviewRaf = requestAnimationFrame(tick);
    }
    hangarTrailPreviewRaf = requestAnimationFrame(tick);
  }

  function openHangarModal(tabOverride) {
    if (tabOverride) activeHangarTab = tabOverride;
    if (activeHangarTab !== "trails" && activeHangarTab !== "frames") stopHangarTrailPreviewLoop();
    $("hangar-shards").textContent = profile.shards;

    const stats = [
      { label: "Elo", val: profile.elo },
      { label: "Partite", val: profile.matchesPlayed },
      { label: "Vittorie", val: profile.wins },
      { label: "Serie Max", val: profile.bestStreak },
      { label: "Punti Totali", val: profile.totalPoints },
      { label: "Quasar", val: profile.quasarHits }
    ];
    $("hangar-stats-grid").innerHTML = stats.map(function (s) {
      return '<div class="stat-box"><span>' + s.label + '</span><strong>' + s.val + '</strong></div>';
    }).join("");

    const tabsWrap = $("hangar-tabs");
    if (tabsWrap) {
      const tabBtns = tabsWrap.querySelectorAll(".hangar-tab");
      for (let i = 0; i < tabBtns.length; i++) {
        tabBtns[i].classList.toggle("active", tabBtns[i].dataset.tab === activeHangarTab);
      }
    }

    const grid = $("hangar-avatars-grid");
    grid.innerHTML = "";

    function makeActionButton(opts) {
      const btn = document.createElement("button");
      if (opts.selected) {
        btn.className = "pixel-btn btn-mini btn-green";
        btn.innerHTML = window.AstroIcons.emojifyText(opts.selectedLabel || "In uso", "px-icon-xs");
        btn.disabled = true;
      } else if (opts.unlocked) {
        btn.className = "pixel-btn btn-mini btn-cyan";
        btn.textContent = opts.equipLabel || "Scegli";
        btn.addEventListener("click", function () {
          window.AstroAudio.playClick();
          opts.onEquip();
          saveProfile();
          refreshProfileUI();
          syncMyProfileToLobby();
          openHangarModal();
        });
      } else {
        btn.className = "pixel-btn btn-mini btn-amber";
        btn.innerHTML = opts.cost + " " + window.AstroIcons.imgHtml("shard", "px-icon-xs");
        btn.disabled = profile.shards < opts.cost;
        btn.addEventListener("click", function () {
          if (profile.shards < opts.cost) return;
          profile.shards -= opts.cost;
          opts.onBuy();
          saveProfile();
          window.AstroAudio.playRarity("quasar");
          refreshProfileUI();
          syncMyProfileToLobby();
          openHangarModal();
          showToast("Sbloccato: " + opts.name);
        });
      }
      return btn;
    }

    if (activeHangarTab === "avatars") {
      window.AstroSprites.AVATARS.forEach(function (av) {
        const unlocked = profile.unlockedAvatars.indexOf(av.id) !== -1;
        const selected = profile.avatar === av.id;
        const card = document.createElement("div");
        card.className = "avatar-card" + (selected ? " selected" : "");
        const cv = document.createElement("canvas");
        cv.width = 56;
        cv.height = 56;
        window.AstroSprites.renderAvatarToCanvas(cv, av.id, { grayscale: !unlocked });
        card.appendChild(cv);
        const title = document.createElement("strong");
        title.textContent = av.name;
        card.appendChild(title);
        card.appendChild(makeActionButton({
          selected: selected,
          unlocked: unlocked,
          cost: av.cost,
          name: av.name,
          onEquip: function () { profile.avatar = av.id; },
          onBuy: function () {
            profile.unlockedAvatars.push(av.id);
            profile.avatar = av.id;
          }
        }));
        grid.appendChild(card);
      });
    } else if (activeHangarTab === "trails" && window.AstroExtras) {
      window.AstroExtras.TRAILS.forEach(function (tr) {
        const unlocked = profile.unlockedTrails.indexOf(tr.id) !== -1;
        const selected = (profile.trail || "classic") === tr.id;
        const card = document.createElement("div");
        card.className = "avatar-card" + (selected ? " selected" : "");
        const prevCv = document.createElement("canvas");
        prevCv.className = "cosmetic-trail-canvas";
        prevCv.width = 140;
        prevCv.height = 30;
        prevCv.dataset.trailId = tr.id;
        if (window.AstroSprites && window.AstroSprites.drawTrailPreviewCanvas) {
          window.AstroSprites.drawTrailPreviewCanvas(prevCv, tr.id, fxNowMs());
        }
        card.appendChild(prevCv);
        const title = document.createElement("strong");
        title.textContent = tr.name;
        card.appendChild(title);
        const desc = document.createElement("span");
        desc.className = "cosmetic-desc";
        desc.textContent = tr.desc;
        card.appendChild(desc);
        card.appendChild(makeActionButton({
          selected: selected,
          unlocked: unlocked,
          cost: tr.cost,
          name: tr.name,
          onEquip: function () { profile.trail = tr.id; },
          onBuy: function () {
            profile.unlockedTrails.push(tr.id);
            profile.trail = tr.id;
          }
        }));
        grid.appendChild(card);
      });
    } else if (activeHangarTab === "frames" && window.AstroExtras) {
      window.AstroExtras.FRAMES.forEach(function (fr) {
        const unlocked = profile.unlockedFrames.indexOf(fr.id) !== -1;
        const selected = (profile.frame || "classic") === fr.id;
        const card = document.createElement("div");
        card.className = "avatar-card" + (selected ? " selected" : "");
        const prevCv = document.createElement("canvas");
        prevCv.className = "cosmetic-frame-canvas";
        prevCv.width = 128;
        prevCv.height = 82;
        prevCv.dataset.frameId = fr.id;
        if (window.AstroSprites && window.AstroSprites.drawSpaceshipFramePreview) {
          window.AstroSprites.drawSpaceshipFramePreview(prevCv, fr, profile.avatar, fxNowMs());
        }
        card.appendChild(prevCv);
        const title = document.createElement("strong");
        title.textContent = fr.name;
        card.appendChild(title);
        const desc = document.createElement("span");
        desc.className = "cosmetic-desc";
        desc.textContent = fr.desc;
        card.appendChild(desc);
        card.appendChild(makeActionButton({
          selected: selected,
          unlocked: unlocked,
          cost: fr.cost,
          name: fr.name,
          onEquip: function () { profile.frame = fr.id; },
          onBuy: function () {
            profile.unlockedFrames.push(fr.id);
            profile.frame = fr.id;
          }
        }));
        grid.appendChild(card);
      });
    } else if (activeHangarTab === "extras" && window.AstroExtras) {
      const head1 = document.createElement("div");
      head1.className = "shop-section-heading";
      head1.textContent = "Titoli Pilota";
      grid.appendChild(head1);

      window.AstroExtras.TITLES.forEach(function (ti) {
        const unlocked = profile.unlockedTitles.indexOf(ti.id) !== -1;
        const selected = (profile.title || "") === ti.id;
        const card = document.createElement("div");
        card.className = "avatar-card" + (selected ? " selected" : "");
        const sample = document.createElement("span");
        sample.className = "cosmetic-title-sample";
        sample.style.color = ti.color;
        sample.textContent = ti.label || "NESSUNO";
        card.appendChild(sample);
        const title = document.createElement("strong");
        title.textContent = ti.name;
        card.appendChild(title);
        card.appendChild(makeActionButton({
          selected: selected,
          unlocked: unlocked,
          cost: ti.cost,
          name: "Titolo " + ti.name,
          onEquip: function () { profile.title = ti.id; },
          onBuy: function () {
            profile.unlockedTitles.push(ti.id);
            profile.title = ti.id;
          }
        }));
        grid.appendChild(card);
      });

      const head2 = document.createElement("div");
      head2.className = "shop-section-heading";
      head2.textContent = "Emote Extra (aggiunte alla barra in Lobby e Arena)";
      grid.appendChild(head2);

      window.AstroExtras.EXTRA_EMOTES.forEach(function (ex) {
        const unlocked = profile.unlockedEmotes.indexOf(ex.id) !== -1;
        const card = document.createElement("div");
        card.className = "avatar-card" + (unlocked ? " selected" : "");
        const iconWrap = document.createElement("div");
        iconWrap.innerHTML = window.AstroIcons.imgHtml(ex.icon, "px-icon-mode", ex.name);
        card.appendChild(iconWrap);
        const title = document.createElement("strong");
        title.textContent = ex.name;
        card.appendChild(title);
        card.appendChild(makeActionButton({
          selected: unlocked,
          selectedLabel: "Attiva ✓",
          unlocked: unlocked,
          cost: ex.cost,
          name: "Emote " + ex.name,
          onEquip: function () {},
          onBuy: function () {
            profile.unlockedEmotes.push(ex.id);
          }
        }));
        grid.appendChild(card);
      });
    }

    $("modal-hangar").classList.remove("hidden");
    if (activeHangarTab === "trails" || activeHangarTab === "frames") startHangarTrailPreviewLoop();
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== EVENTI DOM ====================
  function bindEvents() {
    document.addEventListener("pointerdown", function () {
      window.AstroAudio.unlock();
    }, { once: true });
    document.addEventListener("touchend", function () {
      window.AstroAudio.unlock();
    }, { once: true, passive: true });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && (profile.settings.sfx || profile.settings.music)) {
        window.AstroAudio.unlock();
      }
    });

    // Sincronizzazione continua con VisualViewport (fondamentale per tastiera tablet iPadOS / Android)
    window.addEventListener("resize", syncViewportMetrics);
    window.addEventListener("orientationchange", function () {
      setTimeout(syncViewportMetrics, 120);
      setTimeout(syncViewportMetrics, 380);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", syncViewportMetrics);
      window.visualViewport.addEventListener("scroll", syncViewportMetrics);
    }
    document.addEventListener("focusin", function () {
      setTimeout(syncViewportMetrics, 60);
      setTimeout(syncViewportMetrics, 260);
    });
    document.addEventListener("focusout", function () {
      setTimeout(syncViewportMetrics, 80);
      setTimeout(syncViewportMetrics, 260);
    });
    syncViewportMetrics();

    $("input-nickname").addEventListener("change", syncNicknameFromInput);

    $("btn-home-logo").addEventListener("click", function () {
      window.AstroAudio.playClick();
      if (room) teardownCurrentRoom();
      switchScreen("screen-home");
    });

    $("btn-mode-quick").addEventListener("click", function () {
      window.AstroAudio.unlock();
      window.AstroAudio.playClick();
      startQuickPlay();
    });

    $("btn-mode-ranked").addEventListener("click", function () {
      window.AstroAudio.unlock();
      window.AstroAudio.playClick();
      startRankedPlay();
    });

    $("btn-mode-host").addEventListener("click", function () {
      window.AstroAudio.unlock();
      window.AstroAudio.playClick();
      createHostedRoom("custom");
    });

    if ($("btn-mode-teams")) {
      $("btn-mode-teams").addEventListener("click", function () {
        window.AstroAudio.unlock();
        window.AstroAudio.playClick();
        createHostedRoom("teams", { gameMode: "teams" });
      });
    }

    if ($("btn-mode-cup")) {
      $("btn-mode-cup").addEventListener("click", function () {
        window.AstroAudio.unlock();
        window.AstroAudio.playClick();
        createHostedRoom("cup", { gameMode: "ffa", cupStages: 3 });
      });
    }

    if ($("btn-mode-raid")) {
      $("btn-mode-raid").addEventListener("click", function () {
        window.AstroAudio.unlock();
        window.AstroAudio.playClick();
        createHostedRoom("raid", { gameMode: "raid" });
      });
    }

    $("btn-join-code").addEventListener("click", function () {
      window.AstroAudio.unlock();
      window.AstroAudio.playClick();
      joinRoomByCode($("input-room-code").value);
    });

    $("input-room-code").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && !ev.isComposing && ev.keyCode !== 229) {
        ev.preventDefault();
        joinRoomByCode($("input-room-code").value);
      }
    });

    $("btn-leave-lobby").addEventListener("click", function () {
      window.AstroAudio.playClick();
      teardownCurrentRoom();
      switchScreen("screen-home");
    });

    $("btn-mm-force-start").addEventListener("click", function () {
      window.AstroAudio.playClick();
      fillMatchmakingBotsAndLaunch();
    });

    $("btn-copy-code").addEventListener("click", function () {
      if (!room) return;
      copyTextSafe(room.code);
      showToast("Codice " + room.code + " copiato");
    });

    $("btn-copy-link").addEventListener("click", function () {
      if (!room) return;
      const base = window.location.href.split("?")[0];
      const url = base + "?room=" + room.code;
      copyTextSafe(url);
      showToast("Link copiato");
    });

    $("btn-add-bot").addEventListener("click", function () {
      if (!room || !room.isHost || room.state !== "LOBBY") return;
      if (room.players.length >= room.settings.maxPlayers) {
        showToast("Stanza piena");
        return;
      }
      window.AstroAudio.playClick();
      const names = room.players.map(function (p) { return p.name; });
      const newBot = window.AstroBots.createBotPlayer(names, room.settings.botSkill);
      newBot.team = pickBalancedTeam(room.players);
      room.players.push(newBot);
      syncLobbyToClients();
    });

    $("btn-remove-bot").addEventListener("click", function () {
      if (!room || !room.isHost || room.state !== "LOBBY") return;
      for (let i = room.players.length - 1; i >= 0; i--) {
        if (room.players[i].isBot) {
          room.players.splice(i, 1);
          window.AstroAudio.playClick();
          syncLobbyToClients();
          return;
        }
      }
    });

    function bindSegmented(id, key, isNum) {
      const wrap = $(id);
      if (!wrap) return;
      wrap.addEventListener("click", function (ev) {
        const btn = ev.target.closest(".seg-btn");
        if (!btn || btn.disabled || !room || !room.isHost) return;
        window.AstroAudio.playClick();
        const val = isNum ? Number(btn.dataset.val) : btn.dataset.val;
        room.settings[key] = val;
        if (key === "maxPlayers" && room.players.length > val) {
          room.players = room.players.slice(0, val);
        }
        if (key === "botSkill") {
          room.players.forEach(function (p) { if (p.isBot) p.skill = val; });
        }
        if (key === "gameMode" || key === "cupStages") {
          room.cup = null;
        }
        syncLobbyToClients();
        announceRoomOnDirectory(false);
      });
    }

    bindSegmented("set-gamemode", "gameMode", false);
    bindSegmented("set-cup", "cupStages", true);
    bindSegmented("set-visibility", "visibility", false);
    bindSegmented("set-maxplayers", "maxPlayers", true);
    bindSegmented("set-lives", "lives", true);
    bindSegmented("set-fuse", "fuse", false);
    bindSegmented("set-qdiff", "qDiff", false);
    bindSegmented("set-botskill", "botSkill", false);

    function pickMyTeam(teamId) {
      if (!room || room.state !== "LOBBY") return;
      window.AstroAudio.playClick();
      const targetTeam = teamId === "red" ? "red" : "cyan";
      if (room.isHost) {
        const me = room.players.find(function (p) { return p.id === window.AstroNet.peerId; });
        if (me) me.team = targetTeam;
        syncLobbyToClients();
      } else {
        const me = room.players.find(function (p) { return p.id === window.AstroNet.peerId; });
        if (me) me.team = targetTeam;
        renderLobbyUI();
        sendRoomPacket({ type: "SET_TEAM", team: targetTeam });
      }
    }

    if ($("btn-pick-team-cyan")) $("btn-pick-team-cyan").addEventListener("click", function () { pickMyTeam("cyan"); });
    if ($("btn-pick-team-red")) $("btn-pick-team-red").addEventListener("click", function () { pickMyTeam("red"); });
    if ($("btn-balance-teams")) {
      $("btn-balance-teams").addEventListener("click", function () {
        if (!room || !room.isHost || room.state !== "LOBBY") return;
        window.AstroAudio.playClick();
        room.players.forEach(function (p, idx) {
          p.team = idx % 2 === 0 ? "cyan" : "red";
        });
        syncLobbyToClients();
        showToast("Squadre bilanciate!");
      });
    }
    if ($("btn-reset-cup")) {
      $("btn-reset-cup").addEventListener("click", function () {
        if (!room || !room.isHost || room.state !== "LOBBY") return;
        window.AstroAudio.playClick();
        room.cup = null;
        syncLobbyToClients();
        showToast("Coppa azzerata!");
      });
    }

    $("set-pack").addEventListener("change", function () {
      if (!room || !room.isHost) return;
      room.settings.pack = $("set-pack").value;
      syncLobbyToClients();
    });

    $("chk-live-typing").addEventListener("change", function () {
      if (!room || !room.isHost) return;
      room.settings.liveTyping = $("chk-live-typing").checked;
      syncLobbyToClients();
    });

    if ($("chk-modifiers")) {
      $("chk-modifiers").addEventListener("change", function () {
        if (!room || !room.isHost) return;
        const enabled = $("chk-modifiers").checked;
        room.settings.modifiers = enabled;
        profile.settings.modifiers = enabled;
        saveProfile();
        if ($("opt-modifiers")) $("opt-modifiers").checked = enabled;
        syncLobbyToClients();
      });
    }

    if ($("chk-powers")) {
      $("chk-powers").addEventListener("change", function () {
        if (!room || !room.isHost) return;
        const enabled = $("chk-powers").checked;
        room.settings.powers = enabled;
        profile.settings.powers = enabled;
        saveProfile();
        if ($("opt-powers")) $("opt-powers").checked = enabled;
        syncLobbyToClients();
      });
    }

    if ($("hangar-tabs")) {
      $("hangar-tabs").addEventListener("click", function (ev) {
        const tabBtn = ev.target.closest(".hangar-tab");
        if (!tabBtn) return;
        window.AstroAudio.playClick();
        openHangarModal(tabBtn.dataset.tab || "avatars");
      });
    }

    if ($("btn-use-power")) {
      $("btn-use-power").addEventListener("click", function () {
        if (!room || room.state !== "PLAYING" || !room.match || !room.match.powersEnabled) return;
        window.AstroAudio.playClick();
        if (room.isHost) {
          hostProcessPowerUse(window.AstroNet.peerId);
        } else {
          sendRoomPacket({ type: "USE_POWER" });
        }
      });
    }

    $("btn-start-match").addEventListener("click", function () {
      window.AstroAudio.playClick();
      hostStartMatch();
    });

    function sendLobbyChat() {
      if (!room) return;
      const inp = $("input-lobby-chat");
      const txt = inp.value.trim();
      if (!txt) return;
      inp.value = "";
      if (room.isHost) {
        addChatLine(profile.nickname, txt);
        broadcastRoomPacket({ type: "CHAT_MSG", author: profile.nickname, text: txt });
      } else {
        sendRoomPacket({ type: "CHAT_MSG", author: profile.nickname, text: txt });
      }
    }

    $("btn-send-chat").addEventListener("click", sendLobbyChat);
    $("input-lobby-chat").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && !ev.isComposing && ev.keyCode !== 229) {
        ev.preventDefault();
        sendLobbyChat();
      }
    });

    function handleEmoteStripClick(ev) {
      const btn = ev.target.closest(".emote-btn");
      if (!btn || !room) return;
      const em = btn.dataset.emote;
      if (room.isHost) {
        triggerFloatingEmote(window.AstroNet.peerId, em);
        broadcastRoomPacket({ type: "EMOTE", playerId: window.AstroNet.peerId, emote: em });
        if (room.state === "LOBBY") addChatLine(profile.nickname, em);
      } else {
        sendRoomPacket({ type: "EMOTE", playerId: window.AstroNet.peerId, emote: em });
        if (room.state === "LOBBY") sendRoomPacket({ type: "CHAT_MSG", author: profile.nickname, text: em });
      }
    }

    $("lobby-emote-strip").addEventListener("click", handleEmoteStripClick);
    $("arena-emote-strip").addEventListener("click", handleEmoteStripClick);

    function emitLiveTypingSync() {
      syncClearAnswerButton();
      if (!room || !room.match || room.match.phase !== "TURN") return;
      if (room.match.holderId !== window.AstroNet.peerId) return;
      const txt = $("input-answer").value;
      if (txt.trim().indexOf("/") === 0) return;
      if (room.isHost) {
        if (room.settings.liveTyping) {
          room.match.liveTypingText = txt;
          updateHolderStripUI();
          broadcastRoomPacket({ type: "TYPING_SYNC", holderId: window.AstroNet.peerId, text: txt });
        }
      } else {
        sendRoomPacket({ type: "LIVE_TYPING", text: txt });
      }
    }

    function applyAnswerInputChange(newVal, playSfx, isExplicitClear) {
      const inp = $("input-answer");
      if (!inp || inp.disabled) return;
      const maxLen = Number(inp.getAttribute("maxlength")) || 64;
      const clamped = String(newVal || "").slice(0, maxLen);
      if (isExplicitClear) clearInputBypassFlag = true;
      inp.value = clamped;
      lastAllowedInputVal = clamped;
      if (isExplicitClear) clearInputBypassFlag = false;
      if (playSfx !== false) window.AstroAudio.playKey();
      emitLiveTypingSync();
    }

    function keepSystemKeyboardAlive(ev) {
      // Impedisce ai pulsanti (Invia, Cancella, Emote, Usate) di togliere il focus a #input-answer
      // evitando la chiusura improvvisa della tastiera nativa su iPadOS / Android Tablet!
      if (!shouldUsePixelKeyboard() && document.activeElement === $("input-answer")) {
        ev.preventDefault();
      }
    }

    ["btn-submit-answer", "btn-clear-answer", "btn-used-words-toggle", "btn-close-used-drawer", "btn-use-power"].forEach(function (btnId) {
      const el = $(btnId);
      if (!el) return;
      el.addEventListener("pointerdown", keepSystemKeyboardAlive);
      el.addEventListener("mousedown", keepSystemKeyboardAlive);
    });
    if ($("arena-emote-strip")) {
      $("arena-emote-strip").addEventListener("pointerdown", keepSystemKeyboardAlive);
      $("arena-emote-strip").addEventListener("mousedown", keepSystemKeyboardAlive);
    }

    $("input-answer").addEventListener("keydown", function (ev) {
      if (!isNoBackspaceActive()) return;
      if (ev.key === "Escape") {
        ev.preventDefault();
        window.AstroAudio.playClick();
        applyAnswerInputChange("", false, true);
        return;
      }
      if (ev.key === "Backspace" || ev.key === "Delete" || ((ev.ctrlKey || ev.metaKey) && String(ev.key || "").toLowerCase() === "x")) {
        ev.preventDefault();
        triggerNoBackspaceBlockedFeedback();
      }
    });

    $("input-answer").addEventListener("beforeinput", function (ev) {
      if (!isNoBackspaceActive() || clearInputBypassFlag) return;
      const it = String(ev.inputType || "");
      if (it.indexOf("delete") === 0) {
        ev.preventDefault();
        triggerNoBackspaceBlockedFeedback();
      }
    });

    $("input-answer").addEventListener("input", function () {
      const inp = $("input-answer");
      if (isNoBackspaceActive() && !clearInputBypassFlag && inp && inp.value.length < lastAllowedInputVal.length) {
        inp.value = lastAllowedInputVal;
        triggerNoBackspaceBlockedFeedback();
        syncClearAnswerButton();
        return;
      }
      if (inp) lastAllowedInputVal = inp.value;
      window.AstroAudio.playKey();
      emitLiveTypingSync();
    });

    // Toccando l'input mentre la Tastiera Pixel è ridotta a icona, la riapre subito
    $("input-answer").addEventListener("pointerdown", function () {
      if (shouldUsePixelKeyboard() && pixelKbCollapsed) {
        pixelKbCollapsed = false;
        syncPixelKeyboardState();
      }
    });

    if ($("btn-clear-answer")) {
      $("btn-clear-answer").addEventListener("click", function () {
        window.AstroAudio.playClick();
        applyAnswerInputChange("", false, true);
        if (!shouldUsePixelKeyboard()) {
          const inp = $("input-answer");
          if (inp && !inp.disabled && !inp.readOnly) {
            try { inp.focus({ preventScroll: true }); } catch (e) {}
          }
        }
      });
    }

    if ($("btn-kb-collapse")) {
      $("btn-kb-collapse").addEventListener("click", function () {
        window.AstroAudio.playClick();
        pixelKbCollapsed = !pixelKbCollapsed;
        syncPixelKeyboardState();
      });
    }

    if ($("btn-arena-kb-mode")) {
      $("btn-arena-kb-mode").addEventListener("click", function () {
        window.AstroAudio.unlock();
        window.AstroAudio.playClick();
        const currentlyPixel = shouldUsePixelKeyboard();
        if (currentlyPixel) {
          profile.settings.keyboardMode = "system";
          saveProfile();
          updateSegmentedControl("opt-keyboard-mode", "system", true);
          syncPixelKeyboardState();
          // Apri subito la tastiera nativa in modo sincrono dentro il gesto dell'utente (richiesto da iPadOS Safari!)
          const inp = $("input-answer");
          if (inp && !inp.disabled) {
            try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
          }
          showToast("Tastiera di sistema attiva");
        } else {
          hardwareKeyboardDetected = false;
          pixelKbCollapsed = false;
          profile.settings.keyboardMode = "pixel";
          saveProfile();
          updateSegmentedControl("opt-keyboard-mode", "pixel", true);
          syncPixelKeyboardState();
          showToast("Tastiera Pixel integrata attiva");
        }
      });
    }

    ["home-rendermode", "set-rendermode", "opt-render-mode"].forEach(function (rmId) {
      const rmEl = $(rmId);
      if (!rmEl) return;
      rmEl.addEventListener("click", function (ev) {
        const btn = ev.target.closest(".seg-btn");
        if (!btn || btn.disabled) return;
        window.AstroAudio.playClick();
        setRenderModePreference(btn.dataset.val, true);
      });
    });

    if ($("btn-arena-cam-mode")) {
      $("btn-arena-cam-mode").addEventListener("click", function () {
        window.AstroAudio.playClick();
        const nextCam = profile.settings.cameraMode === "fixed" ? "dynamic" : "fixed";
        profile.settings.cameraMode = nextCam;
        saveProfile();
        refreshProfileUI();
        showToast(nextCam === "fixed" ? "Camera Fissa" : "Camera Dinamica");
      });
    }

    if ($("btn-used-words-toggle")) {
      $("btn-used-words-toggle").addEventListener("click", function () {
        window.AstroAudio.playClick();
        usedDrawerOpen = !usedDrawerOpen;
        syncUsedWordsDrawerChips();
        syncUsedWordsDrawerVisibility();
      });
    }
    if ($("btn-close-used-drawer")) {
      $("btn-close-used-drawer").addEventListener("click", function () {
        window.AstroAudio.playClick();
        usedDrawerOpen = false;
        syncUsedWordsDrawerVisibility();
      });
    }

    // ==================== CONTROLLO MULTI-TOUCH TASTIERA PIXEL INTEGRATA ====================
    const pixelKbEl = $("pixel-keyboard");
    if (pixelKbEl) {
      function deleteOneChar() {
        if (isNoBackspaceActive()) {
          stopBackspaceRepeat();
          triggerNoBackspaceBlockedFeedback();
          return;
        }
        const inp = $("input-answer");
        if (!inp || inp.disabled || !inp.value) return;
        applyAnswerInputChange(inp.value.slice(0, -1), true);
      }

      pixelKbEl.addEventListener("pointerdown", function (ev) {
        const keyBtn = ev.target.closest(".pk-key");
        if (!keyBtn) return;
        ev.preventDefault();
        window.AstroAudio.unlock();
        keyBtn.classList.add("is-pressed");

        const inp = $("input-answer");
        const keyChar = keyBtn.dataset.key;
        const action = keyBtn.dataset.action;

        if (typeof keyChar === "string" && keyChar.length > 0) {
          if (inp && !inp.disabled) {
            applyAnswerInputChange(inp.value + keyChar, true);
          }
          return;
        }

        if (action === "backspace") {
          deleteOneChar();
          stopBackspaceRepeat();
          bkspDelayTimer = setTimeout(function () {
            bkspRepeatTimer = setInterval(deleteOneChar, 55);
          }, 340);
        } else if (action === "clear") {
          window.AstroAudio.playClick();
          applyAnswerInputChange("", false, true);
        } else if (action === "num") {
          window.AstroAudio.playClick();
          setPixelKbPage("num");
        } else if (action === "alpha") {
          window.AstroAudio.playClick();
          setPixelKbPage("alpha");
        } else if (action === "submit") {
          submitAnswerFromUI();
        }
      });

      function releasePressedKeys(ev) {
        stopBackspaceRepeat();
        if (ev && ev.target) {
          const k = ev.target.closest && ev.target.closest(".pk-key");
          if (k) k.classList.remove("is-pressed");
        }
        const pressed = pixelKbEl.querySelectorAll(".pk-key.is-pressed");
        for (let i = 0; i < pressed.length; i++) {
          pressed[i].classList.remove("is-pressed");
        }
      }

      pixelKbEl.addEventListener("pointerup", releasePressedKeys);
      pixelKbEl.addEventListener("pointercancel", releasePressedKeys);
      pixelKbEl.addEventListener("pointerout", function (ev) {
        const k = ev.target && ev.target.closest && ev.target.closest(".pk-key");
        if (k) {
          k.classList.remove("is-pressed");
          if (k.dataset.action === "backspace") stopBackspaceRepeat();
        }
      });
      window.addEventListener("blur", stopBackspaceRepeat);
    }

    // Se l'utente su iPad/Tablet usa una tastiera fisica (Bluetooth / Magic Keyboard) mentre la Pixel KB è attiva:
    // accetta subito la digitazione fisica senza perdere nemmeno il primo tasto!
    window.addEventListener("keydown", function (ev) {
      if (!document.body.classList.contains("in-arena")) return;
      if (!shouldUsePixelKeyboard()) return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.isComposing || ev.keyCode === 229) return;
      const anyModalOpen = document.querySelector(".modal-backdrop:not(.hidden)");
      if (anyModalOpen) return;

      const inp = $("input-answer");
      if (!inp || inp.disabled) return;

      const isPrintable = ev.key && ev.key.length === 1;
      const isControl = ev.key === "Backspace" || ev.key === "Enter";
      if (!isPrintable && !isControl) return;

      ev.preventDefault();
      if ((profile.settings.keyboardMode || "auto") === "auto") {
        hardwareKeyboardDetected = true;
        syncPixelKeyboardState();
        try { inp.focus({ preventScroll: true }); } catch (e) {}
      }

      if (isPrintable) {
        applyAnswerInputChange(inp.value + ev.key, true);
      } else if (ev.key === "Backspace") {
        if (isNoBackspaceActive()) {
          triggerNoBackspaceBlockedFeedback();
        } else {
          applyAnswerInputChange(inp.value.slice(0, -1), true);
        }
      } else if (ev.key === "Enter") {
        submitAnswerFromUI();
      }
    });

    function tryHandleSecretSlashCommand() {
      if (!room || !room.isHost || room.state !== "PLAYING" || !room.match) return false;
      const rawCmd = $("input-answer").value.trim();
      const lowerCmd = rawCmd.toLowerCase();
      if (lowerCmd === "/mega" || lowerCmd.indexOf("/mega ") === 0) {
        $("input-answer").value = "";
        syncClearAnswerButton();
        const arg = rawCmd.slice(5).trim();
        hostForceMegaQuestion(arg || undefined);
        return true;
      }
      if (lowerCmd === "/mod" || lowerCmd.indexOf("/mod ") === 0) {
        $("input-answer").value = "";
        syncClearAnswerButton();
        const rest = rawCmd.slice(4).trim();
        if (!rest) {
          hostForceModifier();
        } else {
          const parts = rest.split(/\s+/);
          hostForceModifier(parts[0], parts[1]);
        }
        return true;
      }
      if (lowerCmd === "/power" || lowerCmd.indexOf("/power ") === 0) {
        $("input-answer").value = "";
        syncClearAnswerButton();
        const argP = rawCmd.slice(6).trim();
        hostForcePower(argP || undefined);
        return true;
      }
      return false;
    }

    function submitAnswerFromUI() {
      if (!room || !room.match) return;
      if (tryHandleSecretSlashCommand()) return;

      const ph = room.match.phase;
      if (ph !== "TURN" && ph !== "MEGA_RACE") return;

      const inp = $("input-answer");
      if (!shouldUsePixelKeyboard() && inp && !inp.disabled && !inp.readOnly) {
        try { inp.focus({ preventScroll: true }); } catch (e) {}
      }

      if (ph === "MEGA_RACE") {
        const me = room.match.players.find(function (p) { return p.id === window.AstroNet.peerId; });
        if (!me || !me.alive) return;
        const megaTxt = inp.value.trim();
        if (!megaTxt) return;
        if (room.isHost) {
          hostProcessMegaAnswer(window.AstroNet.peerId, megaTxt);
        } else {
          sendRoomPacket({ type: "SUBMIT_ANSWER", answer: megaTxt });
        }
        return;
      }

      if (room.match.holderId !== window.AstroNet.peerId) {
        showToast("Aspetta il tuo turno!");
        return;
      }
      const txt = inp.value.trim();
      if (!txt) return;

      if (room.isHost) {
        hostProcessAnswerSubmission(window.AstroNet.peerId, txt);
      } else {
        sendRoomPacket({ type: "SUBMIT_ANSWER", answer: txt });
      }
    }

    $("input-answer").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && !ev.isComposing && ev.keyCode !== 229 && tryHandleSecretSlashCommand()) {
        ev.preventDefault();
      }
    });

    $("answer-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      submitAnswerFromUI();
    });

    $("btn-quit-match").addEventListener("click", function () {
      window.AstroAudio.playClick();
      teardownCurrentRoom();
      switchScreen("screen-home");
    });
    if ($("btn-arena-options")) {
      $("btn-arena-options").addEventListener("click", function () {
        window.AstroAudio.playClick();
        $("modal-settings").classList.remove("hidden");
      });
    }

    $("btn-share-scorecard").addEventListener("click", function () {
      if (!arenaFx.lastResultSummary) return;
      copyTextSafe(arenaFx.lastResultSummary);
      $("share-toast").classList.remove("hidden");
      window.AstroAudio.playClick();
    });

    if ($("btn-cup-go-now")) {
      $("btn-cup-go-now").addEventListener("click", function () {
        if (!room || !room.isHost || !room.cup || room.cup.finished) return;
        window.AstroAudio.playClick();
        hostLaunchNextCupStageNow();
      });
    }

    if ($("btn-cup-pause")) {
      $("btn-cup-pause").addEventListener("click", function () {
        if (!room || !room.isHost) return;
        window.AstroAudio.playClick();
        cupAutoPaused = !cupAutoPaused;
        updateCupAutoBarUI();
        broadcastRoomPacket({
          type: "CUP_AUTO_SYNC",
          paused: cupAutoPaused,
          remainingSec: cupAutoRemainingSec
        });
      });
    }

    if ($("btn-next-cup-stage")) {
      $("btn-next-cup-stage").addEventListener("click", function () {
        if (!room || !room.isHost) return;
        window.AstroAudio.playClick();
        clearCupAutoTimer();
        if (room.cup && !room.cup.finished) {
          hostLaunchNextCupStageNow();
        } else {
          room.cup = null;
          hostStartMatch();
        }
      });
    }

    $("btn-rematch").addEventListener("click", function () {
      window.AstroAudio.playClick();
      if (!room) {
        switchScreen("screen-home");
        return;
      }
      if (room.isHost && room.cup && !room.cup.finished) {
        room.cup.currentStage = Math.min(room.cup.totalStages, (room.cup.currentStage || 1) + 1);
      } else if (room.isHost && room.cup && room.cup.finished) {
        room.cup = null;
      }
      room.state = "LOBBY";
      enterLobbyScreen();
      if (room.isHost) {
        syncLobbyToClients();
      }
    });

    $("btn-results-home").addEventListener("click", function () {
      window.AstroAudio.playClick();
      teardownCurrentRoom();
      switchScreen("screen-home");
    });

    $("btn-open-hangar").addEventListener("click", function () {
      window.AstroAudio.playClick();
      openHangarModal();
    });
    $("btn-quick-avatar").addEventListener("click", function () {
      window.AstroAudio.playClick();
      openHangarModal();
    });
    $("btn-open-rules").addEventListener("click", function () {
      window.AstroAudio.playClick();
      $("modal-rules").classList.remove("hidden");
    });
    $("btn-toggle-audio").addEventListener("click", function () {
      window.AstroAudio.playClick();
      $("modal-settings").classList.remove("hidden");
    });

    document.querySelectorAll("[data-close]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.AstroAudio.playClick();
        $(btn.dataset.close).classList.add("hidden");
        if (btn.dataset.close === "modal-hangar") stopHangarTrailPreviewLoop();
      });
    });

    // Toccare fuori dalla card chiude il modale comodamente su tablet
    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (ev) {
        if (ev.target === backdrop) {
          window.AstroAudio.playClick();
          backdrop.classList.add("hidden");
          if (backdrop.id === "modal-hangar") stopHangarTrailPreviewLoop();
        }
      });
    });

    if ($("opt-camera-mode")) {
      $("opt-camera-mode").addEventListener("click", function (ev) {
        const btn = ev.target.closest(".seg-btn");
        if (!btn) return;
        window.AstroAudio.playClick();
        const val = btn.dataset.val === "fixed" ? "fixed" : "dynamic";
        profile.settings.cameraMode = val;
        saveProfile();
        refreshProfileUI();
      });
    }

    if ($("opt-keyboard-mode")) {
      $("opt-keyboard-mode").addEventListener("click", function (ev) {
        const btn = ev.target.closest(".seg-btn");
        if (!btn) return;
        window.AstroAudio.playClick();
        const val = btn.dataset.val;
        if (val !== "auto" && val !== "pixel" && val !== "system") return;
        profile.settings.keyboardMode = val;
        if (val !== "system") {
          hardwareKeyboardDetected = false;
          pixelKbCollapsed = false;
        }
        saveProfile();
        updateSegmentedControl("opt-keyboard-mode", val, true);
        syncPixelKeyboardState();
      });
    }

    $("opt-sfx").addEventListener("change", function () {
      profile.settings.sfx = $("opt-sfx").checked;
      saveProfile();
      refreshProfileUI();
    });
    $("opt-music").addEventListener("change", function () {
      profile.settings.music = $("opt-music").checked;
      saveProfile();
      refreshProfileUI();
    });
    $("opt-crt").addEventListener("change", function () {
      profile.settings.crt = $("opt-crt").checked;
      saveProfile();
      refreshProfileUI();
    });
    $("opt-shake").addEventListener("change", function () {
      profile.settings.shake = $("opt-shake").checked;
      saveProfile();
    });
    if ($("opt-modifiers")) {
      $("opt-modifiers").addEventListener("change", function () {
        const enabled = $("opt-modifiers").checked;
        profile.settings.modifiers = enabled;
        saveProfile();
        if (room && room.isHost) {
          room.settings.modifiers = enabled;
          if ($("chk-modifiers")) $("chk-modifiers").checked = enabled;
          if (room.state === "LOBBY") {
            syncLobbyToClients();
          } else if (room.state === "PLAYING" && room.match) {
            room.match.modifiersEnabled = enabled;
            let resumeTurn = false;
            if (!enabled && !room.match.isMegaRound) {
              room.match.activeModifier = null;
              room.match.direction = 1;
              room.match.modSpeedMult = 1.0;
              if (room.match.phase === "MOD_INTRO") {
                if (modIntroTimer) { clearTimeout(modIntroTimer); modIntroTimer = null; }
                resumeTurn = true;
                applyTurnResumeEvent({
                  sequenceNum: room.match.sequenceNum,
                  holderIndex: room.match.holderIndex,
                  holderId: room.match.holderId
                });
                scheduleBotIfNeeded();
              }
            }
            if (!enabled) {
              room.match.ghostOffer = null;
            }
            updateModifierUI();
            updateHolderStripUI();
            updateGhostPanelUI();
            broadcastRoomPacket({
              type: "MODIFIER_SYNC",
              modifiersEnabled: enabled,
              activeModifier: room.match.activeModifier,
              direction: room.match.direction,
              modSpeedMult: room.match.modSpeedMult,
              resumeTurn: resumeTurn
            });
            showToast(enabled ? "Modificatori casuali attivati" : "Modificatori casuali disattivati");
          }
        }
      });
    }
    if ($("opt-powers")) {
      $("opt-powers").addEventListener("change", function () {
        const enabled = $("opt-powers").checked;
        profile.settings.powers = enabled;
        saveProfile();
        if (room && room.isHost) {
          room.settings.powers = enabled;
          if ($("chk-powers")) $("chk-powers").checked = enabled;
          if (room.state === "LOBBY") {
            syncLobbyToClients();
          } else if (room.state === "PLAYING" && room.match) {
            room.match.powersEnabled = enabled;
            const roundPowers = enabled ? hostRollRoundPowers(room.match) : null;
            if (!enabled) hostRollRoundPowers(room.match);
            updatePowerButtonUI(enabled);
            broadcastRoomPacket({
              type: "POWERS_SYNC",
              powersEnabled: enabled,
              roundPowers: roundPowers
            });
            showToast(enabled ? "Poteri casuali attivati" : "Poteri disattivati");
          }
        }
      });
    }
  }

  function spawnResultsConfettiCannon(w, h, isGrand, overrideCount) {
    const palette = isGrand
      ? ["#ffe45e", "#ffc425", "#22e6ff", "#12f29d", "#df57f7", "#ff3370", "#ffffff"]
      : ["#ffe45e", "#22e6ff", "#12f29d", "#df57f7", "#ff6b9d", "#ffc425"];
    const total = typeof overrideCount === "number" ? overrideCount : (isGrand ? 64 : 44);
    for (let i = 0; i < total; i++) {
      if (resultsCelebration.confetti.length >= 110) break;
      const lane = i % 3; // 0 = sx basso, 1 = dx basso, 2 = doccia dall'alto
      let sx, sy, vx, vy;
      if (lane === 0) {
        sx = w * 0.08 + (Math.random() - 0.5) * 34;
        sy = h * 0.88 + (Math.random() - 0.5) * 24;
        vx = 2.6 + Math.random() * 6.8;
        vy = -(7.6 + Math.random() * 6.2);
      } else if (lane === 1) {
        sx = w * 0.92 + (Math.random() - 0.5) * 34;
        sy = h * 0.88 + (Math.random() - 0.5) * 24;
        vx = -(2.6 + Math.random() * 6.8);
        vy = -(7.6 + Math.random() * 6.2);
      } else {
        sx = w * (0.12 + Math.random() * 0.76);
        sy = -12 - Math.random() * 60;
        vx = (Math.random() - 0.5) * 2.2;
        vy = 1.6 + Math.random() * 2.6;
      }
      const rShape = Math.random();
      const shape = isGrand
        ? (rShape < 0.34 ? 0 : (rShape < 0.58 ? 1 : (rShape < 0.86 ? 2 : 3)))
        : (rShape < 0.44 ? 0 : (rShape < 0.72 ? 1 : (rShape < 0.88 ? 2 : 3)));
      const col = palette[Math.floor(Math.random() * palette.length)];
      resultsCelebration.confetti.push({
        x: sx,
        y: sy,
        vx: vx,
        vy: vy,
        gravity: 0.14 + Math.random() * 0.07,
        maxVy: 2.3 + Math.random() * 1.9,
        swayAmp: 0.4 + Math.random() * 0.55,
        color: col,
        hiColor: shape === 2 ? "#ffffff" : "#fef08a",
        shape: shape,
        arm: isGrand && Math.random() < 0.45 ? 4 : 3,
        spinMs: 80 + Math.random() * 65,
        phase: Math.random() * 6.283,
        life: 0,
        maxLife: 240 + Math.random() * 160,
        alpha: 1
      });
    }
  }

  function startResultsCelebrationLoop() {
    function renderResultsFrame(now) {
      const screen = $("screen-results");
      if (screen && screen.classList.contains("active")) {
        // 1. Avatar vivo nel banner Vittoria (respiro, blink, saltelli celebrativi)
        const drawLiveResultAvatar = function (entry, allowHop, hopPeriod, hopOffset) {
          if (!entry || !entry.canvas || !window.AstroSprites || !window.AstroSprites.drawAvatar) return;
          const cv = entry.canvas;
          const ctx = cv.getContext("2d");
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, cv.width, cv.height);
          const seed = entry.seed || 7;
          const breath = Math.sin(now * 0.0044 + seed);
          let scX = 1 - breath * 0.028;
          let scY = 1 + breath * 0.036;
          let offY = 0;
          let tilt = 0;
          let isJumping = false;

          if (allowHop) {
            const period = hopPeriod || 2300;
            const cycle = ((now + (hopOffset || 0)) % period);
            if (cycle < 450) {
              const jt = cycle / 450;
              if (jt < 0.18) {
                const u = jt / 0.18;
                const s = Math.sin(u * Math.PI * 0.5);
                scX *= (1 + 0.16 * s);
                scY *= (1 - 0.16 * s);
                offY += Math.round(s * 2);
              } else if (jt < 0.72) {
                const u = (jt - 0.18) / 0.54;
                const arc = Math.sin(u * Math.PI);
                offY -= Math.round(arc * 6);
                scX *= (1 - 0.10 * arc);
                scY *= (1 + 0.13 * arc);
                tilt = Math.sin(u * Math.PI * 2) * 0.11;
                isJumping = arc > 0.25;
              } else {
                const u = (jt - 0.72) / 0.28;
                const damp = Math.sin(u * Math.PI) * (1 - u * 0.45);
                scX *= (1 + 0.11 * damp);
                scY *= (1 - 0.10 * damp);
              }
            }
          } else {
            offY = Math.round(Math.sin(now * 0.0038 + seed) * 1.1);
          }

          window.AstroSprites.drawAvatar(
            ctx,
            entry.avatarId,
            cv.width / 2,
            cv.height / 2 + offY,
            Math.min(cv.width, cv.height) - 8,
            {
              animTimeMs: now,
              seed: seed,
              crown: !!entry.crown,
              scaleX: scX,
              scaleY: scY,
              tiltRad: tilt,
              isJumping: isJumping
            }
          );
        };

        if (resultsCelebration.hero) {
          drawLiveResultAvatar(resultsCelebration.hero, !!resultsCelebration.hero.celebrateHop, 2300, 0);
        }
        if (resultsCelebration.podium && resultsCelebration.podium.length > 0) {
          for (let pi = 0; pi < resultsCelebration.podium.length; pi++) {
            const pEntry = resultsCelebration.podium[pi];
            drawLiveResultAvatar(pEntry, pEntry.rankNum === 1, 2300, 620);
          }
        }

        // 2. Coriandoli pixel animati (attivi in 2D, nascosti in 3D)
        const confCv = $("results-confetti-canvas");
        if (confCv) {
          const ctx = confCv.getContext("2d");
          if (is3DRenderActive()) {
            ctx.clearRect(0, 0, confCv.width, confCv.height);
          } else {
            const vw = Math.max(1, window.innerWidth);
            const vh = Math.max(1, window.innerHeight);
            if (confCv.width !== vw || confCv.height !== vh) {
              confCv.width = vw;
              confCv.height = vh;
            }
            ctx.imageSmoothingEnabled = false;
            ctx.clearRect(0, 0, vw, vh);

            if (resultsCelebration.celebrateConfetti) {
              const elapsed = now - resultsCelebration.openedAt;
              if (resultsCelebration.isGrandFinale && !resultsCelebration.secondWaveFired && elapsed > 440) {
                resultsCelebration.secondWaveFired = true;
                spawnResultsConfettiCannon(vw, vh, true, 28);
              }
              const cap = resultsCelebration.isGrandFinale ? 42 : 24;
              const spawnGap = resultsCelebration.isGrandFinale ? 130 : 220;
              if (resultsCelebration.confetti.length < cap && now - resultsCelebration.lastAmbientSpawnAt >= spawnGap) {
                resultsCelebration.lastAmbientSpawnAt = now;
                const pal = resultsCelebration.isGrandFinale
                  ? ["#ffe45e", "#ffc425", "#22e6ff", "#12f29d", "#df57f7", "#ffffff"]
                  : ["#ffe45e", "#22e6ff", "#12f29d", "#df57f7", "#ff6b9d"];
                const rs = Math.random();
                const shape = rs < 0.36 ? 0 : (rs < 0.60 ? 1 : (rs < 0.86 ? 2 : 3));
                resultsCelebration.confetti.push({
                  x: Math.random() * vw,
                  y: -10,
                  vx: (Math.random() - 0.5) * 1.1,
                  vy: 1.5 + Math.random() * 1.7,
                  gravity: 0.04,
                  maxVy: 2.2 + Math.random() * 1.6,
                  swayAmp: 0.45 + Math.random() * 0.45,
                  color: pal[Math.floor(Math.random() * pal.length)],
                  hiColor: shape === 2 ? "#ffffff" : "#fef08a",
                  shape: shape,
                  arm: resultsCelebration.isGrandFinale && Math.random() < 0.45 ? 4 : 3,
                  spinMs: 90 + Math.random() * 65,
                  phase: Math.random() * 6.283,
                  life: 0,
                  maxLife: 420,
                  alpha: 1
                });
              }
            }

            const arr = resultsCelebration.confetti;
            for (let i = arr.length - 1; i >= 0; i--) {
              const p = arr[i];
              p.life++;
              p.vx *= 0.988;
              p.vy = Math.min(p.maxVy, p.vy + p.gravity);
              p.x += p.vx + Math.sin(now * 0.004 + p.phase) * p.swayAmp;
              p.y += p.vy;
              if (p.life > p.maxLife - 40) {
                p.alpha = Math.max(0, (p.maxLife - p.life) / 40);
              }
              if (window.AstroSprites && window.AstroSprites.drawPixelConfettiPiece) {
                window.AstroSprites.drawPixelConfettiPiece(ctx, p, now);
              }
              if (p.y > vh + 24 || p.x < -30 || p.x > vw + 30 || p.life >= p.maxLife) {
                arr.splice(i, 1);
              }
            }
          }
        }
      }
      requestAnimationFrame(renderResultsFrame);
    }

    requestAnimationFrame(renderResultsFrame);
  }

  function startHomeHeroLoop() {
    const canvas = $("home-hero-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const trail = [];
    const thrustSparks = [];
    const burstSparks = [];
    let lastStageToken = -1;
    let coreKickAt = -99999;
    let catchAt = -99999;
    let catchSide = 0;
    let throwAt = -99999;
    let throwSide = 0;
    let smoothLookX = -1;
    let smoothLookY = 0;
    let lastThrustEmitL = 0;
    let lastThrustEmitR = 0;

    function spawnShowcaseBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        if (burstSparks.length >= 28) burstSparks.shift();
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const spd = 1.4 + Math.random() * 2.2;
        burstSparks.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.35,
          size: Math.random() < 0.4 ? 4 : 3,
          color: i % 2 === 0 ? "#ffffff" : color,
          life: 16 + Math.floor(Math.random() * 8),
          maxLife: 24
        });
      }
    }

    function renderHero(now) {
      if (is3DRenderActive()) {
        requestAnimationFrame(renderHero);
        return;
      }
      const homeScreen = $("screen-home");
      if (homeScreen && homeScreen.classList.contains("active")) {
        const w = canvas.width;
        const h = canvas.height;
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) + 2;
        const leftX = 86;
        const rightX = w - 86;
        ctx.clearRect(0, 0, w, h);

        // Ciclo morbido tra 4 atmosfere: normale, turbo, freeze e mega
        const cycle = (now * 0.00016) % 4;
        const demoMode = cycle < 1.25 ? "normal" : (cycle < 2.15 ? "turbo" : (cycle < 3.05 ? "freeze" : "mega"));
        const orbitCol = demoMode === "mega" ? "#ffe45e" : (demoMode === "turbo" ? "#ff8c24" : (demoMode === "freeze" ? "#67e8f9" : "#5271ff"));

        // Chi tiene il raggio plasma alterna ogni 3.2 secondi con passaggio cometa
        const phaseT = (now % 6400) / 6400; // 0..0.5 sx->dx, 0.5..1 dx->sx
        const activeSide = phaseT < 0.5 ? 0 : 1; // 0 = sx, 1 = dx
        const subT = (phaseT % 0.5) / 0.5; // 0..1 dentro il mezzo ciclo
        const isPassing = subT > 0.76;
        const holdU = Math.min(1, subT / 0.76);
        const liveHeat = isPassing
          ? 0.24
          : (demoMode === "turbo"
            ? 0.42 + holdU * 0.42
            : (demoMode === "freeze"
              ? 0.15 + holdU * 0.18
              : (demoMode === "mega" ? 0.28 + holdU * 0.44 : 0.20 + holdU * 0.58)));
        const holderX = activeSide === 0 ? leftX : rightX;

        // Transizioni lancio / ricezione bomba
        const stageToken = activeSide * 2 + (isPassing ? 1 : 0);
        if (lastStageToken !== -1 && stageToken !== lastStageToken) {
          if (isPassing) {
            coreKickAt = now;
            throwAt = now;
            throwSide = activeSide;
            spawnShowcaseBurst(holderX, cy, demoMode === "mega" ? "#ffe45e" : "#12f29d", 7);
          } else {
            catchAt = now;
            catchSide = activeSide;
            spawnShowcaseBurst(holderX, cy, orbitCol, 6);
          }
        }
        lastStageToken = stageToken;

        // Anello orbitale pixelato ellittico di sfondo
        for (let d = 0; d < 44; d++) {
          const a = (d / 44) * Math.PI * 2 + now * (demoMode === "freeze" ? 0.00022 : 0.00038);
          const ox = Math.round((cx + Math.cos(a) * 204) / 3) * 3;
          const oy = Math.round((cy + Math.sin(a) * 44) / 3) * 3;
          ctx.fillStyle = orbitCol;
          ctx.globalAlpha = d % 4 === 0 ? 0.78 : 0.28;
          ctx.fillRect(ox, oy, 3, 3);
        }
        ctx.globalAlpha = 1;

        // Effetti atmosferici dedicati nello showcase Home 2D (Turbo / Freeze / Mega)
        if (demoMode === "turbo" && window.AstroSprites && window.AstroSprites.drawPixelTurboStreak) {
          for (let hs = 0; hs < 4; hs++) {
            const p = ((now * 0.14 + hs * 145) % (w + 60)) - 30;
            const py = 18 + ((hs * 29) % (h - 32));
            window.AstroSprites.drawPixelTurboStreak(ctx, p, py, 1, 0, 18, "#ffe45e", "#ff8c24", 0.58);
          }
        } else if (demoMode === "freeze" && window.AstroSprites && window.AstroSprites.drawPixelSnowflake) {
          for (let sf = 0; sf < 5; sf++) {
            const sx = 34 + ((sf * 117 + Math.sin(now * 0.0016 + sf * 1.7) * 20 + w) % (w - 68));
            const sy = (now * 0.024 + sf * 31) % (h + 10) - 5;
            window.AstroSprites.drawPixelSnowflake(ctx, sx, sy, sf % 3, 2, sf % 2 === 0 ? "#a5f3fc" : "#e0f2fe", 0.72);
          }
        } else if (demoMode === "mega" && window.AstroSprites && window.AstroSprites.drawPixelStar4) {
          for (let hg = 0; hg < 6; hg++) {
            const gx = 42 + ((hg * 97 + Math.sin(now * 0.002 + hg) * 18) % (w - 84));
            const gy = h - ((now * 0.032 + hg * 28) % h);
            const gArm = 2 + Math.round(Math.abs(Math.sin(now * 0.006 + hg * 1.4)) * 2);
            ctx.globalAlpha = 0.76;
            window.AstroSprites.drawPixelStar4(ctx, gx, gy, gArm, 2, hg % 2 === 0 ? "#ffe45e" : "#f5d0fe", "#ffffff");
          }
          ctx.globalAlpha = 1;
        }

        let targetLookX = (holderX - cx) / 195;
        let targetLookY = 0;

        if (!isPassing) {
          // Frusta plasma a doppio filamento con impulso bianco viaggiante dal Nucleo al pod attivo
          const beamCol = demoMode === "mega"
            ? "#ffe45e"
            : (demoMode === "turbo" ? "#ffc425" : (demoMode === "freeze" ? "#67e8f9" : "#22e6ff"));
          const beamAlt = demoMode === "mega" ? "#df57f7" : (demoMode === "turbo" ? "#ff5400" : (demoMode === "freeze" ? "#38bdf8" : "#df57f7"));
          const dx = holderX - cx;
          const pulseStep = 2 + (Math.floor(now * 0.024) % 14);
          for (let s = 2; s < 16; s++) {
            const t = s / 17;
            const env = Math.sin(t * Math.PI);
            const waveA = Math.sin(now * 0.020 + s * 1.25) * (4.2 + liveHeat * 2.2) * env;
            const bx = Math.round((cx + dx * t) / 3) * 3;
            const by = Math.round((cy + waveA) / 3) * 3;
            ctx.fillStyle = beamCol;
            ctx.fillRect(bx - 2, by - 2, 5, 5);

            // Secondo filamento in controfase
            const waveB = Math.sin(now * 0.020 + s * 1.25 + Math.PI) * 3.6 * env;
            const sx2 = Math.round((cx + dx * t) / 2) * 2;
            const sy2 = Math.round((cy + waveB) / 2) * 2;
            ctx.fillStyle = beamAlt;
            ctx.globalAlpha = 0.72;
            ctx.fillRect(sx2 - 1, sy2 - 1, 2, 2);
            ctx.globalAlpha = 1;

            if (s === pulseStep || s === pulseStep - 1) {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(bx - 2, by - 2, 3, 3);
            } else if ((s + Math.floor(now / 55)) % 2 === 0) {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(bx - 1, by - 1, 2, 2);
            }
          }
        } else {
          // Cometa pixel curva di passaggio tra i due pod con scia cosmetica del pilota
          const passT = (subT - 0.76) / 0.24;
          const fromX = activeSide === 0 ? leftX : rightX;
          const toX = activeSide === 0 ? rightX : leftX;
          const arcSign = activeSide === 0 ? -1 : 1;
          const omt = 1 - passT;
          const px = omt * omt * fromX + 2 * omt * passT * cx + passT * passT * toX;
          const py = omt * omt * cy + 2 * omt * passT * (cy + arcSign * 56) + passT * passT * cy;
          const tNext = Math.min(1, passT + 0.04);
          const omtN = 1 - tNext;
          const nxP = omtN * omtN * fromX + 2 * omtN * tNext * cx + tNext * tNext * toX;
          const nyP = omtN * omtN * cy + 2 * omtN * tNext * (cy + arcSign * 56) + tNext * tNext * cy;
          const pAng = Math.atan2(nyP - py, nxP - px);

          targetLookX = (px - cx) / 170;
          targetLookY = (py - cy) / 65;

          const heroTrailId = activeSide === 0 ? (profile.trail || "classic") : (demoMode === "mega" ? "rainbow" : "classic");
          const stepIdx = Math.floor(passT * 14);
          const baseBoltCol = demoMode === "mega" ? "#ffe45e" : "#12f29d";
          const boltCol = window.AstroExtras
            ? window.AstroExtras.sampleTrailColor(heroTrailId, stepIdx, baseBoltCol)
            : baseBoltCol;
          if (trail.length >= 28) trail.shift();
          trail.push({
            x: px,
            y: py,
            vx: 0,
            vy: heroTrailId === "solar" ? -0.45 : (heroTrailId === "matrix" ? 0.55 : 0),
            color: boltCol,
            trailId: heroTrailId,
            isGlint: heroTrailId === "frost" && stepIdx % 3 === 0,
            isStar: heroTrailId === "rainbow" && stepIdx % 3 === 0,
            glyphBit: stepIdx % 2,
            life: 14,
            maxLife: 14
          });
          window.AstroSprites.drawPassBombProjectile(ctx, px, py, pAng, {
            color: heroTrailId === "classic" ? baseBoltCol : boltCol,
            trailId: heroTrailId,
            tier: demoMode === "mega" ? 100 : (demoMode === "turbo" ? 60 : 30),
            kind: "normal",
            timeMs: now,
            scale: 0.9
          });
        }

        smoothLookX += (targetLookX - smoothLookX) * 0.14;
        smoothLookY += (targetLookY - smoothLookY) * 0.14;

        for (let ti = trail.length - 1; ti >= 0; ti--) {
          const tr = trail[ti];
          tr.x += (tr.vx || 0);
          tr.y += (tr.vy || 0);
          tr.life--;
          window.AstroSprites.drawTrailParticle(ctx, tr, now);
          if (tr.life <= 0) trail.splice(ti, 1);
        }

        // Nucleo Supernova centrale vivo (sguardo morbido + kick al lancio!)
        window.AstroSprites.drawSupernovaCore(ctx, cx, cy, liveHeat, now, false, {
          mode: demoMode,
          direction: 1,
          speedMult: demoMode === "turbo" ? 1.6 : (demoMode === "freeze" ? 0.65 : 1.0),
          lookX: smoothLookX,
          lookY: smoothLookY,
          kickElapsedMs: now - coreKickAt
        });

        const drawShowcaseSeat = function (side, seatX, avatarId, isPlayerPod) {
          const isHolder = (activeSide === side && !isPassing);
          const panicLevel = (isHolder && liveHeat > 0.52) ? Math.min(1, (liveHeat - 0.52) / 0.32) : 0;
          const isTyping = isHolder && subT > 0.16 && subT < 0.72;
          const breath = Math.sin(now * 0.0042 + side * 1.9);
          const bob = Math.floor(Math.sin(now * 0.005 + side * 1.8) * 2);

          let podOffX = 0;
          let podOffY = 0;
          let avOffY = 0;
          let avScaleX = 1 - breath * 0.025;
          let avScaleY = 1 + breath * 0.035;
          let avTilt = 0;
          let isJumping = false;
          let isAfterburner = false;
          let avTintCol = null;
          let avTintAlpha = 0;

          if (panicLevel > 0.35) {
            podOffX += Math.round(Math.sin(now * 0.08 + side) * (panicLevel > 0.7 ? 1.8 : 1.0));
          }
          if (isTyping) {
            const tapWave = Math.max(0, Math.sin(now * 0.022 + side));
            avScaleY *= (1 + tapWave * 0.045);
            avScaleX *= (1 - tapWave * 0.032);
          }

          // Salto & squash al lancio della bomba
          const throwElapsed = now - throwAt;
          if (throwSide === side && throwElapsed >= 0 && throwElapsed < 450) {
            const jt = throwElapsed / 450;
            const jHeight = demoMode === "mega" ? 14 : 11;
            if (jt < 0.16) {
              const u = jt / 0.16;
              const s = Math.sin(u * Math.PI * 0.5);
              avScaleX *= (1 + 0.18 * s);
              avScaleY *= (1 - 0.18 * s);
              podOffY += Math.round(2 * s);
            } else if (jt < 0.66) {
              const u = (jt - 0.16) / 0.50;
              const arc = Math.sin(u * Math.PI);
              avOffY -= Math.round(arc * jHeight);
              avScaleX *= (1 - 0.12 * arc);
              avScaleY *= (1 + 0.16 * arc);
              avTilt = (side === 0 ? 1 : -1) * Math.sin(u * Math.PI * 2) * 0.14;
              isJumping = arc > 0.25;
            } else {
              const u = (jt - 0.66) / 0.34;
              const damp = Math.sin(u * Math.PI) * (1 - u * 0.5);
              avScaleX *= (1 + 0.12 * damp);
              avScaleY *= (1 - 0.11 * damp);
              podOffY += Math.round(1.5 * damp);
            }
            if (throwElapsed < 280) isAfterburner = true;
            if (jt < 0.45) {
              avTintCol = demoMode === "mega" ? "#ffe45e" : "#12f29d";
              avTintAlpha = (1 - jt / 0.45) * 0.30;
            }
          }

          // Rinculo squash alla ricezione della bomba
          const catchElapsed = now - catchAt;
          if (catchSide === side && catchElapsed >= 0 && catchElapsed < 300) {
            const ct = catchElapsed / 300;
            podOffY += Math.round(Math.sin(ct * Math.PI) * (1 - ct * 0.5) * 3);
            const cSq = Math.sin(ct * Math.PI * 2) * (1 - ct);
            avScaleX *= (1 + cSq * 0.15);
            avScaleY *= (1 - cSq * 0.14);
          }

          const drawPodX = seatX + podOffX;
          const drawPodY = cy + podOffY;

          const frameVis = (isPlayerPod && window.AstroExtras && profile.frame && profile.frame !== "default")
            ? window.AstroExtras.resolvePodFrameVisual(profile.frame, now)
            : null;
          const baseBorder = isPlayerPod ? (frameVis ? frameVis.border : "#22e6ff") : "#df57f7";
          const baseBg = isPlayerPod
            ? (frameVis && frameVis.bgTint ? frameVis.bgTint : "rgba(12, 36, 68, 0.92)")
            : "rgba(24, 18, 56, 0.92)";
          const baseAccent = isPlayerPod
            ? (frameVis ? frameVis.accent : "#67e8f9")
            : "#f5d0fe";
          const flameCol = isHolder
            ? (demoMode === "mega" ? "#ffe45e" : (liveHeat > 0.68 ? "#ff9f1c" : "#ff3370"))
            : (frameVis ? frameVis.thruster : (isPlayerPod ? "#22e6ff" : "#df57f7"));
          const shipScale = 0.78;
          const activeShipBorder = isHolder
            ? (demoMode === "mega" ? "#ffe45e" : (liveHeat > 0.7 && Math.floor(now / 120) % 2 === 0 ? "#ffe45e" : "#ff3370"))
            : baseBorder;
          const activeShipAccent = isHolder ? "#ffe45e" : baseAccent;

          const baseLen = isAfterburner ? 11 : (isHolder ? 6 + Math.round(panicLevel * 3) : 4);
          const lastEmit = side === 0 ? lastThrustEmitL : lastThrustEmitR;
          const emitCooldown = isAfterburner ? 55 : (panicLevel > 0.3 ? 130 : 280);
          if (now - lastEmit > emitCooldown && Math.random() < (isAfterburner ? 0.9 : 0.5)) {
            if (side === 0) lastThrustEmitL = now;
            else lastThrustEmitR = now;
            if (thrustSparks.length >= 24) thrustSparks.shift();
            thrustSparks.push({
              x: drawPodX + (Math.random() < 0.5 ? -8 : 8) * shipScale,
              y: drawPodY + (28 + baseLen * 0.5) * shipScale,
              vx: (Math.random() - 0.5) * 0.45,
              vy: 0.9 + Math.random() * 0.85,
              size: isAfterburner ? 3 : 2,
              color: Math.random() < 0.4 ? "#fef08a" : flameCol,
              life: isAfterburner ? 14 : 11,
              maxLife: isAfterburner ? 14 : 11
            });
          }

          window.AstroSprites.drawPixelSpaceshipPod(ctx, drawPodX, drawPodY, {
            timeMs: now,
            scale: shipScale,
            alive: true,
            frameId: isPlayerPod ? (profile.frame || "classic") : "cyber",
            bgCol: isHolder ? (demoMode === "mega" ? "rgba(58, 36, 10, 0.92)" : "rgba(54, 16, 44, 0.92)") : baseBg,
            borderCol: activeShipBorder,
            accentCol: activeShipAccent,
            flameCol: flameCol,
            isHolder: isHolder,
            isMega: demoMode === "mega",
            isAfterburner: isAfterburner,
            panicLevel: panicLevel,
            seed: side + 1
          });

          // Mirino catch-lock convergente alla ricezione o pulsante attorno all'astronave
          const lockHW = Math.round(57 * shipScale);
          const lockHH = Math.round(35 * shipScale);
          if (catchSide === side && catchElapsed >= 0 && catchElapsed < 260) {
            const ct = catchElapsed / 260;
            const cExp = Math.round(13 - ct * 9);
            drawPixelCornerBrackets(ctx, drawPodX - lockHW - cExp, drawPodY - lockHH - 2 - cExp, lockHW * 2 + cExp * 2, lockHH * 2 + cExp * 2, 8, 3, "#ffffff");
          } else if (isHolder) {
            const exp = Math.floor(Math.sin(now * 0.014) * 2) + 3;
            drawPixelCornerBrackets(ctx, drawPodX - lockHW - exp, drawPodY - lockHH - 2 - exp, lockHW * 2 + exp * 2, lockHH * 2 + exp * 2, 8, 3, demoMode === "mega" ? "#ffe45e" : "#ff3370");
          }

          window.AstroSprites.drawAvatar(ctx, avatarId, drawPodX, drawPodY - 4 + bob + avOffY, 36, {
            anchorBottom: true,
            animTimeMs: now,
            seed: side === 0 ? 11 : 29,
            panicLevel: panicLevel,
            scaleX: avScaleX,
            scaleY: avScaleY,
            tiltRad: avTilt,
            isJumping: isJumping,
            isTyping: isTyping,
            tintColor: avTintCol,
            tintAlpha: avTintAlpha,
            crown: !isPlayerPod && avatarId !== "re_quasar",
            highlightColor: isHolder ? (demoMode === "mega" ? "#ffe45e" : (isPlayerPod ? "#22e6ff" : "#df57f7")) : null,
            auraAlpha: 0.22
          });

          window.AstroSprites.drawPixelSpaceshipCanopyRim(ctx, drawPodX, drawPodY, {
            scale: shipScale,
            alive: true,
            borderCol: activeShipBorder,
            accentCol: activeShipAccent
          });

          // 2 cuori pixel animati sul bordo inferiore dello scafo
          const hPulse = isHolder && panicLevel > 0.35 ? (1 + Math.sin(now * 0.018 + side) * 0.14) : 1;
          for (let hi = 0; hi < 2; hi++) {
            window.AstroSprites.drawPixelHeart(
              ctx,
              drawPodX - 15 + hi * 17,
              drawPodY + 13,
              2,
              true,
              { pulseScale: hi === 0 ? hPulse : 1, critical: isHolder && liveHeat > 0.7 }
            );
          }

          // Scudo quantico lucente accanto alla cabina Rivale
          if (!isPlayerPod && window.AstroSprites.drawPixelShieldBadge) {
            window.AstroSprites.drawPixelShieldBadge(ctx, drawPodX + 27, drawPodY - 17, 2, now);
          }
        };

        // Pod Sinistro (Il tuo Avatar attivo) & Pod Destro (Rivale Spaziale)
        drawShowcaseSeat(0, leftX, profile.avatar, true);
        const rivalId = profile.avatar === "re_quasar" ? "alieno_zorg" : "re_quasar";
        drawShowcaseSeat(1, rightX, rivalId, false);

        // Aggiornamento scintille propulsori e burst lancio/ricezione
        for (let si = thrustSparks.length - 1; si >= 0; si--) {
          const sp = thrustSparks[si];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life--;
          ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
          ctx.fillStyle = sp.color;
          ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
          if (sp.life <= 0) thrustSparks.splice(si, 1);
        }
        for (let bi = burstSparks.length - 1; bi >= 0; bi--) {
          const bp = burstSparks[bi];
          bp.x += bp.vx;
          bp.y += bp.vy;
          bp.vx *= 0.94;
          bp.vy += 0.08;
          bp.life--;
          ctx.globalAlpha = Math.max(0, bp.life / bp.maxLife);
          ctx.fillStyle = bp.color;
          ctx.fillRect(Math.round(bp.x), Math.round(bp.y), bp.size, bp.size);
          if (bp.life <= 0) burstSparks.splice(bi, 1);
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(renderHero);
    }

    requestAnimationFrame(renderHero);
  }

  function boot() {
    if (window.AstroVoxel3D) {
      window.AstroVoxel3D.init();
    }
    if (window.AstroSprites && window.AstroSprites.initStarfield) {
      window.AstroSprites.initStarfield();
    }
    refreshProfileUI();
    bindEvents();
    startHomeHeroLoop();
    startResultsCelebrationLoop();
    startArenaRenderLoop();
    initAutoUpdater();

    window.AstroNet.init(function (state) {
      const dot = $("net-status-dot");
      dot.className = "net-dot" + (state === "online" ? " online" : (state === "local" ? " local" : ""));
      $("net-status-text").textContent =
        state === "online" ? "Online" : (state === "local" ? "Locale" : "Connessione...");
    });
    initDirectoryRadar();

    try {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get("room");
      if (urlCode && urlCode.trim().length === 4) {
        $("input-room-code").value = urlCode.trim().toUpperCase();
        setTimeout(function () {
          joinRoomByCode(urlCode);
        }, 700);
      }
    } catch (e) {}
  }

  function hostForcePower(query) {
    if (!window.AstroExtras || !Array.isArray(window.AstroExtras.POWERS)) return false;
    const list = window.AstroExtras.POWERS;
    if (typeof query === "string" && (query.trim().toLowerCase() === "list" || query.trim() === "?")) {
      const rows = list.map(function (pw) {
        return { id: pw.id, name: pw.fullName, turnOnly: !!pw.turnOnly, offTurnOnly: !!pw.offTurnOnly };
      });
      if (console.table) console.table(rows);
      else console.log(rows);
      showToast("Poteri: " + rows.map(function (r) { return r.id; }).join(", "));
      return rows.map(function (r) { return r.id; });
    }
    if (!room || !room.isHost || room.state !== "PLAYING" || !room.match) {
      console.warn("[ASTROLION] Avvia prima una partita da Host per assegnare un potere.");
      return false;
    }
    const m = room.match;
    const me = m.players.find(function (p) { return p.id === window.AstroNet.peerId; });
    if (!me || !me.alive) return false;
    let chosen = null;
    if (query) {
      const q = String(query).trim().toLowerCase();
      chosen = list.find(function (pw) { return pw.id === q || pw.name.toLowerCase() === q; })
        || list.find(function (pw) { return pw.id.indexOf(q) !== -1 || pw.fullName.toLowerCase().indexOf(q) !== -1; });
    } else {
      chosen = list[Math.floor(Math.random() * list.length)];
    }
    if (!chosen) {
      showToast("Potere sconosciuto! Usa /power list");
      return false;
    }
    m.powersEnabled = true;
    me.powerId = chosen.id;
    me.powerUsed = false;
    const map = Object.create(null);
    map[me.id] = chosen.id;
    broadcastRoomPacket({ type: "POWERS_SYNC", powersEnabled: true, roundPowers: map });
    updatePowerButtonUI(true);
    showToast(chosen.emoji + " Potere assegnato: " + chosen.fullName);
    return chosen.id;
  }

  // Comandi segreti da console browser (F12 -> Console, solo Host in partita)
  window.forceMega = hostForceMegaQuestion;
  window.mega = hostForceMegaQuestion;
  window.forceMod = hostForceModifier;
  window.mod = hostForceModifier;
  window.forcePower = hostForcePower;
  window.power = hostForcePower;
  window.questionStats = getQuestionDeckStats;
  window.resetQuestions = resetQuestionHistory;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
