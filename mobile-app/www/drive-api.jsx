// Google Drive upload via Google Apps Script Web App
//
// No OAuth, no API key, no redirect URI.  The admin deploys a tiny
// Apps Script as a Web App ("Execute as: Me / Anyone can access") once.
// The kiosk then POSTs photos to that single URL; the script creates
// the dated folder hierarchy and saves each JPEG into the owner's Drive.
//
// ─── Admin Setup (one-time) ─────────────────────────────────────────────────
//  1. Create a folder anywhere in Google Drive.
//     Copy its ID from the URL:
//       https://drive.google.com/drive/folders/1BxYZ_FOLDER_ID_HERE
//                                               ^^^^^^^^^^^^^^^^^^
//  2. Go to script.google.com → New project
//     Paste the Apps Script code shown in the Drive tab of this app.
//     Change ROOT_FOLDER_ID to your folder ID.
//  3. Deploy → New deployment → Web app
//       Execute as : Me  (runs as the owner — no sign-in on the kiosk)
//       Who has access : Anyone  (or "Anyone, even anonymous" for personal accounts)
//  4. Authorise → Copy the Deployment URL (ends in /exec)
//  5. In this app → Drive tab → paste URL → Test → Save
// ────────────────────────────────────────────────────────────────────────────
//
// Folder structure created automatically:
//   [Your Drive folder] / {year} / {month(EN)} / {day(2-digit)} / เช้า | บ่าย

var _MONTHS = ["January","February","March","April","May","June",
               "July","August","September","October","November","December"];

var _K_URL = "drive_webapp_url";
function _g(k)   { try { return localStorage.getItem(k) || ""; } catch(e) { return ""; } }
function _s(k,v) { try { localStorage.setItem(k, String(v)); }   catch(e) {} }
function _d(k)   { try { localStorage.removeItem(k); }           catch(e) {} }

var _listeners = [];
function _notify() { _listeners.forEach(function(f) { try { f(); } catch(e) {} }); }

var DriveAPI = {

  isSignedIn:   function() { return !!_g(_K_URL); },
  getEmail:     function() { return _g(_K_URL) ? "Apps Script" : ""; },
  getWebAppUrl: function() { return _g(_K_URL); },

  setWebAppUrl: function(url) { _s(_K_URL, url.trim()); _notify(); },

  signOut: function() { _d(_K_URL); _notify(); },

  onAuthChange: function(fn) {
    _listeners.push(fn);
    return function() { _listeners = _listeners.filter(function(f) { return f !== fn; }); };
  },

  // Verify the URL works (doGet returns { ok: true })
  testConnection: function(url) {
    var target = (url || _g(_K_URL)).trim();
    if (!target) return Promise.reject(new Error("URL ว่างเปล่า · URL is empty"));
    return fetch(target, { method: "GET", redirect: "follow" })
      .then(function(r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function(data) {
        if (!data.ok) throw new Error(data.error || "Script returned error");
        return data;
      });
  },

  // Upload base64 JPEG.  The Apps Script handles folder creation.
  uploadPhoto: function(base64, filename, date) {
    var url = _g(_K_URL);
    if (!url) return Promise.reject(new Error("Web App URL ยังไม่ได้ตั้งค่า"));
    var d = date || new Date();
    var payload = {
      base64:   base64,
      filename: filename,
      year:     String(d.getFullYear()),
      month:    _MONTHS[d.getMonth()],
      day:      String(d.getDate()).padStart(2, "0"),
      period:   d.getHours() < 12 ? "เช้า" : "บ่าย",
    };
    return fetch(url, {
      method:  "POST",
      headers: { "Content-Type": "text/plain" },
      body:    JSON.stringify(payload),
      redirect: "follow",
    }).then(function(r) { return r.json(); })
      .then(function(data) {
        if (!data.ok) throw new Error(data.error || "Upload failed");
        return data;
      });
  },

  // No-ops kept for interface compatibility
  initDeepLinkListener: function() {},
  cancelDeviceAuth:     function() {},
};

window.DriveAPI = DriveAPI;
