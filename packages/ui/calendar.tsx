import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { LucentIcon } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";
import { LucentIconButton } from "./button.tsx";

export interface WeekDayCell {
  day: number;
  label: string;
  eventDots?: number;
}

export interface WeekCalendarProps {
  monthLabel: string;
  days: readonly WeekDayCell[];
  selectedDay: number;
  onSelectDay: (day: number) => void;
  onPrevWeek?: () => void;
  onNextWeek?: () => void;
  style?: StyleProp<ViewStyle>;
}

const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/**
 * Smooth Monday-start compact week calendar with accent selected square and multi-dot event indicators.
 */
export function WeekCalendar(props: WeekCalendarProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  return (
    <View style={[{ gap: 8 }, props.style]}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text style={{ fontSize: 13.5, fontWeight: "600", color: p().foreground }}>
            {props.monthLabel}
          </Text>
          <LucentIcon name="chevronDown" size={13} color={p().mutedForeground} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
          {props.onPrevWeek ? (
            <LucentIconButton
              icon="chevronLeft"
              size={24}
              iconSize={13}
              accessibilityLabel="Previous week"
              onPress={props.onPrevWeek}
            />
          ) : null}
          {props.onNextWeek ? (
            <LucentIconButton
              icon="chevronRight"
              size={24}
              iconSize={13}
              accessibilityLabel="Next week"
              onPress={props.onNextWeek}
            />
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {props.days.map((cell, i) => {
          const isSelected = () => cell.day === props.selectedDay;
          const dotCount = Math.min(3, cell.eventDots ?? 0);
          return (
            <View style={{ flex: 1, alignItems: "center", gap: 4 }}>
              <Text style={{ fontSize: 11, color: p().faintForeground }}>
                {DOW_LABELS[i % 7]}
              </Text>
              <BaseButton
                selected={isSelected()}
                accessibilityLabel={`${props.monthLabel} ${cell.label}`}
                onPress={() => props.onSelectDay(cell.day)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  borderCurve: "continuous",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  backgroundColor: isSelected() ? p().primary : "transparent",
                }}
                hoverStyle={
                  platform.desktop && !isSelected() ? { backgroundColor: p().card } : undefined
                }
                activeStyle={lucent.isReducedMotion() ? { opacity: 0.85 } : { scale: 0.92 }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: isSelected() ? "700" : "500",
                    color: isSelected() ? p().primaryForeground : p().foreground,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {cell.label}
                </Text>
                <View style={{ flexDirection: "row", gap: 2, height: 3 }}>
                  {Array.from({ length: dotCount }).map(() => (
                    <View
                      style={{
                        width: 3,
                        height: 3,
                        borderRadius: 99,
                        backgroundColor: isSelected() ? p().primaryForeground : p().primary,
                      }}
                    />
                  ))}
                </View>
              </BaseButton>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export interface AgendaRowProps {
  time: string;
  title: string;
  location?: string;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth agenda item: 3pt vertical accent bar + tabular time + title + faint location.
 */
export function AgendaRow(props: AgendaRowProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingTop: 8,
          paddingBottom: 8,
          paddingLeft: 10,
          paddingRight: 8,
          borderRadius: 10,
          borderCurve: "continuous",
          backgroundColor: p().card,
        },
        props.style,
      ]}
    >
      <View
        style={{
          width: 3,
          height: 16,
          borderRadius: 99,
          backgroundColor: p().primary,
        }}
      />
      <Text
        style={{
          width: 38,
          fontSize: 12,
          color: p().mutedForeground,
          fontVariant: ["tabular-nums"],
        }}
      >
        {props.time}
      </Text>
      <Text style={{ fontSize: 13, fontWeight: "500", color: p().foreground }}>
        {props.title}
      </Text>
      {props.location ? (
        <Text style={{ fontSize: 12, color: p().faintForeground }}>{props.location}</Text>
      ) : null}
      <View style={{ flex: 1 }} />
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
  );
}
