import type { LucentMotionPreset, LucentRadiusScale } from "./derive.ts";

export {
  buildNshThemeJson,
  buildNshUiThemeJson,
  diffNshThemeVars,
  ICON_LIBRARY_INDEX,
  mergeNshThemeVars,
  mergeTokenOverrides,
  themeJsonToScopeTokens,
  toNshBaseThemeTokens,
  toNshUiColorTokens,
  toNshUiScopeTokens,
  toNshUiThemeDimensions,
  validateNshThemeTokenOverride,
  type LucentButtonShape,
  type LucentIconLibrary,
  type LucentMenuAccent,
  type LucentMenuSurface,
  type NshThemeJson,
  type NshThemeTokenOverrides,
  type NshUiScopeTokens,
  type NshUiScopeTokenValue,
  type NshUiThemeOptions,
} from "./nsh-ui-bridge.ts";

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
