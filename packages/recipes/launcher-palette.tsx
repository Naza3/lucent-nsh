import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { GlassSurface } from "../core/glass-surface.tsx";
import { AppIcon, type FluentAppIconName } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";
import { evaluateSimpleArithmetic } from "../theme/arithmetic.ts";
import { PillChip, LucentIconButton } from "../ui/button.tsx";
import { LucentAvatar } from "../ui/controls.tsx";
import { SearchBox } from "../ui/input.tsx";

export { evaluateSimpleArithmetic };

export interface LauncherApp {
  id: string;
  name: string;
  icon: FluentAppIconName;
  pinned?: boolean;
}

export interface LauncherPaletteProps {
  apps: readonly LauncherApp[];
  userName?: string;
  onLaunchApp?: (app: LauncherApp) => void;
  onNotify?: (message: string) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth Start Menu / Launcher recipe:
 * SearchBox with built-in safe arithmetic evaluator, Pinned grid, All apps grid, and user footer.
 */
export function LauncherPalette(props: LauncherPaletteProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const query = signal("");

  const calcResult = () => evaluateSimpleArithmetic(query());
  const filteredApps = () => {
    const q = query().trim().toLowerCase();
    return q ? props.apps.filter((a) => a.name.toLowerCase().includes(q)) : props.apps;
  };
  const pinnedApps = () => props.apps.filter((a) => a.pinned);

  const renderAppTile = (app: LauncherApp) => (
    <BaseButton
      accessibilityLabel={app.name}
      onPress={() => props.onLaunchApp?.(app)}
      style={{
        width: 96,
        paddingTop: 10,
        paddingBottom: 10,
        paddingLeft: 4,
        paddingRight: 4,
        borderRadius: 12,
        borderCurve: "continuous",
        alignItems: "center",
        gap: 7,
      }}
      hoverStyle={platform.desktop ? { backgroundColor: p().card } : undefined}
      activeStyle={lucent.isReducedMotion() ? { opacity: 0.85 } : { scale: lucent.motion().pressScale }}
    >
      <AppIcon app={app.icon} size={34} />
      <Text
        style={{
          fontSize: 11.5,
          color: p().foreground,
          numberOfLines: 1,
          textOverflow: "ellipsis",
        }}
      >
        {app.name}
      </Text>
    </BaseButton>
  );

  return (
    <GlassSurface
      testID="launcher-palette"
      surfaceRole="floating"
      radius="panel"
      padding={lucent.spacing.panelPad}
      style={[{ width: 656, maxWidth: "100%", gap: 14 }, props.style]}
    >
      <SearchBox
        testID="launcher-search-input"
        placeholder="Search apps, files and the web"
        value={query()}
        onChange={(e) => query.set(e.value)}
      />

      {calcResult() !== null ? (
        <View
          testID="launcher-calc-result"
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            padding: 12,
            borderRadius: 12,
            borderCurve: "continuous",
            backgroundColor: p().primarySoft,
            borderWidth: 1,
            borderColor: p().primary,
          }}
        >
          <View>
            <Text style={{ fontSize: 12, color: p().mutedForeground }}>{`${query().trim()} =`}</Text>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "700",
                color: p().foreground,
                fontVariant: ["tabular-nums"],
              }}
            >
              {String(calcResult())}
            </Text>
          </View>
          <PillChip
            label="Copy result"
            onPress={() => props.onNotify?.(`Copied ${calcResult()}`)}
          />
        </View>
      ) : null}

      {!query().trim() ? (
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "500", color: p().mutedForeground }}>Pinned</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {pinnedApps().map(renderAppTile)}
          </View>
        </View>
      ) : null}

      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: p().mutedForeground }}>
          {query().trim() ? `Results (${filteredApps().length})` : "All apps"}
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {filteredApps().map(renderAppTile)}
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: p().line,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
          <LucentAvatar name={props.userName ?? "Ada Nowak"} size={30} />
          <Text style={{ fontSize: 13, fontWeight: "500", color: p().foreground }}>
            {props.userName ?? "Ada Nowak"}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <LucentIconButton icon="settings" accessibilityLabel="Settings" onPress={() => props.onNotify?.("Settings")} />
          <LucentIconButton icon="lock" accessibilityLabel="Lock" onPress={() => props.onNotify?.("Locked")} />
          <LucentIconButton icon="power" accessibilityLabel="Power" onPress={() => props.onNotify?.("Power")} />
        </View>
      </View>
    </GlassSurface>
  );
}
