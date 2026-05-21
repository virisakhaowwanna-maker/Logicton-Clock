// Alarm sound helpers — list audio files from the device's /Alarms folder
// via @capacitor/filesystem and play them via HTMLAudioElement.
//
// The Capacitor Filesystem plugin handles the platform-specific permission
// shape (READ_MEDIA_AUDIO on Android 13+, READ_EXTERNAL_STORAGE on 12-) so
// we just need `publicStorage` to come back granted.
//
// Audio file paths returned by readdir come back as file:// URIs that the
// WebView refuses to load directly; AlarmSounds.toWebSrc() routes them
// through Capacitor's protocol bridge (`http://localhost/_capacitor_file_/...`).

const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i;

const AlarmSounds = {
  available: function () {
    return !!(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem);
  },

  list: function () {
    if (!AlarmSounds.available()) {
      return Promise.reject(makeErr("ต้องรันในแอป (Filesystem plugin ไม่พร้อม)", "NO_PLUGIN"));
    }
    const Filesystem = Capacitor.Plugins.Filesystem;

    return Filesystem.checkPermissions().then(function (perm) {
      if (perm && perm.publicStorage === "granted") return perm;
      return Filesystem.requestPermissions();
    }).then(function (perm) {
      if (!perm || perm.publicStorage !== "granted") {
        throw makeErr("ปฏิเสธสิทธิ์เข้าถึงไฟล์เสียง", "DENIED");
      }
      return Filesystem.readdir({
        path: "Alarms",
        directory: "EXTERNAL_STORAGE",
      });
    }).then(function (result) {
      const files = (result && result.files) || [];
      return files
        .filter(function (f) {
          // type may be "file"/"directory" on newer plugin versions, or
          // undefined on older builds — treat missing type as file too.
          const isFile = f.type === "file" || !f.type;
          return isFile && AUDIO_EXT_RE.test(f.name);
        })
        .sort(function (a, b) { return a.name.localeCompare(b.name); })
        .map(function (f) {
          return { name: f.name, uri: f.uri || f.name, size: f.size || 0 };
        });
    }).catch(function (err) {
      const msg = (err && err.message) || String(err);
      if (err && err.code) throw err;
      if (/does not exist|no such file|ENOENT/i.test(msg)) {
        throw makeErr("ไม่พบโฟลเดอร์ /storage/emulated/0/Alarms — เพิ่มไฟล์เสียงในโฟลเดอร์นี้ก่อน", "NOT_FOUND");
      }
      throw makeErr(msg, "ERROR");
    });
  },

  toWebSrc: function (uri) {
    if (!uri) return "";
    if (window.Capacitor && Capacitor.convertFileSrc) {
      return Capacitor.convertFileSrc(uri);
    }
    return uri;
  },

  filename: function (uri) {
    if (!uri) return "";
    return decodeURIComponent(String(uri).split("/").pop() || "");
  },
};

function makeErr(message, code) {
  const e = new Error(message);
  e.code = code;
  return e;
}

// =========== Sound picker modal ===========
function SoundPicker({ initial, onSelect, onClose }) {
  const [status, setStatus] = React.useState("loading");
  const [files, setFiles] = React.useState([]);
  const [errorMsg, setErrorMsg] = React.useState("");
  const [playing, setPlaying] = React.useState(null); // uri being previewed
  const audioRef = React.useRef(null);

  const stopPreview = React.useCallback(function () {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlaying(null);
  }, []);

  const load = React.useCallback(function () {
    setStatus("loading");
    setErrorMsg("");
    AlarmSounds.list().then(function (list) {
      setFiles(list);
      setStatus(list.length === 0 ? "empty" : "ok");
    }).catch(function (err) {
      setErrorMsg(err.message || String(err));
      if (err.code === "DENIED") setStatus("denied");
      else if (err.code === "NOT_FOUND") setStatus("notfound");
      else setStatus("error");
    });
  }, []);

  React.useEffect(function () {
    load();
    return stopPreview;
  }, [load, stopPreview]);

  const togglePreview = function (f) {
    if (playing === f.uri) {
      stopPreview();
      return;
    }
    stopPreview();
    const audio = new Audio(AlarmSounds.toWebSrc(f.uri));
    audio.addEventListener("ended", function () { setPlaying(null); });
    audio.play().catch(function (err) {
      console.error("preview play failed:", err);
      setPlaying(null);
    });
    audioRef.current = audio;
    setPlaying(f.uri);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={function (e) { e.stopPropagation(); }} style={{ width: 560, maxHeight: "80%" }}>
        <div className="modal-header">
          <h2><Icon name="music" size={18} /> เลือกเสียงปลุก · Alarm sound</h2>
          <button className="btn ghost" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="modal-body" style={{ gap: 12 }}>
          <div style={{ fontSize: 12, color: "var(--text-mute)" }}>
            จาก <code>/storage/emulated/0/Alarms/</code>
          </div>

          {status === "loading" && (
            <div style={{ padding: 30, textAlign: "center", color: "var(--text-dim)" }}>
              กำลังโหลด...
            </div>
          )}

          {status === "denied" && (
            <div style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ color: "var(--text)" }}>ปฏิเสธสิทธิ์ · Permission denied</div>
              <div style={{ fontSize: 13, color: "var(--text-dim)", maxWidth: 400, alignSelf: "center", lineHeight: 1.5 }}>
                {errorMsg}<br />
                ไปที่ Settings → Apps → Logicton Clock → Permissions → Music and audio เพื่อเปิดสิทธิ์
              </div>
              <button className="btn primary" onClick={load} style={{ alignSelf: "center" }}>
                <Icon name="repeat" size={14} /> ลองใหม่
              </button>
            </div>
          )}

          {status === "notfound" && (
            <div style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ color: "var(--text)" }}>ไม่พบโฟลเดอร์ Alarms</div>
              <div style={{ fontSize: 13, color: "var(--text-dim)", maxWidth: 400, alignSelf: "center", lineHeight: 1.5 }}>
                สร้างโฟลเดอร์ <code>/storage/emulated/0/Alarms/</code> แล้วใส่ไฟล์เสียง
                (.mp3 .wav .ogg .m4a .aac .flac) ในนั้น แล้วลองใหม่
              </div>
              <button className="btn primary" onClick={load} style={{ alignSelf: "center" }}>
                <Icon name="repeat" size={14} /> ลองใหม่
              </button>
            </div>
          )}

          {status === "empty" && (
            <div style={{ padding: 24, textAlign: "center", color: "var(--text-mute)", fontSize: 13 }}>
              โฟลเดอร์ Alarms ว่างเปล่า — ใส่ไฟล์ .mp3 / .wav / .ogg / .m4a / .aac / .flac แล้วลองใหม่
              <div style={{ marginTop: 12 }}>
                <button className="btn" onClick={load}><Icon name="repeat" size={14} /> รีโหลด</button>
              </div>
            </div>
          )}

          {status === "error" && (
            <div style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ color: "var(--text)" }}>เปิดไม่ได้ · Error</div>
              <div style={{ fontSize: 12, color: "var(--text-dim)", fontFamily: "var(--font-mono)", wordBreak: "break-all", maxWidth: 480, alignSelf: "center" }}>
                {errorMsg}
              </div>
              <button className="btn primary" onClick={load} style={{ alignSelf: "center" }}>ลองใหม่</button>
            </div>
          )}

          {status === "ok" && (
            <div className="list" style={{ overflow: "auto", paddingRight: 4 }}>
              {files.map(function (f) {
                const selected = initial === f.uri;
                const isPlaying = playing === f.uri;
                return (
                  <div key={f.uri} className={"list-item" + (selected ? " selected" : "")}>
                    <button
                      className="btn ghost"
                      onClick={function () { togglePreview(f); }}
                      title={isPlaying ? "หยุดเล่น" : "ฟังตัวอย่าง"}
                      style={{ flexShrink: 0 }}
                    >
                      <Icon name={isPlaying ? "x" : "play"} size={16} />
                    </button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, wordBreak: "break-all" }}>{f.name}</div>
                      <div style={{ fontSize: 12, color: "var(--text-mute)" }}>
                        {(f.size / 1024).toFixed(1)} KB{selected ? " · ปัจจุบัน" : ""}
                      </div>
                    </div>
                    <button
                      className={selected ? "btn" : "btn primary"}
                      onClick={function () { stopPreview(); onSelect(f); }}
                    >
                      {selected ? "เลือกแล้ว" : "เลือก"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

window.AlarmSounds = AlarmSounds;
window.SoundPicker = SoundPicker;
