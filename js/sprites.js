/* ==========================================================================
   ASTROLION — Motore Sprite Pixel-Art Spaziale & Arena Orbitale
   12 Compagni Spaziali 12x12 pixel, Nucleo Supernova animato, Esplosioni e Stelle
   ========================================================================== */
(function () {
  "use strict";

  // 12 Avatar Pixel-Art 12x12 (ispirati ai Dive Buddies di Krillion, versione Spazio)
  // Legenda caratteri: '.' trasparente, '1' primario, '2' secondario, '3' visiera/dettaglio, '4' occhi/luce
  const AVATARS = [
    {
      id: "astro_krill",
      name: "Astro-Krill",
      desc: "Il leggendario krill pioniere in tuta orbitale",
      cost: 0,
      colors: { "1": "#ff6b4a", "2": "#ffd166", "3": "#72efdd", "4": "#ffffff" },
      grid: [
        "...333333...",
        "..34433333..",
        "..31111113..",
        ".3114114113.",
        "..31111113..",
        "...221122...",
        "..11111111..",
        "..12111121..",
        "...112211...",
        "..11.11.11..",
        ".11..11..11.",
        ".....22....."
      ]
    },
    {
      id: "cosmonauta",
      name: "Cosmonauta",
      desc: "Casco dorato Apollo a 8-bit pronto a tutto",
      cost: 0,
      colors: { "1": "#f77f00", "2": "#eae2b7", "3": "#fcbf49", "4": "#00f0ff" },
      grid: [
        "...222222...",
        "..22222222..",
        "..23333332..",
        "..23433432..",
        "..23333332..",
        "...222222...",
        "..11222211..",
        ".1111441111.",
        ".11.1111.11.",
        "....1111....",
        "...11..11...",
        "...22..22..."
      ]
    },
    {
      id: "alieno_zorg",
      name: "Zorg Marziano",
      desc: "Tre antenne telepatiche e riflessi fulminei",
      cost: 0,
      colors: { "1": "#05ffa1", "2": "#00a878", "3": "#111625", "4": "#ffbe0b" },
      grid: [
        "..4..4..4...",
        "..1..1..1...",
        "..11111111..",
        ".1133113311.",
        ".1134113411.",
        ".1111111111.",
        "..11222211..",
        "...211112...",
        "..11111111..",
        ".11.1..1.11.",
        "...11..11...",
        "..22....22.."
      ]
    },
    {
      id: "sonda_dorado",
      name: "Sonda Dorado",
      desc: "Satellite d'esplorazione dallo spazio profondo",
      cost: 100,
      colors: { "1": "#ffd166", "2": "#3a86ff", "3": "#adb5bd", "4": "#ff2a6d" },
      grid: [
        ".....44.....",
        ".....33.....",
        "....1111....",
        "222.1441.222",
        "232111111232",
        "222114411222",
        "232111111232",
        "222.1111.222",
        "....3..3....",
        "...3....3...",
        "..4......4..",
        "............"
      ]
    },
    {
      id: "micio_quantico",
      name: "Micio Quantico",
      desc: "Nove vite cosmiche dentro una bolla gravitazionale",
      cost: 160,
      colors: { "1": "#ff9f1c", "2": "#ffffff", "3": "#111625", "4": "#72efdd" },
      grid: [
        "..11....11..",
        ".1211..1121.",
        ".1111111111.",
        ".1131111311.",
        ".1111221111.",
        "..11111111..",
        "..44444444..",
        "..11122111..",
        "..11122111..1",
        "...11..11..1.",
        "...22..22.1..",
        "............."
      ]
    },
    {
      id: "krill_oscuro",
      name: "Krill Oscuro",
      desc: "La temuta controparte abissale nata in un buco nero",
      cost: 240,
      colors: { "1": "#7b2cbf", "2": "#240046", "3": "#ff2a6d", "4": "#ffbe0b" },
      grid: [
        "..3......3..",
        "...311113...",
        "..11111111..",
        ".1134114311.",
        ".1111331111.",
        "..22111122..",
        "..11222211..",
        ".1111111111.",
        "..11.11.11..",
        ".33..33..33.",
        "3....33....3",
        "............"
      ]
    },
    {
      id: "pulsar_bot",
      name: "Unità Pulsar-8",
      desc: "Sintetico da calcolo rapido con visore al plasma",
      cost: 320,
      colors: { "1": "#4cc9f0", "2": "#3f37c9", "3": "#ff2a6d", "4": "#f8f9fa" },
      grid: [
        "....1111....",
        ".....22.....",
        "..11111111..",
        ".1222222221.",
        ".1233333321.",
        ".1222222221.",
        "..11111111..",
        "..22144122..",
        ".22.1111.22.",
        ".4..1111..4.",
        "...22..22...",
        "..11....11.."
      ]
    },
    {
      id: "medusa_nebula",
      name: "Medusa Nebulare",
      desc: "Fluttua silenziosa tra le nubi di Orione",
      cost: 400,
      colors: { "1": "#f72585", "2": "#b5179e", "3": "#4cc9f0", "4": "#ffffff" },
      grid: [
        "...111111...",
        "..11333311..",
        ".1134114311.",
        ".1111111111.",
        ".2211111122.",
        "..22222222..",
        "..3.1..1.3..",
        ".3..1..1..3.",
        "..3..11..3..",
        ".3..1..1..3.",
        "...3....3...",
        "............"
      ]
    },
    {
      id: "paladino_solare",
      name: "Paladino Solare",
      desc: "Elmo forgiato nel nucleo di una gigante gialla",
      cost: 520,
      colors: { "1": "#ffbe0b", "2": "#fb5607", "3": "#1d1e2c", "4": "#00f0ff" },
      grid: [
        "....2222....",
        "...211112...",
        "..11111111..",
        "..13311331..",
        "..14411441..",
        "..11122111..",
        ".2211111122.",
        ".2112442112.",
        "..11111111..",
        "...11..11...",
        "..22....22..",
        "............"
      ]
    },
    {
      id: "entita_vuoto",
      name: "Spettro Vuoto",
      desc: " Sussurra risposte dimenticate dall'orizzonte degli eventi",
      cost: 650,
      colors: { "1": "#3a0ca3", "2": "#7209b7", "3": "#00f0ff", "4": "#ffffff" },
      grid: [
        "....2222....",
        "..22111122..",
        ".2111111112.",
        ".2134114312.",
        ".2111111112.",
        "..11133111..",
        "..21111112..",
        ".2211221122.",
        ".2..1..1..2.",
        "....2..2....",
        "...3....3...",
        "............"
      ]
    },
    {
      id: "drago_halley",
      name: "Drago Cometa",
      desc: "Appare una volta ogni 76 orbite con scia di ghiaccio",
      cost: 800,
      colors: { "1": "#00bbf9", "2": "#00f5d4", "3": "#fee440", "4": "#f15bb5" },
      grid: [
        ".22......22.",
        "..21111112..",
        "..11311311..",
        ".1111111111.",
        "..11444411..",
        ".2111111112.",
        "22.112211.22",
        "2..112211..2",
        "...11..11...",
        "..33....33..",
        "............",
        "............"
      ]
    },
    {
      id: "re_quasar",
      name: "Sovrano Quasar",
      desc: "Corona iperluminosa riservata ai maestri della galassia",
      cost: 1000,
      colors: { "1": "#fde047", "2": "#d946ef", "3": "#00f0ff", "4": "#ffffff" },
      grid: [
        ".1..1111..1.",
        ".1111331111.",
        "..11111111..",
        "..22222222..",
        ".2243223422.",
        ".2222222222.",
        "..11222211..",
        ".1122332211.",
        ".1.222222.1.",
        "...22..22...",
        "..11....11..",
        "............"
      ]
    }
  ];

  function getAvatarById(id) {
    for (let i = 0; i < AVATARS.length; i++) {
      if (AVATARS[i].id === id) return AVATARS[i];
    }
    return AVATARS[0];
  }

  function drawAvatar(ctx, avatarId, cx, cy, size, options) {
    const av = getAvatarById(avatarId);
    const opts = options || {};
    const grid = av.grid;
    const rows = grid.length;
    const cols = 12;
    const px = Math.max(1, Math.floor(size / cols));
    const startX = Math.floor(cx - (cols * px) / 2);
    const startY = Math.floor(cy - (rows * px) / 2);

    ctx.save();
    if (opts.grayscale) {
      ctx.globalAlpha = 0.35;
    }

    // Aura pixel opzionale se ha la Supernova in mano
    if (opts.highlightColor) {
      ctx.fillStyle = opts.highlightColor;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(startX - px * 2, startY - px * 2, cols * px + px * 4, rows * px + px * 4);
      ctx.globalAlpha = 1;
    }

    for (let r = 0; r < rows; r++) {
      const line = grid[r];
      for (let c = 0; c < cols; c++) {
        const ch = line[c];
        if (!ch || ch === ".") continue;
        let col = av.colors[ch] || "#ffffff";
        if (opts.grayscale) col = "#6c7a9c";
        ctx.fillStyle = "#04050e";
        ctx.fillRect(startX + c * px + 1, startY + r * px + 1, px, px);
        ctx.fillStyle = col;
        ctx.fillRect(startX + c * px, startY + r * px, px, px);
      }
    }

    // Corona pixel se vincitore
    if (opts.crown) {
      const cw = px;
      const crownY = startY - cw * 3;
      ctx.fillStyle = "#fde047";
      ctx.fillRect(cx - cw * 3, crownY + cw, cw * 6, cw * 2);
      ctx.fillRect(cx - cw * 3, crownY, cw, cw);
      ctx.fillRect(cx - cw / 2, crownY - cw, cw, cw * 2);
      ctx.fillRect(cx + cw * 2, crownY, cw, cw);
    }

    ctx.restore();
  }

  function renderAvatarToCanvas(canvas, avatarId, opts) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAvatar(ctx, avatarId, canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) - 8, opts);
  }

  // Cuore / Scudo Quantico Pixel 7x6
  const HEART_GRID = [
    ".11.11.",
    "1211111",
    "1111111",
    ".11111.",
    "..111..",
    "...1..."
  ];

  function drawPixelHeart(ctx, x, y, scale, filled) {
    for (let r = 0; r < HEART_GRID.length; r++) {
      for (let c = 0; c < 7; c++) {
        const ch = HEART_GRID[r][c];
        if (ch === ".") continue;
        if (!filled) {
          ctx.fillStyle = "#2b3358";
        } else {
          ctx.fillStyle = ch === "2" ? "#ffd6e4" : "#ff2a6d";
        }
        ctx.fillRect(Math.floor(x + c * scale), Math.floor(y + r * scale), scale, scale);
      }
    }
  }

  // Disegna il Nucleo Supernova al centro (il "Pesce Palla Spaziale" che si gonfia e trema!)
  function drawSupernovaCore(ctx, cx, cy, heat, timeMs, exploding) {
    // heat: 0.0 -> 1.0 (tensione visiva basata sui passaggi/tempo senza svelare i secondi)
    const pulse = Math.sin(timeMs * (0.006 + heat * 0.024));
    const jitterX = heat > 0.45 ? Math.round((Math.random() - 0.5) * heat * 7) : 0;
    const jitterY = heat > 0.45 ? Math.round((Math.random() - 0.5) * heat * 7) : 0;
    const x = Math.floor(cx + jitterX);
    const y = Math.floor(cy + jitterY);

    let coreCol = "#00f0ff";
    let midCol = "#2563eb";
    let outerCol = "#1d3557";
    if (heat > 0.72 || exploding) {
      coreCol = "#fff3b0";
      midCol = "#ff2a6d";
      outerCol = "#7f052a";
    } else if (heat > 0.38) {
      coreCol = "#fde047";
      midCol = "#fb5607";
      outerCol = "#7c2d12";
    }

    const px = 4; // dimensione blocchi pixel
    const baseRadiusBlocks = Math.round(7 + heat * 3 + pulse * 0.9);

    ctx.save();

    // Anello gravitazionale pixelato esterno
    const ringR = (baseRadiusBlocks + 4) * px;
    ctx.fillStyle = midCol;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + timeMs * 0.0018 * (1 + heat * 2);
      const rx = Math.round((x + Math.cos(ang) * ringR) / px) * px;
      const ry = Math.round((y + Math.sin(ang) * ringR * 0.72) / px) * px;
      ctx.fillRect(rx, ry, px, px);
    }

    // Aculei solari (come gli aculei del pesce palla quando si gonfia!)
    const spikeLen = Math.round(2 + heat * 4);
    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [-1, 1], [1, -1], [-1, -1]
    ];
    ctx.fillStyle = coreCol;
    dirs.forEach(function (d) {
      for (let s = 1; s <= spikeLen; s++) {
        const dist = baseRadiusBlocks + s;
        const sx = x + d[0] * dist * px;
        const sy = y + d[1] * dist * px;
        ctx.fillRect(sx - px / 2, sy - px / 2, px, px);
      }
    });

    // Corpo circolare a griglia pixelata
    for (let gx = -baseRadiusBlocks; gx <= baseRadiusBlocks; gx++) {
      for (let gy = -baseRadiusBlocks; gy <= baseRadiusBlocks; gy++) {
        const d2 = gx * gx + gy * gy;
        const r2 = baseRadiusBlocks * baseRadiusBlocks;
        if (d2 <= r2) {
          if (d2 > r2 * 0.68) ctx.fillStyle = outerCol;
          else if (d2 > r2 * 0.3) ctx.fillStyle = midCol;
          else ctx.fillStyle = coreCol;
          ctx.fillRect(x + gx * px - px / 2, y + gy * px - px / 2, px, px);
        }
      }
    }

    // Espressione facciale pixel sul Nucleo Supernova!
    ctx.fillStyle = "#060712";
    if (exploding || heat > 0.8) {
      // Occhi X _ X nel panico!
      ctx.fillRect(x - 14, y - 8, 4, 4);
      ctx.fillRect(x - 6, y - 8, 4, 4);
      ctx.fillRect(x - 10, y - 4, 4, 4);
      ctx.fillRect(x - 14, y, 4, 4);
      ctx.fillRect(x - 6, y, 4, 4);

      ctx.fillRect(x + 6, y - 8, 4, 4);
      ctx.fillRect(x + 14, y - 8, 4, 4);
      ctx.fillRect(x + 10, y - 4, 4, 4);
      ctx.fillRect(x + 6, y, 4, 4);
      ctx.fillRect(x + 14, y, 4, 4);

      ctx.fillRect(x - 8, y + 10, 16, 6);
    } else {
      // Occhi pixel vigili
      ctx.fillRect(x - 12, y - 6, 6, 8);
      ctx.fillRect(x + 6, y - 6, 6, 8);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 11, y - 5, 3, 3);
      ctx.fillRect(x + 7, y - 5, 3, 3);

      ctx.fillStyle = "#060712";
      if (heat > 0.45) {
        // Bocca tesa a zig-zag
        ctx.fillRect(x - 8, y + 8, 4, 4);
        ctx.fillRect(x - 4, y + 6, 4, 4);
        ctx.fillRect(x, y + 8, 4, 4);
        ctx.fillRect(x + 4, y + 6, 4, 4);
      } else {
        ctx.fillRect(x - 6, y + 7, 12, 3);
      }
    }

    ctx.restore();
  }

  // ==================== SFONDO STELLARE PARALLASSE PIXEL ====================
  function initStarfield() {
    const canvas = document.getElementById("starfield-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let w = 0;
    let h = 0;
    const stars = [];
    const nebulae = [];
    let comet = null;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    window.addEventListener("resize", resize);
    resize();

    const STAR_COLORS = ["#ffffff", "#9be7ff", "#fde047", "#ff9ebb", "#c4b5fd"];
    for (let i = 0; i < 150; i++) {
      stars.push({
        x: Math.random() * 2000,
        y: Math.random() * 1400,
        size: Math.random() < 0.78 ? 2 : 4,
        speed: 0.08 + Math.random() * 0.35,
        color: STAR_COLORS[i % STAR_COLORS.length],
        phase: Math.random() * Math.PI * 2
      });
    }

    const NEB_COLS = ["rgba(76, 29, 149, 0.14)", "rgba(14, 116, 144, 0.13)", "rgba(157, 23, 77, 0.11)"];
    for (let n = 0; n < 5; n++) {
      nebulae.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 140 + Math.random() * 180,
        col: NEB_COLS[n % NEB_COLS.length],
        dx: (Math.random() - 0.5) * 0.12
      });
    }

    function loop(now) {
      ctx.fillStyle = "#050611";
      ctx.fillRect(0, 0, w, h);

      // Nubi nebulari a blocchi morbidi
      for (let n = 0; n < nebulae.length; n++) {
        const nb = nebulae[n];
        nb.x += nb.dx;
        if (nb.x < -nb.r) nb.x = w + nb.r;
        if (nb.x > w + nb.r) nb.x = -nb.r;
        const g = ctx.createRadialGradient(nb.x, nb.y, 10, nb.x, nb.y, nb.r);
        g.addColorStop(0, nb.col);
        g.addColorStop(1, "rgba(5, 6, 17, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(nb.x - nb.r, nb.y - nb.r, nb.r * 2, nb.r * 2);
      }

      // Stelle pixel
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y += s.speed;
        const sx = Math.floor(s.x % Math.max(1, w));
        const sy = Math.floor(s.y % Math.max(1, h));
        const twinkle = Math.sin(now * 0.003 + s.phase);
        if (twinkle > -0.65) {
          ctx.fillStyle = s.color;
          ctx.fillRect(sx, sy, s.size, s.size);
        }
      }

      // Cometa pixel occasionale
      if (!comet && Math.random() < 0.004) {
        comet = { x: Math.random() * w, y: -10, vx: -5.5, vy: 4.2, life: 45 };
      }
      if (comet) {
        for (let t = 0; t < 6; t++) {
          ctx.fillStyle = t === 0 ? "#ffffff" : "rgba(0, 240, 255, " + (0.7 - t * 0.11) + ")";
          ctx.fillRect(Math.floor(comet.x - comet.vx * t), Math.floor(comet.y - comet.vy * t), 4, 4);
        }
        comet.x += comet.vx;
        comet.y += comet.vy;
        comet.life--;
        if (comet.life <= 0) comet = null;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  window.AstroSprites = {
    AVATARS: AVATARS,
    getAvatarById: getAvatarById,
    drawAvatar: drawAvatar,
    renderAvatarToCanvas: renderAvatarToCanvas,
    drawPixelHeart: drawPixelHeart,
    drawSupernovaCore: drawSupernovaCore,
    initStarfield: initStarfield
  };
})();
