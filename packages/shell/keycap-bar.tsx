import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Text, View } from "nsh";
import { useLucent } from "../core/provider.tsx";
import { Kbd } from "../ui/controls.tsx";

export interface KeycapHint {
  keys: string;
  label: string;
}

export interface KeycapBarProps {
  hints: readonly KeycapHint[];
  trailing?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth bottom keyboard shortcut hint footer (`[Enter] Paste · [Ctrl + P] Keep · [Esc] Close`).
 */
export function KeycapBar(props: KeycapBarProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: p().line,
        },
        props.style,
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        {props.hints.map((h) => (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Kbd keys={h.keys} />
            <Text style={{ fontSize: 11.5, color: p().faintForeground }}>{h.label}</Text>
          </View>
        ))}
      </View>
      {props.trailing ? (
        <Text
          style={{
            fontSize: 11.5,
            color: p().faintForeground,
            fontVariant: ["tabular-nums"],
          }}
        >
          {props.trailing}
        </Text>
      ) : null}
    </View>
  );
}
