const { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext } = React;
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);
const DAY_NAMES_TH = ["\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", "\u0E1E\u0E38\u0E18", "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", "\u0E28\u0E38\u0E01\u0E23\u0E4C", "\u0E40\u0E2A\u0E32\u0E23\u0E4C"];
const DAY_SHORT_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const DAY_NAMES_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_TH = ["\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21", "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C", "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21", "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19", "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21", "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19", "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21", "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21", "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19", "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21", "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19", "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"];
const MONTH_SHORT_EN = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTH_FULL_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DATE_SCALE_MAP = { sm: 0.65, md: 1, lg: 1.7, xl: 2.8 };
const pad = (n) => String(n).padStart(2, "0");
const DEFAULT_ALARMS = [
  { id: 1, time: "09:00", label: "\u0E40\u0E23\u0E34\u0E48\u0E21\u0E07\u0E32\u0E19 \xB7 Start work", days: [1, 2, 3, 4, 5], enabled: true, sound: "", duration: 60 },
  { id: 2, time: "13:00", label: "\u0E01\u0E25\u0E31\u0E1A\u0E40\u0E02\u0E49\u0E32\u0E07\u0E32\u0E19 \xB7 Back to work", days: [1, 2, 3, 4, 5], enabled: true, sound: "", duration: 60 },
  { id: 3, time: "15:30", label: "\u0E40\u0E25\u0E34\u0E01\u0E07\u0E32\u0E19 \xB7 End of day", days: [1, 2, 3, 4, 5], enabled: true, sound: "", duration: 60 }
];
function useNow() {
  const [now, setNow] = useState(() => /* @__PURE__ */ new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(/* @__PURE__ */ new Date()), 500);
    return () => clearInterval(id);
  }, []);
  return now;
}
function KioskClock({ style, now, timeFormat = "24", preview = false }) {
  const hour = now.getHours();
  const minute = now.getMinutes();
  const second = now.getSeconds();
  const dispHour = timeFormat === "12" ? hour % 12 || 12 : hour;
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
    preview ? "preview" : ""
  ].join(" ");
  const timeInline = {};
  if (style.timeColor && style.timeColor !== "auto") timeInline["--time-color"] = style.timeColor;
  if (style.timeBrightness != null && style.timeBrightness !== 1) timeInline["--time-bright"] = style.timeBrightness;
  const glowShadows = {
    off: "none",
    soft: "0 0 10px currentColor",
    medium: "0 0 14px currentColor, 0 0 32px currentColor",
    strong: "0 0 18px currentColor, 0 0 40px currentColor, 0 0 80px currentColor",
    neon: "0 0 2px #fff, 0 0 8px currentColor, 0 0 24px currentColor, 0 0 50px currentColor, 0 0 90px currentColor"
  };
  if (style.timeGlow && style.timeGlow !== "auto" && glowShadows[style.timeGlow]) {
    timeInline.textShadow = glowShadows[style.timeGlow];
  }
  const stageStyle = {};
  if (!preview) {
    stageStyle["--clock-scale"] = style.clockScale != null ? style.clockScale : 1;
    stageStyle["--date-scale"] = DATE_SCALE_MAP[style.dateSize] || 1;
  }
  const dd = pad(date);
  const mm = pad(month + 1);
  const yyyy = String(now.getFullYear());
  const dateFmt = style.dateFmt || "th-full";
  let dateMain, dateSub;
  if (dateFmt === "dmy") {
    dateMain = dd + "-" + mm + "-" + yyyy + "   " + DAY_NAMES_EN[day];
    dateSub = null;
  } else if (dateFmt === "mdy") {
    dateMain = MONTH_FULL_EN[month] + " " + date + ",  " + yyyy;
    dateSub = DAY_NAMES_EN[day];
  } else if (dateFmt === "iso") {
    dateMain = yyyy + "-" + mm + "-" + dd;
    dateSub = DAY_NAMES_EN[day].toUpperCase();
  } else {
    dateMain = "\u0E27\u0E31\u0E19" + DAY_NAMES_TH[day] + "\u0E17\u0E35\u0E48 " + date + " " + MONTH_TH[month] + " " + yearBE;
    dateSub = DAY_SHORT_EN[day] + " \xB7 " + dd + " " + MONTH_SHORT_EN[month] + " " + yyyy;
  }
  return /* @__PURE__ */ React.createElement("div", { className: cls, style: stageStyle }, /* @__PURE__ */ React.createElement("div", { className: "kiosk-time", style: timeInline }, style.timeFont === "dseg7" && /* @__PURE__ */ React.createElement("span", { className: "dseg-ghost", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("span", null, "88"), /* @__PURE__ */ React.createElement("span", { className: "colon" }, ":"), /* @__PURE__ */ React.createElement("span", null, "88"), style.showSeconds && /* @__PURE__ */ React.createElement("span", { className: "seconds" }, "88"), timeFormat === "12" && /* @__PURE__ */ React.createElement("span", { className: "ampm" }, "AM")), /* @__PURE__ */ React.createElement("span", null, pad(dispHour)), /* @__PURE__ */ React.createElement("span", { className: "colon" }, ":"), /* @__PURE__ */ React.createElement("span", null, pad(minute)), style.showSeconds && /* @__PURE__ */ React.createElement("span", { className: "seconds" }, pad(second)), timeFormat === "12" && /* @__PURE__ */ React.createElement("span", { className: "ampm" }, ampm)), /* @__PURE__ */ React.createElement("div", { className: "kiosk-date" + (!dateSub ? " kiosk-date-single" : "") }, dateMain), dateSub && /* @__PURE__ */ React.createElement("div", { className: "kiosk-date-en" }, dateSub), style.metaStyle !== "hidden" && /* @__PURE__ */ React.createElement("div", { className: "kiosk-meta" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement(Icon, { name: "thermometer", size: style.metaStyle === "stack" ? 22 : 16 }), " ", /* @__PURE__ */ React.createElement("strong", null, "28\xB0C"), " ", /* @__PURE__ */ React.createElement("em", null, "\u0E1F\u0E49\u0E32\u0E2B\u0E25\u0E31\u0E27")), /* @__PURE__ */ React.createElement("span", { className: "dot-sep" }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement(Icon, { name: "cloud", size: style.metaStyle === "stack" ? 22 : 16 }), " \u0E01\u0E23\u0E38\u0E07\u0E40\u0E17\u0E1E\u0E2F")));
}
function HomeScreen() {
  const now = useNow();
  const { alarms, drive, theme, timeFormat, triggerCapture, kiosk, setKiosk, clockStyle } = useApp();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const second = now.getSeconds();
  const dispHour = timeFormat === "12" ? hour % 12 || 12 : hour;
  const ampm = hour < 12 ? "AM" : "PM";
  const day = now.getDay();
  const date = now.getDate();
  const month = now.getMonth();
  const yearBE = now.getFullYear() + 543;
  const nextAlarm = useMemo(() => {
    const enabled = alarms.filter((a) => a.enabled);
    if (!enabled.length) return null;
    const nowMin = hour * 60 + minute;
    let best = null;
    let bestDelta = Infinity;
    for (const a of enabled) {
      const [h, m] = a.time.split(":").map(Number);
      let delta = h * 60 + m - nowMin;
      if (delta < 0) delta += 24 * 60;
      if (delta < bestDelta) {
        bestDelta = delta;
        best = a;
      }
    }
    return best;
  }, [alarms, hour, minute]);
  if (kiosk) {
    return /* @__PURE__ */ React.createElement(KioskClock, { style: clockStyle, now, timeFormat });
  }
  return /* @__PURE__ */ React.createElement("div", { className: "home" }, /* @__PURE__ */ React.createElement("button", { className: "home-fullscreen-btn", onClick: () => setKiosk(true), title: "\u0E41\u0E2A\u0E14\u0E07\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }, /* @__PURE__ */ React.createElement("path", { d: "M4 9V5a1 1 0 011-1h4M20 9V5a1 1 0 00-1-1h-4M4 15v4a1 1 0 001 1h4M20 15v4a1 1 0 01-1 1h-4" })), /* @__PURE__ */ React.createElement("span", null, "\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D \xB7 Fullscreen")), /* @__PURE__ */ React.createElement("div", { className: "home-clock" }, /* @__PURE__ */ React.createElement("div", { className: "home-time" }, /* @__PURE__ */ React.createElement("span", null, pad(dispHour)), /* @__PURE__ */ React.createElement("span", { className: "colon" }, ":"), /* @__PURE__ */ React.createElement("span", null, pad(minute)), timeFormat === "12" && /* @__PURE__ */ React.createElement("span", { className: "ampm" }, ampm)), /* @__PURE__ */ React.createElement("div", { className: "home-date" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, "\u0E27\u0E31\u0E19", DAY_NAMES_TH[day]), "\u0E17\u0E35\u0E48 ", date, " ", MONTH_TH[month], " ", yearBE), /* @__PURE__ */ React.createElement("span", { className: "sep" }), /* @__PURE__ */ React.createElement("span", null, DAY_SHORT_EN[day], " ", pad(date), " ", MONTH_SHORT_EN[month], " ", now.getFullYear())), /* @__PURE__ */ React.createElement("div", { className: "home-meta" }, /* @__PURE__ */ React.createElement("span", { className: "chip" }, /* @__PURE__ */ React.createElement(Icon, { name: "thermometer", size: 14 }), /* @__PURE__ */ React.createElement("strong", null, "28\xB0C"), /* @__PURE__ */ React.createElement("span", { className: "muted" }, "\xB7"), /* @__PURE__ */ React.createElement("span", null, "\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01 31\xB0")), /* @__PURE__ */ React.createElement("span", { className: "chip" }, /* @__PURE__ */ React.createElement(Icon, { name: "cloud", size: 14 }), /* @__PURE__ */ React.createElement("span", null, "\u0E1F\u0E49\u0E32\u0E2B\u0E25\u0E31\u0E27 \xB7 Hazy"), /* @__PURE__ */ React.createElement("span", { className: "muted" }, "\xB7"), /* @__PURE__ */ React.createElement("span", null, "\u0E01\u0E23\u0E38\u0E07\u0E40\u0E17\u0E1E\u0E2F")))), /* @__PURE__ */ React.createElement("div", { className: "home-status" }, /* @__PURE__ */ React.createElement("div", { className: "status-card" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement(Icon, { name: "bell", size: 13 }), " Next alarm \xB7 \u0E1B\u0E25\u0E38\u0E01\u0E16\u0E31\u0E14\u0E44\u0E1B"), /* @__PURE__ */ React.createElement("div", { className: "value" }, nextAlarm ? nextAlarm.time : "\u2014"), /* @__PURE__ */ React.createElement("div", { className: "note" }, nextAlarm ? nextAlarm.label : "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1B\u0E25\u0E38\u0E01\u0E17\u0E35\u0E48\u0E15\u0E31\u0E49\u0E07\u0E44\u0E27\u0E49")), /* @__PURE__ */ React.createElement("div", { className: "status-card" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement(Icon, { name: "drive-color", size: 13 }), " Google Drive"), /* @__PURE__ */ React.createElement("div", { className: "value", style: { fontSize: 16, marginTop: 8 } }, drive.connected ? drive.folder : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D"), /* @__PURE__ */ React.createElement("div", { className: "note" }, drive.connected ? `${drive.email}` : "\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E43\u0E19 Drive tab")), /* @__PURE__ */ React.createElement("button", { className: "checkin-btn", onClick: triggerCapture }, /* @__PURE__ */ React.createElement("span", null, "\u0E40\u0E0A\u0E47\u0E04\u0E2D\u0E34\u0E19\u0E15\u0E2D\u0E19\u0E19\u0E35\u0E49"), /* @__PURE__ */ React.createElement("small", null, "Check in & upload now"))));
}
function Rail({ active, onChange }) {
  const items = [
    { id: "home", label: "Home", icon: "home" },
    { id: "alarms", label: "Alarms", icon: "alarm" },
    { id: "preview", label: "Preview", icon: "camera" },
    { id: "drive", label: "Drive", icon: "drive" },
    { id: "settings", label: "Settings", icon: "settings" }
  ];
  return /* @__PURE__ */ React.createElement("div", { className: "rail" }, /* @__PURE__ */ React.createElement("div", { className: "rail-logo" }, /* @__PURE__ */ React.createElement("div", { className: "rail-logo-mark" }, "L"), /* @__PURE__ */ React.createElement("div", { className: "rail-logo-text" }, "Logicton")), /* @__PURE__ */ React.createElement("div", { className: "rail-items" }, items.map((it) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: it.id,
      className: "rail-item" + (active === it.id ? " active" : ""),
      onClick: () => onChange(it.id)
    },
    /* @__PURE__ */ React.createElement("span", { className: "rail-item-icon" }, /* @__PURE__ */ React.createElement(Icon, { name: it.icon, size: 22 })),
    /* @__PURE__ */ React.createElement("span", null, it.label)
  ))), /* @__PURE__ */ React.createElement("div", { className: "rail-foot" }, /* @__PURE__ */ React.createElement("div", { className: "rail-status-dot", title: "Online" })));
}
function TopBar({ title, subtitle, showDate, right }) {
  const now = useNow();
  return /* @__PURE__ */ React.createElement("div", { className: "topbar" }, /* @__PURE__ */ React.createElement("div", { className: "topbar-title" }, /* @__PURE__ */ React.createElement("h1", null, title), subtitle && /* @__PURE__ */ React.createElement("span", { className: "sub" }, subtitle)), /* @__PURE__ */ React.createElement("div", { className: "topbar-meta" }, showDate && /* @__PURE__ */ React.createElement("span", { style: { color: "var(--text-mute)" } }, "\xB7 ", now.getDate(), " ", MONTH_SHORT_EN[now.getMonth()], " ", now.getFullYear()), right, /* @__PURE__ */ React.createElement(Icon, { name: "wifi", size: 16 }), /* @__PURE__ */ React.createElement(Icon, { name: "battery", size: 20 }), /* @__PURE__ */ React.createElement("span", { style: { fontVariantNumeric: "tabular-nums" } }, pad(now.getHours()), ":", pad(now.getMinutes()))));
}
function CaptureOverlay({ stage, label, onDone }) {
  useEffect(() => {
    if (stage === "flash") {
      const t = setTimeout(onDone, 1200);
      return () => clearTimeout(t);
    }
  }, [stage, onDone]);
  return /* @__PURE__ */ React.createElement("div", { className: "capture-overlay" }, stage !== "flash" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "countdown" }, stage), /* @__PURE__ */ React.createElement("div", { className: "label-big" }, label || "Smile \xB7 \u0E22\u0E34\u0E49\u0E21\u0E2B\u0E19\u0E48\u0E2D\u0E22")), stage === "flash" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "flash" }), /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center" } }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 56, color: "#7acf7e" }), /* @__PURE__ */ React.createElement("div", { className: "label-big", style: { marginTop: 16 } }, "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E41\u0E25\u0E49\u0E27 \xB7 Uploaded to Drive"))));
}
function useAlarmScheduler(alarms, setUploads) {
  const [ringing, setRinging] = useState(null);
  const [captureStatus, setCaptureStatus] = useState(null);
  const audioRef = useRef(null);
  const firedRef = useRef({ _minute: "" });
  const autoStopRef = useRef(null);
  const stop = useCallback(() => {
    if (autoStopRef.current) {
      clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
      } catch (e) {
      }
      audioRef.current = null;
    }
    setRinging(null);
    setCaptureStatus(null);
  }, []);
  useEffect(() => {
    const tick = () => {
      const now = /* @__PURE__ */ new Date();
      const minuteKey = pad(now.getHours()) + ":" + pad(now.getMinutes());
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
        if (a.sound) {
          if (audioRef.current) {
            try {
              audioRef.current.pause();
            } catch (e) {
            }
          }
          const src = window.AlarmSounds ? AlarmSounds.toWebSrc(a.sound) : a.sound;
          const audio = new Audio(src);
          audio.loop = true;
          audio.volume = 1;
          const p = audio.play();
          if (p && p.catch) p.catch((err) => console.error("alarm play failed:", err));
          audioRef.current = audio;
        }
        setRinging(a);
        setCaptureStatus({ state: "capturing" });
        if (autoStopRef.current) clearTimeout(autoStopRef.current);
        var dur = a.duration != null ? a.duration : 60;
        if (dur > 0) {
          autoStopRef.current = setTimeout(stop, dur * 1e3);
        }
        if (window.CheckInCapture && CheckInCapture.available()) {
          CheckInCapture.captureAndSave().then(function(result) {
            setCaptureStatus({
              state: window.DriveAPI && DriveAPI.isSignedIn() ? "uploading" : "saved",
              filename: result.filename,
              path: result.path,
              uri: result.uri
            });
            var uploadId = Date.now();
            if (typeof setUploads === "function") {
              setUploads(function(prev) {
                return [{
                  id: uploadId,
                  name: result.filename,
                  time: "just now",
                  state: window.DriveAPI && DriveAPI.isSignedIn() ? "uploading" : "done",
                  path: result.path
                }].concat(prev);
              });
            }
            if (window.DriveAPI && DriveAPI.isSignedIn() && result.base64) {
              DriveAPI.uploadPhoto(result.base64, result.filename, /* @__PURE__ */ new Date()).then(function(driveFile) {
                var url = driveFile && driveFile.webViewLink;
                setCaptureStatus({ state: "saved", filename: result.filename, path: result.path, driveUrl: url });
                if (typeof setUploads === "function") {
                  setUploads(function(prev) {
                    return prev.map(function(u) {
                      return u.id === uploadId ? Object.assign({}, u, { state: "done", driveUrl: url }) : u;
                    });
                  });
                }
              }).catch(function(driveErr) {
                var msg = driveErr && driveErr.message || String(driveErr);
                console.error("Drive upload failed:", msg);
                setCaptureStatus({ state: "saved", filename: result.filename, path: result.path, driveError: msg });
                if (typeof setUploads === "function") {
                  setUploads(function(prev) {
                    return prev.map(function(u) {
                      return u.id === uploadId ? Object.assign({}, u, { state: "done", driveError: msg }) : u;
                    });
                  });
                }
              });
            }
          }).catch(function(err) {
            console.error("alarm capture/save failed:", err);
            setCaptureStatus({
              state: "error",
              error: err && err.message || String(err)
            });
          });
        } else {
          setCaptureStatus({
            state: "error",
            error: "Camera or Filesystem plugin not available"
          });
        }
      }
    };
    const id = setInterval(tick, 1e3);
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
        if (prev == null || prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1e3);
    return function() {
      clearInterval(t);
    };
  }, []);
  return /* @__PURE__ */ React.createElement("div", { style: {
    position: "fixed",
    inset: 0,
    zIndex: 1e4,
    background: "rgba(0,0,0,0.96)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 22,
    color: "#fff",
    padding: 24,
    textAlign: "center"
  } }, /* @__PURE__ */ React.createElement("div", { style: {
    animation: "pulse 1.4s ease-in-out infinite",
    color: "var(--accent)"
  } }, /* @__PURE__ */ React.createElement(Icon, { name: "bell", size: 84 })), /* @__PURE__ */ React.createElement("div", { style: {
    fontFamily: "var(--font-mono)",
    fontSize: "clamp(64px, 18vw, 140px)",
    fontWeight: 200,
    letterSpacing: "-0.04em",
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1
  } }, pad(now.getHours()), /* @__PURE__ */ React.createElement("span", { style: { opacity: 0.55 } }, ":"), pad(now.getMinutes())), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 26, fontWeight: 500, maxWidth: 720 } }, alarm.label || "\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E1B\u0E25\u0E38\u0E01 \xB7 Alarm"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: "var(--text-mute)", fontFamily: "var(--font-mono)" } }, window.AlarmSounds ? AlarmSounds.filename(alarm.sound) : alarm.sound), /* @__PURE__ */ React.createElement("div", { style: {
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
    gap: 6
  } }, (!captureStatus || captureStatus.state === "capturing") && /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, /* @__PURE__ */ React.createElement(Icon, { name: "camera", size: 18, color: "var(--accent)" }), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 14, fontWeight: 500 } }, "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E16\u0E48\u0E32\u0E22\u0E41\u0E25\u0E30\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01 \xB7 Saving check-in\u2026")), captureStatus && captureStatus.state === "uploading" && /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, color: "var(--accent)" } }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 18 }), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 14, fontWeight: 500 } }, "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E41\u0E25\u0E49\u0E27 \xB7 \u0E01\u0E33\u0E25\u0E31\u0E07\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14 Drive\u2026")), captureStatus && captureStatus.state === "saved" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, color: "var(--accent)" } }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 20 }), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 14, fontWeight: 600 } }, captureStatus.driveUrl ? "\u2713 Local + Drive" : "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E41\u0E25\u0E49\u0E27 \xB7 Saved locally")), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--text-mute)", wordBreak: "break-all" } }, captureStatus.path), captureStatus.driveError && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: "#e08a8a" } }, "Drive: ", captureStatus.driveError)), captureStatus && captureStatus.state === "error" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, color: "#e08a8a" } }, /* @__PURE__ */ React.createElement(Icon, { name: "x", size: 18 }), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 14, fontWeight: 600 } }, "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \xB7 Save failed")), /* @__PURE__ */ React.createElement("div", { style: {
    fontSize: 11,
    color: "var(--text-mute)",
    wordBreak: "break-word",
    maxWidth: 520
  } }, captureStatus.error))), timeLeft !== null && timeLeft > 0 && /* @__PURE__ */ React.createElement("div", { style: {
    fontSize: 13,
    color: "var(--text-mute)",
    display: "flex",
    alignItems: "center",
    gap: 8
  } }, /* @__PURE__ */ React.createElement("div", { style: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "var(--accent)",
    animation: "pulse 1.4s ease-in-out infinite"
  } }), "\u0E2B\u0E22\u0E38\u0E14\u0E40\u0E2D\u0E07\u0E43\u0E19 \xB7 Auto-stop in\xA0", /* @__PURE__ */ React.createElement("strong", { style: { color: "var(--accent)", fontFamily: "var(--font-mono)" } }, timeLeft >= 60 ? Math.ceil(timeLeft / 60) + " \u0E19\u0E32\u0E17\u0E35" : timeLeft + " \u0E27\u0E34")), timeLeft === null && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "var(--text-mute)" } }, "\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E14\u0E1B\u0E34\u0E14\u0E14\u0E49\u0E27\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 \xB7 Manual dismiss only"), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn primary",
      style: { padding: "16px 36px", fontSize: 18, marginTop: 6 },
      onClick: onDismiss
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "x", size: 20 }),
    " \u0E1B\u0E34\u0E14\u0E40\u0E2A\u0E35\u0E22\u0E07 \xB7 Dismiss"
  ), /* @__PURE__ */ React.createElement("style", null, "@keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.08);opacity:0.7}}"));
}
const TWEAK_DEFAULTS = (
  /*EDITMODE-BEGIN*/
  {
    "theme": "dark",
    "accent": "#7acf7e"
  }
);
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
  const [drive, setDrive] = useState(function() {
    if (window.DriveAPI && DriveAPI.isSignedIn()) {
      return { connected: true, email: DriveAPI.getEmail() };
    }
    return { connected: false, email: "", name: "", folder: "", folderId: "" };
  });
  const [captureStage, setCaptureStage] = useState(null);
  const [kiosk, setKiosk] = useState(false);
  const [chromePeek, setChromePeek] = useState(false);
  const { ringing: ringingAlarm, stop: dismissAlarm, captureStatus: alarmCaptureStatus } = useAlarmScheduler(alarms, setUploads);
  const [clockStyle, setClockStyle] = useState({
    bg: "black",
    timeFont: "sans-bold",
    timeColor: "auto",
    timeBrightness: 1,
    timeGlow: "auto",
    // auto | off | soft | medium | strong | neon
    dateFont: "sans",
    dateFmt: "dmy",
    dateSize: "xl",
    metaStyle: "hidden",
    showSeconds: false,
    layout: "center",
    clockScale: 1.1
    // 0.5–2.0 user-adjustable in Settings
  });
  const setClockStyleKey = (k, v) => setClockStyle((s) => ({ ...s, [k]: v }));
  useEffect(function() {
    if (window.DriveAPI) DriveAPI.initDeepLinkListener();
  }, []);
  useEffect(function() {
    if (!window.DriveAPI) return;
    return DriveAPI.onAuthChange(function() {
      setDrive(DriveAPI.isSignedIn() ? { connected: true, email: DriveAPI.getEmail() } : { connected: false, email: "", name: "", folder: "", folderId: "" });
    });
  }, []);
  useEffect(() => {
    if (!kiosk || !chromePeek) return;
    const t2 = setTimeout(() => setChromePeek(false), 3500);
    return () => clearTimeout(t2);
  }, [kiosk, chromePeek]);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  useEffect(() => {
    const c = accent || "#7acf7e";
    document.documentElement.style.setProperty("--accent", c);
    const soft = c.replace(/oklch\(([^)]+)\)/, "oklch($1 / 0.15)");
    document.documentElement.style.setProperty("--accent-soft", soft);
  }, [accent]);
  const triggerCapture = () => {
    setCaptureStage("3");
    setTimeout(() => setCaptureStage("2"), 1e3);
    setTimeout(() => setCaptureStage("1"), 2e3);
    setTimeout(() => {
      setCaptureStage("flash");
      if (window.CheckInCapture && CheckInCapture.available()) {
        CheckInCapture.captureAndSave().then(function(result) {
          setUploads(function(prev) {
            return [{
              id: Date.now(),
              name: result.filename,
              time: "just now",
              state: "done",
              path: result.path
            }].concat(prev);
          });
        }).catch(function(err) {
          console.error("manual check-in failed:", err);
          setUploads(function(prev) {
            return [{
              id: Date.now(),
              name: "\u0E40\u0E0A\u0E47\u0E04\u0E2D\u0E34\u0E19\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \xB7 check-in failed",
              time: "just now",
              state: "error",
              error: err && err.message || String(err)
            }].concat(prev);
          });
        });
      }
    }, 3e3);
  };
  const ctx = {
    theme,
    setTheme,
    timeFormat,
    setTimeFormat,
    fontSize,
    setFontSize,
    accent,
    setAccent,
    alarms,
    setAlarms,
    uploads,
    setUploads,
    drive,
    setDrive,
    triggerCapture,
    kiosk,
    setKiosk,
    clockStyle,
    setClockStyle,
    setClockStyleKey
  };
  const titles = {
    home: { th: "\u0E2B\u0E19\u0E49\u0E32\u0E2B\u0E25\u0E31\u0E01", en: "Home", sub: "\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E41\u0E25\u0E30\u0E2A\u0E16\u0E32\u0E19\u0E30" },
    alarms: { th: "\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E1B\u0E25\u0E38\u0E01", en: "Alarms", sub: "\u0E15\u0E31\u0E49\u0E07\u0E40\u0E27\u0E25\u0E32\u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19" },
    preview: { th: "\u0E1E\u0E23\u0E35\u0E27\u0E34\u0E27\u0E01\u0E25\u0E49\u0E2D\u0E07", en: "Camera Preview", sub: "\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E15\u0E34\u0E14\u0E15\u0E31\u0E49\u0E07\u0E41\u0E25\u0E30\u0E08\u0E31\u0E14\u0E21\u0E38\u0E21\u0E01\u0E25\u0E49\u0E2D\u0E07" },
    drive: { th: "Google Drive", en: "Drive", sub: "\u0E1B\u0E25\u0E32\u0E22\u0E17\u0E32\u0E07\u0E01\u0E32\u0E23\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14" },
    settings: { th: "\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32", en: "Settings", sub: "\u0E2B\u0E19\u0E49\u0E32\u0E08\u0E2D \xB7 \u0E1F\u0E2D\u0E19\u0E15\u0E4C \xB7 \u0E02\u0E19\u0E32\u0E14 \xB7 \u0E40\u0E27\u0E25\u0E32" }
  };
  const t = titles[route];
  const effectiveRoute = kiosk ? "home" : route;
  const showChrome = !kiosk || chromePeek;
  return /* @__PURE__ */ React.createElement(AppContext.Provider, { value: ctx }, /* @__PURE__ */ React.createElement("div", { className: "tablet-shell" + (kiosk ? " kiosk" : "") }, /* @__PURE__ */ React.createElement("div", { className: "app" }, !kiosk && /* @__PURE__ */ React.createElement(Rail, { active: effectiveRoute, onChange: setRoute }), /* @__PURE__ */ React.createElement("div", { className: "screen", onClick: () => kiosk && setChromePeek(true) }, !kiosk && /* @__PURE__ */ React.createElement(
    TopBar,
    {
      title: `${t.th} \xB7 ${t.en}`,
      subtitle: t.sub,
      showDate: effectiveRoute !== "home"
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "screen-body" + (kiosk ? " kiosk-body" : "") }, effectiveRoute === "home" && /* @__PURE__ */ React.createElement(HomeScreen, null), effectiveRoute === "alarms" && /* @__PURE__ */ React.createElement(AlarmsScreen, null), effectiveRoute === "preview" && /* @__PURE__ */ React.createElement(PreviewScreen, null), effectiveRoute === "drive" && /* @__PURE__ */ React.createElement(DriveScreen, null), effectiveRoute === "settings" && /* @__PURE__ */ React.createElement(SettingsScreen, null)), captureStage && /* @__PURE__ */ React.createElement(
    CaptureOverlay,
    {
      stage: captureStage,
      onDone: () => setCaptureStage(null)
    }
  ), ringingAlarm && /* @__PURE__ */ React.createElement(
    AlarmRingingOverlay,
    {
      alarm: ringingAlarm,
      onDismiss: dismissAlarm,
      captureStatus: alarmCaptureStatus
    }
  ), kiosk && /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "kiosk-exit" + (chromePeek ? " visible" : ""),
      onClick: (e) => {
        e.stopPropagation();
        setKiosk(false);
        setChromePeek(false);
      },
      title: "\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "x", size: 18 }),
    /* @__PURE__ */ React.createElement("span", null, "\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D \xB7 Exit fullscreen")
  )))), /* @__PURE__ */ React.createElement(TweaksPanel, { title: "Tweaks" }, /* @__PURE__ */ React.createElement(TweakSection, { title: "Theme \xB7 \u0E18\u0E35\u0E21" }, /* @__PURE__ */ React.createElement(
    TweakRadio,
    {
      label: "\u0E42\u0E2B\u0E21\u0E14\u0E2A\u0E35",
      value: theme,
      onChange: setTheme,
      options: [
        { value: "dark", label: "Dark \xB7 \u0E21\u0E37\u0E14" },
        { value: "light", label: "Light \xB7 \u0E2A\u0E27\u0E48\u0E32\u0E07" }
      ]
    }
  ), /* @__PURE__ */ React.createElement(
    TweakColor,
    {
      label: "Accent \xB7 \u0E2A\u0E35\u0E40\u0E19\u0E49\u0E19",
      value: accent,
      onChange: setAccent,
      options: [
        "#7acf7e",
        "#2bbdf5",
        "#f9b64f",
        "#fa8978"
      ]
    }
  ))));
}
Object.assign(window, { App, useApp, AppContext, pad, useNow, KioskClock, DAY_NAMES_TH, DAY_SHORT_EN, MONTH_TH });
