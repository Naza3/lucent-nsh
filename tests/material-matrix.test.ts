import { describe, expect, test } from "bun:test";
import {
  buildGlassSurfaceSpecPure as buildGlassSurfaceSpec,
  resolveMaterialTier,
  resolvePerformanceMode,
  WINDOWS_BALANCED_BLUR_CAP,
  type PlatformProbe,
} from "../packages/glass/material-resolver.ts";
import { deriveLucentPalette } from "../packages/theme/derive.ts";

describe("Cross-Platform Glass Material Matrix & Nested-Blur Prevention", () => {
  const darkGlass = deriveLucentPalette({ seedHue: 250, mode: "dark", surfaceStyle: "glass" });
  const darkSolid = deriveLucentPalette({ seedHue: 250, mode: "dark", surfaceStyle: "solid" });
  const darkContrast = deriveLucentPalette({ seedHue: 250, mode: "dark", surfaceStyle: "contrast" });

  const macos26: PlatformProbe = { os: "macos", version: "26.0", desktop: true };
  const macos15: PlatformProbe = { os: "macos", version: "15.4", desktop: true };
  const ios26: PlatformProbe = { os: "ios", version: "26.0", desktop: false };
  const win11: PlatformProbe = { os: "windows", version: "22631", desktop: true };
  const win11Full: PlatformProbe = { os: "windows", version: "10.0.22631", desktop: true };
  const win11BuildRev: PlatformProbe = { os: "windows", version: "10.0.22631.4169", desktop: true };
  const win11Marketing: PlatformProbe = { os: "windows", version: "11.0", desktop: true };
  const win10: PlatformProbe = { os: "windows", version: "19045", desktop: true };
  const win10Full: PlatformProbe = { os: "windows", version: "10.0.19045", desktop: true };
  const android14: PlatformProbe = { os: "android", version: "34", desktop: false };
  const android12: PlatformProbe = { os: "android", version: "31", desktop: false };
  const android10: PlatformProbe = { os: "android", version: "29", desktop: false };
  const linux: PlatformProbe = { os: "linux", version: "6.8", desktop: true };

  test("macOS 26+ and iOS 26+ use Apple Liquid Glass with transparent background and NO macos.backdrop", () => {
    for (const env of [macos26, ios26]) {
      const spec = buildGlassSurfaceSpec({
        palette: darkGlass,
        role: "island",
        radius: 9999,
        interactive: true,
        env,
      });
      expect(spec.tier).toBe("liquid");
      expect(spec.style.backgroundColor).toBe("transparent");
      expect(spec.style.glassEffect).toBe("regular interactive");
      expect(spec.style.glassTintColor).toBe(darkGlass.glassTint);
      expect(spec.macosBackdrop).toBeUndefined();
      expect(spec.style.borderCurve).toBe("continuous");
    }
  });

  test("macOS 14-15 falls back to behindWindow NSVisualEffectView for islands and backdropFilter in-app", () => {
    const island = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "island",
      radius: 9999,
      env: macos15,
    });
    expect(island.tier).toBe("host-blur");
    expect(island.macosBackdrop?.blending).toBe("behindWindow");

    const floating = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "floating",
      radius: 24,
      env: macos15,
    });
    expect(floating.tier).toBe("within-blur");
    expect(floating.style.backdropFilter).toContain("blur(");
  });

  test("Windows 11 uses HostBackdropBrush for islands, backdropFilter in-app, and near-opaque for popovers", () => {
    const island = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "island",
      radius: 9999,
      env: win11,
    });
    expect(island.tier).toBe("host-blur");
    expect(island.windowsBackdrop).toEqual({ material: "blur" });

    const floating = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "floating",
      radius: 24,
      env: win11,
    });
    expect(floating.tier).toBe("within-blur");

    const popover = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "popover",
      radius: 14,
      env: win11,
    });
    expect(popover.tier).toBe("opaque");
    expect(popover.style.backgroundColor).toBe(darkGlass.popoverSurface);

    // Full NT version strings (e.g. NSH platform.version "10.0.22631") resolve to Win11 host-blur
    expect(resolveMaterialTier("island", "glass", win11Full)).toBe("host-blur");
    expect(resolveMaterialTier("behind-window", "glass", win11BuildRev)).toBe("host-blur");
    expect(resolveMaterialTier("island", "glass", win11Marketing)).toBe("host-blur");
    expect(resolveMaterialTier("island", "glass", win10Full)).toBe("opaque");
  });

  test("Windows 10, older Android, and Linux safely fall back to crisp opaque surfaces", () => {
    expect(resolveMaterialTier("island", "glass", win10)).toBe("opaque");
    expect(resolveMaterialTier("floating", "glass", android14)).toBe("liquid");
    expect(resolveMaterialTier("floating", "glass", android12)).toBe("within-blur");
    expect(resolveMaterialTier("floating", "glass", android10)).toBe("opaque");
    expect(resolveMaterialTier("floating", "glass", linux)).toBe("opaque");
  });

  test("nested surfaces automatically downgrade to inner card tint without double blur", () => {
    for (const env of [macos26, macos15, win11, android14]) {
      const nestedSpec = buildGlassSurfaceSpec({
        palette: darkGlass,
        role: "floating",
        radius: 14,
        nested: true,
        env,
      });
      expect(nestedSpec.tier).toBe("nested");
      expect(nestedSpec.style.backgroundColor).toBe(darkGlass.card);
      expect(nestedSpec.style.borderWidth).toBe(1);
      expect(nestedSpec.style.borderColor).toBe(darkGlass.line);
      expect(nestedSpec.style.backdropFilter).toBeUndefined();
      expect(nestedSpec.style.glassEffect).toBeUndefined();
      expect(nestedSpec.macosBackdrop).toBeUndefined();
      expect(nestedSpec.windowsBackdrop).toBeUndefined();
    }

    // Contrast mode still wins over nested downgrade so accessibility borders stay crisp
    expect(resolveMaterialTier("floating", "contrast", macos26, true)).toBe("contrast");
  });

  test("solid and high-contrast modes override glass on every platform", () => {
    const solid = buildGlassSurfaceSpec({
      palette: darkSolid,
      role: "island",
      radius: 9999,
      env: macos26,
    });
    expect(solid.tier).toBe("opaque");
    expect(solid.style.glassEffect).toBeUndefined();

    const contrast = buildGlassSurfaceSpec({
      palette: darkContrast,
      role: "floating",
      radius: 24,
      env: win11,
    });
    expect(contrast.tier).toBe("contrast");
    expect(contrast.style.borderWidth).toBe(1.5);
    expect(contrast.windowsBackdrop).toBeUndefined();
  });

  test("performanceMode caps Windows Direct2D within-blur in auto/balanced and disables blur readbacks in performance mode", () => {
    expect(resolvePerformanceMode("auto", win11)).toBe("balanced");
    expect(resolvePerformanceMode("auto", win10)).toBe("balanced");
    expect(resolvePerformanceMode("auto", macos26)).toBe("quality");
    expect(resolvePerformanceMode("auto", { os: "web", version: "", desktop: true })).toBe("quality");
    expect(resolvePerformanceMode("quality", win11)).toBe("quality");
    expect(resolvePerformanceMode("performance", macos26)).toBe("performance");

    // Windows auto -> balanced: caps blur at WINDOWS_BALANCED_BLUR_CAP and omits extra ColorMatrix saturate pass
    const winAuto = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "floating",
      radius: 24,
      env: win10,
      glassConfig: { blurPx: 44, saturate: 1.8 },
    });
    expect(winAuto.tier).toBe("within-blur");
    expect(winAuto.style.backdropFilter).toBe(`blur(${WINDOWS_BALANCED_BLUR_CAP}px)`);

    // Windows explicit quality: keeps full blur + saturate
    const winQuality = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "floating",
      radius: 24,
      env: win10,
      performanceMode: "quality",
      glassConfig: { blurPx: 44, saturate: 1.8 },
    });
    expect(winQuality.style.backdropFilter).toBe("blur(44px) saturate(1.8)");

    // Performance mode & disableBlur eliminate backdropFilter and windowsBackdrop while preserving gradient rim
    const winPerfFloating = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "floating",
      radius: 24,
      env: win11,
      performanceMode: "performance",
      glassConfig: { blurPx: 36, saturate: 1.6 },
    });
    expect(winPerfFloating.style.backdropFilter).toBeUndefined();
    expect(winPerfFloating.style.backgroundImage).toContain("linear-gradient");
    expect(winPerfFloating.style.borderWidth).toBe(1);

    const winPerfIsland = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "island",
      radius: 9999,
      env: win11,
      performanceMode: "performance",
    });
    expect(winPerfIsland.windowsBackdrop).toBeUndefined();

    const optOut = buildGlassSurfaceSpec({
      palette: darkGlass,
      role: "floating",
      radius: 24,
      env: macos15,
      disableBlur: true,
    });
    expect(optOut.style.backdropFilter).toBeUndefined();
  });
});
