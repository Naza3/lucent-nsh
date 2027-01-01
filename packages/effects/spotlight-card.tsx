import type { JSX, MouseEvent, StyleProp, ViewStyle } from "nsh";
import { computed, createAnimatedValue, Easing, platform, split, View } from "nsh";
import { GlassSurface, type GlassSurfaceProps } from "../glass/glass-surface.tsx";
import { useLucent } from "../glass/provider.tsx";
import { clamp, deriveHueAccent, hexToRgb, rgbToCss } from "../theme/index.ts";

export interface SpotlightCardProps extends GlassSurfaceProps {
  /** Custom spotlight hue (0..360°). Defaults to active `LucentProvider` `seedHue()`. */
  spotlightHue?: number;
  /** Spotlight glow radius in points. Default: `220`. */
  spotlightRadius?: number;
  /** Spotlight peak alpha (0..1). Defaults to active `effectsConfig.spotlight.intensity` (`0.24` dark / `0.20` light in `full` pack). */
  spotlightOpacity?: number;
  /** Disable pointer spotlight tracking while keeping the glass surface. */
  disableSpotlight?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pointer-tracking specular spotlight frosted-glass card.
 * Paints a soft radial light orb following the desktop cursor over a cross-platform `<GlassSurface>`
 * (including automatic nested-blur safety). Drives orb coordinates via native UI-thread `AnimatedValue`
 * `translate` (zero Taffy layout thrash, zero signal re-renders, memoized gradient, throttled move updates).
 */
export function SpotlightCard(props: SpotlightCardProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "spotlightHue",
    "spotlightRadius",
    "spotlightOpacity",
    "disableSpotlight",
    "onMouseEnter",
    "onMouseMove",
    "onMouseLeave",
    "style",
    "children",
  ]);

  const orbX = createAnimatedValue(-480);
  const orbY = createAnimatedValue(-480);
  const orbOpacity = createAnimatedValue(0);
  let lastMoveMs = 0;
  let lastX = Number.NaN;
  let lastY = Number.NaN;

  const isSpotlightEnabled = () =>
    !local.disableSpotlight &&
    lucent.effectsConfig().spotlight.enabled &&
    lucent.effectivePerformanceMode() !== "performance" &&
    platform.desktop &&
    !lucent.isReducedMotion() &&
    lucent.surfaceStyle() !== "contrast";

  const orbRadius = () => {
    const fx = lucent.effectsConfig().spotlight;
    return Math.max(80, local.spotlightRadius ?? fx.radius ?? 220);
  };

  const updateOrbPosition = (px: number, py: number, force = false) => {
    const now = performance.now();
    const minInterval = lucent.effectivePerformanceMode() === "balanced" ? 32 : 16;
    if (!force && now - lastMoveMs < minInterval) return;
    const r = orbRadius();
    const x = Math.round(px - r);
    const y = Math.round(py - r);
    if (!force && Math.abs(x - lastX) < 2 && Math.abs(y - lastY) < 2) return;
    lastMoveMs = now;
    lastX = x;
    lastY = y;
    orbX.set(x);
    orbY.set(y);
  };

  const handleEnter = (e: MouseEvent) => {
    if (isSpotlightEnabled()) {
      updateOrbPosition(e.position.x, e.position.y, true);
      void orbOpacity.timing(1, {
        duration: lucent.motion().durationFast,
        easing: Easing.out(Easing.quad),
      });
    }
    local.onMouseEnter?.(e);
  };

  const handleMove = (e: MouseEvent) => {
    if (isSpotlightEnabled()) {
      updateOrbPosition(e.position.x, e.position.y, false);
    }
    local.onMouseMove?.(e);
  };

  const handleLeave = (e: MouseEvent) => {
    if (isSpotlightEnabled()) {
      void orbOpacity.timing(0, {
        duration: lucent.motion().durationNormal,
        easing: Easing.out(Easing.quad),
      });
    } else {
      orbOpacity.set(0);
    }
    local.onMouseLeave?.(e);
  };

  const spotlightGradient = computed(() => {
    const mode = lucent.mode();
    const fx = lucent.effectsConfig().spotlight;
    const accent = deriveHueAccent(local.spotlightHue ?? lucent.seedHue(), mode);
    const rgb = hexToRgb(accent.bright);
    const fallbackAlpha = mode === "dark" ? 0.24 : 0.2;
    const configuredAlpha =
      fx.intensity > 0 ? (mode === "dark" ? fx.intensity : fx.intensity * 0.85) : fallbackAlpha;
    const alpha = clamp(local.spotlightOpacity ?? configuredAlpha, 0.04, 0.65);
    return `radial-gradient(circle, ${rgbToCss(rgb, alpha)} 0%, ${rgbToCss(rgb, alpha * 0.44)} 42%, ${rgbToCss(rgb, 0)} 74%)`;
  });

  const orbStyle = (): ViewStyle => {
    const diameter = orbRadius() * 2;
    return {
      position: "absolute",
      left: 0,
      top: 0,
      width: diameter,
      height: diameter,
      borderRadius: 9999,
      pointerEvents: "none",
      backgroundImage: spotlightGradient(),
      translate: [orbX, orbY],
      opacity: orbOpacity,
    };
  };

  return (
    <GlassSurface
      {...rest}
      radius={rest.radius ?? "card"}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={[
        {
          position: "relative",
          overflow: "hidden",
        },
        local.style,
      ]}
    >
      {isSpotlightEnabled() ? (
        <View accessibilityElementsHidden style={orbStyle()} />
      ) : null}
      {local.children}
    </GlassSurface>
  );
}
