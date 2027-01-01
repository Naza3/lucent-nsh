import type { JSX, MouseEvent, StyleProp, ViewProps, ViewStyle } from "nsh";
import { computed, signal, split, View } from "nsh";
import {
  GlassDepthContext,
  resolveGlassRadius,
  useGlassDepth,
  type GlassRadiusPreset,
} from "../glass/glass-surface.tsx";
import { useLucent } from "../glass/provider.tsx";
import { deriveHueAccent, hexToRgb, rgbToCss } from "../theme/index.ts";

export type BorderBeamTrigger = "auto" | "always" | "hover" | "static";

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
  /**
   * When to run the rotating light sweep:
   * - `"auto"` (default): `"static"` in `"balanced"` / `"performance"` mode (Windows default: luminous diagonal specular rim with subtle hover brighten, 0% extra GPU), `"always"` in `"quality"` mode (macOS/Web).
   * - `"always"`: Continuous rotation whenever enabled and motion is allowed.
   * - `"hover"`: Crisp static specular rim at rest (0% idle GPU), rotates on hover or when `active` is `true`.
   * - `"static"`: Always render the static specular diagonal rim with zero animation ticks.
   */
  trigger?: BorderBeamTrigger;
  /** Keep the beam rotating while in `"hover"` mode (e.g., while actively playing or loading). */
  active?: boolean;
  /** Optional style for the inner surface mask. */
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Specular animated border-beam container.
 * Uses a 100% native UI-thread CSS `spin` animation with universal `linear-gradient` +
 * `radial-gradient` light sweeps — zero JS frame timers.
 * Automatically renders a zero-idle-GPU static specular rim when paused/resting in `"balanced"`
 * or `"performance"` mode, increments `GlassDepthContext` across its opaque inner mask so child
 * `GlassSurface` / `SpotlightCard` components never waste GPU blurring a solid surface, and
 * degrades cleanly under `reduceMotion()`, `calm`, or `contrast` mode.
 */
export function BorderBeam(props: BorderBeamProps): JSX.Element {
  const lucent = useLucent();
  const depth = useGlassDepth();
  const [local, rest] = split(props, [
    "radius",
    "borderWidth",
    "durationMs",
    "beamHue",
    "disabled",
    "trigger",
    "active",
    "onMouseEnter",
    "onMouseLeave",
    "contentStyle",
    "style",
    "children",
  ]);

  const hovered = signal(false);

  const p = () => lucent.palette();
  const outerRadius = () => resolveGlassRadius(local.radius ?? "card", lucent);
  const bw = () => Math.max(1, local.borderWidth ?? 1.5);
  const innerRadius = () => Math.max(0, outerRadius() - bw());

  const beamFx = () => lucent.effectsConfig().borderBeam;

  const resolvedTrigger = (): Exclude<BorderBeamTrigger, "auto"> => {
    if (local.trigger && local.trigger !== "auto") return local.trigger;
    const perf = lucent.effectivePerformanceMode();
    if (perf === "quality") return "always";
    return "static";
  };

  const showRimEffect = () =>
    !local.disabled &&
    beamFx().enabled &&
    lucent.surfaceStyle() !== "contrast";

  const animate = () => {
    if (!showRimEffect() || lucent.isReducedMotion()) return false;
    const trig = resolvedTrigger();
    if (trig === "static") return false;
    if (trig === "hover") return Boolean(local.active) || hovered();
    return true;
  };

  const beamGradient = computed(() => {
    const mode = lucent.mode();
    const accent = deriveHueAccent(local.beamHue ?? lucent.seedHue(), mode);
    const baseRgb = hexToRgb(accent.primary);
    const brightRgb = hexToRgb(accent.bright);
    const specular = mode === "dark" ? "rgba(255, 255, 255, 0.92)" : rgbToCss(brightRgb, 0.96);
    if (lucent.effectivePerformanceMode() !== "quality") {
      return `linear-gradient(115deg, transparent 28%, ${rgbToCss(baseRgb, 0.65)} 44%, ${specular} 50%, ${rgbToCss(brightRgb, 0.75)} 56%, transparent 72%)`;
    }
    return [
      `linear-gradient(115deg, transparent 28%, ${rgbToCss(baseRgb, 0.65)} 44%, ${specular} 50%, ${rgbToCss(brightRgb, 0.75)} 56%, transparent 72%)`,
      `radial-gradient(circle at 50% 0%, ${rgbToCss(brightRgb, 0.85)} 0%, transparent 55%)`,
    ].join(", ");
  });

  const staticRimGradient = computed(() => {
    const mode = lucent.mode();
    const accent = deriveHueAccent(local.beamHue ?? lucent.seedHue(), mode);
    const baseRgb = hexToRgb(accent.primary);
    const brightRgb = hexToRgb(accent.bright);
    const boost = hovered() ? 1.25 : 1;
    const specular =
      mode === "dark"
        ? `rgba(255, 255, 255, ${Math.min(0.75, 0.42 * boost).toFixed(2)})`
        : rgbToCss(brightRgb, Math.min(0.9, 0.65 * boost));
    return `linear-gradient(135deg, ${specular} 0%, ${rgbToCss(brightRgb, Math.min(0.88, 0.55 * boost))} 24%, ${rgbToCss(baseRgb, Math.min(0.55, 0.28 * boost))} 56%, ${rgbToCss(brightRgb, Math.min(0.68, 0.35 * boost))} 100%)`;
  });

  const handleEnter = (e: MouseEvent) => {
    if (showRimEffect() && lucent.effectivePerformanceMode() !== "performance") {
      hovered.set(true);
    }
    local.onMouseEnter?.(e);
  };

  const handleLeave = (e: MouseEvent) => {
    if (hovered()) {
      hovered.set(false);
    }
    local.onMouseLeave?.(e);
  };

  const frameRate = () =>
    lucent.effectivePerformanceMode() === "balanced"
      ? Math.min(20, lucent.motion().telemetryFrameRate)
      : lucent.motion().telemetryFrameRate;

  return (
    <View
      {...rest}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={[
        {
          position: "relative",
          overflow: "hidden",
          padding: bw(),
          borderRadius: outerRadius(),
          borderCurve: "continuous",
          backgroundColor:
            lucent.surfaceStyle() === "contrast" ? p().rimBorderColor : p().line,
          backgroundImage: !animate() && showRimEffect() ? staticRimGradient() : undefined,
        },
        local.style,
      ]}
    >
      {animate() ? (
        <View
          accessibilityElementsHidden
          style={{
            position: "absolute",
            top: "-35%",
            right: "-35%",
            bottom: "-35%",
            left: "-35%",
            pointerEvents: "none",
            opacity: beamFx().opacity,
            backgroundImage: beamGradient(),
            animationName: "spin",
            animationDuration: local.durationMs ?? (beamFx().durationMs || 4600),
            animationTimingFunction: "linear",
            animationIterationCount: "infinite",
            animationFrameRate: frameRate(),
          }}
        />
      ) : null}

      <GlassDepthContext.Provider value={Math.max(1, depth + 1)}>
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
      </GlassDepthContext.Provider>
    </View>
  );
}
