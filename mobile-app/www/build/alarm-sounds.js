const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i;
const AlarmSounds = {
  available: function() {
    return !!(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem);
  },
  list: function() {
    if (!AlarmSounds.available()) {
      return Promise.reject(makeErr("\u0E15\u0E49\u0E2D\u0E07\u0E23\u0E31\u0E19\u0E43\u0E19\u0E41\u0E2D\u0E1B (Filesystem plugin \u0E44\u0E21\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21)", "NO_PLUGIN"));
    }
    const Filesystem = Capacitor.Plugins.Filesystem;
    return Filesystem.checkPermissions().then(function(perm) {
      if (perm && perm.publicStorage === "granted") return perm;
      return Filesystem.requestPermissions();
    }).then(function(perm) {
      if (!perm || perm.publicStorage !== "granted") {
        throw makeErr("\u0E1B\u0E0F\u0E34\u0E40\u0E2A\u0E18\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E40\u0E02\u0E49\u0E32\u0E16\u0E36\u0E07\u0E44\u0E1F\u0E25\u0E4C\u0E40\u0E2A\u0E35\u0E22\u0E07", "DENIED");
      }
      return Filesystem.readdir({
        path: "Alarms",
        directory: "EXTERNAL_STORAGE"
      });
    }).then(function(result) {
      const files = result && result.files || [];
      return files.filter(function(f) {
        const isFile = f.type === "file" || !f.type;
        return isFile && AUDIO_EXT_RE.test(f.name);
      }).sort(function(a, b) {
        return a.name.localeCompare(b.name);
      }).map(function(f) {
        return { name: f.name, uri: f.uri || f.name, size: f.size || 0 };
      });
    }).catch(function(err) {
      const msg = err && err.message || String(err);
      if (err && err.code) throw err;
      if (/does not exist|no such file|ENOENT/i.test(msg)) {
        throw makeErr("\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C /storage/emulated/0/Alarms \u2014 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E44\u0E1F\u0E25\u0E4C\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E43\u0E19\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E01\u0E48\u0E2D\u0E19", "NOT_FOUND");
      }
      throw makeErr(msg, "ERROR");
    });
  },
  toWebSrc: function(uri) {
    if (!uri) return "";
    if (window.Capacitor && Capacitor.convertFileSrc) {
      return Capacitor.convertFileSrc(uri);
    }
    return uri;
  },
  filename: function(uri) {
    if (!uri) return "";
    return decodeURIComponent(String(uri).split("/").pop() || "");
  }
};
function makeErr(message, code) {
  const e = new Error(message);
  e.code = code;
  return e;
}
function SoundPicker({ initial, onSelect, onClose }) {
  const [status, setStatus] = React.useState("loading");
  const [files, setFiles] = React.useState([]);
  const [errorMsg, setErrorMsg] = React.useState("");
  const [playing, setPlaying] = React.useState(null);
  const audioRef = React.useRef(null);
  const stopPreview = React.useCallback(function() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlaying(null);
  }, []);
  const load = React.useCallback(function() {
    setStatus("loading");
    setErrorMsg("");
    AlarmSounds.list().then(function(list) {
      setFiles(list);
      setStatus(list.length === 0 ? "empty" : "ok");
    }).catch(function(err) {
      setErrorMsg(err.message || String(err));
      if (err.code === "DENIED") setStatus("denied");
      else if (err.code === "NOT_FOUND") setStatus("notfound");
      else setStatus("error");
    });
  }, []);
  React.useEffect(function() {
    load();
    return stopPreview;
  }, [load, stopPreview]);
  const togglePreview = function(f) {
    if (playing === f.uri) {
      stopPreview();
      return;
    }
    stopPreview();
    const audio = new Audio(AlarmSounds.toWebSrc(f.uri));
    audio.addEventListener("ended", function() {
      setPlaying(null);
    });
    audio.play().catch(function(err) {
      console.error("preview play failed:", err);
      setPlaying(null);
    });
    audioRef.current = audio;
    setPlaying(f.uri);
  };
  return /* @__PURE__ */ React.createElement("div", { className: "modal-backdrop", onClick: onClose }, /* @__PURE__ */ React.createElement("div", { className: "modal", onClick: function(e) {
    e.stopPropagation();
  }, style: { width: 560, maxHeight: "80%" } }, /* @__PURE__ */ React.createElement("div", { className: "modal-header" }, /* @__PURE__ */ React.createElement("h2", null, /* @__PURE__ */ React.createElement(Icon, { name: "music", size: 18 }), " \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E1B\u0E25\u0E38\u0E01 \xB7 Alarm sound"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: onClose }, /* @__PURE__ */ React.createElement(Icon, { name: "x", size: 18 }))), /* @__PURE__ */ React.createElement("div", { className: "modal-body", style: { gap: 12 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "var(--text-mute)" } }, "\u0E08\u0E32\u0E01 ", /* @__PURE__ */ React.createElement("code", null, "/storage/emulated/0/Alarms/")), status === "loading" && /* @__PURE__ */ React.createElement("div", { style: { padding: 30, textAlign: "center", color: "var(--text-dim)" } }, "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E42\u0E2B\u0E25\u0E14..."), status === "denied" && /* @__PURE__ */ React.createElement("div", { style: { padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 } }, /* @__PURE__ */ React.createElement("div", { style: { color: "var(--text)" } }, "\u0E1B\u0E0F\u0E34\u0E40\u0E2A\u0E18\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C \xB7 Permission denied"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: "var(--text-dim)", maxWidth: 400, alignSelf: "center", lineHeight: 1.5 } }, errorMsg, /* @__PURE__ */ React.createElement("br", null), "\u0E44\u0E1B\u0E17\u0E35\u0E48 Settings \u2192 Apps \u2192 Logicton Clock \u2192 Permissions \u2192 Music and audio \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E1B\u0E34\u0E14\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C"), /* @__PURE__ */ React.createElement("button", { className: "btn primary", onClick: load, style: { alignSelf: "center" } }, /* @__PURE__ */ React.createElement(Icon, { name: "repeat", size: 14 }), " \u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48")), status === "notfound" && /* @__PURE__ */ React.createElement("div", { style: { padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 } }, /* @__PURE__ */ React.createElement("div", { style: { color: "var(--text)" } }, "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C Alarms"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: "var(--text-dim)", maxWidth: 400, alignSelf: "center", lineHeight: 1.5 } }, "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C ", /* @__PURE__ */ React.createElement("code", null, "/storage/emulated/0/Alarms/"), " \u0E41\u0E25\u0E49\u0E27\u0E43\u0E2A\u0E48\u0E44\u0E1F\u0E25\u0E4C\u0E40\u0E2A\u0E35\u0E22\u0E07 (.mp3 .wav .ogg .m4a .aac .flac) \u0E43\u0E19\u0E19\u0E31\u0E49\u0E19 \u0E41\u0E25\u0E49\u0E27\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48"), /* @__PURE__ */ React.createElement("button", { className: "btn primary", onClick: load, style: { alignSelf: "center" } }, /* @__PURE__ */ React.createElement(Icon, { name: "repeat", size: 14 }), " \u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48")), status === "empty" && /* @__PURE__ */ React.createElement("div", { style: { padding: 24, textAlign: "center", color: "var(--text-mute)", fontSize: 13 } }, "\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C Alarms \u0E27\u0E48\u0E32\u0E07\u0E40\u0E1B\u0E25\u0E48\u0E32 \u2014 \u0E43\u0E2A\u0E48\u0E44\u0E1F\u0E25\u0E4C .mp3 / .wav / .ogg / .m4a / .aac / .flac \u0E41\u0E25\u0E49\u0E27\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48", /* @__PURE__ */ React.createElement("div", { style: { marginTop: 12 } }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: load }, /* @__PURE__ */ React.createElement(Icon, { name: "repeat", size: 14 }), " \u0E23\u0E35\u0E42\u0E2B\u0E25\u0E14"))), status === "error" && /* @__PURE__ */ React.createElement("div", { style: { padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 } }, /* @__PURE__ */ React.createElement("div", { style: { color: "var(--text)" } }, "\u0E40\u0E1B\u0E34\u0E14\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \xB7 Error"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "var(--text-dim)", fontFamily: "var(--font-mono)", wordBreak: "break-all", maxWidth: 480, alignSelf: "center" } }, errorMsg), /* @__PURE__ */ React.createElement("button", { className: "btn primary", onClick: load, style: { alignSelf: "center" } }, "\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48")), status === "ok" && /* @__PURE__ */ React.createElement("div", { className: "list", style: { overflow: "auto", paddingRight: 4 } }, files.map(function(f) {
    const selected = initial === f.uri;
    const isPlaying = playing === f.uri;
    return /* @__PURE__ */ React.createElement("div", { key: f.uri, className: "list-item" + (selected ? " selected" : "") }, /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "btn ghost",
        onClick: function() {
          togglePreview(f);
        },
        title: isPlaying ? "\u0E2B\u0E22\u0E38\u0E14\u0E40\u0E25\u0E48\u0E19" : "\u0E1F\u0E31\u0E07\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07",
        style: { flexShrink: 0 }
      },
      /* @__PURE__ */ React.createElement(Icon, { name: isPlaying ? "x" : "play", size: 16 })
    ), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 500, wordBreak: "break-all" } }, f.name), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "var(--text-mute)" } }, (f.size / 1024).toFixed(1), " KB", selected ? " \xB7 \u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19" : "")), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: selected ? "btn" : "btn primary",
        onClick: function() {
          stopPreview();
          onSelect(f);
        }
      },
      selected ? "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E41\u0E25\u0E49\u0E27" : "\u0E40\u0E25\u0E37\u0E2D\u0E01"
    ));
  })))));
}
window.AlarmSounds = AlarmSounds;
window.SoundPicker = SoundPicker;
