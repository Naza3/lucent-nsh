import type { Accessor, JSX } from "nsh";
import { computed } from "nsh";
import {
  buildNshUiThemeJson,
  deriveLucentPalette,
  LUCENT_MOTION,
  LUCENT_RADII,
  normalizeHue,
  toNshUiScopeTokens,
  type LucentButtonShape,
  type LucentColorMode,
  type LucentMotionPreset,
  type LucentMotionTokens,
  type LucentPalette,
  type LucentRadiusScale,
  type LucentRadiusTokens,
  type LucentSurfaceStyle,
  type NshThemeJson,
  type NshUiScopeTokens,
} from "../theme/index.ts";
import type { ResolvedMaterialTier } from "./material.ts";
import { LucentContext, useLucent, type LucentContextValue } from "./provider.tsx";

export interface LucentThemeScopeProps {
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
 * Local subtree theme override for Lucent components (parallels `nsh-ui`'s `<ThemeScope>`).
 * Any unset prop reactively inherits from the enclosing `LucentProvider` or outer `LucentThemeScope`.
 *
 * Pair with `useLucentScopeTokens()` to apply the exact same scoped palette to nested `nsh-ui` components:
 * ```tsx
 * <LucentThemeScope seedHue={36} mode="dark">
 *   <ThemeScope tokens={scopeTokens()} appearance="dark">...</ThemeScope>
 * </LucentThemeScope>
 * ```
 */
export function LucentThemeScope(props: LucentThemeScopeProps): JSX.Element {
  const parent = useLucent();

  const scopedHue = computed<number>(() =>
    props.seedHue !== undefined ? normalizeHue(props.seedHue) : parent.seedHue(),
  );
  const scopedMode = computed<LucentColorMode>(() => props.mode ?? parent.mode());
  const scopedSurface = computed<LucentSurfaceStyle>(() => props.surfaceStyle ?? parent.surfaceStyle());
  const scopedMotionPreset = computed<LucentMotionPreset>(
    () => props.motionPreset ?? parent.motionPreset(),
  );
  const scopedRadiusScale = computed<LucentRadiusScale>(
    () => props.radiusScale ?? parent.radiusScale(),
  );
  const scopedButtonShape = computed<LucentButtonShape>(
    () => props.buttonShape ?? parent.buttonShape(),
  );
  const scopedReducedMotion = computed<boolean>(
    () => parent.isReducedMotion() || scopedMotionPreset() === "calm",
  );
  const scopedMaterialOverride = computed<ResolvedMaterialTier | undefined>(
    () => props.materialOverride ?? parent.materialOverride(),
  );

  const scopedPalette = computed<LucentPalette>(() =>
    deriveLucentPalette({
      seedHue: scopedHue(),
      mode: scopedMode(),
      surfaceStyle: scopedSurface(),
    }),
  );

  const scopedRadii = computed<LucentRadiusTokens>(() => LUCENT_RADII[scopedRadiusScale()]);
  const scopedMotion = computed<LucentMotionTokens>(() =>
    scopedReducedMotion() ? LUCENT_MOTION.calm : LUCENT_MOTION[scopedMotionPreset()],
  );
  const scopedNshUiTheme = computed<NshThemeJson>(() =>
    buildNshUiThemeJson({
      seedHue: scopedHue(),
      surfaceStyle: scopedSurface(),
      motionPreset: scopedMotionPreset(),
      radiusScale: scopedRadiusScale(),
      buttonShape: scopedButtonShape(),
      reducedMotion: scopedReducedMotion(),
    }),
  );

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
  return computed<NshUiScopeTokens>(() =>
    toNshUiScopeTokens({
      seedHue: lucent.seedHue(),
      surfaceStyle: lucent.surfaceStyle(),
      motionPreset: lucent.motionPreset(),
      radiusScale: lucent.radiusScale(),
      buttonShape: lucent.buttonShape(),
      reducedMotion: lucent.isReducedMotion(),
      mode: options?.lockMode ? lucent.mode() : undefined,
    }),
  );
}
