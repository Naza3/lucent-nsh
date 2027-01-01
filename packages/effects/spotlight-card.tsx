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
  /** Spotlight peak alpha (0..1). Defaults to `0.24` (dark) / `0.20` (light). */
  spotlightOpacity?: number;
  /** Disable pointer spotlight tracking while keeping the glass surface. */
  disableSpotlight?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pointer-tracking specular spotlight frosted-glass card.
 * Paints a soft radial light wash following the desktop cursor over a cross-platform `<GlassSurface>`
 * (including automatic nested-blur safety). Automatically degrades to zero overhead on touch screens,
 * `reduceMotion()`, and `contrast` surface mode.
 */
export function SpotlightCard(props: SpotlightCardProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "spotlightHue",
    "spotlightRadius",
    "spotlightOpacity",
    "disableSpotlight",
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

  const spotlightGradient = () => {
    const pt = pointer();
    if (!pt || !isSpotlightEnabled()) return undefined;
    const mode = lucent.mode();
    const fx = lucent.effectsConfig().spotlight;
    const accent = deriveHueAccent(local.spotlightHue ?? lucent.seedHue(), mode);
    const rgb = hexToRgb(accent.bright);
    const defaultAlpha = fx.intensity > 0 ? fx.intensity : mode === "dark" ? 0.24 : 0.2;
    const alpha = clamp(local.spotlightOpacity ?? defaultAlpha, 0.05, 0.6);
    const r = Math.max(80, local.spotlightRadius ?? fx.radius ?? 220);
    return `radial-gradient(circle ${r}px at ${Math.round(pt.x)}px ${Math.round(pt.y)}px, ${rgbToCss(rgb, alpha)} 0%, ${rgbToCss(rgb, alpha * 0.35)} 40%, transparent 74%)`;
  };

  return (
    <GlassSurface
      {...rest}
      radius={rest.radius ?? "card"}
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
      <View
        accessibilityElementsHidden
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          pointerEvents: "none",
          backgroundImage: spotlightGradient(),
          opacity: pointer() && isSpotlightEnabled() ? 1 : 0,
          transitionProperty: "opacity",
          transitionDuration: lucent.motion().durationNormal,
        }}
      />
      {local.children}
    </GlassSurface>
  );
}
