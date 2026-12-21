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

  // Disegna il Nucleo Supernova al centro (reattivo a tensione, modificatori e Mega Domanda!)
  function drawSupernovaCore(ctx, cx, cy, heat, timeMs, exploding, opts) {
    const o = opts || {};
    const mode = o.mode || "normal"; // normal | mega | freeze | turbo | critical | stealth | gold
    const dir = o.direction || 1;
    const speedMult = o.speedMult || 1.0;

    const pulseSpeed = mode === "freeze" ? 0.004 : (mode === "turbo" ? 0.018 : (0.006 + heat * 0.024));
    const pulse = Math.sin(timeMs * pulseSpeed);
    const shakeAmp = (mode === "mega" && heat > 0.7) ? 6 : (heat > 0.45 ? heat * 7.5 : (mode === "turbo" ? 2.5 : 0));
    const jitterX = shakeAmp > 0 ? Math.round((Math.random() - 0.5) * shakeAmp) : 0;
    const jitterY = shakeAmp > 0 ? Math.round((Math.random() - 0.5) * shakeAmp) : 0;
    const x = Math.floor(cx + jitterX);
    const y = Math.floor(cy + jitterY);

    const pal = resolveCoreTheme(heat, exploding, mode);
    const px = 4; // dimensione blocchi pixel
    const extraBlocks = mode === "mega" ? 1.4 : (mode === "critical" ? 0.8 : 0);
    const baseRadiusBlocks = Math.round(7 + heat * 3 + extraBlocks + pulse * 0.9);

    ctx.save();

    // Alone pixelato a gradini dietro al nucleo
    const haloPx = (baseRadiusBlocks + 6) * px;
    ctx.fillStyle = pal.aura;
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
        ctx.fillStyle = s === maxS ? pal.spec : ((idx % 2 === 0) ? pal.core : pal.spark);
        ctx.fillRect(sx - px / 2, sy - px / 2, px, px);
      }
    });

    // Corpo circolare a griglia pixelata (4 fasce cromatiche + riflesso speculare pixel)
    const r2 = baseRadiusBlocks * baseRadiusBlocks;
    for (let gx = -baseRadiusBlocks; gx <= baseRadiusBlocks; gx++) {
      for (let gy = -baseRadiusBlocks; gy <= baseRadiusBlocks; gy++) {
        const d2 = gx * gx + gy * gy;
        if (d2 <= r2) {
          if (d2 > r2 * 0.78) ctx.fillStyle = pal.rim;
          else if (d2 > r2 * 0.52) ctx.fillStyle = pal.outer;
          else if (d2 > r2 * 0.22) ctx.fillStyle = pal.mid;
          else ctx.fillStyle = pal.core;

          // Riflesso pixel in alto a sinistra
          if (gx >= -5 && gx <= -3 && gy >= -6 && gy <= -4 && d2 <= r2 * 0.62) {
            ctx.fillStyle = pal.spec;
          }
          ctx.fillRect(x + gx * px - px / 2, y + gy * px - px / 2, px, px);
        }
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

    // Espressione facciale pixel sul Nucleo Supernova!
    ctx.fillStyle = "#060712";
    if (exploding || heat > 0.82) {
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

      ctx.fillRect(x - 8, y + 9, 16, 7);
      ctx.fillStyle = "#ff2a6d";
      ctx.fillRect(x - 4, y + 11, 8, 3);
    } else if (mode === "mega") {
      // Occhi stellari ★ _ ★ nitidi da Jackpot!
      ctx.fillStyle = "#160729";
      ctx.fillRect(x - 15, y - 7, 10, 10);
      ctx.fillRect(x + 5, y - 7, 10, 10);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 11, y - 6, 2, 8);
      ctx.fillRect(x - 14, y - 3, 8, 2);
      ctx.fillRect(x - 12, y - 4, 4, 4);
      ctx.fillRect(x + 9, y - 6, 2, 8);
      ctx.fillRect(x + 6, y - 3, 8, 2);
      ctx.fillRect(x + 8, y - 4, 4, 4);
      // Sorriso entusiasta
      ctx.fillStyle = "#160729";
      ctx.fillRect(x - 8, y + 7, 16, 3);
      ctx.fillRect(x - 6, y + 10, 12, 3);
      ctx.fillStyle = "#ff5470";
      ctx.fillRect(x - 4, y + 10, 8, 2);
    } else if (mode === "stealth") {
      // Visore radar tattico
      ctx.fillStyle = "#04060f";
      ctx.fillRect(x - 16, y - 6, 32, 9);
      const scanX = Math.round(Math.sin(timeMs * 0.005) * 10);
      ctx.fillStyle = "#ff3370";
      ctx.fillRect(x + scanX - 3, y - 4, 6, 5);
      ctx.fillStyle = "#04060f";
      ctx.fillRect(x - 6, y + 9, 12, 3);
    } else if (mode === "freeze") {
      // Occhi infreddoliti e bocca tremante
      ctx.fillRect(x - 13, y - 4, 8, 4);
      ctx.fillRect(x + 5, y - 4, 8, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 11, y - 4, 3, 2);
      ctx.fillRect(x + 7, y - 4, 3, 2);
      ctx.fillStyle = "#060712";
      ctx.fillRect(x - 8, y + 8, 4, 3);
      ctx.fillRect(x - 4, y + 6, 4, 3);
      ctx.fillRect(x, y + 8, 4, 3);
      ctx.fillRect(x + 4, y + 6, 4, 3);
    } else if (mode === "turbo" || mode === "critical") {
      // Sopracciglia aggrottate > _ < da boss arcade!
      ctx.fillRect(x - 14, y - 8, 5, 3);
      ctx.fillRect(x - 9, y - 6, 5, 3);
      ctx.fillRect(x + 9, y - 8, 5, 3);
      ctx.fillRect(x + 4, y - 6, 5, 3);
      ctx.fillRect(x - 12, y - 3, 6, 6);
      ctx.fillRect(x + 6, y - 3, 6, 6);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 10, y - 2, 3, 3);
      ctx.fillRect(x + 8, y - 2, 3, 3);
      ctx.fillStyle = "#060712";
      ctx.fillRect(x - 8, y + 8, 16, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 6, y + 8, 3, 2);
      ctx.fillRect(x + 3, y + 8, 3, 2);
    } else {
      // Occhi pixel vigili
      ctx.fillRect(x - 12, y - 6, 6, 8);
      ctx.fillRect(x + 6, y - 6, 6, 8);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 11, y - 5, 3, 3);
      ctx.fillRect(x + 7, y - 5, 3, 3);

      ctx.fillStyle = "#060712";
      if (heat > 0.45) {
        // Bocca tesa a zig-zag + goccia di sudore pixel!
        ctx.fillRect(x - 8, y + 8, 4, 4);
        ctx.fillRect(x - 4, y + 6, 4, 4);
        ctx.fillRect(x, y + 8, 4, 4);
        ctx.fillRect(x + 4, y + 6, 4, 4);
        ctx.fillStyle = "#67e8f9";
        ctx.fillRect(x + 17, y - 10 + Math.floor((timeMs * 0.015) % 6), 4, 6);
      } else {
        ctx.fillRect(x - 6, y + 7, 12, 3);
      }
    }

    ctx.restore();
  }

  // ==================== SFONDO STELLARE PARALLASSE PIXEL REATTIVO ====================
  let starfieldState = {
    mood: "normal", // normal | danger | mega | freeze | turbo | stealth
    speedBoost: 1.0
  };

  function setStarfieldMood(mood) {
    if (!mood) mood = "normal";
    if (starfieldState.mood === mood) return;
    starfieldState.mood = mood;
    if (mood === "turbo") starfieldState.speedBoost = 3.4;
    else if (mood === "mega") starfieldState.speedBoost = 2.6;
    else if (mood === "danger") starfieldState.speedBoost = 2.2;
    else if (mood === "freeze") starfieldState.speedBoost = 0.35;
    else if (mood === "stealth") starfieldState.speedBoost = 0.6;
    else starfieldState.speedBoost = 1.0;
  }

  function initStarfield() {
    const canvas = document.getElementById("starfield-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let w = 0;
    let h = 0;
    const stars = [];
    const nebulae = [];
    let comet = null;
    let curSpeed = 1.0;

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

    const STAR_COLORS = ["#ffffff", "#9be7ff", "#fde047", "#ff9ebb", "#c4b5fd"];
    for (let i = 0; i < 230; i++) {
      stars.push({
        nx: Math.random(),
        ny: Math.random(),
        size: Math.random() < 0.76 ? 2 : 4,
        speed: 0.1 + Math.random() * 0.42,
        color: STAR_COLORS[i % STAR_COLORS.length],
        phase: Math.random() * Math.PI * 2
      });
    }

    const NEB_PALETTES = {
      normal:  ["rgba(76, 29, 149, 0.15)", "rgba(14, 116, 144, 0.14)", "rgba(157, 23, 77, 0.11)"],
      mega:    ["rgba(180, 110, 8, 0.22)", "rgba(126, 34, 206, 0.20)", "rgba(234, 179, 8, 0.16)"],
      danger:  ["rgba(159, 18, 57, 0.22)", "rgba(124, 45, 18, 0.18)", "rgba(88, 28, 135, 0.15)"],
      turbo:   ["rgba(194, 65, 12, 0.22)", "rgba(157, 23, 77, 0.18)", "rgba(180, 83, 9, 0.16)"],
      freeze:  ["rgba(8, 145, 178, 0.22)", "rgba(30, 64, 175, 0.18)", "rgba(56, 189, 248, 0.14)"],
      stealth: ["rgba(15, 23, 42, 0.25)", "rgba(30, 41, 59, 0.20)", "rgba(51, 65, 85, 0.14)"]
    };

    for (let n = 0; n < 6; n++) {
      nebulae.push({
        nx: (n + 0.5) / 6 + (Math.random() - 0.5) * 0.12,
        ny: 0.18 + Math.random() * 0.64,
        r: 170 + Math.random() * 210,
        idx: n,
        dnx: (Math.random() - 0.5) * 0.00012
      });
    }

    function loop(now) {
      if (document.body && document.body.classList.contains("render-3d")) {
        requestAnimationFrame(loop);
        return;
      }
      const mood = starfieldState.mood;
      curSpeed += (starfieldState.speedBoost - curSpeed) * 0.06;
      const safeW = Math.max(1, w);
      const safeH = Math.max(1, h);

      ctx.fillStyle = mood === "mega"
        ? "#080514"
        : (mood === "freeze" ? "#040b18" : (mood === "danger" ? "#0b0410" : "#050611"));
      ctx.fillRect(0, 0, safeW, safeH);

      const activeNeb = NEB_PALETTES[mood] || NEB_PALETTES.normal;
      for (let n = 0; n < nebulae.length; n++) {
        const nb = nebulae[n];
        nb.nx += nb.dnx * curSpeed;
        if (nb.nx < -0.15) nb.nx = 1.15;
        if (nb.nx > 1.15) nb.nx = -0.15;
        const nbx = nb.nx * safeW;
        const nby = nb.ny * safeH;
        const g = ctx.createRadialGradient(nbx, nby, 10, nbx, nby, nb.r);
        g.addColorStop(0, activeNeb[nb.idx % activeNeb.length]);
        g.addColorStop(1, "rgba(5, 6, 17, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(nbx - nb.r, nby - nb.r, nb.r * 2, nb.r * 2);
      }

      // Stelle pixel distribuite su TUTTO lo schermo (anche Ultrawide / 4K!)
      const warpLen = curSpeed > 1.8 ? Math.min(14, Math.round((curSpeed - 1.2) * 5)) : 0;
      const invH = 1 / Math.max(500, safeH);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.ny += s.speed * curSpeed * invH;
        if (s.ny >= 1) {
          s.ny -= Math.floor(s.ny);
          s.nx = Math.random();
        }
        const sx = Math.floor(s.nx * safeW);
        const sy = Math.floor(s.ny * safeH);
        const twinkle = Math.sin(now * 0.003 + s.phase);
        if (twinkle > -0.65) {
          let col = s.color;
          if (mood === "mega" && i % 2 === 0) col = "#ffe45e";
          else if (mood === "freeze" && i % 2 === 0) col = "#a5f3fc";
          else if (mood === "danger" && i % 3 === 0) col = "#ff7aa3";

          if (warpLen > 0) {
            ctx.fillStyle = col;
            ctx.globalAlpha = 0.35;
            ctx.fillRect(sx, sy - warpLen, s.size, warpLen);
            ctx.globalAlpha = 1;
          }
          ctx.fillStyle = col;
          ctx.fillRect(sx, sy, s.size, s.size);
        }
      }

      // Cometa pixel (più frequente e dorata durante Mega Domanda!)
      const cometChance = mood === "mega" ? 0.025 : (mood === "turbo" ? 0.014 : 0.004);
      if (!comet && Math.random() < cometChance) {
        comet = {
          x: Math.random() * w,
          y: -10,
          vx: -6.2,
          vy: 4.6,
          life: 48,
          gold: mood === "mega"
        };
      }
      if (comet) {
        for (let t = 0; t < 7; t++) {
          const alpha = Math.max(0.08, 0.78 - t * 0.11);
          ctx.fillStyle = t === 0
            ? "#ffffff"
            : (comet.gold
              ? "rgba(255, 228, 94, " + alpha + ")"
              : "rgba(0, 240, 255, " + alpha + ")");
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
    resolveCoreTheme: resolveCoreTheme,
    drawAvatar: drawAvatar,
    renderAvatarToCanvas: renderAvatarToCanvas,
    drawPixelCrown: drawPixelCrown,
    drawPixelShieldBadge: drawPixelShieldBadge,
    drawPixelSkull: drawPixelSkull,
    drawPixelHeart: drawPixelHeart,
    drawBrokenHeartHalf: drawBrokenHeartHalf,
    drawSupernovaCore: drawSupernovaCore,
    setStarfieldMood: setStarfieldMood,
    initStarfield: initStarfield
  };
})();
