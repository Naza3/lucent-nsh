import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";
import { Badge, Button, toast } from "nsh-ui";
import {
  BorderBeam,
  SpotlightCard,
  Tactile,
} from "lucent-nsh/effects";
import {
  GlassSurface,
  LucentIcon,
  useGlassDepth,
  useLucent,
} from "lucent-nsh/glass";
import {
  FloatingToolbar,
  FloatingToolbarItem,
  FloatingToolbarSeparator,
  GlassSidebar,
} from "lucent-nsh/shell";

function DepthBadge() {
  const depth = useGlassDepth();
  return (
    <Badge variant={depth >= 1 ? "secondary" : "default"}>
      {`Glass depth: ${depth}${depth >= 1 ? " (auto nested-safe)" : " (native blur)"}`}
    </Badge>
  );
}

/**
 * Interactive showcase for `lucent-nsh/effects` (`SpotlightCard`, `BorderBeam`, `Tactile`)
 * and new `lucent-nsh/shell` components (`FloatingToolbar`, `GlassSidebar`, auto nested-blur prevention).
 */
export function EffectsShowcase(): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  const activeNav = signal("glass");
  const collapsed = signal(false);
  const activeTool = signal("select");
  const beamEnabled = signal(true);

  return (
    <GlassSurface
      testID="effects-showcase"
      surfaceRole="floating"
      radius="panel"
      padding={20}
      style={{ width: 880, maxWidth: "100%", gap: 16 }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 17, fontWeight: "700", color: p().foreground }}>
            lucent-nsh · Effects & Desktop Shell
          </Text>
          <Text style={{ fontSize: 12, color: p().mutedForeground }}>
            Zero-JS-loop UI-thread BorderBeam, cursor SpotlightCard, FloatingToolbar, and GlassSidebar
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <DepthBadge />
          <Button
            variant="outline"
            size="xs"
            onPress={() => beamEnabled.set(!beamEnabled())}
          >
            {beamEnabled() ? "Pause Beam" : "Resume Beam"}
          </Button>
        </View>
      </View>

      {/* Main layout: GlassSidebar + Effects Stage */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, alignItems: "stretch" }}>
        <GlassSidebar
          testID="demo-glass-sidebar"
          collapsed={collapsed()}
          activeId={activeNav()}
          onSelect={(id) => {
            activeNav.set(id);
            void toast(`Sidebar: ${id}`, { kind: "info" });
          }}
          header={
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: collapsed() ? "center" : "space-between",
                paddingLeft: collapsed() ? 0 : 6,
                paddingRight: collapsed() ? 0 : 2,
              }}
            >
              {!collapsed() ? (
                <Text style={{ fontSize: 13, fontWeight: "700", color: p().foreground }}>
                  Lucent OS
                </Text>
              ) : null}
              <Button
                testID="sidebar-collapse-btn"
                variant="ghost"
                size="xs"
                iconOnly
                accessibilityLabel={collapsed() ? "Expand sidebar" : "Collapse sidebar"}
                onPress={() => collapsed.set(!collapsed())}
              >
                <LucentIcon name="sidebar" size={14} color={p().mutedForeground} />
              </Button>
            </View>
          }
          sections={[
            {
              title: "WORKSPACE",
              items: [
                { id: "glass", label: "Glass Surfaces", icon: "layers", badge: 4 },
                { id: "effects", label: "Visual Effects", icon: "sparkles", badge: "New" },
                { id: "commands", label: "Command Shell", icon: "command" },
              ],
            },
            {
              title: "SYSTEM",
              items: [
                { id: "tint", label: "Wallpaper Tint", icon: "pipette" },
                { id: "power", label: "Low-Power Motion", icon: "bolt" },
              ],
            },
          ]}
          style={{ minHeight: 290 }}
        />

        <View style={{ flex: 1, minWidth: 280, gap: 12 }}>
          {/* BorderBeam wrapping SpotlightCard */}
          <BorderBeam disabled={!beamEnabled()} radius="card">
            <SpotlightCard padding={16} style={{ gap: 8 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={{ fontSize: 14, fontWeight: "600", color: p().foreground }}>
                  BorderBeam + SpotlightCard
                </Text>
                <DepthBadge />
              </View>
              <Text style={{ fontSize: 12.5, color: p().mutedForeground }}>
                Move your pointer across this card on desktop for specular radial glare. Notice how this inner
                GlassSurface automatically detects enclosing glass depth and prevents expensive double blur.
              </Text>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
                <Tactile
                  onPress={() => void toast("Tactile spring press + bloom", { kind: "success" })}
                  style={{
                    paddingLeft: 12,
                    paddingRight: 12,
                    paddingTop: 7,
                    paddingBottom: 7,
                    borderRadius: 9999,
                    backgroundColor: p().primary,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: "600", color: p().primaryForeground }}>
                    Press Tactile Bloom
                  </Text>
                </Tactile>
              </View>
            </SpotlightCard>
          </BorderBeam>

          {/* Floating Contextual Toolbar */}
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11.5, fontWeight: "600", color: p().mutedForeground }}>
              FloatingToolbar (Contextual Pill Bar)
            </Text>
            <View style={{ alignItems: "flex-start" }}>
              <FloatingToolbar testID="demo-floating-toolbar">
                <FloatingToolbarItem
                  icon="sparkles"
                  label="Enhance"
                  active={activeTool() === "select"}
                  onPress={() => activeTool.set("select")}
                />
                <FloatingToolbarItem
                  icon="pipette"
                  label="Tint"
                  active={activeTool() === "tint"}
                  onPress={() => {
                    activeTool.set("tint");
                    lucent.setWallpaperTint("#ec4899");
                    void toast("Sampled rose tint (#ec4899)", { kind: "info" });
                  }}
                />
                <FloatingToolbarSeparator />
                <FloatingToolbarItem
                  icon="layers"
                  accessibilityLabel="Layers"
                  active={activeTool() === "layers"}
                  onPress={() => activeTool.set("layers")}
                />
                <FloatingToolbarItem
                  icon="command"
                  shortcut="⌘K"
                  accessibilityLabel="Open command palette"
                  onPress={() => void toast("Command action triggered")}
                />
              </FloatingToolbar>
            </View>
          </View>
        </View>
      </View>
    </GlassSurface>
  );
}
