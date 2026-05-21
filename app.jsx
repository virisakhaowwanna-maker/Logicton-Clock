// Logiton Clock — app shell + Home screen

const { useState, useEffect, useRef, useMemo, createContext, useContext } = React;

// =========== Global state context ===========
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

const DAY_NAMES_TH = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const DAY_SHORT_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTH_TH = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const MONTH_SHORT_EN = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

const pad = (n) => String(n).padStart(2, "0");

// =========== Default app data ===========
const DEFAULT_ALARMS = [
  { id: 1, time: "08:30", label: "เริ่มงาน · Start work", days: [1,2,3,4,5], enabled: true, sound: "Chime" },
  { id: 2, time: "12:00", label: "พักเที่ยง · Lunch", days: [1,2,3,4,5], enabled: true, sound: "Soft Bell" },
  { id: 3, time: "13:00", label: "กลับเข้างาน · Back to work", days: [1,2,3,4,5], enabled: false, sound: "Chime" },
  { id: 4, time: "17:30", label: "เลิกงาน · End of day", days: [1,2,3,4,5], enabled: true, sound: "Marimba" },
];

const DEFAULT_UPLOADS = [
  { id: 1, name: "checkin_2026-05-18_09-00-04.jpg", time: "09:00", state: "done" },
  { id: 2, name: "checkin_2026-05-18_13-00-12.jpg", time: "13:00", state: "done" },
  { id: 3, name: "checkin_2026-05-17_17-30-02.jpg", time: "yesterday 17:30", state: "done" },
  { id: 4, name: "checkin_2026-05-17_13-00-08.jpg", time: "yesterday 13:00", state: "done" },
];

// =========== Live clock hook ===========
function useNow() {
  const [now, setNow] = useState(new Date(2026, 4, 18, 14, 23, 42));
  useEffect(() => {
    const fakeStart = Date.now();
    const baseTime = new Date(2026, 4, 18, 14, 23, 42).getTime();
    const id = setInterval(() => {
      setNow(new Date(baseTime + (Date.now() - fakeStart)));
    }, 500);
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

  return (
    <div className={cls}>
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
      <div className="kiosk-date">
        วัน{DAY_NAMES_TH[day]}ที่ {date} {MONTH_TH[month]} {yearBE}
      </div>
      <div className="kiosk-date-en">
        {DAY_SHORT_EN[day]} · {pad(date)} {MONTH_SHORT_EN[month]} {now.getFullYear()}
      </div>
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
        <div className="rail-logo-text">Logiton</div>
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
function TopBar({ title, subtitle, right }) {
  const now = useNow();
  return (
    <div className="topbar">
      <div className="topbar-title">
        <h1>{title}</h1>
        {subtitle && <span className="sub">{subtitle}</span>}
      </div>
      <div className="topbar-meta">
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
  const [uploads, setUploads] = useState(DEFAULT_UPLOADS);
  const [drive, setDrive] = useState({
    connected: true,
    email: "checkin@logiton.co.th",
    name: "Logiton Check-in",
    folder: "Logiton/Attendance/2026-05",
    folderId: "1aBcXyZ"
  });
  const [captureStage, setCaptureStage] = useState(null);
  const [kiosk, setKiosk] = useState(false);
  const [chromePeek, setChromePeek] = useState(false);

  // Fullscreen clock customization
  const [clockStyle, setClockStyle] = useState({
    bg: "default",
    timeFont: "mono-thin",
    timeColor: "auto",
    timeBrightness: 1,
    timeGlow: "auto",       // auto | off | soft | medium | strong | neon
    dateFont: "sans",
    metaStyle: "chip",
    showSeconds: true,
    layout: "center",
  });
  const setClockStyleKey = (k, v) => setClockStyle(s => ({ ...s, [k]: v }));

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
    setTimeout(() => setCaptureStage("flash"), 3000);
    setTimeout(() => {
      setCaptureStage(null);
      setUploads(prev => [{
        id: Date.now(),
        name: `checkin_2026-05-18_${pad(new Date().getHours())}-${pad(new Date().getMinutes())}-${pad(Math.floor(Math.random()*60))}.jpg`,
        time: "just now",
        state: "done"
      }, ...prev]);
    }, 4200);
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
                right={effectiveRoute !== "home" && <span style={{color: "var(--text-mute)"}}>· 18 May 2026</span>}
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
