import type { JSX, StyleProp, ViewProps, ViewStyle } from "nsh";
import { computed, split, View } from "nsh";
import { useLucent } from "../glass/provider.tsx";
import {
  deriveBackdropMesh,
  deriveHueAccent,
  hexToRgb,
  rgbToCss,
  type LucentBackdropIntensity,
} from "../theme/index.ts";

export interface AuroraBackdropProps extends Omit<ViewProps, "style"> {
  /** Override color mode. Defaults to active `LucentProvider` mode. */
  mode?: "dark" | "light";
  /** Override seed hue (0..360°). Defaults to active `LucentProvider` `seedHue()`. */
  seedHue?: number;
  /** Color vibrancy tier. Default: `"balanced"`. */
  intensity?: LucentBackdropIntensity;
  /** Enable subtle low-frequency (15Hz) UI-thread aurora pulse overlay. Default: `true`. */
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Dynamic `seedHue`-synchronized ambient aurora canvas for hero screens, launchers, and desktop shells.
 * Renders a layered diffuse orb mesh plus an optional ultra-low-frequency UI-thread breathing sheen
 * that automatically pauses under `reduceMotion()`, `calm`, or `contrast` mode.
 */
export function AuroraBackdrop(props: AuroraBackdropProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "mode",
    "seedHue",
    "intensity",
    "animated",
    "style",
    "children",
  ]);

  const effectiveMode = () => local.mode ?? lucent.mode();
  const effectiveHue = () => local.seedHue ?? lucent.seedHue();
  const auroraFx = () => lucent.effectsConfig().aurora;

  const mesh = computed(() =>
    deriveBackdropMesh(effectiveHue(), effectiveMode(), local.intensity ?? auroraFx().intensity),
  );

  const sheenGradient = computed(() => {
    const mode = effectiveMode();
    const accent = deriveHueAccent(effectiveHue() + 34, mode);
    const rgb = hexToRgb(accent.bright);
    const alpha = mode === "dark" ? 0.28 : 0.26;
    return `radial-gradient(circle farthest-side at 74% 18%, ${rgbToCss(rgb, alpha)} 0%, ${rgbToCss(rgb, 0)} 64%)`;
  });

  const isAuroraVisible = () =>
    auroraFx().enabled && lucent.surfaceStyle() !== "contrast";

  const shouldAnimate = () => {
    if (!isAuroraVisible() || lucent.isReducedMotion()) return false;
    if (local.animated !== undefined) return local.animated;
    // Continuous fullscreen background animations force every overlapping backdropFilter
    // surface to recapture & re-blur on every frame; pause outside "quality" mode.
    if (lucent.effectivePerformanceMode() !== "quality") return false;
    return auroraFx().animated;
  };

  return (
    <View
      {...rest}
      style={[
        {
          position: "relative",
          flex: 1,
          backgroundColor: !isAuroraVisible()
            ? lucent.palette().background
            : mesh().backgroundColor,
          backgroundImage: !isAuroraVisible() ? undefined : mesh().backgroundImage,
        },
        local.style,
      ]}
    >
      {isAuroraVisible() ? (
        <View
          accessibilityElementsHidden
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            pointerEvents: "none",
            backgroundImage: sheenGradient(),
            ...(shouldAnimate()
              ? {
                  animationName: "pulse",
                  animationDuration: 7200,
                  animationIterationCount: "infinite",
                  animationFrameRate: 15,
                }
              : {}),
          }}
        />
      ) : null}
      {local.children}
    </View>
  );
}
