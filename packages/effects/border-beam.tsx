import type { JSX, StyleProp, ViewProps, ViewStyle } from "nsh";
import { split, View } from "nsh";
import { resolveGlassRadius, type GlassRadiusPreset } from "../glass/glass-surface.tsx";
import { useLucent } from "../glass/provider.tsx";
import { deriveHueAccent, hexToRgb, rgbToCss } from "../theme/index.ts";

export interface BorderBeamProps extends Omit<ViewProps, "style"> {
  /** Outer corner radius preset or number in points. Default: `"card"` (`14pt`). */
  radius?: GlassRadiusPreset;
  /** Beam rim thickness in points. Default: `1.5`. */
  borderWidth?: number;
  /** Full rotation period in milliseconds. Default: `4600`. */
  durationMs?: number;
  /** Custom beam hue (0..360°). Defaults to active `LucentProvider` `seedHue()`. */
  beamHue?: number;
  /** Disable animation and render a crisp static accent rim. */
  disabled?: boolean;
  /** Optional style for the inner surface mask. */
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Specular animated border-beam container.
 * Uses a 100% native UI-thread CSS `spin` animation (`animationFrameRate` capped at 30Hz) with
 * universal `linear-gradient` + `radial-gradient` light sweeps — zero JS frame timers.
 * Automatically degrades to a crisp static border under `reduceMotion()`, `calm`, or `contrast` mode.
 */
export function BorderBeam(props: BorderBeamProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "radius",
    "borderWidth",
    "durationMs",
    "beamHue",
    "disabled",
    "contentStyle",
    "style",
    "children",
  ]);

  const p = () => lucent.palette();
  const outerRadius = () => resolveGlassRadius(local.radius ?? "card", lucent);
  const bw = () => Math.max(1, local.borderWidth ?? 1.5);
  const innerRadius = () => Math.max(0, outerRadius() - bw());

  const beamFx = () => lucent.effectsConfig().borderBeam;

  const animate = () =>
    !local.disabled &&
    beamFx().enabled &&
    !lucent.isReducedMotion() &&
    lucent.surfaceStyle() !== "contrast";

  const beamGradient = () => {
    const mode = lucent.mode();
    const accent = deriveHueAccent(local.beamHue ?? lucent.seedHue(), mode);
    const baseRgb = hexToRgb(accent.primary);
    const brightRgb = hexToRgb(accent.bright);
    const specular = mode === "dark" ? "rgba(255, 255, 255, 0.92)" : rgbToCss(brightRgb, 0.96);
    return [
      `linear-gradient(115deg, transparent 28%, ${rgbToCss(baseRgb, 0.65)} 44%, ${specular} 50%, ${rgbToCss(brightRgb, 0.75)} 56%, transparent 72%)`,
      `radial-gradient(circle at 50% 0%, ${rgbToCss(brightRgb, 0.85)} 0%, transparent 55%)`,
    ].join(", ");
  };

  return (
    <View
      {...rest}
      style={[
        {
          position: "relative",
          overflow: "hidden",
          padding: bw(),
          borderRadius: outerRadius(),
          borderCurve: "continuous",
          backgroundColor:
            lucent.surfaceStyle() === "contrast" ? p().rimBorderColor : p().line,
        },
        local.style,
      ]}
    >
      {animate() ? (
        <View
          accessibilityElementsHidden
          style={{
            position: "absolute",
            top: "-60%",
            right: "-60%",
            bottom: "-60%",
            left: "-60%",
            pointerEvents: "none",
            opacity: beamFx().opacity,
            backgroundImage: beamGradient(),
            animationName: "spin",
            animationDuration: local.durationMs ?? (beamFx().durationMs || 4600),
            animationTimingFunction: "linear",
            animationIterationCount: "infinite",
            animationFrameRate: lucent.motion().telemetryFrameRate,
          }}
        />
      ) : null}

      <View
        style={[
          {
            position: "relative",
            borderRadius: innerRadius(),
            borderCurve: "continuous",
            backgroundColor: p().solidSurface,
            overflow: "hidden",
          },
          local.contentStyle,
        ]}
      >
        {local.children}
      </View>
    </View>
  );
}
