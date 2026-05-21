// Google Drive integration — OAuth flow + folder picker + upload queue

// Mock Drive folder tree
const DRIVE_TREE = {
  root: {
    name: "My Drive",
    children: ["logiton", "personal", "shared", "projects", "archive"],
  },
  logiton: { name: "Logiton", children: ["attendance", "reports", "policies"], parent: "root" },
  attendance: { name: "Attendance", children: ["2026-05", "2026-04", "2026-03"], parent: "logiton" },
  "2026-05": { name: "2026-05", children: [], parent: "attendance", count: 48 },
  "2026-04": { name: "2026-04", children: [], parent: "attendance", count: 142 },
  "2026-03": { name: "2026-03", children: [], parent: "attendance", count: 156 },
  reports: { name: "Reports", children: [], parent: "logiton", count: 12 },
  policies: { name: "Policies", children: [], parent: "logiton", count: 6 },
  personal: { name: "Personal", children: [], parent: "root", count: 24 },
  shared: { name: "Shared with me", children: [], parent: "root", count: 8 },
  projects: { name: "Projects", children: [], parent: "root", count: 33 },
  archive: { name: "Archive", children: [], parent: "root", count: 92 },
};

function pathFor(id) {
  const parts = [];
  let cur = id;
  while (cur) {
    parts.unshift(cur);
    cur = DRIVE_TREE[cur]?.parent;
  }
  return parts;
}

function OAuthFlow({ stage, setStage, onComplete }) {
  return (
    <div className="modal-backdrop" onClick={() => setStage(null)}>
      <div className="oauth-window" onClick={e => e.stopPropagation()}>
        <div className="oauth-bar">
          <span className="dot r"/>
          <span className="dot y"/>
          <span className="dot g"/>
          <span className="url">🔒 accounts.google.com/oauth/authorize?client_id=logiton…</span>
        </div>
        <div className="oauth-body">
          <div className="oauth-logo">
            <Icon name="google" size={28}/>
            <span>Sign in with Google</span>
          </div>

          {stage === "choose" && (
            <>
              <h2>Choose an account</h2>
              <p style={{marginTop: 6}}>เลือกบัญชีที่จะใช้กับ <strong>Logiton Clock</strong></p>
              <div style={{marginTop: 18}}>
                <button className="oauth-account" onClick={() => setStage("consent")}>
                  <div className="avatar">L</div>
                  <div className="info">
                    <div className="n">Logiton Check-in</div>
                    <div className="e">checkin@logiton.co.th</div>
                  </div>
                </button>
                <button className="oauth-account" onClick={() => setStage("consent")}>
                  <div className="avatar" style={{background: "linear-gradient(135deg, oklch(0.7 0.18 30), oklch(0.65 0.15 50))"}}>A</div>
                  <div className="info">
                    <div className="n">Admin HR</div>
                    <div className="e">hr@logiton.co.th</div>
                  </div>
                </button>
                <button className="oauth-account" style={{color: "oklch(0.4 0.15 250)"}} onClick={() => setStage("consent")}>
                  <div className="avatar" style={{background: "oklch(0.92 0 0)", color: "oklch(0.4 0 0)"}}>+</div>
                  <div className="info">
                    <div className="n">ใช้บัญชีอื่น · Use another account</div>
                  </div>
                </button>
              </div>
              <div className="oauth-buttons">
                <button className="oauth-btn cancel" onClick={() => setStage(null)}>ยกเลิก</button>
              </div>
            </>
          )}

          {stage === "consent" && (
            <>
              <h2>Logiton Clock ขออนุญาต</h2>
              <p style={{marginTop: 6}}>เพื่ออัปโหลดรูปภาพไปยังบัญชี Google ของคุณ</p>
              <div className="oauth-account" style={{cursor: "default", marginTop: 16}}>
                <div className="avatar">L</div>
                <div className="info">
                  <div className="n">Logiton Check-in</div>
                  <div className="e">checkin@logiton.co.th</div>
                </div>
              </div>
              <ul className="oauth-perm">
                <li>ดูและจัดการไฟล์ใน Google Drive ของคุณ</li>
                <li>สร้างโฟลเดอร์ใหม่สำหรับเก็บภาพเช็คอิน</li>
                <li>อัปโหลดรูปภาพและข้อมูลเมตา (เวลา, ตำแหน่ง)</li>
              </ul>
              <p style={{fontSize: 12, color: "oklch(0.5 0 0)", lineHeight: 1.5}}>
                การให้สิทธิ์จะคงอยู่จนกว่าคุณจะยกเลิกในการตั้งค่าบัญชี Google
              </p>
              <div className="oauth-buttons">
                <button className="oauth-btn cancel" onClick={() => setStage(null)}>ยกเลิก</button>
                <button className="oauth-btn allow" onClick={onComplete}>อนุญาต · Allow</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function FolderPicker({ initial, onConfirm, onClose, drive }) {
  const [currentParent, setCurrentParent] = useState(() => {
    // start at parent of the currently selected folder
    return DRIVE_TREE[initial]?.parent || "root";
  });
  const [selected, setSelected] = useState(initial);
  const [newFolderName, setNewFolderName] = useState("");
  const [creatingNew, setCreatingNew] = useState(false);

  const parent = DRIVE_TREE[currentParent];
  const children = parent ? parent.children : [];
  const breadcrumb = pathFor(currentParent);

  const enter = (id) => {
    if (DRIVE_TREE[id]?.children?.length > 0 || DRIVE_TREE[id]?.children?.length === 0) {
      // navigate into it if it has children, else just select
      const has = DRIVE_TREE[id].children.length > 0;
      if (has) {
        setCurrentParent(id);
      }
      setSelected(id);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{width: 580, maxHeight: "78%"}} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2><Icon name="folder-open" size={18}/> เลือกโฟลเดอร์ · Choose folder</h2>
          <button className="btn ghost" onClick={onClose}><Icon name="x" size={18}/></button>
        </div>
        <div className="modal-body" style={{gap: 12}}>
          <div className="folder-breadcrumb">
            <Icon name="drive-color" size={14}/>
            {breadcrumb.map((id, i) => (
              <React.Fragment key={id}>
                <button
                  className={"crumb" + (i === breadcrumb.length - 1 ? " current" : "")}
                  onClick={() => setCurrentParent(id)}
                >{DRIVE_TREE[id]?.name}</button>
                {i < breadcrumb.length - 1 && <Icon name="chevron-right" size={12}/>}
              </React.Fragment>
            ))}
          </div>

          <div className="folder-list" style={{maxHeight: 280}}>
            {children.length === 0 && (
              <div style={{padding: "30px 12px", textAlign: "center", color: "var(--text-mute)", fontSize: 13}}>
                โฟลเดอร์ว่างเปล่า · empty folder
              </div>
            )}
            {children.map(id => {
              const folder = DRIVE_TREE[id];
              const hasSub = folder.children.length > 0;
              return (
                <button
                  key={id}
                  className={"folder-row" + (selected === id ? " selected" : "")}
                  onClick={() => enter(id)}
                  onDoubleClick={() => hasSub && setCurrentParent(id)}
                >
                  <Icon name="folder" size={18} color={selected === id ? "var(--accent)" : "var(--text-dim)"}/>
                  <span style={{flex: 1}}>{folder.name}</span>
                  {folder.count != null && <span className="meta">{folder.count} files</span>}
                  {hasSub && <Icon name="chevron-right" size={14} color="var(--text-mute)"/>}
                  {selected === id && !hasSub && <span className="check"><Icon name="check" size={16}/></span>}
                </button>
              );
            })}

            {creatingNew && (
              <div style={{display: "flex", gap: 8, padding: 10, alignItems: "center"}}>
                <Icon name="folder" size={18} color="var(--accent)"/>
                <input
                  className="input"
                  style={{flex: 1, fontSize: 14, padding: "8px 10px"}}
                  placeholder="ชื่อโฟลเดอร์ใหม่"
                  value={newFolderName}
                  onChange={e => setNewFolderName(e.target.value)}
                  autoFocus
                />
                <button className="btn" onClick={() => { setCreatingNew(false); setNewFolderName(""); }}>ยกเลิก</button>
                <button className="btn primary" onClick={() => { setCreatingNew(false); setNewFolderName(""); }}>สร้าง</button>
              </div>
            )}
          </div>

          <button className="btn ghost" style={{alignSelf: "flex-start"}} onClick={() => setCreatingNew(true)}>
            <Icon name="plus" size={14}/> สร้างโฟลเดอร์ใหม่
          </button>
        </div>
        <div className="modal-footer">
          <div style={{marginRight: "auto", fontSize: 13, color: "var(--text-dim)"}}>
            <span style={{color: "var(--text-mute)"}}>ปลายทาง · destination:</span>
            <strong style={{color: "var(--text)", marginLeft: 8, fontFamily: "var(--font-mono)", fontSize: 12}}>
              {pathFor(selected).map(id => DRIVE_TREE[id]?.name).join(" / ")}
            </strong>
          </div>
          <button className="btn ghost" onClick={onClose}>ยกเลิก</button>
          <button className="btn primary" onClick={() => onConfirm(selected)}>
            <Icon name="check" size={16}/> ใช้โฟลเดอร์นี้
          </button>
        </div>
      </div>
    </div>
  );
}

function DriveScreen() {
  const { drive, setDrive, uploads } = useApp();
  const [authStage, setAuthStage] = useState(null);   // null | "choose" | "consent"
  const [showPicker, setShowPicker] = useState(false);

  const connect = () => setAuthStage("choose");
  const onAuthComplete = () => {
    setAuthStage(null);
    setDrive({
      connected: true,
      email: "checkin@logiton.co.th",
      name: "Logiton Check-in",
      folder: "Logiton/Attendance/2026-05",
      folderId: "2026-05",
    });
    // open folder picker right after auth if no folder set
    setTimeout(() => setShowPicker(true), 200);
  };

  const disconnect = () => setDrive({ connected: false, email: "", name: "", folder: "", folderId: "" });

  const onFolderPicked = (id) => {
    const path = pathFor(id).slice(1).map(x => DRIVE_TREE[x]?.name).join("/");
    setDrive({ ...drive, folder: path, folderId: id });
    setShowPicker(false);
  };

  if (!drive.connected) {
    return (
      <>
        <div className="drive-empty">
          <div className="icon"><Icon name="drive-color" size={42}/></div>
          <div>
            <h2>เชื่อมต่อ Google Drive</h2>
            <p style={{marginTop: 8}}>
              อัปโหลดรูปเช็คอินอัตโนมัติไปยังโฟลเดอร์ที่เลือกใน Google Drive
              เพื่อเก็บบันทึกและเข้าถึงข้อมูลจากที่ไหนก็ได้
            </p>
          </div>
          <button className="btn primary" style={{padding: "14px 22px", fontSize: 15}} onClick={connect}>
            <Icon name="google" size={18}/> เชื่อมต่อด้วย Google
          </button>
          <div style={{fontSize: 12, color: "var(--text-mute)", textAlign: "center", maxWidth: 400, lineHeight: 1.6}}>
            ระบบจะขออนุญาตเข้าถึง Google Drive ของคุณเท่านั้น<br/>
            ไม่สามารถเข้าถึง Gmail, Calendar หรือบริการอื่น
          </div>
        </div>
        {authStage && <OAuthFlow stage={authStage} setStage={setAuthStage} onComplete={onAuthComplete}/>}
      </>
    );
  }

  return (
    <div className="drive-grid">
      {/* LEFT — account + folder */}
      <div className="drive-card">
        <div className="section-title" style={{margin: 0}}>บัญชีและโฟลเดอร์ · Account & folder</div>

        <div className="drive-account">
          <div className="drive-avatar">L</div>
          <div className="info">
            <div className="name">{drive.name}</div>
            <div className="email">{drive.email}</div>
          </div>
          <button className="btn ghost" onClick={disconnect} title="ตัดการเชื่อมต่อ">
            <Icon name="x" size={16}/>
          </button>
        </div>

        <div style={{
          padding: 18,
          background: "var(--bg-elev)",
          border: "1px solid var(--border-soft)",
          borderRadius: "var(--radius-md)",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}>
          <div style={{fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-mute)", fontWeight: 600}}>
            โฟลเดอร์ปลายทาง · Upload destination
          </div>
          <div style={{display: "flex", alignItems: "center", gap: 12}}>
            <Icon name="folder-open" size={28} color="var(--accent)"/>
            <div style={{flex: 1, minWidth: 0}}>
              <div style={{fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 500, wordBreak: "break-all"}}>
                {drive.folder}
              </div>
              <div style={{fontSize: 12, color: "var(--text-mute)", marginTop: 2}}>
                drive.google.com/.../{drive.folderId}
              </div>
            </div>
          </div>
          <button className="btn" onClick={() => setShowPicker(true)} style={{alignSelf: "flex-start"}}>
            <Icon name="folder" size={14}/> เปลี่ยนโฟลเดอร์
          </button>
        </div>

        <div style={{
          padding: 14,
          background: "var(--bg-elev)",
          border: "1px solid var(--border-soft)",
          borderRadius: "var(--radius-md)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
          <div>
            <div style={{fontSize: 14, fontWeight: 500}}>อัปโหลดอัตโนมัติ · Auto-upload</div>
            <div style={{fontSize: 12, color: "var(--text-mute)", marginTop: 2}}>อัปโหลดทันทีที่ถ่ายเสร็จ</div>
          </div>
          <div className="toggle on" />
        </div>

        <div style={{marginTop: "auto", display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: "var(--text-mute)"}}>
          <div className="between" style={{fontSize: 12}}>
            <span>พื้นที่ใช้งาน · Storage used</span>
            <span style={{color: "var(--text)", fontVariantNumeric: "tabular-nums"}}>2.4 / 15 GB</span>
          </div>
          <div style={{height: 4, background: "var(--surface)", borderRadius: 2, overflow: "hidden"}}>
            <div style={{height: "100%", width: "16%", background: "var(--accent)"}}/>
          </div>
        </div>
      </div>

      {/* RIGHT — recent uploads */}
      <div className="drive-card">
        <div className="between">
          <div className="section-title" style={{margin: 0}}>
            อัปโหลดล่าสุด · Recent uploads
            <span className="count">{uploads.length}</span>
          </div>
          <button className="btn ghost">
            <Icon name="external" size={14}/> Open in Drive
          </button>
        </div>

        <div style={{flex: 1, overflow: "auto", display: "flex", flexDirection: "column", gap: 8, paddingRight: 4}}>
          {uploads.map(u => (
            <div key={u.id} className="upload-row">
              <div className="upload-thumb"/>
              <div className="meta">
                <div className="filename">{u.name}</div>
                <div className="time">{u.time} · {drive.folder.split("/").slice(-1)[0]}</div>
              </div>
              <div className={"state " + u.state}>
                {u.state === "done" && "✓ Uploaded"}
                {u.state === "uploading" && "Uploading…"}
                {u.state === "queued" && "Queued"}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showPicker && (
        <FolderPicker
          initial={drive.folderId || "root"}
          drive={drive}
          onConfirm={onFolderPicked}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}

window.DriveScreen = DriveScreen;
