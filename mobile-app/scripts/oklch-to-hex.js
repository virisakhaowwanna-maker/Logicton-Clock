// OKLCH → sRGB hex conversion + color-mix fallback for ancient WebViews
// (Chrome < 111). Older Android System WebView ships on a lot of budget
// tablets and parses `oklch(...)` as invalid → falls back to initial color,
// which collapses the UI to black-on-black.
//
// The math here is the standard OKLab → linear sRGB matrix from
// https://bottosson.github.io/posts/oklab/, gamma-encoded back to sRGB.
// Out-of-gamut values are simply clamped per channel (not the prettiest
// gamut mapping, but adequate for in-app brand colors).

function clamp01(v) { return Math.max(0, Math.min(1, v)); }

function linearToSrgb(v) {
  v = clamp01(v);
  return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

function oklchToRgb(L, C, H) {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  let bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  return [linearToSrgb(r), linearToSrgb(g), linearToSrgb(bl)];
}

function to255(v) { return Math.round(clamp01(v) * 255); }
function hex2(n) { return n.toString(16).padStart(2, "0"); }

function oklchToCssColor(L, C, H, alpha) {
  const [r, g, b] = oklchToRgb(L, C, H);
  if (alpha != null && alpha < 1) {
    return `rgba(${to255(r)},${to255(g)},${to255(b)},${(+alpha).toFixed(3)})`;
  }
  return `#${hex2(to255(r))}${hex2(to255(g))}${hex2(to255(b))}`;
}

// Accept either `0..1` or `NN%` for lightness/alpha. Chroma and hue are
// plain numbers in CSS (chroma 0..0.4, hue 0..360 degrees).
function parseLightnessOrAlpha(s) {
  s = s.trim();
  if (s.endsWith("%")) return parseFloat(s) / 100;
  return parseFloat(s);
}

const OKLCH_RE = /oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/g;

function convertOklch(input) {
  return input.replace(OKLCH_RE, (_full, l, c, h, a) => {
    const L = parseLightnessOrAlpha(l);
    // Chroma occasionally written as % too (% of 0.4); treat as plain unless it ends with %.
    const C = c.endsWith("%") ? (parseFloat(c) / 100) * 0.4 : parseFloat(c);
    const H = parseFloat(h);
    const A = a != null ? parseLightnessOrAlpha(a) : 1;
    return oklchToCssColor(L, C, H, A);
  });
}

// color-mix(in oklch, A [P%], B [P%]) — Chrome 111+. For 69 we just collapse
// to the first non-keyword color. Glow effects look slightly stronger
// (no transparent mix) but the UI stays legible, which is what matters.
//
// Run AFTER convertOklch so the inner colors are already hex/keywords — that
// way the inner color tokens contain no parentheses, and the regex stays sane.
// Allow `var(--name)` as a color token (it has its own parens, so we let it
// through the otherwise paren-forbidding inner pattern).
const COLOR_TOKEN = "(?:var\\(--[\\w-]+\\)|[^,()]+?)";
const COLORMIX_RE = new RegExp(
  "color-mix\\(\\s*in\\s+[\\w-]+(?:\\s+(?:longer|shorter)\\s+hue)?\\s*,"
  + `\\s*(${COLOR_TOKEN})(?:\\s+[\\d.]+%)?\\s*,`
  + `\\s*(${COLOR_TOKEN})(?:\\s+[\\d.]+%)?\\s*\\)`,
  "g"
);

function convertColorMix(input) {
  return input.replace(COLORMIX_RE, (_full, first, _second) => first.trim());
}

function transformColors(input) {
  // OKLCH first (no parens issue), then color-mix.
  let out = convertOklch(input);
  out = convertColorMix(out);
  // Some CSS uses oklch inside the first arg of color-mix that itself wraps
  // another color-mix; one more pass catches the common nesting depth.
  if (out.includes("oklch(") || out.includes("color-mix(")) {
    out = convertOklch(out);
    out = convertColorMix(out);
  }
  return out;
}

// `clamp(MIN, PREFERRED, MAX)` and `min(...)` / `max(...)` are Chrome 79+
// CSS functions. The Alps V62's stock WebView reports Chrome 69, where
// these parse as invalid and the WHOLE rule that uses them gets dropped —
// so all the kiosk-clock font-sizes (which rely on `clamp(...vw, ..., ...)`)
// collapse to inherited 16px. We rewrite to the middle / first argument so
// the rules survive on the old engine while still scaling on the new one.
const CLAMP_RE = /clamp\(\s*([^,()]+)\s*,\s*([^,()]+)\s*,\s*([^,()]+)\s*\)/g;
const MINMAX_RE = /\b(?:min|max)\(\s*([^,()]+)(?:\s*,\s*[^()]+)+\)/g;

function downlevelCssFunctions(input) {
  let prev;
  let out = input;
  // Iterate until fixed point — a clamp can sit inside a min, etc.
  do {
    prev = out;
    out = out.replace(CLAMP_RE, "$2");
    out = out.replace(MINMAX_RE, "$1");
  } while (out !== prev);
  return out;
}

function transformLegacyCss(input) {
  return downlevelCssFunctions(transformColors(input));
}

module.exports = {
  transformColors, transformLegacyCss, downlevelCssFunctions,
  convertOklch, convertColorMix, oklchToCssColor,
};
