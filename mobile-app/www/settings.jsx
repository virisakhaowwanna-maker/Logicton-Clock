// Settings screen — display, fonts, date/time

function SettingsScreen() {
  const {
    theme, setTheme,
    timeFormat, setTimeFormat,
    fontSize, setFontSize,
    accent, setAccent,
    clockStyle, setClockStyleKey, setKiosk,
  } = useApp();
  const now = useNow();

  // Seed the manual-time editor with the device's current time so flipping
  // off NTP doesn't snap the fields back to an arbitrary historical moment.
  const [manualTime, setManualTime] = useState(() => {
    const d = new Date();
    return {
      year: String(d.getFullYear()),
      month: pad(d.getMonth() + 1),
      day: pad(d.getDate()),
      hour: pad(d.getHours()),
      min: pad(d.getMinutes()),
    };
  });
  const [ntp, setNtp] = useState(true);

  const accents = [
    { id: "oklch(0.78 0.14 145)", label: "green" },
    { id: "oklch(0.75 0.14 230)", label: "blue" },
    { id: "oklch(0.82 0.14 75)",  label: "amber" },
    { id: "oklch(0.75 0.14 30)",  label: "coral" },
  ];

  const bgs = [
    { id: "default",  label: "Default", swatch: "var(--bg)" },
    { id: "black",    label: "Black",   swatch: "#000" },
    { id: "warm",     label: "Warm",    swatch: "oklch(0.18 0.02 50)" },
    { id: "midnight", label: "Midnight",swatch: "oklch(0.16 0.05 250)" },
    { id: "forest",   label: "Forest",  swatch: "oklch(0.20 0.04 150)" },
    { id: "plum",     label: "Plum",    swatch: "oklch(0.20 0.06 320)" },
    { id: "gradient", label: "Aurora",  swatch: "linear-gradient(135deg, oklch(0.22 0.08 280), oklch(0.18 0.05 200))" },
    { id: "cream",    label: "Cream",   swatch: "oklch(0.96 0.02 80)" },
  ];

  const timeFonts = [
    { id: "dseg7",     label: "DSEG7", sub: "7-segment", style: { fontFamily: "'DSEG7 Classic', 'IBM Plex Mono', monospace", fontWeight: 700, color: "oklch(0.85 0.22 145)", textShadow: "0 0 8px currentColor" }, sample: "14:23" },
    { id: "mono-thin", label: "Plex Mono", sub: "Thin", style: { fontFamily: "'IBM Plex Mono'", fontWeight: 200, letterSpacing: "-0.05em" }},
    { id: "mono-bold", label: "Plex Mono", sub: "Bold", style: { fontFamily: "'IBM Plex Mono'", fontWeight: 700 }},
    { id: "sans-bold", label: "Space Grotesk", sub: "Bold", style: { fontFamily: "'Space Grotesk'", fontWeight: 700, letterSpacing: "-0.04em" }},
    { id: "bebas",     label: "Bebas Neue", sub: "Display", style: { fontFamily: "'Bebas Neue'", fontWeight: 400 }},
    { id: "serif",     label: "Crimson Pro", sub: "Serif", style: { fontFamily: "'Crimson Pro'", fontWeight: 400 }},
    { id: "major",     label: "Major Mono", sub: "Quirky", style: { fontFamily: "'Major Mono Display'", fontWeight: 400 }},
  ];

  const timeColors = [
    { id: "auto",                       label: "Auto",     swatch: "linear-gradient(135deg, oklch(0.92 0 0) 0%, oklch(0.92 0 0) 50%, oklch(0.32 0 0) 50%, oklch(0.32 0 0) 100%)" },
    { id: "oklch(0.97 0 0)",            label: "White",    swatch: "oklch(0.97 0 0)" },
    { id: "oklch(0.85 0.22 145)",       label: "LCD",      swatch: "oklch(0.85 0.22 145)" },
    { id: "oklch(0.82 0.18 70)",        label: "Amber",    swatch: "oklch(0.82 0.18 70)" },
    { id: "oklch(0.7 0.22 25)",         label: "Red",      swatch: "oklch(0.7 0.22 25)" },
    { id: "oklch(0.75 0.18 240)",       label: "Blue",     swatch: "oklch(0.75 0.18 240)" },
    { id: "oklch(0.85 0.15 200)",       label: "Cyan",     swatch: "oklch(0.85 0.15 200)" },
    { id: "oklch(0.78 0.18 350)",       label: "Pink",     swatch: "oklch(0.78 0.18 350)" },
  ];

  const dateFonts = [
    { id: "sans",         label: "Modern Sans",   sample: "วันจันทร์", style: { fontFamily: "'IBM Plex Sans Thai'", fontWeight: 500 }},
    { id: "serif-italic", label: "Serif Italic",  sample: "วันจันทร์", style: { fontFamily: "'Crimson Pro', 'IBM Plex Sans Thai'", fontStyle: "italic" }},
    { id: "mono-caps",    label: "Mono Caps",     sample: "MON 18 MAY",  style: { fontFamily: "'IBM Plex Mono'", letterSpacing: "0.1em" }},
    { id: "minimal",      label: "Light Spaced",  sample: "วันจันทร์", style: { fontFamily: "'IBM Plex Sans Thai'", fontWeight: 300, letterSpacing: "0.18em" }},
  ];

  const metaStyles = [
    { id: "chip",   label: "Chips",    desc: "ในกรอบกลม" },
    { id: "inline", label: "Inline",   desc: "บรรทัดเดียว" },
    { id: "stack",  label: "Stacked",  desc: "เน้นใหญ่" },
    { id: "hidden", label: "Hidden",   desc: "ไม่แสดง" },
  ];

  const layouts = [
    { id: "center", label: "กลาง" },
    { id: "top",    label: "บน" },
    { id: "left",   label: "ซ้าย" },
  ];

  return (
    <div style={{display: "flex", flexDirection: "column", gap: 28, height: "100%", overflow: "auto", paddingRight: 8}}>

      {/* ============ FULLSCREEN CLOCK ============ */}
      <div>
        <div className="between" style={{marginBottom: 12}}>
          <div className="section-title" style={{margin: 0}}>
            นาฬิกาโหมดเต็มจอ · Fullscreen clock
          </div>
          <button className="btn" onClick={() => setKiosk(true)}>
            <Icon name="play" size={14}/> ดูเต็มจอ
          </button>
        </div>

        {/* Preview tile */}
        <div style={{
          height: 240,
          marginBottom: 14,
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          border: "1px solid var(--border-soft)",
        }}>
          <KioskClock style={clockStyle} now={now} timeFormat={timeFormat} preview/>
        </div>

        {/* Background */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">สีพื้นหลัง · Background</div>
            <div className="desc">ใช้กับโหมดเต็มจอ</div>
          </div>
          <div className="picker-options">
            {bgs.map(b => (
              <button
                key={b.id}
                className={"bg-swatch" + (clockStyle.bg === b.id ? " selected" : "")}
                style={{background: b.swatch}}
                onClick={() => setClockStyleKey("bg", b.id)}
                title={b.label}
              >
                <span className="bg-swatch-label">{b.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Time font */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">ฟอนต์ตัวเลขเวลา · Time font</div>
            <div className="desc">เลือกสไตล์เลขใหญ่ในหน้านาฬิกา</div>
          </div>
          <div className="picker-options" style={{gridTemplateColumns: "repeat(4, 1fr)"}}>
            {timeFonts.map(f => (
              <button
                key={f.id}
                className={"font-card" + (clockStyle.timeFont === f.id ? " selected" : "")}
                onClick={() => setClockStyleKey("timeFont", f.id)}
              >
                <div className="font-sample" style={{...f.style, fontSize: f.id === "dseg7" ? 32 : 40, fontVariantNumeric: "tabular-nums"}}>{f.sample || "14:23"}</div>
                <div className="font-name">{f.label} <span className="muted">· {f.sub}</span></div>
              </button>
            ))}
          </div>
        </div>

        {/* Time color */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">สีตัวเลข · Color</div>
            <div className="desc">เลือก Auto เพื่อใช้สีตามฟอนต์ที่เลือก</div>
          </div>
          <div className="picker-options" style={{gridTemplateColumns: "repeat(8, 1fr)"}}>
            {timeColors.map(c => (
              <button
                key={c.id}
                className={"bg-swatch color-swatch" + (clockStyle.timeColor === c.id ? " selected" : "")}
                style={{background: c.swatch, height: 52}}
                onClick={() => setClockStyleKey("timeColor", c.id)}
                title={c.label}
              >
                <span className="bg-swatch-label">{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Brightness */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">ความสว่าง · Brightness</div>
            <div className="desc">ปรับความเข้มและความสว่างของตัวเลข</div>
          </div>
          <div style={{display: "flex", flexDirection: "column", gap: 10, flex: 1}}>
            <div style={{display: "flex", alignItems: "center", gap: 14}}>
              <Icon name="moon" size={14} color="var(--text-mute)"/>
              <input
                type="range"
                className="brightness-slider"
                min="0.4"
                max="1.6"
                step="0.05"
                value={clockStyle.timeBrightness}
                onChange={e => setClockStyleKey("timeBrightness", parseFloat(e.target.value))}
              />
              <Icon name="sun" size={16} color="var(--text-mute)"/>
              <span style={{
                fontFamily: "var(--font-mono)",
                fontSize: 14,
                fontVariantNumeric: "tabular-nums",
                color: "var(--text)",
                minWidth: 56,
                textAlign: "right",
              }}>{Math.round(clockStyle.timeBrightness * 100)}%</span>
            </div>
            <div style={{display: "flex", gap: 6, alignSelf: "flex-end"}}>
              {[
                { v: 0.6, l: "Dim" },
                { v: 0.85, l: "Soft" },
                { v: 1.0, l: "Normal" },
                { v: 1.25, l: "Bright" },
                { v: 1.5, l: "Max" },
              ].map(p => (
                <button
                  key={p.v}
                  className="btn ghost"
                  style={{
                    fontSize: 12,
                    padding: "4px 10px",
                    background: Math.abs(clockStyle.timeBrightness - p.v) < 0.01 ? "var(--surface)" : "transparent",
                    color: Math.abs(clockStyle.timeBrightness - p.v) < 0.01 ? "var(--text)" : "var(--text-mute)",
                  }}
                  onClick={() => setClockStyleKey("timeBrightness", p.v)}
                >{p.l}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Glow effect */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">เอฟเฟคเรืองแสง · Glow</div>
            <div className="desc">เรืองแสงรอบตัวเลข — สีของเรืองแสงตามสีตัวเลข</div>
          </div>
          <div className="picker-options" style={{gridTemplateColumns: "repeat(6, 1fr)"}}>
            {[
              { id: "auto",   label: "Auto",   sub: "ตามฟอนต์" },
              { id: "off",    label: "None",   sub: "ไม่เรือง" },
              { id: "soft",   label: "Soft",   sub: "เรืองอ่อน" },
              { id: "medium", label: "Medium", sub: "เรืองกลาง" },
              { id: "strong", label: "Strong", sub: "เรืองแรง" },
              { id: "neon",   label: "Neon",   sub: "ป้ายไฟ" },
            ].map(g => (
              <button
                key={g.id}
                className={"font-card glow-card glow-" + g.id + (clockStyle.timeGlow === g.id ? " selected" : "")}
                onClick={() => setClockStyleKey("timeGlow", g.id)}
              >
                <div className="glow-sample">88</div>
                <div className="font-name">{g.label} <span className="muted">· {g.sub}</span></div>
              </button>
            ))}
          </div>
        </div>

        {/* Date font */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">ฟอนต์วันที่ · Date font</div>
            <div className="desc">รูปแบบของแถบวันที่</div>
          </div>
          <div className="picker-options" style={{gridTemplateColumns: "repeat(4, 1fr)"}}>
            {dateFonts.map(f => (
              <button
                key={f.id}
                className={"font-card" + (clockStyle.dateFont === f.id ? " selected" : "")}
                onClick={() => setClockStyleKey("dateFont", f.id)}
              >
                <div className="font-sample" style={{...f.style, fontSize: 18}}>{f.sample}</div>
                <div className="font-name">{f.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Date format */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">รูปแบบวันที่ · Date format</div>
            <div className="desc">วิธีแสดงวันที่ใต้นาฬิกา</div>
          </div>
          <div className="picker-options" style={{gridTemplateColumns: "repeat(2, 1fr)"}}>
            {[
              { id: "th-full", label: "Thai + EN",  sample: ["วันอังคารที่ 19 พฤษภาคม 2569", "TUE · 19 MAY 2026"] },
              { id: "dmy",     label: "DD-MM-YYYY", sample: ["19-05-2026   Tuesday", null] },
              { id: "mdy",     label: "Month Day",  sample: ["May 19, 2026", "Tuesday"] },
              { id: "iso",     label: "ISO 8601",   sample: ["2026-05-19", "TUESDAY"] },
            ].map(function(f) {
              return (
                <button
                  key={f.id}
                  className={"font-card" + (clockStyle.dateFmt === f.id ? " selected" : "")}
                  onClick={function() { setClockStyleKey("dateFmt", f.id); }}
                  style={{padding: "12px 14px", textAlign: "left", gap: 4}}
                >
                  <div style={{fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", color: "var(--text-mute)", textTransform: "uppercase", marginBottom: 6}}>{f.label}</div>
                  <div style={{fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text)", lineHeight: 1.8, wordBreak: "break-all"}}>{f.sample[0]}</div>
                  {f.sample[1] && <div style={{fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-mute)", letterSpacing: "0.08em"}}>{f.sample[1]}</div>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Date size */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">ขนาดวันที่ · Date size</div>
            <div className="desc">ขยายวันที่ให้ใช้พื้นที่มากขึ้น</div>
          </div>
          <div style={{display: "flex", gap: 8, flex: 1, alignItems: "center"}}>
            {[
              { id: "sm", label: "S",  desc: "เล็ก" },
              { id: "md", label: "M",  desc: "ปกติ" },
              { id: "lg", label: "L",  desc: "ใหญ่" },
              { id: "xl", label: "XL", desc: "ใหญ่มาก" },
            ].map(function(s) {
              var active = (clockStyle.dateSize || "md") === s.id;
              return (
                <button
                  key={s.id}
                  className={"btn" + (active ? " primary" : "")}
                  style={{flex: 1, flexDirection: "column", padding: "10px 6px", gap: 4, display: "flex", alignItems: "center"}}
                  onClick={function() { setClockStyleKey("dateSize", s.id); }}
                >
                  <span style={{fontSize: 16, fontWeight: 700, lineHeight: 1}}>{s.label}</span>
                  <span style={{fontSize: 10, opacity: 0.7}}>{s.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Meta style */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">รูปแบบอุณหภูมิ · Weather/temperature</div>
            <div className="desc">วิธีแสดงอุณหภูมิและสภาพอากาศ</div>
          </div>
          <div className="picker-options" style={{gridTemplateColumns: "repeat(4, 1fr)"}}>
            {metaStyles.map(m => (
              <button
                key={m.id}
                className={"font-card" + (clockStyle.metaStyle === m.id ? " selected" : "")}
                onClick={() => setClockStyleKey("metaStyle", m.id)}
                style={{padding: "16px 12px", textAlign: "center"}}
              >
                <div className="font-name" style={{fontSize: 14, marginBottom: 4}}>{m.label}</div>
                <div className="muted" style={{fontSize: 12}}>{m.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Layout + seconds toggle */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">การจัดวาง · Layout</div>
            <div className="desc">ตำแหน่งของนาฬิกาในจอ</div>
          </div>
          <div style={{display: "flex", gap: 16, alignItems: "center", flex: 1, flexWrap: "wrap"}}>
            <div style={{display: "flex", gap: 6, background: "var(--bg-elev)", padding: 4, borderRadius: 10, border: "1px solid var(--border)"}}>
              {layouts.map(l => (
                <button
                  key={l.id}
                  className="btn ghost"
                  style={clockStyle.layout === l.id ? { background: "var(--surface)", color: "var(--text)" } : {}}
                  onClick={() => setClockStyleKey("layout", l.id)}
                >{l.label}</button>
              ))}
            </div>
            <div style={{display: "flex", alignItems: "center", gap: 10, marginLeft: "auto"}}>
              <span style={{fontSize: 13, color: "var(--text-dim)"}}>แสดงวินาที</span>
              <div
                className={"toggle" + (clockStyle.showSeconds ? " on" : "")}
                onClick={() => setClockStyleKey("showSeconds", !clockStyle.showSeconds)}
              />
            </div>
          </div>
        </div>

        {/* Clock scale */}
        <div className="picker-row">
          <div className="picker-label">
            <div className="title">ขนาดตัวเลข · Clock scale</div>
            <div className="desc">ย่อ / ขยายตัวเลขและข้อความทั้งหมดในโหมดเต็มจอ</div>
          </div>
          <div style={{display: "flex", flexDirection: "column", gap: 10, flex: 1}}>
            <div style={{display: "flex", alignItems: "center", gap: 14}}>
              <button
                className="btn"
                style={{width: 44, height: 44, padding: 0, fontSize: 26, lineHeight: 1, flexShrink: 0}}
                onClick={function() {
                  var cur = clockStyle.clockScale != null ? clockStyle.clockScale : 1;
                  setClockStyleKey("clockScale", Math.max(0.5, Math.round((cur - 0.05) * 100) / 100));
                }}
                aria-label="ลดขนาด"
              >−</button>
              <span style={{
                fontFamily: "var(--font-mono)",
                fontSize: 20,
                fontVariantNumeric: "tabular-nums",
                color: "var(--text)",
                minWidth: 70,
                textAlign: "center",
                fontWeight: 600,
              }}>{Math.round((clockStyle.clockScale != null ? clockStyle.clockScale : 1) * 100)}%</span>
              <button
                className="btn"
                style={{width: 44, height: 44, padding: 0, fontSize: 26, lineHeight: 1, flexShrink: 0}}
                onClick={function() {
                  var cur = clockStyle.clockScale != null ? clockStyle.clockScale : 1;
                  setClockStyleKey("clockScale", Math.min(2.0, Math.round((cur + 0.05) * 100) / 100));
                }}
                aria-label="เพิ่มขนาด"
              >+</button>
            </div>
            <div style={{display: "flex", gap: 6, alignSelf: "flex-end"}}>
              {[
                { v: 0.7,  l: "70%" },
                { v: 0.85, l: "85%" },
                { v: 1.0,  l: "100%" },
                { v: 1.15, l: "115%" },
                { v: 1.3,  l: "130%" },
              ].map(function(p) {
                var cur = clockStyle.clockScale != null ? clockStyle.clockScale : 1;
                var active = Math.abs(cur - p.v) < 0.01;
                return (
                  <button
                    key={p.v}
                    className="btn ghost"
                    style={{
                      fontSize: 12,
                      padding: "4px 10px",
                      background: active ? "var(--surface)" : "transparent",
                      color: active ? "var(--text)" : "var(--text-mute)",
                    }}
                    onClick={function() { setClockStyleKey("clockScale", p.v); }}
                  >{p.l}</button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Display */}
      <div>
        <div className="section-title">หน้าจอ · Display</div>
        <div className="settings-grid">
          <div className="settings-row">
            <div className="label">
              <div className="title">โหมดสี · Theme</div>
              <div className="desc">มืด / สว่าง</div>
            </div>
            <div style={{display: "flex", gap: 6, background: "var(--bg-elev)", padding: 4, borderRadius: 10, border: "1px solid var(--border)"}}>
              <button
                className={"btn ghost"}
                style={theme === "dark" ? { background: "var(--surface)", color: "var(--text)" } : {}}
                onClick={() => setTheme("dark")}
              ><Icon name="moon" size={14}/> มืด</button>
              <button
                className={"btn ghost"}
                style={theme === "light" ? { background: "var(--surface)", color: "var(--text)" } : {}}
                onClick={() => setTheme("light")}
              ><Icon name="sun" size={14}/> สว่าง</button>
            </div>
          </div>

          <div className="settings-row">
            <div className="label">
              <div className="title">สีเน้น · Accent color</div>
              <div className="desc">ตัวเลข สถานะ และปุ่มหลัก</div>
            </div>
            <div className="swatch-row">
              {accents.map(a => (
                <button
                  key={a.id}
                  className={"swatch" + (accent === a.id ? " selected" : "")}
                  style={{background: a.id}}
                  onClick={() => setAccent(a.id)}
                  aria-label={a.label}
                />
              ))}
            </div>
          </div>

          <div className="settings-row">
            <div className="label">
              <div className="title">ขนาดตัวอักษร · Font size</div>
              <div className="desc">ทั้งระบบ</div>
            </div>
            <div className="font-size-row">
              {["sm","md","lg","xl"].map(sz => (
                <button key={sz} className={fontSize === sz ? "on" : ""} onClick={() => setFontSize(sz)}>{sz.toUpperCase()}</button>
              ))}
            </div>
          </div>

          <div className="settings-row">
            <div className="label">
              <div className="title">รูปแบบฟอนต์ · Font family</div>
              <div className="desc">นาฬิกาและ UI</div>
            </div>
            <select className="select" style={{minWidth: 200}} defaultValue="plex">
              <option value="plex">IBM Plex Sans Thai</option>
              <option value="sarabun">Sarabun</option>
              <option value="noto">Noto Sans Thai</option>
              <option value="system">System default</option>
            </select>
          </div>

          <div className="settings-row">
            <div className="label">
              <div className="title">รูปแบบเวลา · Time format</div>
              <div className="desc">12 หรือ 24 ชั่วโมง</div>
            </div>
            <div style={{display: "flex", gap: 6, background: "var(--bg-elev)", padding: 4, borderRadius: 10, border: "1px solid var(--border)"}}>
              <button className="btn ghost" style={timeFormat === "24" ? { background: "var(--surface)", color: "var(--text)" } : {}} onClick={() => setTimeFormat("24")}>24h</button>
              <button className="btn ghost" style={timeFormat === "12" ? { background: "var(--surface)", color: "var(--text)" } : {}} onClick={() => setTimeFormat("12")}>12h</button>
            </div>
          </div>

          <div className="settings-row">
            <div className="label">
              <div className="title">แสดงวินาที · Show seconds</div>
              <div className="desc">ในหน้าหลัก</div>
            </div>
            <div className="toggle" />
          </div>
        </div>
      </div>

      {/* Date & time */}
      <div>
        <div className="section-title">วันเวลาของเครื่อง · Date & time</div>
        <div className="settings-grid">
          <div className="settings-row">
            <div className="label">
              <div className="title">ซิงค์อัตโนมัติ · Auto sync (NTP)</div>
              <div className="desc">time.google.com</div>
            </div>
            <div className={"toggle" + (ntp ? " on" : "")} onClick={() => setNtp(!ntp)} />
          </div>

          <div className="settings-row">
            <div className="label">
              <div className="title">เขตเวลา · Time zone</div>
              <div className="desc">UTC+7 · Bangkok</div>
            </div>
            <select className="select" style={{minWidth: 200}} defaultValue="bkk">
              <option value="bkk">Bangkok (UTC+7)</option>
              <option value="sg">Singapore (UTC+8)</option>
              <option value="tk">Tokyo (UTC+9)</option>
            </select>
          </div>

          <div className="settings-row" style={{gridColumn: "1 / -1", opacity: ntp ? 0.5 : 1, pointerEvents: ntp ? "none" : "auto"}}>
            <div className="label">
              <div className="title">ตั้งวันเวลาด้วยตนเอง · Manual date & time</div>
              <div className="desc">ปิดซิงค์อัตโนมัติก่อนปรับ</div>
            </div>
            <div style={{display: "flex", gap: 8, alignItems: "center"}}>
              <input className="input" style={{width: 72, textAlign: "center"}} value={manualTime.day} onChange={e => setManualTime({...manualTime, day: e.target.value})}/>
              <span className="muted">/</span>
              <input className="input" style={{width: 72, textAlign: "center"}} value={manualTime.month} onChange={e => setManualTime({...manualTime, month: e.target.value})}/>
              <span className="muted">/</span>
              <input className="input" style={{width: 88, textAlign: "center"}} value={manualTime.year} onChange={e => setManualTime({...manualTime, year: e.target.value})}/>
              <span style={{width: 18}}></span>
              <input className="input" style={{width: 72, textAlign: "center"}} value={manualTime.hour} onChange={e => setManualTime({...manualTime, hour: e.target.value})}/>
              <span className="muted">:</span>
              <input className="input" style={{width: 72, textAlign: "center"}} value={manualTime.min} onChange={e => setManualTime({...manualTime, min: e.target.value})}/>
              <button className="btn primary" style={{marginLeft: 8}}><Icon name="check" size={14}/> ตั้งเวลา</button>
            </div>
          </div>
        </div>
      </div>

      {/* Device compatibility — Xiaomi / HyperOS */}
      <div>
        <div className="section-title">ความเข้ากันได้ · Device compatibility</div>
        <div style={{
          padding: "16px 20px",
          background: "var(--surface)",
          border: "1px solid var(--border-soft)",
          borderRadius: "var(--radius-lg)",
          display: "flex", flexDirection: "column", gap: 14,
        }}>
          <div style={{display:"flex", alignItems:"center", gap:10}}>
            <span style={{fontSize:20}}>📱</span>
            <div>
              <div style={{fontWeight:600, fontSize:14}}>Xiaomi · HyperOS · MIUI</div>
              <div style={{fontSize:12, color:"var(--text-mute)", marginTop:2}}>
                ต้องตั้งค่าเพิ่ม 3 ขั้นตอน ไม่งั้นนาฬิกาปลุกอาจไม่ดัง
              </div>
            </div>
          </div>

          {[
            {
              step: "1",
              title: "เปิด Autostart",
              desc: "Settings → Apps → Manage apps → Logicton Clock → Autostart → ON",
              icon: "🔄",
            },
            {
              step: "2",
              title: "ปิด Battery optimization",
              desc: "Settings → Battery & performance → App battery saver → Logicton Clock → No restrictions",
              icon: "🔋",
            },
            {
              step: "3",
              title: "เปิดสิทธิ์ All files access",
              desc: "Settings → Apps → Manage apps → Logicton Clock → Permissions → Files → Allow all",
              icon: "📁",
            },
          ].map(function(item) {
            return (
              <div key={item.step} style={{
                display:"flex", gap:12, alignItems:"flex-start",
                padding:"12px 14px",
                background:"var(--bg-elev)", border:"1px solid var(--border-soft)",
                borderRadius:"var(--radius-md)",
              }}>
                <div style={{
                  width:28, height:28, borderRadius:"50%", flexShrink:0,
                  background:"var(--accent)", color:"var(--bg)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:13, fontWeight:700,
                }}>{item.step}</div>
                <div>
                  <div style={{fontWeight:600, fontSize:13, marginBottom:3}}>
                    {item.icon}&nbsp; {item.title}
                  </div>
                  <div style={{fontSize:11.5, color:"var(--text-dim)", lineHeight:1.65,
                               fontFamily:"var(--font-mono)"}}>
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}

          <div style={{
            fontSize:11.5, color:"var(--text-mute)", lineHeight:1.7,
            padding:"10px 14px", background:"var(--bg-elev)",
            borderRadius:"var(--radius-sm)", border:"1px solid var(--border)",
          }}>
            ⚠️ นาฬิกาปลุกทำงานผ่าน JavaScript ใน WebView —
            แอปต้องทำงานอยู่เบื้องหลัง ไม่ถูก kill<br/>
            แนะนำ: ล็อกแอปใน Recent Apps (กด icon ค้างไว้ → Lock)
          </div>
        </div>
      </div>

      {/* About */}
      <div>
        <div className="section-title">เกี่ยวกับ · About</div>
        <div className="settings-grid">
          <div className="settings-row">
            <div className="label">
              <div className="title">เวอร์ชัน · Version</div>
              <div className="desc">Logicton Clock 1.0.0 · build 2026.05.18</div>
            </div>
            <button className="btn"><Icon name="check" size={14}/> ล่าสุด</button>
          </div>
          <div className="settings-row">
            <div className="label">
              <div className="title">อุปกรณ์ · Device ID</div>
              <div className="desc" style={{fontFamily: "var(--font-mono)", fontSize: 11}}>LGTN-IP-014A · iPad Air (11")</div>
            </div>
            <button className="btn ghost">คัดลอก</button>
          </div>
        </div>
      </div>
    </div>
  );
}

window.SettingsScreen = SettingsScreen;
