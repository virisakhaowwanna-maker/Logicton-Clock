// Capture a single JPEG from the front camera and save it to
// /storage/emulated/0/Logicton/Attendance/. Used by both the alarm
// scheduler (auto-fire) and the manual "เช็คอินตอนนี้" button on Home.
//
// Camera frame:
//   navigator.mediaDevices.getUserMedia → <video> → <canvas> → toBlob → base64
//
// File write:
//   Capacitor.Plugins.Filesystem.writeFile with directory: 'EXTERNAL_STORAGE'.
//   On Android 11+ this requires the user to have granted "All files
//   access" once (Settings → Apps → Logicton Clock → Permissions). Write
//   failures are surfaced verbatim so the alarm overlay can guide the user.

const CHECKIN_FOLDER = "Logicton/Attendance";

const CheckInCapture = {
  available: function () {
    return !!(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem)
      && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  },

  // Promise-based capture so it composes with the alarm scheduler / Home
  // button without bringing async/await dependencies (still supported on
  // chrome69 target, but keeping the style consistent with the rest of
  // the app helps when reading the file end-to-end).
  capture: function () {
    return new Promise(function (resolve, reject) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        reject(new Error("Camera API not available"));
        return;
      }
      navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      }).then(function (stream) {
        const video = document.createElement("video");
        video.srcObject = stream;
        video.playsInline = true;
        video.muted = true;

        let settled = false;
        const cleanup = function () {
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        };
        const fail = function (err) {
          if (settled) return;
          settled = true;
          cleanup();
          reject(err);
        };

        const metaTimeout = setTimeout(function () {
          fail(new Error("Video metadata load timeout"));
        }, 6000);

        video.addEventListener("loadedmetadata", function () {
          clearTimeout(metaTimeout);
          const playP = video.play();
          if (playP && playP.catch) playP.catch(function () { /* ignored */ });
          // Brief delay so AE/AWB settle before grab.
          setTimeout(function () {
            if (settled) return;
            try {
              const w = video.videoWidth || 1280;
              const h = video.videoHeight || 720;
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext("2d");
              // Mirror so the saved selfie matches what the user saw in
              // the preview (un-mirror would flip text/IDs).
              ctx.translate(w, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(video, 0, 0, w, h);
              canvas.toBlob(function (blob) {
                if (!blob) { fail(new Error("canvas.toBlob returned null")); return; }
                const reader = new FileReader();
                reader.onload = function () {
                  if (settled) return;
                  settled = true;
                  cleanup();
                  const dataUrl = reader.result;
                  const comma = dataUrl.indexOf(",");
                  resolve({
                    base64: comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl,
                    width: w, height: h, size: blob.size, mime: "image/jpeg",
                  });
                };
                reader.onerror = function () { fail(new Error("FileReader failed")); };
                reader.readAsDataURL(blob);
              }, "image/jpeg", 0.85);
            } catch (err) {
              fail(err);
            }
          }, 350);
        });
      }).catch(reject);
    });
  },

  save: function (base64, options) {
    options = options || {};
    if (!window.Capacitor || !Capacitor.Plugins || !Capacitor.Plugins.Filesystem) {
      return Promise.reject(new Error("Filesystem plugin not available"));
    }
    const Filesystem = Capacitor.Plugins.Filesystem;
    const folder = options.folder || CHECKIN_FOLDER;
    const filename = options.filename || CheckInCapture.makeFilename();
    const path = folder + "/" + filename;

    // Helper: mkdir (ignore "already exists") then writeFile for a given directory.
    function tryWrite(dir) {
      return Filesystem.mkdir({ path: folder, directory: dir, recursive: true })
        .catch(function () { /* already exists — continue */ })
        .then(function () {
          return Filesystem.writeFile({ path: path, data: base64, directory: dir });
        })
        .then(function (result) {
          return { filename: filename, path: path, folder: folder, uri: result.uri, dir: dir };
        });
    }

    // Prefer public external storage (/storage/emulated/0/Logicton/Attendance).
    // Requires MANAGE_EXTERNAL_STORAGE ("All files access") on Android 11+.
    // If that fails (permission not granted), fall back to the app's own
    // external-files directory which needs no special permission.
    return tryWrite("EXTERNAL_STORAGE").catch(function () {
      return tryWrite("EXTERNAL");
    });
  },

  makeFilename: function () {
    const d = new Date();
    const p = function (n) { return String(n).padStart(2, "0"); };
    return "checkin_"
      + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate())
      + "_" + p(d.getHours()) + "-" + p(d.getMinutes()) + "-" + p(d.getSeconds())
      + ".jpg";
  },

  // Returns the same object as save() PLUS base64 so callers can
  // forward the raw JPEG data (e.g. to Google Drive) without re-reading the file.
  captureAndSave: function (options) {
    return CheckInCapture.capture().then(function (photo) {
      return CheckInCapture.save(photo.base64, options).then(function (result) {
        return Object.assign({}, result, { base64: photo.base64 });
      });
    });
  },
};

window.CheckInCapture = CheckInCapture;
