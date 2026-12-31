import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Text, View } from "nsh";
import { useLucent } from "../glass/provider.tsx";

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
 * Lucent bottom keyboard shortcut hint footer (`[Enter] Paste · [Ctrl + P] Keep · [Esc] Close`).
 * Zero dependency on `packages/ui` so `lucent-nsh/shell` stays completely standalone.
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
            <View
              style={{
                paddingTop: 2,
                paddingBottom: 2,
                paddingLeft: 6,
                paddingRight: 6,
                borderRadius: 6,
                borderCurve: "continuous",
                backgroundColor: p().kbdBg,
                borderWidth: 1,
                borderColor: p().kbdBorder,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "500", color: p().mutedForeground }}>
                {h.keys}
              </Text>
            </View>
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
