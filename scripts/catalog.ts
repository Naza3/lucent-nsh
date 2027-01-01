/**
 * Canonical Lucent NSH Component & Recipe Catalog (Single Source of Truth).
 * Shared by the Astro website (`/components`, `/components/[slug]`, Home Wall),
 * the `/llms.txt` & `/llms-full.txt` generator, and the stdio MCP server (`mcp/server.mjs`).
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
    description: "HUD islands, dynamic pills, macOS-style docks, floating toolbars, quick tiles, and telemetry widgets.",
    descriptionZh: "任务栏浮岛、灵动胶囊、桌面 Dock、浮动工具条、快捷磁贴与遥测组件。",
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
    packagePath: "packages/glass",
    sourceFile: "packages/glass/provider.tsx",
    badge: "Core",
    summary: "Root theme, frosted-glass material, effects, and live nsh-ui setTheme() sync provider.",
    summaryZh: "根级主题、毛玻璃材质、特效默认配置与 nsh-ui setTheme() 实时同步容器。",
    description:
      "Accepts either granular props (`seedHue`, `surfaceStyle`, `glass`, `effects`), a full exported unified `theme` JSON (`LucentThemeFile`), or a compact Base62 `look` short code (`l...`). Whenever hue, blur, density, or motion changes, it dynamically recomputes WCAG-verified palettes and pushes `cssVars` to NSH via `setTheme()` so all 55 `nsh-ui` components stay synchronized.",
    descriptionZh:
      "同时支持细粒度属性（`seedHue` / `surfaceStyle` / `glass` / `effects`）、完整导出的统一 `theme.json`（`LucentThemeFile`）以及官网短码 `look=\"l...\"`。任意参数变化时自动计算 WCAG 安全色板并调用 NSH `setTheme()`，让 55 个 `nsh-ui` 组件与毛玻璃表面完全同频。",
    tokens: ["background", "foreground", "primary", "card", "menu-backdrop-blur", "radius", "duration", "scale-active"],
    supportsPlatformSim: true,
    props: [
      { name: "theme", type: "LucentThemeFile", description: "Unified theme.json including cssVars + lucent material & effects.", descriptionZh: "统一导出的 theme.json（含 cssVars + lucent 材质与特效配置）。" },
      { name: "look", type: "string", description: "Base62 short code (`l...`) or shared Studio URL.", descriptionZh: "Theme Studio Base62 短码（`l...`）或分享链接。" },
      { name: "seedHue", type: "number | \"system\"", defaultValue: "250", description: "0..360° hue seed or live OS accentColor() tracking.", descriptionZh: "0..360° 壁纸主色相，或设为 \"system\" 跟随系统强调色。" },
      { name: "surfaceStyle", type: "\"glass\" | \"solid\" | \"contrast\"", defaultValue: "\"glass\"", description: "Global surface material tier.", descriptionZh: "全局表面材质档位（毛玻璃 / 纯色 / 高对比 AAA）。" },
      { name: "glass", type: "Partial<LucentGlassConfig>", description: "Override blurPx, saturate, liquidVariant, tintDensity, specularRim.", descriptionZh: "细粒度覆盖模糊半径、饱和度、Liquid 变体、透光浓度与高光棱线。" },
      { name: "syncHostTheme", type: "boolean", defaultValue: "true", description: "Auto-push cssVars to NSH setTheme() for nsh-ui parity.", descriptionZh: "是否自动同步 cssVars 到 NSH 全局主题（驱动 nsh-ui）。" },
    ],
    code: `import { LucentProvider, GlassSurface, AuroraBackdrop } from "./packages/index.ts";
import { Button, Switch } from "nsh-ui";

export function App() {
  return (
    <LucentProvider look="l86MFOaIJU" mode="system">
      <AuroraBackdrop class="p-8 items-center justify-center">
        <GlassSurface radius="panel" padding={24} class="gap-4 max-w-md">
          <Text class="text-lg font-semibold text-foreground">Lucent × nsh-ui</Text>
          <View class="flex-row items-center gap-3">
            <Button>Launch Action</Button>
            <Switch defaultChecked />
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
    packagePath: "packages/glass",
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
      { name: "interactive", type: "boolean", defaultValue: "false", description: "Enables Apple Liquid Glass interactive swell & specular response.", descriptionZh: "开启 Apple Liquid Glass 交互态膨胀与折射高光。" },
      { name: "allowNestedBlur", type: "boolean", defaultValue: "false", description: "Opt out of automatic nested-blur downgrade.", descriptionZh: "强制允许在毛玻璃父级内部继续叠加模糊（默认自动防重）。" },
      { name: "materialOverride", type: "ResolvedMaterialTier", description: "Force a specific tier for testing or showcases.", descriptionZh: "强制指定渲染档位，便于调试与对比演示。" },
    ],
    code: `import { GlassSurface } from "./packages/glass/index.ts";

<GlassSurface surfaceRole="floating" radius="panel" padding={20} interactive>
  <Text class="text-base font-semibold text-foreground">Outer Frosted Panel</Text>
  {/* Inner GlassSurface auto-downgrades to crisp translucent card (no double blur!) */}
  <GlassSurface radius="card" padding={14} class="mt-3">
    <Text class="text-sm text-muted-foreground">Auto-downgraded nested layer</Text>
  </GlassSurface>
</GlassSurface>`,
  },
  {
    slug: "use-glass-style",
    name: "useGlassStyle",
    category: "interop",
    packagePath: "packages/glass",
    sourceFile: "packages/glass/glass-surface.tsx",
    badge: "nsh-ui",
    summary: "Reactive hook that injects Lucent native glass directly into any nsh-ui component.",
    summaryZh: "一行 Hook 将原生跨平台毛玻璃直接注入任意官方 nsh-ui 组件。",
    description:
      "Computes a memoized `ResolvedGlassSpec` (`style`, `tier`, `windowsBackdrop`, `macosBackdrop`) synchronized to `LucentProvider` and `GlassDepthContext`. Pass `glass().style` straight into `nsh-ui`'s `<DialogContent>`, `<Card>`, `<PopoverContent>`, or `<SheetContent>` without wrapper bloat.",
    descriptionZh:
      "返回响应式 `ResolvedGlassSpec`（含 `style`、`tier` 及平台原生 `backdrop` 对象），可直接传入官方 `nsh-ui` 的 `<DialogContent>`、`<Card>`、`<PopoverContent>`、`<SheetContent>`，零额外嵌套层级。",
    tokens: ["dialog", "popover", "card", "menu-backdrop-blur"],
    supportsPlatformSim: true,
    props: [
      { name: "role", type: "GlassRole", defaultValue: "\"floating\"", description: "Target glass surface role.", descriptionZh: "表面角色，影响平台材质策略。" },
      { name: "radius", type: "GlassRadiusPreset", defaultValue: "\"panel\"", description: "Corner radius preset or numeric px.", descriptionZh: "圆角预设或像素值。" },
      { name: "interactive", type: "boolean", defaultValue: "false", description: "Interactive Liquid Glass swell mode.", descriptionZh: "启用交互式 Liquid Glass 响应。" },
    ],
    code: `import { useGlassStyle } from "./packages/glass/index.ts";
import { Card, CardHeader, CardTitle, CardContent, Button } from "nsh-ui";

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
    packagePath: "packages/glass",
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
      { name: "surfaceStyle", type: "LucentSurfaceStyle", description: "Override glass / solid / contrast locally.", descriptionZh: "局部切换毛玻璃 / 纯色 / 高对比。" },
      { name: "glass", type: "Partial<LucentGlassConfig>", description: "Scoped blurPx / saturate / liquidVariant patch.", descriptionZh: "局部覆盖模糊半径、饱和度或 Liquid 变体。" },
    ],
    code: `import { LucentThemeScope, useLucentScopeTokens, GlassSurface } from "./packages/glass/index.ts";
import { ThemeScope, Button } from "nsh-ui";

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
    packagePath: "packages/glass",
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
    code: `<GlassSurface radius="panel" padding={16}>
  <ContextTintCard hue={36} padding={14}>
    <Text class="font-medium text-foreground">Now Playing · Warm Amber Wash</Text>
  </ContextTintCard>
</GlassSurface>`,
  },
  {
    slug: "lucent-window",
    name: "LucentWindow",
    category: "glass",
    packagePath: "packages/glass",
    sourceFile: "packages/glass/lucent-window.tsx",
    summary: "Frameless desktop window helper preconfigured for native behind-window translucency.",
    summaryZh: "预置透明标题栏与跨平台窗口级毛玻璃配置的无边框桌面窗口容器。",
    description:
      "Configures transparent window backgrounds, native macOS titlebar integration, and Windows 11 backdrop hooks so floating launchers, HUDs, and companion utilities render without opaque rectangular frames.",
    descriptionZh:
      "一键配置透明窗口画布、macOS 无缝标题栏与 Win11 窗口级模糊钩子，让启动器、桌面浮岛和工具窗口摆脱硬边黑框。",
    tokens: ["background", "radius-xl"],
    props: [
      { name: "title", type: "string", description: "Window title metadata.", descriptionZh: "窗口标题。" },
      { name: "transparent", type: "boolean", defaultValue: "true", description: "Enable transparent compositor surface.", descriptionZh: "启用透明窗口合成层。" },
    ],
    code: `import { LucentWindow, GlassSurface } from "./packages/glass/index.ts";

<LucentWindow title="Lucent Command HUD">
  <GlassSurface surfaceRole="behind-window" radius="panel" padding={20}>
    <Text>Transparent Native Window</Text>
  </GlassSurface>
</LucentWindow>`,
  },
  {
    slug: "backdrop-wallpaper",
    name: "BackdropWallpaper",
    category: "glass",
    packagePath: "packages/glass",
    sourceFile: "packages/glass/wallpaper.tsx",
    summary: "Hue-reactive multi-orb diffuse mesh backdrop synchronized with LucentProvider.",
    summaryZh: "与 LucentProvider 360° 色相实时联动的弥散多光球壁纸容器。",
    description:
      "Uses `deriveBackdropMesh()` to synthesize harmonious dark-mode deep aurora orbs or light-mode pastel atmospheric washes directly from `seedHue`. Automatically collapses to solid high-contrast background in `contrast` mode.",
    descriptionZh:
      "基于 `deriveBackdropMesh()` 从 `seedHue` 动态生成暗色深邃极光或亮色柔和云雾背景，在高对比模式下自动收束为纯色无干扰底色。",
    tokens: ["background", "primary"],
    props: [
      { name: "seedHue", type: "number", description: "Optional hue override (defaults to LucentProvider).", descriptionZh: "可选色相覆盖（默认跟随 LucentProvider）。" },
      { name: "intensity", type: "\"subtle\" | \"balanced\" | \"vivid\"", defaultValue: "\"balanced\"", description: "Orb saturation and alpha strength.", descriptionZh: "弥散光球饱和度与通透强度。" },
    ],
    code: `<BackdropWallpaper intensity="vivid" class="flex-1 p-6">
  <GlassSurface radius="panel" padding={20}>
    <Text>Frosted Glass Over Dynamic Mesh</Text>
  </GlassSurface>
</BackdropWallpaper>`,
  },

  // ---- VISUAL EFFECTS ----
  {
    slug: "spotlight-card",
    name: "SpotlightCard",
    category: "effects",
    packagePath: "packages/effects",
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
      { name: "spotlightOpacity", type: "number", defaultValue: "0.24", description: "Peak sheen opacity (0.05..0.6).", descriptionZh: "高光峰值透明度（0.05..0.6）。" },
      { name: "disableSpotlight", type: "boolean", defaultValue: "false", description: "Disable glare while keeping glass surface.", descriptionZh: "仅关闭追光并保留毛玻璃表面。" },
    ],
    code: `import { SpotlightCard } from "./packages/effects/index.ts";

<SpotlightCard radius="card" padding={20} spotlightRadius={240}>
  <Text class="text-base font-semibold text-foreground">Interactive Specular Glare</Text>
  <Text class="text-sm text-muted-foreground mt-1">
    Move your pointer across this frosted card.
  </Text>
</SpotlightCard>`,
  },
  {
    slug: "border-beam",
    name: "BorderBeam",
    category: "effects",
    packagePath: "packages/effects",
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
    code: `import { BorderBeam } from "./packages/effects/index.ts";

<BorderBeam radius="card" durationMs={4200} borderWidth={1.5}>
  <View class="p-5 gap-2">
    <Text class="text-sm font-semibold text-foreground">AI Command Ready</Text>
    <Text class="text-xs text-muted-foreground">Zero-JS-timer UI-thread border beam</Text>
  </View>
</BorderBeam>`,
  },
  {
    slug: "aurora-backdrop",
    name: "AuroraBackdrop",
    category: "effects",
    packagePath: "packages/effects",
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
      { name: "seedHue", type: "number", description: "Override aurora hue seed.", descriptionZh: "覆盖极光主色相。" },
      { name: "intensity", type: "\"subtle\" | \"balanced\" | \"vivid\"", defaultValue: "\"balanced\"", description: "Visual vibrancy tier.", descriptionZh: "极光色彩鲜艳度档位。" },
      { name: "animated", type: "boolean", defaultValue: "true", description: "Enable 15Hz breathing sheen.", descriptionZh: "开启 15Hz 呼吸光晕动画。" },
    ],
    code: `import { AuroraBackdrop } from "./packages/effects/index.ts";

<AuroraBackdrop intensity="balanced" animated>
  <GlassSurface radius="panel" padding={24}>
    <Text>Hero Canvas Over Live Aurora</Text>
  </GlassSurface>
</AuroraBackdrop>`,
  },
  {
    slug: "tactile",
    name: "Tactile",
    category: "effects",
    packagePath: "packages/effects",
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
    ],
    code: `import { Tactile } from "./packages/effects/index.ts";

<Tactile pressScale={0.94} hoverLift={-2} onPress={() => console.log("pressed")}>
  <GlassSurface radius="pill" padding={12}>
    <Text class="text-sm font-medium">Tactile Glass Pill</Text>
  </GlassSurface>
</Tactile>`,
  },

  // ---- DESKTOP SHELL ----
  {
    slug: "island-bar",
    name: "IslandBar & GlassIsland",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/island-bar.tsx",
    badge: "Shell",
    summary: "Floating desktop taskbar / HUD status bar composed of behind-window glass islands.",
    summaryZh: "由窗口级毛玻璃浮岛组成的悬浮桌面任务栏与状态 HUD。",
    description:
      "Renders left, center, and right glass islands using `surfaceRole=\"island\"` (Win11 HostBackdropBrush / macOS behindWindow / Liquid Glass) with generous hit targets and spring hover lift.",
    descriptionZh:
      "采用 `surfaceRole=\"island\"` 打造左/中/右三段式桌面悬浮岛，支持跨平台窗口后方模糊与微抬悬浮反馈。",
    tokens: ["card", "border", "radius-xl"],
    supportsPlatformSim: true,
    props: [
      { name: "left", type: "JSX.Element", description: "Left island slot (app switcher / workspace).", descriptionZh: "左侧浮岛插槽。" },
      { name: "center", type: "JSX.Element", description: "Center island slot (clock / dynamic pill).", descriptionZh: "居中浮岛插槽（时钟 / 灵动胶囊）。" },
      { name: "right", type: "JSX.Element", description: "Right island slot (system tray / telemetry).", descriptionZh: "右侧浮岛插槽（系统托盘 / 遥测）。" },
    ],
    code: `import { IslandBar, GlassIsland } from "./packages/shell/index.ts";

<IslandBar
  left={<GlassIsland><Text>Workspace 1</Text></GlassIsland>}
  center={<GlassIsland><Text class="font-semibold">14:28</Text></GlassIsland>}
  right={<GlassIsland><Text>Wi-Fi · 94%</Text></GlassIsland>}
/>`,
  },
  {
    slug: "dynamic-pill",
    name: "DynamicPill",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/dynamic-pill.tsx",
    summary: "Expandable live-activity capsule that morphs smoothly into a floating glass drawer.",
    summaryZh: "可平滑展开为悬浮毛玻璃面板的灵动实时活动胶囊。",
    description:
      "Inspired by Dynamic Island and modern desktop status pills. Displays a compact live badge (timer, music, build status) and expands into a rich glass panel on click.",
    descriptionZh:
      "紧凑态展示实时活动（计时、音乐、构建进度），点击后平滑展开为承载操作按钮的毛玻璃浮层面板。",
    tokens: ["primary", "card", "radius-xl"],
    props: [
      { name: "expanded", type: "boolean", description: "Controlled open state.", descriptionZh: "受控展开状态。" },
      { name: "onToggle", type: "(next: boolean) => void", description: "Called when toggled.", descriptionZh: "切换展开态回调。" },
    ],
    code: `import { DynamicPill, DynamicPillTrigger, DynamicPillPanel } from "./packages/shell/index.ts";

<DynamicPill>
  <DynamicPillTrigger>
    <Text class="text-xs font-medium">● Building release · 84%</Text>
  </DynamicPillTrigger>
  <DynamicPillPanel>
    <Text class="text-xs text-muted-foreground">32 targets compiled in 4.2s</Text>
  </DynamicPillPanel>
</DynamicPill>`,
  },
  {
    slug: "dock-bar",
    name: "DockBar",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/dock-bar.tsx",
    summary: "Translucent floating application dock with running indicators and active spring magnification.",
    summaryZh: "带运行指示点与悬浮放大反馈的毛玻璃桌面应用 Dock 栏。",
    description:
      "Renders a horizontal frosted capsule of app launchers with running dots, tooltip hints, badge counters, and smooth hover lift.",
    descriptionZh:
      "横向悬浮毛玻璃应用托盘，内置运行中指示圆点、悬浮上抬反馈与未读角标。",
    tokens: ["primary", "card", "radius-xl"],
    props: [
      { name: "items", type: "DockAppItem[]", description: "Array of dock app entries.", descriptionZh: "应用列表配置。" },
      { name: "activeId", type: "string", description: "Currently focused app ID.", descriptionZh: "当前激活应用 ID。" },
    ],
    code: `import { DockBar } from "./packages/shell/index.ts";

<DockBar
  activeId="studio"
  items={[
    { id: "home", label: "Hub", icon: "home", running: true },
    { id: "studio", label: "Studio", icon: "palette", running: true },
    { id: "terminal", label: "Terminal", icon: "terminal" },
  ]}
/>`,
  },
  {
    slug: "floating-toolbar",
    name: "FloatingToolbar",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/floating-toolbar.tsx",
    badge: "New",
    summary: "macOS 26 / VisionOS-style floating pill glass toolbar for canvas & editor actions.",
    summaryZh: "macOS 26 / VisionOS 风格悬浮胶囊毛玻璃工具栏，适用于画布与编辑器。",
    description:
      "Pairs `GlassSurface` (`radius=\"pill\"`) with tactile icon/text tool buttons, active pill highlights, and hairline separators.",
    descriptionZh:
      "基于 `GlassSurface`（`radius=\"pill\"`）构建的悬浮工具条，内置选中态高亮、触感按钮与极细分隔线。",
    tokens: ["primary", "accent", "border"],
    props: [
      { name: "orientation", type: "\"horizontal\" | \"vertical\"", defaultValue: "\"horizontal\"", description: "Toolbar layout axis.", descriptionZh: "水平或垂直排布方向。" },
    ],
    code: `import { FloatingToolbar, FloatingToolbarItem, FloatingToolbarSeparator } from "./packages/shell/index.ts";

<FloatingToolbar>
  <FloatingToolbarItem active label="Select" />
  <FloatingToolbarItem label="Glass" />
  <FloatingToolbarSeparator />
  <FloatingToolbarItem label="Export" />
</FloatingToolbar>`,
  },
  {
    slug: "glass-sidebar",
    name: "GlassSidebar",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/glass-sidebar.tsx",
    badge: "New",
    summary: "Translucent desktop navigation rail with grouped sections, badges, and footer slot.",
    summaryZh: "带分组标题、计数徽章与底部插槽的桌面级毛玻璃侧边导航栏。",
    description:
      "Built on `GlassSurface` (`surfaceRole=\"behind-window\"`), designed to frame master-detail desktop apps, settings windows, and inspector workspaces.",
    descriptionZh:
      "基于 `surfaceRole=\"behind-window\"` 构建的桌面侧栏，原生融合窗口后方背景模糊，适合主从视图与工作台导航。",
    tokens: ["sidebar", "sidebar-accent", "sidebar-border"],
    supportsPlatformSim: true,
    props: [
      { name: "sections", type: "GlassSidebarSection[]", description: "Grouped navigation sections.", descriptionZh: "分组导航项配置。" },
      { name: "activeId", type: "string", description: "Active navigation item ID.", descriptionZh: "当前激活菜单项 ID。" },
      { name: "width", type: "number", defaultValue: "236", description: "Sidebar width in points.", descriptionZh: "侧栏宽度（pt）。" },
    ],
    code: `import { GlassSidebar } from "./packages/shell/index.ts";

<GlassSidebar
  activeId="glass"
  sections={[
    {
      title: "Engine",
      items: [
        { id: "glass", label: "Glass Surface", badge: "6 tiers" },
        { id: "effects", label: "Effects FX", badge: "4" },
      ],
    },
  ]}
/>`,
  },
  {
    slug: "quick-tile",
    name: "QuickTile",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/quick-tile.tsx",
    summary: "Control Center tactile toggle tile with active accent fill and status subtitle.",
    summaryZh: "控制中心风格的快捷开关磁贴，支持主色激活态与状态副标题。",
    description:
      "Two-state tactile tile used in Quick Settings panels (Wi-Fi, Bluetooth, Focus Mode, Dark Mode) with automatic WCAG-safe foreground switching on active fill.",
    descriptionZh:
      "用于快捷控制面板（Wi-Fi、蓝牙、专注模式等）的双态触感磁贴，激活态文字自动满足 WCAG AA 对比度。",
    tokens: ["primary", "primary-foreground", "secondary"],
    props: [
      { name: "label", type: "string", description: "Primary tile title.", descriptionZh: "磁贴主标题。" },
      { name: "sublabel", type: "string", description: "Secondary live status.", descriptionZh: "实时副标题状态。" },
      { name: "active", type: "boolean", description: "Toggled on/off state.", descriptionZh: "激活开关状态。" },
    ],
    code: `import { QuickTile } from "./packages/shell/index.ts";

<QuickTile label="Liquid Glass" sublabel="Regular · 36px" active onPress={() => {}} />`,
  },
  {
    slug: "pill-slider",
    name: "PillSlider",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/pill-slider.tsx",
    summary: "Thick macOS Control Center capsule slider for volume, brightness, and blur tuning.",
    summaryZh: "macOS 控制中心风格的粗胶囊滑块，适用于音量、亮度与模糊半径调节。",
    description:
      "Interactive horizontal capsule progress bar with leading icon, live percentage readout, and tactile drag/click response.",
    descriptionZh:
      "带前置图标与实时数值读数的粗胶囊交互滑块，支持点击与拖拽实时响应。",
    tokens: ["slider-track", "slider-range", "radius-xl"],
    props: [
      { name: "value", type: "number", description: "Current normalized value (0..100).", descriptionZh: "当前数值（0..100）。" },
      { name: "label", type: "string", description: "Accessible slider label.", descriptionZh: "滑块标签。" },
      { name: "onChange", type: "(v: number) => void", description: "Value change callback.", descriptionZh: "数值变更回调。" },
    ],
    code: `import { PillSlider } from "./packages/shell/index.ts";

<PillSlider label="Display Brightness" value={76} onChange={(v) => setBrightness(v)} />`,
  },
  {
    slug: "telemetry",
    name: "TelemetryRing & Sparkline",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/telemetry.tsx",
    summary: "Vector gauge rings, live sparklines, and activity heatmaps synchronized to chart tokens.",
    summaryZh: "与主题图表色阶联动的环形仪表、折线微图与活跃热力图。",
    description:
      "Zero-dependency SVG/vector HUD widgets designed to sit crisply on translucent glass panels with balanced stroke contrast.",
    descriptionZh:
      "零第三方图表库依赖的轻量矢量遥测组件，专为半透明毛玻璃背景优化描边清晰度。",
    tokens: ["chart-1", "chart-2", "chart-3", "primary"],
    props: [
      { name: "value", type: "number", description: "Gauge percentage (0..100).", descriptionZh: "进度百分比（0..100）。" },
      { name: "label", type: "string", description: "Metric title (e.g. CPU / GPU).", descriptionZh: "指标名称（如 CPU / GPU）。" },
    ],
    code: `import { TelemetryRing, Sparkline } from "./packages/shell/index.ts";

<View class="flex-row items-center gap-4">
  <TelemetryRing value={68} label="GPU" />
  <Sparkline points={[28, 42, 39, 64, 58, 76, 68]} />
</View>`,
  },
  {
    slug: "media-card",
    name: "MediaCard",
    category: "shell",
    packagePath: "packages/shell",
    sourceFile: "packages/shell/media-card.tsx",
    summary: "Album-hue contextual-tinted now-playing glass card with transport controls.",
    summaryZh: "自动提取专辑封面色相进行局部环境微染的毛玻璃音乐播放卡片。",
    description:
      "Combines `ContextTintCard` with WCAG-verified accent scrubber and playback buttons so artwork tints feel rich without breaking text contrast.",
    descriptionZh:
      "融合 `ContextTintCard` 与 WCAG 安全色板，让专辑封面色彩自然渗透卡片背景而不牺牲歌词/标题可读性。",
    tokens: ["card", "primary", "foreground"],
    props: [
      { name: "track", type: "MediaTrack", description: "Title, artist, artworkHue, and progress.", descriptionZh: "曲目信息与专辑封面主色相。" },
      { name: "playing", type: "boolean", description: "Playback state.", descriptionZh: "播放/暂停状态。" },
    ],
    code: `import { MediaCard } from "./packages/shell/index.ts";

<MediaCard
  playing
  track={{ title: "Midnight Refractive", artist: "Lucent FM", artworkHue: 36, progress: 0.62 }}
/>`,
  },

  // ---- RECIPES ----
  {
    slug: "quick-settings-panel",
    name: "QuickSettingsPanel",
    category: "recipes",
    packagePath: "packages/recipes",
    sourceFile: "packages/recipes/quick-settings.tsx",
    badge: "Recipe",
    summary: "Complete Control Center recipe combining QuickTile, PillSlider, MediaCard, and nsh-ui Switch.",
    summaryZh: "融合 QuickTile、PillSlider、MediaCard 与 nsh-ui Switch 的完整控制中心配方。",
    description:
      "Demonstrates how Lucent's desktop shell widgets and official `nsh-ui` form controls compose seamlessly inside a single frosted `<GlassSurface>`.",
    descriptionZh:
      "展示 Lucent 桌面壳组件与官方 `nsh-ui` 控件如何在同一个 `<GlassSurface>` 面板中无缝协同。",
    tokens: ["card", "primary", "slider-range", "switch-checked"],
    supportsPlatformSim: true,
    props: [
      { name: "onOpenStudio", type: "() => void", description: "Optional callback for theme shortcut.", descriptionZh: "快捷打开主题定制回调。" },
    ],
    code: `import { QuickSettingsPanel } from "./packages/recipes/index.ts";

<QuickSettingsPanel />`,
  },
  {
    slug: "launcher-palette",
    name: "LauncherPalette",
    category: "recipes",
    packagePath: "packages/recipes",
    sourceFile: "packages/recipes/launcher-palette.tsx",
    badge: "Recipe",
    summary: "Raycast / Spotlight-style frosted command launcher with built-in safe arithmetic evaluator.",
    summaryZh: "Raycast / Spotlight 风格毛玻璃命令启动器，内置安全四则表达式计算引擎。",
    description:
      "Built on `GlassSurface` + `BorderBeam` + `KeycapBar` + `nsh-ui` `Input` & `Badge`. Supports instant fuzzy app search and live math evaluation (e.g. `(128 * 3) / 4`) without `eval`.",
    descriptionZh:
      "融合 `GlassSurface`、`BorderBeam`、`KeycapBar` 与 `nsh-ui` 输入框，支持模糊命令检索与无 `eval` 的安全实时算术求解。",
    tokens: ["dialog", "input-background", "kbd", "primary"],
    supportsPlatformSim: true,
    props: [
      { name: "apps", type: "LauncherApp[]", description: "Searchable command & app items.", descriptionZh: "可检索的应用与命令列表。" },
      { name: "placeholder", type: "string", description: "Search input placeholder.", descriptionZh: "搜索框占位提示。" },
    ],
    code: `import { LauncherPalette } from "./packages/recipes/index.ts";

<LauncherPalette placeholder="Search apps, commands, or type 1920 / 16..." />`,
  },
  {
    slug: "home-hub",
    name: "HomeHub",
    category: "recipes",
    packagePath: "packages/recipes",
    sourceFile: "packages/recipes/home-hub.tsx",
    badge: "Recipe",
    summary: "Multi-widget desktop dashboard combining clock, WeekCalendar, Agenda, Telemetry, and Todos.",
    summaryZh: "集成时钟、周历、日程、系统遥测与待办清单的毛玻璃桌面中控台配方。",
    description:
      "Full desktop HUD composition pairing Lucent `GlassSurface`, `SpotlightCard`, `WeekCalendar`, and `TelemetryRing` with `nsh-ui` `Checkbox`, `Tabs`, and `Badge`.",
    descriptionZh:
      "完整桌面级 HUD 示例，展示多卡片层级自动防双重模糊与 `nsh-ui` 复选框、标签页的深度联动。",
    tokens: ["card", "primary", "chart-1", "muted-foreground"],
    props: [
      { name: "greeting", type: "string", description: "Header greeting text.", descriptionZh: "顶部问候标题。" },
    ],
    code: `import { HomeHub } from "./packages/recipes/index.ts";

<HomeHub greeting="Good evening, Designer" />`,
  },
];

export function findComponent(slug: string): ComponentEntry | undefined {
  return COMPONENT_CATALOG.find((c) => c.slug === slug);
}
