import type { Accessor, JSX } from "nsh";
import { computed } from "nsh";
import {
  buildNshUiThemeJson,
  deriveLucentPalette,
  LUCENT_MOTION,
  LUCENT_RADII,
  normalizeHue,
  themeFromLucentLook,
  toNshUiScopeTokens,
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
import type { ResolvedMaterialTier } from "./material.ts";
import { LucentContext, useLucent, type LucentContextValue } from "./provider.tsx";

export interface LucentThemeScopeProps {
  /** Optional exported `LucentThemeFile` scoped strictly to this subtree. */
  theme?: LucentThemeFile;
  /** Optional Theme Studio Base62 short code (`l...`) scoped strictly to this subtree. */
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
  children?: JSX.Element;
}

/**
 * Local subtree theme, frosted-glass material, and visual-effects override for Lucent components
 * (parallels `nsh-ui`'s `<ThemeScope>`). Any unset prop reactively inherits from the enclosing
 * `LucentProvider` or outer `LucentThemeScope`.
 */
export function LucentThemeScope(props: LucentThemeScopeProps): JSX.Element {
  const parent = useLucent();

  const resolvedScopedTheme = computed<LucentThemeFile | null>(
    () => props.theme ?? (props.look ? themeFromLucentLook(props.look) : null),
  );

  const scopedHue = computed<number>(() => {
    if (props.seedHue !== undefined) return normalizeHue(props.seedHue);
    const t = resolvedScopedTheme();
    return t ? normalizeHue(t.lucent.seed.hue) : parent.seedHue();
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
  const scopedButtonShape = computed<LucentButtonShape>(
    () => props.buttonShape ?? parent.buttonShape(),
  );
  const scopedReducedMotion = computed<boolean>(
    () => parent.isReducedMotion() || scopedMotionPreset() === "calm",
  );
  const scopedMaterialOverride = computed<ResolvedMaterialTier | undefined>(
    () => props.materialOverride ?? parent.materialOverride(),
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
    const t = resolvedScopedTheme();
    return deriveLucentPalette({
      seedHue: scopedHue(),
      seedSaturation: t?.lucent.seed.saturation,
      mode: scopedMode(),
      surfaceStyle: gc.surfaceStyle,
      baseTone: t?.lucent.seed.baseTone,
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
    const t = resolvedScopedTheme();
    return buildNshUiThemeJson({
      name: t?.name ?? "Lucent Scope",
      seedHue: scopedHue(),
      seedSaturation: t?.lucent.seed.saturation,
      surfaceStyle: gc.surfaceStyle,
      baseTone: t?.lucent.seed.baseTone,
      tintDensity: gc.tintDensity,
      specularRim: gc.specularRim,
      rimOpacity: gc.rimOpacity,
      blurPx: gc.blurPx,
      motionPreset: scopedMotionPreset(),
      radiusScale: scopedRadiusScale(),
      buttonShape: scopedButtonShape(),
      reducedMotion: scopedReducedMotion(),
    });
  });

  const value: LucentContextValue = {
    ...parent,
    seedHue: scopedHue,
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
    glassConfig: scopedGlassConfig,
    effectsConfig: scopedEffectsConfig,
    nshUiTheme: scopedNshUiTheme,
  };

  return <LucentContext.Provider value={value}>{props.children}</LucentContext.Provider>;
}

/**
 * Reactive accessor returning a `ScopeTokens` map derived from the active `LucentProvider` or
 * `LucentThemeScope`, ready to pass straight into `nsh-ui`'s `<ThemeScope tokens={scopeTokens()} />`.
 */
export function useLucentScopeTokens(options?: {
  /** Lock tokens to the active Lucent mode instead of emitting `{ light, dark }` pairs. */
  lockMode?: boolean;
}): Accessor<NshUiScopeTokens> {
  const lucent = useLucent();
  return computed<NshUiScopeTokens>(() => {
    const gc = lucent.glassConfig();
    return toNshUiScopeTokens({
      seedHue: lucent.seedHue(),
      surfaceStyle: gc.surfaceStyle,
      tintDensity: gc.tintDensity,
      specularRim: gc.specularRim,
      rimOpacity: gc.rimOpacity,
      blurPx: gc.blurPx,
      motionPreset: lucent.motionPreset(),
      radiusScale: lucent.radiusScale(),
      buttonShape: lucent.buttonShape(),
      reducedMotion: lucent.isReducedMotion(),
      mode: options?.lockMode ? lucent.mode() : undefined,
    });
  });
}
