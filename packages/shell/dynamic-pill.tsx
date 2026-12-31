import type { JSX, StyleProp, ViewStyle } from "nsh";
import { LayoutAnimation, Scroll, View } from "nsh";
import { GlassSurface } from "../glass/glass-surface.tsx";
import { useLucent } from "../glass/provider.tsx";
import { GlassIsland } from "./island-bar.tsx";

export interface DynamicPillProps {
  /** Whether the Dynamic Pill is currently expanded into its panel state. */
  expanded: boolean;
  /** Toggle callback invoked when the user clicks the pill trigger. */
  onExpandedChange: (expanded: boolean) => void;
  /** Shared bounds key used by NSH's native UI-thread container morph (`sharedBounds`). */
  morphKey?: string;
  /** Compact pill content rendered inside the floating taskbar bar (e.g., OTP code, live music EQ, timer). */
  collapsed: JSX.Element;
  /** Full panel content rendered when expanded (e.g., `HomeHub`). */
  panel: JSX.Element;
  /** Expanded panel width in points. Default: `446`. */
  panelWidth?: number;
  /** Accessible label for the toggle pill. */
  accessibilityLabel?: string;
  pillTestID?: string;
  panelTestID?: string;
  panelStyle?: StyleProp<ViewStyle>;
}

/**
 * Standalone all-in-one DynamicPill (convenient when rendered outside a multi-island `IslandBar`).
 * For multi-island taskbars, pair `<DynamicPillPanel>` (in the panel stage) with `<DynamicPillTrigger>`
 * (inside `<IslandBar>`) under a shared `sharedScope` so expanding the panel never stretches the taskbar row.
 */
export function DynamicPill(props: DynamicPillProps): JSX.Element {
  const key = () => props.morphKey ?? "lucent-dynamic-pill";
  return (
    <View sharedScope={key()} style={{ pointerEvents: "box-none", alignItems: "center", gap: 12 }}>
      <DynamicPillPanel
        expanded={props.expanded}
        morphKey={key()}
        panelWidth={props.panelWidth}
        testID={props.panelTestID}
        style={props.panelStyle}
      >
        {props.panel}
      </DynamicPillPanel>
      <DynamicPillTrigger
        expanded={props.expanded}
        onExpandedChange={props.onExpandedChange}
        morphKey={key()}
        accessibilityLabel={props.accessibilityLabel}
        testID={props.pillTestID}
      >
        {props.collapsed}
      </DynamicPillTrigger>
    </View>
  );
}

export interface DynamicPillTriggerProps {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  morphKey?: string;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Compact 44pt Dynamic Island trigger placed directly inside `<IslandBar>`.
 * Stays fixed at 44pt height even when the paired `<DynamicPillPanel>` expands above the taskbar.
 */
export function DynamicPillTrigger(props: DynamicPillTriggerProps): JSX.Element {
  const lucent = useLucent();
  const key = () => props.morphKey ?? "lucent-dynamic-pill";

  const toggle = () => {
    if (!lucent.isReducedMotion()) {
      LayoutAnimation.spring();
    }
    props.onExpandedChange(!props.expanded);
  };

  return (
    <GlassIsland
      testID={props.testID ?? "dynamic-pill-trigger"}
      sharedBounds={!props.expanded ? key() : undefined}
      active={props.expanded}
      accessibilityLabel={props.accessibilityLabel ?? "Toggle Home panel"}
      onPress={toggle}
      style={props.style}
    >
      {props.children}
    </GlassIsland>
  );
}

export interface DynamicPillPanelProps {
  expanded: boolean;
  morphKey?: string;
  panelWidth?: number;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Expanded panel half of DynamicPill placed in the floating panel stage above `<IslandBar>`.
 * Shares the same `sharedBounds` key as `<DynamicPillTrigger>` for native UI-thread morphing
 * and scrolls gracefully on shorter viewports so it never overlaps the taskbar.
 */
export function DynamicPillPanel(props: DynamicPillPanelProps): JSX.Element {
  const lucent = useLucent();
  const key = () => props.morphKey ?? "lucent-dynamic-pill";

  return (
    <View style={{ pointerEvents: "box-none", maxHeight: "100%", maxWidth: "100%" }}>
      {props.expanded ? (
        <GlassSurface
          testID={props.testID ?? "dynamic-pill-panel"}
          sharedBounds={key()}
          surfaceRole="floating"
          radius="panel"
          style={[
            {
              width: props.panelWidth ?? 440,
              maxWidth: "100%",
              maxHeight: "100%",
              overflow: "hidden",
            },
            props.style,
          ]}
        >
          <Scroll contentStyle={{ padding: lucent.spacing.quickPad }}>{props.children}</Scroll>
        </GlassSurface>
      ) : null}
    </View>
  );
}
