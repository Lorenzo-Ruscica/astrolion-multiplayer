/* ==========================================================================
   ASTROLION — Validatore Italiano Offline Pre-Compilato + Fuzzy Autocorrect
   Gestisce articoli italiani, accenti, sinonimi/alias e distanza Damerau-Levenshtein
   ========================================================================== */
(function () {
  "use strict";

  const ITALIAN_ARTICLES_RE = /^(il|lo|la|i|gli|le|un|uno|una|l)\s+/;

  function stripLeadingArticle(normStr) {
    return normStr.replace(ITALIAN_ARTICLES_RE, "").trim();
  }

  // Distanza di Damerau-Levenshtein (supporta inversione lettere adiacenti durante digitazione veloce)
  function damerauLevenshtein(a, b) {
    const alen = a.length;
    const blen = b.length;
    if (alen === 0) return blen;
    if (blen === 0) return alen;
    if (Math.abs(alen - blen) > 3) return 99;

    const dp = [];
    for (let i = 0; i <= alen; i++) {
      dp[i] = [i];
    }
    for (let j = 0; j <= blen; j++) {
      dp[0][j] = j;
    }

    for (let i = 1; i <= alen; i++) {
      for (let j = 1; j <= blen; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let val = Math.min(
          dp[i - 1][j] + 1,      // cancellazione
          dp[i][j - 1] + 1,      // inserimento
          dp[i - 1][j - 1] + cost // sostituzione
        );
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          val = Math.min(val, dp[i - 2][j - 2] + cost); // trasposizione
        }
        dp[i][j] = val;
      }
    }
    return dp[alen][blen];
  }

  function maxAllowedDistance(len) {
    if (len <= 3) return 0; // parole cortissime solo esatte (es. "Po", "Io", "Ra")
    if (len <= 6) return 1;
    if (len <= 11) return 2;
    return 3;
  }

  /**
   * Valida una risposta italiana su una categoria e controlla i duplicati canonici.
   * @param {string} categoryId
   * @param {string} rawInput
   * @param {Object} usedCanonicalMap mappa { canonicalKey: playerName }
   * @param {Object} [options] opzioni modificatori (es. { forbiddenInitial: "m" })
   */
  function validateAnswer(categoryId, rawInput, usedCanonicalMap, options) {
    const cat = window.AstroDB.getCategoryById(categoryId);
    if (!cat) {
      return { ok: false, reason: "invalid_category", message: "Categoria non trovata." };
    }

    const normFull = window.AstroDB.basicNormalize(rawInput);
    if (!normFull) {
      return { ok: false, reason: "empty", message: "Scrivi una risposta prima di inviare!" };
    }

    const normBare = stripLeadingArticle(normFull);
    let matchedEntry = null;
    let autocorrected = false;

    // 1. Ricerca esatta O(1) (prima intera per preservare casi come "L'Aquila", poi senza articolo)
    if (cat.exactMap[normFull]) {
      matchedEntry = cat.exactMap[normFull];
    } else if (normBare && cat.exactMap[normBare]) {
      matchedEntry = cat.exactMap[normBare];
    }

    // 2. Ricerca Fuzzy Autocorrect tollerante ai refusi (come l'autocorrect generoso di Krillion)
    if (!matchedEntry) {
      const candidates = [normFull];
      if (normBare && normBare !== normFull) candidates.push(normBare);

      let bestDist = 99;
      let bestEntry = null;

      for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
        const query = candidates[cIdx];
        const allowed = maxAllowedDistance(query.length);
        if (allowed === 0) continue;

        for (let i = 0; i < cat.entries.length; i++) {
          const entry = cat.entries[i];
          for (let v = 0; v < entry.norms.length; v++) {
            const target = entry.norms[v];
            if (Math.abs(target.length - query.length) > allowed) continue;
            // Per parole brevi (4-5 lettere), richiediamo la stessa iniziale per evitare falsi positivi
            if (query.length <= 5 && query[0] !== target[0]) continue;

            const d = damerauLevenshtein(query, target);
            if (d <= allowed) {
              if (d < bestDist || (d === bestDist && bestEntry && entry.tier < bestEntry.tier)) {
                bestDist = d;
                bestEntry = entry;
              }
            }
          }
        }
      }

      if (bestEntry) {
        matchedEntry = bestEntry;
        autocorrected = true;
      }
    }

    if (!matchedEntry) {
      return {
        ok: false,
        reason: "not_found",
        message: "❌ «" + String(rawInput).trim() + "» non valida o fuori categoria!"
      };
    }

    // 3. Controllo modificatori sulle parole (se attivi)
    if (options) {
      const cleanLetters = String(matchedEntry.canonicalKey || "").replace(/[^a-z0-9]/g, "");

      if (options.forbiddenInitial) {
        const forbid = String(options.forbiddenInitial).toLowerCase();
        const canonBare = stripLeadingArticle(matchedEntry.canonicalKey);
        const firstA = matchedEntry.canonicalKey ? matchedEntry.canonicalKey[0] : "";
        const firstB = canonBare ? canonBare[0] : "";
        const firstRaw = normBare ? normBare[0] : (normFull ? normFull[0] : "");
        if (firstA === forbid || firstB === forbid || firstRaw === forbid) {
          return {
            ok: false,
            reason: "modifier_blocked",
            canonical: matchedEntry.canonical,
            message: "🚫 Lettera «" + forbid.toUpperCase() + "» vietata in questo round!"
          };
        }
      }

      if (options.minLen && cleanLetters.length < options.minLen) {
        return {
          ok: false,
          reason: "modifier_blocked",
          canonical: matchedEntry.canonical,
          message: "📏 Servono almeno " + options.minLen + " lettere! («" + matchedEntry.canonical + "» ne ha " + cleanLetters.length + ")"
        };
      }

      if (options.maxLen && cleanLetters.length > options.maxLen) {
        return {
          ok: false,
          reason: "modifier_blocked",
          canonical: matchedEntry.canonical,
          message: "🤏 Massimo " + options.maxLen + " lettere! («" + matchedEntry.canonical + "» ne ha " + cleanLetters.length + ")"
        };
      }

      if (options.requiredChar) {
        const req = String(options.requiredChar).toLowerCase();
        if (cleanLetters.indexOf(req) === -1) {
          return {
            ok: false,
            reason: "modifier_blocked",
            canonical: matchedEntry.canonical,
            message: "🔤 La risposta deve contenere la lettera «" + req.toUpperCase() + "»!"
          };
        }
      }

      if (options.minTier && matchedEntry.tier < options.minTier) {
        return {
          ok: false,
          reason: "modifier_blocked",
          canonical: matchedEntry.canonical,
          message: "🎯 «" + matchedEntry.canonical + "» è troppo banale! Serve almeno Buona (30+)!"
        };
      }
    }

    // 4. Controllo risposta già usata nel round corrente (anche tramite sinonimo/alias!)
    const usedMap = usedCanonicalMap || {};
    if (usedMap[matchedEntry.canonicalKey]) {
      const owner = usedMap[matchedEntry.canonicalKey];
      return {
        ok: false,
        reason: "duplicate",
        canonical: matchedEntry.canonical,
        owner: owner,
        message: "🚫 «" + matchedEntry.canonical + "» già usata da " + owner + "!"
      };
    }

    return {
      ok: true,
      canonical: matchedEntry.canonical,
      canonicalKey: matchedEntry.canonicalKey,
      tier: matchedEntry.tier,
      tierKey: matchedEntry.meta.key,
      tierLabel: matchedEntry.meta.label,
      points: matchedEntry.meta.points,
      shards: matchedEntry.meta.shards,
      cssClass: matchedEntry.meta.css,
      autocorrected: autocorrected
    };
  }

  window.AstroValidator = {
    validateAnswer: validateAnswer
  };
})();
