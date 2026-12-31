import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, Text, View } from "nsh";
import { Toggle } from "nsh/base";
import { LucentIcon, RenderIcon, type IconSource } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";

export interface QuickTileProps {
  /** `"lg"` = 2x2 horizontal card with circular icon badge & chevron; `"sm"` = 2x4 compact vertical toggle. */
  size?: "lg" | "sm";
  icon: IconSource;
  title: string;
  subtitle?: string;
  active?: boolean;
  showChevron?: boolean;
  onChange?: (active: boolean) => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Lucent Quick Settings control tile wrapping `nsh/base` `Toggle`.
 * Automatically applies high-contrast active polarity (`primary` fill + `primaryForeground` ink)
 * and accepts any `IconSource` (built-in name, SVG URI, or custom JSX).
 */
export function QuickTile(props: QuickTileProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const isLg = () => (props.size ?? "sm") === "lg";
  const active = () => Boolean(props.active);

  return (
    <>
      {isLg() ? (
        <Toggle
          testID={props.testID}
          pressed={active()}
          accessibilityLabel={`${props.title}${props.subtitle ? `, ${props.subtitle}` : ""}`}
          onChange={(e) => props.onChange?.(e.pressed)}
          style={[
            {
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingTop: 11,
              paddingBottom: 11,
              paddingLeft: 12,
              paddingRight: 12,
              borderRadius: 16,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: active() ? p().primarySoft : p().line,
              backgroundColor: active() ? p().primaryTile : p().card,
              transitionProperty: "transform, background-color, border-color",
              transitionDuration: lucent.motion().durationFast,
              transitionTimingFunction: lucent.motion().springSnappyCss,
            },
            props.style,
          ]}
          hoverStyle={
            platform.desktop
              ? { backgroundColor: active() ? p().primarySoft : p().cardHover }
              : undefined
          }
          activeStyle={
            lucent.isReducedMotion() ? { opacity: 0.85 } : { scale: lucent.motion().pressScale }
          }
          focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
        >
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 9999,
              backgroundColor: active() ? p().primary : p().well,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <RenderIcon
              icon={props.icon}
              size={16}
              color={active() ? p().primaryForeground : p().mutedForeground}
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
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
                  color: p().mutedForeground,
                  marginTop: 2,
                  numberOfLines: 1,
                  textOverflow: "ellipsis",
                }}
              >
                {props.subtitle}
              </Text>
            ) : null}
          </View>
          {props.showChevron !== false ? (
            <LucentIcon name="chevronRight" size={14} color={p().faintForeground} />
          ) : null}
        </Toggle>
      ) : (
        <Toggle
          testID={props.testID}
          pressed={active()}
          accessibilityLabel={props.title}
          onChange={(e) => props.onChange?.(e.pressed)}
          style={[
            {
              height: 68,
              paddingTop: 8,
              paddingBottom: 8,
              paddingLeft: 4,
              paddingRight: 4,
              borderRadius: lucent.radii().card,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: active() ? "transparent" : p().line,
              backgroundColor: active() ? p().primary : p().card,
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              transitionProperty: "transform, background-color",
              transitionDuration: lucent.motion().durationFast,
              transitionTimingFunction: lucent.motion().springSnappyCss,
            },
            props.style,
          ]}
          hoverStyle={
            platform.desktop && !active() ? { backgroundColor: p().cardHover } : undefined
          }
          activeStyle={
            lucent.isReducedMotion() ? { opacity: 0.85 } : { scale: lucent.motion().pressScale }
          }
          focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
        >
          <RenderIcon
            icon={props.icon}
            size={18}
            color={active() ? p().primaryForeground : p().foreground}
          />
          <Text
            style={{
              fontSize: 11,
              fontWeight: active() ? "600" : "500",
              color: active() ? p().primaryForeground : p().foreground,
              numberOfLines: 1,
              textOverflow: "ellipsis",
            }}
          >
            {props.title}
          </Text>
        </Toggle>
      )}
    </>
  );
}
