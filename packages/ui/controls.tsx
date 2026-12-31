import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, split, Text, View } from "nsh";
import {
  Avatar as BaseAvatar,
  Checkbox as BaseCheckbox,
  Switch as BaseSwitch,
  type AvatarProps as BaseAvatarProps,
  type CheckboxProps as BaseCheckboxProps,
  type SwitchProps as BaseSwitchProps,
} from "nsh/base";
import { LucentIcon } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";

export interface LucentCheckboxProps extends Omit<BaseCheckboxProps, "style" | "indicator"> {
  label?: string;
  description?: string;
  style?: StyleProp<ViewStyle>;
}

/** Styled Smooth Checkbox wrapping `nsh/base` `Checkbox` with adaptive touch hitSlop. */
export function LucentCheckbox(props: LucentCheckboxProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["label", "description", "style", "hitSlop"]);
  const p = () => lucent.palette();

  return (
    <BaseCheckbox
      {...rest}
      hitSlop={local.hitSlop ?? (platform.desktop ? 2 : 8)}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingTop: 6,
          paddingBottom: 6,
          paddingLeft: 8,
          paddingRight: 8,
          borderRadius: 10,
          borderCurve: "continuous",
        },
        local.style,
      ]}
      indicator={
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 6,
            borderCurve: "continuous",
            borderWidth: 1.5,
            borderColor: rest.checked ? p().primary : p().faintForeground,
            backgroundColor: rest.checked ? p().primary : "transparent",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {rest.checked ? <LucentIcon name="check" size={11} color={p().primaryForeground} /> : null}
        </View>
      }
    >
      {local.label ? (
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "500",
              color: rest.checked ? p().faintForeground : p().foreground,
            }}
          >
            {local.label}
          </Text>
          {local.description ? (
            <Text style={{ fontSize: 11.5, color: p().faintForeground, marginTop: 1 }}>
              {local.description}
            </Text>
          ) : null}
        </View>
      ) : undefined}
    </BaseCheckbox>
  );
}

export interface LucentSwitchProps extends Omit<BaseSwitchProps, "style" | "trackStyle" | "thumbStyle"> {
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** Styled Smooth Switch wrapping `nsh/base` `Switch`. */
export function LucentSwitch(props: LucentSwitchProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["label", "style", "hitSlop"]);
  const p = () => lucent.palette();

  return (
    <BaseSwitch
      {...rest}
      hitSlop={local.hitSlop ?? (platform.desktop ? 2 : 8)}
      style={[{ flexDirection: "row", alignItems: "center", gap: 10 }, local.style]}
      trackStyle={{
        width: 40,
        height: 22,
        borderRadius: 9999,
        padding: 2,
        backgroundColor: rest.checked ? p().primary : p().track,
      }}
      thumbStyle={{
        width: 18,
        height: 18,
        borderRadius: 9999,
        backgroundColor: rest.checked ? p().primaryForeground : p().foreground,
      }}
    >
      {local.label ? (
        <Text style={{ fontSize: 13, fontWeight: "500", color: p().foreground }}>
          {local.label}
        </Text>
      ) : undefined}
    </BaseSwitch>
  );
}

export interface LucentAvatarProps extends Omit<BaseAvatarProps, "style" | "fallbackStyle"> {
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Smooth circular accent user avatar wrapping `nsh/base` `Avatar`. */
export function LucentAvatar(props: LucentAvatarProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["size", "style"]);
  const sz = local.size ?? 30;
  const p = () => lucent.palette();

  return (
    <BaseAvatar
      {...rest}
      style={[
        {
          width: sz,
          height: sz,
          borderRadius: 9999,
          overflow: "hidden",
        },
        local.style,
      ]}
      fallbackStyle={{
        width: sz,
        height: sz,
        borderRadius: 9999,
        backgroundColor: p().primary,
        alignItems: "center",
        justifyContent: "center",
      }}
      fallback={
        <Text style={{ fontSize: Math.round(sz * 0.44), fontWeight: "700", color: p().primaryForeground }}>
          {(rest.name ?? "A").slice(0, 1).toUpperCase()}
        </Text>
      }
    />
  );
}

export interface LucentBadgeProps {
  label: string;
  tone?: "neutral" | "accent" | "good" | "warn" | "bad";
  style?: StyleProp<ViewStyle>;
}

/** Compact pill badge with WCAG-safe explicit ink colors. */
export function LucentBadge(props: LucentBadgeProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  const colors = () => {
    switch (props.tone) {
      case "accent":
        return { bg: p().primary, fg: p().primaryForeground };
      case "good":
        return { bg: p().card, fg: p().good };
      case "warn":
        return { bg: p().card, fg: p().warn };
      case "bad":
        return { bg: p().card, fg: p().bad };
      default:
        return { bg: p().well, fg: p().mutedForeground };
    }
  };

  return (
    <View
      style={[
        {
          paddingTop: 3,
          paddingBottom: 3,
          paddingLeft: 8,
          paddingRight: 8,
          borderRadius: 9999,
          backgroundColor: colors().bg,
          borderWidth: 1,
          borderColor: p().line,
        },
        props.style,
      ]}
    >
      <Text style={{ fontSize: 11, fontWeight: "600", color: colors().fg }}>{props.label}</Text>
    </View>
  );
}

export interface KbdProps {
  keys: string;
  style?: StyleProp<ViewStyle>;
}

/** Smooth tactile keyboard hint cap (`Enter`, `Ctrl + P`, `Esc`). */
export function Kbd(props: KbdProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  return (
    <View
      style={[
        {
          paddingTop: 2,
          paddingBottom: 2,
          paddingLeft: 6,
          paddingRight: 6,
          borderRadius: 6,
          borderCurve: "continuous",
          backgroundColor: p().kbdBg,
          borderWidth: 1,
          borderColor: p().kbdBorder,
        },
        props.style,
      ]}
    >
      <Text style={{ fontSize: 11, fontWeight: "500", color: p().mutedForeground }}>
        {props.keys}
      </Text>
    </View>
  );
}
