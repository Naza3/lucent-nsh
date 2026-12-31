import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Avatar, Button, Input, InputGroup, InputGroupAddon } from "nsh-ui";
import { GlassSurface } from "../glass/glass-surface.tsx";
import { AppIcon, LucentIcon, type FluentAppIconName } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";
import { evaluateSimpleArithmetic } from "../shell/arithmetic.ts";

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
 * Lucent Start Menu / Launcher recipe combining `<GlassSurface>` with `nsh-ui`
 * (`InputGroup`, `Input`, `Button`, `Avatar`) and safe inline arithmetic evaluation.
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
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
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
      <InputGroup size="lg">
        <InputGroupAddon align="inlineStart">
          <LucentIcon name="search" size={15} color={p().faintForeground} />
        </InputGroupAddon>
        <Input
          testID="launcher-search-input"
          accessibilityLabel="Search apps, files and arithmetic"
          placeholder="Search apps, files and the web"
          value={query()}
          onChange={({ value }) => query.set(value)}
        />
      </InputGroup>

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
          <Button
            variant="secondary"
            size="sm"
            onPress={() => props.onNotify?.(`Copied ${calcResult()}`)}
          >
            Copy result
          </Button>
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
          <Avatar name={props.userName ?? "Ada Nowak"} size="sm" />
          <Text style={{ fontSize: 13, fontWeight: "500", color: p().foreground }}>
            {props.userName ?? "Ada Nowak"}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon="settings"
            accessibilityLabel="Settings"
            onPress={() => props.onNotify?.("Settings")}
          />
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            accessibilityLabel="Lock"
            onPress={() => props.onNotify?.("Locked")}
          >
            <LucentIcon name="lock" size={14} color={p().mutedForeground} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            accessibilityLabel="Power"
            onPress={() => props.onNotify?.("Power")}
          >
            <LucentIcon name="power" size={14} color={p().mutedForeground} />
          </Button>
        </View>
      </View>
    </GlassSurface>
  );
}
