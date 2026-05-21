const CHECKIN_FOLDER = "Logicton/Attendance";
const CheckInCapture = {
  available: function() {
    return !!(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem) && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  },
  // Promise-based capture so it composes with the alarm scheduler / Home
  // button without bringing async/await dependencies (still supported on
  // chrome69 target, but keeping the style consistent with the rest of
  // the app helps when reading the file end-to-end).
  capture: function() {
    return new Promise(function(resolve, reject) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        reject(new Error("Camera API not available"));
        return;
      }
      navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      }).then(function(stream) {
        const video = document.createElement("video");
        video.srcObject = stream;
        video.playsInline = true;
        video.muted = true;
        let settled = false;
        const cleanup = function() {
          try {
            stream.getTracks().forEach(function(t) {
              t.stop();
            });
          } catch (e) {
          }
        };
        const fail = function(err) {
          if (settled) return;
          settled = true;
          cleanup();
          reject(err);
        };
        const metaTimeout = setTimeout(function() {
          fail(new Error("Video metadata load timeout"));
        }, 6e3);
        video.addEventListener("loadedmetadata", function() {
          clearTimeout(metaTimeout);
          const playP = video.play();
          if (playP && playP.catch) playP.catch(function() {
          });
          setTimeout(function() {
            if (settled) return;
            try {
              const w = video.videoWidth || 1280;
              const h = video.videoHeight || 720;
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext("2d");
              ctx.translate(w, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(video, 0, 0, w, h);
              canvas.toBlob(function(blob) {
                if (!blob) {
                  fail(new Error("canvas.toBlob returned null"));
                  return;
                }
                const reader = new FileReader();
                reader.onload = function() {
                  if (settled) return;
                  settled = true;
                  cleanup();
                  const dataUrl = reader.result;
                  const comma = dataUrl.indexOf(",");
                  resolve({
                    base64: comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl,
                    width: w,
                    height: h,
                    size: blob.size,
                    mime: "image/jpeg"
                  });
                };
                reader.onerror = function() {
                  fail(new Error("FileReader failed"));
                };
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
  save: function(base64, options) {
    options = options || {};
    if (!window.Capacitor || !Capacitor.Plugins || !Capacitor.Plugins.Filesystem) {
      return Promise.reject(new Error("Filesystem plugin not available"));
    }
    const Filesystem = Capacitor.Plugins.Filesystem;
    const folder = options.folder || CHECKIN_FOLDER;
    const filename = options.filename || CheckInCapture.makeFilename();
    const path = folder + "/" + filename;
    function tryWrite(dir) {
      return Filesystem.mkdir({ path: folder, directory: dir, recursive: true }).catch(function() {
      }).then(function() {
        return Filesystem.writeFile({ path, data: base64, directory: dir });
      }).then(function(result) {
        return { filename, path, folder, uri: result.uri, dir };
      });
    }
    return tryWrite("EXTERNAL_STORAGE").catch(function() {
      return tryWrite("EXTERNAL");
    });
  },
  makeFilename: function() {
    const d = /* @__PURE__ */ new Date();
    const p = function(n) {
      return String(n).padStart(2, "0");
    };
    return "checkin_" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "_" + p(d.getHours()) + "-" + p(d.getMinutes()) + "-" + p(d.getSeconds()) + ".jpg";
  },
  // Returns the same object as save() PLUS base64 so callers can
  // forward the raw JPEG data (e.g. to Google Drive) without re-reading the file.
  captureAndSave: function(options) {
    return CheckInCapture.capture().then(function(photo) {
      return CheckInCapture.save(photo.base64, options).then(function(result) {
        return Object.assign({}, result, { base64: photo.base64 });
      });
    });
  }
};
window.CheckInCapture = CheckInCapture;
