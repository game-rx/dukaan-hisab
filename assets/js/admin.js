/**
 * Dukaan Hisab — Admin Panel UI Controller
 *
 * SECURITY RULE:
 * - Never put hardcoded admin usernames/passwords in frontend JavaScript.
 * - Never fake authentication or store sensitive tokens in localStorage.
 * - In production, authentication, session verification (HttpOnly Secure Cookie),
 *   order management, license key generation, and private analytics MUST execute
 *   exclusively on the HTTPS backend server.
 */
(function () {
  const cfg = window.DUKAAN_HISAB_CONFIG || {};
  const loginForm = document.getElementById("admin-login-form");
  const authFeedback = document.getElementById("admin-auth-feedback");
  const authScreen = document.getElementById("admin-auth-screen");
  const adminShell = document.getElementById("admin-shell");
  const previewBtn = document.getElementById("admin-ui-preview-btn");
  const logoutBtn = document.getElementById("admin-logout-btn");
  const sidebar = document.getElementById("admin-sidebar");
  const menuToggle = document.getElementById("admin-menu-toggle");
  const pageTitle = document.getElementById("admin-page-title");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const endpoint = (cfg.backend && cfg.backend.endpoints && cfg.backend.endpoints.adminLogin) || "/api/admin/auth/login";
      if (authFeedback) {
        authFeedback.style.display = "flex";
        authFeedback.className = "alert alert-warning mt-2";
        authFeedback.innerHTML = `
          <div>
            <strong>Server Authentication Required</strong><br/>
            This frontend does not store passwords or allow client-side sign-in. Connect an HTTPS backend implementing <code>POST ${endpoint}</code> with hashed credentials, MFA, and <code>HttpOnly</code> session cookies.
          </div>`;
      }
    });
  }

  // Allows the developer/owner to inspect the static admin layout design ONLY
  // with zero real data, zero fake sales/revenue numbers, and a persistent banner.
  if (previewBtn && authScreen && adminShell) {
    previewBtn.addEventListener("click", () => {
      authScreen.style.display = "none";
      adminShell.classList.add("unlocked");
    });
  }

  if (logoutBtn && authScreen && adminShell) {
    logoutBtn.addEventListener("click", () => {
      adminShell.classList.remove("unlocked");
      authScreen.style.display = "flex";
      if (sidebar) sidebar.classList.remove("open");
    });
  }

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-admin-tab");
      document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".admin-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      const panel = document.getElementById("panel-" + target);
      if (panel) panel.classList.add("active");
      if (pageTitle) pageTitle.textContent = btn.textContent.trim();
      if (sidebar) sidebar.classList.remove("open");
    });
  });

  // Prevent demo form submissions in static layout preview from claiming changes saved to DB
  document.querySelectorAll(".admin-preview-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const target = form.querySelector(".admin-form-notice");
      if (target) {
        target.style.display = "flex";
      }
    });
  });
})();
