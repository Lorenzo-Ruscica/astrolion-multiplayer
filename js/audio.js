/* ==========================================================================
   ASTROLION — Motore Audio Chiptune Spaziale (WebAudio 8-bit/16-bit)
   Zero file esterni: sintesi in tempo reale a latenza zero
   ========================================================================== */
(function () {
  "use strict";

  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let ambientTimer = null;
  let ambientStep = 0;

  const AMBIENT_NOTES = [130.81, 146.83, 164.81, 196.0, 220.0, 196.0, 164.81, 146.83];

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function tone(freq, duration, type, vol, slideTo, delaySec) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;

    const start = c.currentTime + (delaySec || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = type || "square";
    osc.frequency.setValueAtTime(Math.max(20, freq), start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    }

    const peak = vol || 0.08;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function noiseBurst(duration, vol, lowpassHz) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;

    const sampleCount = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(lowpassHz || 1100, c.currentTime);
    filter.frequency.exponentialRampToValueAtTime(140, c.currentTime + duration);

    const gain = c.createGain();
    gain.gain.setValueAtTime(vol || 0.22, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  const AstroAudio = {
    unlock: function () {
      ensureCtx();
      if (musicEnabled && !ambientTimer) {
        this.startMusic();
      }
    },

    setSfx: function (on) {
      sfxEnabled = !!on;
    },

    setMusic: function (on) {
      musicEnabled = !!on;
      if (musicEnabled) {
        this.startMusic();
      } else {
        this.stopMusic();
      }
    },

    isSfxOn: function () { return sfxEnabled; },
    isMusicOn: function () { return musicEnabled; },

    playClick: function () {
      tone(660, 0.045, "square", 0.05, 880);
    },

    playKey: function () {
      const jitter = 420 + Math.random() * 110;
      tone(jitter, 0.024, "triangle", 0.03);
    },

    playTurnAlert: function () {
      tone(587.33, 0.07, "square", 0.08, null, 0);
      tone(880.0, 0.11, "square", 0.09, null, 0.075);
    },

    playPass: function () {
      tone(340, 0.14, "sawtooth", 0.08, 940, 0);
      tone(780, 0.09, "square", 0.06, 1180, 0.06);
    },

    playRarity: function (tierKey) {
      if (tierKey === "quasar") {
        // Fanfara leggendaria "UNO SU UN QUASAR!"
        const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        chord.forEach(function (f, i) {
          tone(f, 0.16, "square", 0.085, null, i * 0.055);
        });
      } else if (tierKey === "deep") {
        [440, 554.37, 659.25, 880].forEach(function (f, i) {
          tone(f, 0.12, "square", 0.075, null, i * 0.05);
        });
      } else if (tierKey === "rare") {
        [392, 493.88, 587.33].forEach(function (f, i) {
          tone(f, 0.1, "triangle", 0.08, null, i * 0.05);
        });
      } else {
        this.playPass();
      }
    },

    playReject: function () {
      tone(190, 0.11, "sawtooth", 0.09, 130, 0);
      tone(145, 0.14, "sawtooth", 0.09, 98, 0.09);
    },

    playDuplicate: function () {
      tone(310, 0.07, "square", 0.075, 250, 0);
      tone(310, 0.09, "square", 0.075, 210, 0.09);
    },

    playTick: function (heat) {
      // heat 0.0 -> 1.0 (cresce la tensione del battito stellare)
      const f = 220 + heat * 420;
      tone(f, 0.038, "square", 0.032 + heat * 0.04, f * 0.86);
    },

    playBufferRescue: function () {
      // Suono scudo regola degli 8 secondi
      tone(523.25, 0.06, "triangle", 0.06, 783.99, 0);
    },

    playExplosion: function () {
      noiseBurst(0.62, 0.28, 1350);
      tone(150, 0.48, "sawtooth", 0.16, 32, 0);
      tone(92, 0.55, "square", 0.13, 26, 0.04);
    },

    playEliminated: function () {
      [392, 349.23, 311.13, 261.63].forEach(function (f, i) {
        tone(f, 0.13, "sawtooth", 0.07, null, i * 0.09);
      });
    },

    playVictory: function () {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
      notes.forEach(function (f, i) {
        tone(f, 0.18, "square", 0.085, null, times[i]);
      });
    },

    playEmote: function () {
      tone(740, 0.05, "triangle", 0.045, 980);
    },

    playPower: function (powerId) {
      if (powerId === "glacial_stasis") {
        // Cristalli di ghiaccio & blocco temporale
        [1318.5, 1046.5, 880, 659.25].forEach(function (f, i) {
          tone(f, 0.11, "triangle", 0.085, f * 0.96, i * 0.045);
        });
        tone(1760, 0.18, "sine", 0.05, 1318.5, 0.06);
      } else if (powerId === "radar_jam") {
        // Glitch cyber statico + scarica radar
        noiseBurst(0.14, 0.13, 2400);
        tone(760, 0.06, "sawtooth", 0.075, 280, 0);
        tone(520, 0.07, "square", 0.07, 190, 0.07);
        tone(680, 0.09, "sawtooth", 0.065, 220, 0.14);
      } else if (powerId === "bounce_back") {
        // Boomerang arcade di ritorno
        tone(320, 0.10, "sawtooth", 0.08, 880, 0);
        tone(880, 0.14, "square", 0.085, 420, 0.085);
      } else if (powerId === "reroll_question") {
        // Mescolata rapida domanda
        [440, 587.33, 523.25, 698.46, 880].forEach(function (f, i) {
          tone(f, 0.07, "square", 0.065, null, i * 0.04);
        });
      } else if (powerId === "recycle_word") {
        // Carillon smeraldo Jolly
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          tone(f, 0.10, "triangle", 0.085, null, i * 0.045);
        });
      } else if (powerId === "orbital_chaos") {
        // Vortice spaziale che rimescola l'orbita
        tone(220, 0.16, "sawtooth", 0.07, 880, 0);
        tone(880, 0.19, "triangle", 0.085, 293.66, 0.11);
        tone(587.33, 0.14, "square", 0.06, 783.99, 0.22);
      } else if (powerId === "shield_burst" || powerId === "time_boost") {
        this.playModifier("freeze");
      } else {
        this.playModifier("default");
      }
    },

    playModifier: function (kind) {
      if (kind === "jackpot") {
        // Fanfara epica Mega Domanda (Vittoria Istantanea!)
        const notes = [392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
        notes.forEach(function (f, i) {
          tone(f, 0.14, "square", 0.09, null, i * 0.065);
        });
      } else if (kind === "danger") {
        // Allarme acuto per Turbo / Supernova Critica / Boomerang
        tone(520, 0.07, "sawtooth", 0.08, 660, 0);
        tone(660, 0.07, "sawtooth", 0.08, 880, 0.08);
        tone(880, 0.14, "square", 0.09, 620, 0.16);
      } else if (kind === "freeze") {
        // Suono cristallino discendente per Zero Assoluto
        [1046.5, 880, 783.99, 659.25].forEach(function (f, i) {
          tone(f, 0.09, "triangle", 0.075, null, i * 0.05);
        });
      } else if (kind === "heal") {
        // Arpeggio curativo verde
        [440, 554.37, 659.25, 880, 1108.73].forEach(function (f, i) {
          tone(f, 0.11, "triangle", 0.085, null, i * 0.045);
        });
      } else {
        // Jingle retro-sci-fi per evento casuale generico (inversione, teletrasporto, gravità, ecc.)
        tone(392, 0.06, "square", 0.075, 587.33, 0);
        tone(587.33, 0.06, "square", 0.075, 783.99, 0.065);
        tone(783.99, 0.12, "triangle", 0.08, 1046.5, 0.13);
      }
    },

    startMusic: function () {
      if (ambientTimer || !musicEnabled) return;
      ambientTimer = setInterval(function () {
        if (!musicEnabled || !ctx || ctx.state !== "running") return;
        const note = AMBIENT_NOTES[ambientStep % AMBIENT_NOTES.length];
        ambientStep++;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(note, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.018, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.55);
      }, 620);
    },

    stopMusic: function () {
      if (ambientTimer) {
        clearInterval(ambientTimer);
        ambientTimer = null;
      }
    }
  };

  window.AstroAudio = AstroAudio;
})();
