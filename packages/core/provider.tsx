import type { Accessor, JSX } from "nsh";
import { accentColor, colorScheme, computed, context, reduceMotion, setColorScheme, signal } from "nsh";
import {
  deriveLucentPalette,
  extractHueFromCssColor,
  normalizeHue,
  LUCENT_MOTION,
  LUCENT_RADII,
  LUCENT_SPACING,
  type LucentColorMode,
  type LucentMotionPreset,
  type LucentMotionTokens,
  type LucentPalette,
  type LucentRadiusScale,
  type LucentRadiusTokens,
  type LucentSpacingTokens,
  type LucentSurfaceStyle,
} from "../theme/index.ts";
import type { ResolvedMaterialTier } from "./material.ts";

export interface LucentContextValue {
  readonly seedHue: Accessor<number>;
  readonly mode: Accessor<LucentColorMode>;
  readonly surfaceStyle: Accessor<LucentSurfaceStyle>;
  readonly motionPreset: Accessor<LucentMotionPreset>;
  readonly isReducedMotion: Accessor<boolean>;
  readonly palette: Accessor<LucentPalette>;
  readonly radii: Accessor<LucentRadiusTokens>;
  readonly motion: Accessor<LucentMotionTokens>;
  readonly spacing: LucentSpacingTokens;
  readonly materialOverride: Accessor<ResolvedMaterialTier | undefined>;
  setSeedHue: (hue: number) => void;
  setMode: (mode: "system" | LucentColorMode) => void;
  toggleMode: () => void;
  setSurfaceStyle: (style: LucentSurfaceStyle) => void;
  setMotionPreset: (preset: LucentMotionPreset) => void;
  setCalmMode: (calm: boolean) => void;
  setMaterialOverride: (tier: ResolvedMaterialTier | undefined) => void;
}

const DEFAULT_PALETTE = deriveLucentPalette({ seedHue: 250, mode: "dark", surfaceStyle: "glass" });

const fallbackContext: LucentContextValue = {
  seedHue: () => 250,
  mode: () => "dark",
  surfaceStyle: () => "glass",
  motionPreset: () => "expressive",
  isReducedMotion: () => false,
  palette: () => DEFAULT_PALETTE,
  radii: () => LUCENT_RADII.lucent,
  motion: () => LUCENT_MOTION.expressive,
  spacing: LUCENT_SPACING,
  materialOverride: () => undefined,
  setSeedHue: () => {},
  setMode: () => {},
  toggleMode: () => {},
  setSurfaceStyle: () => {},
  setMotionPreset: () => {},
  setCalmMode: () => {},
  setMaterialOverride: () => {},
};

export const LucentContext = context<LucentContextValue>(fallbackContext);

export function useLucent(): LucentContextValue {
  return LucentContext();
}

export interface LucentProviderProps {
  /** Initial wallpaper seed hue (0..360) or `"system"` to derive from OS accentColor. Default: `250`. */
  seedHue?: number | "system";
  /** Initial color mode (`"system"` follows NSH `colorScheme()`). Default: `"dark"`. */
  mode?: "system" | LucentColorMode;
  /** Initial glass surface rendering mode. Default: `"glass"`. */
  surfaceStyle?: LucentSurfaceStyle;
  /** Motion feel preset. Default: `"expressive"`. */
  motionPreset?: LucentMotionPreset;
  /** Corner geometry scale. Default: `"lucent"`. */
  radiusScale?: LucentRadiusScale;
  /** Optional explicit material tier override (useful in visual gallery & headless tests). */
  materialOverride?: ResolvedMaterialTier;
  children?: JSX.Element;
}

/**
 * Root theme, material, and motion provider for Lucent NSH apps.
 * Dynamically recomputes WCAG-safe tokens whenever `seedHue`, `mode`, or `surfaceStyle` changes.
 */
export function LucentProvider(props: LucentProviderProps): JSX.Element {
  const initialHue =
    props.seedHue === "system"
      ? (extractHueFromCssColor(accentColor() ?? "") ?? 250)
      : normalizeHue(props.seedHue ?? 250);

  const hueSig = signal<number>(initialHue);
  const modeSettingSig = signal<"system" | LucentColorMode>(props.mode ?? "dark");
  const surfaceSig = signal<LucentSurfaceStyle>(props.surfaceStyle ?? "glass");
  const motionSig = signal<LucentMotionPreset>(props.motionPreset ?? "expressive");
  const calmForceSig = signal<boolean>(props.motionPreset === "calm");
  const materialOverrideSig = signal<ResolvedMaterialTier | undefined>(props.materialOverride);

  const resolvedMode = computed<LucentColorMode>(() => {
    const setting = modeSettingSig();
    return setting === "system" ? colorScheme() : setting;
  });

  const isReducedMotion = computed<boolean>(() => {
    return reduceMotion() || calmForceSig() || motionSig() === "calm";
  });

  const palette = computed<LucentPalette>(() =>
    deriveLucentPalette({
      seedHue: hueSig(),
      mode: resolvedMode(),
      surfaceStyle: surfaceSig(),
    }),
  );

  const radii = computed<LucentRadiusTokens>(() => LUCENT_RADII[props.radiusScale ?? "lucent"]);
  const motion = computed<LucentMotionTokens>(() =>
    isReducedMotion() ? LUCENT_MOTION.calm : LUCENT_MOTION[motionSig()],
  );

  const value: LucentContextValue = {
    seedHue: hueSig,
    mode: resolvedMode,
    surfaceStyle: surfaceSig,
    motionPreset: motionSig,
    isReducedMotion,
    palette,
    radii,
    motion,
    spacing: LUCENT_SPACING,
    materialOverride: materialOverrideSig,
    setSeedHue: (h) => hueSig.set(normalizeHue(h)),
    setMode: (m) => {
      modeSettingSig.set(m);
      try {
        setColorScheme(m);
      } catch {
        // Ignore in headless environments without host appearance hook.
      }
    },
    toggleMode: () => {
      const next: LucentColorMode = resolvedMode() === "dark" ? "light" : "dark";
      modeSettingSig.set(next);
      try {
        setColorScheme(next);
      } catch {
        // Ignore in headless environments.
      }
    },
    setSurfaceStyle: (s) => surfaceSig.set(s),
    setMotionPreset: (p) => {
      motionSig.set(p);
      calmForceSig.set(p === "calm");
    },
    setCalmMode: (calm) => {
      calmForceSig.set(calm);
      if (calm) motionSig.set("calm");
      else if (motionSig() === "calm") motionSig.set("expressive");
    },
    setMaterialOverride: (tier) => materialOverrideSig.set(tier),
  };

  return <LucentContext.Provider value={value}>{props.children}</LucentContext.Provider>;
}
