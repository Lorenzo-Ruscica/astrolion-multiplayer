/* ==========================================================================
   ASTROLION — Motore Sprite Pixel-Art Spaziale & Arena Orbitale (Battle Edition)
   12 Compagni Spaziali 12x12 pixel, Nucleo Supernova Reattivo ai Modificatori,
   Scudi Pixel, Corone, Teschi e Sfondo Stellare Dinamico da Battaglia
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
        "..11122111.1",
        "...11..11.1.",
        "...22..221..",
        "............"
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
      desc: "Sussurra risposte dimenticate dall'orizzonte degli eventi",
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
    const totalW = cols * px;
    const totalH = rows * px;
    const hasAnim = typeof opts.animTimeMs === "number";
    const t = hasAnim ? opts.animTimeMs : 0;
    const seedVal = (opts.seed || 0) * 137.5;
    const panicLevel = Math.max(0, Math.min(1, opts.panicLevel || 0));
    const ghostMode = !!opts.ghostMode;
    const scaleX = typeof opts.scaleX === "number" ? opts.scaleX : 1;
    const scaleY = typeof opts.scaleY === "number" ? opts.scaleY : 1;
    const tiltRad = opts.tiltRad || 0;
    const flashWhite = opts.flashWhite === true || (typeof opts.flashWhite === "number" && opts.flashWhite > 0.5);
    const tintColor = opts.tintColor || null;
    const tintAlpha = typeof opts.tintAlpha === "number" ? Math.max(0, Math.min(1, opts.tintAlpha)) : 0;
    const baseAlpha = ghostMode
      ? (hasAnim ? (0.44 + Math.sin(t * 0.004 + (opts.seed || 0)) * 0.10) : 0.46)
      : (opts.grayscale ? 0.36 : 1);

    const anchorBottom = !!opts.anchorBottom;
    const pivotY = anchorBottom ? Math.floor(cy + totalH / 2) : cy;
    const startX = Math.floor(-totalW / 2);
    const startY = anchorBottom ? -totalH : Math.floor(-totalH / 2);

    // Eye-blink naturale (solo in runtime animato, mai nei canvas statici)
    const isBlinking = hasAnim && !ghostMode && !opts.grayscale && panicLevel < 0.45 &&
      (((t + seedVal * 19) % 3900) > 3760);

    // Micro-ciclo arti/tentacoli/antenne
    const stepFreq = opts.isTyping ? 0.018 : (panicLevel > 0.3 ? 0.024 : 0.0045);
    const stepPhase = hasAnim ? Math.sin(t * stepFreq + seedVal) : 0;
    const earShiftX = (hasAnim && !ghostMode && !opts.grayscale)
      ? Math.round(Math.sin(t * 0.005 + seedVal) * 0.7)
      : 0;
    const jumpLift = Math.max(1, Math.floor(px * 0.6));

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(pivotY));
    if (tiltRad) ctx.rotate(tiltRad);
    if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
    ctx.globalAlpha = baseAlpha;

    // Aura pixel sagomata quando il pilota è attivo o in Mega Domanda
    if (opts.highlightColor) {
      ctx.fillStyle = opts.highlightColor;
      ctx.globalAlpha = opts.auraAlpha || 0.24;
      ctx.fillRect(startX - px * 2, startY - px, totalW + px * 4, totalH + px * 2);
      ctx.fillRect(startX - px, startY - px * 2, totalW + px * 2, totalH + px * 4);
      ctx.globalAlpha = baseAlpha;
    }

    for (let r = 0; r < rows; r++) {
      const line = grid[r];
      const isEyeRow = r >= 2 && r <= 5;
      const isFootRow = r >= 10;
      const rowWaveX = (ghostMode && hasAnim && r >= 7)
        ? Math.round(Math.sin(t * 0.006 + r * 0.8 + (opts.seed || 0)) * (r >= 9 ? 2 : 1))
        : 0;
      const rowAlpha = (ghostMode && r >= 10) ? baseAlpha * (r === 11 ? 0.55 : 0.78) : baseAlpha;
      const rowShiftX = rowWaveX + (r === 0 ? earShiftX : 0);

      for (let c = 0; c < cols; c++) {
        const ch = line[c];
        if (!ch || ch === ".") continue;

        let col = av.colors[ch] || "#ffffff";
        let pxOffX = rowShiftX;
        let pxOffY = 0;

        if (ghostMode) {
          col = ch === "4" ? "#67e8f9" : (ch === "3" ? "#c084fc" : (ch === "2" ? "#6366f1" : "#94a3b8"));
        } else if (opts.grayscale) {
          col = "#6c7a9c";
        } else if (isEyeRow && ch === "4") {
          // Verifica larghezza del run orizzontale per evitare di animare bocche larghe (es. drago_halley)
          const leftSame = c > 0 && line[c - 1] === "4";
          const rightSame = c < cols - 1 && line[c + 1] === "4";
          const left2 = c > 1 && line[c - 2] === "4";
          const right2 = c < cols - 2 && line[c + 2] === "4";
          const isWideRun = (leftSame && rightSame) || (leftSame && left2) || (rightSame && right2);
          if (!isWideRun) {
            if (isBlinking) {
              col = av.colors["3"] || av.colors["1"] || "#111625";
            } else if (panicLevel >= 0.45 && hasAnim) {
              pxOffX += Math.round(Math.sin(t * 0.085 + r + c) * 0.9);
            }
          }
        }

        if (hasAnim && !ghostMode && !opts.grayscale && isFootRow) {
          if (opts.isJumping) {
            pxOffY -= jumpLift;
          } else if (c < 6 && stepPhase > 0.35) {
            pxOffY -= 1;
          } else if (c >= 6 && stepPhase < -0.35) {
            pxOffY -= 1;
          }
        }

        if (flashWhite) col = "#ffffff";

        const drawX = startX + c * px + pxOffX;
        const drawY = startY + r * px + pxOffY;

        ctx.globalAlpha = rowAlpha;
        if (!ghostMode || ch === "4") {
          ctx.fillStyle = ghostMode ? "#1e1b4b" : "#04050e";
          ctx.fillRect(drawX + 1, drawY + 1, px, px);
        }
        ctx.fillStyle = col;
        ctx.fillRect(drawX, drawY, px, px);

        if (!flashWhite && tintColor && tintAlpha > 0.05) {
          ctx.globalAlpha = Math.min(1, tintAlpha * (ghostMode ? 0.6 : 1));
          ctx.fillStyle = tintColor;
          ctx.fillRect(drawX, drawY, px, px);
        }
      }
    }

    ctx.globalAlpha = baseAlpha;
    // Corona pixel se vincitore / leader
    if (opts.crown) {
      drawPixelCrown(ctx, 0, startY - px * 3, Math.max(2, px));
    }

    ctx.restore();

    // Gocce di sudore pixel a parabola quando la miccia scotta (fuori dalla scala squash!)
    if (hasAnim && !ghostMode && !opts.grayscale && panicLevel > 0.25) {
      const topY = Math.floor(cy - totalH / 2);
      const halfW = Math.floor(totalW / 2);
      for (let d = 0; d < 2; d++) {
        const phase = (t * 0.0038 + d * 0.5) % 1;
        const side = d === 0 ? 1 : -1;
        const sx = Math.round(cx + side * (halfW + 3 + phase * 8));
        const sy = Math.round(topY + 4 - Math.sin(phase * Math.PI) * 9 + phase * 10);
        const dropAlpha = Math.sin(phase * Math.PI) * Math.min(1, (panicLevel - 0.15) * 1.4);
        if (dropAlpha > 0.08) {
          ctx.save();
          ctx.globalAlpha = dropAlpha;
          ctx.fillStyle = "#04050e";
          ctx.fillRect(sx - 1, sy, 5, 5);
          ctx.fillStyle = "#67e8f9";
          ctx.fillRect(sx, sy, 3, 4);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(sx, sy, 2, 2);
          ctx.restore();
        }
      }
    }
  }

  function renderAvatarToCanvas(canvas, avatarId, opts) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAvatar(ctx, avatarId, canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) - 8, opts);
  }

  // Corona Pixel 7x4 centrata in (cx, topY)
  const CROWN_GRID = [
    "1..2..1",
    "11.1.11",
    "1131311",
    "1111111"
  ];

  function drawPixelCrown(ctx, cx, topY, scale) {
    const sc = Math.max(2, Math.floor(scale || 2));
    const x0 = Math.floor(cx - (7 * sc) / 2);
    const y0 = Math.floor(topY);
    for (let r = 0; r < CROWN_GRID.length; r++) {
      for (let c = 0; c < 7; c++) {
        const ch = CROWN_GRID[r][c];
        if (ch === ".") continue;
        ctx.fillStyle = "#04050e";
        ctx.fillRect(x0 + c * sc + 1, y0 + r * sc + 1, sc, sc);
        ctx.fillStyle = ch === "2" ? "#ffffff" : (ch === "3" ? "#ff3370" : "#fde047");
        ctx.fillRect(x0 + c * sc, y0 + r * sc, sc, sc);
      }
    }
  }

  // Scudo Quantico Pixel 7x8 centrato in (cx, cy)
  const SHIELD_GRID = [
    ".11111.",
    "1222221",
    "1233321",
    "1232221",
    ".12221.",
    "..121..",
    "...1..."
  ];

  function drawPixelShieldBadge(ctx, cx, cy, scale, timeMs) {
    const sc = Math.max(2, Math.floor(scale || 2));
    const x0 = Math.floor(cx - (7 * sc) / 2);
    const y0 = Math.floor(cy - (7 * sc) / 2);
    const diag = (typeof timeMs === "number" && (timeMs % 2200) < 550)
      ? Math.floor(((timeMs % 2200) / 550) * 14) - 2
      : -99;
    for (let r = 0; r < SHIELD_GRID.length; r++) {
      for (let c = 0; c < 7; c++) {
        const ch = SHIELD_GRID[r][c];
        if (ch === ".") continue;
        ctx.fillStyle = "#04050e";
        ctx.fillRect(x0 + c * sc + 1, y0 + r * sc + 1, sc, sc);
        if (r + c === diag) {
          ctx.fillStyle = "#ffffff";
        } else {
          ctx.fillStyle = ch === "1" ? "#12f29d" : (ch === "2" ? "#0b6e69" : "#a7f3d0");
        }
        ctx.fillRect(x0 + c * sc, y0 + r * sc, sc, sc);
      }
    }
  }

  // Teschio Pixel 7x7 per piloti eliminati
  const SKULL_GRID = [
    ".11111.",
    "1111111",
    "1.111.1",
    "111.111",
    ".11111.",
    ".1.1.1."
  ];

  function drawPixelSkull(ctx, cx, cy, scale) {
    const sc = Math.max(2, Math.floor(scale || 2));
    const x0 = Math.floor(cx - (7 * sc) / 2);
    const y0 = Math.floor(cy - (6 * sc) / 2);
    for (let r = 0; r < SKULL_GRID.length; r++) {
      for (let c = 0; c < 7; c++) {
        if (SKULL_GRID[r][c] === ".") continue;
        ctx.fillStyle = "#04050e";
        ctx.fillRect(x0 + c * sc + 1, y0 + r * sc + 1, sc, sc);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(x0 + c * sc, y0 + r * sc, sc, sc);
      }
    }
  }

  // Cuore Pixel 7x6 con contorno scuro nitido
  const HEART_GRID = [
    ".11.11.",
    "1211111",
    "1111111",
    ".11111.",
    "..111..",
    "...1..."
  ];

  function drawPixelHeart(ctx, x, y, scale, filled, optsOrCrit) {
    const opts = (typeof optsOrCrit === "object" && optsOrCrit !== null)
      ? optsOrCrit
      : { critical: !!optsOrCrit };
    const pulseScale = typeof opts.pulseScale === "number" ? opts.pulseScale : 1;
    const healGlow = typeof opts.healGlow === "number" ? Math.max(0, Math.min(1, opts.healGlow)) : 0;
    const flashWhite = !!opts.flashWhite;
    const criticalTint = !!opts.critical;
    const pivotX = x + 3.5 * scale;
    const pivotY = y + 3 * scale;
    const needTransform = pulseScale !== 1;

    ctx.save();
    if (needTransform) {
      ctx.translate(pivotX, pivotY);
      ctx.scale(pulseScale, pulseScale);
      ctx.translate(-pivotX, -pivotY);
    }

    if (healGlow > 0.04) {
      ctx.fillStyle = "#12f29d";
      ctx.globalAlpha = healGlow * 0.52;
      for (let r = 0; r < HEART_GRID.length; r++) {
        for (let c = 0; c < 7; c++) {
          if (HEART_GRID[r][c] === ".") continue;
          ctx.fillRect(Math.floor(x + (c - 0.5) * scale), Math.floor(y + (r - 0.5) * scale), scale * 2, scale * 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    for (let r = 0; r < HEART_GRID.length; r++) {
      for (let c = 0; c < 7; c++) {
        const ch = HEART_GRID[r][c];
        if (ch === ".") continue;
        const pxX = Math.floor(x + c * scale);
        const pxY = Math.floor(y + r * scale);
        ctx.fillStyle = "#04050e";
        ctx.fillRect(pxX + 1, pxY + 1, scale, scale);
        if (flashWhite) {
          ctx.fillStyle = "#ffffff";
        } else if (!filled) {
          ctx.fillStyle = "#232b4d";
        } else if (healGlow > 0.35) {
          ctx.fillStyle = ch === "2" ? "#ecfdf5" : "#34d399";
        } else if (criticalTint) {
          ctx.fillStyle = ch === "2" ? "#fff3b0" : "#ff9f1c";
        } else {
          ctx.fillStyle = ch === "2" ? "#ffd6e4" : "#ff2a6d";
        }
        ctx.fillRect(pxX, pxY, scale, scale);
      }
    }
    ctx.restore();
  }

  function drawBrokenHeartHalf(ctx, cx, cy, scale, side, rotRad, alpha, flashWhite) {
    const sc = scale || 2;
    const isLeft = side < 0;
    const offsetCol = isLeft ? 1.8 : 4.8;
    ctx.save();
    ctx.globalAlpha = typeof alpha === "number" ? Math.max(0, Math.min(1, alpha)) : 1;
    ctx.translate(Math.round(cx), Math.round(cy));
    if (rotRad) ctx.rotate(rotRad);
    for (let r = 0; r < HEART_GRID.length; r++) {
      const splitCol = r % 2 === 0 ? 3 : 2;
      for (let c = 0; c < 7; c++) {
        const ch = HEART_GRID[r][c];
        if (ch === ".") continue;
        if (isLeft && c > splitCol) continue;
        if (!isLeft && c <= splitCol) continue;
        const isFractureEdge = isLeft ? (c === splitCol) : (c === splitCol + 1);
        const pxX = Math.floor((c - offsetCol) * sc);
        const pxY = Math.floor((r - 3) * sc);
        ctx.fillStyle = "#04050e";
        ctx.fillRect(pxX + 1, pxY + 1, sc, sc);
        if (flashWhite) {
          ctx.fillStyle = "#ffffff";
        } else if (isFractureEdge) {
          ctx.fillStyle = r % 2 === 0 ? "#fff1f2" : "#9f1239";
        } else {
          ctx.fillStyle = ch === "2" ? "#ffd6e4" : "#ff2a6d";
        }
        ctx.fillRect(pxX, pxY, sc, sc);
      }
    }
    ctx.restore();
  }

  // Palette dinamica del Nucleo Supernova in base al modificatore o alla Mega Domanda
  function resolveCoreTheme(heat, exploding, mode) {
    if (exploding) {
      return {
        spec: "#ffffff",
        core: "#fff3b0",
        mid: "#ff2a6d",
        outer: "#7f052a",
        rim: "#3b0214",
        spark: "#ffe45e",
        aura: "rgba(255, 42, 109, 0.28)"
      };
    }
    if (mode === "mega") {
      const urgent = heat > 0.76;
      return {
        spec: "#ffffff",
        core: urgent ? "#fff3b0" : "#fef08a",
        mid: urgent ? "#ff5400" : "#f59e0b",
        outer: urgent ? "#9e0b3b" : "#7e22ce",
        rim: "#3b0764",
        spark: "#ffe45e",
        aura: urgent ? "rgba(255, 84, 0, 0.26)" : "rgba(255, 228, 94, 0.25)"
      };
    }
    if (mode === "freeze") {
      return {
        spec: "#ffffff",
        core: "#cffafe",
        mid: "#38bdf8",
        outer: "#0369a1",
        rim: "#082f49",
        spark: "#a5f3fc",
        aura: "rgba(103, 232, 249, 0.22)"
      };
    }
    if (mode === "turbo") {
      return {
        spec: "#ffffff",
        core: "#fef08a",
        mid: "#ff6b00",
        outer: "#c21850",
        rim: "#4c0519",
        spark: "#ff9f1c",
        aura: "rgba(255, 140, 36, 0.24)"
      };
    }
    if (mode === "critical") {
      return {
        spec: "#ffd6e4",
        core: "#ff4d79",
        mid: "#be123c",
        outer: "#4c0519",
        rim: "#1f020b",
        spark: "#ff3370",
        aura: "rgba(255, 51, 112, 0.28)"
      };
    }
    if (mode === "stealth") {
      return {
        spec: "#e2e8f0",
        core: "#94a3b8",
        mid: "#475569",
        outer: "#1e293b",
        rim: "#0f172a",
        spark: "#64748b",
        aura: "rgba(148, 163, 184, 0.16)"
      };
    }
    if (mode === "gold") {
      return {
        spec: "#ffffff",
        core: "#fef08a",
        mid: "#eab308",
        outer: "#047857",
        rim: "#064e3b",
        spark: "#12f29d",
        aura: "rgba(255, 228, 94, 0.20)"
      };
    }
    if (heat > 0.72) {
      return {
        spec: "#ffffff",
        core: "#fff3b0",
        mid: "#ff2a6d",
        outer: "#9e0b3b",
        rim: "#45041a",
        spark: "#ffc425",
        aura: "rgba(255, 42, 109, 0.25)"
      };
    }
    if (heat > 0.38) {
      return {
        spec: "#ffffff",
        core: "#fde047",
        mid: "#fb5607",
        outer: "#9a3412",
        rim: "#431407",
        spark: "#fde047",
        aura: "rgba(251, 86, 7, 0.20)"
      };
    }
    return {
      spec: "#ffffff",
      core: "#67e8f9",
      mid: "#2563eb",
      outer: "#1e3a8a",
      rim: "#0f1d4d",
      spark: "#22e6ff",
      aura: "rgba(34, 230, 255, 0.16)"
    };
  }

  // Hash deterministico veloce per archi elettrici pixel-art coerenti a step discreti (~15fps)
  function stepHash(seedA, seedB) {
    const n = Math.sin(seedA * 127.1 + seedB * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  // Arco elettrico pixelato a zig-zag (5 segmenti con ombra e punti nodali luminosi)
  function drawPixelLightningArc(ctx, x1, y1, x2, y2, px, colMain, colCore, seed) {
    const block = Math.max(2, Math.round(px || 3));
    const mainC = colMain || "#22e6ff";
    const coreC = colCore || "#ffffff";
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const perpX = -dy / dist;
    const perpY = dx / dist;
    const segs = 5;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const jitterAmp = (i === 0 || i === segs) ? 0 : Math.min(18, dist * 0.24) * Math.sin(u * Math.PI);
      const offset = (stepHash(seed + i * 3.1, i * 11.7) - 0.5) * 2 * jitterAmp;
      pts.push({
        x: x1 + dx * u + perpX * offset,
        y: y1 + dy * u + perpY * offset
      });
    }

    ctx.save();
    for (let s = 0; s < segs; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      const sDist = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
      const steps = Math.max(2, Math.ceil(sDist / block));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const bx = Math.round((a.x + (b.x - a.x) * t) / block) * block;
        const by = Math.round((a.y + (b.y - a.y) * t) / block) * block;
        ctx.fillStyle = "#04050e";
        ctx.fillRect(bx - Math.floor(block / 2) + 1, by - Math.floor(block / 2) + 1, block, block);
        ctx.fillStyle = (k === 0 || k === steps || (s % 2 === 1 && k === Math.floor(steps / 2))) ? coreC : mainC;
        ctx.fillRect(bx - Math.floor(block / 2), by - Math.floor(block / 2), block, block);
      }
    }
    ctx.restore();
  }

  // Disegna il Nucleo Supernova al centro (vivo, elastico, elettrico e con sguardo direzionale!)
  function drawSupernovaCore(ctx, cx, cy, heat, timeMs, exploding, opts) {
    const o = opts || {};
    const mode = o.mode || "normal"; // normal | mega | freeze | turbo | critical | stealth | gold
    const dir = o.direction || 1;
    const speedMult = o.speedMult || 1.0;
    const kickElapsed = typeof o.kickElapsedMs === "number" ? o.kickElapsedMs : -1;
    const explodeElapsed = typeof o.explosionElapsedMs === "number"
      ? o.explosionElapsedMs
      : (exploding ? 250 : -1);

    // Battito elastico "lub-dub" sincronizzato al calore
    const beatFreq = mode === "freeze" ? 0.72 : (mode === "turbo" ? 2.65 : (0.95 + heat * 2.35));
    const bp = ((timeMs * 0.001 * beatFreq) % 1 + 1) % 1;
    const lub = bp < 0.16 ? Math.sin((bp / 0.16) * Math.PI) : 0;
    const dub = (bp >= 0.23 && bp < 0.37) ? Math.sin(((bp - 0.23) / 0.14) * Math.PI) * 0.65 : 0;
    const beat = lub + dub;
    let coreSX = 1 + beat * (0.035 + heat * 0.075);
    let coreSY = 1 + beat * (0.025 + heat * 0.055) - (bp >= 0.16 && bp < 0.23 ? 0.03 : 0);

    // Pop reattivo al passaggio bomba
    if (kickElapsed >= 0 && kickElapsed < 240) {
      const kt = kickElapsed / 240;
      const kPop = Math.sin(kt * Math.PI) * (1 - kt * 0.3);
      coreSX *= (1 + kPop * 0.13);
      coreSY *= (1 - kPop * 0.08);
    }

    // Sotto-fasi di detonazione (implosione -> super-espansione bianca/oro -> assestamento)
    let isWhiteFlashBurst = false;
    let showCracks = false;
    if (exploding && explodeElapsed >= 0) {
      if (explodeElapsed < 55) {
        const u = explodeElapsed / 55;
        coreSX = 1 - u * 0.28;
        coreSY = 1 - u * 0.28;
      } else if (explodeElapsed < 165) {
        const u = (explodeElapsed - 55) / 110;
        const swell = Math.sin(u * Math.PI * 0.65);
        coreSX = 0.78 + swell * 0.58;
        coreSY = 0.78 + swell * 0.58;
        isWhiteFlashBurst = explodeElapsed < 155;
      } else {
        const u = Math.min(1, (explodeElapsed - 165) / 900);
        const damp = Math.cos(u * Math.PI * 4) * (1 - u) * 0.12;
        coreSX = 1 + damp;
        coreSY = 1 - damp;
        showCracks = explodeElapsed < 950;
      }
    }

    const pulseSpeed = mode === "freeze" ? 0.004 : (mode === "turbo" ? 0.018 : (0.006 + heat * 0.024));
    const pulse = Math.sin(timeMs * pulseSpeed);
    const shakeAmp = exploding && explodeElapsed < 480
      ? (1 - explodeElapsed / 480) * 9
      : ((mode === "mega" && heat > 0.7) ? 6 : (heat > 0.45 ? heat * 7.5 : (mode === "turbo" ? 2.5 : 0)));
    const jitterX = shakeAmp > 0 ? Math.round((Math.random() - 0.5) * shakeAmp) : 0;
    const jitterY = shakeAmp > 0 ? Math.round((Math.random() - 0.5) * shakeAmp) : 0;
    const x = 0;
    const y = 0;

    const pal = resolveCoreTheme(heat, exploding, mode);
    const px = 4; // dimensione blocchi pixel
    const extraBlocks = mode === "mega" ? 1.4 : (mode === "critical" ? 0.8 : 0);
    const baseRadiusBlocks = Math.round(7 + heat * 3 + extraBlocks + pulse * 0.9);

    ctx.save();
    ctx.translate(Math.floor(cx + jitterX), Math.floor(cy + jitterY));
    ctx.scale(coreSX, coreSY);

    // Alone pixelato a gradini dietro al nucleo
    const haloPx = (baseRadiusBlocks + 6) * px;
    ctx.fillStyle = isWhiteFlashBurst ? "rgba(255, 255, 255, 0.45)" : pal.aura;
    ctx.fillRect(x - haloPx, y - Math.floor(haloPx * 0.65), haloPx * 2, Math.floor(haloPx * 1.3));
    ctx.fillRect(x - Math.floor(haloPx * 0.65), y - haloPx, Math.floor(haloPx * 1.3), haloPx * 2);

    // Anello radar sonar extra in modalità miccia nascosta
    if (mode === "stealth") {
      const sonarPhase = ((timeMs * 0.04) % 36);
      const sr = (baseRadiusBlocks + 2) * px + Math.floor(sonarPhase);
      ctx.fillStyle = "rgba(148, 163, 184, " + Math.max(0, (1 - sonarPhase / 36) * 0.45).toFixed(2) + ")";
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        ctx.fillRect(
          Math.round((x + Math.cos(a) * sr) / px) * px,
          Math.round((y + Math.sin(a) * sr) / px) * px,
          px,
          px
        );
      }
    }

    // Doppio anello gravitazionale pixelato rotante
    const ringR = (baseRadiusBlocks + 4) * px;
    const spinRate = 0.0018 * (1 + heat * 2) * Math.min(2.4, Math.max(0.45, speedMult)) * dir;
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + timeMs * spinRate;
      const rx = Math.round((x + Math.cos(ang) * ringR) / px) * px;
      const ry = Math.round((y + Math.sin(ang) * ringR * 0.72) / px) * px;
      ctx.fillStyle = (i % 3 === 0) ? pal.spark : pal.mid;
      ctx.fillRect(rx, ry, px, px);
    }

    // Secondo anello inclinato ad alta energia per Mega Domanda / Turbo / Critica / Alta Tensione
    if (mode === "mega" || mode === "turbo" || mode === "critical" || heat > 0.58) {
      const ringR2 = (baseRadiusBlocks + 6) * px;
      for (let j = 0; j < 12; j++) {
        const ang2 = (j / 12) * Math.PI * 2 - timeMs * spinRate * 1.35;
        const rx2 = Math.round((x + Math.cos(ang2) * ringR2 * 0.78) / px) * px;
        const ry2 = Math.round((y + Math.sin(ang2) * ringR2) / px) * px;
        ctx.fillStyle = (j % 2 === 0) ? pal.core : pal.spark;
        ctx.fillRect(rx2, ry2, px, px);
      }
    }

    // Archi elettrici pixel tra la superficie della stella e l'anello gravitazionale
    if (!exploding && (heat > 0.44 || mode === "turbo" || mode === "critical" || mode === "mega")) {
      const arcStep = Math.floor(timeMs / 65);
      const arcCount = (heat > 0.76 || mode === "critical" || mode === "mega") ? 4 : 2;
      const rInner = baseRadiusBlocks * px - 2;
      const rOuter = ringR + 4;
      for (let aIdx = 0; aIdx < arcCount; aIdx++) {
        const ang = stepHash(arcStep, aIdx * 7 + 3) * Math.PI * 2;
        const x1 = Math.cos(ang) * rInner;
        const y1 = Math.sin(ang) * rInner;
        const x2 = Math.cos(ang + (stepHash(arcStep, aIdx * 13) - 0.5) * 0.45) * rOuter;
        const y2 = Math.sin(ang + (stepHash(arcStep, aIdx * 13) - 0.5) * 0.45) * (rOuter * 0.78);
        drawPixelLightningArc(ctx, x1, y1, x2, y2, 3, pal.spark, "#ffffff", arcStep * 17 + aIdx * 29);
      }
    }

    // Aculei solari / Raggi Quasar (si allungano col calore o brillano in Mega Domanda)
    const spikeLen = mode === "mega"
      ? Math.round(4 + Math.abs(pulse) * 3)
      : Math.round(2 + heat * 4 + (mode === "critical" ? 1 : 0));
    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [-1, 1], [1, -1], [-1, -1]
    ];
    dirs.forEach(function (d, idx) {
      const isDiag = d[0] !== 0 && d[1] !== 0;
      const maxS = isDiag ? Math.max(1, spikeLen - 1) : spikeLen;
      for (let s = 1; s <= maxS; s++) {
        const dist = baseRadiusBlocks + s;
        const sx = x + d[0] * dist * px;
        const sy = y + d[1] * dist * px;
        ctx.fillStyle = (isWhiteFlashBurst || s === maxS) ? pal.spec : ((idx % 2 === 0) ? pal.core : pal.spark);
        ctx.fillRect(sx - px / 2, sy - px / 2, px, px);
      }
    });

    // Corpo circolare a griglia pixelata (4 fasce cromatiche + convezione plasma + riflesso)
    const r2 = baseRadiusBlocks * baseRadiusBlocks;
    for (let gx = -baseRadiusBlocks; gx <= baseRadiusBlocks; gx++) {
      for (let gy = -baseRadiusBlocks; gy <= baseRadiusBlocks; gy++) {
        const d2 = gx * gx + gy * gy;
        if (d2 <= r2) {
          if (isWhiteFlashBurst) {
            ctx.fillStyle = d2 > r2 * 0.56 ? "#fff3b0" : "#ffffff";
          } else {
            const plasmaWave = (Math.sin(gx * 0.65 + timeMs * 0.004 * dir) + Math.cos(gy * 0.65 - timeMs * 0.003)) * 0.065;
            const effRatio = (d2 / r2) + plasmaWave;
            if (effRatio > 0.78) ctx.fillStyle = pal.rim;
            else if (effRatio > 0.52) ctx.fillStyle = pal.outer;
            else if (effRatio > 0.22) ctx.fillStyle = pal.mid;
            else ctx.fillStyle = pal.core;

            // Riflesso pixel in alto a sinistra
            if (gx >= -5 && gx <= -3 && gy >= -6 && gy <= -4 && d2 <= r2 * 0.62) {
              ctx.fillStyle = pal.spec;
            }
          }
          ctx.fillRect(x + gx * px - px / 2, y + gy * px - px / 2, px, px);
        }
      }
    }

    // Crepe incandescenti post-esplosione sulla superficie
    if (showCracks) {
      const crackDirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      const crackAlpha = Math.max(0.25, 1 - (explodeElapsed - 155) / 800);
      ctx.save();
      ctx.globalAlpha = crackAlpha;
      crackDirs.forEach(function (cd, ci) {
        for (let k = 2; k <= baseRadiusBlocks - 1; k++) {
          const jag = (k + ci) % 2 === 0 ? 0 : 2;
          ctx.fillStyle = k < baseRadiusBlocks - 2 ? "#fff3b0" : "#ff2a6d";
          ctx.fillRect(cd[0] * k * 3 + jag - 1, cd[1] * k * 3 - 1, 3, 3);
        }
      });
      ctx.restore();
    }

    // Sbuffi laterali di vapore ad alta pressione (heat > 0.76)
    if (!exploding && heat > 0.76 && mode !== "freeze" && mode !== "stealth") {
      for (let side = -1; side <= 1; side += 2) {
        const vp = ((timeMs + (side > 0 ? 160 : 0)) % 320) / 320;
        const vx0 = side * (baseRadiusBlocks * px + 6);
        const vy0 = -10;
        const vAlpha = Math.max(0, 1 - vp);
        ctx.save();
        ctx.globalAlpha = vAlpha;
        for (let pf = 0; pf < 3; pf++) {
          const dist = vp * 16 + pf * 4;
          ctx.fillStyle = pf === 0 ? "#ffe45e" : "#e2e8f0";
          ctx.fillRect(Math.round(vx0 + side * dist) - 2, Math.round(vy0 - vp * 8 - pf * 2), 4, 4);
        }
        ctx.restore();
      }
    }

    // Corona dorata gigante sopra il Nucleo durante la MEGA DOMANDA!
    if (mode === "mega") {
      drawPixelCrown(ctx, x, y - (baseRadiusBlocks + 5) * px, 4);
    } else if (mode === "critical") {
      // Cornini pixel di pericolo per Bomba -2 Vite
      ctx.fillStyle = "#ffe45e";
      ctx.fillRect(x - 18, y - baseRadiusBlocks * px - 8, 6, 8);
      ctx.fillRect(x - 22, y - baseRadiusBlocks * px - 14, 6, 6);
      ctx.fillRect(x + 12, y - baseRadiusBlocks * px - 8, 6, 8);
      ctx.fillRect(x + 16, y - baseRadiusBlocks * px - 14, 6, 6);
    }

    // Sguardo direzionale verso il giocatore attivo & blink naturale
    const lx = Math.max(-1, Math.min(1, o.lookX || 0));
    const ly = Math.max(-1, Math.min(1, o.lookY || 0));
    const fx = x + Math.round(lx * 3);
    const fy = y + Math.round(ly * 2.5);
    const pupX = Math.round(lx * 1.6);
    const pupY = Math.round(ly * 1.4);
    const coreBlink = !exploding && heat < 0.42 && mode === "normal" && (((timeMs % 4300) + 4300) % 4300 > 4160);

    // Espressione facciale pixel sul Nucleo Supernova!
    ctx.fillStyle = "#060712";
    if (exploding || heat > 0.82) {
      // Occhi X _ X nel panico!
      ctx.fillRect(fx - 14, fy - 8, 4, 4);
      ctx.fillRect(fx - 6, fy - 8, 4, 4);
      ctx.fillRect(fx - 10, fy - 4, 4, 4);
      ctx.fillRect(fx - 14, fy, 4, 4);
      ctx.fillRect(fx - 6, fy, 4, 4);

      ctx.fillRect(fx + 6, fy - 8, 4, 4);
      ctx.fillRect(fx + 14, fy - 8, 4, 4);
      ctx.fillRect(fx + 10, fy - 4, 4, 4);
      ctx.fillRect(fx + 6, fy, 4, 4);
      ctx.fillRect(fx + 14, fy, 4, 4);

      ctx.fillRect(fx - 8, fy + 9, 16, 7);
      ctx.fillStyle = "#ff2a6d";
      ctx.fillRect(fx - 4, fy + 11, 8, 3);
    } else if (mode === "mega") {
      // Occhi stellari ★ _ ★ nitidi da Jackpot!
      ctx.fillStyle = "#160729";
      ctx.fillRect(fx - 15, fy - 7, 10, 10);
      ctx.fillRect(fx + 5, fy - 7, 10, 10);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(fx - 11 + pupX, fy - 6 + pupY, 2, 8);
      ctx.fillRect(fx - 14 + pupX, fy - 3 + pupY, 8, 2);
      ctx.fillRect(fx - 12 + pupX, fy - 4 + pupY, 4, 4);
      ctx.fillRect(fx + 9 + pupX, fy - 6 + pupY, 2, 8);
      ctx.fillRect(fx + 6 + pupX, fy - 3 + pupY, 8, 2);
      ctx.fillRect(fx + 8 + pupX, fy - 4 + pupY, 4, 4);
      // Sorriso entusiasta
      ctx.fillStyle = "#160729";
      ctx.fillRect(fx - 8, fy + 7, 16, 3);
      ctx.fillRect(fx - 6, fy + 10, 12, 3);
      ctx.fillStyle = "#ff5470";
      ctx.fillRect(fx - 4, fy + 10, 8, 2);
    } else if (mode === "stealth") {
      // Visore radar tattico
      ctx.fillStyle = "#04060f";
      ctx.fillRect(fx - 16, fy - 6, 32, 9);
      const scanX = Math.round(Math.sin(timeMs * 0.005) * 10);
      ctx.fillStyle = "#ff3370";
      ctx.fillRect(fx + scanX - 3, fy - 4, 6, 5);
      ctx.fillStyle = "#04060f";
      ctx.fillRect(fx - 6, fy + 9, 12, 3);
    } else if (mode === "freeze") {
      // Occhi infreddoliti e bocca tremante
      ctx.fillRect(fx - 13, fy - 4, 8, 4);
      ctx.fillRect(fx + 5, fy - 4, 8, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(fx - 11 + pupX, fy - 4 + pupY, 3, 2);
      ctx.fillRect(fx + 7 + pupX, fy - 4 + pupY, 3, 2);
      ctx.fillStyle = "#060712";
      ctx.fillRect(fx - 8, fy + 8, 4, 3);
      ctx.fillRect(fx - 4, fy + 6, 4, 3);
      ctx.fillRect(fx, fy + 8, 4, 3);
      ctx.fillRect(fx + 4, fy + 6, 4, 3);
    } else if (mode === "turbo" || mode === "critical") {
      // Sopracciglia aggrottate > _ < da boss arcade!
      ctx.fillRect(fx - 14, fy - 8, 5, 3);
      ctx.fillRect(fx - 9, fy - 6, 5, 3);
      ctx.fillRect(fx + 9, fy - 8, 5, 3);
      ctx.fillRect(fx + 4, fy - 6, 5, 3);
      ctx.fillRect(fx - 12, fy - 3, 6, 6);
      ctx.fillRect(fx + 6, fy - 3, 6, 6);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(fx - 10 + pupX, fy - 2 + pupY, 3, 3);
      ctx.fillRect(fx + 8 + pupX, fy - 2 + pupY, 3, 3);
      ctx.fillStyle = "#060712";
      ctx.fillRect(fx - 8, fy + 8, 16, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(fx - 6, fy + 8, 3, 2);
      ctx.fillRect(fx + 3, fy + 8, 3, 2);
    } else {
      // Occhi pixel vigili che seguono il giocatore di turno (con blink naturale)
      if (coreBlink) {
        ctx.fillRect(fx - 12, fy - 2, 6, 2);
        ctx.fillRect(fx + 6, fy - 2, 6, 2);
      } else {
        ctx.fillRect(fx - 12, fy - 6, 6, 8);
        ctx.fillRect(fx + 6, fy - 6, 6, 8);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(fx - 11 + pupX, fy - 4 + pupY, 3, 3);
        ctx.fillRect(fx + 7 + pupX, fy - 4 + pupY, 3, 3);
      }

      ctx.fillStyle = "#060712";
      if (heat > 0.45) {
        // Bocca tesa a zig-zag + goccia di sudore pixel!
        ctx.fillRect(fx - 8, fy + 8, 4, 4);
        ctx.fillRect(fx - 4, fy + 6, 4, 4);
        ctx.fillRect(fx, fy + 8, 4, 4);
        ctx.fillRect(fx + 4, fy + 6, 4, 4);
        ctx.fillStyle = "#67e8f9";
        ctx.fillRect(fx + 17, fy - 10 + Math.floor((timeMs * 0.015) % 6), 4, 6);
      } else {
        ctx.fillRect(fx - 6, fy + 7, 12, 3);
      }
    }

    ctx.restore();
  }

  // ==================== RAID BOSS 2D PIXEL-ART A 3 FASI EVOLUTIVE ====================
  function drawRaidBossCore(ctx, cx, cy, timeMs, bossOpts) {
    const o = bossOpts || {};
    const phase = o.phase >= 3 ? 3 : (o.phase === 2 ? 2 : 1);
    const heat = Math.max(0, Math.min(1, o.heat || 0));
    const hitElapsed = typeof o.hitElapsedMs === "number" ? o.hitElapsedMs : -1;
    const isHit = hitElapsed >= 0 && hitElapsed < 340;
    const hitFlashWhite = hitElapsed >= 0 && hitElapsed < 135 && (Math.floor(hitElapsed / 35) % 2 === 0);
    const defeated = !!o.defeated;
    const explodeElapsed = typeof o.explodeElapsedMs === "number" ? o.explodeElapsedMs : -1;

    const pal = phase === 3
      ? {
          armorDark: "#1f020b",
          armorMid: "#881337",
          armorRim: "#e11d48",
          coreGlow: "#fff3b0",
          accent: "#ff2a6d",
          eye: "#ffe45e",
          aura: "rgba(255, 42, 109, 0.28)"
        }
      : (phase === 2
        ? {
            armorDark: "#3b0764",
            armorMid: "#7c2d12",
            armorRim: "#ea580c",
            coreGlow: "#ff9f1c",
            accent: "#ffe45e",
            eye: "#ff3370",
            aura: "rgba(255, 159, 28, 0.24)"
          }
        : {
            armorDark: "#1e1b4b",
            armorMid: "#3730a3",
            armorRim: "#4f46e5",
            coreGlow: "#38bdf8",
            accent: "#c084fc",
            eye: "#38bdf8",
            aura: "rgba(79, 70, 229, 0.22)"
          });

    // Rinculo direzionale + squash su colpo ricevuto
    let bx = cx;
    let by = cy;
    let scaleX = 1 + Math.sin(timeMs * (phase >= 3 ? 0.014 : 0.006)) * (phase >= 3 ? 0.05 : 0.025);
    let scaleY = 1 - Math.sin(timeMs * (phase >= 3 ? 0.014 : 0.006)) * (phase >= 3 ? 0.03 : 0.02);
    if (isHit) {
      const ht = hitElapsed / 340;
      const recoil = Math.sin(Math.min(1, ht * 1.7) * Math.PI) * (1 - ht * 0.45) * 11;
      bx += Math.round((o.hitDirX || 0) * recoil + (Math.random() - 0.5) * (1 - ht) * 5);
      by += Math.round((o.hitDirY || 0) * recoil + (Math.random() - 0.5) * (1 - ht) * 5);
      const sq = Math.sin(Math.min(1, ht * 2.2) * Math.PI) * (1 - ht);
      scaleX *= (1 + sq * 0.16);
      scaleY *= (1 - sq * 0.14);
    } else if (defeated && explodeElapsed >= 0 && explodeElapsed < 600) {
      bx += Math.round((Math.random() - 0.5) * 8);
      by += Math.round((Math.random() - 0.5) * 8);
    } else if (phase >= 3) {
      bx += Math.round((Math.random() - 0.5) * 2.4);
      by += Math.round((Math.random() - 0.5) * 2.4);
    }

    const px = 4;
    const rBlocks = 10;

    ctx.save();
    ctx.translate(Math.round(bx), Math.round(by));
    ctx.scale(scaleX, scaleY);

    // Alone di energia del Boss
    const halo = 56;
    ctx.fillStyle = hitFlashWhite ? "rgba(255, 255, 255, 0.35)" : pal.aura;
    ctx.fillRect(-halo, -Math.floor(halo * 0.65), halo * 2, Math.floor(halo * 1.3));
    ctx.fillRect(-Math.floor(halo * 0.65), -halo, Math.floor(halo * 1.3), halo * 2);

    // Archi elettrici Boss (Fase 2: 2 archi arancioni; Fase 3: 4 archi cremisi/bianchi)
    if (!defeated && phase >= 2) {
      const arcStep = Math.floor(timeMs / 65);
      const aCnt = phase >= 3 ? 4 : 2;
      for (let i = 0; i < aCnt; i++) {
        const ang = stepHash(arcStep, i * 9 + phase * 3) * Math.PI * 2;
        const r1 = 34;
        const r2 = 52;
        drawPixelLightningArc(
          ctx,
          Math.cos(ang) * r1,
          Math.sin(ang) * r1 * 0.78,
          Math.cos(ang + 0.3) * r2,
          Math.sin(ang + 0.3) * r2 * 0.78,
          3,
          pal.accent,
          "#ffffff",
          arcStep * 23 + i * 31
        );
      }
    }

    // Piastre-scudo / Lame orbitali rotanti attorno al Boss (dentro 52px per non coprire badge/domanda!)
    const spinBase = phase >= 3 ? 0.0044 : (phase === 2 ? 0.0030 : 0.0018);
    const orbitCount = phase === 1 ? 4 : (phase === 2 ? 6 : 8);
    const orbitRx = phase === 1 ? 49 : (phase === 2 ? 50 : 52);
    const orbitRy = Math.round(orbitRx * 0.76);
    for (let k = 0; k < orbitCount; k++) {
      const ka = (k / orbitCount) * Math.PI * 2 + timeMs * spinBase;
      const kx = Math.round(Math.cos(ka) * orbitRx);
      const ky = Math.round(Math.sin(ka) * orbitRy);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(kx - 7, ky - 5, 14, 10);
      if (hitFlashWhite) {
        ctx.fillStyle = "#ffffff";
      } else if (phase === 1) {
        ctx.fillStyle = k % 2 === 0 ? pal.armorRim : pal.accent;
      } else if (phase === 2) {
        ctx.fillStyle = k % 2 === 0 ? "#ff9f1c" : "#ffe45e";
      } else {
        ctx.fillStyle = k % 2 === 0 ? "#ff2a6d" : "#fff3b0";
      }
      if (phase === 1) {
        ctx.fillRect(kx - 6, ky - 4, 12, 8);
        ctx.fillStyle = hitFlashWhite ? "#ffffff" : pal.coreGlow;
        ctx.fillRect(kx - 2, ky - 2, 4, 4);
      } else {
        // Lama dentata
        ctx.fillRect(kx - 6, ky - 3, 12, 6);
        ctx.fillRect(kx - 3, ky - 6, 6, 12);
      }
    }

    // Secondo anello interno controrotante in Fase 3
    if (phase >= 3) {
      for (let m = 0; m < 6; m++) {
        const ma = (m / 6) * Math.PI * 2 - timeMs * 0.0052;
        const mx = Math.round(Math.cos(ma) * 42);
        const my = Math.round(Math.sin(ma) * 32);
        ctx.fillStyle = hitFlashWhite ? "#ffffff" : (m % 2 === 0 ? "#ffe45e" : "#ff2a6d");
        ctx.fillRect(mx - 3, my - 3, 6, 6);
      }
    }

    // Corna corazzate / corona demoniaca superiore (compatte per non toccare la domanda)
    const hornH = phase === 1 ? 3 : (phase === 2 ? 4 : 5);
    for (let side = -1; side <= 1; side += 2) {
      for (let h = 0; h < hornH; h++) {
        const hx = side * (16 + h * 4);
        const hy = -28 - h * 4;
        ctx.fillStyle = "#04050e";
        ctx.fillRect(hx - 3, hy - 3, 8, 8);
        ctx.fillStyle = hitFlashWhite
          ? "#ffffff"
          : (h === hornH - 1 ? pal.coreGlow : (h >= hornH - 2 ? pal.accent : pal.armorDark));
        ctx.fillRect(hx - 2, hy - 2, 6, 6);
      }
    }

    // Corpo ottagonale corazzato a blocchi pixel
    for (let gx = -rBlocks; gx <= rBlocks; gx++) {
      for (let gy = -rBlocks + 1; gy <= rBlocks - 1; gy++) {
        const manh = Math.abs(gx) + Math.abs(gy);
        const d2 = gx * gx + gy * gy;
        if (d2 > 82 || manh > 13) continue;
        if (hitFlashWhite) {
          ctx.fillStyle = "#ffffff";
        } else if (phase >= 3 && d2 <= 22) {
          // Nucleo bianco-oro esposto nella corazza squarciata!
          ctx.fillStyle = d2 <= 9 ? "#ffffff" : (d2 <= 15 ? "#fff3b0" : "#ff2a6d");
        } else if (d2 > 60 || manh >= 12) {
          ctx.fillStyle = pal.armorRim;
        } else if (d2 > 34) {
          ctx.fillStyle = pal.armorMid;
        } else {
          ctx.fillStyle = pal.armorDark;
        }
        ctx.fillRect(gx * px - 2, gy * px - 2, px, px);
      }
    }

    // Vene di magma luminose (Fase 2 & Fase 3)
    if (!hitFlashWhite && phase >= 2) {
      const cracks = phase >= 3
        ? [[-6, -4], [-4, -2], [6, -4], [4, -2], [-6, 4], [-3, 3], [6, 4], [3, 3]]
        : [[-6, -2], [-4, 0], [6, -2], [4, 0], [-5, 4], [5, 4]];
      const pulseC = Math.floor(timeMs / 160) % 2 === 0;
      cracks.forEach(function (cr, idx) {
        ctx.fillStyle = (idx + (pulseC ? 1 : 0)) % 2 === 0 ? "#ffe45e" : pal.accent;
        ctx.fillRect(cr[0] * px - 2, cr[1] * px - 2, px, px);
      });
    }

    // Volto espressivo del Boss (sguardo verso il giocatore attivo, o smorfia di dolore > 0 < se colpito)
    const lx = Math.max(-1, Math.min(1, o.lookX || 0));
    const ly = Math.max(-1, Math.min(1, o.lookY || 0));
    const fx = Math.round(lx * 2.5);
    const fy = Math.round(ly * 2);
    const pupX = Math.round(lx * 1.5);
    const pupY = Math.round(ly * 1.2);

    if (defeated || isHit) {
      // Smorfia di dolore / shock (> 0 <)
      ctx.fillStyle = "#04050e";
      ctx.fillRect(-16, -8, 10, 4);
      ctx.fillRect(-12, -4, 10, 4);
      ctx.fillRect(-16, 0, 10, 4);
      ctx.fillRect(6, -8, 10, 4);
      ctx.fillRect(2, -4, 10, 4);
      ctx.fillRect(6, 0, 10, 4);
      ctx.fillStyle = hitFlashWhite ? "#ff2a6d" : "#ffffff";
      ctx.fillRect(-8, 8, 16, 10);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(-5, 10, 10, 6);
    } else {
      // 3° occhio frontale del Quasar aperto sulla fronte in Fase 3!
      if (phase >= 3) {
        ctx.fillStyle = "#04050e";
        ctx.fillRect(-4, -22, 8, 12);
        ctx.fillStyle = hitFlashWhite ? "#ffffff" : "#ffe45e";
        ctx.fillRect(-3, -20, 6, 8);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-1 + Math.round(lx), -18 + Math.round(ly), 2, 4);
      }
      // Occhi obliqui minacciosi che seguono il giocatore
      ctx.fillStyle = "#04050e";
      ctx.fillRect(fx - 17, fy - 9, 12, 8);
      ctx.fillRect(fx + 5, fy - 9, 12, 8);
      ctx.fillStyle = hitFlashWhite ? "#04050e" : pal.eye;
      ctx.fillRect(fx - 15, fy - 7, 9, 5);
      ctx.fillRect(fx + 6, fy - 7, 9, 5);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(fx - 12 + pupX, fy - 6 + pupY, 3, 3);
      ctx.fillRect(fx + 9 + pupX, fy - 6 + pupY, 3, 3);

      // Bocca dentata a fauci (si allarga da Fase 1 a Fase 3!)
      const mouthW = phase >= 3 ? 26 : (phase === 2 ? 22 : 18);
      const mouthH = phase >= 3 ? 10 : (phase === 2 ? 8 : 6);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(fx - Math.floor(mouthW / 2), fy + 8, mouthW, mouthH);
      ctx.fillStyle = pal.coreGlow;
      ctx.fillRect(fx - Math.floor(mouthW / 2) + 2, fy + 10, mouthW - 4, mouthH - 4);
      // Zanne superiori e inferiori pixelate
      ctx.fillStyle = "#ffffff";
      for (let tx = -Math.floor(mouthW / 2) + 3; tx <= Math.floor(mouthW / 2) - 5; tx += 6) {
        ctx.fillRect(fx + tx, fy + 8, 3, 3);
      }
    }

    ctx.restore();
  }

  // ==================== STELLA PIXEL 4 PUNTE, SCIE COSMETICHE & PROIETTILE BOMBA ====================
  function drawPixelStar4(ctx, cx, cy, armPx, blockPx, color, coreColor) {
    const x = Math.round(cx);
    const y = Math.round(cy);
    const arm = Math.max(2, Math.round(armPx || 6));
    const b = Math.max(1, Math.round(blockPx || 2));
    const halfB = Math.floor(b / 2);
    const mainCol = color || "#ffe45e";
    const cCol = coreColor || "#ffffff";

    ctx.save();
    // Ombra pixelata netta
    ctx.fillStyle = "#04050e";
    ctx.fillRect(x - arm + 1, y - halfB + 1, arm * 2 + b - 1, b);
    ctx.fillRect(x - halfB + 1, y - arm + 1, b, arm * 2 + b - 1);
    ctx.fillRect(x - b + 1, y - b + 1, b * 2, b * 2);

    // Bracci cardinali
    ctx.fillStyle = mainCol;
    ctx.fillRect(x - arm, y - halfB, arm * 2 + b - 1, b);
    ctx.fillRect(x - halfB, y - arm, b, arm * 2 + b - 1);
    // Nucleo luminoso
    const midArm = Math.max(b, Math.round(arm * 0.45));
    ctx.fillStyle = cCol;
    ctx.fillRect(x - midArm, y - halfB, midArm * 2 + b - 1, b);
    ctx.fillRect(x - halfB, y - midArm, b, midArm * 2 + b - 1);
    ctx.restore();
  }

  function drawTrailParticle(ctx, pt, nowMs) {
    if (!pt) return;
    const maxLife = Math.max(1, pt.maxLife || pt.life || 16);
    const alpha = Math.max(0, Math.min(1, (pt.life || 0) / maxLife));
    if (alpha <= 0.02) return;

    const tid = pt.trailId || "classic";
    const x = Math.round(pt.x);
    const y = Math.round(pt.y);
    const col = pt.color || "#22e6ff";

    ctx.save();
    ctx.globalAlpha = alpha;

    if (tid === "frost") {
      // Cristallo di ghiaccio a rombo/fiocco pixelato con nucleo bianco
      const size = alpha > 0.55 ? 6 : 4;
      const half = Math.floor(size / 2);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(x - half + 1, y - half + 1, size, size);
      ctx.fillStyle = alpha > 0.65 ? "#e0f2fe" : (alpha > 0.35 ? "#67e8f9" : "#38bdf8");
      ctx.fillRect(x - 1, y - half - 1, 2, size + 2);
      ctx.fillRect(x - half - 1, y - 1, size + 2, 2);
      ctx.fillRect(x - half, y - half, size, size);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 1, y - 1, 2, 2);
      if (pt.isGlint && alpha > 0.32) {
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        drawPixelStar4(ctx, x, y, 5, 2, "#67e8f9", "#ffffff");
      }
    } else if (tid === "solar") {
      // Lingua di fuoco pixelata con transizione termica lungo la vita
      const fireCol = alpha > 0.75
        ? "#ffe45e"
        : (alpha > 0.45 ? "#ff9f1c" : (alpha > 0.22 ? "#ff3370" : "#7c2d12"));
      const w = alpha > 0.65 ? 6 : (alpha > 0.35 ? 5 : 3);
      const h = alpha > 0.55 ? 8 : (alpha > 0.28 ? 6 : 3);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(x - Math.floor(w / 2) + 1, y - Math.floor(h / 2) + 1, w, h);
      ctx.fillStyle = fireCol;
      ctx.fillRect(x - Math.floor(w / 2), y - Math.floor(h / 2) + 1, w, Math.max(2, h - 1));
      ctx.fillRect(x - 1, y - Math.floor(h / 2) - 1, 2, h);
      if (alpha > 0.72) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x - 1, y - 1, 2, 3);
      }
    } else if (tid === "matrix") {
      // Glifo cibernetico digitale verde smeraldo (0 cavo / 1 pixelato su griglia 2px)
      const gx = Math.round(x / 2) * 2;
      const gy = Math.round(y / 2) * 2;
      const glyphCol = alpha > 0.75 ? "#b9fbc0" : (alpha > 0.42 ? "#00ffa3" : "#12f29d");
      ctx.fillStyle = "#022c22";
      ctx.fillRect(gx - 2, gy - 3, 6, 8);
      ctx.fillStyle = glyphCol;
      if (pt.glyphBit) {
        // Glifo '1'
        ctx.fillRect(gx, gy - 3, 2, 6);
        ctx.fillRect(gx - 2, gy - 1, 2, 2);
        ctx.fillRect(gx - 2, gy + 3, 6, 1);
      } else {
        // Glifo '0' cavo
        ctx.fillRect(gx - 2, gy - 3, 5, 1);
        ctx.fillRect(gx - 2, gy + 2, 5, 1);
        ctx.fillRect(gx - 2, gy - 2, 1, 4);
        ctx.fillRect(gx + 2, gy - 2, 1, 4);
      }
    } else if (tid === "rainbow") {
      // Tassello nastro prismatico + stellina a 4 punte occasionale
      const s = alpha > 0.6 ? 6 : 4;
      const hs = Math.floor(s / 2);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(x - hs + 1, y - hs + 1, s, s);
      ctx.fillStyle = col;
      ctx.fillRect(x - hs, y - hs, s, s);
      if (alpha > 0.68) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      if (pt.isStar && alpha > 0.25) {
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = Math.min(1, alpha * 1.05);
        drawPixelStar4(ctx, x, y, 6, 2, col, "#ffffff");
      }
    } else if (tid === "void") {
      // Materia oscura implosiva con bordo viola/magenta
      const outer = alpha > 0.6 ? 8 : (alpha > 0.3 ? 6 : 4);
      const ho = Math.floor(outer / 2);
      const ringCol = alpha > 0.7 ? "#f5d0fe" : (alpha > 0.4 ? "#df57f7" : "#a855f7");
      ctx.fillStyle = ringCol;
      ctx.fillRect(x - ho, y - ho, outer, outer);
      if (outer >= 6) {
        ctx.fillStyle = "#120324";
        ctx.fillRect(x - ho + 2, y - ho + 2, outer - 4, outer - 4);
      } else {
        ctx.fillStyle = "#120324";
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    } else {
      // "classic" — Plasma Base: nodo a croce (+) pixelata
      const cSize = alpha > 0.5 ? 4 : 3;
      const hc = Math.floor(cSize / 2);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(x - hc + 1, y - hc + 1, cSize, cSize);
      ctx.fillStyle = col;
      ctx.fillRect(x - hc, y - hc, cSize, cSize);
      if (alpha > 0.42) {
        ctx.fillRect(x - hc - 2, y - 1, 2, 2);
        ctx.fillRect(x + hc, y - 1, 2, 2);
        ctx.fillRect(x - 1, y - hc - 2, 2, 2);
        ctx.fillRect(x - 1, y + hc, 2, 2);
      }
      if (alpha > 0.7) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }

    ctx.restore();
  }

  function drawPassBombProjectile(ctx, x, y, angleRad, opts) {
    const o = opts || {};
    const tier = o.tier || 10;
    const tid = o.trailId || "classic";
    const kind = o.kind || "normal";
    const timeMs = typeof o.timeMs === "number" ? o.timeMs : 0;
    const sc = typeof o.scale === "number" ? o.scale : 1;
    const col = o.color || "#12f29d";

    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (sc !== 1) ctx.scale(sc, sc);

    if (kind === "boomerang") {
      // Boomerang pixelato a V rotante (common_boomerang)
      ctx.rotate(timeMs * 0.024);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(-10, -8, 12, 6);
      ctx.fillRect(-10, -8, 6, 16);
      ctx.fillRect(-6, 4, 14, 6);
      ctx.fillStyle = "#ffc425";
      ctx.fillRect(-9, -7, 10, 4);
      ctx.fillRect(-9, -7, 4, 14);
      ctx.fillRect(-5, 5, 12, 4);
      ctx.fillStyle = "#ff3370";
      ctx.fillRect(1, -7, 4, 4);
      ctx.fillRect(5, 5, 4, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-8, -6, 3, 3);
      ctx.restore();
      return;
    }

    ctx.rotate(angleRad || 0);

    if (kind === "skip") {
      // Dardo warp ciano a doppio chevron (skip_turn)
      ctx.fillStyle = "#04050e";
      ctx.fillRect(-11, -7, 16, 14);
      ctx.fillStyle = "#22e6ff";
      ctx.fillRect(2, -2, 8, 4);
      ctx.fillRect(-2, -6, 6, 4);
      ctx.fillRect(-2, 2, 6, 4);
      ctx.fillRect(-6, -8, 4, 4);
      ctx.fillRect(-6, 4, 4, 4);
      ctx.fillStyle = "#cffafe";
      ctx.fillRect(-10, -4, 6, 8);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-4, -2, 10, 4);
      ctx.restore();
      return;
    }

    // Sfera-bomba al plasma direzionale (raggio scalato per rarità)
    const r = tier >= 100 ? 9 : (tier >= 85 ? 8 : 7);
    const isVoid = tid === "void";
    const prismPal = ["#df57f7", "#ffe45e", "#22e6ff"];
    const activeCol = tier >= 100 ? prismPal[Math.floor(timeMs / 90) % 3] : col;

    // Coda direzionale opposta a angleRad con scintilla di miccia
    ctx.fillStyle = "#04050e";
    ctx.fillRect(-r - 7, -3, 8, 6);
    ctx.fillStyle = isVoid ? "#a855f7" : activeCol;
    ctx.fillRect(-r - 5, -2, 6, 4);
    ctx.fillStyle = Math.floor(timeMs / 65) % 2 === 0 ? "#ffffff" : "#ffe45e";
    ctx.fillRect(-r - 8, -2, 3, 4);

    // Ombra contorno pixelata circolare
    ctx.fillStyle = "#04050e";
    ctx.fillRect(-r + 1, -r - 1, r * 2 - 2, r * 2 + 2);
    ctx.fillRect(-r - 1, -r + 1, r * 2 + 2, r * 2 - 2);

    // Corpo sferico pixelato
    ctx.fillStyle = isVoid ? "#1a0533" : activeCol;
    ctx.fillRect(-r + 1, -r, r * 2 - 2, r * 2);
    ctx.fillRect(-r, -r + 1, r * 2, r * 2 - 2);

    // Anello interno luminoso
    const ir = Math.max(3, r - 3);
    ctx.fillStyle = isVoid ? "#df57f7" : "#ffffff";
    ctx.fillRect(-ir + 1, -ir, ir * 2 - 2, ir * 2);
    ctx.fillRect(-ir, -ir + 1, ir * 2, ir * 2 - 2);

    // Highlight speculare frontale
    ctx.fillStyle = isVoid ? "#f5d0fe" : "#ffffff";
    ctx.fillRect(1, -r + 3, 3, 3);
    if (isVoid) {
      ctx.fillStyle = "#0b0118";
      ctx.fillRect(-2, -2, 4, 4);
    }

    // Satelliti orbitali per risposte Rare / Molto Rare / Quasar
    if (tier >= 60) {
      const satCount = tier >= 85 ? 4 : 2;
      const satR = r + 5;
      for (let s = 0; s < satCount; s++) {
        const sa = timeMs * 0.015 + (s / satCount) * Math.PI * 2;
        const sx = Math.round(Math.cos(sa) * satR);
        const sy = Math.round(Math.sin(sa) * satR);
        ctx.fillStyle = s % 2 === 0 ? "#ffffff" : (tier >= 100 ? prismPal[(s + 1) % 3] : "#ffe45e");
        ctx.fillRect(sx - 2, sy - 2, 4, 4);
      }
    }

    // Punta stellata a 4 punte per Molto Rara & Quasar
    if (tier >= 85) {
      drawPixelStar4(ctx, r + 2, 0, tier >= 100 ? 6 : 5, 2, activeCol, "#ffffff");
    }

    ctx.restore();
  }

  function drawTrailPreviewCanvas(canvas, trailId, timeMs) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width || 140;
    const h = canvas.height || 30;
    const t = typeof timeMs === "number" ? timeMs : 0;
    const cy = Math.floor(h / 2);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    // Fondale spaziale scuro con 3 micro-stelle fisse
    ctx.fillStyle = "#050716";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(191, 219, 254, 0.55)";
    ctx.fillRect(14, 5, 2, 2);
    ctx.fillRect(62, h - 6, 2, 2);
    ctx.fillRect(128, 7, 2, 2);

    const palettes = {
      classic: ["#22e6ff", "#12f29d", "#ffe45e"],
      frost: ["#e0f2fe", "#67e8f9", "#38bdf8", "#ffffff"],
      solar: ["#ffe45e", "#ff9f1c", "#ff3370", "#ff5900"],
      matrix: ["#12f29d", "#4ade80", "#00ffa3", "#b9fbc0"],
      rainbow: ["#ff3370", "#ff9f1c", "#ffe45e", "#12f29d", "#22e6ff", "#df57f7"],
      void: ["#a855f7", "#df57f7", "#6d28d9", "#f5d0fe"]
    };
    const pal = palettes[trailId] || palettes.classic;
    const stepShift = Math.floor(t / 130);

    // 9 particelle animate da x=16 a x=104
    for (let i = 0; i < 9; i++) {
      const frac = i / 8;
      const px = Math.round(16 + frac * 88);
      const wave = Math.sin(frac * Math.PI * 2 + t * 0.006) * (trailId === "matrix" ? 2 : 4);
      const py = Math.round(cy + wave + (trailId === "solar" ? ((i % 2 === 0 ? -1 : 1) * 1.5) : 0));
      const life = Math.round(3 + frac * 13);
      drawTrailParticle(ctx, {
        x: px,
        y: py,
        trailId: trailId || "classic",
        color: pal[(i + stepShift) % pal.length],
        life: life,
        maxLife: 16,
        isGlint: trailId === "frost" && (i + stepShift) % 3 === 0,
        isStar: trailId === "rainbow" && (i + stepShift) % 3 === 0,
        glyphBit: (i + stepShift) % 2
      }, t);
    }

    // Testata proiettile bomba animata a x=114, y=15
    const headY = Math.round(cy + Math.sin(t * 0.006) * 1.5);
    const headColor = trailId === "classic"
      ? pal[Math.floor(t / 450) % pal.length]
      : pal[Math.floor(t / 240) % pal.length];
    drawPassBombProjectile(ctx, 114, headY, 0, {
      color: headColor,
      trailId: trailId || "classic",
      tier: trailId === "rainbow" ? 100 : (trailId === "void" ? 85 : 60),
      kind: "normal",
      timeMs: t,
      scale: 0.92
    });
  }

  // ==================== HELPER PIXEL-ART ATMOSFERE MODIFICATORI (Blocco 4, v47) ====================
  function drawPixelSnowflake(ctx, cx, cy, variant, mainCol, coreCol, alpha) {
    const x = Math.round(cx);
    const y = Math.round(cy);
    const mc = mainCol || "#67e8f9";
    const cc = coreCol || "#ffffff";
    const a = typeof alpha === "number" ? Math.max(0, Math.min(1, alpha)) : 1;
    if (a <= 0.02) return;

    ctx.save();
    ctx.globalAlpha *= a;
    if (variant === 0) {
      // 9x9 cristallo di neve ramificato con ombra pixel nitida
      const shadowCoords = [
        [0, -4], [0, 4], [-4, 0], [4, 0],
        [-3, -3], [3, -3], [-3, 3], [3, 3],
        [0, -2], [0, 2], [-2, 0], [2, 0],
        [-1, -1], [1, -1], [-1, 1], [1, 1],
        [0, 0]
      ];
      ctx.fillStyle = "#040816";
      for (let s = 0; s < shadowCoords.length; s++) {
        ctx.fillRect(x + shadowCoords[s][0] + 1, y + shadowCoords[s][1] + 1, 1, 1);
      }
      ctx.fillStyle = mc;
      // Bracci cardinali
      ctx.fillRect(x, y - 4, 1, 9);
      ctx.fillRect(x - 4, y, 9, 1);
      // Punte ramificate
      ctx.fillRect(x - 1, y - 3, 3, 1);
      ctx.fillRect(x - 1, y + 3, 3, 1);
      ctx.fillRect(x - 3, y - 1, 1, 3);
      ctx.fillRect(x + 3, y - 1, 1, 3);
      // Diagonali cristalline
      ctx.fillRect(x - 2, y - 2, 1, 1);
      ctx.fillRect(x + 2, y - 2, 1, 1);
      ctx.fillRect(x - 2, y + 2, 1, 1);
      ctx.fillRect(x + 2, y + 2, 1, 1);
      ctx.fillRect(x - 3, y - 3, 1, 1);
      ctx.fillRect(x + 3, y - 3, 1, 1);
      ctx.fillRect(x - 3, y + 3, 1, 1);
      ctx.fillRect(x + 3, y + 3, 1, 1);
      // Croce luminosa centrale
      ctx.fillStyle = cc;
      ctx.fillRect(x, y - 1, 1, 3);
      ctx.fillRect(x - 1, y, 3, 1);
    } else if (variant === 1) {
      // 7x7 diamante di ghiaccio a gradini
      ctx.fillStyle = "#040816";
      ctx.fillRect(x + 1, y - 2, 1, 1);
      ctx.fillRect(x + 1, y + 4, 1, 1);
      ctx.fillRect(x - 2, y + 1, 1, 1);
      ctx.fillRect(x + 4, y + 1, 1, 1);
      ctx.fillStyle = mc;
      ctx.fillRect(x, y - 3, 1, 1);
      ctx.fillRect(x, y + 3, 1, 1);
      ctx.fillRect(x - 3, y, 1, 1);
      ctx.fillRect(x + 3, y, 1, 1);
      ctx.fillRect(x - 1, y - 2, 3, 1);
      ctx.fillRect(x - 1, y + 2, 3, 1);
      ctx.fillRect(x - 2, y - 1, 1, 3);
      ctx.fillRect(x + 2, y - 1, 1, 3);
      ctx.fillStyle = cc;
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    } else {
      // 5x5 scintilla di brina compatta
      ctx.fillStyle = mc;
      ctx.fillRect(x - 2, y, 5, 1);
      ctx.fillRect(x, y - 2, 1, 5);
      ctx.fillStyle = cc;
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.restore();
  }

  function drawPixelTurboStreak(ctx, x, y, dx, dy, lenPx, hotCol, tailCol, alpha) {
    const a = typeof alpha === "number" ? Math.max(0, Math.min(1, alpha)) : 1;
    if (a <= 0.02) return;
    const len = Math.max(8, Math.round(lenPx || 16));
    const mag = Math.max(0.001, Math.hypot(dx, dy));
    const ux = dx / mag;
    const uy = dy / mag;
    const hCol = hotCol || "#ffe45e";
    const tCol = tailCol || "#ff8c24";
    const steps = Math.max(4, Math.min(7, Math.round(len / 3.5)));

    ctx.save();
    for (let s = steps; s >= 1; s--) {
      const f = s / steps; // 1 = coda, ~0 = vicino alla punta
      const px = Math.round(x - ux * f * len);
      const py = Math.round(y - uy * f * len);
      const bSz = f < 0.45 ? 2 : (f < 0.78 ? 2 : 1);
      ctx.globalAlpha = a * Math.max(0.14, 1 - f * 0.86);
      ctx.fillStyle = f < 0.35 ? hCol : (f < 0.72 ? tCol : "#ea580c");
      ctx.fillRect(px - (bSz > 1 ? 1 : 0), py - (bSz > 1 ? 1 : 0), bSz, bSz);
    }
    // Punta calda nitida 3x3 + cuore bianco
    const hx = Math.round(x);
    const hy = Math.round(y);
    ctx.globalAlpha = a;
    ctx.fillStyle = hCol;
    ctx.fillRect(hx - 1, hy - 1, 3, 3);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(hx, hy, 1, 1);
    ctx.restore();
  }

  // ==================== SFONDO STELLARE PARALLASSE PIXEL REATTIVO (Blocco 4, v47) ====================
  let starfieldState = {
    mood: "normal", // normal | danger | mega | freeze | turbo | stealth | reverse
    speedBoost: 1.0,
    heat: 0,
    bombSpeed: 1.0,
    direction: 1,
    modId: "",
    inArena: false,
    cx: 640,
    cy: 380,
    warpTarget: 0
  };

  function setStarfieldMood(mood) {
    if (!mood) mood = "normal";
    starfieldState.mood = mood;
    if (mood === "turbo") starfieldState.speedBoost = 3.2;
    else if (mood === "mega") starfieldState.speedBoost = 2.4;
    else if (mood === "danger") starfieldState.speedBoost = 2.1;
    else if (mood === "reverse") starfieldState.speedBoost = 1.45;
    else if (mood === "freeze") starfieldState.speedBoost = 0.38;
    else if (mood === "stealth") starfieldState.speedBoost = 0.62;
    else starfieldState.speedBoost = 1.0;
  }

  function setStarfieldTelemetry(opts) {
    if (!opts) return;
    if (opts.mood) setStarfieldMood(opts.mood);
    if (typeof opts.heat === "number") {
      starfieldState.heat = Math.max(0, Math.min(1, opts.heat));
    }
    if (typeof opts.bombSpeed === "number") {
      starfieldState.bombSpeed = Math.max(0.3, Math.min(4.0, opts.bombSpeed));
    }
    if (typeof opts.direction === "number") {
      starfieldState.direction = opts.direction < 0 ? -1 : 1;
    }
    if (typeof opts.modId === "string") {
      starfieldState.modId = opts.modId;
    }
    if (typeof opts.inArena === "boolean") {
      starfieldState.inArena = opts.inArena;
    }
    if (typeof opts.cx === "number" && isFinite(opts.cx)) starfieldState.cx = opts.cx;
    if (typeof opts.cy === "number" && isFinite(opts.cy)) starfieldState.cy = opts.cy;

    // Calcolo continuo e leggero dell'effetto warp (accelerazione bomba + picco tensione finale)
    if (starfieldState.inArena && starfieldState.mood !== "freeze" && starfieldState.mood !== "stealth") {
      const accelWarp = Math.max(0, (starfieldState.bombSpeed - 1.08) / 0.85);
      const heatWarp = starfieldState.heat > 0.62 ? (starfieldState.heat - 0.62) * 1.15 : 0;
      const turboBonus = starfieldState.mood === "turbo" ? 0.32 : 0;
      starfieldState.warpTarget = Math.max(0, Math.min(1, accelWarp + heatWarp + turboBonus));
    } else {
      starfieldState.warpTarget = 0;
    }
  }

  function initStarfield() {
    const canvas = document.getElementById("starfield-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let w = 0;
    let h = 0;
    const stars = [];
    const nebulae = [];
    const shootingStars = [];
    const shootingSparks = [];
    let curSpeed = 1.0;
    let curHeat = 0;
    let curWarp = 0;
    let nextShootAt = 0;

    function resize() {
      const vv = window.visualViewport;
      w = canvas.width = Math.max(window.innerWidth || 0, vv ? Math.ceil(vv.width) : 0) || 1280;
      h = canvas.height = Math.max(window.innerHeight || 0, vv ? Math.ceil(vv.height) : 0) || 760;
    }

    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", function () {
      setTimeout(resize, 150);
    });
    resize();

    // 240 stelle distribuite su 3 livelli di parallasse (lontane, medie, vicine luminose)
    const STAR_COLORS = ["#ffffff", "#9be7ff", "#fde047", "#ff9ebb", "#c4b5fd"];
    for (let i = 0; i < 240; i++) {
      const layer = i < 120 ? 0 : (i < 202 ? 1 : 2);
      const size = layer === 0 ? (Math.random() < 0.6 ? 1 : 2) : (layer === 1 ? 2 : 3);
      const speed = layer === 0
        ? (0.07 + Math.random() * 0.10)
        : (layer === 1 ? (0.18 + Math.random() * 0.18) : (0.34 + Math.random() * 0.24));
      stars.push({
        nx: Math.random(),
        ny: Math.random(),
        layer: layer,
        size: size,
        speed: speed,
        color: STAR_COLORS[i % STAR_COLORS.length],
        phase: Math.random() * Math.PI * 2
      });
    }

    // Palette atmosferiche RGB per cross-fade morbido tra calma, tensione, mega e modificatori
    const ATMOS = {
      calm: {
        bg: [5, 7, 20],
        nebs: [[76, 29, 149, 0.15], [14, 116, 144, 0.14], [157, 23, 77, 0.10]]
      },
      midTension: {
        bg: [10, 6, 24],
        nebs: [[146, 64, 14, 0.16], [134, 25, 143, 0.16], [159, 18, 57, 0.14]]
      },
      highTension: {
        bg: [19, 5, 18],
        nebs: [[190, 18, 60, 0.22], [154, 52, 18, 0.19], [88, 28, 135, 0.16]]
      },
      freeze: {
        bg: [3, 12, 26],
        nebs: [[8, 145, 178, 0.23], [30, 64, 175, 0.20], [56, 189, 248, 0.15]]
      },
      turbo: {
        bg: [17, 7, 6],
        nebs: [[234, 88, 12, 0.24], [180, 83, 9, 0.20], [190, 18, 60, 0.17]]
      },
      mega: {
        bg: [12, 6, 26],
        nebs: [[180, 110, 8, 0.23], [126, 34, 206, 0.22], [234, 179, 8, 0.17]]
      },
      reverse: {
        bg: [11, 5, 25],
        nebs: [[126, 34, 206, 0.23], [192, 38, 211, 0.18], [14, 116, 144, 0.14]]
      },
      stealth: {
        bg: [3, 6, 15],
        nebs: [[15, 23, 42, 0.24], [30, 41, 59, 0.18], [51, 65, 85, 0.12]]
      }
    };

    const curBg = [5, 7, 20];
    const curNebs = [
      [76, 29, 149, 0.15],
      [14, 116, 144, 0.14],
      [157, 23, 77, 0.10]
    ];

    function lerpVal(a, b, t) { return a + (b - a) * t; }

    for (let n = 0; n < 6; n++) {
      nebulae.push({
        nx: (n + 0.5) / 6 + (Math.random() - 0.5) * 0.12,
        ny: 0.16 + Math.random() * 0.68,
        r: 180 + Math.random() * 210,
        idx: n,
        dnx: (Math.random() - 0.5) * 0.00014
      });
    }

    function spawnShootingStar(nowMs, mood, heat) {
      const fromRight = Math.random() < 0.62;
      const sx = fromRight ? (w * (0.35 + Math.random() * 0.68)) : (w * (0.0 + Math.random() * 0.55));
      const sy = -10 + Math.random() * (h * 0.16);
      const speed = 6.4 + Math.random() * 3.0 + (mood === "turbo" ? 1.8 : 0);
      const ang = fromRight
        ? (Math.PI * (0.64 + Math.random() * 0.16))
        : (Math.PI * (0.20 + Math.random() * 0.16));
      let tailMain = "#22e6ff";
      if (mood === "mega") tailMain = "#ffe45e";
      else if (mood === "turbo") tailMain = "#ff9f1c";
      else if (mood === "freeze") tailMain = "#67e8f9";
      else if (mood === "reverse") tailMain = "#df57f7";
      else if (mood === "danger" || heat > 0.68) tailMain = "#ff5e9c";
      shootingStars.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        tailCol: tailMain,
        life: 36 + Math.floor(Math.random() * 24),
        maxLife: 56,
        bornAt: nowMs
      });
    }

    function loop(now) {
      if (document.body && document.body.classList.contains("render-3d")) {
        requestAnimationFrame(loop);
        return;
      }
      const mood = starfieldState.mood;
      const inArena = !!starfieldState.inArena;
      const targetHeat = inArena ? starfieldState.heat : 0;
      curHeat += (targetHeat - curHeat) * 0.05;
      curWarp += (starfieldState.warpTarget - curWarp) * 0.055;

      const dynamicSpeedBoost = inArena
        ? Math.min(4.2, Math.max(0.32, starfieldState.speedBoost + Math.max(0, starfieldState.bombSpeed - 1.0) * 0.85 + curHeat * 0.7))
        : starfieldState.speedBoost;
      curSpeed += (dynamicSpeedBoost - curSpeed) * 0.06;

      const safeW = Math.max(1, w);
      const safeH = Math.max(1, h);
      const dirSign = (inArena && starfieldState.direction < 0) ? -1 : 1;

      // Cross-fade atmosferico RGB continuo
      let tgtBg;
      let tgtNebs;
      if (mood === "freeze" || mood === "turbo" || mood === "mega" || mood === "reverse" || mood === "stealth") {
        const pal = ATMOS[mood];
        tgtBg = pal.bg;
        tgtNebs = pal.nebs;
      } else if (mood === "danger") {
        tgtBg = ATMOS.highTension.bg;
        tgtNebs = ATMOS.highTension.nebs;
      } else {
        // Interpolazione calma -> media tensione -> alta tensione
        const lowPal = curHeat < 0.5 ? ATMOS.calm : ATMOS.midTension;
        const highPal = curHeat < 0.5 ? ATMOS.midTension : ATMOS.highTension;
        const blend = curHeat < 0.5 ? (curHeat * 2) : ((curHeat - 0.5) * 2);
        tgtBg = [
          lerpVal(lowPal.bg[0], highPal.bg[0], blend),
          lerpVal(lowPal.bg[1], highPal.bg[1], blend),
          lerpVal(lowPal.bg[2], highPal.bg[2], blend)
        ];
        tgtNebs = [0, 1, 2].map(function (idx) {
          return [
            lerpVal(lowPal.nebs[idx][0], highPal.nebs[idx][0], blend),
            lerpVal(lowPal.nebs[idx][1], highPal.nebs[idx][1], blend),
            lerpVal(lowPal.nebs[idx][2], highPal.nebs[idx][2], blend),
            lerpVal(lowPal.nebs[idx][3], highPal.nebs[idx][3], blend)
          ];
        });
      }

      const bgR = Math.round(curBg[0] = lerpVal(curBg[0], tgtBg[0], 0.045));
      const bgG = Math.round(curBg[1] = lerpVal(curBg[1], tgtBg[1], 0.045));
      const bgB = Math.round(curBg[2] = lerpVal(curBg[2], tgtBg[2], 0.045));
      ctx.fillStyle = "rgb(" + bgR + "," + bgG + "," + bgB + ")";
      ctx.fillRect(0, 0, safeW, safeH);

      const nebCss = [];
      for (let k = 0; k < 3; k++) {
        curNebs[k][0] = lerpVal(curNebs[k][0], tgtNebs[k][0], 0.045);
        curNebs[k][1] = lerpVal(curNebs[k][1], tgtNebs[k][1], 0.045);
        curNebs[k][2] = lerpVal(curNebs[k][2], tgtNebs[k][2], 0.045);
        curNebs[k][3] = lerpVal(curNebs[k][3], tgtNebs[k][3], 0.045);
        nebCss.push(
          "rgba(" +
            Math.round(curNebs[k][0]) + "," +
            Math.round(curNebs[k][1]) + "," +
            Math.round(curNebs[k][2]) + "," +
            curNebs[k][3].toFixed(3) + ")"
        );
      }
      const transparentBg = "rgba(" + bgR + "," + bgG + "," + bgB + ",0)";

      for (let n = 0; n < nebulae.length; n++) {
        const nb = nebulae[n];
        nb.nx += nb.dnx * curSpeed * dirSign;
        if (nb.nx < -0.18) nb.nx = 1.18;
        if (nb.nx > 1.18) nb.nx = -0.18;
        const nbx = nb.nx * safeW;
        const nby = nb.ny * safeH;
        const g = ctx.createRadialGradient(nbx, nby, 12, nbx, nby, nb.r);
        g.addColorStop(0, nebCss[nb.idx % 3]);
        g.addColorStop(1, transparentBg);
        ctx.fillStyle = g;
        ctx.fillRect(nbx - nb.r, nby - nb.r, nb.r * 2, nb.r * 2);
      }

      // Stelle pixel 3 livelli di parallasse + scintillio a croce + warp leggero radiale/verticale
      const warpCx = inArena ? starfieldState.cx : (safeW * 0.5);
      const warpCy = inArena ? starfieldState.cy : (safeH * 0.5);
      const invH = 1 / Math.max(500, safeH);
      const maxWarpLen = curWarp > 0.08 ? Math.min(16, Math.round(curWarp * 16)) : 0;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.ny += s.speed * curSpeed * invH * (mood === "reverse" ? -0.85 : 1);
        if (s.ny >= 1) {
          s.ny -= Math.floor(s.ny);
          s.nx = Math.random();
        } else if (s.ny < 0) {
          s.ny += 1;
          s.nx = Math.random();
        }
        const sx = Math.floor(s.nx * safeW);
        const sy = Math.floor(s.ny * safeH);
        const twinkle = Math.sin(now * (0.0024 + s.layer * 0.0008) + s.phase);
        if (twinkle <= -0.68) continue;

        let col = s.color;
        if (mood === "mega" && i % 2 === 0) col = "#ffe45e";
        else if (mood === "freeze" && i % 2 === 0) col = "#a5f3fc";
        else if (mood === "turbo" && i % 3 === 0) col = "#ffb74d";
        else if (mood === "reverse" && i % 2 === 0) col = "#e879f9";
        else if ((mood === "danger" || curHeat > 0.68) && i % 3 === 0) col = "#ff7aa3";

        const baseAlpha = s.layer === 0 ? 0.52 : (s.layer === 1 ? 0.78 : 0.96);
        if (maxWarpLen > 0) {
          const depthScale = s.layer === 2 ? 1.0 : (s.layer === 1 ? 0.68 : 0.4);
          const sLen = Math.round(maxWarpLen * depthScale);
          if (sLen >= 3) {
            if (inArena) {
              const rdx = sx - warpCx;
              const rdy = sy - warpCy;
              const rDist = Math.hypot(rdx, rdy);
              if (rDist > 75) {
                const ux = rdx / rDist;
                const uy = rdy / rDist;
                const segs = sLen > 10 ? 4 : (sLen > 6 ? 3 : 2);
                ctx.fillStyle = col;
                for (let sg = 1; sg <= segs; sg++) {
                  const f = sg / segs;
                  ctx.globalAlpha = baseAlpha * (0.38 * (1 - f * 0.72));
                  ctx.fillRect(
                    Math.round(sx - ux * f * sLen),
                    Math.round(sy - uy * f * sLen),
                    s.layer === 2 ? 2 : 1,
                    s.layer === 2 ? 2 : 1
                  );
                }
              }
            } else {
              ctx.fillStyle = col;
              ctx.globalAlpha = baseAlpha * 0.34;
              ctx.fillRect(sx, sy - sLen, Math.max(1, s.size - 1), sLen);
            }
          }
        }

        ctx.globalAlpha = baseAlpha;
        ctx.fillStyle = col;
        ctx.fillRect(sx, sy, s.size, s.size);

        // Mini scintillio a croce 4 punte per stelle vicine al picco (quando non in warp)
        if (s.layer === 2 && curWarp < 0.35 && twinkle > 0.88) {
          ctx.globalAlpha = 0.75;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(sx - 2, sy + 1, 7, 1);
          ctx.fillRect(sx + 1, sy - 2, 1, 7);
        }
      }
      ctx.globalAlpha = 1;

      // Stelle cadenti multi-stadio occasionali con scia pixel e polvere stellare
      if (nextShootAt === 0) nextShootAt = now + 2200 + Math.random() * 2600;
      if (shootingStars.length < 2 && now >= nextShootAt) {
        spawnShootingStar(now, mood, curHeat);
        const minGap = mood === "mega" ? 1900 : (mood === "turbo" ? 2400 : (mood === "freeze" || mood === "stealth" ? 5600 : 3600));
        const span = mood === "mega" ? 2200 : (mood === "turbo" ? 2400 : 3900);
        nextShootAt = now + minGap + Math.random() * span;
      }

      for (let si = shootingStars.length - 1; si >= 0; si--) {
        const st = shootingStars[si];
        st.x += st.vx;
        st.y += st.vy;
        st.life--;
        const lifeFrac = Math.max(0, Math.min(1, st.life / 14));

        // Coda a 9 blocchi pixel decrescenti
        for (let t = 8; t >= 1; t--) {
          const tailAlpha = Math.max(0.05, (0.80 - t * 0.09) * lifeFrac);
          const tx = Math.round(st.x - st.vx * t * 1.15);
          const ty = Math.round(st.y - st.vy * t * 1.15);
          const tSize = t <= 2 ? 3 : (t <= 5 ? 2 : 1);
          ctx.globalAlpha = tailAlpha;
          ctx.fillStyle = t <= 1 ? "#ffffff" : st.tailCol;
          ctx.fillRect(tx, ty, tSize, tSize);
        }
        ctx.globalAlpha = lifeFrac;
        drawPixelStar4(ctx, st.x, st.y, 4, 2, st.tailCol, "#ffffff");
        ctx.globalAlpha = 1;

        // Micro-polvere che si stacca lungo la scia
        if (shootingSparks.length < 28 && Math.random() < 0.45) {
          shootingSparks.push({
            x: st.x + (Math.random() - 0.5) * 4,
            y: st.y + (Math.random() - 0.5) * 4,
            vx: -st.vx * 0.08 + (Math.random() - 0.5) * 0.45,
            vy: -st.vy * 0.08 + (Math.random() - 0.5) * 0.45,
            size: Math.random() < 0.65 ? 2 : 1,
            color: Math.random() < 0.4 ? "#ffffff" : st.tailCol,
            life: 12 + Math.floor(Math.random() * 7),
            maxLife: 19
          });
        }

        if (st.life <= 0 || st.x < -80 || st.x > safeW + 80 || st.y > safeH + 80) {
          shootingStars.splice(si, 1);
        }
      }

      for (let spi = shootingSparks.length - 1; spi >= 0; spi--) {
        const sp = shootingSparks[spi];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life--;
        ctx.globalAlpha = Math.max(0, (sp.life / sp.maxLife) * 0.85);
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
        if (sp.life <= 0) shootingSparks.splice(spi, 1);
      }
      ctx.globalAlpha = 1;

      // Bagliore periferico discreto sui bordi dello schermo quando la tensione sale (> 0.48)
      if (inArena && curHeat > 0.48 && mood !== "freeze" && mood !== "stealth") {
        const breath = 0.82 + Math.sin(now * (0.005 + curHeat * 0.012)) * 0.18;
        const edgeAlpha = Math.min(0.14, (curHeat - 0.48) * 0.28 * breath);
        const edgeCol = mood === "mega"
          ? "rgba(255, 228, 94,"
          : (mood === "turbo" ? "rgba(255, 140, 36," : "rgba(255, 51, 112,");
        const band = 18;
        const gTop = ctx.createLinearGradient(0, 0, 0, band);
        gTop.addColorStop(0, edgeCol + edgeAlpha.toFixed(3) + ")");
        gTop.addColorStop(1, edgeCol + "0)");
        ctx.fillStyle = gTop;
        ctx.fillRect(0, 0, safeW, band);

        const gBot = ctx.createLinearGradient(0, safeH, 0, safeH - band);
        gBot.addColorStop(0, edgeCol + edgeAlpha.toFixed(3) + ")");
        gBot.addColorStop(1, edgeCol + "0)");
        ctx.fillStyle = gBot;
        ctx.fillRect(0, safeH - band, safeW, band);

        const gL = ctx.createLinearGradient(0, 0, band, 0);
        gL.addColorStop(0, edgeCol + edgeAlpha.toFixed(3) + ")");
        gL.addColorStop(1, edgeCol + "0)");
        ctx.fillStyle = gL;
        ctx.fillRect(0, 0, band, safeH);

        const gR = ctx.createLinearGradient(safeW, 0, safeW - band, 0);
        gR.addColorStop(0, edgeCol + edgeAlpha.toFixed(3) + ")");
        gR.addColorStop(1, edgeCol + "0)");
        ctx.fillStyle = gR;
        ctx.fillRect(safeW - band, 0, band, safeH);
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  // Coriandoli pixel-art celebrativi (tessera rotante, nastro zig-zag, stella 4 punte, gemma)
  function drawPixelConfettiPiece(ctx, p, timeMs) {
    if (!ctx || !p) return;
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    const col = p.color || "#ffe45e";
    const hi = p.hiColor || "#ffffff";
    const alpha = typeof p.alpha === "number" ? Math.max(0, Math.min(1, p.alpha)) : 1;
    const shape = p.shape || 0;
    const t = typeof timeMs === "number" ? timeMs : 0;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (alpha < 1) ctx.globalAlpha = alpha;

    if (shape === 0) {
      // Tessera pixel rotante (4 frame discreti)
      const frame = Math.floor((t / (p.spinMs || 95)) + (p.phase || 0)) % 4;
      let w = 6, h = 6;
      if (frame === 1) { w = 6; h = 4; }
      else if (frame === 2) { w = 6; h = 2; }
      else if (frame === 3) { w = 4; h = 6; }
      const x0 = Math.round((x - w / 2) / 2) * 2;
      const y0 = Math.round((y - h / 2) / 2) * 2;
      ctx.fillStyle = "#04050e";
      ctx.fillRect(x0 + 1, y0 + 1, w, h);
      ctx.fillStyle = frame === 2 ? hi : col;
      ctx.fillRect(x0, y0, w, h);
      if (frame === 0) {
        ctx.fillStyle = hi;
        ctx.fillRect(x0, y0, 2, 2);
      }
    } else if (shape === 1) {
      // Nastro / streamer pixel a zig-zag (3 blocchi da 3x3 con 2 stati)
      const wiggle = Math.floor((t / (p.spinMs || 120)) + (p.phase || 0)) % 2 ? 1 : -1;
      const pts = [
        { ox: -2 * wiggle, oy: -4, c: hi },
        { ox: 0, oy: -1, c: col },
        { ox: 2 * wiggle, oy: 2, c: col }
      ];
      for (let i = 0; i < pts.length; i++) {
        const bx = x + pts[i].ox;
        const by = y + pts[i].oy;
        ctx.fillStyle = "#04050e";
        ctx.fillRect(bx + 1, by + 1, 3, 3);
        ctx.fillStyle = pts[i].c;
        ctx.fillRect(bx, by, 3, 3);
      }
    } else if (shape === 2) {
      // Stella pixel 4 punte scintillante
      drawPixelStar4(ctx, x, y, p.arm || 3, 2, col, hi);
    } else {
      // Mini gemma / croce pixel 2px
      const bx = Math.round(x / 2) * 2;
      const by = Math.round(y / 2) * 2;
      ctx.fillStyle = "#04050e";
      ctx.fillRect(bx - 2 + 1, by + 1, 6, 2);
      ctx.fillRect(bx + 1, by - 2 + 1, 2, 6);
      ctx.fillStyle = col;
      ctx.fillRect(bx - 2, by, 6, 2);
      ctx.fillRect(bx, by - 2, 2, 6);
      ctx.fillStyle = hi;
      ctx.fillRect(bx, by, 2, 2);
    }

    ctx.restore();
  }

  // Dado cosmico pixel-art 3D-arcade per "DADO DELLA MICCIA" (+5s verde/oro, -4s cremisi)
  function drawPixelCosmicDie(ctx, cx, cy, size, faceVal, opts) {
    const o = opts || {};
    const sz = Math.max(18, Math.round(size || 32));
    const half = Math.floor(sz / 2);
    const face = Math.max(1, Math.min(6, Math.round(faceVal || 1)));
    const rolling = !!o.rolling;
    const lucky = o.lucky === true;
    const rotRad = typeof o.rotRad === "number" ? o.rotRad : 0;
    const scale = typeof o.scale === "number" ? o.scale : 1;
    const alpha = typeof o.alpha === "number" ? Math.max(0, Math.min(1, o.alpha)) : 1;
    const borderCol = rolling ? "#ffe45e" : (lucky ? "#12f29d" : "#ff3370");
    const faceBg = rolling ? "#191c3a" : (lucky ? "#082f27" : "#3a0b1d");
    const pipCol = rolling ? "#ffe45e" : (lucky ? "#6ee7b7" : "#ff7aa3");
    const shineCol = rolling ? "#ffffff" : (lucky ? "#d1fae5" : "#ffd6e4");

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(cx), Math.round(cy));
    if (rotRad) ctx.rotate(rotRad);
    if (scale !== 1) ctx.scale(scale, scale);

    // Ombra pixelata netta
    ctx.fillStyle = "rgba(2, 3, 12, 0.88)";
    ctx.fillRect(-half + 3, -half + 5, sz - 4, sz);
    ctx.fillRect(-half + 1, -half + 7, sz, sz - 4);

    // Cornice esterna smussata pixel
    ctx.fillStyle = borderCol;
    ctx.fillRect(-half + 2, -half, sz - 4, sz);
    ctx.fillRect(-half, -half + 2, sz, sz - 4);

    // Interno scuro del dado
    const inset = 3;
    ctx.fillStyle = faceBg;
    ctx.fillRect(-half + inset, -half + 2, sz - inset * 2, sz - 4);
    ctx.fillRect(-half + 2, -half + inset, sz - 4, sz - inset * 2);

    // Riflesso superiore arcade
    ctx.fillStyle = shineCol;
    ctx.globalAlpha = alpha * 0.55;
    ctx.fillRect(-half + 5, -half + 3, sz - 10, 2);
    ctx.globalAlpha = alpha;

    // Coordinate pip (normalizzate -1..1) per facce 1..6
    const pipMap = {
      1: [[0, 0]],
      2: [[-0.48, -0.48], [0.48, 0.48]],
      3: [[-0.5, -0.5], [0, 0], [0.5, 0.5]],
      4: [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]],
      5: [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]],
      6: [[-0.48, -0.52], [0.48, -0.52], [-0.48, 0], [0.48, 0], [-0.48, 0.52], [0.48, 0.52]]
    };
    const pips = pipMap[face] || pipMap[1];
    const spread = Math.max(6, Math.round(half * 0.72));
    const pSz = face === 1 ? Math.max(6, Math.round(sz * 0.24)) : Math.max(4, Math.round(sz * 0.16));
    const pHalf = Math.floor(pSz / 2);

    for (let i = 0; i < pips.length; i++) {
      const px = Math.round(pips[i][0] * spread);
      const py = Math.round(pips[i][1] * spread);
      ctx.fillStyle = "#04050e";
      ctx.fillRect(px - pHalf + 1, py - pHalf + 1, pSz, pSz);
      ctx.fillStyle = pipCol;
      ctx.fillRect(px - pHalf, py - pHalf, pSz, pSz);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(px - pHalf, py - pHalf, Math.max(2, Math.floor(pSz * 0.45)), Math.max(2, Math.floor(pSz * 0.45)));
    }

    ctx.restore();
  }

  // ==================== ASTRONAVI PIXEL-ART 2D (CON CABINA APERTA AD ALTA LEGGIBILITÀ) ====================
  function drawPixelSpaceshipPod(ctx, cx, cy, opts) {
    const o = opts || {};
    const timeMs = typeof o.timeMs === "number" ? o.timeMs : 0;
    const scale = typeof o.scale === "number" ? o.scale : 1;
    const alive = o.alive !== false;
    const frameId = o.frameId || "classic";
    const bgCol = o.bgCol || "rgba(12, 30, 62, 0.94)";
    const borderCol = o.borderCol || "#384ea8";
    const accentCol = o.accentCol || "#22e6ff";
    const flameCol = o.flameCol || "#22e6ff";
    const isHolder = !!o.isHolder;
    const isMega = !!o.isMega;
    const isAfterburner = !!o.isAfterburner;
    const panicLevel = Math.max(0, Math.min(1, o.panicLevel || 0));
    const seed = o.seed || 0;

    // Palette scafo metallico scuro + riflesso (mantiene contrasto netto con l'interno cabina)
    const hullOuter = !alive
      ? "#1b1033"
      : (isMega
        ? "#4a2c0a"
        : (frameId === "gold"
          ? "#4b360c"
          : (frameId === "crimson"
            ? "#441028"
            : (frameId === "emerald"
              ? "#0b3b32"
              : (frameId === "prism" ? "#2a134d" : "#152148")))));
    const hullShade = !alive ? "#110a24" : "#0b122b";
    const navBlink = Math.floor(timeMs / (isHolder && panicLevel > 0.45 ? 110 : 380) + seed) % 2 === 0;
    const tipLightL = !alive ? "#4c2b7a" : (isHolder ? (navBlink ? "#ffe45e" : "#ff3370") : (navBlink ? accentCol : borderCol));
    const tipLightR = !alive ? "#4c2b7a" : (isHolder ? (navBlink ? "#ff3370" : "#ffe45e") : (navBlink ? borderCol : accentCol));

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    if (scale !== 1) ctx.scale(scale, scale);
    if (!alive) ctx.globalAlpha = 0.78;

    // 1. OMBRA SAGOMATA PIXEL SOTTO L'ASTRONAVE (silhouette a caccia spaziale)
    ctx.fillStyle = "rgba(2, 3, 12, 0.78)";
    ctx.fillRect(-55, 6, 110, 17);
    ctx.fillRect(-44, -2, 88, 25);
    ctx.fillRect(-25, -24, 50, 52);
    ctx.fillRect(-13, -36, 26, 14);

    // 2. FIAMME PROPULSORI + STABILIZZATORI DI CODA (2 centrali + 2 gondole alari)
    if (alive) {
      const flick = Math.floor(timeMs / 75 + seed) % 2;
      const baseLen = isAfterburner
        ? 14
        : ((isHolder || panicLevel > 0.2) ? 8 + Math.round(panicLevel * 4) : 6);
      const lenL = baseLen + flick * (isAfterburner ? 3 : 2);
      const lenR = baseLen + (1 - flick) * (isAfterburner ? 3 : 2);
      const wingLenL = Math.max(4, Math.round(baseLen * 0.6)) + (1 - flick);
      const wingLenR = Math.max(4, Math.round(baseLen * 0.6)) + flick;

      // Pinne stabilizzatrici posteriori accanto agli ugelli centrali
      ctx.fillStyle = "#04050e";
      ctx.fillRect(-24, 23, 8, 9);
      ctx.fillRect(16, 23, 8, 9);
      ctx.fillStyle = borderCol;
      ctx.fillRect(-23, 24, 6, 7);
      ctx.fillRect(17, 24, 6, 7);
      ctx.fillStyle = accentCol;
      ctx.fillRect(-22, 27, 2, 3);
      ctx.fillRect(20, 27, 2, 3);

      // Ugelli principali centrali
      ctx.fillStyle = "#64748b";
      ctx.fillRect(-13, 26, 8, 4);
      ctx.fillRect(5, 26, 8, 4);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-12, 26, 6, 2);
      ctx.fillRect(6, 26, 6, 2);
      // Fiamme centrali a doppio strato
      ctx.fillStyle = flameCol;
      ctx.fillRect(-12, 30, 6, lenL);
      ctx.fillRect(6, 30, 6, lenR);
      ctx.fillRect(-11, 30 + lenL, 4, 2);
      ctx.fillRect(7, 30 + lenR, 4, 2);
      ctx.fillStyle = isAfterburner ? "#ffffff" : "#fef08a";
      ctx.fillRect(-10, 30, 2, Math.max(2, lenL - 2));
      ctx.fillRect(8, 30, 2, Math.max(2, lenR - 2));

      // Micro-ugelli sotto le gondole motore alari
      ctx.fillStyle = "#475569";
      ctx.fillRect(-37, 24, 6, 3);
      ctx.fillRect(31, 24, 6, 3);
      ctx.fillStyle = flameCol;
      ctx.fillRect(-36, 27, 4, wingLenL);
      ctx.fillRect(32, 27, 4, wingLenR);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-35, 27, 2, Math.max(1, wingLenL - 2));
      ctx.fillRect(33, 27, 2, Math.max(1, wingLenR - 2));
    }

    // 3. ALI DELTA DA CACCIA SPAZIALE + CANNONI LASER ALARI (con varianti per ogni Astronave!)
    function drawWing(side) {
      const s = side; // -1 sinistra, +1 destra
      // Contorno scuro esterno dell'ala a freccia ampia (±55px)
      ctx.fillStyle = "#04050e";
      if (s < 0) {
        ctx.fillRect(-55, 5, 30, 17);
        ctx.fillRect(-46, -2, 22, 22);
        ctx.fillRect(-36, -11, 13, 29);
      } else {
        ctx.fillRect(25, 5, 30, 17);
        ctx.fillRect(24, -2, 22, 22);
        ctx.fillRect(23, -11, 13, 29);
      }

      // Corpo corazzato principale dell'ala a gradini
      ctx.fillStyle = borderCol;
      if (s < 0) {
        ctx.fillRect(-54, 6, 29, 15);
        ctx.fillRect(-45, -1, 21, 20);
        ctx.fillRect(-35, -10, 12, 27);
      } else {
        ctx.fillRect(25, 6, 29, 15);
        ctx.fillRect(24, -1, 21, 20);
        ctx.fillRect(23, -10, 12, 27);
      }

      // Pannelli interni scuri + nervatura metallica
      ctx.fillStyle = hullOuter;
      if (s < 0) {
        ctx.fillRect(-51, 9, 25, 9);
        ctx.fillRect(-43, 2, 19, 14);
        ctx.fillRect(-33, -6, 9, 20);
      } else {
        ctx.fillRect(26, 9, 25, 9);
        ctx.fillRect(24, 2, 19, 14);
        ctx.fillRect(24, -6, 9, 20);
      }

      // Intaglio posteriore aerodinamico sull'ala
      ctx.fillStyle = "#04050e";
      ctx.fillRect(s < 0 ? -48 : 40, 19, 8, 3);

      // Striscia luminosa da corsa sul bordo d'attacco dell'ala
      ctx.fillStyle = accentCol;
      if (s < 0) {
        ctx.fillRect(-34, -8, 6, 2);
        ctx.fillRect(-43, 0, 10, 2);
        ctx.fillRect(-51, 7, 10, 2);
      } else {
        ctx.fillRect(28, -8, 6, 2);
        ctx.fillRect(33, 0, 10, 2);
        ctx.fillRect(41, 7, 10, 2);
      }

      // Cannone laser anteriore sulla punta alare (tratto iconico da caccia spaziale!)
      ctx.fillStyle = "#04050e";
      ctx.fillRect(s < 0 ? -56 : 50, -10, 6, 30);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(s < 0 ? -55 : 51, -7, 4, 25);
      ctx.fillStyle = borderCol;
      ctx.fillRect(s < 0 ? -55 : 51, 2, 4, 15);
      ctx.fillStyle = hullShade;
      ctx.fillRect(s < 0 ? -54 : 52, 5, 2, 9);
      // Bocca energetica pulsante del cannone
      ctx.fillStyle = s < 0 ? tipLightL : tipLightR;
      ctx.fillRect(s < 0 ? -55 : 51, -10, 4, 4);
      if (alive) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(s < 0 ? -54 : 52, -10, 2, 2);
      }

      // Dettagli cosmetici distintivi per ciascuna Astronave sbloccabile!
      if (alive) {
        if (frameId === "crimson") {
          // Lame intercettore sporgenti in avanti sulle punte alari
          ctx.fillStyle = "#04050e";
          ctx.fillRect(s < 0 ? -56 : 50, -16, 6, 8);
          ctx.fillStyle = borderCol;
          ctx.fillRect(s < 0 ? -55 : 51, -15, 4, 7);
          ctx.fillStyle = accentCol;
          ctx.fillRect(s < 0 ? -54 : 52, -16, 2, 5);
        } else if (frameId === "cyber") {
          // Doppio rail-cannon olografico parallelo
          ctx.fillStyle = "#04050e";
          ctx.fillRect(s < 0 ? -48 : 42, -11, 5, 13);
          ctx.fillStyle = accentCol;
          ctx.fillRect(s < 0 ? -47 : 43, -10, 3, 10);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(s < 0 ? -46 : 44, -10, 1, 3);
        } else if (frameId === "gold") {
          // Creste dorate reali con riflessi bianchi sulle ali
          ctx.fillStyle = "#ffe45e";
          ctx.fillRect(s < 0 ? -46 : 41, -7, 5, 6);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(s < 0 ? -54 : 51, 5, 3, 7);
        } else if (frameId === "emerald") {
          // Vene bioluminescenti smeraldo lungo il pannello alare
          ctx.fillStyle = "#a7f3d0";
          ctx.fillRect(s < 0 ? -47 : 41, 11, 6, 3);
          ctx.fillRect(s < 0 ? -39 : 34, 4, 5, 2);
        } else if (frameId === "prism") {
          // Cristalli prismatici a chevron sulle punte alari
          ctx.fillStyle = accentCol;
          ctx.fillRect(s < 0 ? -57 : 52, -13, 5, 4);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(s < 0 ? -48 : 43, 11, 5, 3);
        }
      }

      // Gondola motore laterale integrata nell'ala con presa d'aria anteriore
      ctx.fillStyle = "#04050e";
      ctx.fillRect(s < 0 ? -39 : 29, 4, 10, 21);
      ctx.fillStyle = borderCol;
      ctx.fillRect(s < 0 ? -38 : 30, 5, 8, 19);
      ctx.fillStyle = hullShade;
      ctx.fillRect(s < 0 ? -36 : 32, 8, 4, 14);
      ctx.fillStyle = accentCol;
      ctx.fillRect(s < 0 ? -36 : 32, 6, 4, 3);
    }

    drawWing(-1);
    drawWing(1);

    // 4. PRUA SLANCIATA DA CACCIA STELLARE (punta netta fino a y = -40, sempre sotto il nome!)
    ctx.fillStyle = "#04050e";
    ctx.fillRect(-21, -29, 42, 7);
    ctx.fillRect(-15, -33, 30, 5);
    ctx.fillRect(-10, -37, 20, 5);
    ctx.fillRect(-5, -40, 10, 4);
    ctx.fillRect(-2, -42, 4, 3);

    ctx.fillStyle = borderCol;
    ctx.fillRect(-20, -28, 40, 6);
    ctx.fillRect(-14, -32, 28, 5);
    ctx.fillRect(-9, -36, 18, 5);
    ctx.fillRect(-4, -39, 8, 4);

    ctx.fillStyle = hullOuter;
    ctx.fillRect(-16, -27, 32, 4);
    ctx.fillRect(-11, -31, 22, 4);
    ctx.fillRect(-6, -35, 12, 4);

    // Prese d'aria anteriori gemelle ai lati della prua
    ctx.fillStyle = hullShade;
    ctx.fillRect(-18, -27, 5, 4);
    ctx.fillRect(13, -27, 5, 4);
    ctx.fillStyle = accentCol;
    ctx.fillRect(-17, -27, 3, 2);
    ctx.fillRect(14, -27, 3, 2);

    // Costola energetica centrale + punta luminosa della prua
    ctx.fillStyle = alive ? (isHolder ? "#ffe45e" : accentCol) : "#4c2b7a";
    ctx.fillRect(-2, -41, 4, 12);
    if (alive) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-1, -41, 2, 5);
    }

    // 5. FUSOLIERA CENTRALE & CUPOLA CABINA PANORAMICA (alta visibilità del pilota!)
    // Contorno esterno scuro nitido sagomato a cupola
    ctx.fillStyle = "#04050e";
    ctx.fillRect(-23, -26, 46, 54);
    ctx.fillRect(-27, -22, 54, 46);
    ctx.fillRect(-29, -17, 58, 37);

    // Cornice corazzata esterna sagomata
    ctx.fillStyle = borderCol;
    ctx.fillRect(-22, -25, 44, 52);
    ctx.fillRect(-26, -21, 52, 44);
    ctx.fillRect(-28, -16, 56, 35);

    // Plancia/scafo inferiore metallico (dove siedono i cuori / barra squadre)
    ctx.fillStyle = hullOuter;
    ctx.fillRect(-25, 13, 50, 12);
    ctx.fillRect(-21, 23, 42, 3);
    ctx.fillStyle = hullShade;
    ctx.fillRect(-22, 15, 44, 9);
    // Bulloni / LED di plancia laterali
    ctx.fillStyle = accentCol;
    ctx.fillRect(-24, 15, 2, 2);
    ctx.fillRect(22, 15, 2, 2);

    // INTERNO CABINA SCURO AD ALTO CONTRASTO (il pilota qui dentro risalta al 100%!)
    ctx.fillStyle = "#050918";
    ctx.fillRect(-21, -22, 42, 36);
    ctx.fillRect(-24, -19, 48, 30);

    // Tinta morbida di sfondo cabina (mantenuta scura per non confondere MAI i colori dell'avatar!)
    ctx.save();
    ctx.globalAlpha = alive ? 0.56 : 0.42;
    ctx.fillStyle = bgCol;
    ctx.fillRect(-20, -21, 40, 34);
    ctx.fillRect(-23, -18, 46, 28);
    ctx.restore();

    // Sottile luce ambientale interna sul fondo della cupola (stacca anche gli avatar scuri come Krill Oscuro e Spettro Vuoto!)
    ctx.save();
    ctx.globalAlpha = alive ? 0.22 : 0.10;
    ctx.fillStyle = isMega ? "#ffe45e" : (isHolder ? "#ff5e9c" : "#67e8f9");
    ctx.fillRect(-16, -18, 32, 28);
    ctx.globalAlpha = alive ? 0.14 : 0.06;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-12, -14, 24, 20);
    ctx.restore();

    // Sagoma sottile del sedile pilota dietro all'avatar
    ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
    ctx.fillRect(-10, -10, 20, 22);
    ctx.fillRect(-7, -14, 14, 4);

    ctx.restore();
  }

  // Bordo frontale della cupola vetro + mini riflesso angolare (disegnato DOPO l'avatar, MAI sopra al volto!)
  function drawPixelSpaceshipCanopyRim(ctx, cx, cy, opts) {
    const o = opts || {};
    const scale = typeof o.scale === "number" ? o.scale : 1;
    const alive = o.alive !== false;
    const borderCol = o.borderCol || "#384ea8";
    const accentCol = o.accentCol || "#22e6ff";

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    if (scale !== 1) ctx.scale(scale, scale);

    // Bordo inferiore del cruscotto davanti ai piedi del pilota (effetto "seduto dentro")
    ctx.fillStyle = borderCol;
    ctx.fillRect(-23, 12, 46, 2);
    ctx.fillStyle = alive ? accentCol : "#4c2b7a";
    ctx.globalAlpha = alive ? 0.72 : 0.35;
    ctx.fillRect(-17, 12, 34, 1);

    // Mini riflesso vetro SOLO nell'angolo alto-sinistra della cupola (fuori dalla sagoma del personaggio!)
    if (alive) {
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-20, -20, 6, 2);
      ctx.fillRect(-22, -18, 2, 5);
      ctx.globalAlpha = 0.38;
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(16, -20, 4, 2);
    }

    ctx.restore();
  }

  // Anteprima astronave 128x82 nell'Hangar (tab Astronavi) con il tuo avatar vero seduto dentro!
  function drawSpaceshipFramePreview(canvas, frameObj, avatarId, timeMs) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width || 128;
    const h = canvas.height || 82;
    const t = typeof timeMs === "number" ? timeMs : 0;
    const f = frameObj || { id: "classic", border: "#384ea8", accent: "#22e6ff", thruster: "#22e6ff", bgTint: null };

    let borderCol = f.border || "#384ea8";
    let accentCol = f.accent || "#22e6ff";
    let thrustCol = f.thruster || "#22e6ff";
    if (f.animatedPrism) {
      const pal = ["#ff3370", "#ff9f1c", "#ffe45e", "#12f29d", "#22e6ff", "#df57f7"];
      const idx = Math.floor(t / 220) % pal.length;
      borderCol = pal[idx];
      accentCol = pal[(idx + 2) % pal.length];
      thrustCol = pal[idx];
    }

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    // Fondale spaziale scuro con 4 stelline pixel
    ctx.fillStyle = "#050716";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(191, 219, 254, 0.55)";
    ctx.fillRect(10, 9, 2, 2);
    ctx.fillRect(w - 14, 12, 2, 2);
    ctx.fillRect(14, h - 14, 2, 2);
    ctx.fillRect(w - 18, h - 16, 2, 2);

    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2) + 3 + Math.round(Math.sin(t * 0.004) * 1.5);
    const sc = 0.84;

    drawPixelSpaceshipPod(ctx, cx, cy, {
      timeMs: t,
      scale: sc,
      alive: true,
      frameId: f.id || "classic",
      bgCol: f.bgTint || "rgba(12, 36, 68, 0.92)",
      borderCol: borderCol,
      accentCol: accentCol,
      flameCol: thrustCol,
      seed: 3
    });

    drawAvatar(ctx, avatarId || "astro_krill", cx, cy - Math.round(4 * sc), Math.round(36 * sc), {
      anchorBottom: true,
      animTimeMs: t,
      seed: 5
    });

    drawPixelSpaceshipCanopyRim(ctx, cx, cy, {
      scale: sc,
      alive: true,
      borderCol: borderCol,
      accentCol: accentCol
    });
  }

  window.AstroSprites = {
    AVATARS: AVATARS,
    getAvatarById: getAvatarById,
    resolveCoreTheme: resolveCoreTheme,
    drawAvatar: drawAvatar,
    renderAvatarToCanvas: renderAvatarToCanvas,
    drawPixelCrown: drawPixelCrown,
    drawPixelShieldBadge: drawPixelShieldBadge,
    drawPixelSkull: drawPixelSkull,
    drawPixelHeart: drawPixelHeart,
    drawBrokenHeartHalf: drawBrokenHeartHalf,
    drawSupernovaCore: drawSupernovaCore,
    drawRaidBossCore: drawRaidBossCore,
    drawPixelLightningArc: drawPixelLightningArc,
    drawPixelStar4: drawPixelStar4,
    drawPixelSnowflake: drawPixelSnowflake,
    drawPixelTurboStreak: drawPixelTurboStreak,
    drawPixelConfettiPiece: drawPixelConfettiPiece,
    drawPixelCosmicDie: drawPixelCosmicDie,
    drawPixelSpaceshipPod: drawPixelSpaceshipPod,
    drawPixelSpaceshipCanopyRim: drawPixelSpaceshipCanopyRim,
    drawSpaceshipFramePreview: drawSpaceshipFramePreview,
    drawTrailParticle: drawTrailParticle,
    drawPassBombProjectile: drawPassBombProjectile,
    drawTrailPreviewCanvas: drawTrailPreviewCanvas,
    setStarfieldMood: setStarfieldMood,
    setStarfieldTelemetry: setStarfieldTelemetry,
    initStarfield: initStarfield
  };
})();
