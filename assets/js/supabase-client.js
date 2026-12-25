/**
 * Dukaan Hisab — Public Supabase REST Helpers & Shared Client
 * Uses ONLY the public publishable key; all access is enforced by Postgres RLS.
 */
(function () {
  var cfg = window.DUKAAN_HISAB_CONFIG || {};
  var sb = cfg.supabase || {};

  function headers(extra) {
    var h = {
      apikey: sb.publishableKey || "",
      "Content-Type": "application/json"
    };
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        h[k] = extra[k];
      });
    }
    return h;
  }

  function restGet(path) {
    if (!sb.url || !sb.publishableKey) {
      return Promise.reject(new Error("Supabase not configured"));
    }
    return fetch(sb.url + "/rest/v1/" + path, {
      method: "GET",
      headers: headers()
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }

  function restInsert(table, row) {
    if (!sb.url || !sb.publishableKey) {
      return Promise.reject(new Error("Supabase not configured"));
    }
    return fetch(sb.url + "/rest/v1/" + table, {
      method: "POST",
      headers: headers({ Prefer: "return=minimal" }),
      body: JSON.stringify(row)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          throw new Error(t || "HTTP " + res.status);
        });
      }
      return true;
    });
  }

  window.DH_API = {
    isConfigured: function () {
      return Boolean(sb.url && sb.publishableKey);
    },
    getSettings: function () {
      return restGet("site_settings?id=eq.1&select=software_name,developer_name,support_email,is_price_announced,price_inr,price_display_en,price_display_hi,demo_video_type,demo_video_url").then(function (rows) {
        return rows && rows[0] ? rows[0] : null;
      });
    },
    getScreenshots: function () {
      return restGet("screenshots?is_published=eq.true&order=sort_order.asc,created_at.desc&select=id,title_en,title_hi,description,category,public_url,is_dashboard_hero");
    },
    getCurrentRelease: function () {
      return restGet("releases?is_current=eq.true&order=created_at.desc&limit=1&select=id,version,file_name,file_size,release_date,sha256,download_url,release_notes").then(function (rows) {
        return rows && rows[0] ? rows[0] : null;
      });
    },
    getFaqs: function () {
      return restGet("faqs?is_published=eq.true&order=sort_order.asc,created_at.asc&select=id,question,answer");
    },
    submitContactMessage: function (payload) {
      return restInsert("contact_messages", {
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        status: "new"
      });
    }
  };
})();
