import { platform } from "nsh";
import type { LucentPalette } from "../theme/derive.ts";
import type { LucentGlassConfig } from "../theme/studio.ts";
import {
  buildGlassSurfaceSpecPure,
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
} from "./material-resolver.ts";

export {
  buildGlassSurfaceSpecPure,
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
};

export function currentPlatformProbe(): PlatformProbe {
  return {
    os: platform.os,
    version: platform.version ?? "",
    desktop: platform.desktop,
  };
}

/**
 * Compute NSH glass surface style + platform backdrop props, defaulting `env` to the live NSH platform.
 */
export function buildGlassSurfaceSpec(params: {
  palette: LucentPalette;
  role: GlassRole;
  radius: number;
  interactive?: boolean;
  nested?: boolean;
  env?: PlatformProbe;
  materialOverride?: ResolvedMaterialTier;
  glassConfig?: Partial<LucentGlassConfig>;
  performanceMode?: LucentPerformanceMode;
  disableBlur?: boolean;
}): ResolvedGlassSpec {
  return buildGlassSurfaceSpecPure({
    ...params,
    env: params.env ?? currentPlatformProbe(),
  });
}
