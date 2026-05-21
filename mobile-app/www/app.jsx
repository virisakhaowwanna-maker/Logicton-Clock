// Logicton Clock — app shell + Home screen

const { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext } = React;

// =========== Global state context ===========
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

const DAY_NAMES_TH  = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const DAY_SHORT_EN  = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const DAY_NAMES_EN  = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const MONTH_TH      = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const MONTH_SHORT_EN = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const MONTH_FULL_EN  = ["January","February","March","April","May","June","July","August","September","October","November","December"];

// --date-scale values per dateSize option
const DATE_SCALE_MAP = { sm: 0.65, md: 1, lg: 1.7, xl: 2.8 };

const pad = (n) => String(n).padStart(2, "0");

// =========== Default app data ===========
// sound is a file URI returned by Filesystem.readdir from /Alarms; "" means
// no sound — the alarm still fires and shows the overlay (silent alarm),
// it just won't play audio until the user picks a sound in the editor.
const DEFAULT_ALARMS = [
  { id: 1, time: "09:00", label: "เริ่มงาน · Start work",       days: [1,2,3,4,5], enabled: true, sound: "", duration: 60 },
  { id: 2, time: "13:00", label: "กลับเข้างาน · Back to work",  days: [1,2,3,4,5], enabled: true, sound: "", duration: 60 },
  { id: 3, time: "15:30", label: "เลิกงาน · End of day",        days: [1,2,3,4,5], enabled: true, sound: "", duration: 60 },
];


// =========== Live clock hook ===========
// Reads the device's real system time. (The original mockup pinned this to
// a fixed demo timestamp; on a real device we just trust new Date().)
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 500);
    return () => clearInterval(id);
  }, []);
  return now;
}

// Reusable kiosk clock — also used in Settings preview
function KioskClock({ style, now, timeFormat = "24", preview = false }) {
  const hour = now.getHours();
  const minute = now.getMinutes();
  const second = now.getSeconds();
  const dispHour = timeFormat === "12" ? ((hour % 12) || 12) : hour;
  const ampm = hour < 12 ? "AM" : "PM";

  const day = now.getDay();
  const date = now.getDate();
  const month = now.getMonth();
  const yearBE = now.getFullYear() + 543;

  const cls = [
    "kiosk-stage",
    "kbg-" + style.bg,
    "kt-" + style.timeFont,
    "kd-" + style.dateFont,
    "km-" + style.metaStyle,
    "kl-" + style.layout,
    preview ? "preview" : "",
  ].join(" ");

  const timeInline = {};
  if (style.timeColor && style.timeColor !== "auto") timeInline["--time-color"] = style.timeColor;
  if (style.timeBrightness != null && style.timeBrightness !== 1) timeInline["--time-bright"] = style.timeBrightness;
  const glowShadows = {
    off:    "none",
    soft:   "0 0 10px color-mix(in oklch, currentColor 55%, transparent)",
    medium: "0 0 14px color-mix(in oklch, currentColor 70%, transparent), 0 0 32px color-mix(in oklch, currentColor 35%, transparent)",
    strong: "0 0 18px color-mix(in oklch, currentColor 80%, transparent), 0 0 40px color-mix(in oklch, currentColor 55%, transparent), 0 0 80px color-mix(in oklch, currentColor 28%, transparent)",
    neon:   "0 0 2px #fff, 0 0 8px currentColor, 0 0 24px currentColor, 0 0 50px currentColor, 0 0 90px currentColor",
  };
  if (style.timeGlow && style.timeGlow !== "auto" && glowShadows[style.timeGlow]) {
    timeInline.textShadow = glowShadows[style.timeGlow];
  }

  // Expose the user's scale and date-scale to CSS.
  const stageStyle = {};
  if (!preview) {
    stageStyle["--clock-scale"] = style.clockScale != null ? style.clockScale : 1;
    stageStyle["--date-scale"]  = DATE_SCALE_MAP[style.dateSize] || 1;
  }

  // Build date strings based on dateFmt
  const dd   = pad(date);
  const mm   = pad(month + 1);
  const yyyy = String(now.getFullYear());
  const dateFmt = style.dateFmt || "th-full";
  let dateMain, dateSub;
  if (dateFmt === "dmy") {
    dateMain = dd + "-" + mm + "-" + yyyy + "   " + DAY_NAMES_EN[day];
    dateSub  = null;
  } else if (dateFmt === "mdy") {
    dateMain = MONTH_FULL_EN[month] + " " + date + ",  " + yyyy;
    dateSub  = DAY_NAMES_EN[day];
  } else if (dateFmt === "iso") {
    dateMain = yyyy + "-" + mm + "-" + dd;
    dateSub  = DAY_NAMES_EN[day].toUpperCase();
  } else {
    // th-full (default)
    dateMain = "วัน" + DAY_NAMES_TH[day] + "ที่ " + date + " " + MONTH_TH[month] + " " + yearBE;
    dateSub  = DAY_SHORT_EN[day] + " · " + dd + " " + MONTH_SHORT_EN[month] + " " + yyyy;
  }

  return (
    <div className={cls} style={stageStyle}>
      <div className="kiosk-time" style={timeInline}>
        {style.timeFont === "dseg7" && (
          <span className="dseg-ghost" aria-hidden="true">
            <span>88</span>
            <span className="colon">:</span>
            <span>88</span>
            {style.showSeconds && <span className="seconds">88</span>}
            {timeFormat === "12" && <span className="ampm">AM</span>}
          </span>
        )}
        <span>{pad(dispHour)}</span>
        <span className="colon">:</span>
        <span>{pad(minute)}</span>
        {style.showSeconds && <span className="seconds">{pad(second)}</span>}
        {timeFormat === "12" && <span className="ampm">{ampm}</span>}
      </div>
      <div className={"kiosk-date" + (!dateSub ? " kiosk-date-single" : "")}>
        {dateMain}
      </div>
      {dateSub && (
        <div className="kiosk-date-en">
          {dateSub}
        </div>
      )}
      {style.metaStyle !== "hidden" && (
        <div className="kiosk-meta">
          <span><Icon name="thermometer" size={style.metaStyle === "stack" ? 22 : 16}/> <strong>28°C</strong> <em>ฟ้าหลัว</em></span>
          <span className="dot-sep"></span>
          <span><Icon name="cloud" size={style.metaStyle === "stack" ? 22 : 16}/> กรุงเทพฯ</span>
        </div>
      )}
    </div>
  );
}

// =========== Home screen ===========
function HomeScreen() {
  const now = useNow();
  const { alarms, drive, theme, timeFormat, triggerCapture, kiosk, setKiosk, clockStyle } = useApp();

  const hour = now.getHours();
  const minute = now.getMinutes();
  const second = now.getSeconds();
  const dispHour = timeFormat === "12" ? ((hour % 12) || 12) : hour;
  const ampm = hour < 12 ? "AM" : "PM";

  const day = now.getDay();
  const date = now.getDate();
  const month = now.getMonth();
  const yearBE = now.getFullYear() + 543;

  // next alarm
  const nextAlarm = useMemo(() => {
    const enabled = alarms.filter(a => a.enabled);
    if (!enabled.length) return null;
    const nowMin = hour * 60 + minute;
    let best = null;
    let bestDelta = Infinity;
    for (const a of enabled) {
      const [h, m] = a.time.split(":").map(Number);
      let delta = (h * 60 + m) - nowMin;
      if (delta < 0) delta += 24 * 60;
      if (delta < bestDelta) { bestDelta = delta; best = a; }
    }
    return best;
  }, [alarms, hour, minute]);

  if (kiosk) {
    return <KioskClock style={clockStyle} now={now} timeFormat={timeFormat} />;
  }

  return (
    <div className="home">
      <button className="home-fullscreen-btn" onClick={() => setKiosk(true)} title="แสดงนาฬิกาเต็มจอ">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9V5a1 1 0 011-1h4M20 9V5a1 1 0 00-1-1h-4M4 15v4a1 1 0 001 1h4M20 15v4a1 1 0 01-1 1h-4"/>
        </svg>
        <span>เต็มจอ · Fullscreen</span>
      </button>

      <div className="home-clock">
        <div className="home-time">
          <span>{pad(dispHour)}</span>
          <span className="colon">:</span>
          <span>{pad(minute)}</span>
          {timeFormat === "12" && <span className="ampm">{ampm}</span>}
        </div>
        <div className="home-date">
          <span><strong>วัน{DAY_NAMES_TH[day]}</strong>ที่ {date} {MONTH_TH[month]} {yearBE}</span>
          <span className="sep"></span>
          <span>{DAY_SHORT_EN[day]} {pad(date)} {MONTH_SHORT_EN[month]} {now.getFullYear()}</span>
        </div>
        <div className="home-meta">
          <span className="chip">
            <Icon name="thermometer" size={14} />
            <strong>28°C</strong>
            <span className="muted">·</span>
            <span>รู้สึก 31°</span>
          </span>
          <span className="chip">
            <Icon name="cloud" size={14} />
            <span>ฟ้าหลัว · Hazy</span>
            <span className="muted">·</span>
            <span>กรุงเทพฯ</span>
          </span>
        </div>
      </div>

      <div className="home-status">
        <div className="status-card">
          <div className="label"><Icon name="bell" size={13} /> Next alarm · ปลุกถัดไป</div>
          <div className="value">{nextAlarm ? nextAlarm.time : "—"}</div>
          <div className="note">{nextAlarm ? nextAlarm.label : "ไม่มีปลุกที่ตั้งไว้"}</div>
        </div>
        <div className="status-card">
          <div className="label"><Icon name="drive-color" size={13} /> Google Drive</div>
          <div className="value" style={{fontSize: 16, marginTop: 8}}>{drive.connected ? drive.folder : "ยังไม่ได้เชื่อมต่อ"}</div>
          <div className="note">{drive.connected ? `${drive.email}` : "เชื่อมต่อใน Drive tab"}</div>
        </div>
        <button className="checkin-btn" onClick={triggerCapture}>
          <span>เช็คอินตอนนี้</span>
          <small>Check in & upload now</small>
        </button>
      </div>
    </div>
  );
}

// =========== Rail / Sidebar ===========
function Rail({ active, onChange }) {
  const items = [
    { id: "home", label: "Home", icon: "home" },
    { id: "alarms", label: "Alarms", icon: "alarm" },
    { id: "preview", label: "Preview", icon: "camera" },
    { id: "drive", label: "Drive", icon: "drive" },
    { id: "settings", label: "Settings", icon: "settings" },
  ];
  return (
    <div className="rail">
      <div className="rail-logo">
        <div className="rail-logo-mark">L</div>
        <div className="rail-logo-text">Logicton</div>
      </div>
      <div className="rail-items">
        {items.map(it => (
          <button
            key={it.id}
            className={"rail-item" + (active === it.id ? " active" : "")}
            onClick={() => onChange(it.id)}
          >
            <span className="rail-item-icon"><Icon name={it.icon} size={22} /></span>
            <span>{it.label}</span>
          </button>
        ))}
      </div>
      <div className="rail-foot">
        <div className="rail-status-dot" title="Online" />
      </div>
    </div>
  );
}

// =========== Top bar ===========
function TopBar({ title, subtitle, showDate, right }) {
  const now = useNow();
  return (
    <div className="topbar">
      <div className="topbar-title">
        <h1>{title}</h1>
        {subtitle && <span className="sub">{subtitle}</span>}
      </div>
      <div className="topbar-meta">
        {showDate && (
          <span style={{color: "var(--text-mute)"}}>
            · {now.getDate()} {MONTH_SHORT_EN[now.getMonth()]} {now.getFullYear()}
          </span>
        )}
        {right}
        <Icon name="wifi" size={16} />
        <Icon name="battery" size={20} />
        <span style={{fontVariantNumeric: "tabular-nums"}}>{pad(now.getHours())}:{pad(now.getMinutes())}</span>
      </div>
    </div>
  );
}

// =========== Capture flash overlay ===========
function CaptureOverlay({ stage, label, onDone }) {
  useEffect(() => {
    if (stage === "flash") {
      const t = setTimeout(onDone, 1200);
      return () => clearTimeout(t);
    }
  }, [stage, onDone]);
  return (
    <div className="capture-overlay">
      {stage !== "flash" && (
        <>
          <div className="countdown">{stage}</div>
          <div className="label-big">{label || "Smile · ยิ้มหน่อย"}</div>
        </>
      )}
      {stage === "flash" && (
        <>
          <div className="flash" />
          <div style={{textAlign: "center"}}>
            <Icon name="check" size={56} color="oklch(0.78 0.14 145)" />
            <div className="label-big" style={{marginTop: 16}}>บันทึกแล้ว · Uploaded to Drive</div>
          </div>
        </>
      )}
    </div>
  );
}

// =========== Alarm scheduler + ringing overlay ===========
// useAlarmScheduler ticks every second, matches enabled alarms against the
// current minute/day, and plays the chosen sound. A fired-this-minute map
// prevents the same alarm from re-triggering 60 times in its own minute.
// On fire we also kick off a front-camera check-in capture asynchronously
// and surface the save result so the user can see the filename / errors.
function useAlarmScheduler(alarms, setUploads) {
  const [ringing, setRinging] = useState(null);         // currently playing alarm
  const [captureStatus, setCaptureStatus] = useState(null); // {state, filename?, path?, error?}
  const audioRef    = useRef(null);
  const firedRef    = useRef({ _minute: "" });
  const autoStopRef = useRef(null);  // setTimeout handle for auto-dismiss

  const stop = useCallback(() => {
    if (autoStopRef.current) {
      clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    if (audioRef.current) {
      try { audioRef.current.pause(); } catch (e) {}
      audioRef.current = null;
    }
    setRinging(null);
    setCaptureStatus(null);
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const minuteKey = pad(now.getHours()) + ":" + pad(now.getMinutes());
      // Reset the dedupe map at each minute boundary.
      if (firedRef.current._minute !== minuteKey) {
        firedRef.current = { _minute: minuteKey };
      }
      const day = now.getDay();
      for (const a of alarms) {
        if (!a.enabled) continue;
        if (a.time !== minuteKey) continue;
        if (a.days && a.days.length > 0 && !a.days.includes(day)) continue;
        if (firedRef.current[a.id]) continue;
        firedRef.current[a.id] = true;

        // Start the sound (skip if no sound selected — silent alarm still fires).
        if (a.sound) {
          if (audioRef.current) {
            try { audioRef.current.pause(); } catch (e) {}
          }
          const src = window.AlarmSounds ? AlarmSounds.toWebSrc(a.sound) : a.sound;
          const audio = new Audio(src);
          audio.loop = true;
          audio.volume = 1.0;
          const p = audio.play();
          if (p && p.catch) p.catch(err => console.error("alarm play failed:", err));
          audioRef.current = audio;
        }
        setRinging(a);
        setCaptureStatus({ state: "capturing" });

        // Schedule auto-stop (duration 0 = manual only)
        if (autoStopRef.current) clearTimeout(autoStopRef.current);
        var dur = a.duration != null ? a.duration : 60;
        if (dur > 0) {
          autoStopRef.current = setTimeout(stop, dur * 1000);
        }

        // Trigger the check-in capture in parallel with the sound. We
        // don't await it because the alarm overlay should appear instantly.
        if (window.CheckInCapture && CheckInCapture.available()) {
          CheckInCapture.captureAndSave().then(function (result) {
            // Phase 1: locally saved
            setCaptureStatus({
              state: window.DriveAPI && DriveAPI.isSignedIn() ? "uploading" : "saved",
              filename: result.filename,
              path: result.path,
              uri: result.uri,
            });
            var uploadId = Date.now();
            if (typeof setUploads === "function") {
              setUploads(function (prev) {
                return [{
                  id: uploadId,
                  name: result.filename,
                  time: "just now",
                  state: window.DriveAPI && DriveAPI.isSignedIn() ? "uploading" : "done",
                  path: result.path,
                }].concat(prev);
              });
            }
            // Phase 2: upload to Google Drive if signed in
            if (window.DriveAPI && DriveAPI.isSignedIn() && result.base64) {
              DriveAPI.uploadPhoto(result.base64, result.filename, new Date())
                .then(function (driveFile) {
                  var url = driveFile && driveFile.webViewLink;
                  setCaptureStatus({ state: "saved", filename: result.filename, path: result.path, driveUrl: url });
                  if (typeof setUploads === "function") {
                    setUploads(function (prev) {
                      return prev.map(function (u) {
                        return u.id === uploadId ? Object.assign({}, u, { state: "done", driveUrl: url }) : u;
                      });
                    });
                  }
                })
                .catch(function (driveErr) {
                  var msg = (driveErr && driveErr.message) || String(driveErr);
                  console.error("Drive upload failed:", msg);
                  setCaptureStatus({ state: "saved", filename: result.filename, path: result.path, driveError: msg });
                  if (typeof setUploads === "function") {
                    setUploads(function (prev) {
                      return prev.map(function (u) {
                        return u.id === uploadId ? Object.assign({}, u, { state: "done", driveError: msg }) : u;
                      });
                    });
                  }
                });
            }
          }).catch(function (err) {
            console.error("alarm capture/save failed:", err);
            setCaptureStatus({
              state: "error",
              error: (err && err.message) || String(err),
            });
          });
        } else {
          setCaptureStatus({
            state: "error",
            error: "Camera or Filesystem plugin not available",
          });
        }
      }
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [alarms, setUploads]);

  return { ringing, stop, captureStatus };
}

function AlarmRingingOverlay({ alarm, onDismiss, captureStatus }) {
  const now = useNow();
  var dur = alarm.duration != null ? alarm.duration : 60;
  const [timeLeft, setTimeLeft] = useState(dur > 0 ? dur : null);

  useEffect(function() {
    if (!dur || dur <= 0) return;
    var t = setInterval(function() {
      setTimeLeft(function(prev) {
        if (prev == null || prev <= 1) { clearInterval(t); return 0; }
        return prev - 1;
      });
    }, 1000);
    return function() { clearInterval(t); };
  }, []);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 10000,
      background: "rgba(0,0,0,0.96)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      gap: 22, color: "#fff",
      padding: 24, textAlign: "center",
    }}>
      <div style={{
        animation: "pulse 1.4s ease-in-out infinite",
        color: "var(--accent)",
      }}>
        <Icon name="bell" size={84} />
      </div>
      <div style={{
        fontFamily: "var(--font-mono)",
        fontSize: "clamp(64px, 18vw, 140px)",
        fontWeight: 200,
        letterSpacing: "-0.04em",
        fontVariantNumeric: "tabular-nums",
        lineHeight: 1,
      }}>
        {pad(now.getHours())}<span style={{opacity:0.55}}>:</span>{pad(now.getMinutes())}
      </div>
      <div style={{fontSize: 26, fontWeight: 500, maxWidth: 720}}>
        {alarm.label || "นาฬิกาปลุก · Alarm"}
      </div>
      <div style={{fontSize: 13, color: "var(--text-mute)", fontFamily: "var(--font-mono)"}}>
        {window.AlarmSounds ? AlarmSounds.filename(alarm.sound) : alarm.sound}
      </div>

      {/* Check-in capture status */}
      <div style={{
        marginTop: 6,
        padding: "12px 20px",
        minWidth: 320,
        maxWidth: "80vw",
        borderRadius: 12,
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.1)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
      }}>
        {(!captureStatus || captureStatus.state === "capturing") && (
          <div style={{display: "flex", alignItems: "center", gap: 10}}>
            <Icon name="camera" size={18} color="var(--accent)"/>
            <span style={{fontSize: 14, fontWeight: 500}}>กำลังถ่ายและบันทึก · Saving check-in…</span>
          </div>
        )}
        {captureStatus && captureStatus.state === "uploading" && (
          <div style={{display: "flex", alignItems: "center", gap: 10, color: "var(--accent)"}}>
            <Icon name="check" size={18}/>
            <span style={{fontSize: 14, fontWeight: 500}}>บันทึกแล้ว · กำลังอัปโหลด Drive…</span>
          </div>
        )}
        {captureStatus && captureStatus.state === "saved" && (
          <>
            <div style={{display: "flex", alignItems: "center", gap: 10, color: "var(--accent)"}}>
              <Icon name="check" size={20}/>
              <span style={{fontSize: 14, fontWeight: 600}}>
                {captureStatus.driveUrl ? "✓ Local + Drive" : "บันทึกแล้ว · Saved locally"}
              </span>
            </div>
            <div style={{fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--text-mute)", wordBreak: "break-all"}}>
              {captureStatus.path}
            </div>
            {captureStatus.driveError && (
              <div style={{fontSize: 11, color: "#e08a8a"}}>Drive: {captureStatus.driveError}</div>
            )}
          </>
        )}
        {captureStatus && captureStatus.state === "error" && (
          <>
            <div style={{display: "flex", alignItems: "center", gap: 10, color: "#e08a8a"}}>
              <Icon name="x" size={18}/>
              <span style={{fontSize: 14, fontWeight: 600}}>บันทึกไม่ได้ · Save failed</span>
            </div>
            <div style={{
              fontSize: 11, color: "var(--text-mute)",
              wordBreak: "break-word", maxWidth: 520,
            }}>{captureStatus.error}</div>
          </>
        )}
      </div>

      {/* Auto-stop countdown */}
      {timeLeft !== null && timeLeft > 0 && (
        <div style={{
          fontSize: 13, color: "var(--text-mute)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "var(--accent)",
            animation: "pulse 1.4s ease-in-out infinite",
          }}/>
          หยุดเองใน · Auto-stop in&nbsp;
          <strong style={{color: "var(--accent)", fontFamily: "var(--font-mono)"}}>
            {timeLeft >= 60
              ? Math.ceil(timeLeft / 60) + " นาที"
              : timeLeft + " วิ"}
          </strong>
        </div>
      )}
      {timeLeft === null && (
        <div style={{fontSize: 12, color: "var(--text-mute)"}}>
          ต้องกดปิดด้วยตนเอง · Manual dismiss only
        </div>
      )}

      <button
        className="btn primary"
        style={{padding: "16px 36px", fontSize: 18, marginTop: 6}}
        onClick={onDismiss}
      >
        <Icon name="x" size={20}/> ปิดเสียง · Dismiss
      </button>
      <style>{"@keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.08);opacity:0.7}}"}</style>
    </div>
  );
}

// =========== Root App ===========
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "dark",
  "accent": "oklch(0.78 0.14 145)"
}/*EDITMODE-END*/;

function App() {
  const { TweaksPanel, useTweaks, TweakSection, TweakRadio, TweakColor } = window;
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const theme = tweaks.theme;
  const accent = tweaks.accent;
  const setTheme = (v) => setTweak("theme", v);
  const setAccent = (v) => setTweak("accent", v);

  const [route, setRoute] = useState("home");
  const [timeFormat, setTimeFormat] = useState("24");
  const [fontSize, setFontSize] = useState("md");
  const [alarms, setAlarms] = useState(DEFAULT_ALARMS);
  const [uploads, setUploads] = useState([]);
  // Drive state — derived from DriveAPI (localStorage-backed), not hardcoded.
  const [drive, setDrive] = useState(function() {
    if (window.DriveAPI && DriveAPI.isSignedIn()) {
      return { connected: true, email: DriveAPI.getEmail() };
    }
    return { connected: false, email: "", name: "", folder: "", folderId: "" };
  });
  const [captureStage, setCaptureStage] = useState(null);
  const [kiosk, setKiosk] = useState(false);
  const [chromePeek, setChromePeek] = useState(false);

  // Wire the alarm scheduler. `ringing` is the alarm currently firing (or
  // null); `stop` silences the audio and closes the overlay. The scheduler
  // also pushes the auto-captured photo into the uploads list on success.
  const { ringing: ringingAlarm, stop: dismissAlarm, captureStatus: alarmCaptureStatus }
    = useAlarmScheduler(alarms, setUploads);

  // Fullscreen clock customization
  const [clockStyle, setClockStyle] = useState({
    bg: "black",
    timeFont: "sans-bold",
    timeColor: "auto",
    timeBrightness: 1,
    timeGlow: "auto",       // auto | off | soft | medium | strong | neon
    dateFont: "sans",
    dateFmt:  "dmy",
    dateSize: "xl",
    metaStyle: "hidden",
    showSeconds: false,
    layout: "center",
    clockScale: 1.1,        // 0.5–2.0 user-adjustable in Settings
  });
  const setClockStyleKey = (k, v) => setClockStyle(s => ({ ...s, [k]: v }));

  // Register Google Drive OAuth deep-link handler once on mount.
  useEffect(function() {
    if (window.DriveAPI) DriveAPI.initDeepLinkListener();
  }, []);

  // Mirror DriveAPI auth state → drive React state so all screens re-render.
  useEffect(function() {
    if (!window.DriveAPI) return;
    return DriveAPI.onAuthChange(function() {
      setDrive(DriveAPI.isSignedIn()
        ? { connected: true,  email: DriveAPI.getEmail() }
        : { connected: false, email: "", name: "", folder: "", folderId: "" });
    });
  }, []);

  // When in kiosk, tap anywhere briefly shows a peek of controls
  useEffect(() => {
    if (!kiosk || !chromePeek) return;
    const t = setTimeout(() => setChromePeek(false), 3500);
    return () => clearTimeout(t);
  }, [kiosk, chromePeek]);

  // Apply theme on mount + change
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Accent colors — accent value is the actual oklch hue color string
  useEffect(() => {
    const c = accent || "oklch(0.78 0.14 145)";
    // Extract just the hue portion to build the soft version
    document.documentElement.style.setProperty("--accent", c);
    // Soft variant — same color with low alpha
    const soft = c.replace(/oklch\(([^)]+)\)/, "oklch($1 / 0.15)");
    document.documentElement.style.setProperty("--accent-soft", soft);
  }, [accent]);

  const triggerCapture = () => {
    setCaptureStage("3");
    setTimeout(() => setCaptureStage("2"), 1000);
    setTimeout(() => setCaptureStage("1"), 2000);
    setTimeout(() => {
      setCaptureStage("flash");
      // Start the real capture+save in parallel with the flash animation;
      // CaptureOverlay clears itself after 1.2s, but we leave the stage
      // alone here — the overlay's onDone callback is what closes it.
      if (window.CheckInCapture && CheckInCapture.available()) {
        CheckInCapture.captureAndSave().then(function (result) {
          setUploads(function (prev) {
            return [{
              id: Date.now(),
              name: result.filename,
              time: "just now",
              state: "done",
              path: result.path,
            }].concat(prev);
          });
        }).catch(function (err) {
          console.error("manual check-in failed:", err);
          setUploads(function (prev) {
            return [{
              id: Date.now(),
              name: "เช็คอินไม่สำเร็จ · check-in failed",
              time: "just now",
              state: "error",
              error: (err && err.message) || String(err),
            }].concat(prev);
          });
        });
      }
    }, 3000);
  };

  const ctx = {
    theme, setTheme,
    timeFormat, setTimeFormat,
    fontSize, setFontSize,
    accent, setAccent,
    alarms, setAlarms,
    uploads, setUploads,
    drive, setDrive,
    triggerCapture,
    kiosk, setKiosk,
    clockStyle, setClockStyle, setClockStyleKey,
  };

  const titles = {
    home: { th: "หน้าหลัก", en: "Home", sub: "นาฬิกาและสถานะ" },
    alarms: { th: "นาฬิกาปลุก", en: "Alarms", sub: "ตั้งเวลาแจ้งเตือน" },
    preview: { th: "พรีวิวกล้อง", en: "Camera Preview", sub: "สำหรับติดตั้งและจัดมุมกล้อง" },
    drive: { th: "Google Drive", en: "Drive", sub: "ปลายทางการอัปโหลด" },
    settings: { th: "ตั้งค่า", en: "Settings", sub: "หน้าจอ · ฟอนต์ · ขนาด · เวลา" },
  };
  const t = titles[route];

  // In kiosk mode, force route back to home
  const effectiveRoute = kiosk ? "home" : route;
  const showChrome = !kiosk || chromePeek;

  return (
    <AppContext.Provider value={ctx}>
      <div className={"tablet-shell" + (kiosk ? " kiosk" : "")}>
        <div className="app">
          {!kiosk && <Rail active={effectiveRoute} onChange={setRoute} />}
          <div className="screen" onClick={() => kiosk && setChromePeek(true)}>
            {!kiosk && (
              <TopBar
                title={`${t.th} · ${t.en}`}
                subtitle={t.sub}
                showDate={effectiveRoute !== "home"}
              />
            )}
            <div className={"screen-body" + (kiosk ? " kiosk-body" : "")}>
              {effectiveRoute === "home" && <HomeScreen />}
              {effectiveRoute === "alarms" && <AlarmsScreen />}
              {effectiveRoute === "preview" && <PreviewScreen />}
              {effectiveRoute === "drive" && <DriveScreen />}
              {effectiveRoute === "settings" && <SettingsScreen />}
            </div>
            {captureStage && (
              <CaptureOverlay
                stage={captureStage}
                onDone={() => setCaptureStage(null)}
              />
            )}
            {ringingAlarm && (
              <AlarmRingingOverlay
                alarm={ringingAlarm}
                onDismiss={dismissAlarm}
                captureStatus={alarmCaptureStatus}
              />
            )}
            {/* Kiosk exit button — visible briefly on tap */}
            {kiosk && (
              <button
                className={"kiosk-exit" + (chromePeek ? " visible" : "")}
                onClick={(e) => { e.stopPropagation(); setKiosk(false); setChromePeek(false); }}
                title="ออกจากโหมดเต็มจอ"
              >
                <Icon name="x" size={18}/>
                <span>ออกจากโหมดเต็มจอ · Exit fullscreen</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <TweaksPanel title="Tweaks">
        <TweakSection title="Theme · ธีม">
          <TweakRadio
            label="โหมดสี"
            value={theme}
            onChange={setTheme}
            options={[
              { value: "dark", label: "Dark · มืด" },
              { value: "light", label: "Light · สว่าง" },
            ]}
          />
          <TweakColor
            label="Accent · สีเน้น"
            value={accent}
            onChange={setAccent}
            options={[
              "oklch(0.78 0.14 145)",
              "oklch(0.75 0.14 230)",
              "oklch(0.82 0.14 75)",
              "oklch(0.75 0.14 30)",
            ]}
          />
        </TweakSection>
      </TweaksPanel>
    </AppContext.Provider>
  );
}

Object.assign(window, { App, useApp, AppContext, pad, useNow, KioskClock, DAY_NAMES_TH, DAY_SHORT_EN, MONTH_TH });
