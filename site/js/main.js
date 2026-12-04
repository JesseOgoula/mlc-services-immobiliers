/* ==========================================================================
   MLC Services Immobiliers | Port-Gentil, Île Mandji (Gabon)
   Moteur interactif & animations v6 (60fps, Collection & Conciergerie Privée)
   ========================================================================== */
(function () {
  "use strict";

  const WA_NUMBER = "241077431669";
  const ASSET_V = "6.0";
  const STORAGE_KEY = "mlc_shortlist_v4";
  const props = Array.isArray(window.MLC_PROPERTIES) ? window.MLC_PROPERTIES : [];

  const hasGSAP = typeof window.gsap !== "undefined";
  const hasST = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;
  const isFinePointer = () => window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;

  if (hasST) {
    gsap.registerPlugin(ScrollTrigger);
  }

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
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${pct})`;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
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
          const saved = shortlist.includes(p.id);

          return `
            <article class="ccard" data-open="${p.id}">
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
                     loading="lazy"
                     decoding="async" />
                <div class="ccard__overlay">
                  <div class="ccard__price">${p.price} <small>${p.unit}</small></div>
                  <div class="ccard__actions">
                    <button type="button" class="ccard__fav ${saved ? "is-saved" : ""}" data-fav="${p.id}" aria-label="${saved ? "Retirer de ma sélection" : "Ajouter au carnet de visite"}">
                      <svg width="17" height="17"><use href="#i-heart"/></svg>
                    </button>
                    <span class="ccard__btn" aria-hidden="true"><svg width="16" height="16"><use href="#i-arrow"/></svg></span>
                  </div>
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
        <img src="assets/img/m/${p.cover}?v=${ASSET_V}" alt="${p.title}" decoding="async" />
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
            `<div class="modal__slide"><img src="assets/img/${src}?v=${ASSET_V}" alt="${prop.title}, photo ${idx + 1}" decoding="async" /></div>`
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
            `<button type="button" class="modal__thumb ${idx === 0 ? "is-active" : ""}" data-slide="${idx}" aria-label="Photo ${idx + 1}"><img src="assets/img/m/${src}?v=${ASSET_V}" alt="" decoding="async" /></button>`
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

    const safetyTimer = setTimeout(finishLoading, 5200);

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
    let lastPct = -1;
    const tl = gsap.timeline({
      onComplete: () => {
        clearTimeout(safetyTimer);
        finishLoading();
      },
    });

    tl.fromTo(
      markEl,
      { scale: 0.94, opacity: 0.85 },
      { scale: 1, opacity: 1, duration: 2.1, ease: "sine.out", force3D: true },
      0
    )
      .to(
        shapes,
        {
          strokeDashoffset: 0,
          duration: 1.9,
          stagger: 0.09,
          ease: "sine.inOut",
        },
        0
      )
      .to(
        counter,
        {
          val: 100,
          duration: 2.2,
          ease: "power2.inOut",
          onUpdate: () => {
            const pct = Math.round(counter.val);
            if (numEl && pct !== lastPct) {
              lastPct = pct;
              numEl.textContent = String(pct);
            }
          },
        },
        0
      )
      .add(() => {
        if (markEl) markEl.classList.add("is-sub-visible");
      }, 1.45)
      .to(
        [inner, place, count],
        {
          opacity: 0,
          scale: 0.97,
          y: -10,
          duration: 0.65,
          stagger: 0.05,
          ease: "sine.inOut",
          force3D: true,
        },
        2.35
      )
      .to(
        doorL,
        {
          xPercent: -102,
          duration: 1.25,
          ease: "expo.inOut",
          force3D: true,
        },
        2.55
      )
      .to(
        doorR,
        {
          xPercent: 102,
          duration: 1.25,
          ease: "expo.inOut",
          force3D: true,
        },
        2.55
      )
      .fromTo(
        ".hero__img",
        { scale: 1.14 },
        { scale: 1, duration: 1.7, ease: "expo.out", force3D: true },
        2.55
      )
      .fromTo(
        ".hero .hl__in",
        { yPercent: 112 },
        { yPercent: 0, duration: 1.15, stagger: 0.12, ease: "expo.out", force3D: true },
        2.9
      )
      .fromTo(
        [".hero__foot", ".hero__meta"],
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 1.0, stagger: 0.1, ease: "power3.out", force3D: true },
        3.05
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

    function updateScroll() {
      scrollTicking = false;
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

    let scrollTicking = false;
    const onScroll = () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateScroll();
  }

  /* --------------------------------------------------------------------------
     12. MENU PLEIN ÉCRAN (.menu)
     -------------------------------------------------------------------------- */
  let menuOpen = false;
  let menuPreloaded = false;

  function preloadMenuImages() {
    if (menuPreloaded) return;
    menuPreloaded = true;
    document.querySelectorAll(".menu__links a[data-img]").forEach((a) => {
      if (!a.dataset.img) return;
      const pre = new Image();
      pre.src = `assets/img/m/${a.dataset.img}?v=${ASSET_V}`;
    });
  }

  function openMenu() {
    const menu = document.getElementById("menu");
    const btn = document.querySelector(".nav__menu");
    if (!menu || menuOpen) return;
    menuOpen = true;
    preloadMenuImages();
    document.body.classList.add("menu-open");
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    if (btn) btn.setAttribute("aria-expanded", "true");
    if (lenis) lenis.stop();

    if (hasGSAP) {
      gsap.fromTo(
        ".menu__bg",
        { clipPath: "inset(100% 0 0 0 round 50vw 50vw 0 0)" },
        { clipPath: "inset(0% 0 0 0 round 0vw 0vw 0 0)", duration: 0.6, ease: "power3.inOut" }
      );
      gsap.fromTo(
        ".menu__links li a",
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.045, delay: 0.16, ease: "power3.out", force3D: true }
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
    const visualImgs = Array.from(document.querySelectorAll(".menu__visual .menu__img"));
    let activeLayer = 0;
    let swapToken = 0;

    if (btn) {
      btn.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
    }

    const swapVisual = (imgFile) => {
      if (!visualImgs.length || !imgFile) return;
      const nextUrl = `assets/img/m/${imgFile}?v=${ASSET_V}`;
      const currentEl = visualImgs[activeLayer];
      if (currentEl && currentEl.getAttribute("src") === nextUrl) return;

      if (visualImgs.length < 2) {
        currentEl.src = nextUrl;
        return;
      }

      const nextLayer = 1 - activeLayer;
      const nextEl = visualImgs[nextLayer];
      const token = ++swapToken;

      const reveal = () => {
        if (token !== swapToken) return;
        nextEl.classList.add("is-active");
        if (currentEl) currentEl.classList.remove("is-active");
        activeLayer = nextLayer;
      };

      nextEl.src = nextUrl;
      if (typeof nextEl.decode === "function") {
        nextEl.decode().then(reveal).catch(reveal);
      } else if (nextEl.complete) {
        reveal();
      } else {
        nextEl.onload = reveal;
      }
    };

    document.querySelectorAll(".menu__links a[data-img]").forEach((a) => {
      a.addEventListener("mouseenter", () => swapVisual(a.dataset.img));
      a.addEventListener("focus", () => swapVisual(a.dataset.img));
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
        tl.fromTo(curImg, { scale: 1.3 }, { scale: 1.04, duration: 1, ease: "none", force3D: true }, pos);
      }
      if (prevImg) {
        tl.to(prevImg, { scale: 1.15, opacity: 0.45, duration: 1, ease: "none", force3D: true }, pos);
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
     INITIALISATION GLOBALE
     -------------------------------------------------------------------------- */
  function boot() {
    initClockAndYear();
    initReadbar();
    renderCrenels();
    renderCollection();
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
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
