// Camera preview — live feed from the device's front camera via
// navigator.mediaDevices.getUserMedia. The WebView (Capacitor's bridge)
// forwards permission requests to the native Activity, which prompts the
// OS dialog as long as `android.permission.CAMERA` is declared in the
// AndroidManifest.

function PreviewScreen() {
  const videoRef = React.useRef(null);
  const streamRef = React.useRef(null);
  // status: idle | requesting | live | denied | unavailable | error
  const [status, setStatus] = React.useState("idle");
  const [errorMsg, setErrorMsg] = React.useState("");

  const stopStream = React.useCallback(function () {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(function (t) { t.stop(); });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const requestCamera = React.useCallback(function () {
    setStatus("requesting");
    setErrorMsg("");
    stopStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("unavailable");
      setErrorMsg("WebView รุ่นนี้ไม่รองรับ MediaDevices API");
      return;
    }

    navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "user" },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    }).then(function (stream) {
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        var playPromise = videoRef.current.play();
        // Some old WebViews ignore the autoplay attribute and reject the
        // play() promise; swallow it so we don't surface a scary error.
        if (playPromise && playPromise.catch) playPromise.catch(function () {});
      }
      setStatus("live");
    }).catch(function (err) {
      var name = (err && err.name) || "";
      var msg = (err && err.message) || String(err);
      console.error("getUserMedia failed:", name, msg, err);
      if (name === "NotAllowedError" || name === "PermissionDeniedError" || /denied|permission/i.test(msg)) {
        setStatus("denied");
        setErrorMsg("ผู้ใช้ปฏิเสธสิทธิ์ — ไปที่ Settings → Apps → Logicton Clock → Permissions → Camera เพื่อเปิดใหม่");
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError" || /not.*found|no.*device/i.test(msg)) {
        setStatus("unavailable");
        setErrorMsg("ไม่พบกล้องบนเครื่องนี้");
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        setStatus("error");
        setErrorMsg("กล้องถูกใช้งานโดยแอปอื่นอยู่");
      } else {
        setStatus("error");
        setErrorMsg(msg);
      }
    });
  }, [stopStream]);

  // Auto-request when the screen mounts. Stop the stream when navigating
  // away so the camera light goes off and the resource is freed.
  React.useEffect(function () {
    requestCamera();
    return stopStream;
  }, [requestCamera, stopStream]);

  return (
    <div className="preview-only">
      <div className="camera-preview">
        {/* Always-rendered video; visible only when streaming. Kept mounted
            so srcObject persists across re-renders. */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "scaleX(-1)",
            display: status === "live" ? "block" : "none",
            background: "#000",
          }}
        />

        {/* Placeholder background when not live */}
        {status !== "live" && <div className="live-bg" />}

        {/* Framing corners — keep visible in every state */}
        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />

        {status === "live" && (
          <div className="live-badge">
            <span className="pulse" />
            FRONT CAMERA · LIVE
          </div>
        )}

        {status === "requesting" && (
          <Centered>
            <Spinner />
            <div style={{ color: "var(--text-dim)", marginTop: 16 }}>
              กำลังขอสิทธิ์กล้อง · Requesting camera permission…
            </div>
          </Centered>
        )}

        {status === "idle" && (
          <Centered>
            <button className="btn primary" onClick={requestCamera}>
              <Icon name="camera" size={16} /> เปิดกล้องหน้า · Start camera
            </button>
          </Centered>
        )}

        {(status === "denied" || status === "unavailable" || status === "error") && (
          <Centered>
            <div style={{
              width: 64, height: 64, borderRadius: "50%",
              background: "var(--surface)", border: "1px solid var(--border-soft)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--text-mute)", marginBottom: 18,
            }}>
              <Icon name="camera" size={28} />
            </div>
            <div style={{ fontSize: 17, color: "var(--text)", fontWeight: 500 }}>
              {status === "denied" && "ปฏิเสธสิทธิ์กล้อง · Permission denied"}
              {status === "unavailable" && "กล้องไม่พร้อมใช้งาน · Camera unavailable"}
              {status === "error" && "เปิดกล้องไม่ได้ · Camera error"}
            </div>
            <div style={{
              fontSize: 13, color: "var(--text-dim)", marginTop: 8,
              maxWidth: 420, textAlign: "center", lineHeight: 1.5,
            }}>
              {errorMsg}
            </div>
            <button className="btn primary" style={{ marginTop: 20 }} onClick={requestCamera}>
              <Icon name="repeat" size={14} /> ลองใหม่ · Retry
            </button>
          </Centered>
        )}
      </div>
    </div>
  );
}

function Centered(props) {
  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      gap: 4, padding: 24, textAlign: "center",
      pointerEvents: "auto",
    }}>
      {props.children}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{
      width: 36, height: 36,
      border: "3px solid var(--border)",
      borderTopColor: "var(--accent)",
      borderRadius: "50%",
      animation: "spin 0.9s linear infinite",
    }}>
      <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
    </div>
  );
}

window.PreviewScreen = PreviewScreen;
