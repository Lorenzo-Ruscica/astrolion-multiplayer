/* ==========================================================================
   ASTROLION — Registro Icone Pixel-Art Personalizzate (Nano Banana)
   Sostituisce tutte le emoji in HTML, HUD, Chat e Canvas 2D con PNG nitidi
   ========================================================================== */
(function () {
  "use strict";

  const ICON_IDS = [
    "heart", "shard", "trophy", "rocket",
    "swords", "satellite", "bolt", "mega_star",
    "sound_on", "sound_off", "gear", "medal_1",
    "medal_2", "medal_3", "check", "cross",
    "fire", "alien", "scream", "crown",
    "skull", "ufo", "clap", "explosion",
    "skull_bones", "shield", "green_heart", "gem",
    "star_badge", "alarm", "money_wings", "new_badge",
    "reverse", "warning", "dice", "blindfold",
    "bomb", "money_bag", "flashlight", "forbidden",
    "ice", "ruler", "pinch", "abc",
    "target", "upside_down", "lock", "hourglass",
    "boomerang", "kangaroo", "vortex", "shuffle",
    "ghost", "meteor", "lightbulb", "glitch_eye",
    "curse_orb", "shop_bag", "sunglasses", "space_cat",
    "frame_badge", "boss_core", "team_cyan", "team_red", "cup_flag"
  ];

  const VALID_ID_SET = Object.create(null);
  for (let i = 0; i < ICON_IDS.length; i++) VALID_ID_SET[ICON_IDS[i]] = true;

  // Mappa completa emoji (con e senza variation selector U+FE0F) -> file PNG
  const EMOJI_TO_ID = {
    "♥": "heart",
    "❤️": "heart",
    "❤": "heart",
    "✦": "shard",
    "🏆": "trophy",
    "🚀": "rocket",
    "⚔️": "swords",
    "⚔": "swords",
    "🛰️": "satellite",
    "🛰": "satellite",
    "⚡": "bolt",
    "🌟": "mega_star",
    "🔊": "sound_on",
    "🔇": "sound_off",
    "⚙️": "gear",
    "⚙": "gear",
    "🥇": "medal_1",
    "🥈": "medal_2",
    "🥉": "medal_3",
    "✓": "check",
    "✅": "check",
    "✔": "check",
    "❌": "cross",
    "🔥": "fire",
    "👾": "alien",
    "😱": "scream",
    "👑": "crown",
    "💀": "skull",
    "🛸": "ufo",
    "👏": "clap",
    "💥": "explosion",
    "☠️": "skull_bones",
    "☠": "skull_bones",
    "🛡️": "shield",
    "🛡": "shield",
    "💚": "green_heart",
    "💎": "gem",
    "★": "star_badge",
    "⏰": "alarm",
    "💸": "money_wings",
    "🆕": "new_badge",
    "🔄": "reverse",
    "↺": "reverse",
    "⚠️": "warning",
    "⚠": "warning",
    "🎲": "dice",
    "🙈": "blindfold",
    "💣": "bomb",
    "💰": "money_bag",
    "🔦": "flashlight",
    "🚫": "forbidden",
    "🧊": "ice",
    "📏": "ruler",
    "🤏": "pinch",
    "🔤": "abc",
    "🎯": "target",
    "🙃": "upside_down",
    "🔒": "lock",
    "⏳": "hourglass",
    "🪃": "boomerang",
    "🦘": "kangaroo",
    "🌀": "vortex",
    "🔀": "shuffle",
    "👻": "ghost",
    "☄️": "meteor",
    "☄": "meteor",
    "💡": "lightbulb",
    "📡": "glitch_eye",
    "🔮": "curse_orb",
    "🛍️": "shop_bag",
    "🛍": "shop_bag",
    "😎": "sunglasses",
    "🐱": "space_cat",
    "🖼️": "frame_badge",
    "🖼": "frame_badge",
    "👹": "boss_core",
    "🟦": "team_cyan",
    "🟥": "team_red",
    "🏅": "cup_flag"
  };

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Ordine decrescente per lunghezza così le sequenze con U+FE0F matchano prima della base
  const EMOJI_KEYS_SORTED = Object.keys(EMOJI_TO_ID).sort(function (a, b) {
    return b.length - a.length;
  });
  const EMOJI_TOKEN_RE = new RegExp(EMOJI_KEYS_SORTED.map(escapeRegex).join("|"), "g");

  function getVersionSuffix() {
    const v = Number(window.ASTROLION_VERSION) || 35;
    return "?v=" + v;
  }

  function resolveId(key) {
    if (!key || typeof key !== "string") return null;
    if (VALID_ID_SET[key]) return key;
    if (EMOJI_TO_ID[key]) return EMOJI_TO_ID[key];
    const stripped = key.replace(/\uFE0F/g, "").trim();
    if (VALID_ID_SET[stripped]) return stripped;
    if (EMOJI_TO_ID[stripped]) return EMOJI_TO_ID[stripped];
    return null;
  }

  function getSrc(key) {
    const id = resolveId(key);
    if (!id) return null;
    return "assets/icons/" + id + ".png" + getVersionSuffix();
  }

  // Preload di tutte le 52 icone PNG per rendering Canvas 2D istantaneo
  const IMAGE_CACHE = Object.create(null);
  function preloadAll() {
    if (typeof Image === "undefined") return;
    for (let i = 0; i < ICON_IDS.length; i++) {
      const id = ICON_IDS[i];
      if (IMAGE_CACHE[id]) continue;
      const img = new Image();
      img.decoding = "async";
      img.src = "assets/icons/" + id + ".png" + getVersionSuffix();
      IMAGE_CACHE[id] = img;
    }
  }
  preloadAll();

  function getImage(key) {
    const id = resolveId(key);
    if (!id) return null;
    let img = IMAGE_CACHE[id];
    if (!img && typeof Image !== "undefined") {
      img = new Image();
      img.src = "assets/icons/" + id + ".png" + getVersionSuffix();
      IMAGE_CACHE[id] = img;
    }
    if (img && img.complete && img.naturalWidth > 0) return img;
    return null;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function imgHtml(key, extraClass, alt) {
    const id = resolveId(key);
    if (!id) return escapeHtml(alt || key || "");
    const cls = extraClass ? "px-icon " + extraClass : "px-icon";
    const safeAlt = escapeHtml(alt != null ? alt : id);
    return (
      '<img class="' + cls +
      '" src="assets/icons/' + id + '.png' + getVersionSuffix() +
      '" alt="' + safeAlt +
      '" draggable="false" />'
    );
  }

  function replaceEmojisInEscapedChunk(chunk, extraClass) {
    if (!chunk) return "";
    return chunk.replace(EMOJI_TOKEN_RE, function (match) {
      return imgHtml(match, extraClass, match);
    });
  }

  function emojifyText(plainText, extraClass) {
    return replaceEmojisInEscapedChunk(escapeHtml(plainText), extraClass);
  }

  function emojifyHtml(safeHtml, extraClass) {
    if (!safeHtml) return "";
    // Sostituisce solo i nodi testo, lasciando intatti tag e attributi HTML (<...>)
    const parts = String(safeHtml).split(/(<[^>]+>)/g);
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] && parts[i][0] !== "<") {
        parts[i] = replaceEmojisInEscapedChunk(parts[i], extraClass);
      }
    }
    return parts.join("");
  }

  // ==================== CANVAS 2D RENDERING ====================
  function tokenizeCanvasString(str) {
    const text = String(str || "");
    const tokens = [];
    let lastIdx = 0;
    EMOJI_TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = EMOJI_TOKEN_RE.exec(text)) !== null) {
      if (m.index > lastIdx) {
        tokens.push({ type: "text", val: text.slice(lastIdx, m.index) });
      }
      tokens.push({ type: "icon", val: m[0], id: EMOJI_TO_ID[m[0]] });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < text.length) {
      tokens.push({ type: "text", val: text.slice(lastIdx) });
    }
    return tokens;
  }

  function measureCanvasTextWithIcons(ctx, str, iconSize) {
    const tokens = tokenizeCanvasString(str);
    const sz = iconSize || 15;
    let totalW = 0;
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      if (tk.type === "icon") {
        totalW += sz;
      } else {
        totalW += ctx.measureText(tk.val).width;
      }
    }
    return totalW;
  }

  function drawCanvasIcon(ctx, key, cx, cy, size) {
    const img = getImage(key);
    const sz = Math.round(size || 24);
    if (img) {
      const prevSmooth = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, Math.round(cx - sz / 2), Math.round(cy - sz / 2), sz, sz);
      ctx.imageSmoothingEnabled = prevSmooth;
      return true;
    }
    return false;
  }

  function drawCanvasTextWithIcons(ctx, str, anchorX, baselineY, opts) {
    const cfg = opts || {};
    const iconSize = cfg.iconSize || 15;
    const align = cfg.align || "center";
    const fillStyle = cfg.fillStyle || ctx.fillStyle;
    const shadow = !!cfg.shadow;
    const shadowColor = cfg.shadowColor || "#020308";

    const tokens = tokenizeCanvasString(str);
    let totalW = 0;
    for (let i = 0; i < tokens.length; i++) {
      totalW += tokens[i].type === "icon" ? iconSize : ctx.measureText(tokens[i].val).width;
    }

    let curX = anchorX;
    if (align === "center") curX = anchorX - totalW / 2;
    else if (align === "right") curX = anchorX - totalW;

    const prevAlign = ctx.textAlign;
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.textAlign = "left";
    ctx.imageSmoothingEnabled = false;

    // Allineamento verticale ottico rispetto alla baseline del font pixel
    const iconY = Math.round(baselineY - iconSize * 0.80);

    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      if (tk.type === "icon") {
        const img = getImage(tk.id);
        const drawX = Math.round(curX);
        if (img) {
          ctx.drawImage(img, drawX, iconY, iconSize, iconSize);
        } else {
          ctx.fillStyle = fillStyle;
          ctx.fillText(tk.val, drawX, baselineY);
        }
        curX += iconSize;
      } else {
        const drawX = Math.round(curX);
        if (shadow) {
          ctx.fillStyle = shadowColor;
          ctx.fillText(tk.val, drawX + 2, baselineY + 2);
          ctx.fillText(tk.val, drawX - 1, baselineY + 1);
        }
        ctx.fillStyle = fillStyle;
        ctx.fillText(tk.val, drawX, baselineY);
        curX += ctx.measureText(tk.val).width;
      }
    }

    ctx.textAlign = prevAlign;
    ctx.imageSmoothingEnabled = prevSmooth;
    return totalW;
  }

  window.AstroIcons = {
    IDS: ICON_IDS,
    EMOJI_TO_ID: EMOJI_TO_ID,
    resolveId: resolveId,
    getSrc: getSrc,
    getImage: getImage,
    imgHtml: imgHtml,
    emojifyText: emojifyText,
    emojifyHtml: emojifyHtml,
    measureCanvasTextWithIcons: measureCanvasTextWithIcons,
    drawCanvasTextWithIcons: drawCanvasTextWithIcons,
    drawCanvasIcon: drawCanvasIcon,
    preloadAll: preloadAll
  };
})();
