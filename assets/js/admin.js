/**
 * Dukaan Hisab — Secure Supabase Team Admin Panel
 * Zero hardcoded passwords. Authentication + authorization are strictly
 * enforced on Supabase Auth & Postgres RLS (`public.team_members`).
 */
(function () {
  var cfg = window.DUKAAN_HISAB_CONFIG || {};
  var sbCfg = cfg.supabase || {};

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return "";
    var mb = bytes / (1024 * 1024);
    if (mb >= 1) return mb.toFixed(2) + " MB";
    return (bytes / 1024).toFixed(1) + " KB";
  }

  function safeFilename(name) {
    return name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/-+/g, "-").slice(0, 80);
  }

  function showAlert(el, type, msg) {
    if (!el) return;
    el.style.display = "flex";
    el.className = "alert alert-" + type + " mt-2";
    el.innerHTML = "<div>" + msg + "</div>";
  }

  var authScreen = document.getElementById("admin-auth-screen");
  var adminShell = document.getElementById("admin-shell");
  var loginForm = document.getElementById("admin-login-form");
  var authFeedback = document.getElementById("admin-auth-feedback");
  var logoutBtn = document.getElementById("admin-logout-btn");
  var sidebar = document.getElementById("admin-sidebar");
  var menuToggle = document.getElementById("admin-menu-toggle");
  var pageTitle = document.getElementById("admin-page-title");
  var teamBadge = document.getElementById("admin-user-badge");

  if (!window.supabase || !sbCfg.url || !sbCfg.publishableKey) {
    showAlert(authFeedback, "danger", "Supabase client failed to load. Check your internet connection and refresh.");
    return;
  }

  var client = window.supabase.createClient(sbCfg.url, sbCfg.publishableKey);
  var currentUser = null;
  var currentTeamMember = null;

  /* ---------- Tab Navigation ---------- */
  document.querySelectorAll("[data-admin-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-admin-tab");
      document.querySelectorAll("[data-admin-tab]").forEach(function (b) { b.classList.remove("active"); });
      document.querySelectorAll(".admin-panel").forEach(function (p) { p.classList.remove("active"); });
      btn.classList.add("active");
      var panel = document.getElementById("panel-" + target);
      if (panel) panel.classList.add("active");
      if (pageTitle) pageTitle.textContent = btn.textContent.trim();
      if (sidebar) sidebar.classList.remove("open");
    });
  });

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function () {
      sidebar.classList.toggle("open");
    });
  }

  /* ---------- Authorization Check Against `public.team_members` ---------- */
  function verifyAndUnlock(user) {
    if (!user) {
      authScreen.style.display = "flex";
      adminShell.classList.remove("unlocked");
      return;
    }

    client
      .from("team_members")
      .select("user_id, display_name, role")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(function (res) {
        if (res.error || !res.data) {
          client.auth.signOut();
          showAlert(
            authFeedback,
            "danger",
            "<strong>Access Denied:</strong> This account is not listed in <code>public.team_members</code>. Ask the owner to authorize your User ID in Supabase."
          );
          return;
        }

        currentUser = user;
        currentTeamMember = res.data;
        if (teamBadge) {
          teamBadge.textContent = res.data.display_name + " (" + res.data.role + ")";
        }
        authScreen.style.display = "none";
        adminShell.classList.add("unlocked");
        loadAllData();
      });
  }

  // Check active session on page load
  client.auth.getSession().then(function (res) {
    if (res.data && res.data.session && res.data.session.user) {
      verifyAndUnlock(res.data.session.user);
    }
  });

  /* ---------- Sign In ---------- */
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = document.getElementById("admin-email").value.trim();
      var password = document.getElementById("admin-password").value;
      var btn = loginForm.querySelector('button[type="submit"]');
      if (!email || !password) {
        showAlert(authFeedback, "warning", "Please enter both your email address and password.");
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = "Verifying..."; }
      authFeedback.style.display = "none";

      client.auth.signInWithPassword({ email: email, password: password })
        .then(function (res) {
          if (res.error) {
            showAlert(authFeedback, "danger", escapeHtml(res.error.message || "Invalid email or password."));
            return;
          }
          verifyAndUnlock(res.data.user);
        })
        .catch(function (err) {
          showAlert(authFeedback, "danger", escapeHtml(err.message || "Sign-in failed."));
        })
        .then(function () {
          if (btn) { btn.disabled = false; btn.textContent = "Sign In Securely"; }
        });
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      client.auth.signOut().then(function () {
        currentUser = null;
        currentTeamMember = null;
        adminShell.classList.remove("unlocked");
        authScreen.style.display = "flex";
        document.getElementById("admin-password").value = "";
        authFeedback.style.display = "none";
      });
    });
  }

  /* ---------- Load All Modules ---------- */
  function loadAllData() {
    loadSettings();
    loadScreenshots();
    loadReleases();
    loadFaqs();
    loadMessages();
    loadOrders();
    loadLicenses();
  }

  /* ---------- 1. Software Settings & Pricing & Demo ---------- */
  function loadSettings() {
    client.from("site_settings").select("*").eq("id", 1).maybeSingle().then(function (res) {
      if (res.error || !res.data) return;
      var s = res.data;
      document.getElementById("set-software-name").value = s.software_name || "";
      document.getElementById("set-developer-name").value = s.developer_name || "";
      document.getElementById("set-support-email").value = s.support_email || "";

      document.getElementById("set-price-announced").value = s.is_price_announced ? "true" : "false";
      document.getElementById("set-price-inr").value = s.price_inr != null ? s.price_inr : "";
      document.getElementById("set-price-en").value = s.price_display_en || "Coming Soon";
      document.getElementById("set-price-hi").value = s.price_display_hi || "\u091C\u0932\u094D\u0926 \u0906 \u0930\u0939\u093E \u0939\u0948";

      document.getElementById("set-demo-type").value = s.demo_video_type || "none";
      document.getElementById("set-demo-url").value = s.demo_video_url || "";

      var statPrice = document.getElementById("stat-price-status");
      if (statPrice) {
        statPrice.textContent = s.is_price_announced && s.price_inr != null
          ? ("\u20B9" + Number(s.price_inr).toLocaleString("en-IN"))
          : "Coming Soon";
      }
    });
  }

  function bindSettingsForm(formId, noticeId, getPayload) {
    var form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var notice = document.getElementById(noticeId);
      var payload = getPayload();
      payload.updated_at = new Date().toISOString();
      payload.updated_by = currentUser ? currentUser.id : null;
      client.from("site_settings").update(payload).eq("id", 1).then(function (res) {
        if (res.error) {
          showAlert(notice, "danger", escapeHtml(res.error.message));
          return;
        }
        showAlert(notice, "success", "Saved! Public website updated immediately.");
        loadSettings();
      });
    });
  }

  bindSettingsForm("form-software-info", "notice-software-info", function () {
    return {
      software_name: document.getElementById("set-software-name").value.trim(),
      developer_name: document.getElementById("set-developer-name").value.trim(),
      support_email: document.getElementById("set-support-email").value.trim()
    };
  });

  bindSettingsForm("form-pricing", "notice-pricing", function () {
    var rawPrice = document.getElementById("set-price-inr").value.trim();
    return {
      is_price_announced: document.getElementById("set-price-announced").value === "true",
      price_inr: rawPrice !== "" ? Number(rawPrice) : null,
      price_display_en: document.getElementById("set-price-en").value.trim() || "Coming Soon",
      price_display_hi: document.getElementById("set-price-hi").value.trim() || "\u091C\u0932\u094D\u0926 \u0906 \u0930\u0939\u093E \u0939\u0948"
    };
  });

  bindSettingsForm("form-content", "notice-content", function () {
    return {
      demo_video_type: document.getElementById("set-demo-type").value,
      demo_video_url: document.getElementById("set-demo-url").value.trim()
    };
  });

  /* ---------- 2. Screenshots Upload & Management ---------- */
  function loadScreenshots() {
    var listEl = document.getElementById("admin-screenshots-list");
    client.from("screenshots").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false })
      .then(function (res) {
        if (res.error) return;
        var rows = res.data || [];
        var stat = document.getElementById("stat-shots-count");
        if (stat) stat.textContent = String(rows.length);
        if (!listEl) return;
        if (!rows.length) {
          listEl.innerHTML = '<p class="text-muted mb-0">No screenshots uploaded yet. Upload your first real Windows capture above!</p>';
          return;
        }
        listEl.innerHTML = rows.map(function (r) {
          return '<div class="admin-card" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:12px;">' +
            '<img src="' + escapeHtml(r.public_url) + '" alt="' + escapeHtml(r.title_en) + '" style="width:140px;height:88px;object-fit:cover;border-radius:8px;border:1px solid #CBD5E1;" />' +
            '<div style="flex:1;min-width:200px;"><strong>' + escapeHtml(r.title_en) + '</strong> ' +
            (r.is_dashboard_hero ? '<span class="badge badge-blue">Hero Dashboard</span>' : '') +
            '<div class="text-muted" style="font-size:0.85rem;">Category: ' + escapeHtml(r.category) + ' &bull; ' + escapeHtml(r.description || "") + '</div></div>' +
            '<button type="button" class="btn btn-outline btn-sm" data-del-shot="' + escapeHtml(r.id) + '" data-shot-path="' + escapeHtml(r.storage_path) + '">Delete</button></div>';
        }).join("");

        listEl.querySelectorAll("[data-del-shot]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            if (!confirm("Delete this screenshot permanently?")) return;
            var id = btn.getAttribute("data-del-shot");
            var sp = btn.getAttribute("data-shot-path");
            client.from("screenshots").delete().eq("id", id).then(function (delRes) {
              if (delRes.error) { alert(delRes.error.message); return; }
              if (sp) client.storage.from("screenshots").remove([sp]);
              loadScreenshots();
            });
          });
        });
      });
  }

  var shotForm = document.getElementById("form-upload-screenshot");
  if (shotForm) {
    shotForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var notice = document.getElementById("notice-screenshot");
      var fileInput = document.getElementById("shot-file");
      var file = fileInput.files && fileInput.files[0];
      var titleEn = document.getElementById("shot-title-en").value.trim();
      var titleHi = document.getElementById("shot-title-hi").value.trim();
      var desc = document.getElementById("shot-desc").value.trim();
      var category = document.getElementById("shot-category").value;
      var isHero = document.getElementById("shot-is-hero").checked;
      var btn = shotForm.querySelector('button[type="submit"]');

      if (!file) { showAlert(notice, "warning", "Please choose a PNG, JPEG, or WebP screenshot file."); return; }
      if (file.size > 10 * 1024 * 1024) { showAlert(notice, "warning", "Image must be under 10 MB."); return; }
      if (titleEn.length < 2) { showAlert(notice, "warning", "Please enter a screenshot title."); return; }

      var storagePath = Date.now() + "-" + safeFilename(file.name);
      if (btn) { btn.disabled = true; btn.textContent = "Uploading..."; }

      client.storage.from("screenshots").upload(storagePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type
      }).then(function (upRes) {
        if (upRes.error) throw upRes.error;
        var pub = client.storage.from("screenshots").getPublicUrl(storagePath);
        return client.from("screenshots").insert({
          title_en: titleEn,
          title_hi: titleHi,
          description: desc,
          category: category,
          storage_path: storagePath,
          public_url: pub.data.publicUrl,
          is_dashboard_hero: isHero,
          is_published: true,
          created_by: currentUser ? currentUser.id : null
        });
      }).then(function (insRes) {
        if (insRes.error) throw insRes.error;
        shotForm.reset();
        showAlert(notice, "success", "Screenshot uploaded and live on the website!");
        loadScreenshots();
      }).catch(function (err) {
        showAlert(notice, "danger", "Upload failed: " + escapeHtml(err.message || err));
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = "Upload Screenshot"; }
      });
    });
  }

  /* ---------- 3. Software Releases (.EXE Upload OR External HTTPS URL) ---------- */
  function loadReleases() {
    var body = document.getElementById("admin-releases-tbody");
    client.from("releases").select("*").order("created_at", { ascending: false }).then(function (res) {
      if (res.error) return;
      var rows = res.data || [];
      var current = rows.find(function (r) { return r.is_current; });
      var stat = document.getElementById("stat-version");
      if (stat) stat.textContent = current ? ("v" + current.version) : "Unpublished";
      if (!body) return;
      if (!rows.length) {
        body.innerHTML = '<tr><td colspan="5" class="text-muted">No Windows EXE releases published yet.</td></tr>';
        return;
      }
      body.innerHTML = rows.map(function (r) {
        return '<tr>' +
          '<td><strong>' + escapeHtml(r.version) + '</strong></td>' +
          '<td>' + escapeHtml(r.file_name) + '<br/><span class="text-muted" style="font-size:0.8rem;">' + escapeHtml(r.file_size || "") + '</span></td>' +
          '<td>' + escapeHtml(r.release_date) + '</td>' +
          '<td>' + (r.is_current ? '<span class="badge badge-success">Current Live</span>' : '<span class="badge badge-blue">Archived</span>') + '</td>' +
          '<td><a href="' + escapeHtml(r.download_url) + '" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Link</a> ' +
          '<button type="button" class="btn btn-outline btn-sm" data-del-rel="' + escapeHtml(r.id) + '" data-rel-path="' + escapeHtml(r.storage_path || "") + '">Delete</button></td></tr>';
      }).join("");

      body.querySelectorAll("[data-del-rel]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (!confirm("Delete this release?")) return;
          var id = btn.getAttribute("data-del-rel");
          var sp = btn.getAttribute("data-rel-path");
          client.from("releases").delete().eq("id", id).then(function (delRes) {
            if (delRes.error) { alert(delRes.error.message); return; }
            if (sp) client.storage.from("releases").remove([sp]);
            loadReleases();
          });
        });
      });
    });
  }

  var relForm = document.getElementById("form-publish-release");
  if (relForm) {
    relForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var notice = document.getElementById("notice-release");
      var version = document.getElementById("rel-version").value.trim();
      var fileInput = document.getElementById("rel-file");
      var file = fileInput.files && fileInput.files[0];
      var externalUrl = document.getElementById("rel-external-url").value.trim();
      var fileSizeInput = document.getElementById("rel-file-size").value.trim();
      var sha256 = document.getElementById("rel-sha256").value.trim();
      var notes = document.getElementById("rel-notes").value.trim();
      var setCurrent = document.getElementById("rel-is-current").checked;
      var btn = relForm.querySelector('button[type="submit"]');

      if (!version) { showAlert(notice, "warning", "Please enter a version number (e.g. 1.0.0)."); return; }
      if (!file && !externalUrl) { showAlert(notice, "warning", "Either upload an .EXE file (max 50 MB) or paste an external HTTPS download link."); return; }
      if (!file && !/^https:\/\//i.test(externalUrl)) { showAlert(notice, "warning", "External download link must start with https://"); return; }
      if (file && file.size > 50 * 1024 * 1024) { showAlert(notice, "warning", "Direct upload limit on Supabase Free Tier is 50 MB. For larger installers, upload to GitHub Releases and paste the https:// link below."); return; }

      if (btn) { btn.disabled = true; btn.textContent = "Publishing..."; }

      var proceedInsert = function (downloadUrl, storagePath, finalFileName, finalSize) {
        var resetStep = setCurrent
          ? client.from("releases").update({ is_current: false }).eq("is_current", true)
          : Promise.resolve({ error: null });

        return resetStep.then(function () {
          return client.from("releases").insert({
            version: version,
            file_name: finalFileName,
            file_size: finalSize,
            release_date: new Date().toISOString().slice(0, 10),
            sha256: sha256,
            storage_path: storagePath,
            download_url: downloadUrl,
            release_notes: notes,
            is_current: setCurrent,
            created_by: currentUser ? currentUser.id : null
          });
        });
      };

      var task = file
        ? (function () {
            var sp = "v" + safeFilename(version) + "-" + safeFilename(file.name);
            return client.storage.from("releases").upload(sp, file, {
              cacheControl: "3600",
              upsert: true,
              contentType: file.type || "application/octet-stream"
            }).then(function (upRes) {
              if (upRes.error) throw upRes.error;
              var pub = client.storage.from("releases").getPublicUrl(sp);
              return proceedInsert(pub.data.publicUrl, sp, file.name, fileSizeInput || formatBytes(file.size));
            });
          })()
        : proceedInsert(externalUrl, null, externalUrl.split("/").pop() || "DukaanHisab-Setup.exe", fileSizeInput || "See installer");

      task.then(function (insRes) {
        if (insRes && insRes.error) throw insRes.error;
        relForm.reset();
        showAlert(notice, "success", "Release published! The Download page button is now live.");
        loadReleases();
      }).catch(function (err) {
        showAlert(notice, "danger", "Publish failed: " + escapeHtml(err.message || err));
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = "Publish Release"; }
      });
    });
  }

  /* ---------- 4. FAQs Management ---------- */
  function loadFaqs() {
    var body = document.getElementById("admin-faqs-tbody");
    client.from("faqs").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true })
      .then(function (res) {
        if (res.error || !body) return;
        var rows = res.data || [];
        if (!rows.length) {
          body.innerHTML = '<tr><td colspan="3" class="text-muted">No FAQs added yet.</td></tr>';
          return;
        }
        body.innerHTML = rows.map(function (f) {
          return '<tr><td><strong>' + escapeHtml(f.question) + '</strong><br/><span class="text-muted" style="font-size:0.84rem;">' + escapeHtml(f.answer) + '</span></td>' +
            '<td><span class="badge ' + (f.is_published ? "badge-success" : "badge-warning") + '">' + (f.is_published ? "Published" : "Hidden") + '</span></td>' +
            '<td><button type="button" class="btn btn-outline btn-sm" data-del-faq="' + escapeHtml(f.id) + '">Delete</button></td></tr>';
        }).join("");

        body.querySelectorAll("[data-del-faq]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            if (!confirm("Delete this FAQ?")) return;
            client.from("faqs").delete().eq("id", btn.getAttribute("data-del-faq")).then(function () { loadFaqs(); });
          });
        });
      });
  }

  var faqForm = document.getElementById("form-add-faq");
  if (faqForm) {
    faqForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var notice = document.getElementById("notice-faq");
      var q = document.getElementById("faq-q").value.trim();
      var a = document.getElementById("faq-a").value.trim();
      if (q.length < 4 || a.length < 4) { showAlert(notice, "warning", "Please enter both question and answer."); return; }
      client.from("faqs").insert({ question: q, answer: a, is_published: true }).then(function (res) {
        if (res.error) { showAlert(notice, "danger", escapeHtml(res.error.message)); return; }
        faqForm.reset();
        showAlert(notice, "success", "FAQ added!");
        loadFaqs();
      });
    });
  }

  /* ---------- 5. Support Messages (Private) ---------- */
  function loadMessages() {
    var body = document.getElementById("admin-messages-tbody");
    client.from("contact_messages").select("*").order("created_at", { ascending: false }).then(function (res) {
      if (res.error) return;
      var rows = res.data || [];
      var stat = document.getElementById("stat-messages-count");
      var unread = rows.filter(function (m) { return m.status === "new"; }).length;
      if (stat) stat.textContent = String(unread) + " new";
      if (!body) return;
      if (!rows.length) {
        body.innerHTML = '<tr><td colspan="4" class="text-muted">No support messages received yet.</td></tr>';
        return;
      }
      body.innerHTML = rows.map(function (m) {
        return '<tr><td><strong>' + escapeHtml(m.name) + '</strong><br/><a href="mailto:' + escapeHtml(m.email) + '" style="font-size:0.82rem;">' + escapeHtml(m.email) + '</a></td>' +
          '<td><strong>' + escapeHtml(m.subject) + '</strong><br/><span class="text-muted" style="font-size:0.84rem;">' + escapeHtml(m.message) + '</span></td>' +
          '<td style="font-size:0.82rem;">' + escapeHtml((m.created_at || "").slice(0, 10)) + '</td>' +
          '<td><select class="form-control" style="padding:4px 8px;font-size:0.8rem;" data-msg-status="' + escapeHtml(m.id) + '">' +
          '<option value="new"' + (m.status === "new" ? " selected" : "") + '>new</option>' +
          '<option value="read"' + (m.status === "read" ? " selected" : "") + '>read</option>' +
          '<option value="resolved"' + (m.status === "resolved" ? " selected" : "") + '>resolved</option></select></td></tr>';
      }).join("");

      body.querySelectorAll("[data-msg-status]").forEach(function (sel) {
        sel.addEventListener("change", function () {
          client.from("contact_messages").update({ status: sel.value }).eq("id", sel.getAttribute("data-msg-status"))
            .then(function () { loadMessages(); });
        });
      });
    });
  }

  /* ---------- 6. Orders & Licenses (Private) ---------- */
  function loadOrders() {
    var body = document.getElementById("admin-orders-tbody");
    client.from("orders").select("*").order("created_at", { ascending: false }).then(function (res) {
      if (res.error) return;
      var rows = res.data || [];
      var stat = document.getElementById("stat-orders-count");
      if (stat) stat.textContent = String(rows.length);
      if (!body) return;
      if (!rows.length) {
        body.innerHTML = '<tr><td colspan="4" class="text-muted">No orders yet. Connect payment webhook to populate verified orders.</td></tr>';
        return;
      }
      body.innerHTML = rows.map(function (o) {
        return '<tr><td><code>' + escapeHtml(o.order_ref) + '</code></td><td>' + escapeHtml(o.customer_name) + '<br/><span class="text-muted" style="font-size:0.8rem;">' + escapeHtml(o.customer_email) + '</span></td>' +
          '<td><span class="badge badge-blue">' + escapeHtml(o.payment_status) + '</span></td>' +
          '<td>' + escapeHtml(o.amount_inr != null ? ("\u20B9" + o.amount_inr) : "-") + '</td></tr>';
      }).join("");
    });
  }

  function loadLicenses() {
    var body = document.getElementById("admin-licenses-tbody");
    client.from("license_keys").select("*").order("created_at", { ascending: false }).then(function (res) {
      if (res.error || !body) return;
      var rows = res.data || [];
      if (!rows.length) {
        body.innerHTML = '<tr><td colspan="3" class="text-muted">No license keys stored yet.</td></tr>';
        return;
      }
      body.innerHTML = rows.map(function (k) {
        return '<tr><td><code>' + escapeHtml(k.key_prefix) + '****</code></td><td>' + escapeHtml(k.assigned_email || "-") + '</td>' +
          '<td><span class="badge badge-blue">' + escapeHtml(k.status) + '</span></td></tr>';
      }).join("");
    });
  }
})();
