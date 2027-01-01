import type { Accessor, JSX } from "nsh";
import {
  accentColor,
  batch,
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
  extractThemeSpecFromFile,
  LUCENT_MOTION,
  LUCENT_RADII,
  LUCENT_SPACING,
  LUCENT_THEME_SCHEMA_URL,
  mergeNshThemeVars,
  mergeTokenOverrides,
  normalizeHue,
  themeFromLucentLook,
  validateNshThemeTokenOverride,
  type ExtractedThemeSpec,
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
import {
  currentPlatformProbe,
  resolvePerformanceMode,
  type LucentPerformanceMode,
  type ResolvedMaterialTier,
  type ResolvedPerformanceMode,
} from "./material.ts";

export interface LucentContextValue {
  readonly seedHue: Accessor<number>;
  readonly seedSaturation: Accessor<number>;
  readonly baseTone: Accessor<LucentBaseTone>;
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
  /** Configured rendering performance policy (`"auto" | "quality" | "balanced" | "performance"`). */
  readonly performanceMode: Accessor<LucentPerformanceMode>;
  /** Concrete platform-resolved rendering performance tier (`"quality" | "balanced" | "performance"`). */
  readonly effectivePerformanceMode: Accessor<ResolvedPerformanceMode>;
  /** Active frosted-glass material parameters (blurPx, saturate, liquidVariant, tintDensity, specularRim, nestedPolicy). */
  readonly glassConfig: Accessor<LucentGlassConfig>;
  /** Active global defaults for Lucent visual effects (`SpotlightCard`, `BorderBeam`, `AuroraBackdrop`, `Tactile`). */
  readonly effectsConfig: Accessor<LucentEffectsConfig>;
  /** Active individual `nsh-ui` token overrides layered above the current theme. */
  readonly tokenOverrides: Accessor<NshThemeTokenOverrides>;
  /** Structured metadata & custom residual tokens from the active Studio/custom theme. */
  readonly themeSpec: Accessor<ExtractedThemeSpec>;
  /** Active Theme Studio Base62 look short code when a Studio theme/look is loaded unmodified. */
  readonly lookCode: Accessor<string | undefined>;
  /** Last validation or host `setTheme()` error message, if any. */
  readonly lastThemeError: Accessor<string | null>;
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
  /** Change rendering performance policy live (`"auto" | "quality" | "balanced" | "performance"`). */
  setPerformanceMode: (mode: LucentPerformanceMode) => void;
  /** Patch frosted-glass material parameters live (blurPx, saturate, liquidVariant, tintDensity, specularRim, nestedPolicy). */
  updateGlassConfig: (patch: Partial<LucentGlassConfig>) => void;
  /** Patch global visual-effects defaults live. */
  updateEffectsConfig: (patch: Partial<LucentEffectsConfig>) => void;
  /**
   * Override or clear (when `value === undefined`) a single `nsh-ui` token in `theme`, `light`, or `dark`.
   * Pre-validates colors & numeric tokens and returns `false` (setting `lastThemeError`) if invalid.
   */
  setTokenOverride: (
    section: "theme" | "light" | "dark",
    name: string,
    value: string | undefined,
  ) => boolean;
  /** Clear all single-token overrides. */
  clearTokenOverrides: () => void;
  /** Apply a complete exported `LucentThemeFile` (including `cssVars`, `lucent.material`, and `lucent.effects`). */
  applyTheme: (theme: LucentThemeFile) => void;
  /** Apply a Theme Studio Base62 look short code or URL (`l1-...` / `l...` or `...?look=...`). Returns `false` if invalid. */
  setLook: (codeOrUrl: string) => boolean;
  /** Snapshot the current runtime theme (including any single-token overrides) as a unified `LucentThemeFile`. */
  exportTheme: () => LucentThemeFile;
}

const DEFAULT_PALETTE = deriveLucentPalette({ seedHue: 250, mode: "dark", surfaceStyle: "glass" });
const DEFAULT_NSH_UI_THEME = buildNshUiThemeJson({ seedHue: 250, surfaceStyle: "glass" });
const DEFAULT_THEME_SPEC: ExtractedThemeSpec = { name: "Lucent", customVars: {} };

const fallbackContext: LucentContextValue = {
  seedHue: () => 250,
  seedSaturation: () => 0.78,
  baseTone: () => "tinted",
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
  performanceMode: () => "auto",
  effectivePerformanceMode: () => resolvePerformanceMode("auto", currentPlatformProbe()),
  glassConfig: () => DEFAULT_GLASS_CONFIG,
  effectsConfig: () => DEFAULT_EFFECTS_CONFIG,
  tokenOverrides: () => ({}),
  themeSpec: () => DEFAULT_THEME_SPEC,
  lookCode: () => undefined,
  lastThemeError: () => null,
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
  setPerformanceMode: () => {},
  updateGlassConfig: () => {},
  updateEffectsConfig: () => {},
  setTokenOverride: () => false,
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
  /** Optional Theme Studio Base62 short code or shared URL (`l1-...` / `l...` or `...?look=...`). */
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
  /**
   * Rendering performance policy (`"auto"` default).
   * `"auto"` resolves to `"balanced"` on Windows (safe 12px Direct2D blur cap, static aurora,
   * hover-driven BorderBeam, throttled pointer tracking) and `"quality"` on macOS/iOS/Android/Web.
   */
  performanceMode?: LucentPerformanceMode;
  children?: JSX.Element;
}

function hasAnyOverride(ov: NshThemeTokenOverrides): boolean {
  return (
    Object.keys(ov.theme ?? {}).length > 0 ||
    Object.keys(ov.light ?? {}).length > 0 ||
    Object.keys(ov.dark ?? {}).length > 0
  );
}

/**
 * Root theme, frosted-glass material, visual effects, and `nsh-ui` live-sync provider for Lucent NSH apps.
 * Uses a unified single-source state model so granular props (`seedHue`, `glass`, `effects`),
 * full exported `theme` (`LucentThemeFile`), compact Studio `look` codes, and single-token overrides
 * compose cleanly without losing fonts, chart ramps, menu surfaces, or control heights.
 */
export function LucentProvider(props: LucentProviderProps): JSX.Element {
  const initialTheme: LucentThemeFile | null =
    props.theme ?? (props.look ? themeFromLucentLook(props.look) : null);
  const rawInitialSpec: ExtractedThemeSpec = initialTheme
    ? extractThemeSpecFromFile(initialTheme)
    : DEFAULT_THEME_SPEC;

  const hasInitialAxisOverride =
    props.seedHue !== undefined ||
    props.surfaceStyle !== undefined ||
    props.motionPreset !== undefined ||
    props.radiusScale !== undefined ||
    props.buttonShape !== undefined ||
    props.glass !== undefined ||
    props.effects !== undefined;

  const initialSpec: ExtractedThemeSpec = {
    ...rawInitialSpec,
    look: hasInitialAxisOverride ? undefined : rawInitialSpec.look,
    radiusPx: props.radiusScale !== undefined ? undefined : rawInitialSpec.radiusPx,
    customVars:
      props.seedHue !== undefined || props.surfaceStyle !== undefined
        ? { theme: rawInitialSpec.customVars.theme }
        : rawInitialSpec.customVars,
  };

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
    props.surfaceStyle ??
      props.glass?.surfaceStyle ??
      initialTheme?.lucent.material.surfaceStyle ??
      "glass",
  );
  const motionSig = signal<LucentMotionPreset>(
    props.motionPreset ??
      props.effects?.motionPreset ??
      initialTheme?.lucent.effects.motionPreset ??
      "expressive",
  );
  const calmForceSig = signal<boolean>(motionSig() === "calm");
  const radiusScaleSig = signal<LucentRadiusScale>(
    props.radiusScale ?? (initialTheme?.lucent.seed.density === "compact" ? "compact" : "lucent"),
  );
  const buttonShapeSig = signal<LucentButtonShape>(
    props.buttonShape ?? rawInitialSpec.buttonShape ?? "pill",
  );
  const materialOverrideSig = signal<ResolvedMaterialTier | undefined>(props.materialOverride);
  const performanceModeSig = signal<LucentPerformanceMode>(props.performanceMode ?? "auto");
  const effectivePerformanceMode = computed<ResolvedPerformanceMode>(() =>
    resolvePerformanceMode(performanceModeSig(), currentPlatformProbe()),
  );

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

  // Single structured metadata store preserving fonts, chart ramps, menu style, icon library, heights, and residual custom vars.
  const themeSpecSig = signal<ExtractedThemeSpec>(initialSpec);
  const tokenOverridesSig = signal<NshThemeTokenOverrides>(props.tokenOverrides ?? {});
  const lastThemeErrorSig = signal<string | null>(null);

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
    const spec = themeSpecSig();
    const gc = resolvedGlassConfig();
    const derived = buildNshUiThemeJson({
      name: spec.name,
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
      radiusPx: spec.radiusPx,
      buttonShape: buttonShapeSig(),
      controlHeightPx: spec.controlHeightPx,
      textControlPx: spec.textControlPx,
      fontSans: spec.fontSans,
      fontHeading: spec.fontHeading,
      iconLibrary: spec.iconLibrary,
      menuSurface: spec.menuSurface,
      menuAccent: spec.menuAccent,
      chartColors: spec.chartColors,
      reducedMotion: isReducedMotion(),
    });
    const combinedOverrides = mergeTokenOverrides(spec.customVars, tokenOverridesSig());
    return mergeNshThemeVars(derived, null, combinedOverrides);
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

  let lastValidOverrides: NshThemeTokenOverrides = props.tokenOverrides ?? {};

  effect(() => {
    if (props.syncHostTheme === false) return;
    const themeFile = nshUiTheme();
    const currentOverrides = tokenOverridesSig();
    try {
      setTheme(themeFile);
      lastValidOverrides = currentOverrides;
      if (lastThemeErrorSig() !== null) lastThemeErrorSig.set(null);
    } catch (err) {
      if (err instanceof TypeError) {
        lastThemeErrorSig.set(err.message);
        // Roll back offending overrides so subsequent hue/blur/theme updates are never permanently poisoned.
        if (hasAnyOverride(currentOverrides) && currentOverrides !== lastValidOverrides) {
          tokenOverridesSig.set(lastValidOverrides);
        }
      }
      // Otherwise ignore in headless/test environments without host theme binding.
    }
  });

  const markLookDiverged = (clearColorExtras = false, clearRadiusPx = false) => {
    const cur = themeSpecSig();
    const nextCustomVars = clearColorExtras ? { theme: cur.customVars.theme } : cur.customVars;
    if (
      cur.look !== undefined ||
      (clearColorExtras && (cur.customVars.light || cur.customVars.dark)) ||
      (clearRadiusPx && cur.radiusPx !== undefined)
    ) {
      themeSpecSig.set({
        ...cur,
        look: undefined,
        radiusPx: clearRadiusPx ? undefined : cur.radiusPx,
        customVars: nextCustomVars,
      });
    }
  };

  const applyTheme = (theme: LucentThemeFile) => {
    const spec = extractThemeSpecFromFile(theme);
    batch(() => {
      themeSpecSig.set(spec);
      hueSettingSig.set(normalizeHue(theme.lucent.seed.hue));
      satSig.set(theme.lucent.seed.saturation);
      baseToneSig.set(theme.lucent.seed.baseTone);
      surfaceSig.set(theme.lucent.material.surfaceStyle);
      motionSig.set(theme.lucent.effects.motionPreset);
      calmForceSig.set(theme.lucent.effects.motionPreset === "calm");
      radiusScaleSig.set(theme.lucent.seed.density === "compact" ? "compact" : "lucent");
      if (spec.buttonShape) buttonShapeSig.set(spec.buttonShape);
      glassConfigSig.set({ ...DEFAULT_GLASS_CONFIG, ...theme.lucent.material });
      effectsConfigSig.set({ ...DEFAULT_EFFECTS_CONFIG, ...theme.lucent.effects });
    });
  };

  const lookCode = computed<string | undefined>(() => themeSpecSig().look);

  const value: LucentContextValue = {
    seedHue: resolvedHue,
    seedSaturation: satSig,
    baseTone: baseToneSig,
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
    performanceMode: performanceModeSig,
    effectivePerformanceMode,
    glassConfig: resolvedGlassConfig,
    effectsConfig: resolvedEffectsConfig,
    tokenOverrides: tokenOverridesSig,
    themeSpec: themeSpecSig,
    lookCode,
    lastThemeError: lastThemeErrorSig,
    nshUiTheme,
    setSeedHue: (h) => {
      batch(() => {
        markLookDiverged(true);
        hueSettingSig.set(h === "system" ? "system" : normalizeHue(h));
      });
    },
    setWallpaperTint: (cssColor) => {
      const extracted = extractHueFromCssColor(cssColor);
      if (extracted === null) return false;
      batch(() => {
        markLookDiverged(true);
        hueSettingSig.set(extracted);
      });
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
      batch(() => {
        markLookDiverged(true);
        surfaceSig.set(s);
        glassConfigSig.set({ ...glassConfigSig(), surfaceStyle: s });
      });
    },
    setMotionPreset: (p) => {
      batch(() => {
        markLookDiverged();
        motionSig.set(p);
        calmForceSig.set(p === "calm");
        effectsConfigSig.set({ ...effectsConfigSig(), motionPreset: p });
      });
    },
    setCalmMode: (calm) => {
      batch(() => {
        markLookDiverged();
        calmForceSig.set(calm);
        if (calm) motionSig.set("calm");
        else if (motionSig() === "calm") motionSig.set("expressive");
      });
    },
    setRadiusScale: (scale) => {
      batch(() => {
        markLookDiverged(false, true);
        radiusScaleSig.set(scale);
      });
    },
    setButtonShape: (shape) => {
      batch(() => {
        markLookDiverged();
        buttonShapeSig.set(shape);
      });
    },
    setMaterialOverride: (tier) => materialOverrideSig.set(tier),
    setPerformanceMode: (mode) => performanceModeSig.set(mode),
    updateGlassConfig: (patch) => {
      batch(() => {
        markLookDiverged(patch.surfaceStyle !== undefined || patch.tintDensity !== undefined);
        const next = { ...glassConfigSig(), ...patch };
        glassConfigSig.set(next);
        if (patch.surfaceStyle) surfaceSig.set(patch.surfaceStyle);
      });
    },
    updateEffectsConfig: (patch) => {
      batch(() => {
        markLookDiverged();
        const next = { ...effectsConfigSig(), ...patch };
        effectsConfigSig.set(next);
        if (patch.motionPreset) {
          motionSig.set(patch.motionPreset);
          calmForceSig.set(patch.motionPreset === "calm");
        }
      });
    },
    setTokenOverride: (section, name, val) => {
      const cur = tokenOverridesSig();
      const bucket = { ...(cur[section] ?? {}) };
      if (val === undefined || val.trim() === "") {
        delete bucket[name];
        lastThemeErrorSig.set(null);
        tokenOverridesSig.set({ ...cur, [section]: bucket });
        return true;
      }
      const check = validateNshThemeTokenOverride(section, name, val);
      if (!check.ok) {
        lastThemeErrorSig.set(check.reason);
        return false;
      }
      lastThemeErrorSig.set(null);
      bucket[name.trim()] = val.trim();
      tokenOverridesSig.set({ ...cur, [section]: bucket });
      return true;
    },
    clearTokenOverrides: () => {
      lastThemeErrorSig.set(null);
      tokenOverridesSig.set({});
    },
    applyTheme,
    setLook: (codeOrUrl) => {
      const decoded = themeFromLucentLook(codeOrUrl);
      if (!decoded) return false;
      applyTheme(decoded);
      return true;
    },
    exportTheme: () => {
      const active = nshUiTheme();
      const spec = themeSpecSig();
      return {
        $schema: LUCENT_THEME_SCHEMA_URL,
        name: active.name,
        ...(spec.look ? { look: spec.look } : {}),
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
