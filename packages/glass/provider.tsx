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
  DEFAULT_EFFECTS_CONFIG,
  DEFAULT_GLASS_CONFIG,
  deriveLucentPalette,
  extractHueFromCssColor,
  LUCENT_MOTION,
  LUCENT_RADII,
  LUCENT_SPACING,
  LUCENT_THEME_SCHEMA_URL,
  mergeNshThemeVars,
  normalizeHue,
  themeFromLucentLook,
  type LucentBaseTone,
  type LucentButtonShape,
  type LucentColorMode,
  type LucentEffectsConfig,
  type LucentGlassConfig,
  type LucentMotionPreset,
  type LucentMotionTokens,
  type LucentPalette,
  type LucentRadiusScale,
  type LucentRadiusTokens,
  type LucentSpacingTokens,
  type LucentSurfaceStyle,
  type LucentThemeFile,
  type NshThemeJson,
  type NshThemeTokenOverrides,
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
  /** Active frosted-glass material parameters (blurPx, saturate, liquidVariant, tintDensity, specularRim, nestedPolicy). */
  readonly glassConfig: Accessor<LucentGlassConfig>;
  /** Active global defaults for Lucent visual effects (`SpotlightCard`, `BorderBeam`, `AuroraBackdrop`, `Tactile`). */
  readonly effectsConfig: Accessor<LucentEffectsConfig>;
  /** Active individual `nsh-ui` token overrides layered above the current theme. */
  readonly tokenOverrides: Accessor<NshThemeTokenOverrides>;
  /** Active Theme Studio Base62 look short code when a Studio theme/look is loaded. */
  readonly lookCode: Accessor<string | undefined>;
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
  /** Patch frosted-glass material parameters live (blurPx, saturate, liquidVariant, tintDensity, specularRim, nestedPolicy). */
  updateGlassConfig: (patch: Partial<LucentGlassConfig>) => void;
  /** Patch global visual-effects defaults live. */
  updateEffectsConfig: (patch: Partial<LucentEffectsConfig>) => void;
  /** Override or clear (when `value === undefined`) a single `nsh-ui` token in `theme`, `light`, or `dark`. */
  setTokenOverride: (section: "theme" | "light" | "dark", name: string, value: string | undefined) => void;
  /** Clear all single-token overrides. */
  clearTokenOverrides: () => void;
  /** Apply a complete exported `LucentThemeFile` (including `cssVars`, `lucent.material`, and `lucent.effects`). */
  applyTheme: (theme: LucentThemeFile) => void;
  /** Apply a Theme Studio Base62 look short code or URL (`l...` or `...?look=l...`). Returns `false` if invalid. */
  setLook: (codeOrUrl: string) => boolean;
  /** Snapshot the current runtime theme (including any single-token overrides) as a unified `LucentThemeFile`. */
  exportTheme: () => LucentThemeFile;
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
  glassConfig: () => DEFAULT_GLASS_CONFIG,
  effectsConfig: () => DEFAULT_EFFECTS_CONFIG,
  tokenOverrides: () => ({}),
  lookCode: () => undefined,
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
  updateGlassConfig: () => {},
  updateEffectsConfig: () => {},
  setTokenOverride: () => {},
  clearTokenOverrides: () => {},
  applyTheme: () => {},
  setLook: () => false,
  exportTheme: () => ({
    $schema: LUCENT_THEME_SCHEMA_URL,
    ...DEFAULT_NSH_UI_THEME,
    lucent: {
      version: 1,
      seed: { hue: 250, saturation: 0.78, baseTone: "tinted", density: "default" },
      material: DEFAULT_GLASS_CONFIG,
      effects: DEFAULT_EFFECTS_CONFIG,
    },
  }),
};

export const LucentContext = context<LucentContextValue>(fallbackContext);

export function useLucent(): LucentContextValue {
  return LucentContext();
}

export interface LucentProviderProps {
  /** Optional exported `LucentThemeFile` (including `cssVars`, `lucent.material`, and `lucent.effects`). */
  theme?: LucentThemeFile;
  /** Optional Theme Studio Base62 short code or shared URL (`l...` or `...?look=l...`). */
  look?: string;
  /** Optional partial frosted-glass material override. */
  glass?: Partial<LucentGlassConfig>;
  /** Optional partial visual-effects default override. */
  effects?: Partial<LucentEffectsConfig>;
  /** Optional initial per-token `nsh-ui` overrides layered above the active theme. */
  tokenOverrides?: NshThemeTokenOverrides;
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
   * via `setTheme(...)` whenever hue, surface style, glass material, motion, or radii change. Default: `true`.
   */
  syncHostTheme?: boolean;
  /** Optional explicit material tier override (useful in visual gallery & headless tests). */
  materialOverride?: ResolvedMaterialTier;
  children?: JSX.Element;
}

/**
 * Root theme, frosted-glass material, visual effects, and `nsh-ui` live-sync provider for Lucent NSH apps.
 * Accepts either granular props (`seedHue`, `surfaceStyle`, `glass`, `effects`), a full exported
 * `theme` (`LucentThemeFile`), or a compact Theme Studio `look` short code (`l...`), and synchronizes
 * all 55 `nsh-ui` components + Lucent glass surfaces + effects in lockstep.
 */
export function LucentProvider(props: LucentProviderProps): JSX.Element {
  const initialTheme: LucentThemeFile | null =
    props.theme ?? (props.look ? themeFromLucentLook(props.look) : null);

  const hueSettingSig = signal<number | "system">(
    props.seedHue !== undefined
      ? props.seedHue === "system"
        ? "system"
        : normalizeHue(props.seedHue)
      : initialTheme
        ? normalizeHue(initialTheme.lucent.seed.hue)
        : 250,
  );
  const satSig = signal<number>(initialTheme?.lucent.seed.saturation ?? 0.78);
  const baseToneSig = signal<LucentBaseTone>(initialTheme?.lucent.seed.baseTone ?? "tinted");
  const modeSettingSig = signal<"system" | LucentColorMode>(props.mode ?? "dark");
  const surfaceSig = signal<LucentSurfaceStyle>(
    props.surfaceStyle ?? props.glass?.surfaceStyle ?? initialTheme?.lucent.material.surfaceStyle ?? "glass",
  );
  const motionSig = signal<LucentMotionPreset>(
    props.motionPreset ?? props.effects?.motionPreset ?? initialTheme?.lucent.effects.motionPreset ?? "expressive",
  );
  const calmForceSig = signal<boolean>(motionSig() === "calm");
  const radiusScaleSig = signal<LucentRadiusScale>(
    props.radiusScale ?? (initialTheme?.lucent.seed.density === "compact" ? "compact" : "lucent"),
  );
  const buttonShapeSig = signal<LucentButtonShape>(props.buttonShape ?? "pill");
  const materialOverrideSig = signal<ResolvedMaterialTier | undefined>(props.materialOverride);

  const glassConfigSig = signal<LucentGlassConfig>({
    ...DEFAULT_GLASS_CONFIG,
    ...initialTheme?.lucent.material,
    ...props.glass,
    surfaceStyle: surfaceSig(),
  });

  const effectsConfigSig = signal<LucentEffectsConfig>({
    ...DEFAULT_EFFECTS_CONFIG,
    ...initialTheme?.lucent.effects,
    ...props.effects,
    motionPreset: motionSig(),
  });

  // Preserve custom exported cssVars (radius, control-height, fonts, icon-library, chart ramp, menus) above base defaults.
  const customThemeBaseSig = signal<LucentThemeFile | null>(initialTheme);
  const tokenOverridesSig = signal<NshThemeTokenOverrides>(props.tokenOverrides ?? {});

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

  const resolvedGlassConfig = computed<LucentGlassConfig>(() => ({
    ...glassConfigSig(),
    surfaceStyle: surfaceSig(),
  }));

  const resolvedEffectsConfig = computed<LucentEffectsConfig>(() => ({
    ...effectsConfigSig(),
    motionPreset: isReducedMotion() ? "calm" : motionSig(),
  }));

  const palette = computed<LucentPalette>(() => {
    const gc = resolvedGlassConfig();
    return deriveLucentPalette({
      seedHue: resolvedHue(),
      seedSaturation: satSig(),
      mode: resolvedMode(),
      surfaceStyle: gc.surfaceStyle,
      baseTone: baseToneSig(),
      tintDensity: gc.tintDensity,
      specularRim: gc.specularRim,
      rimOpacity: gc.rimOpacity,
    });
  });

  const radii = computed<LucentRadiusTokens>(() => LUCENT_RADII[radiusScaleSig()]);
  const motion = computed<LucentMotionTokens>(() =>
    isReducedMotion() ? LUCENT_MOTION.calm : LUCENT_MOTION[motionSig()],
  );

  const nshUiTheme = computed<NshThemeJson>(() => {
    const custom = customThemeBaseSig();
    const gc = resolvedGlassConfig();
    const derived = buildNshUiThemeJson({
      name: custom?.name ?? "Lucent",
      seedHue: resolvedHue(),
      seedSaturation: satSig(),
      surfaceStyle: gc.surfaceStyle,
      baseTone: baseToneSig(),
      tintDensity: gc.tintDensity,
      specularRim: gc.specularRim,
      rimOpacity: gc.rimOpacity,
      blurPx: gc.blurPx,
      motionPreset: motionSig(),
      radiusScale: radiusScaleSig(),
      buttonShape: buttonShapeSig(),
      reducedMotion: isReducedMotion(),
    });
    return mergeNshThemeVars(derived, custom, tokenOverridesSig());
  });

  // Push live color scheme and theme changes to NSH's host registry so nsh-ui components & Tailwind classes stay in sync from frame 1.
  effect(() => {
    if (props.syncHostTheme === false) return;
    const scheme = modeSettingSig();
    try {
      setColorScheme(scheme);
    } catch {
      // Ignore in headless/test environments without host appearance hook.
    }
  });

  effect(() => {
    if (props.syncHostTheme === false) return;
    const themeFile = nshUiTheme();
    try {
      setTheme(themeFile);
    } catch {
      // Ignore in headless/test environments without host theme binding.
    }
  });

  const applyTheme = (theme: LucentThemeFile) => {
    customThemeBaseSig.set(theme);
    hueSettingSig.set(normalizeHue(theme.lucent.seed.hue));
    satSig.set(theme.lucent.seed.saturation);
    baseToneSig.set(theme.lucent.seed.baseTone);
    surfaceSig.set(theme.lucent.material.surfaceStyle);
    motionSig.set(theme.lucent.effects.motionPreset);
    calmForceSig.set(theme.lucent.effects.motionPreset === "calm");
    radiusScaleSig.set(theme.lucent.seed.density === "compact" ? "compact" : "lucent");
    glassConfigSig.set({ ...DEFAULT_GLASS_CONFIG, ...theme.lucent.material });
    effectsConfigSig.set({ ...DEFAULT_EFFECTS_CONFIG, ...theme.lucent.effects });
  };

  const lookCode = computed<string | undefined>(() => customThemeBaseSig()?.look);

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
    glassConfig: resolvedGlassConfig,
    effectsConfig: resolvedEffectsConfig,
    tokenOverrides: tokenOverridesSig,
    lookCode,
    nshUiTheme,
    setSeedHue: (h) => {
      customThemeBaseSig.set(null);
      hueSettingSig.set(h === "system" ? "system" : normalizeHue(h));
    },
    setWallpaperTint: (cssColor) => {
      const extracted = extractHueFromCssColor(cssColor);
      if (extracted === null) return false;
      customThemeBaseSig.set(null);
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
    setSurfaceStyle: (s) => {
      customThemeBaseSig.set(null);
      surfaceSig.set(s);
      glassConfigSig.set({ ...glassConfigSig(), surfaceStyle: s });
    },
    setMotionPreset: (p) => {
      customThemeBaseSig.set(null);
      motionSig.set(p);
      calmForceSig.set(p === "calm");
      effectsConfigSig.set({ ...effectsConfigSig(), motionPreset: p });
    },
    setCalmMode: (calm) => {
      customThemeBaseSig.set(null);
      calmForceSig.set(calm);
      if (calm) motionSig.set("calm");
      else if (motionSig() === "calm") motionSig.set("expressive");
    },
    setRadiusScale: (scale) => {
      customThemeBaseSig.set(null);
      radiusScaleSig.set(scale);
    },
    setButtonShape: (shape) => {
      customThemeBaseSig.set(null);
      buttonShapeSig.set(shape);
    },
    setMaterialOverride: (tier) => materialOverrideSig.set(tier),
    updateGlassConfig: (patch) => {
      customThemeBaseSig.set(null);
      const next = { ...glassConfigSig(), ...patch };
      glassConfigSig.set(next);
      if (patch.surfaceStyle) surfaceSig.set(patch.surfaceStyle);
    },
    updateEffectsConfig: (patch) => {
      const next = { ...effectsConfigSig(), ...patch };
      effectsConfigSig.set(next);
      if (patch.motionPreset) {
        motionSig.set(patch.motionPreset);
        calmForceSig.set(patch.motionPreset === "calm");
      }
    },
    setTokenOverride: (section, name, val) => {
      const cur = tokenOverridesSig();
      const bucket = { ...(cur[section] ?? {}) };
      if (val === undefined || val.trim() === "") {
        delete bucket[name];
      } else {
        bucket[name] = val.trim();
      }
      tokenOverridesSig.set({ ...cur, [section]: bucket });
    },
    clearTokenOverrides: () => tokenOverridesSig.set({}),
    applyTheme,
    setLook: (codeOrUrl) => {
      const decoded = themeFromLucentLook(codeOrUrl);
      if (!decoded) return false;
      applyTheme(decoded);
      return true;
    },
    exportTheme: () => {
      const active = nshUiTheme();
      const custom = customThemeBaseSig();
      return {
        $schema: LUCENT_THEME_SCHEMA_URL,
        name: active.name,
        ...(custom?.look ? { look: custom.look } : {}),
        cssVars: active.cssVars,
        lucent: {
          version: 1,
          seed: {
            hue: resolvedHue(),
            saturation: satSig(),
            baseTone: baseToneSig(),
            density: radiusScaleSig() === "compact" ? "compact" : "default",
          },
          material: resolvedGlassConfig(),
          effects: resolvedEffectsConfig(),
        },
      };
    },
  };

  return <LucentContext.Provider value={value}>{props.children}</LucentContext.Provider>;
}
