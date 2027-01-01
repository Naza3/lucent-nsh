import type { JSX, MouseEvent, StyleProp, ViewStyle } from "nsh";
import { platform, signal, split, View } from "nsh";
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
 * (including automatic nested-blur safety). Uses a fixed-size `radial-gradient(circle, ...)` orb
 * translated to `(x - r, y - r)` so it parses natively in NSH's Rust CSS engine across all platforms
 * without regenerating gradient stylesheets on every mouse frame.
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

  const pointer = signal<{ x: number; y: number } | null>(null);

  const isSpotlightEnabled = () =>
    !local.disableSpotlight &&
    lucent.effectsConfig().spotlight.enabled &&
    platform.desktop &&
    !lucent.isReducedMotion() &&
    lucent.surfaceStyle() !== "contrast";

  const handleEnter = (e: MouseEvent) => {
    if (isSpotlightEnabled()) {
      pointer.set({ x: e.position.x, y: e.position.y });
    }
    local.onMouseEnter?.(e);
  };

  const handleMove = (e: MouseEvent) => {
    if (isSpotlightEnabled()) {
      pointer.set({ x: e.position.x, y: e.position.y });
    }
    local.onMouseMove?.(e);
  };

  const handleLeave = (e: MouseEvent) => {
    pointer.set(null);
    local.onMouseLeave?.(e);
  };

  const orbRadius = () => {
    const fx = lucent.effectsConfig().spotlight;
    return Math.max(80, local.spotlightRadius ?? fx.radius ?? 220);
  };

  const spotlightGradient = () => {
    const mode = lucent.mode();
    const fx = lucent.effectsConfig().spotlight;
    const accent = deriveHueAccent(local.spotlightHue ?? lucent.seedHue(), mode);
    const rgb = hexToRgb(accent.bright);
    const fallbackAlpha = mode === "dark" ? 0.24 : 0.2;
    const configuredAlpha =
      fx.intensity > 0 ? (mode === "dark" ? fx.intensity : fx.intensity * 0.85) : fallbackAlpha;
    const alpha = clamp(local.spotlightOpacity ?? configuredAlpha, 0.04, 0.65);
    return `radial-gradient(circle, ${rgbToCss(rgb, alpha)} 0%, ${rgbToCss(rgb, alpha * 0.44)} 42%, ${rgbToCss(rgb, 0)} 74%)`;
  };

  const orbStyle = (): ViewStyle => {
    const pt = pointer();
    const active = Boolean(pt && isSpotlightEnabled());
    const r = orbRadius();
    const diameter = r * 2;
    const x = pt ? Math.round(pt.x - r) : -diameter;
    const y = pt ? Math.round(pt.y - r) : -diameter;
    return {
      position: "absolute",
      left: x,
      top: y,
      width: diameter,
      height: diameter,
      borderRadius: 9999,
      pointerEvents: "none",
      backgroundImage: spotlightGradient(),
      opacity: active ? 1 : 0,
      transitionProperty: "opacity",
      transitionDuration: lucent.motion().durationNormal,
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
      <View accessibilityElementsHidden style={orbStyle()} />
      {local.children}
    </GlassSurface>
  );
}
