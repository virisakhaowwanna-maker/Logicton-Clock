// Copies React/ReactDOM UMD builds into www/vendor/ so the app loads with
// no network. Babel is intentionally NOT vendored — see scripts/build-web.js,
// which pre-compiles JSX with esbuild instead of shipping Babel-standalone.

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const VENDOR = path.join(ROOT, "www", "vendor");
fs.mkdirSync(VENDOR, { recursive: true });

const files = [
  ["react/umd/react.production.min.js",         "react.js"],
  ["react-dom/umd/react-dom.production.min.js", "react-dom.js"],
];

// Wipe a previously-vendored babel.js — it lived here before the esbuild
// migration and would still be served by the WebView if left behind.
const staleBabel = path.join(VENDOR, "babel.js");
if (fs.existsSync(staleBabel)) {
  fs.unlinkSync(staleBabel);
  console.log("  removed stale vendor/babel.js");
}

for (const [src, dst] of files) {
  const from = path.join(ROOT, "node_modules", src);
  const to   = path.join(VENDOR, dst);
  if (!fs.existsSync(from)) {
    console.error("MISSING:", from, "— did you run `npm install`?");
    process.exit(1);
  }
  fs.copyFileSync(from, to);
  const kb = (fs.statSync(to).size / 1024).toFixed(1);
  console.log(`  vendor/${dst}  (${kb} KB)`);
}

console.log("vendor: done");
