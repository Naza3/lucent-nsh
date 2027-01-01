import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, Scroll, split, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { GlassSurface, type GlassSurfaceProps } from "../glass/glass-surface.tsx";
import { RenderIcon, type IconSource } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";

export interface GlassSidebarNavItem {
  id: string;
  label: string;
  icon: IconSource;
  badge?: string | number;
  disabled?: boolean;
}

export interface GlassSidebarSection {
  title?: string;
  items: readonly GlassSidebarNavItem[];
}

export interface GlassSidebarProps extends Omit<GlassSurfaceProps, "surfaceRole" | "radius"> {
  /** Grouped sections or flat item list via `items`. */
  sections?: readonly GlassSidebarSection[];
  /** Convenience single-section flat item list. */
  items?: readonly GlassSidebarNavItem[];
  /** Currently active item `id`. */
  activeId?: string;
  /** Invoked when a sidebar item is selected. */
  onSelect?: (id: string) => void;
  /** Expanded sidebar width in points. Default: `228`. */
  width?: number;
  /** Collapsed rail width in points. Default: `62`. */
  collapsedWidth?: number;
  /** Collapse to icon-only navigation rail. Default: `false`. */
  collapsed?: boolean;
  /** Optional header slot (brand title, collapse button, workspace switcher). */
  header?: JSX.Element;
  /** Optional footer slot (account card, status pill, settings button). */
  footer?: JSX.Element;
  /** Glass role for sidebar backdrop. Default: `"floating"` (use `"behind-window"` for desktop Mica/HUD sidebars). */
  surfaceRole?: "floating" | "behind-window";
  style?: StyleProp<ViewStyle>;
}

/**
 * macOS / Windows Mica style frosted-glass navigation sidebar with collapsible rail mode,
 * active specular pill indicator, keyboard accessibility, and automatic nested-blur context.
 */
export function GlassSidebar(props: GlassSidebarProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "sections",
    "items",
    "activeId",
    "onSelect",
    "width",
    "collapsedWidth",
    "collapsed",
    "header",
    "footer",
    "surfaceRole",
    "padding",
    "style",
  ]);
  const p = () => lucent.palette();
  const collapsed = () => Boolean(local.collapsed);
  const currentWidth = () => (collapsed() ? (local.collapsedWidth ?? 62) : (local.width ?? 228));

  const resolvedSections = (): readonly GlassSidebarSection[] => {
    if (local.sections && local.sections.length > 0) return local.sections;
    if (local.items && local.items.length > 0) return [{ items: local.items }];
    return [];
  };

  return (
    <GlassSurface
      {...rest}
      surfaceRole={local.surfaceRole ?? "floating"}
      radius="panel"
      padding={local.padding ?? 10}
      style={[
        {
          width: currentWidth(),
          minHeight: 220,
          gap: 10,
          justifyContent: "space-between",
          transitionProperty: "width",
          transitionDuration: lucent.motion().durationNormal,
          transitionTimingFunction: lucent.motion().springCss,
        },
        local.style,
      ]}
    >
      {local.header ? <View style={{ gap: 6 }}>{local.header}</View> : null}

      <Scroll style={{ flex: 1, minHeight: 140 }} contentStyle={{ gap: 12 }}>
        {resolvedSections().map((section) => (
          <View style={{ gap: 4, alignItems: collapsed() ? "center" : "stretch" }}>
            {section.title && !collapsed() ? (
              <Text
                style={{
                  fontSize: 10.5,
                  fontWeight: "600",
                  color: p().faintForeground,
                  paddingLeft: 10,
                  paddingBottom: 2,
                }}
              >
                {section.title}
              </Text>
            ) : null}

            {section.items.map((item) => {
              const isActive = () => local.activeId === item.id;
              return (
                <BaseButton
                  testID={`sidebar-item-${item.id}`}
                  disabled={item.disabled}
                  selected={isActive()}
                  accessibilityLabel={item.label}
                  onPress={() => local.onSelect?.(item.id)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: collapsed() ? "center" : "flex-start",
                    gap: collapsed() ? 0 : 10,
                    width: collapsed() ? 40 : undefined,
                    height: 36,
                    paddingLeft: collapsed() ? 0 : 10,
                    paddingRight: collapsed() ? 0 : 10,
                    borderRadius: lucent.radii().control,
                    borderCurve: "continuous",
                    backgroundColor: isActive() ? p().primarySoft : "transparent",
                    borderWidth: 1,
                    borderColor: isActive() ? p().primary : "transparent",
                    opacity: item.disabled ? 0.45 : 1,
                    transitionProperty: "background-color, border-color, transform",
                    transitionDuration: lucent.motion().durationFast,
                  }}
                  hoverStyle={
                    platform.desktop && !isActive() && !item.disabled
                      ? { backgroundColor: p().cardHover }
                      : undefined
                  }
                  activeStyle={
                    item.disabled
                      ? undefined
                      : lucent.isReducedMotion()
                        ? { opacity: 0.85 }
                        : { scale: 0.98 }
                  }
                  focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
                >
                  <RenderIcon
                    icon={item.icon}
                    size={16}
                    color={isActive() ? p().primaryBright : p().mutedForeground}
                  />
                  {!collapsed() ? (
                    <Text
                      style={{
                        flex: 1,
                        fontSize: 13,
                        fontWeight: isActive() ? "600" : "500",
                        color: isActive() ? p().foreground : p().mutedForeground,
                        numberOfLines: 1,
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.label}
                    </Text>
                  ) : null}
                  {!collapsed() && item.badge !== undefined ? (
                    <View
                      style={{
                        paddingLeft: 6,
                        paddingRight: 6,
                        paddingTop: 1,
                        paddingBottom: 1,
                        borderRadius: 9999,
                        backgroundColor: isActive() ? p().primary : p().well,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10.5,
                          fontWeight: "600",
                          color: isActive() ? p().primaryForeground : p().mutedForeground,
                          fontVariant: ["tabular-nums"],
                        }}
                      >
                        {String(item.badge)}
                      </Text>
                    </View>
                  ) : null}
                </BaseButton>
              );
            })}
          </View>
        ))}
      </Scroll>

      {local.footer ? (
        <View
          style={{
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: p().line,
          }}
        >
          {local.footer}
        </View>
      ) : null}
    </GlassSurface>
  );
}
