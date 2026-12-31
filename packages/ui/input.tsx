import type { JSX, StyleProp, ViewStyle } from "nsh";
import { split, View } from "nsh";
import { Input, type InputProps } from "nsh/base";
import { RenderIcon, type IconSource } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";
import { LucentIconButton } from "./button.tsx";

export interface LucentInputProps extends Omit<InputProps, "style"> {
  leadingIcon?: IconSource;
  clearable?: boolean;
  onClear?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  height?: number;
}

/**
 * Smooth frosted-well input wrapping NSH native `<Input>` with explicit text/placeholder colors
 * and accent focus-within border.
 */
export function LucentInput(props: LucentInputProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "leadingIcon",
    "clearable",
    "onClear",
    "containerStyle",
    "height",
  ]);

  const h = local.height ?? 38;
  const p = () => lucent.palette();

  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 9,
          height: h,
          paddingLeft: 12,
          paddingRight: 8,
          borderRadius: lucent.radii().control,
          borderCurve: "continuous",
          backgroundColor: p().well,
          borderWidth: 1,
          borderColor: p().line,
        },
        local.containerStyle,
      ]}
      focusWithinStyle={{
        borderColor: p().primary,
        backgroundColor: p().card,
      }}
    >
      {local.leadingIcon ? (
        <RenderIcon icon={local.leadingIcon} size={15} color={p().faintForeground} />
      ) : null}
      <Input
        {...rest}
        style={{
          flex: 1,
          height: h - 2,
          color: p().foreground,
          placeholderColor: p().faintForeground,
          selectionColor: p().primarySoft,
          fontSize: 13.5,
          backgroundColor: "transparent",
          borderWidth: 0,
        }}
      />
      {local.clearable && rest.value ? (
        <LucentIconButton
          icon="close"
          size={24}
          iconSize={13}
          accessibilityLabel="Clear text"
          onPress={() => {
            rest.onChange?.({ value: "" });
            local.onClear?.();
          }}
        />
      ) : null}
    </View>
  );
}

export interface SearchBoxProps extends Omit<LucentInputProps, "leadingIcon"> {}

/** Smooth launcher / clipboard search input with magnifying glass and clear affordance. */
export function SearchBox(props: SearchBoxProps): JSX.Element {
  return <LucentInput {...props} leadingIcon="search" clearable={props.clearable ?? true} height={props.height ?? 42} />;
}

export interface QuickAddInputProps extends Omit<LucentInputProps, "leadingIcon"> {}

/** Inline `+ Add to today: lunch 13:00` quick-entry field. */
export function QuickAddInput(props: QuickAddInputProps): JSX.Element {
  return <LucentInput {...props} leadingIcon="plus" height={props.height ?? 36} />;
}
