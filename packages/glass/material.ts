import { platform } from "nsh";
import type { LucentPalette } from "../theme/derive.ts";
import type { LucentGlassConfig } from "../theme/studio.ts";
import {
  buildGlassSurfaceSpecPure,
  resolveMaterialTier,
  type GlassRole,
  type GlassStylePatch,
  type PlatformProbe,
  type ResolvedGlassSpec,
  type ResolvedMaterialTier,
} from "./material-resolver.ts";

export {
  buildGlassSurfaceSpecPure,
  resolveMaterialTier,
  type GlassRole,
  type GlassStylePatch,
  type PlatformProbe,
  type ResolvedGlassSpec,
  type ResolvedMaterialTier,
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
}): ResolvedGlassSpec {
  return buildGlassSurfaceSpecPure({
    ...params,
    env: params.env ?? currentPlatformProbe(),
  });
}
