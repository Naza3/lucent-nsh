import type { JSX, StyleProp, ViewProps, ViewStyle } from "nsh";
import { createAnimatedValue, Easing, platform, split, View } from "nsh";
import { useLucent } from "../glass/provider.tsx";

export interface TactileProps extends Omit<ViewProps, "style"> {
  disabled?: boolean;
  /** Override press compression scale (default: theme motion pressScale = 0.94). */
  pressScale?: number;
  /** Enable pointer-origin light bloom on press. Default: `true`. */
  ripple?: boolean;
  /** Hover elevation lift in points (e.g., `-2` for taskbar islands). Default: `0`. */
  hoverLift?: number;
  /** Optional hover background override. */
  hoverBackground?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Tactile interactive wrapper providing Lucent's signature touch feel:
 * - Native UI-thread press scale (`scale(0.94)`) with spring release (zero JS round-trip)
 * - Android native ripple + Desktop/iOS/Web UI-thread radial light bloom
 * - Automatic generous touch `hitSlop` on mobile / touch targets
 * - Automatic zero-bounce simplification under `reduceMotion()` / calm mode
 */
export function Tactile(props: TactileProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "disabled",
    "pressScale",
    "ripple",
    "hoverLift",
    "hoverBackground",
    "style",
    "activeStyle",
    "hoverStyle",
    "focusVisibleStyle",
    "android",
    "hitSlop",
    "onPress",
    "onPressDown",
    "children",
  ]);

  const bloomScale = createAnimatedValue(0);
  const bloomOpacity = createAnimatedValue(0);

  const tactileFx = () => lucent.effectsConfig().tactile;
  const rippleEnabled = () =>
    local.ripple !== undefined ? local.ripple : tactileFx().ripple;

  const triggerBloom = () => {
    if (local.disabled || !rippleEnabled() || !tactileFx().enabled || lucent.isReducedMotion()) return;
    if (platform.os === "android") return;
    bloomScale.set(0.2);
    bloomOpacity.set(0.68);
    void bloomScale.timing(1.4, { duration: 360, easing: Easing.out(Easing.cubic) });
    void bloomOpacity.timing(0, { duration: 400, easing: Easing.out(Easing.quad) });
  };

  const handlePressDown: NonNullable<ViewProps["onPressDown"]> = (e) => {
    if (local.disabled) return;
    triggerBloom();
    local.onPressDown?.(e);
  };

  const handlePress: NonNullable<ViewProps["onPress"]> = (e) => {
    if (local.disabled) return;
    local.onPress?.(e);
  };

  const effectiveHitSlop = () =>
    local.hitSlop !== undefined ? local.hitSlop : platform.desktop ? undefined : 8;

  const computedActiveStyle = (): ViewStyle => {
    if (local.disabled) return {};
    if (lucent.isReducedMotion() || !tactileFx().enabled) return { opacity: 0.82 };
    return {
      scale: local.pressScale ?? tactileFx().pressScale ?? lucent.motion().pressScale,
    };
  };

  const computedHoverStyle = (): ViewStyle => {
    if (local.disabled || !platform.desktop) return {};
    const out: ViewStyle = {};
    if (local.hoverBackground) out.backgroundColor = local.hoverBackground;
    if (local.hoverLift && !lucent.isReducedMotion()) {
      out.translate = [0, local.hoverLift];
    }
    return out;
  };

  return (
    <View
      {...rest}
      onPressDown={local.disabled ? undefined : handlePressDown}
      onPress={local.disabled ? undefined : handlePress}
      hitSlop={effectiveHitSlop()}
      android={
        !rippleEnabled() || local.disabled
          ? local.android
          : { ...local.android, ripple: { color: lucent.palette().ripple } }
      }
      style={[
        {
          position: "relative",
          overflow: "hidden",
          opacity: local.disabled ? 0.45 : 1,
          transitionProperty: "transform, background-color, opacity, box-shadow",
          transitionDuration: lucent.motion().durationFast,
          transitionTimingFunction: lucent.motion().springSnappyCss,
        },
        local.style,
      ]}
      activeStyle={[computedActiveStyle(), local.activeStyle]}
      hoverStyle={[computedHoverStyle(), local.hoverStyle]}
      focusVisibleStyle={[
        {
          outlineWidth: 2,
          outlineColor: lucent.palette().ring,
          outlineOffset: 1,
        },
        local.focusVisibleStyle,
      ]}
    >
      {local.children}
      {rippleEnabled() && platform.os !== "android" ? (
        <View
          accessibilityElementsHidden
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            pointerEvents: "none",
            borderRadius: 9999,
            backgroundImage: `radial-gradient(circle, ${lucent.palette().primarySoft} 0%, ${lucent.palette().ripple} 48%, rgba(255, 255, 255, 0) 76%)`,
            scale: bloomScale,
            opacity: bloomOpacity,
          }}
        />
      ) : null}
    </View>
  );
}
