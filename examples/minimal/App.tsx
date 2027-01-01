import { mount, signal, Text, View } from "nsh";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Switch,
  Toaster,
  toast,
} from "nsh-ui";
import { AuroraBackdrop } from "lucent-nsh/effects";
import { GlassSurface, LucentProvider, useGlassStyle, useLucent } from "lucent-nsh/glass";

function MinimalDemo() {
  const lucent = useLucent();
  const dialogGlass = useGlassStyle({ role: "floating", radius: "panel" });
  const rimEnabled = signal(true);

  return (
    <AuroraBackdrop style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Toaster />
      <GlassSurface surfaceRole="floating" padding={22} style={{ width: 420, gap: 14 }}>
        <Text class="text-lg font-semibold text-foreground">lucent-nsh Minimal Starter</Text>
        <Text class="text-xs text-muted-foreground">
          {() => `Hue ${Math.round(lucent.seedHue())}° · ${lucent.mode()} · blur ${lucent.glassConfig().blurPx}px`}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text class="text-sm text-foreground">1px Specular Glass Rim</Text>
          <Switch
            accessibilityLabel="Specular glass rim"
            checked={rimEnabled()}
            onChange={({ checked }) => {
              rimEnabled.set(checked);
              lucent.updateGlassConfig({ specularRim: checked });
            }}
          />
        </View>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Button
            onPress={() => {
              lucent.setWallpaperTint("#10b981");
              void toast("Switched to Emerald", { kind: "success" });
            }}
          >
            Emerald
          </Button>
          <Button variant="secondary" onPress={() => lucent.setWallpaperTint("#ec4899")}>
            Rose
          </Button>
          <Button variant="outline" onPress={() => lucent.toggleMode()}>
            Toggle Mode
          </Button>
          <Dialog trigger={<Button variant="outline">Glass Dialog</Button>}>
            <DialogContent style={dialogGlass().style}>
              <DialogHeader>
                <DialogTitle>Native Liquid Glass Dialog</DialogTitle>
                <DialogDescription>
                  nsh-ui focus & keyboard semantics + Lucent cross-platform glass.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose>Done</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </View>
      </GlassSurface>
    </AuroraBackdrop>
  );
}

mount(() => (
  <LucentProvider look="l1-86MFOaIJU" mode="system" syncHostTheme>
    <MinimalDemo />
  </LucentProvider>
));
