// Alarms screen

const DAYS_SHORT_TH = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

function repeatLabel(days) {
  if (days.length === 7) return "ทุกวัน · Every day";
  if (days.length === 0) return "ครั้งเดียว · One-time";
  const weekdays = [1,2,3,4,5];
  const weekends = [0,6];
  if (days.length === 5 && weekdays.every(d => days.includes(d))) return "จันทร์–ศุกร์ · Weekdays";
  if (days.length === 2 && weekends.every(d => days.includes(d))) return "เสาร์–อาทิตย์ · Weekends";
  return days.sort().map(d => DAYS_SHORT_TH[d]).join(" · ");
}

var DURATION_OPTS = [
  { label: "30 วิ",    val: 30  },
  { label: "1 นาที",  val: 60  },
  { label: "2 นาที",  val: 120 },
  { label: "3 นาที",  val: 180 },
  { label: "5 นาที",  val: 300 },
  { label: "10 นาที", val: 600 },
  { label: "ไม่หยุด", val: 0   },
];

function AlarmEditor({ alarm, onSave, onClose, onDelete }) {
  const [time, setTime] = useState(alarm.time);
  const [label, setLabel] = useState(alarm.label);
  const [days, setDays] = useState(alarm.days);
  const [sound, setSound] = useState(alarm.sound || "");
  const [duration, setDuration] = useState(alarm.duration != null ? alarm.duration : 60);
  const [pickerOpen, setPickerOpen] = useState(false);

  const toggleDay = (d) => {
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort());
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{alarm.isNew ? "เพิ่มนาฬิกาปลุก · New alarm" : "แก้ไข · Edit alarm"}</h2>
          <button className="btn ghost" onClick={onClose}><Icon name="x" size={18}/></button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>เวลา · Time</label>
            <input
              className="input time"
              type="time"
              value={time}
              onChange={e => setTime(e.target.value)}
            />
          </div>
          <div className="field">
            <label>ป้ายชื่อ · Label</label>
            <input className="input" value={label} onChange={e => setLabel(e.target.value)} placeholder="เช่น เริ่มงาน, พักเที่ยง" />
          </div>
          <div className="field">
            <label>ทำซ้ำ · Repeat</label>
            <div className="repeat-days">
              {DAYS_SHORT_TH.map((d, i) => (
                <button
                  key={i}
                  className={days.includes(i) ? "on" : ""}
                  onClick={() => toggleDay(i)}
                >{d}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>ระยะเวลาปลุก · Duration</label>
            <div style={{display:"flex", flexWrap:"wrap", gap:6}}>
              {DURATION_OPTS.map(function(opt) {
                return (
                  <button
                    key={opt.val}
                    className={"btn" + (duration === opt.val ? " primary" : "")}
                    style={{padding:"5px 12px", fontSize:12, flexShrink:0}}
                    onClick={function() { setDuration(opt.val); }}
                  >{opt.label}</button>
                );
              })}
            </div>
            {duration === 0 && (
              <div style={{fontSize:12, color:"var(--text-mute)", marginTop:4}}>
                ต้องกดปิดเองด้วยตนเอง · Must be dismissed manually
              </div>
            )}
          </div>
          <div className="field">
            <label>เสียงปลุก · Sound</label>
            <button
              className="input"
              onClick={() => setPickerOpen(true)}
              style={{
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 10,
                color: sound ? "var(--text)" : "var(--text-mute)",
              }}
            >
              <Icon name="music" size={16}/>
              <span style={{flex: 1, wordBreak: "break-all"}}>
                {sound ? AlarmSounds.filename(sound) : "เลือกเสียงจาก /Alarms · Pick from device"}
              </span>
              <Icon name="chevron-right" size={14}/>
            </button>
          </div>
        </div>
        <div className="modal-footer">
          {!alarm.isNew && (
            <button className="btn danger" style={{marginRight: "auto"}} onClick={() => onDelete(alarm.id)}>
              <Icon name="trash" size={16}/> ลบ
            </button>
          )}
          <button className="btn ghost" onClick={onClose}>ยกเลิก</button>
          <button className="btn primary" onClick={() => onSave({ ...alarm, time, label, days, sound, duration, isNew: false })}>
            <Icon name="check" size={16}/> บันทึก
          </button>
        </div>
      </div>
      {pickerOpen && (
        <SoundPicker
          initial={sound}
          onSelect={(f) => { setSound(f.uri); setPickerOpen(false); }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}

function AlarmsScreen() {
  const { alarms, setAlarms } = useApp();
  const [editing, setEditing] = useState(null);

  const toggle = (id) => setAlarms(alarms.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  const save = (updated) => {
    if (alarms.find(a => a.id === updated.id)) {
      setAlarms(alarms.map(a => a.id === updated.id ? updated : a));
    } else {
      setAlarms([...alarms, updated]);
    }
    setEditing(null);
  };
  const remove = (id) => { setAlarms(alarms.filter(a => a.id !== id)); setEditing(null); };

  const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div style={{height: "100%", display: "flex", flexDirection: "column", gap: 20}}>
      <div className="between">
        <div className="section-title">
          ตารางปลุก · Alarm schedule
          <span className="count">{alarms.length}</span>
        </div>
        <button className="btn primary" onClick={() => setEditing({
          id: Date.now(),
          time: "09:00",
          label: "",
          days: [1,2,3,4,5],
          enabled: true,
          sound: "",
          duration: 60,
          isNew: true,
        })}>
          <Icon name="plus" size={16}/> เพิ่มปลุก
        </button>
      </div>

      <div className="list" style={{overflow: "auto", paddingRight: 4}}>
        {sorted.map(a => (
          <div key={a.id} className={"list-item" + (!a.enabled ? " dim" : "")}>
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: 38,
              fontWeight: 300,
              letterSpacing: "-0.02em",
              minWidth: 140,
              fontVariantNumeric: "tabular-nums",
            }}>{a.time}</div>

            <div style={{flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4}}>
              <div style={{fontSize: 16, fontWeight: 500}}>{a.label || "ไม่มีชื่อ · Untitled"}</div>
              <div style={{display: "flex", gap: 12, alignItems: "center", fontSize: 13, color: "var(--text-dim)"}}>
                <span style={{display: "flex", alignItems: "center", gap: 6}}>
                  <Icon name="repeat" size={13}/> {repeatLabel(a.days)}
                </span>
                <span className="muted">·</span>
                <span style={{display: "flex", alignItems: "center", gap: 6}}>
                  <Icon name="music" size={13}/> {a.sound ? AlarmSounds.filename(a.sound) : "ยังไม่ได้เลือกเสียง"}
                </span>
              </div>
            </div>

            <button className="btn ghost" onClick={() => setEditing(a)}><Icon name="edit" size={16}/></button>
            <div
              className={"toggle" + (a.enabled ? " on" : "")}
              onClick={() => toggle(a.id)}
            />
          </div>
        ))}
        {sorted.length === 0 && (
          <div style={{textAlign: "center", padding: "60px 20px", color: "var(--text-mute)"}}>
            ยังไม่มีนาฬิกาปลุก · No alarms set yet
          </div>
        )}
      </div>

      {editing && (
        <AlarmEditor
          alarm={editing}
          onSave={save}
          onClose={() => setEditing(null)}
          onDelete={remove}
        />
      )}
    </div>
  );
}

window.AlarmsScreen = AlarmsScreen;
