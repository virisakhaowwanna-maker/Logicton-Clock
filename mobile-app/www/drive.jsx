// Google Drive — Google Apps Script Web App integration
//
// No OAuth, no API keys.  The admin deploys a one-time Apps Script Web App
// and pastes its URL here.  The script runs as the owner and handles folder
// creation + file upload entirely on the server side.

var MONTHS_EN = ["January","February","March","April","May","June",
                 "July","August","September","October","November","December"];

// Apps Script source code shown to the user so they can copy-paste it
var APPS_SCRIPT_CODE = [
  'var ROOT_FOLDER_ID = "PASTE_YOUR_FOLDER_ID_HERE"; // ← เปลี่ยนตรงนี้',
  '',
  'function doPost(e) {',
  '  try {',
  '    var d = JSON.parse(e.postData.contents);',
  '    var root = DriveApp.getFolderById(ROOT_FOLDER_ID);',
  '    var folder = [d.year, d.month, d.day, d.period].reduce(function(p, n) {',
  '      var it = p.getFoldersByName(n);',
  '      return it.hasNext() ? it.next() : p.createFolder(n);',
  '    }, root);',
  '    var blob = Utilities.newBlob(',
  '      Utilities.base64Decode(d.base64), "image/jpeg", d.filename);',
  '    var file = folder.createFile(blob);',
  '    return out(true, { id: file.getId(), name: file.getName() });',
  '  } catch(err) { return out(false, { error: String(err) }); }',
  '}',
  '',
  'function doGet() {',
  '  return out(true, { status: "Logicton Drive OK" });',
  '}',
  '',
  'function out(ok, data) {',
  '  return ContentService',
  '    .createTextOutput(JSON.stringify(Object.assign({ ok: ok }, data)))',
  '    .setMimeType(ContentService.MimeType.JSON);',
  '}',
].join("\n");

function DriveScreen() {
  var appCtx = useApp();
  var drive   = appCtx.drive;
  var uploads = appCtx.uploads;

  // URL input (mirrors what's stored in DriveAPI / localStorage)
  var [urlInput,    setUrlInput]    = useState(function() {
    return window.DriveAPI ? DriveAPI.getWebAppUrl() : "";
  });
  // test: "idle" | "testing" | "ok" | "error"
  var [testStatus,  setTestStatus]  = useState("idle");
  var [testError,   setTestError]   = useState("");
  // whether the code block is expanded
  var [codeOpen,    setCodeOpen]    = useState(false);
  // copy feedback
  var [copied,      setCopied]      = useState(false);

  var connected = drive.connected;

  var today      = new Date();
  var todayYear  = String(today.getFullYear());
  var todayMonth = MONTHS_EN[today.getMonth()];
  var todayDay   = String(today.getDate()).padStart(2, "0");

  // ── Handlers ──────────────────────────────────────────────────────────────

  var runTest = function() {
    var url = urlInput.trim();
    if (!url) { setTestError("กรุณาใส่ URL ก่อน · Please enter a URL"); return; }
    setTestStatus("testing");
    setTestError("");
    DriveAPI.testConnection(url)
      .then(function() { setTestStatus("ok"); })
      .catch(function(err) {
        setTestStatus("error");
        setTestError((err && err.message) || String(err));
      });
  };

  var saveUrl = function() {
    var url = urlInput.trim();
    if (!url) { setTestError("กรุณาใส่ URL ก่อน · Please enter a URL"); return; }
    if (!window.DriveAPI) return;
    DriveAPI.setWebAppUrl(url);
    setTestStatus("idle");
    setTestError("");
  };

  var disconnect = function() {
    if (window.DriveAPI) DriveAPI.signOut();
    setUrlInput("");
    setTestStatus("idle");
    setTestError("");
  };

  var copyCode = function() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(APPS_SCRIPT_CODE).then(function() {
        setCopied(true);
        setTimeout(function() { setCopied(false); }, 2000);
      });
    } else {
      // fallback — select text from hidden textarea
      var ta = document.createElement("textarea");
      ta.value = APPS_SCRIPT_CODE;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); setCopied(true); setTimeout(function() { setCopied(false); }, 2000); } catch(e) {}
      document.body.removeChild(ta);
    }
  };

  // ── Not connected ──────────────────────────────────────────────────────────

  if (!connected) {
    return (
      <div className="drive-grid">

        {/* LEFT — Setup guide (steps 1 & 2) */}
        <div className="drive-card drive-card--setup">

          {/* Header */}
          <div style={{display:"flex", alignItems:"center", gap:14, paddingBottom:4}}>
            <div style={{
              width:48, height:48, borderRadius:14, flexShrink:0,
              background:"var(--bg-elev)", border:"1px solid var(--border-soft)",
              display:"flex", alignItems:"center", justifyContent:"center",
            }}>
              <Icon name="drive-color" size={28}/>
            </div>
            <div>
              <div style={{fontWeight:600, fontSize:17, letterSpacing:"-0.01em"}}>
                เชื่อมต่อ Google Drive
              </div>
              <div style={{fontSize:12, color:"var(--text-mute)", marginTop:2}}>
                ไม่ต้องใช้ OAuth · ใช้เพียง Apps Script URL เดียว
              </div>
            </div>
          </div>

          <div style={{height:1, background:"var(--border-soft)"}}/>

          {/* Step 1 */}
          <div style={{display:"flex", gap:12, alignItems:"flex-start"}}>
            <div style={stepBadge}>1</div>
            <div style={{flex:1}}>
              <div style={stepTitle}>สร้างโฟลเดอร์ใน Google Drive</div>
              <div style={{...stepDesc, marginTop:4}}>
                เปิด <span style={{color:"var(--accent)"}}>drive.google.com</span> → สร้างโฟลเดอร์ใหม่<br/>
                คัดลอก <strong>Folder ID</strong> จาก URL ของโฟลเดอร์
              </div>
              <div style={{
                marginTop:6, fontFamily:"var(--font-mono)", fontSize:11, padding:"5px 9px",
                background:"var(--surface)", borderRadius:"var(--radius-sm)",
                border:"1px solid var(--border)", color:"var(--text-dim)",
                wordBreak:"break-all", lineHeight:1.5,
              }}>
                …/folders/<span style={{color:"var(--accent)",fontWeight:600}}>FOLDER_ID</span>?usp=sharing
              </div>
            </div>
          </div>

          <div style={{height:1, background:"var(--border-soft)"}}/>

          {/* Step 2 */}
          <div style={{display:"flex", gap:12, alignItems:"flex-start", flex:1}}>
            <div style={stepBadge}>2</div>
            <div style={{flex:1, display:"flex", flexDirection:"column", gap:6, minWidth:0}}>
              <div style={stepTitle}>สร้าง Apps Script</div>
              <div style={stepDesc}>
                <span style={{color:"var(--accent)"}}>script.google.com</span> → New project<br/>
                วางโค้ด → เปลี่ยน <code style={inlineCode}>ROOT_FOLDER_ID</code><br/>
                Deploy → Web app &nbsp;·&nbsp; <strong>Execute as: Me</strong><br/>
                <strong>Who has access: Anyone</strong>
              </div>

              {/* Code block */}
              <div style={{
                border:"1px solid var(--border-soft)", borderRadius:"var(--radius-sm)",
                overflow:"hidden", marginTop:2,
              }}>
                <div style={{
                  display:"flex", alignItems:"center", justifyContent:"space-between",
                  padding:"7px 12px", background:"var(--bg-elev)",
                  borderBottom: codeOpen ? "1px solid var(--border-soft)" : "none",
                }}>
                  <button
                    onClick={function() { setCodeOpen(function(o) { return !o; }); }}
                    style={{
                      background:"none", border:"none", cursor:"pointer", padding:0,
                      display:"flex", alignItems:"center", gap:6,
                      color:"var(--text-dim)", fontSize:12, fontWeight:600,
                    }}
                  >
                    <span style={{fontSize:10}}>{codeOpen ? "▼" : "▶"}</span>
                    Apps Script Code
                    <span style={{fontFamily:"var(--font-mono)", fontWeight:400, color:"var(--text-mute)", fontSize:11}}>
                      ({APPS_SCRIPT_CODE.split("\n").length} lines)
                    </span>
                  </button>
                  <button
                    onClick={copyCode}
                    style={{
                      padding:"3px 10px", fontSize:11, fontWeight:500,
                      background: copied ? "var(--accent)" : "var(--surface)",
                      color: copied ? "var(--bg)" : "var(--text-dim)",
                      border:"1px solid var(--border-soft)", borderRadius:"var(--radius-sm)",
                      cursor:"pointer", transition:"all 0.2s",
                    }}
                  >
                    {copied ? "✓ คัดลอกแล้ว" : "📋 คัดลอก"}
                  </button>
                </div>
                {codeOpen && (
                  <pre style={{
                    margin:0, padding:"10px 12px",
                    fontFamily:"var(--font-mono)", fontSize:11, lineHeight:1.65,
                    color:"var(--text-dim)", background:"var(--surface)",
                    overflowX:"auto", maxHeight:200, overflowY:"auto",
                    WebkitUserSelect:"text", userSelect:"text",
                  }}>
                    {APPS_SCRIPT_CODE}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — Step 3: Connect */}
        <div className="drive-card drive-card--connect">

          {/* Step 3 header */}
          <div style={{display:"flex", gap:12, alignItems:"center"}}>
            <div style={stepBadge}>3</div>
            <div>
              <div style={stepTitle}>วาง Web App URL</div>
              <div style={{...stepDesc, marginTop:2}}>
                หลัง Deploy → copy URL ที่ลงท้าย <code style={inlineCode}>/exec</code>
              </div>
            </div>
          </div>

          {/* URL input */}
          <div style={{display:"flex", gap:8}}>
            <input
              className="input"
              placeholder="https://script.google.com/macros/s/…/exec"
              value={urlInput}
              onChange={function(e) {
                setUrlInput(e.target.value);
                setTestStatus("idle");
                setTestError("");
              }}
              style={{flex:1, fontFamily:"var(--font-mono)", fontSize:12,
                      WebkitUserSelect:"text", userSelect:"text"}}
            />
            <button
              className={"btn" + (testStatus === "ok" ? " primary" : "")}
              onClick={runTest}
              disabled={testStatus === "testing"}
              style={{flexShrink:0, minWidth:72, fontWeight:600}}
            >
              {testStatus === "testing" ? (
                <span style={{
                  display:"inline-block", width:14, height:14, borderRadius:"50%",
                  border:"2px solid var(--border)", borderTopColor:"var(--accent)",
                  animation:"spin 0.9s linear infinite", verticalAlign:"middle",
                }}/>
              ) : testStatus === "ok" ? "✓ OK" : "Test"}
            </button>
          </div>

          {/* Test feedback */}
          {testStatus === "ok" && (
            <div style={{
              fontSize:13, color:"#8DDC94", padding:"10px 14px",
              background:"rgba(141,220,148,0.08)", borderRadius:"var(--radius-sm)",
              border:"1px solid rgba(141,220,148,0.2)",
              display:"flex", alignItems:"center", gap:8,
            }}>
              <span style={{fontSize:16}}>✓</span>
              <span>เชื่อมต่อสำเร็จ · Apps Script ตอบสนองปกติ</span>
            </div>
          )}
          {(testStatus === "error" || (testError && testStatus === "idle")) && (
            <div style={{
              fontSize:12, color:"#e08a8a", padding:"10px 14px",
              background:"rgba(224,138,138,0.08)", borderRadius:"var(--radius-sm)",
              border:"1px solid rgba(224,138,138,0.2)", wordBreak:"break-word",
              display:"flex", gap:8,
            }}>
              <span>✗</span><span>{testError}</span>
            </div>
          )}

          {/* Folder preview */}
          <div style={{
            padding:"12px 14px", background:"var(--bg-elev)",
            border:"1px solid var(--border-soft)", borderRadius:"var(--radius-md)",
          }}>
            <div style={{fontSize:11, fontWeight:600, letterSpacing:"0.1em",
                         textTransform:"uppercase", color:"var(--text-mute)", marginBottom:8}}>
              โครงสร้างโฟลเดอร์
            </div>
            <div style={{fontFamily:"var(--font-mono)", fontSize:11.5, lineHeight:2, color:"var(--text-dim)"}}>
              <div><Icon name="drive-color" size={11}/>&nbsp;[Your Drive folder]</div>
              <div style={{marginLeft:14}}><Icon name="folder" size={11}/>&nbsp;<span style={{color:"var(--accent)"}}>{todayYear}</span> / {todayMonth} / {todayDay}</div>
              <div style={{marginLeft:28, color:"var(--text-mute)"}}>
                ├ เช้า (00:00–11:59) &nbsp;└ บ่าย (12:00–23:59)
              </div>
            </div>
          </div>

          {/* Save button */}
          <button
            className="btn primary"
            style={{width:"100%", padding:"14px", fontSize:15, fontWeight:600, justifyContent:"center"}}
            onClick={saveUrl}
            disabled={!urlInput.trim()}
          >
            <Icon name="check" size={18}/>&nbsp; บันทึกและเชื่อมต่อ · Save &amp; Connect
          </button>

          <div style={{fontSize:11, color:"var(--text-mute)", textAlign:"center", lineHeight:1.7}}>
            Script ทำงานในฐานะเจ้าของ Drive · ไม่มีการแชร์รหัสผ่าน<br/>
            ลบ deployment ได้ตลอดเวลาจาก script.google.com
          </div>
        </div>

        <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
      </div>
    );
  }

  // ── Connected ──────────────────────────────────────────────────────────────

  var scriptUrl = window.DriveAPI ? DriveAPI.getWebAppUrl() : "";
  var shortUrl  = scriptUrl ? scriptUrl.replace(/^https:\/\/script\.google\.com\/macros\/s\//, "…/").replace(/\/exec$/, "/exec") : "";

  return (
    <div className="drive-grid">
      {/* LEFT — status + folder structure */}
      <div className="drive-card">
        <div className="section-title" style={{margin:0}}>การเชื่อมต่อ · Connection</div>

        {/* Account row */}
        <div className="drive-account">
          <div className="drive-avatar"
               style={{background:"linear-gradient(135deg,#8DDC94,#4db8b0)", fontSize:20}}>
            S
          </div>
          <div className="info">
            <div className="name">Apps Script Web App</div>
            <div className="email" style={{color:"#8DDC94"}}>
              ● เชื่อมต่อแล้ว · Connected
            </div>
            {shortUrl && (
              <div style={{
                fontFamily:"var(--font-mono)", fontSize:11,
                color:"var(--text-mute)", marginTop:3,
                wordBreak:"break-all",
              }}>
                {shortUrl}
              </div>
            )}
          </div>
          <button className="btn ghost" onClick={disconnect} title="ตัดการเชื่อมต่อ · Disconnect">
            <Icon name="x" size={16}/>
          </button>
        </div>

        {/* Folder structure diagram */}
        <div style={{
          padding:16, background:"var(--bg-elev)", border:"1px solid var(--border-soft)",
          borderRadius:"var(--radius-md)", display:"flex", flexDirection:"column", gap:8,
        }}>
          <div style={{fontSize:11, fontWeight:600, letterSpacing:"0.12em",
                       textTransform:"uppercase", color:"var(--text-mute)"}}>
            โครงสร้างโฟลเดอร์อัตโนมัติ
          </div>
          <div style={{fontFamily:"var(--font-mono)", fontSize:12, lineHeight:2.1, color:"var(--text-dim)"}}>
            <div><Icon name="drive-color" size={12}/>&nbsp;[Your Drive folder]</div>
            <div style={{marginLeft:16}}>
              <Icon name="folder" size={12} color="var(--text-dim)"/>&nbsp;
              <strong style={{color:"var(--accent)"}}>{todayYear}</strong>
            </div>
            <div style={{marginLeft:32}}>
              <Icon name="folder" size={12} color="var(--text-dim)"/>&nbsp;{todayMonth}
            </div>
            <div style={{marginLeft:48}}>
              <Icon name="folder" size={12} color="var(--text-dim)"/>&nbsp;{todayDay}
            </div>
            <div style={{marginLeft:64, color:"var(--text-mute)"}}>
              ├&nbsp;<Icon name="folder" size={12}/>&nbsp;เช้า
              <span style={{fontSize:10, marginLeft:6}}>(00:00–11:59)</span>
            </div>
            <div style={{marginLeft:64, color:"var(--text-mute)"}}>
              └&nbsp;<Icon name="folder" size={12}/>&nbsp;บ่าย
              <span style={{fontSize:10, marginLeft:6}}>(12:00–23:59)</span>
            </div>
          </div>
          <div style={{fontSize:12, color:"var(--text-mute)", paddingTop:6,
                       borderTop:"1px solid var(--border)"}}>
            โฟลเดอร์สร้างอัตโนมัติโดย Apps Script เมื่ออัปโหลดครั้งแรก
          </div>
        </div>

        {/* Auto-upload badge */}
        <div style={{
          padding:14, background:"var(--bg-elev)", border:"1px solid var(--border-soft)",
          borderRadius:"var(--radius-md)", display:"flex", justifyContent:"space-between", alignItems:"center",
        }}>
          <div>
            <div style={{fontSize:14, fontWeight:500}}>อัปโหลดอัตโนมัติ · Auto-upload</div>
            <div style={{fontSize:12, color:"var(--text-mute)", marginTop:2}}>
              อัปโหลดทันทีที่นาฬิกาปลุกดัง
            </div>
          </div>
          <div className="toggle on"/>
        </div>
      </div>

      {/* RIGHT — recent uploads */}
      <div className="drive-card">
        <div className="between">
          <div className="section-title" style={{margin:0}}>
            อัปโหลดล่าสุด · Recent uploads
            <span className="count">{uploads.length}</span>
          </div>
        </div>

        <div style={{flex:1, overflow:"auto", display:"flex", flexDirection:"column",
                     gap:8, paddingRight:4}}>
          {uploads.length === 0 && (
            <div style={{padding:"32px 0", textAlign:"center",
                         color:"var(--text-mute)", fontSize:13}}>
              ยังไม่มีการอัปโหลด · No uploads yet<br/>
              <span style={{fontSize:11}}>
                รูปเช็คอินจะปรากฏที่นี่เมื่อนาฬิกาปลุก
              </span>
            </div>
          )}
          {uploads.map(function(u) {
            var label = "✓ Local";
            var cls   = "done";
            if (u.state === "uploading")  { label = "↑ Drive…"; cls = "uploading"; }
            else if (u.state === "error") { label = "✗ Error";  cls = "error"; }
            else if (u.driveUrl)          { label = "✓ Drive";  cls = "done"; }
            return (
              <div key={u.id} className="upload-row">
                <div className="upload-thumb"/>
                <div className="meta">
                  <div className="filename">{u.name}</div>
                  <div className="time">
                    {u.time}
                    {u.driveError && (
                      <span style={{color:"#e08a8a", marginLeft:6, fontSize:11}}>
                        · {u.driveError}
                      </span>
                    )}
                  </div>
                </div>
                <div className={"state " + cls}>{label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Shared style objects ────────────────────────────────────────────────────

var stepCard = {
  display:"flex", gap:14, padding:"14px 16px",
  background:"var(--bg-elev)", border:"1px solid var(--border-soft)",
  borderRadius:"var(--radius-md)", alignItems:"flex-start",
};
var stepBadge = {
  flexShrink:0, width:26, height:26, borderRadius:"50%",
  background:"var(--accent)", color:"var(--bg)",
  display:"flex", alignItems:"center", justifyContent:"center",
  fontSize:13, fontWeight:700, marginTop:1,
};
var stepTitle = {
  fontSize:14, fontWeight:600, color:"var(--text)",
};
var stepDesc = {
  fontSize:12, color:"var(--text-dim)", lineHeight:1.7,
};
var inlineCode = {
  fontFamily:"var(--font-mono)", fontSize:11,
  background:"var(--surface)", padding:"1px 5px",
  borderRadius:3, border:"1px solid var(--border)",
  color:"var(--accent)",
};

window.DriveScreen = DriveScreen;
