import type { LucentPalette, LucentSurfaceStyle } from "../theme/derive.ts";

export type GlassRole = "floating" | "behind-window" | "popover" | "island";
export type ResolvedMaterialTier = "liquid" | "host-blur" | "within-blur" | "opaque" | "contrast";

export interface PlatformProbe {
  os: string;
  version: string;
  desktop: boolean;
}

export interface GlassStylePatch {
  borderRadius: number;
  borderCurve: "continuous";
  boxShadow: string;
  backgroundColor?: string;
  backgroundImage?: string;
  backdropFilter?: string;
  borderWidth: number;
  borderColor?: string;
  glassEffect?: "none" | "regular" | "clear" | "regular interactive" | "clear interactive";
  glassTintColor?: string;
}

export interface ResolvedGlassSpec {
  tier: ResolvedMaterialTier;
  style: GlassStylePatch;
  windowsBackdrop?: { material: "blur" };
  macosBackdrop?: {
    material: "hudWindow";
    blending: "behindWindow";
    state: "active";
  };
}

function parseMajorVersion(raw: string): number {
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Pure, deterministic 4-tier cross-platform material resolver following NSH official Design Guides.
 * Zero runtime dependency on `nsh` so it can be exhaustively verified in Bun/Node unit tests as well as NSH runtime.
 */
export function resolveMaterialTier(
  role: GlassRole,
  surfaceStyle: LucentSurfaceStyle,
  env: PlatformProbe,
): ResolvedMaterialTier {
  if (surfaceStyle === "contrast") return "contrast";
  if (surfaceStyle === "solid") return "opaque";

  const os = env.os.toLowerCase();
  const ver = parseMajorVersion(env.version);

  // macOS 26+ and iOS 26+: Apple Liquid Glass
  if ((os === "macos" || os === "ios") && ver >= 26) {
    return "liquid";
  }

  // Earlier macOS (14–25): NSVisualEffectView behindWindow for see-through surfaces, backdropFilter in-app
  if (os === "macos") {
    return role === "behind-window" || role === "island" ? "host-blur" : "within-blur";
  }

  // Earlier iOS (< 26)
  if (os === "ios") {
    return "within-blur";
  }

  // Android 13+ (API 33+): NSH refractive glass; API 31–32: blur; older: opaque
  if (os === "android") {
    if (ver >= 33) return "liquid";
    if (ver >= 31) return "within-blur";
    return "opaque";
  }

  // Windows 11 (build >= 22000 or empty version in dev):
  // - behind-window / island uses HostBackdropBrush (`windows={{ backdrop: { material: "blur" } }}`)
  // - independent popovers stay near-opaque (0.95) to prevent Win32 partial-repaint blur ghosting
  // - in-app floating panels use backdropFilter
  if (os === "windows") {
    if (role === "popover") return "opaque";
    if (role === "behind-window" || role === "island") {
      return ver === 0 || ver >= 22000 ? "host-blur" : "opaque";
    }
    return "within-blur";
  }

  // Linux has no standard compositor backdrop material -> crisp opaque fallback
  if (os === "linux") {
    return "opaque";
  }

  // Web / GPUI / other targets: CSS backdropFilter
  return "within-blur";
}

/**
 * Pure computation of NSH glass style + platform backdrop props for a Smooth surface.
 */
export function buildGlassSurfaceSpecPure(params: {
  palette: LucentPalette;
  role: GlassRole;
  radius: number;
  interactive?: boolean;
  env: PlatformProbe;
  materialOverride?: ResolvedMaterialTier;
}): ResolvedGlassSpec {
  const { palette, role, radius, interactive = false, env } = params;
  const tier = params.materialOverride ?? resolveMaterialTier(role, palette.surfaceStyle, env);
  const isIsland = role === "island";
  const shadow = isIsland ? palette.shadowIsland : palette.shadowPanel;
  const gradTop = isIsland ? palette.islandTop : palette.glassTop;
  const gradBot = isIsland ? palette.islandBot : palette.glassBot;

  const baseShape = {
    borderRadius: radius,
    borderCurve: "continuous" as const,
    boxShadow: shadow,
  };

  switch (tier) {
    case "contrast":
      return {
        tier,
        style: {
          ...baseShape,
          backgroundColor: palette.solidSurface,
          borderWidth: 1.5,
          borderColor: palette.rimBorderColor,
        },
      };

    case "liquid":
      // CRITICAL NSH rule: never paint backgroundColor over Apple Liquid Glass; use glassTintColor + transparent bg.
      return {
        tier,
        style: {
          ...baseShape,
          backgroundColor: "transparent",
          borderWidth: 0,
          glassEffect: interactive ? "regular interactive" : "regular",
          glassTintColor: palette.glassTint,
        },
      };

    case "host-blur": {
      const os = env.os.toLowerCase();
      if (os === "windows") {
        return {
          tier,
          style: {
            ...baseShape,
            backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
            borderWidth: 0,
          },
          windowsBackdrop: { material: "blur" },
        };
      }
      return {
        tier,
        style: {
          ...baseShape,
          backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
          borderWidth: 0,
        },
        macosBackdrop: {
          material: "hudWindow",
          blending: "behindWindow",
          state: "active",
        },
      };
    }

    case "within-blur":
      return {
        tier,
        style: {
          ...baseShape,
          backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
          backdropFilter: "blur(36px) saturate(1.6)",
          borderWidth: 0,
        },
      };

    case "opaque":
    default:
      return {
        tier: "opaque",
        style: {
          ...baseShape,
          backgroundColor: role === "popover" ? palette.popoverSurface : palette.solidSurface,
          borderWidth: 1,
          borderColor: palette.rimBorderColor,
        },
      };
  }
}
