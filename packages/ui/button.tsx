import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, split, Text } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";
import { RenderIcon, type IconSource } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";

export type LucentButtonVariant = "primary" | "soft" | "ghost" | "outline" | "danger";
export type LucentButtonSize = "sm" | "md" | "lg";

export interface LucentButtonProps extends Omit<BaseButtonProps, "style" | "children"> {
  variant?: LucentButtonVariant;
  size?: LucentButtonSize;
  /** Capsule pill shape (default `true` for primary/soft chips, `false` for standard rounded-11 controls). */
  pill?: boolean;
  icon?: IconSource;
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

const SIZE_MAP: Record<LucentButtonSize, { h: number; px: number; font: number; icon: number }> = {
  sm: { h: 28, px: 10, font: 12, icon: 13 },
  md: { h: 34, px: 14, font: 13, icon: 14 },
  lg: { h: 40, px: 18, font: 14, icon: 16 },
};

/**
 * Styled Smooth button wrapping `nsh/base` `Button` for native keyboard, focus, and screen-reader semantics.
 * Uses default desktop arrow pointer (never web-style `cursor-pointer` on buttons, per NSH Design Guides).
 */
export function LucentButton(props: LucentButtonProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "variant",
    "size",
    "pill",
    "icon",
    "label",
    "style",
    "activeStyle",
    "hoverStyle",
    "focusVisibleStyle",
    "hitSlop",
    "children",
  ]);

  const variant = () => local.variant ?? "soft";
  const metrics = () => SIZE_MAP[local.size ?? "md"];

  const colors = () => {
    const p = lucent.palette();
    switch (variant()) {
      case "primary":
        return { bg: p.primary, hover: p.primaryBright, fg: p.primaryForeground, border: "transparent" };
      case "danger":
        return { bg: p.bad, hover: p.bad, fg: "#ffffff", border: "transparent" };
      case "outline":
        return { bg: "transparent", hover: p.card, fg: p.foreground, border: p.line };
      case "ghost":
        return { bg: "transparent", hover: p.cardHover, fg: p.mutedForeground, border: "transparent" };
      case "soft":
      default:
        return { bg: p.well, hover: p.raised, fg: p.foreground, border: "transparent" };
    }
  };

  const radius = () =>
    local.pill ?? variant() === "primary" ? lucent.radii().pill : lucent.radii().control;

  return (
    <BaseButton
      {...rest}
      hitSlop={local.hitSlop ?? (platform.desktop ? undefined : 6)}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          height: metrics().h,
          paddingLeft: metrics().px,
          paddingRight: metrics().px,
          borderRadius: radius(),
          borderCurve: "continuous",
          backgroundColor: colors().bg,
          borderWidth: variant() === "outline" ? 1 : 0,
          borderColor: colors().border,
          opacity: rest.disabled ? 0.45 : 1,
          transitionProperty: "transform, background-color, opacity",
          transitionDuration: lucent.motion().durationFast,
          transitionTimingFunction: lucent.motion().springSnappyCss,
        },
        local.style,
      ]}
      hoverStyle={[
        platform.desktop ? { backgroundColor: colors().hover } : {},
        local.hoverStyle,
      ]}
      activeStyle={[
        lucent.isReducedMotion()
          ? { opacity: 0.82 }
          : { scale: lucent.motion().pressScale },
        local.activeStyle,
      ]}
      focusVisibleStyle={[
        { outlineWidth: 2, outlineColor: lucent.palette().ring, outlineOffset: 1 },
        local.focusVisibleStyle,
      ]}
    >
      {local.icon ? <RenderIcon icon={local.icon} size={metrics().icon} color={colors().fg} /> : null}
      {local.label ? (
        <Text
          style={{
            color: colors().fg,
            fontSize: metrics().font,
            fontWeight: variant() === "primary" ? "600" : "500",
          }}
        >
          {local.label}
        </Text>
      ) : null}
      {local.children}
    </BaseButton>
  );
}

export interface LucentIconButtonProps extends Omit<BaseButtonProps, "style" | "children"> {
  icon: IconSource;
  accessibilityLabel: string;
  size?: number;
  iconSize?: number;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Compact square/circular icon action button with mandatory `accessibilityLabel` and touch `hitSlop`. */
export function LucentIconButton(props: LucentIconButtonProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "icon",
    "size",
    "iconSize",
    "active",
    "style",
    "hitSlop",
  ]);
  const box = local.size ?? 30;
  const fg = () => (local.active ? lucent.palette().primaryBright : lucent.palette().mutedForeground);

  return (
    <BaseButton
      {...rest}
      hitSlop={local.hitSlop ?? (platform.desktop ? 2 : 10)}
      style={[
        {
          width: box,
          height: box,
          borderRadius: lucent.radii().badge,
          borderCurve: "continuous",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: local.active ? lucent.palette().primarySoft : "transparent",
          transitionProperty: "transform, background-color, opacity",
          transitionDuration: lucent.motion().durationFast,
          transitionTimingFunction: lucent.motion().springSnappyCss,
        },
        local.style,
      ]}
      hoverStyle={platform.desktop ? { backgroundColor: lucent.palette().cardHover } : undefined}
      activeStyle={lucent.isReducedMotion() ? { opacity: 0.78 } : { scale: lucent.motion().pressScale }}
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: lucent.palette().ring, outlineOffset: 1 }}
    >
      <RenderIcon icon={local.icon} size={local.iconSize ?? 15} color={fg()} />
    </BaseButton>
  );
}

export interface PillChipProps extends Omit<LucentButtonProps, "pill" | "size"> {}

/** Capsule quick-action chip (e.g., `5 min`, `15 min`). */
export function PillChip(props: PillChipProps): JSX.Element {
  return <LucentButton {...props} size="sm" pill />;
}
