import type { JSX, StyleProp, ViewStyle } from "nsh";
import { signal, Text, View } from "nsh";
import { Button } from "nsh-ui";
import { GlassSurface } from "../glass/glass-surface.tsx";
import { LucentIcon } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";
import { PillSlider } from "../shell/pill-slider.tsx";
import { QuickTile } from "../shell/quick-tile.tsx";

export interface QuickSettingsPanelProps {
  onNotify?: (message: string) => void;
  style?: StyleProp<ViewStyle>;
}

const POWER_MODES = ["Balanced", "Performance", "Power saver"] as const;

/**
 * Lucent Quick Settings panel recipe:
 * 2x2 large control tiles, Brightness + Volume PillSliders, 2x4 small toggles (including live Dark & Calm Mode),
 * and battery + `nsh-ui` icon button footer inside a `<GlassSurface>`.
 */
export function QuickSettingsPanel(props: QuickSettingsPanelProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  const wifi = signal(true);
  const bt = signal(true);
  const sound = signal(true);
  const powerIdx = signal(0);

  const brightness = signal(74);
  const volume = signal(66);

  const quiet = signal(false);
  const focus = signal(false);
  const nightLight = signal(false);
  const cast = signal(false);

  return (
    <GlassSurface
      testID="quick-settings-panel"
      surfaceRole="floating"
      radius="panel"
      padding={lucent.spacing.quickPad}
      style={[{ width: 396, maxWidth: "100%", gap: 12 }, props.style]}
    >
      {/* 2x2 Large Control Tiles */}
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <QuickTile
            size="lg"
            icon="wifi"
            title="Wi-Fi"
            subtitle={wifi() ? "Lighthouse" : "Off"}
            active={wifi()}
            onChange={(v) => wifi.set(v)}
            style={{ flex: 1 }}
          />
          <QuickTile
            size="lg"
            icon="bluetooth"
            title="Bluetooth"
            subtitle={bt() ? "Headphones" : "Off"}
            active={bt()}
            onChange={(v) => bt.set(v)}
            style={{ flex: 1 }}
          />
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <QuickTile
            size="lg"
            icon="headphones"
            title="Sound"
            subtitle={sound() ? "Headphones" : "Muted"}
            active={sound()}
            onChange={(v) => sound.set(v)}
            style={{ flex: 1 }}
          />
          <QuickTile
            size="lg"
            icon="power"
            title="Power"
            subtitle={POWER_MODES[powerIdx()]}
            active={powerIdx() === 1}
            onChange={() => {
              const next = (powerIdx() + 1) % POWER_MODES.length;
              powerIdx.set(next);
              props.onNotify?.(`Power mode: ${POWER_MODES[next]}`);
            }}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      {/* Thick Capsule Sliders */}
      <View style={{ gap: 8 }}>
        <PillSlider
          testID="qs-brightness-slider"
          icon="sun"
          accessibilityLabel="Display brightness"
          min={15}
          max={100}
          value={brightness()}
          onChange={(v) => brightness.set(v)}
        />
        <PillSlider
          testID="qs-volume-slider"
          icon="volume"
          accessibilityLabel="System volume"
          min={0}
          max={100}
          value={volume()}
          onChange={(v) => volume.set(v)}
        />
      </View>

      {/* 2x4 Small Toggle Tiles */}
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <QuickTile size="sm" icon="bell" title="Quiet" active={quiet()} onChange={(v) => quiet.set(v)} style={{ flex: 1 }} />
          <QuickTile size="sm" icon="target" title="Focus" active={focus()} onChange={(v) => focus.set(v)} style={{ flex: 1 }} />
          <QuickTile
            testID="qs-dark-tile"
            size="sm"
            icon="moon"
            title="Dark"
            active={lucent.mode() === "dark"}
            onChange={() => lucent.toggleMode()}
            style={{ flex: 1 }}
          />
          <QuickTile
            size="sm"
            icon="image"
            title="Screenshot"
            active={false}
            onChange={() => props.onNotify?.("Screenshot captured to Dynamic Pill")}
            style={{ flex: 1 }}
          />
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <QuickTile
            size="sm"
            icon="pipette"
            title="Colour picker"
            active={false}
            onChange={() => props.onNotify?.(`Copied accent ${p().primary}`)}
            style={{ flex: 1 }}
          />
          <QuickTile
            size="sm"
            icon="sun"
            title="Night light"
            active={nightLight()}
            onChange={(v) => nightLight.set(v)}
            style={{ flex: 1 }}
          />
          <QuickTile
            size="sm"
            icon="cast"
            title="Cast"
            active={cast()}
            onChange={(v) => cast.set(v)}
            style={{ flex: 1 }}
          />
          <QuickTile
            testID="qs-calm-tile"
            size="sm"
            icon="accessibility"
            title="Calm motion"
            active={lucent.isReducedMotion()}
            onChange={(v) => {
              lucent.setCalmMode(v);
              props.onNotify?.(v ? "Calm motion enabled" : "Expressive springs enabled");
            }}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      {/* Footer with nsh-ui Buttons */}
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
        <Text style={{ fontSize: 12, color: p().mutedForeground, fontVariant: ["tabular-nums"] }}>
          78% · 5h 12m
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            accessibilityLabel="Lock"
            onPress={() => props.onNotify?.("Screen locked")}
          >
            <LucentIcon name="lock" size={14} color={p().mutedForeground} />
          </Button>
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
            accessibilityLabel="Power options"
            onPress={() => props.onNotify?.("Power options")}
          >
            <LucentIcon name="power" size={14} color={p().mutedForeground} />
          </Button>
        </View>
      </View>
    </GlassSurface>
  );
}
