import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, split, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { GlassSurface, type GlassSurfaceProps } from "../glass/glass-surface.tsx";
import { RenderIcon, type IconSource } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";

export interface FloatingToolbarProps extends Omit<GlassSurfaceProps, "surfaceRole" | "radius"> {
  /** Toolbar layout axis. Default: `"horizontal"`. */
  orientation?: "horizontal" | "vertical";
  /** Allow nested blur even inside another `<GlassSurface>`. Default: `true` (toolbars float above canvas). */
  allowNestedBlur?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * macOS / Figma / Linear style floating glass contextual toolbar pill.
 * Renders a tactile elevated capsule (`GlassSurface` role `"island"`) with continuous corners.
 */
export function FloatingToolbar(props: FloatingToolbarProps): JSX.Element {
  const [local, rest] = split(props, ["orientation", "allowNestedBlur", "style", "children"]);
  const vertical = () => local.orientation === "vertical";

  return (
    <GlassSurface
      {...rest}
      surfaceRole="island"
      radius={vertical() ? "card" : "pill"}
      allowNestedBlur={local.allowNestedBlur ?? true}
      role="toolbar"
      style={[
        {
          flexDirection: vertical() ? "column" : "row",
          alignItems: "center",
          gap: 4,
          padding: 5,
        },
        local.style,
      ]}
    >
      {local.children}
    </GlassSurface>
  );
}

export interface FloatingToolbarItemProps {
  icon: IconSource;
  /** Optional visible label beside the icon. */
  label?: string;
  /** Required accessible name when `label` is omitted. */
  accessibilityLabel?: string;
  /** Highlights the item with Lucent's primary pill fill. */
  active?: boolean;
  disabled?: boolean;
  /** Optional keyboard shortcut hint rendered inside the item. */
  shortcut?: string;
  onPress?: () => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/** Tactile keyboard-accessible action button for `<FloatingToolbar>`. */
export function FloatingToolbarItem(props: FloatingToolbarItemProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const active = () => Boolean(props.active);
  const fg = () => (active() ? p().primaryForeground : p().foreground);

  return (
    <BaseButton
      testID={props.testID}
      disabled={props.disabled}
      selected={active()}
      accessibilityLabel={props.accessibilityLabel ?? props.label ?? "Toolbar action"}
      hitSlop={platform.desktop ? 2 : 6}
      onPress={props.onPress}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          height: 32,
          minWidth: 32,
          paddingLeft: props.label ? 11 : 0,
          paddingRight: props.label ? 11 : 0,
          borderRadius: lucent.radii().pill,
          borderCurve: "continuous",
          backgroundColor: active() ? p().primary : "transparent",
          opacity: props.disabled ? 0.45 : 1,
          transitionProperty: "transform, background-color, opacity",
          transitionDuration: lucent.motion().durationFast,
          transitionTimingFunction: lucent.motion().springSnappyCss,
        },
        props.style,
      ]}
      hoverStyle={
        platform.desktop && !active() && !props.disabled
          ? { backgroundColor: p().cardHover }
          : undefined
      }
      activeStyle={
        props.disabled
          ? undefined
          : lucent.isReducedMotion()
            ? { opacity: 0.82 }
            : { scale: lucent.motion().pressScale }
      }
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring, outlineOffset: 1 }}
    >
      <RenderIcon icon={props.icon} size={15} color={fg()} />
      {props.label ? (
        <Text style={{ fontSize: 12.5, fontWeight: active() ? "600" : "500", color: fg() }}>
          {props.label}
        </Text>
      ) : null}
      {props.shortcut ? (
        <Text
          style={{
            fontSize: 10.5,
            color: active() ? p().primaryForeground : p().faintForeground,
            opacity: active() ? 0.82 : 1,
          }}
        >
          {props.shortcut}
        </Text>
      ) : null}
    </BaseButton>
  );
}

export interface FloatingToolbarSeparatorProps {
  orientation?: "horizontal" | "vertical";
  style?: StyleProp<ViewStyle>;
}

/** Subtle hairline divider between groups inside `<FloatingToolbar>`. */
export function FloatingToolbarSeparator(props: FloatingToolbarSeparatorProps): JSX.Element {
  const lucent = useLucent();
  const horizontal = () => props.orientation === "horizontal";
  return (
    <View
      accessibilityElementsHidden
      style={[
        {
          backgroundColor: lucent.palette().line,
          width: horizontal() ? 18 : 1,
          height: horizontal() ? 1 : 18,
          marginLeft: horizontal() ? 0 : 2,
          marginRight: horizontal() ? 0 : 2,
          marginTop: horizontal() ? 2 : 0,
          marginBottom: horizontal() ? 2 : 0,
        },
        props.style,
      ]}
    />
  );
}
