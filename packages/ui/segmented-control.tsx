import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, Text, View } from "nsh";
import { Tab, Tabs } from "nsh/base";
import { LucentIcon, type LucentIconName } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";
import { LucentIconButton } from "./button.tsx";

export interface SegmentItem<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

export interface SegmentedControlProps<T extends string = string> {
  items: readonly SegmentItem<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  /** Compact variant used in Clipboard top filter bar (`All | Pictures | Texts | Files`). */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth segmented pill control wrapping `nsh/base` `Tabs` & `Tab`
 * with native sliding active capsule indicator and optional live count badges.
 */
export function SegmentedControl<T extends string = string>(
  props: SegmentedControlProps<T>,
): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const radius = () => (props.compact ? 10 : lucent.radii().pill);
  const tabRadius = () => (props.compact ? 7 : lucent.radii().pill);

  return (
    <Tabs
      orientation="horizontal"
      accessibilityLabel={props.accessibilityLabel ?? "Sections"}
      indicatorStyle={{
        borderRadius: tabRadius(),
        borderCurve: "continuous",
        backgroundColor: p().raised,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.14)",
      }}
      style={[
        {
          flexDirection: "row",
          padding: 3,
          borderRadius: radius(),
          borderCurve: "continuous",
          backgroundColor: p().well,
          borderWidth: props.compact ? 1 : 0,
          borderColor: props.compact ? p().line : "transparent",
        },
        props.style,
      ]}
    >
      {props.items.map((item) => {
        const selected = () => props.value === item.value;
        return (
          <Tab
            selected={selected()}
            onPress={() => props.onChange(item.value)}
            style={{
              flex: props.compact ? 0 : 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              paddingTop: 6,
              paddingBottom: 6,
              paddingLeft: props.compact ? 12 : 8,
              paddingRight: props.compact ? 12 : 8,
              borderRadius: tabRadius(),
              borderCurve: "continuous",
            }}
          >
            <Text
              style={{
                fontSize: 12.5,
                fontWeight: selected() ? "600" : "500",
                color: selected() ? p().foreground : p().mutedForeground,
              }}
            >
              {item.label}
            </Text>
            {item.count !== undefined ? (
              <Text
                style={{
                  fontSize: 11.5,
                  color: p().faintForeground,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {String(item.count)}
              </Text>
            ) : null}
          </Tab>
        );
      })}
    </Tabs>
  );
}

export interface ListItemProps {
  title: string;
  subtitle?: string;
  timestamp?: string;
  icon?: LucentIconName;
  leading?: JSX.Element;
  pinned?: boolean;
  selected?: boolean;
  onPress?: () => void;
  onDismiss?: () => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth dense interactive list row used in Stash, Notifications, and Clipboard History.
 * Renders a 32x32 badge, truncated primary/secondary lines, timestamp, pin mark, and dismiss control.
 */
export function ListItem(props: ListItemProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  return (
    <View
      testID={props.testID}
      role={props.onPress ? "button" : undefined}
      onPress={props.onPress}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingTop: 7,
          paddingBottom: 7,
          paddingLeft: 8,
          paddingRight: 8,
          borderRadius: 11,
          borderCurve: "continuous",
          backgroundColor: props.selected ? p().card : "transparent",
          borderWidth: 1.5,
          borderColor: props.selected ? p().primary : "transparent",
          transitionProperty: "background-color, border-color, transform",
          transitionDuration: lucent.motion().durationFast,
        },
        props.style,
      ]}
      hoverStyle={platform.desktop ? { backgroundColor: p().card } : undefined}
      activeStyle={
        props.onPress
          ? lucent.isReducedMotion()
            ? { opacity: 0.85 }
            : { scale: 0.98 }
          : undefined
      }
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
    >
      {props.leading ? (
        props.leading
      ) : (
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: lucent.radii().badge,
            borderCurve: "continuous",
            backgroundColor: p().card,
            borderWidth: 1,
            borderColor: p().line,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {props.icon ? (
            <LucentIcon name={props.icon} size={15} color={p().mutedForeground} />
          ) : (
            <Text style={{ fontSize: 11.5, fontWeight: "600", color: p().mutedForeground }}>AA</Text>
          )}
        </View>
      )}

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontSize: 13,
            fontWeight: "500",
            color: p().foreground,
            numberOfLines: 1,
            textOverflow: "ellipsis",
          }}
        >
          {props.title}
        </Text>
        {props.subtitle ? (
          <Text
            style={{
              fontSize: 11.5,
              color: p().faintForeground,
              marginTop: 1,
              numberOfLines: 1,
              textOverflow: "ellipsis",
            }}
          >
            {props.subtitle}
          </Text>
        ) : null}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {props.timestamp ? (
          <Text style={{ fontSize: 11.5, color: p().faintForeground }}>{props.timestamp}</Text>
        ) : null}
        {props.pinned ? (
          <LucentIcon name="pin" size={12} color={p().primaryBright} />
        ) : null}
        {props.onDismiss ? (
          <LucentIconButton
            icon="close"
            size={22}
            iconSize={12}
            accessibilityLabel={`Remove ${props.title}`}
            onPress={props.onDismiss}
          />
        ) : null}
      </View>
    </View>
  );
}
