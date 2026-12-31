import type { Accessor, JSX } from "nsh";
import {
  accentColor,
  colorScheme,
  computed,
  context,
  effect,
  reduceMotion,
  setColorScheme,
  setTheme,
  signal,
} from "nsh";
import {
  buildNshUiThemeJson,
  deriveLucentPalette,
  extractHueFromCssColor,
  LUCENT_MOTION,
  LUCENT_RADII,
  LUCENT_SPACING,
  normalizeHue,
  type LucentButtonShape,
  type LucentColorMode,
  type LucentMotionPreset,
  type LucentMotionTokens,
  type LucentPalette,
  type LucentRadiusScale,
  type LucentRadiusTokens,
  type LucentSpacingTokens,
  type LucentSurfaceStyle,
  type NshThemeJson,
} from "../theme/index.ts";
import type { ResolvedMaterialTier } from "./material.ts";

export interface LucentContextValue {
  readonly seedHue: Accessor<number>;
  readonly mode: Accessor<LucentColorMode>;
  readonly surfaceStyle: Accessor<LucentSurfaceStyle>;
  readonly motionPreset: Accessor<LucentMotionPreset>;
  readonly radiusScale: Accessor<LucentRadiusScale>;
  readonly buttonShape: Accessor<LucentButtonShape>;
  readonly isReducedMotion: Accessor<boolean>;
  readonly palette: Accessor<LucentPalette>;
  readonly radii: Accessor<LucentRadiusTokens>;
  readonly motion: Accessor<LucentMotionTokens>;
  readonly spacing: LucentSpacingTokens;
  readonly materialOverride: Accessor<ResolvedMaterialTier | undefined>;
  /** Full `nsh-ui` + Tailwind compatible theme JSON reactively synced to current Lucent state. */
  readonly nshUiTheme: Accessor<NshThemeJson>;
  /** Set hue (0..360°) or `"system"` to track the OS accent color live. */
  setSeedHue: (hue: number | "system") => void;
  /** Extract hue from any `#hex` or `rgb()/rgba()` CSS color string; returns `false` if achromatic/invalid. */
  setWallpaperTint: (cssColor: string) => boolean;
  setMode: (mode: "system" | LucentColorMode) => void;
  toggleMode: () => void;
  setSurfaceStyle: (style: LucentSurfaceStyle) => void;
  setMotionPreset: (preset: LucentMotionPreset) => void;
  setCalmMode: (calm: boolean) => void;
  setRadiusScale: (scale: LucentRadiusScale) => void;
  setButtonShape: (shape: LucentButtonShape) => void;
  setMaterialOverride: (tier: ResolvedMaterialTier | undefined) => void;
}

const DEFAULT_PALETTE = deriveLucentPalette({ seedHue: 250, mode: "dark", surfaceStyle: "glass" });
const DEFAULT_NSH_UI_THEME = buildNshUiThemeJson({ seedHue: 250, surfaceStyle: "glass" });

const fallbackContext: LucentContextValue = {
  seedHue: () => 250,
  mode: () => "dark",
  surfaceStyle: () => "glass",
  motionPreset: () => "expressive",
  radiusScale: () => "lucent",
  buttonShape: () => "pill",
  isReducedMotion: () => false,
  palette: () => DEFAULT_PALETTE,
  radii: () => LUCENT_RADII.lucent,
  motion: () => LUCENT_MOTION.expressive,
  spacing: LUCENT_SPACING,
  materialOverride: () => undefined,
  nshUiTheme: () => DEFAULT_NSH_UI_THEME,
  setSeedHue: () => {},
  setWallpaperTint: () => false,
  setMode: () => {},
  toggleMode: () => {},
  setSurfaceStyle: () => {},
  setMotionPreset: () => {},
  setCalmMode: () => {},
  setRadiusScale: () => {},
  setButtonShape: () => {},
  setMaterialOverride: () => {},
};

export const LucentContext = context<LucentContextValue>(fallbackContext);

export function useLucent(): LucentContextValue {
  return LucentContext();
}

export interface LucentProviderProps {
  /** Initial wallpaper seed hue (0..360) or `"system"` to track OS `accentColor()` live. Default: `250`. */
  seedHue?: number | "system";
  /** Initial color mode (`"system"` follows NSH `colorScheme()`). Default: `"dark"`. */
  mode?: "system" | LucentColorMode;
  /** Initial glass surface rendering mode. Default: `"glass"`. */
  surfaceStyle?: LucentSurfaceStyle;
  /** Motion feel preset. Default: `"expressive"`. */
  motionPreset?: LucentMotionPreset;
  /** Corner geometry scale. Default: `"lucent"`. */
  radiusScale?: LucentRadiusScale;
  /** Button corner style synchronized to `nsh-ui`'s `button-radius`. Default: `"pill"`. */
  buttonShape?: LucentButtonShape;
  /**
   * Automatically synchronize the derived `nsh-ui` + Tailwind theme tokens to the NSH runtime
   * via `setTheme(...)` whenever hue, surface style, motion, or radii change. Default: `true`.
   */
  syncHostTheme?: boolean;
  /** Optional explicit material tier override (useful in visual gallery & headless tests). */
  materialOverride?: ResolvedMaterialTier;
  children?: JSX.Element;
}

/**
 * Root theme, material, motion, and `nsh-ui` live-sync provider for Lucent NSH apps.
 * Dynamically recomputes WCAG-safe tokens and calls NSH `setTheme()` whenever `seedHue`, `mode`,
 * `surfaceStyle`, `motionPreset`, or `radiusScale` changes so all 55 `nsh-ui` components and
 * Tailwind utility classes stay 100% synchronized with Lucent glass surfaces.
 */
export function LucentProvider(props: LucentProviderProps): JSX.Element {
  const hueSettingSig = signal<number | "system">(
    props.seedHue === "system" ? "system" : normalizeHue(props.seedHue ?? 250),
  );
  const modeSettingSig = signal<"system" | LucentColorMode>(props.mode ?? "dark");
  const surfaceSig = signal<LucentSurfaceStyle>(props.surfaceStyle ?? "glass");
  const motionSig = signal<LucentMotionPreset>(props.motionPreset ?? "expressive");
  const calmForceSig = signal<boolean>(props.motionPreset === "calm");
  const radiusScaleSig = signal<LucentRadiusScale>(props.radiusScale ?? "lucent");
  const buttonShapeSig = signal<LucentButtonShape>(props.buttonShape ?? "pill");
  const materialOverrideSig = signal<ResolvedMaterialTier | undefined>(props.materialOverride);

  const resolvedHue = computed<number>(() => {
    const setting = hueSettingSig();
    if (setting === "system") {
      return extractHueFromCssColor(accentColor() ?? "") ?? 250;
    }
    return setting;
  });

  const resolvedMode = computed<LucentColorMode>(() => {
    const setting = modeSettingSig();
    return setting === "system" ? colorScheme() : setting;
  });

  const isReducedMotion = computed<boolean>(() => {
    return reduceMotion() || calmForceSig() || motionSig() === "calm";
  });

  const palette = computed<LucentPalette>(() =>
    deriveLucentPalette({
      seedHue: resolvedHue(),
      mode: resolvedMode(),
      surfaceStyle: surfaceSig(),
    }),
  );

  const radii = computed<LucentRadiusTokens>(() => LUCENT_RADII[radiusScaleSig()]);
  const motion = computed<LucentMotionTokens>(() =>
    isReducedMotion() ? LUCENT_MOTION.calm : LUCENT_MOTION[motionSig()],
  );

  const nshUiTheme = computed<NshThemeJson>(() =>
    buildNshUiThemeJson({
      seedHue: resolvedHue(),
      surfaceStyle: surfaceSig(),
      motionPreset: motionSig(),
      radiusScale: radiusScaleSig(),
      buttonShape: buttonShapeSig(),
      reducedMotion: isReducedMotion(),
    }),
  );

  // Push live theme changes to NSH's host theme registry so nsh-ui components & Tailwind classes stay in sync.
  effect(() => {
    if (props.syncHostTheme === false) return;
    const themeFile = nshUiTheme();
    try {
      setTheme(themeFile);
    } catch {
      // Ignore in headless/test environments without host theme binding.
    }
  });

  const value: LucentContextValue = {
    seedHue: resolvedHue,
    mode: resolvedMode,
    surfaceStyle: surfaceSig,
    motionPreset: motionSig,
    radiusScale: radiusScaleSig,
    buttonShape: buttonShapeSig,
    isReducedMotion,
    palette,
    radii,
    motion,
    spacing: LUCENT_SPACING,
    materialOverride: materialOverrideSig,
    nshUiTheme,
    setSeedHue: (h) => {
      hueSettingSig.set(h === "system" ? "system" : normalizeHue(h));
    },
    setWallpaperTint: (cssColor) => {
      const extracted = extractHueFromCssColor(cssColor);
      if (extracted === null) return false;
      hueSettingSig.set(extracted);
      return true;
    },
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
    setRadiusScale: (scale) => radiusScaleSig.set(scale),
    setButtonShape: (shape) => buttonShapeSig.set(shape),
    setMaterialOverride: (tier) => materialOverrideSig.set(tier),
  };

  return <LucentContext.Provider value={value}>{props.children}</LucentContext.Provider>;
}
