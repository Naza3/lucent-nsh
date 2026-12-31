<div align="center">

# lucent-nsh

**Frosted-glass, wallpaper-tinted, WCAG-verified UI component library for [Native Shell (`nsh`)](https://github.com/longbridge/nsh).**

[![Live Playground](https://img.shields.io/badge/live%20demo-GitHub%20Pages-8B7CF6?style=flat-square)](https://naza3.github.io/lucent-nsh/)
[![NSH](https://img.shields.io/badge/nsh-%3E%3D0.12-6366F1?style=flat-square)](https://github.com/longbridge/nsh)
[![Components](https://img.shields.io/badge/components-40%2B-4F46E5?style=flat-square)](#component-catalog)
[![WCAG AA](https://img.shields.io/badge/WCAG%20AA-360%C2%B0%20verified-22C55E?style=flat-square)](#dynamic-wallpaper-hue-theming)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-0EA5E9?style=flat-square)](#install)
[![License: MIT](https://img.shields.io/badge/license-MIT-F59E0B?style=flat-square)](./LICENSE)

[**Live Interactive Playground ↗**](https://naza3.github.io/lucent-nsh/) · **English** · [简体中文](./README.zh-CN.md)

</div>

---

**Lucent** brings a restrained, luminous floating-glass design system — inspired by [Smooth](https://github.com/fursonek/smooth), Apple Liquid Glass, and Windows Fluent Acrylic — to cross-platform [Native Shell (NSH)](https://github.com/longbridge/nsh) apps on **macOS, Windows, iOS, Android, Linux, and Web**.

It ships as a zero-dependency standard `nshm` TSX library with **40+ accessible `nsh/base` business controls**, **desktop shell widgets** (floating island bar, Dynamic Pill morphing, dock magnification, 2D canvas telemetry), a **360° dynamic hue token engine**, and a **4-tier cross-platform glass material resolver**.

## Preview

<p align="center">
  <img src="./docs/assets/uikit-dark.png" alt="lucent-nsh Standard UI Kit Showcase (Dark)" width="100%" />
</p>

| Floating-Glass Desktop Shell (Dark · Lavender) | Adaptive Light Mode (Quick Settings · Macaron) |
| :---: | :---: |
| <img src="./docs/assets/home-dark.png" alt="lucent-nsh Home Hub Dark" /> | <img src="./docs/assets/quick-light.png" alt="lucent-nsh Quick Settings Light" /> |

## Highlights

- **Standard `nshm` TSX Package**: Install directly in any NSH `0.12+` app via `nsh add github:Naza3/lucent-nsh` with **28 granular subpath exports** and automatic tree-shaking (`~49 KB` bundled JS for a typical form screen).
- **40+ Accessible Business & Shell Components**: Every interactive control wraps native `nsh/base` primitives for full keyboard navigation, focus rings, screen-reader semantics, and adaptive desktop-popover / mobile-sheet presentation.
- **360° Dynamic Hue Engine + `theme.json`**: A single `seedHue` (`0–360°`) or `wallpaperTint` derives the entire dark, light, solid, and high-contrast palette with automated WCAG contrast clamping (`≥ 5.0:1` dark accent, `≥ 4.5:1` light accent, automatic `primaryForeground` ink polarity). Ships `lucent-nsh/theme.json` for zero-drift Tailwind class sync.
- **4-Tier Cross-Platform Glass Engine**: `<GlassSurface>` resolves the best native material automatically on every OS and version without double-blur stacking or Windows popup ghosting.
- **Extensible Icon System (`IconSource`)**: Pass built-in monochrome icon names (`"search"`, `"wifi"`, …), external SVG/asset URIs (`{ src, tint? }` e.g. Lucide), or arbitrary `JSX.Element` nodes to any button, input, menu item, or tile.
- **Calm / Reduced-Motion First**: Automatically honors OS `reduceMotion()` and offers `expressive`, `snappy`, and `calm` spring presets plus battery-capped 24–30 Hz continuous animations.

## Install

```bash
# Install directly from GitHub in any NSH 0.12+ project (resolves newest version tag)
nsh add github:Naza3/lucent-nsh

# Or pin a specific tag / link a local checkout during development
nsh add github:Naza3/lucent-nsh --tag v0.1.0
nsh add --path /path/to/lucent-nsh
```

Optionally copy [`packages/theme/theme.json`](./packages/theme/theme.json) (or generate one for any custom hue with `buildNshThemeJson(seedHue)` from `lucent-nsh/theme`) and point your app's `nsh.json` at it so Tailwind utilities (`bg-primary`, `text-foreground`, `border-border`) stay aligned with `LucentProvider`:

```json
{
  "theme": "./theme.json"
}
```

## Quick Start

Both clean unprefixed names (`Button`, `Card`, `Select`, `Dialog`, `ToastHost`) and collision-safe prefixed names (`LucentButton`, `LucentCard`, `LucentSelect`, …) are exported from `lucent-nsh/ui`.

```tsx
import { mount, signal } from "nsh";
import { GlassSurface, LucentProvider, svgDataUri } from "lucent-nsh/core";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  createToastController,
  Field,
  Select,
  ToastHost,
} from "lucent-nsh/ui";

function App() {
  const toast = createToastController();
  const region = signal<string | null>("tokyo");

  return (
    <LucentProvider seedHue={250} mode="system" surfaceStyle="glass">
      <GlassSurface surfaceRole="floating" padding={20} style={{ gap: 14 }}>
        <ToastHost controller={toast} placement="topRight" />
        <Card>
          <CardHeader>
            <CardTitle>Workspace Settings</CardTitle>
            <CardDescription>Frosted glass UI powered by Lucent</CardDescription>
          </CardHeader>
          <CardContent>
            <Field label="Deployment Region">
              <Select
                value={region()}
                onChange={(e) => region.set(e.value)}
                items={[
                  { value: "tokyo", title: "Tokyo (ap-northeast-1)" },
                  { value: "frankfurt", title: "Frankfurt (eu-central-1)" },
                  { value: "oregon", title: "Oregon (us-west-2)" },
                ]}
              />
            </Field>
            <Button
              variant="primary"
              icon={{ src: svgDataUri(`<path d="M5 12h14M12 5l7 7-7 7"/>`) }}
              label="Save changes"
              onPress={() => toast.success(`Saved region: ${region()}`)}
            />
          </CardContent>
        </Card>
      </GlassSurface>
    </LucentProvider>
  );
}

mount(App);
```

## Component Catalog

### `lucent-nsh/core` — Primitives, Material & Icons
| Symbol | Description |
| --- | --- |
| `LucentProvider`, `useLucent` | Root reactive theme, hue, surface tier, and motion context |
| `GlassSurface`, `ContextTintCard` | 4-tier native frosted-glass surface with 1px specular rim & elevation shadow |
| `LucentWindow` | First-frame glass-ready desktop window wrapper (`normal`, `floating`, `overlay`) |
| `Tactile` | Spring press-scale (`0.94`), pointer radial glow ripple, and desktop hover lift |
| `BackdropWallpaper` | Multi-orb diffuse gradient canvas synced to `seedHue` and dark/light mode |
| `LucentIcon` (`Icon`), `RenderIcon`, `AppIcon`, `svgDataUri` | Built-in monochrome icons, Fluent app tiles, and extensible `IconSource` renderer |

### `lucent-nsh/ui` — General-Purpose Business UI Kit
| Category | Components (`lucent-nsh/ui` — also exported with `Lucent*` prefix) |
| --- | --- |
| **Actions** | `Button`, `IconButton`, `PillChip` |
| **Inputs & Forms** | `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `Input`, `Textarea`, `SearchBox`, `QuickAddInput`, `Select`, `Combobox`, `RadioGroup`, `Radio`, `Checkbox`, `Switch` |
| **Layout & Feedback** | `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), `Alert`, `Separator`, `Progress`, `Skeleton`, `Spinner`, `Toast`, `ToastHost`, `createToastController`, `Badge`, `Avatar`, `Kbd` |
| **Disclosure & Data** | `Accordion`, `Collapsible`, `Table`, `SegmentedControl`, `ListItem`, `WeekCalendar`, `AgendaRow` |
| **Overlays & Modals** | `Dialog`, `ConfirmDialog`, `showNativeAlert`, `Popover`, `Menu`, `MenuItem`, `ContextMenu`, `HoverCard`, `Sheet`, `Tooltip` |

### `lucent-nsh/shell` — Floating Desktop Shell Widgets
| Component | Description |
| --- | --- |
| `IslandBar`, `GlassIsland` | Centered row of independent 44pt floating glass taskbar capsules |
| `DynamicPill`, `DynamicPillTrigger`, `DynamicPillPanel` | Native `sharedBounds` capsule-to-panel Dynamic Island morphing |
| `DockBar` | App dock with running indicators and pointer-proximity magnification |
| `QuickTile`, `PillSlider` | Quick Settings toggle tiles (`2×2` & compact) and 38pt embedded-icon capsule sliders |
| `TelemetryRing`, `Sparkline`, `ActivityHeatmap` | 2D Canvas hardware telemetry rings, live line waveforms, and 7-day heat strips |
| `MediaCard`, `KeycapBar` | Album-tinted audio player card and bottom keyboard-shortcut legend |

### `lucent-nsh/recipes` — Composed Reference Panels
- `HomeHub` — Greeting, tabular clock, MediaCard, Focus timer, Stash / To-do / Notifications tabs, WeekCalendar, Agenda, and QuickAdd.
- `QuickSettingsPanel` — `2×2` primary tiles, brightness & volume `PillSlider`s, `2×4` toggle grid, and battery/power footer.
- `LauncherPalette` — Searchable app launcher with safe inline arithmetic evaluator (`(14 * 24) + 64`).
- `ClipboardSplit` — Master-detail clipboard history panel (`Win+V`) with filter tabs, preview pane, and `KeycapBar`.

## Cross-Platform Glass Matrix

`<GlassSurface>` automatically resolves the optimal native material via [`resolveMaterialTier`](./packages/core/material-resolver.ts):

| Platform | Tier | Rendering Strategy |
| --- | --- | --- |
| **macOS 26+ / iOS 26+** | `liquid` | Native Apple Liquid Glass (`backgroundColor: "transparent"` + `glassTintColor`, no `macos.backdrop`) |
| **macOS 14–15** | `host-blur` / `backdrop-blur` | `NSVisualEffectView` (`behindWindow`) for islands, `backdropFilter` in-app |
| **Windows 11 (22000+)** | `host-blur` / `backdrop-blur` | Per-view `HostBackdropBrush` for islands; near-opaque (`0.95`) for popovers to prevent blur ghosting |
| **Android 13+ (API 33+)** | `liquid` | Refractive glass / `backdropFilter` surface |
| **Windows 10 / Linux / Web** | `backdrop-blur` / `opaque` | CSS `backdropFilter` on Web; crisp hue-tinted solid surfaces where compositor blur is unavailable |
| **Solid / High-Contrast** | `opaque` | Deterministic high-contrast opaque surfaces on every platform |

## Dynamic Wallpaper-Hue Theming

```tsx
const lucent = useLucent();

lucent.setSeedHue(158);           // Shift the entire design system to Emerald
lucent.setWallpaperTint("#e879f9"); // Or extract hue directly from any hex/rgb color
lucent.toggleMode();              // Dark <-> Light
lucent.setSurfaceStyle("contrast"); // "glass" | "solid" | "contrast"
lucent.setMotionPreset("calm");   // "expressive" | "snappy" | "calm"
```

Every hue slice across `0°–360°` (tested every `15°` × Dark/Light × Glass/Solid/Contrast = **144 combinations**, 1,479 assertions) is verified against WCAG contrast invariants.

## Extensible Icons (`IconSource`)

Every component with an `icon` prop accepts all three forms seamlessly:

```tsx
// 1. Built-in Lucent monochrome icon name
<Button icon="search" label="Search" />

// 2. External SVG data URI or asset path (e.g. Lucide / Fluent SVG)
<Button icon={{ src: svgDataUri(`<path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 17l-6.5 4 2-7.5L2 9h7z"/>`) }} label="Star" />

// 3. Any custom JSX element
<Button icon={<MyCustomBadge />} label="Custom" />
```

## Subpath Exports & Architecture

```text
lucent-nsh/
├── nsh.json                    # Package manifest & 28 granular subpath exports
├── packages/
│   ├── theme/                  # 360° WCAG contrast math, palette derivation, theme.json
│   ├── core/                   # LucentProvider, GlassSurface, LucentWindow, Tactile, Icons
│   ├── ui/                     # 40+ general-purpose nsh/base components
│   ├── shell/                  # IslandBar, DynamicPill, DockBar, Telemetry, MediaCard
│   └── recipes/                # HomeHub, QuickSettings, LauncherPalette, ClipboardSplit
├── apps/gallery/               # Live interactive showcase & headless NSH test suite
└── tests/                      # Unit tests (WCAG 360° gate, theme.json sync, material matrix)
```

Import from layer barrels (`lucent-nsh/core`, `lucent-nsh/ui`, `lucent-nsh/shell`, `lucent-nsh/theme`, `lucent-nsh/recipes`) or individual subpaths (`lucent-nsh/button`, `lucent-nsh/form`, `lucent-nsh/feedback`, `lucent-nsh/disclosure`, `lucent-nsh/glass-surface`, `lucent-nsh/dynamic-pill`, etc.).

## Development & Gallery

```bash
# Run the interactive gallery with live hot-reload (native desktop or web)
nsh run apps/gallery
nsh run apps/gallery --target web --port 8790 --auto-reload

# Run the full quality gate
bun run check        # TypeScript check (nsh check apps/gallery)
bun run test:unit    # 360° WCAG contrast + theme.json drift + 4-tier material matrix
bun run test:nsh     # NSH 0.12 headless layout, interaction & a11y suite
bun run build:gallery
```

## Credits & License

- Built for [Native Shell (`longbridge/nsh`)](https://github.com/longbridge/nsh).
- Visual language inspired by [Smooth (`fursonek/smooth`)](https://github.com/fursonek/smooth).
- Released under the [MIT License](./LICENSE).
