function PreviewScreen() {
  const videoRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const [status, setStatus] = React.useState("idle");
  const [errorMsg, setErrorMsg] = React.useState("");
  const stopStream = React.useCallback(function() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(function(t) {
        t.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);
  const requestCamera = React.useCallback(function() {
    setStatus("requesting");
    setErrorMsg("");
    stopStream();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("unavailable");
      setErrorMsg("WebView \u0E23\u0E38\u0E48\u0E19\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E23\u0E2D\u0E07\u0E23\u0E31\u0E1A MediaDevices API");
      return;
    }
    navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "user" },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    }).then(function(stream) {
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        var playPromise = videoRef.current.play();
        if (playPromise && playPromise.catch) playPromise.catch(function() {
        });
      }
      setStatus("live");
    }).catch(function(err) {
      var name = err && err.name || "";
      var msg = err && err.message || String(err);
      console.error("getUserMedia failed:", name, msg, err);
      if (name === "NotAllowedError" || name === "PermissionDeniedError" || /denied|permission/i.test(msg)) {
        setStatus("denied");
        setErrorMsg("\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49\u0E1B\u0E0F\u0E34\u0E40\u0E2A\u0E18\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C \u2014 \u0E44\u0E1B\u0E17\u0E35\u0E48 Settings \u2192 Apps \u2192 Logicton Clock \u2192 Permissions \u2192 Camera \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E1B\u0E34\u0E14\u0E43\u0E2B\u0E21\u0E48");
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError" || /not.*found|no.*device/i.test(msg)) {
        setStatus("unavailable");
        setErrorMsg("\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E1A\u0E19\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49");
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        setStatus("error");
        setErrorMsg("\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E16\u0E39\u0E01\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E42\u0E14\u0E22\u0E41\u0E2D\u0E1B\u0E2D\u0E37\u0E48\u0E19\u0E2D\u0E22\u0E39\u0E48");
      } else {
        setStatus("error");
        setErrorMsg(msg);
      }
    });
  }, [stopStream]);
  React.useEffect(function() {
    requestCamera();
    return stopStream;
  }, [requestCamera, stopStream]);
  return /* @__PURE__ */ React.createElement("div", { className: "preview-only" }, /* @__PURE__ */ React.createElement("div", { className: "camera-preview" }, /* @__PURE__ */ React.createElement(
    "video",
    {
      ref: videoRef,
      autoPlay: true,
      playsInline: true,
      muted: true,
      style: {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: "scaleX(-1)",
        display: status === "live" ? "block" : "none",
        background: "#000"
      }
    }
  ), status !== "live" && /* @__PURE__ */ React.createElement("div", { className: "live-bg" }), /* @__PURE__ */ React.createElement("div", { className: "corner tl" }), /* @__PURE__ */ React.createElement("div", { className: "corner tr" }), /* @__PURE__ */ React.createElement("div", { className: "corner bl" }), /* @__PURE__ */ React.createElement("div", { className: "corner br" }), status === "live" && /* @__PURE__ */ React.createElement("div", { className: "live-badge" }, /* @__PURE__ */ React.createElement("span", { className: "pulse" }), "FRONT CAMERA \xB7 LIVE"), status === "requesting" && /* @__PURE__ */ React.createElement(Centered, null, /* @__PURE__ */ React.createElement(Spinner, null), /* @__PURE__ */ React.createElement("div", { style: { color: "var(--text-dim)", marginTop: 16 } }, "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E02\u0E2D\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E01\u0E25\u0E49\u0E2D\u0E07 \xB7 Requesting camera permission\u2026")), status === "idle" && /* @__PURE__ */ React.createElement(Centered, null, /* @__PURE__ */ React.createElement("button", { className: "btn primary", onClick: requestCamera }, /* @__PURE__ */ React.createElement(Icon, { name: "camera", size: 16 }), " \u0E40\u0E1B\u0E34\u0E14\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E2B\u0E19\u0E49\u0E32 \xB7 Start camera")), (status === "denied" || status === "unavailable" || status === "error") && /* @__PURE__ */ React.createElement(Centered, null, /* @__PURE__ */ React.createElement("div", { style: {
    width: 64,
    height: 64,
    borderRadius: "50%",
    background: "var(--surface)",
    border: "1px solid var(--border-soft)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--text-mute)",
    marginBottom: 18
  } }, /* @__PURE__ */ React.createElement(Icon, { name: "camera", size: 28 })), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17, color: "var(--text)", fontWeight: 500 } }, status === "denied" && "\u0E1B\u0E0F\u0E34\u0E40\u0E2A\u0E18\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E01\u0E25\u0E49\u0E2D\u0E07 \xB7 Permission denied", status === "unavailable" && "\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19 \xB7 Camera unavailable", status === "error" && "\u0E40\u0E1B\u0E34\u0E14\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \xB7 Camera error"), /* @__PURE__ */ React.createElement("div", { style: {
    fontSize: 13,
    color: "var(--text-dim)",
    marginTop: 8,
    maxWidth: 420,
    textAlign: "center",
    lineHeight: 1.5
  } }, errorMsg), /* @__PURE__ */ React.createElement("button", { className: "btn primary", style: { marginTop: 20 }, onClick: requestCamera }, /* @__PURE__ */ React.createElement(Icon, { name: "repeat", size: 14 }), " \u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48 \xB7 Retry"))));
}
function Centered(props) {
  return /* @__PURE__ */ React.createElement("div", { style: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    padding: 24,
    textAlign: "center",
    pointerEvents: "auto"
  } }, props.children);
}
function Spinner() {
  return /* @__PURE__ */ React.createElement("div", { style: {
    width: 36,
    height: 36,
    border: "3px solid var(--border)",
    borderTopColor: "var(--accent)",
    borderRadius: "50%",
    animation: "spin 0.9s linear infinite"
  } }, /* @__PURE__ */ React.createElement("style", null, "@keyframes spin{to{transform:rotate(360deg)}}"));
}
window.PreviewScreen = PreviewScreen;
