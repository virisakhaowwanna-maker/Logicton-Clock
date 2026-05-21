function SettingsScreen() {
  const {
    theme,
    setTheme,
    timeFormat,
    setTimeFormat,
    fontSize,
    setFontSize,
    accent,
    setAccent,
    clockStyle,
    setClockStyleKey,
    setKiosk
  } = useApp();
  const now = useNow();
  const [manualTime, setManualTime] = useState(() => {
    const d = /* @__PURE__ */ new Date();
    return {
      year: String(d.getFullYear()),
      month: pad(d.getMonth() + 1),
      day: pad(d.getDate()),
      hour: pad(d.getHours()),
      min: pad(d.getMinutes())
    };
  });
  const [ntp, setNtp] = useState(true);
  const accents = [
    { id: "#7acf7e", label: "green" },
    { id: "#2bbdf5", label: "blue" },
    { id: "#f9b64f", label: "amber" },
    { id: "#fa8978", label: "coral" }
  ];
  const bgs = [
    { id: "default", label: "Default", swatch: "var(--bg)" },
    { id: "black", label: "Black", swatch: "#000" },
    { id: "warm", label: "Warm", swatch: "#190f0a" },
    { id: "midnight", label: "Midnight", swatch: "#000e21" },
    { id: "forest", label: "Forest", swatch: "#071b0c" },
    { id: "plum", label: "Plum", swatch: "#210b27" },
    { id: "gradient", label: "Aurora", swatch: "linear-gradient(135deg, #15133e, #00171a)" },
    { id: "cream", label: "Cream", swatch: "#f9f1e3" }
  ];
  const timeFonts = [
    { id: "dseg7", label: "DSEG7", sub: "7-segment", style: { fontFamily: "'DSEG7 Classic', 'IBM Plex Mono', monospace", fontWeight: 700, color: "#5af169", textShadow: "0 0 8px currentColor" }, sample: "14:23" },
    { id: "mono-thin", label: "Plex Mono", sub: "Thin", style: { fontFamily: "'IBM Plex Mono'", fontWeight: 200, letterSpacing: "-0.05em" } },
    { id: "mono-bold", label: "Plex Mono", sub: "Bold", style: { fontFamily: "'IBM Plex Mono'", fontWeight: 700 } },
    { id: "sans-bold", label: "Space Grotesk", sub: "Bold", style: { fontFamily: "'Space Grotesk'", fontWeight: 700, letterSpacing: "-0.04em" } },
    { id: "bebas", label: "Bebas Neue", sub: "Display", style: { fontFamily: "'Bebas Neue'", fontWeight: 400 } },
    { id: "serif", label: "Crimson Pro", sub: "Serif", style: { fontFamily: "'Crimson Pro'", fontWeight: 400 } },
    { id: "major", label: "Major Mono", sub: "Quirky", style: { fontFamily: "'Major Mono Display'", fontWeight: 400 } }
  ];
  const timeColors = [
    { id: "auto", label: "Auto", swatch: "linear-gradient(135deg, #e4e4e4 0%, #e4e4e4 50%, #333333 50%, #333333 100%)" },
    { id: "#f5f5f5", label: "White", swatch: "#f5f5f5" },
    { id: "#5af169", label: "LCD", swatch: "#5af169" },
    { id: "#ffac00", label: "Amber", swatch: "#ffac00" },
    { id: "#ff5453", label: "Red", swatch: "#ff5453" },
    { id: "#00b9ff", label: "Blue", swatch: "#00b9ff" },
    { id: "#00eaf4", label: "Cyan", swatch: "#00eaf4" },
    { id: "#ff82c7", label: "Pink", swatch: "#ff82c7" }
  ];
  const dateFonts = [
    { id: "sans", label: "Modern Sans", sample: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", style: { fontFamily: "'IBM Plex Sans Thai'", fontWeight: 500 } },
    { id: "serif-italic", label: "Serif Italic", sample: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", style: { fontFamily: "'Crimson Pro', 'IBM Plex Sans Thai'", fontStyle: "italic" } },
    { id: "mono-caps", label: "Mono Caps", sample: "MON 18 MAY", style: { fontFamily: "'IBM Plex Mono'", letterSpacing: "0.1em" } },
    { id: "minimal", label: "Light Spaced", sample: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", style: { fontFamily: "'IBM Plex Sans Thai'", fontWeight: 300, letterSpacing: "0.18em" } }
  ];
  const metaStyles = [
    { id: "chip", label: "Chips", desc: "\u0E43\u0E19\u0E01\u0E23\u0E2D\u0E1A\u0E01\u0E25\u0E21" },
    { id: "inline", label: "Inline", desc: "\u0E1A\u0E23\u0E23\u0E17\u0E31\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27" },
    { id: "stack", label: "Stacked", desc: "\u0E40\u0E19\u0E49\u0E19\u0E43\u0E2B\u0E0D\u0E48" },
    { id: "hidden", label: "Hidden", desc: "\u0E44\u0E21\u0E48\u0E41\u0E2A\u0E14\u0E07" }
  ];
  const layouts = [
    { id: "center", label: "\u0E01\u0E25\u0E32\u0E07" },
    { id: "top", label: "\u0E1A\u0E19" },
    { id: "left", label: "\u0E0B\u0E49\u0E32\u0E22" }
  ];
  return /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 28, height: "100%", overflow: "auto", paddingRight: 8 } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "between", style: { marginBottom: 12 } }, /* @__PURE__ */ React.createElement("div", { className: "section-title", style: { margin: 0 } }, "\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D \xB7 Fullscreen clock"), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setKiosk(true) }, /* @__PURE__ */ React.createElement(Icon, { name: "play", size: 14 }), " \u0E14\u0E39\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D")), /* @__PURE__ */ React.createElement("div", { style: {
    height: 240,
    marginBottom: 14,
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    border: "1px solid var(--border-soft)"
  } }, /* @__PURE__ */ React.createElement(KioskClock, { style: clockStyle, now, timeFormat, preview: true })), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E2A\u0E35\u0E1E\u0E37\u0E49\u0E19\u0E2B\u0E25\u0E31\u0E07 \xB7 Background"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E43\u0E0A\u0E49\u0E01\u0E31\u0E1A\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D")), /* @__PURE__ */ React.createElement("div", { className: "picker-options" }, bgs.map((b) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: b.id,
      className: "bg-swatch" + (clockStyle.bg === b.id ? " selected" : ""),
      style: { background: b.swatch },
      onClick: () => setClockStyleKey("bg", b.id),
      title: b.label
    },
    /* @__PURE__ */ React.createElement("span", { className: "bg-swatch-label" }, b.label)
  )))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E1F\u0E2D\u0E19\u0E15\u0E4C\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E40\u0E27\u0E25\u0E32 \xB7 Time font"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E44\u0E15\u0E25\u0E4C\u0E40\u0E25\u0E02\u0E43\u0E2B\u0E0D\u0E48\u0E43\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32")), /* @__PURE__ */ React.createElement("div", { className: "picker-options", style: { gridTemplateColumns: "repeat(4, 1fr)" } }, timeFonts.map((f) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: f.id,
      className: "font-card" + (clockStyle.timeFont === f.id ? " selected" : ""),
      onClick: () => setClockStyleKey("timeFont", f.id)
    },
    /* @__PURE__ */ React.createElement("div", { className: "font-sample", style: { ...f.style, fontSize: f.id === "dseg7" ? 32 : 40, fontVariantNumeric: "tabular-nums" } }, f.sample || "14:23"),
    /* @__PURE__ */ React.createElement("div", { className: "font-name" }, f.label, " ", /* @__PURE__ */ React.createElement("span", { className: "muted" }, "\xB7 ", f.sub))
  )))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E2A\u0E35\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \xB7 Color"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E40\u0E25\u0E37\u0E2D\u0E01 Auto \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E0A\u0E49\u0E2A\u0E35\u0E15\u0E32\u0E21\u0E1F\u0E2D\u0E19\u0E15\u0E4C\u0E17\u0E35\u0E48\u0E40\u0E25\u0E37\u0E2D\u0E01")), /* @__PURE__ */ React.createElement("div", { className: "picker-options", style: { gridTemplateColumns: "repeat(8, 1fr)" } }, timeColors.map((c) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: c.id,
      className: "bg-swatch color-swatch" + (clockStyle.timeColor === c.id ? " selected" : ""),
      style: { background: c.swatch, height: 52 },
      onClick: () => setClockStyleKey("timeColor", c.id),
      title: c.label
    },
    /* @__PURE__ */ React.createElement("span", { className: "bg-swatch-label" }, c.label)
  )))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E27\u0E48\u0E32\u0E07 \xB7 Brightness"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E1B\u0E23\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E21\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E27\u0E48\u0E32\u0E07\u0E02\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10, flex: 1 } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 14 } }, /* @__PURE__ */ React.createElement(Icon, { name: "moon", size: 14, color: "var(--text-mute)" }), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "range",
      className: "brightness-slider",
      min: "0.4",
      max: "1.6",
      step: "0.05",
      value: clockStyle.timeBrightness,
      onChange: (e) => setClockStyleKey("timeBrightness", parseFloat(e.target.value))
    }
  ), /* @__PURE__ */ React.createElement(Icon, { name: "sun", size: 16, color: "var(--text-mute)" }), /* @__PURE__ */ React.createElement("span", { style: {
    fontFamily: "var(--font-mono)",
    fontSize: 14,
    fontVariantNumeric: "tabular-nums",
    color: "var(--text)",
    minWidth: 56,
    textAlign: "right"
  } }, Math.round(clockStyle.timeBrightness * 100), "%")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, alignSelf: "flex-end" } }, [
    { v: 0.6, l: "Dim" },
    { v: 0.85, l: "Soft" },
    { v: 1, l: "Normal" },
    { v: 1.25, l: "Bright" },
    { v: 1.5, l: "Max" }
  ].map((p) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: p.v,
      className: "btn ghost",
      style: {
        fontSize: 12,
        padding: "4px 10px",
        background: Math.abs(clockStyle.timeBrightness - p.v) < 0.01 ? "var(--surface)" : "transparent",
        color: Math.abs(clockStyle.timeBrightness - p.v) < 0.01 ? "var(--text)" : "var(--text-mute)"
      },
      onClick: () => setClockStyleKey("timeBrightness", p.v)
    },
    p.l
  ))))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E40\u0E2D\u0E1F\u0E40\u0E1F\u0E04\u0E40\u0E23\u0E37\u0E2D\u0E07\u0E41\u0E2A\u0E07 \xB7 Glow"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E40\u0E23\u0E37\u0E2D\u0E07\u0E41\u0E2A\u0E07\u0E23\u0E2D\u0E1A\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u2014 \u0E2A\u0E35\u0E02\u0E2D\u0E07\u0E40\u0E23\u0E37\u0E2D\u0E07\u0E41\u0E2A\u0E07\u0E15\u0E32\u0E21\u0E2A\u0E35\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02")), /* @__PURE__ */ React.createElement("div", { className: "picker-options", style: { gridTemplateColumns: "repeat(6, 1fr)" } }, [
    { id: "auto", label: "Auto", sub: "\u0E15\u0E32\u0E21\u0E1F\u0E2D\u0E19\u0E15\u0E4C" },
    { id: "off", label: "None", sub: "\u0E44\u0E21\u0E48\u0E40\u0E23\u0E37\u0E2D\u0E07" },
    { id: "soft", label: "Soft", sub: "\u0E40\u0E23\u0E37\u0E2D\u0E07\u0E2D\u0E48\u0E2D\u0E19" },
    { id: "medium", label: "Medium", sub: "\u0E40\u0E23\u0E37\u0E2D\u0E07\u0E01\u0E25\u0E32\u0E07" },
    { id: "strong", label: "Strong", sub: "\u0E40\u0E23\u0E37\u0E2D\u0E07\u0E41\u0E23\u0E07" },
    { id: "neon", label: "Neon", sub: "\u0E1B\u0E49\u0E32\u0E22\u0E44\u0E1F" }
  ].map((g) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: g.id,
      className: "font-card glow-card glow-" + g.id + (clockStyle.timeGlow === g.id ? " selected" : ""),
      onClick: () => setClockStyleKey("timeGlow", g.id)
    },
    /* @__PURE__ */ React.createElement("div", { className: "glow-sample" }, "88"),
    /* @__PURE__ */ React.createElement("div", { className: "font-name" }, g.label, " ", /* @__PURE__ */ React.createElement("span", { className: "muted" }, "\xB7 ", g.sub))
  )))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E1F\u0E2D\u0E19\u0E15\u0E4C\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 \xB7 Date font"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E02\u0E2D\u0E07\u0E41\u0E16\u0E1A\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48")), /* @__PURE__ */ React.createElement("div", { className: "picker-options", style: { gridTemplateColumns: "repeat(4, 1fr)" } }, dateFonts.map((f) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: f.id,
      className: "font-card" + (clockStyle.dateFont === f.id ? " selected" : ""),
      onClick: () => setClockStyleKey("dateFont", f.id)
    },
    /* @__PURE__ */ React.createElement("div", { className: "font-sample", style: { ...f.style, fontSize: 18 } }, f.sample),
    /* @__PURE__ */ React.createElement("div", { className: "font-name" }, f.label)
  )))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 \xB7 Date format"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E27\u0E34\u0E18\u0E35\u0E41\u0E2A\u0E14\u0E07\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E43\u0E15\u0E49\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32")), /* @__PURE__ */ React.createElement("div", { className: "picker-options", style: { gridTemplateColumns: "repeat(2, 1fr)" } }, [
    { id: "th-full", label: "Thai + EN", sample: ["\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23\u0E17\u0E35\u0E48 19 \u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21 2569", "TUE \xB7 19 MAY 2026"] },
    { id: "dmy", label: "DD-MM-YYYY", sample: ["19-05-2026   Tuesday", null] },
    { id: "mdy", label: "Month Day", sample: ["May 19, 2026", "Tuesday"] },
    { id: "iso", label: "ISO 8601", sample: ["2026-05-19", "TUESDAY"] }
  ].map(function(f) {
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: f.id,
        className: "font-card" + (clockStyle.dateFmt === f.id ? " selected" : ""),
        onClick: function() {
          setClockStyleKey("dateFmt", f.id);
        },
        style: { padding: "12px 14px", textAlign: "left", gap: 4 }
      },
      /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", color: "var(--text-mute)", textTransform: "uppercase", marginBottom: 6 } }, f.label),
      /* @__PURE__ */ React.createElement("div", { style: { fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text)", lineHeight: 1.8, wordBreak: "break-all" } }, f.sample[0]),
      f.sample[1] && /* @__PURE__ */ React.createElement("div", { style: { fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-mute)", letterSpacing: "0.08em" } }, f.sample[1])
    );
  }))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E02\u0E19\u0E32\u0E14\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 \xB7 Date size"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E02\u0E22\u0E32\u0E22\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E43\u0E2B\u0E49\u0E43\u0E0A\u0E49\u0E1E\u0E37\u0E49\u0E19\u0E17\u0E35\u0E48\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8, flex: 1, alignItems: "center" } }, [
    { id: "sm", label: "S", desc: "\u0E40\u0E25\u0E47\u0E01" },
    { id: "md", label: "M", desc: "\u0E1B\u0E01\u0E15\u0E34" },
    { id: "lg", label: "L", desc: "\u0E43\u0E2B\u0E0D\u0E48" },
    { id: "xl", label: "XL", desc: "\u0E43\u0E2B\u0E0D\u0E48\u0E21\u0E32\u0E01" }
  ].map(function(s) {
    var active = (clockStyle.dateSize || "md") === s.id;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: s.id,
        className: "btn" + (active ? " primary" : ""),
        style: { flex: 1, flexDirection: "column", padding: "10px 6px", gap: 4, display: "flex", alignItems: "center" },
        onClick: function() {
          setClockStyleKey("dateSize", s.id);
        }
      },
      /* @__PURE__ */ React.createElement("span", { style: { fontSize: 16, fontWeight: 700, lineHeight: 1 } }, s.label),
      /* @__PURE__ */ React.createElement("span", { style: { fontSize: 10, opacity: 0.7 } }, s.desc)
    );
  }))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E2D\u0E38\u0E13\u0E2B\u0E20\u0E39\u0E21\u0E34 \xB7 Weather/temperature"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E27\u0E34\u0E18\u0E35\u0E41\u0E2A\u0E14\u0E07\u0E2D\u0E38\u0E13\u0E2B\u0E20\u0E39\u0E21\u0E34\u0E41\u0E25\u0E30\u0E2A\u0E20\u0E32\u0E1E\u0E2D\u0E32\u0E01\u0E32\u0E28")), /* @__PURE__ */ React.createElement("div", { className: "picker-options", style: { gridTemplateColumns: "repeat(4, 1fr)" } }, metaStyles.map((m) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: m.id,
      className: "font-card" + (clockStyle.metaStyle === m.id ? " selected" : ""),
      onClick: () => setClockStyleKey("metaStyle", m.id),
      style: { padding: "16px 12px", textAlign: "center" }
    },
    /* @__PURE__ */ React.createElement("div", { className: "font-name", style: { fontSize: 14, marginBottom: 4 } }, m.label),
    /* @__PURE__ */ React.createElement("div", { className: "muted", style: { fontSize: 12 } }, m.desc)
  )))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E01\u0E32\u0E23\u0E08\u0E31\u0E14\u0E27\u0E32\u0E07 \xB7 Layout"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E43\u0E19\u0E08\u0E2D")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 16, alignItems: "center", flex: 1, flexWrap: "wrap" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, background: "var(--bg-elev)", padding: 4, borderRadius: 10, border: "1px solid var(--border)" } }, layouts.map((l) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: l.id,
      className: "btn ghost",
      style: clockStyle.layout === l.id ? { background: "var(--surface)", color: "var(--text)" } : {},
      onClick: () => setClockStyleKey("layout", l.id)
    },
    l.label
  ))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, marginLeft: "auto" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "var(--text-dim)" } }, "\u0E41\u0E2A\u0E14\u0E07\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35"), /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "toggle" + (clockStyle.showSeconds ? " on" : ""),
      onClick: () => setClockStyleKey("showSeconds", !clockStyle.showSeconds)
    }
  )))), /* @__PURE__ */ React.createElement("div", { className: "picker-row" }, /* @__PURE__ */ React.createElement("div", { className: "picker-label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E02\u0E19\u0E32\u0E14\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \xB7 Clock scale"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E22\u0E48\u0E2D / \u0E02\u0E22\u0E32\u0E22\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E25\u0E30\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E43\u0E19\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E15\u0E47\u0E21\u0E08\u0E2D")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10, flex: 1 } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 14 } }, /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn",
      style: { width: 44, height: 44, padding: 0, fontSize: 26, lineHeight: 1, flexShrink: 0 },
      onClick: function() {
        var cur = clockStyle.clockScale != null ? clockStyle.clockScale : 1;
        setClockStyleKey("clockScale", Math.max(0.5, Math.round((cur - 0.05) * 100) / 100));
      },
      "aria-label": "\u0E25\u0E14\u0E02\u0E19\u0E32\u0E14"
    },
    "\u2212"
  ), /* @__PURE__ */ React.createElement("span", { style: {
    fontFamily: "var(--font-mono)",
    fontSize: 20,
    fontVariantNumeric: "tabular-nums",
    color: "var(--text)",
    minWidth: 70,
    textAlign: "center",
    fontWeight: 600
  } }, Math.round((clockStyle.clockScale != null ? clockStyle.clockScale : 1) * 100), "%"), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn",
      style: { width: 44, height: 44, padding: 0, fontSize: 26, lineHeight: 1, flexShrink: 0 },
      onClick: function() {
        var cur = clockStyle.clockScale != null ? clockStyle.clockScale : 1;
        setClockStyleKey("clockScale", Math.min(2, Math.round((cur + 0.05) * 100) / 100));
      },
      "aria-label": "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E19\u0E32\u0E14"
    },
    "+"
  )), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, alignSelf: "flex-end" } }, [
    { v: 0.7, l: "70%" },
    { v: 0.85, l: "85%" },
    { v: 1, l: "100%" },
    { v: 1.15, l: "115%" },
    { v: 1.3, l: "130%" }
  ].map(function(p) {
    var cur = clockStyle.clockScale != null ? clockStyle.clockScale : 1;
    var active = Math.abs(cur - p.v) < 0.01;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: p.v,
        className: "btn ghost",
        style: {
          fontSize: 12,
          padding: "4px 10px",
          background: active ? "var(--surface)" : "transparent",
          color: active ? "var(--text)" : "var(--text-mute)"
        },
        onClick: function() {
          setClockStyleKey("clockScale", p.v);
        }
      },
      p.l
    );
  }))))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "section-title" }, "\u0E2B\u0E19\u0E49\u0E32\u0E08\u0E2D \xB7 Display"), /* @__PURE__ */ React.createElement("div", { className: "settings-grid" }, /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E42\u0E2B\u0E21\u0E14\u0E2A\u0E35 \xB7 Theme"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E21\u0E37\u0E14 / \u0E2A\u0E27\u0E48\u0E32\u0E07")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, background: "var(--bg-elev)", padding: 4, borderRadius: 10, border: "1px solid var(--border)" } }, /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn ghost",
      style: theme === "dark" ? { background: "var(--surface)", color: "var(--text)" } : {},
      onClick: () => setTheme("dark")
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "moon", size: 14 }),
    " \u0E21\u0E37\u0E14"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "btn ghost",
      style: theme === "light" ? { background: "var(--surface)", color: "var(--text)" } : {},
      onClick: () => setTheme("light")
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "sun", size: 14 }),
    " \u0E2A\u0E27\u0E48\u0E32\u0E07"
  ))), /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E2A\u0E35\u0E40\u0E19\u0E49\u0E19 \xB7 Accent color"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E2A\u0E16\u0E32\u0E19\u0E30 \u0E41\u0E25\u0E30\u0E1B\u0E38\u0E48\u0E21\u0E2B\u0E25\u0E31\u0E01")), /* @__PURE__ */ React.createElement("div", { className: "swatch-row" }, accents.map((a) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: a.id,
      className: "swatch" + (accent === a.id ? " selected" : ""),
      style: { background: a.id },
      onClick: () => setAccent(a.id),
      "aria-label": a.label
    }
  )))), /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E02\u0E19\u0E32\u0E14\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \xB7 Font size"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E17\u0E31\u0E49\u0E07\u0E23\u0E30\u0E1A\u0E1A")), /* @__PURE__ */ React.createElement("div", { className: "font-size-row" }, ["sm", "md", "lg", "xl"].map((sz) => /* @__PURE__ */ React.createElement("button", { key: sz, className: fontSize === sz ? "on" : "", onClick: () => setFontSize(sz) }, sz.toUpperCase())))), /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E19\u0E15\u0E4C \xB7 Font family"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E41\u0E25\u0E30 UI")), /* @__PURE__ */ React.createElement("select", { className: "select", style: { minWidth: 200 }, defaultValue: "plex" }, /* @__PURE__ */ React.createElement("option", { value: "plex" }, "IBM Plex Sans Thai"), /* @__PURE__ */ React.createElement("option", { value: "sarabun" }, "Sarabun"), /* @__PURE__ */ React.createElement("option", { value: "noto" }, "Noto Sans Thai"), /* @__PURE__ */ React.createElement("option", { value: "system" }, "System default"))), /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E40\u0E27\u0E25\u0E32 \xB7 Time format"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "12 \u0E2B\u0E23\u0E37\u0E2D 24 \u0E0A\u0E31\u0E48\u0E27\u0E42\u0E21\u0E07")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, background: "var(--bg-elev)", padding: 4, borderRadius: 10, border: "1px solid var(--border)" } }, /* @__PURE__ */ React.createElement("button", { className: "btn ghost", style: timeFormat === "24" ? { background: "var(--surface)", color: "var(--text)" } : {}, onClick: () => setTimeFormat("24") }, "24h"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", style: timeFormat === "12" ? { background: "var(--surface)", color: "var(--text)" } : {}, onClick: () => setTimeFormat("12") }, "12h"))), /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E41\u0E2A\u0E14\u0E07\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35 \xB7 Show seconds"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E43\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E2B\u0E25\u0E31\u0E01")), /* @__PURE__ */ React.createElement("div", { className: "toggle" })))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "section-title" }, "\u0E27\u0E31\u0E19\u0E40\u0E27\u0E25\u0E32\u0E02\u0E2D\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07 \xB7 Date & time"), /* @__PURE__ */ React.createElement("div", { className: "settings-grid" }, /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E0B\u0E34\u0E07\u0E04\u0E4C\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 \xB7 Auto sync (NTP)"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "time.google.com")), /* @__PURE__ */ React.createElement("div", { className: "toggle" + (ntp ? " on" : ""), onClick: () => setNtp(!ntp) })), /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E40\u0E02\u0E15\u0E40\u0E27\u0E25\u0E32 \xB7 Time zone"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "UTC+7 \xB7 Bangkok")), /* @__PURE__ */ React.createElement("select", { className: "select", style: { minWidth: 200 }, defaultValue: "bkk" }, /* @__PURE__ */ React.createElement("option", { value: "bkk" }, "Bangkok (UTC+7)"), /* @__PURE__ */ React.createElement("option", { value: "sg" }, "Singapore (UTC+8)"), /* @__PURE__ */ React.createElement("option", { value: "tk" }, "Tokyo (UTC+9)"))), /* @__PURE__ */ React.createElement("div", { className: "settings-row", style: { gridColumn: "1 / -1", opacity: ntp ? 0.5 : 1, pointerEvents: ntp ? "none" : "auto" } }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E15\u0E31\u0E49\u0E07\u0E27\u0E31\u0E19\u0E40\u0E27\u0E25\u0E32\u0E14\u0E49\u0E27\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 \xB7 Manual date & time"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "\u0E1B\u0E34\u0E14\u0E0B\u0E34\u0E07\u0E04\u0E4C\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E01\u0E48\u0E2D\u0E19\u0E1B\u0E23\u0E31\u0E1A")), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8, alignItems: "center" } }, /* @__PURE__ */ React.createElement("input", { className: "input", style: { width: 72, textAlign: "center" }, value: manualTime.day, onChange: (e) => setManualTime({ ...manualTime, day: e.target.value }) }), /* @__PURE__ */ React.createElement("span", { className: "muted" }, "/"), /* @__PURE__ */ React.createElement("input", { className: "input", style: { width: 72, textAlign: "center" }, value: manualTime.month, onChange: (e) => setManualTime({ ...manualTime, month: e.target.value }) }), /* @__PURE__ */ React.createElement("span", { className: "muted" }, "/"), /* @__PURE__ */ React.createElement("input", { className: "input", style: { width: 88, textAlign: "center" }, value: manualTime.year, onChange: (e) => setManualTime({ ...manualTime, year: e.target.value }) }), /* @__PURE__ */ React.createElement("span", { style: { width: 18 } }), /* @__PURE__ */ React.createElement("input", { className: "input", style: { width: 72, textAlign: "center" }, value: manualTime.hour, onChange: (e) => setManualTime({ ...manualTime, hour: e.target.value }) }), /* @__PURE__ */ React.createElement("span", { className: "muted" }, ":"), /* @__PURE__ */ React.createElement("input", { className: "input", style: { width: 72, textAlign: "center" }, value: manualTime.min, onChange: (e) => setManualTime({ ...manualTime, min: e.target.value }) }), /* @__PURE__ */ React.createElement("button", { className: "btn primary", style: { marginLeft: 8 } }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 14 }), " \u0E15\u0E31\u0E49\u0E07\u0E40\u0E27\u0E25\u0E32"))))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "section-title" }, "\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E01\u0E31\u0E19\u0E44\u0E14\u0E49 \xB7 Device compatibility"), /* @__PURE__ */ React.createElement("div", { style: {
    padding: "16px 20px",
    background: "var(--surface)",
    border: "1px solid var(--border-soft)",
    borderRadius: "var(--radius-lg)",
    display: "flex",
    flexDirection: "column",
    gap: 14
  } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 20 } }, "\u{1F4F1}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 600, fontSize: 14 } }, "Xiaomi \xB7 HyperOS \xB7 MIUI"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "var(--text-mute)", marginTop: 2 } }, "\u0E15\u0E49\u0E2D\u0E07\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E40\u0E1E\u0E34\u0E48\u0E21 3 \u0E02\u0E31\u0E49\u0E19\u0E15\u0E2D\u0E19 \u0E44\u0E21\u0E48\u0E07\u0E31\u0E49\u0E19\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E1B\u0E25\u0E38\u0E01\u0E2D\u0E32\u0E08\u0E44\u0E21\u0E48\u0E14\u0E31\u0E07"))), [
    {
      step: "1",
      title: "\u0E40\u0E1B\u0E34\u0E14 Autostart",
      desc: "Settings \u2192 Apps \u2192 Manage apps \u2192 Logicton Clock \u2192 Autostart \u2192 ON",
      icon: "\u{1F504}"
    },
    {
      step: "2",
      title: "\u0E1B\u0E34\u0E14 Battery optimization",
      desc: "Settings \u2192 Battery & performance \u2192 App battery saver \u2192 Logicton Clock \u2192 No restrictions",
      icon: "\u{1F50B}"
    },
    {
      step: "3",
      title: "\u0E40\u0E1B\u0E34\u0E14\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C All files access",
      desc: "Settings \u2192 Apps \u2192 Manage apps \u2192 Logicton Clock \u2192 Permissions \u2192 Files \u2192 Allow all",
      icon: "\u{1F4C1}"
    }
  ].map(function(item) {
    return /* @__PURE__ */ React.createElement("div", { key: item.step, style: {
      display: "flex",
      gap: 12,
      alignItems: "flex-start",
      padding: "12px 14px",
      background: "var(--bg-elev)",
      border: "1px solid var(--border-soft)",
      borderRadius: "var(--radius-md)"
    } }, /* @__PURE__ */ React.createElement("div", { style: {
      width: 28,
      height: 28,
      borderRadius: "50%",
      flexShrink: 0,
      background: "var(--accent)",
      color: "var(--bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 13,
      fontWeight: 700
    } }, item.step), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 600, fontSize: 13, marginBottom: 3 } }, item.icon, "\xA0 ", item.title), /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: 11.5,
      color: "var(--text-dim)",
      lineHeight: 1.65,
      fontFamily: "var(--font-mono)"
    } }, item.desc)));
  }), /* @__PURE__ */ React.createElement("div", { style: {
    fontSize: 11.5,
    color: "var(--text-mute)",
    lineHeight: 1.7,
    padding: "10px 14px",
    background: "var(--bg-elev)",
    borderRadius: "var(--radius-sm)",
    border: "1px solid var(--border)"
  } }, "\u26A0\uFE0F \u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E1B\u0E25\u0E38\u0E01\u0E17\u0E33\u0E07\u0E32\u0E19\u0E1C\u0E48\u0E32\u0E19 JavaScript \u0E43\u0E19 WebView \u2014 \u0E41\u0E2D\u0E1B\u0E15\u0E49\u0E2D\u0E07\u0E17\u0E33\u0E07\u0E32\u0E19\u0E2D\u0E22\u0E39\u0E48\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07 \u0E44\u0E21\u0E48\u0E16\u0E39\u0E01 kill", /* @__PURE__ */ React.createElement("br", null), "\u0E41\u0E19\u0E30\u0E19\u0E33: \u0E25\u0E47\u0E2D\u0E01\u0E41\u0E2D\u0E1B\u0E43\u0E19 Recent Apps (\u0E01\u0E14 icon \u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49 \u2192 Lock)"))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "section-title" }, "\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E1A \xB7 About"), /* @__PURE__ */ React.createElement("div", { className: "settings-grid" }, /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E0A\u0E31\u0E19 \xB7 Version"), /* @__PURE__ */ React.createElement("div", { className: "desc" }, "Logicton Clock 1.0.0 \xB7 build 2026.05.18")), /* @__PURE__ */ React.createElement("button", { className: "btn" }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 14 }), " \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14")), /* @__PURE__ */ React.createElement("div", { className: "settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "label" }, /* @__PURE__ */ React.createElement("div", { className: "title" }, "\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C \xB7 Device ID"), /* @__PURE__ */ React.createElement("div", { className: "desc", style: { fontFamily: "var(--font-mono)", fontSize: 11 } }, 'LGTN-IP-014A \xB7 iPad Air (11")')), /* @__PURE__ */ React.createElement("button", { className: "btn ghost" }, "\u0E04\u0E31\u0E14\u0E25\u0E2D\u0E01")))));
}
window.SettingsScreen = SettingsScreen;
