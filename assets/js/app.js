/**
 * Dukaan Hisab — Main Frontend Interactivity
 * Clean, zero-dependency JavaScript with strict privacy & honesty defaults.
 * No payment secrets, fake success states, or private business metrics live here.
 */
(function () {
  const cfg = window.DUKAAN_HISAB_CONFIG || {};

  /* ---------- Language Switcher (EN / HI) ---------- */
  function applyLang(lang) {
    const valid = lang === "hi" ? "hi" : "en";
    document.body.setAttribute("data-lang", valid);
    document.documentElement.setAttribute("lang", valid === "hi" ? "hi" : "en");
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-set-lang") === valid;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
    try {
      localStorage.setItem("dh_lang", valid);
    } catch (_) {
      /* ignore storage errors */
    }
  }

  let initialLang = "en";
  try {
    const saved = localStorage.getItem("dh_lang");
    if (saved === "hi" || saved === "en") initialLang = saved;
  } catch (_) {}
  applyLang(initialLang);

  document.addEventListener("click", (e) => {
    const langBtn = e.target.closest("[data-set-lang]");
    if (langBtn) {
      applyLang(langBtn.getAttribute("data-set-lang"));
    }
  });

  /* ---------- Sticky Header Scroll Shadow ---------- */
  const header = document.getElementById("site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Accessible Desktop Dropdowns ---------- */
  document.querySelectorAll(".nav-dropdown").forEach((dd) => {
    const toggle = dd.querySelector(".nav-dropdown-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !dd.classList.contains("open");
      document.querySelectorAll(".nav-dropdown.open").forEach((other) => {
        other.classList.remove("open");
        const t = other.querySelector(".nav-dropdown-toggle");
        if (t) t.setAttribute("aria-expanded", "false");
      });
      dd.classList.toggle("open", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", () => {
    document.querySelectorAll(".nav-dropdown.open").forEach((dd) => {
      dd.classList.remove("open");
      const t = dd.querySelector(".nav-dropdown-toggle");
      if (t) t.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Mobile Drawer ---------- */
  const drawer = document.getElementById("mobile-drawer");
  const openBtn = document.getElementById("mobile-menu-open");
  const closeBtn = document.getElementById("mobile-menu-close");

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (openBtn) openBtn.addEventListener("click", () => setDrawer(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setDrawer(false));
  if (drawer) {
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) setDrawer(false);
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawer(false);
      closeLightbox();
    }
  });

  /* ---------- Scroll Reveal Animations ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
      );
      revealEls.forEach((el) => obs.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("visible"));
    }
  }

  /* ---------- FAQ Accordion ---------- */
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const willOpen = !item.classList.contains("open");
      item.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });

  /* ---------- Dynamic Pricing Hydration ---------- */
  const priceNodes = document.querySelectorAll("[data-config-price]");
  priceNodes.forEach((el) => {
    if (cfg.pricing && !cfg.pricing.isAnnounced) {
      el.textContent = el.getAttribute("data-lang-target") === "hi"
        ? cfg.pricing.displayLabelHi
        : cfg.pricing.displayLabel;
    }
  });

  /* ---------- Dynamic Hero Dashboard Preview Hydration ---------- */
  const heroPreview = document.getElementById("hero-dashboard-preview");
  if (heroPreview && cfg.screenshots && cfg.screenshots.length) {
    const dash = cfg.screenshots.find((s) => s.id === "dashboard");
    if (dash && dash.src) {
      heroPreview.innerHTML = `<img src="${dash.src}" alt="${dash.title}" class="real-media-img" />`;
    }
  }

  /* ---------- Screenshot Gallery Renderer & Lightbox ---------- */
  const galleryGrid = document.getElementById("screenshot-gallery-grid");
  const lightbox = document.getElementById("screenshot-lightbox");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxBody = document.getElementById("lightbox-body");
  const lightboxClose = document.getElementById("lightbox-close");

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openLightbox(item) {
    if (!lightbox || !lightboxTitle || !lightboxBody) return;
    lightboxTitle.textContent = item.title;
    if (item.src) {
      lightboxBody.innerHTML = `<img src="${item.src}" alt="${item.title}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:10px;border:1px solid #E2E8F0;" />
        <p style="margin-top:14px;color:#475569;">${item.description}</p>`;
    } else {
      lightboxBody.innerHTML = `
        <div class="alert alert-info" style="text-align:left;max-width:560px;margin:0 auto;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div>
            <strong>Real Screenshot Pending Upload</strong><br/>
            To preserve authenticity, Dukaan Hisab never displays fake product screenshots. Upload the actual Windows capture to <code>assets/images/screenshots/</code> and link its path inside <code>assets/js/site-config.js</code>.
          </div>
        </div>
        <p style="margin-top:16px;color:#64748B;">Slot description: ${item.description}</p>`;
    }
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  if (galleryGrid && Array.isArray(cfg.screenshots)) {
    const renderGallery = (filter) => {
      const items = filter === "all"
        ? cfg.screenshots
        : cfg.screenshots.filter((s) => s.category === filter);
      galleryGrid.innerHTML = items
        .map(
          (item) => `
        <article class="screenshot-card">
          <div class="screenshot-frame" role="button" tabindex="0" data-shot-id="${item.id}" aria-label="View ${item.title}">
            ${
              item.src
                ? `<img src="${item.src}" alt="${item.title}" loading="lazy" />`
                : `<span class="placeholder-label">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    Awaiting Real Screenshot
                  </span>
                  <p>${item.title}<br/><span style="font-size:0.78rem;color:#94A3B8;">Click for upload instructions</span></p>`
            }
          </div>
          <div class="screenshot-meta">
            <div>
              <h4><span class="lang-en">${item.title}</span><span class="lang-hi">${item.titleHi || item.title}</span></h4>
              <p>${item.description}</p>
            </div>
            <span class="badge ${item.src ? "badge-success" : "badge-warning"}">${item.src ? "Real Capture" : "Slot Ready"}</span>
          </div>
        </article>`
        )
        .join("");

      galleryGrid.querySelectorAll("[data-shot-id]").forEach((frame) => {
        const handler = () => {
          const shot = cfg.screenshots.find((s) => s.id === frame.getAttribute("data-shot-id"));
          if (shot) openLightbox(shot);
        };
        frame.addEventListener("click", handler);
        frame.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handler();
          }
        });
      });
    };

    renderGallery("all");

    document.querySelectorAll("[data-shot-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-shot-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderGallery(btn.getAttribute("data-shot-filter"));
      });
    });
  }

  /* ---------- Demo Video Slot Hydrator ---------- */
  const videoSlot = document.getElementById("demo-video-slot");
  if (videoSlot && cfg.demo && cfg.demo.videoUrl) {
    if (cfg.demo.videoType === "youtube") {
      videoSlot.innerHTML = `<iframe src="${cfg.demo.videoUrl}" title="Dukaan Hisab Official Video Demo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    } else if (cfg.demo.videoType === "mp4") {
      videoSlot.innerHTML = `<video controls preload="metadata" ${cfg.demo.posterUrl ? `poster="${cfg.demo.posterUrl}"` : ""}><source src="${cfg.demo.videoUrl}" type="video/mp4" />Your browser does not support HTML5 video.</video>`;
    }
  }

  /* ---------- Download Page Hydrator (No Fake Links) ---------- */
  const dlVersion = document.getElementById("dl-version");
  const dlSize = document.getElementById("dl-size");
  const dlDate = document.getElementById("dl-date");
  const dlHash = document.getElementById("dl-sha256");
  const dlBtn = document.getElementById("dl-primary-btn");
  const dlStatusBadge = document.getElementById("dl-status-badge");
  const dlAlert = document.getElementById("dl-status-alert");

  if (cfg.release && dlBtn) {
    if (dlVersion) dlVersion.textContent = cfg.release.version;
    if (dlSize) dlSize.textContent = cfg.release.fileSize;
    if (dlDate) dlDate.textContent = cfg.release.releaseDate;
    if (dlHash) dlHash.textContent = cfg.release.sha256;

    if (cfg.release.isPublished && cfg.release.downloadUrl) {
      dlBtn.href = cfg.release.downloadUrl;
      dlBtn.removeAttribute("aria-disabled");
      dlBtn.classList.remove("btn-disabled");
      dlBtn.classList.add("btn-primary");
      dlBtn.innerHTML = `Download ${cfg.release.fileName}`;
      if (dlStatusBadge) {
        dlStatusBadge.className = "badge badge-success";
        dlStatusBadge.textContent = "Verified Installer Available";
      }
      if (dlAlert) dlAlert.style.display = "none";
    } else {
      dlBtn.setAttribute("aria-disabled", "true");
      dlBtn.addEventListener("click", (e) => e.preventDefault());
    }
  }

  /* ---------- Form Validation Helpers ---------- */
  function setFieldError(id, hasError) {
    const input = document.getElementById(id);
    if (!input) return false;
    const group = input.closest(".form-group");
    input.classList.toggle("is-invalid", hasError);
    if (group) group.classList.toggle("has-error", hasError);
    return hasError;
  }

  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  }

  /* ---------- Buy Software Form (Backend-Ready, Zero Fake Payments) ---------- */
  const buyForm = document.getElementById("buy-software-form");
  if (buyForm) {
    buyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("buyer-name").value.trim();
      const email = document.getElementById("buyer-email").value.trim();
      const mobile = document.getElementById("buyer-mobile").value.trim();
      const business = document.getElementById("buyer-business").value.trim();
      const terms = document.getElementById("buyer-terms").checked;

      let err = false;
      err = setFieldError("buyer-name", name.length < 2) || err;
      err = setFieldError("buyer-email", !validEmail(email)) || err;
      err = setFieldError("buyer-mobile", !/^[6-9]\d{9}$/.test(mobile.replace(/\s|-/g, ""))) || err;

      const termsErr = document.getElementById("buyer-terms-error");
      if (termsErr) termsErr.style.display = terms ? "none" : "block";
      if (!terms) err = true;

      if (err) return;

      // IMPORTANT: Never fake payment success and never store customer PII in persistent frontend JS.
      // When backend API is configured, POST to cfg.backend.apiBaseUrl + cfg.backend.endpoints.createOrder
      // and redirect to the payment gateway checkout URL returned by the server.
      if (cfg.backend && cfg.backend.apiBaseUrl && cfg.backend.paymentGatewayConfigured) {
        const feedback = document.getElementById("buy-form-feedback");
        if (feedback) {
          feedback.style.display = "flex";
          feedback.className = "alert alert-info mt-3";
          feedback.innerHTML = `<div>Connecting to configured payment backend (<code>${cfg.backend.endpoints.createOrder}</code>)... Please implement the server-side handler documented in <code>BACKEND-INTEGRATION-GUIDE.md</code>.</div>`;
        }
        return;
      }

      // Redirect to order-confirmation.html showing an HONEST "Payment Gateway Not Connected" status.
      // We pass only non-sensitive preview parameters via URL query (no storage of phone/address in JS).
      const params = new URLSearchParams({
        status: "gateway_pending",
        ref: "DRAFT-NOT-PAID",
        business: business ? business.slice(0, 48) : ""
      });
      window.location.href = `order-confirmation.html?${params.toString()}`;
    });
  }

  /* ---------- Order Confirmation Page ---------- */
  const orderRefEl = document.getElementById("order-ref-value");
  if (orderRefEl) {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref") || "No active order session";
    const business = params.get("business");
    orderRefEl.textContent = ref;
    const businessRow = document.getElementById("order-business-row");
    const businessVal = document.getElementById("order-business-value");
    if (business && businessRow && businessVal) {
      businessVal.textContent = business;
      businessRow.style.display = "flex";
    }
  }

  /* ---------- Contact Form (Validation + Honest Mailto Draft Option) ---------- */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name").value.trim();
      const email = document.getElementById("contact-email").value.trim();
      const subject = document.getElementById("contact-subject").value.trim();
      const message = document.getElementById("contact-message").value.trim();

      let err = false;
      err = setFieldError("contact-name", name.length < 2) || err;
      err = setFieldError("contact-email", !validEmail(email)) || err;
      err = setFieldError("contact-subject", subject.length < 3) || err;
      err = setFieldError("contact-message", message.length < 10) || err;
      if (err) return;

      const feedback = document.getElementById("contact-form-feedback");
      const mailtoHref = `mailto:${cfg.brand.email}?subject=${encodeURIComponent(
        "[Dukaan Hisab Support] " + subject
      )}&body=${encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
      )}`;

      if (feedback) {
        feedback.style.display = "flex";
        feedback.className = "alert alert-info mt-3";
        feedback.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div>
            <strong>Message validated — Email server not yet connected.</strong><br/>
            No data was transmitted or stored by this static preview page. Click below to send your message directly using your email app to <strong>${cfg.brand.email}</strong>:
            <div style="margin-top:10px;">
              <a href="${mailtoHref}" class="btn btn-primary btn-sm">Open in Email App</a>
            </div>
          </div>`;
      }
    });
  }
})();
