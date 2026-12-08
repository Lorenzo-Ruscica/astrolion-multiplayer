/* ==========================================================================
   ASTROLION — Controller Gameplay Multiplayer (Testi Essenziali & Leggibili)
   ========================================================================== */
(function () {
  "use strict";

  const PROFILE_KEY = "astrolion_profile_it_v2";

  const FUSE_PRESETS = {
    fast: { minMs: 8000, maxMs: 18000 },
    classic: { minMs: 10000, maxMs: 30000 },
    long: { minMs: 15000, maxMs: 38000 },
    escalating: { minMs: 14000, maxMs: 25000 }
  };

  function computeEscalationSpeed(fuseType, sequenceNum, passesInSeq) {
    if (fuseType !== "escalating") return 1.0;
    const raw = 1.0 + Math.max(0, sequenceNum - 1) * 0.25 + Math.max(0, passesInSeq) * 0.14;
    return Math.min(3.4, Number(raw.toFixed(2)));
  }

  function loadProfile() {
    const fallback = {
      nickname: "Pilota" + Math.floor(10 + Math.random() * 89),
      avatar: "astro_krill",
      unlockedAvatars: ["astro_krill", "cosmonauta", "alieno_zorg"],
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
      settings: { sfx: true, music: true, crt: false, shake: true }
    };
    try {
      const raw = localStorage.getItem(PROFILE_KEY) || localStorage.getItem("astrolion_profile_it_v1");
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, fallback, parsed, {
        settings: Object.assign({}, fallback.settings, parsed.settings || {})
      });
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
  let lastBeepAt = 0;

  const arenaFx = {
    particles: [],
    floatingEmotes: [],
    passBolt: null,
    explodingUntil: 0,
    lastResultSummary: null
  };

  function $(id) {
    return document.getElementById(id);
  }

  function showToast(msg) {
    const el = $("global-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      el.classList.add("hidden");
    }, 2400);
  }

  function switchScreen(screenId) {
    const screens = document.querySelectorAll(".screen");
    for (let i = 0; i < screens.length; i++) {
      screens[i].classList.toggle("active", screens[i].id === screenId);
    }
  }

  // ==================== PROFILO & TOPBAR ====================
  function refreshProfileUI() {
    $("top-shards").textContent = profile.shards;
    $("top-elo").textContent = profile.elo;
    $("input-nickname").value = profile.nickname;
    $("home-rank-badge").textContent = getRankTitle(profile.elo);
    $("home-stats-mini").textContent =
      profile.wins + (profile.wins === 1 ? " vittoria" : " vittorie") +
      (profile.winStreak > 0 ? " · Serie " + profile.winStreak + "🔥" : "");

    window.AstroSprites.renderAvatarToCanvas($("home-avatar-canvas"), profile.avatar);
    window.AstroSprites.renderAvatarToCanvas($("brand-icon-canvas"), "re_quasar");

    document.body.classList.toggle("crt-on", !!profile.settings.crt);
    $("opt-sfx").checked = !!profile.settings.sfx;
    $("opt-music").checked = !!profile.settings.music;
    $("opt-crt").checked = !!profile.settings.crt;
    $("opt-shake").checked = !!profile.settings.shake;
    $("audio-btn-label").textContent = profile.settings.sfx || profile.settings.music ? "🔊" : "🔇";

    window.AstroAudio.setSfx(profile.settings.sfx);
    window.AstroAudio.setMusic(profile.settings.music);
    updateSegmentedControl("home-qdiff", String(profile.preferredDiff || "all"), true);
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
      listEl.innerHTML = '<div class="empty-rooms">Nessuna stanza pubblica aperta</div>';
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
          '<small>' + modeTag + ' · ' + r.count + '/' + r.max + ' giocatori</small>' +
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

  function makeLocalPlayerObj() {
    syncNicknameFromInput();
    return {
      id: window.AstroNet.peerId,
      name: profile.nickname,
      avatar: profile.avatar,
      elo: profile.elo,
      isBot: false,
      isHost: false
    };
  }

  function teardownCurrentRoom() {
    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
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
  }

  function createHostedRoom(mode, presetOverrides) {
    teardownCurrentRoom();
    const code = window.AstroNet.generateRoomCode();
    const me = makeLocalPlayerObj();
    me.isHost = true;

    const defaults = {
      visibility: mode === "custom" ? "private" : "public",
      maxPlayers: mode === "ranked" ? 2 : ((mode === "quick" || mode === "accel") ? 6 : 8),
      lives: 2,
      fuse: mode === "accel" ? "escalating" : "classic",
      minBuffer: 8, // Regola degli 8 secondi sempre attiva automaticamente
      qDiff: profile.preferredDiff || "all",
      pack: "all",
      botSkill: mode === "ranked" ? (profile.elo >= 1200 ? "hard" : "normal") : "normal",
      liveTyping: true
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
      usedCategoryIds: []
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

    if (mode === "quick" || mode === "accel" || mode === "ranked") {
      startMatchmakingCountdown();
    }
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
      room.players.push(window.AstroBots.createBotPlayer(existingNames, skill));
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
        liveTyping: true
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
      } else if (pkt.type === "SUBMIT_ANSWER" && room.state === "PLAYING") {
        hostProcessAnswerSubmission(senderId, pkt.answer);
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
      enterArenaScreen();
    } else if (pkt.type === "MATCH_TICK" && room.match) {
      room.match.heat = pkt.heat;
      room.match.holderId = pkt.holderId;
      if (pkt.speedMult) room.match.speedMult = pkt.speedMult;
    } else if (pkt.type === "TYPING_SYNC" && room.match) {
      room.match.liveTypingText = pkt.text || "";
      updateHolderStripUI();
    } else if (pkt.type === "ANSWER_REJECTED" && pkt.targetId === window.AstroNet.peerId) {
      showLocalAnswerRejected(pkt.message, pkt.reason);
    } else if (pkt.type === "ANSWER_ACCEPTED" && room.match) {
      applyAcceptedAnswerEvent(pkt);
    } else if (pkt.type === "SUPERNOVA_POP" && room.match) {
      applySupernovaPopEvent(pkt);
    } else if (pkt.type === "NEW_SEQUENCE" && room.match) {
      applyNewSequenceEvent(pkt);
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
      players: room.players
    });
  }

  // ==================== LOBBY UI ====================
  function enterLobbyScreen() {
    $("lobby-chat-feed").innerHTML = "";
    if (!room.isHost || room.mode === "custom") {
      $("matchmaking-banner").classList.add("hidden");
    }
    switchScreen("screen-lobby");
    renderLobbyUI();
  }

  function renderLobbyUI() {
    if (!room) return;

    const modeLabels = {
      quick: "Partita Rapida",
      accel: "⚡ Accelerazione",
      ranked: "Classificata 1v1",
      custom: room.settings.visibility === "public" ? "Stanza Pubblica" : "Stanza Privata"
    };
    $("lobby-mode-title").textContent = modeLabels[room.mode] || "Stanza";
    $("lobby-code-display").textContent = room.code;
    $("lobby-player-count").textContent = room.players.length + "/" + room.settings.maxPlayers;

    const grid = $("lobby-slots-grid");
    grid.innerHTML = "";
    const totalSlots = room.settings.maxPlayers;

    for (let i = 0; i < totalSlots; i++) {
      const p = room.players[i];
      const card = document.createElement("div");
      if (p) {
        card.className = "lobby-slot-card" + (p.id === window.AstroNet.peerId ? " is-me" : "");
        const avCanvas = document.createElement("canvas");
        avCanvas.width = 40;
        avCanvas.height = 40;
        window.AstroSprites.renderAvatarToCanvas(avCanvas, p.avatar);
        card.appendChild(avCanvas);

        const info = document.createElement("div");
        info.className = "slot-info";
        const tag = p.isHost ? "Host" : (p.isBot ? "Bot" : "Giocatore");
        info.innerHTML =
          '<span class="slot-name">' + escapeHtml(p.name) + '</span>' +
          '<span class="slot-sub">' + tag + ' · ' + (p.elo || 1000) + ' Elo</span>';
        card.appendChild(info);
      } else {
        card.className = "lobby-slot-card empty-slot";
        card.innerHTML = '<div class="slot-info"><span class="slot-name">Libero</span></div>';
      }
      grid.appendChild(card);
    }

    const isHost = room.isHost;
    $("host-bot-controls").classList.toggle("hidden", !isHost || room.mode === "ranked");
    $("btn-start-match").classList.toggle("hidden", !isHost);
    $("client-wait-msg").classList.toggle("hidden", isHost);
    $("btn-start-match").disabled = room.players.length < 2;

    updateSegmentedControl("set-visibility", String(room.settings.visibility), isHost && room.mode === "custom");
    updateSegmentedControl("set-maxplayers", String(room.settings.maxPlayers), isHost && room.mode !== "ranked");
    updateSegmentedControl("set-lives", String(room.settings.lives), isHost && room.mode !== "ranked");
    updateSegmentedControl("set-fuse", String(room.settings.fuse), isHost && room.mode !== "ranked" && room.mode !== "accel");
    updateSegmentedControl("set-qdiff", String(room.settings.qDiff || "all"), isHost);
    updateSegmentedControl("set-botskill", String(room.settings.botSkill), isHost);

    $("set-pack").value = room.settings.pack;
    $("set-pack").disabled = !isHost || room.mode === "ranked";
    $("chk-live-typing").checked = !!room.settings.liveTyping;
    $("chk-live-typing").disabled = !isHost;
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
    line.innerHTML = '<strong style="color:' + color + '">' + escapeHtml(author) + ':</strong> ' + escapeHtml(text);
    feed.appendChild(line);
    feed.scrollTop = feed.scrollHeight;
  }

  // ==================== GAMEPLAY HOST ====================
  function pickNextCategory() {
    const pool = window.AstroDB.getCategoriesForPack(room.settings.pack, room.settings.qDiff);
    const unused = pool.filter(function (c) {
      return room.usedCategoryIds.indexOf(c.id) === -1;
    });
    const list = unused.length > 0 ? unused : pool;
    const chosen = list[Math.floor(Math.random() * list.length)];
    room.usedCategoryIds.push(chosen.id);
    if (room.usedCategoryIds.length > Math.max(1, pool.length - 2)) {
      room.usedCategoryIds = [chosen.id];
    }
    return chosen;
  }

  function rollHiddenFuseMs(sequenceNum) {
    const preset = FUSE_PRESETS[room.settings.fuse] || FUSE_PRESETS.classic;
    let raw = preset.minMs + Math.random() * (preset.maxMs - preset.minMs);
    if (room.settings.fuse === "escalating" && sequenceNum > 1) {
      const shrink = Math.max(0.58, 1 - (sequenceNum - 1) * 0.08);
      raw *= shrink;
    }
    return Math.round(raw);
  }

  function hostStartMatch() {
    if (!room || !room.isHost) return;
    if (room.players.length < 2) {
      showToast("Servono almeno 2 giocatori.");
      return;
    }
    if (matchmakingTimer) { clearInterval(matchmakingTimer); matchmakingTimer = null; }

    room.state = "PLAYING";
    announceRoomOnDirectory(false);

    const cat = pickNextCategory();
    const startIdx = Math.floor(Math.random() * room.players.length);
    const fuseMs = rollHiddenFuseMs(1);
    const initSpeed = computeEscalationSpeed(room.settings.fuse, 1, 0);

    const matchPlayers = room.players.map(function (p) {
      return {
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        elo: p.elo || 1000,
        isBot: !!p.isBot,
        skill: p.skill || room.settings.botSkill,
        hearts: Number(room.settings.lives) || 2,
        maxHearts: Number(room.settings.lives) || 2,
        alive: true,
        answersCount: 0,
        points: 0,
        shardsEarned: 0,
        eliminatedOrder: 0
      };
    });

    room.match = {
      sequenceNum: 1,
      phase: "TURN",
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
      eliminationCounter: 0,
      passesInSeq: 0,
      speedMult: initSpeed,
      isEscalating: room.settings.fuse === "escalating",
      _fuseTotalMs: fuseMs,
      _fuseRemainingMs: fuseMs,
      heat: 0.08
    };

    broadcastRoomPacket({ type: "MATCH_START", match: buildPublicMatchSnapshot() });
    enterArenaScreen();
    startHostGameLoop();
    scheduleBotIfNeeded();
  }

  function buildPublicMatchSnapshot() {
    const m = room.match;
    return {
      sequenceNum: m.sequenceNum,
      phase: m.phase,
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
      isEscalating: !!m.isEscalating,
      heat: m.heat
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

      if (m.phase !== "TURN") return;

      const spd = m.speedMult || 1.0;
      m._fuseRemainingMs -= dt * spd;
      const rawRatio = 1 - Math.max(0, m._fuseRemainingMs) / Math.max(6000, m._fuseTotalMs);
      m.heat = Math.max(0.08, Math.min(0.98, rawRatio));

      netSyncAccum += dt;
      if (netSyncAccum >= 220) {
        netSyncAccum = 0;
        broadcastRoomPacket({
          type: "MATCH_TICK",
          heat: m.heat,
          holderId: m.holderId,
          speedMult: spd
        });
      }

      if (m._fuseRemainingMs <= 0) {
        hostTriggerSupernovaExplosion();
      }
    }, 80);
  }

  function getNextAliveIndex(fromIdx) {
    const players = room.match.players;
    const n = players.length;
    for (let step = 1; step <= n; step++) {
      const idx = (fromIdx + step) % n;
      if (players[idx].alive) return idx;
    }
    return fromIdx;
  }

  function hostProcessAnswerSubmission(playerId, rawText) {
    if (!room || !room.isHost || !room.match) return;
    const m = room.match;
    if (m.phase !== "TURN" || m.holderId !== playerId) return;

    const player = m.players[m.holderIndex];
    if (!player || !player.alive) return;

    const result = window.AstroValidator.validateAnswer(m.categoryId, rawText, m.usedCanonicalMap);

    if (!result.ok) {
      if (playerId === window.AstroNet.peerId) {
        showLocalAnswerRejected(result.message, result.reason);
      } else if (!player.isBot) {
        broadcastRoomPacket({
          type: "ANSWER_REJECTED",
          targetId: playerId,
          reason: result.reason,
          message: result.message
        });
      }
      return;
    }

    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }

    m.usedCanonicalMap[result.canonicalKey] = player.name;
    m.usedWordsList.unshift(result.canonical);

    player.answersCount++;
    player.points += result.points;
    player.shardsEarned += result.shards;

    if (!m.rarestInMatch || result.points > m.rarestInMatch.points) {
      m.rarestInMatch = {
        word: result.canonical,
        playerName: player.name,
        points: result.points,
        tierLabel: result.tierLabel,
        cssClass: result.cssClass,
        prompt: m.prompt
      };
    }

    m.passesInSeq = (m.passesInSeq || 0) + 1;
    m.speedMult = computeEscalationSpeed(room.settings.fuse, m.sequenceNum, m.passesInSeq);

    // Regola degli 8 secondi (in modalità crescente si riduce insieme all'accelerazione)
    const minBufferMs = (Number(room.settings.minBuffer) || 8) * 1000;
    if (m._fuseRemainingMs < minBufferMs) {
      m._fuseRemainingMs = minBufferMs;
    }

    const prevIndex = m.holderIndex;
    const nextIndex = getNextAliveIndex(prevIndex);
    m.holderIndex = nextIndex;
    m.holderId = m.players[nextIndex].id;
    m.liveTypingText = "";

    const eventPayload = {
      type: "ANSWER_ACCEPTED",
      playerId: player.id,
      playerName: player.name,
      canonical: result.canonical,
      canonicalKey: result.canonicalKey,
      tier: result.tier,
      tierKey: result.tierKey,
      tierLabel: result.tierLabel,
      points: result.points,
      shards: result.shards,
      cssClass: result.cssClass,
      autocorrected: result.autocorrected,
      fromIndex: prevIndex,
      nextHolderIndex: nextIndex,
      nextHolderId: m.holderId,
      speedMult: m.speedMult,
      playerStats: {
        answersCount: player.answersCount,
        points: player.points
      },
      rarestInMatch: m.rarestInMatch
    };

    applyAcceptedAnswerEvent(eventPayload);
    broadcastRoomPacket(eventPayload);
    scheduleBotIfNeeded();
  }

  function hostTriggerSupernovaExplosion() {
    if (!room || !room.isHost || !room.match) return;
    const m = room.match;
    if (m.phase !== "TURN") return;

    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }

    m.phase = "EXPLOSION";
    const victim = m.players[m.holderIndex];
    victim.hearts = Math.max(0, victim.hearts - 1);
    let eliminated = false;
    if (victim.hearts <= 0) {
      victim.alive = false;
      m.eliminationCounter++;
      victim.eliminatedOrder = m.eliminationCounter;
      eliminated = true;
    }

    const popPayload = {
      type: "SUPERNOVA_POP",
      victimId: victim.id,
      victimName: victim.name,
      victimIndex: m.holderIndex,
      remainingHearts: victim.hearts,
      eliminated: eliminated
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
    setTimeout(function () {
      if (!room || !room.isHost || room.state !== "PLAYING") return;
      if (survivors.length <= 1) {
        hostFinishMatch(survivors[0] || victim);
      } else {
        hostStartNextSequence();
      }
    }, 2200);
  }

  function hostStartNextSequence() {
    const m = room.match;
    const cat = pickNextCategory();
    const nextIdx = m.players[m.holderIndex].alive ? m.holderIndex : getNextAliveIndex(m.holderIndex);
    const nextSeqNum = m.sequenceNum + 1;
    const newFuse = rollHiddenFuseMs(nextSeqNum);

    m.sequenceNum = nextSeqNum;
    m.passesInSeq = 0;
    m.speedMult = computeEscalationSpeed(room.settings.fuse, m.sequenceNum, 0);
    m.phase = "TURN";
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

    const seqPayload = {
      type: "NEW_SEQUENCE",
      sequenceNum: m.sequenceNum,
      categoryId: m.categoryId,
      prompt: m.prompt,
      holderIndex: m.holderIndex,
      holderId: m.holderId,
      speedMult: m.speedMult
    };

    applyNewSequenceEvent(seqPayload);
    broadcastRoomPacket(seqPayload);
    scheduleBotIfNeeded();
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
    } else if (m.holderId === peerId) {
      hostStartNextSequence();
    }
  }

  function hostFinishMatch(winner) {
    if (!room || !room.isHost || !room.match) return;
    const m = room.match;
    m.phase = "ENDED";
    room.state = "RESULTS";

    const standings = m.players.slice().sort(function (a, b) {
      if (a.alive !== b.alive) return a.alive ? -1 : 1;
      if (a.eliminatedOrder !== b.eliminatedOrder) return b.eliminatedOrder - a.eliminatedOrder;
      return b.points - a.points;
    });

    const overPayload = {
      type: "MATCH_OVER",
      winner: winner,
      standings: standings,
      totalPlayers: m.players.length,
      sequencesPlayed: m.sequenceNum,
      rarestInMatch: m.rarestInMatch,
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

    cancelActiveBotFn = window.AstroBots.scheduleBotTurn({
      categoryId: m.categoryId,
      usedCanonicalMap: m.usedCanonicalMap,
      skill: holder.skill || room.settings.botSkill,
      speedMult: m.speedMult || 1.0,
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
  function enterArenaScreen() {
    arenaFx.particles = [];
    arenaFx.passBolt = null;
    arenaFx.explodingUntil = 0;

    $("used-answers-list").innerHTML = "";
    $("arena-answer-feed").innerHTML = "";
    $("input-answer").value = "";
    $("answer-feedback").textContent = "";
    $("arena-event-banner").classList.add("hidden");

    switchScreen("screen-arena");
    refreshArenaHUD();
    focusInputIfMyTurn();
  }

  function refreshArenaHUD() {
    if (!room || !room.match) return;
    const m = room.match;

    const aliveCount = m.players.filter(function (p) { return p.alive; }).length;
    $("arena-alive-counter").textContent = aliveCount + " / " + m.players.length;
    $("arena-prompt-text").textContent = m.prompt;
    $("used-sub-count").textContent = String(m.usedWordsList.length);

    const me = m.players.find(function (p) { return p.id === window.AstroNet.peerId; });
    const isMyTurn = m.phase === "TURN" && m.holderId === window.AstroNet.peerId;
    const consoleEl = $("arena-console");
    consoleEl.classList.toggle("my-turn", isMyTurn);

    if (!me || !me.alive) {
      $("input-answer").placeholder = "Sei stato eliminato (spettatore)";
      $("input-answer").disabled = true;
      $("btn-submit-answer").disabled = true;
    } else if (isMyTurn) {
      $("input-answer").placeholder = "Tocca a te! Scrivi la risposta e premi Invio...";
      $("input-answer").disabled = false;
      $("btn-submit-answer").disabled = false;
    } else {
      $("input-answer").placeholder = "Scrivi una risposta...";
      $("input-answer").disabled = false;
      $("btn-submit-answer").disabled = true;
    }

    updateHolderStripUI();
  }

  function updateHolderStripUI() {
    if (!room || !room.match) return;
    const m = room.match;
    const holder = m.players.find(function (p) { return p.id === m.holderId; });
    const isMyTurn = m.phase === "TURN" && m.holderId === window.AstroNet.peerId;
    $("holder-name-label").textContent = isMyTurn
      ? "È IL TUO TURNO!"
      : (holder ? "Turno di " + holder.name : "");
    $("holder-typing-preview").textContent = (!isMyTurn && m.liveTypingText)
      ? "« " + m.liveTypingText + "▌ »"
      : "";
  }

  function focusInputIfMyTurn() {
    if (!room || !room.match) return;
    const me = room.match.players.find(function (p) { return p.id === window.AstroNet.peerId; });
    if (me && me.alive) {
      setTimeout(function () {
        $("input-answer").focus();
      }, 40);
    }
  }

  function showArenaFloatingBanner(htmlText, borderColor, durationMs) {
    const b = $("arena-event-banner");
    b.innerHTML = htmlText;
    b.style.borderColor = borderColor || "#fde047";
    b.style.color = borderColor || "#fde047";
    b.classList.remove("hidden");
    clearTimeout(showArenaFloatingBanner._t);
    showArenaFloatingBanner._t = setTimeout(function () {
      b.classList.add("hidden");
    }, durationMs || 2000);
  }

  function showLocalAnswerRejected(message, reason) {
    const fb = $("answer-feedback");
    fb.textContent = message;
    fb.className = "answer-feedback err";
    if (reason === "duplicate") {
      window.AstroAudio.playDuplicate();
    } else {
      window.AstroAudio.playReject();
    }
    $("input-answer").select();
  }

  function applyAcceptedAnswerEvent(ev) {
    const m = room.match;
    if (!m) return;

    m.usedCanonicalMap[ev.canonicalKey] = ev.playerName;
    if (m.usedWordsList.indexOf(ev.canonical) === -1) {
      m.usedWordsList.unshift(ev.canonical);
    }
    m.holderIndex = ev.nextHolderIndex;
    m.holderId = ev.nextHolderId;
    if (ev.speedMult) m.speedMult = ev.speedMult;
    m.liveTypingText = "";
    m.rarestInMatch = ev.rarestInMatch;

    const p = m.players.find(function (pl) { return pl.id === ev.playerId; });
    if (p && ev.playerStats) {
      p.answersCount = ev.playerStats.answersCount;
      p.points = ev.playerStats.points;
    }

    const chip = document.createElement("span");
    chip.className = "used-chip";
    chip.textContent = ev.canonical;
    $("used-answers-list").prepend(chip);

    const entryEl = document.createElement("div");
    entryEl.className = "feed-entry";
    entryEl.innerHTML =
      '<div class="feed-entry-top">' +
        '<span class="feed-word">' + escapeHtml(ev.canonical) + '</span>' +
        '<span class="tier-pill ' + ev.cssClass + '">' + ev.tierLabel + ' +' + ev.points + '</span>' +
      '</div>' +
      '<small style="color:#a9b8e0">' + escapeHtml(ev.playerName) + '</small>';
    $("arena-answer-feed").prepend(entryEl);

    arenaFx.passBolt = {
      fromIdx: ev.fromIndex,
      toIdx: ev.nextHolderIndex,
      progress: 0
    };

    window.AstroAudio.playRarity(ev.tierKey);

    if (ev.tier === 100) {
      showArenaFloatingBanner(
        "✦ UNO SU UN QUASAR! «" + escapeHtml(ev.canonical) + "» (" + escapeHtml(ev.playerName) + ")",
        "#df57f7",
        2600
      );
    }

    if (ev.playerId === window.AstroNet.peerId) {
      $("input-answer").value = "";
      const fb = $("answer-feedback");
      fb.textContent = "✓ " + ev.canonical + " (" + ev.tierLabel + " +" + ev.points + ")";
      fb.className = "answer-feedback ok";
    } else if (ev.nextHolderId === window.AstroNet.peerId) {
      window.AstroAudio.playTurnAlert();
      const draft = $("input-answer").value.trim();
      if (draft) {
        const check = window.AstroValidator.validateAnswer(m.categoryId, draft, m.usedCanonicalMap);
        if (!check.ok && check.reason === "duplicate") {
          const fb = $("answer-feedback");
          fb.textContent = "⚠ Parola appena usata, cambiala!";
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

    const victim = m.players.find(function (p) { return p.id === ev.victimId; });
    if (victim) {
      victim.hearts = ev.remainingHearts;
      if (ev.eliminated) victim.alive = false;
    }

    arenaFx.explodingUntil = Date.now() + 1900;
    spawnSupernovaParticles();
    window.AstroAudio.playExplosion();

    if (profile.settings.shake) {
      const stage = $("orbital-stage-wrap");
      stage.classList.remove("screen-shake");
      void stage.offsetWidth;
      stage.classList.add("screen-shake");
    }

    if (ev.eliminated) {
      if (ev.victimId === window.AstroNet.peerId) {
        window.AstroAudio.playEliminated();
      }
      showArenaFloatingBanner("💥 " + escapeHtml(ev.victimName) + " eliminato!", "#ff3370", 2000);
    } else {
      showArenaFloatingBanner(
        "💥 Esplosa su " + escapeHtml(ev.victimName) + " (-1 ♥)",
        "#ffc425",
        1900
      );
    }

    refreshArenaHUD();
  }

  function applyNewSequenceEvent(ev) {
    const m = room.match;
    if (!m) return;
    m.sequenceNum = ev.sequenceNum;
    m.phase = "TURN";
    m.categoryId = ev.categoryId;
    m.prompt = ev.prompt;
    m.holderIndex = ev.holderIndex;
    m.holderId = ev.holderId;
    if (ev.speedMult) m.speedMult = ev.speedMult;
    m.liveTypingText = "";
    m.usedCanonicalMap = Object.create(null);
    m.usedWordsList = [];
    m.heat = 0.08;

    $("used-answers-list").innerHTML = "";
    $("input-answer").value = "";
    $("answer-feedback").textContent = "";

    if (ev.holderId === window.AstroNet.peerId) {
      window.AstroAudio.playTurnAlert();
    }

    refreshArenaHUD();
    focusInputIfMyTurn();
  }

  // ==================== RISULTATI & PODIO ====================
  function applyMatchOverEvent(ev) {
    if (cancelActiveBotFn) { cancelActiveBotFn(); cancelActiveBotFn = null; }
    if (room) room.state = "RESULTS";

    window.AstroAudio.playVictory();

    const myStandingIdx = ev.standings.findIndex(function (p) { return p.id === window.AstroNet.peerId; });
    const meInMatch = myStandingIdx !== -1 ? ev.standings[myStandingIdx] : null;
    const iWon = ev.winner && ev.winner.id === window.AstroNet.peerId;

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
        earnedShards += 35;
      } else {
        profile.winStreak = 0;
      }

      if (ev.standings.length >= 2) {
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

    $("results-winner-title").textContent = iWon
      ? "🏆 Hai vinto!"
      : "👑 Vince " + (ev.winner ? ev.winner.name : "il campione");
    $("results-subtitle").textContent = ev.totalPlayers + " giocatori · " + ev.sequencesPlayed + " round";

    window.AstroSprites.renderAvatarToCanvas(
      $("winner-avatar-canvas"),
      ev.winner ? ev.winner.avatar : "astro_krill",
      { crown: true }
    );
    $("winner-name-display").textContent = ev.winner ? ev.winner.name : "—";
    $("winner-stats-line").textContent = ev.winner
      ? ev.winner.answersCount + " risposte · " + (ev.winner.points || 0) + " punti"
      : "";

    const eloSign = eloDelta >= 0 ? "+" + eloDelta : String(eloDelta);
    $("results-rewards-row").innerHTML =
      '<span class="reward-chip">+' + earnedShards + ' ✦</span>' +
      '<span class="reward-chip">Elo ' + eloSign + ' (' + profile.elo + ')</span>';

    if (ev.rarestInMatch) {
      $("rarest-highlight-body").innerHTML =
        '<strong>«' + escapeHtml(ev.rarestInMatch.word) + '»</strong> di ' +
        escapeHtml(ev.rarestInMatch.playerName) + ' ' +
        '<span class="tier-pill ' + ev.rarestInMatch.cssClass + '">' +
        ev.rarestInMatch.tierLabel + ' +' + ev.rarestInMatch.points + '</span>';
    } else {
      $("rarest-highlight-body").textContent = "—";
    }

    const table = $("results-standings");
    table.innerHTML = "";
    ev.standings.forEach(function (p, i) {
      const row = document.createElement("div");
      row.className = "standing-row";
      const medal = i === 0 ? "🥇" : (i === 1 ? "🥈" : (i === 2 ? "🥉" : "#" + (i + 1)));
      row.innerHTML =
        '<span class="standing-pos">' + medal + '</span>' +
        '<span><strong>' + escapeHtml(p.name) + '</strong>' + (p.isBot ? " (Bot)" : "") + '</span>' +
        '<span style="color:#22e6ff">' + p.answersCount + ' risp.</span>' +
        '<span style="color:#ffe45e">' + (p.points || 0) + ' pt</span>';
      table.appendChild(row);
    });

    const rankPos = myStandingIdx !== -1 ? myStandingIdx + 1 : 1;
    const heartsIcons = meInMatch && meInMatch.hearts > 0 ? "❤️".repeat(meInMatch.hearts) : "💥";
    arenaFx.lastResultSummary =
      "🪐 ASTROLION 🇮🇹\n" +
      "Posizione: #" + rankPos + "/" + ev.totalPlayers + " " + heartsIcons + "\n" +
      "Risposte: " + (meInMatch ? meInMatch.answersCount : 0) +
      " · Punti: " + (meInMatch ? meInMatch.points || 0 : 0) + "\n" +
      "Elo: " + profile.elo + " (" + eloSign + ")";

    $("share-toast").classList.add("hidden");
    switchScreen("screen-results");
  }

  // ==================== RENDERING CANVAS ARENA ====================
  function spawnSupernovaParticles() {
    arenaFx.particles = [];
    const cols = ["#ff3370", "#ffc425", "#ffffff", "#22e6ff", "#df57f7"];
    for (let i = 0; i < 64; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 6.2;
      arenaFx.particles.push({
        x: 380,
        y: 230,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.random() < 0.5 ? 4 : 6,
        color: cols[i % cols.length],
        life: 32 + Math.floor(Math.random() * 24)
      });
    }
  }

  function triggerFloatingEmote(playerId, emote) {
    window.AstroAudio.playEmote();
    arenaFx.floatingEmotes.push({
      playerId: playerId,
      emote: emote,
      life: 75,
      dy: 0
    });
  }

  function getSeatCoords(index, total, cx, cy, rx, ry) {
    const angle = -Math.PI / 2 + (index / Math.max(1, total)) * Math.PI * 2;
    return {
      x: Math.round(cx + Math.cos(angle) * rx),
      y: Math.round(cy + Math.sin(angle) * ry)
    };
  }

  function startArenaRenderLoop() {
    const canvas = $("arena-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    function render(now) {
      if (room && room.state === "PLAYING" && room.match) {
        const m = room.match;
        const w = canvas.width;
        const h = canvas.height;
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) - 2;
        const rx = Math.min(285, Math.floor(w * 0.37));
        const ry = Math.min(162, Math.floor(h * 0.34));

        ctx.clearRect(0, 0, w, h);

        if (m.phase === "TURN") {
          const spdFactor = Math.sqrt(m.speedMult || 1.0);
          const intervalMs = Math.max(115, (880 - m.heat * 670) / spdFactor);
          if (now - lastBeepAt >= intervalMs) {
            lastBeepAt = now;
            window.AstroAudio.playTick(Math.min(1, m.heat * spdFactor * 0.9));
          }
        }

        // Anello orbitale
        ctx.fillStyle = "rgba(82, 113, 255, 0.28)";
        for (let d = 0; d < 56; d++) {
          const a = (d / 56) * Math.PI * 2 + now * 0.00025;
          const ox = Math.round((cx + Math.cos(a) * rx) / 3) * 3;
          const oy = Math.round((cy + Math.sin(a) * ry) / 3) * 3;
          ctx.fillRect(ox, oy, 3, 3);
        }

        const total = m.players.length;
        const holderSeat = getSeatCoords(m.holderIndex, total, cx, cy, rx, ry);

        if (m.phase === "TURN") {
          const beamSteps = 18;
          ctx.fillStyle = m.heat > 0.7 ? "#ff3370" : (m.heat > 0.38 ? "#ffc425" : "#22e6ff");
          for (let s = 2; s < beamSteps - 1; s++) {
            const t = s / beamSteps;
            const bx = Math.round((cx + (holderSeat.x - cx) * t) / 4) * 4;
            const by = Math.round((cy + (holderSeat.y - cy) * t) / 4) * 4;
            if ((s + Math.floor(now / 70)) % 2 === 0) {
              ctx.fillRect(bx - 2, by - 2, 4, 4);
            }
          }
        }

        if (arenaFx.passBolt) {
          const pb = arenaFx.passBolt;
          pb.progress += 0.12;
          const pFrom = getSeatCoords(pb.fromIdx, total, cx, cy, rx, ry);
          const pTo = getSeatCoords(pb.toIdx, total, cx, cy, rx, ry);
          const px = pFrom.x + (pTo.x - pFrom.x) * pb.progress;
          const py = pFrom.y + (pTo.y - pFrom.y) * pb.progress;
          ctx.fillStyle = "#12f29d";
          ctx.fillRect(Math.round(px) - 5, Math.round(py) - 5, 10, 10);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4);
          if (pb.progress >= 1) arenaFx.passBolt = null;
        }

        const isExploding = Date.now() < arenaFx.explodingUntil;
        window.AstroSprites.drawSupernovaCore(ctx, cx, cy, m.heat, now, isExploding);

        // Indicatore pixel velocità in Modalità Accelerazione
        if (m.isEscalating) {
          const spdVal = (m.speedMult || 1.0).toFixed(1) + "x";
          const spdText = "⚡ " + spdVal;
          ctx.font = "bold 13px Silkscreen, monospace";
          ctx.textAlign = "center";
          const bw = Math.ceil(ctx.measureText(spdText).width) + 14;
          ctx.fillStyle = "rgba(4, 6, 16, 0.92)";
          ctx.fillRect(Math.round(cx - bw / 2), cy + 52, bw, 20);
          ctx.strokeStyle = (m.speedMult || 1) >= 2.0 ? "#ff3370" : ((m.speedMult || 1) >= 1.4 ? "#ffc425" : "#df57f7");
          ctx.lineWidth = 2;
          ctx.strokeRect(Math.round(cx - bw / 2), cy + 52, bw, 20);
          ctx.fillStyle = ctx.strokeStyle;
          ctx.fillText(spdText, cx, cy + 67);
        }

        const avatarSize = total > 10 ? 34 : 42;
        for (let i = 0; i < total; i++) {
          const p = m.players[i];
          const seat = getSeatCoords(i, total, cx, cy, rx, ry);
          const isHolder = i === m.holderIndex && m.phase === "TURN";
          const isMe = p.id === window.AstroNet.peerId;

          ctx.fillStyle = isHolder
            ? "rgba(255, 51, 112, 0.36)"
            : (isMe ? "rgba(34, 230, 255, 0.22)" : "rgba(18, 26, 62, 0.85)");
          ctx.fillRect(seat.x - 34, seat.y - 26, 68, 52);

          ctx.strokeStyle = isHolder ? "#ff3370" : (isMe ? "#22e6ff" : "#324696");
          ctx.lineWidth = isHolder ? 3 : 2;
          ctx.strokeRect(seat.x - 34, seat.y - 26, 68, 52);

          window.AstroSprites.drawAvatar(ctx, p.avatar, seat.x, seat.y - 4, avatarSize, {
            grayscale: !p.alive,
            highlightColor: isHolder ? "#ff3370" : null
          });

          const heartScale = 2;
          const totalW = p.maxHearts * 16 - 2;
          let hx = seat.x - Math.floor(totalW / 2);
          for (let hIdx = 0; hIdx < p.maxHearts; hIdx++) {
            window.AstroSprites.drawPixelHeart(ctx, hx, seat.y + 16, heartScale, hIdx < p.hearts);
            hx += 16;
          }

          // Targhetta Nome Pilota in font pixel nitido con fondino scuro
          ctx.font = "bold 12px Silkscreen, monospace";
          ctx.textAlign = "center";
          const textW = Math.ceil(ctx.measureText(p.name).width) + 12;
          ctx.fillStyle = "rgba(4, 6, 16, 0.9)";
          ctx.fillRect(Math.round(seat.x - textW / 2), seat.y - 45, textW, 17);
          ctx.fillStyle = !p.alive ? "#7583a8" : (isHolder ? "#ffc425" : (isMe ? "#22e6ff" : "#ffffff"));
          ctx.fillText(p.name, seat.x, seat.y - 32);
        }

        for (let i = arenaFx.particles.length - 1; i >= 0; i--) {
          const pt = arenaFx.particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.vx *= 0.96;
          pt.vy *= 0.96;
          pt.life--;
          ctx.fillStyle = pt.color;
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
          if (pt.life <= 0) arenaFx.particles.splice(i, 1);
        }

        for (let i = arenaFx.floatingEmotes.length - 1; i >= 0; i--) {
          const fe = arenaFx.floatingEmotes[i];
          const pIdx = m.players.findIndex(function (pl) { return pl.id === fe.playerId; });
          if (pIdx !== -1) {
            const seat = getSeatCoords(pIdx, total, cx, cy, rx, ry);
            ctx.font = "22px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(fe.emote, seat.x, seat.y - 50 - fe.dy);
          }
          fe.dy += 0.55;
          fe.life--;
          if (fe.life <= 0) arenaFx.floatingEmotes.splice(i, 1);
        }
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  // ==================== AVATAR & STATISTICHE ====================
  function openHangarModal() {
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

    const avGrid = $("hangar-avatars-grid");
    avGrid.innerHTML = "";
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

      const btn = document.createElement("button");
      if (selected) {
        btn.className = "pixel-btn btn-mini btn-green";
        btn.textContent = "In uso";
        btn.disabled = true;
      } else if (unlocked) {
        btn.className = "pixel-btn btn-mini btn-cyan";
        btn.textContent = "Scegli";
        btn.addEventListener("click", function () {
          window.AstroAudio.playClick();
          profile.avatar = av.id;
          saveProfile();
          refreshProfileUI();
          openHangarModal();
        });
      } else {
        btn.className = "pixel-btn btn-mini btn-amber";
        btn.textContent = av.cost + " ✦";
        btn.disabled = profile.shards < av.cost;
        btn.addEventListener("click", function () {
          if (profile.shards < av.cost) return;
          profile.shards -= av.cost;
          profile.unlockedAvatars.push(av.id);
          profile.avatar = av.id;
          saveProfile();
          window.AstroAudio.playRarity("quasar");
          refreshProfileUI();
          openHangarModal();
          showToast("Sbloccato: " + av.name);
        });
      }
      card.appendChild(btn);
      avGrid.appendChild(card);
    });

    $("modal-hangar").classList.remove("hidden");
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

    $("input-nickname").addEventListener("change", syncNicknameFromInput);

    $("btn-home-logo").addEventListener("click", function () {
      window.AstroAudio.playClick();
      if (room) teardownCurrentRoom();
      switchScreen("screen-home");
    });

    $("home-qdiff").addEventListener("click", function (ev) {
      const btn = ev.target.closest(".seg-btn");
      if (!btn) return;
      window.AstroAudio.playClick();
      profile.preferredDiff = btn.dataset.val;
      saveProfile();
      updateSegmentedControl("home-qdiff", profile.preferredDiff, true);
    });

    $("btn-mode-quick").addEventListener("click", function () {
      window.AstroAudio.unlock();
      window.AstroAudio.playClick();
      startQuickPlay();
    });

    $("btn-mode-accel").addEventListener("click", function () {
      window.AstroAudio.unlock();
      window.AstroAudio.playClick();
      startAccelPlay();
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

    $("btn-join-code").addEventListener("click", function () {
      window.AstroAudio.unlock();
      window.AstroAudio.playClick();
      joinRoomByCode($("input-room-code").value);
    });

    $("input-room-code").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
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
      navigator.clipboard && navigator.clipboard.writeText(room.code);
      showToast("Codice " + room.code + " copiato");
    });

    $("btn-copy-link").addEventListener("click", function () {
      if (!room) return;
      const base = window.location.href.split("?")[0];
      const url = base + "?room=" + room.code;
      navigator.clipboard && navigator.clipboard.writeText(url);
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
      room.players.push(window.AstroBots.createBotPlayer(names, room.settings.botSkill));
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
        syncLobbyToClients();
        announceRoomOnDirectory(false);
      });
    }

    bindSegmented("set-visibility", "visibility", false);
    bindSegmented("set-maxplayers", "maxPlayers", true);
    bindSegmented("set-lives", "lives", true);
    bindSegmented("set-fuse", "fuse", false);
    bindSegmented("set-qdiff", "qDiff", false);
    bindSegmented("set-botskill", "botSkill", false);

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
      if (ev.key === "Enter") {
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

    $("input-answer").addEventListener("input", function () {
      window.AstroAudio.playKey();
      if (!room || !room.match || room.match.phase !== "TURN") return;
      if (room.match.holderId !== window.AstroNet.peerId) return;
      const txt = $("input-answer").value;
      if (room.isHost) {
        if (room.settings.liveTyping) {
          room.match.liveTypingText = txt;
          updateHolderStripUI();
          broadcastRoomPacket({ type: "TYPING_SYNC", holderId: window.AstroNet.peerId, text: txt });
        }
      } else {
        sendRoomPacket({ type: "LIVE_TYPING", text: txt });
      }
    });

    $("answer-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!room || !room.match || room.match.phase !== "TURN") return;
      if (room.match.holderId !== window.AstroNet.peerId) {
        showToast("Aspetta il tuo turno!");
        return;
      }
      const txt = $("input-answer").value.trim();
      if (!txt) return;

      if (room.isHost) {
        hostProcessAnswerSubmission(window.AstroNet.peerId, txt);
      } else {
        sendRoomPacket({ type: "SUBMIT_ANSWER", answer: txt });
      }
    });

    $("btn-quit-match").addEventListener("click", function () {
      window.AstroAudio.playClick();
      teardownCurrentRoom();
      switchScreen("screen-home");
    });

    $("btn-share-scorecard").addEventListener("click", function () {
      if (!arenaFx.lastResultSummary) return;
      navigator.clipboard && navigator.clipboard.writeText(arenaFx.lastResultSummary);
      $("share-toast").classList.remove("hidden");
      window.AstroAudio.playClick();
    });

    $("btn-rematch").addEventListener("click", function () {
      window.AstroAudio.playClick();
      if (!room) {
        switchScreen("screen-home");
        return;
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
      });
    });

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
  }

  function boot() {
    window.AstroSprites.initStarfield();
    refreshProfileUI();
    bindEvents();
    startArenaRenderLoop();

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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
