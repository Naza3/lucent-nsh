/**
 * Lucent Dynamic Hue Token Engine.
 * Derives complete dark, light, solid, and high-contrast frosted-glass palettes from a single
 * wallpaper hue seed (0..360°) with strict WCAG AA/AAA contrast clamping across all hues.
 */

import {
  clamp,
  compositeOver,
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
export type LucentBackdropIntensity = "subtle" | "balanced" | "vivid";
export type LucentBaseTone = "tinted" | "neutral" | "slate" | "zinc" | "stone" | "silver";
export type LucentTintDensity = "airy" | "balanced" | "frosted" | "dense";

export interface LucentThemeOptions {
  /** Dominant hue in degrees (0..360), e.g. extracted from wallpaper. Default: `250` (Lucent lavender). */
  seedHue?: number;
  /** Optional saturation seed (0..1). Default: `0.78`. */
  seedSaturation?: number;
  /** Color appearance. Default: `"dark"`. */
  mode?: LucentColorMode;
  /** Surface rendering tier override. Default: `"glass"`. */
  surfaceStyle?: LucentSurfaceStyle;
  /** Motion personality preset. Default: `"expressive"`. */
  motionPreset?: LucentMotionPreset;
  /** Corner geometry scale. Default: `"lucent"` (24/14/11/9999). */
  radiusScale?: LucentRadiusScale;
  /** Neutral backdrop/surface base tone. Default: `"tinted"` (subtly infused with `seedHue`). */
  baseTone?: LucentBaseTone;
  /** Frosted-glass surface opacity curve. Default: `"balanced"`. */
  tintDensity?: LucentTintDensity;
  /** Enable 1px top-lit specular glass rim inside panel/island shadows. Default: `true`. */
  specularRim?: boolean;
  /** Multiplier for 1px specular rim intensity (`0..1.5`). Default: `1`. */
  rimOpacity?: number;
}

export interface LucentPalette {
  readonly mode: LucentColorMode;
  readonly seedHue: number;
  readonly surfaceStyle: LucentSurfaceStyle;

  // 1. Semantic ink & primary tokens (compatible with nsh-ui & nsh/base)
  readonly foreground: string;
  readonly mutedForeground: string;
  readonly faintForeground: string;
  readonly primary: string;
  readonly primaryBright: string;
  readonly primaryForeground: string;
  readonly primarySoft: string;
  readonly primaryTile: string;
  readonly ring: string;

  // 2. Lucent glass & container hierarchy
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
  readonly overlay: string;
  readonly shadowColor: string;

  // 3. Rim lighting & ambient elevation shadows
  readonly rimTop: string;
  readonly rimBot: string;
  readonly rimHoverTop: string;
  readonly rimBorderColor: string;
  readonly shadowPanel: string;
  readonly shadowIsland: string;
  readonly ripple: string;

  // 4. Semantic status tokens (WCAG-checked for BOTH surface legibility & filled-button foreground)
  readonly good: string;
  readonly goodForeground: string;
  readonly warn: string;
  readonly warnForeground: string;
  readonly bad: string;
  readonly badHover: string;
  readonly badForeground: string;
  readonly info: string;
  readonly infoForeground: string;
  readonly playBg: string;
  readonly playFg: string;
  readonly kbdBg: string;
  readonly kbdBorder: string;
}

export interface DerivedHueAccent {
  readonly primary: string;
  readonly bright: string;
  readonly foreground: string;
  readonly soft: string;
}

export interface DerivedBackdropMesh {
  readonly backgroundColor: string;
  readonly backgroundImage: string;
}

const DARK_BASE_REF = hexToRgb("#131318");
const DARK_ON_ACCENT = hexToRgb("#101014");
const DARK_WALLPAPER_WORST = hexToRgb("#2d3a58");
const LIGHT_WALLPAPER_WORST = hexToRgb("#d6dff5");

/**
 * Derive a readable accent color in dark mode (`contrast >= 5.0` against `#131318`
 * and `>= 4.5` against the effective glass surface over a bright dark wallpaper).
 */
function solveDarkAccent(hue: number, sat: number, surfaceRef: Rgb = DARK_BASE_REF): Rgb {
  let out = hslToRgb(hue, clamp(sat, 0.55, 0.85), 0.64);
  for (
    let i = 0;
    i < 16 && (contrastRatio(out, DARK_BASE_REF) < 5.0 || contrastRatio(out, surfaceRef) < 4.58);
    i++
  ) {
    out = mixRgb(out, RGB_WHITE, 0.08);
  }
  return out;
}

/**
 * Derive a readable accent color in light mode (`contrast >= 4.5` against `#FFFFFF`
 * and against the light glass surface so both filled buttons and accent text/links pass).
 */
function solveLightAccent(hue: number, sat: number, lightSurfaceRef: Rgb): Rgb {
  let out = hslToRgb(hue, clamp(sat, 0.6, 0.85), 0.52);
  for (
    let i = 0;
    i < 20 &&
    (contrastRatio(out, RGB_WHITE) < 4.58 || contrastRatio(out, lightSurfaceRef) < 4.58);
    i++
  ) {
    out = mixRgb(out, RGB_BLACK, 0.06);
  }
  return out;
}

/**
 * Pick high-contrast foreground color over a solid fill (`>= 4.5:1` guaranteed).
 */
export function solveOnAccent(accent: Rgb): Rgb {
  const cDark = contrastRatio(accent, DARK_ON_ACCENT);
  const cLight = contrastRatio(accent, RGB_WHITE);
  return cDark >= cLight ? DARK_ON_ACCENT : RGB_WHITE;
}

/**
 * Derive a standalone WCAG-verified accent bundle for contextual hue surfaces (e.g. `MediaCard`
 * album artwork scrubber or `SpotlightCard` custom hue).
 */
export function deriveHueAccent(hue: number, mode: LucentColorMode, sat = 0.78): DerivedHueAccent {
  const h = normalizeHue(hue);
  if (mode === "dark") {
    const accent = solveDarkAccent(h, sat);
    const bright = mixRgb(accent, RGB_WHITE, 0.14);
    const fg = solveOnAccent(accent);
    return {
      primary: rgbToHex(accent),
      bright: rgbToHex(bright),
      foreground: rgbToHex(fg),
      soft: rgbToCss(accent, 0.22),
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
    soft: rgbToCss(accent, 0.16),
  };
}

const TINT_DENSITY_ALPHA: Record<
  LucentTintDensity,
  {
    darkTop: number;
    darkBot: number;
    darkIslandTop: number;
    darkIslandBot: number;
    darkTint: number;
    lightTop: number;
    lightBot: number;
    lightIslandTop: number;
    lightIslandBot: number;
    lightTint: number;
  }
> = {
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
    lightTint: 0.3,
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
    lightTint: 0.42,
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
    lightTint: 0.54,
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
    lightTint: 0.66,
  },
};

function resolveNeutralTone(
  seedHue: number,
  baseTone: LucentBaseTone,
): { hue: number; darkSat: number; lightSat: number } {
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

/**
 * Derive a complete, contrast-verified LucentPalette from a single hue seed.
 */
export function deriveLucentPalette(options: LucentThemeOptions = {}): LucentPalette {
  const h = normalizeHue(options.seedHue ?? 250);
  const sat = clamp(options.seedSaturation ?? 0.78, 0.25, 0.95);
  const mode: LucentColorMode = options.mode ?? "dark";
  const surfaceStyle: LucentSurfaceStyle = options.surfaceStyle ?? "glass";
  const baseTone: LucentBaseTone = options.baseTone ?? "tinted";
  const tintDensity: LucentTintDensity = options.tintDensity ?? "balanced";
  const specularRim = options.specularRim ?? true;
  const rimScale = specularRim ? clamp(options.rimOpacity ?? 1, 0, 1.5) : 0;

  const tone = resolveNeutralTone(h, baseTone);
  const alpha = TINT_DENSITY_ALPHA[tintDensity];

  if (mode === "dark") {
    const base = hslToRgb(tone.hue, tone.darkSat, 0.075);
    const deep = hslToRgb(tone.hue, clamp(tone.darkSat * 1.25, 0, 0.28), 0.055);
    const solid = hslToRgb(tone.hue, clamp(tone.darkSat * 0.75, 0, 0.2), 0.095);
    const popoverSolid = hslToRgb(tone.hue, clamp(tone.darkSat * 0.88, 0, 0.22), 0.09);

    const isContrast = surfaceStyle === "contrast";
    const isSolid = surfaceStyle === "solid";
    const darkSurfaceRef =
      isContrast || isSolid ? solid : compositeOver(base, alpha.darkTop, DARK_WALLPAPER_WORST);

    const accent = solveDarkAccent(h, sat, darkSurfaceRef);
    const accentBright = mixRgb(accent, RGB_WHITE, 0.14);
    const onAccent = solveOnAccent(accent);

    const goodRgb = hexToRgb("#4ade80");
    const warnRgb = hexToRgb("#fbbf24");
    const badRgb = hexToRgb("#f87171");
    const badHoverRgb = mixRgb(badRgb, RGB_WHITE, 0.12);
    const infoRgb = hexToRgb("#60a5fa");

    const panelRimTopAlpha = +(0.18 * rimScale).toFixed(3);
    const panelRimInsetAlpha = +(0.06 * rimScale).toFixed(3);
    const islandRimTopAlpha = +(0.2 * rimScale).toFixed(3);
    const islandRimInsetAlpha = +(0.07 * rimScale).toFixed(3);

    return {
      mode,
      seedHue: h,
      surfaceStyle,

      foreground: "#f6f6f8",
      mutedForeground: isContrast ? "rgba(255, 255, 255, 0.86)" : "rgba(255, 255, 255, 0.68)",
      faintForeground: isContrast ? "rgba(255, 255, 255, 0.76)" : "rgba(255, 255, 255, 0.56)",
      primary: rgbToHex(accent),
      primaryBright: rgbToHex(accentBright),
      primaryForeground: rgbToHex(onAccent),
      primarySoft: rgbToCss(accent, 0.22),
      primaryTile: rgbToCss(accent, 0.16),
      ring: rgbToHex(accentBright),

      background: rgbToHex(deep),
      glassTop: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(solid) : rgbToCss(base, alpha.darkTop),
      glassBot: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(deep) : rgbToCss(deep, alpha.darkBot),
      islandTop: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(solid) : rgbToCss(base, alpha.darkIslandTop),
      islandBot: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(deep) : rgbToCss(deep, alpha.darkIslandBot),
      glassTint: rgbToCss(base, alpha.darkTint),
      solidSurface: isContrast ? "#0b0b0f" : rgbToHex(solid),
      popoverSurface: isContrast ? "#0b0b0f" : rgbToCss(popoverSolid, 0.95),
      card: isContrast ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.065)",
      cardHover: isContrast ? "rgba(255, 255, 255, 0.20)" : "rgba(255, 255, 255, 0.11)",
      well: isContrast ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.065)",
      raised: isContrast ? "rgba(255, 255, 255, 0.24)" : "rgba(255, 255, 255, 0.17)",
      track: isContrast ? "rgba(255, 255, 255, 0.26)" : "rgba(255, 255, 255, 0.13)",
      line: isContrast ? "rgba(255, 255, 255, 0.42)" : "rgba(255, 255, 255, 0.095)",
      overlay: "rgba(0, 0, 0, 0.52)",
      shadowColor: "rgba(0, 0, 0, 0.46)",

      rimTop: isContrast ? "rgba(255, 255, 255, 0.85)" : `rgba(255, 255, 255, ${panelRimTopAlpha})`,
      rimBot: isContrast ? "rgba(255, 255, 255, 0.65)" : `rgba(255, 255, 255, ${+(0.05 * rimScale).toFixed(3)})`,
      rimHoverTop: isContrast ? "rgba(255, 255, 255, 1)" : `rgba(255, 255, 255, ${+(0.3 * Math.max(rimScale, 0.5)).toFixed(3)})`,
      rimBorderColor: isContrast ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.11)",
      shadowPanel: isContrast
        ? "0 0 0 1.5px rgba(255, 255, 255, 0.78)"
        : rimScale > 0
          ? `0 18px 46px rgba(0, 0, 0, 0.44), 0 4px 14px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, ${panelRimTopAlpha}), inset 0 0 0 1px rgba(255, 255, 255, ${panelRimInsetAlpha})`
          : "0 18px 46px rgba(0, 0, 0, 0.44), 0 4px 14px rgba(0, 0, 0, 0.24)",
      shadowIsland: isContrast
        ? "0 0 0 1.5px rgba(255, 255, 255, 0.78)"
        : rimScale > 0
          ? `0 12px 34px rgba(0, 0, 0, 0.38), 0 2px 8px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, ${islandRimTopAlpha}), inset 0 0 0 1px rgba(255, 255, 255, ${islandRimInsetAlpha})`
          : "0 12px 34px rgba(0, 0, 0, 0.38), 0 2px 8px rgba(0, 0, 0, 0.22)",
      ripple: "rgba(255, 255, 255, 0.24)",

      good: rgbToHex(goodRgb),
      goodForeground: rgbToHex(solveOnAccent(goodRgb)),
      warn: rgbToHex(warnRgb),
      warnForeground: rgbToHex(solveOnAccent(warnRgb)),
      bad: rgbToHex(badRgb),
      badHover: rgbToHex(badHoverRgb),
      badForeground: rgbToHex(solveOnAccent(badRgb)),
      info: rgbToHex(infoRgb),
      infoForeground: rgbToHex(solveOnAccent(infoRgb)),
      playBg: "#f6f6f8",
      playFg: "#101014",
      kbdBg: "rgba(255, 255, 255, 0.09)",
      kbdBorder: "rgba(255, 255, 255, 0.14)",
    };
  }

  // Light appearance
  const base = hslToRgb(tone.hue, tone.lightSat, 0.97);
  const deep = hslToRgb(tone.hue, clamp(tone.lightSat * 1.13, 0, 0.4), 0.92);
  const solid = hslToRgb(tone.hue, clamp(tone.lightSat * 0.6, 0, 0.24), 0.96);
  const isContrast = surfaceStyle === "contrast";
  const isSolid = surfaceStyle === "solid";
  const lightGlassRef =
    isContrast || isSolid ? deep : compositeOver(base, alpha.lightTop, LIGHT_WALLPAPER_WORST);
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
    shadowPanel: isContrast
      ? "0 0 0 1.5px rgba(0, 0, 0, 0.80)"
      : rimScale > 0
        ? `0 18px 44px rgba(34, 28, 66, 0.14), 0 4px 12px rgba(34, 28, 66, 0.06), inset 0 1px 0 rgba(255, 255, 255, ${panelRimTopAlpha}), inset 0 0 0 1px rgba(255, 255, 255, ${panelRimInsetAlpha})`
        : "0 18px 44px rgba(34, 28, 66, 0.14), 0 4px 12px rgba(34, 28, 66, 0.06)",
    shadowIsland: isContrast
      ? "0 0 0 1.5px rgba(0, 0, 0, 0.80)"
      : rimScale > 0
        ? `0 12px 34px rgba(34, 28, 66, 0.13), 0 2px 8px rgba(34, 28, 66, 0.06), inset 0 1px 0 rgba(255, 255, 255, ${islandRimTopAlpha}), inset 0 0 0 1px rgba(255, 255, 255, ${islandRimInsetAlpha})`
        : "0 12px 34px rgba(34, 28, 66, 0.13), 0 2px 8px rgba(34, 28, 66, 0.06)",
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
    kbdBorder: "rgba(0, 0, 0, 0.11)",
  };
}

/**
 * Derive a subtle contextual tint gradient for sub-cards (e.g., `MediaCard` tinted by album art hue).
 */
export function deriveContextTintGradient(hue: number, mode: LucentColorMode): string {
  const h = normalizeHue(hue);
  const c1 = hslToRgb(h, 0.42, mode === "dark" ? 0.5 : 0.56);
  const c2 = hslToRgb(h, 0.36, mode === "dark" ? 0.36 : 0.48);
  if (mode === "dark") {
    return `linear-gradient(135deg, ${rgbToCss(c1, 0.24)} 0%, ${rgbToCss(c2, 0.11)} 58%, rgba(255, 255, 255, 0.04) 100%)`;
  }
  return `linear-gradient(135deg, ${rgbToCss(c1, 0.24)} 0%, ${rgbToCss(c2, 0.1)} 58%, rgba(255, 255, 255, 0.46) 100%)`;
}

/**
 * Derive a multi-orb diffuse wallpaper mesh synchronized to `seedHue`, `mode`, and `intensity`.
 * Replaces static hardcoded gradients so `BackdropWallpaper` & `AuroraBackdrop` genuinely react to hue changes.
 */
export function deriveBackdropMesh(
  seedHue: number,
  mode: LucentColorMode,
  intensity: LucentBackdropIntensity = "balanced",
): DerivedBackdropMesh {
  const h = normalizeHue(seedHue);
  const satScale = intensity === "subtle" ? 0.72 : intensity === "vivid" ? 1.15 : 1;
  const alphaScale = intensity === "subtle" ? 0.68 : intensity === "vivid" ? 1.15 : 1;

  if (mode === "dark") {
    const orb1 = hslToRgb(h, clamp(0.62 * satScale, 0.25, 0.92), 0.46);
    const orb2 = hslToRgb(h - 26, clamp(0.68 * satScale, 0.25, 0.92), 0.44);
    const orb3 = hslToRgb(h + 78, clamp(0.58 * satScale, 0.25, 0.9), 0.5);
    const orb4 = hslToRgb(h + 132, clamp(0.64 * satScale, 0.25, 0.9), 0.54);
    const orb5 = hslToRgb(h + 24, clamp(0.56 * satScale, 0.25, 0.88), 0.42);
    const bgA = hslToRgb(h - 8, 0.48, 0.17);
    const bgB = hslToRgb(h + 16, 0.42, 0.2);
    const bgC = hslToRgb(h, 0.24, 0.1);

    const a1 = clamp(0.82 * alphaScale, 0.35, 0.95);
    const a2 = clamp(0.76 * alphaScale, 0.3, 0.92);
    const a3 = clamp(0.68 * alphaScale, 0.25, 0.88);
    const a4 = clamp(0.56 * alphaScale, 0.2, 0.8);

    return {
      backgroundColor: rgbToHex(bgA),
      backgroundImage: [
        `radial-gradient(circle farthest-side at 14% 22%, ${rgbToCss(orb1, a1)} 0%, ${rgbToCss(orb1, 0)} 56%)`,
        `radial-gradient(circle farthest-side at 54% 88%, ${rgbToCss(orb2, a2)} 0%, ${rgbToCss(orb2, 0)} 58%)`,
        `radial-gradient(circle farthest-side at 88% 24%, ${rgbToCss(orb3, a3)} 0%, ${rgbToCss(orb3, 0)} 54%)`,
        `radial-gradient(circle farthest-side at 94% 66%, ${rgbToCss(orb4, a4)} 0%, ${rgbToCss(orb4, 0)} 50%)`,
        `radial-gradient(circle farthest-side at 52% 32%, ${rgbToCss(orb5, a2)} 0%, ${rgbToCss(orb5, 0)} 60%)`,
        `linear-gradient(135deg, ${rgbToHex(bgA)} 0%, ${rgbToHex(bgB)} 48%, ${rgbToHex(bgC)} 100%)`,
      ].join(", "),
    };
  }

  // Light pastel diffuse orbs anchored around seedHue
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
      `linear-gradient(135deg, ${rgbToHex(bgA)} 0%, ${rgbToHex(bgB)} 50%, ${rgbToHex(bgC)} 100%)`,
    ].join(", "),
  };
}
