import { deriveLucentPalette, type LucentMotionPreset, type LucentPalette, type LucentRadiusScale } from "./derive.ts";

export interface LucentRadiusTokens {
  readonly panel: number;
  readonly card: number;
  readonly control: number;
  readonly badge: number;
  readonly pill: number;
}

export interface LucentMotionTokens {
  readonly preset: LucentMotionPreset;
  readonly springCss: `spring(${string})`;
  readonly springSnappyCss: `spring(${string})`;
  readonly springParams: { stiffness: number; damping: number; mass: number };
  readonly snappyParams: { stiffness: number; damping: number; mass: number };
  readonly pressScale: number;
  readonly durationFast: number;
  readonly durationNormal: number;
  readonly telemetryFrameRate: number;
}

export interface LucentSpacingTokens {
  readonly panelPad: number;
  readonly quickPad: number;
  readonly gap: number;
  readonly islandHeight: number;
  readonly islandGap: number;
}

export const LUCENT_RADII: Record<LucentRadiusScale, LucentRadiusTokens> = {
  lucent: {
    panel: 24,
    card: 14,
    control: 11,
    badge: 9,
    pill: 9999,
  },
  compact: {
    panel: 18,
    card: 11,
    control: 8,
    badge: 7,
    pill: 9999,
  },
};

export const LUCENT_SPACING: LucentSpacingTokens = {
  panelPad: 18,
  quickPad: 16,
  gap: 9,
  islandHeight: 44,
  islandGap: 8,
};

export const LUCENT_MOTION: Record<LucentMotionPreset, LucentMotionTokens> = {
  expressive: {
    preset: "expressive",
    springCss: "spring(580, 32, 1)",
    springSnappyCss: "spring(760, 40, 1)",
    springParams: { stiffness: 580, damping: 32, mass: 1 },
    snappyParams: { stiffness: 760, damping: 40, mass: 1 },
    pressScale: 0.94,
    durationFast: 160,
    durationNormal: 280,
    telemetryFrameRate: 30,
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
    telemetryFrameRate: 30,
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
    telemetryFrameRate: 15,
  },
};

export const LUCENT_TYPOGRAPHY = {
  clockSize: 32,
  greetingSize: 18,
  titleSize: 14,
  bodySize: 13,
  captionSize: 12,
  microSize: 11,
} as const;

/**
 * Map a LucentPalette to standard NSH semantic theme JSON structure (`nsh.json` `"theme"`).
 */
export function toNshBaseThemeTokens(palette: LucentPalette): Record<string, string> {
  return {
    background: palette.background,
    foreground: palette.foreground,
    card: palette.solidSurface,
    "card-foreground": palette.foreground,
    popover: palette.popoverSurface,
    "popover-foreground": palette.foreground,
    primary: palette.primary,
    "primary-foreground": palette.primaryForeground,
    secondary: palette.well,
    "secondary-foreground": palette.foreground,
    muted: palette.well,
    "muted-foreground": palette.mutedForeground,
    accent: palette.primarySoft,
    "accent-foreground": palette.foreground,
    destructive: palette.bad,
    "destructive-foreground": "#ffffff",
    border: palette.line,
    input: palette.line,
    ring: palette.ring,
    success: palette.good,
    warning: palette.warn,
    "chart-1": palette.primary,
    "chart-2": palette.good,
    "chart-3": palette.warn,
    "chart-4": palette.bad,
    "chart-5": palette.mutedForeground,
    sidebar: palette.solidSurface,
    "sidebar-foreground": palette.foreground,
    "sidebar-primary": palette.primary,
    "sidebar-primary-foreground": palette.primaryForeground,
    "sidebar-accent": palette.primarySoft,
    "sidebar-accent-foreground": palette.foreground,
    "sidebar-border": palette.line,
    "sidebar-ring": palette.ring,
  };
}

export interface NshThemeJson {
  name: string;
  cssVars: {
    theme: Record<string, string>;
    light: Record<string, string>;
    dark: Record<string, string>;
  };
}

/**
 * Generate an NSH-compatible `theme.json` object (`nsh.json` `"theme"`) for any wallpaper seed hue.
 * Ensures consumer Tailwind classes (`bg-primary`, `text-foreground`, `border-border`, `rounded-(--radius)`)
 * stay 100% synchronized with `LucentProvider`'s dynamic palette.
 */
export function buildNshThemeJson(seedHue = 250, name = "Lucent"): NshThemeJson {
  const light = deriveLucentPalette({ seedHue, mode: "light", surfaceStyle: "glass" });
  const dark = deriveLucentPalette({ seedHue, mode: "dark", surfaceStyle: "glass" });
  return {
    name,
    cssVars: {
      theme: {
        radius: "11px",
        "radius-md": "11px",
        "radius-lg": "14px",
        "radius-xl": "24px",
      },
      light: toNshBaseThemeTokens(light),
      dark: toNshBaseThemeTokens(dark),
    },
  };
}
