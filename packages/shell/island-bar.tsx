import type { JSX, StyleProp, ViewProps, ViewStyle } from "nsh";
import { platform, Scroll, split, View } from "nsh";
import { GlassSurface, type GlassSurfaceProps } from "../glass/glass-surface.tsx";
import { useLucent } from "../glass/provider.tsx";

export interface IslandBarProps extends Omit<ViewProps, "style"> {
  /** Horizontal gap between islands. Default: `lucent.spacing.islandGap` (`8`). */
  gap?: number;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Floating multi-island taskbar container (`pointerEvents: "box-none"` so empty gaps pass clicks through to desktop/apps).
 */
export function IslandBar(props: IslandBarProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["gap", "style", "children"]);

  return (
    <View
      {...rest}
      style={[
        {
          pointerEvents: "box-none",
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          paddingLeft: 12,
          paddingRight: 12,
        },
        local.style,
      ]}
    >
      <Scroll
        horizontal
        style={{ pointerEvents: "box-none", maxWidth: "100%" }}
        contentStyle={{
          flexDirection: "row",
          alignItems: "center",
          gap: local.gap ?? lucent.spacing.islandGap,
          paddingTop: 6,
          paddingBottom: 2,
          paddingLeft: 4,
          paddingRight: 4,
        }}
      >
        {local.children}
      </Scroll>
    </View>
  );
}

export interface GlassIslandProps extends Omit<GlassSurfaceProps, "surfaceRole" | "radius"> {
  /** Highlights the island's specular rim when its associated panel is active. */
  active?: boolean;
  /** Compact circular island (44×44, e.g., AI usage ring). */
  circular?: boolean;
  /** Optional click handler; makes the island tactile and hover-elevating. */
  onPress?: () => void;
}

/**
 * Single floating glass pill island (height `44pt`, `borderRadius: 9999`, hover lift `-2pt`).
 */
export function GlassIsland(props: GlassIslandProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "active",
    "circular",
    "onPress",
    "style",
    "hoverStyle",
    "activeStyle",
    "children",
  ]);
  const h = lucent.spacing.islandHeight;
  const p = () => lucent.palette();

  return (
    <GlassSurface
      {...rest}
      surfaceRole="island"
      radius="pill"
      interactive={Boolean(local.onPress)}
      onPress={local.onPress}
      style={[
        {
          height: h,
          minWidth: local.circular ? h : undefined,
          paddingLeft: local.circular ? 0 : 11,
          paddingRight: local.circular ? 0 : 11,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          borderWidth: local.active ? 1 : 0,
          borderColor: local.active ? p().primaryBright : "transparent",
          transitionProperty: "transform, box-shadow, border-color",
          transitionDuration: lucent.motion().durationFast,
          transitionTimingFunction: lucent.motion().springSnappyCss,
        },
        local.style,
      ]}
      hoverStyle={[
        platform.desktop && !lucent.isReducedMotion() ? { translate: [0, -2] } : {},
        local.hoverStyle,
      ]}
      activeStyle={[
        local.onPress
          ? lucent.isReducedMotion()
            ? { opacity: 0.85 }
            : { scale: 0.96 }
          : {},
        local.activeStyle,
      ]}
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring, outlineOffset: 2 }}
    >
      {local.children}
    </GlassSurface>
  );
}
