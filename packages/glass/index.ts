export {
  buildGlassSurfaceSpec,
  buildGlassSurfaceSpecPure,
  currentPlatformProbe,
  resolveMaterialTier,
  resolvePerformanceMode,
  WINDOWS_BALANCED_BLUR_CAP,
  type GlassRole,
  type GlassStylePatch,
  type LucentPerformanceMode,
  type PlatformProbe,
  type ResolvedGlassSpec,
  type ResolvedMaterialTier,
  type ResolvedPerformanceMode,
} from "./material.ts";

export {
  LucentContext,
  LucentProvider,
  useLucent,
  type LucentContextValue,
  type LucentProviderProps,
} from "./provider.tsx";

export {
  LucentThemeScope,
  useLucentScopeTokens,
  type LucentThemeScopeProps,
} from "./scope.tsx";

export {
  ContextTintCard,
  GlassDepthContext,
  GlassSurface,
  resolveGlassRadius,
  useGlassDepth,
  useGlassStyle,
  type ContextTintCardProps,
  type GlassRadiusPreset,
  type GlassSurfaceProps,
  type UseGlassStyleOptions,
} from "./glass-surface.tsx";

export { LucentWindow, type LucentWindowProps } from "./lucent-window.tsx";

export { BackdropWallpaper, type BackdropWallpaperProps } from "./wallpaper.tsx";

export {
  AppIcon,
  colorSvgDataUri,
  FLUENT_APP_ICONS,
  LUCENT_ICONS,
  LucentIcon,
  LucentIcon as Icon,
  RenderIcon,
  svgDataUri,
  type AppIconProps,
  type FluentAppIconName,
  type IconSource,
  type LucentIconName,
  type LucentIconProps,
  type RenderIconProps,
} from "./icons.tsx";
