/* ==========================================================================
   ASTROLION 3D — Motore Diorama Voxel Spaziale (Three.js r128)
   - Scultura Voxel 3D volumetrica automatica per tutti i 12 Avatar 12x12
   - Pod Orbitali 3D con propulsori, scudi cristallini, corone e cornici
   - Nucleo Supernova 3D stratificato + Anelli giroscopici + Raid Boss 3D
   - Comete paraboliche 3D, raggi plasma, onde d'urto ed esplosioni fisiche
   - Camera dinamica ammortizzata con centraggio automatico tra HUD e Tastiera
   ========================================================================== */
(function () {
  "use strict";

  const THREE = window.THREE;

  // ==================== STATO INTERNO MOTORE 3D ====================
  let renderer = null;
  let scene = null;
  let camera = null;
  let canvasEl = null;
  let labelsLayerEl = null;
  let webglAvailable = false;

  let sceneMode = "HOME"; // HOME | LOBBY | ARENA | RESULTS
  let cameraStyle = "dynamic"; // dynamic | fixed
  let pixelCrispScale = 1.0;
  let enginePaused = false;

  let roomRef = null;
  let profileRef = { avatar: "astro_krill", frame: "classic", trail: "classic", name: "Pilota" };
  let resultsWinnerRef = null;

  // Luci dinamiche
  let ambientLight = null;
  let hemiLight = null;
  let keyLight = null;
  let rimLight = null;
  let corePointLight = null;
  let holderPointLight = null;

  // Gruppi scena
  let worldRoot = null;
  let starfieldGroup = null;
  let asteroidBeltGroup = null;
  let orbitRingGroup = null;
  let coreGroup = null;
  let podsGroup = null;
  let fxGroup = null;

  // Elementi dinamici
  const orbitSegments = [];
  const orbitChevrons = [];
  const teamDividerBlocks = [];
  const asteroidMeshes = [];
  let starPoints = null;
  let starColorsAttr = null;
  const starBaseColors = [];

  // Nucleo Supernova & Boss 3D (Stylized Low-Poly)
  let coreSphereMesh = null;
  let coreHeartMesh = null;
  let coreCoronaShellMesh = null;
  let coreInnerGlowMesh = null;
  let coreGyro1 = null;
  let coreGyro2 = null;
  let coreSpikesGroup = null;
  let coreFaceGroup = null;
  let coreCrownMesh = null;
  let coreHornsMesh = null;
  let bossOverlordGroup = null;
  let bossSolarBladesGroup = null;
  let bossJawGroup = null;
  let bossArmorGroup = null;
  let megaGaugeBlocks = [];
  let currentCorePaletteKey = "";
  let currentFaceKey = "";

  // Pool Pod Giocatori (max 16)
  const MAX_PODS = 16;
  const podSlots = [];
  const labelNodes = [];

  // Raggi & Effetti 3D
  const tetherNodes = [];
  const megaBeamPool = [];
  const activePassBolts = [];
  const activeParticles = [];
  const activeShockwaves = [];
  const activeBeams = [];
  const floatingPopups = [];
  const activeEmotes = new Map(); // playerId -> { emote, until, domEl }

  // Geometrie condivise per particelle/effetti (zero allocazioni per frame)
  let unitBoxGeo = null;
  const matCache = Object.create(null);
  const stylizedMatCache = Object.create(null);
  const avatarGeoCache = Object.create(null);
  let crownVoxelGeo = null;
  let ghostMiniGeo = null;
  let sharedSpikeOuterGeo = null;
  let sharedSpikeInnerGeo = null;

  // Camera & Animazione
  const camState = {
    pos: { x: 0, y: 12.5, z: 16.5 },
    look: { x: 0, y: 0.3, z: 0 },
    rollDeg: 0,
    shakeMag: 0,
    userYawOffset: 0,
    isDragging: false,
    dragLastX: 0
  };

  let flashOverlayAlpha = 0;
  let flashOverlayColor = "#ffffff";
  let explodingUntil = 0;
  let bossHitUntil = 0;
  let starMood = "normal";
  let lastFrameMs = performance.now();
  let homeDemoTimer = 0;
  let homeDemoHolder = 0;
  let resultsFireworkTimer = 0;

  // ==================== UTILITY COLORI & MATERIALI ====================
  function hexToRgb01(hex) {
    const clean = String(hex || "#ffffff").replace("#", "");
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, "f");
    const num = parseInt(full, 16);
    return {
      r: ((num >> 16) & 255) / 255,
      g: ((num >> 8) & 255) / 255,
      b: (num & 255) / 255
    };
  }

  function shadeRgb(rgb, mult) {
    return {
      r: Math.max(0, Math.min(1, rgb.r * mult)),
      g: Math.max(0, Math.min(1, rgb.g * mult)),
      b: Math.max(0, Math.min(1, rgb.b * mult))
    };
  }

  function lerpRgb(a, b, t) {
    const u = Math.max(0, Math.min(1, t));
    return {
      r: a.r + (b.r - a.r) * u,
      g: a.g + (b.g - a.g) * u,
      b: a.b + (b.b - a.b) * u
    };
  }

  function getFlatMaterial(colorHex, emissiveHex, emissiveIntensity, opacity) {
    const op = typeof opacity === "number" ? opacity : 1;
    const em = emissiveHex || "#000000";
    const ei = emissiveIntensity || 0;
    const key = colorHex + "|" + em + "|" + ei.toFixed(2) + "|" + op.toFixed(2);
    if (!matCache[key]) {
      matCache[key] = new THREE.MeshLambertMaterial({
        color: new THREE.Color(colorHex),
        emissive: new THREE.Color(em),
        emissiveIntensity: ei,
        transparent: op < 0.999,
        opacity: op
      });
    }
    return matCache[key];
  }

  function getStylizedMaterial(colorHex, emissiveHex, emissiveIntensity, shininess, opacity, specularHex) {
    const op = typeof opacity === "number" ? opacity : 1;
    const em = emissiveHex || "#000000";
    const ei = typeof emissiveIntensity === "number" ? emissiveIntensity : 0;
    const sh = typeof shininess === "number" ? shininess : 65;
    const sp = specularHex || "#ffffff";
    const key = [colorHex, em, ei.toFixed(2), sh, op.toFixed(2), sp].join("|");
    if (!stylizedMatCache[key]) {
      stylizedMatCache[key] = new THREE.MeshPhongMaterial({
        color: new THREE.Color(colorHex),
        emissive: new THREE.Color(em),
        emissiveIntensity: ei,
        specular: new THREE.Color(sp),
        shininess: sh,
        flatShading: true,
        transparent: op < 0.999,
        opacity: op
      });
    }
    return stylizedMatCache[key];
  }

  // ==================== COSTRUTTORE MESH VOXEL OTTIMIZZATO (FACE-CULLED) ====================
  // Unisce centinaia di cubetti voxel in una singola BufferGeometry con facce interne rimosse
  // e leggero shading direzionale + ambient occlusion sui vertici per un look Voxel nitidissimo.
  const FACE_DIRS = [
    {
      dir: [1, 0, 0],
      norm: [1, 0, 0],
      shade: 0.88,
      corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]
    },
    {
      dir: [-1, 0, 0],
      norm: [-1, 0, 0],
      shade: 0.82,
      corners: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]]
    },
    {
      dir: [0, 1, 0],
      norm: [0, 1, 0],
      shade: 1.06,
      corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]
    },
    {
      dir: [0, -1, 0],
      norm: [0, -1, 0],
      shade: 0.62,
      corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]
    },
    {
      dir: [0, 0, 1],
      norm: [0, 0, 1],
      shade: 1.0,
      corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]
    },
    {
      dir: [0, 0, -1],
      norm: [0, 0, -1],
      shade: 0.76,
      corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]
    }
  ];

  function buildMergedVoxelGeometry(voxelMap, voxelSize, centerOffset) {
    const positions = [];
    const normals = [];
    const colors = [];
    const indices = [];
    let vertCount = 0;

    const vs = voxelSize || 0.12;
    const ox = centerOffset ? centerOffset.x : 0;
    const oy = centerOffset ? centerOffset.y : 0;
    const oz = centerOffset ? centerOffset.z : 0;

    voxelMap.forEach(function (v, key) {
      const x = v.x;
      const y = v.y;
      const z = v.z;
      const baseRgb = hexToRgb01(v.color);
      const boost = v.bright ? 1.15 : 1.0;

      for (let f = 0; f < 6; f++) {
        const fd = FACE_DIRS[f];
        const nk = (x + fd.dir[0]) + "," + (y + fd.dir[1]) + "," + (z + fd.dir[2]);
        if (voxelMap.has(nk)) continue; // Faccia interna nascosta: saltata!

        const shaded = shadeRgb(baseRgb, fd.shade * boost);
        for (let c = 0; c < 4; c++) {
          const cn = fd.corners[c];
          // Leggero bevel/AO sui bordi inferiori per stacco pixel
          const ao = (cn[1] === 0 && f !== 2) ? 0.93 : 1.0;
          positions.push(
            (x + cn[0] - ox) * vs,
            (y + cn[1] - oy) * vs,
            (z + cn[2] - oz) * vs
          );
          normals.push(fd.norm[0], fd.norm[1], fd.norm[2]);
          colors.push(shaded.r * ao, shaded.g * ao, shaded.b * ao);
        }

        indices.push(
          vertCount, vertCount + 1, vertCount + 2,
          vertCount, vertCount + 2, vertCount + 3
        );
        vertCount += 4;
      }
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeBoundingSphere();
    return geo;
  }

  // ==================== SCULTURA 3D VOLUMETRICA DEI 12 AVATAR ====================
  function getAvatarVoxelGeometry(avatarId, isGhost) {
    const cacheKey = (avatarId || "astro_krill") + (isGhost ? "|ghost" : "|solid");
    if (avatarGeoCache[cacheKey]) return avatarGeoCache[cacheKey];

    const av = (window.AstroSprites && window.AstroSprites.getAvatarById)
      ? window.AstroSprites.getAvatarById(avatarId)
      : null;
    const grid = (av && av.grid) ? av.grid : [
      "...333333...",
      "..31111113..",
      ".3114114113.",
      "..31111113..",
      "...221122...",
      "..11111111..",
      "...11..11..."
    ];
    const pal = (av && av.colors) ? av.colors : { "1": "#22e6ff", "2": "#ffe45e", "3": "#ffffff", "4": "#ff3370" };

    const rows = grid.length;
    const cols = 12;
    const vox = new Map();

    function isFilled(r, c) {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
      const ch = grid[r][c];
      return !!ch && ch !== ".";
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!isFilled(r, c)) continue;
        const ch = grid[r][c];
        let col = isGhost
          ? (ch === "4" ? "#e0f2fe" : (ch === "3" ? "#a5b4fc" : "#6366f1"))
          : (pal[ch] || "#ffffff");

        // Calcola se il pixel è sul bordo della silhouette o nel nucleo volumetrico interno
        const nUp = isFilled(r - 1, c);
        const nDn = isFilled(r + 1, c);
        const nLt = isFilled(r, c - 1);
        const nRt = isFilled(r, c + 1);
        const isInterior = nUp && nDn && nLt && nRt;
        const centerBias = Math.abs(c - 5.5) <= 3.6;

        // Spessore Z smussato (stile toy voxel 3D Crossy Road / 3D Dot Game Heroes)
        let zMin = (isInterior && centerBias) ? -2 : -1;
        let zMax = (isInterior && centerBias) ? 2 : 1;

        // Visiere, occhi e gemme ('3' e '4') sporgono in avanti in rilievo 3D!
        if (ch === "4") {
          zMax += 1;
        } else if (ch === "3" && r >= 1 && r <= 7 && centerBias) {
          zMax += 1;
        }

        const vy = rows - 1 - r; // y=0 ai piedi, y=11 in cima
        for (let z = zMin; z <= zMax; z++) {
          const key = c + "," + vy + "," + z;
          vox.set(key, {
            x: c,
            y: vy,
            z: z,
            color: col,
            bright: ch === "4" || ch === "3"
          });
        }
      }
    }

    // Piccolo zainetto jetpack voxel sul retro del busto per dare profondità a 360°
    if (!isGhost) {
      const packCol = pal["2"] || pal["1"] || "#94a3b8";
      const glowCol = pal["4"] || "#22e6ff";
      for (let px = 4; px <= 7; px++) {
        for (let py = 4; py <= 6; py++) {
          if (vox.has(px + "," + py + ",-1") || vox.has(px + "," + py + ",-2")) {
            const bz = vox.has(px + "," + py + ",-2") ? -3 : -2;
            vox.set(px + "," + py + "," + bz, {
              x: px,
              y: py,
              z: bz,
              color: py === 4 && (px === 4 || px === 7) ? glowCol : packCol,
              bright: py === 4
            });
          }
        }
      }
    }

    const geo = buildMergedVoxelGeometry(vox, 0.135, { x: 6, y: 0, z: 0.5 });
    avatarGeoCache[cacheKey] = geo;
    return geo;
  }

  function getCrownGeometry() {
    if (crownVoxelGeo) return crownVoxelGeo;
    const vox = new Map();
    const ring = [
      [-2, 0, -2], [-1, 0, -2], [0, 0, -2], [1, 0, -2], [2, 0, -2],
      [-2, 0, 2],  [-1, 0, 2],  [0, 0, 2],  [1, 0, 2],  [2, 0, 2],
      [-2, 0, -1], [-2, 0, 0],  [-2, 0, 1],
      [2, 0, -1],  [2, 0, 0],   [2, 0, 1]
    ];
    ring.forEach(function (pt, idx) {
      vox.set(pt[0] + ",0," + pt[2], { x: pt[0], y: 0, z: pt[2], color: "#fde047", bright: true });
      if (idx % 2 === 0) {
        vox.set(pt[0] + ",1," + pt[2], {
          x: pt[0], y: 1, z: pt[2],
          color: (pt[0] === 0 && pt[2] === 2) ? "#ff3370" : "#fef08a",
          bright: true
        });
      }
    });
    vox.set("-2,2,-2", { x: -2, y: 2, z: -2, color: "#ffffff", bright: true });
    vox.set("2,2,-2",  { x: 2,  y: 2, z: -2, color: "#ffffff", bright: true });
    vox.set("-2,2,2",  { x: -2, y: 2, z: 2,  color: "#ffffff", bright: true });
    vox.set("2,2,2",   { x: 2,  y: 2, z: 2,  color: "#ffffff", bright: true });
    vox.set("0,2,2",   { x: 0,  y: 2, z: 2,  color: "#fde047", bright: true });
    crownVoxelGeo = buildMergedVoxelGeometry(vox, 0.11, { x: 0.5, y: 0, z: 0.5 });
    return crownVoxelGeo;
  }

  function getMiniGhostGeometry() {
    if (ghostMiniGeo) return ghostMiniGeo;
    const vox = new Map();
    for (let x = -1; x <= 1; x++) {
      for (let y = 1; y <= 3; y++) {
        for (let z = -1; z <= 1; z++) {
          if (y === 3 && (Math.abs(x) + Math.abs(z) > 1)) continue;
          vox.set(x + "," + y + "," + z, { x: x, y: y, z: z, color: "#c4b5fd", bright: true });
        }
      }
    }
    vox.set("-1,0,0", { x: -1, y: 0, z: 0, color: "#a78bfa", bright: true });
    vox.set("1,0,0",  { x: 1,  y: 0, z: 0, color: "#a78bfa", bright: true });
    vox.set("-1,2,2", { x: -1, y: 2, z: 2, color: "#0f172a", bright: false });
    vox.set("1,2,2",  { x: 1,  y: 2, z: 2, color: "#0f172a", bright: false });
    ghostMiniGeo = buildMergedVoxelGeometry(vox, 0.1, { x: 0.5, y: 0, z: 0.5 });
    return ghostMiniGeo;
  }

  // ==================== COSTRUZIONE NUCLEO SUPERNOVA 3D & RAID BOSS (STYLIZED LOW-POLY) ====================
  function resolveEffectiveCorePalette(heat, isExploding, mode, isRaid, bossPhase) {
    if (isRaid && !isExploding && mode !== "freeze" && mode !== "mega") {
      const ph = bossPhase || 1;
      if (ph >= 3 || heat > 0.82) {
        return {
          spec: "#ffffff",
          core: "#fff1f2",
          mid: "#ff1e56",
          outer: "#500724",
          rim: "#1f020d",
          spark: "#ffe45e"
        };
      }
      if (ph === 2 || heat > 0.55) {
        return {
          spec: "#ffffff",
          core: "#fef9c3",
          mid: "#ff5400",
          outer: "#9f1239",
          rim: "#450a0a",
          spark: "#ffb703"
        };
      }
      return {
        spec: "#ffffff",
        core: "#fef08a",
        mid: "#f97316",
        outer: "#831843",
        rim: "#3b0764",
        spark: "#fde047"
      };
    }
    return window.AstroSprites.resolveCoreTheme(heat, isExploding, mode);
  }

  // Lama/Cristallo Diamante Low-Poly a 8 facce nitide lungo +Y (da y=0 a y=baseLen+tipLen)
  function buildDiamondBladeGeometry(width, thickness, baseLen, tipLen) {
    const w = width || 0.2;
    const th = thickness || 0.13;
    const bL = baseLen || 0.18;
    const tL = tipLen || 0.56;
    const topY = bL + tL;

    const v0 = [0, 0, 0];
    const v1 = [w, bL, 0];
    const v2 = [0, bL, th];
    const v3 = [-w, bL, 0];
    const v4 = [0, bL, -th];
    const v5 = [0, topY, 0];

    const tris = [
      v2, v1, v5,
      v1, v4, v5,
      v4, v3, v5,
      v3, v2, v5,
      v1, v2, v0,
      v4, v1, v0,
      v3, v4, v0,
      v2, v3, v0
    ];

    const positions = new Float32Array(tris.length * 3);
    for (let i = 0; i < tris.length; i++) {
      positions[i * 3] = tris[i][0];
      positions[i * 3 + 1] = tris[i][1];
      positions[i * 3 + 2] = tris[i][2];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
  }

  // Corno ricurvo Low-Poly continuo lungo una curva Bezier cubica 3D (6 lati sfaccettati + vertex colors)
  function buildSweptLowPolyHornGeometry(p0, p1, p2, p3, baseRadius, rings, radialSides, colBaseHex, colMidHex, colTipHex) {
    const numRings = rings || 6;
    const sides = radialSides || 6;
    const cBase = hexToRgb01(colBaseHex || "#4a044e");
    const cMid = hexToRgb01(colMidHex || "#e11d48");
    const cTip = hexToRgb01(colTipHex || "#fef08a");

    function bezierPt(t) {
      const u = 1 - t;
      const b0 = u * u * u;
      const b1 = 3 * u * u * t;
      const b2 = 3 * u * t * t;
      const b3 = t * t * t;
      return new THREE.Vector3(
        b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x,
        b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y,
        b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z
      );
    }

    function bezierTan(t) {
      const u = 1 - t;
      const d0 = 3 * u * u;
      const d1 = 6 * u * t;
      const d2 = 3 * t * t;
      return new THREE.Vector3(
        d0 * (p1.x - p0.x) + d1 * (p2.x - p1.x) + d2 * (p3.x - p2.x),
        d0 * (p1.y - p0.y) + d1 * (p2.y - p1.y) + d2 * (p3.y - p2.y),
        d0 * (p1.z - p0.z) + d1 * (p2.z - p1.z) + d2 * (p3.z - p2.z)
      ).normalize();
    }

    const ringVerts = [];
    const ringColors = [];
    let prevT = bezierTan(0);
    const refUp = Math.abs(prevT.z) < 0.88 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    let curN = new THREE.Vector3().crossVectors(refUp, prevT).normalize();
    const rotQ = new THREE.Quaternion();

    for (let i = 0; i <= numRings; i++) {
      const t = i / numRings;
      const center = bezierPt(t);
      const curT = bezierTan(t);
      if (i > 0) {
        rotQ.setFromUnitVectors(prevT, curT);
        curN.applyQuaternion(rotQ).normalize();
        prevT = curT;
      }
      const curB = new THREE.Vector3().crossVectors(curT, curN).normalize();
      const r = i === numRings ? 0.004 : baseRadius * Math.pow(1 - t, 0.78);
      const col = t < 0.52
        ? lerpRgb(cBase, cMid, t / 0.52)
        : lerpRgb(cMid, cTip, (t - 0.52) / 0.48);

      const verts = [];
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        verts.push(new THREE.Vector3(
          center.x + r * (ca * curN.x + sa * curB.x),
          center.y + r * (ca * curN.y + sa * curB.y),
          center.z + r * (ca * curN.z + sa * curB.z)
        ));
      }
      ringVerts.push(verts);
      ringColors.push(col);
    }

    const posArr = [];
    const colArr = [];

    function pushTri(va, ca, vb, cb, vc, cc) {
      posArr.push(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
      colArr.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
    }

    // Tappo base
    const baseCenter = bezierPt(0);
    const c0 = ringColors[0];
    for (let s = 0; s < sides; s++) {
      const sNext = (s + 1) % sides;
      pushTri(baseCenter, c0, ringVerts[0][sNext], c0, ringVerts[0][s], c0);
    }

    // Segmenti sfaccettati lungo il corno
    for (let i = 0; i < numRings; i++) {
      const rA = ringVerts[i];
      const rB = ringVerts[i + 1];
      const cA = ringColors[i];
      const cB = ringColors[i + 1];
      for (let s = 0; s < sides; s++) {
        const sNext = (s + 1) % sides;
        pushTri(rA[s], cA, rA[sNext], cA, rB[sNext], cB);
        if (i < numRings - 1) {
          pushTri(rA[s], cA, rB[sNext], cB, rB[s], cB);
        } else {
          pushTri(rA[s], cA, rB[sNext], cB, rB[s], cB);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(posArr, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colArr, 3));
    geo.computeVertexNormals();
    return geo;
  }

  // Sfera Stellare Low-Poly Sfaccettata con placche solari nitide e fessure al plasma incandescenti
  function buildCoreSphereGeometry(pal) {
    const baseGeo = new THREE.IcosahedronGeometry(1.05, 2);
    const pos = baseGeo.attributes.position;
    const cSpec = hexToRgb01(pal.spec || "#ffffff");
    const cCore = hexToRgb01(pal.core || "#67e8f9");
    const cMid = hexToRgb01(pal.mid || "#2563eb");
    const cOuter = hexToRgb01(pal.outer || "#1e3a8a");

    const vColors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const len = Math.hypot(x, y, z) || 1;
      const nx = x / len;
      const ny = y / len;
      const nz = z / len;

      // Rilievo tettonico low-poly controllato (più regolare sulla zona viso frontale +Z)
      const cell =
        Math.sin(nx * 4.3 + 0.45) * Math.cos(ny * 4.3 - 0.32) +
        0.58 * Math.sin(nz * 4.7 + nx * 2.1) +
        0.34 * Math.cos((nx - ny + nz) * 3.5);
      const frontFaceZone = (nz > 0.62 && Math.abs(nx) < 0.65 && Math.abs(ny) < 0.55) ? 0.28 : 1.0;
      const dispRadius = 1.04 + cell * 0.052 * frontFaceZone;

      pos.setXYZ(i, nx * dispRadius, ny * dispRadius, nz * dispRadius);

      let rgb;
      if (cell < -0.26) {
        rgb = lerpRgb(cCore, cSpec, Math.min(0.42, (-0.26 - cell) * 0.75));
      } else if (cell < 0.22) {
        rgb = lerpRgb(cCore, cMid, (cell + 0.26) / 0.48);
      } else {
        rgb = lerpRgb(cMid, cOuter, Math.min(1, (cell - 0.22) / 0.78));
      }

      vColors[i * 3] = rgb.r;
      vColors[i * 3 + 1] = rgb.g;
      vColors[i * 3 + 2] = rgb.b;
    }

    baseGeo.setAttribute("color", new THREE.BufferAttribute(vColors, 3));
    const flatGeo = baseGeo.toNonIndexed();
    baseGeo.dispose();

    // Micro-variazione cromatica per singola faccetta triangolare (effetto gemma low-poly ultra-nitida)
    const fCol = flatGeo.attributes.color;
    const triCount = Math.floor(fCol.count / 3);
    for (let t = 0; t < triCount; t++) {
      const h = Math.sin(t * 12.9898 + 7.23) * 43758.5453;
      const frac = h - Math.floor(h);
      const tone = 0.92 + frac * 0.15;
      for (let k = 0; k < 3; k++) {
        const vi = t * 3 + k;
        fCol.setXYZ(
          vi,
          Math.min(1, fCol.getX(vi) * tone),
          Math.min(1, fCol.getY(vi) * tone),
          Math.min(1, fCol.getZ(vi) * tone)
        );
      }
    }

    flatGeo.computeVertexNormals();
    flatGeo.computeBoundingSphere();
    return flatGeo;
  }

  // Prominenza Solare Monoblocco Low-Poly a 6 facce rastremate con gradiente plasma sui vertici
  function buildSolarProminenceSpikeGeo(pal) {
    const sides = 6;
    const cOuter = hexToRgb01(pal.outer || "#1e3a8a");
    const cMid = hexToRgb01(pal.mid || "#2563eb");
    const cSpark = hexToRgb01(pal.spark || "#22e6ff");
    const cSpec = hexToRgb01(pal.spec || "#ffffff");

    const rings = [
      { y: 0.0, rx: 0.15, rz: 0.12, col: cOuter },
      { y: 0.14, rx: 0.195, rz: 0.145, col: cMid },
      { y: 0.42, rx: 0.105, rz: 0.082, col: cSpark },
      { y: 0.78, rx: 0.003, rz: 0.003, col: cSpec }
    ];

    const ringPts = rings.map(function (rg) {
      const pts = [];
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        pts.push([Math.cos(a) * rg.rx, rg.y, Math.sin(a) * rg.rz]);
      }
      return pts;
    });

    const posArr = [];
    const colArr = [];
    function addTri(pa, ca, pb, cb, pc, cc) {
      posArr.push(pa[0], pa[1], pa[2], pb[0], pb[1], pb[2], pc[0], pc[1], pc[2]);
      colArr.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
    }

    for (let r = 0; r < rings.length - 1; r++) {
      const rA = ringPts[r];
      const rB = ringPts[r + 1];
      const cA = rings[r].col;
      const cB = rings[r + 1].col;
      for (let s = 0; s < sides; s++) {
        const sn = (s + 1) % sides;
        // Normale uscente verificata: (rA[sn] - rA[s]) x (rB[s] - rA[s]) -> (-Z) x (+Y) = +X!
        addTri(rA[s], cA, rA[sn], cA, rB[sn], cB);
        addTri(rA[s], cA, rB[sn], cB, rB[s], cB);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(posArr, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colArr, 3));
    geo.computeVertexNormals();
    return geo;
  }

  // Corona Reale 3D Low-Poly per modalità Mega Domanda
  function buildStylizedRoyalCrown() {
    const crownGrp = new THREE.Group();
    const goldMat = getStylizedMaterial("#fbbf24", "#d97706", 0.42, 85, 1, "#fef9c3");
    const brightGoldMat = getStylizedMaterial("#fde047", "#f59e0b", 0.55, 95, 1, "#ffffff");
    const pearlMat = getStylizedMaterial("#ffffff", "#fef08a", 0.85, 95);
    const rubyMat = getStylizedMaterial("#ff2a6d", "#ff2a6d", 0.85, 95);
    const cyanGemMat = getStylizedMaterial("#22e6ff", "#22e6ff", 0.8, 95);

    // Fascia base sfaccettata a 10 lati + anello toroidale inferiore
    const bandGeo = new THREE.CylinderGeometry(0.56, 0.46, 0.24, 10, 1);
    const bandMesh = new THREE.Mesh(bandGeo, goldMat);
    bandMesh.position.y = 0.12;
    crownGrp.add(bandMesh);

    const rimGeo = new THREE.TorusGeometry(0.47, 0.048, 5, 10);
    const rimMesh = new THREE.Mesh(rimGeo, brightGoldMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = 0.02;
    crownGrp.add(rimMesh);

    // 5 Punte a diamante inclinate verso l'esterno + perle ottaedriche in cima + gemme incastonate
    const prongGeo = buildDiamondBladeGeometry(0.14, 0.09, 0.1, 0.36);
    const gemGeo = new THREE.OctahedronGeometry(0.085, 0);
    const pearlGeo = new THREE.OctahedronGeometry(0.068, 0);

    const POINTS = 5;
    for (let i = 0; i < POINTS; i++) {
      // Punto 0 centrato esattamente davanti (+Z)
      const ang = (i / POINTS) * Math.PI * 2;
      const sinA = Math.sin(ang);
      const cosA = Math.cos(ang);

      const prongPivot = new THREE.Group();
      prongPivot.position.set(sinA * 0.51, 0.21, cosA * 0.51);
      prongPivot.rotation.y = ang;
      prongPivot.rotation.x = 0.24; // leggero flare regale verso l'esterno

      const prong = new THREE.Mesh(prongGeo, brightGoldMat);
      prongPivot.add(prong);

      const pearl = new THREE.Mesh(pearlGeo, pearlMat);
      pearl.position.y = 0.48;
      prongPivot.add(pearl);
      crownGrp.add(prongPivot);

      // Gemma frontale incastonata nella fascia
      const gem = new THREE.Mesh(gemGeo, i === 0 ? rubyMat : (i % 2 === 0 ? cyanGemMat : rubyMat));
      gem.position.set(sinA * 0.53, 0.13, cosA * 0.53);
      gem.rotation.y = ang;
      gem.scale.set(i === 0 ? 1.18 : 0.9, i === 0 ? 1.3 : 1.0, 0.75);
      crownGrp.add(gem);
    }

    return crownGrp;
  }

  // Costruisce un arco sorriso/smorfia 3D smussato (chamfer low-poly) continuo senza giunture
  function buildChamferedSmileGeo(arcR, halfSpanRad, thickness) {
    const shape = new THREE.Shape();
    const steps = 10;
    const rOut = arcR + thickness * 0.5;
    const rIn = Math.max(0.03, arcR - thickness * 0.5);
    const aStart = -Math.PI / 2 - halfSpanRad;
    const aEnd = -Math.PI / 2 + halfSpanRad;

    for (let i = 0; i <= steps; i++) {
      const a = aStart + (aEnd - aStart) * (i / steps);
      const px = Math.cos(a) * rOut;
      const py = Math.sin(a) * rOut + arcR;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    for (let j = steps; j >= 0; j--) {
      const a2 = aStart + (aEnd - aStart) * (j / steps);
      shape.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn + arcR);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 1,
      curveSegments: 6
    });
    geo.computeVertexNormals();
    return geo;
  }

  // Volti Espressivi 3D Stylized Low-Poly curvati sulla calotta sferica della Supernova
  function buildFaceLowPolyMesh(faceType) {
    const group = new THREE.Group();
    const darkSocketMat = getStylizedMaterial("#07091c", "#02030a", 0.08, 78, 1, "#94a3b8");
    const shineMat = getStylizedMaterial("#ffffff", "#ffffff", 0.92, 96);
    const cyanGlowMat = getStylizedMaterial("#67e8f9", "#22e6ff", 0.85, 92);
    const dangerMat = getStylizedMaterial("#ff2a6d", "#ff2a6d", 0.88, 88);
    const goldGlowMat = getStylizedMaterial("#fef08a", "#fbbf24", 0.88, 95);
    const frostMat = getStylizedMaterial("#bae6fd", "#38bdf8", 0.65, 90, 0.88);

    const hexPrismGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
    const gemEyeGeo = new THREE.CylinderGeometry(0.118, 0.142, 0.095, 8);
    const octGeo = new THREE.OctahedronGeometry(1, 0);
    const starBladeGeo = buildDiamondBladeGeometry(0.068, 0.055, 0.19, 0.19);

    function addCapsuleBar(parent, x, y, z, rx, ry, rz, rotZ, rotY, rotX, mat) {
      const m = new THREE.Mesh(hexPrismGeo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rotX || 0, rotY || 0, rotZ || 0);
      m.scale.set(rx, ry, rz);
      parent.add(m);
      return m;
    }

    if (faceType === "panic") {
      // Occhi 3D X _ X scolpiti e bocca spalancata esagonale
      [-1, 1].forEach(function (sgn) {
        const eyePivot = new THREE.Group();
        eyePivot.position.set(sgn * 0.37, 0.15, 1.03);
        eyePivot.rotation.y = sgn * 0.32;
        addCapsuleBar(eyePivot, 0, 0, 0, 0.058, 0.37, 0.058, Math.PI / 4, 0, 0, darkSocketMat);
        addCapsuleBar(eyePivot, 0, 0, 0, 0.058, 0.37, 0.058, -Math.PI / 4, 0, 0, darkSocketMat);
        addCapsuleBar(eyePivot, 0, 0, 0.025, 0.03, 0.29, 0.032, Math.PI / 4, 0, 0, dangerMat);
        addCapsuleBar(eyePivot, 0, 0, 0.025, 0.03, 0.29, 0.032, -Math.PI / 4, 0, 0, dangerMat);
        group.add(eyePivot);
      });

      const mouth = new THREE.Mesh(hexPrismGeo, darkSocketMat);
      mouth.position.set(0, -0.25, 1.03);
      mouth.rotation.x = Math.PI / 2 + 0.2;
      mouth.scale.set(0.24, 0.1, 0.18);
      group.add(mouth);

      const tongue = new THREE.Mesh(octGeo, dangerMat);
      tongue.position.set(0, -0.28, 1.08);
      tongue.scale.set(0.135, 0.08, 0.06);
      group.add(tongue);

    } else if (faceType === "mega") {
      // Occhi Gemma Stellare 3D (✦ _ ✦) + Sorriso Jackpot Smussato
      [-1, 1].forEach(function (sgn) {
        const eyePivot = new THREE.Group();
        eyePivot.position.set(sgn * 0.37, 0.15, 1.02);
        eyePivot.rotation.y = sgn * 0.3;

        const socket = new THREE.Mesh(gemEyeGeo, darkSocketMat);
        socket.rotation.x = Math.PI / 2;
        socket.scale.set(1.38, 1.0, 1.38);
        eyePivot.add(socket);

        const vStar = new THREE.Mesh(starBladeGeo, shineMat);
        vStar.position.set(0, -0.19, 0.058);
        eyePivot.add(vStar);

        const hStar = new THREE.Mesh(starBladeGeo, shineMat);
        hStar.rotation.z = -Math.PI / 2;
        hStar.position.set(-0.19, 0, 0.058);
        eyePivot.add(hStar);

        const centerGem = new THREE.Mesh(octGeo, goldGlowMat);
        centerGem.position.set(0, 0, 0.085);
        centerGem.scale.set(0.068, 0.068, 0.05);
        eyePivot.add(centerGem);

        group.add(eyePivot);
      });

      const megaSmile = new THREE.Mesh(buildChamferedSmileGeo(0.32, 0.66, 0.075), darkSocketMat);
      megaSmile.position.set(0, -0.27, 1.02);
      megaSmile.rotation.x = 0.2;
      group.add(megaSmile);

      const smileGlow = new THREE.Mesh(octGeo, goldGlowMat);
      smileGlow.position.set(0, -0.25, 1.09);
      smileGlow.scale.set(0.11, 0.048, 0.045);
      group.add(smileGlow);

    } else if (faceType === "stealth") {
      // Visore tattico Cylon curvato a 5 segmenti lungo l'equatore della sfera
      const visorArc = [-0.44, -0.22, 0, 0.22, 0.44];
      visorArc.forEach(function (ang) {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.21, 0.12), darkSocketMat);
        seg.position.set(Math.sin(ang) * 1.05, 0.13, Math.cos(ang) * 1.05);
        seg.rotation.y = ang;
        group.add(seg);
      });
      const scannerEye = new THREE.Mesh(octGeo, dangerMat);
      scannerEye.position.set(0, 0.13, 1.13);
      scannerEye.scale.set(0.13, 0.065, 0.06);
      scannerEye.name = "stealthScanner";
      group.add(scannerEye);

      const flatMouth = new THREE.Mesh(buildChamferedSmileGeo(0.58, 0.26, 0.052), darkSocketMat);
      flatMouth.position.set(0, -0.24, 1.02);
      flatMouth.rotation.x = 0.2;
      group.add(flatMouth);

    } else if (faceType === "freeze") {
      // Occhi socchiusi > _ < infreddoliti + cristalli di ghiaccio + bocca tremante a zig-zag
      [-1, 1].forEach(function (sgn) {
        const eyePivot = new THREE.Group();
        eyePivot.position.set(sgn * 0.36, 0.14, 1.03);
        eyePivot.rotation.y = sgn * 0.3;
        addCapsuleBar(eyePivot, 0, 0.05, 0, 0.044, 0.23, 0.048, -sgn * 1.08, 0, 0, darkSocketMat);
        addCapsuleBar(eyePivot, 0, -0.05, 0, 0.044, 0.23, 0.048, sgn * 1.08, 0, 0, darkSocketMat);
        const glint = new THREE.Mesh(octGeo, cyanGlowMat);
        glint.position.set(-sgn * 0.04, 0, 0.04);
        glint.scale.set(0.048, 0.048, 0.04);
        eyePivot.add(glint);
        group.add(eyePivot);
      });
      for (let z = 0; z < 4; z++) {
        const zx = -0.18 + z * 0.12;
        const tilt = (z % 2 === 0 ? 1 : -1) * 0.95;
        addCapsuleBar(group, zx, -0.24, 1.04, 0.034, 0.15, 0.038, tilt, 0, 0.2, darkSocketMat);
      }
      const shardGeo = buildDiamondBladeGeometry(0.055, 0.045, 0.06, 0.18);
      const sh1 = new THREE.Mesh(shardGeo, frostMat);
      sh1.position.set(0.58, 0.38, 0.82);
      sh1.rotation.set(0.4, 0.2, -0.6);
      group.add(sh1);

    } else if (faceType === "angry") {
      // Sopracciglia affilate \ _ / + occhi ardenti + ghigno curvo con zanne 3D
      [-1, 1].forEach(function (sgn) {
        const eyePivot = new THREE.Group();
        eyePivot.position.set(sgn * 0.36, 0.13, 1.03);
        eyePivot.rotation.y = sgn * 0.3;

        const socket = new THREE.Mesh(gemEyeGeo, darkSocketMat);
        socket.rotation.x = Math.PI / 2;
        socket.scale.set(1.08, 1.0, 1.16);
        eyePivot.add(socket);

        const pupil = new THREE.Mesh(octGeo, dangerMat);
        pupil.position.set(-sgn * 0.02, -0.01, 0.058);
        pupil.scale.set(0.072, 0.08, 0.048);
        eyePivot.add(pupil);

        const spark = new THREE.Mesh(octGeo, shineMat);
        spark.position.set(-sgn * 0.04, 0.035, 0.082);
        spark.scale.set(0.034, 0.034, 0.03);
        eyePivot.add(spark);

        addCapsuleBar(eyePivot, -sgn * 0.02, 0.175, 0.038, 0.054, 0.34, 0.06, -sgn * 1.18, 0, 0, darkSocketMat);
        group.add(eyePivot);
      });

      const angryGrin = new THREE.Mesh(buildChamferedSmileGeo(0.42, 0.54, 0.068), darkSocketMat);
      angryGrin.position.set(0, -0.21, 1.02);
      angryGrin.rotation.z = Math.PI;
      angryGrin.rotation.x = -0.2;
      group.add(angryGrin);

      const fangGeo = new THREE.ConeGeometry(0.046, 0.125, 4);
      [-0.13, 0.13].forEach(function (fx) {
        const fang = new THREE.Mesh(fangGeo, shineMat);
        fang.position.set(fx, -0.25, 1.09);
        fang.rotation.x = Math.PI + 0.2;
        group.add(fang);
      });

    } else {
      // Normale / Vigile: occhi gemma 3D smussati a 8 facce + sorriso continuo chamfered 3D
      [-1, 1].forEach(function (sgn) {
        const eyePivot = new THREE.Group();
        eyePivot.position.set(sgn * 0.35, 0.13, 1.02);
        eyePivot.rotation.y = sgn * 0.28;

        const eye = new THREE.Mesh(gemEyeGeo, darkSocketMat);
        eye.rotation.x = Math.PI / 2;
        eye.scale.set(1.02, 1.0, 1.34);
        eyePivot.add(eye);

        const hi1 = new THREE.Mesh(octGeo, shineMat);
        hi1.position.set(-0.028, 0.06, 0.058);
        hi1.scale.set(0.056, 0.062, 0.042);
        eyePivot.add(hi1);

        const hi2 = new THREE.Mesh(octGeo, cyanGlowMat);
        hi2.position.set(0.036, -0.058, 0.054);
        hi2.scale.set(0.032, 0.032, 0.032);
        eyePivot.add(hi2);

        group.add(eyePivot);
      });

      const smileMesh = new THREE.Mesh(buildChamferedSmileGeo(0.32, 0.56, 0.058), darkSocketMat);
      smileMesh.position.set(0, -0.25, 1.02);
      smileMesh.rotation.x = 0.22;
      group.add(smileMesh);

      // Goccia di sudore 3D in cristallo ciano (visibile solo quando heat > 0.42)
      const sweatDrop = new THREE.Mesh(buildDiamondBladeGeometry(0.055, 0.05, 0.07, 0.16), cyanGlowMat);
      sweatDrop.position.set(0.66, 0.34, 0.84);
      sweatDrop.rotation.z = -0.15;
      sweatDrop.visible = false;
      sweatDrop.name = "warmSweatDrop";
      group.add(sweatDrop);
    }

    return group;
  }

  // Costruzione del RAID BOSS SUPERNOVA ("Solar Overlord" — fedele a boss_core.png in vero 3D Stylized Low-Poly!)
  function buildRaidBossOverlordRig() {
    const overlord = new THREE.Group();

    const armorDarkMat = getStylizedMaterial("#3b0764", "#1e1b4b", 0.22, 82, 1, "#e879f9");
    const armorCrimMat = getStylizedMaterial("#9f1239", "#4c0519", 0.32, 84, 1, "#fda4af");
    const armorRidgeMat = getStylizedMaterial("#e11d48", "#881337", 0.38, 88, 1, "#fecdd3");
    const flameGoldMat = getStylizedMaterial("#fde047", "#f59e0b", 0.9, 95, 1, "#ffffff");
    const flameCoreMat = getStylizedMaterial("#ffffff", "#fef08a", 0.98, 98, 1, "#ffffff");
    const flameOrangeMat = getStylizedMaterial("#fb923c", "#ea580c", 0.8, 90, 1, "#fef08a");
    const socketMat = getStylizedMaterial("#090314", "#020008", 0.05, 72, 1, "#6b21a8");
    const fangMat = getStylizedMaterial("#ffffff", "#fef08a", 0.62, 95, 1, "#ffffff");

    // 1. CRESTA FIAMMEGGIANTE FRONTALE A 3 PUNTE (come la vampa centrale di boss_core.png)
    const crestGroup = new THREE.Group();
    crestGroup.position.set(0, 0.64, 0.56);
    crestGroup.rotation.x = -0.14;

    const mainCrestArmor = new THREE.Mesh(buildDiamondBladeGeometry(0.35, 0.22, 0.22, 0.96), armorCrimMat);
    crestGroup.add(mainCrestArmor);

    const mainCrestFlame = new THREE.Mesh(buildDiamondBladeGeometry(0.22, 0.26, 0.16, 0.84), flameGoldMat);
    mainCrestFlame.position.set(0, 0.02, 0.05);
    crestGroup.add(mainCrestFlame);

    const mainCrestWhite = new THREE.Mesh(buildDiamondBladeGeometry(0.11, 0.29, 0.12, 0.56), flameCoreMat);
    mainCrestWhite.position.set(0, 0.04, 0.08);
    crestGroup.add(mainCrestWhite);

    [-1, 1].forEach(function (sgn) {
      const sideCrest = new THREE.Group();
      sideCrest.position.set(sgn * 0.31, 0.06, -0.02);
      sideCrest.rotation.z = -sgn * 0.32;
      sideCrest.rotation.y = sgn * 0.2;
      const scOuter = new THREE.Mesh(buildDiamondBladeGeometry(0.16, 0.13, 0.14, 0.54), armorDarkMat);
      const scInner = new THREE.Mesh(buildDiamondBladeGeometry(0.095, 0.15, 0.12, 0.44), flameOrangeMat);
      scInner.position.z = 0.03;
      sideCrest.add(scOuter, scInner);
      crestGroup.add(sideCrest);
    });
    overlord.add(crestGroup);

    // 2. CORNA DEMONIACHE RICURVE 3D A 6 LATI SFACCETTATI
    const hornVertexMat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      emissive: new THREE.Color("#581c87"),
      emissiveIntensity: 0.32,
      specular: new THREE.Color("#fde047"),
      shininess: 86,
      flatShading: true
    });
    [-1, 1].forEach(function (sgn) {
      const hornGeo = buildSweptLowPolyHornGeometry(
        new THREE.Vector3(sgn * 0.64, 0.36, 0.42),
        new THREE.Vector3(sgn * 1.18, 0.54, 0.52),
        new THREE.Vector3(sgn * 1.32, 1.06, 0.34),
        new THREE.Vector3(sgn * 0.96, 1.48, 0.18),
        0.195,
        7,
        6,
        "#3b0764",
        "#e11d48",
        "#fef08a"
      );
      overlord.add(new THREE.Mesh(hornGeo, hornVertexMat));
    });

    // 3. ARCATE SOPRACCIGLIARI CORAZZATE FEROCI (\ /) & OCCHI SOLARI INCANDESCENTI AD ALTO CONTRASTO
    const eyeSocketGeo = buildDiamondBladeGeometry(0.165, 0.1, 0.24, 0.34);
    const eyeBladeGeo = buildDiamondBladeGeometry(0.115, 0.11, 0.18, 0.27);
    const pupilBladeGeo = buildDiamondBladeGeometry(0.065, 0.12, 0.13, 0.18);
    const browGeo = new THREE.CylinderGeometry(0.065, 0.115, 0.64, 5);
    const podGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.18, 6);

    [-1, 1].forEach(function (sgn) {
      // Pod auricolari/tempie corazzati viola
      const earPod = new THREE.Mesh(podGeo, armorDarkMat);
      earPod.position.set(sgn * 0.96, 0.04, 0.36);
      earPod.rotation.z = Math.PI / 2;
      earPod.rotation.y = sgn * 0.32;
      overlord.add(earPod);

      const earGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.125, 0), flameOrangeMat);
      earGem.position.set(sgn * 1.06, 0.04, 0.39);
      overlord.add(earGem);

      // Occhio feroce obliquo (\ a sx, / a dx -> rotZ = -sgn * 1.08!) con orbita scura ad alto contrasto
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(sgn * 0.39, 0.09, 0.98);
      eyeGrp.rotation.y = sgn * 0.3;
      eyeGrp.rotation.z = -sgn * 1.08;

      const sock = new THREE.Mesh(eyeSocketGeo, socketMat);
      sock.position.set(0, -0.24, 0.01);
      eyeGrp.add(sock);

      const glowEye = new THREE.Mesh(eyeBladeGeo, flameGoldMat);
      glowEye.position.set(0, -0.19, 0.045);
      eyeGrp.add(glowEye);

      const hotCore = new THREE.Mesh(pupilBladeGeo, flameCoreMat);
      hotCore.position.set(0, -0.15, 0.07);
      eyeGrp.add(hotCore);

      overlord.add(eyeGrp);

      // Sopracciglio corazzato scolpito a V feroce (\ a sx, / a dx -> rotZ = -sgn * 1.15!)
      const brow = new THREE.Mesh(browGeo, armorCrimMat);
      brow.position.set(sgn * 0.38, 0.27, 1.03);
      brow.rotation.y = sgn * 0.28;
      brow.rotation.z = -sgn * 1.15;
      overlord.add(brow);

      // Zigomo corazzato esterno scolpito verso la mascella
      const cheek = new THREE.Mesh(buildDiamondBladeGeometry(0.15, 0.12, 0.16, 0.44), armorDarkMat);
      cheek.position.set(sgn * 0.78, -0.24, 0.64);
      cheek.rotation.set(0.28, sgn * 0.52, -sgn * 0.75);
      overlord.add(cheek);
    });

    // Ponte nasale corazzato e arcata labbro superiore
    const noseBridge = new THREE.Mesh(buildDiamondBladeGeometry(0.13, 0.12, 0.14, 0.28), armorCrimMat);
    noseBridge.position.set(0, 0.12, 1.04);
    noseBridge.rotation.x = Math.PI + 0.18;
    overlord.add(noseBridge);

    const upperMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.62, 6), armorCrimMat);
    upperMuzzle.position.set(0, -0.18, 1.02);
    upperMuzzle.rotation.z = Math.PI / 2;
    overlord.add(upperMuzzle);

    // 4. MASCELLA CORAZZATA ARTICOLATA & CAVITÀ FAUCI SCURA CON FORNACE + 4 ZANNE BIANCHE NITIDE
    bossJawGroup = new THREE.Group();
    bossJawGroup.position.set(0, -0.32, 0.86);

    // Cavità profonda scura dietro le zanne per stacco netto al 100%!
    const darkMawCavity = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.27, 0.2, 6), socketMat);
    darkMawCavity.rotation.x = Math.PI / 2;
    darkMawCavity.position.set(0, 0.04, 0.1);
    darkMawCavity.scale.set(1.22, 1, 0.78);
    bossJawGroup.add(darkMawCavity);

    // Brace fornace interna incastonata in profondità
    const furnaceHeart = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), flameOrangeMat);
    furnaceHeart.position.set(0, 0.02, 0.16);
    furnaceHeart.scale.set(1.35, 0.52, 0.45);
    bossJawGroup.add(furnaceHeart);

    // Mentoniera / Mandibola inferiore corazzata low-poly
    const chinGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.18, 0.26, 6), armorDarkMat);
    chinGuard.position.set(0, -0.15, 0.09);
    chinGuard.rotation.y = Math.PI / 6;
    chinGuard.scale.set(1.24, 1, 0.86);
    bossJawGroup.add(chinGuard);

    const chinTrim = new THREE.Mesh(buildDiamondBladeGeometry(0.22, 0.12, 0.1, 0.22), armorRidgeMat);
    chinTrim.position.set(0, -0.05, 0.21);
    chinTrim.rotation.x = Math.PI - 0.25;
    bossJawGroup.add(chinTrim);

    // 4 Zanne Piramidali Bianche ad altissimo contrasto contro la cavità scura
    const fangGeo = new THREE.ConeGeometry(0.058, 0.17, 4);
    [-0.2, 0.2].forEach(function (fx) {
      const upperFang = new THREE.Mesh(fangGeo, fangMat);
      upperFang.position.set(fx, 0.12, 0.22);
      upperFang.rotation.x = Math.PI;
      bossJawGroup.add(upperFang);

      const lowerFang = new THREE.Mesh(fangGeo, fangMat);
      lowerFang.position.set(fx * 0.72, -0.03, 0.22);
      bossJawGroup.add(lowerFang);
    });

    overlord.add(bossJawGroup);

    // 5. RAGGIERA DI 8 GRANDI LAME SOLARI A DOPPIO STRATO BEN DISTANZIATE
    bossSolarBladesGroup = new THREE.Group();
    bossSolarBladesGroup.position.set(0, 0.02, -0.14);

    const outerSolarGeo = buildDiamondBladeGeometry(0.27, 0.14, 0.22, 0.94);
    const innerSolarGeo = buildDiamondBladeGeometry(0.155, 0.18, 0.18, 0.8);

    const BLADE_ANGLES = [
      0.66, -0.66,
      1.24, -1.24,
      1.82, -1.82,
      2.44, -2.44
    ];
    BLADE_ANGLES.forEach(function (ang, idx) {
      const bladePivot = new THREE.Group();
      const zTilt = (idx % 2 === 0 ? -0.16 : 0.12);
      bladePivot.rotation.z = ang;
      bladePivot.rotation.x = zTilt;
      bladePivot.userData.baseZ = ang;
      bladePivot.userData.baseXTilt = zTilt;

      const bOuter = new THREE.Mesh(outerSolarGeo, armorRidgeMat);
      bOuter.position.y = 0.8;
      const bInner = new THREE.Mesh(innerSolarGeo, idx % 2 === 0 ? flameGoldMat : flameOrangeMat);
      bInner.position.set(0, 0.84, 0.03);

      bladePivot.add(bOuter, bInner);
      bossSolarBladesGroup.add(bladePivot);
    });

    overlord.add(bossSolarBladesGroup);
    return overlord;
  }

  // Costruisce un Monolite Scudo Bastione Low-Poly orbitante (proporzionato per non coprire mai il volto del Boss!)
  function buildBossBastionMonolith(idx) {
    const bastion = new THREE.Group();
    bastion.userData.idx = idx;

    const hullMat = getStylizedMaterial("#2e1065", "#1e1b4b", 0.28, 82, 1, "#c4b5fd");
    const trimMat = getStylizedMaterial("#581c87", "#4c1d95", 0.35, 88, 1, "#e9d5ff");
    const gemMat = getStylizedMaterial("#a855f7", "#a855f7", 0.9, 95, 1, "#ffffff");

    const upperShield = new THREE.Mesh(buildDiamondBladeGeometry(0.21, 0.14, 0.1, 0.42), hullMat);
    upperShield.position.y = 0.14;
    bastion.add(upperShield);

    const lowerShield = new THREE.Mesh(buildDiamondBladeGeometry(0.21, 0.14, 0.1, 0.42), hullMat);
    lowerShield.rotation.z = Math.PI;
    lowerShield.position.y = -0.14;
    bastion.add(lowerShield);

    [-1, 1].forEach(function (sgn) {
      const wing = new THREE.Mesh(buildDiamondBladeGeometry(0.085, 0.09, 0.18, 0.26), trimMat);
      wing.position.set(sgn * 0.18, -0.22, 0);
      wing.rotation.z = -sgn * 0.16;
      bastion.add(wing);
    });

    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), gemMat);
    coreGem.scale.set(0.95, 1.32, 0.95);
    coreGem.name = "bastionGem";
    bastion.add(coreGem);

    bastion.userData.coreGem = coreGem;
    return bastion;
  }

  function createCoreRig() {
    coreGroup = new THREE.Group();
    coreGroup.position.set(0, 1.35, 0);

    const initPal = window.AstroSprites.resolveCoreTheme(0.1, false, "normal");

    // 1. Cuore interno incandescente sfaccettato
    coreHeartMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.84, 1),
      getStylizedMaterial("#ffffff", "#67e8f9", 0.92, 95)
    );
    coreGroup.add(coreHeartMesh);

    // 2. Crosta Stellare Low-Poly principale con fessure al plasma
    const coreMat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      emissive: new THREE.Color("#112244"),
      emissiveIntensity: 0.28,
      specular: new THREE.Color("#3b4c6b"),
      shininess: 46,
      flatShading: true
    });
    coreSphereMesh = new THREE.Mesh(buildCoreSphereGeometry(initPal), coreMat);
    coreGroup.add(coreSphereMesh);
    currentCorePaletteKey = "init";

    // 3. Aura Fresnel Rim Shader (alone energetico morbido sul bordo sferico senza stacchi circolari!)
    const coronaMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#22e6ff") },
        uOpacity: { value: 0.58 }
      },
      vertexShader:
        "varying vec3 vNormalView;\n" +
        "varying vec3 vViewDir;\n" +
        "void main() {\n" +
        "  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);\n" +
        "  vNormalView = normalize(normalMatrix * normal);\n" +
        "  vViewDir = normalize(-mvPos.xyz);\n" +
        "  gl_Position = projectionMatrix * mvPos;\n" +
        "}",
      fragmentShader:
        "uniform vec3 uColor;\n" +
        "uniform float uOpacity;\n" +
        "varying vec3 vNormalView;\n" +
        "varying vec3 vViewDir;\n" +
        "void main() {\n" +
        "  float rim = 1.0 - max(0.0, dot(normalize(vNormalView), normalize(vViewDir)));\n" +
        "  float glow = pow(rim, 3.1) * uOpacity;\n" +
        "  gl_FragColor = vec4(uColor, glow);\n" +
        "}",
      transparent: true,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    coreCoronaShellMesh = new THREE.Mesh(new THREE.SphereGeometry(1.08, 28, 20), coronaMat);
    coreGroup.add(coreCoronaShellMesh);

    // 4. Alone radiale ultra-sfumato dietro il Nucleo ( decadimento cubico senza bordi visibili )
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 128;
    glowCanvas.height = 128;
    const gCtx = glowCanvas.getContext("2d");
    const grad = gCtx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.58)");
    grad.addColorStop(0.22, "rgba(255, 255, 255, 0.26)");
    grad.addColorStop(0.45, "rgba(255, 255, 255, 0.09)");
    grad.addColorStop(0.7, "rgba(255, 255, 255, 0.02)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 128, 128);
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: new THREE.Color("#22e6ff"),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    coreInnerGlowMesh = new THREE.Sprite(glowMat);
    coreInnerGlowMesh.scale.set(5.2, 5.2, 1);
    coreGroup.add(coreInnerGlowMesh);

    // 5. Anello Giroscopico Astrolabio 1 (Vero Toroide Low-Poly sfaccettato + 6 Nodi Cristallo)
    coreGyro1 = new THREE.Group();
    const gyro1RingMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.68, 0.052, 5, 36),
      getStylizedMaterial("#22e6ff", "#0284c7", 0.55, 88)
    );
    gyro1RingMesh.rotation.x = Math.PI / 2;
    gyro1RingMesh.name = "ringMain";
    coreGyro1.add(gyro1RingMesh);

    const gyro1TrimMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.56, 0.022, 4, 36),
      getStylizedMaterial("#ffffff", "#67e8f9", 0.85, 95)
    );
    gyro1TrimMesh.rotation.x = Math.PI / 2;
    gyro1TrimMesh.name = "ringTrim";
    coreGyro1.add(gyro1TrimMesh);

    const clampGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.15, 6);
    const nodeGemGeo = new THREE.OctahedronGeometry(0.125, 0);
    coreGyro1.userData.crystals = [];
    coreGyro1.userData.clamps = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const nodeGrp = new THREE.Group();
      nodeGrp.position.set(Math.cos(a) * 1.68, 0, Math.sin(a) * 1.68);
      nodeGrp.rotation.y = -a;

      const clamp = new THREE.Mesh(clampGeo, getStylizedMaterial("#1e3a8a", "#1d4ed8", 0.35, 80));
      clamp.rotation.z = Math.PI / 2;
      const cry = new THREE.Mesh(nodeGemGeo, getStylizedMaterial("#ffffff", "#22e6ff", 0.9, 95));
      cry.scale.set(1.25, 0.85, 0.85);
      nodeGrp.add(clamp, cry);
      coreGyro1.add(nodeGrp);
      coreGyro1.userData.clamps.push(clamp);
      coreGyro1.userData.crystals.push(cry);
    }
    coreGyro1.rotation.x = 0.32;
    coreGroup.add(coreGyro1);

    // 6. Anello Giroscopico Overdrive 2 (Toroide inclinato + 8 Alette Diamante)
    coreGyro2 = new THREE.Group();
    const gyro2RingMesh = new THREE.Mesh(
      new THREE.TorusGeometry(2.04, 0.042, 5, 40),
      getStylizedMaterial("#ffe45e", "#f59e0b", 0.65, 90)
    );
    gyro2RingMesh.rotation.x = Math.PI / 2;
    gyro2RingMesh.name = "ringMain";
    coreGyro2.add(gyro2RingMesh);

    const finGeo = buildDiamondBladeGeometry(0.085, 0.065, 0.08, 0.26);
    const upVec = new THREE.Vector3(0, 1, 0);
    coreGyro2.userData.fins = [];
    for (let j = 0; j < 8; j++) {
      const a2 = (j / 8) * Math.PI * 2;
      const dirVec = new THREE.Vector3(Math.cos(a2), 0, Math.sin(a2));
      const fin = new THREE.Mesh(finGeo, getStylizedMaterial("#ffffff", "#ffe45e", 0.85, 95));
      fin.position.set(dirVec.x * 2.02, 0, dirVec.z * 2.02);
      fin.quaternion.setFromUnitVectors(upVec, dirVec);
      coreGyro2.add(fin);
      coreGyro2.userData.fins.push(fin);
    }
    coreGyro2.rotation.z = 0.68;
    coreGyro2.rotation.x = -0.42;
    coreGroup.add(coreGyro2);

    // 7. Prominenze Solari Monoblocco Low-Poly a 6 facce con collare d'eruzione esagonale
    sharedSpikeOuterGeo = buildSolarProminenceSpikeGeo(initPal);
    const spikeVertexMat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      emissive: new THREE.Color("#0284c7"),
      emissiveIntensity: 0.42,
      specular: new THREE.Color("#e0f2fe"),
      shininess: 78,
      flatShading: true
    });
    const collarGeo = new THREE.CylinderGeometry(0.165, 0.22, 0.1, 6);

    coreSpikesGroup = new THREE.Group();
    coreSpikesGroup.userData.spikeMat = spikeVertexMat;
    const rawSpikeDirs = [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1],
      [0.72, 0.7, 0.12], [-0.72, 0.7, 0.12], [0.72, -0.7, 0.12], [-0.72, -0.7, 0.12],
      [0.62, 0.35, -0.68], [-0.62, 0.35, -0.68], [0, -0.65, -0.75]
    ];
    rawSpikeDirs.forEach(function (d, idx) {
      const dirNorm = new THREE.Vector3(d[0], d[1], d[2]).normalize();
      const spPivot = new THREE.Group();
      spPivot.quaternion.setFromUnitVectors(upVec, dirNorm);
      spPivot.userData.dir = [dirNorm.x, dirNorm.y, dirNorm.z];
      spPivot.userData.isPrimary = idx < 9;

      const spireMesh = new THREE.Mesh(sharedSpikeOuterGeo, spikeVertexMat);
      const collarMesh = new THREE.Mesh(collarGeo, getStylizedMaterial("#1e3a8a", "#0284c7", 0.32, 75));
      collarMesh.position.y = 0.04;
      const sc = idx < 9 ? 1.0 : 0.78;
      spPivot.scale.set(sc, sc, sc);
      spPivot.add(collarMesh, spireMesh);
      spPivot.userData.spireMesh = spireMesh;
      spPivot.userData.collarMesh = collarMesh;
      coreSpikesGroup.add(spPivot);
    });
    coreGroup.add(coreSpikesGroup);

    // 8. Volto espressivo Stylized Low-Poly (modalità standard)
    coreFaceGroup = buildFaceLowPolyMesh("normal");
    currentFaceKey = "normal";
    coreGroup.add(coreFaceGroup);

    // 9. Corona Reale 3D Low-Poly sopra il Nucleo (Mega Domanda)
    coreCrownMesh = buildStylizedRoyalCrown();
    coreCrownMesh.scale.set(1.15, 1.15, 1.15);
    coreCrownMesh.position.set(0, 1.24, 0);
    coreCrownMesh.visible = false;
    coreGroup.add(coreCrownMesh);

    // 10. Corna Ricurve 3D Low-Poly per Bomba Critica (-2 Vite)
    coreHornsMesh = new THREE.Group();
    const critHornMat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      emissive: new THREE.Color("#b45309"),
      emissiveIntensity: 0.45,
      specular: new THREE.Color("#ffffff"),
      shininess: 90,
      flatShading: true
    });
    [-1, 1].forEach(function (sgn) {
      const chGeo = buildSweptLowPolyHornGeometry(
        new THREE.Vector3(sgn * 0.48, 0.86, 0.12),
        new THREE.Vector3(sgn * 0.84, 1.08, 0.18),
        new THREE.Vector3(sgn * 0.95, 1.38, 0.1),
        new THREE.Vector3(sgn * 0.72, 1.62, 0.04),
        0.145,
        6,
        6,
        "#9f1239",
        "#f97316",
        "#fef08a"
      );
      coreHornsMesh.add(new THREE.Mesh(chGeo, critHornMat));
    });
    coreHornsMesh.visible = false;
    coreGroup.add(coreHornsMesh);

    // 11. TRASFORMAZIONE RAID BOSS SUPERNOVA ("Solar Overlord" + 4 Monoliti Bastione Low-Poly)
    bossOverlordGroup = buildRaidBossOverlordRig();
    bossOverlordGroup.visible = false;
    coreGroup.add(bossOverlordGroup);

    bossArmorGroup = new THREE.Group();
    for (let b = 0; b < 4; b++) {
      bossArmorGroup.add(buildBossBastionMonolith(b));
    }
    bossArmorGroup.visible = false;
    coreGroup.add(bossArmorGroup);

    // 12. Anello Countdown Mega Domanda (28 cristalli prisma low-poly sul piano orizzontale)
    megaGaugeBlocks = [];
    const gaugeCrystalGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.24, 5);
    for (let g = 0; g < 28; g++) {
      const ga = -Math.PI / 2 + (g / 28) * Math.PI * 2;
      const blk = new THREE.Mesh(gaugeCrystalGeo, getStylizedMaterial("#ffe45e", "#f59e0b", 0.75, 90));
      blk.position.set(Math.cos(ga) * 2.55, -0.95, Math.sin(ga) * 2.55);
      blk.rotation.z = Math.PI / 2;
      blk.rotation.y = -ga + Math.PI / 2;
      blk.visible = false;
      coreGroup.add(blk);
      megaGaugeBlocks.push(blk);
    }

    worldRoot.add(coreGroup);
  }

  // ==================== COSTRUZIONE POD GIOCATORE VOXEL 3D ====================
  function buildPodPlatformBase() {
    const vox = new Map();
    // Piattaforma ottagonale a gradini 7x2x7
    for (let x = -3; x <= 3; x++) {
      for (let z = -3; z <= 3; z++) {
        if (Math.abs(x) + Math.abs(z) >= 5) continue;
        // Piano superiore metallico scuro
        const isCenter = Math.abs(x) <= 1 && Math.abs(z) <= 1;
        vox.set(x + ",1," + z, {
          x: x, y: 1, z: z,
          color: isCenter ? "#1e294b" : "#111833",
          bright: false
        });
        // Scafo inferiore rastremato
        if (Math.abs(x) <= 2 && Math.abs(z) <= 2 && (Math.abs(x) + Math.abs(z) < 4)) {
          vox.set(x + ",0," + z, {
            x: x, y: 0, z: z,
            color: "#090d1f",
            bright: false
          });
        }
      }
    }
    return buildMergedVoxelGeometry(vox, 0.24, { x: 0.5, y: 1.5, z: 0.5 });
  }

  let sharedPlatformGeo = null;

  function createPodSlot(slotIdx) {
    if (!sharedPlatformGeo) sharedPlatformGeo = buildPodPlatformBase();

    const root = new THREE.Group();
    root.visible = false;

    // 1. Piattaforma base
    const deckMesh = new THREE.Mesh(
      sharedPlatformGeo,
      new THREE.MeshLambertMaterial({ vertexColors: true })
    );
    root.add(deckMesh);

    // 2. Anello Bordo Luminoso (colore Frame cosmetico / Squadra / Bomba)
    const rimGroup = new THREE.Group();
    const rimMat = new THREE.MeshLambertMaterial({
      color: new THREE.Color("#384ea8"),
      emissive: new THREE.Color("#22e6ff"),
      emissiveIntensity: 0.45
    });
    const rimPositions = [
      [0, -0.05, 0.92, 1.15, 0.14, 0.14],
      [0, -0.05, -0.92, 1.15, 0.14, 0.14],
      [0.92, -0.05, 0, 0.14, 0.14, 1.15],
      [-0.92, -0.05, 0, 0.14, 0.14, 1.15]
    ];
    rimPositions.forEach(function (rp) {
      const bar = new THREE.Mesh(unitBoxGeo, rimMat);
      bar.position.set(rp[0], rp[1], rp[2]);
      bar.scale.set(rp[3], rp[4], rp[5]);
      rimGroup.add(bar);
    });

    // 4 Piloni angolari cosmetici
    const pylonMat = new THREE.MeshLambertMaterial({
      color: new THREE.Color("#22e6ff"),
      emissive: new THREE.Color("#22e6ff"),
      emissiveIntensity: 0.55
    });
    const corners = [[-0.68, 0.68], [0.68, 0.68], [-0.68, -0.68], [0.68, -0.68]];
    corners.forEach(function (cn) {
      const py = new THREE.Mesh(unitBoxGeo, pylonMat);
      py.position.set(cn[0], 0.04, cn[1]);
      py.scale.set(0.2, 0.24, 0.2);
      rimGroup.add(py);
    });
    root.add(rimGroup);

    // 3. Fiamma Propulsore Voxel sotto il pod
    const thrusterMat = new THREE.MeshLambertMaterial({
      color: new THREE.Color("#22e6ff"),
      emissive: new THREE.Color("#22e6ff"),
      emissiveIntensity: 0.9
    });
    const thrusterMesh = new THREE.Mesh(unitBoxGeo, thrusterMat);
    thrusterMesh.position.set(0, -0.52, 0);
    thrusterMesh.scale.set(0.42, 0.35, 0.42);
    root.add(thrusterMesh);

    // 4. Mirino Target-Lock 3D rotante a terra per chi ha la bomba!
    const targetLockGroup = new THREE.Group();
    const lockMat = new THREE.MeshLambertMaterial({
      color: new THREE.Color("#ff3370"),
      emissive: new THREE.Color("#ff3370"),
      emissiveIntensity: 0.85
    });
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const br1 = new THREE.Mesh(unitBoxGeo, lockMat);
      br1.position.set(Math.cos(ang) * 1.32, 0.02, Math.sin(ang) * 1.32);
      br1.rotation.y = -ang;
      br1.scale.set(0.14, 0.12, 0.48);
      const br2 = new THREE.Mesh(unitBoxGeo, lockMat);
      br2.position.set(Math.cos(ang) * 1.15, 0.02, Math.sin(ang) * 1.15);
      br2.rotation.y = -ang;
      br2.scale.set(0.42, 0.12, 0.12);
      targetLockGroup.add(br1, br2);
    }
    targetLockGroup.visible = false;
    root.add(targetLockGroup);

    // 5. Personaggio Avatar Voxel 3D
    const charPivot = new THREE.Group();
    charPivot.position.set(0, 0.1, 0);
    const charMat = new THREE.MeshLambertMaterial({
      vertexColors: true,
      transparent: false,
      opacity: 1
    });
    const charMesh = new THREE.Mesh(getAvatarVoxelGeometry("astro_krill", false), charMat);
    charPivot.add(charMesh);

    // Corona 3D sopra la testa del personaggio
    const crownMesh = new THREE.Mesh(
      getCrownGeometry(),
      new THREE.MeshLambertMaterial({ vertexColors: true, emissive: new THREE.Color("#b45309"), emissiveIntensity: 0.35 })
    );
    crownMesh.position.set(0, 1.72, 0);
    crownMesh.visible = false;
    charPivot.add(crownMesh);

    // Spiritello Fantasma 3D quando eliminato
    const miniGhostMesh = new THREE.Mesh(
      getMiniGhostGeometry(),
      new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.82 })
    );
    miniGhostMesh.position.set(0.68, 1.35, 0.25);
    miniGhostMesh.visible = false;
    charPivot.add(miniGhostMesh);

    root.add(charPivot);

    // 6. Scudo Quantico 3D (cristalli voxel orbitanti)
    const shieldGroup = new THREE.Group();
    shieldGroup.position.set(0, 0.82, 0);
    const shMat1 = getFlatMaterial("#12f29d", "#12f29d", 0.75);
    const shMat2 = getFlatMaterial("#22e6ff", "#22e6ff", 0.75);
    for (let s = 0; s < 10; s++) {
      const sa = (s / 10) * Math.PI * 2;
      const cry = new THREE.Mesh(unitBoxGeo, s % 2 === 0 ? shMat1 : shMat2);
      cry.position.set(Math.cos(sa) * 1.05, Math.sin(sa * 2) * 0.18, Math.sin(sa) * 1.05);
      cry.scale.set(0.16, 0.22, 0.16);
      shieldGroup.add(cry);
    }
    shieldGroup.visible = false;
    root.add(shieldGroup);

    podsGroup.add(root);

    return {
      idx: slotIdx,
      root: root,
      deckMesh: deckMesh,
      rimMat: rimMat,
      pylonMat: pylonMat,
      thrusterMesh: thrusterMesh,
      thrusterMat: thrusterMat,
      targetLockGroup: targetLockGroup,
      lockMat: lockMat,
      charPivot: charPivot,
      charMesh: charMesh,
      charMat: charMat,
      crownMesh: crownMesh,
      miniGhostMesh: miniGhostMesh,
      shieldGroup: shieldGroup,
      avatarKey: "astro_krill|solid",
      curX: 0,
      curZ: 0,
      initializedPos: false,
      jumpAnim: 0 // >0 quando ha appena risposto (salto + piroetta 360°!)
    };
  }

  // ==================== COSTRUZIONE SPAZIO, STELLE & ANELLO ORBITALE ====================
  function createSpaceEnvironment() {
    // 1. Campo Stellare 3D Voxel a punti nitidi
    starfieldGroup = new THREE.Group();
    const starCount = 420;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = ["#ffffff", "#9be7ff", "#fde047", "#ff9ebb", "#c4b5fd"];

    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const rad = 26 + Math.random() * 58;
      starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = rad * Math.cos(phi) * 0.65 + 4;
      starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta) - 6;

      const c = hexToRgb01(palette[i % palette.length]);
      starBaseColors.push(c);
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starColorsAttr = new THREE.BufferAttribute(starCol, 3);
    starGeo.setAttribute("color", starColorsAttr);

    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    });
    starPoints = new THREE.Points(starGeo, starMat);
    starfieldGroup.add(starPoints);
    scene.add(starfieldGroup);

    // 2. Cintura esterna di piccoli Asteroidi Voxel 3D lontani (cornice scenografica pulita)
    asteroidBeltGroup = new THREE.Group();
    for (let a = 0; a < 14; a++) {
      const ang = (a / 14) * Math.PI * 2 + (a % 3) * 0.15;
      const dist = 16.5 + (a % 4) * 3.2;
      const vox = new Map();
      const baseCol = a % 3 === 0 ? "#1e294b" : (a % 3 === 1 ? "#281e46" : "#17253b");
      const accentCol = a % 4 === 0 ? "#22e6ff" : (a % 4 === 1 ? "#df57f7" : "#384ea8");
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            if (Math.abs(x) + Math.abs(y) + Math.abs(z) === 3 && ((x + z + a) % 2 === 0)) continue;
            const isCrystal = x === 0 && y === 1 && z === 1 && (a % 2 === 0);
            vox.set(x + "," + y + "," + z, {
              x: x, y: y, z: z,
              color: isCrystal ? accentCol : baseCol,
              bright: isCrystal
            });
          }
        }
      }
      const astMesh = new THREE.Mesh(
        buildMergedVoxelGeometry(vox, 0.28 + (a % 3) * 0.08, { x: 0.5, y: 0.5, z: 0.5 }),
        new THREE.MeshLambertMaterial({ vertexColors: true })
      );
      astMesh.position.set(
        Math.cos(ang) * dist,
        -2.2 + ((a % 5) - 2) * 1.1,
        Math.sin(ang) * dist * 0.85
      );
      astMesh.userData.rotSpd = 0.003 + (a % 4) * 0.0015;
      asteroidBeltGroup.add(astMesh);
      asteroidMeshes.push(astMesh);
    }
    scene.add(asteroidBeltGroup);

    // 3. Anello Orbitale Voxel 3D (56 segmenti + 6 frecce direzionali + linea divisione Squadre)
    orbitRingGroup = new THREE.Group();
    const SEG_COUNT = 56;
    for (let i = 0; i < SEG_COUNT; i++) {
      const segMat = new THREE.MeshLambertMaterial({
        color: new THREE.Color("#3b5bdb"),
        emissive: new THREE.Color("#2244aa"),
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.72
      });
      const seg = new THREE.Mesh(unitBoxGeo, segMat);
      seg.userData.idx = i;
      orbitRingGroup.add(seg);
      orbitSegments.push(seg);
    }

    // 6 Frecce Chevron 3D lungo l'orbita
    for (let c = 0; c < 6; c++) {
      const chevGroup = new THREE.Group();
      const cMat = new THREE.MeshLambertMaterial({
        color: new THREE.Color("#22e6ff"),
        emissive: new THREE.Color("#22e6ff"),
        emissiveIntensity: 0.8
      });
      const tip = new THREE.Mesh(unitBoxGeo, cMat);
      tip.scale.set(0.22, 0.14, 0.22);
      const wingL = new THREE.Mesh(unitBoxGeo, cMat);
      wingL.position.set(-0.18, 0, -0.2);
      wingL.scale.set(0.18, 0.12, 0.18);
      const wingR = new THREE.Mesh(unitBoxGeo, cMat);
      wingR.position.set(0.18, 0, -0.2);
      wingR.scale.set(0.18, 0.12, 0.18);
      chevGroup.add(tip, wingL, wingR);
      chevGroup.userData.mat = cMat;
      orbitRingGroup.add(chevGroup);
      orbitChevrons.push(chevGroup);
    }

    // Linea centrale tratteggiata 3D per Modalità Squadre (Ciano Sx vs Rosso Dx)
    for (let d = -5; d <= 5; d++) {
      if (Math.abs(d) <= 1) continue; // Lascia libero il centro sotto la Supernova
      const divBlk = new THREE.Mesh(
        unitBoxGeo,
        getFlatMaterial("#94a3b8", "#38bdf8", 0.25, 0.35)
      );
      divBlk.position.set(0, -0.25, d * 1.15);
      divBlk.scale.set(0.12, 0.08, 0.42);
      divBlk.visible = false;
      orbitRingGroup.add(divBlk);
      teamDividerBlocks.push(divBlk);
    }

    worldRoot.add(orbitRingGroup);

    // 4. Raggio Plasma 3D (20 nodi voxel tra Supernova e chi ha la bomba)
    for (let t = 0; t < 20; t++) {
      const nodeMat = new THREE.MeshLambertMaterial({
        color: new THREE.Color("#22e6ff"),
        emissive: new THREE.Color("#22e6ff"),
        emissiveIntensity: 0.9
      });
      const node = new THREE.Mesh(unitBoxGeo, nodeMat);
      node.visible = false;
      fxGroup.add(node);
      tetherNodes.push(node);
    }

    // Pool Raggi Dorati Mega Domanda (16 piloti x 8 nodi)
    for (let mp = 0; mp < MAX_PODS; mp++) {
      const row = [];
      for (let s = 0; s < 8; s++) {
        const mn = new THREE.Mesh(
          unitBoxGeo,
          getFlatMaterial(s % 2 === 0 ? "#ffe45e" : "#ffffff", "#ffe45e", 0.85)
        );
        mn.scale.set(0.16, 0.16, 0.16);
        mn.visible = false;
        fxGroup.add(mn);
        row.push(mn);
      }
      megaBeamPool.push(row);
    }
  }

  // ==================== GEOMETRIA POSTI ORBITALI 3D ====================
  function getOrbitRadii(totalPlayers) {
    const n = Math.max(2, totalPlayers || 4);
    const rx = n <= 2 ? 5.0 : (n <= 6 ? 6.3 : (n <= 10 ? 7.3 : 8.3));
    const rz = n <= 2 ? 3.4 : (n <= 6 ? 4.1 : (n <= 10 ? 4.9 : 5.6));
    return { rx: rx, rz: rz };
  }

  // Calcola posizione 3D (x, 0, z) del giocatore i su total.
  // Disposizione ad Anfiteatro a Due Ali (Destra + Sinistra): lascia SEMPRE liberi sia il corridoio
  // posteriore (-Z, domanda/Supernova) sia quello anteriore centrale (+Z, console input e tastiera)!
  function getSeatWorldPos(index, total, players, gameMode) {
    const radii = getOrbitRadii(total);
    const rx = radii.rx;
    const rz = radii.rz;

    if (gameMode === "teams" && Array.isArray(players) && players[index]) {
      const isRed = players[index].team === "red";
      const sideIndices = [];
      for (let pi = 0; pi < players.length; pi++) {
        if ((players[pi].team === "red") === isRed) sideIndices.push(pi);
      }
      const posInSide = Math.max(0, sideIndices.indexOf(index));
      const count = Math.max(1, sideIndices.length);
      if (count === 1) {
        return { x: (isRed ? 1 : -1) * rx * 0.9, z: 0.2 };
      }
      const halfSpread = count === 2 ? 0.56 : Math.min(0.95, 0.68 + (count - 2) * 0.08);
      const frac = posInSide / (count - 1);
      const angle = isRed
        ? (-halfSpread + frac * (2 * halfSpread))
        : (Math.PI + halfSpread - frac * (2 * halfSpread));
      return {
        x: Math.cos(angle) * rx,
        z: Math.sin(angle) * rz
      };
    }

    if (total <= 1) {
      return { x: 0, z: rz * 0.65 };
    }
    if (total === 2) {
      return { x: (index === 0 ? -1 : 1) * rx * 0.88, z: 0.2 };
    }

    // Anfiteatro a 2 ali in senso orario continuo:
    // Ala Destra: indici 0 .. rightCount-1 (dall'alto-dx al basso-dx)
    // Ala Sinistra: indici rightCount .. total-1 (dal basso-sx all'alto-sx)
    const rightCount = Math.ceil(total / 2);
    const leftCount = total - rightCount;

    if (index < rightCount) {
      if (rightCount === 1) {
        return { x: rx * 0.9, z: 0.15 };
      }
      const rSpread = rightCount === 2 ? 0.54 : Math.min(0.94, 0.68 + (rightCount - 2) * 0.08);
      const rFrac = index / (rightCount - 1);
      const rAngle = -rSpread + rFrac * (2 * rSpread);
      return {
        x: Math.cos(rAngle) * rx,
        z: Math.sin(rAngle) * rz
      };
    } else {
      const lIdx = index - rightCount;
      if (leftCount <= 1) {
        return { x: -rx * 0.9, z: 0.15 };
      }
      const lSpread = leftCount === 2 ? 0.54 : Math.min(0.94, 0.68 + (leftCount - 2) * 0.08);
      const lFrac = lIdx / (leftCount - 1);
      const lAngle = (Math.PI - lSpread) + lFrac * (2 * lSpread);
      return {
        x: Math.cos(lAngle) * rx,
        z: Math.sin(lAngle) * rz
      };
    }
  }

  // ==================== GESTIONE ETICHETTE DOM PROIETTATE DAL 3D ====================
  function ensureLabelNode(slotIdx) {
    if (labelNodes[slotIdx]) return labelNodes[slotIdx];
    if (!labelsLayerEl) return null;

    const el = document.createElement("div");
    el.className = "pod-3d-tag hidden";
    el.innerHTML =
      '<div class="pod-3d-speech hidden"></div>' +
      '<div class="pod-3d-pill">' +
        '<span class="pod-3d-team-dot hidden"></span>' +
        '<span class="pod-3d-name"></span>' +
        '<span class="pod-3d-status"></span>' +
      '</div>' +
      '<div class="pod-3d-hearts"></div>' +
      '<div class="pod-3d-title hidden"></div>';
    labelsLayerEl.appendChild(el);

    const obj = {
      root: el,
      speech: el.querySelector(".pod-3d-speech"),
      pill: el.querySelector(".pod-3d-pill"),
      teamDot: el.querySelector(".pod-3d-team-dot"),
      name: el.querySelector(".pod-3d-name"),
      status: el.querySelector(".pod-3d-status"),
      hearts: el.querySelector(".pod-3d-hearts"),
      title: el.querySelector(".pod-3d-title"),
      lastKey: ""
    };
    labelNodes[slotIdx] = obj;
    return obj;
  }

  function projectWorldToScreen(wx, wy, wz, viewW, viewH) {
    if (!camera) return { x: viewW / 2, y: viewH / 2, visible: false };
    const v = new THREE.Vector3(wx, wy, wz);
    v.project(camera);
    if (v.z > 1.05) return { x: -9999, y: -9999, visible: false };
    return {
      x: (v.x * 0.5 + 0.5) * viewW,
      y: (-v.y * 0.5 + 0.5) * viewH,
      visible: true
    };
  }

  // ==================== EFFETTI SPECIALI 3D (ESPORTATI A GAME.JS) ====================
  function triggerPassBolt(opts) {
    if (!webglAvailable || !opts) return;
    const total = (roomRef && roomRef.match && roomRef.match.players) ? roomRef.match.players.length : 2;
    const players = (roomRef && roomRef.match) ? roomRef.match.players : null;
    const gm = (roomRef && roomRef.match) ? roomRef.match.gameMode : "ffa";

    const pFrom = getSeatWorldPos(opts.fromIdx || 0, total, players, gm);
    const pTo = getSeatWorldPos(opts.toIdx || 0, total, players, gm);

    // Salto + piroetta 360° sul pilota che ha appena risposto!
    if (podSlots[opts.fromIdx]) {
      podSlots[opts.fromIdx].jumpAnim = 1.0;
    }

    const headMesh = new THREE.Mesh(
      unitBoxGeo,
      getFlatMaterial("#ffffff", opts.color || "#22e6ff", 0.95)
    );
    headMesh.scale.set(0.36, 0.36, 0.36);
    const haloMesh = new THREE.Mesh(
      unitBoxGeo,
      getFlatMaterial(opts.color || "#22e6ff", opts.color || "#22e6ff", 0.75, 0.55)
    );
    haloMesh.scale.set(0.62, 0.62, 0.62);

    const grp = new THREE.Group();
    grp.add(headMesh, haloMesh);
    grp.position.set(pFrom.x, 1.2, pFrom.z);
    fxGroup.add(grp);

    activePassBolts.push({
      mesh: grp,
      from: pFrom,
      to: pTo,
      toIdx: opts.toIdx,
      progress: 0,
      color: opts.color || "#12f29d",
      trailId: opts.trailId || "classic",
      tier: opts.tier || 10
    });
  }

  function spawnVoxelBurstWorld(wx, wy, wz, colorsArr, count, speedMult) {
    if (!webglAvailable) return;
    const n = count || 18;
    const sm = speedMult || 1.0;
    const cols = Array.isArray(colorsArr) && colorsArr.length ? colorsArr : ["#22e6ff", "#ffffff", "#ffe45e"];

    for (let i = 0; i < n; i++) {
      const col = cols[i % cols.length];
      const cube = new THREE.Mesh(unitBoxGeo, getFlatMaterial(col, col, 0.55));
      const sz = (0.12 + Math.random() * 0.16) * (sm > 1.3 ? 1.25 : 1);
      cube.scale.set(sz, sz, sz);
      cube.position.set(
        wx + (Math.random() - 0.5) * 0.3,
        wy + (Math.random() - 0.5) * 0.3,
        wz + (Math.random() - 0.5) * 0.3
      );
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.06 + Math.random() * 0.18) * sm;
      fxGroup.add(cube);
      activeParticles.push({
        mesh: cube,
        vx: Math.cos(ang) * spd,
        vy: (0.07 + Math.random() * 0.16) * sm,
        vz: Math.sin(ang) * spd,
        rx: (Math.random() - 0.5) * 0.25,
        ry: (Math.random() - 0.5) * 0.25,
        life: 32 + Math.floor(Math.random() * 24),
        maxLife: 56
      });
    }
  }

  function spawnSeatBurst(playerIdx, color, count) {
    if (!roomRef || !roomRef.match) return;
    const m = roomRef.match;
    if (playerIdx < 0 || playerIdx >= m.players.length) return;
    const pos = getSeatWorldPos(playerIdx, m.players.length, m.players, m.gameMode);
    spawnVoxelBurstWorld(pos.x, 1.0, pos.z, [color || "#22e6ff", "#ffffff", "#ffe45e"], count || 14, 1.0);
  }

  function spawnSupernovaExplosion(primaryTint) {
    explodingUntil = Date.now() + 1400;
    camState.shakeMag = Math.max(camState.shakeMag, 0.55);
    const cols = primaryTint
      ? [primaryTint, "#ffffff", "#ffe45e", "#df57f7", "#22e6ff"]
      : ["#ff3370", "#ffc425", "#ffffff", "#22e6ff", "#df57f7"];
    spawnVoxelBurstWorld(0, 1.35, 0, cols, 72, 1.85);
    spawnShockwaveWorld(0, 0.15, 0, primaryTint || "#ff3370", 9.5, 0.26);
    spawnShockwaveWorld(0, 0.25, 0, "#ffe45e", 6.8, 0.19);
  }

  function spawnShockwaveWorld(wx, wy, wz, color, maxRadius, speed) {
    if (!webglAvailable) return;
    const ringGrp = new THREE.Group();
    ringGrp.position.set(wx, wy, wz);
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(color || "#22e6ff"),
      emissive: new THREE.Color(color || "#22e6ff"),
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.9
    });
    const DOTS = 24;
    for (let d = 0; d < DOTS; d++) {
      const a = (d / DOTS) * Math.PI * 2;
      const b = new THREE.Mesh(unitBoxGeo, mat);
      b.userData.ang = a;
      b.scale.set(0.2, 0.12, 0.2);
      ringGrp.add(b);
    }
    fxGroup.add(ringGrp);
    activeShockwaves.push({
      group: ringGrp,
      mat: mat,
      r: 0.5,
      maxR: maxRadius || 4.5,
      speed: speed || 0.16
    });
  }

  function spawnShockwaveAtSeat(playerIdx, color, maxR) {
    if (!roomRef || !roomRef.match) {
      spawnShockwaveWorld(0, 0.15, 0, color, maxR || 5.5, 0.18);
      return;
    }
    const m = roomRef.match;
    if (playerIdx < 0 || playerIdx >= m.players.length) {
      spawnShockwaveWorld(0, 0.15, 0, color, maxR || 7.5, 0.22);
      return;
    }
    const pos = getSeatWorldPos(playerIdx, m.players.length, m.players, m.gameMode);
    spawnShockwaveWorld(pos.x, 0.12, pos.z, color, maxR || 3.2, 0.14);
  }

  function triggerBeam(fromIdx, toIdx, color, durationFrames) {
    if (!webglAvailable || !roomRef || !roomRef.match) return;
    const m = roomRef.match;
    const total = m.players.length;
    if (fromIdx < 0 || fromIdx >= total) return;
    const pFrom = getSeatWorldPos(fromIdx, total, m.players, m.gameMode);
    const pTo = (typeof toIdx === "number" && toIdx >= 0 && toIdx < total)
      ? getSeatWorldPos(toIdx, total, m.players, m.gameMode)
      : { x: 0, z: 0 };
    const toY = (typeof toIdx === "number" && toIdx >= 0) ? 1.0 : 1.35;

    const grp = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(color || "#ffe45e"),
      emissive: new THREE.Color(color || "#ffe45e"),
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 1
    });
    const STEPS = 14;
    for (let s = 0; s <= STEPS; s++) {
      const u = s / STEPS;
      const blk = new THREE.Mesh(unitBoxGeo, mat);
      blk.position.set(
        pFrom.x + (pTo.x - pFrom.x) * u,
        1.0 + (toY - 1.0) * u + Math.sin(u * Math.PI) * 0.45,
        pFrom.z + (pTo.z - pFrom.z) * u
      );
      const sc = s % 2 === 0 ? 0.22 : 0.14;
      blk.scale.set(sc, sc, sc);
      grp.add(blk);
    }
    fxGroup.add(grp);
    activeBeams.push({
      group: grp,
      mat: mat,
      life: durationFrames || 24,
      maxLife: durationFrames || 24
    });

    if (typeof toIdx !== "number" || toIdx < 0) {
      bossHitUntil = Date.now() + 360;
      camState.shakeMag = Math.max(camState.shakeMag, 0.22);
    }
  }

  function spawnFloatingTextAtSeat(playerIdx, text, color, big) {
    if (!labelsLayerEl) return;
    let wx = 0, wy = 2.4, wz = 0;
    if (roomRef && roomRef.match && typeof playerIdx === "number" && playerIdx >= 0 && playerIdx < roomRef.match.players.length) {
      const m = roomRef.match;
      const pos = getSeatWorldPos(playerIdx, m.players.length, m.players, m.gameMode);
      wx = pos.x;
      wy = 2.15;
      wz = pos.z;
    }

    // Evita sovrapposizioni verticali se ci sono più testi sullo stesso giocatore
    let stackOffset = 0;
    for (let i = 0; i < floatingPopups.length; i++) {
      const fp = floatingPopups[i];
      if (Math.hypot(fp.wx - wx, fp.wz - wz) < 0.8 && fp.age < 18) {
        stackOffset += 22;
      }
    }

    const el = document.createElement("div");
    el.className = "voxel-float-popup" + (big ? " is-big" : "");
    el.style.color = color || "#ffe45e";
    el.innerHTML = window.AstroIcons ? window.AstroIcons.emojifyText(text, "px-icon-xs") : text;
    labelsLayerEl.appendChild(el);

    floatingPopups.push({
      el: el,
      wx: wx,
      wy: wy,
      wz: wz,
      stackPx: stackOffset,
      age: 0,
      maxAge: 56
    });
  }

  function triggerEmote(playerId, emote) {
    if (!playerId) return;
    activeEmotes.set(playerId, {
      emote: emote,
      until: Date.now() + 2100
    });
  }

  function triggerFlash(color, alpha) {
    flashOverlayColor = color || "#ffffff";
    flashOverlayAlpha = Math.max(flashOverlayAlpha, alpha || 0.22);
    camState.shakeMag = Math.max(camState.shakeMag, (alpha || 0.2) * 0.9);
  }

  function clearArenaEffects() {
    for (let i = activePassBolts.length - 1; i >= 0; i--) {
      fxGroup.remove(activePassBolts[i].mesh);
    }
    activePassBolts.length = 0;

    for (let i = activeParticles.length - 1; i >= 0; i--) {
      fxGroup.remove(activeParticles[i].mesh);
    }
    activeParticles.length = 0;

    for (let i = activeShockwaves.length - 1; i >= 0; i--) {
      fxGroup.remove(activeShockwaves[i].group);
    }
    activeShockwaves.length = 0;

    for (let i = activeBeams.length - 1; i >= 0; i--) {
      fxGroup.remove(activeBeams[i].group);
    }
    activeBeams.length = 0;

    for (let i = floatingPopups.length - 1; i >= 0; i--) {
      if (floatingPopups[i].el.parentNode) floatingPopups[i].el.parentNode.removeChild(floatingPopups[i].el);
    }
    floatingPopups.length = 0;
    activeEmotes.clear();
    explodingUntil = 0;
    bossHitUntil = 0;
  }

  let modelPreviewCfg = null;

  // ==================== CALCOLO FRUSTUM E CAMERA MORBIDA ====================
  function computeViewportSafeWindow(fullW, fullH) {
    if (modelPreviewCfg) {
      return { shiftX: 0, shiftY: 0, freeW: fullW, freeAspect: fullW / Math.max(1, fullH), freeH: fullH };
    }
    if (sceneMode === "HOME") {
      const heroVp = document.getElementById("home-3d-viewport");
      if (heroVp && heroVp.offsetHeight > 40) {
        const rect = heroVp.getBoundingClientRect();
        const centerY = rect.top + rect.height * 0.54;
        return {
          shiftY: (fullH * 0.5) - centerY,
          freeAspect: fullW / Math.max(120, rect.height),
          freeH: Math.max(120, rect.height)
        };
      }
      return { shiftY: fullH * 0.26, freeAspect: fullW / Math.max(1, fullH), freeH: fullH * 0.35 };
    }
    if (sceneMode !== "ARENA") {
      return { shiftX: 0, shiftY: 0, freeW: fullW, freeAspect: fullW / Math.max(1, fullH), freeH: fullH };
    }
    const topZone = document.getElementById("arena-top-bar-zone");
    const dockEl = document.getElementById("arena-bottom-dock");
    const sideFeed = document.getElementById("arena-side-feed");

    const topH = (topZone && topZone.offsetHeight > 0)
      ? Math.min(fullH * 0.42, topZone.offsetTop + topZone.offsetHeight + 18)
      : 118;
    const botH = (dockEl && dockEl.offsetHeight > 0)
      ? Math.min(fullH * 0.58, dockEl.offsetHeight + 24)
      : 124;

    const sideVisible = !!(sideFeed && window.getComputedStyle(sideFeed).display !== "none" && sideFeed.offsetWidth > 0);
    const rightW = sideVisible ? (sideFeed.offsetWidth + 18) : 0;
    const freeW = Math.max(260, fullW - rightW);
    const shiftX = rightW > 0 ? Math.round(rightW * 0.44) : 0;

    const freeH = Math.max(140, fullH - topH - botH);
    const freeCenterY = topH + freeH * 0.48;
    // Sposta il centro ottico di Three.js esattamente nel centro della finestra libera tra Domanda, Cronologia e Tastiera!
    const shiftY = (fullH * 0.5) - freeCenterY;
    return {
      shiftX: shiftX,
      shiftY: shiftY,
      freeW: freeW,
      freeAspect: freeW / freeH,
      freeH: freeH
    };
  }

  function updateCameraAndResize(dt, now) {
    if (!renderer || !camera || !canvasEl) return;
    const vv = window.visualViewport;
    const fullW = Math.max(320, Math.round(window.innerWidth || (vv ? vv.width : 1280)));
    const fullH = Math.max(240, Math.round(window.innerHeight || (vv ? vv.height : 760)));

    const dpr = Math.min(window.devicePixelRatio || 1, 2) * pixelCrispScale;
    const targetBufW = Math.max(160, Math.round(fullW * dpr));
    const targetBufH = Math.max(120, Math.round(fullH * dpr));

    if (canvasEl.width !== targetBufW || canvasEl.height !== targetBufH) {
      renderer.setSize(fullW, fullH, false);
      renderer.setPixelRatio(dpr);
    }

    camera.aspect = fullW / fullH;
    const safeWin = computeViewportSafeWindow(fullW, fullH);
    const sxOff = safeWin.shiftX || 0;
    const syOff = safeWin.shiftY || 0;
    if (Math.abs(sxOff) > 1 || Math.abs(syOff) > 1) {
      camera.setViewOffset(fullW, fullH, sxOff, syOff, fullW, fullH);
    } else {
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();

    // Target della camera in base alla schermata attiva
    let goalX = 0;
    let goalY = 11.5;
    let goalZ = 15.0;
    let lookX = 0;
    let lookY = 0.55;
    let lookZ = 0;
    let goalRoll = 0;

    if (modelPreviewCfg) {
      const pDist = modelPreviewCfg.dist || 6.2;
      const pYaw = ((modelPreviewCfg.yawDeg || 0) * Math.PI) / 180;
      goalX = Math.sin(pYaw) * pDist;
      goalY = typeof modelPreviewCfg.elevY === "number" ? modelPreviewCfg.elevY : 2.35;
      goalZ = Math.cos(pYaw) * pDist;
      lookX = modelPreviewCfg.lookX || 0;
      lookY = typeof modelPreviewCfg.lookY === "number" ? modelPreviewCfg.lookY : 1.44;
      lookZ = modelPreviewCfg.lookZ || 0;
      camState.pos.x = goalX;
      camState.pos.y = goalY;
      camState.pos.z = goalZ;
      camState.look.x = lookX;
      camState.look.y = lookY;
      camState.look.z = lookZ;
    } else if (sceneMode === "HOME") {
      const orbitYaw = now * 0.00018 + camState.userYawOffset;
      const vRatioHome = Math.max(0.2, (safeWin.freeH || 240) / fullH);
      const dist = (fullW < 720 ? 13.5 : 11.4) * Math.max(1.0, 0.34 / vRatioHome);
      goalX = Math.sin(orbitYaw) * dist * 0.5;
      goalY = dist * 0.42 + Math.sin(now * 0.0006) * 0.25;
      goalZ = Math.cos(orbitYaw) * dist;
      lookX = 0;
      lookY = 0.75;
      lookZ = 0;
    } else if (sceneMode === "LOBBY") {
      const count = (roomRef && roomRef.players) ? roomRef.players.length : 4;
      const radii = getOrbitRadii(count);
      const baseDist = radii.rx * 2.15;
      const yaw = now * 0.00014;
      goalX = Math.sin(yaw) * 3.5;
      goalY = baseDist * 0.78;
      goalZ = baseDist * 0.95;
      lookY = 0.4;
    } else if (sceneMode === "RESULTS") {
      const rYaw = now * 0.00035;
      goalX = Math.sin(rYaw) * 8.5;
      goalY = 6.2;
      goalZ = Math.cos(rYaw) * 10.5;
      lookX = 0;
      lookY = 1.0;
      lookZ = 0;
    } else if (sceneMode === "ARENA" && roomRef && roomRef.match) {
      const m = roomRef.match;
      const total = Math.max(2, m.players.length);
      const radii = getOrbitRadii(total);

      // Adatta la distanza sia in orizzontale (tenendo conto del pannello Parole Usate!) sia in verticale
      const effAspect = (safeWin.freeW || fullW) / Math.max(1, fullH);
      const hFit = effAspect < 1.38
        ? Math.min(1.75, 1.38 / Math.max(0.48, effAspect))
        : 1.0;
      const vRatio = Math.max(0.24, (safeWin.freeH || fullH) / Math.max(1, fullH));
      const vFit = Math.max(1.0, 0.68 / vRatio);
      const framingFit = Math.max(hFit, vFit);

      const modId = m.activeModifier ? m.activeModifier.id : "";
      const dispHeat = modId === "hidden_fuse" ? 0.2 : (m.heat || 0);
      const tensionZoom = (cameraStyle === "dynamic" && m.phase === "TURN")
        ? (1.0 - dispHeat * 0.065)
        : 1.0;
      const megaWide = m.phase === "MEGA_RACE" ? 1.06 : 1.0;

      const dist = (radii.rx * 2.08 + 2.4) * framingFit * tensionZoom * megaWide;

      let focusX = 0;
      let focusZ = 0.25;
      let yawLean = 0;

      if (cameraStyle === "dynamic" && m.phase === "TURN" && m.holderIndex >= 0 && m.holderIndex < total) {
        const hPos = getSeatWorldPos(m.holderIndex, total, m.players, m.gameMode);
        focusX = hPos.x * 0.16;
        focusZ = 0.25 + hPos.z * 0.14;
        yawLean = (hPos.x / Math.max(1, radii.rx)) * 0.14;
      }

      goalX = Math.sin(yawLean) * dist * 0.85 + focusX * 0.35;
      goalY = dist * 0.68;
      goalZ = Math.cos(yawLean) * dist * 0.86 + 0.6;
      lookX = focusX;
      lookY = 0.55;
      lookZ = focusZ;

      if (modId === "zero_g") {
        goalRoll = 180;
      }
    }

    const damp = 1 - Math.exp(-dt * 4.6);
    camState.pos.x += (goalX - camState.pos.x) * damp;
    camState.pos.y += (goalY - camState.pos.y) * damp;
    camState.pos.z += (goalZ - camState.pos.z) * damp;
    camState.look.x += (lookX - camState.look.x) * damp;
    camState.look.y += (lookY - camState.look.y) * damp;
    camState.look.z += (lookZ - camState.look.z) * damp;
    camState.rollDeg += (goalRoll - camState.rollDeg) * (1 - Math.exp(-dt * 5.2));

    // Vibrazione d'impatto 3D (rispetta impostazione shake del profilo)
    let sx = 0, sy = 0;
    const allowShake = !profileRef || !profileRef.settings || profileRef.settings.shake !== false;
    if (camState.shakeMag > 0.005 && allowShake) {
      sx = (Math.random() - 0.5) * camState.shakeMag;
      sy = (Math.random() - 0.5) * camState.shakeMag;
      camState.shakeMag *= Math.pow(0.84, dt * 60);
    } else {
      camState.shakeMag = 0;
    }

    camera.position.set(camState.pos.x + sx, camState.pos.y + sy, camState.pos.z);
    const radRoll = (camState.rollDeg * Math.PI) / 180;
    camera.up.set(Math.sin(radRoll), Math.cos(radRoll), 0);
    camera.lookAt(camState.look.x, camState.look.y, camState.look.z);

    return { fullW: fullW, fullH: fullH, rollDeg: camState.rollDeg };
  }

  // ==================== AGGIORNAMENTO FRAME SCENA 3D ====================
  function resolveCoreVisualMode(m) {
    if (!m) return "normal";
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

  function updateCoreVisuals(now, heat, mode, dir, speedMult, isRaid, bossPhase, megaSecRatio, showMegaGauge) {
    const isExploding = Date.now() < explodingUntil;
    const pal = resolveEffectiveCorePalette(heat, isExploding, mode, isRaid, bossPhase);

    // Ricostruisce i colori vertice della crosta Low-Poly solo quando cambia fascia cromatica
    const palKey = [pal.core, pal.mid, pal.outer, pal.spec, isRaid ? ("raid" + (bossPhase || 1)) : mode].join("|");
    if (palKey !== currentCorePaletteKey) {
      currentCorePaletteKey = palKey;
      const oldGeo = coreSphereMesh.geometry;
      coreSphereMesh.geometry = buildCoreSphereGeometry(pal);
      if (oldGeo) oldGeo.dispose();
      coreSphereMesh.material.emissive.set(pal.mid);

      if (coreSpikesGroup) {
        const oldSpikeGeo = sharedSpikeOuterGeo;
        sharedSpikeOuterGeo = buildSolarProminenceSpikeGeo(pal);
        coreSpikesGroup.children.forEach(function (sp) {
          if (sp.userData.spireMesh) sp.userData.spireMesh.geometry = sharedSpikeOuterGeo;
        });
        if (oldSpikeGeo) oldSpikeGeo.dispose();
        if (coreSpikesGroup.userData.spikeMat) {
          coreSpikesGroup.userData.spikeMat.emissive.set(pal.mid);
        }
      }
    }

    // Battito & Scala dinamica
    const pulseRate = mode === "freeze" ? 0.004 : (mode === "turbo" ? 0.017 : (0.006 + heat * 0.02));
    const pulse = Math.sin(now * pulseRate);
    const bossScale = isRaid ? 1.24 : (mode === "mega" ? 1.14 : 1.0);
    const baseSc = bossScale * (1.0 + heat * 0.13 + pulse * 0.042);

    const bossHit = Date.now() < bossHitUntil;
    const hitJitter = bossHit ? (Math.random() - 0.5) * 0.26 : (heat > 0.65 ? (Math.random() - 0.5) * heat * 0.12 : 0);

    coreGroup.position.set(hitJitter, 1.38 + Math.sin(now * 0.0025) * 0.11, 0);

    // Cuore interno, Crosta Low-Poly e Aura Fresnel Rim
    if (coreHeartMesh) {
      const heartSc = baseSc * (0.82 + Math.abs(pulse) * 0.06);
      coreHeartMesh.scale.set(heartSc, heartSc, heartSc);
      coreHeartMesh.rotation.y = -now * 0.0012 * dir;
      coreHeartMesh.rotation.x = now * 0.0008;
      coreHeartMesh.material = getStylizedMaterial("#ffffff", pal.core, 0.95, 95);
    }

    coreSphereMesh.scale.set(baseSc, baseSc, baseSc);
    coreSphereMesh.rotation.y = now * 0.00045 * dir;
    coreSphereMesh.rotation.z = Math.sin(now * 0.0007) * 0.06;
    coreSphereMesh.material.emissiveIntensity = bossHit ? 1.35 : (0.24 + heat * 0.36);

    if (coreCoronaShellMesh && coreCoronaShellMesh.material.uniforms) {
      const corSc = baseSc * (1.02 + Math.abs(pulse) * 0.02 + heat * 0.025);
      coreCoronaShellMesh.scale.set(corSc, corSc, corSc);
      coreCoronaShellMesh.material.uniforms.uColor.value.set(pal.spark);
      coreCoronaShellMesh.material.uniforms.uOpacity.value = bossHit ? 0.95 : (0.52 + heat * 0.28);
    }

    coreInnerGlowMesh.scale.set(baseSc * 5.2, baseSc * 5.2, 1);
    coreInnerGlowMesh.material.color.set(isRaid ? pal.spark : pal.mid);
    coreInnerGlowMesh.material.opacity = isRaid ? 0.62 : (0.48 + heat * 0.18);

    // Anelli Giroscopici Astrolabio 3D Low-Poly
    const spin = 0.0017 * (1 + heat * 1.75) * Math.min(2.4, Math.max(0.45, speedMult || 1)) * dir;
    const gyroScale = isRaid ? bossScale * 1.12 : bossScale;
    coreGyro1.rotation.y = now * spin;
    coreGyro1.rotation.z = Math.sin(now * 0.0011) * 0.28;
    coreGyro1.scale.set(gyroScale, gyroScale, gyroScale);

    const g1Ring = coreGyro1.getObjectByName("ringMain");
    const g1Trim = coreGyro1.getObjectByName("ringTrim");
    if (g1Ring) g1Ring.material = getStylizedMaterial(pal.mid, pal.outer, 0.52, 88, 1, pal.spec);
    if (g1Trim) g1Trim.material = getStylizedMaterial(pal.spec, pal.spark, 0.88, 95);
    if (coreGyro1.userData.clamps) {
      const clMat = getStylizedMaterial(pal.outer, pal.mid, 0.38, 82);
      const crMat = getStylizedMaterial("#ffffff", pal.spark, 0.92, 96);
      for (let ci = 0; ci < coreGyro1.userData.clamps.length; ci++) {
        coreGyro1.userData.clamps[ci].material = clMat;
        coreGyro1.userData.crystals[ci].material = crMat;
        coreGyro1.userData.crystals[ci].rotation.x = now * 0.003 + ci;
      }
    }

    const showGyro2 = isRaid || mode === "mega" || mode === "turbo" || mode === "critical" || heat > 0.48;
    coreGyro2.visible = showGyro2;
    if (showGyro2) {
      coreGyro2.rotation.y = -now * spin * 1.42;
      coreGyro2.rotation.x = -0.42 + Math.cos(now * 0.0014) * 0.3;
      coreGyro2.scale.set(gyroScale, gyroScale, gyroScale);
      const g2Ring = coreGyro2.getObjectByName("ringMain");
      if (g2Ring) g2Ring.material = getStylizedMaterial(pal.spark, pal.mid, 0.68, 92);
      if (coreGyro2.userData.fins) {
        const finMat = getStylizedMaterial(pal.spec, pal.spark, 0.88, 95);
        for (let fi = 0; fi < coreGyro2.userData.fins.length; fi++) {
          coreGyro2.userData.fins[fi].material = finMat;
        }
      }
    }

    // Modalità RAID BOSS ("Solar Overlord") vs Modalità SUPERNOVA STANDARD
    if (isRaid) {
      coreFaceGroup.visible = false;
      coreSpikesGroup.visible = false;
      coreCrownMesh.visible = false;
      coreHornsMesh.visible = false;

      bossOverlordGroup.visible = true;
      bossOverlordGroup.scale.set(baseSc, baseSc, baseSc);

      if (camera) {
        // Orienta il Boss verso la camera con pitch attenuato (52%) per mantenere rilievo scultoreo 3D su corna e cresta!
        const lookY = coreGroup.position.y + (camera.position.y - coreGroup.position.y) * 0.52;
        bossOverlordGroup.lookAt(camera.position.x, lookY, camera.position.z);
      }

      // Animazione fauci fornace e raggiera di 8 lame solari
      const ph = bossPhase || 1;
      if (bossJawGroup) {
        const snarlOpen = (ph >= 3 ? 0.11 : (ph === 2 ? 0.07 : 0.03)) + Math.abs(Math.sin(now * 0.005)) * 0.055 + (bossHit ? 0.09 : 0);
        bossJawGroup.position.y = -0.33 - snarlOpen;
        bossJawGroup.rotation.x = snarlOpen * 0.9;
      }
      if (bossSolarBladesGroup) {
        const flareStretch = 1.0 + (ph - 1) * 0.12 + heat * 0.16 + Math.abs(pulse) * 0.09;
        bossSolarBladesGroup.children.forEach(function (bp, idx) {
          const osc = Math.sin(now * 0.004 + idx * 0.9) * 0.045;
          bp.rotation.z = bp.userData.baseZ + osc;
          bp.scale.set(1.0, flareStretch, 1.0);
        });
      }

      // 4 Monoliti Bastione Low-Poly orbitanti su piano inclinato (passano sotto il mento davanti e sopra la cresta dietro!)
      bossArmorGroup.visible = true;
      bossArmorGroup.rotation.set(0, 0, 0);
      const armorCol = ph >= 3 ? "#ff2a6d" : (ph === 2 ? "#ff9f1c" : "#a855f7");
      const gemMat = getStylizedMaterial(bossHit ? "#ffffff" : armorCol, bossHit ? "#ffffff" : armorCol, bossHit ? 1.5 : 0.95, 96);
      const orbitPhase = -now * (0.0011 + ph * 0.00065);
      bossArmorGroup.children.forEach(function (bastion, idx) {
        const a = (idx / 4) * Math.PI * 2 + orbitPhase;
        const rad = 2.86 + Math.sin(now * 0.0036 + idx * 1.57) * 0.1;
        const ox = Math.cos(a) * rad;
        const oz = Math.sin(a) * rad;
        const oy = -oz * 0.44 + Math.sin(now * 0.003 + idx * 1.4) * 0.1;
        bastion.position.set(ox, oy, oz);
        bastion.rotation.y = -a + Math.PI / 2;
        bastion.rotation.z = Math.sin(now * 0.0025 + idx) * 0.08;
        if (bastion.userData.coreGem) {
          bastion.userData.coreGem.material = gemMat;
          bastion.userData.coreGem.rotation.y = now * 0.0045;
        }
      });
    } else {
      bossOverlordGroup.visible = false;
      bossArmorGroup.visible = false;
      coreFaceGroup.visible = true;
      coreSpikesGroup.visible = true;

      // Selezione volto espressivo Low-Poly
      let wantedFace = "normal";
      if (isExploding || heat > 0.8) wantedFace = "panic";
      else if (mode === "mega") wantedFace = "mega";
      else if (mode === "stealth") wantedFace = "stealth";
      else if (mode === "freeze") wantedFace = "freeze";
      else if (mode === "turbo" || mode === "critical" || heat > 0.56) wantedFace = "angry";

      if (wantedFace !== currentFaceKey) {
        currentFaceKey = wantedFace;
        coreGroup.remove(coreFaceGroup);
        coreFaceGroup = buildFaceLowPolyMesh(wantedFace);
        coreGroup.add(coreFaceGroup);
      }

      // Dettagli facciali animati (scanner radar in Stealth, goccia sudore in Normal caldo)
      if (wantedFace === "stealth") {
        const scanner = coreFaceGroup.getObjectByName("stealthScanner");
        if (scanner) {
          const sAng = Math.sin(now * 0.0048) * 0.42;
          scanner.position.set(Math.sin(sAng) * 1.13, 0.13, Math.cos(sAng) * 1.13);
          scanner.rotation.y = sAng;
        }
      } else if (wantedFace === "normal") {
        const sweat = coreFaceGroup.getObjectByName("warmSweatDrop");
        if (sweat) {
          sweat.visible = heat > 0.42;
          if (sweat.visible) {
            sweat.position.y = 0.36 - ((now * 0.00035) % 0.18);
          }
        }
      }

      if (camera) {
        const faceLookY = coreGroup.position.y + (camera.position.y - coreGroup.position.y) * 0.76;
        coreFaceGroup.lookAt(camera.position.x, faceLookY, camera.position.z);
        coreFaceGroup.scale.set(baseSc, baseSc, baseSc);
      }

      // Prominenze Solari Monoblocco incastonate con collare esagonale nella crosta stellare
      const anchorR = 0.93 * baseSc;
      const lenMult = (mode === "mega" ? 1.26 : 1.0) + heat * 0.36 + Math.abs(pulse) * 0.14;
      const collarMat = getStylizedMaterial(pal.outer, pal.mid, 0.34, 78);
      coreSpikesGroup.children.forEach(function (sp) {
        const d = sp.userData.dir;
        sp.position.set(d[0] * anchorR, d[1] * anchorR, d[2] * anchorR);
        const wSc = (sp.userData.isPrimary ? 1.0 : 0.78) * baseSc;
        sp.scale.set(wSc, wSc * lenMult, wSc);
        if (sp.userData.collarMesh) sp.userData.collarMesh.material = collarMat;
      });
      coreSpikesGroup.rotation.y = Math.sin(now * 0.0008) * 0.16;

      // Corona Reale 3D Low-Poly per Mega Domanda
      coreCrownMesh.visible = mode === "mega";
      if (coreCrownMesh.visible) {
        coreCrownMesh.position.y = 1.12 * baseSc + Math.sin(now * 0.004) * 0.07;
        coreCrownMesh.scale.set(1.12 * baseSc, 1.12 * baseSc, 1.12 * baseSc);
        coreCrownMesh.rotation.y = now * 0.0014;
      }

      // Corna Ricurve 3D per Bomba Critica (-2 Vite)
      coreHornsMesh.visible = mode === "critical";
      if (coreHornsMesh.visible) {
        coreHornsMesh.scale.set(baseSc, baseSc, baseSc);
        if (camera) {
          coreHornsMesh.rotation.y = Math.atan2(camera.position.x - coreGroup.position.x, camera.position.z - coreGroup.position.z);
        }
      }
    }

    // Countdown Gauge Mega Domanda
    const litCount = showMegaGauge ? Math.ceil(Math.max(0, Math.min(1, megaSecRatio)) * megaGaugeBlocks.length) : 0;
    for (let g = 0; g < megaGaugeBlocks.length; g++) {
      const blk = megaGaugeBlocks[g];
      blk.visible = !!showMegaGauge;
      if (showMegaGauge) {
        const isLit = g < litCount;
        const urgent = megaSecRatio <= 0.24;
        blk.material = isLit
          ? getStylizedMaterial(urgent ? "#ff2a6d" : "#ffe45e", urgent ? "#ff2a6d" : "#f59e0b", 0.88, 92)
          : getStylizedMaterial("#1e293b", "#000000", 0, 50, 0.35);
      }
    }

    // Luce dinamica centrale che illumina l'arena attorno!
    if (corePointLight) {
      corePointLight.color.set(pal.spark);
      corePointLight.intensity = isExploding ? 3.8 : (isRaid ? 2.1 : (1.4 + heat * 1.1));
    }
  }

  function updateOrbitRingVisuals(now, totalPlayers, dir, speedMult, orbitColorHex, isTeams, isMega) {
    const radii = getOrbitRadii(totalPlayers);
    const spin = now * 0.00024 * dir * Math.min(2.4, Math.max(0.45, speedMult || 1));

    for (let i = 0; i < orbitSegments.length; i++) {
      const seg = orbitSegments[i];
      const a = (i / orbitSegments.length) * Math.PI * 2 + spin;
      const x = Math.cos(a) * radii.rx;
      const z = Math.sin(a) * radii.rz;
      seg.position.set(x, -0.22, z);
      seg.rotation.y = -a;
      const isMajor = i % 4 === 0;
      seg.scale.set(0.14, isMajor ? 0.12 : 0.07, isMajor ? 0.36 : 0.2);

      const col = (isTeams && !isMega)
        ? (x < 0 ? "#22e6ff" : "#ff3370")
        : orbitColorHex;
      seg.material.color.set(col);
      seg.material.emissive.set(col);
      seg.material.opacity = isMajor ? 0.82 : 0.34;
    }

    for (let c = 0; c < orbitChevrons.length; c++) {
      const chv = orbitChevrons[c];
      const ca = (c / orbitChevrons.length) * Math.PI * 2 + spin * 2.5;
      const cx = Math.cos(ca) * radii.rx;
      const cz = Math.sin(ca) * radii.rz;
      const tx = -Math.sin(ca) * dir * radii.rx;
      const tz = Math.cos(ca) * dir * radii.rz;
      chv.position.set(cx, -0.14, cz);
      chv.rotation.y = Math.atan2(tx, tz);
      const cCol = (isTeams && !isMega) ? (cx < 0 ? "#22e6ff" : "#ff3370") : orbitColorHex;
      chv.userData.mat.color.set(cCol);
      chv.userData.mat.emissive.set(cCol);
    }

    for (let d = 0; d < teamDividerBlocks.length; d++) {
      teamDividerBlocks[d].visible = !!isTeams;
    }
  }

  function updatePodsAndLabels(dt, now, playersList, opts, viewportInfo) {
    const count = Array.isArray(playersList) ? Math.min(MAX_PODS, playersList.length) : 0;
    const holderIdx = typeof opts.holderIdx === "number" ? opts.holderIdx : -1;
    const leaderIdx = typeof opts.leaderIdx === "number" ? opts.leaderIdx : -1;
    const isTeams = !!opts.isTeams;
    const isMega = !!opts.isMega;
    const dispHeat = opts.displayHeat || 0;
    const showLabels = !!opts.showLabels;
    const liveTyping = opts.liveTypingText || "";
    const modId = opts.modId || "";
    const myPeerId = window.AstroNet ? window.AstroNet.peerId : "";

    const dampPos = 1 - Math.exp(-dt * 8.5);

    for (let i = 0; i < MAX_PODS; i++) {
      const slot = podSlots[i];
      const lbl = ensureLabelNode(i);

      if (i >= count) {
        slot.root.visible = false;
        slot.initializedPos = false;
        if (lbl) lbl.root.classList.add("hidden");
        continue;
      }

      const p = playersList[i];
      const alive = p.alive !== false;
      const isHolder = alive && i === holderIdx;
      const isMegaActive = alive && isMega;
      const isMe = p.id && p.id === myPeerId;
      const isCrown = !!(alive && (i === leaderIdx || p.isWinner));

      const targetPos = opts.customPositions
        ? opts.customPositions[i]
        : getSeatWorldPos(i, count, playersList, isTeams ? "teams" : "ffa");

      if (!slot.initializedPos) {
        slot.curX = targetPos.x;
        slot.curZ = targetPos.z;
        slot.initializedPos = true;
      } else {
        slot.curX += (targetPos.x - slot.curX) * dampPos;
        slot.curZ += (targetPos.z - slot.curZ) * dampPos;
      }

      const hoverY = Math.sin(now * 0.0032 + i * 1.15) * 0.09;
      slot.root.visible = true;
      slot.root.position.set(slot.curX, hoverY, slot.curZ);

      // Aggiorna Mesh Avatar Voxel 3D se cambiato avatar o stato vivo/fantasma
      const wantedAvKey = (p.avatar || "astro_krill") + (alive ? "|solid" : "|ghost");
      if (slot.avatarKey !== wantedAvKey) {
        slot.avatarKey = wantedAvKey;
        slot.charMesh.geometry = getAvatarVoxelGeometry(p.avatar || "astro_krill", !alive);
        slot.charMat.transparent = !alive;
        slot.charMat.opacity = alive ? 1.0 : 0.45;
      }

      // Colori Cornice Pod / Squadra / Stato Bomba
      const frameVis = (alive && window.AstroExtras)
        ? window.AstroExtras.resolvePodFrameVisual(p.frame || "classic", now)
        : null;
      const isRed = p.team === "red";
      const teamCol = isRed ? "#ff3370" : "#22e6ff";

      let rimColor = "#384ea8";
      let pylonColor = "#22e6ff";
      let thrusterCol = "#22e6ff";

      if (!alive) {
        rimColor = "#4c2b7a";
        pylonColor = "#6d28d9";
        thrusterCol = "#4c1d95";
      } else if (isMegaActive) {
        rimColor = "#ffe45e";
        pylonColor = "#ffffff";
        thrusterCol = "#ffc425";
      } else if (isTeams) {
        rimColor = p.shield ? "#12f29d" : teamCol;
        pylonColor = isHolder ? "#ffe45e" : teamCol;
        thrusterCol = teamCol;
      } else if (isHolder) {
        const flashWarn = dispHeat > 0.7 && Math.floor(now / 120) % 2 === 0;
        rimColor = flashWarn ? "#ffe45e" : "#ff3370";
        pylonColor = "#ffe45e";
        thrusterCol = "#ff3370";
      } else if (p.shield) {
        rimColor = "#12f29d";
        pylonColor = "#67e8f9";
        thrusterCol = "#12f29d";
      } else if (frameVis) {
        rimColor = frameVis.border;
        pylonColor = frameVis.accent;
        thrusterCol = frameVis.thruster;
      } else if (isMe) {
        rimColor = "#22e6ff";
        pylonColor = "#e0f2fe";
      }

      slot.rimMat.color.set(rimColor);
      slot.rimMat.emissive.set(rimColor);
      slot.rimMat.emissiveIntensity = isHolder || isMegaActive ? 0.85 : 0.45;
      slot.pylonMat.color.set(pylonColor);
      slot.pylonMat.emissive.set(pylonColor);

      // Fiamma propulsore pulsante
      slot.thrusterMesh.visible = alive;
      if (alive) {
        const flk = 0.28 + Math.abs(Math.sin(now * 0.022 + i)) * 0.22;
        slot.thrusterMesh.scale.set(0.38, flk, 0.38);
        slot.thrusterMat.color.set(thrusterCol);
        slot.thrusterMat.emissive.set(thrusterCol);
      }

      // Mirino Target Lock 3D
      slot.targetLockGroup.visible = isHolder || isMegaActive;
      if (slot.targetLockGroup.visible) {
        const lockCol = isMegaActive
          ? "#ffe45e"
          : (isTeams || dispHeat > 0.72 ? "#ffe45e" : "#ff3370");
        slot.lockMat.color.set(lockCol);
        slot.lockMat.emissive.set(lockCol);
        slot.targetLockGroup.rotation.y = now * 0.0024;
        const pulseLock = 1.0 + Math.sin(now * 0.012) * 0.08;
        slot.targetLockGroup.scale.set(pulseLock, 1, pulseLock);
      }

      // Animazione Personaggio 3D: orientato tra il centro e la camera (3/4 leggibilissimo!)
      const angleToCenter = Math.atan2(-slot.curX, -slot.curZ);
      const angleToCam = Math.atan2(camState.pos.x - slot.curX, camState.pos.z - slot.curZ);
      // Mix morbido verso la camera così si vede sempre bene il volto Voxel 3D!
      let faceYaw = angleToCam * 0.65 + angleToCenter * 0.35;

      let charJumpY = 0;
      let charTiltZ = 0;
      if (slot.jumpAnim > 0) {
        slot.jumpAnim = Math.max(0, slot.jumpAnim - dt * 2.4);
        const jt = 1 - slot.jumpAnim;
        charJumpY = Math.sin(jt * Math.PI) * 0.85;
        faceYaw += jt * Math.PI * 2;
      } else if (isHolder && dispHeat > 0.58) {
        // Saltelli nervosi quando la miccia scotta!
        charJumpY = Math.abs(Math.sin(now * 0.018)) * (0.14 + dispHeat * 0.14);
        charTiltZ = Math.sin(now * 0.025) * 0.12;
      } else if (alive) {
        charJumpY = Math.abs(Math.sin(now * 0.004 + i)) * 0.05;
      } else {
        charJumpY = 0.18 + Math.sin(now * 0.003 + i) * 0.1;
      }

      slot.charPivot.position.y = 0.1 + charJumpY;
      slot.charPivot.rotation.set(0, faceYaw, charTiltZ);

      slot.crownMesh.visible = isCrown;
      if (isCrown) slot.crownMesh.rotation.y = now * 0.0022;

      slot.miniGhostMesh.visible = !alive;
      if (!alive) {
        slot.miniGhostMesh.position.y = 1.32 + Math.sin(now * 0.005 + i) * 0.12;
        slot.miniGhostMesh.rotation.y = -faceYaw;
      }

      // Scudo Quantico 3D
      slot.shieldGroup.visible = alive && !!p.shield;
      if (slot.shieldGroup.visible) {
        slot.shieldGroup.rotation.y = now * 0.0028;
      }

      // Luce spot dedicata sul pilota di turno
      if (isHolder && holderPointLight) {
        holderPointLight.position.set(slot.curX, 3.2, slot.curZ + 0.5);
        holderPointLight.color.set(dispHeat > 0.7 ? "#ff3370" : "#ffe45e");
        holderPointLight.intensity = 1.15;
      }

      // ==================== ETICHETTA HUD PROIETTATA DAL 3D ====================
      if (!lbl) continue;
      if (!showLabels) {
        lbl.root.classList.add("hidden");
        continue;
      }

      const projFoot = projectWorldToScreen(
        slot.curX,
        hoverY - 0.35,
        slot.curZ + 0.55,
        viewportInfo.fullW,
        viewportInfo.fullH
      );
      if (!projFoot.visible) {
        lbl.root.classList.add("hidden");
        continue;
      }

      lbl.root.classList.remove("hidden");
      lbl.root.style.transform =
        "translate3d(" + Math.round(projFoot.x) + "px, " + Math.round(projFoot.y) + "px, 0) translate(-50%, 0)";

      lbl.root.classList.toggle("is-holder", isHolder);
      lbl.root.classList.toggle("is-me", !!isMe);
      lbl.root.classList.toggle("is-dead", !alive);
      lbl.root.classList.toggle("is-mega", isMegaActive);
      lbl.root.classList.toggle("team-red", isTeams && isRed);
      lbl.root.classList.toggle("team-cyan", isTeams && !isRed);

      // Fumetto Emote o Digitazione Live direttamente sopra la targhetta del pilota!
      const em = activeEmotes.get(p.id);
      const hasValidEmote = em && Date.now() < em.until;
      if (!hasValidEmote && em) activeEmotes.delete(p.id);

      if (hasValidEmote) {
        lbl.speech.classList.remove("hidden");
        lbl.speech.className = "pod-3d-speech is-emote";
        lbl.speech.innerHTML = window.AstroIcons
          ? window.AstroIcons.emojifyText(em.emote, "px-icon-sm")
          : em.emote;
      } else if (isHolder && liveTyping.length > 0) {
        lbl.speech.classList.remove("hidden");
        lbl.speech.className = "pod-3d-speech is-typing" + (modId === "mirror_input" ? " is-mirrored" : "");
        const shownTxt = modId === "blackout"
          ? "???"
          : (modId === "password_input"
            ? "•".repeat(Math.min(12, liveTyping.length))
            : (liveTyping.length > 16 ? liveTyping.slice(0, 15) + "…" : liveTyping));
        lbl.speech.textContent = shownTxt;
      } else {
        lbl.speech.classList.add("hidden");
      }

      // Aggiorna contenuto DOM solo quando cambia stato (zero thrashing DOM!)
      const maxH = p.maxHearts || 2;
      const curH = typeof p.hearts === "number" ? p.hearts : maxH;
      const stateKey = [
        p.name, alive ? 1 : 0, isMe ? 1 : 0, isHolder ? 1 : 0,
        p.shield ? 1 : 0, curH, maxH, isTeams ? p.team : "ffa",
        modId === "critical_bomb" && isHolder ? 1 : 0, p.title || ""
      ].join("|");

      if (lbl.lastKey !== stateKey) {
        lbl.lastKey = stateKey;
        lbl.name.textContent = (isMe ? "★ " : "") + (p.name || "Pilota");

        if (isTeams) {
          lbl.teamDot.classList.remove("hidden");
          lbl.teamDot.className = "pod-3d-team-dot " + (isRed ? "dot-red" : "dot-cyan");
          lbl.hearts.innerHTML = "";
        } else {
          lbl.teamDot.classList.add("hidden");
          let hHtml = "";
          const isCrit = modId === "critical_bomb" && isHolder;
          for (let hi = 0; hi < maxH; hi++) {
            const filled = hi < curH;
            hHtml += '<span class="mini-px-heart' + (filled ? " filled" : " empty") + (isCrit && filled ? " crit" : "") + '"></span>';
          }
          lbl.hearts.innerHTML = hHtml;
        }

        lbl.status.textContent = !alive ? "👻" : (p.shield ? "🛡️" : "");

        if (p.title && window.AstroExtras) {
          const tObj = window.AstroExtras.getTitleById(p.title);
          if (tObj && tObj.label) {
            lbl.title.textContent = tObj.label;
            lbl.title.style.color = tObj.color;
            lbl.title.classList.remove("hidden");
          } else {
            lbl.title.classList.add("hidden");
          }
        } else {
          lbl.title.classList.add("hidden");
        }
      }
    }

    if ((holderIdx < 0 || holderIdx >= count) && holderPointLight) {
      holderPointLight.intensity = 0;
    }
  }

  function updateTetherAndEffects(dt, now, viewportInfo) {
    // 1. Raggio Plasma Supernova -> Holder (o Mega Raggi multipli)
    let showSingleTether = false;
    let showMegaBeams = false;

    if (sceneMode === "ARENA" && roomRef && roomRef.match) {
      const m = roomRef.match;
      if (m.phase === "MEGA_RACE") {
        showMegaBeams = true;
      } else if (m.phase === "TURN" && m.holderIndex >= 0 && m.holderIndex < m.players.length) {
        showSingleTether = true;
        const slot = podSlots[m.holderIndex];
        const modId = m.activeModifier ? m.activeModifier.id : "";
        const isHidden = modId === "hidden_fuse";
        const dispHeat = isHidden ? 0.2 : (m.heat || 0);
        const hObj = m.players[m.holderIndex];
        const bCol = isHidden
          ? "#94a3b8"
          : (m.gameMode === "teams" && hObj
            ? (dispHeat > 0.74 ? "#ffe45e" : (hObj.team === "red" ? "#ff3370" : "#22e6ff"))
            : (dispHeat > 0.72 ? "#ff3370" : (dispHeat > 0.38 ? "#ffc425" : "#22e6ff")));

        for (let t = 0; t < tetherNodes.length; t++) {
          const node = tetherNodes[t];
          node.visible = true;
          const u = (t + 1) / (tetherNodes.length + 1);
          const wave = Math.sin(now * (0.014 + dispHeat * 0.02) - t * 0.7) * (0.12 + dispHeat * 0.18) * Math.sin(u * Math.PI);
          const arcY = 1.35 * (1 - u) + 0.85 * u + Math.sin(u * Math.PI) * 0.55;
          node.position.set(
            slot.curX * u + wave,
            arcY,
            slot.curZ * u - wave * 0.5
          );
          const pulse = ((t + Math.floor(now / 45)) % 3 === 0) ? 0.22 : 0.14;
          node.scale.set(pulse, pulse, pulse);
          const col = ((t + Math.floor(now / 45)) % 4 === 0) ? "#ffffff" : bCol;
          node.material.color.set(col);
          node.material.emissive.set(bCol);
        }
      }
    } else if (sceneMode === "HOME") {
      // Piccolo raggio energetico dimostrativo tra Nucleo e il Pod attivo nel Menu!
      showSingleTether = activePassBolts.length === 0;
      const slot = podSlots[homeDemoHolder];
      if (showSingleTether && slot && slot.root.visible) {
        for (let t = 0; t < tetherNodes.length; t++) {
          const node = tetherNodes[t];
          node.visible = t % 2 === 0;
          const u = (t + 1) / (tetherNodes.length + 1);
          node.position.set(
            slot.curX * u,
            1.35 * (1 - u) + 0.85 * u + Math.sin(u * Math.PI) * 0.35,
            slot.curZ * u
          );
          node.scale.set(0.14, 0.14, 0.14);
          node.material.color.set("#22e6ff");
          node.material.emissive.set("#22e6ff");
        }
      }
    }

    if (!showSingleTether) {
      for (let t = 0; t < tetherNodes.length; t++) tetherNodes[t].visible = false;
    }

    for (let mp = 0; mp < MAX_PODS; mp++) {
      const row = megaBeamPool[mp];
      const active = showMegaBeams && roomRef && roomRef.match && mp < roomRef.match.players.length && roomRef.match.players[mp].alive;
      const slot = podSlots[mp];
      for (let s = 0; s < row.length; s++) {
        const mn = row[s];
        if (!active) {
          mn.visible = false;
          continue;
        }
        mn.visible = ((s + Math.floor(now / 55) + mp) % 2 === 0);
        const u = (s + 1) / (row.length + 1);
        mn.position.set(
          slot.curX * u,
          1.35 * (1 - u) + 0.9 * u + Math.sin(u * Math.PI) * 0.4,
          slot.curZ * u
        );
      }
    }

    // 2. Comete di Passaggio Paraboliche 3D
    for (let i = activePassBolts.length - 1; i >= 0; i--) {
      const pb = activePassBolts[i];
      pb.progress += dt * 2.85;
      const t = Math.min(1, pb.progress);
      const omt = 1 - t;

      // Arco parabolico alto nello spazio 3D sopra l'arena
      const midX = (pb.from.x + pb.to.x) * 0.5;
      const midZ = (pb.from.z + pb.to.z) * 0.5 + 0.6;
      const arcHeight = 3.2 + Math.hypot(pb.to.x - pb.from.x, pb.to.z - pb.from.z) * 0.16;

      const wx = omt * omt * pb.from.x + 2 * omt * t * midX + t * t * pb.to.x;
      const wz = omt * omt * pb.from.z + 2 * omt * t * midZ + t * t * pb.to.z;
      const wy = 1.0 + Math.sin(t * Math.PI) * arcHeight;

      pb.mesh.position.set(wx, wy, wz);
      pb.mesh.rotation.x += 0.22;
      pb.mesh.rotation.y += 0.26;

      // Scia di cubetti voxel colorati
      const trailCol = window.AstroExtras
        ? window.AstroExtras.sampleTrailColor(pb.trailId, Math.floor(t * 18), pb.color)
        : pb.color;
      const trCube = new THREE.Mesh(unitBoxGeo, getFlatMaterial(trailCol, trailCol, 0.7));
      const tSz = 0.18;
      trCube.scale.set(tSz, tSz, tSz);
      trCube.position.set(
        wx + (Math.random() - 0.5) * 0.18,
        wy + (Math.random() - 0.5) * 0.18,
        wz + (Math.random() - 0.5) * 0.18
      );
      fxGroup.add(trCube);
      activeParticles.push({
        mesh: trCube,
        vx: (Math.random() - 0.5) * 0.02,
        vy: -0.01,
        vz: (Math.random() - 0.5) * 0.02,
        rx: 0.1,
        ry: 0.12,
        life: 16,
        maxLife: 16
      });

      if (pb.progress >= 1) {
        fxGroup.remove(pb.mesh);
        if (sceneMode === "ARENA" && typeof pb.toIdx === "number") {
          spawnSeatBurst(pb.toIdx, trailCol, 12);
        }
        activePassBolts.splice(i, 1);
      }
    }

    // 3. Particelle Fisiche Voxel 3D
    for (let i = activeParticles.length - 1; i >= 0; i--) {
      const pt = activeParticles[i];
      pt.mesh.position.x += pt.vx;
      pt.mesh.position.y += pt.vy;
      pt.mesh.position.z += pt.vz;
      pt.vy -= 0.0045; // Gravità morbida
      if (pt.mesh.position.y < -0.18) {
        pt.mesh.position.y = -0.18;
        pt.vy = Math.abs(pt.vy) * 0.42;
      }
      pt.vx *= 0.96;
      pt.vz *= 0.96;
      pt.mesh.rotation.x += pt.rx;
      pt.mesh.rotation.y += pt.ry;
      pt.life--;
      if (pt.life < 10) {
        const sc = Math.max(0.02, pt.mesh.scale.x * 0.86);
        pt.mesh.scale.set(sc, sc, sc);
      }
      if (pt.life <= 0) {
        fxGroup.remove(pt.mesh);
        activeParticles.splice(i, 1);
      }
    }

    // 4. Onde d'Urto 3D
    for (let i = activeShockwaves.length - 1; i >= 0; i--) {
      const sw = activeShockwaves[i];
      sw.r += sw.speed;
      const ratio = Math.min(1, sw.r / sw.maxR);
      sw.mat.opacity = Math.max(0, (1 - ratio) * 0.9);
      const ch = sw.group.children;
      for (let d = 0; d < ch.length; d++) {
        const a = ch[d].userData.ang;
        ch[d].position.set(Math.cos(a) * sw.r, 0, Math.sin(a) * sw.r * 0.82);
      }
      if (sw.r >= sw.maxR) {
        fxGroup.remove(sw.group);
        sw.mat.dispose();
        activeShockwaves.splice(i, 1);
      }
    }

    // 5. Raggi Laser Boss / Fantasma
    for (let i = activeBeams.length - 1; i >= 0; i--) {
      const bm = activeBeams[i];
      bm.life--;
      bm.mat.opacity = Math.max(0, bm.life / bm.maxLife);
      if (bm.life <= 0) {
        fxGroup.remove(bm.group);
        bm.mat.dispose();
        activeBeams.splice(i, 1);
      }
    }

    // 6. Popup Punteggi Fluttuanti Proiettati
    for (let i = floatingPopups.length - 1; i >= 0; i--) {
      const fp = floatingPopups[i];
      fp.age++;
      const pr = projectWorldToScreen(fp.wx, fp.wy + fp.age * 0.022, fp.wz, viewportInfo.fullW, viewportInfo.fullH);
      if (pr.visible) {
        const alpha = fp.age > fp.maxAge - 14 ? Math.max(0, (fp.maxAge - fp.age) / 14) : 1;
        fp.el.style.opacity = alpha.toFixed(2);
        fp.el.style.transform =
          "translate3d(" + Math.round(pr.x) + "px, " + Math.round(pr.y - fp.stackPx) + "px, 0) translate(-50%, -100%)";
      } else {
        fp.el.style.opacity = "0";
      }
      if (fp.age >= fp.maxAge) {
        if (fp.el.parentNode) fp.el.parentNode.removeChild(fp.el);
        floatingPopups.splice(i, 1);
      }
    }
  }

  function updateEnvironmentMood(dt, now) {
    if (starPoints) {
      const spd = starMood === "turbo" ? 0.00055 : (starMood === "freeze" ? 0.00007 : 0.00018);
      starPoints.rotation.y += spd;
    }
    for (let a = 0; a < asteroidMeshes.length; a++) {
      const ast = asteroidMeshes[a];
      ast.rotation.y += ast.userData.rotSpd;
      ast.rotation.x += ast.userData.rotSpd * 0.5;
    }
    if (asteroidBeltGroup) {
      asteroidBeltGroup.rotation.y = now * 0.00005;
    }

    // Colore cielo/nebbia morbido in base al mood
    if (scene && scene.fog) {
      const targetFog = starMood === "mega"
        ? "#100824"
        : (starMood === "freeze"
          ? "#051124"
          : (starMood === "danger"
            ? "#160613"
            : (starMood === "turbo" ? "#160a08" : "#060816")));
      scene.fog.color.lerp(new THREE.Color(targetFog), 0.05);
      renderer.setClearColor(scene.fog.color, 1);
    }
  }

  // ==================== LOOP PRINCIPALE RENDER 3D ====================
  function animate(now) {
    requestAnimationFrame(animate);
    if (!webglAvailable || enginePaused) {
      lastFrameMs = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
    lastFrameMs = now;

    const vp = updateCameraAndResize(dt, now);
    updateEnvironmentMood(dt, now);

    if (modelPreviewCfg) {
      if (podsGroup) podsGroup.visible = false;
      if (orbitRingGroup) orbitRingGroup.visible = false;
      if (asteroidBeltGroup) asteroidBeltGroup.visible = false;
      for (let t = 0; t < tetherNodes.length; t++) tetherNodes[t].visible = false;
      const pMood = modelPreviewCfg.mood || (modelPreviewCfg.isRaid ? "danger" : (modelPreviewCfg.mode === "mega" ? "mega" : "normal"));
      setMood(pMood);
      updateCoreVisuals(
        now,
        typeof modelPreviewCfg.heat === "number" ? modelPreviewCfg.heat : 0.15,
        modelPreviewCfg.mode || "normal",
        1,
        1.0,
        !!modelPreviewCfg.isRaid,
        modelPreviewCfg.bossPhase || 1,
        typeof modelPreviewCfg.megaRatio === "number" ? modelPreviewCfg.megaRatio : 0.75,
        !!modelPreviewCfg.showMegaGauge
      );
      renderer.render(scene, camera);
      return;
    }

    if (podsGroup && !podsGroup.visible) podsGroup.visible = true;
    if (orbitRingGroup && !orbitRingGroup.visible) orbitRingGroup.visible = true;
    if (asteroidBeltGroup && !asteroidBeltGroup.visible) asteroidBeltGroup.visible = true;

    if (sceneMode === "ARENA" && roomRef && roomRef.match) {
      const m = roomRef.match;
      const dir = m.direction || 1;
      const modId = m.activeModifier ? m.activeModifier.id : "";
      const isHidden = modId === "hidden_fuse";
      const dispHeat = isHidden ? 0.22 : (m.heat || 0);
      const coreMode = resolveCoreVisualMode(m);
      const effSpd = (m.speedMult || 1.0) * (m.modSpeedMult || 1.0);
      const isTeams = m.gameMode === "teams";
      const isRaid = m.gameMode === "raid";
      const isMega = m.phase === "MEGA_RACE";

      const newMood = coreMode === "mega"
        ? "mega"
        : (coreMode === "freeze"
          ? "freeze"
          : (coreMode === "turbo"
            ? "turbo"
            : (coreMode === "stealth"
              ? "stealth"
              : ((coreMode === "critical" || dispHeat > 0.72) ? "danger" : "normal"))));
      setMood(newMood);

      const orbitCol = (isMega || modId === "mega_question")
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
                      : (isHidden || modId === "blackout"
                        ? "#94a3b8"
                        : (dir === -1 || modId === "must_contain_char" || modId === "password_input" || modId === "mirror_input"
                          ? "#df57f7"
                          : "#4c6ef5")))))))));

      const megaTotalMs = (m._fuseTotalMs && m._fuseTotalMs > 0) ? m._fuseTotalMs : 7000;
      const megaRemMs = (typeof m._fuseRemainingMs === "number" && m._fuseRemainingMs > 0)
        ? m._fuseRemainingMs
        : ((m.megaRemainingSec || 0) * 1000);
      const megaRatio = isMega
        ? Math.max(0, Math.min(1, megaRemMs / megaTotalMs))
        : 0;

      updateCoreVisuals(now, dispHeat, coreMode, dir, effSpd, isRaid, m.bossPhase || 1, megaRatio, isMega);
      updateOrbitRingVisuals(now, m.players.length, dir, effSpd, orbitCol, isTeams, isMega);

      // Trova leader se attivo "Tutti contro il leader"
      let huntedIdx = -1;
      if (modId === "hunt_leader") {
        let bestPts = -1;
        for (let i = 0; i < m.players.length; i++) {
          if (m.players[i].alive && (m.players[i].points || 0) > bestPts) {
            bestPts = m.players[i].points || 0;
            huntedIdx = i;
          }
        }
      }

      updatePodsAndLabels(dt, now, m.players, {
        holderIdx: m.phase === "TURN" ? m.holderIndex : -1,
        leaderIdx: huntedIdx,
        isTeams: isTeams,
        isMega: isMega,
        displayHeat: dispHeat,
        showLabels: true,
        liveTypingText: m.liveTypingText || "",
        modId: modId
      }, vp);

    } else if (sceneMode === "LOBBY" && roomRef && Array.isArray(roomRef.players)) {
      setMood("normal");
      const isTeamsLobby = roomRef.settings && roomRef.settings.gameMode === "teams";
      const isRaidLobby = roomRef.settings && roomRef.settings.gameMode === "raid";
      updateCoreVisuals(now, 0.16, "normal", 1, 0.85, isRaidLobby, 1, 0, false);
      updateOrbitRingVisuals(now, roomRef.players.length, 1, 0.85, "#4c6ef5", isTeamsLobby, false);
      updatePodsAndLabels(dt, now, roomRef.players, {
        holderIdx: -1,
        leaderIdx: 0,
        isTeams: isTeamsLobby,
        isMega: false,
        displayHeat: 0.15,
        showLabels: false
      }, vp);

    } else if (sceneMode === "RESULTS") {
      setMood("mega");
      updateCoreVisuals(now, 0.25, "mega", 1, 1.0, false, 1, 0, false);
      const winPlayers = resultsWinnerRef
        ? [Object.assign({}, resultsWinnerRef, { alive: true, isWinner: true })]
        : [{ avatar: profileRef.avatar, frame: profileRef.frame, alive: true, isWinner: true }];
      updateOrbitRingVisuals(now, 4, 1, 0.9, "#ffe45e", false, true);
      updatePodsAndLabels(dt, now, winPlayers, {
        holderIdx: -1,
        leaderIdx: 0,
        showLabels: false,
        customPositions: [{ x: 0, z: 3.4 }]
      }, vp);

      resultsFireworkTimer -= dt;
      if (resultsFireworkTimer <= 0) {
        resultsFireworkTimer = 1.35;
        const fx = (Math.random() - 0.5) * 6;
        const fz = (Math.random() - 0.5) * 4;
        spawnVoxelBurstWorld(fx, 2.6 + Math.random() * 1.4, fz, ["#ffe45e", "#22e6ff", "#df57f7", "#12f29d"], 18, 1.1);
      }

    } else {
      // MODALITÀ HOME SHOWCASE 3D: Il tuo Avatar Voxel vs Rivale attorno alla Supernova!
      setMood("normal");
      const rivalAv = profileRef.avatar === "re_quasar" ? "alieno_zorg" : "re_quasar";
      const demoPlayers = [
        { id: "me", name: profileRef.name || "Tu", avatar: profileRef.avatar || "astro_krill", frame: profileRef.frame || "classic", alive: true },
        { id: "rival", name: "Rivale", avatar: rivalAv, frame: "gold", alive: true, isWinner: true }
      ];
      const demoPos = [
        { x: -3.9, z: 1.1 },
        { x: 3.9, z: -0.7 }
      ];

      homeDemoTimer += dt;
      const demoHeat = Math.min(0.75, 0.15 + (homeDemoTimer / 4.2) * 0.55);
      if (homeDemoTimer >= 3.8) {
        homeDemoTimer = 0;
        const fromIdx = homeDemoHolder;
        const toIdx = 1 - homeDemoHolder;
        homeDemoHolder = toIdx;
        if (podSlots[fromIdx]) podSlots[fromIdx].jumpAnim = 1.0;
        const headMesh = new THREE.Mesh(unitBoxGeo, getFlatMaterial("#ffffff", "#22e6ff", 0.9));
        headMesh.scale.set(0.28, 0.28, 0.28);
        fxGroup.add(headMesh);
        activePassBolts.push({
          mesh: headMesh,
          from: demoPos[fromIdx],
          to: demoPos[toIdx],
          toIdx: null,
          progress: 0,
          color: "#22e6ff",
          trailId: profileRef.trail || "classic"
        });
      }

      updateCoreVisuals(now, demoHeat, "normal", 1, 1.0, false, 1, 0, false);
      updateOrbitRingVisuals(now, 4, 1, 0.85, "#3b5bdb", false, false);
      updatePodsAndLabels(dt, now, demoPlayers, {
        holderIdx: activePassBolts.length === 0 ? homeDemoHolder : -1,
        leaderIdx: 1,
        showLabels: false,
        displayHeat: demoHeat,
        customPositions: demoPos
      }, vp);
    }

    updateTetherAndEffects(dt, now, vp);

    // Flash d'impatto morbido
    const flashEl = document.getElementById("voxel-flash-overlay");
    if (flashEl) {
      if (flashOverlayAlpha > 0.01) {
        flashEl.style.backgroundColor = flashOverlayColor;
        flashEl.style.opacity = flashOverlayAlpha.toFixed(3);
        flashOverlayAlpha *= Math.pow(0.85, dt * 60);
      } else if (flashOverlayAlpha !== 0) {
        flashOverlayAlpha = 0;
        flashEl.style.opacity = "0";
      }
    }

    renderer.render(scene, camera);
  }

  function setMood(mood) {
    if (!mood || mood === starMood) return;
    starMood = mood;
    if (!starColorsAttr) return;
    for (let i = 0; i < starBaseColors.length; i++) {
      let c = starBaseColors[i];
      if (mood === "mega" && i % 2 === 0) c = { r: 1, g: 0.89, b: 0.37 };
      else if (mood === "freeze" && i % 2 === 0) c = { r: 0.65, g: 0.95, b: 0.99 };
      else if (mood === "danger" && i % 2 === 0) c = { r: 1, g: 0.35, b: 0.52 };
      starColorsAttr.setXYZ(i, c.r, c.g, c.b);
    }
    starColorsAttr.needsUpdate = true;
  }

  // ==================== INIZIALIZZAZIONE MOTORE 3D ====================
  function init() {
    canvasEl = document.getElementById("voxel-stage-canvas");
    labelsLayerEl = document.getElementById("arena-3d-labels");
    if (!canvasEl || !THREE) return false;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
      });
      webglAvailable = true;
    } catch (err) {
      console.warn("[ASTROLION 3D] WebGL non disponibile:", err);
      webglAvailable = false;
      return false;
    }

    renderer.setClearColor(new THREE.Color("#060816"), 1);

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#060816", 0.015);

    camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.5, 160);
    camera.position.set(0, 12.5, 16.5);

    // Illuminazione Voxel cinematografica a 4 punti
    ambientLight = new THREE.AmbientLight("#8ea4d2", 0.58);
    hemiLight = new THREE.HemisphereLight("#7dd3fc", "#1e1b4b", 0.48);
    keyLight = new THREE.DirectionalLight("#ffffff", 0.85);
    keyLight.position.set(9, 18, 12);
    rimLight = new THREE.DirectionalLight("#818cf8", 0.45);
    rimLight.position.set(-12, 8, -14);

    corePointLight = new THREE.PointLight("#22e6ff", 1.5, 22, 1.6);
    corePointLight.position.set(0, 1.6, 0);

    holderPointLight = new THREE.PointLight("#ffe45e", 0, 8, 1.8);
    holderPointLight.position.set(0, 3, 0);

    scene.add(ambientLight, hemiLight, keyLight, rimLight, corePointLight, holderPointLight);

    unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

    worldRoot = new THREE.Group();
    podsGroup = new THREE.Group();
    fxGroup = new THREE.Group();
    worldRoot.add(podsGroup, fxGroup);
    scene.add(worldRoot);

    createSpaceEnvironment();
    createCoreRig();

    for (let i = 0; i < MAX_PODS; i++) {
      podSlots.push(createPodSlot(i));
    }

    // Interazione drag per ruotare il diorama 3D nel Menu Home
    const heroDragEl = document.getElementById("home-3d-viewport");
    const bindDragTarget = heroDragEl || window;
    if (heroDragEl) {
      heroDragEl.addEventListener("pointerdown", function (ev) {
        if (sceneMode !== "HOME") return;
        camState.isDragging = true;
        camState.dragLastX = ev.clientX;
      });
      window.addEventListener("pointermove", function (ev) {
        if (!camState.isDragging) return;
        const dx = ev.clientX - camState.dragLastX;
        camState.dragLastX = ev.clientX;
        camState.userYawOffset -= dx * 0.007;
      });
      window.addEventListener("pointerup", function () {
        camState.isDragging = false;
      });
    }
    void bindDragTarget;

    // Supporto anteprima studio ravvicinata via URL (?preview3d=supernova | mega | critical | raidboss | raidboss34)
    try {
      const params = new URLSearchParams(window.location.search || "");
      const p3d = params.get("preview3d");
      const PRESETS = {
        supernova: { hideUi: true, isRaid: false, mode: "normal", heat: 0.16, dist: 5.5, elevY: 2.18, lookY: 1.4, yawDeg: 14 },
        mega: { hideUi: true, isRaid: false, mode: "mega", heat: 0.24, dist: 6.15, elevY: 2.42, lookY: 1.54, yawDeg: 12, showMegaGauge: true, megaRatio: 0.78 },
        critical: { hideUi: true, isRaid: false, mode: "critical", heat: 0.68, dist: 5.75, elevY: 2.28, lookY: 1.45, yawDeg: -14 },
        raidboss: { hideUi: true, isRaid: true, mode: "normal", bossPhase: 1, heat: 0.25, dist: 6.85, elevY: 2.35, lookY: 1.48, yawDeg: 8 },
        raidboss34: { hideUi: true, isRaid: true, mode: "normal", bossPhase: 2, heat: 0.52, dist: 6.95, elevY: 2.55, lookY: 1.48, yawDeg: -22 }
      };
      if (p3d && PRESETS[p3d]) {
        window.AstroVoxel3D.setModelPreview(PRESETS[p3d]);
      }
    } catch (_e) {}

    lastFrameMs = performance.now();
    requestAnimationFrame(animate);
    return true;
  }

  // ==================== API PUBBLICA ====================
  window.AstroVoxel3D = {
    init: init,
    isAvailable: function () { return webglAvailable; },
    setPaused: function (paused) { enginePaused = !!paused; },
    isPaused: function () { return enginePaused; },
    setSceneMode: function (mode, extra) {
      const next = mode || "HOME";
      if (next !== sceneMode) {
        sceneMode = next;
        if (next !== "ARENA" && labelsLayerEl) {
          labelNodes.forEach(function (ln) {
            if (ln) ln.root.classList.add("hidden");
          });
        }
      }
      if (extra && extra.winner) {
        resultsWinnerRef = extra.winner;
      }
    },
    bindRoomAndProfile: function (roomObj, profileObj) {
      roomRef = roomObj || null;
      if (profileObj) profileRef = profileObj;
    },
    setCameraStyle: function (style) {
      cameraStyle = style === "fixed" ? "fixed" : "dynamic";
      return cameraStyle;
    },
    getCameraStyle: function () {
      return cameraStyle;
    },
    toggleCameraStyle: function () {
      cameraStyle = cameraStyle === "dynamic" ? "fixed" : "dynamic";
      return cameraStyle;
    },
    setPixelScale: function (scale) {
      pixelCrispScale = Math.max(0.5, Math.min(1.0, Number(scale) || 1.0));
    },
    setMood: setMood,
    clearEffects: clearArenaEffects,
    triggerPassBolt: triggerPassBolt,
    spawnSeatBurst: spawnSeatBurst,
    spawnSupernovaExplosion: spawnSupernovaExplosion,
    spawnShockwaveAtSeat: spawnShockwaveAtSeat,
    spawnShockwaveCenter: function (color, maxR) {
      spawnShockwaveWorld(0, 0.18, 0, color, maxR || 7.2, 0.2);
    },
    triggerBeam: triggerBeam,
    spawnFloatingTextAtSeat: spawnFloatingTextAtSeat,
    triggerEmote: triggerEmote,
    triggerFlash: triggerFlash,
    setModelPreview: function (cfg) {
      modelPreviewCfg = cfg || null;
      if (modelPreviewCfg) clearArenaEffects();
      const hide = !!(modelPreviewCfg && modelPreviewCfg.hideUi);
      ["#app-topbar", ".app-stage", ".crt-overlay", "#arena-3d-labels"].forEach(function (sel) {
        const el = document.querySelector(sel);
        if (el) el.style.visibility = hide ? "hidden" : "";
      });
    }
  };
})();
