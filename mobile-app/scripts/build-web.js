// Compile www/*.jsx → www/build/*.js and convert oklch()/color-mix() to
// pre-computed hex so the result runs on Android System WebView ~Chrome 69
// (where `oklch()` and `color-mix()` parse as invalid → colors collapse to
// black). Also emits a transformed www/build/styles.css that index.html
// loads instead of the source www/styles.css.

const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");
const { transformColors, transformLegacyCss } = require("./oklch-to-hex");

const ROOT = path.resolve(__dirname, "..");
const WWW = path.join(ROOT, "www");
const OUT = path.join(WWW, "build");

const ENTRIES = [
  "tweaks-panel.jsx",
  "icons.jsx",
  "alarm-sounds.jsx",
  "checkin-capture.jsx",
  "app.jsx",
  "alarms.jsx",
  "preview.jsx",
  "drive-api.jsx",
  "drive.jsx",
  "settings.jsx",
];

fs.mkdirSync(OUT, { recursive: true });

// 1) JSX → JS (target Chrome 69)
esbuild.buildSync({
  entryPoints: ENTRIES.map(f => path.join(WWW, f)),
  outdir: OUT,
  bundle: false,
  target: ["chrome69"],
  loader: { ".jsx": "jsx" },
  jsx: "transform",
  jsxFactory: "React.createElement",
  jsxFragment: "React.Fragment",
  logLevel: "info",
});

// 2) Post-process each .js to convert oklch/color-mix string literals
let oklchCount = 0;
for (const ent of ENTRIES) {
  const jsPath = path.join(OUT, ent.replace(/\.jsx$/, ".js"));
  const before = fs.readFileSync(jsPath, "utf8");
  const after = transformColors(before);
  if (after !== before) {
    fs.writeFileSync(jsPath, after);
    const diff = (before.match(/oklch\(|color-mix\(/g) || []).length;
    oklchCount += diff;
    console.log(`  rewrote ${diff} oklch/color-mix in build/${path.basename(jsPath)}`);
  }
}

// 3) styles.css → build/styles.css with colors + Chrome-79+ functions
//    (clamp/min/max) all downleveled so the rules don't drop on Chrome 69.
const cssIn = fs.readFileSync(path.join(WWW, "styles.css"), "utf8");
const cssOut = transformLegacyCss(cssIn);
const cssColorDiff = (cssIn.match(/oklch\(|color-mix\(/g) || []).length
                   - (cssOut.match(/oklch\(|color-mix\(/g) || []).length;
const cssClampDiff = (cssIn.match(/clamp\(|min\(|max\(/g) || []).length
                   - (cssOut.match(/clamp\(|min\(|max\(/g) || []).length;
fs.writeFileSync(path.join(OUT, "styles.css"), cssOut);
console.log(`  rewrote ${cssColorDiff} oklch/color-mix + ${cssClampDiff} clamp/min/max in build/styles.css`);
console.log(`  (total ${oklchCount + cssColorDiff} color + ${cssClampDiff} sizing values converted)`);

const sizes = fs.readdirSync(OUT)
  .filter(f => /\.(js|css)$/.test(f))
  .sort()
  .map(f => {
    const kb = (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(1);
    return `  build/${f}  (${kb} KB)`;
  });
console.log(sizes.join("\n"));
console.log("build:web done");
