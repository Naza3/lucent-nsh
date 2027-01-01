import type { LucentPalette, LucentSurfaceStyle } from "../theme/derive.ts";
import type { LucentGlassConfig } from "../theme/studio.ts";

export type GlassRole = "floating" | "behind-window" | "popover" | "island";
export type ResolvedMaterialTier =
  | "liquid"
  | "host-blur"
  | "within-blur"
  | "nested"
  | "opaque"
  | "contrast";

/**
 * Rendering performance policy for frosted-glass backdrops and continuous visual effects:
 * - `"auto"`: `"balanced"` on Windows (caps Direct2D unpooled Gaussian blur radius & pauses idle fullscreen animations), `"quality"` on macOS/iOS/Android/Web.
 * - `"quality"`: Full blur radius, color saturation pass, and continuous ambient animations on every platform.
 * - `"balanced"`: Safe blur radius cap (`12px`) without extra Direct2D ColorMatrix chain on Windows, static aurora mesh, hover-driven BorderBeam, throttled pointer tracking.
 * - `"performance"`: Disables expensive `backdropFilter` readback and continuous animations while keeping translucent glass gradients, specular rims, and WCAG contrast.
 */
export type LucentPerformanceMode = "auto" | "quality" | "balanced" | "performance";
export type ResolvedPerformanceMode = Exclude<LucentPerformanceMode, "auto">;

/**
 * Maximum Direct2D `within-blur` radius (in DIPs) used in `"balanced"` mode on Windows.
 * Direct2D `GaussianBlur` expands backdrop capture by `3 * sigma` on each edge and runs unpooled
 * per-frame readbacks; capping at 12px preserves frosted appearance while cutting fill cost ~5-9x.
 */
export const WINDOWS_BALANCED_BLUR_CAP = 12;

export function resolvePerformanceMode(
  mode: LucentPerformanceMode | undefined,
  env: PlatformProbe,
): ResolvedPerformanceMode {
  if (mode && mode !== "auto") return mode;
  return env.os.toLowerCase() === "windows" ? "balanced" : "quality";
}

export interface PlatformProbe {
  os: string;
  version: string;
  desktop: boolean;
}

export interface GlassStylePatch {
  borderRadius: number;
  borderCurve: "continuous";
  boxShadow?: string;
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
 * Parse a Windows build number from either bare build strings (`"22631"`, `"19045"`),
 * standard NT version strings (`"10.0.22631"`, `"10.0.22631.4169"`), or marketing major (`"11.0"`).
 * Returns `0` when empty/unparseable (dev fallback).
 */
function parseWindowsBuild(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const parts = trimmed.match(/\d+/g);
  if (!parts || parts.length === 0) return 0;
  if (parts.length >= 3) {
    return Number.parseInt(parts[2], 10) || 0;
  }
  const first = Number.parseInt(parts[0], 10) || 0;
  if (first >= 11 && first < 100) return 22000;
  return first;
}

/**
 * Pure, deterministic cross-platform material resolver following NSH official Design Guides.
 * Includes automatic `nested` degradation to prevent double-blur GPU overhead & muddy layering
 * when one glass surface sits inside another.
 * Zero runtime dependency on `nsh` so it can be exhaustively verified in Bun/Node unit tests.
 */
export function resolveMaterialTier(
  role: GlassRole,
  surfaceStyle: LucentSurfaceStyle,
  env: PlatformProbe,
  nested = false,
): ResolvedMaterialTier {
  if (surfaceStyle === "contrast") return "contrast";
  if (nested) return "nested";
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
      const build = parseWindowsBuild(env.version);
      return build === 0 || build >= 22000 ? "host-blur" : "opaque";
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
 * Pure computation of NSH glass style + platform backdrop props for a Lucent surface.
 */
export function buildGlassSurfaceSpecPure(params: {
  palette: LucentPalette;
  role: GlassRole;
  radius: number;
  interactive?: boolean;
  nested?: boolean;
  env: PlatformProbe;
  materialOverride?: ResolvedMaterialTier;
  glassConfig?: Partial<LucentGlassConfig>;
  performanceMode?: LucentPerformanceMode;
  disableBlur?: boolean;
}): ResolvedGlassSpec {
  const { palette, role, radius, interactive = false, env, glassConfig } = params;
  const resolvedPerf = resolvePerformanceMode(params.performanceMode, env);
  const effectiveNested =
    glassConfig?.nestedPolicy === "allow" ? false : (params.nested ?? false);
  const tier =
    params.materialOverride ??
    resolveMaterialTier(role, glassConfig?.surfaceStyle ?? palette.surfaceStyle, env, effectiveNested);
  const isIsland = role === "island";
  const shadow = isIsland ? palette.shadowIsland : palette.shadowPanel;
  const gradTop = isIsland ? palette.islandTop : palette.glassTop;
  const gradBot = isIsland ? palette.islandBot : palette.glassBot;

  const blurPx = Math.max(0, Math.round(glassConfig?.blurPx ?? 36));
  const saturate = +(glassConfig?.saturate ?? 1.6).toFixed(2);
  const liquidVariant = glassConfig?.liquidVariant ?? "regular";
  const isWindows = env.os.toLowerCase() === "windows";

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

    case "nested":
      // Inner surface inside an already-blurred glass parent: crisp translucent card tint, no double blur.
      return {
        tier,
        style: {
          borderRadius: radius,
          borderCurve: "continuous",
          backgroundColor: palette.card,
          borderWidth: 1,
          borderColor: palette.line,
        },
      };

    case "liquid": {
      // CRITICAL NSH rule: never paint backgroundColor over Apple Liquid Glass; use glassTintColor + transparent bg.
      const effectToken: GlassStylePatch["glassEffect"] =
        liquidVariant === "clear"
          ? interactive
            ? "clear interactive"
            : "clear"
          : interactive
            ? "regular interactive"
            : "regular";
      return {
        tier,
        style: {
          ...baseShape,
          backgroundColor: "transparent",
          borderWidth: 0,
          glassEffect: effectToken,
          glassTintColor: palette.glassTint,
        },
      };
    }

    case "host-blur": {
      if (isWindows) {
        if (params.disableBlur || resolvedPerf === "performance") {
          return {
            tier,
            style: {
              ...baseShape,
              backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
              borderWidth: 1,
              borderColor: palette.rimBorderColor,
            },
          };
        }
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

    case "within-blur": {
      if (params.disableBlur || resolvedPerf === "performance" || blurPx <= 0) {
        return {
          tier,
          style: {
            ...baseShape,
            backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
            borderWidth: 1,
            borderColor: palette.rimBorderColor,
          },
        };
      }
      if (isWindows && resolvedPerf === "balanced") {
        const cappedBlur = Math.min(blurPx, WINDOWS_BALANCED_BLUR_CAP);
        return {
          tier,
          style: {
            ...baseShape,
            backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
            backdropFilter: `blur(${cappedBlur}px)`,
            borderWidth: 0,
          },
        };
      }
      return {
        tier,
        style: {
          ...baseShape,
          backgroundImage: `linear-gradient(180deg, ${gradTop} 0%, ${gradBot} 100%)`,
          backdropFilter: `blur(${blurPx}px) saturate(${saturate})`,
          borderWidth: 0,
        },
      };
    }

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
