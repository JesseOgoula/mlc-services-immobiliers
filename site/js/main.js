/* ==========================================================================
   MLC Services Immobiliers — Port-Gentil, Île Mandji (Gabon)
   Moteur interactif & animations v4 « Boussole Mandji & Conciergerie Privée »
   ========================================================================== */
(function () {
  "use strict";

  const WA_NUMBER = "241077431669";
  const ASSET_V = "5.0";
  const STORAGE_KEY = "mlc_shortlist_v4";
  const props = Array.isArray(window.MLC_PROPERTIES) ? window.MLC_PROPERTIES : [];
  const zones = Array.isArray(window.MLC_ZONES) ? window.MLC_ZONES : [];

  const hasGSAP = typeof window.gsap !== "undefined";
  const hasST = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;
  const isFinePointer = () => window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;

  if (hasST) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* --------------------------------------------------------------------------
     ÉTAT GLOBAL : Boussole Mandji + Carnet de Visite
     -------------------------------------------------------------------------- */
  const state = {
    mode: "phrase",
    type: "all",       // "all" | "location" | "vente" | "terrain"
    category: "all",   // "all" | "villa" | "appart" | "terrain"
    zone: "all",       // "all" | zone.id
    rooms: "all",      // "all" | "1-2" | "3+" | "4+"
    vibe: null,        // null | "expat" | "ocean" | "famille" | "invest"
    amenities: [],     // array of strings
    budgetPct: 100,    // 0..100 slider
    openToken: null,
  };

  let shortlist = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        shortlist = parsed.filter((id) => props.some((p) => p.id === id));
      }
    }
  } catch (_) {}

  /* --------------------------------------------------------------------------
     1. UTILITAIRES : Horloge Port-Gentil (UTC+1), Disponibilité & Année
     -------------------------------------------------------------------------- */
  function initClockAndYear() {
    const yearEl = document.querySelector("[data-year]");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    const clocks = document.querySelectorAll("[data-clock]");
    const availEl = document.querySelector("[data-availability]");

    const update = () => {
      let hh = new Date().getHours();
      let timeStr = "";
      try {
        const now = new Date();
        timeStr = new Intl.DateTimeFormat("fr-FR", {
          timeZone: "Africa/Libreville",
          hour: "2-digit",
          minute: "2-digit",
        }).format(now);
        const hPart = new Intl.DateTimeFormat("fr-FR", {
          timeZone: "Africa/Libreville",
          hour: "2-digit",
          hour12: false,
        }).format(now);
        hh = parseInt(hPart, 10);
      } catch (_) {
        const d = new Date();
        timeStr = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      }
      clocks.forEach((el) => (el.textContent = timeStr + " UTC+1"));
      if (availEl) {
        availEl.textContent =
          hh >= 8 && hh < 19
            ? "Agence ouverte · Réponse rapide"
            : "Conciergerie WhatsApp · Réponse dès l'ouverture";
      }
    };
    update();
    setInterval(update, 30000);
  }

  /* --------------------------------------------------------------------------
     2. BARRE DE PROGRESSION DE LECTURE (.readbar)
     -------------------------------------------------------------------------- */
  function initReadbar() {
    const bar = document.querySelector(".readbar span");
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* --------------------------------------------------------------------------
     3. CRÉNEAUX DE L'ARCHE ([data-crenel])
     -------------------------------------------------------------------------- */
  function renderCrenels() {
    const heights = [1, 2, 3, 4, 5, 4, 3, 1, 2, 3, 5, 3, 2, 1, 3, 4, 5, 4, 3, 2, 1];
    const tones = ["cb--forest", "cb", "cb--gold", "cb--silver"];
    document.querySelectorAll("[data-crenel]").forEach((wrap) => {
      wrap.innerHTML = heights
        .map((h, i) => `<span class="cb ${tones[i % tones.length]}" style="--h:${h}"></span>`)
        .join("");
    });
  }

  /* --------------------------------------------------------------------------
     4. RENDU COLLECTION & CARTES PROPRIÉTÉS
     -------------------------------------------------------------------------- */
  function imgSrcset(name) {
    return `assets/img/m/${name}?v=${ASSET_V} 900w, assets/img/${name}?v=${ASSET_V} 1600w`;
  }

  function renderCollection() {
    const ctrack = document.querySelector("[data-ctrack]");
    const cdots = document.querySelector("[data-cdots]");
    const featured = props.filter((p) => p.featured);

    if (ctrack) {
      ctrack.innerHTML = featured
        .map((p, idx) => {
          const num = String(idx + 1).padStart(2, "0");
          const specText = Object.entries(p.specs || {})
            .slice(0, 3)
            .map(([k, v]) => `${v} ${k.toLowerCase()}`)
            .join(" · ");
          const badgeLabel =
            p.type === "vente" ? "À vendre" : p.type === "location" ? "À louer" : "Terrain titré";

          return `
            <article class="ccard" data-open="${p.id}" data-cursor="Découvrir">
              <div class="ccard__top">
                <span class="ccard__num">${num}</span>
                <span class="ccard__loc">${p.quartier}</span>
              </div>
              <div class="ccard__arch">
                <span class="ccard__badge">${badgeLabel}</span>
                <img class="ccard__img"
                     src="assets/img/m/${p.cover}?v=${ASSET_V}"
                     srcset="${imgSrcset(p.cover)}"
                     sizes="(max-width: 1023px) 84vw, 390px"
                     alt="${p.title}, ${p.quartier}"
                     loading="lazy" />
                <div class="ccard__overlay">
                  <div class="ccard__price">${p.price} <small>${p.unit}</small></div>
                  <span class="ccard__btn" aria-hidden="true"><svg width="16" height="16"><use href="#i-arrow"/></svg></span>
                </div>
              </div>
              <div class="ccard__body">
                <p class="ccard__cat">${p.category}</p>
                <h3 class="ccard__title">${p.title}</h3>
                <p class="ccard__specs">${specText}</p>
              </div>
            </article>
          `;
        })
        .join("");
    }

    if (cdots) {
      cdots.innerHTML = featured
        .map(
          (_, i) =>
            `<button type="button" class="cdot ${i === 0 ? "is-active" : ""}" data-dot="${i}" aria-label="Bien ${i + 1}"></button>`
        )
        .join("");
    }
  }

  function buildPropertyCard(p, matchInfo) {
    const badgeLabel = p.type === "vente" ? "Vente" : p.type === "location" ? "Location" : "Terrain";
    const specsList = Object.entries(p.specs || {})
      .slice(0, 3)
      .map(([k, v]) => `<li>${k} : ${v}</li>`)
      .join("");
    const saved = shortlist.includes(p.id);
    const photoCount = (p.gallery || [p.cover]).length;
    const matchBadge =
      matchInfo && matchInfo.showScore
        ? `<span class="pcard__match">${matchInfo.score}% compatible</span>`
        : "";

    return `
      <article class="pcard" data-id="${p.id}" data-open="${p.id}" data-cursor="Ouvrir">
        <div class="pcard__media">
          <img class="pcard__img"
               src="assets/img/m/${p.cover}?v=${ASSET_V}"
               srcset="${imgSrcset(p.cover)}"
               sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 31vw"
               alt="${p.title}, ${p.quartier}"
               loading="lazy" />
          <div class="pcard__badges">
            <div class="pcard__badges-l">
              <span class="pcard__badge pcard__badge--${p.type}">${badgeLabel}</span>
              ${matchBadge}
            </div>
            <button type="button" class="pcard__fav ${saved ? "is-saved" : ""}" data-fav="${p.id}" aria-label="${saved ? "Retirer de ma sélection" : "Ajouter au carnet de visite"}">
              <svg width="18" height="18"><use href="#i-heart"/></svg>
            </button>
          </div>
          <div class="pcard__bottom">
            <div class="pcard__price">${p.price}<small>${p.unit}</small></div>
            <div class="pcard__meta-r">
              <span class="pcard__photos">${photoCount} photos</span>
              <span class="pcard__open" aria-hidden="true"><svg width="15" height="15"><use href="#i-arrow"/></svg></span>
            </div>
          </div>
        </div>
        <div class="pcard__body">
          <div class="pcard__top-row">
            <p class="pcard__cat">${p.category}</p>
            <span class="pcard__quartier">${p.quartier}</span>
          </div>
          <h3 class="pcard__title">${p.title}</h3>
          ${p.highlight ? `<p class="pcard__highlight">${p.highlight}</p>` : ""}
          <ul class="pcard__specs">${specsList}</ul>
        </div>
      </article>
    `;
  }

  /* --------------------------------------------------------------------------
     5. MOTEUR DE RECHERCHE INNOVANT « BOUSSOLE MANDJI »
     -------------------------------------------------------------------------- */
  function categoryMatches(p, cat) {
    if (cat === "all") return true;
    const text = `${p.category} ${p.title}`.toLowerCase();
    if (cat === "villa") return text.includes("villa") || text.includes("maison");
    if (cat === "appart") return text.includes("appartement") || text.includes("duplex") || text.includes("studio");
    if (cat === "terrain") return p.type === "terrain" || text.includes("terrain") || text.includes("parcelle");
    return true;
  }

  function roomsMatches(p, roomsRule) {
    if (roomsRule === "all") return true;
    if (roomsRule === "1-2") return p.rooms >= 1 && p.rooms <= 2;
    if (roomsRule === "3+") return p.rooms >= 3;
    if (roomsRule === "4+") return p.rooms >= 4;
    return true;
  }

  function getBudgetCeiling() {
    if (state.budgetPct >= 100) return { active: false, value: Infinity, label: "Libre" };
    if (state.type === "location") {
      // 300 000 -> 2 000 000 FCFA / mois
      const val = Math.round((300000 + (state.budgetPct / 100) * 1700000) / 50000) * 50000;
      return {
        active: true,
        value: val,
        label: `≤ ${val.toLocaleString("fr-FR")} FCFA / mois`,
      };
    }
    if (state.type === "vente" || state.type === "terrain") {
      // 40 M -> 300 M FCFA
      const val = Math.round((40000000 + (state.budgetPct / 100) * 260000000) / 5000000) * 5000000;
      return {
        active: true,
        value: val,
        label: `≤ ${Math.round(val / 1000000)} M FCFA`,
      };
    }
    // Mode mixte : pourcentage proportionnel entre max location (2M) et max vente (300M)
    const locCap = Math.round((300000 + (state.budgetPct / 100) * 1700000) / 50000) * 50000;
    const buyCap = Math.round((40000000 + (state.budgetPct / 100) * 260000000) / 5000000) * 5000000;
    return {
      active: true,
      mixed: true,
      locCap,
      buyCap,
      label: `≤ ${Math.round(buyCap / 1000000)} M (achat) · ≤ ${(locCap / 1000).toFixed(0)}k (loc.)`,
    };
  }

  function budgetMatches(p, budgetInfo) {
    if (!budgetInfo.active) return true;
    if (budgetInfo.mixed) {
      return p.type === "location" ? p.priceValue <= budgetInfo.locCap : p.priceValue <= budgetInfo.buyCap;
    }
    return p.priceValue <= budgetInfo.value;
  }

  function computeMatches() {
    const budgetInfo = getBudgetCeiling();
    const hasCriteria =
      state.type !== "all" ||
      state.category !== "all" ||
      state.zone !== "all" ||
      state.rooms !== "all" ||
      Boolean(state.vibe) ||
      state.amenities.length > 0 ||
      budgetInfo.active;

    const evaluated = props.map((p) => {
      let strict = true;
      let points = 0;
      let totalWeight = 0;

      if (state.type !== "all") {
        totalWeight += 30;
        if (p.type === state.type) points += 30;
        else strict = false;
      }
      if (state.category !== "all") {
        totalWeight += 25;
        if (categoryMatches(p, state.category)) points += 25;
        else strict = false;
      }
      if (state.zone !== "all") {
        totalWeight += 25;
        if (p.zone === state.zone) points += 25;
        else strict = false;
      }
      if (state.rooms !== "all") {
        totalWeight += 20;
        if (roomsMatches(p, state.rooms)) points += 20;
        else strict = false;
      }
      if (state.vibe) {
        totalWeight += 25;
        if ((p.vibes || []).includes(state.vibe)) points += 25;
        else strict = false;
      }
      if (state.amenities.length) {
        state.amenities.forEach((am) => {
          totalWeight += 14;
          if ((p.amenities || []).includes(am)) points += 14;
          else strict = false;
        });
      }
      if (budgetInfo.active) {
        totalWeight += 20;
        if (budgetMatches(p, budgetInfo)) points += 20;
        else strict = false;
      }

      const score = totalWeight > 0 ? Math.max(42, Math.round((points / totalWeight) * 100)) : 100;
      return { prop: p, strict, score, showScore: hasCriteria };
    });

    evaluated.sort((a, b) => {
      if (a.strict !== b.strict) return a.strict ? -1 : 1;
      if (b.score !== a.score) return b.score - a.score;
      return (b.prop.featured ? 1 : 0) - (a.prop.featured ? 1 : 0);
    });

    return { evaluated, hasCriteria, budgetInfo };
  }

  function buildCriteriaSummaryText() {
    const parts = [];
    const typeMap = { all: "Louer ou acheter", location: "Location", vente: "Achat", terrain: "Terrain" };
    const catMap = { villa: "Villa / Maison", appart: "Appartement / Studio", terrain: "Terrain" };
    const roomMap = { "1-2": "1 à 2 ch.", "3+": "3+ ch.", "4+": "4+ ch." };
    const vibeMap = {
      expat: "Profil Expatrié",
      ocean: "Appel de l'Océan",
      famille: "Vie de Famille",
      invest: "Investir & Bâtir",
    };

    if (state.type !== "all") parts.push(`Projet : ${typeMap[state.type]}`);
    if (state.category !== "all") parts.push(`Type : ${catMap[state.category]}`);
    if (state.zone !== "all") {
      const z = zones.find((item) => item.id === state.zone);
      if (z) parts.push(`Secteur : ${z.name}`);
    }
    if (state.rooms !== "all") parts.push(`Capacité : ${roomMap[state.rooms]}`);
    if (state.vibe) parts.push(`Style : ${vibeMap[state.vibe]}`);
    if (state.amenities.length) parts.push(`Atouts : ${state.amenities.join(", ")}`);
    const b = getBudgetCeiling();
    if (b.active) parts.push(`Budget : ${b.label}`);

    if (!parts.length) return "Mbolo MLC Services Immobiliers, je souhaite découvrir vos biens disponibles à Port-Gentil.";
    return `Mbolo MLC Services Immobiliers, voici mes critères de recherche à Port-Gentil :\n• ${parts.join("\n• ")}`;
  }

  function updateZoneCard(zoneId, matchingCount) {
    const card = document.querySelector("[data-zone-card]");
    if (!card) return;
    const nameEl = card.querySelector(".mzone__name");
    const subEl = card.querySelector(".mzone__sub");
    const descEl = card.querySelector(".mzone__desc");
    const hintEl = card.querySelector(".mzone__hint");
    const clearBtn = card.querySelector("[data-reset-zone]");

    const z = zones.find((item) => item.id === zoneId);
    if (!z) {
      if (nameEl) nameEl.textContent = "Toute l'île Mandji";
      if (subEl) subEl.textContent = `${zones.length} pôles résidentiels & fonciers à Port-Gentil`;
      if (descEl) descEl.textContent = "Touchez un point sur la carte ou un quartier ci-dessus pour explorer son ambiance, sa fourchette de prix et ses biens disponibles.";
      if (hintEl) hintEl.textContent = "Du Cap Lopez à Ntchengué";
      if (clearBtn) clearBtn.hidden = true;
    } else {
      if (nameEl) nameEl.textContent = z.name;
      if (subEl) subEl.textContent = z.subtitle;
      if (descEl) descEl.textContent = z.ambiance;
      if (hintEl) hintEl.textContent = `${z.budgetHint} · ${matchingCount} bien(s) sur ce secteur`;
      if (clearBtn) clearBtn.hidden = false;
    }
  }

  function syncTokenLabels() {
    const typeLabels = { all: "louer ou acheter", location: "louer", vente: "acheter", terrain: "acquérir un terrain" };
    const catLabels = { all: "de tout type", villa: "villa ou maison", appart: "appartement ou studio", terrain: "terrain constructible" };
    const roomLabels = { all: "n'importe quelle capacité", "1-2": "1 à 2 chambres", "3+": "3 chambres et +", "4+": "4 chambres et +" };
    const z = zones.find((item) => item.id === state.zone);

    const setLbl = (k, txt) => {
      const el = document.querySelector(`[data-token-label="${k}"]`);
      if (el) el.textContent = txt;
    };
    setLbl("type", typeLabels[state.type] || typeLabels.all);
    setLbl("category", catLabels[state.category] || catLabels.all);
    setLbl("zone", z ? z.short : "toute l'île Mandji");
    setLbl("rooms", roomLabels[state.rooms] || roomLabels.all);
  }

  let leafletMap = null;
  let leafletBounds = null;
  const leafletMarkers = {};

  function syncLeafletState(shouldFly = true) {
    if (!leafletMap) return;
    Object.entries(leafletMarkers).forEach(([id, marker]) => {
      const el = marker.getElement();
      if (el) el.classList.toggle("is-active", id === state.zone);
    });
    if (!shouldFly) return;
    if (state.zone !== "all") {
      const z = zones.find((item) => item.id === state.zone);
      if (z && typeof z.lat === "number" && typeof z.lng === "number") {
        leafletMap.flyTo([z.lat, z.lng], 14, { duration: 0.8 });
      }
    } else if (leafletBounds) {
      leafletMap.flyToBounds(leafletBounds, { padding: [30, 30] });
    }
  }

  function ensureMap() {
    const mapEl = document.querySelector("[data-map]");
    if (!mapEl) return;

    if (typeof window.L === "undefined") {
      if (!mapEl.querySelector(".mandji-leaflet__offline")) {
        mapEl.innerHTML =
          '<p class="mandji-leaflet__offline">Carte indisponible hors connexion. Utilisez les quartiers ci-contre.</p>';
      }
      return;
    }

    if (!leafletMap) {
      leafletMap = L.map(mapEl, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">Contributeurs OpenStreetMap</a>',
      }).addTo(leafletMap);

      const latLngs = [];
      zones.forEach((z) => {
        if (typeof z.lat !== "number" || typeof z.lng !== "number") return;
        latLngs.push([z.lat, z.lng]);
        const icon = L.divIcon({
          className: "mpin",
          html: `<span class="mpin__dot"></span><span class="mpin__lbl">${z.short}</span>`,
          iconSize: null,
        });
        const marker = L.marker([z.lat, z.lng], { icon }).addTo(leafletMap);
        const el = marker.getElement();
        if (el) {
          el.dataset.zone = z.id;
          el.title = z.name;
          el.setAttribute("role", "button");
          el.setAttribute("aria-label", `Secteur ${z.name}`);
        }
        marker.on("click", () => {
          state.zone = state.zone === z.id ? "all" : z.id;
          applyFinder(true);
        });
        leafletMarkers[z.id] = marker;
      });

      if (latLngs.length) {
        leafletBounds = L.latLngBounds(latLngs);
        leafletMap.fitBounds(leafletBounds, { padding: [30, 30] });
      }

      const syncZoomClass = () => mapEl.classList.toggle("is-zoomed", leafletMap.getZoom() >= 14);
      leafletMap.on("zoomend", syncZoomClass);
      syncZoomClass();
    }

    setTimeout(() => {
      if (leafletMap) {
        leafletMap.invalidateSize();
        syncLeafletState(false);
      }
    }, 60);
  }

  function applyFinder(animateCards = true) {
    const grid = document.querySelector("[data-grid]");
    const countEl = document.querySelector("[data-result-count]");
    const tagsEl = document.querySelector("[data-active-tags]");
    const resetBtn = document.querySelector("[data-reset-all]");
    const fallbackEl = document.querySelector("[data-fallback]");
    const budgetValEl = document.querySelector("[data-budget-val]");
    const extrasCountEl = document.querySelector("[data-extras-count]");

    syncTokenLabels();

    const { evaluated, hasCriteria, budgetInfo } = computeMatches();
    const strictItems = evaluated.filter((item) => item.strict);
    const showingFallback = hasCriteria && strictItems.length === 0;
    const toDisplay = showingFallback ? evaluated.slice(0, 3) : strictItems;

    if (budgetValEl) budgetValEl.textContent = budgetInfo.label;

    const extrasCount = state.amenities.length + (budgetInfo.active ? 1 : 0);
    if (extrasCountEl) extrasCountEl.textContent = extrasCount ? `(${extrasCount} actif${extrasCount > 1 ? "s" : ""})` : "";

    if (countEl) {
      if (showingFallback) {
        countEl.textContent = `0 correspondance exacte · ${toDisplay.length} suggestions proches`;
      } else {
        countEl.textContent = `${toDisplay.length} adresse${toDisplay.length > 1 ? "s" : ""}`;
      }
    }

    if (fallbackEl) fallbackEl.hidden = !showingFallback;
    if (resetBtn) resetBtn.hidden = !hasCriteria;

    // Active summary tags
    if (tagsEl) {
      const chips = [];
      if (state.type !== "all") chips.push(state.type);
      if (state.category !== "all") chips.push(state.category);
      if (state.zone !== "all") {
        const z = zones.find((item) => item.id === state.zone);
        if (z) chips.push(z.short);
      }
      if (state.rooms !== "all") chips.push(`${state.rooms} ch.`);
      if (state.vibe) chips.push(state.vibe);
      state.amenities.forEach((a) => chips.push(a));
      tagsEl.innerHTML = chips.map((c) => `<span class="atag">${c}</span>`).join("");
    }

    // Sync map markers & pills
    syncLeafletState(true);
    document.querySelectorAll(".zpill").forEach((p) => p.classList.toggle("is-active", p.dataset.zone === state.zone));
    document.querySelectorAll(".vibe-card").forEach((v) => v.classList.toggle("is-active", v.dataset.vibe === state.vibe));
    document.querySelectorAll(".achip").forEach((a) => a.classList.toggle("is-active", state.amenities.includes(a.dataset.amenity)));

    const zoneMatchesCount = state.zone === "all" ? props.length : props.filter((p) => p.zone === state.zone).length;
    updateZoneCard(state.zone, zoneMatchesCount);

    // Update WhatsApp criterion links
    const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(buildCriteriaSummaryText())}`;
    document.querySelectorAll("[data-criteria-wa], [data-criteria-wa-fallback]").forEach((a) => {
      a.href = waUrl;
    });

    if (grid) {
      grid.innerHTML = toDisplay.map((item) => buildPropertyCard(item.prop, item)).join("");
      if (animateCards && hasGSAP && !prefersReduced) {
        gsap.fromTo(
          grid.querySelectorAll(".pcard"),
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.42, stagger: 0.04, ease: "power2.out" }
        );
      }
    }
    if (hasST) ScrollTrigger.refresh();
  }

  function initFinder() {
    const finder = document.querySelector("[data-finder]");
    if (!finder) return;

    // 1. Render zone pills (Leaflet map is initialized lazily on setMode("map"))
    const pillsWrap = finder.querySelector("[data-map-pills]");

    if (pillsWrap) {
      pillsWrap.innerHTML =
        `<button type="button" class="zpill is-active" data-zone="all">Toute l'île</button>` +
        zones.map((z) => `<button type="button" class="zpill" data-zone="${z.id}">${z.short}</button>`).join("");

      pillsWrap.querySelectorAll(".zpill").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.zone = btn.dataset.zone;
          applyFinder(true);
        });
      });
    }

    // 2. Mode tabs
    const modeBtns = finder.querySelectorAll("[data-mode]");
    const panels = finder.querySelectorAll("[data-panel]");

    const setMode = (modeName) => {
      state.mode = modeName;
      modeBtns.forEach((b) => {
        const active = b.dataset.mode === modeName;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((p) => {
        const active = p.dataset.panel === modeName;
        p.hidden = !active;
        p.classList.toggle("is-active", active);
      });
      if (modeName === "map") {
        ensureMap();
      }
      if (hasST) setTimeout(() => ScrollTrigger.refresh(), 80);
    };

    modeBtns.forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.mode)));

    // 3. Phrase tokens & options tray
    const tray = finder.querySelector("[data-token-tray]");
    const tokenOptions = {
      type: [
        { val: "all", label: "Louer ou acheter" },
        { val: "location", label: "Louer" },
        { val: "vente", label: "Acheter" },
        { val: "terrain", label: "Acquérir un terrain" },
      ],
      category: [
        { val: "all", label: "De tout type" },
        { val: "villa", label: "Villa ou maison" },
        { val: "appart", label: "Appartement, duplex ou studio" },
        { val: "terrain", label: "Terrain constructible" },
      ],
      zone: [
        { val: "all", label: "Toute l'île Mandji" },
        ...zones.map((z) => ({ val: z.id, label: z.name })),
      ],
      rooms: [
        { val: "all", label: "N'importe quelle capacité" },
        { val: "1-2", label: "1 à 2 chambres" },
        { val: "3+", label: "3 chambres et +" },
        { val: "4+", label: "4 chambres et +" },
      ],
    };

    const closeTray = () => {
      state.openToken = null;
      if (tray) tray.hidden = true;
      finder.querySelectorAll("[data-token]").forEach((t) => t.setAttribute("aria-expanded", "false"));
    };

    finder.querySelectorAll("[data-token]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.token;
        if (state.openToken === key) {
          closeTray();
          return;
        }
        state.openToken = key;
        finder.querySelectorAll("[data-token]").forEach((t) => t.setAttribute("aria-expanded", t === btn ? "true" : "false"));
        if (tray && tokenOptions[key]) {
          tray.innerHTML = tokenOptions[key]
            .map(
              (opt) =>
                `<button type="button" class="pchoice ${state[key] === opt.val ? "is-active" : ""}" data-choice="${opt.val}">${opt.label}</button>`
            )
            .join("");
          tray.hidden = false;
          tray.querySelectorAll(".pchoice").forEach((choiceBtn) => {
            choiceBtn.addEventListener("click", () => {
              state[key] = choiceBtn.dataset.choice;
              if (key === "type" && state.type === "terrain") {
                state.category = "terrain";
              }
              closeTray();
              applyFinder(true);
            });
          });
        }
      });
    });

    // 4. Vibe cards
    finder.querySelectorAll(".vibe-card").forEach((card) => {
      card.addEventListener("click", () => {
        const v = card.dataset.vibe;
        state.vibe = state.vibe === v ? null : v;
        applyFinder(true);
      });
    });

    // 5. Amenities & Budget slider & Extras toggle
    const extrasToggle = finder.querySelector("[data-toggle-extras]");
    const extrasPanel = finder.querySelector("[data-extras]");
    if (extrasToggle && extrasPanel) {
      extrasToggle.addEventListener("click", () => {
        const open = extrasPanel.classList.toggle("is-open");
        extrasToggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (hasST) setTimeout(() => ScrollTrigger.refresh(), 120);
      });
    }

    finder.querySelectorAll(".achip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const am = chip.dataset.amenity;
        const idx = state.amenities.indexOf(am);
        if (idx >= 0) state.amenities.splice(idx, 1);
        else state.amenities.push(am);
        applyFinder(true);
      });
    });

    const slider = finder.querySelector("[data-budget-slider]");
    if (slider) {
      slider.addEventListener("input", () => {
        state.budgetPct = Number(slider.value);
        applyFinder(false);
      });
    }

    // 6. Reset handlers
    const resetZoneBtn = finder.querySelector("[data-reset-zone]");
    if (resetZoneBtn) {
      resetZoneBtn.addEventListener("click", () => {
        state.zone = "all";
        applyFinder(true);
      });
    }

    const resetAllBtn = finder.querySelector("[data-reset-all]");
    if (resetAllBtn) {
      resetAllBtn.addEventListener("click", () => {
        state.type = "all";
        state.category = "all";
        state.zone = "all";
        state.rooms = "all";
        state.vibe = null;
        state.amenities = [];
        state.budgetPct = 100;
        if (slider) slider.value = "100";
        closeTray();
        applyFinder(true);
      });
    }

    // Expose helper for district marquee jumps
    window.__mlcSelectZone = (zoneId) => {
      state.zone = zoneId || "all";
      setMode("map");
      applyFinder(true);
    };

    applyFinder(false);
  }

  /* --------------------------------------------------------------------------
     6. RACCORDEMENT DU BANDEAU QUARTIERS (.districts) -> BOUSSOLE MANDJI
     -------------------------------------------------------------------------- */
  function initDistrictJumps() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-zone]");
      if (!btn) return;
      const zId = btn.dataset.jumpZone;
      if (typeof window.__mlcSelectZone === "function") {
        window.__mlcSelectZone(zId);
      }
      const target = document.getElementById("annonces");
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: -20 });
        else target.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  /* --------------------------------------------------------------------------
     7. CARNET DE VISITE & COMPARATEUR (.shortlist)
     -------------------------------------------------------------------------- */
  function saveShortlist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shortlist));
    } catch (_) {}
  }

  let lockNavUntil = 0;

  function toggleFavorite(id) {
    const idx = shortlist.indexOf(id);
    if (idx >= 0) {
      shortlist.splice(idx, 1);
    } else {
      shortlist.push(id);
      lockNavUntil = Date.now() + 1200;
      const nav = document.querySelector("[data-nav]");
      if (nav) nav.classList.remove("is-hidden");
    }
    saveShortlist();
    syncShortlistUI();
  }

  function syncShortlistUI() {
    const count = shortlist.length;
    document.querySelectorAll("[data-fav-count]").forEach((el) => {
      el.textContent = String(count);
    });

    const navFav = document.querySelector(".nav__fav");
    if (navFav) navFav.classList.toggle("has-items", count > 0);

    const dockFav = document.querySelector(".dock__btn--fav");
    if (dockFav) dockFav.classList.toggle("has-items", count > 0);

    const conciergeBtn = document.querySelector(".concierge-card__shortlist-btn");
    if (conciergeBtn) conciergeBtn.hidden = count === 0;

    document.querySelectorAll("[data-fav]").forEach((btn) => {
      const saved = shortlist.includes(btn.dataset.fav);
      btn.classList.toggle("is-saved", saved);
      btn.setAttribute("aria-label", saved ? "Retirer de ma sélection" : "Ajouter au carnet de visite");
    });

    const modalFavBtn = document.querySelector("[data-modal-fav]");
    if (modalFavBtn && modalFavBtn.dataset.currentId) {
      modalFavBtn.classList.toggle("is-saved", shortlist.includes(modalFavBtn.dataset.currentId));
    }

    renderShortlistDrawer();
  }

  function renderShortlistDrawer() {
    const body = document.querySelector("[data-shortlist-body]");
    const foot = document.querySelector("[data-shortlist-foot]");
    const waBtn = document.querySelector("[data-shortlist-wa]");
    if (!body) return;

    const items = shortlist.map((id) => props.find((p) => p.id === id)).filter(Boolean);
    if (!items.length) {
      body.innerHTML = `
        <div class="shortlist__empty">
          <strong>Votre carnet est vide</strong>
          <p>Touchez le cœur sur les annonces qui retiennent votre attention pour les comparer et planifier une tournée de visites sur WhatsApp.</p>
        </div>
      `;
      if (foot) foot.hidden = true;
      return;
    }

    const cardsHtml = items
      .map(
        (p) => `
      <div class="scard">
        <img src="assets/img/m/${p.cover}?v=${ASSET_V}" alt="${p.title}" />
        <div class="scard__info">
          <span class="scard__loc">${p.quartier}</span>
          <strong class="scard__title">${p.title}</strong>
          <span class="scard__meta">${p.surface} m² · ${p.rooms ? p.rooms + " ch." : "Terrain"}</span>
          <span class="scard__price">${p.price} ${p.unit}</span>
        </div>
        <div class="scard__actions">
          <button type="button" class="scard__btn" data-open="${p.id}" aria-label="Voir ${p.title}">↗</button>
          <button type="button" class="scard__btn" data-remove-fav="${p.id}" aria-label="Retirer ${p.title}">✕</button>
        </div>
      </div>
    `
      )
      .join("");

    const compareHtml =
      items.length >= 2
        ? `
      <div class="shortlist__compare">
        <h4>Comparatif rapide (${items.length} biens)</h4>
        <table class="shortlist__table">
          <thead><tr><th>Bien</th><th>Secteur</th><th>Surface</th><th>Prix</th></tr></thead>
          <tbody>
            ${items
              .map(
                (p) =>
                  `<tr><td><strong>${p.title}</strong></td><td>${p.quartier.split("·")[0].trim()}</td><td>${p.surface} m²</td><td>${p.price}</td></tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
        : "";

    body.innerHTML = cardsHtml + compareHtml;
    if (foot) foot.hidden = false;

    if (waBtn) {
      const msgLines = [
        "Mbolo MLC Services Immobiliers, je souhaite organiser une visite pour ma sélection :",
        ...items.map((p, i) => `${i + 1}. ${p.title} (${p.quartier}, ${p.price} ${p.unit})`),
      ].join("\n");
      waBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msgLines)}`;
    }
  }

  function openShortlist() {
    const drawer = document.querySelector(".shortlist");
    if (!drawer) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
  }

  function closeShortlist() {
    const drawer = document.querySelector(".shortlist");
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  }

  function initShortlist() {
    document.addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav]");
      if (favBtn) {
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.fav);
        return;
      }
      const remBtn = e.target.closest("[data-remove-fav]");
      if (remBtn) {
        e.stopPropagation();
        toggleFavorite(remBtn.dataset.removeFav);
        return;
      }
      if (e.target.closest("[data-open-shortlist]")) {
        openShortlist();
        return;
      }
      if (e.target.closest("[data-close-shortlist]")) {
        closeShortlist();
        return;
      }
      if (e.target.closest("[data-clear-shortlist]")) {
        shortlist = [];
        saveShortlist();
        syncShortlistUI();
      }
    });

    const modalFavBtn = document.querySelector("[data-modal-fav]");
    if (modalFavBtn) {
      modalFavBtn.addEventListener("click", () => {
        if (modalFavBtn.dataset.currentId) {
          toggleFavorite(modalFavBtn.dataset.currentId);
        }
      });
    }

    syncShortlistUI();
  }

  /* --------------------------------------------------------------------------
     8. MODALE BIEN (.modal) : Galerie swipe, compteur & swipe-down mobile
     -------------------------------------------------------------------------- */
  function openModal(id) {
    const prop = props.find((p) => p.id === id);
    const modal = document.querySelector(".modal");
    if (!prop || !modal) return;

    closeShortlist();

    const slidesEl = modal.querySelector("[data-slides]");
    const thumbsEl = modal.querySelector("[data-thumbs]");
    const counterEl = modal.querySelector("[data-slide-counter]");
    const locEl = modal.querySelector(".modal__loc");
    const titleEl = modal.querySelector(".modal__title");
    const priceEl = modal.querySelector(".modal__price");
    const highlightEl = modal.querySelector("[data-modal-highlight]");
    const specsEl = modal.querySelector(".modal__specs");
    const descEl = modal.querySelector(".modal__desc");
    const tagsEl = modal.querySelector(".modal__tags");
    const waEl = modal.querySelector("[data-wa]");
    const favBtn = modal.querySelector("[data-modal-fav]");

    const imgs = prop.gallery && prop.gallery.length ? prop.gallery : [prop.cover];

    if (counterEl) counterEl.textContent = `1 / ${imgs.length}`;

    if (slidesEl) {
      slidesEl.innerHTML = imgs
        .map(
          (src, idx) =>
            `<div class="modal__slide"><img src="assets/img/${src}?v=${ASSET_V}" alt="${prop.title}, photo ${idx + 1}" /></div>`
        )
        .join("");
      slidesEl.scrollLeft = 0;

      slidesEl.onscroll = () => {
        if (!slidesEl.clientWidth) return;
        const idx = Math.round(slidesEl.scrollLeft / slidesEl.clientWidth);
        if (counterEl) counterEl.textContent = `${idx + 1} / ${imgs.length}`;
        if (thumbsEl) {
          thumbsEl.querySelectorAll(".modal__thumb").forEach((b, k) => b.classList.toggle("is-active", k === idx));
        }
      };
    }

    if (thumbsEl) {
      thumbsEl.innerHTML = imgs
        .map(
          (src, idx) =>
            `<button type="button" class="modal__thumb ${idx === 0 ? "is-active" : ""}" data-slide="${idx}" aria-label="Photo ${idx + 1}"><img src="assets/img/m/${src}?v=${ASSET_V}" alt="" /></button>`
        )
        .join("");

      thumbsEl.querySelectorAll(".modal__thumb").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.slide) || 0;
          const slide = slidesEl.children[i];
          if (slide) slidesEl.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
        });
      });
    }

    if (locEl) locEl.textContent = `${prop.category} · ${prop.quartier}`;
    if (titleEl) titleEl.textContent = prop.title;
    if (priceEl) priceEl.textContent = `${prop.price} ${prop.unit}`;
    if (highlightEl) highlightEl.textContent = prop.highlight || "";
    if (specsEl) {
      specsEl.innerHTML = Object.entries(prop.specs || {})
        .map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`)
        .join("");
    }
    if (descEl) descEl.textContent = prop.description;
    if (tagsEl) {
      tagsEl.innerHTML = (prop.tags || []).map((t) => `<li>${t}</li>`).join("");
    }
    if (favBtn) {
      favBtn.dataset.currentId = prop.id;
      favBtn.classList.toggle("is-saved", shortlist.includes(prop.id));
    }
    if (waEl) {
      const msg = encodeURIComponent(
        `Mbolo MLC Services Immobiliers, je souhaite visiter le bien « ${prop.title} » (${prop.quartier}, ${prop.price} ${prop.unit}).`
      );
      waEl.href = `https://wa.me/${WA_NUMBER}?text=${msg}`;
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
  }

  function closeModal() {
    const modal = document.querySelector(".modal");
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  }

  function initModalDelegation() {
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-fav]")) return;
      const trigger = e.target.closest("[data-open]");
      if (trigger) {
        openModal(trigger.dataset.open);
        return;
      }
      if (e.target.closest("[data-close]")) {
        closeModal();
      }
    });

    // Swipe down on mobile modal sheet top handle/gallery
    const sheet = document.querySelector(".modal__sheet");
    if (sheet) {
      let startY = 0;
      sheet.addEventListener(
        "touchstart",
        (e) => {
          startY = e.touches[0].clientY;
        },
        { passive: true }
      );
      sheet.addEventListener(
        "touchend",
        (e) => {
          const dy = e.changedTouches[0].clientY - startY;
          const body = sheet.querySelector(".modal__body");
          if (dy > 95 && (!body || body.scrollTop <= 2)) {
            closeModal();
          }
        },
        { passive: true }
      );
    }
  }

  /* --------------------------------------------------------------------------
     9. SMOOTH SCROLL LENIS (Desktop uniquement) & ANCRES
     -------------------------------------------------------------------------- */
  let lenis = null;

  function initLenis() {
    if (isFinePointer() && typeof window.Lenis !== "undefined" && !prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      if (hasST) {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    }

    document.querySelectorAll("[data-scroll]").forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || !href.startsWith("#")) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        closeMenu();
        if (lenis) {
          lenis.scrollTo(target, { offset: -20 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     10. PRÉCHARGEUR (.loader) — Logo complet au trait bronze, transition lente
     -------------------------------------------------------------------------- */
  function initLoaderAndHero() {
    const loader = document.querySelector(".loader");
    const numEl = document.querySelector(".loader__num");
    const markEl = document.querySelector(".loader__mark");
    const doorL = document.querySelector(".loader__door--l");
    const doorR = document.querySelector(".loader__door--r");
    const inner = document.querySelector(".loader__inner");
    const place = document.querySelector(".loader__place");
    const count = document.querySelector(".loader__count");

    const finishLoading = () => {
      document.body.classList.remove("is-loading");
      if (loader) loader.classList.add("is-done");
      if (hasST) ScrollTrigger.refresh();
    };

    const safetyTimer = setTimeout(finishLoading, 6800);

    if (!loader || !hasGSAP || prefersReduced) {
      clearTimeout(safetyTimer);
      finishLoading();
      return;
    }

    const shapes = loader.querySelectorAll(".lm");
    shapes.forEach((p) => {
      try {
        const len = Math.ceil((p.getTotalLength ? p.getTotalLength() : 2200) + 4);
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
      } catch (_) {}
    });

    const counter = { val: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        clearTimeout(safetyTimer);
        finishLoading();
      },
    });

    tl.fromTo(
      markEl,
      { scale: 0.94, opacity: 0.85 },
      { scale: 1, opacity: 1, duration: 2.8, ease: "sine.out" },
      0
    )
      .to(
        shapes,
        {
          strokeDashoffset: 0,
          duration: 2.35,
          stagger: 0.11,
          ease: "sine.inOut",
        },
        0
      )
      .to(
        counter,
        {
          val: 100,
          duration: 2.85,
          ease: "power2.inOut",
          onUpdate: () => {
            if (numEl) numEl.textContent = String(Math.round(counter.val));
          },
        },
        0
      )
      .add(() => {
        if (markEl) markEl.classList.add("is-sub-visible");
      }, 1.85)
      .to(
        [inner, place, count],
        {
          opacity: 0,
          scale: 0.97,
          y: -10,
          duration: 0.9,
          stagger: 0.06,
          ease: "sine.inOut",
        },
        3.15
      )
      .to(
        doorL,
        {
          xPercent: -102,
          duration: 1.65,
          ease: "expo.inOut",
        },
        3.45
      )
      .to(
        doorR,
        {
          xPercent: 102,
          duration: 1.65,
          ease: "expo.inOut",
        },
        3.45
      )
      .fromTo(
        ".hero__img",
        { scale: 1.24, filter: "brightness(0.75) saturate(1.04) contrast(1.04)" },
        { scale: 1, filter: "brightness(1) saturate(1.04) contrast(1.04)", duration: 2.4, ease: "expo.out" },
        3.45
      )
      .fromTo(
        ".hero .hl__in",
        { yPercent: 112 },
        { yPercent: 0, duration: 1.45, stagger: 0.16, ease: "expo.out" },
        3.95
      )
      .fromTo(
        [".hero__foot", ".hero__meta"],
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 1.25, stagger: 0.12, ease: "power3.out" },
        4.15
      );
  }

  /* --------------------------------------------------------------------------
     11. NAVIGATION CAPSULE (.nav), PASTILLE GLISSANTE & DOCK MOBILE (.dock)
     -------------------------------------------------------------------------- */
  function initNavAndDock() {
    const nav = document.querySelector("[data-nav]");
    const pill = document.querySelector(".nav__pill");
    const spyLinks = Array.from(document.querySelectorAll("[data-spy]"));
    const lightSections = Array.from(document.querySelectorAll('[data-theme="light"]'));
    const dock = document.querySelector(".dock");
    const hero = document.querySelector(".hero");
    const contact = document.querySelector("#contact");

    let lastY = window.scrollY;
    let activeLink = null;

    function movePillTo(link) {
      if (!pill || !link || !isDesktop()) return;
      const parentRect = link.parentElement.getBoundingClientRect();
      const rect = link.getBoundingClientRect();
      pill.style.opacity = "1";
      if (hasGSAP) {
        gsap.to(pill, {
          x: rect.left - parentRect.left,
          width: rect.width,
          duration: 0.4,
          ease: "power3.out",
        });
      } else {
        pill.style.transform = `translateX(${rect.left - parentRect.left}px)`;
        pill.style.width = `${rect.width}px`;
      }
    }

    spyLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => movePillTo(link));
      link.addEventListener("mouseleave", () => {
        if (activeLink) movePillTo(activeLink);
        else if (pill) pill.style.opacity = "0";
      });
    });

    function onScroll() {
      const y = window.scrollY;
      const dy = y - lastY;

      if (nav) {
        nav.classList.toggle("is-compact", y > 48);
        if (Date.now() < lockNavUntil) {
          nav.classList.remove("is-hidden");
        } else if (y > 160 && dy > 9 && !document.body.classList.contains("menu-open")) {
          nav.classList.add("is-hidden");
        } else if (dy < -5 || y <= 160) {
          nav.classList.remove("is-hidden");
        }

        const probeY = 48;
        const onLight = lightSections.some((sec) => {
          const r = sec.getBoundingClientRect();
          return r.top <= probeY && r.bottom >= probeY;
        });
        nav.classList.toggle("is-light", onLight);
      }

      if (isDesktop() && spyLinks.length) {
        let found = null;
        const mid = window.innerHeight * 0.35;
        spyLinks.forEach((link) => {
          const id = link.dataset.spy;
          const sec = document.getElementById(id);
          if (!sec) return;
          const r = sec.getBoundingClientRect();
          if (r.top <= mid && r.bottom >= mid) found = link;
        });
        if (found !== activeLink) {
          spyLinks.forEach((l) => l.classList.toggle("is-active", l === found));
          activeLink = found;
          if (activeLink) movePillTo(activeLink);
          else if (pill) pill.style.opacity = "0";
        }
      }

      if (dock && !isDesktop()) {
        const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
        const contactTop = contact ? contact.getBoundingClientRect().top : Infinity;
        const showDock =
          heroBottom < window.innerHeight * 0.45 && contactTop > window.innerHeight * 0.72;
        dock.classList.toggle("is-visible", showDock);
      }

      lastY = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* --------------------------------------------------------------------------
     12. MENU PLEIN ÉCRAN (.menu)
     -------------------------------------------------------------------------- */
  let menuOpen = false;

  function openMenu() {
    const menu = document.getElementById("menu");
    const btn = document.querySelector(".nav__menu");
    if (!menu || menuOpen) return;
    menuOpen = true;
    document.body.classList.add("menu-open");
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    if (btn) btn.setAttribute("aria-expanded", "true");
    if (lenis) lenis.stop();

    if (hasGSAP) {
      gsap.fromTo(
        ".menu__bg",
        { clipPath: "inset(100% 0 0 0 round 50vw 50vw 0 0)" },
        { clipPath: "inset(0% 0 0 0 round 0vw 0vw 0 0)", duration: 0.65, ease: "power3.inOut" }
      );
      gsap.fromTo(
        ".menu__links li a",
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.05, delay: 0.2, ease: "power3.out" }
      );
    }
  }

  function closeMenu() {
    const menu = document.getElementById("menu");
    const btn = document.querySelector(".nav__menu");
    if (!menu || !menuOpen) return;
    menuOpen = false;
    document.body.classList.remove("menu-open");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (lenis) lenis.start();

    if (hasGSAP) {
      gsap.to(".menu__bg", {
        clipPath: "inset(100% 0 0 0 round 50vw 50vw 0 0)",
        duration: 0.5,
        ease: "power3.inOut",
        onComplete: () => {
          menu.classList.remove("is-open");
          menu.setAttribute("aria-hidden", "true");
        },
      });
    } else {
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
    }
  }

  function initMenu() {
    const btn = document.querySelector(".nav__menu");
    const visualImg = document.querySelector(".menu__visual img");
    if (btn) {
      btn.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
    }
    document.querySelectorAll(".menu__links a[data-img]").forEach((a) => {
      a.addEventListener("mouseenter", () => {
        if (visualImg && a.dataset.img) {
          visualImg.src = `assets/img/m/${a.dataset.img}?v=${ASSET_V}`;
        }
      });
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMenu();
        closeModal();
        closeShortlist();
      }
    });
  }

  /* --------------------------------------------------------------------------
     13. ANIMATIONS AU SCROLL : Hero Arche, Manifeste, Kota, Compteurs, Créneaux
     -------------------------------------------------------------------------- */
  function splitWordsForReveal() {
    document.querySelectorAll('[data-reveal="words"]').forEach((el) => {
      if (el.dataset.splitDone) return;
      el.dataset.splitDone = "1";
      const walk = (node) => {
        if (node.nodeType === 3) {
          const parts = node.nodeValue.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (/^\s+$/.test(part) || !part) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const mask = document.createElement("span");
              mask.className = "w-mask";
              const inner = document.createElement("span");
              inner.className = "w-in";
              inner.textContent = part;
              mask.appendChild(inner);
              frag.appendChild(mask);
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1 && node.tagName !== "BR") {
          Array.from(node.childNodes).forEach(walk);
        }
      };
      Array.from(el.childNodes).forEach(walk);
    });
  }

  function initScrollAnimations() {
    splitWordsForReveal();

    const manifestoEl = document.querySelector("[data-manifesto]");
    if (manifestoEl && !manifestoEl.dataset.splitDone) {
      manifestoEl.dataset.splitDone = "1";
      const walkM = (node) => {
        if (node.nodeType === 3) {
          const parts = node.nodeValue.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (/^\s+$/.test(p) || !p) {
              frag.appendChild(document.createTextNode(p));
            } else {
              const s = document.createElement("span");
              s.className = "m-word";
              s.textContent = p;
              frag.appendChild(s);
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          Array.from(node.childNodes).forEach(walkM);
        }
      };
      Array.from(manifestoEl.childNodes).forEach(walkM);
    }

    if (!hasST || prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      gsap.set(".hero__reveal", { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)" });
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      heroTl
        .to(
          ".hero__reveal",
          {
            clipPath: "inset(7% 23% 10% 23% round 999px 999px 28px 28px)",
            ease: "none",
          },
          0
        )
        .to(".hero__zoom", { scale: 1.12, ease: "none" }, 0)
        .to(".hero__w1", { xPercent: -24, ease: "none" }, 0)
        .to(".hero__w2", { xPercent: 24, ease: "none" }, 0)
        .to(".hero__sides span", { opacity: 0.9, duration: 0.4, ease: "none" }, 0.15);
    });

    mm.add("(max-width: 1023px)", () => {
      gsap.to(".hero__zoom", {
        scale: 1.12,
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    document.querySelectorAll('[data-reveal="words"]').forEach((el) => {
      const words = el.querySelectorAll(".w-in");
      if (!words.length) return;
      gsap.fromTo(
        words,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.85,
          stagger: 0.025,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    document.querySelectorAll('[data-reveal="fade"]').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    const mWords = document.querySelectorAll(".manifesto__text .m-word");
    if (mWords.length) {
      gsap.fromTo(
        mWords,
        { opacity: 0.22 },
        {
          opacity: 1,
          stagger: 0.03,
          ease: "none",
          scrollTrigger: {
            trigger: ".manifesto__text",
            start: "top 82%",
            end: "bottom 52%",
            scrub: 0.4,
          },
        }
      );
    }

    document.querySelectorAll(".kota path, .kota ellipse, .kota circle").forEach((s) => {
      try {
        const len = s.getTotalLength ? s.getTotalLength() : 400;
        gsap.set(s, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(s, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".manifesto",
            start: "top 80%",
            end: "center 45%",
            scrub: 0.5,
          },
        });
      } catch (_) {}
    });

    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || "";
      const stateCounter = { v: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        onEnter: () => {
          gsap.to(stateCounter, {
            v: target,
            duration: 1.2,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = String(Math.round(stateCounter.v)) + suffix;
            },
            onComplete: () => {
              el.textContent = String(target) + suffix;
            },
          });
        },
      });
    });

    document.querySelectorAll(".crenel__blocks").forEach((wrap) => {
      const blocks = wrap.querySelectorAll(".cb");
      gsap.fromTo(
        blocks,
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.65,
          stagger: { each: 0.025, from: "center" },
          ease: "back.out(1.4)",
          scrollTrigger: {
            trigger: wrap,
            start: "top 92%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  }

  /* --------------------------------------------------------------------------
     14. COLLECTION : Pin Horizontal (Desktop) & Scroll-Snap (Mobile)
     -------------------------------------------------------------------------- */
  function initCollection() {
    const track = document.querySelector("[data-ctrack]");
    const dots = Array.from(document.querySelectorAll("[data-cdots] .cdot"));
    const progBar = document.querySelector(".collection__progress span");
    if (!track) return;

    track.addEventListener(
      "scroll",
      () => {
        if (isDesktop()) return;
        const max = track.scrollWidth - track.clientWidth;
        if (max <= 0) return;
        const ratio = track.scrollLeft / max;
        const idx = Math.round(ratio * (dots.length - 1));
        dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));

        const mid = track.scrollLeft + track.clientWidth / 2;
        Array.from(track.children).forEach((card) => {
          const cMid = card.offsetLeft + card.clientWidth / 2;
          const dist = Math.min(1, Math.abs(mid - cMid) / track.clientWidth);
          card.style.transform = `scale(${1 - dist * 0.06})`;
        });
      },
      { passive: true }
    );

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = Number(dot.dataset.dot) || 0;
        const card = track.children[i];
        if (card) {
          track.scrollTo({ left: card.offsetLeft - 20, behavior: "smooth" });
        }
      });
    });

    if (!hasST || prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 96);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: ".collection__pin",
          pin: true,
          start: "top top",
          end: () => `+=${getScrollAmount()}`,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progBar) {
              progBar.style.transform = `scaleX(${Math.max(0.12, self.progress)})`;
            }
          },
        },
      });

      return () => {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform" });
      };
    });
  }

  /* --------------------------------------------------------------------------
     15. SERVICES : Accordéon + Image Flottante en Arche (Desktop)
     -------------------------------------------------------------------------- */
  function initServices() {
    const items = Array.from(document.querySelectorAll(".srv__item"));
    const floatWrap = document.querySelector(".float-img");
    const floatIn = document.querySelector(".float-img__in");

    if (items[0]) {
      items[0].classList.add("is-open");
      const firstBtn = items[0].querySelector(".srv__head");
      if (firstBtn) firstBtn.setAttribute("aria-expanded", "true");
    }

    items.forEach((item) => {
      const btn = item.querySelector(".srv__head");
      if (!btn) return;
      btn.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        items.forEach((other) => {
          other.classList.remove("is-open");
          const b = other.querySelector(".srv__head");
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
        if (hasST) setTimeout(() => ScrollTrigger.refresh(), 450);
      });

      item.addEventListener("mouseenter", () => {
        if (!isFinePointer() || !floatWrap || !floatIn) return;
        const img = item.dataset.img;
        if (img) floatIn.style.backgroundImage = `url("assets/img/m/${img}?v=${ASSET_V}")`;
        floatWrap.classList.add("is-active");
      });

      item.addEventListener("mouseleave", () => {
        if (floatWrap) floatWrap.classList.remove("is-active");
      });
    });

    if (isFinePointer() && floatWrap && hasGSAP) {
      const xTo = gsap.quickTo(floatWrap, "left", { duration: 0.45, ease: "power3" });
      const yTo = gsap.quickTo(floatWrap, "top", { duration: 0.45, ease: "power3" });
      window.addEventListener(
        "mousemove",
        (e) => {
          xTo(e.clientX + 28);
          yTo(e.clientY);
        },
        { passive: true }
      );
    }
  }

  /* --------------------------------------------------------------------------
     16. CHAPITRES PORT-GENTIL : Split Sticky Desktop & Stacking Mobile
     -------------------------------------------------------------------------- */
  function initChapters() {
    if (!hasST || prefersReduced) return;

    const section = document.querySelector("[data-chapters]");
    if (!section) return;

    const stage = section.querySelector(".chapters__stage");
    const chs = Array.from(section.querySelectorAll(".ch"));
    const railItems = Array.from(section.querySelectorAll(".chapters__rail li"));
    const idxEl = section.querySelector("[data-ch-index]");
    const intro = section.querySelector(".chapters__intro");
    const n = chs.length;
    if (!stage || n < 2) return;

    section.classList.add("is-immersive");

    const startClip = "inset(100% 18% 0% 18% round 999px 999px 0px 0px)";
    const endClip = "inset(0% 0% 0% 0% round 0px 0px 0px 0px)";

    chs.forEach((ch, k) => {
      const img = ch.querySelector(".ch__img");
      if (k === 0) {
        if (img) gsap.set(img, { scale: 1.04 });
      } else {
        gsap.set(ch, { clipPath: startClip });
      }
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        pin: true,
        start: "top top",
        end: () => "+=" + window.innerHeight * (n - 1) * 1.1,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const active = Math.min(n - 1, Math.round(self.progress * (n - 1)));
          railItems.forEach((li, k) => li.classList.toggle("is-active", k === active));
          if (idxEl) idxEl.textContent = String(active + 1).padStart(2, "0");
        },
      },
    });

    if (intro) {
      tl.to(intro, { opacity: 0, y: -30, duration: 0.4, ease: "none" }, 0);
    }

    for (let i = 1; i < n; i++) {
      const pos = i - 1;
      const curCh = chs[i];
      const curImg = curCh.querySelector(".ch__img");
      const curBody = curCh.querySelector(".ch__body");
      const prevImg = chs[i - 1].querySelector(".ch__img");
      const prevBody = chs[i - 1].querySelector(".ch__body");

      tl.fromTo(curCh, { clipPath: startClip }, { clipPath: endClip, duration: 1, ease: "none" }, pos);
      if (curImg) {
        tl.fromTo(curImg, { scale: 1.3 }, { scale: 1.04, duration: 1, ease: "none" }, pos);
      }
      if (prevImg) {
        tl.to(prevImg, { scale: 1.15, filter: "brightness(0.45)", duration: 1, ease: "none" }, pos);
      }
      if (prevBody) {
        tl.to(prevBody, { yPercent: -30, opacity: 0, duration: 0.45, ease: "none" }, pos);
      }
      if (curBody) {
        tl.fromTo(curBody, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "none" }, pos + 0.5);
      }
    }

    const st = tl.scrollTrigger;
    railItems.forEach((li, i) => {
      const jump = () => {
        if (!st) return;
        const targetY = st.start + (i / (n - 1)) * (st.end - st.start);
        if (lenis) lenis.scrollTo(targetY);
        else window.scrollTo({ top: targetY, behavior: "smooth" });
      };
      li.addEventListener("click", jump);
      li.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          jump();
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     17. BANDEAUX QUARTIERS (.marquee) & FILM (.film)
     -------------------------------------------------------------------------- */
  function initMarqueesAndFilm() {
    document.querySelectorAll(".marquee").forEach((m) => {
      const inner = m.querySelector(".marquee__in");
      if (!inner) return;
      inner.innerHTML = inner.innerHTML + inner.innerHTML;
      const dir = Number(m.dataset.dir) || 1;
      if (hasGSAP && !prefersReduced) {
        gsap.fromTo(
          inner,
          { xPercent: dir > 0 ? 0 : -50 },
          {
            xPercent: dir > 0 ? -50 : 0,
            duration: 28,
            repeat: -1,
            ease: "none",
          }
        );
      }
    });

    if (hasST && !prefersReduced) {
      const frame = document.querySelector(".film__frame");
      if (frame) {
        gsap.fromTo(
          frame,
          { scale: 0.92 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".film",
              start: "top 85%",
              end: "center center",
              scrub: 0.5,
            },
          }
        );
      }
    }
  }

  /* --------------------------------------------------------------------------
     18. TÉMOIGNAGES (.quotes) — Slider + Swipe Tactile
     -------------------------------------------------------------------------- */
  function initQuotes() {
    const quotes = Array.from(document.querySelectorAll(".quote"));
    const idxEl = document.querySelector("[data-q-index]");
    const stage = document.querySelector("[data-quotes]");
    if (!quotes.length) return;

    let cur = 0;
    const go = (next) => {
      cur = (next + quotes.length) % quotes.length;
      quotes.forEach((q, i) => q.classList.toggle("is-active", i === cur));
      if (idxEl) idxEl.textContent = String(cur + 1).padStart(2, "0");
    };

    document.querySelectorAll("[data-q]").forEach((btn) => {
      btn.addEventListener("click", () => go(cur + Number(btn.dataset.q)));
    });

    if (stage) {
      let startX = 0;
      stage.addEventListener(
        "touchstart",
        (e) => {
          startX = e.touches[0].clientX;
        },
        { passive: true }
      );
      stage.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - startX;
          if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
        },
        { passive: true }
      );
    }

    setInterval(() => go(cur + 1), 7500);
  }

  /* --------------------------------------------------------------------------
     19. CURSEUR SUR-MESURE & BOUTONS MAGNÉTIQUES (Desktop Fine Pointer)
     -------------------------------------------------------------------------- */
  function initCursorAndMagnetic() {
    if (!isFinePointer() || !hasGSAP || prefersReduced) return;

    const cursor = document.querySelector(".cursor");
    const dot = document.querySelector(".cursor__dot");
    const ring = document.querySelector(".cursor__ring");
    const label = document.querySelector(".cursor__label");

    if (cursor && dot && ring) {
      const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
      const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
      const ringX = gsap.quickTo(ring, "x", { duration: 0.38, ease: "power3" });
      const ringY = gsap.quickTo(ring, "y", { duration: 0.38, ease: "power3" });

      window.addEventListener(
        "mousemove",
        (e) => {
          dotX(e.clientX);
          dotY(e.clientY);
          ringX(e.clientX);
          ringY(e.clientY);
        },
        { passive: true }
      );

      document.addEventListener("mouseover", (e) => {
        const hoverEl = e.target.closest("[data-cursor], a, button");
        if (hoverEl) {
          cursor.classList.add("is-hover");
          if (label) label.textContent = hoverEl.dataset.cursor || "";
        } else {
          cursor.classList.remove("is-hover");
          if (label) label.textContent = "";
        }
      });
    }

    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.25;
        gsap.to(el, { x, y, duration: 0.35, ease: "power2.out" });
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* --------------------------------------------------------------------------
     INITIALISATION GLOBALE
     -------------------------------------------------------------------------- */
  function boot() {
    initClockAndYear();
    initReadbar();
    renderCrenels();
    renderCollection();
    initFinder();
    initDistrictJumps();
    initShortlist();
    initModalDelegation();
    initLenis();
    initMenu();
    initNavAndDock();
    initLoaderAndHero();
    initScrollAnimations();
    initCollection();
    initServices();
    initChapters();
    initMarqueesAndFilm();
    initQuotes();
    initCursorAndMagnetic();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
