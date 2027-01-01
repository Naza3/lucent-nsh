---
name: lucent-nsh
description: Build native frosted-glass, Liquid Glass, dynamic 360° WCAG themes, visual effects, and desktop shell UIs in Native Shell (NSH) alongside official native-shell/nsh-ui components. Use whenever building an NSH app with frosted glass, custom themes with blur/effects, SpotlightCard, BorderBeam, AuroraBackdrop, IslandBar, DockBar, or nsh-ui × Glass composition.
---

# Lucent NSH — Frosted Glass, Effects & Dynamic Theme Companion for `nsh-ui`

Lucent NSH is the **material engine, 360° WCAG dynamic theme engine, visual effects layer, and desktop shell companion** for [`native-shell/nsh-ui`](https://github.com/native-shell/nsh-ui).

- **Use `nsh-ui`** for all 55 standard controls (`Button`, `Input`, `Dialog`, `Select`, `Tabs`, `Table`, `Switch`, `Toast`, etc.).
- **Use `lucent-nsh`** for cross-platform frosted glass (`GlassSurface`, `useGlassStyle`), unified customizable themes (`LucentProvider`, `LucentThemeScope`), UI-thread visual effects (`SpotlightCard`, `BorderBeam`, `AuroraBackdrop`, `Tactile`), and desktop shell primitives (`IslandBar`, `DynamicPill`, `DockBar`, `FloatingToolbar`, `GlassSidebar`, `QuickTile`, `PillSlider`, `TelemetryRing`, `MediaCard`).

## Quick Setup Pattern

### 1. Apply a Custom Frosted-Glass Theme via `look` Short Code or Unified `theme.json`

Every theme customized in Lucent Theme Studio (`https://naza3.github.io/lucent-nsh/customize`) exports:
- A standard `nsh-ui` compatible `cssVars` block (`theme`, `light`, `dark`) that drops directly into `nsh.json` `"theme"`; AND
- A non-breaking top-level `"lucent"` block specifying `blurPx`, `saturate`, `liquidVariant` (`"regular" | "clear"`), `tintDensity`, `specularRim`, `nestedPolicy`, and global effect defaults; AND
- A compact Base62 short code (`look="l..."`).

```tsx
import { LucentProvider, AuroraBackdrop, GlassSurface, useGlassStyle } from "./packages/index.ts";
import { Button, Card, CardHeader, CardTitle, CardContent } from "nsh-ui";

export function App() {
  return (
    <LucentProvider look="l86MFOaIJU" mode="system">
      <AuroraBackdrop class="flex-1 p-6">
        <GlassSurface radius="panel" padding={24}>
          <MyGlassCard />
        </GlassSurface>
      </AuroraBackdrop>
    </LucentProvider>
  );
}

function MyGlassCard() {
  const glass = useGlassStyle({ role: "floating", radius: "card" });
  return (
    <Card style={glass().style}>
      <CardHeader>
        <CardTitle>Native Glass × nsh-ui</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Automatically Synced via setTheme()</Button>
      </CardContent>
    </Card>
  );
}
```

## Non-Negotiable Platform & Accessibility Rules

1. **Never paint a non-transparent `backgroundColor` over Apple Liquid Glass**: `GlassSurface` / `useGlassStyle` automatically sets `backgroundColor: "transparent"`, `glassEffect: "regular" | "clear"`, and `glassTintColor` on macOS 26+ / iOS 26+.
2. **Never double-blur nested surfaces**: `GlassSurface` tracks `GlassDepthContext` and automatically downgrades nested glass to a crisp translucent inner card (`tier: "nested"`). For tinted sub-cards inside glass, prefer `<ContextTintCard hue={...}>`.
3. **NSH JSX syntax**: Use `class="..."` (not `className`) and `onPress={...}` (not `onClick`).
4. **WCAG AA contrast across all 360° hues**: Always derive custom hues via `deriveLucentPalette()` / `composeLucentTheme()` / `themeFromLucentLook()` instead of hand-coding raw colors over translucent glass.
5. **Respect `reduceMotion()` and `contrast` surface style**: All effects (`SpotlightCard`, `BorderBeam`, `AuroraBackdrop`, `Tactile`) honor `LucentProvider`'s `effectsConfig()` and degrade automatically.

## Reference Files

Read [references/glass-and-tokens.md](references/glass-and-tokens.md) for the complete cross-platform material matrix, Unified Theme JSON schema, and MCP tool usage.
