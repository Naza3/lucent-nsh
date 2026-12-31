import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Text, View } from "nsh";
import { Slider } from "nsh/base";
import { LucentIcon, type LucentIconName } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";

export interface PillSliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  icon: LucentIconName;
  accessibilityLabel: string;
  onChange: (value: number) => void;
  showPercentage?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth thick capsule slider (`38pt` tall, full-pill track, solid accent fill, embedded left icon).
 * Wraps `nsh/base` `Slider` for native pointer drag, touch drag, keyboard arrow support, and screen reader readout.
 */
export function PillSlider(props: PillSliderProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const min = props.min ?? 0;
  const max = props.max ?? 100;
  const pct = () => Math.round(((props.value - min) / Math.max(1, max - min)) * 100);

  return (
    <View
      style={[
        {
          position: "relative",
          height: 38,
          justifyContent: "center",
        },
        props.style,
      ]}
    >
      <Slider
        testID={props.testID}
        value={props.value}
        min={min}
        max={max}
        step={props.step ?? 1}
        accessibilityLabel={props.accessibilityLabel}
        onChange={(e) => {
          const v = Array.isArray(e.value) ? e.value[0] : e.value;
          props.onChange(Math.round(v));
        }}
        style={{ height: 38, justifyContent: "center" }}
        trackStyle={{
          height: 38,
          borderRadius: 9999,
          backgroundColor: p().track,
          overflow: "hidden",
        }}
        rangeStyle={{
          height: 38,
          borderRadius: 9999,
          backgroundColor: p().primary,
          minWidth: 38,
        }}
        thumbStyle={{
          width: 0,
          height: 0,
          opacity: 0,
        }}
      />
      <View
        style={{
          position: "absolute",
          pointerEvents: "none",
          left: 12,
          top: 0,
          bottom: 0,
          justifyContent: "center",
        }}
      >
        <LucentIcon name={props.icon} size={16} color={p().primaryForeground} />
      </View>
      {props.showPercentage !== false ? (
        <View
          style={{
            position: "absolute",
            pointerEvents: "none",
            right: 13,
            top: 0,
            bottom: 0,
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontSize: 11.5,
              fontWeight: "600",
              color: pct() > 86 ? p().primaryForeground : p().mutedForeground,
              fontVariant: ["tabular-nums"],
            }}
          >
            {`${pct()}%`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
