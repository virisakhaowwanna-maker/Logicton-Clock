// Camera preview — front camera only, no controls

function PreviewScreen() {
  return (
    <div className="preview-only">
      <div className="camera-preview">
        <div className="live-bg" />
        <div className="silhouette" />

        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />

        <div className="live-badge">
          <span className="pulse" />
          FRONT CAMERA · LIVE
        </div>
      </div>
    </div>
  );
}

window.PreviewScreen = PreviewScreen;
