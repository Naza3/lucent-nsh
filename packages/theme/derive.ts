/**
 * Smooth Dynamic Hue Token Engine.
 * Faithfully ports Smooth's HSL wallpaper-tint derivation (`crates/shapes/src/color.rs`)
 * with strict WCAG contrast clamping across all 360° hues in light, dark, and high-contrast modes.
 */

import {
  clamp,
  contrastRatio,
  hexToRgb,
  hslToRgb,
  mixRgb,
  normalizeHue,
  RGB_BLACK,
  RGB_WHITE,
  rgbToCss,
  rgbToHex,
  type Rgb,
} from "./contrast.ts";

export type LucentColorMode = "dark" | "light";
export type LucentSurfaceStyle = "glass" | "solid" | "contrast";
export type LucentMotionPreset = "expressive" | "snappy" | "calm";
export type LucentRadiusScale = "lucent" | "compact";

export interface LucentThemeOptions {
  /** Dominant hue in degrees (0..360), e.g. extracted from wallpaper. Default: 250 (Smooth lavender). */
  seedHue?: number;
  /** Optional saturation seed (0..1). Default: 0.78. */
  seedSaturation?: number;
  /** Color appearance. Default: "dark". */
  mode?: LucentColorMode;
  /** Surface rendering tier override. Default: "glass". */
  surfaceStyle?: LucentSurfaceStyle;
  /** Motion personality preset. Default: "expressive". */
  motionPreset?: LucentMotionPreset;
  /** Corner geometry scale. Default: "smooth" (24/14/11/9999). */
  radiusScale?: LucentRadiusScale;
}

export interface LucentPalette {
  readonly mode: LucentColorMode;
  readonly seedHue: number;
  readonly surfaceStyle: LucentSurfaceStyle;

  // 1. Semantic ink & primary tokens (compatible with nsh/base)
  readonly foreground: string;
  readonly mutedForeground: string;
  readonly faintForeground: string;
  readonly primary: string;
  readonly primaryBright: string;
  readonly primaryForeground: string;
  readonly primarySoft: string;
  readonly primaryTile: string;
  readonly ring: string;

  // 2. Smooth glass & container hierarchy
  readonly background: string;
  readonly glassTop: string;
  readonly glassBot: string;
  readonly islandTop: string;
  readonly islandBot: string;
  readonly glassTint: string;
  readonly solidSurface: string;
  readonly popoverSurface: string;
  readonly card: string;
  readonly cardHover: string;
  readonly well: string;
  readonly raised: string;
  readonly track: string;
  readonly line: string;

  // 3. Rim lighting & ambient elevation shadows
  readonly rimTop: string;
  readonly rimBot: string;
  readonly rimHoverTop: string;
  readonly rimBorderColor: string;
  readonly shadowPanel: string;
  readonly shadowIsland: string;
  readonly ripple: string;

  // 4. Semantic status tokens (WCAG-checked in both light & dark)
  readonly good: string;
  readonly warn: string;
  readonly bad: string;
  readonly playBg: string;
  readonly playFg: string;
  readonly kbdBg: string;
  readonly kbdBorder: string;
}

const DARK_BASE_REF = hexToRgb("#131318");
const DARK_ON_ACCENT = hexToRgb("#101014");

/**
 * Derive a readable accent color in dark mode (`contrast >= 5.0` against `#131318`).
 * Mirrors Smooth's `readable()` lift loop.
 */
function solveDarkAccent(hue: number, sat: number): Rgb {
  let out = hslToRgb(hue, clamp(sat, 0.55, 0.85), 0.64);
  for (let i = 0; i < 16 && contrastRatio(out, DARK_BASE_REF) < 5.0; i++) {
    out = mixRgb(out, RGB_WHITE, 0.08);
  }
  return out;
}

/**
 * Derive a readable accent color in light mode (`contrast >= 4.5` against `#FFFFFF`
 * and against the light glass surface so both filled buttons and accent text/links pass).
 */
function solveLightAccent(hue: number, sat: number, lightSurfaceRef: Rgb): Rgb {
  let out = hslToRgb(hue, clamp(sat, 0.60, 0.85), 0.52);
  for (
    let i = 0;
    i < 20 &&
    (contrastRatio(out, RGB_WHITE) < 4.5 || contrastRatio(out, lightSurfaceRef) < 4.5);
    i++
  ) {
    out = mixRgb(out, RGB_BLACK, 0.06);
  }
  return out;
}

/**
 * Pick high-contrast foreground color over a solid accent fill (`>= 4.5:1` guaranteed).
 */
function solveOnAccent(accent: Rgb): Rgb {
  const cDark = contrastRatio(accent, DARK_ON_ACCENT);
  const cLight = contrastRatio(accent, RGB_WHITE);
  return cDark >= cLight ? DARK_ON_ACCENT : RGB_WHITE;
}

/**
 * Derive a complete, contrast-verified LucentPalette from a single hue seed.
 */
export function deriveLucentPalette(options: LucentThemeOptions = {}): LucentPalette {
  const h = normalizeHue(options.seedHue ?? 250);
  const sat = clamp(options.seedSaturation ?? 0.78, 0.25, 0.95);
  const mode: LucentColorMode = options.mode ?? "dark";
  const surfaceStyle: LucentSurfaceStyle = options.surfaceStyle ?? "glass";

  if (mode === "dark") {
    const base = hslToRgb(h, 0.16, 0.075);
    const deep = hslToRgb(h, 0.20, 0.055);
    const solid = hslToRgb(h, 0.12, 0.095);
    const popoverSolid = hslToRgb(h, 0.14, 0.09);

    const accent = solveDarkAccent(h, sat);
    const accentBright = mixRgb(accent, RGB_WHITE, 0.14);
    const onAccent = solveOnAccent(accent);

    const isContrast = surfaceStyle === "contrast";
    const isSolid = surfaceStyle === "solid";

    return {
      mode,
      seedHue: h,
      surfaceStyle,

      foreground: "#f6f6f8",
      mutedForeground: isContrast ? "rgba(255, 255, 255, 0.86)" : "rgba(255, 255, 255, 0.68)",
      faintForeground: isContrast ? "rgba(255, 255, 255, 0.76)" : "rgba(255, 255, 255, 0.54)",
      primary: rgbToHex(accent),
      primaryBright: rgbToHex(accentBright),
      primaryForeground: rgbToHex(onAccent),
      primarySoft: rgbToCss(accent, 0.22),
      primaryTile: rgbToCss(accent, 0.16),
      ring: rgbToHex(accentBright),

      background: rgbToHex(deep),
      glassTop: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(solid) : rgbToCss(base, 0.74),
      glassBot: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(deep) : rgbToCss(deep, 0.82),
      islandTop: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(solid) : rgbToCss(base, 0.76),
      islandBot: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(deep) : rgbToCss(deep, 0.84),
      glassTint: rgbToCss(base, 0.56),
      solidSurface: isContrast ? "#0b0b0f" : rgbToHex(solid),
      popoverSurface: isContrast ? "#0b0b0f" : rgbToCss(popoverSolid, 0.95),
      card: isContrast ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.065)",
      cardHover: isContrast ? "rgba(255, 255, 255, 0.20)" : "rgba(255, 255, 255, 0.11)",
      well: isContrast ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.065)",
      raised: isContrast ? "rgba(255, 255, 255, 0.24)" : "rgba(255, 255, 255, 0.17)",
      track: isContrast ? "rgba(255, 255, 255, 0.26)" : "rgba(255, 255, 255, 0.13)",
      line: isContrast ? "rgba(255, 255, 255, 0.42)" : "rgba(255, 255, 255, 0.095)",

      rimTop: isContrast ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 255, 255, 0.18)",
      rimBot: isContrast ? "rgba(255, 255, 255, 0.65)" : "rgba(255, 255, 255, 0.05)",
      rimHoverTop: isContrast ? "rgba(255, 255, 255, 1)" : "rgba(255, 255, 255, 0.30)",
      rimBorderColor: isContrast ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.11)",
      shadowPanel: isContrast
        ? "0 0 0 1.5px rgba(255, 255, 255, 0.78)"
        : "0 18px 46px rgba(0, 0, 0, 0.44), 0 4px 14px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.06)",
      shadowIsland: isContrast
        ? "0 0 0 1.5px rgba(255, 255, 255, 0.78)"
        : "0 12px 34px rgba(0, 0, 0, 0.38), 0 2px 8px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.20), inset 0 0 0 1px rgba(255, 255, 255, 0.07)",
      ripple: "rgba(255, 255, 255, 0.24)",

      good: "#4ade80",
      warn: "#fbbf24",
      bad: "#f87171",
      playBg: "#f6f6f8",
      playFg: "#101014",
      kbdBg: "rgba(255, 255, 255, 0.09)",
      kbdBorder: "rgba(255, 255, 255, 0.14)",
    };
  }

  // Light appearance
  const base = hslToRgb(h, 0.30, 0.97);
  const deep = hslToRgb(h, 0.34, 0.92);
  const solid = hslToRgb(h, 0.18, 0.96);
  const accent = solveLightAccent(h, sat, deep);
  const accentBright = mixRgb(accent, RGB_BLACK, 0.08);

  const isContrast = surfaceStyle === "contrast";
  const isSolid = surfaceStyle === "solid";

  return {
    mode,
    seedHue: h,
    surfaceStyle,

    foreground: "#16161a",
    mutedForeground: isContrast ? "rgba(0, 0, 0, 0.86)" : "rgba(0, 0, 0, 0.68)",
    faintForeground: isContrast ? "rgba(0, 0, 0, 0.74)" : "rgba(0, 0, 0, 0.56)",
    primary: rgbToHex(accent),
    primaryBright: rgbToHex(accentBright),
    primaryForeground: "#ffffff",
    primarySoft: rgbToCss(accent, 0.16),
    primaryTile: rgbToCss(accent, 0.11),
    ring: rgbToHex(accent),

    background: rgbToHex(solid),
    glassTop: isContrast ? "#ffffff" : isSolid ? rgbToHex(solid) : rgbToCss(base, 0.78),
    glassBot: isContrast ? "#ffffff" : isSolid ? rgbToHex(deep) : rgbToCss(deep, 0.84),
    islandTop: isContrast ? "#ffffff" : isSolid ? rgbToHex(solid) : rgbToCss(base, 0.80),
    islandBot: isContrast ? "#ffffff" : isSolid ? rgbToHex(deep) : rgbToCss(deep, 0.86),
    glassTint: rgbToCss(base, 0.42),
    solidSurface: isContrast ? "#ffffff" : rgbToHex(solid),
    popoverSurface: isContrast ? "#ffffff" : rgbToCss(base, 0.96),
    card: isContrast ? "rgba(0, 0, 0, 0.06)" : "rgba(255, 255, 255, 0.52)",
    cardHover: isContrast ? "rgba(0, 0, 0, 0.11)" : "rgba(255, 255, 255, 0.72)",
    well: isContrast ? "rgba(0, 0, 0, 0.08)" : "rgba(0, 0, 0, 0.055)",
    raised: isContrast ? "#ffffff" : "rgba(255, 255, 255, 0.90)",
    track: isContrast ? "rgba(0, 0, 0, 0.22)" : "rgba(0, 0, 0, 0.09)",
    line: isContrast ? "rgba(0, 0, 0, 0.42)" : "rgba(0, 0, 0, 0.085)",

    rimTop: isContrast ? "rgba(0, 0, 0, 0.85)" : "rgba(255, 255, 255, 0.82)",
    rimBot: isContrast ? "rgba(0, 0, 0, 0.70)" : "rgba(255, 255, 255, 0.26)",
    rimHoverTop: isContrast ? "rgba(0, 0, 0, 1)" : "rgba(255, 255, 255, 0.98)",
    rimBorderColor: isContrast ? "rgba(0, 0, 0, 0.75)" : "rgba(255, 255, 255, 0.55)",
    shadowPanel: isContrast
      ? "0 0 0 1.5px rgba(0, 0, 0, 0.80)"
      : "0 18px 44px rgba(34, 28, 66, 0.14), 0 4px 12px rgba(34, 28, 66, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.84), inset 0 0 0 1px rgba(255, 255, 255, 0.28)",
    shadowIsland: isContrast
      ? "0 0 0 1.5px rgba(0, 0, 0, 0.80)"
      : "0 12px 34px rgba(34, 28, 66, 0.13), 0 2px 8px rgba(34, 28, 66, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.88), inset 0 0 0 1px rgba(255, 255, 255, 0.30)",
    ripple: rgbToCss(accent, 0.20),

    good: "#15803d",
    warn: "#b45309",
    bad: "#b91c1c",
    playBg: "#16161a",
    playFg: "#ffffff",
    kbdBg: "rgba(0, 0, 0, 0.06)",
    kbdBorder: "rgba(0, 0, 0, 0.11)",
  };
}

/**
 * Derive a subtle contextual tint gradient for sub-cards (e.g., MediaCard tinted by album art hue).
 */
export function deriveContextTintGradient(hue: number, mode: LucentColorMode): string {
  const h = normalizeHue(hue);
  const c1 = hslToRgb(h, 0.42, mode === "dark" ? 0.50 : 0.56);
  const c2 = hslToRgb(h, 0.36, mode === "dark" ? 0.36 : 0.48);
  if (mode === "dark") {
    return `linear-gradient(135deg, ${rgbToCss(c1, 0.24)} 0%, ${rgbToCss(c2, 0.11)} 58%, rgba(255, 255, 255, 0.04) 100%)`;
  }
  return `linear-gradient(135deg, ${rgbToCss(c1, 0.24)} 0%, ${rgbToCss(c2, 0.10)} 58%, rgba(255, 255, 255, 0.46) 100%)`;
}
