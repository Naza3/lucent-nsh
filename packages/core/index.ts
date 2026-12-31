export {
  buildGlassSurfaceSpec,
  currentPlatformProbe,
  resolveMaterialTier,
  type GlassRole,
  type PlatformProbe,
  type ResolvedGlassSpec,
  type ResolvedMaterialTier,
} from "./material.ts";

export {
  LucentContext,
  LucentProvider,
  useLucent,
  type LucentContextValue,
  type LucentProviderProps,
} from "./provider.tsx";

export {
  ContextTintCard,
  GlassSurface,
  type ContextTintCardProps,
  type GlassRadiusPreset,
  type GlassSurfaceProps,
} from "./glass-surface.tsx";

export { Tactile, type TactileProps } from "./tactile.tsx";

export { LucentWindow, type LucentWindowProps } from "./lucent-window.tsx";

export { BackdropWallpaper, type BackdropWallpaperProps } from "./wallpaper.tsx";

export {
  AppIcon,
  colorSvgDataUri,
  FLUENT_APP_ICONS,
  RenderIcon,
  LUCENT_ICONS,
  LucentIcon,
  LucentIcon as Icon,
  svgDataUri,
  type AppIconProps,
  type FluentAppIconName,
  type IconSource,
  type RenderIconProps,
  type LucentIconName,
  type LucentIconProps,
} from "./icons.tsx";
