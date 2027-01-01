// packages/theme/contrast.ts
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
    if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(clean)) return null;
    return { rgb: hexToRgb(trimmed), alpha: 1 };
  }
  const match = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (!match) return null;
  const r = clamp(Number(match[1]) / 255, 0, 1);
  const g = clamp(Number(match[2]) / 255, 0, 1);
  const b = clamp(Number(match[3]) / 255, 0, 1);
  let alpha = 1;
  if (match[4] !== void 0) {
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
  if (alpha >= 0.999) return `rgb(${R}, ${G}, ${B})`;
  const a = Number(clamp(alpha, 0, 1).toFixed(4));
  return `rgba(${R}, ${G}, ${B}, ${a})`;
}
function hslToRgb(h, s, l) {
  const hue = normalizeHue(h) / 360;
  const sat = clamp(s, 0, 1);
  const lig = clamp(l, 0, 1);
  if (sat === 0) return { r: lig, g: lig, b: lig };
  const q = lig < 0.5 ? lig * (1 + sat) : lig + sat - lig * sat;
  const p = 2 * lig - q;
  const hue2rgb = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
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
  if (!parsed) return null;
  const { r, g, b } = parsed.rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d < 1e-4) return null;
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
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

// packages/theme/derive.ts
var DARK_BASE_REF = hexToRgb("#131318");
var DARK_ON_ACCENT = hexToRgb("#101014");
var DARK_WALLPAPER_WORST = hexToRgb("#2d3a58");
var LIGHT_WALLPAPER_WORST = hexToRgb("#d6dff5");
function solveDarkAccent(hue, sat, surfaceRef = DARK_BASE_REF) {
  let out = hslToRgb(hue, clamp(sat, 0.55, 0.85), 0.64);
  for (let i = 0; i < 16 && (contrastRatio(out, DARK_BASE_REF) < 5 || contrastRatio(out, surfaceRef) < 4.58); i++) {
    out = mixRgb(out, RGB_WHITE, 0.08);
  }
  return out;
}
function solveLightAccent(hue, sat, lightSurfaceRef) {
  let out = hslToRgb(hue, clamp(sat, 0.6, 0.85), 0.52);
  for (let i = 0; i < 20 && (contrastRatio(out, RGB_WHITE) < 4.58 || contrastRatio(out, lightSurfaceRef) < 4.58); i++) {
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
    const isContrast2 = surfaceStyle === "contrast";
    const isSolid2 = surfaceStyle === "solid";
    const darkSurfaceRef = isContrast2 || isSolid2 ? solid2 : compositeOver(base2, alpha.darkTop, DARK_WALLPAPER_WORST);
    const accent2 = solveDarkAccent(h, sat, darkSurfaceRef);
    const accentBright2 = mixRgb(accent2, RGB_WHITE, 0.14);
    const onAccent2 = solveOnAccent(accent2);
    const goodRgb2 = hexToRgb("#4ade80");
    const warnRgb2 = hexToRgb("#fbbf24");
    const badRgb2 = hexToRgb("#f87171");
    const badHoverRgb2 = mixRgb(badRgb2, RGB_WHITE, 0.12);
    const infoRgb2 = hexToRgb("#60a5fa");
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
  const isContrast = surfaceStyle === "contrast";
  const isSolid = surfaceStyle === "solid";
  const lightGlassRef = isContrast || isSolid ? deep : compositeOver(base, alpha.lightTop, LIGHT_WALLPAPER_WORST);
  const accent = solveLightAccent(h, sat, lightGlassRef);
  const accentBright = mixRgb(accent, RGB_BLACK, 0.08);
  const onAccent = solveOnAccent(accent);
  const goodRgb = hexToRgb("#15803d");
  const warnRgb = hexToRgb("#b45309");
  const badRgb = hexToRgb("#b91c1c");
  const badHoverRgb = mixRgb(badRgb, RGB_BLACK, 0.12);
  const infoRgb = hexToRgb("#1d4ed8");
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

// packages/theme/nsh-ui-bridge.ts
var ICON_LIBRARY_INDEX = {
  lucide: "0",
  tabler: "1",
  phosphor: "2",
  remix: "3"
};
var VALID_TOKEN_NAME_RE = /^[a-z][a-z0-9-]*$/i;
var VALID_COLOR_VALUE_RE = /^(?:transparent|#[0-9a-f]{3}|#[0-9a-f]{4}|#[0-9a-f]{6}|#[0-9a-f]{8}|rgba?\(\s*[\d.]+\s*[,\s]\s*[\d.]+\s*[,\s]\s*[\d.]+(?:\s*[,/]\s*[\d.]+%?)?\s*\)|hsla?\([^()]+\)|oklch\([^()]+\)|var\(--[a-z][a-z0-9-]*\))$/i;
var NUMERIC_DIMENSION_TOKEN_RE = /^(?:radius(?:-[a-z]+)?|button-radius|card-radius|dialog-radius|popover-radius|tabs-list-radius|toast-radius|tooltip-radius|control-height(?:-[a-z-]+)?|text-control|menu-backdrop-blur|duration|scale-active|card-shadow|dialog-shadow|popover-shadow|toast-shadow|icon-library)$/i;
var VALID_NUMERIC_OR_LEN_RE = /^-?\d+(?:\.\d+)?(?:px|rem|em|%|ms)?$/;
function validateNshThemeTokenOverride(section, name, value) {
  const cleanName = name.trim();
  const cleanVal = value.trim();
  if (!VALID_TOKEN_NAME_RE.test(cleanName)) {
    return { ok: false, reason: `Invalid token name "${name}".` };
  }
  if (!cleanVal) {
    return { ok: false, reason: `Empty value for token "${cleanName}".` };
  }
  if (section === "light" || section === "dark") {
    if (!VALID_COLOR_VALUE_RE.test(cleanVal)) {
      return {
        ok: false,
        reason: `Invalid CSS color "${cleanVal}" for ${section}.${cleanName}.`
      };
    }
    return { ok: true };
  }
  if (NUMERIC_DIMENSION_TOKEN_RE.test(cleanName) && !VALID_NUMERIC_OR_LEN_RE.test(cleanVal)) {
    return {
      ok: false,
      reason: `Expected numeric/px value for theme.${cleanName}, got "${cleanVal}".`
    };
  }
  return { ok: true };
}
function diffNshThemeVars(target, base) {
  const diffSection = (t, b) => {
    const out = {};
    let has = false;
    for (const [k, v] of Object.entries(t)) {
      if (b[k] !== v) {
        out[k] = v;
        has = true;
      }
    }
    return has ? out : void 0;
  };
  return {
    theme: diffSection(target.cssVars.theme, base.cssVars.theme),
    light: diffSection(target.cssVars.light, base.cssVars.light),
    dark: diffSection(target.cssVars.dark, base.cssVars.dark)
  };
}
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
function mergeTokenOverrides(lower, higher) {
  return {
    theme: { ...lower?.theme ?? {}, ...higher?.theme ?? {} },
    light: { ...lower?.light ?? {}, ...higher?.light ?? {} },
    dark: { ...lower?.dark ?? {}, ...higher?.dark ?? {} }
  };
}
function toNshUiColorTokens(palette, extras) {
  const isGlass = palette.surfaceStyle === "glass";
  const isContrast = palette.surfaceStyle === "contrast";
  const cardSurface = isGlass ? palette.glassTop : palette.solidSurface;
  const surfaceBorder = isContrast ? palette.rimBorderColor : palette.line;
  const hasCustomMenu = extras?.menuSurface !== void 0 || extras?.menuAccent !== void 0;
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
    // 1. Base semantic palette (nsh-ui + Tailwind 4)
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
    // 2. Overlay & translucent menu surfaces (nsh-ui component tokens)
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
    // 3. Controls harmonized with Lucent glass aesthetics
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
    // 4. Charts & sidebar tokens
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
  const controlR = options.radiusPx !== void 0 ? Math.max(0, Math.round(options.radiusPx)) : baseRadii.control;
  const badgeR = options.radiusPx !== void 0 ? Math.max(0, Math.round(controlR * 0.75)) : baseRadii.badge;
  const cardR = options.radiusPx !== void 0 ? Math.max(0, Math.round(controlR * 1.28)) : baseRadii.card;
  const panelR = options.radiusPx !== void 0 ? Math.max(0, Math.round(controlR * 2.15)) : baseRadii.panel;
  const xsR = options.radiusPx !== void 0 ? Math.max(0, Math.round(controlR * 0.45)) : Math.max(badgeR - 3, 4);
  const buttonRadius = controlR === 0 ? "0px" : (options.buttonShape ?? "pill") === "pill" ? `${baseRadii.pill}px` : `${controlR}px`;
  const menuTranslucent = !isContrast && (options.menuSurface === "glass" || options.menuSurface === "inverted-glass" || options.menuSurface === void 0 && isGlass);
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
  if (options.controlHeightPx !== void 0) {
    const md = Math.max(24, Math.round(options.controlHeightPx));
    const delta = md - 32;
    out["control-height"] = `${md}px`;
    out["control-height-xs"] = `${Math.max(20, 24 + delta)}px`;
    out["control-height-sm"] = `${Math.max(24, 28 + delta)}px`;
    out["control-height-md"] = `${md}px`;
    out["control-height-lg"] = `${Math.max(28, 36 + delta)}px`;
    out["control-height-touch-xs"] = `${Math.max(28, 32 + delta)}px`;
    out["control-height-touch-sm"] = `${Math.max(32, 36 + delta)}px`;
    out["control-height-touch-md"] = `${Math.max(36, 40 + delta)}px`;
    out["control-height-touch-lg"] = `${Math.max(40, 48 + delta)}px`;
  }
  if (options.textControlPx !== void 0) {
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
function themeJsonToScopeTokens(theme, mode) {
  const out = { ...theme.cssVars.theme };
  if (mode) {
    const colors = mode === "dark" ? theme.cssVars.dark : theme.cssVars.light;
    for (const [key, value] of Object.entries(colors)) {
      out[key] = value;
    }
    return out;
  }
  const keys = /* @__PURE__ */ new Set([
    ...Object.keys(theme.cssVars.light),
    ...Object.keys(theme.cssVars.dark)
  ]);
  for (const key of keys) {
    const light = theme.cssVars.light[key] ?? theme.cssVars.dark[key];
    const dark = theme.cssVars.dark[key] ?? theme.cssVars.light[key];
    out[key] = { light, dark };
  }
  return out;
}
function toNshUiScopeTokens(options = {}) {
  return themeJsonToScopeTokens(buildNshUiThemeJson(options), options.mode);
}

// packages/theme/tokens.ts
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

// packages/theme/studio.ts
var LUCENT_THEME_SCHEMA_URL = "https://naza3.github.io/lucent-nsh/r/schema.json";
var LUCENT_FONTS = [
  {
    id: "system",
    label: "System UI",
    labelZh: "\u7CFB\u7EDF\u9ED8\u8BA4",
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
    labelZh: "\u4EBA\u6587\u65E0\u886C\u7EBF",
    family: '"Avenir Next", Avenir, "Segoe UI", "PingFang SC", "Noto Sans SC", sans-serif'
  },
  {
    id: "serif",
    label: "Editorial Serif",
    labelZh: "\u7F16\u8F91\u886C\u7EBF",
    family: 'Charter, "Iowan Old Style", Georgia, "Songti SC", serif'
  },
  {
    id: "mono",
    label: "JetBrains / SF Mono",
    labelZh: "\u7B49\u5BBD\u4EE3\u7801\u4F53",
    family: '"Geist Mono Variable", ui-monospace, "SF Mono", Menlo, Consolas, monospace'
  }
];
var ACCENT_PRESETS = [
  { id: "hue", label: "360\xB0 Hue Wheel", labelZh: "\u8DDF\u968F 360\xB0 \u8272\u8F6E", swatch: "conic-gradient(from 0deg, #f43f5e, #f59e0b, #10b981, #3b82f6, #8b5cf6, #f43f5e)" },
  { id: "lavender", label: "Lucent Lavender", labelZh: "\u6781\u5149\u85B0\u8863\u8349", hue: 250, saturation: 0.78, swatch: "#8b7cf6" },
  { id: "blue", label: "Apple Sky", labelZh: "\u6DB2\u6001\u5929\u84DD", hue: 212, saturation: 0.86, swatch: "#3898ff" },
  { id: "cyan", label: "Arctic Cyan", labelZh: "\u6781\u5730\u9752", hue: 192, saturation: 0.8, swatch: "#22d3ee" },
  { id: "emerald", label: "HUD Emerald", labelZh: "\u7FE1\u7FE0\u7EFF", hue: 158, saturation: 0.76, swatch: "#34d399" },
  { id: "amber", label: "Studio Amber", labelZh: "\u7425\u73C0\u91D1", hue: 34, saturation: 0.84, swatch: "#f59e0b" },
  { id: "rose", label: "Sakura Rose", labelZh: "\u6A31\u82B1\u7C89", hue: 338, saturation: 0.78, swatch: "#fb7185" },
  { id: "fuchsia", label: "Nebula Violet", labelZh: "\u661F\u4E91\u7D2B", hue: 288, saturation: 0.82, swatch: "#c084fc" },
  { id: "mono", label: "Graphite Mono", labelZh: "\u77F3\u58A8\u5355\u8272", hue: 240, saturation: 0.25, swatch: "#a1a1aa" }
];
var PRESET_STYLES = [
  { id: "lucent", label: "Lucent Glass", labelZh: "Lucent \u6807\u51C6\u6BDB\u73BB\u7483", hint: "24pt squircles, pill buttons", buttonShape: "pill", radiusScale: "lucent", motionPreset: "expressive" },
  { id: "liquid", label: "Liquid Glass", labelZh: "\u6DB2\u6001\u73BB\u7483", hint: "Clear macOS 26 refraction", buttonShape: "pill", radiusScale: "lucent", radiusPx: 14, motionPreset: "expressive" },
  { id: "frost", label: "Frost Minimal", labelZh: "\u6E05\u51B7\u6781\u7B80\u971C", hint: "Crisp neutral frost, subtle rim", buttonShape: "rounded", radiusScale: "compact", radiusPx: 10, motionPreset: "snappy" },
  { id: "obsidian", label: "Obsidian HUD", labelZh: "\u6697\u66DC\u63A7\u5236\u53F0", hint: "Dense smoked glass, vivid accents", buttonShape: "rounded", radiusScale: "compact", radiusPx: 10, motionPreset: "snappy" },
  { id: "soft", label: "Soft Capsule", labelZh: "\u67D4\u96FE\u80F6\u56CA", hint: "Plush corners, airy mist", buttonShape: "pill", radiusScale: "lucent", radiusPx: 16, motionPreset: "expressive" },
  { id: "sharp", label: "Sharp Precision", labelZh: "\u9510\u5229\u7CBE\u5BC6", hint: "0\u20134px corners, technical edges", buttonShape: "rounded", radiusScale: "compact", radiusPx: 2, motionPreset: "snappy" },
  { id: "editorial", label: "Editorial Glass", labelZh: "\u7F16\u8F91\u753B\u518C", hint: "Warm stone tint, calm motion", buttonShape: "rounded", radiusScale: "lucent", radiusPx: 8, motionPreset: "calm" },
  { id: "contrast", label: "High Contrast", labelZh: "\u9AD8\u5BF9\u6BD4\u65E0\u969C\u788D", hint: "WCAG AAA crisp 1.5px borders", buttonShape: "rounded", radiusScale: "compact", radiusPx: 8, motionPreset: "calm" }
];
var SURFACE_OPTIONS = [
  { id: "glass", label: "Frosted Glass", labelZh: "\u6BDB\u73BB\u7483\u6750\u8D28" },
  { id: "solid", label: "Solid Surface", labelZh: "\u7EAF\u8272\u5B9E\u4F53" },
  { id: "contrast", label: "High Contrast", labelZh: "\u9AD8\u5BF9\u6BD4 AAA" }
];
var BASE_TONE_OPTIONS = [
  { id: "tinted", label: "Hue Tinted", labelZh: "\u8DDF\u968F\u8272\u76F8\u5FAE\u67D3" },
  { id: "neutral", label: "Pure Neutral", labelZh: "\u7EAF\u4E2D\u6027\u7070" },
  { id: "slate", label: "Cool Slate", labelZh: "\u51B7\u5CA9\u7070" },
  { id: "zinc", label: "Crisp Zinc", labelZh: "\u950C\u7070" },
  { id: "stone", label: "Warm Stone", labelZh: "\u6696\u77F3\u7070" },
  { id: "silver", label: "Apple Silver", labelZh: "\u82F9\u679C\u94F6" }
];
var CHART_SCHEME_OPTIONS = [
  { id: "semantic", label: "Semantic Status", labelZh: "\u8BED\u4E49\u591A\u8272" },
  { id: "match", label: "Match Accent", labelZh: "\u8DDF\u968F\u4E3B\u8272\u9636" },
  { id: "triadic", label: "Triadic Harmony", labelZh: "\u4E09\u5143\u649E\u8272" },
  { id: "ocean", label: "Arctic Ocean", labelZh: "\u51B0\u5DDD\u6D77\u84DD" },
  { id: "emerald", label: "Bio Telemetry", labelZh: "\u751F\u6001\u7FE1\u7FE0" },
  { id: "sunset", label: "Solar Sunset", labelZh: "\u65E5\u843D\u6696\u5149" }
];
var ICON_LIBRARY_OPTIONS = [
  { id: "lucide", label: "Lucide", labelZh: "Lucide (0)" },
  { id: "tabler", label: "Tabler", labelZh: "Tabler (1)" },
  { id: "phosphor", label: "Phosphor", labelZh: "Phosphor (2)" },
  { id: "remix", label: "Remix Icon", labelZh: "Remix Icon (3)" }
];
var RADIUS_OPTIONS = [
  { id: "style", label: "Style Default", labelZh: "\u8DDF\u968F\u9884\u8BBE" },
  { id: "none", label: "None (0px)", labelZh: "\u76F4\u89D2 0px", px: 0 },
  { id: "sm", label: "Small (6px)", labelZh: "\u5C0F\u5706\u89D2 6px", px: 6 },
  { id: "md", label: "Medium (11px)", labelZh: "\u6807\u51C6 11px", px: 11 },
  { id: "lg", label: "Large (16px)", labelZh: "\u5927\u5706\u89D2 16px", px: 16 },
  { id: "pill", label: "Pill (20px)", labelZh: "\u80F6\u56CA 20px", px: 20 }
];
var MENU_SURFACE_OPTIONS = [
  { id: "glass", label: "Frosted Glass", labelZh: "\u6BDB\u73BB\u7483\u6D6E\u5C42" },
  { id: "solid", label: "Solid Panel", labelZh: "\u7EAF\u8272\u83DC\u5355" },
  { id: "inverted", label: "Inverted", labelZh: "\u53CD\u8272\u83DC\u5355" },
  { id: "inverted-glass", label: "Inverted Glass", labelZh: "\u53CD\u8272\u6BDB\u73BB\u7483" }
];
var MENU_ACCENT_OPTIONS = [
  { id: "subtle", label: "Subtle Tint", labelZh: "\u67D4\u548C\u67D4\u5149" },
  { id: "bold", label: "Bold Fill", labelZh: "\u9AD8\u9971\u548C\u586B\u5145" }
];
var GLASS_DENSITY_OPTIONS = [
  { id: "airy", label: "Airy", labelZh: "\u6E05\u900F\u8F7B\u96FE" },
  { id: "balanced", label: "Balanced", labelZh: "\u5747\u8861\u6BDB\u73BB\u7483" },
  { id: "frosted", label: "Frosted", labelZh: "\u539A\u971C\u78E8\u7802" },
  { id: "dense", label: "Dense", labelZh: "\u9AD8\u906E\u7F69\u81F4\u5BC6" }
];
var LIQUID_VARIANT_OPTIONS = [
  { id: "regular", label: "Regular Glass", labelZh: "Regular \u6807\u51C6\u6DB2\u6001" },
  { id: "clear", label: "Clear Refraction", labelZh: "Clear \u9AD8\u900F\u6298\u5C04" }
];
var EFFECTS_PACK_OPTIONS = [
  { id: "full", label: "Full Lucent FX", labelZh: "\u5168\u7279\u6548\uFF08\u8FFD\u5149+\u6D41\u5149+\u6781\u5149\uFF09" },
  { id: "subtle", label: "Subtle Glow", labelZh: "\u67D4\u548C\u5FAE\u5149" },
  { id: "spotlight", label: "Spotlight Only", labelZh: "\u4EC5\u9F20\u6807\u8FFD\u5149" },
  { id: "calm", label: "Calm (Static)", labelZh: "\u9759\u8C27\u4F4E\u52A8\u6548" },
  { id: "none", label: "Zero FX", labelZh: "\u5173\u95ED\u5168\u90E8\u7279\u6548" }
];
var DENSITY_OPTIONS = [
  { id: "default", label: "Default (32px)", labelZh: "\u6807\u51C6\u5BC6\u5EA6 (32px)" },
  { id: "compact", label: "Compact (28px)", labelZh: "\u7D27\u51D1\u684C\u9762 (28px)" }
];
var NESTED_POLICY_OPTIONS = [
  { id: "auto-downgrade", label: "Auto-Downgrade (Recommended)", labelZh: "\u81EA\u52A8\u9632\u53CC\u91CD\u6A21\u7CCA\uFF08\u63A8\u8350\uFF09" },
  { id: "allow", label: "Allow Nested Blur", labelZh: "\u5141\u8BB8\u5D4C\u5957\u6A21\u7CCA" }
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
  makePreset(
    "lucent-aurora",
    "Lucent Aurora",
    "\u6781\u5149\u85B0\u8863\u8349",
    "Signature 36px frosted lavender glass with specular rim and aurora sheen",
    "\u6807\u5FD7\u6027 36px \u85B0\u8863\u8349\u6BDB\u73BB\u7483\uFF0C\u9876\u90E8 1px \u9AD8\u5149\u68F1\u7EBF\u4E0E\u52A8\u6001\u6781\u5149",
    {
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
    }
  ),
  makePreset(
    "apple-liquid",
    "Apple Liquid",
    "\u82F9\u679C\u6DB2\u6001\u73BB\u7483",
    "Airy macOS 26 clear liquid refraction with 44px blur and sky-blue pills",
    "\u5BF9\u6807 macOS 26 \u7684 Clear \u9AD8\u900F\u6DB2\u6001\u73BB\u7483\uFF0C44px \u6A21\u7CCA\u4E0E\u80F6\u56CA\u63A7\u4EF6",
    {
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
    }
  ),
  makePreset(
    "frost-minimal",
    "Frost Minimal",
    "\u6781\u7B80\u51B0\u971C",
    "Crisp zinc neutral frost, refined 28px blur, bold menus, Geist typography",
    "\u514B\u5236\u51B7\u9759\u7684\u4E2D\u6027\u950C\u7070\u78E8\u7802\uFF0C28px \u7EC6\u817B\u6A21\u7CCA\u4E0E Geist \u5B57\u4F53",
    {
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
    }
  ),
  makePreset(
    "obsidian-glass",
    "Obsidian HUD",
    "\u6697\u66DC\u63A7\u5236\u53F0",
    "Dense smoked slate glass with vivid nebula-violet beams and spotlight glare",
    "\u81F4\u5BC6\u70DF\u718F\u5CA9\u7070\u6BDB\u73BB\u7483\uFF0C\u642D\u914D\u9AD8\u5BF9\u6BD4\u661F\u4E91\u7D2B\u6D41\u5149\u4E0E\u8FFD\u5149",
    {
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
    }
  ),
  makePreset(
    "sakura-mist",
    "Sakura Mist",
    "\u6A31\u96FE\u6D41\u5149",
    "Plush rose-tinted mist glass, 16px soft corners, Figtree display face",
    "\u6A31\u82B1\u7C89\u5FAE\u67D3\u8F7B\u96FE\u6BDB\u73BB\u7483\uFF0C\u67D4\u548C\u5927\u5706\u89D2\u4E0E Figtree \u51E0\u4F55\u5B57\u4F53",
    {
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
    }
  ),
  makePreset(
    "emerald-hud",
    "Emerald Telemetry",
    "\u7FE1\u7FE0\u4EEA\u8868\u53F0",
    "Compact 28px desktop shell telemetry density with jade-emerald frosted accents",
    "28px \u7D27\u51D1\u684C\u9762\u5BC6\u5EA6\uFF0C\u7FE1\u7FE0\u7EFF\u9065\u6D4B\u9AD8\u4EAE\u4E0E\u8FC5\u6377\u5F39\u7C27\u53CD\u9988",
    {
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
    }
  ),
  makePreset(
    "amber-studio",
    "Amber Editorial",
    "\u7425\u73C0\u753B\u518C",
    "Warm stone glass paired with editorial serif headings and calm atmospheric light",
    "\u6696\u77F3\u8272\u8C03\u78E8\u7802\u73BB\u7483\uFF0C\u642D\u914D\u7F16\u8F91\u886C\u7EBF\u6807\u9898\u4E0E\u9759\u8C27\u67D4\u5149",
    {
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
    }
  ),
  makePreset(
    "high-contrast",
    "High Contrast AAA",
    "\u65E0\u969C\u788D\u9AD8\u5BF9\u6BD4",
    "Zero-blur crisp opaque surfaces, 1.5px high-visibility borders, reduced motion",
    "\u96F6\u6A21\u7CCA\u7EAF\u8272\u8868\u9762\u30011.5px \u9510\u5229\u8FB9\u754C\u4E0E WCAG AAA \u5BF9\u6BD4\u5EA6\u4FDD\u969C",
    {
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
    }
  )
];
function resolveChartRamp(scheme, seedHue) {
  if (scheme === "semantic") return void 0;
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
      borderBeam: { enabled: false, durationMs: 6e3, opacity: 0 },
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
  const effectiveSat = clamp(
    fineTune?.seedSaturation ?? accentDef.saturation ?? 0.78,
    0.25,
    0.95
  );
  const effectiveSurface = choices.preset === "contrast" && choices.surface === "contrast" ? "contrast" : choices.surface;
  const effectiveBlur = effectiveSurface === "glass" ? clamp(Math.round(choices.blurPx), 0, 64) : 0;
  const effectiveSaturate = effectiveSurface === "glass" ? +clamp(choices.saturate, 1, 2.2).toFixed(1) : 1;
  const radiusDef = RADIUS_OPTIONS.find((r) => r.id === choices.radius);
  const radiusPx = fineTune?.radiusPx !== void 0 ? clamp(Math.round(fineTune.radiusPx), 0, 24) : radiusDef?.px !== void 0 ? radiusDef.px : styleDef.radiusPx;
  const buttonShape = choices.radius === "none" ? "rounded" : choices.radius === "pill" ? "pill" : styleDef.buttonShape;
  const controlHeightPx = fineTune?.controlHeightPx ?? (choices.density === "compact" ? 28 : 32);
  const textControlPx = fineTune?.textControlPx ?? (choices.density === "compact" ? 13 : 14);
  const bodyFontFamily = choices.bodyFont === "system" ? void 0 : resolveFontFamily(choices.bodyFont);
  const headingFontFamily = choices.headingFont === "match" ? bodyFontFamily : choices.headingFont === "system" ? void 0 : resolveFontFamily(choices.headingFont);
  const rimOpacity = choices.specularRim ? clamp(fineTune?.rimOpacity ?? 1, 0, 1.5) : 0;
  const effects = resolveEffectsConfig(
    choices.effectsPack,
    styleDef.motionPreset,
    effectiveSurface,
    fineTune
  );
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
  const defaultThemeName = styleDef.label.startsWith("Lucent ") ? styleDef.label : `Lucent ${styleDef.label}`;
  const themeOptions = {
    name: fineTune?.name ?? defaultThemeName,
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
var ICON_INDEX_TO_LIBRARY = Object.fromEntries(
  Object.entries(ICON_LIBRARY_INDEX).map(([k, v]) => [v, k])
);
function parseOptionalPx(raw) {
  if (!raw) return void 0;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : void 0;
}
function extractThemeSpecFromFile(theme) {
  const decoded = theme.look ? decodeLucentLook(theme.look) : null;
  const fromLook = decoded ? resolveStudioSpec(decoded).themeOptions : void 0;
  const tv = theme.cssVars.theme ?? {};
  const radiusScale = fromLook?.radiusScale ?? (theme.lucent.seed.density === "compact" ? "compact" : "lucent");
  const parsedRadius = parseOptionalPx(tv.radius);
  const radiusPx = fromLook !== void 0 ? parsedRadius !== void 0 && parsedRadius !== (fromLook.radiusPx ?? (radiusScale === "compact" ? 8 : 11)) ? parsedRadius : fromLook.radiusPx : parsedRadius !== void 0 && parsedRadius !== (radiusScale === "compact" ? 8 : 11) ? parsedRadius : void 0;
  const controlHeightPx = parseOptionalPx(tv["control-height-md"] ?? tv["control-height"]) ?? fromLook?.controlHeightPx;
  const textControlPx = parseOptionalPx(tv["text-control"]) ?? fromLook?.textControlPx;
  const fontSans = tv["font-sans"] ?? fromLook?.fontSans;
  const fontHeading = tv["font-heading"] ?? fromLook?.fontHeading;
  const iconLibrary = (tv["icon-library"] ? ICON_INDEX_TO_LIBRARY[tv["icon-library"]] : void 0) ?? fromLook?.iconLibrary;
  const buttonShape = fromLook?.buttonShape ?? (tv["button-radius"] === "9999px" ? "pill" : tv["button-radius"] && tv["button-radius"] !== "0px" ? "rounded" : void 0);
  const menuSurface = fromLook?.menuSurface;
  const menuAccent = fromLook?.menuAccent;
  const chartColors = fromLook?.chartColors;
  const baseline = buildNshUiThemeJson({
    name: theme.name,
    seedHue: theme.lucent.seed.hue,
    seedSaturation: theme.lucent.seed.saturation,
    surfaceStyle: theme.lucent.material.surfaceStyle,
    baseTone: theme.lucent.seed.baseTone,
    tintDensity: theme.lucent.material.tintDensity,
    specularRim: theme.lucent.material.specularRim,
    rimOpacity: theme.lucent.material.rimOpacity,
    blurPx: theme.lucent.material.blurPx,
    motionPreset: theme.lucent.effects.motionPreset,
    radiusScale,
    radiusPx,
    buttonShape,
    controlHeightPx,
    textControlPx,
    fontSans,
    fontHeading,
    iconLibrary,
    menuSurface,
    menuAccent,
    chartColors,
    reducedMotion: theme.lucent.effects.motionPreset === "calm" && !theme.lucent.effects.spotlight.enabled && !theme.lucent.effects.borderBeam.enabled && !theme.lucent.effects.aurora.enabled
  });
  const customVars = diffNshThemeVars(theme, baseline);
  return {
    name: theme.name,
    look: theme.look,
    buttonShape,
    radiusPx,
    controlHeightPx,
    textControlPx,
    fontSans,
    fontHeading,
    iconLibrary,
    menuSurface,
    menuAccent,
    chartColors,
    customVars
  };
}
var BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
var BASE62_RADIX = 62n;
var LOOK_CODEC_VERSION = 1;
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
      if (idx < 0 || idx >= values.length) return false;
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
      if (n < 0 || n >= 360) return false;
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
      if (step < 0 || step > 32) return false;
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
      if (step < 0 || step > 12) return false;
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
  if (packed === 0n) return `l${LOOK_CODEC_VERSION}-0`;
  let out = "";
  let n = packed;
  while (n > 0n) {
    const rem = Number(n % BASE62_RADIX);
    out = BASE62[rem] + out;
    n /= BASE62_RADIX;
  }
  return `l${LOOK_CODEC_VERSION}-${out}`;
}
function extractLookCode(codeOrUrl) {
  const trimmed = codeOrUrl.trim();
  const match = trimmed.match(/[?&]look=([^&#]+)/);
  return match ? decodeURIComponent(match[1]) : trimmed;
}
function decodePayloadV1(payload) {
  let packed = 0n;
  for (const ch of payload) {
    const idx = BASE62.indexOf(ch);
    if (idx < 0) return null;
    packed = packed * BASE62_RADIX + BigInt(idx);
  }
  const out = { ...DEFAULT_STUDIO_CHOICES };
  for (const field of CODEC_FIELDS) {
    const mask = (1n << field.bits) - 1n;
    const val = packed & mask;
    if (!field.decode(val, out)) return null;
    packed >>= field.bits;
  }
  return packed === 0n ? out : null;
}
function decodeLucentLook(codeOrUrl) {
  const code = extractLookCode(codeOrUrl);
  const versioned = code.match(/^l([1-9]\d*)-([0-9A-Za-z]{1,14})$/);
  if (versioned) {
    const ver = Number.parseInt(versioned[1], 10);
    if (ver === 1) return decodePayloadV1(versioned[2]);
    return null;
  }
  const legacy = code.match(/^l([0-9A-Za-z]{1,14})$/);
  if (legacy) {
    return decodePayloadV1(legacy[1]);
  }
  return null;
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
  if (!isLocked("baseTone")) next.baseTone = pick(BASE_TONE_OPTIONS).id;
  if (!isLocked("hue")) next.hue = Math.floor(random() * 360);
  if (!isLocked("accentPreset")) {
    next.accentPreset = random() < 0.55 ? "hue" : pick(ACCENT_PRESETS.slice(1)).id;
  }
  if (!isLocked("chart")) next.chart = pick(CHART_SCHEME_OPTIONS).id;
  if (!isLocked("bodyFont")) next.bodyFont = pick(LUCENT_FONTS.slice(0, 5)).id;
  if (!isLocked("headingFont")) {
    next.headingFont = random() < 0.7 ? "match" : pick(LUCENT_FONTS).id;
  }
  if (!isLocked("iconLibrary")) next.iconLibrary = pick(ICON_LIBRARY_OPTIONS).id;
  if (!isLocked("radius")) next.radius = pick(RADIUS_OPTIONS).id;
  if (!isLocked("menuSurface")) next.menuSurface = pick(MENU_SURFACE_OPTIONS).id;
  if (!isLocked("menuAccent")) next.menuAccent = pick(MENU_ACCENT_OPTIONS).id;
  if (!isLocked("glassDensity")) next.glassDensity = pick(GLASS_DENSITY_OPTIONS).id;
  if (!isLocked("blurPx")) next.blurPx = pick([18, 24, 28, 32, 36, 40, 44, 48]);
  if (!isLocked("saturate")) next.saturate = pick([1.3, 1.5, 1.6, 1.7, 1.8, 2]);
  if (!isLocked("liquidVariant")) next.liquidVariant = random() < 0.7 ? "regular" : "clear";
  if (!isLocked("specularRim")) next.specularRim = random() < 0.85;
  if (!isLocked("effectsPack")) {
    next.effectsPack = pick(["full", "subtle", "spotlight", "calm"]);
  }
  if (!isLocked("density")) next.density = random() < 0.75 ? "default" : "compact";
  if (!isLocked("nestedPolicy")) next.nestedPolicy = "auto-downgrade";
  return next;
}
function gradeContrast(ratio) {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA-Large";
  return "Fail";
}
function resolveColorOver(css, under) {
  const parsed = parseCssColorToRgba(css);
  if (!parsed) return under;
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
  const passesAA = all.every((i) => i.ratio >= 4.5);
  return { dark, light, minRatio, passesAA };
}

// packages/glass/material-resolver.ts
var WINDOWS_BALANCED_BLUR_CAP = 12;
function resolvePerformanceMode(mode, env) {
  if (mode && mode !== "auto") return mode;
  return env.os.toLowerCase() === "windows" ? "balanced" : "quality";
}
function parseMajorVersion(raw) {
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : 0;
}
function parseWindowsBuild(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const parts = trimmed.match(/\d+/g);
  if (!parts || parts.length === 0) return 0;
  if (parts.length >= 3) {
    return Number.parseInt(parts[2], 10) || 0;
  }
  const first = Number.parseInt(parts[0], 10) || 0;
  if (first >= 11 && first < 100) return 22e3;
  return first;
}
function resolveMaterialTier(role, surfaceStyle, env, nested = false) {
  if (surfaceStyle === "contrast") return "contrast";
  if (nested) return "nested";
  if (surfaceStyle === "solid") return "opaque";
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
    if (ver >= 33) return "liquid";
    if (ver >= 31) return "within-blur";
    return "opaque";
  }
  if (os === "windows") {
    if (role === "popover") return "opaque";
    if (role === "behind-window" || role === "island") {
      const build = parseWindowsBuild(env.version);
      return build === 0 || build >= 22e3 ? "host-blur" : "opaque";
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
  const resolvedPerf = resolvePerformanceMode(params.performanceMode, env);
  const effectiveNested = glassConfig?.nestedPolicy === "allow" ? false : params.nested ?? false;
  const tier = params.materialOverride ?? resolveMaterialTier(role, glassConfig?.surfaceStyle ?? palette.surfaceStyle, env, effectiveNested);
  const isIsland = role === "island";
  const shadow = isIsland ? palette.shadowIsland : palette.shadowPanel;
  const gradTop = isIsland ? palette.islandTop : palette.glassTop;
  const gradBot = isIsland ? palette.islandBot : palette.glassBot;
  const blurPx = Math.max(0, Math.round(glassConfig?.blurPx ?? 36));
  const saturate = +(glassConfig?.saturate ?? 1.6).toFixed(2);
  const liquidVariant = glassConfig?.liquidVariant ?? "regular";
  const isWindows = env.os.toLowerCase() === "windows";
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
      if (isWindows) {
        if (params.disableBlur || resolvedPerf === "performance") {
          return {
            tier,
            style: {
              ...baseShape,
              backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
              borderWidth: 1,
              borderColor: palette.rimBorderColor
            }
          };
        }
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
    case "within-blur": {
      if (params.disableBlur || resolvedPerf === "performance" || blurPx <= 0) {
        return {
          tier,
          style: {
            ...baseShape,
            backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
            borderWidth: 1,
            borderColor: palette.rimBorderColor
          }
        };
      }
      if (isWindows && resolvedPerf === "balanced") {
        const cappedBlur = Math.min(blurPx, WINDOWS_BALANCED_BLUR_CAP);
        return {
          tier,
          style: {
            ...baseShape,
            backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
            backdropFilter: `blur(${cappedBlur}px)`,
            borderWidth: 0
          }
        };
      }
      return {
        tier,
        style: {
          ...baseShape,
          backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
          backdropFilter: `blur(${blurPx}px) saturate(${saturate})`,
          borderWidth: 0
        }
      };
    }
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

// scripts/catalog.ts
var CATEGORY_META = {
  glass: {
    label: "Glass Engine",
    labelZh: "\u6BDB\u73BB\u7483\u6750\u8D28\u5F15\u64CE",
    description: "Cross-platform native frosted glass, provider sync, theme scopes, and adaptive backdrops.",
    descriptionZh: "\u8DE8\u5E73\u53F0\u539F\u751F\u6BDB\u73BB\u7483\u8868\u9762\u3001\u5B9E\u65F6\u4E3B\u9898\u540C\u6B65\u5BB9\u5668\u3001\u5C40\u90E8\u9694\u79BB\u57DF\u4E0E\u52A8\u6001\u6781\u5149\u58C1\u7EB8\u3002"
  },
  effects: {
    label: "Visual Effects",
    labelZh: "\u89C6\u89C9\u7279\u6548\u5C42",
    description: "Zero-JS-timer UI-thread specular spotlights, rotating border beams, aurora canvases, and spring tactiles.",
    descriptionZh: "\u96F6 JS \u5E27\u8BA1\u65F6\u5668\u7684 UI \u7EBF\u7A0B\u9F20\u6807\u8FFD\u5149\u3001\u6D41\u5149\u8FB9\u6846\u3001\u52A8\u6001\u6781\u5149\u753B\u5E03\u4E0E\u5F39\u7C27\u89E6\u611F\u5305\u88C5\u3002"
  },
  shell: {
    label: "Desktop Shell",
    labelZh: "\u684C\u9762\u58F3\u4E0E\u9065\u6D4B",
    description: "HUD islands, dynamic pills, macOS-style docks, floating toolbars, quick tiles, calendars, and telemetry.",
    descriptionZh: "\u4EFB\u52A1\u680F\u6D6E\u5C9B\u3001\u7075\u52A8\u80F6\u56CA\u3001\u684C\u9762 Dock\u3001\u6D6E\u52A8\u5DE5\u5177\u6761\u3001\u5FEB\u6377\u78C1\u8D34\u3001\u5468\u5386\u4E0E\u9065\u6D4B\u7EC4\u4EF6\u3002"
  },
  recipes: {
    label: "Shell Recipes",
    labelZh: "\u5B8C\u6574\u684C\u9762\u914D\u65B9",
    description: "Production multi-panel desktop scenes composed from Lucent Glass + official nsh-ui primitives.",
    descriptionZh: "\u878D\u5408 Lucent \u6BDB\u73BB\u7483\u4E0E\u5B98\u65B9 nsh-ui \u539F\u8BED\u7EC4\u88C5\u7684\u5B8C\u6574\u684C\u9762\u7EA7\u573A\u666F\u914D\u65B9\u3002"
  },
  interop: {
    label: "nsh-ui \xD7 Glass",
    labelZh: "nsh-ui \u878D\u5408\u8303\u5F0F",
    description: "Drop-in native glass upgrades for Dialog, Card, Popover, Sheet, Tabs, and ThemeScope in nsh-ui.",
    descriptionZh: "\u4E00\u884C Hook \u5C06\u539F\u751F\u6BDB\u73BB\u7483\u4E0E 360\xB0 \u4E3B\u9898\u6CE8\u5165\u5B98\u65B9 nsh-ui \u5F39\u7A97\u3001\u5361\u7247\u3001\u4FA7\u680F\u4E0E\u8868\u5355\u3002"
  }
};
var COMPONENT_CATALOG = [
  // ---- GLASS ENGINE ----
  {
    slug: "lucent-provider",
    name: "LucentProvider",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/provider.tsx",
    badge: "Core",
    summary: "Root theme, frosted-glass material, effects, and live nsh-ui setTheme() sync provider.",
    summaryZh: "\u6839\u7EA7\u4E3B\u9898\u3001\u6BDB\u73BB\u7483\u6750\u8D28\u3001\u7279\u6548\u9ED8\u8BA4\u914D\u7F6E\u4E0E nsh-ui setTheme() \u5B9E\u65F6\u540C\u6B65\u5BB9\u5668\u3002",
    description: "Accepts either granular props (`seedHue`, `surfaceStyle`, `glass`, `effects`), a full exported unified `theme` JSON (`LucentThemeFile`), or a compact Base62 `look` short code (`l...`). Whenever hue, blur, density, or token overrides change, it recomputes WCAG-verified palettes and pushes `cssVars` to NSH via `setTheme()` so all 55 `nsh-ui` components stay synchronized.",
    descriptionZh: '\u540C\u65F6\u652F\u6301\u7EC6\u7C92\u5EA6\u5C5E\u6027\uFF08`seedHue` / `surfaceStyle` / `glass` / `effects`\uFF09\u3001\u5B8C\u6574\u5BFC\u51FA\u7684\u7EDF\u4E00 `theme.json`\uFF08`LucentThemeFile`\uFF09\u4EE5\u53CA\u5B98\u7F51\u77ED\u7801 `look="l..."`\u3002\u4EFB\u610F\u53C2\u6570\u6216\u5355 Token \u8986\u5199\u53D8\u5316\u65F6\u81EA\u52A8\u8BA1\u7B97 WCAG \u5B89\u5168\u8272\u677F\u5E76\u8C03\u7528 NSH `setTheme()`\uFF0C\u8BA9 55 \u4E2A `nsh-ui` \u7EC4\u4EF6\u4E0E\u6BDB\u73BB\u7483\u8868\u9762\u5B8C\u5168\u540C\u9891\u3002',
    tokens: ["background", "foreground", "primary", "card", "menu-backdrop-blur", "radius", "duration", "scale-active"],
    supportsPlatformSim: true,
    props: [
      { name: "theme", type: "LucentThemeFile", description: "Unified theme.json including cssVars + lucent material & effects.", descriptionZh: "\u7EDF\u4E00\u5BFC\u51FA\u7684 theme.json\uFF08\u542B cssVars + lucent \u6750\u8D28\u4E0E\u7279\u6548\u914D\u7F6E\uFF09\u3002" },
      { name: "look", type: "string", description: "Base62 short code (`l...`) or shared Studio URL.", descriptionZh: "Theme Studio Base62 \u77ED\u7801\uFF08`l...`\uFF09\u6216\u5206\u4EAB\u94FE\u63A5\u3002" },
      { name: "seedHue", type: 'number | "system"', defaultValue: "250", description: "0..360\xB0 hue seed or live OS accentColor() tracking.", descriptionZh: '0..360\xB0 \u58C1\u7EB8\u4E3B\u8272\u76F8\uFF0C\u6216\u8BBE\u4E3A "system" \u8DDF\u968F\u7CFB\u7EDF\u5F3A\u8C03\u8272\u3002' },
      { name: "mode", type: '"system" | "dark" | "light"', defaultValue: '"dark"', description: "Color mode (`system` follows OS colorScheme).", descriptionZh: "\u660E\u6697\u6A21\u5F0F\uFF08`system` \u5B9E\u65F6\u8DDF\u968F\u7CFB\u7EDF\u6DF1\u6D45\u8272\uFF09\u3002" },
      { name: "surfaceStyle", type: '"glass" | "solid" | "contrast"', defaultValue: '"glass"', description: "Global surface material tier.", descriptionZh: "\u5168\u5C40\u8868\u9762\u6750\u8D28\u6863\u4F4D\uFF08\u6BDB\u73BB\u7483 / \u7EAF\u8272 / \u9AD8\u5BF9\u6BD4 AAA\uFF09\u3002" },
      { name: "glass", type: "Partial<LucentGlassConfig>", description: "Override blurPx, saturate, liquidVariant, tintDensity, specularRim, nestedPolicy.", descriptionZh: "\u7EC6\u7C92\u5EA6\u8986\u76D6\u6A21\u7CCA\u534A\u5F84\u3001\u9971\u548C\u5EA6\u3001Liquid \u53D8\u4F53\u3001\u900F\u5149\u6D53\u5EA6\u4E0E\u9AD8\u5149\u68F1\u7EBF\u3002" },
      { name: "tokenOverrides", type: "NshThemeTokenOverrides", description: "Per-token overrides (`theme` / `light` / `dark`) layered above active theme.", descriptionZh: "\u5355 Token \u8986\u5199\u8868\uFF08\u6309 `theme`/`light`/`dark` \u5206\u7EC4\uFF0C\u4F18\u5148\u7EA7\u6700\u9AD8\uFF09\u3002" },
      { name: "syncHostTheme", type: "boolean", defaultValue: "true", description: "Auto-push cssVars to NSH setTheme() for nsh-ui parity.", descriptionZh: "\u662F\u5426\u81EA\u52A8\u540C\u6B65 cssVars \u5230 NSH \u5168\u5C40\u4E3B\u9898\uFF08\u9A71\u52A8 nsh-ui\uFF09\u3002" }
    ],
    code: `import { Text, View } from "nsh";
import { Button, Switch } from "nsh-ui";
import { AuroraBackdrop } from "lucent-nsh/effects";
import { GlassSurface, LucentProvider } from "lucent-nsh/glass";

export function App() {
  return (
    <LucentProvider look="l1-86MFOaIJU" mode="system" syncHostTheme>
      <AuroraBackdrop style={{ flex: 1, padding: 24, alignItems: "center", justifyContent: "center" }}>
        <GlassSurface radius="panel" padding={22} style={{ gap: 14, width: 380 }}>
          <Text class="text-lg font-semibold text-foreground">Lucent \xD7 nsh-ui</Text>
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
    summaryZh: "\u8DE8\u5E73\u53F0\u539F\u751F\u6BDB\u73BB\u7483\u6838\u5FC3\u5BB9\u5668\uFF0C\u5185\u7F6E\u5D4C\u5957\u9632\u53CC\u91CD\u6A21\u7CCA\u81EA\u52A8\u964D\u7EA7\u673A\u5236\u3002",
    description: 'Automatically selects Apple Liquid Glass (`glassEffect: "regular" | "clear"`) on macOS/iOS 26+, `NSVisualEffectView` on macOS 14\u201325, Win11 `HostBackdropBrush`, CSS `backdropFilter` on Web/GPUI, and crisp high-contrast or opaque fallbacks on Linux/Win10. Tracks `GlassDepthContext` so nested glass surfaces automatically downgrade to a crisp translucent inner card.',
    descriptionZh: "\u6309\u7CFB\u7EDF\u7248\u672C\u81EA\u52A8\u5206\u6D3E\u6700\u4F18\u539F\u751F\u6750\u8D28\uFF1AmacOS/iOS 26+ \u8D70 Apple Liquid Glass\u3001macOS 14\u201325 \u8D70 `NSVisualEffectView`\u3001Win11 \u8D70 `HostBackdropBrush`\u3001Web \u8D70\u81EA\u5B9A\u4E49 `backdropFilter`\u3001Linux/Win10 \u4F18\u96C5\u964D\u7EA7\u4E3A\u9AD8\u8D28\u611F\u7EAF\u8272\u3002\u5185\u7F6E `GlassDepthContext` \u81EA\u52A8\u963B\u6B62\u53CC\u91CD\u6A21\u7CCA\u3002",
    tokens: ["card", "card-border", "radius-xl", "card-shadow"],
    supportsPlatformSim: true,
    props: [
      { name: "surfaceRole", type: '"floating" | "behind-window" | "popover" | "island"', defaultValue: '"floating"', description: "Controls platform backdrop routing (e.g. Win11 HostBackdrop vs popover).", descriptionZh: "\u51B3\u5B9A\u8DE8\u5E73\u53F0\u6750\u8D28\u8DEF\u7531\uFF08\u5982 Win11 behind-window \u8FD8\u662F\u72EC\u7ACB\u5F39\u7A97\uFF09\u3002" },
      { name: "radius", type: '"panel" | "card" | "control" | "pill" | number', defaultValue: '"panel"', description: "Continuous squircle corner radius.", descriptionZh: "\u8FDE\u7EED\u66F2\u7387\u5706\u89D2\u9884\u8BBE\u6216\u81EA\u5B9A\u4E49\u6570\u503C\u3002" },
      { name: "padding", type: "number", description: "Optional uniform inner padding in points.", descriptionZh: "\u53EF\u9009\u7EDF\u4E00\u5185\u8FB9\u8DDD\uFF08pt\uFF09\u3002" },
      { name: "interactive", type: "boolean", defaultValue: "false", description: "Enables Apple Liquid Glass interactive swell & specular response.", descriptionZh: "\u5F00\u542F Apple Liquid Glass \u4EA4\u4E92\u6001\u81A8\u80C0\u4E0E\u6298\u5C04\u9AD8\u5149\u3002" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "false", description: "Opt out of automatic nested-blur downgrade.", descriptionZh: "\u5F3A\u5236\u5141\u8BB8\u5728\u6BDB\u73BB\u7483\u7236\u7EA7\u5185\u90E8\u7EE7\u7EED\u53E0\u52A0\u6A21\u7CCA\uFF08\u9ED8\u8BA4\u81EA\u52A8\u9632\u91CD\uFF09\u3002" },
      { name: "materialOverride", type: "ResolvedMaterialTier", description: "Force a specific tier for testing or showcases.", descriptionZh: "\u5F3A\u5236\u6307\u5B9A\u6E32\u67D3\u6863\u4F4D\uFF0C\u4FBF\u4E8E\u8C03\u8BD5\u4E0E\u5BF9\u6BD4\u6F14\u793A\u3002" }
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
    summaryZh: "\u4E00\u884C Hook \u5C06\u539F\u751F\u8DE8\u5E73\u53F0\u6BDB\u73BB\u7483\u76F4\u63A5\u6CE8\u5165\u4EFB\u610F\u5B98\u65B9 nsh-ui \u7EC4\u4EF6\u3002",
    description: "Computes a memoized `ResolvedGlassSpec` (`style`, `tier`, `windowsBackdrop`, `macosBackdrop`) synchronized to `LucentProvider` and `GlassDepthContext`. Pass `glass().style` straight into `nsh-ui`'s `<DialogContent>`, `<Card>`, `<Popover>`, or `<SheetContent>` without wrapper bloat.",
    descriptionZh: "\u8FD4\u56DE\u54CD\u5E94\u5F0F `ResolvedGlassSpec`\uFF08\u542B `style`\u3001`tier` \u53CA\u5E73\u53F0\u539F\u751F `backdrop` \u5BF9\u8C61\uFF09\uFF0C\u53EF\u76F4\u63A5\u4F20\u5165\u5B98\u65B9 `nsh-ui` \u7684 `<DialogContent>`\u3001`<Card>`\u3001`<Popover>`\u3001`<SheetContent>`\uFF0C\u96F6\u989D\u5916\u5D4C\u5957\u5C42\u7EA7\u3002",
    tokens: ["dialog", "popover", "card", "menu-backdrop-blur"],
    supportsPlatformSim: true,
    props: [
      { name: "role", type: "GlassRole", defaultValue: '"floating"', description: "Target glass surface role.", descriptionZh: "\u8868\u9762\u89D2\u8272\uFF0C\u5F71\u54CD\u5E73\u53F0\u6750\u8D28\u7B56\u7565\u3002" },
      { name: "radius", type: "GlassRadiusPreset", defaultValue: '"panel"', description: "Corner radius preset or numeric px.", descriptionZh: "\u5706\u89D2\u9884\u8BBE\u6216\u50CF\u7D20\u503C\u3002" },
      { name: "interactive", type: "boolean", defaultValue: "false", description: "Interactive Liquid Glass swell mode.", descriptionZh: "\u542F\u7528\u4EA4\u4E92\u5F0F Liquid Glass \u54CD\u5E94\u3002" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "false", description: "Opt in to nested blur inside another GlassSurface.", descriptionZh: "\u5F3A\u5236\u5141\u8BB8\u5D4C\u5957\u6A21\u7CCA\uFF08\u9ED8\u8BA4\u81EA\u52A8\u9632\u53CC\u6A21\u7CCA\uFF09\u3002" },
      { name: "materialOverride", type: "ResolvedMaterialTier", description: "Optional explicit tier override.", descriptionZh: "\u53EF\u9009\u6750\u8D28\u6863\u4F4D\u8986\u76D6\u3002" }
    ],
    code: `import { Button, Card, CardContent, CardHeader, CardTitle } from "nsh-ui";
import { useGlassStyle } from "lucent-nsh/glass";

export function GlassCardDemo() {
  const glass = useGlassStyle({ role: "floating", radius: "card" });
  return (
    <Card style={glass().style}>
      <CardHeader>
        <CardTitle>Native Glass \xD7 nsh-ui Card</CardTitle>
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
    summaryZh: "\u5C40\u90E8\u5B50\u6811\u4E3B\u9898\u4E0E\u6BDB\u73BB\u7483\u8986\u76D6\u57DF\uFF0C\u914D\u5408 useLucentScopeTokens() \u540C\u6B65 nsh-ui ThemeScope\u3002",
    description: "Allows any card, inspector panel, or preview frame to override `look`, `theme`, `seedHue`, `mode`, `surfaceStyle`, or `glass` without mutating the root app theme. Pair with `useLucentScopeTokens()` to forward identical `{ light, dark }` tokens to `nsh-ui`'s `<ThemeScope>`.",
    descriptionZh: "\u5728\u4E0D\u5F71\u54CD\u4E3B\u5E94\u7528\u4E3B\u9898\u7684\u524D\u63D0\u4E0B\uFF0C\u4E3A\u5C40\u90E8\u9762\u677F\u6216\u9884\u89C8\u6846\u72EC\u7ACB\u8986\u76D6 `look` / `theme` / `seedHue` / `mode` / `glass` \u6750\u8D28\u3002\u642D\u914D `useLucentScopeTokens()` \u53EF\u4E00\u952E\u628A\u76F8\u540C\u8272\u677F\u4F20\u7ED9 `nsh-ui` \u7684 `<ThemeScope>`\u3002",
    tokens: ["primary", "card", "border", "radius"],
    props: [
      { name: "look", type: "string", description: "Scoped Base62 Theme Studio look code.", descriptionZh: "\u5C40\u90E8\u751F\u6548\u7684 Base62 \u4E3B\u9898\u77ED\u7801\u3002" },
      { name: "theme", type: "LucentThemeFile", description: "Scoped unified theme object.", descriptionZh: "\u5C40\u90E8\u751F\u6548\u7684\u5B8C\u6574\u4E3B\u9898 JSON\u3002" },
      { name: "seedHue", type: "number", description: "Override hue (0..360\xB0) for this subtree.", descriptionZh: "\u4EC5\u5BF9\u5F53\u524D\u5B50\u6811\u751F\u6548\u7684\u8272\u76F8\uFF080..360\xB0\uFF09\u3002" },
      { name: "mode", type: '"dark" | "light"', description: "Override color mode for this subtree.", descriptionZh: "\u5C40\u90E8\u9501\u5B9A\u6DF1\u8272\u6216\u6D45\u8272\u6A21\u5F0F\u3002" },
      { name: "surfaceStyle", type: "LucentSurfaceStyle", description: "Override glass / solid / contrast locally.", descriptionZh: "\u5C40\u90E8\u5207\u6362\u6BDB\u73BB\u7483 / \u7EAF\u8272 / \u9AD8\u5BF9\u6BD4\u3002" },
      { name: "glass", type: "Partial<LucentGlassConfig>", description: "Scoped blurPx / saturate / liquidVariant patch.", descriptionZh: "\u5C40\u90E8\u8986\u76D6\u6A21\u7CCA\u534A\u5F84\u3001\u9971\u548C\u5EA6\u6216 Liquid \u53D8\u4F53\u3002" }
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
    summaryZh: "\u6BDB\u73BB\u7483\u9762\u677F\u5185\u90E8\u7684\u5D4C\u5957\u5B50\u5361\u7247\uFF0C\u652F\u6301\u6309\u5185\u5BB9\u5C40\u90E8\u8272\u76F8\u5FAE\u67D3\u3002",
    description: "Designed to sit cleanly inside a `<GlassSurface>` with zero double-blur penalty. Pass an optional `hue` prop (e.g. `36\xB0` warm amber from album cover art) to render a diagonal ambient tint wash.",
    descriptionZh: "\u4E13\u4E3A\u7F6E\u4E8E `<GlassSurface>` \u5185\u90E8\u6253\u9020\uFF0C\u96F6\u53CC\u91CD\u6A21\u7CCA\u5F00\u9500\u3002\u4F20\u5165 `hue`\uFF08\u5982\u4E13\u8F91\u5C01\u9762\u4E3B\u8272 36\xB0\uFF09\u5373\u53EF\u751F\u6210\u901A\u900F\u7684\u659C\u5411\u73AF\u5883\u67D3\u8272\u80CC\u666F\u3002",
    tokens: ["card", "border", "radius-lg"],
    props: [
      { name: "hue", type: "number", description: "Optional local hue (0..360\xB0) for diagonal contextual tint.", descriptionZh: "\u53EF\u9009\u5C40\u90E8\u67D3\u8272\u7684\u8272\u76F8\u89D2\u5EA6\uFF080..360\xB0\uFF09\u3002" },
      { name: "padding", type: "number", defaultValue: "12", description: "Inner padding in points.", descriptionZh: "\u5185\u8FB9\u8DDD\uFF08pt\uFF09\u3002" },
      { name: "radius", type: "number", defaultValue: "radii.card", description: "Continuous corner radius.", descriptionZh: "\u5706\u89D2\u534A\u5F84\u3002" }
    ],
    code: `import { Text } from "nsh";
import { ContextTintCard, GlassSurface } from "lucent-nsh/glass";

<GlassSurface radius="panel" padding={16}>
  <ContextTintCard hue={36} padding={14}>
    <Text class="font-medium text-foreground">Now Playing \xB7 Warm Amber Wash</Text>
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
    summaryZh: "\u9884\u7F6E\u900F\u660E\u6807\u9898\u680F\u3001Win11 Acrylic \u4E0E\u70B9\u51FB\u7A7F\u900F\uFF08box-none\uFF09\u7684\u65E0\u8FB9\u6846\u684C\u9762\u7A97\u53E3\u5305\u88C5\u5668\u3002",
    description: "Wraps `nsh/desktop`'s `<Window>` with transparent first-frame backgrounds, click-through ``box-none`` overlays, and automatic `inlineFallback` on Web/mobile/headless targets where secondary OS windows are unavailable.",
    descriptionZh: "\u5C01\u88C5 `nsh/desktop` \u7684 `<Window>`\uFF0C\u9884\u8BBE\u9996\u5E27\u900F\u660E\u753B\u5E03\u3001Win11 Acrylic \u6750\u8D28\u4E0E ``overlay`` \u70B9\u51FB\u7A7F\u900F\uFF0C\u5E76\u5728 Web/\u79FB\u52A8\u7AEF\u81EA\u52A8\u56DE\u9000\u4E3A\u5185\u8054\u6E32\u67D3\uFF08`inlineFallback`\uFF09\u3002",
    tokens: ["background", "radius-xl"],
    props: [
      { name: "id", type: "string", defaultValue: '"lucent-window"', description: "Stable desktop window identifier.", descriptionZh: "\u684C\u9762\u7A97\u53E3\u7A33\u5B9A ID\u3002" },
      { name: "kind", type: '"overlay" | "popup" | "panel" | "normal"', defaultValue: '"normal"', description: "Desktop window role (`overlay` is click-through across desktops).", descriptionZh: "\u7A97\u53E3\u89D2\u8272\uFF08`overlay` \u652F\u6301\u900F\u660E\u70B9\u51FB\u7A7F\u900F\uFF0C`popup` \u5931\u7126\u81EA\u52A8\u5173\u95ED\uFF09\u3002" },
      { name: "pointerEvents", type: "WindowPointerEvents", description: "Hit-testing policy (defaults to `box-none` for `overlay`).", descriptionZh: "\u70B9\u51FB\u7A7F\u900F\u7B56\u7565\uFF08`overlay` \u9ED8\u8BA4 `box-none`\uFF09\u3002" },
      { name: "backdrop", type: "Backdrop", description: "First-frame OS backdrop material (defaults to `popover` on Windows).", descriptionZh: "\u9996\u5E27 OS \u7A97\u53E3\u7EA7\u6A21\u7CCA\u6750\u8D28\u3002" },
      { name: "inlineFallback", type: "boolean", defaultValue: "true", description: "Render children inline when secondary OS windows are unavailable.", descriptionZh: "\u975E\u684C\u9762\u6216\u65E0\u5934\u73AF\u5883\u4E0B\u81EA\u52A8\u56DE\u9000\u4E3A\u5185\u8054\u6E32\u67D3\u3002" }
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
    summaryZh: "\u4E0E LucentProvider 360\xB0 \u8272\u76F8\u5B9E\u65F6\u8054\u52A8\u7684\u5F25\u6563\u591A\u5149\u7403\u58C1\u7EB8\u5BB9\u5668\u3002",
    description: "Uses `deriveBackdropMesh()` to synthesize harmonious dark-mode deep aurora orbs or light-mode pastel atmospheric washes directly from `seedHue`. Automatically collapses to solid high-contrast background in `contrast` mode.",
    descriptionZh: "\u57FA\u4E8E `deriveBackdropMesh()` \u4ECE `seedHue` \u52A8\u6001\u751F\u6210\u6697\u8272\u6DF1\u9083\u6781\u5149\u6216\u4EAE\u8272\u67D4\u548C\u4E91\u96FE\u80CC\u666F\uFF0C\u5728\u9AD8\u5BF9\u6BD4\u6A21\u5F0F\u4E0B\u81EA\u52A8\u6536\u675F\u4E3A\u7EAF\u8272\u65E0\u5E72\u6270\u5E95\u8272\u3002",
    tokens: ["background", "primary"],
    props: [
      { name: "mode", type: '"dark" | "light"', description: "Optional color mode override (defaults to LucentProvider).", descriptionZh: "\u53EF\u9009\u660E\u6697\u8986\u76D6\uFF08\u9ED8\u8BA4\u8DDF\u968F LucentProvider\uFF09\u3002" },
      { name: "seedHue", type: "number", description: "Optional hue override (defaults to LucentProvider).", descriptionZh: "\u53EF\u9009\u8272\u76F8\u8986\u76D6\uFF08\u9ED8\u8BA4\u8DDF\u968F LucentProvider\uFF09\u3002" },
      { name: "intensity", type: '"subtle" | "balanced" | "vivid"', defaultValue: '"balanced"', description: "Orb saturation and alpha strength.", descriptionZh: "\u5F25\u6563\u5149\u7403\u9971\u548C\u5EA6\u4E0E\u901A\u900F\u5F3A\u5EA6\u3002" }
    ],
    code: `import { Text } from "nsh";
import { BackdropWallpaper, GlassSurface } from "lucent-nsh/glass";

<BackdropWallpaper intensity="vivid" style={{ flex: 1, padding: 24 }}>
  <GlassSurface radius="panel" padding={20}>
    <Text class="text-sm text-foreground">Frosted Glass Over Dynamic Mesh</Text>
  </GlassSurface>
</BackdropWallpaper>`
  },
  // ---- VISUAL EFFECTS ----
  {
    slug: "spotlight-card",
    name: "SpotlightCard",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/spotlight-card.tsx",
    badge: "FX",
    summary: "Pointer-tracking specular radial light wash layered over a nested-safe GlassSurface.",
    summaryZh: "\u8DDF\u968F\u684C\u9762\u5149\u6807\u7684\u5F84\u5411\u9AD8\u5149\u8FFD\u5149\u6BDB\u73BB\u7483\u5361\u7247\uFF0C\u89E6\u5C4F\u4E0E\u4F4E\u52A8\u6548\u4E0B\u96F6\u5F00\u9500\u81EA\u52A8\u964D\u7EA7\u3002",
    description: "Tracks desktop pointer coordinates to project a hue-matched radial specular sheen across a `<GlassSurface>`. Respects `LucentProvider`'s `effectsConfig().spotlight`, disables itself on touch devices, and automatically turns off under `reduceMotion()` or `contrast` mode.",
    descriptionZh: "\u5728\u684C\u9762\u7AEF\u5B9E\u65F6\u8FFD\u8E2A\u5149\u6807\u4F4D\u7F6E\uFF0C\u5728 `<GlassSurface>` \u8868\u9762\u6E32\u67D3\u4E0E\u4E3B\u8272\u76F8\u5339\u914D\u7684\u5F84\u5411\u9AD8\u5149\u53CD\u5C04\u3002\u81EA\u52A8\u8BFB\u53D6 `effectsConfig().spotlight` \u4E3B\u9898\u914D\u7F6E\uFF0C\u5728\u89E6\u63A7\u8BBE\u5907\u3001`reduceMotion()` \u6216\u9AD8\u5BF9\u6BD4\u6A21\u5F0F\u4E0B\u96F6\u5F00\u9500\u5173\u95ED\u3002",
    tokens: ["primary", "card", "radius-lg"],
    props: [
      { name: "spotlightHue", type: "number", description: "Custom glare hue (defaults to active seedHue).", descriptionZh: "\u81EA\u5B9A\u4E49\u8FFD\u5149\u8272\u76F8\uFF08\u9ED8\u8BA4\u8DDF\u968F\u4E3B\u8272\u76F8\uFF09\u3002" },
      { name: "spotlightRadius", type: "number", defaultValue: "220", description: "Radial glare diameter in points.", descriptionZh: "\u8FFD\u5149\u5149\u6591\u534A\u5F84\uFF08pt\uFF09\u3002" },
      { name: "spotlightOpacity", type: "number", defaultValue: "0.24", description: "Peak sheen opacity (0..1; defaults to active effectsConfig.spotlight.intensity, 0.24 dark / 0.20 light in full pack).", descriptionZh: "\u9AD8\u5149\u5CF0\u503C\u900F\u660E\u5EA6\uFF080..1\uFF1B\u9ED8\u8BA4\u8DDF\u968F\u4E3B\u9898 effectsConfig.spotlight.intensity\uFF0C\u5168\u7279\u6548\u9884\u8BBE\u4E0B\u6697\u8272 0.24 / \u4EAE\u8272 0.20\uFF09\u3002" },
      { name: "disableSpotlight", type: "boolean", defaultValue: "false", description: "Disable glare while keeping glass surface.", descriptionZh: "\u4EC5\u5173\u95ED\u8FFD\u5149\u5E76\u4FDD\u7559\u6BDB\u73BB\u7483\u8868\u9762\u3002" }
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
    summaryZh: "\u7EAF UI \u7EBF\u7A0B\u65CB\u8F6C\u9AD8\u5149\u6D41\u5149\u8FB9\u6846\u5BB9\u5668\uFF0C\u96F6 JS \u5B9A\u65F6\u5668\uFF0C30Hz \u8282\u80FD\u9501\u5E27\u3002",
    description: "Drives a sweeping linear+radial specular light along a continuous squircle perimeter using NSH's native `spin` animation capped at `telemetryFrameRate`. Automatically collapses to a crisp static border under `reduceMotion()`, `calm`, or `contrast` mode.",
    descriptionZh: "\u5229\u7528 NSH \u539F\u751F UI \u7EBF\u7A0B `spin` \u52A8\u753B\u9A71\u52A8\u73AF\u7ED5\u8FDE\u7EED\u5706\u89D2\u7684\u6D41\u5149\u5149\u675F\uFF0C\u81EA\u52A8\u9075\u5FAA `effectsConfig().borderBeam` \u4E0E `telemetryFrameRate` \u9501\u5E27\u8282\u80FD\uFF0C\u5728\u51CF\u5C11\u52A8\u6548\u6216\u9AD8\u5BF9\u6BD4\u6A21\u5F0F\u4E0B\u6536\u675F\u4E3A\u6E05\u6670\u9759\u6001\u8FB9\u6846\u3002",
    tokens: ["primary", "border", "radius-lg"],
    props: [
      { name: "radius", type: "GlassRadiusPreset", defaultValue: '"card"', description: "Outer squircle corner radius.", descriptionZh: "\u5916\u6846\u5706\u89D2\u9884\u8BBE\u6216\u6570\u503C\u3002" },
      { name: "borderWidth", type: "number", defaultValue: "1.5", description: "Beam perimeter thickness in points.", descriptionZh: "\u6D41\u5149\u8FB9\u6846\u7C97\u7EC6\uFF08pt\uFF09\u3002" },
      { name: "durationMs", type: "number", defaultValue: "4600", description: "Full orbit period in milliseconds.", descriptionZh: "\u65CB\u8F6C\u4E00\u5468\u5468\u671F\uFF08\u6BEB\u79D2\uFF09\u3002" },
      { name: "beamHue", type: "number", description: "Custom beam hue (0..360\xB0).", descriptionZh: "\u81EA\u5B9A\u4E49\u6D41\u5149\u8272\u76F8\u3002" },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "Freeze animation to a static rim.", descriptionZh: "\u5173\u95ED\u65CB\u8F6C\u52A8\u753B\u5E76\u663E\u793A\u9759\u6001\u8FB9\u6846\u3002" }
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
    summaryZh: "\u4E0E 360\xB0 \u8272\u76F8\u8054\u52A8\u7684\u52A8\u6001\u6781\u5149\u80CC\u666F\u753B\u5E03\uFF0C\u5185\u7F6E 15Hz \u8D85\u4F4E\u529F\u8017\u547C\u5438\u5149\u6655\u3002",
    description: "Combines a dynamically derived multi-orb diffuse mesh with a slow, low-frequency breathing radial sheen (`animationFrameRate: 15`). Respects `effectsConfig().aurora` and automatically disables animation under reduced motion.",
    descriptionZh: "\u7ED3\u5408\u52A8\u6001\u591A\u5149\u7403\u5F25\u6563\u7F51\u683C\u4E0E 15Hz \u8D85\u4F4E\u9891 UI \u7EBF\u7A0B\u547C\u5438\u5149\u6655\uFF0C\u5B9E\u65F6\u8DDF\u968F\u5F53\u524D\u4E3B\u9898\u8272\u76F8\u4E0E `effectsConfig().aurora` \u5F3A\u5EA6\u8BBE\u7F6E\uFF0C\u4F4E\u52A8\u6548\u6216\u9AD8\u5BF9\u6BD4\u4E0B\u81EA\u52A8\u9759\u6B62\u3002",
    tokens: ["background", "primary"],
    props: [
      { name: "mode", type: '"dark" | "light"', description: "Override color mode.", descriptionZh: "\u53EF\u9009\u8986\u76D6\u6DF1\u6D45\u6A21\u5F0F\u3002" },
      { name: "seedHue", type: "number", description: "Override aurora hue seed.", descriptionZh: "\u8986\u76D6\u6781\u5149\u4E3B\u8272\u76F8\u3002" },
      { name: "intensity", type: '"subtle" | "balanced" | "vivid"', defaultValue: '"balanced"', description: "Visual vibrancy tier.", descriptionZh: "\u6781\u5149\u8272\u5F69\u9C9C\u8273\u5EA6\u6863\u4F4D\u3002" },
      { name: "animated", type: "boolean", defaultValue: "true", description: "Enable 15Hz breathing sheen.", descriptionZh: "\u5F00\u542F 15Hz \u547C\u5438\u5149\u6655\u52A8\u753B\u3002" }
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
    summaryZh: "UI \u7EBF\u7A0B\u6309\u538B\u7F29\u653E\uFF08`0.94`\uFF09\u3001\u60AC\u6D6E\u5FAE\u62AC\u4E0E\u6309\u538B\u5149\u6655\u7684\u5F39\u7C27\u89E6\u611F\u5305\u88C5\u5668\u3002",
    description: "Provides Lucent's signature tactile feedback across desktop and mobile without JS round-trips: spring compression on press, Android native ripple + desktop radial bloom, automatic touch `hitSlop`, and keyboard `focusVisibleStyle`.",
    descriptionZh: "\u5168\u7AEF\u4E00\u81F4\u7684\u5F39\u7C27\u89E6\u611F\u53CD\u9988\uFF1AUI \u7EBF\u7A0B\u77AC\u65F6\u6309\u538B\u7F29\u653E\u3001Android \u539F\u751F\u6D9F\u6F2A + \u684C\u9762\u7AEF\u5F84\u5411\u5149\u6655\u3001\u79FB\u52A8\u7AEF\u81EA\u52A8\u6269\u5145 `hitSlop` \u4EE5\u53CA\u952E\u76D8 `focusVisible` \u5916\u73AF\u3002",
    tokens: ["scale-active", "duration", "ring"],
    props: [
      { name: "pressScale", type: "number", defaultValue: "0.94", description: "Scale factor while pressed.", descriptionZh: "\u6309\u538B\u6001\u7F29\u653E\u7CFB\u6570\u3002" },
      { name: "ripple", type: "boolean", defaultValue: "true", description: "Enable radial bloom / Android ripple.", descriptionZh: "\u5F00\u542F\u6309\u538B\u5149\u6655\u4E0E\u539F\u751F\u6D9F\u6F2A\u3002" },
      { name: "hoverLift", type: "number", defaultValue: "0", description: "Desktop hover vertical translate in pt (e.g. -2).", descriptionZh: "\u684C\u9762\u7AEF\u60AC\u6D6E\u7EB5\u8F74\u4F4D\u79FB\uFF08\u5982 -2pt\uFF09\u3002" },
      { name: "hoverBackground", type: "string", description: "Optional hover background override.", descriptionZh: "\u53EF\u9009\u60AC\u6D6E\u6001\u80CC\u666F\u8272\u3002" },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "Disable pointer interaction.", descriptionZh: "\u7981\u7528\u4EA4\u4E92\u53CD\u9988\u3002" }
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
  // ---- DESKTOP SHELL ----
  {
    slug: "island-bar",
    name: "IslandBar & GlassIsland",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/island-bar.tsx",
    badge: "Shell",
    summary: "Floating multi-island taskbar container (`box-none` click-through) and 44pt pill islands.",
    summaryZh: "\u652F\u6301\u7A7A\u9699\u70B9\u51FB\u7A7F\u900F\uFF08`box-none`\uFF09\u7684\u60AC\u6D6E\u591A\u6D6E\u5C9B\u4EFB\u52A1\u680F\u4E0E 44pt \u80F6\u56CA\u73BB\u7483\u5C9B\u3002",
    description: '`IslandBar` lays out child `<GlassIsland>` pills horizontally with click-through empty gaps (`pointerEvents: "box-none"`). Each `<GlassIsland>` uses `surfaceRole="island"` (44pt tall, pill radius, hover lift `-2pt`, optional `circular` 44\xD744 mode and `active` specular rim).',
    descriptionZh: '`IslandBar` \u6A2A\u5411\u6392\u5E03\u591A\u4E2A `<GlassIsland>` \u6D6E\u5C9B\u4E14\u7A7A\u9699\u652F\u6301\u70B9\u51FB\u7A7F\u900F\uFF1B\u6BCF\u4E2A `<GlassIsland>` \u91C7\u7528 `surfaceRole="island"`\uFF08\u56FA\u5B9A 44pt \u9AD8\u5EA6\u3001`-2pt` \u60AC\u6D6E\u5FAE\u62AC\uFF0C\u652F\u6301 `circular` \u5706\u5F62\u5C9B\u4E0E `active` \u9AD8\u5149\u8FB9\u6846\uFF09\u3002',
    tokens: ["card", "border", "radius-xl"],
    supportsPlatformSim: true,
    props: [
      { name: "gap", type: "number", defaultValue: "8", description: "`IslandBar` horizontal gap between islands in points.", descriptionZh: "`IslandBar` \u6D6E\u5C9B\u4E4B\u95F4\u7684\u6C34\u5E73\u95F4\u8DDD\uFF08pt\uFF09\u3002" },
      { name: "active", type: "boolean", defaultValue: "false", description: "`GlassIsland` highlights specular rim when its panel is active.", descriptionZh: "`GlassIsland` \u6FC0\u6D3B\u6001\u9AD8\u5149\u8FB9\u6846\u3002" },
      { name: "circular", type: "boolean", defaultValue: "false", description: "`GlassIsland` 44\xD744 circular pill mode (e.g. quota ring).", descriptionZh: "`GlassIsland` 44\xD744 \u5706\u5F62\u7D27\u51D1\u6A21\u5F0F\u3002" },
      { name: "onPress", type: "() => void", description: "`GlassIsland` click handler (adds tactile press & hover lift).", descriptionZh: "`GlassIsland` \u70B9\u51FB\u56DE\u8C03\uFF08\u81EA\u52A8\u542F\u7528\u89E6\u611F\u4E0E\u5FAE\u62AC\uFF09\u3002" }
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
    summaryZh: "\u57FA\u4E8E\u539F\u751F `sharedBounds` \u7684\u7075\u52A8\u5B9E\u65F6\u6D3B\u52A8\u80F6\u56CA\uFF0C\u70B9\u51FB\u5E73\u6ED1\u53D8\u5F62\u5C55\u5F00\u4E3A\u60AC\u6D6E\u6BDB\u73BB\u7483\u9762\u677F\u3002",
    description: "Pass `collapsed` pill content and `panel` expanded content with controlled `expanded` + `onExpandedChange`. Also exports `<DynamicPillTrigger>` and `<DynamicPillPanel>` for split placement inside `<IslandBar>`.",
    descriptionZh: "\u901A\u8FC7 `collapsed` \u4E0E `panel` \u5206\u522B\u58F0\u660E\u7D27\u51D1\u80F6\u56CA\u4E0E\u5C55\u5F00\u9762\u677F\u5185\u5BB9\uFF0C\u914D\u5408 `expanded` + `onExpandedChange` \u5B9E\u73B0\u539F\u751F UI \u7EBF\u7A0B\u5BB9\u5668\u53D8\u5F62\uFF1B\u4EA6\u63D0\u4F9B `<DynamicPillTrigger>` \u4E0E `<DynamicPillPanel>` \u62C6\u5206\u7EC4\u5408\u3002",
    tokens: ["primary", "card", "radius-xl"],
    props: [
      { name: "expanded", type: "boolean", description: "Controlled expanded/collapsed state.", descriptionZh: "\u53D7\u63A7\u5C55\u5F00/\u6536\u8D77\u72B6\u6001\u3002" },
      { name: "onExpandedChange", type: "(expanded: boolean) => void", description: "Invoked when user toggles the pill.", descriptionZh: "\u5C55\u5F00\u72B6\u6001\u5207\u6362\u56DE\u8C03\u3002" },
      { name: "collapsed", type: "JSX.Element", description: "Compact pill content rendered when collapsed.", descriptionZh: "\u6536\u8D77\u6001\u663E\u793A\u7684\u7D27\u51D1\u80F6\u56CA\u5185\u5BB9\u3002" },
      { name: "panel", type: "JSX.Element", description: "Full glass panel content rendered when expanded.", descriptionZh: "\u5C55\u5F00\u6001\u663E\u793A\u7684\u5B8C\u6574\u9762\u677F\u5185\u5BB9\u3002" },
      { name: "panelWidth", type: "number", defaultValue: "440", description: "Expanded panel width in points.", descriptionZh: "\u5C55\u5F00\u6001\u9762\u677F\u5BBD\u5EA6\uFF08pt\uFF09\u3002" },
      { name: "morphKey", type: "string", description: "Optional shared bounds key for native container morph.", descriptionZh: "\u53EF\u9009\u539F\u751F `sharedBounds` \u5BB9\u5668\u53D8\u5F62\u952E\u3002" }
    ],
    code: `import { signal, Text, View } from "nsh";
import { DynamicPill } from "lucent-nsh/shell";

const open = signal(false);

<DynamicPill
  expanded={open()}
  onExpandedChange={(next) => open.set(next)}
  panelWidth={360}
  collapsed={<Text class="text-xs font-medium text-foreground">\u25CF Building release \xB7 84%</Text>}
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
    summaryZh: "\u5E26\u4F59\u5F26\u8870\u51CF\u60AC\u6D6E\u653E\u5927\u3001\u542F\u52A8\u5F39\u8DF3\u52A8\u753B\u4E0E\u8FD0\u884C\u6307\u793A\u70B9\u7684\u6BDB\u73BB\u7483\u684C\u9762\u5E94\u7528 Dock \u680F\u3002",
    description: "Renders a floating glass pill dock accepting `apps` (`DockAppItem[]` with built-in Fluent app icons, `LucentIconName`, image URI, or custom JSX), optional leading Start button (`onStartPress`), and smooth cursor-distance magnification.",
    descriptionZh: "\u63A5\u6536 `apps`\uFF08\u652F\u6301\u5185\u7F6E Fluent \u5E94\u7528\u56FE\u6807\u3001`LucentIconName`\u3001\u81EA\u5B9A\u4E49\u56FE\u7247\u6216 JSX\uFF09\u3001\u53EF\u9009\u5DE6\u4FA7 Start \u542F\u52A8\u6309\u94AE\uFF08`onStartPress`\uFF09\uFF0C\u5E76\u5728\u684C\u9762\u7AEF\u6839\u636E\u6307\u9488\u8DDD\u79BB\u5E73\u6ED1\u8BA1\u7B97\u4F59\u5F26\u653E\u5927\u4E0E\u4E0A\u62AC\u3002",
    tokens: ["primary", "card", "radius-xl"],
    props: [
      { name: "apps", type: "readonly DockAppItem[]", description: "Dock items (`{ id, name, icon, running?, active? }`).", descriptionZh: "\u5E94\u7528\u5217\u8868\uFF08\u6BCF\u9879\u542B `id`/`name`/`icon`/`running`/`active`\uFF09\u3002" },
      { name: "onAppPress", type: "(app: DockAppItem) => void", description: "Called when a dock app icon is clicked.", descriptionZh: "\u70B9\u51FB\u5E94\u7528\u56FE\u6807\u56DE\u8C03\u3002" },
      { name: "onStartPress", type: "() => void", description: "Optional leading Start/Launcher button handler.", descriptionZh: "\u53EF\u9009\u5DE6\u4FA7\u542F\u52A8\u83DC\u5355\u6309\u94AE\u56DE\u8C03\u3002" },
      { name: "startActive", type: "boolean", defaultValue: "false", description: "Highlights the leading Start button.", descriptionZh: "\u5DE6\u4FA7\u542F\u52A8\u6309\u94AE\u6FC0\u6D3B\u72B6\u6001\u3002" }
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
    summaryZh: "macOS 26 / Linear \u98CE\u683C\u60AC\u6D6E\u80F6\u56CA\u6BDB\u73BB\u7483\u4E0A\u4E0B\u6587\u5DE5\u5177\u680F\uFF0C\u9002\u7528\u4E8E\u753B\u5E03\u4E0E\u7F16\u8F91\u5668\u3002",
    description: 'Pairs `GlassSurface` (`radius="pill"`, `allowNestedBlur` defaulting to `true`) with `<FloatingToolbarItem>` buttons (requiring `icon`, optional `label` / `shortcut` / `active`) and `<FloatingToolbarSeparator>`.',
    descriptionZh: "\u57FA\u4E8E `GlassSurface` \u80F6\u56CA\u6D6E\u5C9B\u6784\u5EFA\uFF08\u9ED8\u8BA4 `allowNestedBlur: true` \u4FBF\u4E8E\u6D6E\u4E8E\u753B\u5E03\u4E0A\u65B9\uFF09\uFF0C\u642D\u914D `<FloatingToolbarItem>`\uFF08\u5FC5\u586B `icon`\uFF0C\u53EF\u9009 `label`/`shortcut`/`active`\uFF09\u4E0E\u6781\u7EC6\u5206\u9694\u7EBF\u3002",
    tokens: ["primary", "accent", "border"],
    props: [
      { name: "orientation", type: '"horizontal" | "vertical"', defaultValue: '"horizontal"', description: "`FloatingToolbar` layout axis.", descriptionZh: "\u6C34\u5E73\u6216\u5782\u76F4\u6392\u5E03\u65B9\u5411\u3002" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "true", description: "Keep live backdrop blur when floating over another GlassSurface.", descriptionZh: "\u6D6E\u4E8E\u5176\u4ED6\u6BDB\u73BB\u7483\u4E4B\u4E0A\u65F6\u662F\u5426\u4FDD\u7559\u5B9E\u65F6\u6A21\u7CCA\u3002" },
      { name: "icon", type: "IconSource", description: "`FloatingToolbarItem` required icon (Lucent name, image, or JSX).", descriptionZh: "`FloatingToolbarItem` \u5FC5\u586B\u56FE\u6807\u3002" },
      { name: "label", type: "string", description: "`FloatingToolbarItem` optional visible label beside the icon.", descriptionZh: "`FloatingToolbarItem` \u53EF\u9009\u6587\u5B57\u6807\u7B7E\u3002" },
      { name: "shortcut", type: "string", description: "`FloatingToolbarItem` optional inline keycap hint (e.g. `\u2318K`).", descriptionZh: "`FloatingToolbarItem` \u53EF\u9009\u5FEB\u6377\u952E\u63D0\u793A\u3002" }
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
  <FloatingToolbarItem icon="command" label="Export" shortcut="\u2318E" onPress={() => {}} />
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
    summaryZh: "\u53EF\u6298\u53E0\u4E3A\u56FE\u6807\u8F68\u7684\u684C\u9762\u7EA7\u6BDB\u73BB\u7483\u4FA7\u8FB9\u5BFC\u822A\u680F\uFF0C\u652F\u6301\u5206\u7EC4\u3001\u5FBD\u6807\u4E0E\u5934\u5C3E\u63D2\u69FD\u3002",
    description: 'Built on `GlassSurface` (defaults to `surfaceRole="floating"`; pass `surfaceRole="behind-window"` for desktop Mica/HUD sidebars), accepting either grouped `sections` or a flat `items` list (each item requires `id`, `label`, and `icon`). Toggle `collapsed` to smoothly shrink to a 62pt icon rail.',
    descriptionZh: '\u57FA\u4E8E `GlassSurface` \u6784\u5EFA\uFF08\u9ED8\u8BA4 `surfaceRole="floating"`\uFF0C\u684C\u9762 Mica/HUD \u4FA7\u680F\u53EF\u8BBE\u4E3A `"behind-window"`\uFF09\uFF0C\u652F\u6301\u5206\u7EC4 `sections` \u6216\u6241\u5E73 `items`\uFF08\u6BCF\u9879\u5FC5\u586B `id`/`label`/`icon`\uFF09\uFF0C\u53EF\u901A\u8FC7 `collapsed` \u4E00\u952E\u6298\u53E0\u4E3A 62pt \u7D27\u51D1\u56FE\u6807\u8F68\u3002',
    tokens: ["sidebar", "sidebar-accent", "sidebar-border"],
    supportsPlatformSim: true,
    props: [
      { name: "sections", type: "readonly GlassSidebarSection[]", description: "Grouped navigation sections (`{ title?, items }`).", descriptionZh: "\u5206\u7EC4\u5BFC\u822A\u914D\u7F6E\uFF08\u6BCF\u9879\u542B `id`/`label`/`icon`/`badge`\uFF09\u3002" },
      { name: "items", type: "readonly GlassSidebarNavItem[]", description: "Convenience flat item list when sections aren't needed.", descriptionZh: "\u5355\u7EC4\u6241\u5E73\u5BFC\u822A\u9879\u5217\u8868\uFF08`sections` \u7684\u7B80\u5199\uFF09\u3002" },
      { name: "activeId", type: "string", description: "Active navigation item ID.", descriptionZh: "\u5F53\u524D\u6FC0\u6D3B\u83DC\u5355\u9879 ID\u3002" },
      { name: "onSelect", type: "(id: string) => void", description: "Invoked when a sidebar item is clicked.", descriptionZh: "\u70B9\u51FB\u83DC\u5355\u9879\u65F6\u7684\u9009\u4E2D\u56DE\u8C03\u3002" },
      { name: "width", type: "number", defaultValue: "228", description: "Expanded sidebar width in points.", descriptionZh: "\u5C55\u5F00\u6001\u5BBD\u5EA6\uFF08pt\uFF09\u3002" },
      { name: "collapsed", type: "boolean", defaultValue: "false", description: "Collapse into a compact 62pt icon-only rail.", descriptionZh: "\u6298\u53E0\u4E3A 62pt \u7EAF\u56FE\u6807\u5BFC\u822A\u8F68\u3002" }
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
    summaryZh: "\u63A7\u5236\u4E2D\u5FC3\u98CE\u683C\u7684\u89E6\u611F\u5F00\u5173\u78C1\u8D34\uFF08\u652F\u6301 `lg` \u6A2A\u5411\u5BBD\u5361\u4E0E `sm` \u7D27\u51D1\u65B9\u5757\u4E24\u79CD\u5C3A\u5BF8\uFF09\u3002",
    description: "Wraps `nsh/base` `Toggle` with Lucent tactile feedback, WCAG-verified active foreground contrast, circular icon badge, optional subtitle (`lg`), and optional right chevron.",
    descriptionZh: "\u57FA\u4E8E `nsh/base` `Toggle` \u5C01\u88C5\uFF0C\u652F\u6301 ``lg``\uFF082\xD72 \u5BBD\u5361\u5E26\u526F\u6807\u9898\u4E0E\u7BAD\u5934\uFF09\u4E0E ``sm``\uFF082\xD74 \u7D27\u51D1\u65B9\u5757\uFF09\u4E24\u79CD\u5F62\u6001\uFF0C\u6FC0\u6D3B\u6001\u81EA\u52A8\u4FDD\u8BC1 WCAG AA \u6587\u5B57\u5BF9\u6BD4\u5EA6\u3002",
    tokens: ["primary", "primary-foreground", "secondary"],
    props: [
      { name: "size", type: '"lg" | "sm"', defaultValue: '"sm"', description: "`lg` horizontal card or `sm` compact vertical tile.", descriptionZh: "`lg` \u6A2A\u5411\u63A7\u5236\u5361\u6216 `sm` \u7D27\u51D1\u7AD6\u6392\u78C1\u8D34\u3002" },
      { name: "icon", type: "IconSource", description: "Required icon (`LucentIconName`, image, or JSX).", descriptionZh: "\u5FC5\u586B\u56FE\u6807\u6E90\u3002" },
      { name: "title", type: "string", description: "Primary tile label.", descriptionZh: "\u78C1\u8D34\u4E3B\u6807\u9898\u3002" },
      { name: "subtitle", type: "string", description: "Secondary live status text (shown in `lg` size).", descriptionZh: "\u5B9E\u65F6\u526F\u6807\u9898\u72B6\u6001\uFF08`lg` \u5C3A\u5BF8\u663E\u793A\uFF09\u3002" },
      { name: "active", type: "boolean", defaultValue: "false", description: "Controlled toggled on/off state.", descriptionZh: "\u53D7\u63A7\u6FC0\u6D3B\u72B6\u6001\u3002" },
      { name: "showChevron", type: "boolean", defaultValue: "true", description: "Show trailing disclosure chevron in `lg` size.", descriptionZh: "\u5728 `lg` \u5C3A\u5BF8\u53F3\u4FA7\u663E\u793A\u5C55\u5F00\u7BAD\u5934\u3002" },
      { name: "onChange", type: "(active: boolean) => void", description: "Toggle change callback.", descriptionZh: "\u5F00\u5173\u72B6\u6001\u53D8\u5316\u56DE\u8C03\u3002" }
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
    summaryZh: "38pt \u7C97\u80F6\u56CA\u63A7\u5236\u4E2D\u5FC3\u6ED1\u5757\uFF0C\u5185\u7F6E\u56FE\u6807\u3001\u5C0F\u6570\u6B65\u957F\u91CF\u5316\u4E0E\u5B8C\u6574\u952E\u76D8\u65E0\u969C\u788D\u3002",
    description: "Wraps `nsh/base` `Slider` in a thick tactile frosted capsule track with leading `IconSource`, live percentage readout, and clean decimal quantization for fractional steps (e.g. `step={0.1}`).",
    descriptionZh: "\u57FA\u4E8E `nsh/base` `Slider` \u5C01\u88C5\u7684 38pt \u7C97\u80F6\u56CA\u6ED1\u5757\uFF0C\u652F\u6301 `IconSource` \u524D\u7F6E\u56FE\u6807\u3001\u767E\u5206\u6BD4\u8BFB\u6570\u4E0E\u5C0F\u6570\u6B65\u957F\u9632\u6D6E\u70B9\u8BEF\u5DEE\u91CF\u5316\u3002",
    tokens: ["slider-track", "slider-range", "radius-xl"],
    props: [
      { name: "value", type: "number", description: "Current slider value within `[min, max]`.", descriptionZh: "\u5F53\u524D\u6570\u503C\uFF08\u8303\u56F4 `[min, max]`\uFF09\u3002" },
      { name: "min", type: "number", defaultValue: "0", description: "Minimum value.", descriptionZh: "\u6700\u5C0F\u503C\u3002" },
      { name: "max", type: "number", defaultValue: "100", description: "Maximum value.", descriptionZh: "\u6700\u5927\u503C\u3002" },
      { name: "step", type: "number", defaultValue: "1", description: "Step increment (supports decimals like `0.1`).", descriptionZh: "\u6B65\u957F\uFF08\u652F\u6301\u5C0F\u6570\u5982 `0.1`\uFF09\u3002" },
      { name: "icon", type: "IconSource", description: "Required leading icon inside the filled capsule.", descriptionZh: "\u5FC5\u586B\u524D\u7F6E\u56FE\u6807\u3002" },
      { name: "accessibilityLabel", type: "string", description: "Required screen-reader label.", descriptionZh: "\u5FC5\u586B\u65E0\u969C\u788D\u540D\u79F0\u3002" },
      { name: "onChange", type: "(value: number) => void", description: "Value change callback.", descriptionZh: "\u6570\u503C\u53D8\u5316\u56DE\u8C03\u3002" },
      { name: "showPercentage", type: "boolean", defaultValue: "true", description: "Display live percentage readout at right edge.", descriptionZh: "\u662F\u5426\u5728\u53F3\u4FA7\u663E\u793A\u767E\u5206\u6BD4\u8BFB\u6570\u3002" }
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
    summaryZh: "\u57FA\u4E8E\u539F\u751F 2D Canvas \u7684\u5355/\u53CC\u540C\u5FC3\u5706\u73AF\uFF08`0..1`\uFF09\u3001\u5B9E\u65F6\u6CE2\u5F62\u5FAE\u56FE\u4E0E 7 \u65E5\u6D3B\u8DC3\u5EA6\u70ED\u529B\u6761\u3002",
    description: "Zero-dependency native `<Canvas>` telemetry widgets designed for taskbar islands and dashboards: `TelemetryRing` supports single or concentric dual arcs (`value` and `innerValue` in `0..1`), `Sparkline` renders live series (`values`), and `ActivityHeatmap` paints 0..4 intensity cells (`levels`).",
    descriptionZh: "\u96F6\u7B2C\u4E09\u65B9\u56FE\u8868\u4F9D\u8D56\u7684\u539F\u751F 2D Canvas \u9065\u6D4B\u4E09\u4EF6\u5957\uFF1A`TelemetryRing` \u652F\u6301\u5355\u73AF/\u53CC\u73AF\uFF08`value` \u4E0E `innerValue` \u53D6\u503C `0..1`\uFF09\uFF0C`Sparkline` \u7ED8\u5236\u6CE2\u5F62\u5E8F\u5217\uFF08`values`\uFF09\uFF0C`ActivityHeatmap` \u7ED8\u5236 0..4 \u7EA7\u70ED\u529B\u65B9\u683C\uFF08`levels`\uFF09\u3002",
    tokens: ["chart-1", "chart-2", "chart-3", "primary"],
    props: [
      { name: "value", type: "number", description: "`TelemetryRing` outer ring fraction (`0..1`).", descriptionZh: "`TelemetryRing` \u5916\u73AF\u8FDB\u5EA6\u6BD4\u4F8B\uFF08`0..1`\uFF09\u3002" },
      { name: "innerValue", type: "number", description: "`TelemetryRing` optional concentric inner ring fraction (`0..1`).", descriptionZh: "`TelemetryRing` \u53EF\u9009\u5185\u73AF\u6BD4\u4F8B\uFF08`0..1`\uFF0C\u5982 AI \u5468/\u65E5\u53CC\u914D\u989D\uFF09\u3002" },
      { name: "size", type: "number", defaultValue: "22", description: "`TelemetryRing` diameter in points.", descriptionZh: "`TelemetryRing` \u76F4\u5F84\uFF08pt\uFF09\u3002" },
      { name: "tone", type: '"accent" | "good" | "warn" | "bad"', defaultValue: '"accent"', description: "`TelemetryRing` semantic stroke color.", descriptionZh: "`TelemetryRing` \u8BED\u4E49\u8272\u6863\u4F4D\u3002" },
      { name: "values", type: "readonly number[]", description: "`Sparkline` normalized waveform points (`0..100`).", descriptionZh: "`Sparkline` \u6CE2\u5F62\u6570\u7EC4\uFF08`0..100`\uFF09\u3002" },
      { name: "levels", type: "readonly number[]", description: "`ActivityHeatmap` intensity levels (`0..4`) per day cell.", descriptionZh: "`ActivityHeatmap` \u6BCF\u65E5\u6D3B\u8DC3\u7B49\u7EA7\u6570\u7EC4\uFF08`0..4`\uFF09\u3002" }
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
    summaryZh: "\u6309\u4E13\u8F91\u5C01\u9762 `artworkHue` \u81EA\u52A8\u8FDB\u884C\u5C40\u90E8\u73AF\u5883\u5FAE\u67D3\u7684\u6BDB\u73BB\u7483\u97F3\u4E50\u64AD\u653E\u5361\u7247\u3002",
    description: "Combines `ContextTintCard` with WCAG-verified artwork-accent scrubber (`nsh/base` `Slider`) and prev/play-pause/next transport buttons.",
    descriptionZh: "\u7ED3\u5408 `ContextTintCard`\u3001\u4E13\u8F91\u4E3B\u8272\u8FDB\u5EA6\u6761\u4E0E\u64AD\u653E\u63A7\u5236\u6309\u94AE\uFF0C\u8BA9\u4E13\u8F91\u6C1B\u56F4\u8272\u5F69\u6E17\u900F\u5361\u7247\u7684\u540C\u65F6\u4FDD\u6301\u6807\u9898\u548C\u8FDB\u5EA6\u65F6\u95F4\u6233\u6E05\u6670\u53EF\u8BFB\u3002",
    tokens: ["card", "primary", "foreground"],
    props: [
      { name: "track", type: "MediaTrack", description: "`{ title, artist, durationSec, artworkHue, artworkGradient }`.", descriptionZh: "\u66F2\u76EE\u5BF9\u8C61\uFF08\u542B\u6807\u9898\u3001\u6B4C\u624B\u3001\u603B\u65F6\u957F\u79D2\u3001\u5C01\u9762\u4E3B\u8272\u76F8\u4E0E\u6E10\u53D8\uFF09\u3002" },
      { name: "elapsedSec", type: "number", description: "Current playback position in seconds.", descriptionZh: "\u5F53\u524D\u5DF2\u64AD\u653E\u79D2\u6570\u3002" },
      { name: "playing", type: "boolean", description: "Whether playback is active.", descriptionZh: "\u5F53\u524D\u64AD\u653E/\u6682\u505C\u72B6\u6001\u3002" },
      { name: "onTogglePlay", type: "() => void", description: "Required play/pause button callback.", descriptionZh: "\u5FC5\u586B\u64AD\u653E/\u6682\u505C\u5207\u6362\u56DE\u8C03\u3002" },
      { name: "onSeek", type: "(seconds: number) => void", description: "Optional scrub seek handler.", descriptionZh: "\u53EF\u9009\u62D6\u52A8\u8FDB\u5EA6\u6761\u56DE\u8C03\u3002" },
      { name: "onPrev / onNext", type: "() => void", description: "Optional previous/next track handlers.", descriptionZh: "\u53EF\u9009\u4E0A\u4E00\u9996/\u4E0B\u4E00\u9996\u56DE\u8C03\u3002" }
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
    summary: "Compact keyboard shortcut hint footer (`[Enter] Paste \xB7 [Ctrl+P] Keep \xB7 [Esc] Close`).",
    summaryZh: "\u8F7B\u91CF\u684C\u9762\u5FEB\u6377\u952E\u63D0\u793A\u5E95\u680F\uFF08\u5982 `[Enter] Paste \xB7 [Ctrl+P] Keep \xB7 [Esc] Close`\uFF09\u3002",
    description: "Zero-dependency footer bar for launchers, clipboard managers, and command palettes showing styled keycaps paired with action labels and an optional trailing status readout.",
    descriptionZh: "\u9762\u5411\u542F\u52A8\u5668\u3001\u526A\u8D34\u677F\u548C\u547D\u4EE4\u9762\u677F\u7684\u96F6\u4F9D\u8D56\u5FEB\u6377\u952E\u5E95\u680F\uFF0C\u5C55\u793A\u952E\u5E3D\u63D0\u793A\u4E0E\u53F3\u4FA7\u53EF\u9009\u72B6\u6001\u6587\u672C\u3002",
    tokens: ["kbd", "border", "muted-foreground"],
    props: [
      { name: "hints", type: "readonly KeycapHint[]", description: "Array of `{ keys: string; label: string }` shortcut hints.", descriptionZh: "\u5FEB\u6377\u952E\u5217\u8868\uFF08\u6BCF\u9879\u542B `keys` \u4E0E `label`\uFF09\u3002" },
      { name: "trailing", type: "string", description: "Optional right-aligned status label (e.g. item count).", descriptionZh: "\u53EF\u9009\u53F3\u4FA7\u72B6\u6001\u6587\u672C\uFF08\u5982\u6761\u76EE\u8BA1\u6570\uFF09\u3002" }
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
    summaryZh: "\u7D27\u51D1\u684C\u9762 7 \u65E5\u5468\u5386\u6761\uFF08\u542B\u65E5\u7A0B\u5706\u70B9\u4E0E\u5207\u5468\u7BAD\u5934\uFF09\u4EE5\u53CA\u53EF\u5173\u95ED\u7684\u65E5\u7A0B\u6761 `AgendaRow`\u3002",
    description: "Built for desktop HUDs and HomeHub dashboards: `WeekCalendar` renders a 7-column selectable day strip with tabular numerals and optional localized `dayLabels`, paired with `AgendaRow` items featuring a 3pt vertical accent bar.",
    descriptionZh: "\u4E13\u4E3A\u684C\u9762\u4E2D\u63A7\u53F0\u8BBE\u8BA1\u7684\u8F7B\u91CF\u5468\u5386\u4E0E\u65E5\u7A0B\u6761\uFF1A`WeekCalendar` \u652F\u6301\u9009\u4E2D\u9AD8\u4EAE\u3001\u4E8B\u4EF6\u63D0\u793A\u70B9\u4E0E\u591A\u8BED\u8A00\u661F\u671F\u540D\uFF1B`AgendaRow` \u63D0\u4F9B 3pt \u4E3B\u9898\u7AD6\u6761\u3001\u7B49\u5BBD\u65F6\u95F4\u4E0E\u5FEB\u6377\u5173\u95ED\u3002",
    tokens: ["primary", "accent", "muted-foreground"],
    props: [
      { name: "monthLabel", type: "string", description: "`WeekCalendar` heading (e.g. `April 2026`).", descriptionZh: "`WeekCalendar` \u6708\u4EFD\u6807\u9898\u3002" },
      { name: "days", type: "readonly WeekDayCell[]", description: "7 day cells (`{ day, label, eventDots? }`).", descriptionZh: "7 \u5929\u6570\u636E\u6570\u7EC4\uFF08\u542B\u65E5\u671F\u3001\u6807\u7B7E\u4E0E\u4E8B\u4EF6\u70B9\u6570\uFF09\u3002" },
      { name: "selectedDay", type: "number", description: "Currently selected day number.", descriptionZh: "\u5F53\u524D\u9009\u4E2D\u7684\u65E5\u671F\u6570\u5B57\u3002" },
      { name: "onSelectDay", type: "(day: number) => void", description: "Day selection callback.", descriptionZh: "\u70B9\u51FB\u65E5\u671F\u7684\u56DE\u8C03\u3002" },
      { name: "onPrevWeek / onNextWeek", type: "() => void", description: "Optional week navigation arrows.", descriptionZh: "\u53EF\u9009\u4E0A/\u4E0B\u4E00\u5468\u5207\u6362\u56DE\u8C03\u3002" }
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
  // ---- RECIPES ----
  {
    slug: "quick-settings-panel",
    name: "QuickSettingsPanel",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/quick-settings.tsx",
    badge: "Recipe",
    summary: "Complete Control Center recipe combining 2\xD72 QuickTile, Brightness/Volume PillSliders, and 2\xD74 toggles.",
    summaryZh: "\u878D\u5408 2\xD72 \u5927\u78C1\u8D34\u3001\u4EAE\u5EA6/\u97F3\u91CF\u7C97\u80F6\u56CA\u6ED1\u5757\u30012\xD74 \u5C0F\u5F00\u5173\u4E0E\u7535\u91CF\u5E95\u680F\u7684\u5B8C\u6574\u63A7\u5236\u4E2D\u5FC3\u914D\u65B9\u3002",
    description: "Demonstrates how Lucent's desktop shell widgets (`QuickTile`, `PillSlider`) and official `nsh-ui` `Button` compose cleanly inside a single frosted `<GlassSurface>`, including live Dark Mode and Calm Motion toggles.",
    descriptionZh: "\u5C55\u793A `QuickTile`\u3001`PillSlider` \u4E0E\u5B98\u65B9 `nsh-ui` \u6309\u94AE\u5728\u5355\u4E2A `<GlassSurface>` \u4E2D\u7684\u771F\u5B9E\u534F\u540C\uFF0C\u5185\u7F6E\u5B9E\u65F6\u7684\u660E\u6697\u5207\u6362\u4E0E\u4F4E\u52A8\u6548\u5F00\u5173\u3002",
    tokens: ["card", "primary", "slider-range", "switch-checked"],
    supportsPlatformSim: true,
    props: [
      { name: "onNotify", type: "(message: string) => void", description: "Optional toast/status notification callback.", descriptionZh: "\u53EF\u9009\u72B6\u6001\u63D0\u793A\u56DE\u8C03\uFF08\u89E6\u53D1\u901A\u77E5\u53CD\u9988\uFF09\u3002" }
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
    summaryZh: "Raycast / \u5F00\u59CB\u83DC\u5355\u98CE\u683C\u6BDB\u73BB\u7483\u542F\u52A8\u5668\uFF0C\u652F\u6301\u5E94\u7528\u8FC7\u6EE4\u4E0E\u65E0 `eval` \u5B89\u5168\u56DB\u5219\u8868\u8FBE\u5F0F\u8BA1\u7B97\u3002",
    description: "Built on `GlassSurface` + `nsh-ui` (`InputGroup`, `Input`, `Avatar`, `Button`) + safe `evaluateSimpleArithmetic()` math bar. Pass an `apps` array (`LauncherApp[]`) and handle `onLaunchApp`.",
    descriptionZh: "\u7ED3\u5408 `GlassSurface` \u4E0E `nsh-ui`\uFF08`InputGroup`/`Input`/`Avatar`/`Button`\uFF09\u4EE5\u53CA\u5B89\u5168\u7B97\u672F\u5F15\u64CE\uFF0C\u8F93\u5165\u5982 `(128 * 3) / 4` \u5373\u65F6\u663E\u793A\u7ED3\u679C\u3002",
    tokens: ["dialog", "input-background", "kbd", "primary"],
    supportsPlatformSim: true,
    props: [
      { name: "apps", type: "readonly LauncherApp[]", description: "Required searchable app items (`{ id, name, icon, pinned? }`).", descriptionZh: "\u5FC5\u586B\u53EF\u68C0\u7D22\u7684\u5E94\u7528\u5217\u8868\uFF08\u6BCF\u9879\u542B `id`/`name`/`icon`/`pinned`\uFF09\u3002" },
      { name: "userName", type: "string", defaultValue: '"Ada Nowak"', description: "Footer account display name.", descriptionZh: "\u5E95\u90E8\u8D26\u6237\u540D\u79F0\u3002" },
      { name: "onLaunchApp", type: "(app: LauncherApp) => void", description: "Called when an app item is launched.", descriptionZh: "\u542F\u52A8\u5E94\u7528\u56DE\u8C03\u3002" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional notification callback.", descriptionZh: "\u53EF\u9009\u6D88\u606F\u901A\u77E5\u56DE\u8C03\u3002" }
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
    summaryZh: "\u96C6\u6210\u95EE\u5019\u65F6\u949F\u3001\u5468\u5386\u3001\u65E5\u7A0B\u3001\u4E13\u8F91\u67D3\u8272\u97F3\u4E50\u5361\u3001\u901F\u8BB0\u4E0E\u5F85\u529E\u6E05\u5355\u7684\u6BDB\u73BB\u7483\u684C\u9762\u4E2D\u63A7\u53F0\u914D\u65B9\u3002",
    description: "Full desktop HUD composition pairing Lucent `GlassSurface`, `WeekCalendar`, `AgendaRow`, and `MediaCard` with `nsh-ui` `Checkbox`, `InputGroup`, `Button`, and `Badge`.",
    descriptionZh: "\u5B8C\u6574\u684C\u9762\u7EA7 HUD \u793A\u8303\uFF0C\u5C55\u793A\u591A\u5361\u7247\u5C42\u7EA7\u81EA\u52A8\u9632\u53CC\u91CD\u6A21\u7CCA\u4E0E `nsh-ui` \u590D\u9009\u6846\u3001\u8F93\u5165\u6846\u3001\u6309\u94AE\u7684\u6DF1\u5EA6\u878D\u5408\u3002",
    tokens: ["card", "primary", "chart-1", "muted-foreground"],
    props: [
      { name: "greeting", type: "string", defaultValue: '"Good afternoon, Ada"', description: "Header greeting text.", descriptionZh: "\u9876\u90E8\u95EE\u5019\u6807\u9898\u3002" },
      { name: "dateLabel", type: "string", description: "Optional formatted date string.", descriptionZh: "\u53EF\u9009\u65E5\u671F\u526F\u6807\u9898\u3002" },
      { name: "clockLabel", type: "string", description: "Optional formatted clock string.", descriptionZh: "\u53EF\u9009\u65F6\u949F\u8BFB\u6570\u3002" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional status toast callback.", descriptionZh: "\u53EF\u9009\u64CD\u4F5C\u63D0\u793A\u56DE\u8C03\u3002" }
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
    summaryZh: "`Win+V` \u98CE\u683C\u6BDB\u73BB\u7483\u526A\u8D34\u677F\u4E3B\u4ECE\u5206\u680F\u914D\u65B9\uFF0C\u542B\u5206\u7C7B\u7B5B\u9009\u3001\u641C\u7D22\u3001\u7F6E\u9876\u3001\u8272\u5757\u9884\u89C8\u4E0E\u5FEB\u6377\u952E\u5E95\u680F\u3002",
    description: "Composes `GlassSurface` + `KeycapBar` with official `nsh-ui` `Tabs`, `InputGroup`, `Badge`, and `Button` into a searchable desktop clipboard history workflow.",
    descriptionZh: "\u878D\u5408 `GlassSurface`\u3001`KeycapBar` \u4E0E\u5B98\u65B9 `nsh-ui` `Tabs`\u3001`InputGroup`\u3001`Badge`\u3001`Button`\uFF0C\u652F\u6301\u5168\u6587\u68C0\u7D22\u3001\u6587\u672C/\u56FE\u7247/\u6587\u4EF6\u5206\u7C7B\u5207\u6362\u4E0E\u4E00\u952E\u7C98\u8D34\u3002",
    tokens: ["card", "input-background", "kbd", "primary"],
    props: [
      { name: "onPaste", type: "(item: ClipItem) => void", description: "Called when user pastes the selected clip.", descriptionZh: "\u70B9\u51FB\u7C98\u8D34\u5F53\u524D\u526A\u8D34\u6761\u76EE\u7684\u56DE\u8C03\u3002" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional status notification callback.", descriptionZh: "\u53EF\u9009\u72B6\u6001\u63D0\u793A\u56DE\u8C03\u3002" }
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
  ACCENT_PRESETS,
  BASE_TONE_OPTIONS,
  CATEGORY_META,
  CHART_SCHEME_OPTIONS,
  COMPONENT_CATALOG,
  DEFAULT_EFFECTS_CONFIG,
  DEFAULT_GLASS_CONFIG,
  DEFAULT_STUDIO_CHOICES,
  DENSITY_OPTIONS,
  EFFECTS_PACK_OPTIONS,
  GLASS_DENSITY_OPTIONS,
  ICON_LIBRARY_INDEX,
  ICON_LIBRARY_OPTIONS,
  LIQUID_VARIANT_OPTIONS,
  LOOK_CODEC_VERSION,
  LUCENT_FONTS,
  LUCENT_MOTION,
  LUCENT_PRESETS,
  LUCENT_RADII,
  LUCENT_SPACING,
  LUCENT_THEME_SCHEMA_URL,
  LUCENT_TYPOGRAPHY,
  MENU_ACCENT_OPTIONS,
  MENU_SURFACE_OPTIONS,
  NESTED_POLICY_OPTIONS,
  PRESET_STYLES,
  RADIUS_OPTIONS,
  RGB_BLACK,
  RGB_WHITE,
  SURFACE_OPTIONS,
  buildGlassSurfaceSpecPure,
  buildNshThemeJson,
  buildNshUiThemeJson,
  clamp,
  composeLucentTheme,
  compositeOver,
  contrastRatio,
  decodeLucentLook,
  deriveBackdropMesh,
  deriveContextTintGradient,
  deriveHueAccent,
  deriveLucentPalette,
  diffNshThemeVars,
  encodeLucentLook,
  evaluateThemeContrast,
  extractHueFromCssColor,
  extractLookCode,
  extractThemeSpecFromFile,
  findComponent,
  hexToRgb,
  hslToRgb,
  mergeNshThemeVars,
  mergeTokenOverrides,
  mixRgb,
  normalizeHue,
  parseCssColorToRgba,
  relativeLuminance,
  resolveEffectsConfig,
  resolveFontFamily,
  resolveMaterialTier,
  resolveStudioSpec,
  rgbToCss,
  rgbToHex,
  shuffleLucentLook,
  solveOnAccent,
  themeFromLucentLook,
  themeJsonToScopeTokens,
  toNshBaseThemeTokens,
  toNshUiColorTokens,
  toNshUiScopeTokens,
  toNshUiThemeDimensions,
  toPureNshUiTheme,
  validateNshThemeTokenOverride
};
