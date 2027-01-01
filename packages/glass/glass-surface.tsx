import type { Accessor, JSX, StyleProp, ViewProps, ViewStyle } from "nsh";
import { computed, context, split, View } from "nsh";
import { deriveContextTintGradient } from "../theme/derive.ts";
import {
  buildGlassSurfaceSpec,
  type GlassRole,
  type ResolvedGlassSpec,
  type ResolvedMaterialTier,
} from "./material.ts";
import { useLucent } from "./provider.tsx";

export type GlassRadiusPreset = "panel" | "card" | "control" | "pill" | number;

/**
 * Tracks how many `<GlassSurface>` containers enclose the current subtree.
 * When `depth >= 1`, inner glass surfaces automatically downgrade to a crisp translucent
 * card surface (`tier: "nested"`) unless `allowNestedBlur` is explicitly enabled.
 */
export const GlassDepthContext = context<number>(0);

export function useGlassDepth(): number {
  return GlassDepthContext();
}

export function resolveGlassRadius(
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

export interface UseGlassStyleOptions {
  /** Surface role determines platform material & blur tier. Default: `"floating"`. */
  role?: GlassRole;
  /** Semantic radius preset or numeric radius in points. Default: `"panel"` (24pt). */
  radius?: GlassRadiusPreset;
  /** Enables interactive Liquid Glass swell/highlight on Apple/Android 13+. */
  interactive?: boolean;
  /** Opt in to nested blur when already inside a `<GlassSurface>`. Default: `false` (auto-downgrades). */
  allowNestedBlur?: boolean;
  /** Optional explicit material tier override. */
  materialOverride?: ResolvedMaterialTier;
  /** Opt out of backdrop blur readback for large/high-frequency scrollable containers while keeping glass styling. */
  disableBlur?: boolean;
}

/**
 * Memoized reactive helper that computes Lucent's cross-platform glass spec (`style`, `tier`,
 * `windowsBackdrop`, `macosBackdrop`) so you can inject native glass directly into `nsh-ui`
 * components like `<DialogContent style={glass().style}>`, `<Card style={glass().style}>`,
 * `<Popover style={glass().style}>`, or `<SheetContent style={glass().style}>`.
 */
export function useGlassStyle(options: UseGlassStyleOptions = {}): Accessor<ResolvedGlassSpec> {
  const lucent = useLucent();
  const depth = useGlassDepth();

  return computed<ResolvedGlassSpec>(() => {
    const role = options.role ?? "floating";
    const gc = lucent.glassConfig();
    // Independent popovers live in their own overlay layer, so parent depth should not downgrade them.
    const nested =
      role !== "popover" &&
      !options.allowNestedBlur &&
      gc.nestedPolicy !== "allow" &&
      depth >= 1;
    return buildGlassSurfaceSpec({
      palette: lucent.palette(),
      role,
      radius: resolveGlassRadius(options.radius, lucent),
      interactive: options.interactive,
      nested,
      materialOverride: options.materialOverride ?? lucent.materialOverride(),
      glassConfig: gc,
      performanceMode: lucent.effectivePerformanceMode(),
      disableBlur: options.disableBlur,
    });
  });
}

export interface GlassSurfaceProps extends Omit<ViewProps, "style"> {
  /** Surface role determines platform material & blur tier. Default: `"floating"`. */
  surfaceRole?: GlassRole;
  /** Semantic radius preset or numeric radius in points. Default: `"panel"` (24pt). */
  radius?: GlassRadiusPreset;
  /** Enables interactive Liquid Glass swell/highlight on Apple/Android 13+. */
  interactive?: boolean;
  /** Opt in to nested blur even inside another `<GlassSurface>`. Default: `false` (auto-prevents double blur). */
  allowNestedBlur?: boolean;
  /** Optional uniform padding in points. */
  padding?: number;
  /** Optional material tier override for testing or specialized views. */
  materialOverride?: ResolvedMaterialTier;
  /** Opt out of backdrop blur readback for large/high-frequency scrollable containers while keeping glass styling. */
  disableBlur?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Core Lucent frosted-glass surface primitive.
 * Automatically picks the optimal material per OS/version (Apple Liquid Glass, Win11 HostBackdropBrush,
 * macOS NSVisualEffectView, backdropFilter, nested-card, or high-contrast/opaque fallback) with
 * continuous squircle corners, 1px top-lit specular rim, and automatic nested-blur prevention.
 */
export function GlassSurface(props: GlassSurfaceProps): JSX.Element {
  const lucent = useLucent();
  const depth = useGlassDepth();
  const [local, rest] = split(props, [
    "surfaceRole",
    "radius",
    "interactive",
    "allowNestedBlur",
    "padding",
    "materialOverride",
    "disableBlur",
    "style",
    "windows",
    "macos",
    "children",
  ]);

  const spec = computed<ResolvedGlassSpec>(() => {
    const role = local.surfaceRole ?? "floating";
    const gc = lucent.glassConfig();
    const nested =
      role !== "popover" &&
      !local.allowNestedBlur &&
      gc.nestedPolicy !== "allow" &&
      depth >= 1;
    return buildGlassSurfaceSpec({
      palette: lucent.palette(),
      role,
      radius: resolveGlassRadius(local.radius, lucent),
      interactive: local.interactive,
      nested,
      materialOverride: local.materialOverride ?? lucent.materialOverride(),
      glassConfig: gc,
      performanceMode: lucent.effectivePerformanceMode(),
      disableBlur: local.disableBlur,
    });
  });

  return (
    <GlassDepthContext.Provider value={depth + 1}>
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
    </GlassDepthContext.Provider>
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
 * Elevated inner sub-card inside a Lucent glass panel.
 * Supports contextual hue wash (e.g., album-tinted `MediaCard` or status spotlight card).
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
