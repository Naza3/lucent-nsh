import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { LucentIcon, type LucentIconName } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";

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
  /** Optional localized weekday labels (7 entries). Default: `["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]`. */
  dayLabels?: readonly string[];
  prevWeekLabel?: string;
  nextWeekLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const DEFAULT_DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function WeekNavButton(props: {
  icon: LucentIconName;
  accessibilityLabel: string;
  onPress: () => void;
}): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  return (
    <BaseButton
      accessibilityLabel={props.accessibilityLabel}
      hitSlop={platform.desktop ? 2 : 8}
      onPress={props.onPress}
      style={{
        width: 24,
        height: 24,
        borderRadius: lucent.radii().badge,
        borderCurve: "continuous",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
      }}
      hoverStyle={platform.desktop ? { backgroundColor: p().cardHover } : undefined}
      activeStyle={lucent.isReducedMotion() ? { opacity: 0.78 } : { scale: lucent.motion().pressScale }}
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
    >
      <LucentIcon name={props.icon} size={13} color={p().mutedForeground} />
    </BaseButton>
  );
}

/**
 * Lucent compact 7-day desktop HUD week strip with accent selected square and multi-dot event indicators.
 * Complements `nsh-ui`'s full month `Calendar` for compact launcher / HomeHub sidebars.
 */
export function WeekCalendar(props: WeekCalendarProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const labels = () => (props.dayLabels && props.dayLabels.length >= 7 ? props.dayLabels : DEFAULT_DOW_LABELS);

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
            <WeekNavButton
              icon="chevronLeft"
              accessibilityLabel={props.prevWeekLabel ?? "Previous week"}
              onPress={props.onPrevWeek}
            />
          ) : null}
          {props.onNextWeek ? (
            <WeekNavButton
              icon="chevronRight"
              accessibilityLabel={props.nextWeekLabel ?? "Next week"}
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
                {labels()[i % 7]}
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
                focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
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
 * Lucent agenda item: 3pt vertical accent bar + tabular time + title + faint location + dismiss action.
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
        <WeekNavButton
          icon="close"
          accessibilityLabel={`Remove ${props.title}`}
          onPress={props.onDismiss}
        />
      ) : null}
    </View>
  );
}
