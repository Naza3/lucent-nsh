/**
 * Lucent Unified Theme & Frosted-Glass Studio Engine (Single Source of Truth).
 *
 * Pure TypeScript with zero NSH runtime dependencies so the exact same composition,
 * Base62 `?look=l...` codec, presets, and WCAG audit power:
 *   1. NSH Runtime (`<LucentProvider theme={} look={} />`, `<GlassSurface>`, `packages/effects/*`)
 *   2. Official Astro + Tailwind 4 Website (`website/`)
 *   3. Style Registry generator (`registry/*.json`)
 *   4. AI Agent MCP Server (`mcp/server.mjs`)
 */

import {
  clamp,
  compositeOver,
  contrastRatio,
  hexToRgb,
  normalizeHue,
  parseCssColorToRgba,
  type Rgb,
} from "./contrast.ts";
import {
  deriveHueAccent,
  deriveLucentPalette,
  type LucentBaseTone,
  type LucentColorMode,
  type LucentMotionPreset,
  type LucentRadiusScale,
  type LucentSurfaceStyle,
  type LucentTintDensity,
} from "./derive.ts";
import {
  buildNshUiThemeJson,
  diffNshThemeVars,
  ICON_LIBRARY_INDEX,
  type LucentButtonShape,
  type LucentIconLibrary,
  type LucentMenuAccent,
  type LucentMenuSurface,
  type NshThemeJson,
  type NshThemeTokenOverrides,
  type NshUiThemeOptions,
} from "./nsh-ui-bridge.ts";
import { LUCENT_MOTION } from "./tokens.ts";

export type LucentLiquidVariant = "regular" | "clear";
export type LucentNestedPolicy = "auto-downgrade" | "allow";
export type LucentDensity = "default" | "compact";
export type LucentFontId =
  | "system"
  | "geist"
  | "inter"
  | "figtree"
  | "humanist"
  | "serif"
  | "mono";
export type LucentPresetStyleId =
  | "lucent"
  | "liquid"
  | "frost"
  | "obsidian"
  | "soft"
  | "sharp"
  | "editorial"
  | "contrast";
export type LucentAccentPresetId =
  | "hue"
  | "lavender"
  | "blue"
  | "cyan"
  | "emerald"
  | "amber"
  | "rose"
  | "fuchsia"
  | "mono";
export type LucentChartSchemeId =
  | "semantic"
  | "match"
  | "triadic"
  | "ocean"
  | "emerald"
  | "sunset";
export type LucentRadiusPresetId = "style" | "none" | "sm" | "md" | "lg" | "pill";
export type LucentEffectsPackId = "full" | "subtle" | "spotlight" | "calm" | "none";

export interface LucentGlassConfig {
  readonly surfaceStyle: LucentSurfaceStyle;
  /** Apple Liquid Glass variant on macOS 26 / iOS 26 (`regular` vs translucent `clear`). */
  readonly liquidVariant: LucentLiquidVariant;
  /** Frosted backdrop blur radius in pixels for `within-blur` and `menu-backdrop-blur` (0..64). */
  readonly blurPx: number;
  /** Backdrop color saturation multiplier for `within-blur` (1.0..2.2). */
  readonly saturate: number;
  /** Frosted-glass opacity density curve. */
  readonly tintDensity: LucentTintDensity;
  /** Enable 1px top-lit specular glass rim highlight. */
  readonly specularRim: boolean;
  /** Specular rim intensity multiplier (0..1.5). */
  readonly rimOpacity: number;
  /** Prevent double-blur when a `<GlassSurface>` nests inside another. */
  readonly nestedPolicy: LucentNestedPolicy;
}

export interface LucentEffectsConfig {
  readonly motionPreset: LucentMotionPreset;
  readonly spotlight: {
    readonly enabled: boolean;
    readonly intensity: number;
    readonly radius: number;
  };
  readonly borderBeam: {
    readonly enabled: boolean;
    readonly durationMs: number;
    readonly opacity: number;
  };
  readonly aurora: {
    readonly enabled: boolean;
    readonly intensity: "subtle" | "balanced" | "vivid";
    readonly animated: boolean;
  };
  readonly tactile: {
    readonly enabled: boolean;
    readonly ripple: boolean;
    readonly pressScale: number;
  };
}

export interface LucentExtension {
  readonly version: 1;
  readonly seed: {
    readonly hue: number;
    readonly saturation: number;
    readonly baseTone: LucentBaseTone;
    readonly density: LucentDensity;
  };
  readonly material: LucentGlassConfig;
  readonly effects: LucentEffectsConfig;
}

/**
 * Unified Theme JSON schema:
 * - Standard `cssVars` (`theme`, `light`, `dark`) is 100% compatible with `native-shell/nsh-ui` and `nsh.json`.
 * - Non-breaking top-level `lucent` block configures cross-platform frosted glass & visual effects in lockstep.
 */
export interface LucentThemeFile extends NshThemeJson {
  readonly $schema?: string;
  readonly look?: string;
  readonly lucent: LucentExtension;
}

export interface LucentStudioChoices {
  preset: LucentPresetStyleId;
  surface: LucentSurfaceStyle;
  baseTone: LucentBaseTone;
  hue: number;
  accentPreset: LucentAccentPresetId;
  chart: LucentChartSchemeId;
  headingFont: "match" | LucentFontId;
  bodyFont: LucentFontId;
  iconLibrary: LucentIconLibrary;
  radius: LucentRadiusPresetId;
  menuSurface: LucentMenuSurface;
  menuAccent: LucentMenuAccent;
  glassDensity: LucentTintDensity;
  blurPx: number;
  saturate: number;
  liquidVariant: LucentLiquidVariant;
  specularRim: boolean;
  effectsPack: LucentEffectsPackId;
  density: LucentDensity;
  nestedPolicy: LucentNestedPolicy;
}

export interface LucentStudioFineTune {
  name?: string;
  seedSaturation?: number;
  radiusPx?: number;
  controlHeightPx?: number;
  textControlPx?: number;
  rimOpacity?: number;
  spotlightIntensity?: number;
  beamDurationMs?: number;
}

export interface StudioOption<T extends string = string> {
  readonly id: T;
  readonly label: string;
  readonly labelZh?: string;
  readonly hint?: string;
}

export const LUCENT_THEME_SCHEMA_URL =
  "https://naza3.github.io/lucent-nsh/r/schema.json";

export const LUCENT_FONTS: readonly (StudioOption<LucentFontId> & { readonly family: string })[] = [
  {
    id: "system",
    label: "System UI",
    labelZh: "系统默认",
    family: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif',
  },
  {
    id: "geist",
    label: "Geist",
    labelZh: "Geist",
    family: '"Geist Variable", Geist, -apple-system, system-ui, sans-serif',
  },
  {
    id: "inter",
    label: "Inter",
    labelZh: "Inter",
    family: '"Inter Variable", Inter, -apple-system, system-ui, sans-serif',
  },
  {
    id: "figtree",
    label: "Figtree",
    labelZh: "Figtree",
    family: '"Figtree Variable", Figtree, "Avenir Next", system-ui, sans-serif',
  },
  {
    id: "humanist",
    label: "Humanist",
    labelZh: "人文无衬线",
    family: '"Avenir Next", Avenir, "Segoe UI", "PingFang SC", "Noto Sans SC", sans-serif',
  },
  {
    id: "serif",
    label: "Editorial Serif",
    labelZh: "编辑衬线",
    family: 'Charter, "Iowan Old Style", Georgia, "Songti SC", serif',
  },
  {
    id: "mono",
    label: "JetBrains / SF Mono",
    labelZh: "等宽代码体",
    family: '"Geist Mono Variable", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  },
];

export const ACCENT_PRESETS: readonly (StudioOption<LucentAccentPresetId> & {
  readonly hue?: number;
  readonly saturation?: number;
  readonly swatch: string;
})[] = [
  { id: "hue", label: "360° Hue Wheel", labelZh: "跟随 360° 色轮", swatch: "conic-gradient(from 0deg, #f43f5e, #f59e0b, #10b981, #3b82f6, #8b5cf6, #f43f5e)" },
  { id: "lavender", label: "Lucent Lavender", labelZh: "极光薰衣草", hue: 250, saturation: 0.78, swatch: "#8b7cf6" },
  { id: "blue", label: "Apple Sky", labelZh: "液态天蓝", hue: 212, saturation: 0.86, swatch: "#3898ff" },
  { id: "cyan", label: "Arctic Cyan", labelZh: "极地青", hue: 192, saturation: 0.8, swatch: "#22d3ee" },
  { id: "emerald", label: "HUD Emerald", labelZh: "翡翠绿", hue: 158, saturation: 0.76, swatch: "#34d399" },
  { id: "amber", label: "Studio Amber", labelZh: "琥珀金", hue: 34, saturation: 0.84, swatch: "#f59e0b" },
  { id: "rose", label: "Sakura Rose", labelZh: "樱花粉", hue: 338, saturation: 0.78, swatch: "#fb7185" },
  { id: "fuchsia", label: "Nebula Violet", labelZh: "星云紫", hue: 288, saturation: 0.82, swatch: "#c084fc" },
  { id: "mono", label: "Graphite Mono", labelZh: "石墨单色", hue: 240, saturation: 0.25, swatch: "#a1a1aa" },
];

export const PRESET_STYLES: readonly (StudioOption<LucentPresetStyleId> & {
  readonly buttonShape: LucentButtonShape;
  readonly radiusScale: LucentRadiusScale;
  readonly radiusPx?: number;
  readonly motionPreset: LucentMotionPreset;
})[] = [
  { id: "lucent", label: "Lucent Glass", labelZh: "Lucent 标准毛玻璃", hint: "24pt squircles, pill buttons", buttonShape: "pill", radiusScale: "lucent", motionPreset: "expressive" },
  { id: "liquid", label: "Liquid Glass", labelZh: "液态玻璃", hint: "Clear macOS 26 refraction", buttonShape: "pill", radiusScale: "lucent", radiusPx: 14, motionPreset: "expressive" },
  { id: "frost", label: "Frost Minimal", labelZh: "清冷极简霜", hint: "Crisp neutral frost, subtle rim", buttonShape: "rounded", radiusScale: "compact", radiusPx: 10, motionPreset: "snappy" },
  { id: "obsidian", label: "Obsidian HUD", labelZh: "暗曜控制台", hint: "Dense smoked glass, vivid accents", buttonShape: "rounded", radiusScale: "compact", radiusPx: 10, motionPreset: "snappy" },
  { id: "soft", label: "Soft Capsule", labelZh: "柔雾胶囊", hint: "Plush corners, airy mist", buttonShape: "pill", radiusScale: "lucent", radiusPx: 16, motionPreset: "expressive" },
  { id: "sharp", label: "Sharp Precision", labelZh: "锐利精密", hint: "0–4px corners, technical edges", buttonShape: "rounded", radiusScale: "compact", radiusPx: 2, motionPreset: "snappy" },
  { id: "editorial", label: "Editorial Glass", labelZh: "编辑画册", hint: "Warm stone tint, calm motion", buttonShape: "rounded", radiusScale: "lucent", radiusPx: 8, motionPreset: "calm" },
  { id: "contrast", label: "High Contrast", labelZh: "高对比无障碍", hint: "WCAG AAA crisp 1.5px borders", buttonShape: "rounded", radiusScale: "compact", radiusPx: 8, motionPreset: "calm" },
];

export const SURFACE_OPTIONS: readonly StudioOption<LucentSurfaceStyle>[] = [
  { id: "glass", label: "Frosted Glass", labelZh: "毛玻璃材质" },
  { id: "solid", label: "Solid Surface", labelZh: "纯色实体" },
  { id: "contrast", label: "High Contrast", labelZh: "高对比 AAA" },
];

export const BASE_TONE_OPTIONS: readonly StudioOption<LucentBaseTone>[] = [
  { id: "tinted", label: "Hue Tinted", labelZh: "跟随色相微染" },
  { id: "neutral", label: "Pure Neutral", labelZh: "纯中性灰" },
  { id: "slate", label: "Cool Slate", labelZh: "冷岩灰" },
  { id: "zinc", label: "Crisp Zinc", labelZh: "锌灰" },
  { id: "stone", label: "Warm Stone", labelZh: "暖石灰" },
  { id: "silver", label: "Apple Silver", labelZh: "苹果银" },
];

export const CHART_SCHEME_OPTIONS: readonly StudioOption<LucentChartSchemeId>[] = [
  { id: "semantic", label: "Semantic Status", labelZh: "语义多色" },
  { id: "match", label: "Match Accent", labelZh: "跟随主色阶" },
  { id: "triadic", label: "Triadic Harmony", labelZh: "三元撞色" },
  { id: "ocean", label: "Arctic Ocean", labelZh: "冰川海蓝" },
  { id: "emerald", label: "Bio Telemetry", labelZh: "生态翡翠" },
  { id: "sunset", label: "Solar Sunset", labelZh: "日落暖光" },
];

export const ICON_LIBRARY_OPTIONS: readonly StudioOption<LucentIconLibrary>[] = [
  { id: "lucide", label: "Lucide", labelZh: "Lucide (0)" },
  { id: "tabler", label: "Tabler", labelZh: "Tabler (1)" },
  { id: "phosphor", label: "Phosphor", labelZh: "Phosphor (2)" },
  { id: "remix", label: "Remix Icon", labelZh: "Remix Icon (3)" },
];

export const RADIUS_OPTIONS: readonly (StudioOption<LucentRadiusPresetId> & { readonly px?: number })[] = [
  { id: "style", label: "Style Default", labelZh: "跟随预设" },
  { id: "none", label: "None (0px)", labelZh: "直角 0px", px: 0 },
  { id: "sm", label: "Small (6px)", labelZh: "小圆角 6px", px: 6 },
  { id: "md", label: "Medium (11px)", labelZh: "标准 11px", px: 11 },
  { id: "lg", label: "Large (16px)", labelZh: "大圆角 16px", px: 16 },
  { id: "pill", label: "Pill (20px)", labelZh: "胶囊 20px", px: 20 },
];

export const MENU_SURFACE_OPTIONS: readonly StudioOption<LucentMenuSurface>[] = [
  { id: "glass", label: "Frosted Glass", labelZh: "毛玻璃浮层" },
  { id: "solid", label: "Solid Panel", labelZh: "纯色菜单" },
  { id: "inverted", label: "Inverted", labelZh: "反色菜单" },
  { id: "inverted-glass", label: "Inverted Glass", labelZh: "反色毛玻璃" },
];

export const MENU_ACCENT_OPTIONS: readonly StudioOption<LucentMenuAccent>[] = [
  { id: "subtle", label: "Subtle Tint", labelZh: "柔和柔光" },
  { id: "bold", label: "Bold Fill", labelZh: "高饱和填充" },
];

export const GLASS_DENSITY_OPTIONS: readonly StudioOption<LucentTintDensity>[] = [
  { id: "airy", label: "Airy", labelZh: "清透轻雾" },
  { id: "balanced", label: "Balanced", labelZh: "均衡毛玻璃" },
  { id: "frosted", label: "Frosted", labelZh: "厚霜磨砂" },
  { id: "dense", label: "Dense", labelZh: "高遮罩致密" },
];

export const LIQUID_VARIANT_OPTIONS: readonly StudioOption<LucentLiquidVariant>[] = [
  { id: "regular", label: "Regular Glass", labelZh: "Regular 标准液态" },
  { id: "clear", label: "Clear Refraction", labelZh: "Clear 高透折射" },
];

export const EFFECTS_PACK_OPTIONS: readonly StudioOption<LucentEffectsPackId>[] = [
  { id: "full", label: "Full Lucent FX", labelZh: "全特效（追光+流光+极光）" },
  { id: "subtle", label: "Subtle Glow", labelZh: "柔和微光" },
  { id: "spotlight", label: "Spotlight Only", labelZh: "仅鼠标追光" },
  { id: "calm", label: "Calm (Static)", labelZh: "静谧低动效" },
  { id: "none", label: "Zero FX", labelZh: "关闭全部特效" },
];

export const DENSITY_OPTIONS: readonly StudioOption<LucentDensity>[] = [
  { id: "default", label: "Default (32px)", labelZh: "标准密度 (32px)" },
  { id: "compact", label: "Compact (28px)", labelZh: "紧凑桌面 (28px)" },
];

export const NESTED_POLICY_OPTIONS: readonly StudioOption<LucentNestedPolicy>[] = [
  { id: "auto-downgrade", label: "Auto-Downgrade (Recommended)", labelZh: "自动防双重模糊（推荐）" },
  { id: "allow", label: "Allow Nested Blur", labelZh: "允许嵌套模糊" },
];

export const DEFAULT_STUDIO_CHOICES: LucentStudioChoices = {
  preset: "lucent",
  surface: "glass",
  baseTone: "tinted",
  hue: 250,
  accentPreset: "hue",
  chart: "semantic",
  headingFont: "match",
  bodyFont: "geist",
  iconLibrary: "lucide",
  radius: "style",
  menuSurface: "glass",
  menuAccent: "subtle",
  glassDensity: "balanced",
  blurPx: 36,
  saturate: 1.6,
  liquidVariant: "regular",
  specularRim: true,
  effectsPack: "full",
  density: "default",
  nestedPolicy: "auto-downgrade",
};

export const DEFAULT_GLASS_CONFIG: LucentGlassConfig = {
  surfaceStyle: "glass",
  liquidVariant: "regular",
  blurPx: 36,
  saturate: 1.6,
  tintDensity: "balanced",
  specularRim: true,
  rimOpacity: 1,
  nestedPolicy: "auto-downgrade",
};

export const DEFAULT_EFFECTS_CONFIG: LucentEffectsConfig = {
  motionPreset: "expressive",
  spotlight: { enabled: true, intensity: 0.22, radius: 220 },
  borderBeam: { enabled: true, durationMs: 4600, opacity: 0.85 },
  aurora: { enabled: true, intensity: "balanced", animated: true },
  tactile: { enabled: true, ripple: true, pressScale: 0.94 },
};

export interface LucentCuratedPreset {
  readonly id: string;
  readonly label: string;
  readonly labelZh: string;
  readonly tagline: string;
  readonly taglineZh: string;
  readonly choices: LucentStudioChoices;
}

const makePreset = (
  id: string,
  label: string,
  labelZh: string,
  tagline: string,
  taglineZh: string,
  patch: Partial<LucentStudioChoices>,
): LucentCuratedPreset => ({
  id,
  label,
  labelZh,
  tagline,
  taglineZh,
  choices: { ...DEFAULT_STUDIO_CHOICES, ...patch },
});

/**
 * 8 signature presets showcased in the Website Preset Deck, Header Quick Theme Menu,
 * Theme Studio, Style Registry (`/r/*.json`), and MCP server.
 */
export const LUCENT_PRESETS: readonly LucentCuratedPreset[] = [
  makePreset(
    "lucent-aurora",
    "Lucent Aurora",
    "极光薰衣草",
    "Signature 36px frosted lavender glass with specular rim and aurora sheen",
    "标志性 36px 薰衣草毛玻璃，顶部 1px 高光棱线与动态极光",
    {
      preset: "lucent",
      surface: "glass",
      baseTone: "tinted",
      hue: 250,
      accentPreset: "hue",
      bodyFont: "geist",
      glassDensity: "balanced",
      blurPx: 36,
      saturate: 1.6,
      liquidVariant: "regular",
      specularRim: true,
      effectsPack: "full",
    },
  ),
  makePreset(
    "apple-liquid",
    "Apple Liquid",
    "苹果液态玻璃",
    "Airy macOS 26 clear liquid refraction with 44px blur and sky-blue pills",
    "对标 macOS 26 的 Clear 高透液态玻璃，44px 模糊与胶囊控件",
    {
      preset: "liquid",
      surface: "glass",
      baseTone: "silver",
      hue: 212,
      accentPreset: "blue",
      bodyFont: "system",
      radius: "lg",
      glassDensity: "airy",
      blurPx: 44,
      saturate: 1.8,
      liquidVariant: "clear",
      specularRim: true,
      effectsPack: "subtle",
    },
  ),
  makePreset(
    "frost-minimal",
    "Frost Minimal",
    "极简冰霜",
    "Crisp zinc neutral frost, refined 28px blur, bold menus, Geist typography",
    "克制冷静的中性锌灰磨砂，28px 细腻模糊与 Geist 字体",
    {
      preset: "frost",
      surface: "glass",
      baseTone: "zinc",
      hue: 220,
      accentPreset: "mono",
      bodyFont: "geist",
      radius: "md",
      menuSurface: "glass",
      menuAccent: "bold",
      glassDensity: "frosted",
      blurPx: 28,
      saturate: 1.3,
      effectsPack: "spotlight",
    },
  ),
  makePreset(
    "obsidian-glass",
    "Obsidian HUD",
    "暗曜控制台",
    "Dense smoked slate glass with vivid nebula-violet beams and spotlight glare",
    "致密烟熏岩灰毛玻璃，搭配高对比星云紫流光与追光",
    {
      preset: "obsidian",
      surface: "glass",
      baseTone: "slate",
      hue: 282,
      accentPreset: "fuchsia",
      chart: "triadic",
      bodyFont: "inter",
      radius: "md",
      menuSurface: "inverted-glass",
      menuAccent: "bold",
      glassDensity: "dense",
      blurPx: 40,
      saturate: 1.7,
      effectsPack: "full",
    },
  ),
  makePreset(
    "sakura-mist",
    "Sakura Mist",
    "樱雾流光",
    "Plush rose-tinted mist glass, 16px soft corners, Figtree display face",
    "樱花粉微染轻雾毛玻璃，柔和大圆角与 Figtree 几何字体",
    {
      preset: "soft",
      surface: "glass",
      baseTone: "tinted",
      hue: 338,
      accentPreset: "rose",
      chart: "sunset",
      bodyFont: "figtree",
      radius: "lg",
      glassDensity: "airy",
      blurPx: 32,
      saturate: 1.7,
      effectsPack: "full",
    },
  ),
  makePreset(
    "emerald-hud",
    "Emerald Telemetry",
    "翡翠仪表台",
    "Compact 28px desktop shell telemetry density with jade-emerald frosted accents",
    "28px 紧凑桌面密度，翡翠绿遥测高亮与迅捷弹簧反馈",
    {
      preset: "sharp",
      surface: "glass",
      baseTone: "slate",
      hue: 158,
      accentPreset: "emerald",
      chart: "emerald",
      bodyFont: "inter",
      iconLibrary: "tabler",
      radius: "sm",
      glassDensity: "frosted",
      blurPx: 24,
      saturate: 1.5,
      density: "compact",
      effectsPack: "spotlight",
    },
  ),
  makePreset(
    "amber-studio",
    "Amber Editorial",
    "琥珀画册",
    "Warm stone glass paired with editorial serif headings and calm atmospheric light",
    "暖石色调磨砂玻璃，搭配编辑衬线标题与静谧柔光",
    {
      preset: "editorial",
      surface: "glass",
      baseTone: "stone",
      hue: 34,
      accentPreset: "amber",
      chart: "sunset",
      headingFont: "serif",
      bodyFont: "humanist",
      radius: "md",
      glassDensity: "frosted",
      blurPx: 26,
      saturate: 1.4,
      effectsPack: "calm",
    },
  ),
  makePreset(
    "high-contrast",
    "High Contrast AAA",
    "无障碍高对比",
    "Zero-blur crisp opaque surfaces, 1.5px high-visibility borders, reduced motion",
    "零模糊纯色表面、1.5px 锐利边界与 WCAG AAA 对比度保障",
    {
      preset: "contrast",
      surface: "contrast",
      baseTone: "neutral",
      hue: 215,
      accentPreset: "blue",
      bodyFont: "system",
      radius: "sm",
      menuSurface: "solid",
      menuAccent: "bold",
      glassDensity: "dense",
      blurPx: 0,
      saturate: 1.0,
      specularRim: false,
      effectsPack: "none",
    },
  ),
];

// ------------------------------------------------------------------ Resolution

function resolveChartRamp(
  scheme: LucentChartSchemeId,
  seedHue: number,
): {
  light: readonly [string, string, string, string, string];
  dark: readonly [string, string, string, string, string];
} | undefined {
  if (scheme === "semantic") return undefined;

  const hues: readonly [number, number, number, number, number] =
    scheme === "match"
      ? [seedHue, seedHue + 14, seedHue - 18, seedHue + 34, seedHue - 36]
      : scheme === "triadic"
        ? [seedHue, seedHue + 120, seedHue + 240, seedHue + 45, seedHue + 185]
        : scheme === "ocean"
          ? [206, 188, 228, 168, 248]
          : scheme === "emerald"
            ? [158, 178, 134, 198, 96]
            : [24, 348, 44, 318, 14];

  const makeSide = (mode: LucentColorMode) =>
    hues.map((h, i) => deriveHueAccent(h, mode, clamp(0.84 - i * 0.05, 0.55, 0.88)).primary) as [
      string,
      string,
      string,
      string,
      string,
    ];

  return { light: makeSide("light"), dark: makeSide("dark") };
}

export function resolveEffectsConfig(
  pack: LucentEffectsPackId,
  presetMotion: LucentMotionPreset,
  surface: LucentSurfaceStyle,
  fineTune?: LucentStudioFineTune,
): LucentEffectsConfig {
  const isContrast = surface === "contrast";
  if (isContrast || pack === "none") {
    return {
      motionPreset: "calm",
      spotlight: { enabled: false, intensity: 0, radius: 200 },
      borderBeam: { enabled: false, durationMs: 0, opacity: 0 },
      aurora: { enabled: false, intensity: "subtle", animated: false },
      tactile: { enabled: !isContrast, ripple: false, pressScale: 1 },
    };
  }
  if (pack === "calm") {
    return {
      motionPreset: "calm",
      spotlight: { enabled: true, intensity: fineTune?.spotlightIntensity ?? 0.14, radius: 240 },
      borderBeam: { enabled: false, durationMs: 6000, opacity: 0 },
      aurora: { enabled: true, intensity: "subtle", animated: false },
      tactile: { enabled: true, ripple: false, pressScale: LUCENT_MOTION.calm.pressScale },
    };
  }
  if (pack === "spotlight") {
    const motion = LUCENT_MOTION[presetMotion];
    return {
      motionPreset: presetMotion,
      spotlight: { enabled: true, intensity: fineTune?.spotlightIntensity ?? 0.22, radius: 220 },
      borderBeam: { enabled: false, durationMs: fineTune?.beamDurationMs ?? 4600, opacity: 0 },
      aurora: { enabled: true, intensity: "subtle", animated: false },
      tactile: { enabled: true, ripple: true, pressScale: motion.pressScale },
    };
  }
  if (pack === "subtle") {
    const motion = LUCENT_MOTION[presetMotion];
    return {
      motionPreset: presetMotion,
      spotlight: { enabled: true, intensity: fineTune?.spotlightIntensity ?? 0.16, radius: 230 },
      borderBeam: { enabled: true, durationMs: fineTune?.beamDurationMs ?? 6200, opacity: 0.55 },
      aurora: { enabled: true, intensity: "subtle", animated: true },
      tactile: { enabled: true, ripple: true, pressScale: motion.pressScale },
    };
  }

  // "full"
  const motion = LUCENT_MOTION[presetMotion];
  return {
    motionPreset: presetMotion,
    spotlight: { enabled: true, intensity: fineTune?.spotlightIntensity ?? 0.24, radius: 220 },
    borderBeam: { enabled: true, durationMs: fineTune?.beamDurationMs ?? 4600, opacity: 0.88 },
    aurora: { enabled: true, intensity: "balanced", animated: true },
    tactile: { enabled: true, ripple: true, pressScale: motion.pressScale },
  };
}

export function resolveFontFamily(id: LucentFontId): string {
  return LUCENT_FONTS.find((f) => f.id === id)?.family ?? LUCENT_FONTS[0].family;
}

export function resolveStudioSpec(
  choices: LucentStudioChoices,
  fineTune?: LucentStudioFineTune,
): {
  readonly themeOptions: NshUiThemeOptions;
  readonly extension: LucentExtension;
} {
  const styleDef = PRESET_STYLES.find((s) => s.id === choices.preset) ?? PRESET_STYLES[0];
  const accentDef = ACCENT_PRESETS.find((a) => a.id === choices.accentPreset) ?? ACCENT_PRESETS[0];

  const effectiveHue =
    choices.accentPreset === "hue"
      ? normalizeHue(choices.hue)
      : normalizeHue(accentDef.hue ?? choices.hue);
  const effectiveSat = clamp(
    fineTune?.seedSaturation ?? accentDef.saturation ?? 0.78,
    0.25,
    0.95,
  );
  const effectiveSurface: LucentSurfaceStyle =
    choices.preset === "contrast" && choices.surface === "contrast"
      ? "contrast"
      : choices.surface;
  const effectiveBlur =
    effectiveSurface === "glass" ? clamp(Math.round(choices.blurPx), 0, 64) : 0;
  const effectiveSaturate =
    effectiveSurface === "glass" ? +clamp(choices.saturate, 1.0, 2.2).toFixed(1) : 1.0;

  const radiusDef = RADIUS_OPTIONS.find((r) => r.id === choices.radius);
  const radiusPx =
    fineTune?.radiusPx !== undefined
      ? clamp(Math.round(fineTune.radiusPx), 0, 24)
      : radiusDef?.px !== undefined
        ? radiusDef.px
        : styleDef.radiusPx;

  const buttonShape: LucentButtonShape =
    choices.radius === "none"
      ? "rounded"
      : choices.radius === "pill"
        ? "pill"
        : styleDef.buttonShape;

  const controlHeightPx =
    fineTune?.controlHeightPx ?? (choices.density === "compact" ? 28 : 32);
  const textControlPx =
    fineTune?.textControlPx ?? (choices.density === "compact" ? 13 : 14);

  const bodyFontFamily =
    choices.bodyFont === "system" ? undefined : resolveFontFamily(choices.bodyFont);
  const headingFontFamily =
    choices.headingFont === "match"
      ? bodyFontFamily
      : choices.headingFont === "system"
        ? undefined
        : resolveFontFamily(choices.headingFont);

  const rimOpacity = choices.specularRim
    ? clamp(fineTune?.rimOpacity ?? 1, 0, 1.5)
    : 0;

  const effects = resolveEffectsConfig(
    choices.effectsPack,
    styleDef.motionPreset,
    effectiveSurface,
    fineTune,
  );

  const material: LucentGlassConfig = {
    surfaceStyle: effectiveSurface,
    liquidVariant: choices.liquidVariant,
    blurPx: effectiveBlur,
    saturate: effectiveSaturate,
    tintDensity: choices.glassDensity,
    specularRim: effectiveSurface !== "contrast" && choices.specularRim,
    rimOpacity,
    nestedPolicy: choices.nestedPolicy,
  };

  const extension: LucentExtension = {
    version: 1,
    seed: {
      hue: effectiveHue,
      saturation: effectiveSat,
      baseTone: choices.baseTone,
      density: choices.density,
    },
    material,
    effects,
  };

  const defaultThemeName = styleDef.label.startsWith("Lucent ")
    ? styleDef.label
    : `Lucent ${styleDef.label}`;

  const themeOptions: NshUiThemeOptions = {
    name: fineTune?.name ?? defaultThemeName,
    seedHue: effectiveHue,
    seedSaturation: effectiveSat,
    surfaceStyle: effectiveSurface,
    baseTone: choices.baseTone,
    tintDensity: choices.glassDensity,
    specularRim: material.specularRim,
    rimOpacity: material.rimOpacity,
    blurPx: effectiveBlur,
    motionPreset: effects.motionPreset,
    radiusScale: choices.density === "compact" ? "compact" : styleDef.radiusScale,
    radiusPx,
    buttonShape,
    controlHeightPx,
    textControlPx,
    fontSans: bodyFontFamily,
    fontHeading: headingFontFamily,
    iconLibrary: choices.iconLibrary,
    menuSurface: choices.menuSurface,
    menuAccent: choices.menuAccent,
    chartColors: resolveChartRamp(choices.chart, effectiveHue),
    reducedMotion: effects.motionPreset === "calm" && choices.effectsPack === "none",
  };

  return { themeOptions, extension };
}

/**
 * Compose a complete Unified `LucentThemeFile` containing both 100% verified `nsh-ui` `cssVars`
 * and the non-breaking `lucent` frosted-glass & visual effects extension.
 */
export function composeLucentTheme(
  choices: LucentStudioChoices,
  fineTune?: LucentStudioFineTune,
): LucentThemeFile {
  const { themeOptions, extension } = resolveStudioSpec(choices, fineTune);
  const base = buildNshUiThemeJson(themeOptions);
  return {
    $schema: LUCENT_THEME_SCHEMA_URL,
    name: base.name,
    look: encodeLucentLook(choices),
    cssVars: base.cssVars,
    lucent: extension,
  };
}

/**
 * Strip Lucent metadata and return a pure `nsh-ui` `theme.json` (`name` + `cssVars` only).
 */
export function toPureNshUiTheme(theme: LucentThemeFile): NshThemeJson {
  return {
    name: theme.name,
    cssVars: theme.cssVars,
  };
}

export interface ExtractedThemeSpec {
  readonly name: string;
  readonly look?: string;
  readonly buttonShape?: LucentButtonShape;
  readonly radiusPx?: number;
  readonly controlHeightPx?: number;
  readonly textControlPx?: number;
  readonly fontSans?: string;
  readonly fontHeading?: string;
  readonly iconLibrary?: LucentIconLibrary;
  readonly menuSurface?: LucentMenuSurface;
  readonly menuAccent?: LucentMenuAccent;
  readonly chartColors?: NshUiThemeOptions["chartColors"];
  /** Only tokens in `theme.cssVars` that cannot be derived from structured options (e.g. hand-authored custom vars). */
  readonly customVars: NshThemeTokenOverrides;
}

const ICON_INDEX_TO_LIBRARY: Record<string, LucentIconLibrary> = Object.fromEntries(
  Object.entries(ICON_LIBRARY_INDEX).map(([k, v]) => [v, k as LucentIconLibrary]),
);

function parseOptionalPx(raw?: string): number | undefined {
  if (!raw) return undefined;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Deconstruct any `LucentThemeFile` (whether produced by `composeLucentTheme` or hand-authored)
 * into structured `NshUiThemeOptions` + minimal residual `customVars`.
 * Allows `LucentProvider` and `LucentThemeScope` to mutate single axes (hue, blur, specularRim,
 * motionPreset, etc.) while preserving fonts, chart ramps, menu surfaces, icon libraries, and
 * custom tokens from the loaded theme without dual-source desync.
 */
export function extractThemeSpecFromFile(theme: LucentThemeFile): ExtractedThemeSpec {
  const decoded = theme.look ? decodeLucentLook(theme.look) : null;
  const fromLook = decoded ? resolveStudioSpec(decoded).themeOptions : undefined;
  const tv = theme.cssVars.theme ?? {};

  const radiusScale =
    fromLook?.radiusScale ?? (theme.lucent.seed.density === "compact" ? "compact" : "lucent");
  const parsedRadius = parseOptionalPx(tv.radius);
  const radiusPx =
    fromLook !== undefined
      ? parsedRadius !== undefined &&
        parsedRadius !== (fromLook.radiusPx ?? (radiusScale === "compact" ? 8 : 11))
        ? parsedRadius
        : fromLook.radiusPx
      : parsedRadius !== undefined && parsedRadius !== (radiusScale === "compact" ? 8 : 11)
        ? parsedRadius
        : undefined;
  const controlHeightPx =
    parseOptionalPx(tv["control-height-md"] ?? tv["control-height"]) ??
    fromLook?.controlHeightPx;
  const textControlPx = parseOptionalPx(tv["text-control"]) ?? fromLook?.textControlPx;
  const fontSans = tv["font-sans"] ?? fromLook?.fontSans;
  const fontHeading = tv["font-heading"] ?? fromLook?.fontHeading;
  const iconLibrary =
    (tv["icon-library"] ? ICON_INDEX_TO_LIBRARY[tv["icon-library"]] : undefined) ??
    fromLook?.iconLibrary;
  const buttonShape: LucentButtonShape | undefined =
    fromLook?.buttonShape ??
    (tv["button-radius"] === "9999px"
      ? "pill"
      : tv["button-radius"] && tv["button-radius"] !== "0px"
        ? "rounded"
        : undefined);
  const menuSurface = fromLook?.menuSurface;
  const menuAccent = fromLook?.menuAccent;
  const chartColors = fromLook?.chartColors;

  const baseline = buildNshUiThemeJson({
    name: theme.name,
    seedHue: theme.lucent.seed.hue,
    seedSaturation: theme.lucent.seed.saturation,
    surfaceStyle: theme.lucent.material.surfaceStyle,
    baseTone: theme.lucent.seed.baseTone,
    tintDensity: theme.lucent.material.tintDensity,
    specularRim: theme.lucent.material.specularRim,
    rimOpacity: theme.lucent.material.rimOpacity,
    blurPx: theme.lucent.material.blurPx,
    motionPreset: theme.lucent.effects.motionPreset,
    radiusScale,
    radiusPx,
    buttonShape,
    controlHeightPx,
    textControlPx,
    fontSans,
    fontHeading,
    iconLibrary,
    menuSurface,
    menuAccent,
    chartColors,
    reducedMotion:
      theme.lucent.effects.motionPreset === "calm" &&
      !theme.lucent.effects.spotlight.enabled &&
      !theme.lucent.effects.borderBeam.enabled &&
      !theme.lucent.effects.aurora.enabled,
  });

  const customVars = diffNshThemeVars(theme, baseline);

  return {
    name: theme.name,
    look: theme.look,
    buttonShape,
    radiusPx,
    controlHeightPx,
    textControlPx,
    fontSans,
    fontHeading,
    iconLibrary,
    menuSurface,
    menuAccent,
    chartColors,
    customVars,
  };
}

// ------------------------------------------------------------------ BigInt Base62 Look Codec

const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const BASE62_RADIX = 62n;

/** Current look codec schema version emitted in `l<version>-<base62>` short codes. */
export const LOOK_CODEC_VERSION = 1;

interface CodecField {
  readonly key: string;
  readonly bits: bigint;
  readonly encode: (c: LucentStudioChoices) => bigint;
  readonly decode: (val: bigint, target: LucentStudioChoices) => boolean;
}

function enumField<K extends keyof LucentStudioChoices>(
  key: K,
  bits: bigint,
  values: readonly LucentStudioChoices[K][],
): CodecField {
  return {
    key: String(key),
    bits,
    encode: (c) => {
      const idx = values.indexOf(c[key]);
      return BigInt(idx >= 0 ? idx : 0);
    },
    decode: (val, target) => {
      const idx = Number(val);
      if (idx < 0 || idx >= values.length) return false;
      target[key] = values[idx];
      return true;
    },
  };
}

const CODEC_FIELDS: readonly CodecField[] = [
  enumField("preset", 4n, PRESET_STYLES.map((o) => o.id)),
  enumField("surface", 2n, SURFACE_OPTIONS.map((o) => o.id)),
  enumField("baseTone", 3n, BASE_TONE_OPTIONS.map((o) => o.id)),
  {
    key: "hue",
    bits: 9n,
    encode: (c) => BigInt(Math.round(normalizeHue(c.hue)) % 360),
    decode: (val, target) => {
      const n = Number(val);
      if (n < 0 || n >= 360) return false;
      target.hue = n;
      return true;
    },
  },
  enumField("accentPreset", 4n, ACCENT_PRESETS.map((o) => o.id)),
  enumField("chart", 3n, CHART_SCHEME_OPTIONS.map((o) => o.id)),
  enumField("bodyFont", 3n, LUCENT_FONTS.map((o) => o.id)),
  enumField("headingFont", 4n, ["match", ...LUCENT_FONTS.map((o) => o.id)] as const),
  enumField("iconLibrary", 2n, ICON_LIBRARY_OPTIONS.map((o) => o.id)),
  enumField("radius", 3n, RADIUS_OPTIONS.map((o) => o.id)),
  enumField("menuSurface", 2n, MENU_SURFACE_OPTIONS.map((o) => o.id)),
  enumField("menuAccent", 1n, MENU_ACCENT_OPTIONS.map((o) => o.id)),
  enumField("glassDensity", 2n, GLASS_DENSITY_OPTIONS.map((o) => o.id)),
  {
    key: "blurPx",
    bits: 6n,
    encode: (c) => BigInt(clamp(Math.round(c.blurPx / 2), 0, 32)),
    decode: (val, target) => {
      const step = Number(val);
      if (step < 0 || step > 32) return false;
      target.blurPx = step * 2;
      return true;
    },
  },
  {
    key: "saturate",
    bits: 4n,
    encode: (c) => BigInt(clamp(Math.round((c.saturate - 1.0) * 10), 0, 12)),
    decode: (val, target) => {
      const step = Number(val);
      if (step < 0 || step > 12) return false;
      target.saturate = +(1.0 + step * 0.1).toFixed(1);
      return true;
    },
  },
  enumField("liquidVariant", 1n, LIQUID_VARIANT_OPTIONS.map((o) => o.id)),
  {
    key: "specularRim",
    bits: 1n,
    encode: (c) => (c.specularRim ? 0n : 1n),
    decode: (val, target) => {
      target.specularRim = val === 0n;
      return true;
    },
  },
  enumField("effectsPack", 3n, EFFECTS_PACK_OPTIONS.map((o) => o.id)),
  enumField("density", 1n, DENSITY_OPTIONS.map((o) => o.id)),
  enumField("nestedPolicy", 1n, NESTED_POLICY_OPTIONS.map((o) => o.id)),
];

/**
 * Encode a full `LucentStudioChoices` state (including glass blur, saturation, Liquid variant,
 * specular rim, effects pack, and 360° hue) into a compact versioned URL-safe Base62 short code
 * (`l1-<base62>`). Legacy unversioned `l<base62>` codes remain decoded seamlessly by `decodeLucentLook`.
 */
export function encodeLucentLook(choices: LucentStudioChoices): string {
  let packed = 0n;
  let shift = 0n;
  for (const field of CODEC_FIELDS) {
    packed |= field.encode(choices) << shift;
    shift += field.bits;
  }
  if (packed === 0n) return `l${LOOK_CODEC_VERSION}-0`;
  let out = "";
  let n = packed;
  while (n > 0n) {
    const rem = Number(n % BASE62_RADIX);
    out = BASE62[rem] + out;
    n /= BASE62_RADIX;
  }
  return `l${LOOK_CODEC_VERSION}-${out}`;
}

/**
 * Extract a raw look code from either a bare code (`l1-86MFOaIJU` / `l86MFOaIJU`) or a shared URL (`...?look=...`).
 */
export function extractLookCode(codeOrUrl: string): string {
  const trimmed = codeOrUrl.trim();
  const match = trimmed.match(/[?&]look=([^&#]+)/);
  return match ? decodeURIComponent(match[1]) : trimmed;
}

function decodePayloadV1(payload: string): LucentStudioChoices | null {
  let packed = 0n;
  for (const ch of payload) {
    const idx = BASE62.indexOf(ch);
    if (idx < 0) return null;
    packed = packed * BASE62_RADIX + BigInt(idx);
  }
  const out: LucentStudioChoices = { ...DEFAULT_STUDIO_CHOICES };
  for (const field of CODEC_FIELDS) {
    const mask = (1n << field.bits) - 1n;
    const val = packed & mask;
    if (!field.decode(val, out)) return null;
    packed >>= field.bits;
  }
  return packed === 0n ? out : null;
}

/**
 * Decode a versioned `l1-<base62>` or legacy `l<base62>` short code (or URL containing `?look=...`)
 * back into `LucentStudioChoices`. Returns `null` if invalid, out of range, or from an unknown future version.
 */
export function decodeLucentLook(codeOrUrl: string): LucentStudioChoices | null {
  const code = extractLookCode(codeOrUrl);
  const versioned = code.match(/^l([1-9]\d*)-([0-9A-Za-z]{1,14})$/);
  if (versioned) {
    const ver = Number.parseInt(versioned[1], 10);
    if (ver === 1) return decodePayloadV1(versioned[2]);
    return null;
  }
  const legacy = code.match(/^l([0-9A-Za-z]{1,14})$/);
  if (legacy) {
    return decodePayloadV1(legacy[1]);
  }
  return null;
}

/**
 * Decode a `l...` look code directly into a complete `LucentThemeFile`.
 */
export function themeFromLucentLook(
  codeOrUrl: string,
  fineTune?: LucentStudioFineTune,
): LucentThemeFile | null {
  const decoded = decodeLucentLook(codeOrUrl);
  return decoded ? composeLucentTheme(decoded, fineTune) : null;
}

export type LockableStudioAxis = keyof LucentStudioChoices;

/**
 * Generate a cohesive randomized look while respecting any user-locked axes.
 */
export function shuffleLucentLook(
  current: LucentStudioChoices,
  locked: readonly LockableStudioAxis[] = [],
  random: () => number = Math.random,
): LucentStudioChoices {
  const isLocked = (k: LockableStudioAxis) => locked.includes(k);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
  const next: LucentStudioChoices = { ...current };

  if (!isLocked("preset")) {
    // Keep random themes predominantly glass/expressive rather than always contrast
    const glassPresets = PRESET_STYLES.filter((p) => p.id !== "contrast");
    next.preset = pick(glassPresets).id;
  }
  if (!isLocked("surface")) {
    next.surface = random() < 0.85 ? "glass" : pick(["solid", "contrast"] as const);
  }
  if (!isLocked("baseTone")) next.baseTone = pick(BASE_TONE_OPTIONS).id;
  if (!isLocked("hue")) next.hue = Math.floor(random() * 360);
  if (!isLocked("accentPreset")) {
    next.accentPreset = random() < 0.55 ? "hue" : pick(ACCENT_PRESETS.slice(1)).id;
  }
  if (!isLocked("chart")) next.chart = pick(CHART_SCHEME_OPTIONS).id;
  if (!isLocked("bodyFont")) next.bodyFont = pick(LUCENT_FONTS.slice(0, 5)).id;
  if (!isLocked("headingFont")) {
    next.headingFont = random() < 0.7 ? "match" : pick(LUCENT_FONTS).id;
  }
  if (!isLocked("iconLibrary")) next.iconLibrary = pick(ICON_LIBRARY_OPTIONS).id;
  if (!isLocked("radius")) next.radius = pick(RADIUS_OPTIONS).id;
  if (!isLocked("menuSurface")) next.menuSurface = pick(MENU_SURFACE_OPTIONS).id;
  if (!isLocked("menuAccent")) next.menuAccent = pick(MENU_ACCENT_OPTIONS).id;
  if (!isLocked("glassDensity")) next.glassDensity = pick(GLASS_DENSITY_OPTIONS).id;
  if (!isLocked("blurPx")) next.blurPx = pick([18, 24, 28, 32, 36, 40, 44, 48]);
  if (!isLocked("saturate")) next.saturate = pick([1.3, 1.5, 1.6, 1.7, 1.8, 2.0]);
  if (!isLocked("liquidVariant")) next.liquidVariant = random() < 0.7 ? "regular" : "clear";
  if (!isLocked("specularRim")) next.specularRim = random() < 0.85;
  if (!isLocked("effectsPack")) {
    next.effectsPack = pick(["full", "subtle", "spotlight", "calm"] as const);
  }
  if (!isLocked("density")) next.density = random() < 0.75 ? "default" : "compact";
  if (!isLocked("nestedPolicy")) next.nestedPolicy = "auto-downgrade";

  return next;
}

// ------------------------------------------------------------------ WCAG Contrast Audit

export interface ContrastCheckItem {
  readonly id: string;
  readonly label: string;
  readonly ratio: number;
  readonly level: "AAA" | "AA" | "AA-Large" | "Fail";
}

export interface LucentContrastAudit {
  readonly dark: readonly ContrastCheckItem[];
  readonly light: readonly ContrastCheckItem[];
  readonly minRatio: number;
  readonly passesAA: boolean;
}

function gradeContrast(ratio: number): ContrastCheckItem["level"] {
  if (ratio >= 7.0) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3.0) return "AA-Large";
  return "Fail";
}

function resolveColorOver(css: string, under: Rgb): Rgb {
  const parsed = parseCssColorToRgba(css);
  if (!parsed) return under;
  return parsed.alpha >= 0.999 ? parsed.rgb : compositeOver(parsed.rgb, parsed.alpha, under);
}

/**
 * Audit a composed `LucentThemeFile` for WCAG contrast in both dark and light appearances,
 * including `compositeOver` frosted-glass surface legibility over challenging wallpapers.
 */
export function evaluateThemeContrast(theme: LucentThemeFile): LucentContrastAudit {
  const auditSide = (mode: LucentColorMode): ContrastCheckItem[] => {
    const vars = mode === "dark" ? theme.cssVars.dark : theme.cssVars.light;
    const palette = deriveLucentPalette({
      seedHue: theme.lucent.seed.hue,
      seedSaturation: theme.lucent.seed.saturation,
      mode,
      surfaceStyle: theme.lucent.material.surfaceStyle,
      baseTone: theme.lucent.seed.baseTone,
      tintDensity: theme.lucent.material.tintDensity,
    });

    const bg = resolveColorOver(vars.background ?? palette.background, mode === "dark" ? hexToRgb("#0d0f18") : hexToRgb("#ffffff"));
    const worstWallpaper = mode === "dark" ? hexToRgb("#2d3a58") : hexToRgb("#d6dff5");
    const glassOverWallpaper = resolveColorOver(palette.glassTop, worstWallpaper);
    const fg = resolveColorOver(vars.foreground ?? palette.foreground, glassOverWallpaper);
    const muted = resolveColorOver(vars["muted-foreground"] ?? palette.mutedForeground, glassOverWallpaper);
    const primary = resolveColorOver(vars.primary ?? palette.primary, bg);
    const primaryFg = resolveColorOver(vars["primary-foreground"] ?? palette.primaryForeground, primary);
    const destructive = resolveColorOver(vars.destructive ?? palette.bad, bg);
    const destructiveFg = resolveColorOver(vars["destructive-foreground"] ?? palette.badForeground, destructive);

    const pairs: [string, string, number][] = [
      ["glass-fg", "Text on Frosted Glass", contrastRatio(fg, glassOverWallpaper)],
      ["glass-muted", "Muted on Frosted Glass", contrastRatio(muted, glassOverWallpaper)],
      ["primary-btn", "Primary Button Label", contrastRatio(primaryFg, primary)],
      ["destructive-btn", "Destructive Button Label", contrastRatio(destructiveFg, destructive)],
    ];

    return pairs.map(([id, label, raw]) => {
      const ratio = +raw.toFixed(2);
      return { id, label, ratio, level: gradeContrast(ratio) };
    });
  };

  const dark = auditSide("dark");
  const light = auditSide("light");
  const all = [...dark, ...light];
  const minRatio = Math.min(...all.map((i) => i.ratio));
  const passesAA = all.every((i) => i.ratio >= 4.5);

  return { dark, light, minRatio, passesAA };
}
