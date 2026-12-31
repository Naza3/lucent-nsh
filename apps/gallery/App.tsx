import { mount, Scroll, signal, Text, View } from "nsh";
import {
  BackdropWallpaper,
  LucentIcon,
  LucentProvider,
  LucentWindow,
  useLucent,
} from "lucent-nsh/core";
import {
  ClipboardSplit,
  HomeHub,
  LauncherPalette,
  QuickSettingsPanel,
  type LauncherApp,
} from "lucent-nsh/recipes";
import {
  ActivityHeatmap,
  DockBar,
  DynamicPillPanel,
  DynamicPillTrigger,
  GlassIsland,
  IslandBar,
  Sparkline,
  TelemetryRing,
  type DockAppItem,
} from "lucent-nsh/shell";
import {
  createToastController,
  PillChip,
  LucentIconButton,
  LucentToastHost,
} from "lucent-nsh/ui";
import { ComponentsShowcase } from "./ComponentsShowcase.tsx";

const APPS: readonly (LauncherApp & DockAppItem)[] = [
  { id: "explorer", name: "Explorer", icon: "explorer", pinned: true, running: true },
  { id: "notepad", name: "Notepad", icon: "notepad", pinned: true, running: true },
  { id: "calculator", name: "Calculator", icon: "calculator", pinned: true },
  { id: "paint", name: "Paint", icon: "paint", pinned: true },
  { id: "terminal", name: "Terminal", icon: "terminal", pinned: true, running: true, active: true },
  { id: "edge", name: "Microsoft Edge", icon: "edge", running: true },
  { id: "notes", name: "Notes", icon: "notes" },
  { id: "settings", name: "Settings", icon: "settings" },
];

const HUE_PRESETS = [
  { label: "Lavender", hue: 250 },
  { label: "Amber", hue: 36 },
  { label: "Emerald", hue: 158 },
  { label: "Rose", hue: 335 },
] as const;

type ActiveView = "home" | "quick" | "start" | "clipboard" | "uikit" | "none";

function LucentDesktopGallery() {
  const lucent = useLucent();
  const p = () => lucent.palette();

  const activeView = signal<ActiveView>("home");
  const toast = createToastController(3);
  const apps = signal<DockAppItem[]>([...APPS]);

  const notify = (msg: string) => {
    toast.success(msg);
  };

  const toggleView = (target: Exclude<ActiveView, "none">) => {
    activeView.set(activeView() === target ? "none" : target);
  };

  const launchApp = (id: string, name: string) => {
    apps.set(
      apps().map((a) => ({
        ...a,
        running: a.id === id ? true : a.running,
        active: a.id === id,
      })),
    );
    notify(`Launched ${name}`);
  };

  return (
    <LucentWindow kind="normal" title="lucent-nsh Gallery">
      <BackdropWallpaper>
        <View
          sharedScope="lucent-home-pill"
          style={{ flex: 1, justifyContent: "space-between", padding: 12, gap: 8, overflow: "hidden" }}
        >
          {/* Top-right Demo HUD for switching panels, wallpaper hue, surface tier, and theme */}
          <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8 }}>
            <Scroll horizontal style={{ maxWidth: "100%" }}>
              <GlassIsland style={{ height: 36, paddingLeft: 6, paddingRight: 6, gap: 3 }}>
                <PillChip
                  testID="hud-home"
                  label="Home"
                  variant={activeView() === "home" ? "primary" : "ghost"}
                  onPress={() => toggleView("home")}
                />
                <PillChip
                  testID="hud-quick"
                  label="Quick"
                  variant={activeView() === "quick" ? "primary" : "ghost"}
                  onPress={() => toggleView("quick")}
                />
                <PillChip
                  testID="hud-start"
                  label="Start"
                  variant={activeView() === "start" ? "primary" : "ghost"}
                  onPress={() => toggleView("start")}
                />
                <PillChip
                  testID="hud-clipboard"
                  label="Clipboard"
                  variant={activeView() === "clipboard" ? "primary" : "ghost"}
                  onPress={() => toggleView("clipboard")}
                />
                <PillChip
                  testID="hud-uikit"
                  label="UI Kit"
                  variant={activeView() === "uikit" ? "primary" : "ghost"}
                  onPress={() => toggleView("uikit")}
                />
                <View style={{ width: 1, height: 16, backgroundColor: p().line }} />
                {HUE_PRESETS.map((preset) => (
                  <PillChip
                    testID={`hud-hue-${preset.hue}`}
                    label={preset.label}
                    variant={Math.round(lucent.seedHue()) === preset.hue ? "soft" : "ghost"}
                    onPress={() => {
                      lucent.setSeedHue(preset.hue);
                      notify(`Theme hue: ${preset.label} (${preset.hue}°)`);
                    }}
                  />
                ))}
                <View style={{ width: 1, height: 16, backgroundColor: p().line }} />
                <PillChip
                  testID="hud-surface-toggle"
                  label={lucent.surfaceStyle()}
                  variant="soft"
                  onPress={() => {
                    const order = ["glass", "solid", "contrast"] as const;
                    const next = order[(order.indexOf(lucent.surfaceStyle()) + 1) % order.length];
                    lucent.setSurfaceStyle(next);
                    notify(`Surface mode: ${next}`);
                  }}
                />
                <PillChip
                  testID="hud-theme-toggle"
                  label={lucent.mode() === "dark" ? "Dark" : "Light"}
                  icon={lucent.mode() === "dark" ? "sun" : "moon"}
                  variant="soft"
                  onPress={() => lucent.toggleMode()}
                />
              </GlassIsland>
            </Scroll>
          </View>

          {/* Center Panel Stage (constrained flex-1 so panels never overlap the bottom taskbar) */}
          <View
            style={{
              flex: 1,
              minHeight: 0,
              alignItems: "center",
              justifyContent: "flex-end",
              paddingBottom: 4,
            }}
          >
            <DynamicPillPanel
              expanded={activeView() === "home"}
              morphKey="lucent-home-pill"
              panelWidth={436}
            >
              <HomeHub onNotify={notify} />
            </DynamicPillPanel>
            {activeView() === "quick" ? (
              <Scroll style={{ maxHeight: "100%" }}>
                <QuickSettingsPanel onNotify={notify} />
              </Scroll>
            ) : null}
            {activeView() === "start" ? (
              <Scroll style={{ maxHeight: "100%" }}>
                <LauncherPalette
                  apps={APPS}
                  onLaunchApp={(app) => launchApp(app.id, app.name)}
                  onNotify={notify}
                />
              </Scroll>
            ) : null}
            {activeView() === "clipboard" ? (
              <Scroll style={{ maxHeight: "100%" }}>
                <ClipboardSplit onNotify={notify} />
              </Scroll>
            ) : null}
            {activeView() === "uikit" ? (
              <Scroll style={{ maxHeight: "100%", maxWidth: "100%" }}>
                <ComponentsShowcase toast={toast} />
              </Scroll>
            ) : null}
          </View>

          {/* Bottom Floating Multi-Island Taskbar (8 independent glass islands, always anchored cleanly at bottom) */}
          <IslandBar>
            {/* Island 1: Activity Heatmap */}
            <GlassIsland onPress={() => notify("4 commits today · 7-day streak")}>
              <Text style={{ fontSize: 12, color: p().faintForeground }}>{"{}"}</Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>4</Text>
              <Text style={{ fontSize: 12, color: p().mutedForeground }}>today</Text>
              <ActivityHeatmap levels={[0, 1, 2, 3, 4, 4, 2]} cellSize={8} />
            </GlassIsland>

            {/* Island 2: CPU Sparkline */}
            <GlassIsland onPress={() => notify("CPU 41% · 12 cores")}>
              <LucentIcon name="cpu" size={14} color={p().mutedForeground} />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "600",
                  color: p().foreground,
                  fontVariant: ["tabular-nums"],
                }}
              >
                41%
              </Text>
              <Sparkline values={[36, 44, 34, 52, 41, 56, 43, 41]} width={32} height={15} />
            </GlassIsland>

            {/* Island 3: Memory Ring */}
            <GlassIsland onPress={() => notify("Memory 27.0 / 32.0 GB (84%)")}>
              <TelemetryRing value={0.84} tone="warn" size={20} />
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>84%</Text>
              <Text style={{ fontSize: 12, color: p().mutedForeground }}>27.0 GB</Text>
            </GlassIsland>

            {/* Island 4: Status & Clock -> Quick Settings */}
            <GlassIsland
              testID="island-status"
              active={activeView() === "quick"}
              onPress={() => toggleView("quick")}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>17°</Text>
              <LucentIcon name="wifi" size={13} color={p().foreground} />
              <LucentIcon name="volume" size={13} color={p().foreground} />
              <Text style={{ fontSize: 12, color: p().mutedForeground }}>78%</Text>
              <Text style={{ fontSize: 12, color: p().mutedForeground }}>Thu 14</Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>16:29</Text>
            </GlassIsland>

            {/* Island 5: Dynamic Pill Trigger -> sharedBounds morph to HomeHub */}
            <DynamicPillTrigger
              expanded={activeView() === "home"}
              morphKey="lucent-home-pill"
              onExpandedChange={(open) => activeView.set(open ? "home" : "none")}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <LucentIcon name="key" size={13} color={p().mutedForeground} />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "600",
                    color: p().foreground,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  482 913
                </Text>
                <LucentIconButton
                  icon="copy"
                  size={20}
                  iconSize={12}
                  accessibilityLabel="Copy code 482 913"
                  onPress={() => notify("Copied code 482 913")}
                />
              </View>
            </DynamicPillTrigger>

            {/* Island 6: App Dock with macOS Magnification */}
            <DockBar
              apps={apps()}
              startActive={activeView() === "start"}
              onStartPress={() => toggleView("start")}
              onAppPress={(app) => launchApp(app.id, app.name)}
            />

            {/* Island 7: AI Dual Quota Ring -> Clipboard */}
            <GlassIsland
              testID="island-ai"
              circular
              active={activeView() === "clipboard"}
              accessibilityLabel="Clipboard and AI quota"
              onPress={() => toggleView("clipboard")}
            >
              <TelemetryRing value={0.76} innerValue={0.68} tone="warn" size={24} />
            </GlassIsland>

            {/* Island 8: Disk Free Space */}
            <GlassIsland onPress={() => notify("Local Disk C: 296 GB free")}>
              <TelemetryRing value={0.71} tone="accent" size={18} />
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>296 GB</Text>
              <Text style={{ fontSize: 12, color: p().mutedForeground }}>free</Text>
            </GlassIsland>
          </IslandBar>

          {/* Floating ToastStack overlay (never shifts layout) */}
          <View style={{ position: "absolute", top: 12, left: 12, pointerEvents: "box-none" }}>
            <LucentToastHost controller={toast} placement="topLeft" />
          </View>
        </View>
      </BackdropWallpaper>
    </LucentWindow>
  );
}

function App() {
  return (
    <LucentProvider seedHue={250} mode="dark" surfaceStyle="glass" motionPreset="expressive">
      <LucentDesktopGallery />
    </LucentProvider>
  );
}

mount(App);
