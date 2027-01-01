/**
 * Canonical Lucent NSH Component & Recipe Catalog (Single Source of Truth).
 * Shared by the Astro website (`/components`, `/components/[slug]`, Home Wall),
 * the real NSH WASM component embed stage (`apps/gallery/EmbedStage.tsx`),
 * the `/llms.txt` & `/llms-full.txt` generator, and the stdio MCP server (`mcp/server.mjs`).
 *
 * Every prop name, type, default value, and TSX snippet below is verified directly against
 * `packages/` source exports.
 */

export type ComponentCategory = "glass" | "effects" | "shell" | "recipes" | "interop";

export interface PropDoc {
  readonly name: string;
  readonly type: string;
  readonly defaultValue?: string;
  readonly description: string;
  readonly descriptionZh: string;
}

export interface ComponentEntry {
  readonly slug: string;
  readonly name: string;
  readonly category: ComponentCategory;
  readonly packagePath: string;
  readonly sourceFile: string;
  readonly badge?: string;
  readonly summary: string;
  readonly summaryZh: string;
  readonly description: string;
  readonly descriptionZh: string;
  readonly tokens: readonly string[];
  readonly props: readonly PropDoc[];
  readonly code: string;
  readonly supportsPlatformSim?: boolean;
}

export const CATEGORY_META: Record<
  ComponentCategory,
  { label: string; labelZh: string; description: string; descriptionZh: string }
> = {
  glass: {
    label: "Glass Engine",
    labelZh: "毛玻璃材质引擎",
    description: "Cross-platform native frosted glass, provider sync, theme scopes, and adaptive backdrops.",
    descriptionZh: "跨平台原生毛玻璃表面、实时主题同步容器、局部隔离域与动态极光壁纸。",
  },
  effects: {
    label: "Visual Effects",
    labelZh: "视觉特效层",
    description: "Zero-JS-timer UI-thread specular spotlights, rotating border beams, aurora canvases, and spring tactiles.",
    descriptionZh: "零 JS 帧计时器的 UI 线程鼠标追光、流光边框、动态极光画布与弹簧触感包装。",
  },
  shell: {
    label: "Desktop Shell",
    labelZh: "桌面壳与遥测",
    description: "HUD islands, dynamic pills, macOS-style docks, floating toolbars, quick tiles, calendars, and telemetry.",
    descriptionZh: "任务栏浮岛、灵动胶囊、桌面 Dock、浮动工具条、快捷磁贴、周历与遥测组件。",
  },
  recipes: {
    label: "Shell Recipes",
    labelZh: "完整桌面配方",
    description: "Production multi-panel desktop scenes composed from Lucent Glass + official nsh-ui primitives.",
    descriptionZh: "融合 Lucent 毛玻璃与官方 nsh-ui 原语组装的完整桌面级场景配方。",
  },
  interop: {
    label: "nsh-ui × Glass",
    labelZh: "nsh-ui 融合范式",
    description: "Drop-in native glass upgrades for Dialog, Card, Popover, Sheet, Tabs, and ThemeScope in nsh-ui.",
    descriptionZh: "一行 Hook 将原生毛玻璃与 360° 主题注入官方 nsh-ui 弹窗、卡片、侧栏与表单。",
  },
};

export const COMPONENT_CATALOG: readonly ComponentEntry[] = [
  // ---- GLASS ENGINE ----
  {
    slug: "lucent-provider",
    name: "LucentProvider",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/provider.tsx",
    badge: "Core",
    summary: "Root theme, frosted-glass material, effects, and live nsh-ui setTheme() sync provider.",
    summaryZh: "根级主题、毛玻璃材质、特效默认配置与 nsh-ui setTheme() 实时同步容器。",
    description:
      "Accepts either granular props (`seedHue`, `surfaceStyle`, `glass`, `effects`), a full exported unified `theme` JSON (`LucentThemeFile`), or a compact Base62 `look` short code (`l...`). Whenever hue, blur, density, or token overrides change, it recomputes WCAG-verified palettes and pushes `cssVars` to NSH via `setTheme()` so all 55 `nsh-ui` components stay synchronized.",
    descriptionZh:
      "同时支持细粒度属性（`seedHue` / `surfaceStyle` / `glass` / `effects`）、完整导出的统一 `theme.json`（`LucentThemeFile`）以及官网短码 `look=\"l...\"`。任意参数或单 Token 覆写变化时自动计算 WCAG 安全色板并调用 NSH `setTheme()`，让 55 个 `nsh-ui` 组件与毛玻璃表面完全同频。",
    tokens: ["background", "foreground", "primary", "card", "menu-backdrop-blur", "radius", "duration", "scale-active"],
    supportsPlatformSim: true,
    props: [
      { name: "theme", type: "LucentThemeFile", description: "Unified theme.json including cssVars + lucent material & effects.", descriptionZh: "统一导出的 theme.json（含 cssVars + lucent 材质与特效配置）。" },
      { name: "look", type: "string", description: "Base62 short code (`l...`) or shared Studio URL.", descriptionZh: "Theme Studio Base62 短码（`l...`）或分享链接。" },
      { name: "seedHue", type: "number | \"system\"", defaultValue: "250", description: "0..360° hue seed or live OS accentColor() tracking.", descriptionZh: "0..360° 壁纸主色相，或设为 \"system\" 跟随系统强调色。" },
      { name: "mode", type: "\"system\" | \"dark\" | \"light\"", defaultValue: "\"dark\"", description: "Color mode (`system` follows OS colorScheme).", descriptionZh: "明暗模式（`system` 实时跟随系统深浅色）。" },
      { name: "surfaceStyle", type: "\"glass\" | \"solid\" | \"contrast\"", defaultValue: "\"glass\"", description: "Global surface material tier.", descriptionZh: "全局表面材质档位（毛玻璃 / 纯色 / 高对比 AAA）。" },
      { name: "glass", type: "Partial<LucentGlassConfig>", description: "Override blurPx, saturate, liquidVariant, tintDensity, specularRim, nestedPolicy.", descriptionZh: "细粒度覆盖模糊半径、饱和度、Liquid 变体、透光浓度与高光棱线。" },
      { name: "tokenOverrides", type: "NshThemeTokenOverrides", description: "Per-token overrides (`theme` / `light` / `dark`) layered above active theme.", descriptionZh: "单 Token 覆写表（按 `theme`/`light`/`dark` 分组，优先级最高）。" },
      { name: "syncHostTheme", type: "boolean", defaultValue: "true", description: "Auto-push cssVars to NSH setTheme() for nsh-ui parity.", descriptionZh: "是否自动同步 cssVars 到 NSH 全局主题（驱动 nsh-ui）。" },
    ],
    code: `import { Text, View } from "nsh";
import { Button, Switch } from "nsh-ui";
import { AuroraBackdrop } from "lucent-nsh/effects";
import { GlassSurface, LucentProvider } from "lucent-nsh/glass";

export function App() {
  return (
    <LucentProvider look="l1-86MFOaIJU" mode="system" syncHostTheme>
      <AuroraBackdrop style={{ flex: 1, padding: 24, alignItems: "center", justifyContent: "center" }}>
        <GlassSurface radius="panel" padding={22} style={{ gap: 14, width: 380 }}>
          <Text class="text-lg font-semibold text-foreground">Lucent × nsh-ui</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Button>Synced Action</Button>
            <Switch accessibilityLabel="Enable glass" defaultChecked />
          </View>
        </GlassSurface>
      </AuroraBackdrop>
    </LucentProvider>
  );
}`,
  },
  {
    slug: "glass-surface",
    name: "GlassSurface",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/glass-surface.tsx",
    badge: "Flagship",
    summary: "Cross-platform native frosted glass container with automatic nested-blur prevention.",
    summaryZh: "跨平台原生毛玻璃核心容器，内置嵌套防双重模糊自动降级机制。",
    description:
      "Automatically selects Apple Liquid Glass (`glassEffect: \"regular\" | \"clear\"`) on macOS/iOS 26+, `NSVisualEffectView` on macOS 14–25, Win11 `HostBackdropBrush`, CSS `backdropFilter` on Web/GPUI, and crisp high-contrast or opaque fallbacks on Linux/Win10. Tracks `GlassDepthContext` so nested glass surfaces automatically downgrade to a crisp translucent inner card.",
    descriptionZh:
      "按系统版本自动分派最优原生材质：macOS/iOS 26+ 走 Apple Liquid Glass、macOS 14–25 走 `NSVisualEffectView`、Win11 走 `HostBackdropBrush`、Web 走自定义 `backdropFilter`、Linux/Win10 优雅降级为高质感纯色。内置 `GlassDepthContext` 自动阻止双重模糊。",
    tokens: ["card", "card-border", "radius-xl", "card-shadow"],
    supportsPlatformSim: true,
    props: [
      { name: "surfaceRole", type: "\"floating\" | \"behind-window\" | \"popover\" | \"island\"", defaultValue: "\"floating\"", description: "Controls platform backdrop routing (e.g. Win11 HostBackdrop vs popover).", descriptionZh: "决定跨平台材质路由（如 Win11 behind-window 还是独立弹窗）。" },
      { name: "radius", type: "\"panel\" | \"card\" | \"control\" | \"pill\" | number", defaultValue: "\"panel\"", description: "Continuous squircle corner radius.", descriptionZh: "连续曲率圆角预设或自定义数值。" },
      { name: "padding", type: "number", description: "Optional uniform inner padding in points.", descriptionZh: "可选统一内边距（pt）。" },
      { name: "interactive", type: "boolean", defaultValue: "false", description: "Enables Apple Liquid Glass interactive swell & specular response.", descriptionZh: "开启 Apple Liquid Glass 交互态膨胀与折射高光。" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "false", description: "Opt out of automatic nested-blur downgrade.", descriptionZh: "强制允许在毛玻璃父级内部继续叠加模糊（默认自动防重）。" },
      { name: "materialOverride", type: "ResolvedMaterialTier", description: "Force a specific tier for testing or showcases.", descriptionZh: "强制指定渲染档位，便于调试与对比演示。" },
    ],
    code: `import { Text } from "nsh";
import { GlassSurface } from "lucent-nsh/glass";

<GlassSurface surfaceRole="floating" radius="panel" padding={20} interactive style={{ gap: 12 }}>
  <Text class="text-base font-semibold text-foreground">Outer Frosted Panel</Text>
  {/* Inner GlassSurface auto-downgrades to crisp translucent card (no double blur!) */}
  <GlassSurface radius="card" padding={14}>
    <Text class="text-sm text-muted-foreground">Auto-downgraded nested layer</Text>
  </GlassSurface>
</GlassSurface>`,
  },
  {
    slug: "use-glass-style",
    name: "useGlassStyle",
    category: "interop",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/glass-surface.tsx",
    badge: "nsh-ui",
    summary: "Reactive hook that injects Lucent native glass directly into any nsh-ui component.",
    summaryZh: "一行 Hook 将原生跨平台毛玻璃直接注入任意官方 nsh-ui 组件。",
    description:
      "Computes a memoized `ResolvedGlassSpec` (`style`, `tier`, `windowsBackdrop`, `macosBackdrop`) synchronized to `LucentProvider` and `GlassDepthContext`. Pass `glass().style` straight into `nsh-ui`'s `<DialogContent>`, `<Card>`, `<Popover>`, or `<SheetContent>` without wrapper bloat.",
    descriptionZh:
      "返回响应式 `ResolvedGlassSpec`（含 `style`、`tier` 及平台原生 `backdrop` 对象），可直接传入官方 `nsh-ui` 的 `<DialogContent>`、`<Card>`、`<Popover>`、`<SheetContent>`，零额外嵌套层级。",
    tokens: ["dialog", "popover", "card", "menu-backdrop-blur"],
    supportsPlatformSim: true,
    props: [
      { name: "role", type: "GlassRole", defaultValue: "\"floating\"", description: "Target glass surface role.", descriptionZh: "表面角色，影响平台材质策略。" },
      { name: "radius", type: "GlassRadiusPreset", defaultValue: "\"panel\"", description: "Corner radius preset or numeric px.", descriptionZh: "圆角预设或像素值。" },
      { name: "interactive", type: "boolean", defaultValue: "false", description: "Interactive Liquid Glass swell mode.", descriptionZh: "启用交互式 Liquid Glass 响应。" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "false", description: "Opt in to nested blur inside another GlassSurface.", descriptionZh: "强制允许嵌套模糊（默认自动防双模糊）。" },
      { name: "materialOverride", type: "ResolvedMaterialTier", description: "Optional explicit tier override.", descriptionZh: "可选材质档位覆盖。" },
    ],
    code: `import { Button, Card, CardContent, CardHeader, CardTitle } from "nsh-ui";
import { useGlassStyle } from "lucent-nsh/glass";

export function GlassCardDemo() {
  const glass = useGlassStyle({ role: "floating", radius: "card" });
  return (
    <Card style={glass().style}>
      <CardHeader>
        <CardTitle>Native Glass × nsh-ui Card</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Synced Primary Action</Button>
      </CardContent>
    </Card>
  );
}`,
  },
  {
    slug: "lucent-theme-scope",
    name: "LucentThemeScope",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/scope.tsx",
    summary: "Isolated subtree theme & glass material override, paired with useLucentScopeTokens().",
    summaryZh: "局部子树主题与毛玻璃覆盖域，配合 useLucentScopeTokens() 同步 nsh-ui ThemeScope。",
    description:
      "Allows any card, inspector panel, or preview frame to override `look`, `theme`, `seedHue`, `mode`, `surfaceStyle`, or `glass` without mutating the root app theme. Pair with `useLucentScopeTokens()` to forward identical `{ light, dark }` tokens to `nsh-ui`'s `<ThemeScope>`.",
    descriptionZh:
      "在不影响主应用主题的前提下，为局部面板或预览框独立覆盖 `look` / `theme` / `seedHue` / `mode` / `glass` 材质。搭配 `useLucentScopeTokens()` 可一键把相同色板传给 `nsh-ui` 的 `<ThemeScope>`。",
    tokens: ["primary", "card", "border", "radius"],
    props: [
      { name: "look", type: "string", description: "Scoped Base62 Theme Studio look code.", descriptionZh: "局部生效的 Base62 主题短码。" },
      { name: "theme", type: "LucentThemeFile", description: "Scoped unified theme object.", descriptionZh: "局部生效的完整主题 JSON。" },
      { name: "seedHue", type: "number", description: "Override hue (0..360°) for this subtree.", descriptionZh: "仅对当前子树生效的色相（0..360°）。" },
      { name: "mode", type: "\"dark\" | \"light\"", description: "Override color mode for this subtree.", descriptionZh: "局部锁定深色或浅色模式。" },
      { name: "surfaceStyle", type: "LucentSurfaceStyle", description: "Override glass / solid / contrast locally.", descriptionZh: "局部切换毛玻璃 / 纯色 / 高对比。" },
      { name: "glass", type: "Partial<LucentGlassConfig>", description: "Scoped blurPx / saturate / liquidVariant patch.", descriptionZh: "局部覆盖模糊半径、饱和度或 Liquid 变体。" },
    ],
    code: `import { Button, ThemeScope } from "nsh-ui";
import { GlassSurface, LucentThemeScope, useLucentScopeTokens } from "lucent-nsh/glass";

function ScopedPanel() {
  const tokens = useLucentScopeTokens({ lockMode: true });
  return (
    <ThemeScope tokens={tokens()}>
      <GlassSurface radius="card" padding={18}>
        <Button>Amber Scoped Action</Button>
      </GlassSurface>
    </ThemeScope>
  );
}

<LucentThemeScope seedHue={34} glass={{ blurPx: 44, liquidVariant: "clear" }}>
  <ScopedPanel />
</LucentThemeScope>`,
  },
  {
    slug: "context-tint-card",
    name: "ContextTintCard",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/glass-surface.tsx",
    summary: "Nested sub-card with optional contextual hue wash (e.g. album art or status highlight).",
    summaryZh: "毛玻璃面板内部的嵌套子卡片，支持按内容局部色相微染。",
    description:
      "Designed to sit cleanly inside a `<GlassSurface>` with zero double-blur penalty. Pass an optional `hue` prop (e.g. `36°` warm amber from album cover art) to render a diagonal ambient tint wash.",
    descriptionZh:
      "专为置于 `<GlassSurface>` 内部打造，零双重模糊开销。传入 `hue`（如专辑封面主色 36°）即可生成通透的斜向环境染色背景。",
    tokens: ["card", "border", "radius-lg"],
    props: [
      { name: "hue", type: "number", description: "Optional local hue (0..360°) for diagonal contextual tint.", descriptionZh: "可选局部染色的色相角度（0..360°）。" },
      { name: "padding", type: "number", defaultValue: "12", description: "Inner padding in points.", descriptionZh: "内边距（pt）。" },
      { name: "radius", type: "number", defaultValue: "radii.card", description: "Continuous corner radius.", descriptionZh: "圆角半径。" },
    ],
    code: `import { Text } from "nsh";
import { ContextTintCard, GlassSurface } from "lucent-nsh/glass";

<GlassSurface radius="panel" padding={16}>
  <ContextTintCard hue={36} padding={14}>
    <Text class="font-medium text-foreground">Now Playing · Warm Amber Wash</Text>
  </ContextTintCard>
</GlassSurface>`,
  },
  {
    slug: "lucent-window",
    name: "LucentWindow",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/lucent-window.tsx",
    summary: "Frameless desktop window wrapper preconfigured for native behind-window translucency and click-through.",
    summaryZh: "预置透明标题栏、Win11 Acrylic 与点击穿透（box-none）的无边框桌面窗口包装器。",
    description:
      "Wraps `nsh/desktop`'s `<Window>` with transparent first-frame backgrounds, click-through `" + "`box-none`" + "` overlays, and automatic `inlineFallback` on Web/mobile/headless targets where secondary OS windows are unavailable.",
    descriptionZh:
      "封装 `nsh/desktop` 的 `<Window>`，预设首帧透明画布、Win11 Acrylic 材质与 `" + "`overlay`" + "` 点击穿透，并在 Web/移动端自动回退为内联渲染（`inlineFallback`）。",
    tokens: ["background", "radius-xl"],
    props: [
      { name: "id", type: "string", defaultValue: "\"lucent-window\"", description: "Stable desktop window identifier.", descriptionZh: "桌面窗口稳定 ID。" },
      { name: "kind", type: "\"overlay\" | \"popup\" | \"panel\" | \"normal\"", defaultValue: "\"normal\"", description: "Desktop window role (`overlay` is click-through across desktops).", descriptionZh: "窗口角色（`overlay` 支持透明点击穿透，`popup` 失焦自动关闭）。" },
      { name: "pointerEvents", type: "WindowPointerEvents", description: "Hit-testing policy (defaults to `box-none` for `overlay`).", descriptionZh: "点击穿透策略（`overlay` 默认 `box-none`）。" },
      { name: "backdrop", type: "Backdrop", description: "First-frame OS backdrop material (defaults to `popover` on Windows).", descriptionZh: "首帧 OS 窗口级模糊材质。" },
      { name: "inlineFallback", type: "boolean", defaultValue: "true", description: "Render children inline when secondary OS windows are unavailable.", descriptionZh: "非桌面或无头环境下自动回退为内联渲染。" },
    ],
    code: `import { Text } from "nsh";
import { GlassSurface, LucentWindow } from "lucent-nsh/glass";

<LucentWindow id="command-hud" kind="popup" inlineFallback>
  <GlassSurface surfaceRole="behind-window" radius="panel" padding={20}>
    <Text class="text-sm font-medium text-foreground">Transparent Native Window</Text>
  </GlassSurface>
</LucentWindow>`,
  },
  {
    slug: "backdrop-wallpaper",
    name: "BackdropWallpaper",
    category: "glass",
    packagePath: "lucent-nsh/glass",
    sourceFile: "packages/glass/wallpaper.tsx",
    summary: "Hue-reactive multi-orb diffuse mesh backdrop synchronized with LucentProvider.",
    summaryZh: "与 LucentProvider 360° 色相实时联动的弥散多光球壁纸容器。",
    description:
      "Uses `deriveBackdropMesh()` to synthesize harmonious dark-mode deep aurora orbs or light-mode pastel atmospheric washes directly from `seedHue`. Automatically collapses to solid high-contrast background in `contrast` mode.",
    descriptionZh:
      "基于 `deriveBackdropMesh()` 从 `seedHue` 动态生成暗色深邃极光或亮色柔和云雾背景，在高对比模式下自动收束为纯色无干扰底色。",
    tokens: ["background", "primary"],
    props: [
      { name: "mode", type: "\"dark\" | \"light\"", description: "Optional color mode override (defaults to LucentProvider).", descriptionZh: "可选明暗覆盖（默认跟随 LucentProvider）。" },
      { name: "seedHue", type: "number", description: "Optional hue override (defaults to LucentProvider).", descriptionZh: "可选色相覆盖（默认跟随 LucentProvider）。" },
      { name: "intensity", type: "\"subtle\" | \"balanced\" | \"vivid\"", defaultValue: "\"balanced\"", description: "Orb saturation and alpha strength.", descriptionZh: "弥散光球饱和度与通透强度。" },
    ],
    code: `import { Text } from "nsh";
import { BackdropWallpaper, GlassSurface } from "lucent-nsh/glass";

<BackdropWallpaper intensity="vivid" style={{ flex: 1, padding: 24 }}>
  <GlassSurface radius="panel" padding={20}>
    <Text class="text-sm text-foreground">Frosted Glass Over Dynamic Mesh</Text>
  </GlassSurface>
</BackdropWallpaper>`,
  },

  // ---- VISUAL EFFECTS ----
  {
    slug: "spotlight-card",
    name: "SpotlightCard",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/spotlight-card.tsx",
    badge: "FX",
    summary: "Pointer-tracking specular radial light wash layered over a nested-safe GlassSurface.",
    summaryZh: "跟随桌面光标的径向高光追光毛玻璃卡片，触屏与低动效下零开销自动降级。",
    description:
      "Tracks desktop pointer coordinates to project a hue-matched radial specular sheen across a `<GlassSurface>`. Respects `LucentProvider`'s `effectsConfig().spotlight`, disables itself on touch devices, and automatically turns off under `reduceMotion()` or `contrast` mode.",
    descriptionZh:
      "在桌面端实时追踪光标位置，在 `<GlassSurface>` 表面渲染与主色相匹配的径向高光反射。自动读取 `effectsConfig().spotlight` 主题配置，在触控设备、`reduceMotion()` 或高对比模式下零开销关闭。",
    tokens: ["primary", "card", "radius-lg"],
    props: [
      { name: "spotlightHue", type: "number", description: "Custom glare hue (defaults to active seedHue).", descriptionZh: "自定义追光色相（默认跟随主色相）。" },
      { name: "spotlightRadius", type: "number", defaultValue: "220", description: "Radial glare diameter in points.", descriptionZh: "追光光斑半径（pt）。" },
      { name: "spotlightOpacity", type: "number", defaultValue: "0.24", description: "Peak sheen opacity (0..1; defaults to active effectsConfig.spotlight.intensity, 0.24 dark / 0.20 light in full pack).", descriptionZh: "高光峰值透明度（0..1；默认跟随主题 effectsConfig.spotlight.intensity，全特效预设下暗色 0.24 / 亮色 0.20）。" },
      { name: "disableSpotlight", type: "boolean", defaultValue: "false", description: "Disable glare while keeping glass surface.", descriptionZh: "仅关闭追光并保留毛玻璃表面。" },
    ],
    code: `import { Text } from "nsh";
import { SpotlightCard } from "lucent-nsh/effects";

<SpotlightCard radius="card" padding={20} spotlightRadius={240}>
  <Text class="text-base font-semibold text-foreground">Interactive Specular Glare</Text>
  <Text class="text-sm text-muted-foreground">
    Move your pointer across this frosted card.
  </Text>
</SpotlightCard>`,
  },
  {
    slug: "border-beam",
    name: "BorderBeam",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/border-beam.tsx",
    badge: "FX",
    summary: "UI-thread animated rotating specular border beam with zero JS frame timers.",
    summaryZh: "纯 UI 线程旋转高光流光边框容器，零 JS 定时器，30Hz 节能锁帧。",
    description:
      "Drives a sweeping linear+radial specular light along a continuous squircle perimeter using NSH's native `spin` animation capped at `telemetryFrameRate`. Automatically collapses to a crisp static border under `reduceMotion()`, `calm`, or `contrast` mode.",
    descriptionZh:
      "利用 NSH 原生 UI 线程 `spin` 动画驱动环绕连续圆角的流光光束，自动遵循 `effectsConfig().borderBeam` 与 `telemetryFrameRate` 锁帧节能，在减少动效或高对比模式下收束为清晰静态边框。",
    tokens: ["primary", "border", "radius-lg"],
    props: [
      { name: "radius", type: "GlassRadiusPreset", defaultValue: "\"card\"", description: "Outer squircle corner radius.", descriptionZh: "外框圆角预设或数值。" },
      { name: "borderWidth", type: "number", defaultValue: "1.5", description: "Beam perimeter thickness in points.", descriptionZh: "流光边框粗细（pt）。" },
      { name: "durationMs", type: "number", defaultValue: "4600", description: "Full orbit period in milliseconds.", descriptionZh: "旋转一周周期（毫秒）。" },
      { name: "beamHue", type: "number", description: "Custom beam hue (0..360°).", descriptionZh: "自定义流光色相。" },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "Freeze animation to a static rim.", descriptionZh: "关闭旋转动画并显示静态边框。" },
    ],
    code: `import { Text, View } from "nsh";
import { BorderBeam } from "lucent-nsh/effects";

<BorderBeam radius="card" durationMs={4200} borderWidth={1.5}>
  <View style={{ padding: 20, gap: 6 }}>
    <Text class="text-sm font-semibold text-foreground">AI Command Ready</Text>
    <Text class="text-xs text-muted-foreground">Zero-JS-timer UI-thread border beam</Text>
  </View>
</BorderBeam>`,
  },
  {
    slug: "aurora-backdrop",
    name: "AuroraBackdrop",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/aurora-backdrop.tsx",
    badge: "FX",
    summary: "Hue-synchronized ambient aurora canvas with 15Hz UI-thread breathing sheen.",
    summaryZh: "与 360° 色相联动的动态极光背景画布，内置 15Hz 超低功耗呼吸光晕。",
    description:
      "Combines a dynamically derived multi-orb diffuse mesh with a slow, low-frequency breathing radial sheen (`animationFrameRate: 15`). Respects `effectsConfig().aurora` and automatically disables animation under reduced motion.",
    descriptionZh:
      "结合动态多光球弥散网格与 15Hz 超低频 UI 线程呼吸光晕，实时跟随当前主题色相与 `effectsConfig().aurora` 强度设置，低动效或高对比下自动静止。",
    tokens: ["background", "primary"],
    props: [
      { name: "mode", type: "\"dark\" | \"light\"", description: "Override color mode.", descriptionZh: "可选覆盖深浅模式。" },
      { name: "seedHue", type: "number", description: "Override aurora hue seed.", descriptionZh: "覆盖极光主色相。" },
      { name: "intensity", type: "\"subtle\" | \"balanced\" | \"vivid\"", defaultValue: "\"balanced\"", description: "Visual vibrancy tier.", descriptionZh: "极光色彩鲜艳度档位。" },
      { name: "animated", type: "boolean", defaultValue: "true", description: "Enable 15Hz breathing sheen.", descriptionZh: "开启 15Hz 呼吸光晕动画。" },
    ],
    code: `import { Text } from "nsh";
import { AuroraBackdrop } from "lucent-nsh/effects";
import { GlassSurface } from "lucent-nsh/glass";

<AuroraBackdrop intensity="balanced" animated style={{ flex: 1, padding: 24 }}>
  <GlassSurface radius="panel" padding={24}>
    <Text class="text-sm text-foreground">Hero Canvas Over Live Aurora</Text>
  </GlassSurface>
</AuroraBackdrop>`,
  },
  {
    slug: "tactile",
    name: "Tactile",
    category: "effects",
    packagePath: "lucent-nsh/effects",
    sourceFile: "packages/effects/tactile.tsx",
    summary: "Native spring press-scale (`0.94`), hover lift, and pointer bloom interactive wrapper.",
    summaryZh: "UI 线程按压缩放（`0.94`）、悬浮微抬与按压光晕的弹簧触感包装器。",
    description:
      "Provides Lucent's signature tactile feedback across desktop and mobile without JS round-trips: spring compression on press, Android native ripple + desktop radial bloom, automatic touch `hitSlop`, and keyboard `focusVisibleStyle`.",
    descriptionZh:
      "全端一致的弹簧触感反馈：UI 线程瞬时按压缩放、Android 原生涟漪 + 桌面端径向光晕、移动端自动扩充 `hitSlop` 以及键盘 `focusVisible` 外环。",
    tokens: ["scale-active", "duration", "ring"],
    props: [
      { name: "pressScale", type: "number", defaultValue: "0.94", description: "Scale factor while pressed.", descriptionZh: "按压态缩放系数。" },
      { name: "ripple", type: "boolean", defaultValue: "true", description: "Enable radial bloom / Android ripple.", descriptionZh: "开启按压光晕与原生涟漪。" },
      { name: "hoverLift", type: "number", defaultValue: "0", description: "Desktop hover vertical translate in pt (e.g. -2).", descriptionZh: "桌面端悬浮纵轴位移（如 -2pt）。" },
      { name: "hoverBackground", type: "string", description: "Optional hover background override.", descriptionZh: "可选悬浮态背景色。" },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "Disable pointer interaction.", descriptionZh: "禁用交互反馈。" },
    ],
    code: `import { Text } from "nsh";
import { Tactile } from "lucent-nsh/effects";
import { GlassSurface } from "lucent-nsh/glass";

<Tactile pressScale={0.94} hoverLift={-2} onPress={() => console.log("pressed")}>
  <GlassSurface radius="pill" padding={12}>
    <Text class="text-sm font-medium text-foreground">Tactile Glass Pill</Text>
  </GlassSurface>
</Tactile>`,
  },

  // ---- DESKTOP SHELL ----
  {
    slug: "island-bar",
    name: "IslandBar & GlassIsland",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/island-bar.tsx",
    badge: "Shell",
    summary: "Floating multi-island taskbar container (`box-none` click-through) and 44pt pill islands.",
    summaryZh: "支持空隙点击穿透（`box-none`）的悬浮多浮岛任务栏与 44pt 胶囊玻璃岛。",
    description:
      "`IslandBar` lays out child `<GlassIsland>` pills horizontally with click-through empty gaps (`pointerEvents: \"box-none\"`). Each `<GlassIsland>` uses `surfaceRole=\"island\"` (44pt tall, pill radius, hover lift `-2pt`, optional `circular` 44×44 mode and `active` specular rim).",
    descriptionZh:
      "`IslandBar` 横向排布多个 `<GlassIsland>` 浮岛且空隙支持点击穿透；每个 `<GlassIsland>` 采用 `surfaceRole=\"island\"`（固定 44pt 高度、`-2pt` 悬浮微抬，支持 `circular` 圆形岛与 `active` 高光边框）。",
    tokens: ["card", "border", "radius-xl"],
    supportsPlatformSim: true,
    props: [
      { name: "gap", type: "number", defaultValue: "8", description: "`IslandBar` horizontal gap between islands in points.", descriptionZh: "`IslandBar` 浮岛之间的水平间距（pt）。" },
      { name: "active", type: "boolean", defaultValue: "false", description: "`GlassIsland` highlights specular rim when its panel is active.", descriptionZh: "`GlassIsland` 激活态高光边框。" },
      { name: "circular", type: "boolean", defaultValue: "false", description: "`GlassIsland` 44×44 circular pill mode (e.g. quota ring).", descriptionZh: "`GlassIsland` 44×44 圆形紧凑模式。" },
      { name: "onPress", type: "() => void", description: "`GlassIsland` click handler (adds tactile press & hover lift).", descriptionZh: "`GlassIsland` 点击回调（自动启用触感与微抬）。" },
    ],
    code: `import { Text } from "nsh";
import { GlassIsland, IslandBar } from "lucent-nsh/shell";

<IslandBar gap={8}>
  <GlassIsland active onPress={() => {}}>
    <Text class="text-xs font-medium text-foreground">Workspace 1</Text>
  </GlassIsland>
  <GlassIsland>
    <Text class="text-xs font-semibold text-foreground">14:28</Text>
  </GlassIsland>
  <GlassIsland circular onPress={() => {}}>
    <Text class="text-xs font-semibold text-foreground">AI</Text>
  </GlassIsland>
</IslandBar>`,
  },
  {
    slug: "dynamic-pill",
    name: "DynamicPill",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/dynamic-pill.tsx",
    summary: "Expandable live-activity capsule that morphs smoothly into a floating glass panel via `sharedBounds`.",
    summaryZh: "基于原生 `sharedBounds` 的灵动实时活动胶囊，点击平滑变形展开为悬浮毛玻璃面板。",
    description:
      "Pass `collapsed` pill content and `panel` expanded content with controlled `expanded` + `onExpandedChange`. Also exports `<DynamicPillTrigger>` and `<DynamicPillPanel>` for split placement inside `<IslandBar>`.",
    descriptionZh:
      "通过 `collapsed` 与 `panel` 分别声明紧凑胶囊与展开面板内容，配合 `expanded` + `onExpandedChange` 实现原生 UI 线程容器变形；亦提供 `<DynamicPillTrigger>` 与 `<DynamicPillPanel>` 拆分组合。",
    tokens: ["primary", "card", "radius-xl"],
    props: [
      { name: "expanded", type: "boolean", description: "Controlled expanded/collapsed state.", descriptionZh: "受控展开/收起状态。" },
      { name: "onExpandedChange", type: "(expanded: boolean) => void", description: "Invoked when user toggles the pill.", descriptionZh: "展开状态切换回调。" },
      { name: "collapsed", type: "JSX.Element", description: "Compact pill content rendered when collapsed.", descriptionZh: "收起态显示的紧凑胶囊内容。" },
      { name: "panel", type: "JSX.Element", description: "Full glass panel content rendered when expanded.", descriptionZh: "展开态显示的完整面板内容。" },
      { name: "panelWidth", type: "number", defaultValue: "440", description: "Expanded panel width in points.", descriptionZh: "展开态面板宽度（pt）。" },
      { name: "morphKey", type: "string", description: "Optional shared bounds key for native container morph.", descriptionZh: "可选原生 `sharedBounds` 容器变形键。" },
    ],
    code: `import { signal, Text, View } from "nsh";
import { DynamicPill } from "lucent-nsh/shell";

const open = signal(false);

<DynamicPill
  expanded={open()}
  onExpandedChange={(next) => open.set(next)}
  panelWidth={360}
  collapsed={<Text class="text-xs font-medium text-foreground">● Building release · 84%</Text>}
  panel={
    <View style={{ padding: 16, gap: 6 }}>
      <Text class="text-sm font-semibold text-foreground">Release Build Active</Text>
      <Text class="text-xs text-muted-foreground">32 targets compiled in 4.2s</Text>
    </View>
  }
/>`,
  },
  {
    slug: "dock-bar",
    name: "DockBar",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/dock-bar.tsx",
    summary: "Floating frosted application dock with cosine-falloff magnification, spring hop, and running indicators.",
    summaryZh: "带余弦衰减悬浮放大、启动弹跳动画与运行指示点的毛玻璃桌面应用 Dock 栏。",
    description:
      "Renders a floating glass pill dock accepting `apps` (`DockAppItem[]` with built-in Fluent app icons, `LucentIconName`, image URI, or custom JSX), optional leading Start button (`onStartPress`), and smooth cursor-distance magnification.",
    descriptionZh:
      "接收 `apps`（支持内置 Fluent 应用图标、`LucentIconName`、自定义图片或 JSX）、可选左侧 Start 启动按钮（`onStartPress`），并在桌面端根据指针距离平滑计算余弦放大与上抬。",
    tokens: ["primary", "card", "radius-xl"],
    props: [
      { name: "apps", type: "readonly DockAppItem[]", description: "Dock items (`{ id, name, icon, running?, active? }`).", descriptionZh: "应用列表（每项含 `id`/`name`/`icon`/`running`/`active`）。" },
      { name: "onAppPress", type: "(app: DockAppItem) => void", description: "Called when a dock app icon is clicked.", descriptionZh: "点击应用图标回调。" },
      { name: "onStartPress", type: "() => void", description: "Optional leading Start/Launcher button handler.", descriptionZh: "可选左侧启动菜单按钮回调。" },
      { name: "startActive", type: "boolean", defaultValue: "false", description: "Highlights the leading Start button.", descriptionZh: "左侧启动按钮激活状态。" },
    ],
    code: `import { DockBar } from "lucent-nsh/shell";

<DockBar
  onStartPress={() => {}}
  onAppPress={(app) => console.log("Launch", app.name)}
  apps={[
    { id: "explorer", name: "Files", icon: "explorer", running: true },
    { id: "notepad", name: "Notes", icon: "notepad", running: true, active: true },
    { id: "terminal", name: "Terminal", icon: "terminal", running: true },
    { id: "paint", name: "Studio", icon: "paint" },
  ]}
/>`,
  },
  {
    slug: "floating-toolbar",
    name: "FloatingToolbar",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/floating-toolbar.tsx",
    badge: "New",
    summary: "macOS 26 / Linear-style floating pill glass contextual toolbar for canvas & editor actions.",
    summaryZh: "macOS 26 / Linear 风格悬浮胶囊毛玻璃上下文工具栏，适用于画布与编辑器。",
    description:
      "Pairs `GlassSurface` (`radius=\"pill\"`, `allowNestedBlur` defaulting to `true`) with `<FloatingToolbarItem>` buttons (requiring `icon`, optional `label` / `shortcut` / `active`) and `<FloatingToolbarSeparator>`.",
    descriptionZh:
      "基于 `GlassSurface` 胶囊浮岛构建（默认 `allowNestedBlur: true` 便于浮于画布上方），搭配 `<FloatingToolbarItem>`（必填 `icon`，可选 `label`/`shortcut`/`active`）与极细分隔线。",
    tokens: ["primary", "accent", "border"],
    props: [
      { name: "orientation", type: "\"horizontal\" | \"vertical\"", defaultValue: "\"horizontal\"", description: "`FloatingToolbar` layout axis.", descriptionZh: "水平或垂直排布方向。" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "true", description: "Keep live backdrop blur when floating over another GlassSurface.", descriptionZh: "浮于其他毛玻璃之上时是否保留实时模糊。" },
      { name: "icon", type: "IconSource", description: "`FloatingToolbarItem` required icon (Lucent name, image, or JSX).", descriptionZh: "`FloatingToolbarItem` 必填图标。" },
      { name: "label", type: "string", description: "`FloatingToolbarItem` optional visible label beside the icon.", descriptionZh: "`FloatingToolbarItem` 可选文字标签。" },
      { name: "shortcut", type: "string", description: "`FloatingToolbarItem` optional inline keycap hint (e.g. `⌘K`).", descriptionZh: "`FloatingToolbarItem` 可选快捷键提示。" },
    ],
    code: `import {
  FloatingToolbar,
  FloatingToolbarItem,
  FloatingToolbarSeparator,
} from "lucent-nsh/shell";

<FloatingToolbar>
  <FloatingToolbarItem icon="sparkles" label="Enhance" active onPress={() => {}} />
  <FloatingToolbarItem icon="layers" label="Glass" onPress={() => {}} />
  <FloatingToolbarSeparator />
  <FloatingToolbarItem icon="command" label="Export" shortcut="⌘E" onPress={() => {}} />
</FloatingToolbar>`,
  },
  {
    slug: "glass-sidebar",
    name: "GlassSidebar",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/glass-sidebar.tsx",
    badge: "New",
    summary: "Collapsible frosted desktop navigation rail/sidebar with grouped sections, badges, and header/footer slots.",
    summaryZh: "可折叠为图标轨的桌面级毛玻璃侧边导航栏，支持分组、徽标与头尾插槽。",
    description:
      "Built on `GlassSurface` (defaults to `surfaceRole=\"floating\"`; pass `surfaceRole=\"behind-window\"` for desktop Mica/HUD sidebars), accepting either grouped `sections` or a flat `items` list (each item requires `id`, `label`, and `icon`). Toggle `collapsed` to smoothly shrink to a 62pt icon rail.",
    descriptionZh:
      "基于 `GlassSurface` 构建（默认 `surfaceRole=\"floating\"`，桌面 Mica/HUD 侧栏可设为 `\"behind-window\"`），支持分组 `sections` 或扁平 `items`（每项必填 `id`/`label`/`icon`），可通过 `collapsed` 一键折叠为 62pt 紧凑图标轨。",
    tokens: ["sidebar", "sidebar-accent", "sidebar-border"],
    supportsPlatformSim: true,
    props: [
      { name: "sections", type: "readonly GlassSidebarSection[]", description: "Grouped navigation sections (`{ title?, items }`).", descriptionZh: "分组导航配置（每项含 `id`/`label`/`icon`/`badge`）。" },
      { name: "items", type: "readonly GlassSidebarNavItem[]", description: "Convenience flat item list when sections aren't needed.", descriptionZh: "单组扁平导航项列表（`sections` 的简写）。" },
      { name: "activeId", type: "string", description: "Active navigation item ID.", descriptionZh: "当前激活菜单项 ID。" },
      { name: "onSelect", type: "(id: string) => void", description: "Invoked when a sidebar item is clicked.", descriptionZh: "点击菜单项时的选中回调。" },
      { name: "width", type: "number", defaultValue: "228", description: "Expanded sidebar width in points.", descriptionZh: "展开态宽度（pt）。" },
      { name: "collapsed", type: "boolean", defaultValue: "false", description: "Collapse into a compact 62pt icon-only rail.", descriptionZh: "折叠为 62pt 纯图标导航轨。" },
    ],
    code: `import { GlassSidebar } from "lucent-nsh/shell";

<GlassSidebar
  activeId="glass"
  onSelect={(id) => console.log("Navigate", id)}
  sections={[
    {
      title: "Engine",
      items: [
        { id: "glass", icon: "layers", label: "Glass Surface", badge: "6" },
        { id: "effects", icon: "sparkles", label: "Effects FX", badge: "New" },
      ],
    },
  ]}
/>`,
  },
  {
    slug: "quick-tile",
    name: "QuickTile",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/quick-tile.tsx",
    summary: "Control Center tactile toggle tile (`lg` horizontal card or `sm` compact square) with active accent fill.",
    summaryZh: "控制中心风格的触感开关磁贴（支持 `lg` 横向宽卡与 `sm` 紧凑方块两种尺寸）。",
    description:
      "Wraps `nsh/base` `Toggle` with Lucent tactile feedback, WCAG-verified active foreground contrast, circular icon badge, optional subtitle (`lg`), and optional right chevron.",
    descriptionZh:
      "基于 `nsh/base` `Toggle` 封装，支持 `" + "`lg`" + "`（2×2 宽卡带副标题与箭头）与 `" + "`sm`" + "`（2×4 紧凑方块）两种形态，激活态自动保证 WCAG AA 文字对比度。",
    tokens: ["primary", "primary-foreground", "secondary"],
    props: [
      { name: "size", type: "\"lg\" | \"sm\"", defaultValue: "\"sm\"", description: "`lg` horizontal card or `sm` compact vertical tile.", descriptionZh: "`lg` 横向控制卡或 `sm` 紧凑竖排磁贴。" },
      { name: "icon", type: "IconSource", description: "Required icon (`LucentIconName`, image, or JSX).", descriptionZh: "必填图标源。" },
      { name: "title", type: "string", description: "Primary tile label.", descriptionZh: "磁贴主标题。" },
      { name: "subtitle", type: "string", description: "Secondary live status text (shown in `lg` size).", descriptionZh: "实时副标题状态（`lg` 尺寸显示）。" },
      { name: "active", type: "boolean", defaultValue: "false", description: "Controlled toggled on/off state.", descriptionZh: "受控激活状态。" },
      { name: "showChevron", type: "boolean", defaultValue: "true", description: "Show trailing disclosure chevron in `lg` size.", descriptionZh: "在 `lg` 尺寸右侧显示展开箭头。" },
      { name: "onChange", type: "(active: boolean) => void", description: "Toggle change callback.", descriptionZh: "开关状态变化回调。" },
    ],
    code: `import { signal } from "nsh";
import { QuickTile } from "lucent-nsh/shell";

const wifi = signal(true);

<QuickTile
  size="lg"
  icon="wifi"
  title="Wi-Fi"
  subtitle={wifi() ? "Studio 6E" : "Off"}
  active={wifi()}
  showChevron
  onChange={(next) => wifi.set(next)}
/>`,
  },
  {
    slug: "pill-slider",
    name: "PillSlider",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/pill-slider.tsx",
    summary: "38pt thick macOS Control Center capsule slider with icon, fractional step precision, and keyboard a11y.",
    summaryZh: "38pt 粗胶囊控制中心滑块，内置图标、小数步长量化与完整键盘无障碍。",
    description:
      "Wraps `nsh/base` `Slider` in a thick tactile frosted capsule track with leading `IconSource`, live percentage readout, and clean decimal quantization for fractional steps (e.g. `step={0.1}`).",
    descriptionZh:
      "基于 `nsh/base` `Slider` 封装的 38pt 粗胶囊滑块，支持 `IconSource` 前置图标、百分比读数与小数步长防浮点误差量化。",
    tokens: ["slider-track", "slider-range", "radius-xl"],
    props: [
      { name: "value", type: "number", description: "Current slider value within `[min, max]`.", descriptionZh: "当前数值（范围 `[min, max]`）。" },
      { name: "min", type: "number", defaultValue: "0", description: "Minimum value.", descriptionZh: "最小值。" },
      { name: "max", type: "number", defaultValue: "100", description: "Maximum value.", descriptionZh: "最大值。" },
      { name: "step", type: "number", defaultValue: "1", description: "Step increment (supports decimals like `0.1`).", descriptionZh: "步长（支持小数如 `0.1`）。" },
      { name: "icon", type: "IconSource", description: "Required leading icon inside the filled capsule.", descriptionZh: "必填前置图标。" },
      { name: "accessibilityLabel", type: "string", description: "Required screen-reader label.", descriptionZh: "必填无障碍名称。" },
      { name: "onChange", type: "(value: number) => void", description: "Value change callback.", descriptionZh: "数值变化回调。" },
      { name: "showPercentage", type: "boolean", defaultValue: "true", description: "Display live percentage readout at right edge.", descriptionZh: "是否在右侧显示百分比读数。" },
    ],
    code: `import { signal } from "nsh";
import { PillSlider } from "lucent-nsh/shell";

const brightness = signal(76);

<PillSlider
  icon="sun"
  accessibilityLabel="Display brightness"
  value={brightness()}
  min={0}
  max={100}
  onChange={(v) => brightness.set(v)}
/>`,
  },
  {
    slug: "telemetry",
    name: "TelemetryRing, Sparkline & ActivityHeatmap",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/telemetry.tsx",
    summary: "2D Canvas concentric progress rings (`0..1`), live sparkline waveforms, and 7-day activity heatmaps.",
    summaryZh: "基于原生 2D Canvas 的单/双同心圆环（`0..1`）、实时波形微图与 7 日活跃度热力条。",
    description:
      "Zero-dependency native `<Canvas>` telemetry widgets designed for taskbar islands and dashboards: `TelemetryRing` supports single or concentric dual arcs (`value` and `innerValue` in `0..1`), `Sparkline` renders live series (`values`), and `ActivityHeatmap` paints 0..4 intensity cells (`levels`).",
    descriptionZh:
      "零第三方图表依赖的原生 2D Canvas 遥测三件套：`TelemetryRing` 支持单环/双环（`value` 与 `innerValue` 取值 `0..1`），`Sparkline` 绘制波形序列（`values`），`ActivityHeatmap` 绘制 0..4 级热力方格（`levels`）。",
    tokens: ["chart-1", "chart-2", "chart-3", "primary"],
    props: [
      { name: "value", type: "number", description: "`TelemetryRing` outer ring fraction (`0..1`).", descriptionZh: "`TelemetryRing` 外环进度比例（`0..1`）。" },
      { name: "innerValue", type: "number", description: "`TelemetryRing` optional concentric inner ring fraction (`0..1`).", descriptionZh: "`TelemetryRing` 可选内环比例（`0..1`，如 AI 周/日双配额）。" },
      { name: "size", type: "number", defaultValue: "22", description: "`TelemetryRing` diameter in points.", descriptionZh: "`TelemetryRing` 直径（pt）。" },
      { name: "tone", type: "\"accent\" | \"good\" | \"warn\" | \"bad\"", defaultValue: "\"accent\"", description: "`TelemetryRing` semantic stroke color.", descriptionZh: "`TelemetryRing` 语义色档位。" },
      { name: "values", type: "readonly number[]", description: "`Sparkline` normalized waveform points (`0..100`).", descriptionZh: "`Sparkline` 波形数组（`0..100`）。" },
      { name: "levels", type: "readonly number[]", description: "`ActivityHeatmap` intensity levels (`0..4`) per day cell.", descriptionZh: "`ActivityHeatmap` 每日活跃等级数组（`0..4`）。" },
    ],
    code: `import { View } from "nsh";
import { ActivityHeatmap, Sparkline, TelemetryRing } from "lucent-nsh/shell";

<View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
  <TelemetryRing value={0.68} innerValue={0.42} size={44} tone="accent" />
  <Sparkline values={[28, 42, 39, 64, 58, 76, 68]} width={110} height={32} />
  <ActivityHeatmap levels={[1, 3, 2, 4, 3, 0, 2]} />
</View>`,
  },
  {
    slug: "media-card",
    name: "MediaCard",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/media-card.tsx",
    summary: "Album-hue contextual-tinted now-playing glass card with interactive scrubber & transport controls.",
    summaryZh: "按专辑封面 `artworkHue` 自动进行局部环境微染的毛玻璃音乐播放卡片。",
    description:
      "Combines `ContextTintCard` with WCAG-verified artwork-accent scrubber (`nsh/base` `Slider`) and prev/play-pause/next transport buttons.",
    descriptionZh:
      "结合 `ContextTintCard`、专辑主色进度条与播放控制按钮，让专辑氛围色彩渗透卡片的同时保持标题和进度时间戳清晰可读。",
    tokens: ["card", "primary", "foreground"],
    props: [
      { name: "track", type: "MediaTrack", description: "`{ title, artist, durationSec, artworkHue, artworkGradient }`.", descriptionZh: "曲目对象（含标题、歌手、总时长秒、封面主色相与渐变）。" },
      { name: "elapsedSec", type: "number", description: "Current playback position in seconds.", descriptionZh: "当前已播放秒数。" },
      { name: "playing", type: "boolean", description: "Whether playback is active.", descriptionZh: "当前播放/暂停状态。" },
      { name: "onTogglePlay", type: "() => void", description: "Required play/pause button callback.", descriptionZh: "必填播放/暂停切换回调。" },
      { name: "onSeek", type: "(seconds: number) => void", description: "Optional scrub seek handler.", descriptionZh: "可选拖动进度条回调。" },
      { name: "onPrev / onNext", type: "() => void", description: "Optional previous/next track handlers.", descriptionZh: "可选上一首/下一首回调。" },
    ],
    code: `import { signal } from "nsh";
import { MediaCard } from "lucent-nsh/shell";

const playing = signal(true);
const elapsed = signal(132);

<MediaCard
  playing={playing()}
  elapsedSec={elapsed()}
  onTogglePlay={() => playing.set(!playing())}
  onSeek={(sec) => elapsed.set(sec)}
  track={{
    title: "Northern Lights",
    artist: "The Quiet Hours",
    durationSec: 224,
    artworkHue: 36,
    artworkGradient: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
  }}
/>`,
  },
  {
    slug: "keycap-bar",
    name: "KeycapBar",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/keycap-bar.tsx",
    summary: "Compact keyboard shortcut hint footer (`[Enter] Paste · [Ctrl+P] Keep · [Esc] Close`).",
    summaryZh: "轻量桌面快捷键提示底栏（如 `[Enter] Paste · [Ctrl+P] Keep · [Esc] Close`）。",
    description:
      "Zero-dependency footer bar for launchers, clipboard managers, and command palettes showing styled keycaps paired with action labels and an optional trailing status readout.",
    descriptionZh:
      "面向启动器、剪贴板和命令面板的零依赖快捷键底栏，展示键帽提示与右侧可选状态文本。",
    tokens: ["kbd", "border", "muted-foreground"],
    props: [
      { name: "hints", type: "readonly KeycapHint[]", description: "Array of `{ keys: string; label: string }` shortcut hints.", descriptionZh: "快捷键列表（每项含 `keys` 与 `label`）。" },
      { name: "trailing", type: "string", description: "Optional right-aligned status label (e.g. item count).", descriptionZh: "可选右侧状态文本（如条目计数）。" },
    ],
    code: `import { KeycapBar } from "lucent-nsh/shell";

<KeycapBar
  hints={[
    { keys: "Enter", label: "Paste" },
    { keys: "Ctrl + P", label: "Pin" },
    { keys: "Esc", label: "Close" },
  ]}
  trailing="14 clips"
/>`,
  },
  {
    slug: "week-calendar",
    name: "WeekCalendar & AgendaRow",
    category: "shell",
    packagePath: "lucent-nsh/shell",
    sourceFile: "packages/shell/week-strip.tsx",
    summary: "Compact desktop 7-day calendar strip with event dots, week navigation, and dismissible agenda rows.",
    summaryZh: "紧凑桌面 7 日周历条（含日程圆点与切周箭头）以及可关闭的日程条 `AgendaRow`。",
    description:
      "Built for desktop HUDs and HomeHub dashboards: `WeekCalendar` renders a 7-column selectable day strip with tabular numerals and optional localized `dayLabels`, paired with `AgendaRow` items featuring a 3pt vertical accent bar.",
    descriptionZh:
      "专为桌面中控台设计的轻量周历与日程条：`WeekCalendar` 支持选中高亮、事件提示点与多语言星期名；`AgendaRow` 提供 3pt 主题竖条、等宽时间与快捷关闭。",
    tokens: ["primary", "accent", "muted-foreground"],
    props: [
      { name: "monthLabel", type: "string", description: "`WeekCalendar` heading (e.g. `April 2026`).", descriptionZh: "`WeekCalendar` 月份标题。" },
      { name: "days", type: "readonly WeekDayCell[]", description: "7 day cells (`{ day, label, eventDots? }`).", descriptionZh: "7 天数据数组（含日期、标签与事件点数）。" },
      { name: "selectedDay", type: "number", description: "Currently selected day number.", descriptionZh: "当前选中的日期数字。" },
      { name: "onSelectDay", type: "(day: number) => void", description: "Day selection callback.", descriptionZh: "点击日期的回调。" },
      { name: "onPrevWeek / onNextWeek", type: "() => void", description: "Optional week navigation arrows.", descriptionZh: "可选上/下一周切换回调。" },
    ],
    code: `import { signal, View } from "nsh";
import { AgendaRow, WeekCalendar } from "lucent-nsh/shell";

const day = signal(15);

<View style={{ gap: 10 }}>
  <WeekCalendar
    monthLabel="May 2026"
    selectedDay={day()}
    onSelectDay={(d) => day.set(d)}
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
  <AgendaRow time="14:00" title="Design Review" location="Studio B" />
</View>`,
  },

  // ---- RECIPES ----
  {
    slug: "quick-settings-panel",
    name: "QuickSettingsPanel",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/quick-settings.tsx",
    badge: "Recipe",
    summary: "Complete Control Center recipe combining 2×2 QuickTile, Brightness/Volume PillSliders, and 2×4 toggles.",
    summaryZh: "融合 2×2 大磁贴、亮度/音量粗胶囊滑块、2×4 小开关与电量底栏的完整控制中心配方。",
    description:
      "Demonstrates how Lucent's desktop shell widgets (`QuickTile`, `PillSlider`) and official `nsh-ui` `Button` compose cleanly inside a single frosted `<GlassSurface>`, including live Dark Mode and Calm Motion toggles.",
    descriptionZh:
      "展示 `QuickTile`、`PillSlider` 与官方 `nsh-ui` 按钮在单个 `<GlassSurface>` 中的真实协同，内置实时的明暗切换与低动效开关。",
    tokens: ["card", "primary", "slider-range", "switch-checked"],
    supportsPlatformSim: true,
    props: [
      { name: "onNotify", type: "(message: string) => void", description: "Optional toast/status notification callback.", descriptionZh: "可选状态提示回调（触发通知反馈）。" },
    ],
    code: `import { QuickSettingsPanel } from "lucent-nsh/recipes";

<QuickSettingsPanel onNotify={(msg) => console.log(msg)} />`,
  },
  {
    slug: "launcher-palette",
    name: "LauncherPalette",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/launcher-palette.tsx",
    badge: "Recipe",
    summary: "Raycast / Start-menu style frosted launcher with fuzzy app filtering and safe inline math evaluator.",
    summaryZh: "Raycast / 开始菜单风格毛玻璃启动器，支持应用过滤与无 `eval` 安全四则表达式计算。",
    description:
      "Built on `GlassSurface` + `nsh-ui` (`InputGroup`, `Input`, `Avatar`, `Button`) + safe `evaluateSimpleArithmetic()` math bar. Pass an `apps` array (`LauncherApp[]`) and handle `onLaunchApp`.",
    descriptionZh:
      "结合 `GlassSurface` 与 `nsh-ui`（`InputGroup`/`Input`/`Avatar`/`Button`）以及安全算术引擎，输入如 `(128 * 3) / 4` 即时显示结果。",
    tokens: ["dialog", "input-background", "kbd", "primary"],
    supportsPlatformSim: true,
    props: [
      { name: "apps", type: "readonly LauncherApp[]", description: "Required searchable app items (`{ id, name, icon, pinned? }`).", descriptionZh: "必填可检索的应用列表（每项含 `id`/`name`/`icon`/`pinned`）。" },
      { name: "userName", type: "string", defaultValue: "\"Ada Nowak\"", description: "Footer account display name.", descriptionZh: "底部账户名称。" },
      { name: "onLaunchApp", type: "(app: LauncherApp) => void", description: "Called when an app item is launched.", descriptionZh: "启动应用回调。" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional notification callback.", descriptionZh: "可选消息通知回调。" },
    ],
    code: `import { LauncherPalette } from "lucent-nsh/recipes";

<LauncherPalette
  userName="Ada Lovelace"
  apps={[
    { id: "notepad", name: "Notes", icon: "notepad", pinned: true },
    { id: "terminal", name: "Terminal", icon: "terminal", pinned: true },
    { id: "explorer", name: "Files", icon: "explorer", pinned: true },
  ]}
  onLaunchApp={(app) => console.log("Launched", app.name)}
/>`,
  },
  {
    slug: "home-hub",
    name: "HomeHub",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/home-hub.tsx",
    badge: "Recipe",
    summary: "Multi-widget desktop dashboard combining clock, WeekCalendar, Agenda, MediaCard, Stash, and Todos.",
    summaryZh: "集成问候时钟、周历、日程、专辑染色音乐卡、速记与待办清单的毛玻璃桌面中控台配方。",
    description:
      "Full desktop HUD composition pairing Lucent `GlassSurface`, `WeekCalendar`, `AgendaRow`, and `MediaCard` with `nsh-ui` `Checkbox`, `InputGroup`, `Button`, and `Badge`.",
    descriptionZh:
      "完整桌面级 HUD 示范，展示多卡片层级自动防双重模糊与 `nsh-ui` 复选框、输入框、按钮的深度融合。",
    tokens: ["card", "primary", "chart-1", "muted-foreground"],
    props: [
      { name: "greeting", type: "string", defaultValue: "\"Good afternoon, Ada\"", description: "Header greeting text.", descriptionZh: "顶部问候标题。" },
      { name: "dateLabel", type: "string", description: "Optional formatted date string.", descriptionZh: "可选日期副标题。" },
      { name: "clockLabel", type: "string", description: "Optional formatted clock string.", descriptionZh: "可选时钟读数。" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional status toast callback.", descriptionZh: "可选操作提示回调。" },
    ],
    code: `import { HomeHub } from "lucent-nsh/recipes";

<HomeHub greeting="Good evening, Designer" onNotify={(msg) => console.log(msg)} />`,
  },
  {
    slug: "clipboard-split",
    name: "ClipboardSplit",
    category: "recipes",
    packagePath: "lucent-nsh/recipes",
    sourceFile: "packages/recipes/clipboard-split.tsx",
    badge: "Recipe",
    summary: "Master-detail clipboard history (`Win+V`) split panel with category tabs, pin toggle, and KeycapBar.",
    summaryZh: "`Win+V` 风格毛玻璃剪贴板主从分栏配方，含分类筛选、搜索、置顶、色块预览与快捷键底栏。",
    description:
      "Composes `GlassSurface` + `KeycapBar` with official `nsh-ui` `Tabs`, `InputGroup`, `Badge`, and `Button` into a searchable desktop clipboard history workflow.",
    descriptionZh:
      "融合 `GlassSurface`、`KeycapBar` 与官方 `nsh-ui` `Tabs`、`InputGroup`、`Badge`、`Button`，支持全文检索、文本/图片/文件分类切换与一键粘贴。",
    tokens: ["card", "input-background", "kbd", "primary"],
    props: [
      { name: "onPaste", type: "(item: ClipItem) => void", description: "Called when user pastes the selected clip.", descriptionZh: "点击粘贴当前剪贴条目的回调。" },
      { name: "onNotify", type: "(message: string) => void", description: "Optional status notification callback.", descriptionZh: "可选状态提示回调。" },
    ],
    code: `import { ClipboardSplit } from "lucent-nsh/recipes";

<ClipboardSplit
  onPaste={(clip) => console.log("Pasted", clip.title)}
  onNotify={(msg) => console.log(msg)}
/>`,
  },
];

export function findComponent(slug: string): ComponentEntry | undefined {
  return COMPONENT_CATALOG.find((c) => c.slug === slug);
}
