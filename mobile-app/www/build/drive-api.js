var _MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var _K_URL = "drive_webapp_url";
function _g(k) {
  try {
    return localStorage.getItem(k) || "";
  } catch (e) {
    return "";
  }
}
function _s(k, v) {
  try {
    localStorage.setItem(k, String(v));
  } catch (e) {
  }
}
function _d(k) {
  try {
    localStorage.removeItem(k);
  } catch (e) {
  }
}
var _listeners = [];
function _notify() {
  _listeners.forEach(function(f) {
    try {
      f();
    } catch (e) {
    }
  });
}
var DriveAPI = {
  isSignedIn: function() {
    return !!_g(_K_URL);
  },
  getEmail: function() {
    return _g(_K_URL) ? "Apps Script" : "";
  },
  getWebAppUrl: function() {
    return _g(_K_URL);
  },
  setWebAppUrl: function(url) {
    _s(_K_URL, url.trim());
    _notify();
  },
  signOut: function() {
    _d(_K_URL);
    _notify();
  },
  onAuthChange: function(fn) {
    _listeners.push(fn);
    return function() {
      _listeners = _listeners.filter(function(f) {
        return f !== fn;
      });
    };
  },
  // Verify the URL works (doGet returns { ok: true })
  testConnection: function(url) {
    var target = (url || _g(_K_URL)).trim();
    if (!target) return Promise.reject(new Error("URL \u0E27\u0E48\u0E32\u0E07\u0E40\u0E1B\u0E25\u0E48\u0E32 \xB7 URL is empty"));
    return fetch(target, { method: "GET", redirect: "follow" }).then(function(r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function(data) {
      if (!data.ok) throw new Error(data.error || "Script returned error");
      return data;
    });
  },
  // Upload base64 JPEG.  The Apps Script handles folder creation.
  uploadPhoto: function(base64, filename, date) {
    var url = _g(_K_URL);
    if (!url) return Promise.reject(new Error("Web App URL \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32"));
    var d = date || /* @__PURE__ */ new Date();
    var payload = {
      base64,
      filename,
      year: String(d.getFullYear()),
      month: _MONTHS[d.getMonth()],
      day: String(d.getDate()).padStart(2, "0"),
      period: d.getHours() < 12 ? "\u0E40\u0E0A\u0E49\u0E32" : "\u0E1A\u0E48\u0E32\u0E22"
    };
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload),
      redirect: "follow"
    }).then(function(r) {
      return r.json();
    }).then(function(data) {
      if (!data.ok) throw new Error(data.error || "Upload failed");
      return data;
    });
  },
  // No-ops kept for interface compatibility
  initDeepLinkListener: function() {
  },
  cancelDeviceAuth: function() {
  }
};
window.DriveAPI = DriveAPI;
