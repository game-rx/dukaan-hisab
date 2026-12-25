/**
 * Dukaan Hisab — Reusable Header & Footer Component Renderer
 * Works identically on HTTP servers and direct file:// preview.
 */
(function () {
  const cfg = window.DUKAAN_HISAB_CONFIG || {
    brand: {
      name: "Dukaan Hisab",
      developer: "Alfa K Developer Group",
      email: "dukaanhisaab@gmail.com",
      copyrightYear: "2026"
    }
  };

  function currentPage() {
    const path = window.location.pathname.split("/").pop();
    return path === "" ? "index.html" : path.toLowerCase();
  }

  function isActive(file) {
    return currentPage() === file.toLowerCase() ? " active" : "";
  }

  function headerMarkup() {
    return `
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <header class="site-header" id="site-header">
      <div class="container header-inner">
        <a href="index.html" class="brand-link" aria-label="${cfg.brand.name} Home">
          <img src="assets/images/logo.svg" alt="${cfg.brand.name} by ${cfg.brand.developer}" class="brand-logo" width="212" height="46" />
        </a>

        <nav class="main-nav" aria-label="Primary Navigation">
          <a href="index.html" class="nav-link${isActive("index.html")}">
            <span class="lang-en">Home</span><span class="lang-hi">होम</span>
          </a>
          <a href="features.html" class="nav-link${isActive("features.html")}">
            <span class="lang-en">Features</span><span class="lang-hi">फ़ीचर्स</span>
          </a>

          <div class="nav-dropdown">
            <button type="button" class="nav-dropdown-toggle" aria-expanded="false" aria-haspopup="true">
              <span class="lang-en">Product</span><span class="lang-hi">सॉफ़्टवेयर</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <div class="nav-dropdown-menu" role="menu">
              <a href="screenshots.html" class="${isActive("screenshots.html").trim()}" role="menuitem"><span class="lang-en">Software Screenshots</span><span class="lang-hi">स्क्रीनशॉट्स</span></a>
              <a href="demo.html" class="${isActive("demo.html").trim()}" role="menuitem"><span class="lang-en">Software Demo</span><span class="lang-hi">डेमो वीडियो</span></a>
              <a href="system-requirements.html" class="${isActive("system-requirements.html").trim()}" role="menuitem"><span class="lang-en">System Requirements</span><span class="lang-hi">सिस्टम आवश्यकताएँ</span></a>
              <a href="download.html" class="${isActive("download.html").trim()}" role="menuitem"><span class="lang-en">Download (Windows)</span><span class="lang-hi">डाउनलोड (Windows)</span></a>
            </div>
          </div>

          <a href="pricing.html" class="nav-link${isActive("pricing.html")}">
            <span class="lang-en">Pricing</span><span class="lang-hi">मूल्य</span>
          </a>
          <a href="download.html" class="nav-link${isActive("download.html")}">
            <span class="lang-en">Download</span><span class="lang-hi">डाउनलोड</span>
          </a>

          <div class="nav-dropdown">
            <button type="button" class="nav-dropdown-toggle" aria-expanded="false" aria-haspopup="true">
              <span class="lang-en">Support</span><span class="lang-hi">सहायता</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <div class="nav-dropdown-menu" role="menu">
              <a href="about.html" class="${isActive("about.html").trim()}" role="menuitem"><span class="lang-en">About Us</span><span class="lang-hi">हमारे बारे में</span></a>
              <a href="faq.html" class="${isActive("faq.html").trim()}" role="menuitem"><span class="lang-en">FAQ</span><span class="lang-hi">सामान्य प्रश्न (FAQ)</span></a>
              <a href="contact.html" class="${isActive("contact.html").trim()}" role="menuitem"><span class="lang-en">Contact Us</span><span class="lang-hi">संपर्क करें</span></a>
            </div>
          </div>
        </nav>

        <div class="header-actions">
          <div class="lang-switch" role="group" aria-label="Language switcher">
            <button type="button" class="lang-btn" data-set-lang="en">EN</button>
            <button type="button" class="lang-btn" data-set-lang="hi">हिंदी</button>
          </div>
          <a href="admin/index.html" class="btn btn-outline btn-sm btn-header-buy" title="Authorized Team Login">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span class="lang-en">Team Login</span><span class="lang-hi">टीम लॉगिन</span>
          </a>
          <a href="buy.html" class="btn btn-primary btn-sm btn-header-buy">
            <span class="lang-en">Buy Now</span><span class="lang-hi">खरीदें</span>
          </a>
          <button type="button" class="hamburger" id="mobile-menu-open" aria-label="Open navigation menu" aria-controls="mobile-drawer" aria-expanded="false">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
        </div>
      </div>
    </header>

    <div class="mobile-drawer" id="mobile-drawer" aria-hidden="true">
      <div class="mobile-drawer-panel" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
        <div class="mobile-drawer-header">
          <img src="assets/images/logo.svg" alt="${cfg.brand.name}" height="38" />
          <button type="button" class="drawer-close" id="mobile-menu-close" aria-label="Close navigation menu">&times;</button>
        </div>

        <div class="lang-switch" style="align-self:flex-start;" role="group" aria-label="Language switcher">
          <button type="button" class="lang-btn" data-set-lang="en">English</button>
          <button type="button" class="lang-btn" data-set-lang="hi">हिंदी</button>
        </div>

        <div class="mobile-nav-group">
          <div class="mobile-nav-label">Main</div>
          <a href="index.html" class="mobile-nav-link${isActive("index.html")}">Home / होम</a>
          <a href="about.html" class="mobile-nav-link${isActive("about.html")}">About Us / हमारे बारे में</a>
          <a href="features.html" class="mobile-nav-link${isActive("features.html")}">Software Features / फ़ीचर्स</a>
          <a href="screenshots.html" class="mobile-nav-link${isActive("screenshots.html")}">Screenshots / स्क्रीनशॉट्स</a>
          <a href="demo.html" class="mobile-nav-link${isActive("demo.html")}">Software Demo / डेमो</a>
        </div>

        <div class="mobile-nav-group">
          <div class="mobile-nav-label">Purchase &amp; Setup</div>
          <a href="pricing.html" class="mobile-nav-link${isActive("pricing.html")}">Pricing / मूल्य</a>
          <a href="buy.html" class="mobile-nav-link${isActive("buy.html")}">Buy Software / खरीदें</a>
          <a href="download.html" class="mobile-nav-link${isActive("download.html")}">Download (EXE) / डाउनलोड</a>
          <a href="system-requirements.html" class="mobile-nav-link${isActive("system-requirements.html")}">System Requirements</a>
        </div>

        <div class="mobile-nav-group">
          <div class="mobile-nav-label">Support &amp; Legal</div>
          <a href="faq.html" class="mobile-nav-link${isActive("faq.html")}">FAQ / सामान्य प्रश्न</a>
          <a href="contact.html" class="mobile-nav-link${isActive("contact.html")}">Contact Us / संपर्क</a>
          <a href="privacy-policy.html" class="mobile-nav-link${isActive("privacy-policy.html")}">Privacy Policy</a>
          <a href="terms.html" class="mobile-nav-link${isActive("terms.html")}">Terms &amp; Conditions</a>
          <a href="refund-policy.html" class="mobile-nav-link${isActive("refund-policy.html")}">Refund &amp; Cancellation Policy</a>
          <a href="license-agreement.html" class="mobile-nav-link${isActive("license-agreement.html")}">License Agreement</a>
        </div>

        <div style="margin-top:auto;padding-top:12px;display:flex;flex-direction:column;gap:8px;">
          <a href="buy.html" class="btn btn-primary" style="width:100%;">Buy Software</a>
          <a href="admin/index.html" class="btn btn-outline btn-sm" style="width:100%;">Team Login (Admin)</a>
        </div>
      </div>
    </div>`;
  }

  function footerMarkup() {
    return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" aria-label="${cfg.brand.name} Home">
              <img src="assets/images/logo-light.svg" alt="${cfg.brand.name}" height="44" />
            </a>
            <p>
              <span class="lang-en">Smart Billing &amp; Business Management Desktop Software for Windows, developed by ${cfg.brand.developer}. One-Time Payment with Lifetime License.</span>
              <span class="lang-hi">${cfg.brand.developer} द्वारा विकसित Windows के लिए स्मार्ट बिलिंग और बिज़नेस मैनेजमेंट डेस्कटॉप सॉफ़्टवेयर। वन-टाइम पेमेंट और लाइफटाइम लाइसेंस।</span>
            </p>
            <p style="margin-top:12px;font-size:0.86rem;color:#CBD5E1;">
              <strong>Official Email:</strong>
              <a href="mailto:${cfg.brand.email}" style="color:#93C5FD;">${cfg.brand.email}</a>
            </p>
          </div>

          <div>
            <h4><span class="lang-en">Software</span><span class="lang-hi">सॉफ़्टवेयर</span></h4>
            <ul class="footer-links">
              <li><a href="index.html">Home</a></li>
              <li><a href="features.html">Software Features</a></li>
              <li><a href="screenshots.html">Screenshots</a></li>
              <li><a href="demo.html">Software Demo</a></li>
              <li><a href="pricing.html">Pricing</a></li>
              <li><a href="download.html">Download (Windows EXE)</a></li>
              <li><a href="system-requirements.html">System Requirements</a></li>
            </ul>
          </div>

          <div>
            <h4><span class="lang-en">Company &amp; Support</span><span class="lang-hi">कंपनी एवं सहायता</span></h4>
            <ul class="footer-links">
              <li><a href="about.html">About Us</a></li>
              <li><a href="buy.html">Buy Software</a></li>
              <li><a href="faq.html">FAQ</a></li>
              <li><a href="contact.html">Contact Us</a></li>
              <li><a href="admin/index.html">Team Login</a></li>
            </ul>
          </div>

          <div>
            <h4><span class="lang-en">Legal Policies</span><span class="lang-hi">कानूनी नीतियाँ</span></h4>
            <ul class="footer-links">
              <li><a href="privacy-policy.html">Privacy Policy</a></li>
              <li><a href="terms.html">Terms &amp; Conditions</a></li>
              <li><a href="refund-policy.html">Refund &amp; Cancellation Policy</a></li>
              <li><a href="license-agreement.html">License Agreement</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <div>&copy; ${cfg.brand.copyrightYear} ${cfg.brand.name} &mdash; Developed by ${cfg.brand.developer}. All rights reserved.</div>
          <div>Windows Desktop Software (EXE) &bull; Lifetime License Model</div>
        </div>
      </div>
    </footer>`;
  }

  const headerSlot = document.getElementById("site-header-slot");
  const footerSlot = document.getElementById("site-footer-slot");
  if (headerSlot) headerSlot.outerHTML = headerMarkup();
  if (footerSlot) footerSlot.outerHTML = footerMarkup();
})();
