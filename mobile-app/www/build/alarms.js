const DAYS_SHORT_TH = ["\u0E2D\u0E32", "\u0E08", "\u0E2D", "\u0E1E", "\u0E1E\u0E24", "\u0E28", "\u0E2A"];
function repeatLabel(days) {
  if (days.length === 7) return "\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19 \xB7 Every day";
  if (days.length === 0) return "\u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27 \xB7 One-time";
  const weekdays = [1, 2, 3, 4, 5];
  const weekends = [0, 6];
  if (days.length === 5 && weekdays.every((d) => days.includes(d))) return "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C \xB7 Weekdays";
  if (days.length === 2 && weekends.every((d) => days.includes(d))) return "\u0E40\u0E2A\u0E32\u0E23\u0E4C\u2013\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C \xB7 Weekends";
  return days.sort().map((d) => DAYS_SHORT_TH[d]).join(" \xB7 ");
}
var DURATION_OPTS = [
  { label: "30 \u0E27\u0E34", val: 30 },
  { label: "1 \u0E19\u0E32\u0E17\u0E35", val: 60 },
  { label: "2 \u0E19\u0E32\u0E17\u0E35", val: 120 },
  { label: "3 \u0E19\u0E32\u0E17\u0E35", val: 180 },
  { label: "5 \u0E19\u0E32\u0E17\u0E35", val: 300 },
  { label: "10 \u0E19\u0E32\u0E17\u0E35", val: 600 },
  { label: "\u0E44\u0E21\u0E48\u0E2B\u0E22\u0E38\u0E14", val: 0 }
];
function AlarmEditor({ alarm, onSave, onClose, onDelete }) {
  const [time, setTime] = useState(alarm.time);
  const [label, setLabel] = useState(alarm.label);
  const [days, setDays] = useState(alarm.days);
  const [sound, setSound] = useState(alarm.sound || "");
  const [duration, setDuration] = useState(alarm.duration != null ? alarm.duration : 60);
  const [pickerOpen, setPickerOpen] = useState(false);
  const toggleDay = (d) => {
    setDays((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort());
  };
  return /* @__PURE__ */ React.createElement("div", { className: "modal-backdrop", onClick: onClose }, /* @__PURE__ */ React.createElement("div", { className: "modal", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement("div", { className: "modal-header" }, /* @__PURE__ */ React.createElement("h2", null, alarm.isNew ? "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E1B\u0E25\u0E38\u0E01 \xB7 New alarm" : "\u0E41\u0E01\u0E49\u0E44\u0E02 \xB7 Edit alarm"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: onClose }, /* @__PURE__ */ React.createElement(Icon, { name: "x", size: 18 }))), /* @__PURE__ */ React.createElement("div", { className: "modal-body" }, /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("label", null, "\u0E40\u0E27\u0E25\u0E32 \xB7 Time"), /* @__PURE__ */ React.createElement(
    "input",
    {
      className: "input time",
      type: "time",
      value: time,
      onChange: (e) => setTime(e.target.value)
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("label", null, "\u0E1B\u0E49\u0E32\u0E22\u0E0A\u0E37\u0E48\u0E2D \xB7 Label"), /* @__PURE__ */ React.createElement("input", { className: "input", value: label, onChange: (e) => setLabel(e.target.value), placeholder: "\u0E40\u0E0A\u0E48\u0E19 \u0E40\u0E23\u0E34\u0E48\u0E21\u0E07\u0E32\u0E19, \u0E1E\u0E31\u0E01\u0E40\u0E17\u0E35\u0E48\u0E22\u0E07" })), /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("label", null, "\u0E17\u0E33\u0E0B\u0E49\u0E33 \xB7 Repeat"), /* @__PURE__ */ React.createElement("div", { className: "repeat-days" }, DAYS_SHORT_TH.map((d, i) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: i,
      className: days.includes(i) ? "on" : "",
      onClick: () => toggleDay(i)
    },
    d
  )))), /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("label", null, "\u0E23\u0E30\u0E22\u0E30\u0E40\u0E27\u0E25\u0E32\u0E1B\u0E25\u0E38\u0E01 \xB7 Duration"), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 } }, DURATION_OPTS.map(function(opt) {
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: opt.val,
        className: "btn" + (duration === opt.val ? " primary" : ""),
        style: { padding: "5px 12px", fontSize: 12, flexShrink: 0 },
        onClick: function() {
          setDuration(opt.val);
        }
      },
      opt.label
    );
  })), duration === 0 && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "var(--text-mute)", marginTop: 4 } }, "\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E14\u0E1B\u0E34\u0E14\u0E40\u0E2D\u0E07\u0E14\u0E49\u0E27\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07 \xB7 Must be dismissed manually")), /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("label", null, "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E1B\u0E25\u0E38\u0E01 \xB7 Sound"), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "input",
      onClick: () => setPickerOpen(true),
      style: {
        textAlign: "left",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 10,
        color: sound ? "var(--text)" : "var(--text-mute)"
      }
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "music", size: 16 }),
    /* @__PURE__ */ React.createElement("span", { style: { flex: 1, wordBreak: "break-all" } }, sound ? AlarmSounds.filename(sound) : "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E08\u0E32\u0E01 /Alarms \xB7 Pick from device"),
    /* @__PURE__ */ React.createElement(Icon, { name: "chevron-right", size: 14 })
  ))), /* @__PURE__ */ React.createElement("div", { className: "modal-footer" }, !alarm.isNew && /* @__PURE__ */ React.createElement("button", { className: "btn danger", style: { marginRight: "auto" }, onClick: () => onDelete(alarm.id) }, /* @__PURE__ */ React.createElement(Icon, { name: "trash", size: 16 }), " \u0E25\u0E1A"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: onClose }, "\u0E22\u0E01\u0E40\u0E25\u0E34\u0E01"), /* @__PURE__ */ React.createElement("button", { className: "btn primary", onClick: () => onSave({ ...alarm, time, label, days, sound, duration, isNew: false }) }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }), " \u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01"))), pickerOpen && /* @__PURE__ */ React.createElement(
    SoundPicker,
    {
      initial: sound,
      onSelect: (f) => {
        setSound(f.uri);
        setPickerOpen(false);
      },
      onClose: () => setPickerOpen(false)
    }
  ));
}
function AlarmsScreen() {
  const { alarms, setAlarms } = useApp();
  const [editing, setEditing] = useState(null);
  const toggle = (id) => setAlarms(alarms.map((a) => a.id === id ? { ...a, enabled: !a.enabled } : a));
  const save = (updated) => {
    if (alarms.find((a) => a.id === updated.id)) {
      setAlarms(alarms.map((a) => a.id === updated.id ? updated : a));
    } else {
      setAlarms([...alarms, updated]);
    }
    setEditing(null);
  };
  const remove = (id) => {
    setAlarms(alarms.filter((a) => a.id !== id));
    setEditing(null);
  };
  const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time));
  return /* @__PURE__ */ React.createElement("div", { style: { height: "100%", display: "flex", flexDirection: "column", gap: 20 } }, /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("div", { className: "section-title" }, "\u0E15\u0E32\u0E23\u0E32\u0E07\u0E1B\u0E25\u0E38\u0E01 \xB7 Alarm schedule", /* @__PURE__ */ React.createElement("span", { className: "count" }, alarms.length)), /* @__PURE__ */ React.createElement("button", { className: "btn primary", onClick: () => setEditing({
    id: Date.now(),
    time: "09:00",
    label: "",
    days: [1, 2, 3, 4, 5],
    enabled: true,
    sound: "",
    duration: 60,
    isNew: true
  }) }, /* @__PURE__ */ React.createElement(Icon, { name: "plus", size: 16 }), " \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1B\u0E25\u0E38\u0E01")), /* @__PURE__ */ React.createElement("div", { className: "list", style: { overflow: "auto", paddingRight: 4 } }, sorted.map((a) => /* @__PURE__ */ React.createElement("div", { key: a.id, className: "list-item" + (!a.enabled ? " dim" : "") }, /* @__PURE__ */ React.createElement("div", { style: {
    fontFamily: "var(--font-mono)",
    fontSize: 38,
    fontWeight: 300,
    letterSpacing: "-0.02em",
    minWidth: 140,
    fontVariantNumeric: "tabular-nums"
  } }, a.time), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 16, fontWeight: 500 } }, a.label || "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E0A\u0E37\u0E48\u0E2D \xB7 Untitled"), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center", fontSize: 13, color: "var(--text-dim)" } }, /* @__PURE__ */ React.createElement("span", { style: { display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement(Icon, { name: "repeat", size: 13 }), " ", repeatLabel(a.days)), /* @__PURE__ */ React.createElement("span", { className: "muted" }, "\xB7"), /* @__PURE__ */ React.createElement("span", { style: { display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement(Icon, { name: "music", size: 13 }), " ", a.sound ? AlarmSounds.filename(a.sound) : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E40\u0E2A\u0E35\u0E22\u0E07"))), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: () => setEditing(a) }, /* @__PURE__ */ React.createElement(Icon, { name: "edit", size: 16 })), /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "toggle" + (a.enabled ? " on" : ""),
      onClick: () => toggle(a.id)
    }
  ))), sorted.length === 0 && /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center", padding: "60px 20px", color: "var(--text-mute)" } }, "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E1B\u0E25\u0E38\u0E01 \xB7 No alarms set yet")), editing && /* @__PURE__ */ React.createElement(
    AlarmEditor,
    {
      alarm: editing,
      onSave: save,
      onClose: () => setEditing(null),
      onDelete: remove
    }
  ));
}
window.AlarmsScreen = AlarmsScreen;
