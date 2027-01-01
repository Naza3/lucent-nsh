import {
  deriveLucentPalette,
  type LucentBaseTone,
  type LucentColorMode,
  type LucentMotionPreset,
  type LucentPalette,
  type LucentRadiusScale,
  type LucentSurfaceStyle,
  type LucentTintDensity,
} from "./derive.ts";
import { LUCENT_MOTION, LUCENT_RADII } from "./tokens.ts";

export type LucentButtonShape = "pill" | "rounded";
export type LucentMenuSurface = "glass" | "solid" | "inverted" | "inverted-glass";
export type LucentMenuAccent = "subtle" | "bold";
export type LucentIconLibrary = "lucide" | "tabler" | "phosphor" | "remix";

export const ICON_LIBRARY_INDEX: Record<LucentIconLibrary, string> = {
  lucide: "0",
  tabler: "1",
  phosphor: "2",
  remix: "3",
};

export interface NshThemeJson {
  name: string;
  cssVars: {
    theme: Record<string, string>;
    light: Record<string, string>;
    dark: Record<string, string>;
  };
}

export interface NshThemeTokenOverrides {
  theme?: Record<string, string>;
  light?: Record<string, string>;
  dark?: Record<string, string>;
}

/**
 * Merge base derived `cssVars` with an optional full Studio/custom theme and live single-token
 * overrides. Precedence (highest wins): `overrides` > `custom` > `derived`.
 */
export function mergeNshThemeVars(
  derived: NshThemeJson,
  custom?: NshThemeJson | null,
  overrides?: NshThemeTokenOverrides | null,
): NshThemeJson {
  return {
    name: custom?.name ?? derived.name,
    cssVars: {
      theme: {
        ...derived.cssVars.theme,
        ...(custom?.cssVars.theme ?? {}),
        ...(overrides?.theme ?? {}),
      },
      light: {
        ...derived.cssVars.light,
        ...(custom?.cssVars.light ?? {}),
        ...(overrides?.light ?? {}),
      },
      dark: {
        ...derived.cssVars.dark,
        ...(custom?.cssVars.dark ?? {}),
        ...(overrides?.dark ?? {}),
      },
    },
  };
}

export interface NshUiThemeOptions {
  /** Dominant wallpaper hue (0..360). Default: `250`. */
  seedHue?: number;
  /** Optional saturation seed (0..1). Default: `0.78`. */
  seedSaturation?: number;
  /** Surface rendering tier. Default: `"glass"`. */
  surfaceStyle?: LucentSurfaceStyle;
  /** Neutral backdrop/surface tint family. Default: `"tinted"`. */
  baseTone?: LucentBaseTone;
  /** Frosted-glass opacity density. Default: `"balanced"`. */
  tintDensity?: LucentTintDensity;
  /** Enable 1px specular rim inside panel shadows. Default: `true`. */
  specularRim?: boolean;
  /** Specular rim multiplier (0..1.5). Default: `1`. */
  rimOpacity?: number;
  /** Custom frosted backdrop blur in px (`menu-backdrop-blur`). Default: `24` in glass mode. */
  blurPx?: number;
  /** Motion feel preset synced to `duration` and `scale-active`. Default: `"expressive"`. */
  motionPreset?: LucentMotionPreset;
  /** Corner geometry scale. Default: `"lucent"`. */
  radiusScale?: LucentRadiusScale;
  /** Explicit base control radius override in px (0..24). */
  radiusPx?: number;
  /** Button corner style passed to `nsh-ui`'s `button-radius`. Default: `"pill"`. */
  buttonShape?: LucentButtonShape;
  /** Control height token (`control-height`), e.g. `32` (default) or `28` (compact). */
  controlHeightPx?: number;
  /** Control font size token (`text-control`), e.g. `14` (default) or `13` (compact). */
  textControlPx?: number;
  /** Optional body font family string (`font-sans`). */
  fontSans?: string;
  /** Optional heading font family string (`font-heading`). */
  fontHeading?: string;
  /** Icon set index mapped to `nsh-ui`'s `icon-library`. Default: `"lucide"`. */
  iconLibrary?: LucentIconLibrary;
  /** Menu surface style (`glass`, `solid`, `inverted`, `inverted-glass`). Default: `"glass"`. */
  menuSurface?: LucentMenuSurface;
  /** Menu focused-item emphasis (`subtle` or `bold`). Default: `"subtle"`. */
  menuAccent?: LucentMenuAccent;
  /** Optional custom 5-color chart ramp per appearance. */
  chartColors?: {
    light: readonly [string, string, string, string, string];
    dark: readonly [string, string, string, string, string];
  };
  /** When `true`, disables press scale (`scale-active: "1"`) and speeds up transitions. */
  reducedMotion?: boolean;
  /** Theme display name. Default: `"Lucent"`. */
  name?: string;
}

export type NshUiScopeTokenValue = string | number | { light: string; dark: string };
export type NshUiScopeTokens = Record<string, NshUiScopeTokenValue>;

/**
 * Map a single `LucentPalette` (light or dark) to the full semantic, surface, and component
 * color tokens recognized by `native-shell/nsh-ui` (`0.2.1+`) and NSH Tailwind classes.
 */
export function toNshUiColorTokens(
  palette: LucentPalette,
  extras?: {
    oppositePalette?: LucentPalette;
    menuSurface?: LucentMenuSurface;
    menuAccent?: LucentMenuAccent;
    charts?: readonly [string, string, string, string, string];
  },
): Record<string, string> {
  const isGlass = palette.surfaceStyle === "glass";
  const isContrast = palette.surfaceStyle === "contrast";
  const cardSurface = isGlass ? palette.glassTop : palette.solidSurface;
  const surfaceBorder = isContrast ? palette.rimBorderColor : palette.line;

  const hasCustomMenu = extras?.menuSurface !== undefined || extras?.menuAccent !== undefined;
  const menuSurface = extras?.menuSurface;
  const menuAccent = extras?.menuAccent ?? "subtle";
  const menuInverted =
    (menuSurface === "inverted" || menuSurface === "inverted-glass") && extras?.oppositePalette;
  const menuSource = menuInverted ? extras.oppositePalette! : palette;
  const menuBg = !hasCustomMenu
    ? isGlass
      ? palette.popoverSurface
      : palette.solidSurface
    : !isContrast && (menuSurface === "glass" || menuSurface === "inverted-glass")
      ? menuSource.glassTop
      : menuSource.solidSurface;
  const menuBorder = isContrast ? menuSource.rimBorderColor : menuSource.line;
  const menuFocusBg =
    menuAccent === "bold" ? menuSource.primary : menuSource.primarySoft;
  const menuFocusFg =
    menuAccent === "bold" ? menuSource.primaryForeground : menuSource.foreground;

  const [c1, c2, c3, c4, c5] = extras?.charts ?? [
    palette.primary,
    palette.good,
    palette.warn,
    palette.bad,
    palette.info,
  ];

  const out: Record<string, string> = {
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
    "sidebar-ring": palette.ring,
  };

  if (hasCustomMenu) {
    out["menu-muted-foreground"] = menuSource.mutedForeground;
    out["menu-separator"] = menuBorder;
  }

  return out;
}

/**
 * Backward-compatible alias for `toNshUiColorTokens`.
 */
export function toNshBaseThemeTokens(palette: LucentPalette): Record<string, string> {
  return toNshUiColorTokens(palette);
}

/**
 * Build non-color geometry, motion, shadow-tier, font, icon, and blur tokens for `cssVars.theme` in `nsh-ui`.
 */
export function toNshUiThemeDimensions(options: NshUiThemeOptions = {}): Record<string, string> {
  const baseRadii = LUCENT_RADII[options.radiusScale ?? "lucent"];
  const motion = LUCENT_MOTION[options.motionPreset ?? "expressive"];
  const surfaceStyle = options.surfaceStyle ?? "glass";
  const isContrast = surfaceStyle === "contrast";
  const isGlass = surfaceStyle === "glass";

  const controlR =
    options.radiusPx !== undefined ? Math.max(0, Math.round(options.radiusPx)) : baseRadii.control;
  const badgeR = options.radiusPx !== undefined ? Math.max(0, Math.round(controlR * 0.75)) : baseRadii.badge;
  const cardR = options.radiusPx !== undefined ? Math.max(0, Math.round(controlR * 1.28)) : baseRadii.card;
  const panelR = options.radiusPx !== undefined ? Math.max(0, Math.round(controlR * 2.15)) : baseRadii.panel;
  const xsR = options.radiusPx !== undefined ? Math.max(0, Math.round(controlR * 0.45)) : Math.max(badgeR - 3, 4);

  const buttonRadius =
    controlR === 0
      ? "0px"
      : (options.buttonShape ?? "pill") === "pill"
        ? `${baseRadii.pill}px`
        : `${controlR}px`;

  const menuTranslucent =
    !isContrast &&
    (options.menuSurface === "glass" ||
      options.menuSurface === "inverted-glass" ||
      (options.menuSurface === undefined && isGlass));
  const menuBlur = menuTranslucent ? Math.max(0, Math.round(options.blurPx ?? 24)) : 0;

  const out: Record<string, string> = {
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
    "tooltip-radius": `${badgeR}px`,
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

/**
 * Generate a complete `nsh-ui` + NSH Tailwind compatible `theme.json` object for any wallpaper hue.
 * Pass the returned object directly to NSH's `setTheme(...)` at runtime or save as `theme.json` in `nsh.json`.
 */
export function buildNshUiThemeJson(options: NshUiThemeOptions = {}): NshThemeJson {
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
    rimOpacity: options.rimOpacity,
  });
  const dark = deriveLucentPalette({
    seedHue,
    seedSaturation,
    mode: "dark",
    surfaceStyle,
    baseTone: options.baseTone,
    tintDensity: options.tintDensity,
    specularRim: options.specularRim,
    rimOpacity: options.rimOpacity,
  });

  return {
    name: options.name ?? "Lucent",
    cssVars: {
      theme: toNshUiThemeDimensions(options),
      light: toNshUiColorTokens(light, {
        oppositePalette: dark,
        menuSurface: options.menuSurface,
        menuAccent: options.menuAccent,
        charts: options.chartColors?.light,
      }),
      dark: toNshUiColorTokens(dark, {
        oppositePalette: light,
        menuSurface: options.menuSurface,
        menuAccent: options.menuAccent,
        charts: options.chartColors?.dark,
      }),
    },
  };
}

/**
 * Convenience compatibility overload (`buildNshThemeJson(seedHue, name)`).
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
  const theme = buildNshUiThemeJson(options);
  const out: NshUiScopeTokens = { ...theme.cssVars.theme };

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
