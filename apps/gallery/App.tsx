import { mount, Scroll, signal, Text, View } from "nsh";
import { Button, Toaster, toast } from "nsh-ui";
import { AuroraBackdrop } from "lucent-nsh/effects";
import {
  LucentIcon,
  LucentProvider,
  LucentWindow,
  useLucent,
} from "lucent-nsh/glass";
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
import { EffectsShowcase } from "./EffectsShowcase.tsx";
import { detectEmbedRoute, EmbedStage } from "./EmbedStage.tsx";
import { NshUiGlassShowcase } from "./NshUiGlassShowcase.tsx";
import { StudioDrawer } from "./StudioDrawer.tsx";
import { createGalleryStudioStore } from "./studio-state.ts";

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

type ActiveView = "home" | "quick" | "start" | "clipboard" | "effects" | "nsh-ui" | "none";

function LucentDesktopGallery() {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const studioStore = createGalleryStudioStore();

  const activeView = signal<ActiveView>("home");
  const studioOpen = signal<boolean>(false);
  const apps = signal<DockAppItem[]>([...APPS]);

  const notify = (msg: string) => {
    void toast(msg, { kind: "success" });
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
      <AuroraBackdrop intensity="balanced">
        <Toaster />
        <View
          sharedScope="lucent-home-pill"
          style={{ flex: 1, justifyContent: "space-between", padding: 12, gap: 8, overflow: "hidden" }}
        >
          {/* Top-right Demo HUD for switching panels, Studio drawer, wallpaper hue, surface tier, and theme */}
          <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8 }}>
            <Scroll horizontal style={{ maxWidth: "100%" }}>
              <GlassIsland style={{ height: 38, paddingLeft: 6, paddingRight: 6, gap: 3 }}>
                <Button
                  testID="hud-home"
                  size="xs"
                  variant={activeView() === "home" ? "default" : "ghost"}
                  onPress={() => toggleView("home")}
                >
                  Home
                </Button>
                <Button
                  testID="hud-quick"
                  size="xs"
                  variant={activeView() === "quick" ? "default" : "ghost"}
                  onPress={() => toggleView("quick")}
                >
                  Quick
                </Button>
                <Button
                  testID="hud-start"
                  size="xs"
                  variant={activeView() === "start" ? "default" : "ghost"}
                  onPress={() => toggleView("start")}
                >
                  Start
                </Button>
                <Button
                  testID="hud-clipboard"
                  size="xs"
                  variant={activeView() === "clipboard" ? "default" : "ghost"}
                  onPress={() => toggleView("clipboard")}
                >
                  Clipboard
                </Button>
                <Button
                  testID="hud-effects"
                  size="xs"
                  variant={activeView() === "effects" ? "default" : "ghost"}
                  onPress={() => toggleView("effects")}
                >
                  Effects
                </Button>
                <Button
                  testID="hud-nsh-ui"
                  size="xs"
                  variant={activeView() === "nsh-ui" ? "default" : "ghost"}
                  onPress={() => toggleView("nsh-ui")}
                >
                  nsh-ui
                </Button>

                <View style={{ width: 1, height: 16, backgroundColor: p().line }} />

                <Button
                  testID="hud-studio"
                  size="xs"
                  variant={studioOpen() ? "default" : "secondary"}
                  onPress={() => studioOpen.set(!studioOpen())}
                >
                  {studioOpen() ? "Studio ✓" : "Studio"}
                </Button>

                <View style={{ width: 1, height: 16, backgroundColor: p().line }} />

                {HUE_PRESETS.map((preset) => (
                  <Button
                    testID={`hud-hue-${preset.hue}`}
                    size="xs"
                    variant={Math.round(lucent.seedHue()) === preset.hue ? "secondary" : "ghost"}
                    onPress={() => {
                      const next = studioStore.patchChoices({ accentPreset: "hue", hue: preset.hue });
                      lucent.applyTheme(next);
                      notify(`Theme hue: ${preset.label} (${preset.hue}°)`);
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}

                <View style={{ width: 1, height: 16, backgroundColor: p().line }} />

                <Button
                  testID="hud-surface-toggle"
                  size="xs"
                  variant="secondary"
                  onPress={() => {
                    const order = ["glass", "solid", "contrast"] as const;
                    const next = order[(order.indexOf(lucent.surfaceStyle()) + 1) % order.length];
                    lucent.applyTheme(studioStore.patchChoices({ surface: next }));
                    notify(`Surface mode: ${next}`);
                  }}
                >
                  {lucent.surfaceStyle()}
                </Button>
                <Button
                  testID="hud-theme-toggle"
                  size="xs"
                  variant="secondary"
                  onPress={() => lucent.toggleMode()}
                >
                  <LucentIcon
                    name={lucent.mode() === "dark" ? "sun" : "moon"}
                    size={13}
                    color={p().foreground}
                  />
                  {lucent.mode() === "dark" ? "Dark" : "Light"}
                </Button>
              </GlassIsland>
            </Scroll>
          </View>

          {/* Center Panel Stage + Optional Live Studio Drawer */}
          <View
            style={{
              flex: 1,
              minHeight: 0,
              flexDirection: "row",
              gap: 12,
              alignItems: "stretch",
            }}
          >
            <View
              style={{
                flex: 1,
                minWidth: 0,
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
              {activeView() === "effects" ? (
                <Scroll style={{ maxHeight: "100%", maxWidth: "100%" }}>
                  <EffectsShowcase />
                </Scroll>
              ) : null}
              {activeView() === "nsh-ui" ? (
                <Scroll style={{ maxHeight: "100%", maxWidth: "100%" }}>
                  <NshUiGlassShowcase />
                </Scroll>
              ) : null}
            </View>

            {studioOpen() ? (
              <StudioDrawer
                store={studioStore}
                onClose={() => studioOpen.set(false)}
              />
            ) : null}
          </View>

          {/* Bottom Floating Multi-Island Taskbar */}
          <IslandBar>
            <GlassIsland onPress={() => notify("4 commits today · 7-day streak")}>
              <Text style={{ fontSize: 12, color: p().faintForeground }}>{"{}"}</Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>4</Text>
              <Text style={{ fontSize: 12, color: p().mutedForeground }}>today</Text>
              <ActivityHeatmap levels={[0, 1, 2, 3, 4, 4, 2]} cellSize={8} />
            </GlassIsland>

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

            <GlassIsland onPress={() => notify("Memory 27.0 / 32.0 GB (84%)")}>
              <TelemetryRing value={0.84} tone="warn" size={20} />
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>84%</Text>
              <Text style={{ fontSize: 12, color: p().mutedForeground }}>27.0 GB</Text>
            </GlassIsland>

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
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  icon="copy"
                  accessibilityLabel="Copy code 482 913"
                  onPress={() => notify("Copied code 482 913")}
                />
              </View>
            </DynamicPillTrigger>

            <DockBar
              apps={apps()}
              startActive={activeView() === "start"}
              onStartPress={() => toggleView("start")}
              onAppPress={(app) => launchApp(app.id, app.name)}
            />

            <GlassIsland
              testID="island-ai"
              circular
              active={activeView() === "clipboard"}
              accessibilityLabel="Clipboard and AI quota"
              onPress={() => toggleView("clipboard")}
            >
              <TelemetryRing value={0.76} innerValue={0.68} tone="warn" size={24} />
            </GlassIsland>

            <GlassIsland onPress={() => notify("Local Disk C: 296 GB free")}>
              <TelemetryRing value={0.71} tone="accent" size={18} />
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>296 GB</Text>
              <Text style={{ fontSize: 12, color: p().mutedForeground }}>free</Text>
            </GlassIsland>
          </IslandBar>
        </View>
      </AuroraBackdrop>
    </LucentWindow>
  );
}

function App() {
  const embedRoute = detectEmbedRoute();
  if (embedRoute) {
    return (
      <LucentProvider
        look={embedRoute.look ?? undefined}
        seedHue={embedRoute.look ? undefined : 250}
        mode={embedRoute.mode ?? "dark"}
        surfaceStyle={embedRoute.look ? undefined : "glass"}
        motionPreset={embedRoute.look ? undefined : "expressive"}
        syncHostTheme
      >
        <EmbedStage route={embedRoute} />
      </LucentProvider>
    );
  }
  return (
    <LucentProvider
      seedHue={250}
      mode="dark"
      surfaceStyle="glass"
      motionPreset="expressive"
      syncHostTheme
    >
      <LucentDesktopGallery />
    </LucentProvider>
  );
}

mount(App);
