const Icon = ({ name, size = 20, color = "currentColor", strokeWidth = 1.5 }) => {
  const s = { width: size, height: size };
  const p = { fill: "none", stroke: color, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "home":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M12 7v5l3 2", ...p }));
    case "alarm":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "13", r: "8", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M12 9v4l2.5 2", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M5 4l-2 2M19 4l2 2", ...p }));
    case "camera":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z", ...p }), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "13", r: "3.5", ...p }));
    case "drive":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M3 17l4-7h10l4 7H3z", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M7 10l5-8 5 8", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M11 17l-4 0", ...p }));
    case "settings":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "3", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1", ...p }));
    case "plus":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M12 5v14M5 12h14", ...p }));
    case "chevron-right":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M9 6l6 6-6 6", ...p }));
    case "chevron-left":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M15 6l-6 6 6 6", ...p }));
    case "check":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M5 12l5 5L20 7", ...p }));
    case "x":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M6 6l12 12M18 6L6 18", ...p }));
    case "trash":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", ...p }));
    case "folder":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z", ...p }));
    case "folder-open":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v0H3V7z", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M3 9h18l-2 9a1 1 0 01-1 1H4a1 1 0 01-1-1L3 9z", ...p }));
    case "sun":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "4", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4", ...p }));
    case "moon":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M20 14A8 8 0 1110 4a7 7 0 0010 10z", ...p }));
    case "thermometer":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0z", ...p }));
    case "cloud":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M7 17a4 4 0 010-8 5 5 0 019.6 1.5A3.5 3.5 0 0117 17H7z", ...p }));
    case "bell":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M6 10a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6z", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M10 20a2 2 0 004 0", ...p }));
    case "calendar":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "5", width: "18", height: "16", rx: "2", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M3 9h18M8 3v4M16 3v4", ...p }));
    case "wifi":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M2 9a15 15 0 0120 0M5 13a10 10 0 0114 0M8.5 16.5a5 5 0 017 0", ...p }), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "20", r: "0.7", fill: color }));
    case "battery":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "8", width: "16", height: "8", rx: "2", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M21 11v2", ...p }), /* @__PURE__ */ React.createElement("rect", { x: "5", y: "10", width: "10", height: "4", fill: color, stroke: "none" }));
    case "google":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M21.6 12.2c0-.7-.06-1.4-.18-2.07H12v3.92h5.4a4.6 4.6 0 01-2 3.02v2.5h3.23c1.89-1.74 2.97-4.3 2.97-7.37z", fill: "#4285F4" }), /* @__PURE__ */ React.createElement("path", { d: "M12 22c2.7 0 4.96-.9 6.62-2.42l-3.23-2.5c-.9.6-2.05.95-3.4.95-2.62 0-4.83-1.76-5.62-4.13H3.04v2.58A10 10 0 0012 22z", fill: "#34A853" }), /* @__PURE__ */ React.createElement("path", { d: "M6.38 13.9a6 6 0 010-3.8V7.52H3.04a10 10 0 000 8.96l3.34-2.58z", fill: "#FBBC05" }), /* @__PURE__ */ React.createElement("path", { d: "M12 5.96c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.95 2.99 14.69 2 12 2 8.1 2 4.74 4.23 3.04 7.52l3.34 2.58C7.17 7.72 9.38 5.96 12 5.96z", fill: "#EA4335" }));
    case "drive-color":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M7.5 3l4.5 7.8L7.5 18.6 3 10.8 7.5 3z", fill: "#0F9D58" }), /* @__PURE__ */ React.createElement("path", { d: "M16.5 3h-9l4.5 7.8h9L16.5 3z", fill: "#FFC107" }), /* @__PURE__ */ React.createElement("path", { d: "M12 10.8L7.5 18.6h13.5L21 18.6l-4.5-7.8H12z", fill: "#4285F4" }));
    case "edit":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M4 20h4l10-10-4-4L4 16v4z", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M14 6l4 4", ...p }));
    case "play":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M7 5v14l12-7L7 5z", ...p }));
    case "music":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M9 18V5l12-2v13", ...p }), /* @__PURE__ */ React.createElement("circle", { cx: "6", cy: "18", r: "3", ...p }), /* @__PURE__ */ React.createElement("circle", { cx: "18", cy: "16", r: "3", ...p }));
    case "repeat":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M3 7l4-4 4 4M3 7v7a3 3 0 003 3h11M21 17l-4 4-4-4M21 17v-7a3 3 0 00-3-3H7", ...p }));
    case "image":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2", ...p }), /* @__PURE__ */ React.createElement("circle", { cx: "9", cy: "10", r: "2", ...p }), /* @__PURE__ */ React.createElement("path", { d: "M3 18l5-5 4 4 3-3 6 6", ...p }));
    case "external":
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("path", { d: "M10 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-4M14 4h6v6M10 14L20 4", ...p }));
    default:
      return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", style: s }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9", ...p }));
  }
};
window.Icon = Icon;
