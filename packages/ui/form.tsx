import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, signal, split, Text, View } from "nsh";
import {
  Combobox as BaseCombobox,
  Input,
  Radio as BaseRadio,
  RadioGroup as BaseRadioGroup,
  Select as BaseSelect,
  type ComboboxProps as BaseComboboxProps,
  type InputProps,
  type RadioGroupProps as BaseRadioGroupProps,
  type RadioProps as BaseRadioProps,
  type SelectItem,
  type SelectProps as BaseSelectProps,
} from "nsh/base";
import { LucentIcon } from "../core/icons.tsx";
import { buildGlassSurfaceSpec } from "../core/material.ts";
import { useLucent } from "../core/provider.tsx";

export type { SelectItem };

/* =========================================================
   FIELD LAYOUT PRIMITIVES
   ========================================================= */
export interface FieldProps {
  label?: string;
  required?: boolean;
  description?: string;
  error?: string | null;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/** Structured form field grouping label, control, helper description, and conditional error text. */
export function Field(props: FieldProps): JSX.Element {
  return (
    <View style={[{ gap: 5 }, props.style]}>
      {props.label ? <FieldLabel text={props.label} required={props.required} /> : null}
      {props.children}
      {props.description ? <FieldDescription text={props.description} /> : null}
      {props.error ? <FieldError text={props.error} /> : null}
    </View>
  );
}

export function FieldLabel(props: { text: string; required?: boolean }): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
      <Text style={{ fontSize: 12.5, fontWeight: "600", color: p().foreground }}>{props.text}</Text>
      {props.required ? <Text style={{ fontSize: 12.5, color: p().bad }}>*</Text> : null}
    </View>
  );
}

export function FieldDescription(props: { text: string }): JSX.Element {
  const lucent = useLucent();
  return <Text style={{ fontSize: 11.5, color: lucent.palette().mutedForeground }}>{props.text}</Text>;
}

export function FieldError(props: { text: string }): JSX.Element {
  const lucent = useLucent();
  return <Text style={{ fontSize: 11.5, fontWeight: "500", color: lucent.palette().bad }}>{props.text}</Text>;
}

/* =========================================================
   MULTILINE TEXTAREA
   ========================================================= */
export interface LucentTextareaProps extends Omit<InputProps, "style" | "multiline"> {
  minHeight?: number;
  invalid?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

/** Smooth frosted-well multi-line textarea wrapping NSH `<Input multiline>`. */
export function LucentTextarea(props: LucentTextareaProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["minHeight", "invalid", "containerStyle"]);
  const p = () => lucent.palette();
  const h = local.minHeight ?? 84;

  return (
    <View
      style={[
        {
          minHeight: h,
          paddingTop: 9,
          paddingBottom: 9,
          paddingLeft: 12,
          paddingRight: 12,
          borderRadius: lucent.radii().control,
          borderCurve: "continuous",
          backgroundColor: p().well,
          borderWidth: 1,
          borderColor: local.invalid ? p().bad : p().line,
        },
        local.containerStyle,
      ]}
      focusWithinStyle={{
        borderColor: local.invalid ? p().bad : p().primary,
        backgroundColor: p().card,
      }}
    >
      <Input
        {...rest}
        multiline
        style={{
          flex: 1,
          minHeight: h - 18,
          color: p().foreground,
          placeholderColor: p().faintForeground,
          selectionColor: p().primarySoft,
          fontSize: 13,
          backgroundColor: "transparent",
          borderWidth: 0,
        }}
      />
    </View>
  );
}

/* =========================================================
   SELECT & COMBOBOX (wrapping nsh/base)
   ========================================================= */
export interface LucentSelectProps extends Omit<BaseSelectProps, "popupStyle" | "style"> {
  style?: StyleProp<ViewStyle>;
  triggerStyle?: StyleProp<ViewStyle>;
  popupStyle?: StyleProp<ViewStyle>;
}

/**
 * Smooth glass-styled Select dropdown wrapping `nsh/base` `Select`.
 * Automatically renders a glass trigger displaying the selected title (or placeholder + chevron)
 * unless a custom `trigger` element is provided, and adapts between desktop popup and touch bottom sheet.
 */
export function LucentSelect(props: LucentSelectProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "style",
    "triggerStyle",
    "popupStyle",
    "trigger",
    "items",
    "value",
    "defaultValue",
    "placeholder",
    "onChange",
    "renderItem",
  ]);
  const p = () => lucent.palette();
  const uncontrolled = signal<string | null>(local.defaultValue ?? null);

  const currentValue = () => (local.value !== undefined ? local.value : uncontrolled());
  const selectedTitle = () => {
    const val = currentValue();
    if (val == null || !local.items) return null;
    const hit = local.items.find((item) => item.value === val);
    return hit ? hit.title : val;
  };

  const popupSpec = () =>
    buildGlassSurfaceSpec({
      palette: p(),
      role: "popover",
      radius: lucent.radii().card,
      materialOverride: lucent.materialOverride(),
    });

  const defaultTrigger = (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: 36,
          paddingLeft: 12,
          paddingRight: 10,
          gap: 8,
          borderRadius: lucent.radii().control,
          borderCurve: "continuous",
          backgroundColor: p().well,
          borderWidth: 1,
          borderColor: p().line,
        },
        local.triggerStyle,
      ]}
      hoverStyle={platform.desktop ? { backgroundColor: p().cardHover } : undefined}
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
    >
      <Text
        style={{
          flex: 1,
          fontSize: 13,
          color: selectedTitle() ? p().foreground : p().faintForeground,
          numberOfLines: 1,
          textOverflow: "ellipsis",
        }}
      >
        {selectedTitle() ?? local.placeholder ?? "Select…"}
      </Text>
      <LucentIcon name="chevronDown" size={14} color={p().mutedForeground} />
    </View>
  );

  return (
    <BaseSelect
      {...rest}
      items={local.items}
      value={local.value}
      defaultValue={local.defaultValue}
      placeholder={local.placeholder}
      trigger={local.trigger ?? defaultTrigger}
      onChange={(e) => {
        if (local.value === undefined) {
          uncontrolled.set(e.value);
        }
        local.onChange?.(e);
      }}
      style={local.style}
      popupStyle={[popupSpec().style, { padding: 6 }, local.popupStyle]}
      itemClass="rounded-lg focus:bg-accent/20 selected:bg-accent/15"
      itemStyle={{
        color: p().foreground,
        fontSize: 13,
      }}
      renderItem={
        local.renderItem ??
        ((entry) => (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingLeft: 10,
              paddingRight: 10,
              paddingTop: 7,
              paddingBottom: 7,
              borderRadius: lucent.radii().control - 2,
            }}
          >
            <Text style={{ fontSize: 13, color: p().foreground }}>{entry.title}</Text>
          </View>
        ))
      }
    />
  );
}

export interface LucentComboboxProps extends Omit<BaseComboboxProps, "popupStyle" | "style"> {
  style?: StyleProp<ViewStyle>;
  popupStyle?: StyleProp<ViewStyle>;
}

/** Filterable single/multi-select Combobox wrapping `nsh/base` `Combobox`. */
export function LucentCombobox(props: LucentComboboxProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["style", "popupStyle", "triggerButton", "renderItem"]);
  const p = () => lucent.palette();

  const popupSpec = () =>
    buildGlassSurfaceSpec({
      palette: p(),
      role: "popover",
      radius: lucent.radii().card,
      materialOverride: lucent.materialOverride(),
    });

  return (
    <BaseCombobox
      {...rest}
      triggerButton={
        local.triggerButton ?? (
          <View style={{ padding: 4, alignItems: "center", justifyContent: "center" }}>
            <LucentIcon name="chevronDown" size={14} color={p().mutedForeground} />
          </View>
        )
      }
      style={[
        {
          minHeight: 36,
          paddingLeft: 10,
          paddingRight: 8,
          borderRadius: lucent.radii().control,
          borderCurve: "continuous",
          backgroundColor: p().well,
          borderWidth: 1,
          borderColor: p().line,
        },
        local.style,
      ]}
      inputStyle={{
        color: p().foreground,
        placeholderColor: p().faintForeground,
        fontSize: 13,
      }}
      popupStyle={[popupSpec().style, { padding: 6 }, local.popupStyle]}
      itemClass="rounded-lg focus:bg-accent/20 selected:bg-accent/15"
      itemStyle={{ color: p().foreground, fontSize: 13 }}
      renderItem={
        local.renderItem ??
        ((entry) => (
          <View
            style={{
              paddingLeft: 10,
              paddingRight: 10,
              paddingTop: 7,
              paddingBottom: 7,
              borderRadius: lucent.radii().control - 2,
            }}
          >
            <Text style={{ fontSize: 13, color: p().foreground }}>{entry.title}</Text>
          </View>
        ))
      }
    />
  );
}

/* =========================================================
   RADIO GROUP & RADIO
   ========================================================= */
export interface LucentRadioOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface LucentRadioGroupProps<T extends string = string>
  extends Omit<BaseRadioGroupProps, "children" | "style"> {
  options: readonly LucentRadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}

/** Accessible radio group wrapping `nsh/base` `RadioGroup` + `Radio`. */
export function LucentRadioGroup<T extends string = string>(
  props: LucentRadioGroupProps<T>,
): JSX.Element {
  const [local, rest] = split(props, ["options", "value", "onChange", "style"]);

  return (
    <BaseRadioGroup
      {...rest}
      style={[
        {
          flexDirection: rest.axis === "horizontal" ? "row" : "column",
          gap: 6,
        },
        local.style,
      ]}
    >
      {local.options.map((opt) => (
        <LucentRadio
          testID={`radio-${opt.value}`}
          checked={local.value === opt.value}
          disabled={opt.disabled}
          label={opt.label}
          description={opt.description}
          onChange={(e) => {
            if (e.checked) local.onChange(opt.value);
          }}
        />
      ))}
    </BaseRadioGroup>
  );
}

export interface LucentRadioProps extends Omit<BaseRadioProps, "style" | "children"> {
  label: string;
  description?: string;
  style?: StyleProp<ViewStyle>;
}

export function LucentRadio(props: LucentRadioProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["label", "description", "style", "hitSlop"]);
  const p = () => lucent.palette();

  return (
    <BaseRadio
      {...rest}
      accessibilityLabel={local.label}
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
          backgroundColor: rest.checked ? p().card : "transparent",
          opacity: rest.disabled ? 0.45 : 1,
        },
        local.style,
      ]}
      hoverStyle={platform.desktop ? { backgroundColor: p().card } : undefined}
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9999,
          borderWidth: 1.5,
          borderColor: rest.checked ? p().primary : p().faintForeground,
          backgroundColor: rest.checked ? p().primary : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {rest.checked ? (
          <View
            style={{
              width: 7,
              height: 7,
              borderRadius: 9999,
              backgroundColor: p().primaryForeground,
            }}
          />
        ) : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13, fontWeight: "500", color: p().foreground }}>{local.label}</Text>
        {local.description ? (
          <Text style={{ fontSize: 11.5, color: p().mutedForeground, marginTop: 1 }}>
            {local.description}
          </Text>
        ) : null}
      </View>
      {rest.checked ? <LucentIcon name="check" size={13} color={p().primaryBright} /> : null}
    </BaseRadio>
  );
}
