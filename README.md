<div align="center">

# lucent-nsh

**Frosted-glass material engine, 360° dynamic WCAG wallpaper-tint themes, visual effects, and desktop shell companion for [`nsh-ui`](https://github.com/native-shell/nsh-ui) & [Native Shell (`nsh`)](https://github.com/longbridge/nsh).**

[![Interactive Preview](https://img.shields.io/badge/Live%20Preview-GitHub%20Pages-8B7CF6?style=flat-square)](https://naza3.github.io/lucent-nsh/)
[![NSH](https://img.shields.io/badge/nsh-%3E%3D0.12-6366F1?style=flat-square)](https://github.com/longbridge/nsh)
[![nsh-ui Companion](https://img.shields.io/badge/nsh--ui-Companion-4F46E5?style=flat-square)](https://github.com/native-shell/nsh-ui)
[![WCAG AA](https://img.shields.io/badge/WCAG%20AA-360%C2%B0%20Verified-22C55E?style=flat-square)](#dynamic-wallpaper-tint--nsh-ui-live-sync)
[![Zero Dependencies](https://img.shields.io/badge/Core%20Dependencies-0-0EA5E9?style=flat-square)](#installation)
[![License: MIT](https://img.shields.io/badge/license-MIT-F59E0B?style=flat-square)](./LICENSE)

[**Website & Theme Studio ↗**](https://naza3.github.io/lucent-nsh/) · [**Customize Glass Theme ↗**](https://naza3.github.io/lucent-nsh/customize) · [**Components ↗**](https://naza3.github.io/lucent-nsh/components) · **English** · [简体中文](./README.zh-CN.md)

</div>

---

**Lucent** (`0.0.1`, experimental) is the specialized **native frosted-glass material engine, customizable 360° dynamic WCAG theme studio, visual effects layer, and desktop shell companion** for [Native Shell (NSH)](https://github.com/longbridge/nsh) and [`native-shell/nsh-ui`](https://github.com/native-shell/nsh-ui).

Instead of re-implementing 55 general-purpose form controls that `nsh-ui` already excels at, `lucent-nsh` stays laser-focused on what neutral enterprise UI kits deliberately avoid:
- **Customizable Frosted-Glass Themes & `?look=l...` Short Codes** — Customize colors, typography, radii, icon sets, AND frosted-glass parameters (`blurPx`, `saturate`, Apple Liquid Glass `regular` vs `clear`, `tintDensity`, 1px specular rim, nested-blur policy, and visual effects) in [Theme Studio](https://naza3.github.io/lucent-nsh/customize), exporting one unified `theme.json` (100% compatible with `nsh-ui` `cssVars` + non-breaking `"lucent"` extension) or passing `<LucentProvider look="l..." />` directly.
- **Zero-dependency core layers** (`lucent-nsh/theme`, `lucent-nsh/glass`, `lucent-nsh/effects`, `lucent-nsh/shell`) — pure TypeScript/TSX with instant hot-reload and OTA support.
- **Live `nsh-ui` synchronization** — `LucentProvider` computes 170+ WCAG-verified `nsh-ui` tokens from any wallpaper hue (`0–360°`) or Studio look and pushes them live via NSH `setTheme()`, instantly tinting all 55 `nsh-ui` components alongside Lucent glass surfaces.
- **Cross-platform native glass + automatic nested-blur prevention** — Apple Liquid Glass (macOS/iOS 26+), macOS `NSVisualEffectView`, Windows 11 `HostBackdropBrush` (with Win32 popover ghosting protection), Android 13+ refractive glass, Web `backdropFilter`, plus automatic inner-card downgrade via `GlassDepthContext`.
- **AI Agent Skill, Zero-Dep MCP Server & Style Registry** — Install via `npx skills add Naza3/lucent-nsh`, connect `node mcp/server.mjs` (`list_components`, `get_component`, `create_lucent_theme`, `check_usage`), or fetch `/r/registry.json` & `/llms.txt`.

## Visual Preview

<p align="center">
  <img src="./docs/assets/uikit-dark.png" alt="lucent-nsh Showcase (Dark Mode)" width="100%" />
</p>

| Floating Frosted-Glass Desktop Shell (Dark · Lavender) | Adaptive Light Mode (Quick Settings · Pastel Mesh) |
| :---: | :---: |
| <img src="./docs/assets/home-dark.png" alt="lucent-nsh Home Hub Dark Mode" /> | <img src="./docs/assets/quick-light.png" alt="lucent-nsh Quick Settings Light Mode" /> |

## Installation

```bash
# Install official nsh-ui base controls (NSH 0.12+ uses main until 0.3.0 hits crates.io) + lucent-nsh
nsh add github:native-shell/nsh-ui --rev main
nsh add github:Naza3/lucent-nsh

# Or pin a tag / local development checkout
nsh add github:Naza3/lucent-nsh --tag v0.0.1
nsh add --path /path/to/lucent-nsh
```

> Using only `lucent-nsh/theme`, `lucent-nsh/glass`, `lucent-nsh/effects`, or `lucent-nsh/shell` requires **zero external dependencies** (no Rust/WASM build required if you don't install `nsh-ui`). `lucent-nsh/recipes` composes both `lucent-nsh` and `nsh-ui`.

Optionally point `nsh.json` `"theme"` at [`packages/theme/theme.json`](./packages/theme/theme.json) (or generate one for any hue via `buildNshUiThemeJson({ seedHue })`) so initial first-frame render matches `LucentProvider`:

```json
{
  "theme": "./theme.json"
}
```

## Quick Start (`lucent-nsh` × `nsh-ui`)

```tsx
import { mount, signal } from "nsh";
import {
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
  Field,
  FieldLabel,
  Select,
  Toaster,
  toast,
} from "nsh-ui";
import { AuroraBackdrop, BorderBeam, SpotlightCard } from "lucent-nsh/effects";
import { GlassSurface, LucentProvider, useGlassStyle, useLucent } from "lucent-nsh/glass";
import { FloatingToolbar, FloatingToolbarItem, GlassSidebar } from "lucent-nsh/shell";

function WorkspaceScreen() {
  const lucent = useLucent();
  const dialogGlass = useGlassStyle({ role: "floating", radius: "panel" });
  const region = signal<string | null>("tokyo");

  return (
    <AuroraBackdrop style={{ flexDirection: "row", padding: 16, gap: 16 }}>
      <Toaster />

      <GlassSidebar
        width={220}
        activeId="workspace"
        items={[
          { id: "workspace", icon: "layers", label: "Workspace" },
          { id: "effects", icon: "sparkles", label: "Effects", badge: "New" },
        ]}
      />

      <GlassSurface surfaceRole="floating" padding={20} style={{ flex: 1, gap: 16 }}>
        <BorderBeam>
          <SpotlightCard padding={18}>
            <Card class="bg-transparent border-0 shadow-none p-0">
              <CardHeader class="px-0">
                <CardTitle>Workspace Settings</CardTitle>
                <CardDescription>All nsh-ui controls follow Lucent's live 360° wallpaper hue</CardDescription>
              </CardHeader>
              <CardContent class="px-0 gap-3">
                <Field>
                  <FieldLabel>Region</FieldLabel>
                  <Select
                    accessibilityLabel="Deploy region"
                    value={region()}
                    onChange={({ value }) => region.set(value)}
                    items={[
                      { value: "tokyo", title: "Tokyo (ap-northeast-1)" },
                      { value: "frankfurt", title: "Frankfurt (eu-central-1)" },
                    ]}
                  />
                </Field>
                <Button
                  onPress={() => {
                    lucent.setWallpaperTint("#10b981");
                    void toast(`Saved ${region()} · Switched to Emerald tint`, { kind: "success" });
                  }}
                >
                  Save & Tint Emerald
                </Button>
              </CardContent>
            </Card>
          </SpotlightCard>
        </BorderBeam>

        {/* Inject cross-platform native glass directly into nsh-ui DialogContent */}
        <Dialog trigger={<Button variant="outline">Open Glass Dialog</Button>}>
          <DialogContent style={dialogGlass().style}>
            <DialogHeader>
              <DialogTitle>Liquid Glass Modal</DialogTitle>
              <DialogDescription>nsh-ui focus & keyboard semantics + Lucent cross-platform glass.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose>Close</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <FloatingToolbar>
          <FloatingToolbarItem icon="sparkles" label="Enhance" active />
          <FloatingToolbarItem icon="pipette" label="Rose" onPress={() => lucent.setWallpaperTint("#ec4899")} />
        </FloatingToolbar>
      </GlassSurface>
    </AuroraBackdrop>
  );
}

mount(() => (
  <LucentProvider seedHue={250} mode="system" surfaceStyle="glass" syncHostTheme>
    <WorkspaceScreen />
  </LucentProvider>
));
```

## Architecture & Module Catalog

### `lucent-nsh/theme` — 360° Dynamic Hue Engine & `nsh-ui` Token Bridge
| Symbol | Description |
| --- | --- |
| `deriveLucentPalette`, `deriveHueAccent`, `deriveBackdropMesh` | Pure deterministic 360° palette, contextual accent, and multi-orb mesh generators |
| `buildNshUiThemeJson`, `toNshUiColorTokens`, `toNshUiScopeTokens` | Generates 170+ verified `nsh-ui` (`0.2.1+`) + Tailwind tokens (incl. `menu-backdrop-blur`, WCAG-safe `destructive-foreground`, `ThemeScope` pairs) |
| `contrastRatio`, `compositeOver`, `solveOnAccent`, `extractHueFromCssColor` | Zero-dependency WCAG 2.1 contrast solver & alpha-compositing utilities |

### `lucent-nsh/glass` — Cross-Platform Glass Engine & Subtree Scoping *(alias: `lucent-nsh/core`)*
| Symbol | Description |
| --- | --- |
| `LucentProvider`, `useLucent` | Root reactive theme/material/motion context with automatic NSH `setTheme()` live sync, `setWallpaperTint()`, and live `seedHue="system"` OS accent tracking |
| `LucentThemeScope`, `useLucentScopeTokens` | Subtree hue/mode/surface override pairing directly with `nsh-ui`'s `<ThemeScope>` |
| `GlassSurface`, `ContextTintCard`, `useGlassStyle`, `useGlassDepth` | Cross-platform 4-tier glass surface + memoized `nsh-ui` style injector + automatic nested-blur prevention (`GlassDepthContext`) |
| `LucentWindow` | First-frame transparent / Win11 Acrylic / click-through (`box-none`) OS window wrapper |
| `BackdropWallpaper` | Multi-orb diffuse wallpaper dynamically linked to `seedHue` & `mode` |
| `LucentIcon` (`Icon`), `RenderIcon`, `AppIcon`, `svgDataUri` | Fully reactive `IconSource` renderer (`LucentIconName` \| `{ src, tint? }` \| `JSX.Element`) |

### `lucent-nsh/effects` — Signature Visual & Tactile Effects
| Component | Description |
| --- | --- |
| `Tactile` | Native UI-thread spring press scale (`0.94`), pointer radial light bloom, Android native ripple |
| `SpotlightCard` | Desktop pointer-tracking specular radial spotlight card with nested-blur safety |
| `BorderBeam` | Zero-JS-loop native UI-thread animated specular border beam (`30Hz` capped, pauses in `reduceMotion` / `contrast`) |
| `AuroraBackdrop` | Dynamic `seedHue`-linked ambient aurora canvas with low-frequency breathing sheen |

### `lucent-nsh/shell` — Floating Desktop Shell & HUD Widgets
| Component | Description |
| --- | --- |
| `IslandBar`, `GlassIsland` | Centered floating multi-island glass taskbar (`44pt` tall, `pointerEvents: "box-none"`) |
| `DynamicPill`, `DynamicPillTrigger`, `DynamicPillPanel` | Native `sharedBounds` container morph between taskbar pill and expanded glass panel |
| `DockBar` | Floating app dock with cosine-falloff magnification, spring hop, keyboard a11y, and `IconSource` + Fluent icons |
| `FloatingToolbar`, `FloatingToolbarItem`, `FloatingToolbarSeparator` | Contextual macOS/Linear-style floating glass pill toolbar |
| `GlassSidebar` | Collapsible desktop frosted-glass navigation rail & sidebar with active specular pills and badges |
| `QuickTile`, `PillSlider` | Control Center large/small tiles and `38pt` thick capsule sliders (`IconSource` + fractional step precision) |
| `TelemetryRing`, `Sparkline`, `ActivityHeatmap` | 2D Canvas concentric progress rings, real-time waveforms, and 7-day activity strips |
| `MediaCard`, `KeycapBar`, `WeekCalendar`, `AgendaRow` | Artwork-hue tinted media card, shortcut footer bar, and compact desktop week strip |

### `lucent-nsh/recipes` — Complete `nsh-ui` × `lucent-nsh` Reference Screens
- `HomeHub`, `QuickSettingsPanel`, `LauncherPalette`, `ClipboardSplit` — real-world desktop shell panels combining `nsh-ui` controls with `lucent-nsh` glass & shell widgets.

## Dynamic Wallpaper Tint & `nsh-ui` Live Sync

```tsx
const lucent = useLucent();

lucent.setSeedHue(158);             // Switch entire app (Lucent + nsh-ui + Tailwind) to Emerald
lucent.setSeedHue("system");        // Track OS accentColor() reactively
lucent.setWallpaperTint("#e879f9"); // Extract hue from any hex/rgb/rgba color
lucent.toggleMode();                // Dark <-> Light
lucent.setSurfaceStyle("contrast"); // "glass" | "solid" | "contrast"
lucent.setMotionPreset("calm");     // "expressive" | "snappy" | "calm"
```

All 360° hues (24 hue steps × 2 modes × 3 surface styles = **144 combinations**) are verified in unit tests for:
- Body ink, primary accent, primary button foreground, and **all semantic status foregrounds** (`destructive-foreground`, `success-foreground`, `warning-foreground`, `info-foreground` — dark destructive achieves `6.86:1`),
- Alpha-composited glass surface contrast (`compositeOver`),
- Zero drift between `packages/theme/theme.json` and `buildNshUiThemeJson()`,
- 100% token key compatibility with `native-shell/nsh-ui`.

## Migration Notes (Legacy Imports)

`lucent-nsh/ui` has been removed so `lucent-nsh` focuses 100% on glass materials, dynamic theming, effects, and desktop shell widgets alongside official `nsh-ui`:

| Legacy Import | Current Replacement |
| --- | --- |
| `Button`, `Input`, `Field`, `Select`, `Combobox`, `Checkbox`, `Switch`, `RadioGroup`, `Card`, `Dialog`, `AlertDialog`, `Popover`, `Sheet`, `Tabs`, `Table`, `Alert`, `Badge`, `Avatar`, `Kbd`, `ToastHost` from `lucent-nsh/ui` | Import from `nsh-ui` (`nsh add nsh-ui`); pair with `LucentProvider` (`syncHostTheme`) and `useGlassStyle()` |
| `lucent-nsh/core` | `lucent-nsh/glass` (`lucent-nsh/core` kept as transition alias) |
| `Tactile` from `lucent-nsh/core` | `Tactile` from `lucent-nsh/effects` |
| `WeekCalendar`, `AgendaRow` from `lucent-nsh/ui` | `lucent-nsh/shell` or `lucent-nsh/week-strip` |
| `evaluateSimpleArithmetic` from `lucent-nsh/theme` | `lucent-nsh/shell` or `lucent-nsh/recipes` |

## Local Examples, Native Token Studio & Verification

After `git clone https://github.com/Naza3/lucent-nsh`, you can inspect, tweak, and export every `lucent-nsh` frosted-glass parameter and `nsh-ui` token locally in three ways — all powered by the same [`packages/theme/studio.ts`](./packages/theme/studio.ts) engine with bidirectional `?look=l...` short codes:

| Entry | Command | What it gives you |
| --- | --- | --- |
| **Native Gallery & Token Studio** (`apps/gallery/`) | `nsh run apps/gallery`<br>or `nsh run apps/gallery --target web --port 8790 --auto-reload` | Full desktop/web NSH workbench with a live **Studio** drawer (`Presets & ?look=`, `Glass & FX`, `nsh-ui Tokens` + single-token overrides, `WCAG Audit & Export` via clipboard) running on real OS glass tiers & live `nsh-ui` controls |
| **Minimal Starter** (`examples/minimal/`) | `nsh run examples/minimal` | Clean ~60-line template showing `<LucentProvider look="l1-86MFOaIJU" />`, `<AuroraBackdrop>`, `<GlassSurface>`, `useGlassStyle()`, and `nsh-ui` controls |
| **Static Docs & Web Studio** (`website/`) | `bun run dev:website` | Local Astro docs + visual Theme Studio (no `nsh` CLI needed); copy `?look=l...` straight into `apps/gallery` |

```bash
# 1. Run full interactive gallery & native Studio workbench (no Bun required)
nsh run apps/gallery
nsh run apps/gallery --target web --port 8790 --auto-reload

# 2. Run clean minimal starter example
nsh run examples/minimal

# 3. NSH typecheck, headless UI tests & build
nsh check apps/gallery
nsh test apps/gallery
nsh build apps/gallery

# 4. Optional: Astro docs website & pure-TS unit tests (requires Bun)
bun run dev:website
bun test ./tests     # 360° WCAG contrast + compositeOver + nsh-ui token bridge + studio + material matrix
```

## License

MIT License — built for [Native Shell (`longbridge/nsh`)](https://github.com/longbridge/nsh) & [`native-shell/nsh-ui`](https://github.com/native-shell/nsh-ui).
