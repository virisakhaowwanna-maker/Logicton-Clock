var MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var APPS_SCRIPT_CODE = [
  'var ROOT_FOLDER_ID = "PASTE_YOUR_FOLDER_ID_HERE"; // \u2190 \u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E15\u0E23\u0E07\u0E19\u0E35\u0E49',
  "",
  "function doPost(e) {",
  "  try {",
  "    var d = JSON.parse(e.postData.contents);",
  "    var root = DriveApp.getFolderById(ROOT_FOLDER_ID);",
  "    var folder = [d.year, d.month, d.day, d.period].reduce(function(p, n) {",
  "      var it = p.getFoldersByName(n);",
  "      return it.hasNext() ? it.next() : p.createFolder(n);",
  "    }, root);",
  "    var blob = Utilities.newBlob(",
  '      Utilities.base64Decode(d.base64), "image/jpeg", d.filename);',
  "    var file = folder.createFile(blob);",
  "    return out(true, { id: file.getId(), name: file.getName() });",
  "  } catch(err) { return out(false, { error: String(err) }); }",
  "}",
  "",
  "function doGet() {",
  '  return out(true, { status: "Logicton Drive OK" });',
  "}",
  "",
  "function out(ok, data) {",
  "  return ContentService",
  "    .createTextOutput(JSON.stringify(Object.assign({ ok: ok }, data)))",
  "    .setMimeType(ContentService.MimeType.JSON);",
  "}"
].join("\n");
function DriveScreen() {
  var appCtx = useApp();
  var drive = appCtx.drive;
  var uploads = appCtx.uploads;
  var [urlInput, setUrlInput] = useState(function() {
    return window.DriveAPI ? DriveAPI.getWebAppUrl() : "";
  });
  var [testStatus, setTestStatus] = useState("idle");
  var [testError, setTestError] = useState("");
  var [codeOpen, setCodeOpen] = useState(false);
  var [copied, setCopied] = useState(false);
  var connected = drive.connected;
  var today = /* @__PURE__ */ new Date();
  var todayYear = String(today.getFullYear());
  var todayMonth = MONTHS_EN[today.getMonth()];
  var todayDay = String(today.getDate()).padStart(2, "0");
  var runTest = function() {
    var url = urlInput.trim();
    if (!url) {
      setTestError("\u0E01\u0E23\u0E38\u0E13\u0E32\u0E43\u0E2A\u0E48 URL \u0E01\u0E48\u0E2D\u0E19 \xB7 Please enter a URL");
      return;
    }
    setTestStatus("testing");
    setTestError("");
    DriveAPI.testConnection(url).then(function() {
      setTestStatus("ok");
    }).catch(function(err) {
      setTestStatus("error");
      setTestError(err && err.message || String(err));
    });
  };
  var saveUrl = function() {
    var url = urlInput.trim();
    if (!url) {
      setTestError("\u0E01\u0E23\u0E38\u0E13\u0E32\u0E43\u0E2A\u0E48 URL \u0E01\u0E48\u0E2D\u0E19 \xB7 Please enter a URL");
      return;
    }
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
        setTimeout(function() {
          setCopied(false);
        }, 2e3);
      });
    } else {
      var ta = document.createElement("textarea");
      ta.value = APPS_SCRIPT_CODE;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(function() {
          setCopied(false);
        }, 2e3);
      } catch (e) {
      }
      document.body.removeChild(ta);
    }
  };
  if (!connected) {
    return /* @__PURE__ */ React.createElement("div", { className: "drive-grid" }, /* @__PURE__ */ React.createElement("div", { className: "drive-card drive-card--setup" }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 14, paddingBottom: 4 } }, /* @__PURE__ */ React.createElement("div", { style: {
      width: 48,
      height: 48,
      borderRadius: 14,
      flexShrink: 0,
      background: "var(--bg-elev)",
      border: "1px solid var(--border-soft)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    } }, /* @__PURE__ */ React.createElement(Icon, { name: "drive-color", size: 28 })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 600, fontSize: 17, letterSpacing: "-0.01em" } }, "\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D Google Drive"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "var(--text-mute)", marginTop: 2 } }, "\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49 OAuth \xB7 \u0E43\u0E0A\u0E49\u0E40\u0E1E\u0E35\u0E22\u0E07 Apps Script URL \u0E40\u0E14\u0E35\u0E22\u0E27"))), /* @__PURE__ */ React.createElement("div", { style: { height: 1, background: "var(--border-soft)" } }), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "flex-start" } }, /* @__PURE__ */ React.createElement("div", { style: stepBadge }, "1"), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ React.createElement("div", { style: stepTitle }, "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E43\u0E19 Google Drive"), /* @__PURE__ */ React.createElement("div", { style: { ...stepDesc, marginTop: 4 } }, "\u0E40\u0E1B\u0E34\u0E14 ", /* @__PURE__ */ React.createElement("span", { style: { color: "var(--accent)" } }, "drive.google.com"), " \u2192 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E43\u0E2B\u0E21\u0E48", /* @__PURE__ */ React.createElement("br", null), "\u0E04\u0E31\u0E14\u0E25\u0E2D\u0E01 ", /* @__PURE__ */ React.createElement("strong", null, "Folder ID"), " \u0E08\u0E32\u0E01 URL \u0E02\u0E2D\u0E07\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C"), /* @__PURE__ */ React.createElement("div", { style: {
      marginTop: 6,
      fontFamily: "var(--font-mono)",
      fontSize: 11,
      padding: "5px 9px",
      background: "var(--surface)",
      borderRadius: "var(--radius-sm)",
      border: "1px solid var(--border)",
      color: "var(--text-dim)",
      wordBreak: "break-all",
      lineHeight: 1.5
    } }, "\u2026/folders/", /* @__PURE__ */ React.createElement("span", { style: { color: "var(--accent)", fontWeight: 600 } }, "FOLDER_ID"), "?usp=sharing"))), /* @__PURE__ */ React.createElement("div", { style: { height: 1, background: "var(--border-soft)" } }), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "flex-start", flex: 1 } }, /* @__PURE__ */ React.createElement("div", { style: stepBadge }, "2"), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, display: "flex", flexDirection: "column", gap: 6, minWidth: 0 } }, /* @__PURE__ */ React.createElement("div", { style: stepTitle }, "\u0E2A\u0E23\u0E49\u0E32\u0E07 Apps Script"), /* @__PURE__ */ React.createElement("div", { style: stepDesc }, /* @__PURE__ */ React.createElement("span", { style: { color: "var(--accent)" } }, "script.google.com"), " \u2192 New project", /* @__PURE__ */ React.createElement("br", null), "\u0E27\u0E32\u0E07\u0E42\u0E04\u0E49\u0E14 \u2192 \u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19 ", /* @__PURE__ */ React.createElement("code", { style: inlineCode }, "ROOT_FOLDER_ID"), /* @__PURE__ */ React.createElement("br", null), "Deploy \u2192 Web app \xA0\xB7\xA0 ", /* @__PURE__ */ React.createElement("strong", null, "Execute as: Me"), /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("strong", null, "Who has access: Anyone")), /* @__PURE__ */ React.createElement("div", { style: {
      border: "1px solid var(--border-soft)",
      borderRadius: "var(--radius-sm)",
      overflow: "hidden",
      marginTop: 2
    } }, /* @__PURE__ */ React.createElement("div", { style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "7px 12px",
      background: "var(--bg-elev)",
      borderBottom: codeOpen ? "1px solid var(--border-soft)" : "none"
    } }, /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: function() {
          setCodeOpen(function(o) {
            return !o;
          });
        },
        style: {
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          display: "flex",
          alignItems: "center",
          gap: 6,
          color: "var(--text-dim)",
          fontSize: 12,
          fontWeight: 600
        }
      },
      /* @__PURE__ */ React.createElement("span", { style: { fontSize: 10 } }, codeOpen ? "\u25BC" : "\u25B6"),
      "Apps Script Code",
      /* @__PURE__ */ React.createElement("span", { style: { fontFamily: "var(--font-mono)", fontWeight: 400, color: "var(--text-mute)", fontSize: 11 } }, "(", APPS_SCRIPT_CODE.split("\n").length, " lines)")
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: copyCode,
        style: {
          padding: "3px 10px",
          fontSize: 11,
          fontWeight: 500,
          background: copied ? "var(--accent)" : "var(--surface)",
          color: copied ? "var(--bg)" : "var(--text-dim)",
          border: "1px solid var(--border-soft)",
          borderRadius: "var(--radius-sm)",
          cursor: "pointer",
          transition: "all 0.2s"
        }
      },
      copied ? "\u2713 \u0E04\u0E31\u0E14\u0E25\u0E2D\u0E01\u0E41\u0E25\u0E49\u0E27" : "\u{1F4CB} \u0E04\u0E31\u0E14\u0E25\u0E2D\u0E01"
    )), codeOpen && /* @__PURE__ */ React.createElement("pre", { style: {
      margin: 0,
      padding: "10px 12px",
      fontFamily: "var(--font-mono)",
      fontSize: 11,
      lineHeight: 1.65,
      color: "var(--text-dim)",
      background: "var(--surface)",
      overflowX: "auto",
      maxHeight: 200,
      overflowY: "auto",
      WebkitUserSelect: "text",
      userSelect: "text"
    } }, APPS_SCRIPT_CODE))))), /* @__PURE__ */ React.createElement("div", { className: "drive-card drive-card--connect" }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center" } }, /* @__PURE__ */ React.createElement("div", { style: stepBadge }, "3"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: stepTitle }, "\u0E27\u0E32\u0E07 Web App URL"), /* @__PURE__ */ React.createElement("div", { style: { ...stepDesc, marginTop: 2 } }, "\u0E2B\u0E25\u0E31\u0E07 Deploy \u2192 copy URL \u0E17\u0E35\u0E48\u0E25\u0E07\u0E17\u0E49\u0E32\u0E22 ", /* @__PURE__ */ React.createElement("code", { style: inlineCode }, "/exec")))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8 } }, /* @__PURE__ */ React.createElement(
      "input",
      {
        className: "input",
        placeholder: "https://script.google.com/macros/s/\u2026/exec",
        value: urlInput,
        onChange: function(e) {
          setUrlInput(e.target.value);
          setTestStatus("idle");
          setTestError("");
        },
        style: {
          flex: 1,
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          WebkitUserSelect: "text",
          userSelect: "text"
        }
      }
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "btn" + (testStatus === "ok" ? " primary" : ""),
        onClick: runTest,
        disabled: testStatus === "testing",
        style: { flexShrink: 0, minWidth: 72, fontWeight: 600 }
      },
      testStatus === "testing" ? /* @__PURE__ */ React.createElement("span", { style: {
        display: "inline-block",
        width: 14,
        height: 14,
        borderRadius: "50%",
        border: "2px solid var(--border)",
        borderTopColor: "var(--accent)",
        animation: "spin 0.9s linear infinite",
        verticalAlign: "middle"
      } }) : testStatus === "ok" ? "\u2713 OK" : "Test"
    )), testStatus === "ok" && /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: 13,
      color: "#8DDC94",
      padding: "10px 14px",
      background: "rgba(141,220,148,0.08)",
      borderRadius: "var(--radius-sm)",
      border: "1px solid rgba(141,220,148,0.2)",
      display: "flex",
      alignItems: "center",
      gap: 8
    } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 16 } }, "\u2713"), /* @__PURE__ */ React.createElement("span", null, "\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \xB7 Apps Script \u0E15\u0E2D\u0E1A\u0E2A\u0E19\u0E2D\u0E07\u0E1B\u0E01\u0E15\u0E34")), (testStatus === "error" || testError && testStatus === "idle") && /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: 12,
      color: "#e08a8a",
      padding: "10px 14px",
      background: "rgba(224,138,138,0.08)",
      borderRadius: "var(--radius-sm)",
      border: "1px solid rgba(224,138,138,0.2)",
      wordBreak: "break-word",
      display: "flex",
      gap: 8
    } }, /* @__PURE__ */ React.createElement("span", null, "\u2717"), /* @__PURE__ */ React.createElement("span", null, testError)), /* @__PURE__ */ React.createElement("div", { style: {
      padding: "12px 14px",
      background: "var(--bg-elev)",
      border: "1px solid var(--border-soft)",
      borderRadius: "var(--radius-md)"
    } }, /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: 11,
      fontWeight: 600,
      letterSpacing: "0.1em",
      textTransform: "uppercase",
      color: "var(--text-mute)",
      marginBottom: 8
    } }, "\u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C"), /* @__PURE__ */ React.createElement("div", { style: { fontFamily: "var(--font-mono)", fontSize: 11.5, lineHeight: 2, color: "var(--text-dim)" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Icon, { name: "drive-color", size: 11 }), "\xA0[Your Drive folder]"), /* @__PURE__ */ React.createElement("div", { style: { marginLeft: 14 } }, /* @__PURE__ */ React.createElement(Icon, { name: "folder", size: 11 }), "\xA0", /* @__PURE__ */ React.createElement("span", { style: { color: "var(--accent)" } }, todayYear), " / ", todayMonth, " / ", todayDay), /* @__PURE__ */ React.createElement("div", { style: { marginLeft: 28, color: "var(--text-mute)" } }, "\u251C \u0E40\u0E0A\u0E49\u0E32 (00:00\u201311:59) \xA0\u2514 \u0E1A\u0E48\u0E32\u0E22 (12:00\u201323:59)"))), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "btn primary",
        style: { width: "100%", padding: "14px", fontSize: 15, fontWeight: 600, justifyContent: "center" },
        onClick: saveUrl,
        disabled: !urlInput.trim()
      },
      /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 18 }),
      "\xA0 \u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E41\u0E25\u0E30\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D \xB7 Save & Connect"
    ), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: "var(--text-mute)", textAlign: "center", lineHeight: 1.7 } }, "Script \u0E17\u0E33\u0E07\u0E32\u0E19\u0E43\u0E19\u0E10\u0E32\u0E19\u0E30\u0E40\u0E08\u0E49\u0E32\u0E02\u0E2D\u0E07 Drive \xB7 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E01\u0E32\u0E23\u0E41\u0E0A\u0E23\u0E4C\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19", /* @__PURE__ */ React.createElement("br", null), "\u0E25\u0E1A deployment \u0E44\u0E14\u0E49\u0E15\u0E25\u0E2D\u0E14\u0E40\u0E27\u0E25\u0E32\u0E08\u0E32\u0E01 script.google.com")), /* @__PURE__ */ React.createElement("style", null, "@keyframes spin{to{transform:rotate(360deg)}}"));
  }
  var scriptUrl = window.DriveAPI ? DriveAPI.getWebAppUrl() : "";
  var shortUrl = scriptUrl ? scriptUrl.replace(/^https:\/\/script\.google\.com\/macros\/s\//, "\u2026/").replace(/\/exec$/, "/exec") : "";
  return /* @__PURE__ */ React.createElement("div", { className: "drive-grid" }, /* @__PURE__ */ React.createElement("div", { className: "drive-card" }, /* @__PURE__ */ React.createElement("div", { className: "section-title", style: { margin: 0 } }, "\u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D \xB7 Connection"), /* @__PURE__ */ React.createElement("div", { className: "drive-account" }, /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "drive-avatar",
      style: { background: "linear-gradient(135deg,#8DDC94,#4db8b0)", fontSize: 20 }
    },
    "S"
  ), /* @__PURE__ */ React.createElement("div", { className: "info" }, /* @__PURE__ */ React.createElement("div", { className: "name" }, "Apps Script Web App"), /* @__PURE__ */ React.createElement("div", { className: "email", style: { color: "#8DDC94" } }, "\u25CF \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E41\u0E25\u0E49\u0E27 \xB7 Connected"), shortUrl && /* @__PURE__ */ React.createElement("div", { style: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    color: "var(--text-mute)",
    marginTop: 3,
    wordBreak: "break-all"
  } }, shortUrl)), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: disconnect, title: "\u0E15\u0E31\u0E14\u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D \xB7 Disconnect" }, /* @__PURE__ */ React.createElement(Icon, { name: "x", size: 16 }))), /* @__PURE__ */ React.createElement("div", { style: {
    padding: 16,
    background: "var(--bg-elev)",
    border: "1px solid var(--border-soft)",
    borderRadius: "var(--radius-md)",
    display: "flex",
    flexDirection: "column",
    gap: 8
  } }, /* @__PURE__ */ React.createElement("div", { style: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "var(--text-mute)"
  } }, "\u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34"), /* @__PURE__ */ React.createElement("div", { style: { fontFamily: "var(--font-mono)", fontSize: 12, lineHeight: 2.1, color: "var(--text-dim)" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(Icon, { name: "drive-color", size: 12 }), "\xA0[Your Drive folder]"), /* @__PURE__ */ React.createElement("div", { style: { marginLeft: 16 } }, /* @__PURE__ */ React.createElement(Icon, { name: "folder", size: 12, color: "var(--text-dim)" }), "\xA0", /* @__PURE__ */ React.createElement("strong", { style: { color: "var(--accent)" } }, todayYear)), /* @__PURE__ */ React.createElement("div", { style: { marginLeft: 32 } }, /* @__PURE__ */ React.createElement(Icon, { name: "folder", size: 12, color: "var(--text-dim)" }), "\xA0", todayMonth), /* @__PURE__ */ React.createElement("div", { style: { marginLeft: 48 } }, /* @__PURE__ */ React.createElement(Icon, { name: "folder", size: 12, color: "var(--text-dim)" }), "\xA0", todayDay), /* @__PURE__ */ React.createElement("div", { style: { marginLeft: 64, color: "var(--text-mute)" } }, "\u251C\xA0", /* @__PURE__ */ React.createElement(Icon, { name: "folder", size: 12 }), "\xA0\u0E40\u0E0A\u0E49\u0E32", /* @__PURE__ */ React.createElement("span", { style: { fontSize: 10, marginLeft: 6 } }, "(00:00\u201311:59)")), /* @__PURE__ */ React.createElement("div", { style: { marginLeft: 64, color: "var(--text-mute)" } }, "\u2514\xA0", /* @__PURE__ */ React.createElement(Icon, { name: "folder", size: 12 }), "\xA0\u0E1A\u0E48\u0E32\u0E22", /* @__PURE__ */ React.createElement("span", { style: { fontSize: 10, marginLeft: 6 } }, "(12:00\u201323:59)"))), /* @__PURE__ */ React.createElement("div", { style: {
    fontSize: 12,
    color: "var(--text-mute)",
    paddingTop: 6,
    borderTop: "1px solid var(--border)"
  } }, "\u0E42\u0E1F\u0E25\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E42\u0E14\u0E22 Apps Script \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E04\u0E23\u0E31\u0E49\u0E07\u0E41\u0E23\u0E01")), /* @__PURE__ */ React.createElement("div", { style: {
    padding: 14,
    background: "var(--bg-elev)",
    border: "1px solid var(--border-soft)",
    borderRadius: "var(--radius-md)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 500 } }, "\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 \xB7 Auto-upload"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "var(--text-mute)", marginTop: 2 } }, "\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E17\u0E31\u0E19\u0E17\u0E35\u0E17\u0E35\u0E48\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E1B\u0E25\u0E38\u0E01\u0E14\u0E31\u0E07")), /* @__PURE__ */ React.createElement("div", { className: "toggle on" }))), /* @__PURE__ */ React.createElement("div", { className: "drive-card" }, /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("div", { className: "section-title", style: { margin: 0 } }, "\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 \xB7 Recent uploads", /* @__PURE__ */ React.createElement("span", { className: "count" }, uploads.length))), /* @__PURE__ */ React.createElement("div", { style: {
    flex: 1,
    overflow: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    paddingRight: 4
  } }, uploads.length === 0 && /* @__PURE__ */ React.createElement("div", { style: {
    padding: "32px 0",
    textAlign: "center",
    color: "var(--text-mute)",
    fontSize: 13
  } }, "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E01\u0E32\u0E23\u0E2D\u0E31\u0E1B\u0E42\u0E2B\u0E25\u0E14 \xB7 No uploads yet", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 11 } }, "\u0E23\u0E39\u0E1B\u0E40\u0E0A\u0E47\u0E04\u0E2D\u0E34\u0E19\u0E08\u0E30\u0E1B\u0E23\u0E32\u0E01\u0E0F\u0E17\u0E35\u0E48\u0E19\u0E35\u0E48\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E19\u0E32\u0E2C\u0E34\u0E01\u0E32\u0E1B\u0E25\u0E38\u0E01")), uploads.map(function(u) {
    var label = "\u2713 Local";
    var cls = "done";
    if (u.state === "uploading") {
      label = "\u2191 Drive\u2026";
      cls = "uploading";
    } else if (u.state === "error") {
      label = "\u2717 Error";
      cls = "error";
    } else if (u.driveUrl) {
      label = "\u2713 Drive";
      cls = "done";
    }
    return /* @__PURE__ */ React.createElement("div", { key: u.id, className: "upload-row" }, /* @__PURE__ */ React.createElement("div", { className: "upload-thumb" }), /* @__PURE__ */ React.createElement("div", { className: "meta" }, /* @__PURE__ */ React.createElement("div", { className: "filename" }, u.name), /* @__PURE__ */ React.createElement("div", { className: "time" }, u.time, u.driveError && /* @__PURE__ */ React.createElement("span", { style: { color: "#e08a8a", marginLeft: 6, fontSize: 11 } }, "\xB7 ", u.driveError))), /* @__PURE__ */ React.createElement("div", { className: "state " + cls }, label));
  }))));
}
var stepCard = {
  display: "flex",
  gap: 14,
  padding: "14px 16px",
  background: "var(--bg-elev)",
  border: "1px solid var(--border-soft)",
  borderRadius: "var(--radius-md)",
  alignItems: "flex-start"
};
var stepBadge = {
  flexShrink: 0,
  width: 26,
  height: 26,
  borderRadius: "50%",
  background: "var(--accent)",
  color: "var(--bg)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 13,
  fontWeight: 700,
  marginTop: 1
};
var stepTitle = {
  fontSize: 14,
  fontWeight: 600,
  color: "var(--text)"
};
var stepDesc = {
  fontSize: 12,
  color: "var(--text-dim)",
  lineHeight: 1.7
};
var inlineCode = {
  fontFamily: "var(--font-mono)",
  fontSize: 11,
  background: "var(--surface)",
  padding: "1px 5px",
  borderRadius: 3,
  border: "1px solid var(--border)",
  color: "var(--accent)"
};
window.DriveScreen = DriveScreen;
