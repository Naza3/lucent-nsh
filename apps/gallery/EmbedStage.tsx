import type { JSX } from "nsh";
import { effect, Scroll, signal, Text, UrlScheme, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Select,
  Switch,
  ThemeScope,
  Toaster,
  toast,
} from "nsh-ui";
import { AuroraBackdrop, BorderBeam, SpotlightCard, Tactile } from "lucent-nsh/effects";
import {
  BackdropWallpaper,
  ContextTintCard,
  GlassSurface,
  LucentIcon,
  LucentThemeScope,
  LucentWindow,
  useGlassStyle,
  useLucent,
  useLucentScopeTokens,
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
  AgendaRow,
  DockBar,
  DynamicPill,
  FloatingToolbar,
  FloatingToolbarItem,
  FloatingToolbarSeparator,
  GlassIsland,
  GlassSidebar,
  IslandBar,
  KeycapBar,
  MediaCard,
  PillSlider,
  QuickTile,
  Sparkline,
  TelemetryRing,
  WeekCalendar,
  type DockAppItem,
  type MediaTrack,
} from "lucent-nsh/shell";
import {
  composeLucentTheme,
  decodeLucentLook,
  DEFAULT_STUDIO_CHOICES,
  type LucentBackdropIntensity,
  type LucentColorMode,
  type LucentStudioChoices,
  type LucentStudioFineTune,
} from "lucent-nsh/theme";
import { NshUiGlassShowcase } from "./NshUiGlassShowcase.tsx";

export type EmbedWallpaperId = "aurora" | "obsidian" | "sunrise" | "ocean" | "high-detail" | "solid";

export interface EmbedRouteParams {
  readonly embed: string;
  readonly look: string | null;
  readonly mode: LucentColorMode | null;
  readonly wall: EmbedWallpaperId;
  readonly page: string;
}

const VALID_WALLPAPERS = new Set<EmbedWallpaperId>([
  "aurora",
  "obsidian",
  "sunrise",
  "ocean",
  "high-detail",
  "solid",
]);

function normalizeWallpaper(raw?: string | null): EmbedWallpaperId {
  return raw && VALID_WALLPAPERS.has(raw as EmbedWallpaperId)
    ? (raw as EmbedWallpaperId)
    : "aurora";
}

interface WebFrameWindow {
  location?: { href?: string; search?: string; origin?: string };
  parent?: WebFrameWindow;
  top?: WebFrameWindow;
  postMessage?: (msg: unknown, targetOrigin: string) => void;
  addEventListener?: (type: string, fn: (ev: { data?: unknown }) => void) => void;
  BroadcastChannel?: new (name: string) => {
    postMessage(msg: unknown): void;
    addEventListener(type: string, fn: (ev: { data?: unknown }) => void): void;
  };
}

function extractSearch(hrefOrSearch?: string): string {
  if (!hrefOrSearch) return "";
  const idx = hrefOrSearch.indexOf("?");
  if (idx < 0) return "";
  const hash = hrefOrSearch.indexOf("#", idx);
  return hash >= 0 ? hrefOrSearch.slice(idx, hash) : hrefOrSearch.slice(idx);
}

function getQueryString(): string {
  const url = UrlScheme.url();
  const fromScheme = extractSearch(url ?? undefined);
  if (fromScheme.includes("embed=")) return fromScheme;

  const g = globalThis as unknown as WebFrameWindow;
  // NSH's web runtime runs app.js inside a sandboxed realm iframe beneath nsh-embed/index.html.
  // Check both current realm and immediate parent frame so ?embed=... is always resolved.
  const candidates: (WebFrameWindow | undefined)[] = [g, g.parent];
  for (const win of candidates) {
    if (!win) continue;
    try {
      const s = win.location?.search || extractSearch(win.location?.href);
      if (s && s.includes("embed=")) return s;
    } catch {
      // Ignore cross-origin frame access errors.
    }
  }
  return fromScheme;
}

function parseQuery(qs: string): Record<string, string> {
  const out: Record<string, string> = {};
  const cleaned = qs.startsWith("?") ? qs.slice(1) : qs;
  if (!cleaned) return out;
  for (const part of cleaned.split("&")) {
    if (!part) continue;
    const eq = part.indexOf("=");
    if (eq < 0) out[decodeURIComponent(part)] = "";
    else out[decodeURIComponent(part.slice(0, eq))] = decodeURIComponent(part.slice(eq + 1));
  }
  return out;
}

/** Detect if this NSH WebAssembly bundle was opened as an embedded website demo (`?embed=<slug>`). */
export function detectEmbedRoute(): EmbedRouteParams | null {
  const q = parseQuery(getQueryString());
  if (!q.embed) return null;
  const mode: LucentColorMode | null =
    q.mode === "light" || q.mode === "dark" ? q.mode : null;
  return {
    embed: q.embed,
    look: q.look || null,
    mode,
    wall: normalizeWallpaper(q.wall),
    page: q.page || "",
  };
}

const EMBED_APPS: readonly (LauncherApp & DockAppItem)[] = [
  { id: "explorer", name: "Files", icon: "explorer", pinned: true, running: true },
  { id: "notepad", name: "Notes", icon: "notepad", pinned: true, running: true },
  { id: "terminal", name: "Terminal", icon: "terminal", pinned: true, running: true, active: true },
  { id: "paint", name: "Studio", icon: "paint", pinned: true },
  { id: "calculator", name: "Calc", icon: "calculator" },
  { id: "settings", name: "Settings", icon: "settings" },
];

const EMBED_TRACKS: readonly MediaTrack[] = [
  {
    title: "Northern Lights",
    artist: "The Quiet Hours",
    durationSec: 224,
    artworkHue: 36,
    artworkGradient: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
  },
  {
    title: "Refractive Drift",
    artist: "Lucent Ambient",
    durationSec: 198,
    artworkHue: 250,
    artworkGradient: "linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)",
  },
  {
    title: "Emerald Rain",
    artist: "Glass Echoes",
    durationSec: 246,
    artworkHue: 158,
    artworkGradient: "linear-gradient(135deg, #10b981 0%, #0d9488 100%)",
  },
];

function ScopedSubtreeDemo() {
  const tokens = useLucentScopeTokens({ lockMode: true });
  const lucent = useLucent();
  return (
    <ThemeScope tokens={tokens()}>
      <GlassSurface radius="card" padding={16} style={{ gap: 10, width: 220 }}>
        <Badge>Scoped · {Math.round(lucent.seedHue())}°</Badge>
        <Text class="text-sm font-semibold text-foreground">LucentThemeScope</Text>
        <Text class="text-xs text-muted-foreground">
          Independent hue & blur isolated from root LucentProvider.
        </Text>
        <Button size="sm" onPress={() => void toast("Scoped nsh-ui Button pressed", { kind: "success" })}>
          Amber Action
        </Button>
      </GlassSurface>
    </ThemeScope>
  );
}

function HeroEmbedDemo() {
  const lucent = useLucent();
  const region = signal<string | null>("tokyo");
  const rimOn = signal(true);
  const activeTool = signal("enhance");
  const wifiOn = signal(true);

  return (
    <View style={{ width: "100%", maxWidth: 680, gap: 12 }}>
      <BorderBeam radius="panel" borderWidth={1.5} durationMs={4400}>
        <SpotlightCard radius="panel" padding={20} style={{ gap: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <View style={{ gap: 2 }}>
              <Text class="text-base font-semibold text-foreground">Lucent NSH · Live WASM Runtime</Text>
              <Text class="text-xs text-muted-foreground">
                {() =>
                  `Hue ${Math.round(lucent.seedHue())}° · ${lucent.mode()} · blur ${lucent.glassConfig().blurPx}px · ${lucent.surfaceStyle()}`
                }
              </Text>
            </View>
            <Badge>nsh-ui × Glass</Badge>
          </View>

          <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <View style={{ flex: 1, minWidth: 180 }}>
              <Select
                accessibilityLabel="Deploy region"
                value={region()}
                onChange={({ value }) => region.set(value)}
                items={[
                  { value: "tokyo", title: "Tokyo · Liquid Glass" },
                  { value: "frankfurt", title: "Frankfurt · Fluent" },
                  { value: "sf", title: "San Francisco · Frost" },
                ]}
              />
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text class="text-xs text-muted-foreground">1px Rim</Text>
              <Switch
                accessibilityLabel="Toggle specular rim"
                checked={rimOn()}
                onChange={({ checked }) => {
                  rimOn.set(checked);
                  lucent.updateGlassConfig({ specularRim: checked });
                }}
              />
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
            <QuickTile
              size="lg"
              icon="wifi"
              title="Adaptive Tint"
              subtitle={wifiOn() ? "360° WCAG AA" : "Paused"}
              active={wifiOn()}
              showChevron
              onChange={(v) => wifiOn.set(v)}
              style={{ flex: 1, minWidth: 180 }}
            />
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <Button
                onPress={() => {
                  lucent.setWallpaperTint("#10b981");
                  void toast("Switched to Emerald (158°)", { kind: "success" });
                }}
              >
                Emerald
              </Button>
              <Button
                variant="secondary"
                onPress={() => {
                  lucent.setWallpaperTint("#ec4899");
                  void toast("Switched to Rose (335°)", { kind: "info" });
                }}
              >
                Rose
              </Button>
            </View>
          </View>
        </SpotlightCard>
      </BorderBeam>

      <View style={{ alignItems: "center" }}>
        <FloatingToolbar>
          <FloatingToolbarItem
            icon="sparkles"
            label="Enhance"
            active={activeTool() === "enhance"}
            onPress={() => activeTool.set("enhance")}
          />
          <FloatingToolbarItem
            icon="layers"
            label="Glass"
            active={activeTool() === "glass"}
            onPress={() => activeTool.set("glass")}
          />
          <FloatingToolbarSeparator />
          <FloatingToolbarItem
            icon="command"
            label="Toggle Mode"
            onPress={() => lucent.toggleMode()}
          />
        </FloatingToolbar>
      </View>
    </View>
  );
}

function ComponentDemoBySlug(props: { slug: string }): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const cardGlass = useGlassStyle({ role: "floating", radius: "card" });
  const dialogGlass = useGlassStyle({ role: "floating", radius: "panel" });

  // Interactive demo signals
  const toggleA = signal(true);
  const toggleB = signal(false);
  const toggleC = signal(true);
  const toggleD = signal(false);
  const sliderVal = signal(74);
  const volVal = signal(58);
  const pillOpen = signal(false);
  const sidebarId = signal("glass");
  const sidebarCollapsed = signal(false);
  const toolbarId = signal("enhance");
  const toolbarVert = signal(false);
  const activeIsland = signal("workspace");
  const pressCount = signal(0);
  const beamDisabled = signal(false);
  const bgIntensity = signal<LucentBackdropIntensity>("balanced");
  const auroraAnim = signal(true);
  const winKind = signal<"popup" | "overlay" | "panel" | "normal">("popup");
  const trackIdx = signal(0);
  const playing = signal(true);
  const elapsed = signal(132);
  const selectedDay = signal(15);
  const agendaDismissed = signal<string[]>([]);
  const sparkData = signal<number[]>([28, 42, 39, 64, 58, 76, 68, 82]);
  const dockApps = signal<DockAppItem[]>([...EMBED_APPS]);
  const inputVal = signal("Lucent Glass Theme");

  switch (props.slug) {
    case "hero":
      return <HeroEmbedDemo />;

    case "studio":
      return (
        <View style={{ width: "100%", maxWidth: 820, gap: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "flex-start", alignItems: "center", flexWrap: "wrap", gap: 8, paddingRight: 148 }}>
            <GlassIsland style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: p().primary }} />
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>
                {() =>
                  `Lucent NSH 0.12 · Hue ${Math.round(lucent.seedHue())}° · ${lucent.surfaceStyle()} · ${lucent.glassConfig().blurPx}px`
                }
              </Text>
            </GlassIsland>
          </View>
          <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
            <SpotlightCard radius="panel" padding={18} style={{ flex: 1, minWidth: 240, gap: 6 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text class="text-sm font-semibold text-foreground">SpotlightCard (Live WASM)</Text>
                <Badge>{() => `${lucent.glassConfig().blurPx}px blur`}</Badge>
              </View>
              <Text class="text-xs text-muted-foreground">
                Move cursor here — real pointer-tracked specular glare over native NSH glass.
              </Text>
            </SpotlightCard>
            <BorderBeam radius="panel" borderWidth={1.5} style={{ flex: 1, minWidth: 240 }}>
              <View style={{ padding: 18, gap: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text class="text-sm font-semibold text-foreground">BorderBeam (Live WASM)</Text>
                  <Badge variant="secondary">{() => lucent.glassConfig().liquidVariant}</Badge>
                </View>
                <Text class="text-xs text-muted-foreground">
                  Synced live with blur, saturate, rim, hue & effects sliders.
                </Text>
              </View>
            </BorderBeam>
          </View>
          <NshUiGlassShowcase />
        </View>
      );

    case "lucent-provider":
      return (
        <GlassSurface surfaceRole="floating" radius="panel" padding={20} style={{ width: "100%", maxWidth: 460, gap: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text class="text-base font-semibold text-foreground">LucentProvider Live Sync</Text>
            <Badge>{() => `${Math.round(lucent.seedHue())}° · ${lucent.surfaceStyle()}`}</Badge>
          </View>
          <Text class="text-xs text-muted-foreground">
            Click any tint or mode below — LucentProvider pushes 170+ WCAG tokens live via setTheme().
          </Text>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            <Button size="sm" onPress={() => lucent.setSeedHue(250)}>Lavender</Button>
            <Button size="sm" variant="secondary" onPress={() => lucent.setSeedHue(158)}>Emerald</Button>
            <Button size="sm" variant="secondary" onPress={() => lucent.setSeedHue(36)}>Amber</Button>
            <Button size="sm" variant="outline" onPress={() => lucent.toggleMode()}>
              {() => (lucent.mode() === "dark" ? "Light Mode" : "Dark Mode")}
            </Button>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Input
              accessibilityLabel="Synced input"
              value={inputVal()}
              onChange={({ value }) => inputVal.set(value)}
              style={{ flex: 1 }}
            />
            <Switch
              accessibilityLabel="Live glass toggle"
              checked={toggleA()}
              onChange={({ checked }) => {
                toggleA.set(checked);
                lucent.setSurfaceStyle(checked ? "glass" : "solid");
              }}
            />
          </View>
        </GlassSurface>
      );

    case "glass-surface":
      return (
        <GlassSurface surfaceRole="floating" radius="panel" padding={20} interactive style={{ width: "100%", maxWidth: 460, gap: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text class="text-base font-semibold text-foreground">Outer GlassSurface (Depth 0)</Text>
            <Badge>{() => `blur ${lucent.glassConfig().blurPx}px`}</Badge>
          </View>
          <Text class="text-xs text-muted-foreground">
            Outer container applies active platform backdrop blur & 1px specular top rim.
          </Text>
          <GlassSurface radius="card" padding={14} style={{ gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text class="text-sm font-medium text-foreground">Nested GlassSurface (Depth 1)</Text>
              <Badge variant="secondary">Auto-Downgraded</Badge>
            </View>
            <Text class="text-xs text-muted-foreground">
              GlassDepthContext automatically prevents double-blur GPU overhead while keeping crisp separation.
            </Text>
          </GlassSurface>
        </GlassSurface>
      );

    case "use-glass-style":
      return (
        <View style={{ width: "100%", maxWidth: 440, gap: 12 }}>
          <Card style={cardGlass().style}>
            <CardHeader>
              <CardTitle>nsh-ui Card + useGlassStyle()</CardTitle>
              <CardDescription>
                {() => `Active tier: ${cardGlass().tier} · Zero wrapper bloat`}
              </CardDescription>
            </CardHeader>
            <CardContent style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              <Button onPress={() => void toast("Native glass Card action", { kind: "success" })}>
                Primary Action
              </Button>
              <Dialog trigger={<Button variant="outline">Open Glass Dialog</Button>}>
                <DialogContent style={dialogGlass().style}>
                  <DialogHeader>
                    <DialogTitle>Liquid Glass Dialog</DialogTitle>
                    <DialogDescription>
                      nsh-ui focus trap + keyboard semantics powered by Lucent cross-platform glass.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose>Close</DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </View>
      );

    case "lucent-theme-scope":
      return (
        <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <GlassSurface radius="card" padding={16} style={{ gap: 10, width: 220 }}>
            <Badge variant="secondary">{() => `Root · ${Math.round(lucent.seedHue())}°`}</Badge>
            <Text class="text-sm font-semibold text-foreground">Parent Context</Text>
            <Text class="text-xs text-muted-foreground">
              Follows the global LucentProvider theme and active Studio hue.
            </Text>
            <Button size="sm" variant="secondary">Root Action</Button>
          </GlassSurface>

          <LucentThemeScope seedHue={34} glass={{ blurPx: 44, liquidVariant: "clear" }}>
            <ScopedSubtreeDemo />
          </LucentThemeScope>
        </View>
      );

    case "context-tint-card":
      return (
        <GlassSurface radius="panel" padding={16} style={{ width: "100%", maxWidth: 480, gap: 10 }}>
          <Text class="text-sm font-semibold text-foreground">Contextual Hue-Washed Sub-Cards</Text>
          <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
            <ContextTintCard hue={36} padding={14} style={{ flex: 1, minWidth: 130, gap: 4 }}>
              <Text class="text-xs font-semibold text-foreground">Amber 36°</Text>
              <Text class="text-xs text-muted-foreground">Album artwork wash</Text>
            </ContextTintCard>
            <ContextTintCard hue={158} padding={14} style={{ flex: 1, minWidth: 130, gap: 4 }}>
              <Text class="text-xs font-semibold text-foreground">Emerald 158°</Text>
              <Text class="text-xs text-muted-foreground">Healthy telemetry</Text>
            </ContextTintCard>
            <ContextTintCard hue={335} padding={14} style={{ flex: 1, minWidth: 130, gap: 4 }}>
              <Text class="text-xs font-semibold text-foreground">Rose 335°</Text>
              <Text class="text-xs text-muted-foreground">Focus highlight</Text>
            </ContextTintCard>
          </View>
        </GlassSurface>
      );

    case "lucent-window":
      return (
        <LucentWindow id="embed-window-demo" kind={winKind()} inlineFallback>
          <GlassSurface surfaceRole="behind-window" radius="panel" padding={20} style={{ width: "100%", maxWidth: 440, gap: 12 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text class="text-base font-semibold text-foreground">LucentWindow</Text>
              <Badge>{() => `kind="${winKind()}"`}</Badge>
            </View>
            <Text class="text-xs text-muted-foreground">
              Preconfigured transparent desktop window with Win11 Acrylic & click-through overlay support, seamlessly falling back inline on Web.
            </Text>
            <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
              {(["popup", "overlay", "panel", "normal"] as const).map((k) => (
                <Button
                  size="xs"
                  variant={winKind() === k ? "default" : "outline"}
                  onPress={() => winKind.set(k)}
                >
                  {k}
                </Button>
              ))}
            </View>
          </GlassSurface>
        </LucentWindow>
      );

    case "backdrop-wallpaper":
      return (
        <BackdropWallpaper
          intensity={bgIntensity()}
          style={{ width: "100%", maxWidth: 500, borderRadius: 20, padding: 20, overflow: "hidden" }}
        >
          <GlassSurface radius="card" padding={16} style={{ gap: 10 }}>
            <Text class="text-sm font-semibold text-foreground">BackdropWallpaper · Diffuse Orb Mesh</Text>
            <Text class="text-xs text-muted-foreground">
              Switches seamlessly with seedHue & dark/light mode.
            </Text>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {(["subtle", "balanced", "vivid"] as const).map((lvl) => (
                <Button
                  size="xs"
                  variant={bgIntensity() === lvl ? "default" : "secondary"}
                  onPress={() => bgIntensity.set(lvl)}
                >
                  {lvl}
                </Button>
              ))}
            </View>
          </GlassSurface>
        </BackdropWallpaper>
      );

    case "spotlight-card":
      return (
        <SpotlightCard radius="panel" padding={22} spotlightRadius={260} style={{ width: "100%", maxWidth: 440, gap: 10 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text class="text-base font-semibold text-foreground">SpotlightCard</Text>
            <Badge>Pointer Tracked</Badge>
          </View>
          <Text class="text-xs text-muted-foreground">
            Move your cursor across this frosted card to see real hue-matched radial specular reflection over native glass.
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button size="sm" onPress={() => void toast("SpotlightCard action!", { kind: "success" })}>
              Interact
            </Button>
          </View>
        </SpotlightCard>
      );

    case "border-beam":
      return (
        <View style={{ width: "100%", maxWidth: 440, gap: 10 }}>
          <BorderBeam radius="panel" borderWidth={1.75} durationMs={4000} disabled={beamDisabled()}>
            <View style={{ padding: 20, gap: 8 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text class="text-base font-semibold text-foreground">BorderBeam · 30Hz UI Thread</Text>
                <Badge>{() => (beamDisabled() ? "Static" : "Orbiting")}</Badge>
              </View>
              <Text class="text-xs text-muted-foreground">
                Pure UI-thread rotating specular rim synchronized to your theme hue with zero JS frame timers.
              </Text>
              <Button size="xs" variant="outline" onPress={() => beamDisabled.set(!beamDisabled())}>
                {() => (beamDisabled() ? "Resume Beam" : "Freeze to Static Rim")}
              </Button>
            </View>
          </BorderBeam>
        </View>
      );

    case "aurora-backdrop":
      return (
        <AuroraBackdrop
          intensity={bgIntensity()}
          animated={auroraAnim()}
          style={{ width: "100%", maxWidth: 500, borderRadius: 20, padding: 20, overflow: "hidden" }}
        >
          <GlassSurface radius="card" padding={16} style={{ gap: 10 }}>
            <Text class="text-sm font-semibold text-foreground">AuroraBackdrop · 15Hz Breathing Sheen</Text>
            <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
              {(["subtle", "balanced", "vivid"] as const).map((lvl) => (
                <Button
                  size="xs"
                  variant={bgIntensity() === lvl ? "default" : "secondary"}
                  onPress={() => bgIntensity.set(lvl)}
                >
                  {lvl}
                </Button>
              ))}
              <Button size="xs" variant="outline" onPress={() => auroraAnim.set(!auroraAnim())}>
                {() => (auroraAnim() ? "Pause 15Hz Pulse" : "Resume Pulse")}
              </Button>
            </View>
          </GlassSurface>
        </AuroraBackdrop>
      );

    case "tactile":
      return (
        <GlassSurface radius="panel" padding={20} style={{ width: "100%", maxWidth: 440, gap: 14, alignItems: "center" }}>
          <Text class="text-sm font-semibold text-foreground">
            {() => `Tactile Press Feedback · ${pressCount()} ${pressCount() === 1 ? "press" : "presses"}`}
          </Text>
          <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <Tactile pressScale={0.94} hoverLift={-2} onPress={() => pressCount.set(pressCount() + 1)}>
              <GlassSurface radius="pill" padding={12} style={{ paddingLeft: 18, paddingRight: 18 }}>
                <Text class="text-sm font-medium text-foreground">Scale 0.94 + Lift -2</Text>
              </GlassSurface>
            </Tactile>
            <Tactile pressScale={0.9} hoverLift={-3} onPress={() => pressCount.set(pressCount() + 1)}>
              <GlassSurface radius="card" padding={12} style={{ paddingLeft: 16, paddingRight: 16 }}>
                <Text class="text-sm font-medium text-foreground">Deep Spring 0.90</Text>
              </GlassSurface>
            </Tactile>
          </View>
        </GlassSurface>
      );

    case "island-bar":
      return (
        <View style={{ alignItems: "center", gap: 12, width: "100%" }}>
          <IslandBar gap={8}>
            <GlassIsland active={activeIsland() === "workspace"} onPress={() => activeIsland.set("workspace")}>
              <LucentIcon name="layers" size={14} color={p().primaryBright} />
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>Workspace 1</Text>
            </GlassIsland>
            <GlassIsland active={activeIsland() === "clock"} onPress={() => activeIsland.set("clock")}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>14:28</Text>
              <Text style={{ fontSize: 11, color: p().mutedForeground }}>Thu</Text>
            </GlassIsland>
            <GlassIsland circular active={activeIsland() === "ai"} onPress={() => activeIsland.set("ai")}>
              <TelemetryRing value={0.68} innerValue={0.34} size={20} tone="accent" />
            </GlassIsland>
          </IslandBar>
          <Text class="text-xs text-muted-foreground">
            {() => `Active GlassIsland: ${activeIsland()} (click any pill)`}
          </Text>
        </View>
      );

    case "dynamic-pill":
      return (
        <View style={{ alignItems: "center", gap: 10 }}>
          <DynamicPill
            expanded={pillOpen()}
            onExpandedChange={(next) => pillOpen.set(next)}
            panelWidth={360}
            collapsed={
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <LucentIcon name="sparkles" size={14} color={p().primaryBright} />
                <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground }}>
                  Building WASM · 84%
                </Text>
                <Text style={{ fontSize: 11, color: p().mutedForeground }}>
                  {() => (pillOpen() ? "Click to collapse" : "Click to expand")}
                </Text>
              </View>
            }
            panel={
              <View style={{ padding: 16, gap: 10 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: p().foreground }}>Release Build Active</Text>
                  <Button size="xs" variant="ghost" onPress={() => pillOpen.set(false)}>Collapse</Button>
                </View>
                <Text style={{ fontSize: 12, color: p().mutedForeground }}>
                  32 targets compiled cleanly via NSH WebAssembly runtime.
                </Text>
              </View>
            }
          />
        </View>
      );

    case "dock-bar":
      return (
        <View style={{ alignItems: "center", gap: 10 }}>
          <DockBar
            apps={dockApps()}
            onStartPress={() => void toast("Opened Launcher", { kind: "info" })}
            onAppPress={(app) => {
              dockApps.set(
                dockApps().map((a) => ({
                  ...a,
                  running: a.id === app.id ? true : a.running,
                  active: a.id === app.id,
                })),
              );
              void toast(`Focused ${app.name}`, { kind: "success" });
            }}
          />
          <Text class="text-xs text-muted-foreground">
            Hover across icons for cosine-falloff magnification; click to switch active app.
          </Text>
        </View>
      );

    case "floating-toolbar":
      return (
        <View style={{ alignItems: "center", gap: 12 }}>
          <FloatingToolbar orientation={toolbarVert() ? "vertical" : "horizontal"}>
            <FloatingToolbarItem
              icon="sparkles"
              label="Enhance"
              active={toolbarId() === "enhance"}
              onPress={() => toolbarId.set("enhance")}
            />
            <FloatingToolbarItem
              icon="layers"
              label="Glass"
              active={toolbarId() === "glass"}
              onPress={() => toolbarId.set("glass")}
            />
            <FloatingToolbarItem
              icon="sliders"
              label="Tokens"
              active={toolbarId() === "tokens"}
              onPress={() => toolbarId.set("tokens")}
            />
            <FloatingToolbarSeparator />
            <FloatingToolbarItem
              icon="command"
              label="Export"
              shortcut="⌘E"
              onPress={() => void toast("Triggered Export (⌘E)", { kind: "success" })}
            />
          </FloatingToolbar>
          <Button size="xs" variant="outline" onPress={() => toolbarVert.set(!toolbarVert())}>
            {() => (toolbarVert() ? "Switch to Horizontal" : "Switch to Vertical")}
          </Button>
        </View>
      );

    case "glass-sidebar":
      return (
        <View style={{ flexDirection: "row", gap: 12, width: "100%", maxWidth: 540, minHeight: 280, alignItems: "stretch" }}>
          <GlassSidebar
            activeId={sidebarId()}
            collapsed={sidebarCollapsed()}
            onSelect={(id) => sidebarId.set(id)}
            header={
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 4 }}>
                {!sidebarCollapsed() ? <Text class="text-xs font-semibold text-foreground">Lucent</Text> : null}
                <Button size="xs" variant="ghost" onPress={() => sidebarCollapsed.set(!sidebarCollapsed())}>
                  {() => (sidebarCollapsed() ? "→" : "←")}
                </Button>
              </View>
            }
            sections={[
              {
                title: "Engine",
                items: [
                  { id: "glass", icon: "layers", label: "Glass Surface", badge: "6" },
                  { id: "effects", icon: "sparkles", label: "Visual Effects", badge: "4" },
                  { id: "shell", icon: "sidebar", label: "Desktop Shell" },
                ],
              },
            ]}
          />
          <GlassSurface radius="card" padding={16} style={{ flex: 1, gap: 6, justifyContent: "center" }}>
            <Text class="text-sm font-semibold text-foreground">{() => `Selected: ${sidebarId()}`}</Text>
            <Text class="text-xs text-muted-foreground">
              Click navigation items or collapse the sidebar into a 62pt icon rail.
            </Text>
          </GlassSurface>
        </View>
      );

    case "quick-tile":
      return (
        <GlassSurface radius="panel" padding={16} style={{ width: "100%", maxWidth: 380, gap: 10 }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <QuickTile
              size="lg"
              icon="wifi"
              title="Wi-Fi"
              subtitle={toggleA() ? "Studio 6E" : "Off"}
              active={toggleA()}
              showChevron
              onChange={(v) => toggleA.set(v)}
              style={{ flex: 1 }}
            />
            <QuickTile
              size="lg"
              icon="bluetooth"
              title="Bluetooth"
              subtitle={toggleB() ? "AirPods" : "Standby"}
              active={toggleB()}
              onChange={(v) => toggleB.set(v)}
              style={{ flex: 1 }}
            />
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <QuickTile size="sm" icon="bell" title="Quiet" active={toggleC()} onChange={(v) => toggleC.set(v)} style={{ flex: 1 }} />
            <QuickTile size="sm" icon="target" title="Focus" active={toggleD()} onChange={(v) => toggleD.set(v)} style={{ flex: 1 }} />
          </View>
        </GlassSurface>
      );

    case "pill-slider":
      return (
        <GlassSurface radius="panel" padding={18} style={{ width: "100%", maxWidth: 380, gap: 12 }}>
          <PillSlider
            icon="sun"
            accessibilityLabel="Display brightness"
            value={sliderVal()}
            min={0}
            max={100}
            onChange={(v) => sliderVal.set(v)}
          />
          <PillSlider
            icon="volume"
            accessibilityLabel="System volume"
            value={volVal()}
            min={0}
            max={100}
            onChange={(v) => volVal.set(v)}
          />
        </GlassSurface>
      );

    case "telemetry":
      return (
        <GlassSurface radius="panel" padding={20} style={{ width: "100%", maxWidth: 460, gap: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-around", gap: 12, flexWrap: "wrap" }}>
            <View style={{ alignItems: "center", gap: 4 }}>
              <TelemetryRing value={0.74} innerValue={0.48} size={52} tone="accent" />
              <Text class="text-xs text-muted-foreground">Dual Quota Ring</Text>
            </View>
            <View style={{ alignItems: "center", gap: 4 }}>
              <Sparkline values={sparkData()} width={128} height={42} />
              <Text class="text-xs text-muted-foreground">CPU Sparkline</Text>
            </View>
            <View style={{ alignItems: "center", gap: 4 }}>
              <ActivityHeatmap levels={[1, 3, 2, 4, 3, 1, 4]} cellSize={12} />
              <Text class="text-xs text-muted-foreground">7-Day Activity</Text>
            </View>
          </View>
          <Button
            size="xs"
            variant="outline"
            onPress={() =>
              sparkData.set([...sparkData().slice(1), Math.round(25 + Math.random() * 65)])
            }
          >
            Push Live Telemetry Sample
          </Button>
        </GlassSurface>
      );

    case "media-card":
      return (
        <GlassSurface radius="panel" padding={14} style={{ width: "100%", maxWidth: 380 }}>
          <MediaCard
            track={EMBED_TRACKS[trackIdx()]}
            elapsedSec={elapsed()}
            playing={playing()}
            onTogglePlay={() => playing.set(!playing())}
            onSeek={(s) => elapsed.set(s)}
            onPrev={() => {
              trackIdx.set((trackIdx() + EMBED_TRACKS.length - 1) % EMBED_TRACKS.length);
              elapsed.set(24);
            }}
            onNext={() => {
              trackIdx.set((trackIdx() + 1) % EMBED_TRACKS.length);
              elapsed.set(24);
            }}
          />
        </GlassSurface>
      );

    case "keycap-bar":
      return (
        <GlassSurface radius="panel" padding={16} style={{ width: "100%", maxWidth: 480, gap: 10 }}>
          <Text class="text-sm font-medium text-foreground">Launcher / Clipboard Footer Hints</Text>
          <KeycapBar
            hints={[
              { keys: "Enter", label: "Paste" },
              { keys: "Ctrl + P", label: "Pin" },
              { keys: "Tab", label: "Filter" },
              { keys: "Esc", label: "Close" },
            ]}
            trailing="14 clips"
          />
        </GlassSurface>
      );

    case "week-calendar":
      return (
        <GlassSurface radius="panel" padding={16} style={{ width: "100%", maxWidth: 420, gap: 10 }}>
          <WeekCalendar
            monthLabel="May 2026"
            selectedDay={selectedDay()}
            onSelectDay={(d) => selectedDay.set(d)}
            onPrevWeek={() => void toast("Previous week", { kind: "info" })}
            onNextWeek={() => void toast("Next week", { kind: "info" })}
            days={[
              { day: 12, label: "12" },
              { day: 13, label: "13", eventDots: 1 },
              { day: 14, label: "14", eventDots: 2 },
              { day: 15, label: "15", eventDots: 3 },
              { day: 16, label: "16" },
              { day: 17, label: "17", eventDots: 1 },
              { day: 18, label: "18" },
            ]}
          />
          {!agendaDismissed().includes("a1") ? (
            <AgendaRow
              time="14:00"
              title="Liquid Glass Review"
              location="Studio B"
              onDismiss={() => agendaDismissed.set([...agendaDismissed(), "a1"])}
            />
          ) : null}
          {!agendaDismissed().includes("a2") ? (
            <AgendaRow
              time="16:30"
              title="nsh-ui Token Sync"
              location="Main Stage"
              onDismiss={() => agendaDismissed.set([...agendaDismissed(), "a2"])}
            />
          ) : null}
        </GlassSurface>
      );

    case "quick-settings-panel":
      return <QuickSettingsPanel onNotify={(m) => void toast(m, { kind: "info" })} />;

    case "launcher-palette":
      return (
        <LauncherPalette
          apps={EMBED_APPS}
          userName="Ada Lovelace"
          onLaunchApp={(app) => void toast(`Launched ${app.name}`, { kind: "success" })}
          onNotify={(m) => void toast(m, { kind: "info" })}
        />
      );

    case "home-hub":
      return <HomeHub greeting="Good afternoon, Ada" onNotify={(m) => void toast(m, { kind: "info" })} />;

    case "clipboard-split":
      return (
        <ClipboardSplit
          onPaste={(item) => void toast(`Pasted "${item.title}"`, { kind: "success" })}
          onNotify={(m) => void toast(m, { kind: "info" })}
        />
      );

    default:
      return <HeroEmbedDemo />;
  }
}

/**
 * Full-bleed live NSH WASM component embed host used inside website iframes
 * (`?embed=<slug>&look=<code?>&mode=<dark|light>&wall=<aurora|obsidian|sunrise|ocean|high-detail|solid>&page=<id>`).
 */
export function EmbedStage(props: { route: EmbedRouteParams }): JSX.Element {
  const lucent = useLucent();
  const wallSig = signal<EmbedWallpaperId>(props.route.wall);

  const g = globalThis as unknown as WebFrameWindow;
  const hostWin: WebFrameWindow | undefined = g.parent ?? g;
  const BroadcastCtor = g.BroadcastChannel ?? hostWin?.BroadcastChannel;
  const sharedChannel = (() => {
    try {
      return BroadcastCtor ? new BroadcastCtor("lucent-nsh-embed") : null;
    } catch {
      return null;
    }
  })();

  let notifiedReady = false;

  const notifyReady = (height?: number) => {
    const payload = {
      type: "lucent-embed-ready",
      page: props.route.page,
      embed: props.route.embed,
      height,
    };
    const safeOrigin = (() => {
      try {
        const o1 = g.location?.origin;
        if (o1 && o1 !== "null") return o1;
        const o2 = g.parent?.location?.origin;
        if (o2 && o2 !== "null") return o2;
      } catch {
        // Cross-origin frame access denied.
      }
      return "*";
    })();
    const targets: (WebFrameWindow | undefined)[] = [g.parent, g.parent?.parent, g.top];
    for (const target of targets) {
      if (!target || target === g) continue;
      try {
        target.postMessage?.(payload, safeOrigin);
      } catch {
        // Ignore cross-origin restrictions.
      }
    }
    try {
      sharedChannel?.postMessage(payload);
    } catch {
      // Ignore when BroadcastChannel is unavailable.
    }
  };

  let activeChoices: LucentStudioChoices =
    (props.route.look ? decodeLucentLook(props.route.look) : null) ?? { ...DEFAULT_STUDIO_CHOICES };
  let activeFineTune: LucentStudioFineTune = {};

  // Listen for live Theme Studio / fine-tune / dark-mode / wallpaper updates from parent website
  const handleHostMessage = (raw: unknown) => {
    const msg = raw as {
      type?: string;
      page?: string;
      look?: string;
      fineTune?: LucentStudioFineTune;
      mode?: LucentColorMode;
      wall?: string;
    };
    if (!msg || msg.type !== "lucent-embed-sync") return;
    if (msg.page && props.route.page && msg.page !== props.route.page) return;
    let themeChanged = false;
    if (msg.look) {
      const decoded = decodeLucentLook(msg.look);
      if (decoded) {
        activeChoices = decoded;
        themeChanged = true;
      }
    }
    if (msg.fineTune && typeof msg.fineTune === "object") {
      activeFineTune = msg.fineTune;
      themeChanged = true;
    }
    if (themeChanged) {
      lucent.applyTheme(composeLucentTheme(activeChoices, activeFineTune));
    }
    if (msg.mode === "dark" || msg.mode === "light") lucent.setMode(msg.mode);
    if (msg.wall && VALID_WALLPAPERS.has(msg.wall as EmbedWallpaperId)) {
      wallSig.set(msg.wall as EmbedWallpaperId);
    }
  };

  try {
    g.addEventListener?.("message", (ev) => handleHostMessage(ev.data));
    if (g.parent && g.parent !== g) {
      g.parent.addEventListener?.("message", (ev) => handleHostMessage(ev.data));
    }
    sharedChannel?.addEventListener("message", (ev) => handleHostMessage(ev.data));
  } catch {
    // Ignore outside browser host.
  }

  effect(() => {
    if (!notifiedReady) {
      notifiedReady = true;
      setTimeout(() => notifyReady(), 40);
      setTimeout(() => notifyReady(), 250);
    }
  });

  const stageBg = () => {
    const mode = lucent.mode();
    const w = wallSig();
    if (w === "obsidian") {
      return mode === "dark"
        ? "linear-gradient(145deg, #090b14 0%, #141827 52%, #1d2238 100%)"
        : "linear-gradient(145deg, #e2e8f0 0%, #cbd5e1 55%, #dbeafe 100%)";
    }
    if (w === "sunrise") {
      return mode === "dark"
        ? "linear-gradient(135deg, #2a183b 0%, #5b234d 45%, #8f3c2d 100%)"
        : "linear-gradient(135deg, #fde68a 0%, #fbcfe8 48%, #c7d2fe 100%)";
    }
    if (w === "ocean") {
      return mode === "dark"
        ? "linear-gradient(135deg, #071b2e 0%, #0d3b66 48%, #0f766e 100%)"
        : "linear-gradient(135deg, #bae6fd 0%, #99f6e4 52%, #bfdbfe 100%)";
    }
    if (w === "high-detail") {
      return mode === "dark"
        ? "linear-gradient(135deg, #0f172a 0%, #1d4ed8 35%, #9333ea 70%, #059669 100%)"
        : "linear-gradient(135deg, #bfdbfe 0%, #e9d5ff 40%, #a7f3d0 75%, #fde68a 100%)";
    }
    return undefined;
  };

  return (
    <View style={{ flex: 1, width: "100%", height: "100%" }}>
      <Toaster />
      {wallSig() === "aurora" ? (
        <AuroraBackdrop intensity="balanced" style={{ flex: 1 }}>
          <Scroll style={{ flex: 1 }}>
            <View style={{ minHeight: "100%", justifyContent: "center", alignItems: "center", padding: 20 }}>
              <ComponentDemoBySlug slug={props.route.embed} />
            </View>
          </Scroll>
        </AuroraBackdrop>
      ) : (
        <View
          style={{
            flex: 1,
            backgroundColor: lucent.palette().background,
            backgroundImage: stageBg(),
          }}
        >
          <Scroll style={{ flex: 1 }}>
            <View style={{ minHeight: "100%", justifyContent: "center", alignItems: "center", padding: 20 }}>
              <ComponentDemoBySlug slug={props.route.embed} />
            </View>
          </Scroll>
        </View>
      )}
    </View>
  );
}
