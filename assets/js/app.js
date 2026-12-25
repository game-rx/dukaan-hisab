/**
 * Dukaan Hisab — Main Frontend Interactivity + Live Supabase Public Hydration
 * Uses strictly public read-only data (RLS enforced).
 * Zero payment secrets, zero fake success states, zero private business metrics.
 */
(function () {
  var cfg = window.DUKAAN_HISAB_CONFIG || {};
  var api = window.DH_API || null;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url) return "";
    if (/^https:\/\//i.test(url) || /^assets\//i.test(url)) return url;
    return "";
  }

  /* ---------- Language Switcher (EN / HI) ---------- */
  function applyLang(lang) {
    var valid = lang === "hi" ? "hi" : "en";
    document.body.setAttribute("data-lang", valid);
    document.documentElement.setAttribute("lang", valid === "hi" ? "hi" : "en");
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      var isMatch = btn.getAttribute("data-set-lang") === valid;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
    try {
      localStorage.setItem("dh_lang", valid);
    } catch (_) {}
  }

  var initialLang = "en";
  try {
    var saved = localStorage.getItem("dh_lang");
    if (saved === "hi" || saved === "en") initialLang = saved;
  } catch (_) {}
  applyLang(initialLang);

  document.addEventListener("click", function (e) {
    var langBtn = e.target.closest("[data-set-lang]");
    if (langBtn) applyLang(langBtn.getAttribute("data-set-lang"));
  });

  /* ---------- Sticky Header Scroll Shadow ---------- */
  var header = document.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Accessible Desktop Dropdowns ---------- */
  document.querySelectorAll(".nav-dropdown").forEach(function (dd) {
    var toggle = dd.querySelector(".nav-dropdown-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !dd.classList.contains("open");
      document.querySelectorAll(".nav-dropdown.open").forEach(function (other) {
        other.classList.remove("open");
        var t = other.querySelector(".nav-dropdown-toggle");
        if (t) t.setAttribute("aria-expanded", "false");
      });
      dd.classList.toggle("open", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", function () {
    document.querySelectorAll(".nav-dropdown.open").forEach(function (dd) {
      dd.classList.remove("open");
      var t = dd.querySelector(".nav-dropdown-toggle");
      if (t) t.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Mobile Drawer ---------- */
  var drawer = document.getElementById("mobile-drawer");
  var openBtn = document.getElementById("mobile-menu-open");
  var closeBtn = document.getElementById("mobile-menu-close");

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (openBtn) openBtn.addEventListener("click", function () { setDrawer(true); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setDrawer(false); });
  if (drawer) {
    drawer.addEventListener("click", function (e) {
      if (e.target === drawer) setDrawer(false);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      setDrawer(false);
      closeLightbox();
    }
  });

  /* ---------- Scroll Reveal Animations ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
      );
      revealEls.forEach(function (el) { obs.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("visible"); });
    }
  }

  /* ---------- FAQ Accordion ---------- */
  function bindFaqAccordion() {
    document.querySelectorAll(".faq-question").forEach(function (btn) {
      if (btn.dataset.dhBound === "1") return;
      btn.dataset.dhBound = "1";
      btn.addEventListener("click", function () {
        var item = btn.closest(".faq-item");
        var willOpen = !item.classList.contains("open");
        item.classList.toggle("open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });
  }
  bindFaqAccordion();

  /* ---------- Pricing Helper ---------- */
  function renderPrice(settings) {
    var announced = settings ? Boolean(settings.is_price_announced) : (cfg.pricing && cfg.pricing.isAnnounced);
    var priceInr = settings && settings.price_inr != null ? Number(settings.price_inr) : null;
    var labelEn = announced && priceInr !== null ? ("\u20B9" + priceInr.toLocaleString("en-IN")) : (settings && settings.price_display_en ? settings.price_display_en : (cfg.pricing ? cfg.pricing.displayLabel : "Coming Soon"));
    var labelHi = announced && priceInr !== null ? ("\u20B9" + priceInr.toLocaleString("en-IN")) : (settings && settings.price_display_hi ? settings.price_display_hi : (cfg.pricing ? cfg.pricing.displayLabelHi : "\u091C\u0932\u094D\u0926 \u0906 \u0930\u0939\u093E \u0939\u0948"));

    document.querySelectorAll("[data-config-price]").forEach(function (el) {
      el.textContent = el.getAttribute("data-lang-target") === "hi" ? labelHi : labelEn;
    });
  }
  renderPrice(null);

  /* ---------- Screenshot Gallery & Lightbox ---------- */
  var galleryGrid = document.getElementById("screenshot-gallery-grid");
  var lightbox = document.getElementById("screenshot-lightbox");
  var lightboxTitle = document.getElementById("lightbox-title");
  var lightboxBody = document.getElementById("lightbox-body");
  var lightboxClose = document.getElementById("lightbox-close");
  var currentShots = Array.isArray(cfg.screenshots) ? cfg.screenshots.slice() : [];
  var activeShotFilter = "all";

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openLightbox(item) {
    if (!lightbox || !lightboxTitle || !lightboxBody) return;
    lightboxTitle.textContent = item.title || "Screenshot Preview";
    var url = safeUrl(item.src);
    if (url) {
      lightboxBody.innerHTML = '<img src="' + escapeHtml(url) + '" alt="' + escapeHtml(item.title) + '" style="width:100%;max-height:70vh;object-fit:contain;border-radius:10px;border:1px solid #E2E8F0;" />' +
        '<p style="margin-top:14px;color:#475569;">' + escapeHtml(item.description || "") + '</p>';
    } else {
      lightboxBody.innerHTML =
        '<div class="alert alert-info" style="text-align:left;max-width:560px;margin:0 auto;">' +
        '<div><strong>Real Screenshot Pending Upload</strong><br/>' +
        'To preserve authenticity, Dukaan Hisab never displays fake product screenshots. Authorized team members can upload real captures from <a href="admin/index.html">Team Login</a>.</div></div>' +
        '<p style="margin-top:16px;color:#64748B;">Slot description: ' + escapeHtml(item.description || "") + '</p>';
    }
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  function renderGallery(filter) {
    if (!galleryGrid) return;
    activeShotFilter = filter || "all";
    var items = activeShotFilter === "all"
      ? currentShots
      : currentShots.filter(function (s) { return s.category === activeShotFilter; });

    if (!items.length) {
      galleryGrid.innerHTML = '<div class="card card-static" style="grid-column:1/-1;text-align:center;"><p class="text-muted mb-0">No screenshots in this category yet.</p></div>';
      return;
    }

    galleryGrid.innerHTML = items.map(function (item) {
      var url = safeUrl(item.src);
      return '<article class="screenshot-card">' +
        '<div class="screenshot-frame" role="button" tabindex="0" data-shot-id="' + escapeHtml(item.id) + '" aria-label="View ' + escapeHtml(item.title) + '">' +
        (url
          ? '<img src="' + escapeHtml(url) + '" alt="' + escapeHtml(item.title) + '" loading="lazy" />'
          : '<span class="placeholder-label">Awaiting Real Screenshot</span><p>' + escapeHtml(item.title) + '<br/><span style="font-size:0.78rem;color:#94A3B8;">Upload via Team Login</span></p>') +
        '</div>' +
        '<div class="screenshot-meta"><div><h4><span class="lang-en">' + escapeHtml(item.title) + '</span><span class="lang-hi">' + escapeHtml(item.titleHi || item.title) + '</span></h4>' +
        '<p>' + escapeHtml(item.description || "") + '</p></div>' +
        '<span class="badge ' + (url ? "badge-success" : "badge-warning") + '">' + (url ? "Real Capture" : "Slot Ready") + '</span></div></article>';
    }).join("");

    galleryGrid.querySelectorAll("[data-shot-id]").forEach(function (frame) {
      var handler = function () {
        var id = frame.getAttribute("data-shot-id");
        var shot = currentShots.find(function (s) { return String(s.id) === String(id); });
        if (shot) openLightbox(shot);
      };
      frame.addEventListener("click", handler);
      frame.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handler(); }
      });
    });
  }

  if (galleryGrid) {
    renderGallery("all");
    document.querySelectorAll("[data-shot-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-shot-filter]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        renderGallery(btn.getAttribute("data-shot-filter"));
      });
    });
  }

  /* ---------- Demo Video Hydrator ---------- */
  function renderDemoVideo(type, rawUrl) {
    var videoSlot = document.getElementById("demo-video-slot");
    var url = safeUrl(rawUrl);
    if (!videoSlot || !url || type === "none") return;
    if (type === "youtube") {
      videoSlot.innerHTML = '<iframe src="' + escapeHtml(url) + '" title="Dukaan Hisab Official Video Demo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
    } else if (type === "mp4") {
      videoSlot.innerHTML = '<video controls preload="metadata"><source src="' + escapeHtml(url) + '" type="video/mp4" />Your browser does not support HTML5 video.</video>';
    }
  }
  if (cfg.demo && cfg.demo.videoUrl) renderDemoVideo(cfg.demo.videoType, cfg.demo.videoUrl);

  /* ---------- Download Page Hydrator ---------- */
  function renderRelease(rel) {
    var dlBtn = document.getElementById("dl-primary-btn");
    if (!dlBtn) return;
    var dlVersion = document.getElementById("dl-version");
    var dlSize = document.getElementById("dl-size");
    var dlDate = document.getElementById("dl-date");
    var dlHash = document.getElementById("dl-sha256");
    var dlStatusBadge = document.getElementById("dl-status-badge");
    var dlAlert = document.getElementById("dl-status-alert");
    var dlNotes = document.getElementById("dl-release-notes");

    if (rel && safeUrl(rel.download_url)) {
      if (dlVersion) dlVersion.textContent = rel.version || "Published";
      if (dlSize) dlSize.textContent = rel.file_size || "See download";
      if (dlDate) dlDate.textContent = rel.release_date || "Latest";
      if (dlHash) dlHash.textContent = rel.sha256 || "Not provided";
      dlBtn.href = safeUrl(rel.download_url);
      dlBtn.removeAttribute("aria-disabled");
      dlBtn.setAttribute("rel", "noopener");
      dlBtn.classList.remove("btn-disabled");
      dlBtn.classList.add("btn-primary");
      dlBtn.textContent = "Download " + (rel.file_name || "DukaanHisab-Setup.exe");
      if (dlStatusBadge) {
        dlStatusBadge.className = "badge badge-success";
        dlStatusBadge.textContent = "Verified Installer Available";
      }
      if (dlAlert) dlAlert.style.display = "none";
      if (dlNotes && rel.release_notes) {
        dlNotes.innerHTML = escapeHtml(rel.release_notes).replace(/\n/g, "<br/>");
      }
      return;
    }

    dlBtn.setAttribute("aria-disabled", "true");
    dlBtn.addEventListener("click", function (e) {
      if (dlBtn.getAttribute("aria-disabled") === "true") e.preventDefault();
    });
  }
  renderRelease(null);

  /* ---------- Live Supabase Public Sync ---------- */
  if (api && api.isConfigured()) {
    api.getSettings().then(function (settings) {
      if (!settings) return;
      renderPrice(settings);
      if (settings.demo_video_type && settings.demo_video_url) {
        renderDemoVideo(settings.demo_video_type, settings.demo_video_url);
      }
    }).catch(function () {});

    api.getScreenshots().then(function (rows) {
      if (!rows || !rows.length) return;
      var mapped = rows.map(function (r) {
        return {
          id: r.id,
          category: r.category,
          title: r.title_en,
          titleHi: r.title_hi || r.title_en,
          description: r.description || "",
          src: r.public_url,
          isHero: Boolean(r.is_dashboard_hero)
        };
      });
      var heroShot = mapped.find(function (s) { return s.isHero; }) || mapped[0];
      var heroPreview = document.getElementById("hero-dashboard-preview");
      if (heroPreview && heroShot && safeUrl(heroShot.src)) {
        heroPreview.innerHTML = '<img src="' + escapeHtml(safeUrl(heroShot.src)) + '" alt="' + escapeHtml(heroShot.title) + '" class="real-media-img" />';
      }
      if (galleryGrid) {
        currentShots = mapped;
        renderGallery(activeShotFilter);
      }
      // Update Home 3-card preview strip if present
      var homeStrip = document.getElementById("home-screenshots-strip");
      if (homeStrip) {
        homeStrip.innerHTML = mapped.slice(0, 3).map(function (s) {
          return '<div class="screenshot-card">' +
            '<div class="screenshot-frame" style="cursor:default;"><img src="' + escapeHtml(safeUrl(s.src)) + '" alt="' + escapeHtml(s.title) + '" loading="lazy" /></div>' +
            '<div class="screenshot-meta"><div><h4>' + escapeHtml(s.title) + '</h4><p>' + escapeHtml(s.description) + '</p></div><span class="badge badge-success">Live</span></div></div>';
        }).join("");
      }
    }).catch(function () {});

    if (document.getElementById("dl-primary-btn")) {
      api.getCurrentRelease().then(function (rel) {
        if (rel) renderRelease(rel);
      }).catch(function () {});
    }

    var faqContainer = document.getElementById("dynamic-faq-list");
    if (faqContainer) {
      api.getFaqs().then(function (rows) {
        if (!rows || !rows.length) return;
        faqContainer.innerHTML = rows.map(function (f, idx) {
          var isOpen = idx === 0;
          return '<div class="faq-item' + (isOpen ? " open" : "") + '">' +
            '<button type="button" class="faq-question" aria-expanded="' + String(isOpen) + '">' +
            '<span>' + escapeHtml(f.question) + '</span>' +
            '<span class="faq-chevron">&#9662;</span></button>' +
            '<div class="faq-answer">' + escapeHtml(f.answer).replace(/\n/g, "<br/>") + '</div></div>';
        }).join("");
        bindFaqAccordion();
      }).catch(function () {});
    }
  }

  /* ---------- Form Validation Helpers ---------- */
  function setFieldError(id, hasError) {
    var input = document.getElementById(id);
    if (!input) return false;
    var group = input.closest(".form-group");
    input.classList.toggle("is-invalid", hasError);
    if (group) group.classList.toggle("has-error", hasError);
    return hasError;
  }

  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  }

  /* ---------- Buy Software Form (Backend-Ready, Zero Fake Payments) ---------- */
  var buyForm = document.getElementById("buy-software-form");
  if (buyForm) {
    buyForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("buyer-name").value.trim();
      var email = document.getElementById("buyer-email").value.trim();
      var mobile = document.getElementById("buyer-mobile").value.trim();
      var business = document.getElementById("buyer-business").value.trim();
      var terms = document.getElementById("buyer-terms").checked;

      var err = false;
      err = setFieldError("buyer-name", name.length < 2) || err;
      err = setFieldError("buyer-email", !validEmail(email)) || err;
      err = setFieldError("buyer-mobile", !/^[6-9]\d{9}$/.test(mobile.replace(/\s|-/g, ""))) || err;

      var termsErr = document.getElementById("buyer-terms-error");
      if (termsErr) termsErr.style.display = terms ? "none" : "block";
      if (!terms) err = true;
      if (err) return;

      var params = new URLSearchParams({
        status: "gateway_pending",
        ref: "DRAFT-NOT-PAID",
        business: business ? business.slice(0, 48) : ""
      });
      window.location.href = "order-confirmation.html?" + params.toString();
    });
  }

  /* ---------- Order Confirmation Page ---------- */
  var orderRefEl = document.getElementById("order-ref-value");
  if (orderRefEl) {
    var params = new URLSearchParams(window.location.search);
    orderRefEl.textContent = params.get("ref") || "No active order session";
    var businessVal = params.get("business");
    var businessRow = document.getElementById("order-business-row");
    var businessNode = document.getElementById("order-business-value");
    if (businessVal && businessRow && businessNode) {
      businessNode.textContent = businessVal;
      businessRow.style.display = "flex";
    }
  }

  /* ---------- Contact Form (Saves Live to Supabase `contact_messages`!) ---------- */
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("contact-name").value.trim();
      var email = document.getElementById("contact-email").value.trim();
      var subject = document.getElementById("contact-subject").value.trim();
      var message = document.getElementById("contact-message").value.trim();

      var err = false;
      err = setFieldError("contact-name", name.length < 2) || err;
      err = setFieldError("contact-email", !validEmail(email)) || err;
      err = setFieldError("contact-subject", subject.length < 3) || err;
      err = setFieldError("contact-message", message.length < 10) || err;
      if (err) return;

      var feedback = document.getElementById("contact-form-feedback");
      var submitBtn = contactForm.querySelector('button[type="submit"]');
      var mailtoHref = "mailto:" + cfg.brand.email +
        "?subject=" + encodeURIComponent("[Dukaan Hisab Support] " + subject) +
        "&body=" + encodeURIComponent("Name: " + name + "\nEmail: " + email + "\n\nMessage:\n" + message);

      if (api && api.isConfigured()) {
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending..."; }
        api.submitContactMessage({ name: name, email: email, subject: subject, message: message })
          .then(function () {
            contactForm.reset();
            if (feedback) {
              feedback.style.display = "flex";
              feedback.className = "alert alert-success mt-3";
              feedback.innerHTML = '<div><strong>Message Sent!</strong> Your inquiry has been securely saved for Alfa K Developer Group. You may also email <a href="' + escapeHtml(mailtoHref) + '">' + escapeHtml(cfg.brand.email) + '</a> directly if urgent.</div>';
            }
          })
          .catch(function () {
            if (feedback) {
              feedback.style.display = "flex";
              feedback.className = "alert alert-warning mt-3";
              feedback.innerHTML = '<div><strong>Could not reach server.</strong> Please send your message directly using your email app: <div style="margin-top:8px;"><a href="' + escapeHtml(mailtoHref) + '" class="btn btn-primary btn-sm">Open Email App</a></div></div>';
            }
          })
          .then(function () {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Send Message"; }
          });
        return;
      }

      if (feedback) {
        feedback.style.display = "flex";
        feedback.className = "alert alert-info mt-3";
        feedback.innerHTML = '<div><a href="' + escapeHtml(mailtoHref) + '" class="btn btn-primary btn-sm">Open Email App</a></div>';
      }
    });
  }
})();
