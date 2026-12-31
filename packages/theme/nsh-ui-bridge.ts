import {
  deriveLucentPalette,
  type LucentColorMode,
  type LucentMotionPreset,
  type LucentPalette,
  type LucentRadiusScale,
  type LucentSurfaceStyle,
} from "./derive.ts";
import { LUCENT_MOTION, LUCENT_RADII } from "./tokens.ts";

export type LucentButtonShape = "pill" | "rounded";

export interface NshThemeJson {
  name: string;
  cssVars: {
    theme: Record<string, string>;
    light: Record<string, string>;
    dark: Record<string, string>;
  };
}

export interface NshUiThemeOptions {
  /** Dominant wallpaper hue (0..360). Default: `250`. */
  seedHue?: number;
  /** Optional saturation seed (0..1). Default: `0.78`. */
  seedSaturation?: number;
  /** Surface rendering tier. Default: `"glass"`. */
  surfaceStyle?: LucentSurfaceStyle;
  /** Motion feel preset synced to `duration` and `scale-active`. Default: `"expressive"`. */
  motionPreset?: LucentMotionPreset;
  /** Corner geometry scale. Default: `"lucent"`. */
  radiusScale?: LucentRadiusScale;
  /** Button corner style passed to `nsh-ui`'s `button-radius`. Default: `"pill"`. */
  buttonShape?: LucentButtonShape;
  /** When `true`, disables press scale (`scale-active: "1"`) and speeds up transitions. */
  reducedMotion?: boolean;
  /** Theme display name. Default: `"Lucent"`. */
  name?: string;
}

export type NshUiScopeTokenValue = string | number | { light: string; dark: string };
export type NshUiScopeTokens = Record<string, NshUiScopeTokenValue>;

/**
 * Map a single `LucentPalette` (light or dark) to the full semantic, surface, and component
 * color tokens recognized by `native-shell/nsh-ui` (`0.3.x`) and NSH Tailwind classes.
 */
export function toNshUiColorTokens(palette: LucentPalette): Record<string, string> {
  const isGlass = palette.surfaceStyle === "glass";
  const isContrast = palette.surfaceStyle === "contrast";
  const cardSurface = isGlass ? palette.glassTop : palette.solidSurface;
  const surfaceBorder = isContrast ? palette.rimBorderColor : palette.line;
  const menuSurface = isGlass ? palette.popoverSurface : palette.solidSurface;

  return {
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
    menu: menuSurface,
    "menu-foreground": palette.foreground,
    "menu-border": surfaceBorder,
    "menu-item-focus": palette.primarySoft,
    "menu-item-focus-foreground": palette.foreground,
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
    "chart-1": palette.primary,
    "chart-2": palette.good,
    "chart-3": palette.warn,
    "chart-4": palette.bad,
    "chart-5": palette.info,
    sidebar: cardSurface,
    "sidebar-foreground": palette.foreground,
    "sidebar-primary": palette.primary,
    "sidebar-primary-foreground": palette.primaryForeground,
    "sidebar-accent": palette.primarySoft,
    "sidebar-accent-foreground": palette.foreground,
    "sidebar-border": surfaceBorder,
    "sidebar-ring": palette.ring,
  };
}

/**
 * Backward-compatible alias for `toNshUiColorTokens`.
 */
export function toNshBaseThemeTokens(palette: LucentPalette): Record<string, string> {
  return toNshUiColorTokens(palette);
}

/**
 * Build non-color geometry, motion, shadow-tier, and blur tokens for `cssVars.theme` in `nsh-ui`.
 */
export function toNshUiThemeDimensions(options: NshUiThemeOptions = {}): Record<string, string> {
  const radii = LUCENT_RADII[options.radiusScale ?? "lucent"];
  const motion = LUCENT_MOTION[options.motionPreset ?? "expressive"];
  const surfaceStyle = options.surfaceStyle ?? "glass";
  const isContrast = surfaceStyle === "contrast";
  const isGlass = surfaceStyle === "glass";
  const buttonRadius = (options.buttonShape ?? "pill") === "pill" ? `${radii.pill}px` : `${radii.control}px`;

  return {
    radius: `${radii.control}px`,
    "radius-xs": `${Math.max(radii.badge - 3, 4)}px`,
    "radius-sm": `${radii.badge}px`,
    "radius-md": `${radii.control}px`,
    "radius-lg": `${radii.card}px`,
    "radius-xl": `${radii.panel}px`,
    duration: String(options.reducedMotion ? 0 : motion.durationFast),
    "scale-active": String(options.reducedMotion ? 1 : motion.pressScale),
    "button-radius": buttonRadius,
    "card-radius": `${radii.card}px`,
    "card-shadow": isContrast ? "0" : "2",
    "dialog-radius": `${radii.panel}px`,
    "dialog-shadow": isContrast ? "0" : "4",
    "popover-radius": `${radii.card}px`,
    "popover-shadow": isContrast ? "0" : "3",
    "menu-backdrop-blur": isGlass ? "24px" : "0px",
    "tabs-list-radius": `${radii.pill}px`,
    "toast-radius": `${radii.pill}px`,
    "toast-shadow": isContrast ? "0" : "3",
    "tooltip-radius": `${radii.badge}px`,
  };
}

/**
 * Generate a complete `nsh-ui` + NSH Tailwind compatible `theme.json` object for any wallpaper hue.
 * Pass the returned object directly to NSH's `setTheme(...)` at runtime or save as `theme.json` in `nsh.json`.
 */
export function buildNshUiThemeJson(options: NshUiThemeOptions = {}): NshThemeJson {
  const seedHue = options.seedHue ?? 250;
  const seedSaturation = options.seedSaturation;
  const surfaceStyle = options.surfaceStyle ?? "glass";

  const light = deriveLucentPalette({ seedHue, seedSaturation, mode: "light", surfaceStyle });
  const dark = deriveLucentPalette({ seedHue, seedSaturation, mode: "dark", surfaceStyle });

  return {
    name: options.name ?? "Lucent",
    cssVars: {
      theme: toNshUiThemeDimensions(options),
      light: toNshUiColorTokens(light),
      dark: toNshUiColorTokens(dark),
    },
  };
}

/**
 * Convenience overload preserved from v0.1 (`buildNshThemeJson(seedHue, name)`).
 */
export function buildNshThemeJson(seedHue = 250, name = "Lucent"): NshThemeJson {
  return buildNshUiThemeJson({ seedHue, name });
}

/**
 * Build a `ScopeTokens` map directly consumable by `nsh-ui`'s `<ThemeScope tokens={...}>`.
 * When `mode` is omitted, every color token emits `{ light, dark }` so it adapts to host appearance;
 * when `mode` is specified, colors resolve to that single appearance.
 */
export function toNshUiScopeTokens(
  options: NshUiThemeOptions & { mode?: LucentColorMode } = {},
): NshUiScopeTokens {
  const dims = toNshUiThemeDimensions(options);
  const out: NshUiScopeTokens = { ...dims };

  if (options.mode) {
    const palette = deriveLucentPalette({
      seedHue: options.seedHue,
      seedSaturation: options.seedSaturation,
      mode: options.mode,
      surfaceStyle: options.surfaceStyle,
    });
    const colors = toNshUiColorTokens(palette);
    for (const [key, value] of Object.entries(colors)) {
      out[key] = value;
    }
    return out;
  }

  const lightColors = toNshUiColorTokens(
    deriveLucentPalette({
      seedHue: options.seedHue,
      seedSaturation: options.seedSaturation,
      mode: "light",
      surfaceStyle: options.surfaceStyle,
    }),
  );
  const darkColors = toNshUiColorTokens(
    deriveLucentPalette({
      seedHue: options.seedHue,
      seedSaturation: options.seedSaturation,
      mode: "dark",
      surfaceStyle: options.surfaceStyle,
    }),
  );

  for (const key of Object.keys(lightColors)) {
    out[key] = { light: lightColors[key], dark: darkColors[key] };
  }
  return out;
}
