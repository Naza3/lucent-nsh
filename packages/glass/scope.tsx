import type { Accessor, JSX } from "nsh";
import { computed } from "nsh";
import {
  buildNshUiThemeJson,
  deriveLucentPalette,
  extractThemeSpecFromFile,
  LUCENT_MOTION,
  LUCENT_RADII,
  mergeNshThemeVars,
  mergeTokenOverrides,
  normalizeHue,
  themeFromLucentLook,
  themeJsonToScopeTokens,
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
  type LucentSurfaceStyle,
  type LucentThemeFile,
  type NshThemeJson,
  type NshUiScopeTokens,
} from "../theme/index.ts";
import {
  currentPlatformProbe,
  resolvePerformanceMode,
  type LucentPerformanceMode,
  type ResolvedMaterialTier,
  type ResolvedPerformanceMode,
} from "./material.ts";
import { LucentContext, useLucent, type LucentContextValue } from "./provider.tsx";

export interface LucentThemeScopeProps {
  /** Optional exported `LucentThemeFile` scoped strictly to this subtree. */
  theme?: LucentThemeFile;
  /** Optional Theme Studio Base62 short code (`l1-...` / `l...`) scoped strictly to this subtree. */
  look?: string;
  /** Optional partial frosted-glass material override for this subtree. */
  glass?: Partial<LucentGlassConfig>;
  /** Optional partial visual-effects override for this subtree. */
  effects?: Partial<LucentEffectsConfig>;
  /** Override seed hue (0..360°) for this subtree. Inherits parent when omitted. */
  seedHue?: number;
  /** Override color mode for this subtree. Inherits parent when omitted. */
  mode?: LucentColorMode;
  /** Override surface style for this subtree. Inherits parent when omitted. */
  surfaceStyle?: LucentSurfaceStyle;
  /** Override motion preset for this subtree. Inherits parent when omitted. */
  motionPreset?: LucentMotionPreset;
  /** Override corner radius scale for this subtree. Inherits parent when omitted. */
  radiusScale?: LucentRadiusScale;
  /** Override button shape token for this subtree. Inherits parent when omitted. */
  buttonShape?: LucentButtonShape;
  /** Override glass material tier for this subtree. */
  materialOverride?: ResolvedMaterialTier;
  /** Override rendering performance policy for this subtree. */
  performanceMode?: LucentPerformanceMode;
  children?: JSX.Element;
}

/**
 * Local subtree theme, frosted-glass material, and visual-effects override for Lucent components
 * (parallels `nsh-ui`'s `<ThemeScope>`). Any unset prop reactively inherits from the enclosing
 * `LucentProvider` or outer `LucentThemeScope` — preserving fonts, chart ramps, menu styles,
 * control heights, and custom tokens cleanly.
 */
export function LucentThemeScope(props: LucentThemeScopeProps): JSX.Element {
  const parent = useLucent();

  const resolvedScopedTheme = computed<LucentThemeFile | null>(
    () => props.theme ?? (props.look ? themeFromLucentLook(props.look) : null),
  );

  const scopedThemeSpec = computed<ExtractedThemeSpec>(() => {
    const t = resolvedScopedTheme();
    const base = t ? extractThemeSpecFromFile(t) : parent.themeSpec();
    const axisOverridden =
      props.seedHue !== undefined ||
      props.surfaceStyle !== undefined ||
      props.motionPreset !== undefined ||
      props.radiusScale !== undefined ||
      props.buttonShape !== undefined ||
      props.glass !== undefined ||
      props.effects !== undefined;
    return {
      ...base,
      look: axisOverridden ? undefined : base.look,
      radiusPx: props.radiusScale !== undefined ? undefined : base.radiusPx,
      customVars:
        props.seedHue !== undefined || props.surfaceStyle !== undefined
          ? { theme: base.customVars.theme }
          : base.customVars,
    };
  });

  const scopedHue = computed<number>(() => {
    if (props.seedHue !== undefined) return normalizeHue(props.seedHue);
    const t = resolvedScopedTheme();
    return t ? normalizeHue(t.lucent.seed.hue) : parent.seedHue();
  });
  const scopedSaturation = computed<number>(() => {
    const t = resolvedScopedTheme();
    return t ? t.lucent.seed.saturation : parent.seedSaturation();
  });
  const scopedBaseTone = computed<LucentBaseTone>(() => {
    const t = resolvedScopedTheme();
    return t ? t.lucent.seed.baseTone : parent.baseTone();
  });
  const scopedMode = computed<LucentColorMode>(() => props.mode ?? parent.mode());
  const scopedSurface = computed<LucentSurfaceStyle>(() => {
    if (props.surfaceStyle) return props.surfaceStyle;
    if (props.glass?.surfaceStyle) return props.glass.surfaceStyle;
    const t = resolvedScopedTheme();
    return t ? t.lucent.material.surfaceStyle : parent.surfaceStyle();
  });
  const scopedMotionPreset = computed<LucentMotionPreset>(() => {
    if (props.motionPreset) return props.motionPreset;
    if (props.effects?.motionPreset) return props.effects.motionPreset;
    const t = resolvedScopedTheme();
    return t ? t.lucent.effects.motionPreset : parent.motionPreset();
  });
  const scopedRadiusScale = computed<LucentRadiusScale>(() => {
    if (props.radiusScale) return props.radiusScale;
    const t = resolvedScopedTheme();
    if (t) return t.lucent.seed.density === "compact" ? "compact" : "lucent";
    return parent.radiusScale();
  });
  const scopedButtonShape = computed<LucentButtonShape>(() => {
    if (props.buttonShape) return props.buttonShape;
    const t = resolvedScopedTheme();
    if (t) {
      const extracted = extractThemeSpecFromFile(t);
      if (extracted.buttonShape) return extracted.buttonShape;
    }
    return parent.buttonShape();
  });
  const scopedReducedMotion = computed<boolean>(
    () => parent.isReducedMotion() || scopedMotionPreset() === "calm",
  );
  const scopedMaterialOverride = computed<ResolvedMaterialTier | undefined>(
    () => props.materialOverride ?? parent.materialOverride(),
  );
  const scopedPerformanceMode = computed<LucentPerformanceMode>(
    () => props.performanceMode ?? parent.performanceMode(),
  );
  const scopedEffectivePerformanceMode = computed<ResolvedPerformanceMode>(() =>
    resolvePerformanceMode(scopedPerformanceMode(), currentPlatformProbe()),
  );

  const scopedGlassConfig = computed<LucentGlassConfig>(() => ({
    ...parent.glassConfig(),
    ...resolvedScopedTheme()?.lucent.material,
    ...props.glass,
    surfaceStyle: scopedSurface(),
  }));

  const scopedEffectsConfig = computed<LucentEffectsConfig>(() => ({
    ...parent.effectsConfig(),
    ...resolvedScopedTheme()?.lucent.effects,
    ...props.effects,
    motionPreset: scopedReducedMotion() ? "calm" : scopedMotionPreset(),
  }));

  const scopedPalette = computed<LucentPalette>(() => {
    const gc = scopedGlassConfig();
    return deriveLucentPalette({
      seedHue: scopedHue(),
      seedSaturation: scopedSaturation(),
      mode: scopedMode(),
      surfaceStyle: gc.surfaceStyle,
      baseTone: scopedBaseTone(),
      tintDensity: gc.tintDensity,
      specularRim: gc.specularRim,
      rimOpacity: gc.rimOpacity,
    });
  });

  const scopedRadii = computed<LucentRadiusTokens>(() => LUCENT_RADII[scopedRadiusScale()]);
  const scopedMotion = computed<LucentMotionTokens>(() =>
    scopedReducedMotion() ? LUCENT_MOTION.calm : LUCENT_MOTION[scopedMotionPreset()],
  );
  const scopedNshUiTheme = computed<NshThemeJson>(() => {
    const gc = scopedGlassConfig();
    const spec = scopedThemeSpec();
    const derived = buildNshUiThemeJson({
      name: spec.name || "Lucent Scope",
      seedHue: scopedHue(),
      seedSaturation: scopedSaturation(),
      surfaceStyle: gc.surfaceStyle,
      baseTone: scopedBaseTone(),
      tintDensity: gc.tintDensity,
      specularRim: gc.specularRim,
      rimOpacity: gc.rimOpacity,
      blurPx: gc.blurPx,
      motionPreset: scopedMotionPreset(),
      radiusScale: scopedRadiusScale(),
      radiusPx: spec.radiusPx,
      buttonShape: scopedButtonShape(),
      controlHeightPx: spec.controlHeightPx,
      textControlPx: spec.textControlPx,
      fontSans: spec.fontSans,
      fontHeading: spec.fontHeading,
      iconLibrary: spec.iconLibrary,
      menuSurface: spec.menuSurface,
      menuAccent: spec.menuAccent,
      chartColors: spec.chartColors,
      reducedMotion: scopedReducedMotion(),
    });
    const combinedOverrides = resolvedScopedTheme()
      ? spec.customVars
      : mergeTokenOverrides(spec.customVars, parent.tokenOverrides());
    return mergeNshThemeVars(derived, null, combinedOverrides);
  });

  const scopedLookCode = computed<string | undefined>(() => scopedThemeSpec().look);

  const value: LucentContextValue = {
    ...parent,
    seedHue: scopedHue,
    seedSaturation: scopedSaturation,
    baseTone: scopedBaseTone,
    mode: scopedMode,
    surfaceStyle: scopedSurface,
    motionPreset: scopedMotionPreset,
    radiusScale: scopedRadiusScale,
    buttonShape: scopedButtonShape,
    isReducedMotion: scopedReducedMotion,
    palette: scopedPalette,
    radii: scopedRadii,
    motion: scopedMotion,
    materialOverride: scopedMaterialOverride,
    performanceMode: scopedPerformanceMode,
    effectivePerformanceMode: scopedEffectivePerformanceMode,
    glassConfig: scopedGlassConfig,
    effectsConfig: scopedEffectsConfig,
    themeSpec: scopedThemeSpec,
    lookCode: scopedLookCode,
    nshUiTheme: scopedNshUiTheme,
  };

  return <LucentContext.Provider value={value}>{props.children}</LucentContext.Provider>;
}

/**
 * Reactive accessor returning a `ScopeTokens` map directly from the active `LucentProvider` or
 * `LucentThemeScope` `nshUiTheme()` — preserving fonts, chart ramps, menu surfaces, control heights,
 * and token overrides for `nsh-ui`'s `<ThemeScope tokens={scopeTokens()} />`.
 */
export function useLucentScopeTokens(options?: {
  /** Lock tokens to the active Lucent mode instead of emitting `{ light, dark }` pairs. */
  lockMode?: boolean;
}): Accessor<NshUiScopeTokens> {
  const lucent = useLucent();
  return computed<NshUiScopeTokens>(() =>
    themeJsonToScopeTokens(lucent.nshUiTheme(), options?.lockMode ? lucent.mode() : undefined),
  );
}
