# Dukaan Hisab — Backend & Asset Integration Guide

**Developer:** Alfa K Developer Group  
**Official Email:** `dukaanhisaab@gmail.com`  
**Platform:** Windows Desktop Software (EXE)

This website is built with clean, fast HTML, CSS, and vanilla JavaScript. By design, it contains **zero fake prices, zero fake screenshots, zero fake download links, zero fake payment success messages, zero exposed API keys, and zero public developer financial data**.

---

## 1. Add Real Software Screenshots
1. Capture real screenshots from the Dukaan Hisab Windows application (PNG or WebP, recommended 16:10 or 16:9).
2. Place them inside `assets/images/screenshots/`.
3. Open [assets/js/site-config.js](assets/js/site-config.js) and set each item's `src` field, e.g.:
   ```js
   src: "assets/images/screenshots/dashboard.png"
   ```
   Setting `dashboard`'s `src` automatically updates the **Home Hero preview** AND the **Screenshots Gallery**.

## 2. Add the Official Demo Video
In `assets/js/site-config.js`:
```js
demo: {
  videoType: "youtube", // or "mp4"
  videoUrl: "https://www.youtube.com/embed/YOUR_VIDEO_ID",
  posterUrl: ""
}
```

## 3. Publish the Real Windows EXE Installer
1. Code-sign your Windows `.EXE` installer and generate its SHA-256 hash (`Get-FileHash DukaanHisab-Setup.exe -Algorithm SHA256`).
2. Host the file over HTTPS (e.g., S3, Cloudflare R2, GitHub Releases, or your CDN).
3. Update `release` in `assets/js/site-config.js`:
   ```js
   release: {
     isPublished: true,
     version: "1.0.0",
     releaseDate: "YYYY-MM-DD",
     fileName: "DukaanHisab-Setup.exe",
     fileSize: "XX.X MB",
     sha256: "ACTUAL_64_CHAR_HASH",
     downloadUrl: "https://downloads.yourdomain.com/DukaanHisab-Setup.exe"
   }
   ```
   The Download page button automatically activates once both `isPublished: true` and `downloadUrl` are set.

## 4. Announce Official Pricing
When ready, update `pricing` in `assets/js/site-config.js` (or serve it from your backend CMS).

## 5. Secure Backend Architecture (Required for Live Selling)
Never put secret keys or license-generation logic inside frontend JS. Implement these HTTPS backend endpoints (Node.js/Express, Python/FastAPI, PHP, or Supabase Edge Functions):

| Endpoint | Purpose | Auth |
| --- | --- | --- |
| `POST /api/orders/create` | Creates draft order record & initializes payment gateway order (Razorpay / Cashfree / Stripe). | Public (rate-limited) |
| `POST /api/payments/verify` | **Webhook-verified** payment confirmation; issues unique license key & triggers transactional email. | Gateway HMAC signature |
| `POST /api/contact` | Saves support inquiry & emails `dukaanhisaab@gmail.com`. | Public (rate-limited + CAPTCHA) |
| `POST /api/admin/auth/login` | Verifies hashed password + MFA and sets `HttpOnly; Secure; SameSite=Strict` session cookie. | Owner credentials |
| `GET /api/admin/orders` | Returns private orders, license logs, and internal financial metrics. | **Admin session only** |
| `POST /api/admin/licenses` | Generates/revokes license keys using server-side secret signing keys. | **Admin session only** |

## 6. Business Privacy Checklist
- Keep `admin/` behind server-side authentication and `noindex, nofollow`.
- Do not link `admin/index.html` from public navigation menus.
- Never return total sales, total revenue, total profit, or paid order counts from any unauthenticated public endpoint.
