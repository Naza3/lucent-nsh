// ../packages/theme/contrast.ts
function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}
function normalizeHue(hue) {
  const m = hue % 360;
  return m < 0 ? m + 360 : m;
}
function hexToRgb(hex) {
  const clean = hex.replace(/^#/, "").trim();
  if (clean.length === 3) {
    const r = Number.parseInt(clean[0] + clean[0], 16) / 255;
    const g = Number.parseInt(clean[1] + clean[1], 16) / 255;
    const b = Number.parseInt(clean[2] + clean[2], 16) / 255;
    return { r, g, b };
  }
  const n = Number.parseInt(clean.slice(0, 6), 16);
  return {
    r: (n >> 16 & 255) / 255,
    g: (n >> 8 & 255) / 255,
    b: (n & 255) / 255
  };
}
function parseCssColorToRgba(color) {
  const trimmed = color.trim();
  if (trimmed.startsWith("#")) {
    const clean = trimmed.slice(1);
    if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(clean))
      return null;
    return { rgb: hexToRgb(trimmed), alpha: 1 };
  }
  const match = trimmed.match(/^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  if (!match)
    return null;
  const r = clamp(Number(match[1]) / 255, 0, 1);
  const g = clamp(Number(match[2]) / 255, 0, 1);
  const b = clamp(Number(match[3]) / 255, 0, 1);
  let alpha = 1;
  if (match[4] !== undefined) {
    alpha = match[4].endsWith("%") ? clamp(Number.parseFloat(match[4]) / 100, 0, 1) : clamp(Number(match[4]), 0, 1);
  }
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b) || !Number.isFinite(alpha)) {
    return null;
  }
  return { rgb: { r, g, b }, alpha };
}
function rgbToHex({ r, g, b }) {
  const q = (c) => Math.round(clamp(c, 0, 1) * 255).toString(16).padStart(2, "0");
  return `#${q(r)}${q(g)}${q(b)}`;
}
function rgbToCss({ r, g, b }, alpha = 1) {
  const R = Math.round(clamp(r, 0, 1) * 255);
  const G = Math.round(clamp(g, 0, 1) * 255);
  const B = Math.round(clamp(b, 0, 1) * 255);
  if (alpha >= 0.999)
    return `rgb(${R}, ${G}, ${B})`;
  const a = Number(clamp(alpha, 0, 1).toFixed(4));
  return `rgba(${R}, ${G}, ${B}, ${a})`;
}
function hslToRgb(h, s, l) {
  const hue = normalizeHue(h) / 360;
  const sat = clamp(s, 0, 1);
  const lig = clamp(l, 0, 1);
  if (sat === 0)
    return { r: lig, g: lig, b: lig };
  const q = lig < 0.5 ? lig * (1 + sat) : lig + sat - lig * sat;
  const p = 2 * lig - q;
  const hue2rgb = (t) => {
    let x = t;
    if (x < 0)
      x += 1;
    if (x > 1)
      x -= 1;
    if (x < 1 / 6)
      return p + (q - p) * 6 * x;
    if (x < 1 / 2)
      return q;
    if (x < 2 / 3)
      return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return {
    r: hue2rgb(hue + 1 / 3),
    g: hue2rgb(hue),
    b: hue2rgb(hue - 1 / 3)
  };
}
function extractHueFromCssColor(color) {
  const parsed = parseCssColorToRgba(color);
  if (!parsed)
    return null;
  const { r, g, b } = parsed.rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d < 0.0001)
    return null;
  let h = 0;
  if (max === r)
    h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g)
    h = ((b - r) / d + 2) * 60;
  else
    h = ((r - g) / d + 4) * 60;
  return normalizeHue(h);
}
function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k
  };
}
function compositeOver(fg, alpha, bg) {
  return mixRgb(bg, fg, clamp(alpha, 0, 1));
}
function linearizeChannel(c) {
  const v = clamp(c, 0, 1);
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function relativeLuminance(rgb) {
  return 0.2126 * linearizeChannel(rgb.r) + 0.7152 * linearizeChannel(rgb.g) + 0.0722 * linearizeChannel(rgb.b);
}
function contrastRatio(a, b) {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}
var RGB_WHITE = { r: 1, g: 1, b: 1 };
var RGB_BLACK = { r: 0, g: 0, b: 0 };
// ../packages/theme/derive.ts
var DARK_BASE_REF = hexToRgb("#131318");
var DARK_ON_ACCENT = hexToRgb("#101014");
function solveDarkAccent(hue, sat) {
  let out = hslToRgb(hue, clamp(sat, 0.55, 0.85), 0.64);
  for (let i = 0;i < 16 && contrastRatio(out, DARK_BASE_REF) < 5; i++) {
    out = mixRgb(out, RGB_WHITE, 0.08);
  }
  return out;
}
function solveLightAccent(hue, sat, lightSurfaceRef) {
  let out = hslToRgb(hue, clamp(sat, 0.6, 0.85), 0.52);
  for (let i = 0;i < 20 && (contrastRatio(out, RGB_WHITE) < 4.5 || contrastRatio(out, lightSurfaceRef) < 4.5); i++) {
    out = mixRgb(out, RGB_BLACK, 0.06);
  }
  return out;
}
function solveOnAccent(accent) {
  const cDark = contrastRatio(accent, DARK_ON_ACCENT);
  const cLight = contrastRatio(accent, RGB_WHITE);
  return cDark >= cLight ? DARK_ON_ACCENT : RGB_WHITE;
}
function deriveHueAccent(hue, mode, sat = 0.78) {
  const h = normalizeHue(hue);
  if (mode === "dark") {
    const accent2 = solveDarkAccent(h, sat);
    const bright2 = mixRgb(accent2, RGB_WHITE, 0.14);
    const fg2 = solveOnAccent(accent2);
    return {
      primary: rgbToHex(accent2),
      bright: rgbToHex(bright2),
      foreground: rgbToHex(fg2),
      soft: rgbToCss(accent2, 0.22)
    };
  }
  const lightRef = hslToRgb(h, 0.34, 0.92);
  const accent = solveLightAccent(h, sat, lightRef);
  const bright = mixRgb(accent, RGB_BLACK, 0.08);
  const fg = solveOnAccent(accent);
  return {
    primary: rgbToHex(accent),
    bright: rgbToHex(bright),
    foreground: rgbToHex(fg),
    soft: rgbToCss(accent, 0.16)
  };
}
var TINT_DENSITY_ALPHA = {
  airy: {
    darkTop: 0.56,
    darkBot: 0.66,
    darkIslandTop: 0.6,
    darkIslandBot: 0.7,
    darkTint: 0.42,
    lightTop: 0.62,
    lightBot: 0.7,
    lightIslandTop: 0.66,
    lightIslandBot: 0.74,
    lightTint: 0.3
  },
  balanced: {
    darkTop: 0.74,
    darkBot: 0.82,
    darkIslandTop: 0.76,
    darkIslandBot: 0.84,
    darkTint: 0.56,
    lightTop: 0.78,
    lightBot: 0.84,
    lightIslandTop: 0.8,
    lightIslandBot: 0.86,
    lightTint: 0.42
  },
  frosted: {
    darkTop: 0.82,
    darkBot: 0.89,
    darkIslandTop: 0.84,
    darkIslandBot: 0.9,
    darkTint: 0.68,
    lightTop: 0.85,
    lightBot: 0.9,
    lightIslandTop: 0.87,
    lightIslandBot: 0.92,
    lightTint: 0.54
  },
  dense: {
    darkTop: 0.9,
    darkBot: 0.95,
    darkIslandTop: 0.91,
    darkIslandBot: 0.96,
    darkTint: 0.78,
    lightTop: 0.91,
    lightBot: 0.95,
    lightIslandTop: 0.92,
    lightIslandBot: 0.96,
    lightTint: 0.66
  }
};
function resolveNeutralTone(seedHue, baseTone) {
  switch (baseTone) {
    case "neutral":
      return { hue: 0, darkSat: 0, lightSat: 0 };
    case "slate":
      return { hue: 222, darkSat: 0.2, lightSat: 0.24 };
    case "zinc":
      return { hue: 240, darkSat: 0.06, lightSat: 0.08 };
    case "stone":
      return { hue: 36, darkSat: 0.1, lightSat: 0.18 };
    case "silver":
      return { hue: 235, darkSat: 0.04, lightSat: 0.06 };
    case "tinted":
    default:
      return { hue: seedHue, darkSat: 0.16, lightSat: 0.3 };
  }
}
function deriveLucentPalette(options = {}) {
  const h = normalizeHue(options.seedHue ?? 250);
  const sat = clamp(options.seedSaturation ?? 0.78, 0.25, 0.95);
  const mode = options.mode ?? "dark";
  const surfaceStyle = options.surfaceStyle ?? "glass";
  const baseTone = options.baseTone ?? "tinted";
  const tintDensity = options.tintDensity ?? "balanced";
  const specularRim = options.specularRim ?? true;
  const rimScale = specularRim ? clamp(options.rimOpacity ?? 1, 0, 1.5) : 0;
  const tone = resolveNeutralTone(h, baseTone);
  const alpha = TINT_DENSITY_ALPHA[tintDensity];
  if (mode === "dark") {
    const base2 = hslToRgb(tone.hue, tone.darkSat, 0.075);
    const deep2 = hslToRgb(tone.hue, clamp(tone.darkSat * 1.25, 0, 0.28), 0.055);
    const solid2 = hslToRgb(tone.hue, clamp(tone.darkSat * 0.75, 0, 0.2), 0.095);
    const popoverSolid = hslToRgb(tone.hue, clamp(tone.darkSat * 0.88, 0, 0.22), 0.09);
    const accent2 = solveDarkAccent(h, sat);
    const accentBright2 = mixRgb(accent2, RGB_WHITE, 0.14);
    const onAccent2 = solveOnAccent(accent2);
    const goodRgb2 = hexToRgb("#4ade80");
    const warnRgb2 = hexToRgb("#fbbf24");
    const badRgb2 = hexToRgb("#f87171");
    const badHoverRgb2 = mixRgb(badRgb2, RGB_WHITE, 0.12);
    const infoRgb2 = hexToRgb("#60a5fa");
    const isContrast2 = surfaceStyle === "contrast";
    const isSolid2 = surfaceStyle === "solid";
    const panelRimTopAlpha2 = +(0.18 * rimScale).toFixed(3);
    const panelRimInsetAlpha2 = +(0.06 * rimScale).toFixed(3);
    const islandRimTopAlpha2 = +(0.2 * rimScale).toFixed(3);
    const islandRimInsetAlpha2 = +(0.07 * rimScale).toFixed(3);
    return {
      mode,
      seedHue: h,
      surfaceStyle,
      foreground: "#f6f6f8",
      mutedForeground: isContrast2 ? "rgba(255, 255, 255, 0.86)" : "rgba(255, 255, 255, 0.68)",
      faintForeground: isContrast2 ? "rgba(255, 255, 255, 0.76)" : "rgba(255, 255, 255, 0.56)",
      primary: rgbToHex(accent2),
      primaryBright: rgbToHex(accentBright2),
      primaryForeground: rgbToHex(onAccent2),
      primarySoft: rgbToCss(accent2, 0.22),
      primaryTile: rgbToCss(accent2, 0.16),
      ring: rgbToHex(accentBright2),
      background: rgbToHex(deep2),
      glassTop: isContrast2 ? "#0b0b0f" : isSolid2 ? rgbToHex(solid2) : rgbToCss(base2, alpha.darkTop),
      glassBot: isContrast2 ? "#0b0b0f" : isSolid2 ? rgbToHex(deep2) : rgbToCss(deep2, alpha.darkBot),
      islandTop: isContrast2 ? "#0b0b0f" : isSolid2 ? rgbToHex(solid2) : rgbToCss(base2, alpha.darkIslandTop),
      islandBot: isContrast2 ? "#0b0b0f" : isSolid2 ? rgbToHex(deep2) : rgbToCss(deep2, alpha.darkIslandBot),
      glassTint: rgbToCss(base2, alpha.darkTint),
      solidSurface: isContrast2 ? "#0b0b0f" : rgbToHex(solid2),
      popoverSurface: isContrast2 ? "#0b0b0f" : rgbToCss(popoverSolid, 0.95),
      card: isContrast2 ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.065)",
      cardHover: isContrast2 ? "rgba(255, 255, 255, 0.20)" : "rgba(255, 255, 255, 0.11)",
      well: isContrast2 ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.065)",
      raised: isContrast2 ? "rgba(255, 255, 255, 0.24)" : "rgba(255, 255, 255, 0.17)",
      track: isContrast2 ? "rgba(255, 255, 255, 0.26)" : "rgba(255, 255, 255, 0.13)",
      line: isContrast2 ? "rgba(255, 255, 255, 0.42)" : "rgba(255, 255, 255, 0.095)",
      overlay: "rgba(0, 0, 0, 0.52)",
      shadowColor: "rgba(0, 0, 0, 0.46)",
      rimTop: isContrast2 ? "rgba(255, 255, 255, 0.85)" : `rgba(255, 255, 255, ${panelRimTopAlpha2})`,
      rimBot: isContrast2 ? "rgba(255, 255, 255, 0.65)" : `rgba(255, 255, 255, ${+(0.05 * rimScale).toFixed(3)})`,
      rimHoverTop: isContrast2 ? "rgba(255, 255, 255, 1)" : `rgba(255, 255, 255, ${+(0.3 * Math.max(rimScale, 0.5)).toFixed(3)})`,
      rimBorderColor: isContrast2 ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.11)",
      shadowPanel: isContrast2 ? "0 0 0 1.5px rgba(255, 255, 255, 0.78)" : rimScale > 0 ? `0 18px 46px rgba(0, 0, 0, 0.44), 0 4px 14px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, ${panelRimTopAlpha2}), inset 0 0 0 1px rgba(255, 255, 255, ${panelRimInsetAlpha2})` : "0 18px 46px rgba(0, 0, 0, 0.44), 0 4px 14px rgba(0, 0, 0, 0.24)",
      shadowIsland: isContrast2 ? "0 0 0 1.5px rgba(255, 255, 255, 0.78)" : rimScale > 0 ? `0 12px 34px rgba(0, 0, 0, 0.38), 0 2px 8px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, ${islandRimTopAlpha2}), inset 0 0 0 1px rgba(255, 255, 255, ${islandRimInsetAlpha2})` : "0 12px 34px rgba(0, 0, 0, 0.38), 0 2px 8px rgba(0, 0, 0, 0.22)",
      ripple: "rgba(255, 255, 255, 0.24)",
      good: rgbToHex(goodRgb2),
      goodForeground: rgbToHex(solveOnAccent(goodRgb2)),
      warn: rgbToHex(warnRgb2),
      warnForeground: rgbToHex(solveOnAccent(warnRgb2)),
      bad: rgbToHex(badRgb2),
      badHover: rgbToHex(badHoverRgb2),
      badForeground: rgbToHex(solveOnAccent(badRgb2)),
      info: rgbToHex(infoRgb2),
      infoForeground: rgbToHex(solveOnAccent(infoRgb2)),
      playBg: "#f6f6f8",
      playFg: "#101014",
      kbdBg: "rgba(255, 255, 255, 0.09)",
      kbdBorder: "rgba(255, 255, 255, 0.14)"
    };
  }
  const base = hslToRgb(tone.hue, tone.lightSat, 0.97);
  const deep = hslToRgb(tone.hue, clamp(tone.lightSat * 1.13, 0, 0.4), 0.92);
  const solid = hslToRgb(tone.hue, clamp(tone.lightSat * 0.6, 0, 0.24), 0.96);
  const accent = solveLightAccent(h, sat, deep);
  const accentBright = mixRgb(accent, RGB_BLACK, 0.08);
  const onAccent = solveOnAccent(accent);
  const goodRgb = hexToRgb("#15803d");
  const warnRgb = hexToRgb("#b45309");
  const badRgb = hexToRgb("#b91c1c");
  const badHoverRgb = mixRgb(badRgb, RGB_BLACK, 0.12);
  const infoRgb = hexToRgb("#1d4ed8");
  const isContrast = surfaceStyle === "contrast";
  const isSolid = surfaceStyle === "solid";
  const panelRimTopAlpha = clamp(+(0.84 * rimScale).toFixed(3), 0, 1);
  const panelRimInsetAlpha = clamp(+(0.28 * rimScale).toFixed(3), 0, 1);
  const islandRimTopAlpha = clamp(+(0.88 * rimScale).toFixed(3), 0, 1);
  const islandRimInsetAlpha = clamp(+(0.3 * rimScale).toFixed(3), 0, 1);
  return {
    mode,
    seedHue: h,
    surfaceStyle,
    foreground: "#16161a",
    mutedForeground: isContrast ? "rgba(0, 0, 0, 0.86)" : "rgba(0, 0, 0, 0.68)",
    faintForeground: isContrast ? "rgba(0, 0, 0, 0.74)" : "rgba(0, 0, 0, 0.58)",
    primary: rgbToHex(accent),
    primaryBright: rgbToHex(accentBright),
    primaryForeground: rgbToHex(onAccent),
    primarySoft: rgbToCss(accent, 0.16),
    primaryTile: rgbToCss(accent, 0.11),
    ring: rgbToHex(accent),
    background: rgbToHex(solid),
    glassTop: isContrast ? "#ffffff" : isSolid ? rgbToHex(solid) : rgbToCss(base, alpha.lightTop),
    glassBot: isContrast ? "#ffffff" : isSolid ? rgbToHex(deep) : rgbToCss(deep, alpha.lightBot),
    islandTop: isContrast ? "#ffffff" : isSolid ? rgbToHex(solid) : rgbToCss(base, alpha.lightIslandTop),
    islandBot: isContrast ? "#ffffff" : isSolid ? rgbToHex(deep) : rgbToCss(deep, alpha.lightIslandBot),
    glassTint: rgbToCss(base, alpha.lightTint),
    solidSurface: isContrast ? "#ffffff" : rgbToHex(solid),
    popoverSurface: isContrast ? "#ffffff" : rgbToCss(base, 0.96),
    card: isContrast ? "rgba(0, 0, 0, 0.06)" : "rgba(255, 255, 255, 0.52)",
    cardHover: isContrast ? "rgba(0, 0, 0, 0.11)" : "rgba(255, 255, 255, 0.72)",
    well: isContrast ? "rgba(0, 0, 0, 0.08)" : "rgba(0, 0, 0, 0.055)",
    raised: isContrast ? "#ffffff" : "rgba(255, 255, 255, 0.90)",
    track: isContrast ? "rgba(0, 0, 0, 0.22)" : "rgba(0, 0, 0, 0.09)",
    line: isContrast ? "rgba(0, 0, 0, 0.42)" : "rgba(0, 0, 0, 0.085)",
    overlay: "rgba(18, 16, 32, 0.26)",
    shadowColor: "rgba(34, 28, 66, 0.16)",
    rimTop: isContrast ? "rgba(0, 0, 0, 0.85)" : `rgba(255, 255, 255, ${clamp(+(0.82 * rimScale).toFixed(3), 0, 1)})`,
    rimBot: isContrast ? "rgba(0, 0, 0, 0.70)" : `rgba(255, 255, 255, ${clamp(+(0.26 * rimScale).toFixed(3), 0, 1)})`,
    rimHoverTop: isContrast ? "rgba(0, 0, 0, 1)" : "rgba(255, 255, 255, 0.98)",
    rimBorderColor: isContrast ? "rgba(0, 0, 0, 0.75)" : "rgba(255, 255, 255, 0.55)",
    shadowPanel: isContrast ? "0 0 0 1.5px rgba(0, 0, 0, 0.80)" : rimScale > 0 ? `0 18px 44px rgba(34, 28, 66, 0.14), 0 4px 12px rgba(34, 28, 66, 0.06), inset 0 1px 0 rgba(255, 255, 255, ${panelRimTopAlpha}), inset 0 0 0 1px rgba(255, 255, 255, ${panelRimInsetAlpha})` : "0 18px 44px rgba(34, 28, 66, 0.14), 0 4px 12px rgba(34, 28, 66, 0.06)",
    shadowIsland: isContrast ? "0 0 0 1.5px rgba(0, 0, 0, 0.80)" : rimScale > 0 ? `0 12px 34px rgba(34, 28, 66, 0.13), 0 2px 8px rgba(34, 28, 66, 0.06), inset 0 1px 0 rgba(255, 255, 255, ${islandRimTopAlpha}), inset 0 0 0 1px rgba(255, 255, 255, ${islandRimInsetAlpha})` : "0 12px 34px rgba(34, 28, 66, 0.13), 0 2px 8px rgba(34, 28, 66, 0.06)",
    ripple: rgbToCss(accent, 0.2),
    good: rgbToHex(goodRgb),
    goodForeground: rgbToHex(solveOnAccent(goodRgb)),
    warn: rgbToHex(warnRgb),
    warnForeground: rgbToHex(solveOnAccent(warnRgb)),
    bad: rgbToHex(badRgb),
    badHover: rgbToHex(badHoverRgb),
    badForeground: rgbToHex(solveOnAccent(badRgb)),
    info: rgbToHex(infoRgb),
    infoForeground: rgbToHex(solveOnAccent(infoRgb)),
    playBg: "#16161a",
    playFg: "#ffffff",
    kbdBg: "rgba(0, 0, 0, 0.06)",
    kbdBorder: "rgba(0, 0, 0, 0.11)"
  };
}
function deriveContextTintGradient(hue, mode) {
  const h = normalizeHue(hue);
  const c1 = hslToRgb(h, 0.42, mode === "dark" ? 0.5 : 0.56);
  const c2 = hslToRgb(h, 0.36, mode === "dark" ? 0.36 : 0.48);
  if (mode === "dark") {
    return `linear-gradient(135deg, ${rgbToCss(c1, 0.24)} 0%, ${rgbToCss(c2, 0.11)} 58%, rgba(255, 255, 255, 0.04) 100%)`;
  }
  return `linear-gradient(135deg, ${rgbToCss(c1, 0.24)} 0%, ${rgbToCss(c2, 0.1)} 58%, rgba(255, 255, 255, 0.46) 100%)`;
}
function deriveBackdropMesh(seedHue, mode, intensity = "balanced") {
  const h = normalizeHue(seedHue);
  const satScale = intensity === "subtle" ? 0.72 : intensity === "vivid" ? 1.15 : 1;
  const alphaScale = intensity === "subtle" ? 0.68 : intensity === "vivid" ? 1.15 : 1;
  if (mode === "dark") {
    const orb12 = hslToRgb(h, clamp(0.62 * satScale, 0.25, 0.92), 0.46);
    const orb22 = hslToRgb(h - 26, clamp(0.68 * satScale, 0.25, 0.92), 0.44);
    const orb32 = hslToRgb(h + 78, clamp(0.58 * satScale, 0.25, 0.9), 0.5);
    const orb42 = hslToRgb(h + 132, clamp(0.64 * satScale, 0.25, 0.9), 0.54);
    const orb5 = hslToRgb(h + 24, clamp(0.56 * satScale, 0.25, 0.88), 0.42);
    const bgA2 = hslToRgb(h - 8, 0.48, 0.17);
    const bgB2 = hslToRgb(h + 16, 0.42, 0.2);
    const bgC2 = hslToRgb(h, 0.24, 0.1);
    const a12 = clamp(0.82 * alphaScale, 0.35, 0.95);
    const a22 = clamp(0.76 * alphaScale, 0.3, 0.92);
    const a3 = clamp(0.68 * alphaScale, 0.25, 0.88);
    const a4 = clamp(0.56 * alphaScale, 0.2, 0.8);
    return {
      backgroundColor: rgbToHex(bgA2),
      backgroundImage: [
        `radial-gradient(circle farthest-side at 14% 22%, ${rgbToCss(orb12, a12)} 0%, ${rgbToCss(orb12, 0)} 56%)`,
        `radial-gradient(circle farthest-side at 54% 88%, ${rgbToCss(orb22, a22)} 0%, ${rgbToCss(orb22, 0)} 58%)`,
        `radial-gradient(circle farthest-side at 88% 24%, ${rgbToCss(orb32, a3)} 0%, ${rgbToCss(orb32, 0)} 54%)`,
        `radial-gradient(circle farthest-side at 94% 66%, ${rgbToCss(orb42, a4)} 0%, ${rgbToCss(orb42, 0)} 50%)`,
        `radial-gradient(circle farthest-side at 52% 32%, ${rgbToCss(orb5, a22)} 0%, ${rgbToCss(orb5, 0)} 60%)`,
        `linear-gradient(135deg, ${rgbToHex(bgA2)} 0%, ${rgbToHex(bgB2)} 48%, ${rgbToHex(bgC2)} 100%)`
      ].join(", ")
    };
  }
  const orb1 = hslToRgb(h + 118, clamp(0.72 * satScale, 0.28, 0.92), 0.84);
  const orb2 = hslToRgb(h - 14, clamp(0.74 * satScale, 0.28, 0.92), 0.86);
  const orb3 = hslToRgb(h - 44, clamp(0.68 * satScale, 0.28, 0.9), 0.87);
  const orb4 = hslToRgb(h + 84, clamp(0.72 * satScale, 0.28, 0.92), 0.85);
  const bgA = hslToRgb(h + 95, 0.42, 0.91);
  const bgB = hslToRgb(h, 0.46, 0.92);
  const bgC = hslToRgb(h + 62, 0.44, 0.91);
  const a1 = clamp(0.88 * alphaScale, 0.4, 0.96);
  const a2 = clamp(0.84 * alphaScale, 0.35, 0.94);
  return {
    backgroundColor: rgbToHex(bgB),
    backgroundImage: [
      `radial-gradient(circle farthest-side at 14% 18%, ${rgbToCss(orb1, a1)} 0%, ${rgbToCss(orb1, 0)} 58%)`,
      `radial-gradient(circle farthest-side at 86% 18%, ${rgbToCss(orb2, a2)} 0%, ${rgbToCss(orb2, 0)} 56%)`,
      `radial-gradient(circle farthest-side at 54% 88%, ${rgbToCss(orb3, a2)} 0%, ${rgbToCss(orb3, 0)} 60%)`,
      `radial-gradient(circle farthest-side at 92% 76%, ${rgbToCss(orb4, a1)} 0%, ${rgbToCss(orb4, 0)} 54%)`,
      `linear-gradient(135deg, ${rgbToHex(bgA)} 0%, ${rgbToHex(bgB)} 50%, ${rgbToHex(bgC)} 100%)`
    ].join(", ")
  };
}
// ../packages/theme/nsh-ui-bridge.ts
var ICON_LIBRARY_INDEX = {
  lucide: "0",
  tabler: "1",
  phosphor: "2",
  remix: "3"
};
function mergeNshThemeVars(derived, custom, overrides) {
  return {
    name: custom?.name ?? derived.name,
    cssVars: {
      theme: {
        ...derived.cssVars.theme,
        ...custom?.cssVars.theme ?? {},
        ...overrides?.theme ?? {}
      },
      light: {
        ...derived.cssVars.light,
        ...custom?.cssVars.light ?? {},
        ...overrides?.light ?? {}
      },
      dark: {
        ...derived.cssVars.dark,
        ...custom?.cssVars.dark ?? {},
        ...overrides?.dark ?? {}
      }
    }
  };
}
function toNshUiColorTokens(palette, extras) {
  const isGlass = palette.surfaceStyle === "glass";
  const isContrast = palette.surfaceStyle === "contrast";
  const cardSurface = isGlass ? palette.glassTop : palette.solidSurface;
  const surfaceBorder = isContrast ? palette.rimBorderColor : palette.line;
  const hasCustomMenu = extras?.menuSurface !== undefined || extras?.menuAccent !== undefined;
  const menuSurface = extras?.menuSurface;
  const menuAccent = extras?.menuAccent ?? "subtle";
  const menuInverted = (menuSurface === "inverted" || menuSurface === "inverted-glass") && extras?.oppositePalette;
  const menuSource = menuInverted ? extras.oppositePalette : palette;
  const menuBg = !hasCustomMenu ? isGlass ? palette.popoverSurface : palette.solidSurface : !isContrast && (menuSurface === "glass" || menuSurface === "inverted-glass") ? menuSource.glassTop : menuSource.solidSurface;
  const menuBorder = isContrast ? menuSource.rimBorderColor : menuSource.line;
  const menuFocusBg = menuAccent === "bold" ? menuSource.primary : menuSource.primarySoft;
  const menuFocusFg = menuAccent === "bold" ? menuSource.primaryForeground : menuSource.foreground;
  const [c1, c2, c3, c4, c5] = extras?.charts ?? [
    palette.primary,
    palette.good,
    palette.warn,
    palette.bad,
    palette.info
  ];
  const out = {
    background: palette.background,
    foreground: palette.foreground,
    card: cardSurface,
    "card-foreground": palette.foreground,
    "card-border": surfaceBorder,
    popover: palette.popoverSurface,
    "popover-foreground": palette.foreground,
    "popover-border": surfaceBorder,
    primary: palette.primary,
    "primary-foreground": palette.primaryForeground,
    secondary: palette.well,
    "secondary-foreground": palette.foreground,
    muted: palette.well,
    "muted-foreground": palette.mutedForeground,
    accent: palette.primarySoft,
    "accent-foreground": palette.foreground,
    destructive: palette.bad,
    "destructive-foreground": palette.badForeground,
    success: palette.good,
    "success-foreground": palette.goodForeground,
    warning: palette.warn,
    "warning-foreground": palette.warnForeground,
    info: palette.info,
    "info-foreground": palette.infoForeground,
    border: surfaceBorder,
    input: surfaceBorder,
    "input-background": palette.well,
    ring: palette.ring,
    overlay: palette.overlay,
    shadow: palette.shadowColor,
    menu: menuBg,
    "menu-foreground": menuSource.foreground,
    "menu-border": menuBorder,
    "menu-item-focus": menuFocusBg,
    "menu-item-focus-foreground": menuFocusFg,
    dialog: isGlass ? palette.popoverSurface : palette.solidSurface,
    "dialog-foreground": palette.foreground,
    "dialog-border": surfaceBorder,
    "dialog-overlay": palette.overlay,
    sheet: isGlass ? palette.popoverSurface : palette.solidSurface,
    "sheet-foreground": palette.foreground,
    "sheet-border": surfaceBorder,
    "sheet-overlay": palette.overlay,
    toast: palette.popoverSurface,
    "toast-foreground": palette.foreground,
    "toast-border": palette.rimBorderColor,
    tooltip: palette.popoverSurface,
    "tooltip-foreground": palette.foreground,
    "tooltip-border": surfaceBorder,
    "button-destructive": palette.bad,
    "button-destructive-foreground": palette.badForeground,
    "button-destructive-hover": palette.badHover,
    kbd: palette.kbdBg,
    "kbd-foreground": palette.mutedForeground,
    "tabs-list": palette.well,
    "tabs-list-border": surfaceBorder,
    "tabs-trigger-selected": palette.raised,
    "tabs-trigger-selected-foreground": palette.foreground,
    "slider-track": palette.track,
    "slider-range": palette.primary,
    "switch-checked": palette.primary,
    "switch-checked-thumb": palette.primaryForeground,
    "chart-1": c1,
    "chart-2": c2,
    "chart-3": c3,
    "chart-4": c4,
    "chart-5": c5,
    sidebar: cardSurface,
    "sidebar-foreground": palette.foreground,
    "sidebar-primary": palette.primary,
    "sidebar-primary-foreground": palette.primaryForeground,
    "sidebar-accent": palette.primarySoft,
    "sidebar-accent-foreground": palette.foreground,
    "sidebar-border": surfaceBorder,
    "sidebar-ring": palette.ring
  };
  if (hasCustomMenu) {
    out["menu-muted-foreground"] = menuSource.mutedForeground;
    out["menu-separator"] = menuBorder;
  }
  return out;
}
function toNshBaseThemeTokens(palette) {
  return toNshUiColorTokens(palette);
}
function toNshUiThemeDimensions(options = {}) {
  const baseRadii = LUCENT_RADII[options.radiusScale ?? "lucent"];
  const motion = LUCENT_MOTION[options.motionPreset ?? "expressive"];
  const surfaceStyle = options.surfaceStyle ?? "glass";
  const isContrast = surfaceStyle === "contrast";
  const isGlass = surfaceStyle === "glass";
  const controlR = options.radiusPx !== undefined ? Math.max(0, Math.round(options.radiusPx)) : baseRadii.control;
  const badgeR = options.radiusPx !== undefined ? Math.max(0, Math.round(controlR * 0.75)) : baseRadii.badge;
  const cardR = options.radiusPx !== undefined ? Math.max(0, Math.round(controlR * 1.28)) : baseRadii.card;
  const panelR = options.radiusPx !== undefined ? Math.max(0, Math.round(controlR * 2.15)) : baseRadii.panel;
  const xsR = options.radiusPx !== undefined ? Math.max(0, Math.round(controlR * 0.45)) : Math.max(badgeR - 3, 4);
  const buttonRadius = controlR === 0 ? "0px" : (options.buttonShape ?? "pill") === "pill" ? `${baseRadii.pill}px` : `${controlR}px`;
  const menuTranslucent = !isContrast && (options.menuSurface === "glass" || options.menuSurface === "inverted-glass" || options.menuSurface === undefined && isGlass);
  const menuBlur = menuTranslucent ? Math.max(0, Math.round(options.blurPx ?? 24)) : 0;
  const out = {
    radius: `${controlR}px`,
    "radius-xs": `${xsR}px`,
    "radius-sm": `${badgeR}px`,
    "radius-md": `${controlR}px`,
    "radius-lg": `${cardR}px`,
    "radius-xl": `${panelR}px`,
    duration: String(options.reducedMotion ? 0 : motion.durationFast),
    "scale-active": String(options.reducedMotion ? 1 : motion.pressScale),
    "button-radius": buttonRadius,
    "card-radius": `${cardR}px`,
    "card-shadow": isContrast ? "0" : "2",
    "dialog-radius": `${panelR}px`,
    "dialog-shadow": isContrast ? "0" : "4",
    "popover-radius": `${cardR}px`,
    "popover-shadow": isContrast ? "0" : "3",
    "menu-backdrop-blur": `${menuBlur}px`,
    "tabs-list-radius": controlR === 0 ? "0px" : `${baseRadii.pill}px`,
    "toast-radius": controlR === 0 ? "0px" : `${baseRadii.pill}px`,
    "toast-shadow": isContrast ? "0" : "3",
    "tooltip-radius": `${badgeR}px`
  };
  if (options.controlHeightPx !== undefined) {
    out["control-height"] = `${Math.max(24, Math.round(options.controlHeightPx))}px`;
  }
  if (options.textControlPx !== undefined) {
    out["text-control"] = `${Math.max(11, Math.round(options.textControlPx))}px`;
  }
  if (options.fontSans) {
    out["font-sans"] = options.fontSans;
  }
  if (options.fontHeading) {
    out["font-heading"] = options.fontHeading;
  }
  if (options.iconLibrary && options.iconLibrary !== "lucide") {
    out["icon-library"] = ICON_LIBRARY_INDEX[options.iconLibrary];
  }
  return out;
}
function buildNshUiThemeJson(options = {}) {
  const seedHue = options.seedHue ?? 250;
  const seedSaturation = options.seedSaturation;
  const surfaceStyle = options.surfaceStyle ?? "glass";
  const light = deriveLucentPalette({
    seedHue,
    seedSaturation,
    mode: "light",
    surfaceStyle,
    baseTone: options.baseTone,
    tintDensity: options.tintDensity,
    specularRim: options.specularRim,
    rimOpacity: options.rimOpacity
  });
  const dark = deriveLucentPalette({
    seedHue,
    seedSaturation,
    mode: "dark",
    surfaceStyle,
    baseTone: options.baseTone,
    tintDensity: options.tintDensity,
    specularRim: options.specularRim,
    rimOpacity: options.rimOpacity
  });
  return {
    name: options.name ?? "Lucent",
    cssVars: {
      theme: toNshUiThemeDimensions(options),
      light: toNshUiColorTokens(light, {
        oppositePalette: dark,
        menuSurface: options.menuSurface,
        menuAccent: options.menuAccent,
        charts: options.chartColors?.light
      }),
      dark: toNshUiColorTokens(dark, {
        oppositePalette: light,
        menuSurface: options.menuSurface,
        menuAccent: options.menuAccent,
        charts: options.chartColors?.dark
      })
    }
  };
}
function buildNshThemeJson(seedHue = 250, name = "Lucent") {
  return buildNshUiThemeJson({ seedHue, name });
}
function toNshUiScopeTokens(options = {}) {
  const theme = buildNshUiThemeJson(options);
  const out = { ...theme.cssVars.theme };
  if (options.mode) {
    const colors = options.mode === "dark" ? theme.cssVars.dark : theme.cssVars.light;
    for (const [key, value] of Object.entries(colors)) {
      out[key] = value;
    }
    return out;
  }
  for (const key of Object.keys(theme.cssVars.light)) {
    out[key] = { light: theme.cssVars.light[key], dark: theme.cssVars.dark[key] };
  }
  return out;
}

// ../packages/theme/tokens.ts
var LUCENT_RADII = {
  lucent: {
    panel: 24,
    card: 14,
    control: 11,
    badge: 9,
    pill: 9999
  },
  compact: {
    panel: 18,
    card: 11,
    control: 8,
    badge: 7,
    pill: 9999
  }
};
var LUCENT_SPACING = {
  panelPad: 18,
  quickPad: 16,
  gap: 9,
  islandHeight: 44,
  islandGap: 8
};
var LUCENT_MOTION = {
  expressive: {
    preset: "expressive",
    springCss: "spring(580, 32, 1)",
    springSnappyCss: "spring(760, 40, 1)",
    springParams: { stiffness: 580, damping: 32, mass: 1 },
    snappyParams: { stiffness: 760, damping: 40, mass: 1 },
    pressScale: 0.94,
    durationFast: 160,
    durationNormal: 280,
    telemetryFrameRate: 30
  },
  snappy: {
    preset: "snappy",
    springCss: "spring(780, 42, 1)",
    springSnappyCss: "spring(920, 48, 1)",
    springParams: { stiffness: 780, damping: 42, mass: 1 },
    snappyParams: { stiffness: 920, damping: 48, mass: 1 },
    pressScale: 0.95,
    durationFast: 120,
    durationNormal: 200,
    telemetryFrameRate: 30
  },
  calm: {
    preset: "calm",
    springCss: "spring(620, 52, 1)",
    springSnappyCss: "spring(740, 56, 1)",
    springParams: { stiffness: 620, damping: 52, mass: 1 },
    snappyParams: { stiffness: 740, damping: 56, mass: 1 },
    pressScale: 0.98,
    durationFast: 100,
    durationNormal: 160,
    telemetryFrameRate: 15
  }
};
var LUCENT_TYPOGRAPHY = {
  clockSize: 32,
  greetingSize: 18,
  titleSize: 14,
  bodySize: 13,
  captionSize: 12,
  microSize: 11
};
// ../packages/theme/studio.ts
var LUCENT_THEME_SCHEMA_URL = "https://naza3.github.io/lucent-nsh/r/schema.json";
var LUCENT_FONTS = [
  {
    id: "system",
    label: "System UI",
    labelZh: "系统默认",
    family: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif'
  },
  {
    id: "geist",
    label: "Geist",
    labelZh: "Geist",
    family: '"Geist Variable", Geist, -apple-system, system-ui, sans-serif'
  },
  {
    id: "inter",
    label: "Inter",
    labelZh: "Inter",
    family: '"Inter Variable", Inter, -apple-system, system-ui, sans-serif'
  },
  {
    id: "figtree",
    label: "Figtree",
    labelZh: "Figtree",
    family: '"Figtree Variable", Figtree, "Avenir Next", system-ui, sans-serif'
  },
  {
    id: "humanist",
    label: "Humanist",
    labelZh: "人文无衬线",
    family: '"Avenir Next", Avenir, "Segoe UI", "PingFang SC", "Noto Sans SC", sans-serif'
  },
  {
    id: "serif",
    label: "Editorial Serif",
    labelZh: "编辑衬线",
    family: 'Charter, "Iowan Old Style", Georgia, "Songti SC", serif'
  },
  {
    id: "mono",
    label: "JetBrains / SF Mono",
    labelZh: "等宽代码体",
    family: '"Geist Mono Variable", ui-monospace, "SF Mono", Menlo, Consolas, monospace'
  }
];
var ACCENT_PRESETS = [
  { id: "hue", label: "360° Hue Wheel", labelZh: "跟随 360° 色轮", swatch: "conic-gradient(from 0deg, #f43f5e, #f59e0b, #10b981, #3b82f6, #8b5cf6, #f43f5e)" },
  { id: "lavender", label: "Lucent Lavender", labelZh: "极光薰衣草", hue: 250, saturation: 0.78, swatch: "#8b7cf6" },
  { id: "blue", label: "Apple Sky", labelZh: "液态天蓝", hue: 212, saturation: 0.86, swatch: "#3898ff" },
  { id: "cyan", label: "Arctic Cyan", labelZh: "极地青", hue: 192, saturation: 0.8, swatch: "#22d3ee" },
  { id: "emerald", label: "HUD Emerald", labelZh: "翡翠绿", hue: 158, saturation: 0.76, swatch: "#34d399" },
  { id: "amber", label: "Studio Amber", labelZh: "琥珀金", hue: 34, saturation: 0.84, swatch: "#f59e0b" },
  { id: "rose", label: "Sakura Rose", labelZh: "樱花粉", hue: 338, saturation: 0.78, swatch: "#fb7185" },
  { id: "fuchsia", label: "Nebula Violet", labelZh: "星云紫", hue: 288, saturation: 0.82, swatch: "#c084fc" },
  { id: "mono", label: "Graphite Mono", labelZh: "石墨单色", hue: 240, saturation: 0.25, swatch: "#a1a1aa" }
];
var PRESET_STYLES = [
  { id: "lucent", label: "Lucent Glass", labelZh: "Lucent 标准毛玻璃", hint: "24pt squircles, pill buttons", buttonShape: "pill", radiusScale: "lucent", motionPreset: "expressive" },
  { id: "liquid", label: "Liquid Glass", labelZh: "液态玻璃", hint: "Clear macOS 26 refraction", buttonShape: "pill", radiusScale: "lucent", radiusPx: 14, motionPreset: "expressive" },
  { id: "frost", label: "Frost Minimal", labelZh: "清冷极简霜", hint: "Crisp neutral frost, subtle rim", buttonShape: "rounded", radiusScale: "compact", radiusPx: 10, motionPreset: "snappy" },
  { id: "obsidian", label: "Obsidian HUD", labelZh: "暗曜控制台", hint: "Dense smoked glass, vivid accents", buttonShape: "rounded", radiusScale: "compact", radiusPx: 10, motionPreset: "snappy" },
  { id: "soft", label: "Soft Capsule", labelZh: "柔雾胶囊", hint: "Plush corners, airy mist", buttonShape: "pill", radiusScale: "lucent", radiusPx: 16, motionPreset: "expressive" },
  { id: "sharp", label: "Sharp Precision", labelZh: "锐利精密", hint: "0–4px corners, technical edges", buttonShape: "rounded", radiusScale: "compact", radiusPx: 2, motionPreset: "snappy" },
  { id: "editorial", label: "Editorial Glass", labelZh: "编辑画册", hint: "Warm stone tint, calm motion", buttonShape: "rounded", radiusScale: "lucent", radiusPx: 8, motionPreset: "calm" },
  { id: "contrast", label: "High Contrast", labelZh: "高对比无障碍", hint: "WCAG AAA crisp 1.5px borders", buttonShape: "rounded", radiusScale: "compact", radiusPx: 8, motionPreset: "calm" }
];
var SURFACE_OPTIONS = [
  { id: "glass", label: "Frosted Glass", labelZh: "毛玻璃材质" },
  { id: "solid", label: "Solid Surface", labelZh: "纯色实体" },
  { id: "contrast", label: "High Contrast", labelZh: "高对比 AAA" }
];
var BASE_TONE_OPTIONS = [
  { id: "tinted", label: "Hue Tinted", labelZh: "跟随色相微染" },
  { id: "neutral", label: "Pure Neutral", labelZh: "纯中性灰" },
  { id: "slate", label: "Cool Slate", labelZh: "冷岩灰" },
  { id: "zinc", label: "Crisp Zinc", labelZh: "锌灰" },
  { id: "stone", label: "Warm Stone", labelZh: "暖石灰" },
  { id: "silver", label: "Apple Silver", labelZh: "苹果银" }
];
var CHART_SCHEME_OPTIONS = [
  { id: "semantic", label: "Semantic Status", labelZh: "语义多色" },
  { id: "match", label: "Match Accent", labelZh: "跟随主色阶" },
  { id: "triadic", label: "Triadic Harmony", labelZh: "三元撞色" },
  { id: "ocean", label: "Arctic Ocean", labelZh: "冰川海蓝" },
  { id: "emerald", label: "Bio Telemetry", labelZh: "生态翡翠" },
  { id: "sunset", label: "Solar Sunset", labelZh: "日落暖光" }
];
var ICON_LIBRARY_OPTIONS = [
  { id: "lucide", label: "Lucide", labelZh: "Lucide (0)" },
  { id: "tabler", label: "Tabler", labelZh: "Tabler (1)" },
  { id: "phosphor", label: "Phosphor", labelZh: "Phosphor (2)" },
  { id: "remix", label: "Remix Icon", labelZh: "Remix Icon (3)" }
];
var RADIUS_OPTIONS = [
  { id: "style", label: "Style Default", labelZh: "跟随预设" },
  { id: "none", label: "None (0px)", labelZh: "直角 0px", px: 0 },
  { id: "sm", label: "Small (6px)", labelZh: "小圆角 6px", px: 6 },
  { id: "md", label: "Medium (11px)", labelZh: "标准 11px", px: 11 },
  { id: "lg", label: "Large (16px)", labelZh: "大圆角 16px", px: 16 },
  { id: "pill", label: "Pill (20px)", labelZh: "胶囊 20px", px: 20 }
];
var MENU_SURFACE_OPTIONS = [
  { id: "glass", label: "Frosted Glass", labelZh: "毛玻璃浮层" },
  { id: "solid", label: "Solid Panel", labelZh: "纯色菜单" },
  { id: "inverted", label: "Inverted", labelZh: "反色菜单" },
  { id: "inverted-glass", label: "Inverted Glass", labelZh: "反色毛玻璃" }
];
var MENU_ACCENT_OPTIONS = [
  { id: "subtle", label: "Subtle Tint", labelZh: "柔和柔光" },
  { id: "bold", label: "Bold Fill", labelZh: "高饱和填充" }
];
var GLASS_DENSITY_OPTIONS = [
  { id: "airy", label: "Airy", labelZh: "清透轻雾" },
  { id: "balanced", label: "Balanced", labelZh: "均衡毛玻璃" },
  { id: "frosted", label: "Frosted", labelZh: "厚霜磨砂" },
  { id: "dense", label: "Dense", labelZh: "高遮罩致密" }
];
var LIQUID_VARIANT_OPTIONS = [
  { id: "regular", label: "Regular Glass", labelZh: "Regular 标准液态" },
  { id: "clear", label: "Clear Refraction", labelZh: "Clear 高透折射" }
];
var EFFECTS_PACK_OPTIONS = [
  { id: "full", label: "Full Lucent FX", labelZh: "全特效（追光+流光+极光）" },
  { id: "subtle", label: "Subtle Glow", labelZh: "柔和微光" },
  { id: "spotlight", label: "Spotlight Only", labelZh: "仅鼠标追光" },
  { id: "calm", label: "Calm (Static)", labelZh: "静谧低动效" },
  { id: "none", label: "Zero FX", labelZh: "关闭全部特效" }
];
var DENSITY_OPTIONS = [
  { id: "default", label: "Default (32px)", labelZh: "标准密度 (32px)" },
  { id: "compact", label: "Compact (28px)", labelZh: "紧凑桌面 (28px)" }
];
var NESTED_POLICY_OPTIONS = [
  { id: "auto-downgrade", label: "Auto-Downgrade (Recommended)", labelZh: "自动防双重模糊（推荐）" },
  { id: "allow", label: "Allow Nested Blur", labelZh: "允许嵌套模糊" }
];
var DEFAULT_STUDIO_CHOICES = {
  preset: "lucent",
  surface: "glass",
  baseTone: "tinted",
  hue: 250,
  accentPreset: "hue",
  chart: "semantic",
  headingFont: "match",
  bodyFont: "geist",
  iconLibrary: "lucide",
  radius: "style",
  menuSurface: "glass",
  menuAccent: "subtle",
  glassDensity: "balanced",
  blurPx: 36,
  saturate: 1.6,
  liquidVariant: "regular",
  specularRim: true,
  effectsPack: "full",
  density: "default",
  nestedPolicy: "auto-downgrade"
};
var DEFAULT_GLASS_CONFIG = {
  surfaceStyle: "glass",
  liquidVariant: "regular",
  blurPx: 36,
  saturate: 1.6,
  tintDensity: "balanced",
  specularRim: true,
  rimOpacity: 1,
  nestedPolicy: "auto-downgrade"
};
var DEFAULT_EFFECTS_CONFIG = {
  motionPreset: "expressive",
  spotlight: { enabled: true, intensity: 0.22, radius: 220 },
  borderBeam: { enabled: true, durationMs: 4600, opacity: 0.85 },
  aurora: { enabled: true, intensity: "balanced", animated: true },
  tactile: { enabled: true, ripple: true, pressScale: 0.94 }
};
var makePreset = (id, label, labelZh, tagline, taglineZh, patch) => ({
  id,
  label,
  labelZh,
  tagline,
  taglineZh,
  choices: { ...DEFAULT_STUDIO_CHOICES, ...patch }
});
var LUCENT_PRESETS = [
  makePreset("lucent-aurora", "Lucent Aurora", "极光薰衣草", "Signature 36px frosted lavender glass with specular rim and aurora sheen", "标志性 36px 薰衣草毛玻璃，顶部 1px 高光棱线与动态极光", {
    preset: "lucent",
    surface: "glass",
    baseTone: "tinted",
    hue: 250,
    accentPreset: "hue",
    bodyFont: "geist",
    glassDensity: "balanced",
    blurPx: 36,
    saturate: 1.6,
    liquidVariant: "regular",
    specularRim: true,
    effectsPack: "full"
  }),
  makePreset("apple-liquid", "Apple Liquid", "苹果液态玻璃", "Airy macOS 26 clear liquid refraction with 44px blur and sky-blue pills", "对标 macOS 26 的 Clear 高透液态玻璃，44px 模糊与胶囊控件", {
    preset: "liquid",
    surface: "glass",
    baseTone: "silver",
    hue: 212,
    accentPreset: "blue",
    bodyFont: "system",
    radius: "lg",
    glassDensity: "airy",
    blurPx: 44,
    saturate: 1.8,
    liquidVariant: "clear",
    specularRim: true,
    effectsPack: "subtle"
  }),
  makePreset("frost-minimal", "Frost Minimal", "极简冰霜", "Crisp zinc neutral frost, refined 28px blur, bold menus, Geist typography", "克制冷静的中性锌灰磨砂，28px 细腻模糊与 Geist 字体", {
    preset: "frost",
    surface: "glass",
    baseTone: "zinc",
    hue: 220,
    accentPreset: "mono",
    bodyFont: "geist",
    radius: "md",
    menuSurface: "glass",
    menuAccent: "bold",
    glassDensity: "frosted",
    blurPx: 28,
    saturate: 1.3,
    effectsPack: "spotlight"
  }),
  makePreset("obsidian-glass", "Obsidian HUD", "暗曜控制台", "Dense smoked slate glass with vivid nebula-violet beams and spotlight glare", "致密烟熏岩灰毛玻璃，搭配高对比星云紫流光与追光", {
    preset: "obsidian",
    surface: "glass",
    baseTone: "slate",
    hue: 282,
    accentPreset: "fuchsia",
    chart: "triadic",
    bodyFont: "inter",
    radius: "md",
    menuSurface: "inverted-glass",
    menuAccent: "bold",
    glassDensity: "dense",
    blurPx: 40,
    saturate: 1.7,
    effectsPack: "full"
  }),
  makePreset("sakura-mist", "Sakura Mist", "樱雾流光", "Plush rose-tinted mist glass, 16px soft corners, Figtree display face", "樱花粉微染轻雾毛玻璃，柔和大圆角与 Figtree 几何字体", {
    preset: "soft",
    surface: "glass",
    baseTone: "tinted",
    hue: 338,
    accentPreset: "rose",
    chart: "sunset",
    bodyFont: "figtree",
    radius: "lg",
    glassDensity: "airy",
    blurPx: 32,
    saturate: 1.7,
    effectsPack: "full"
  }),
  makePreset("emerald-hud", "Emerald Telemetry", "翡翠仪表台", "Compact 28px desktop shell telemetry density with jade-emerald frosted accents", "28px 紧凑桌面密度，翡翠绿遥测高亮与迅捷弹簧反馈", {
    preset: "sharp",
    surface: "glass",
    baseTone: "slate",
    hue: 158,
    accentPreset: "emerald",
    chart: "emerald",
    bodyFont: "inter",
    iconLibrary: "tabler",
    radius: "sm",
    glassDensity: "frosted",
    blurPx: 24,
    saturate: 1.5,
    density: "compact",
    effectsPack: "spotlight"
  }),
  makePreset("amber-studio", "Amber Editorial", "琥珀画册", "Warm stone glass paired with editorial serif headings and calm atmospheric light", "暖石色调磨砂玻璃，搭配编辑衬线标题与静谧柔光", {
    preset: "editorial",
    surface: "glass",
    baseTone: "stone",
    hue: 34,
    accentPreset: "amber",
    chart: "sunset",
    headingFont: "serif",
    bodyFont: "humanist",
    radius: "md",
    glassDensity: "frosted",
    blurPx: 26,
    saturate: 1.4,
    effectsPack: "calm"
  }),
  makePreset("high-contrast", "High Contrast AAA", "无障碍高对比", "Zero-blur crisp opaque surfaces, 1.5px high-visibility borders, reduced motion", "零模糊纯色表面、1.5px 锐利边界与 WCAG AAA 对比度保障", {
    preset: "contrast",
    surface: "contrast",
    baseTone: "neutral",
    hue: 215,
    accentPreset: "blue",
    bodyFont: "system",
    radius: "sm",
    menuSurface: "solid",
    menuAccent: "bold",
    glassDensity: "dense",
    blurPx: 0,
    saturate: 1,
    specularRim: false,
    effectsPack: "none"
  })
];
function resolveChartRamp(scheme, seedHue) {
  if (scheme === "semantic")
    return;
  const hues = scheme === "match" ? [seedHue, seedHue + 14, seedHue - 18, seedHue + 34, seedHue - 36] : scheme === "triadic" ? [seedHue, seedHue + 120, seedHue + 240, seedHue + 45, seedHue + 185] : scheme === "ocean" ? [206, 188, 228, 168, 248] : scheme === "emerald" ? [158, 178, 134, 198, 96] : [24, 348, 44, 318, 14];
  const makeSide = (mode) => hues.map((h, i) => deriveHueAccent(h, mode, clamp(0.84 - i * 0.05, 0.55, 0.88)).primary);
  return { light: makeSide("light"), dark: makeSide("dark") };
}
function resolveEffectsConfig(pack, presetMotion, surface, fineTune) {
  const isContrast = surface === "contrast";
  if (isContrast || pack === "none") {
    return {
      motionPreset: "calm",
      spotlight: { enabled: false, intensity: 0, radius: 200 },
      borderBeam: { enabled: false, durationMs: 0, opacity: 0 },
      aurora: { enabled: false, intensity: "subtle", animated: false },
      tactile: { enabled: !isContrast, ripple: false, pressScale: 1 }
    };
  }
  if (pack === "calm") {
    return {
      motionPreset: "calm",
      spotlight: { enabled: true, intensity: fineTune?.spotlightIntensity ?? 0.14, radius: 240 },
      borderBeam: { enabled: false, durationMs: 6000, opacity: 0 },
      aurora: { enabled: true, intensity: "subtle", animated: false },
      tactile: { enabled: true, ripple: false, pressScale: LUCENT_MOTION.calm.pressScale }
    };
  }
  if (pack === "spotlight") {
    const motion2 = LUCENT_MOTION[presetMotion];
    return {
      motionPreset: presetMotion,
      spotlight: { enabled: true, intensity: fineTune?.spotlightIntensity ?? 0.22, radius: 220 },
      borderBeam: { enabled: false, durationMs: fineTune?.beamDurationMs ?? 4600, opacity: 0 },
      aurora: { enabled: true, intensity: "subtle", animated: false },
      tactile: { enabled: true, ripple: true, pressScale: motion2.pressScale }
    };
  }
  if (pack === "subtle") {
    const motion2 = LUCENT_MOTION[presetMotion];
    return {
      motionPreset: presetMotion,
      spotlight: { enabled: true, intensity: fineTune?.spotlightIntensity ?? 0.16, radius: 230 },
      borderBeam: { enabled: true, durationMs: fineTune?.beamDurationMs ?? 6200, opacity: 0.55 },
      aurora: { enabled: true, intensity: "subtle", animated: true },
      tactile: { enabled: true, ripple: true, pressScale: motion2.pressScale }
    };
  }
  const motion = LUCENT_MOTION[presetMotion];
  return {
    motionPreset: presetMotion,
    spotlight: { enabled: true, intensity: fineTune?.spotlightIntensity ?? 0.24, radius: 220 },
    borderBeam: { enabled: true, durationMs: fineTune?.beamDurationMs ?? 4600, opacity: 0.88 },
    aurora: { enabled: true, intensity: "balanced", animated: true },
    tactile: { enabled: true, ripple: true, pressScale: motion.pressScale }
  };
}
function resolveFontFamily(id) {
  return LUCENT_FONTS.find((f) => f.id === id)?.family ?? LUCENT_FONTS[0].family;
}
function resolveStudioSpec(choices, fineTune) {
  const styleDef = PRESET_STYLES.find((s) => s.id === choices.preset) ?? PRESET_STYLES[0];
  const accentDef = ACCENT_PRESETS.find((a) => a.id === choices.accentPreset) ?? ACCENT_PRESETS[0];
  const effectiveHue = choices.accentPreset === "hue" ? normalizeHue(choices.hue) : normalizeHue(accentDef.hue ?? choices.hue);
  const effectiveSat = clamp(fineTune?.seedSaturation ?? accentDef.saturation ?? 0.78, 0.25, 0.95);
  const effectiveSurface = choices.preset === "contrast" && choices.surface === "contrast" ? "contrast" : choices.surface;
  const effectiveBlur = effectiveSurface === "glass" ? clamp(Math.round(choices.blurPx), 0, 64) : 0;
  const effectiveSaturate = effectiveSurface === "glass" ? +clamp(choices.saturate, 1, 2.2).toFixed(1) : 1;
  const radiusDef = RADIUS_OPTIONS.find((r) => r.id === choices.radius);
  const radiusPx = fineTune?.radiusPx !== undefined ? clamp(Math.round(fineTune.radiusPx), 0, 24) : radiusDef?.px !== undefined ? radiusDef.px : styleDef.radiusPx;
  const buttonShape = choices.radius === "none" ? "rounded" : choices.radius === "pill" ? "pill" : styleDef.buttonShape;
  const controlHeightPx = fineTune?.controlHeightPx ?? (choices.density === "compact" ? 28 : 32);
  const textControlPx = fineTune?.textControlPx ?? (choices.density === "compact" ? 13 : 14);
  const bodyFontFamily = choices.bodyFont === "system" ? undefined : resolveFontFamily(choices.bodyFont);
  const headingFontFamily = choices.headingFont === "match" ? bodyFontFamily : choices.headingFont === "system" ? undefined : resolveFontFamily(choices.headingFont);
  const rimOpacity = choices.specularRim ? clamp(fineTune?.rimOpacity ?? 1, 0, 1.5) : 0;
  const effects = resolveEffectsConfig(choices.effectsPack, styleDef.motionPreset, effectiveSurface, fineTune);
  const material = {
    surfaceStyle: effectiveSurface,
    liquidVariant: choices.liquidVariant,
    blurPx: effectiveBlur,
    saturate: effectiveSaturate,
    tintDensity: choices.glassDensity,
    specularRim: effectiveSurface !== "contrast" && choices.specularRim,
    rimOpacity,
    nestedPolicy: choices.nestedPolicy
  };
  const extension = {
    version: 1,
    seed: {
      hue: effectiveHue,
      saturation: effectiveSat,
      baseTone: choices.baseTone,
      density: choices.density
    },
    material,
    effects
  };
  const themeOptions = {
    name: fineTune?.name ?? `Lucent ${styleDef.label}`,
    seedHue: effectiveHue,
    seedSaturation: effectiveSat,
    surfaceStyle: effectiveSurface,
    baseTone: choices.baseTone,
    tintDensity: choices.glassDensity,
    specularRim: material.specularRim,
    rimOpacity: material.rimOpacity,
    blurPx: effectiveBlur,
    motionPreset: effects.motionPreset,
    radiusScale: choices.density === "compact" ? "compact" : styleDef.radiusScale,
    radiusPx,
    buttonShape,
    controlHeightPx,
    textControlPx,
    fontSans: bodyFontFamily,
    fontHeading: headingFontFamily,
    iconLibrary: choices.iconLibrary,
    menuSurface: choices.menuSurface,
    menuAccent: choices.menuAccent,
    chartColors: resolveChartRamp(choices.chart, effectiveHue),
    reducedMotion: effects.motionPreset === "calm" && choices.effectsPack === "none"
  };
  return { themeOptions, extension };
}
function composeLucentTheme(choices, fineTune) {
  const { themeOptions, extension } = resolveStudioSpec(choices, fineTune);
  const base = buildNshUiThemeJson(themeOptions);
  return {
    $schema: LUCENT_THEME_SCHEMA_URL,
    name: base.name,
    look: encodeLucentLook(choices),
    cssVars: base.cssVars,
    lucent: extension
  };
}
function toPureNshUiTheme(theme) {
  return {
    name: theme.name,
    cssVars: theme.cssVars
  };
}
var BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
var BASE62_RADIX = 62n;
function enumField(key, bits, values) {
  return {
    key: String(key),
    bits,
    encode: (c) => {
      const idx = values.indexOf(c[key]);
      return BigInt(idx >= 0 ? idx : 0);
    },
    decode: (val, target) => {
      const idx = Number(val);
      if (idx < 0 || idx >= values.length)
        return false;
      target[key] = values[idx];
      return true;
    }
  };
}
var CODEC_FIELDS = [
  enumField("preset", 4n, PRESET_STYLES.map((o) => o.id)),
  enumField("surface", 2n, SURFACE_OPTIONS.map((o) => o.id)),
  enumField("baseTone", 3n, BASE_TONE_OPTIONS.map((o) => o.id)),
  {
    key: "hue",
    bits: 9n,
    encode: (c) => BigInt(Math.round(normalizeHue(c.hue)) % 360),
    decode: (val, target) => {
      const n = Number(val);
      if (n < 0 || n >= 360)
        return false;
      target.hue = n;
      return true;
    }
  },
  enumField("accentPreset", 4n, ACCENT_PRESETS.map((o) => o.id)),
  enumField("chart", 3n, CHART_SCHEME_OPTIONS.map((o) => o.id)),
  enumField("bodyFont", 3n, LUCENT_FONTS.map((o) => o.id)),
  enumField("headingFont", 4n, ["match", ...LUCENT_FONTS.map((o) => o.id)]),
  enumField("iconLibrary", 2n, ICON_LIBRARY_OPTIONS.map((o) => o.id)),
  enumField("radius", 3n, RADIUS_OPTIONS.map((o) => o.id)),
  enumField("menuSurface", 2n, MENU_SURFACE_OPTIONS.map((o) => o.id)),
  enumField("menuAccent", 1n, MENU_ACCENT_OPTIONS.map((o) => o.id)),
  enumField("glassDensity", 2n, GLASS_DENSITY_OPTIONS.map((o) => o.id)),
  {
    key: "blurPx",
    bits: 6n,
    encode: (c) => BigInt(clamp(Math.round(c.blurPx / 2), 0, 32)),
    decode: (val, target) => {
      const step = Number(val);
      if (step < 0 || step > 32)
        return false;
      target.blurPx = step * 2;
      return true;
    }
  },
  {
    key: "saturate",
    bits: 4n,
    encode: (c) => BigInt(clamp(Math.round((c.saturate - 1) * 10), 0, 12)),
    decode: (val, target) => {
      const step = Number(val);
      if (step < 0 || step > 12)
        return false;
      target.saturate = +(1 + step * 0.1).toFixed(1);
      return true;
    }
  },
  enumField("liquidVariant", 1n, LIQUID_VARIANT_OPTIONS.map((o) => o.id)),
  {
    key: "specularRim",
    bits: 1n,
    encode: (c) => c.specularRim ? 0n : 1n,
    decode: (val, target) => {
      target.specularRim = val === 0n;
      return true;
    }
  },
  enumField("effectsPack", 3n, EFFECTS_PACK_OPTIONS.map((o) => o.id)),
  enumField("density", 1n, DENSITY_OPTIONS.map((o) => o.id)),
  enumField("nestedPolicy", 1n, NESTED_POLICY_OPTIONS.map((o) => o.id))
];
function encodeLucentLook(choices) {
  let packed = 0n;
  let shift = 0n;
  for (const field of CODEC_FIELDS) {
    packed |= field.encode(choices) << shift;
    shift += field.bits;
  }
  if (packed === 0n)
    return "l0";
  let out = "";
  let n = packed;
  while (n > 0n) {
    const rem = Number(n % BASE62_RADIX);
    out = BASE62[rem] + out;
    n /= BASE62_RADIX;
  }
  return `l${out}`;
}
function extractLookCode(codeOrUrl) {
  const trimmed = codeOrUrl.trim();
  const match = trimmed.match(/[?&]look=([^&#]+)/);
  return match ? decodeURIComponent(match[1]) : trimmed;
}
function decodeLucentLook(codeOrUrl) {
  const code = extractLookCode(codeOrUrl);
  if (!/^l[0-9A-Za-z]{1,14}$/.test(code))
    return null;
  let packed = 0n;
  for (const ch of code.slice(1)) {
    const idx = BASE62.indexOf(ch);
    if (idx < 0)
      return null;
    packed = packed * BASE62_RADIX + BigInt(idx);
  }
  const out = { ...DEFAULT_STUDIO_CHOICES };
  for (const field of CODEC_FIELDS) {
    const mask = (1n << field.bits) - 1n;
    const val = packed & mask;
    if (!field.decode(val, out))
      return null;
    packed >>= field.bits;
  }
  return packed === 0n ? out : null;
}
function themeFromLucentLook(codeOrUrl, fineTune) {
  const decoded = decodeLucentLook(codeOrUrl);
  return decoded ? composeLucentTheme(decoded, fineTune) : null;
}
function shuffleLucentLook(current, locked = [], random = Math.random) {
  const isLocked = (k) => locked.includes(k);
  const pick = (items) => items[Math.floor(random() * items.length)];
  const next = { ...current };
  if (!isLocked("preset")) {
    const glassPresets = PRESET_STYLES.filter((p) => p.id !== "contrast");
    next.preset = pick(glassPresets).id;
  }
  if (!isLocked("surface")) {
    next.surface = random() < 0.85 ? "glass" : pick(["solid", "contrast"]);
  }
  if (!isLocked("baseTone"))
    next.baseTone = pick(BASE_TONE_OPTIONS).id;
  if (!isLocked("hue"))
    next.hue = Math.floor(random() * 360);
  if (!isLocked("accentPreset")) {
    next.accentPreset = random() < 0.55 ? "hue" : pick(ACCENT_PRESETS.slice(1)).id;
  }
  if (!isLocked("chart"))
    next.chart = pick(CHART_SCHEME_OPTIONS).id;
  if (!isLocked("bodyFont"))
    next.bodyFont = pick(LUCENT_FONTS.slice(0, 5)).id;
  if (!isLocked("headingFont")) {
    next.headingFont = random() < 0.7 ? "match" : pick(LUCENT_FONTS).id;
  }
  if (!isLocked("iconLibrary"))
    next.iconLibrary = pick(ICON_LIBRARY_OPTIONS).id;
  if (!isLocked("radius"))
    next.radius = pick(RADIUS_OPTIONS).id;
  if (!isLocked("menuSurface"))
    next.menuSurface = pick(MENU_SURFACE_OPTIONS).id;
  if (!isLocked("menuAccent"))
    next.menuAccent = pick(MENU_ACCENT_OPTIONS).id;
  if (!isLocked("glassDensity"))
    next.glassDensity = pick(GLASS_DENSITY_OPTIONS).id;
  if (!isLocked("blurPx"))
    next.blurPx = pick([18, 24, 28, 32, 36, 40, 44, 48]);
  if (!isLocked("saturate"))
    next.saturate = pick([1.3, 1.5, 1.6, 1.7, 1.8, 2]);
  if (!isLocked("liquidVariant"))
    next.liquidVariant = random() < 0.7 ? "regular" : "clear";
  if (!isLocked("specularRim"))
    next.specularRim = random() < 0.85;
  if (!isLocked("effectsPack")) {
    next.effectsPack = pick(["full", "subtle", "spotlight", "calm"]);
  }
  if (!isLocked("density"))
    next.density = random() < 0.75 ? "default" : "compact";
  if (!isLocked("nestedPolicy"))
    next.nestedPolicy = "auto-downgrade";
  return next;
}
function gradeContrast(ratio) {
  if (ratio >= 7)
    return "AAA";
  if (ratio >= 4.5)
    return "AA";
  if (ratio >= 3)
    return "AA-Large";
  return "Fail";
}
function resolveColorOver(css, under) {
  const parsed = parseCssColorToRgba(css);
  if (!parsed)
    return under;
  return parsed.alpha >= 0.999 ? parsed.rgb : compositeOver(parsed.rgb, parsed.alpha, under);
}
function evaluateThemeContrast(theme) {
  const auditSide = (mode) => {
    const vars = mode === "dark" ? theme.cssVars.dark : theme.cssVars.light;
    const palette = deriveLucentPalette({
      seedHue: theme.lucent.seed.hue,
      seedSaturation: theme.lucent.seed.saturation,
      mode,
      surfaceStyle: theme.lucent.material.surfaceStyle,
      baseTone: theme.lucent.seed.baseTone,
      tintDensity: theme.lucent.material.tintDensity
    });
    const bg = resolveColorOver(vars.background ?? palette.background, mode === "dark" ? hexToRgb("#0d0f18") : hexToRgb("#ffffff"));
    const worstWallpaper = mode === "dark" ? hexToRgb("#2d3a58") : hexToRgb("#d6dff5");
    const glassOverWallpaper = resolveColorOver(palette.glassTop, worstWallpaper);
    const fg = resolveColorOver(vars.foreground ?? palette.foreground, glassOverWallpaper);
    const muted = resolveColorOver(vars["muted-foreground"] ?? palette.mutedForeground, glassOverWallpaper);
    const primary = resolveColorOver(vars.primary ?? palette.primary, bg);
    const primaryFg = resolveColorOver(vars["primary-foreground"] ?? palette.primaryForeground, primary);
    const destructive = resolveColorOver(vars.destructive ?? palette.bad, bg);
    const destructiveFg = resolveColorOver(vars["destructive-foreground"] ?? palette.badForeground, destructive);
    const pairs = [
      ["glass-fg", "Text on Frosted Glass", contrastRatio(fg, glassOverWallpaper)],
      ["glass-muted", "Muted on Frosted Glass", contrastRatio(muted, glassOverWallpaper)],
      ["primary-btn", "Primary Button Label", contrastRatio(primaryFg, primary)],
      ["destructive-btn", "Destructive Button Label", contrastRatio(destructiveFg, destructive)]
    ];
    return pairs.map(([id, label, raw]) => {
      const ratio = +raw.toFixed(2);
      return { id, label, ratio, level: gradeContrast(ratio) };
    });
  };
  const dark = auditSide("dark");
  const light = auditSide("light");
  const all = [...dark, ...light];
  const minRatio = Math.min(...all.map((i) => i.ratio));
  const passesAA = all.filter((i) => i.id !== "glass-muted").every((i) => i.ratio >= 4.5);
  return { dark, light, minRatio, passesAA };
}
// ../packages/glass/material-resolver.ts
function parseMajorVersion(raw) {
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : 0;
}
function resolveMaterialTier(role, surfaceStyle, env, nested = false) {
  if (surfaceStyle === "contrast")
    return "contrast";
  if (nested)
    return "nested";
  if (surfaceStyle === "solid")
    return "opaque";
  const os = env.os.toLowerCase();
  const ver = parseMajorVersion(env.version);
  if ((os === "macos" || os === "ios") && ver >= 26) {
    return "liquid";
  }
  if (os === "macos") {
    return role === "behind-window" || role === "island" ? "host-blur" : "within-blur";
  }
  if (os === "ios") {
    return "within-blur";
  }
  if (os === "android") {
    if (ver >= 33)
      return "liquid";
    if (ver >= 31)
      return "within-blur";
    return "opaque";
  }
  if (os === "windows") {
    if (role === "popover")
      return "opaque";
    if (role === "behind-window" || role === "island") {
      return ver === 0 || ver >= 22000 ? "host-blur" : "opaque";
    }
    return "within-blur";
  }
  if (os === "linux") {
    return "opaque";
  }
  return "within-blur";
}
function buildGlassSurfaceSpecPure(params) {
  const { palette, role, radius, interactive = false, env, glassConfig } = params;
  const effectiveNested = glassConfig?.nestedPolicy === "allow" ? false : params.nested ?? false;
  const tier = params.materialOverride ?? resolveMaterialTier(role, glassConfig?.surfaceStyle ?? palette.surfaceStyle, env, effectiveNested);
  const isIsland = role === "island";
  const shadow = isIsland ? palette.shadowIsland : palette.shadowPanel;
  const gradTop = isIsland ? palette.islandTop : palette.glassTop;
  const gradBot = isIsland ? palette.islandBot : palette.glassBot;
  const blurPx = Math.max(0, Math.round(glassConfig?.blurPx ?? 36));
  const saturate = +(glassConfig?.saturate ?? 1.6).toFixed(2);
  const liquidVariant = glassConfig?.liquidVariant ?? "regular";
  const baseShape = {
    borderRadius: radius,
    borderCurve: "continuous",
    boxShadow: shadow
  };
  switch (tier) {
    case "contrast":
      return {
        tier,
        style: {
          ...baseShape,
          backgroundColor: palette.solidSurface,
          borderWidth: 1.5,
          borderColor: palette.rimBorderColor
        }
      };
    case "nested":
      return {
        tier,
        style: {
          borderRadius: radius,
          borderCurve: "continuous",
          backgroundColor: palette.card,
          borderWidth: 1,
          borderColor: palette.line
        }
      };
    case "liquid": {
      const effectToken = liquidVariant === "clear" ? interactive ? "clear interactive" : "clear" : interactive ? "regular interactive" : "regular";
      return {
        tier,
        style: {
          ...baseShape,
          backgroundColor: "transparent",
          borderWidth: 0,
          glassEffect: effectToken,
          glassTintColor: palette.glassTint
        }
      };
    }
    case "host-blur": {
      const os = env.os.toLowerCase();
      if (os === "windows") {
        return {
          tier,
          style: {
            ...baseShape,
            backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
            borderWidth: 0
          },
          windowsBackdrop: { material: "blur" }
        };
      }
      return {
        tier,
        style: {
          ...baseShape,
          backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
          borderWidth: 0
        },
        macosBackdrop: {
          material: "hudWindow",
          blending: "behindWindow",
          state: "active"
        }
      };
    }
    case "within-blur":
      return {
        tier,
        style: {
          ...baseShape,
          backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
          backdropFilter: blurPx > 0 ? `blur(${blurPx}px) saturate(${saturate})` : undefined,
          borderWidth: 0
        }
      };
    case "opaque":
    default:
      return {
        tier: "opaque",
        style: {
          ...baseShape,
          backgroundColor: role === "popover" ? palette.popoverSurface : palette.solidSurface,
          borderWidth: 1,
          borderColor: palette.rimBorderColor
        }
      };
  }
}
// ../scripts/catalog.ts
var CATEGORY_META = {
  glass: {
    label: "Glass Engine",
    labelZh: "毛玻璃材质引擎",
    description: "Cross-platform native frosted glass, provider sync, theme scopes, and adaptive backdrops.",
    descriptionZh: "跨平台原生毛玻璃表面、实时主题同步容器、局部隔离域与动态极光壁纸。"
  },
  effects: {
    label: "Visual Effects",
    labelZh: "视觉特效层",
    description: "Zero-JS-timer UI-thread specular spotlights, rotating border beams, aurora canvases, and spring tactiles.",
    descriptionZh: "零 JS 帧计时器的 UI 线程鼠标追光、流光边框、动态极光画布与弹簧触感包装。"
  },
  shell: {
    label: "Desktop Shell",
    labelZh: "桌面壳与遥测",
    description: "HUD islands, dynamic pills, macOS-style docks, floating toolbars, quick tiles, calendars, and telemetry.",
    descriptionZh: "任务栏浮岛、灵动胶囊、桌面 Dock、浮动工具条、快捷磁贴、周历与遥测组件。"
  },
  recipes: {
    label: "Shell Recipes",
    labelZh: "完整桌面配方",
    description: "Production multi-panel desktop scenes composed from Lucent Glass + official nsh-ui primitives.",
    descriptionZh: "融合 Lucent 毛玻璃与官方 nsh-ui 原语组装的完整桌面级场景配方。"
  },
  interop: {
    label: "nsh-ui × Glass",
    labelZh: "nsh-ui 融合范式",
    description: "Drop-in native glass upgrades for Dialog, Card, Popover, Sheet, Tabs, and ThemeScope in nsh-ui.",
    descriptionZh: "一行 Hook 将原生毛玻璃与 360° 主题注入官方 nsh-ui 弹窗、卡片、侧栏与表单。"
  }
};
var COMPONENT_CATALOG = [
  {
    slug: "lucent-provider",
    name: "LucentProvider",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/provider.tsx",
    badge: "Core",
    summary: "Root theme, frosted-glass material, effects, and live nsh-ui setTheme() sync provider.",
    summaryZh: "根级主题、毛玻璃材质、特效默认配置与 nsh-ui setTheme() 实时同步容器。",
    description: "Accepts either granular props (`seedHue`, `surfaceStyle`, `glass`, `effects`), a full exported unified `theme` JSON (`LucentThemeFile`), or a compact Base62 `look` short code (`l...`). Whenever hue, blur, density, or token overrides change, it recomputes WCAG-verified palettes and pushes `cssVars` to NSH via `setTheme()` so all 55 `nsh-ui` components stay synchronized.",
    descriptionZh: '同时支持细粒度属性（`seedHue` / `surfaceStyle` / `glass` / `effects`）、完整导出的统一 `theme.json`（`LucentThemeFile`）以及官网短码 `look="l..."`。任意参数或单 Token 覆写变化时自动计算 WCAG 安全色板并调用 NSH `setTheme()`，让 55 个 `nsh-ui` 组件与毛玻璃表面完全同频。',
    tokens: ["background", "foreground", "primary", "card", "menu-backdrop-blur", "radius", "duration", "scale-active"],
    supportsPlatformSim: true,
    props: [
      { name: "theme", type: "LucentThemeFile", description: "Unified theme.json including cssVars + lucent material & effects.", descriptionZh: "统一导出的 theme.json（含 cssVars + lucent 材质与特效配置）。" },
      { name: "look", type: "string", description: "Base62 short code (`l...`) or shared Studio URL.", descriptionZh: "Theme Studio Base62 短码（`l...`）或分享链接。" },
      { name: "seedHue", type: 'number | "system"', defaultValue: "250", description: "0..360° hue seed or live OS accentColor() tracking.", descriptionZh: '0..360° 壁纸主色相，或设为 "system" 跟随系统强调色。' },
      { name: "mode", type: '"system" | "dark" | "light"', defaultValue: '"dark"', description: "Color mode (`system` follows OS colorScheme).", descriptionZh: "明暗模式（`system` 实时跟随系统深浅色）。" },
      { name: "surfaceStyle", type: '"glass" | "solid" | "contrast"', defaultValue: '"glass"', description: "Global surface material tier.", descriptionZh: "全局表面材质档位（毛玻璃 / 纯色 / 高对比 AAA）。" },
      { name: "glass", type: "Partial<LucentGlassConfig>", description: "Override blurPx, saturate, liquidVariant, tintDensity, specularRim, nestedPolicy.", descriptionZh: "细粒度覆盖模糊半径、饱和度、Liquid 变体、透光浓度与高光棱线。" },
      { name: "tokenOverrides", type: "NshThemeTokenOverrides", description: "Per-token overrides (`theme` / `light` / `dark`) layered above active theme.", descriptionZh: "单 Token 覆写表（按 `theme`/`light`/`dark` 分组，优先级最高）。" },
      { name: "syncHostTheme", type: "boolean", defaultValue: "true", description: "Auto-push cssVars to NSH setTheme() for nsh-ui parity.", descriptionZh: "是否自动同步 cssVars 到 NSH 全局主题（驱动 nsh-ui）。" }
    ],
    code: `import { Text, View } from "nsh";
import { Button, Switch } from "nsh-ui";
import { AuroraBackdrop } from "lucent-nsh/effects";
import { GlassSurface, LucentProvider } from "lucent-nsh/glass";

export function App() {
  return (
    <LucentProvider look="l86MFOaIJU" mode="system" syncHostTheme>
      <AuroraBackdrop style={{ flex: 1, padding: 24, alignItems: "center", justifyContent: "center" }}>
        <GlassSurface radius="panel" padding={22} style={{ gap: 14, width: 380 }}>
          <Text class="text-lg font-semibold text-foreground">Lucent × nsh-ui</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Button>Synced Action</Button>
            <Switch accessibilityLabel="Enable glass" defaultChecked />
          </View>
        </GlassSurface>
      </AuroraBackdrop>
    </LucentProvider>
  );
}`
  },
  {
    slug: "glass-surface",
    name: "GlassSurface",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/glass-surface.tsx",
    badge: "Flagship",
    summary: "Cross-platform native frosted glass container with automatic nested-blur prevention.",
    summaryZh: "跨平台原生毛玻璃核心容器，内置嵌套防双重模糊自动降级机制。",
    description: 'Automatically selects Apple Liquid Glass (`glassEffect: "regular" | "clear"`) on macOS/iOS 26+, `NSVisualEffectView` on macOS 14–25, Win11 `HostBackdropBrush`, CSS `backdropFilter` on Web/GPUI, and crisp high-contrast or opaque fallbacks on Linux/Win10. Tracks `GlassDepthContext` so nested glass surfaces automatically downgrade to a crisp translucent inner card.',
    descriptionZh: "按系统版本自动分派最优原生材质：macOS/iOS 26+ 走 Apple Liquid Glass、macOS 14–25 走 `NSVisualEffectView`、Win11 走 `HostBackdropBrush`、Web 走自定义 `backdropFilter`、Linux/Win10 优雅降级为高质感纯色。内置 `GlassDepthContext` 自动阻止双重模糊。",
    tokens: ["card", "card-border", "radius-xl", "card-shadow"],
    supportsPlatformSim: true,
    props: [
      { name: "surfaceRole", type: '"floating" | "behind-window" | "popover" | "island"', defaultValue: '"floating"', description: "Controls platform backdrop routing (e.g. Win11 HostBackdrop vs popover).", descriptionZh: "决定跨平台材质路由（如 Win11 behind-window 还是独立弹窗）。" },
      { name: "radius", type: '"panel" | "card" | "control" | "pill" | number', defaultValue: '"panel"', description: "Continuous squircle corner radius.", descriptionZh: "连续曲率圆角预设或自定义数值。" },
      { name: "padding", type: "number", description: "Optional uniform inner padding in points.", descriptionZh: "可选统一内边距（pt）。" },
      { name: "interactive", type: "boolean", defaultValue: "false", description: "Enables Apple Liquid Glass interactive swell & specular response.", descriptionZh: "开启 Apple Liquid Glass 交互态膨胀与折射高光。" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "false", description: "Opt out of automatic nested-blur downgrade.", descriptionZh: "强制允许在毛玻璃父级内部继续叠加模糊（默认自动防重）。" },
      { name: "materialOverride", type: "ResolvedMaterialTier", description: "Force a specific tier for testing or showcases.", descriptionZh: "强制指定渲染档位，便于调试与对比演示。" }
    ],
    code: `import { Text } from "nsh";
import { GlassSurface } from "lucent-nsh/glass";

<GlassSurface surfaceRole="floating" radius="panel" padding={20} interactive style={{ gap: 12 }}>
  <Text class="text-base font-semibold text-foreground">Outer Frosted Panel</Text>
  {/* Inner GlassSurface auto-downgrades to crisp translucent card (no double blur!) */}
  <GlassSurface radius="card" padding={14}>
    <Text class="text-sm text-muted-foreground">Auto-downgraded nested layer</Text>
  </GlassSurface>
</GlassSurface>`
  },
  {
    slug: "use-glass-style",
    name: "useGlassStyle",
    category: "interop",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/glass-surface.tsx",
    badge: "nsh-ui",
    summary: "Reactive hook that injects Lucent native glass directly into any nsh-ui component.",
    summaryZh: "一行 Hook 将原生跨平台毛玻璃直接注入任意官方 nsh-ui 组件。",
    description: "Computes a memoized `ResolvedGlassSpec` (`style`, `tier`, `windowsBackdrop`, `macosBackdrop`) synchronized to `LucentProvider` and `GlassDepthContext`. Pass `glass().style` straight into `nsh-ui`'s `<DialogContent>`, `<Card>`, `<Popover>`, or `<SheetContent>` without wrapper bloat.",
    descriptionZh: "返回响应式 `ResolvedGlassSpec`（含 `style`、`tier` 及平台原生 `backdrop` 对象），可直接传入官方 `nsh-ui` 的 `<DialogContent>`、`<Card>`、`<Popover>`、`<SheetContent>`，零额外嵌套层级。",
    tokens: ["dialog", "popover", "card", "menu-backdrop-blur"],
    supportsPlatformSim: true,
    props: [
      { name: "role", type: "GlassRole", defaultValue: '"floating"', description: "Target glass surface role.", descriptionZh: "表面角色，影响平台材质策略。" },
      { name: "radius", type: "GlassRadiusPreset", defaultValue: '"panel"', description: "Corner radius preset or numeric px.", descriptionZh: "圆角预设或像素值。" },
      { name: "interactive", type: "boolean", defaultValue: "false", description: "Interactive Liquid Glass swell mode.", descriptionZh: "启用交互式 Liquid Glass 响应。" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "false", description: "Opt in to nested blur inside another GlassSurface.", descriptionZh: "强制允许嵌套模糊（默认自动防双模糊）。" },
      { name: "materialOverride", type: "ResolvedMaterialTier", description: "Optional explicit tier override.", descriptionZh: "可选材质档位覆盖。" }
    ],
    code: `import { Button, Card, CardContent, CardHeader, CardTitle } from "nsh-ui";
import { useGlassStyle } from "lucent-nsh/glass";

export function GlassCardDemo() {
  const glass = useGlassStyle({ role: "floating", radius: "card" });
  return (
    <Card style={glass().style}>
      <CardHeader>
        <CardTitle>Native Glass × nsh-ui Card</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Synced Primary Action</Button>
      </CardContent>
    </Card>
  );
}`
  },
  {
    slug: "lucent-theme-scope",
    name: "LucentThemeScope",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/scope.tsx",
    summary: "Isolated subtree theme & glass material override, paired with useLucentScopeTokens().",
    summaryZh: "局部子树主题与毛玻璃覆盖域，配合 useLucentScopeTokens() 同步 nsh-ui ThemeScope。",
    description: "Allows any card, inspector panel, or preview frame to override `look`, `theme`, `seedHue`, `mode`, `surfaceStyle`, or `glass` without mutating the root app theme. Pair with `useLucentScopeTokens()` to forward identical `{ light, dark }` tokens to `nsh-ui`'s `<ThemeScope>`.",
    descriptionZh: "在不影响主应用主题的前提下，为局部面板或预览框独立覆盖 `look` / `theme` / `seedHue` / `mode` / `glass` 材质。搭配 `useLucentScopeTokens()` 可一键把相同色板传给 `nsh-ui` 的 `<ThemeScope>`。",
    tokens: ["primary", "card", "border", "radius"],
    props: [
      { name: "look", type: "string", description: "Scoped Base62 Theme Studio look code.", descriptionZh: "局部生效的 Base62 主题短码。" },
      { name: "theme", type: "LucentThemeFile", description: "Scoped unified theme object.", descriptionZh: "局部生效的完整主题 JSON。" },
      { name: "seedHue", type: "number", description: "Override hue (0..360°) for this subtree.", descriptionZh: "仅对当前子树生效的色相（0..360°）。" },
      { name: "mode", type: '"dark" | "light"', description: "Override color mode for this subtree.", descriptionZh: "局部锁定深色或浅色模式。" },
      { name: "surfaceStyle", type: "LucentSurfaceStyle", description: "Override glass / solid / contrast locally.", descriptionZh: "局部切换毛玻璃 / 纯色 / 高对比。" },
      { name: "glass", type: "Partial<LucentGlassConfig>", description: "Scoped blurPx / saturate / liquidVariant patch.", descriptionZh: "局部覆盖模糊半径、饱和度或 Liquid 变体。" }
    ],
    code: `import { Button, ThemeScope } from "nsh-ui";
import { GlassSurface, LucentThemeScope, useLucentScopeTokens } from "lucent-nsh/glass";

function ScopedPanel() {
  const tokens = useLucentScopeTokens({ lockMode: true });
  return (
    <ThemeScope tokens={tokens()}>
      <GlassSurface radius="card" padding={18}>
        <Button>Amber Scoped Action</Button>
      </GlassSurface>
    </ThemeScope>
  );
}

<LucentThemeScope seedHue={34} glass={{ blurPx: 44, liquidVariant: "clear" }}>
  <ScopedPanel />
</LucentThemeScope>`
  },
  {
    slug: "context-tint-card",
    name: "ContextTintCard",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/glass-surface.tsx",
    summary: "Nested sub-card with optional contextual hue wash (e.g. album art or status highlight).",
    summaryZh: "毛玻璃面板内部的嵌套子卡片，支持按内容局部色相微染。",
    description: "Designed to sit cleanly inside a `<GlassSurface>` with zero double-blur penalty. Pass an optional `hue` prop (e.g. `36°` warm amber from album cover art) to render a diagonal ambient tint wash.",
    descriptionZh: "专为置于 `<GlassSurface>` 内部打造，零双重模糊开销。传入 `hue`（如专辑封面主色 36°）即可生成通透的斜向环境染色背景。",
    tokens: ["card", "border", "radius-lg"],
    props: [
      { name: "hue", type: "number", description: "Optional local hue (0..360°) for diagonal contextual tint.", descriptionZh: "可选局部染色的色相角度（0..360°）。" },
      { name: "padding", type: "number", defaultValue: "12", description: "Inner padding in points.", descriptionZh: "内边距（pt）。" },
      { name: "radius", type: "number", defaultValue: "radii.card", description: "Continuous corner radius.", descriptionZh: "圆角半径。" }
    ],
    code: `import { Text } from "nsh";
import { ContextTintCard, GlassSurface } from "lucent-nsh/glass";

<GlassSurface radius="panel" padding={16}>
  <ContextTintCard hue={36} padding={14}>
    <Text class="font-medium text-foreground">Now Playing · Warm Amber Wash</Text>
  </ContextTintCard>
</GlassSurface>`
  },
  {
    slug: "lucent-window",
    name: "LucentWindow",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/lucent-window.tsx",
    summary: "Frameless desktop window wrapper preconfigured for native behind-window translucency and click-through.",
    summaryZh: "预置透明标题栏、Win11 Acrylic 与点击穿透（box-none）的无边框桌面窗口包装器。",
    description: "Wraps `nsh/desktop`'s `<Window>` with transparent first-frame backgrounds, click-through `" + "`box-none`" + "` overlays, and automatic `inlineFallback` on Web/mobile/headless targets where secondary OS windows are unavailable.",
    descriptionZh: "封装 `nsh/desktop` 的 `<Window>`，预设首帧透明画布、Win11 Acrylic 材质与 `" + "`overlay`" + "` 点击穿透，并在 Web/移动端自动回退为内联渲染（`inlineFallback`）。",
    tokens: ["background", "radius-xl"],
    props: [
      { name: "id", type: "string", defaultValue: '"lucent-window"', description: "Stable desktop window identifier.", descriptionZh: "桌面窗口稳定 ID。" },
      { name: "kind", type: '"overlay" | "popup" | "panel" | "normal"', defaultValue: '"normal"', description: "Desktop window role (`overlay` is click-through across desktops).", descriptionZh: "窗口角色（`overlay` 支持透明点击穿透，`popup` 失焦自动关闭）。" },
      { name: "pointerEvents", type: "WindowPointerEvents", description: "Hit-testing policy (defaults to `box-none` for `overlay`).", descriptionZh: "点击穿透策略（`overlay` 默认 `box-none`）。" },
      { name: "backdrop", type: "Backdrop", description: "First-frame OS backdrop material (defaults to `popover` on Windows).", descriptionZh: "首帧 OS 窗口级模糊材质。" },
      { name: "inlineFallback", type: "boolean", defaultValue: "true", description: "Render children inline when secondary OS windows are unavailable.", descriptionZh: "非桌面或无头环境下自动回退为内联渲染。" }
    ],
    code: `import { Text } from "nsh";
import { GlassSurface, LucentWindow } from "lucent-nsh/glass";

<LucentWindow id="command-hud" kind="popup" inlineFallback>
  <GlassSurface surfaceRole="behind-window" radius="panel" padding={20}>
    <Text class="text-sm font-medium text-foreground">Transparent Native Window</Text>
  </GlassSurface>
</LucentWindow>`
  },
  {
    slug: "backdrop-wallpaper",
    name: "BackdropWallpaper",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/wallpaper.tsx",
    summary: "Hue-reactive multi-orb diffuse mesh backdrop synchronized with LucentProvider.",
    summaryZh: "与 LucentProvider 360° 色相实时联动的弥散多光球壁纸容器。",
    description: "Uses `deriveBackdropMesh()` to synthesize harmonious dark-mode deep aurora orbs or light-mode pastel atmospheric washes directly from `seedHue`. Automatically collapses to solid high-contrast background in `contrast` mode.",
    descriptionZh: "基于 `deriveBackdropMesh()` 从 `seedHue` 动态生成暗色深邃极光或亮色柔和云雾背景，在高对比模式下自动收束为纯色无干扰底色。",
    tokens: ["background", "primary"],
    props: [
      { name: "mode", type: '"dark" | "light"', description: "Optional color mode override (defaults to LucentProvider).", descriptionZh: "可选明暗覆盖（默认跟随 LucentProvider）。" },
      { name: "seedHue", type: "number", description: "Optional hue override (defaults to LucentProvider).", descriptionZh: "可选色相覆盖（默认跟随 LucentProvider）。" },
      { name: "intensity", type: '"subtle" | "balanced" | "vivid"', defaultValue: '"balanced"', description: "Orb saturation and alpha strength.", descriptionZh: "弥散光球饱和度与通透强度。" }
    ],
    code: `import { Text } from "nsh";
import { BackdropWallpaper, GlassSurface } from "lucent-nsh/glass";

<BackdropWallpaper intensity="vivid" style={{ flex: 1, padding: 24 }}>
  <GlassSurface radius="panel" padding={20}>
    <Text class="text-sm text-foreground">Frosted Glass Over Dynamic Mesh</Text>
  </GlassSurface>
</BackdropWallpaper>`
  },
  {
    slug: "spotlight-card",
    name: "SpotlightCard",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/spotlight-card.tsx",
    badge: "FX",
    summary: "Pointer-tracking specular radial light wash layered over a nested-safe GlassSurface.",
    summaryZh: "跟随桌面光标的径向高光追光毛玻璃卡片，触屏与低动效下零开销自动降级。",
    description: "Tracks desktop pointer coordinates to project a hue-matched radial specular sheen across a `<GlassSurface>`. Respects `LucentProvider`'s `effectsConfig().spotlight`, disables itself on touch devices, and automatically turns off under `reduceMotion()` or `contrast` mode.",
    descriptionZh: "在桌面端实时追踪光标位置，在 `<GlassSurface>` 表面渲染与主色相匹配的径向高光反射。自动读取 `effectsConfig().spotlight` 主题配置，在触控设备、`reduceMotion()` 或高对比模式下零开销关闭。",
    tokens: ["primary", "card", "radius-lg"],
    props: [
      { name: "spotlightHue", type: "number", description: "Custom glare hue (defaults to active seedHue).", descriptionZh: "自定义追光色相（默认跟随主色相）。" },
      { name: "spotlightRadius", type: "number", defaultValue: "220", description: "Radial glare diameter in points.", descriptionZh: "追光光斑半径（pt）。" },
      { name: "spotlightOpacity", type: "number", defaultValue: "0.24", description: "Peak sheen opacity (0..1; 0.24 dark / 0.20 light).", descriptionZh: "高光峰值透明度（暗色 0.24 / 亮色 0.20）。" },
      { name: "disableSpotlight", type: "boolean", defaultValue: "false", description: "Disable glare while keeping glass surface.", descriptionZh: "仅关闭追光并保留毛玻璃表面。" }
    ],
    code: `import { Text } from "nsh";
import { SpotlightCard } from "lucent-nsh/effects";

<SpotlightCard radius="card" padding={20} spotlightRadius={240}>
  <Text class="text-base font-semibold text-foreground">Interactive Specular Glare</Text>
  <Text class="text-sm text-muted-foreground">
    Move your pointer across this frosted card.
  </Text>
</SpotlightCard>`
  },
  {
    slug: "border-beam",
    name: "BorderBeam",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/border-beam.tsx",
    badge: "FX",
    summary: "UI-thread animated rotating specular border beam with zero JS frame timers.",
    summaryZh: "纯 UI 线程旋转高光流光边框容器，零 JS 定时器，30Hz 节能锁帧。",
    description: "Drives a sweeping linear+radial specular light along a continuous squircle perimeter using NSH's native `spin` animation capped at `telemetryFrameRate`. Automatically collapses to a crisp static border under `reduceMotion()`, `calm`, or `contrast` mode.",
    descriptionZh: "利用 NSH 原生 UI 线程 `spin` 动画驱动环绕连续圆角的流光光束，自动遵循 `effectsConfig().borderBeam` 与 `telemetryFrameRate` 锁帧节能，在减少动效或高对比模式下收束为清晰静态边框。",
    tokens: ["primary", "border", "radius-lg"],
    props: [
      { name: "radius", type: "GlassRadiusPreset", defaultValue: '"card"', description: "Outer squircle corner radius.", descriptionZh: "外框圆角预设或数值。" },
      { name: "borderWidth", type: "number", defaultValue: "1.5", description: "Beam perimeter thickness in points.", descriptionZh: "流光边框粗细（pt）。" },
      { name: "durationMs", type: "number", defaultValue: "4600", description: "Full orbit period in milliseconds.", descriptionZh: "旋转一周周期（毫秒）。" },
      { name: "beamHue", type: "number", description: "Custom beam hue (0..360°).", descriptionZh: "自定义流光色相。" },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "Freeze animation to a static rim.", descriptionZh: "关闭旋转动画并显示静态边框。" }
    ],
    code: `import { Text, View } from "nsh";
import { BorderBeam } from "lucent-nsh/effects";

<BorderBeam radius="card" durationMs={4200} borderWidth={1.5}>
  <View style={{ padding: 20, gap: 6 }}>
    <Text class="text-sm font-semibold text-foreground">AI Command Ready</Text>
    <Text class="text-xs text-muted-foreground">Zero-JS-timer UI-thread border beam</Text>
  </View>
</BorderBeam>`
  },
  {
    slug: "aurora-backdrop",
    name: "AuroraBackdrop",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/aurora-backdrop.tsx",
    badge: "FX",
    summary: "Hue-synchronized ambient aurora canvas with 15Hz UI-thread breathing sheen.",
    summaryZh: "与 360° 色相联动的动态极光背景画布，内置 15Hz 超低功耗呼吸光晕。",
    description: "Combines a dynamically derived multi-orb diffuse mesh with a slow, low-frequency breathing radial sheen (`animationFrameRate: 15`). Respects `effectsConfig().aurora` and automatically disables animation under reduced motion.",
    descriptionZh: "结合动态多光球弥散网格与 15Hz 超低频 UI 线程呼吸光晕，实时跟随当前主题色相与 `effectsConfig().aurora` 强度设置，低动效或高对比下自动静止。",
    tokens: ["background", "primary"],
    props: [
      { name: "mode", type: '"dark" | "light"', description: "Override color mode.", descriptionZh: "可选覆盖深浅模式。" },
      { name: "seedHue", type: "number", description: "Override aurora hue seed.", descriptionZh: "覆盖极光主色相。" },
      { name: "intensity", type: '"subtle" | "balanced" | "vivid"', defaultValue: '"balanced"', description: "Visual vibrancy tier.", descriptionZh: "极光色彩鲜艳度档位。" },
      { name: "animated", type: "boolean", defaultValue: "true", description: "Enable 15Hz breathing sheen.", descriptionZh: "开启 15Hz 呼吸光晕动画。" }
    ],
    code: `import { Text } from "nsh";
import { AuroraBackdrop } from "lucent-nsh/effects";
import { GlassSurface } from "lucent-nsh/glass";

<AuroraBackdrop intensity="balanced" animated style={{ flex: 1, padding: 24 }}>
  <GlassSurface radius="panel" padding={24}>
    <Text class="text-sm text-foreground">Hero Canvas Over Live Aurora</Text>
  </GlassSurface>
</AuroraBackdrop>`
  },
  {
    slug: "tactile",
    name: "Tactile",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/tactile.tsx",
    summary: "Native spring press-scale (`0.94`), hover lift, and pointer bloom interactive wrapper.",
    summaryZh: "UI 线程按压缩放（`0.94`）、悬浮微抬与按压光晕的弹簧触感包装器。",
    description: "Provides Lucent's signature tactile feedback across desktop and mobile without JS round-trips: spring compression on press, Android native ripple + desktop radial bloom, automatic touch `hitSlop`, and keyboard `focusVisibleStyle`.",
    descriptionZh: "全端一致的弹簧触感反馈：UI 线程瞬时按压缩放、Android 原生涟漪 + 桌面端径向光晕、移动端自动扩充 `hitSlop` 以及键盘 `focusVisible` 外环。",
    tokens: ["scale-active", "duration", "ring"],
    props: [
      { name: "pressScale", type: "number", defaultValue: "0.94", description: "Scale factor while pressed.", descriptionZh: "按压态缩放系数。" },
      { name: "ripple", type: "boolean", defaultValue: "true", description: "Enable radial bloom / Android ripple.", descriptionZh: "开启按压光晕与原生涟漪。" },
      { name: "hoverLift", type: "number", defaultValue: "0", description: "Desktop hover vertical translate in pt (e.g. -2).", descriptionZh: "桌面端悬浮纵轴位移（如 -2pt）。" },
      { name: "hoverBackground", type: "string", description: "Optional hover background override.", descriptionZh: "可选悬浮态背景色。" },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "Disable pointer interaction.", descriptionZh: "禁用交互反馈。" }
    ],
    code: `import { Text } from "nsh";
import { Tactile } from "lucent-nsh/effects";
import { GlassSurface } from "lucent-nsh/glass";

<Tactile pressScale={0.94} hoverLift={-2} onPress={() => console.log("pressed")}>
  <GlassSurface radius="pill" padding={12}>
    <Text class="text-sm font-medium text-foreground">Tactile Glass Pill</Text>
  </GlassSurface>
</Tactile>`
  },
  {
    slug: "island-bar",
    name: "IslandBar & GlassIsland",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/island-bar.tsx",
    badge: "Shell",
    summary: "Floating multi-island taskbar container (`box-none` click-through) and 44pt pill islands.",
    summaryZh: "支持空隙点击穿透（`box-none`）的悬浮多浮岛任务栏与 44pt 胶囊玻璃岛。",
    description: '`IslandBar` lays out child `<GlassIsland>` pills horizontally with click-through empty gaps (`pointerEvents: "box-none"`). Each `<GlassIsland>` uses `surfaceRole="island"` (44pt tall, pill radius, hover lift `-2pt`, optional `circular` 44×44 mode and `active` specular rim).',
    descriptionZh: '`IslandBar` 横向排布多个 `<GlassIsland>` 浮岛且空隙支持点击穿透；每个 `<GlassIsland>` 采用 `surfaceRole="island"`（固定 44pt 高度、`-2pt` 悬浮微抬，支持 `circular` 圆形岛与 `active` 高光边框）。',
    tokens: ["card", "border", "radius-xl"],
    supportsPlatformSim: true,
    props: [
      { name: "gap", type: "number", defaultValue: "8", description: "`IslandBar` horizontal gap between islands in points.", descriptionZh: "`IslandBar` 浮岛之间的水平间距（pt）。" },
      { name: "active", type: "boolean", defaultValue: "false", description: "`GlassIsland` highlights specular rim when its panel is active.", descriptionZh: "`GlassIsland` 激活态高光边框。" },
      { name: "circular", type: "boolean", defaultValue: "false", description: "`GlassIsland` 44×44 circular pill mode (e.g. quota ring).", descriptionZh: "`GlassIsland` 44×44 圆形紧凑模式。" },
      { name: "onPress", type: "() => void", description: "`GlassIsland` click handler (adds tactile press & hover lift).", descriptionZh: "`GlassIsland` 点击回调（自动启用触感与微抬）。" }
    ],
    code: `import { Text } from "nsh";
import { GlassIsland, IslandBar } from "lucent-nsh/shell";

<IslandBar gap={8}>
  <GlassIsland active onPress={() => {}}>
    <Text class="text-xs font-medium text-foreground">Workspace 1</Text>
  </GlassIsland>
  <GlassIsland>
    <Text class="text-xs font-semibold text-foreground">14:28</Text>
  </GlassIsland>
  <GlassIsland circular onPress={() => {}}>
    <Text class="text-xs font-semibold text-foreground">AI</Text>
  </GlassIsland>
</IslandBar>`
  },
  {
    slug: "dynamic-pill",
    name: "DynamicPill",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/dynamic-pill.tsx",
    summary: "Expandable live-activity capsule that morphs smoothly into a floating glass panel via `sharedBounds`.",
    summaryZh: "基于原生 `sharedBounds` 的灵动实时活动胶囊，点击平滑变形展开为悬浮毛玻璃面板。",
    description: "Pass `collapsed` pill content and `panel` expanded content with controlled `expanded` + `onExpandedChange`. Also exports `<DynamicPillTrigger>` and `<DynamicPillPanel>` for split placement inside `<IslandBar>`.",
    descriptionZh: "通过 `collapsed` 与 `panel` 分别声明紧凑胶囊与展开面板内容，配合 `expanded` + `onExpandedChange` 实现原生 UI 线程容器变形；亦提供 `<DynamicPillTrigger>` 与 `<DynamicPillPanel>` 拆分组合。",
    tokens: ["primary", "card", "radius-xl"],
    props: [
      { name: "expanded", type: "boolean", description: "Controlled expanded/collapsed state.", descriptionZh: "受控展开/收起状态。" },
      { name: "onExpandedChange", type: "(expanded: boolean) => void", description: "Invoked when user toggles the pill.", descriptionZh: "展开状态切换回调。" },
      { name: "collapsed", type: "JSX.Element", description: "Compact pill content rendered when collapsed.", descriptionZh: "收起态显示的紧凑胶囊内容。" },
      { name: "panel", type: "JSX.Element", description: "Full glass panel content rendered when expanded.", descriptionZh: "展开态显示的完整面板内容。" },
      { name: "panelWidth", type: "number", defaultValue: "446", description: "Expanded panel width in points.", descriptionZh: "展开态面板宽度（pt）。" },
      { name: "morphKey", type: "string", defaultValue: '"lucent-dynamic-pill"', description: "Shared bounds key for native container morph.", descriptionZh: "原生 `sharedBounds` 容器变形键。" }
    ],
    code: `import { signal, Text, View } from "nsh";
import { DynamicPill } from "lucent-nsh/shell";

const open = signal(false);

<DynamicPill
  expanded={open()}
  onExpandedChange={(next) => open.set(next)}
  panelWidth={360}
  collapsed={<Text class="text-xs font-medium text-foreground">● Building release · 84%</Text>}
  panel={
    <View style={{ padding: 16, gap: 6 }}>
      <Text class="text-sm font-semibold text-foreground">Release Build Active</Text>
      <Text class="text-xs text-muted-foreground">32 targets compiled in 4.2s</Text>
    </View>
  }
/>`
  },
  {
    slug: "dock-bar",
    name: "DockBar",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/dock-bar.tsx",
    summary: "Floating frosted application dock with cosine-falloff magnification, spring hop, and running indicators.",
    summaryZh: "带余弦衰减悬浮放大、启动弹跳动画与运行指示点的毛玻璃桌面应用 Dock 栏。",
    description: "Renders a floating glass pill dock accepting `apps` (`DockAppItem[]` with built-in Fluent app icons, `LucentIconName`, image URI, or custom JSX), optional leading Start button (`onStartPress`), and smooth cursor-distance magnification.",
    descriptionZh: "接收 `apps`（支持内置 Fluent 应用图标、`LucentIconName`、自定义图片或 JSX）、可选左侧 Start 启动按钮（`onStartPress`），并在桌面端根据指针距离平滑计算余弦放大与上抬。",
    tokens: ["primary", "card", "radius-xl"],
    props: [
      { name: "apps", type: "readonly DockAppItem[]", description: "Dock items (`{ id, name, icon, running?, active? }`).", descriptionZh: "应用列表（每项含 `id`/`name`/`icon`/`running`/`active`）。" },
      { name: "onAppPress", type: "(app: DockAppItem) => void", description: "Called when a dock app icon is clicked.", descriptionZh: "点击应用图标回调。" },
      { name: "onStartPress", type: "() => void", description: "Optional leading Start/Launcher button handler.", descriptionZh: "可选左侧启动菜单按钮回调。" },
      { name: "startActive", type: "boolean", defaultValue: "false", description: "Highlights the leading Start button.", descriptionZh: "左侧启动按钮激活状态。" }
    ],
    code: `import { DockBar } from "lucent-nsh/shell";

<DockBar
  onStartPress={() => {}}
  onAppPress={(app) => console.log("Launch", app.name)}
  apps={[
    { id: "explorer", name: "Files", icon: "explorer", running: true },
    { id: "notepad", name: "Notes", icon: "notepad", running: true, active: true },
    { id: "terminal", name: "Terminal", icon: "terminal", running: true },
    { id: "paint", name: "Studio", icon: "paint" },
  ]}
/>`
  },
  {
    slug: "floating-toolbar",
    name: "FloatingToolbar",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/floating-toolbar.tsx",
    badge: "New",
    summary: "macOS 26 / Linear-style floating pill glass contextual toolbar for canvas & editor actions.",
    summaryZh: "macOS 26 / Linear 风格悬浮胶囊毛玻璃上下文工具栏，适用于画布与编辑器。",
    description: 'Pairs `GlassSurface` (`radius="pill"`, `allowNestedBlur` defaulting to `true`) with `<FloatingToolbarItem>` buttons (requiring `icon`, optional `label` / `shortcut` / `active`) and `<FloatingToolbarSeparator>`.',
    descriptionZh: "基于 `GlassSurface` 胶囊浮岛构建（默认 `allowNestedBlur: true` 便于浮于画布上方），搭配 `<FloatingToolbarItem>`（必填 `icon`，可选 `label`/`shortcut`/`active`）与极细分隔线。",
    tokens: ["primary", "accent", "border"],
    props: [
      { name: "orientation", type: '"horizontal" | "vertical"', defaultValue: '"horizontal"', description: "`FloatingToolbar` layout axis.", descriptionZh: "水平或垂直排布方向。" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "true", description: "Keep live backdrop blur when floating over another GlassSurface.", descriptionZh: "浮于其他毛玻璃之上时是否保留实时模糊。" },
      { name: "icon", type: "IconSource", description: "`FloatingToolbarItem` required icon (Lucent name, image, or JSX).", descriptionZh: "`FloatingToolbarItem` 必填图标。" },
      { name: "label", type: "string", description: "`FloatingToolbarItem` optional visible label beside the icon.", descriptionZh: "`FloatingToolbarItem` 可选文字标签。" },
      { name: "shortcut", type: "string", description: "`FloatingToolbarItem` optional inline keycap hint (e.g. `⌘K`).", descriptionZh: "`FloatingToolbarItem` 可选快捷键提示。" }
    ],
    code: `import {
  FloatingToolbar,
  FloatingToolbarItem,
  FloatingToolbarSeparator,
} from "lucent-nsh/shell";

<FloatingToolbar>
  <FloatingToolbarItem icon="sparkles" label="Enhance" active onPress={() => {}} />
  <FloatingToolbarItem icon="layers" label="Glass" onPress={() => {}} />
  <FloatingToolbarSeparator />
  <FloatingToolbarItem icon="command" label="Export" shortcut="⌘E" onPress={() => {}} />
</FloatingToolbar>`
  },
  {
    slug: "glass-sidebar",
    name: "GlassSidebar",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/glass-sidebar.tsx",
    badge: "New",
    summary: "Collapsible frosted desktop navigation rail/sidebar with grouped sections, badges, and header/footer slots.",
    summaryZh: "可折叠为图标轨的桌面级毛玻璃侧边导航栏，支持分组、徽标与头尾插槽。",
    description: 'Built on `GlassSurface` (`surfaceRole="behind-window"`), accepting either grouped `sections` or a flat `items` list (each item requires `id`, `label`, and `icon`). Toggle `collapsed` to smoothly shrink to a 62pt icon rail.',
    descriptionZh: '基于 `surfaceRole="behind-window"` 构建，支持分组 `sections` 或扁平 `items`（每项必填 `id`/`label`/`icon`），可通过 `collapsed` 一键折叠为 62pt 紧凑图标轨。',
    tokens: ["sidebar", "sidebar-accent", "sidebar-border"],
    supportsPlatformSim: true,
    props: [
      { name: "sections", type: "readonly GlassSidebarSection[]", description: "Grouped navigation sections (`{ title?, items }`).", descriptionZh: "分组导航配置（每项含 `id`/`label`/`icon`/`badge`）。" },
      { name: "items", type: "readonly GlassSidebarNavItem[]", description: "Convenience flat item list when sections aren't needed.", descriptionZh: "单组扁平导航项列表（`sections` 的简写）。" },
      { name: "activeId", type: "string", description: "Active navigation item ID.", descriptionZh: "当前激活菜单项 ID。" },
      { name: "onSelect", type: "(id: string) => void", description: "Invoked when a sidebar item is clicked.", descriptionZh: "点击菜单项时的选中回调。" },
      { name: "width", type: "number", defaultValue: "228", description: "Expanded sidebar width in points.", descriptionZh: "展开态宽度（pt）。" },
      { name: "collapsed", type: "boolean", defaultValue: "false", description: "Collapse into a compact 62pt icon-only rail.", descriptionZh: "折叠为 62pt 纯图标导航轨。" }
    ],
    code: `import { GlassSidebar } from "lucent-nsh/shell";

<GlassSidebar
  activeId="glass"
  onSelect={(id) => console.log("Navigate", id)}
  sections={[
    {
      title: "Engine",
      items: [
        { id: "glass", icon: "layers", label: "Glass Surface", badge: "6" },
        { id: "effects", icon: "sparkles", label: "Effects FX", badge: "New" },
      ],
    },
  ]}
/>`
  },
  {
    slug: "quick-tile",
    name: "QuickTile",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/quick-tile.tsx",
    summary: "Control Center tactile toggle tile (`lg` horizontal card or `sm` compact square) with active accent fill.",
    summaryZh: "控制中心风格的触感开关磁贴（支持 `lg` 横向宽卡与 `sm` 紧凑方块两种尺寸）。",
    description: "Wraps `nsh/base` `Toggle` with Lucent tactile feedback, WCAG-verified active foreground contrast, circular icon badge, optional subtitle (`lg`), and optional right chevron.",
    descriptionZh: "基于 `nsh/base` `Toggle` 封装，支持 `" + "`lg`" + "`（2×2 宽卡带副标题与箭头）与 `" + "`sm`" + "`（2×4 紧凑方块）两种形态，激活态自动保证 WCAG AA 文字对比度。",
    tokens: ["primary", "primary-foreground", "secondary"],
    props: [
      { name: "size", type: '"lg" | "sm"', defaultValue: '"lg"', description: "`lg` horizontal card or `sm` compact vertical tile.", descriptionZh: "`lg` 横向控制卡或 `sm` 紧凑竖排磁贴。" },
      { name: "icon", type: "IconSource", description: "Required icon (`LucentIconName`, image, or JSX).", descriptionZh: "必填图标源。" },
      { name: "title", type: "string", description: "Primary tile label.", descriptionZh: "磁贴主标题。" },
      { name: "subtitle", type: "string", description: "Secondary live status text (shown in `lg` size).", descriptionZh: "实时副标题状态（`lg` 尺寸显示）。" },
      { name: "active", type: "boolean", defaultValue: "false", description: "Controlled toggled on/off state.", descriptionZh: "受控激活状态。" },
      { name: "showChevron", type: "boolean", defaultValue: "false", description: "Show trailing disclosure chevron in `lg` size.", descriptionZh: "在 `lg` 尺寸右侧显示展开箭头。" },
      { name: "onChange", type: "(active: boolean) => void", description: "Toggle change callback.", descriptionZh: "开关状态变化回调。" }
    ],
    code: `import { signal } from "nsh";
import { QuickTile } from "lucent-nsh/shell";

const wifi = signal(true);

<QuickTile
  size="lg"
  icon="wifi"
  title="Wi-Fi"
  subtitle={wifi() ? "Studio 6E" : "Off"}
  active={wifi()}
  showChevron
  onChange={(next) => wifi.set(next)}
/>`
  },
  {
    slug: "pill-slider",
    name: "PillSlider",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/pill-slider.tsx",
    summary: "38pt thick macOS Control Center capsule slider with icon, fractional step precision, and keyboard a11y.",
    summaryZh: "38pt 粗胶囊控制中心滑块，内置图标、小数步长量化与完整键盘无障碍。",
    description: "Wraps `nsh/base` `Slider` in a thick tactile frosted capsule track with leading `IconSource`, live percentage readout, and clean decimal quantization for fractional steps (e.g. `step={0.1}`).",
    descriptionZh: "基于 `nsh/base` `Slider` 封装的 38pt 粗胶囊滑块，支持 `IconSource` 前置图标、百分比读数与小数步长防浮点误差量化。",
    tokens: ["slider-track", "slider-range", "radius-xl"],
    props: [
      { name: "value", type: "number", description: "Current slider value within `[min, max]`.", descriptionZh: "当前数值（范围 `[min, max]`）。" },
      { name: "min", type: "number", defaultValue: "0", description: "Minimum value.", descriptionZh: "最小值。" },
      { name: "max", type: "number", defaultValue: "100", description: "Maximum value.", descriptionZh: "最大值。" },
      { name: "step", type: "number", defaultValue: "1", description: "Step increment (supports decimals like `0.1`).", descriptionZh: "步长（支持小数如 `0.1`）。" },
      { name: "icon", type: "IconSource", description: "Required leading icon inside the filled capsule.", descriptionZh: "必填前置图标。" },
      { name: "accessibilityLabel", type: "string", description: "Required screen-reader label.", descriptionZh: "必填无障碍名称。" },
      { name: "onChange", type: "(value: number) => void", description: "Value change callback.", descriptionZh: "数值变化回调。" },
      { name: "showPercentage", type: "boolean", defaultValue: "true", description: "Display live percentage readout at right edge.", descriptionZh: "是否在右侧显示百分比读数。" }
    ],
    code: `import { signal } from "nsh";
import { PillSlider } from "lucent-nsh/shell";

const brightness = signal(76);

<PillSlider
  icon="sun"
  accessibilityLabel="Display brightness"
  value={brightness()}
  min={0}
  max={100}
  onChange={(v) => brightness.set(v)}
/>`
  },
  {
    slug: "telemetry",
    name: "TelemetryRing, Sparkline & ActivityHeatmap",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/telemetry.tsx",
    summary: "2D Canvas concentric progress rings (`0..1`), live sparkline waveforms, and 7-day activity heatmaps.",
    summaryZh: "基于原生 2D Canvas 的单/双同心圆环（`0..1`）、实时波形微图与 7 日活跃度热力条。",
    description: "Zero-dependency native `<Canvas>` telemetry widgets designed for taskbar islands and dashboards: `TelemetryRing` supports single or concentric dual arcs (`value` and `innerValue` in `0..1`), `Sparkline` renders live series (`values`), and `ActivityHeatmap` paints 0..4 intensity cells (`levels`).",
    descriptionZh: "零第三方图表依赖的原生 2D Canvas 遥测三件套：`TelemetryRing` 支持单环/双环（`value` 与 `innerValue` 取值 `0..1`），`Sparkline` 绘制波形序列（`values`），`ActivityHeatmap` 绘制 0..4 级热力方格（`levels`）。",
    tokens: ["chart-1", "chart-2", "chart-3", "primary"],
    props: [
      { name: "value", type: "number", description: "`TelemetryRing` outer ring fraction (`0..1`).", descriptionZh: "`TelemetryRing` 外环进度比例（`0..1`）。" },
      { name: "innerValue", type: "number", description: "`TelemetryRing` optional concentric inner ring fraction (`0..1`).", descriptionZh: "`TelemetryRing` 可选内环比例（`0..1`，如 AI 周/日双配额）。" },
      { name: "size", type: "number", defaultValue: "22", description: "`TelemetryRing` diameter in points.", descriptionZh: "`TelemetryRing` 直径（pt）。" },
      { name: "tone", type: '"accent" | "good" | "warn" | "bad"', defaultValue: '"accent"', description: "`TelemetryRing` semantic stroke color.", descriptionZh: "`TelemetryRing` 语义色档位。" },
      { name: "values", type: "readonly number[]", description: "`Sparkline` normalized waveform points (`0..100`).", descriptionZh: "`Sparkline` 波形数组（`0..100`）。" },
      { name: "levels", type: "readonly number[]", description: "`ActivityHeatmap` intensity levels (`0..4`) per day cell.", descriptionZh: "`ActivityHeatmap` 每日活跃等级数组（`0..4`）。" }
    ],
    code: `import { View } from "nsh";
import { ActivityHeatmap, Sparkline, TelemetryRing } from "lucent-nsh/shell";

<View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
  <TelemetryRing value={0.68} innerValue={0.42} size={44} tone="accent" />
  <Sparkline values={[28, 42, 39, 64, 58, 76, 68]} width={110} height={32} />
  <ActivityHeatmap levels={[1, 3, 2, 4, 3, 0, 2]} />
</View>`
  },
  {
    slug: "media-card",
    name: "MediaCard",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/media-card.tsx",
    summary: "Album-hue contextual-tinted now-playing glass card with interactive scrubber & transport controls.",
    summaryZh: "按专辑封面 `artworkHue` 自动进行局部环境微染的毛玻璃音乐播放卡片。",
    description: "Combines `ContextTintCard` with WCAG-verified artwork-accent scrubber (`nsh/base` `Slider`) and prev/play-pause/next transport buttons.",
    descriptionZh: "结合 `ContextTintCard`、专辑主色进度条与播放控制按钮，让专辑氛围色彩渗透卡片的同时保持标题和进度时间戳清晰可读。",
    tokens: ["card", "primary", "foreground"],
    props: [
      { name: "track", type: "MediaTrack", description: "`{ title, artist, durationSec, artworkHue, artworkGradient }`.", descriptionZh: "曲目对象（含标题、歌手、总时长秒、封面主色相与渐变）。" },
      { name: "elapsedSec", type: "number", description: "Current playback position in seconds.", descriptionZh: "当前已播放秒数。" },
      { name: "playing", type: "boolean", description: "Whether playback is active.", descriptionZh: "当前播放/暂停状态。" },
      { name: "onTogglePlay", type: "() => void", description: "Required play/pause button callback.", descriptionZh: "必填播放/暂停切换回调。" },
      { name: "onSeek", type: "(seconds: number) => void", description: "Optional scrub seek handler.", descriptionZh: "可选拖动进度条回调。" },
      { name: "onPrev / onNext", type: "() => void", description: "Optional previous/next track handlers.", descriptionZh: "可选上一首/下一首回调。" }
    ],
    code: `import { signal } from "nsh";
import { MediaCard } from "lucent-nsh/shell";

const playing = signal(true);
const elapsed = signal(132);

<MediaCard
  playing={playing()}
  elapsedSec={elapsed()}
  onTogglePlay={() => playing.set(!playing())}
  onSeek={(sec) => elapsed.set(sec)}
  track={{
    title: "Northern Lights",
    artist: "The Quiet Hours",
    durationSec: 224,
    artworkHue: 36,
    artworkGradient: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
  }}
/>`
  },
  {
    slug: "keycap-bar",
    name: "KeycapBar",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/keycap-bar.tsx",
    summary: "Compact keyboard shortcut hint footer (`[Enter] Paste · [Ctrl+P] Keep · [Esc] Close`).",
    summaryZh: "轻量桌面快捷键提示底栏（如 `[Enter] Paste · [Ctrl+P] Keep · [Esc] Close`）。",
    description: "Zero-dependency footer bar for launchers, clipboard managers, and command palettes showing styled keycaps paired with action labels and an optional trailing status readout.",
    descriptionZh: "面向启动器、剪贴板和命令面板的零依赖快捷键底栏，展示键帽提示与右侧可选状态文本。",
    tokens: ["kbd", "border", "muted-foreground"],
    props: [
      { name: "hints", type: "readonly KeycapHint[]", description: "Array of `{ keys: string; label: string }` shortcut hints.", descriptionZh: "快捷键列表（每项含 `keys` 与 `label`）。" },
      { name: "trailing", type: "string", description: "Optional right-aligned status label (e.g. item count).", descriptionZh: "可选右侧状态文本（如条目计数）。" }
    ],
    code: `import { KeycapBar } from "lucent-nsh/shell";

<KeycapBar
  hints={[
    { keys: "Enter", label: "Paste" },
    { keys: "Ctrl + P", label: "Pin" },
    { keys: "Esc", label: "Close" },
  ]}
  trailing="14 clips"
/>`
  },
  {
    slug: "week-calendar",
    name: "WeekCalendar & AgendaRow",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/week-strip.tsx",
    summary: "Compact desktop 7-day calendar strip with event dots, week navigation, and dismissible agenda rows.",
    summaryZh: "紧凑桌面 7 日周历条（含日程圆点与切周箭头）以及可关闭的日程条 `AgendaRow`。",
    description: "Built for desktop HUDs and HomeHub dashboards: `WeekCalendar` renders a 7-column selectable day strip with tabular numerals and optional localized `dayLabels`, paired with `AgendaRow` items featuring a 3pt vertical accent bar.",
    descriptionZh: "专为桌面中控台设计的轻量周历与日程条：`WeekCalendar` 支持选中高亮、事件提示点与多语言星期名；`AgendaRow` 提供 3pt 主题竖条、等宽时间与快捷关闭。",
    tokens: ["primary", "accent", "muted-foreground"],
    props: [
      { name: "monthLabel", type: "string", description: "`WeekCalendar` heading (e.g. `April 2026`).", descriptionZh: "`WeekCalendar` 月份标题。" },
      { name: "days", type: "readonly WeekDayCell[]", description: "7 day cells (`{ day, label, eventDots? }`).", descriptionZh: "7 天数据数组（含日期、标签与事件点数）。" },
      { name: "selectedDay", type: "number", description: "Currently selected day number.", descriptionZh: "当前选中的日期数字。" },
      { name: "onSelectDay", type: "(day: number) => void", description: "Day selection callback.", descriptionZh: "点击日期的回调。" },
      { name: "onPrevWeek / onNextWeek", type: "() => void", description: "Optional week navigation arrows.", descriptionZh: "可选上/下一周切换回调。" }
    ],
    code: `import { signal, View } from "nsh";
import { AgendaRow, WeekCalendar } from "lucent-nsh/shell";

const day = signal(15);

<View style={{ gap: 10 }}>
  <WeekCalendar
    monthLabel="May 2026"
    selectedDay={day()}
    onSelectDay={(d) => day.set(d)}
    days={[
      { day: 12, label: "12" },
      { day: 13, label: "13", eventDots: 1 },
      { day: 14, label: "14", eventDots: 2 },
      { day: 15, label: "15", eventDots: 3 },
      { day: 16, label: "16" },
      { day: 17, label: "17", eventDots: 1 },
      { day: 18, label: "18" },
    ]}
  />
  <AgendaRow time="14:00" title="Design Review" location="Studio B" />
</View>`
  },
  {
    slug: "quick-settings-panel",
    name: "QuickSettingsPanel",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/quick-settings.tsx",
    badge: "Recipe",
    summary: "Complete Control Center recipe combining 2×2 QuickTile, Brightness/Volume PillSliders, and 2×4 toggles.",
    summaryZh: "融合 2×2 大磁贴、亮度/音量粗胶囊滑块、2×4 小开关与电量底栏的完整控制中心配方。",
    description: "Demonstrates how Lucent's desktop shell widgets (`QuickTile`, `PillSlider`) and official `nsh-ui` `Button` compose cleanly inside a single frosted `<GlassSurface>`, including live Dark Mode and Calm Motion toggles.",
    descriptionZh: "展示 `QuickTile`、`PillSlider` 与官方 `nsh-ui` 按钮在单个 `<GlassSurface>` 中的真实协同，内置实时的明暗切换与低动效开关。",
    tokens: ["card", "primary", "slider-range", "switch-checked"],
    supportsPlatformSim: true,
    props: [
      { name: "onNotify", type: "(message: string) => void", description: "Optional toast/status notification callback.", descriptionZh: "可选状态提示回调（触发通知反馈）。" }
    ],
    code: `import { QuickSettingsPanel } from "lucent-nsh/recipes";

<QuickSettingsPanel onNotify={(msg) => console.log(msg)} />`
  },
  {
    slug: "launcher-palette",
    name: "LauncherPalette",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/launcher-palette.tsx",
    badge: "Recipe",
    summary: "Raycast / Start-menu style frosted launcher with fuzzy app filtering and safe inline math evaluator.",
    summaryZh: "Raycast / 开始菜单风格毛玻璃启动器，支持应用过滤与无 `eval` 安全四则表达式计算。",
    description: "Built on `GlassSurface` + `nsh-ui` (`InputGroup`, `Input`, `Avatar`, `Button`) + safe `evaluateSimpleArithmetic()` math bar. Pass an `apps` array (`LauncherApp[]`) and handle `onLaunchApp`.",
    descriptionZh: "结合 `GlassSurface` 与 `nsh-ui`（`InputGroup`/`Input`/`Avatar`/`Button`）以及安全算术引擎，输入如 `(128 * 3) / 4` 即时显示结果。",
    tokens: ["dialog", "input-background", "kbd", "primary"],
    supportsPlatformSim: true,
    props: [
      { name: "apps", type: "readonly LauncherApp[]", description: "Required searchable app items (`{ id, name, icon, pinned? }`).", descriptionZh: "必填可检索的应用列表（每项含 `id`/`name`/`icon`/`pinned`）。" },
      { name: "userName", type: "string", defaultValue: '"Ada Lovelace"', description: "Footer account display name.", descriptionZh: "底部账户名称。" },
      { name: "onLaunchApp", type: "(app: LauncherApp) => void", description: "Called when an app item is launched.", descriptionZh: "启动应用回调。" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional notification callback.", descriptionZh: "可选消息通知回调。" }
    ],
    code: `import { LauncherPalette } from "lucent-nsh/recipes";

<LauncherPalette
  userName="Ada Lovelace"
  apps={[
    { id: "notepad", name: "Notes", icon: "notepad", pinned: true },
    { id: "terminal", name: "Terminal", icon: "terminal", pinned: true },
    { id: "explorer", name: "Files", icon: "explorer", pinned: true },
  ]}
  onLaunchApp={(app) => console.log("Launched", app.name)}
/>`
  },
  {
    slug: "home-hub",
    name: "HomeHub",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/home-hub.tsx",
    badge: "Recipe",
    summary: "Multi-widget desktop dashboard combining clock, WeekCalendar, Agenda, MediaCard, Stash, and Todos.",
    summaryZh: "集成问候时钟、周历、日程、专辑染色音乐卡、速记与待办清单的毛玻璃桌面中控台配方。",
    description: "Full desktop HUD composition pairing Lucent `GlassSurface`, `WeekCalendar`, `AgendaRow`, and `MediaCard` with `nsh-ui` `Checkbox`, `InputGroup`, `Button`, and `Badge`.",
    descriptionZh: "完整桌面级 HUD 示范，展示多卡片层级自动防双重模糊与 `nsh-ui` 复选框、输入框、按钮的深度融合。",
    tokens: ["card", "primary", "chart-1", "muted-foreground"],
    props: [
      { name: "greeting", type: "string", defaultValue: '"Good afternoon, Ada"', description: "Header greeting text.", descriptionZh: "顶部问候标题。" },
      { name: "dateLabel", type: "string", description: "Optional formatted date string.", descriptionZh: "可选日期副标题。" },
      { name: "clockLabel", type: "string", description: "Optional formatted clock string.", descriptionZh: "可选时钟读数。" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional status toast callback.", descriptionZh: "可选操作提示回调。" }
    ],
    code: `import { HomeHub } from "lucent-nsh/recipes";

<HomeHub greeting="Good evening, Designer" onNotify={(msg) => console.log(msg)} />`
  },
  {
    slug: "clipboard-split",
    name: "ClipboardSplit",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/clipboard-split.tsx",
    badge: "Recipe",
    summary: "Master-detail clipboard history (`Win+V`) split panel with category tabs, pin toggle, and KeycapBar.",
    summaryZh: "`Win+V` 风格毛玻璃剪贴板主从分栏配方，含分类筛选、搜索、置顶、色块预览与快捷键底栏。",
    description: "Composes `GlassSurface` + `KeycapBar` with official `nsh-ui` `Tabs`, `InputGroup`, `Badge`, and `Button` into a searchable desktop clipboard history workflow.",
    descriptionZh: "融合 `GlassSurface`、`KeycapBar` 与官方 `nsh-ui` `Tabs`、`InputGroup`、`Badge`、`Button`，支持全文检索、文本/图片/文件分类切换与一键粘贴。",
    tokens: ["card", "input-background", "kbd", "primary"],
    props: [
      { name: "onPaste", type: "(item: ClipItem) => void", description: "Called when user pastes the selected clip.", descriptionZh: "点击粘贴当前剪贴条目的回调。" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional status notification callback.", descriptionZh: "可选状态提示回调。" }
    ],
    code: `import { ClipboardSplit } from "lucent-nsh/recipes";

<ClipboardSplit
  onPaste={(clip) => console.log("Pasted", clip.title)}
  onNotify={(msg) => console.log(msg)}
/>`
  }
];
function findComponent(slug) {
  return COMPONENT_CATALOG.find((c) => c.slug === slug);
}
export {
  toPureNshUiTheme,
  toNshUiThemeDimensions,
  toNshUiScopeTokens,
  toNshUiColorTokens,
  toNshBaseThemeTokens,
  themeFromLucentLook,
  solveOnAccent,
  shuffleLucentLook,
  rgbToHex,
  rgbToCss,
  resolveStudioSpec,
  resolveMaterialTier,
  resolveFontFamily,
  resolveEffectsConfig,
  relativeLuminance,
  parseCssColorToRgba,
  normalizeHue,
  mixRgb,
  mergeNshThemeVars,
  hslToRgb,
  hexToRgb,
  findComponent,
  extractLookCode,
  extractHueFromCssColor,
  evaluateThemeContrast,
  encodeLucentLook,
  deriveLucentPalette,
  deriveHueAccent,
  deriveContextTintGradient,
  deriveBackdropMesh,
  decodeLucentLook,
  contrastRatio,
  compositeOver,
  composeLucentTheme,
  clamp,
  buildNshUiThemeJson,
  buildNshThemeJson,
  buildGlassSurfaceSpecPure,
  SURFACE_OPTIONS,
  RGB_WHITE,
  RGB_BLACK,
  RADIUS_OPTIONS,
  PRESET_STYLES,
  NESTED_POLICY_OPTIONS,
  MENU_SURFACE_OPTIONS,
  MENU_ACCENT_OPTIONS,
  LUCENT_TYPOGRAPHY,
  LUCENT_THEME_SCHEMA_URL,
  LUCENT_SPACING,
  LUCENT_RADII,
  LUCENT_PRESETS,
  LUCENT_MOTION,
  LUCENT_FONTS,
  LIQUID_VARIANT_OPTIONS,
  ICON_LIBRARY_OPTIONS,
  ICON_LIBRARY_INDEX,
  GLASS_DENSITY_OPTIONS,
  EFFECTS_PACK_OPTIONS,
  DENSITY_OPTIONS,
  DEFAULT_STUDIO_CHOICES,
  DEFAULT_GLASS_CONFIG,
  DEFAULT_EFFECTS_CONFIG,
  COMPONENT_CATALOG,
  CHART_SCHEME_OPTIONS,
  CATEGORY_META,
  BASE_TONE_OPTIONS,
  ACCENT_PRESETS
};
