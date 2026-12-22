/* ==========================================================================
   ASTROLION — Validatore Italiano Offline Pre-Compilato + Fuzzy Autocorrect
   Gestisce articoli italiani, accenti, sinonimi/alias e distanza Damerau-Levenshtein
   ========================================================================== */
(function () {
  "use strict";

  const ITALIAN_ARTICLES_RE = /^(il|lo|la|i|gli|le|un|uno|una|l|the|a|an|el|los|las|les)\s+/;

  function stripLeadingArticle(normStr) {
    if (window.AstroDB && typeof window.AstroDB.stripLeadingArticles === "function") {
      return window.AstroDB.stripLeadingArticles(normStr);
    }
    return String(normStr || "").replace(ITALIAN_ARTICLES_RE, "").trim();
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
    if (len <= 3) return 0; // parole cortissime: protette da lookup morfologico esatto
    if (len <= 6) return 1;
    if (len <= 11) return 2;
    return 3;
  }

  function buildQueryCandidates(normFull) {
    const out = [];
    function pushUnique(s) {
      if (s && out.indexOf(s) === -1) out.push(s);
    }

    pushUnique(normFull);
    const bare = stripLeadingArticle(normFull);
    pushUnique(bare);

    if (window.AstroDB && typeof window.AstroDB.stripLeadingTitle === "function") {
      pushUnique(window.AstroDB.stripLeadingTitle(bare || normFull));
    }

    if (window.AstroDB && typeof window.AstroDB.normalizeNumbersInText === "function") {
      const numNorm = window.AstroDB.normalizeNumbersInText(normFull);
      if (numNorm) {
        pushUnique(numNorm);
        pushUnique(stripLeadingArticle(numNorm));
      }
    }

    // Supporta numeri di versione/capitolo digitati dal giocatore (es. "GTA 5", "GTA V", "FIFA 24")
    const verRe = (window.AstroDB && window.AstroDB.TRAILING_VERSION_RE) || /\s+(20\d\d|19\d\d|[1-9]\d?|ii|iii|iv|v|vi|vii|viii|ix|x)$/;
    const baseForVer = bare || normFull;
    const noVer = baseForVer.replace(verRe, "").trim();
    if (noVer && noVer !== baseForVer && noVer.length >= 3) {
      pushUnique(noVer);
    }

    return out;
  }

  function trySubPhraseMatch(cat, query, usedMap) {
    const stopwords = (window.AstroDB && window.AstroDB.GENERIC_STOPWORDS) || {};
    const q = stripLeadingArticle(query);
    if (!q || q.length < 5) return null;
    const tokens = q.split(" ").filter(Boolean);
    if (tokens.length === 0) return null;

    if (tokens.length === 1) {
      // Parola singola in categoria frasi/meme/proverbi/spot: deve essere distintiva (>= 6 lettere e non stopword)
      if (tokens[0].length < 6 || stopwords[tokens[0]]) return null;
    } else if (tokens.length >= 3 && q.length >= 9) {
      // Sotto-frase di 3+ parole (es. "chi fa da se"): già abbastanza specifica
    } else {
      // 2 parole: almeno una parola significativa >= 4 lettere non stopword
      let hasDistinctive = false;
      for (let i = 0; i < tokens.length; i++) {
        if (tokens[i].length >= 4 && !stopwords[tokens[i]]) {
          hasDistinctive = true;
          break;
        }
      }
      if (!hasDistinctive) return null;
    }

    const needle = " " + q + " ";
    const matches = [];
    for (let i = 0; i < cat.entries.length; i++) {
      const entry = cat.entries[i];
      let hit = false;
      for (let v = 0; v < entry.norms.length; v++) {
        const hay = " " + entry.norms[v] + " ";
        if (hay.indexOf(needle) !== -1) {
          hit = true;
          break;
        }
      }
      if (hit) {
        matches.push(entry);
        if (matches.length > 5) return null; // troppo generico (appare in troppe voci)
      }
    }

    if (matches.length === 0) return null;
    if (matches.length === 1) return matches[0];

    // Scegli sempre la voce più iconica (tier minore): se è già stata usata scatta giustamente il blocco duplicato
    matches.sort(function (a, b) { return a.tier - b.tier; });
    return matches[0];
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
    const candidates = buildQueryCandidates(normFull);
    const stopwords = (window.AstroDB && window.AstroDB.GENERIC_STOPWORDS) || {};
    const isGenericQuery = !!(stopwords[normFull] || (normBare && stopwords[normBare]));
    let matchedEntry = null;
    let autocorrected = false;

    // 1. Ricerca esatta O(1) (include articoli IT/EN, titoli e numeri normalizzati)
    for (let i = 0; i < candidates.length && !matchedEntry; i++) {
      if (cat.exactMap[candidates[i]]) {
        matchedEntry = cat.exactMap[candidates[i]];
      }
    }

    // 2. Ricerca esatta senza spazi/trattini/apostrofi O(1) (es. "spiderman", "mcdonalds", "laquila", "tik tok")
    if (!matchedEntry && cat.noSpaceMap) {
      for (let i = 0; i < candidates.length && !matchedEntry; i++) {
        const ns = candidates[i].replace(/\s+/g, "");
        if (ns.length >= 3 && cat.noSpaceMap[ns]) {
          matchedEntry = cat.noSpaceMap[ns];
        }
      }
    }

    // 3. Ricerca morfologica italiana on-demand O(1) su exactMap (singolare/plurale/irregolari: "ape"/"api", "arance"/"arancia", "fichi"/"fico", "globuli rossi")
    if (!matchedEntry && cat.allowMorph !== false && window.AstroDB && typeof window.AstroDB.expandItalianPhraseMorph === "function") {
      for (let i = 0; i < candidates.length && !matchedEntry; i++) {
        const mVars = window.AstroDB.expandItalianPhraseMorph(candidates[i]);
        for (let mv = 0; mv < mVars.length; mv++) {
          if (cat.exactMap[mVars[mv]]) {
            matchedEntry = cat.exactMap[mVars[mv]];
            break;
          }
        }
      }
    }

    // 4. Forme brevi sicure non ambigue O(1) (cognomi univoci, senza prefissi/suffissi generici, acronimi sicuri)
    if (!matchedEntry && !isGenericQuery && cat.safeAliasMap) {
      for (let i = 0; i < candidates.length && !matchedEntry; i++) {
        const c = candidates[i];
        if (cat.safeAliasMap[c]) {
          matchedEntry = cat.safeAliasMap[c];
          break;
        }
        if (cat.allowMorph !== false && window.AstroDB && typeof window.AstroDB.expandItalianPhraseMorph === "function") {
          const mVars = window.AstroDB.expandItalianPhraseMorph(c);
          for (let mv = 0; mv < mVars.length; mv++) {
            if (!stopwords[mVars[mv]] && cat.safeAliasMap[mVars[mv]]) {
              matchedEntry = cat.safeAliasMap[mVars[mv]];
              break;
            }
          }
        }
      }
    }

    // 5. Match per sotto-frase distintiva nelle categorie a frasi/proverbi/tormentoni/spot/canzoni
    if (!matchedEntry && !isGenericQuery && cat.isPhraseCat) {
      for (let i = 0; i < candidates.length && !matchedEntry; i++) {
        matchedEntry = trySubPhraseMatch(cat, candidates[i], usedCanonicalMap);
      }
    }

    // 6. Ricerca Fuzzy Autocorrect tollerante ai refusi (disattivata per stopwords generiche per evitare falsi positivi come "teoria"->"Teoria M" o "pietra"->"Pietà")
    if (!matchedEntry && !isGenericQuery) {
      let bestDist = 99;
      let bestEntry = null;

      for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
        const query = candidates[cIdx];
        if (stopwords[query]) continue;
        const allowed = maxAllowedDistance(query.length);
        if (allowed === 0) continue;
        const queryNoSpace = query.replace(/\s+/g, "");

        for (let i = 0; i < cat.entries.length; i++) {
          const entry = cat.entries[i];
          const allTargets = entry.bareNorms && entry.bareNorms.length
            ? entry.norms.concat(entry.bareNorms)
            : entry.norms;

          for (let v = 0; v < allTargets.length; v++) {
            const target = allTargets[v];
            if (Math.abs(target.length - query.length) <= allowed) {
              if (!(query.length <= 5 && query[0] !== target[0])) {
                const d = damerauLevenshtein(query, target);
                if (d <= allowed) {
                  if (d < bestDist || (d === bestDist && bestEntry && entry.tier < bestEntry.tier)) {
                    bestDist = d;
                    bestEntry = entry;
                  }
                }
              }
            }

            if (queryNoSpace.length >= 5) {
              const targetNS = target.replace(/\s+/g, "");
              const allowedNS = Math.min(2, maxAllowedDistance(queryNoSpace.length));
              if (Math.abs(targetNS.length - queryNoSpace.length) <= allowedNS && queryNoSpace[0] === targetNS[0]) {
                const dNS = damerauLevenshtein(queryNoSpace, targetNS);
                if (dNS <= allowedNS) {
                  if (dNS < bestDist || (dNS === bestDist && bestEntry && entry.tier < bestEntry.tier)) {
                    bestDist = dNS;
                    bestEntry = entry;
                  }
                }
              }
            }
          }
        }

        // Controlla anche gli alias sicuri >= 6 caratteri con tolleranza 1 refuso (es. "lavosier" -> "Lavoisier")
        if (!bestEntry && cat.safeAliasMap && query.length >= 6) {
          const aliasKeys = Object.keys(cat.safeAliasMap);
          for (let ak = 0; ak < aliasKeys.length; ak++) {
            const key = aliasKeys[ak];
            if (key.length < 6 || key[0] !== query[0] || Math.abs(key.length - query.length) > 1) continue;
            const dA = damerauLevenshtein(query, key);
            if (dA <= 1) {
              const eA = cat.safeAliasMap[key];
              if (dA < bestDist || (dA === bestDist && bestEntry && eA.tier < bestEntry.tier)) {
                bestDist = dA;
                bestEntry = eA;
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
      if (options && options.allowDuplicate) {
        return {
          ok: true,
          recycled: true,
          canonical: matchedEntry.canonical,
          canonicalKey: matchedEntry.canonicalKey,
          tier: 10,
          tierKey: "plankton",
          tierLabel: "Riciclata",
          points: 10,
          shards: 1,
          cssClass: "t-plankton",
          autocorrected: autocorrected
        };
      }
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
