import type { JSX, StyleProp, ViewProps, ViewStyle } from "nsh";
import { split, View } from "nsh";
import { deriveContextTintGradient } from "../theme/derive.ts";
import { buildGlassSurfaceSpec, type GlassRole, type ResolvedMaterialTier } from "./material.ts";
import { useLucent } from "./provider.tsx";

export type GlassRadiusPreset = "panel" | "card" | "control" | "pill" | number;

export interface GlassSurfaceProps extends Omit<ViewProps, "style"> {
  /** Surface role determines platform material & blur tier. Default: `"floating"`. */
  surfaceRole?: GlassRole;
  /** Semantic radius preset or numeric radius in points. Default: `"panel"` (24pt). */
  radius?: GlassRadiusPreset;
  /** Enables interactive Liquid Glass swell/highlight on Apple/Android 13+. */
  interactive?: boolean;
  /** Optional uniform padding in points. */
  padding?: number;
  /** Optional material tier override for testing or specialized views. */
  materialOverride?: ResolvedMaterialTier;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

function resolveRadius(
  preset: GlassRadiusPreset | undefined,
  lucent: ReturnType<typeof useLucent>,
): number {
  const r = lucent.radii();
  if (typeof preset === "number") return preset;
  switch (preset) {
    case "card":
      return r.card;
    case "control":
      return r.control;
    case "pill":
      return r.pill;
    case "panel":
    default:
      return r.panel;
  }
}

/**
 * Core Lucent frosted-glass surface primitive.
 * Automatically picks the optimal material per OS/version (Liquid Glass, Win11 HostBackdropBrush,
 * macOS NSVisualEffectView, backdropFilter, or high-contrast/opaque fallback) with continuous squircle corners
 * and 1px top-lit specular inset rim.
 */
export function GlassSurface(props: GlassSurfaceProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "surfaceRole",
    "radius",
    "interactive",
    "padding",
    "materialOverride",
    "style",
    "windows",
    "macos",
    "children",
  ]);

  const spec = () =>
    buildGlassSurfaceSpec({
      palette: lucent.palette(),
      role: local.surfaceRole ?? "floating",
      radius: resolveRadius(local.radius, lucent),
      interactive: local.interactive,
      materialOverride: local.materialOverride ?? lucent.materialOverride(),
    });

  return (
    <View
      {...rest}
      windows={
        spec().windowsBackdrop
          ? { ...local.windows, backdrop: spec().windowsBackdrop }
          : local.windows
      }
      macos={
        spec().macosBackdrop
          ? { ...local.macos, backdrop: spec().macosBackdrop }
          : local.macos
      }
      style={[
        spec().style,
        local.padding !== undefined ? { padding: local.padding } : undefined,
        local.style,
      ]}
    >
      {local.children}
    </View>
  );
}

export interface ContextTintCardProps extends Omit<ViewProps, "style"> {
  /** Local hue (0..360) for contextual tinting (e.g., 36° warm amber for album art). Omit for neutral card surface. */
  hue?: number;
  padding?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Elevated inner sub-card inside a Smooth glass panel.
 * Supports contextual hue wash (matching Smooth's album-tinted music card).
 */
export function ContextTintCard(props: ContextTintCardProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["hue", "padding", "radius", "style", "children"]);

  return (
    <View
      {...rest}
      style={[
        {
          borderRadius: local.radius ?? lucent.radii().card,
          borderCurve: "continuous",
          padding: local.padding ?? 12,
          borderWidth: 1,
          borderColor: lucent.palette().line,
          backgroundColor: local.hue === undefined ? lucent.palette().card : undefined,
          backgroundImage:
            local.hue !== undefined
              ? deriveContextTintGradient(local.hue, lucent.mode())
              : undefined,
        },
        local.style,
      ]}
    >
      {local.children}
    </View>
  );
}
