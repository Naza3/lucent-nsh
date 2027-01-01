import { describe, expect, test } from "bun:test";
import { evaluateSimpleArithmetic } from "../packages/shell/arithmetic.ts";
import {
  buildNshThemeJson,
  compositeOver,
  contrastRatio,
  deriveBackdropMesh,
  deriveHueAccent,
  deriveLucentPalette,
  extractHueFromCssColor,
  hexToRgb,
  parseCssColorToRgba,
  toNshUiColorTokens,
} from "../packages/theme/index.ts";
import themeJson from "../packages/theme/theme.json";

describe("Lucent 360° Dynamic Hue WCAG Contrast Gate", () => {
  const hues = Array.from({ length: 24 }, (_, i) => i * 15);
  const modes = ["dark", "light"] as const;
  const surfaces = ["glass", "solid", "contrast"] as const;

  for (const mode of modes) {
    for (const surfaceStyle of surfaces) {
      test(`${mode} / ${surfaceStyle}: all 24 hues pass WCAG contrast invariants`, () => {
        for (const seedHue of hues) {
          const p = deriveLucentPalette({ seedHue, mode, surfaceStyle });
          const fg = hexToRgb(p.foreground);
          const bg = hexToRgb(p.solidSurface);
          const primary = hexToRgb(p.primary);
          const onPrimary = hexToRgb(p.primaryForeground);

          // 1. Primary body text on panel surface >= 10:1
          expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(10);

          // 2. Primary accent on panel surface >= 4.5:1
          expect(contrastRatio(primary, bg)).toBeGreaterThanOrEqual(4.5);

          // 3. Button text on primary accent fill >= 4.5:1
          expect(contrastRatio(onPrimary, primary)).toBeGreaterThanOrEqual(4.5);

          // 4. Semantic status colors >= 4.5:1 against solid surface
          expect(contrastRatio(hexToRgb(p.good), bg)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(hexToRgb(p.warn), bg)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(hexToRgb(p.bad), bg)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(hexToRgb(p.info), bg)).toBeGreaterThanOrEqual(4.5);

          // 5. Filled status button foregrounds >= 4.5:1 against their fills (catches dark danger bug)
          expect(contrastRatio(hexToRgb(p.goodForeground), hexToRgb(p.good))).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(hexToRgb(p.warnForeground), hexToRgb(p.warn))).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(hexToRgb(p.badForeground), hexToRgb(p.bad))).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(hexToRgb(p.infoForeground), hexToRgb(p.info))).toBeGreaterThanOrEqual(4.5);

          // 6. Alpha-composited glass surface + muted ink contrast via compositeOver
          const glassTop = parseCssColorToRgba(p.glassTop);
          const muted = parseCssColorToRgba(p.mutedForeground);
          expect(glassTop).not.toBeNull();
          expect(muted).not.toBeNull();
          const sampleBackdrop = mode === "dark" ? hexToRgb("#3b3768") : hexToRgb("#d6d0ec");
          const effectiveSurface = compositeOver(glassTop!.rgb, glassTop!.alpha, sampleBackdrop);
          const effectiveMuted = compositeOver(muted!.rgb, muted!.alpha, effectiveSurface);
          expect(contrastRatio(fg, effectiveSurface)).toBeGreaterThanOrEqual(7);
          expect(contrastRatio(effectiveMuted, effectiveSurface)).toBeGreaterThanOrEqual(4.5);

          // 7. nsh-ui token bridge contains core keys
          const baseTokens = toNshUiColorTokens(p);
          expect(baseTokens.background).toBeTruthy();
          expect(baseTokens.foreground).toBeTruthy();
          expect(baseTokens.primary).toBeTruthy();
          expect(baseTokens["primary-foreground"]).toBeTruthy();
          expect(baseTokens["destructive-foreground"]).toBe(p.badForeground);
        }
      });
    }
  }

  test("deriveHueAccent maintains WCAG AA foreground contrast across all 360° hues", () => {
    for (const mode of modes) {
      for (const hue of hues) {
        const accent = deriveHueAccent(hue, mode);
        expect(
          contrastRatio(hexToRgb(accent.foreground), hexToRgb(accent.primary)),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("deriveBackdropMesh reacts dynamically to seedHue, mode, and intensity", () => {
    const lavenderDark = deriveBackdropMesh(250, "dark", "balanced");
    const emeraldDark = deriveBackdropMesh(158, "dark", "balanced");
    const emeraldLight = deriveBackdropMesh(158, "light", "balanced");
    const emeraldVivid = deriveBackdropMesh(158, "dark", "vivid");

    expect(lavenderDark.backgroundImage).not.toBe(emeraldDark.backgroundImage);
    expect(lavenderDark.backgroundColor).not.toBe(emeraldDark.backgroundColor);
    expect(emeraldDark.backgroundImage).not.toBe(emeraldLight.backgroundImage);
    expect(emeraldDark.backgroundImage).not.toBe(emeraldVivid.backgroundImage);
  });

  test("extractHueFromCssColor & parseCssColorToRgba parse hex, rgb, and rgba accurately", () => {
    expect(Math.round(extractHueFromCssColor("#8B7CF6") ?? -1)).toBe(247);
    expect(Math.round(extractHueFromCssColor("rgb(47, 124, 246)") ?? -1)).toBe(217);
    expect(Math.round(extractHueFromCssColor("rgba(16, 185, 129, 0.8)") ?? -1)).toBe(160);
    expect(extractHueFromCssColor("#ffffff")).toBeNull();
    expect(parseCssColorToRgba("rgba(255, 255, 255, 0.68)")?.alpha).toBeCloseTo(0.68, 3);
    expect(parseCssColorToRgba("not-a-color")).toBeNull();
  });

  test("safe arithmetic evaluator handles valid expressions and rejects invalid input", () => {
    expect(evaluateSimpleArithmetic("128 * 4")).toBe(512);
    expect(evaluateSimpleArithmetic("(10 + 5) / 3")).toBe(5);
    expect(evaluateSimpleArithmetic("1 / 0")).toBeNull();
    expect(evaluateSimpleArithmetic("alert(1)")).toBeNull();
  });

  test("all 24 hues × 2 modes × 4 tintDensities × 6 baseTones pass primary-on-glass and muted-on-glass WCAG AA", () => {
    const densities = ["airy", "balanced", "frosted", "dense"] as const;
    const baseTones = ["tinted", "neutral", "slate", "zinc", "stone", "silver"] as const;
    for (const mode of modes) {
      const worstWallpaper = mode === "dark" ? hexToRgb("#2d3a58") : hexToRgb("#d6dff5");
      for (const tintDensity of densities) {
        for (const baseTone of baseTones) {
          for (const seedHue of hues) {
            const p = deriveLucentPalette({
              seedHue,
              mode,
              surfaceStyle: "glass",
              tintDensity,
              baseTone,
            });
            const glassTop = parseCssColorToRgba(p.glassTop)!;
            const muted = parseCssColorToRgba(p.mutedForeground)!;
            const effSurface = compositeOver(glassTop.rgb, glassTop.alpha, worstWallpaper);
            const effMuted = compositeOver(muted.rgb, muted.alpha, effSurface);
            const primary = hexToRgb(p.primary);
            const onPrimary = hexToRgb(p.primaryForeground);

            expect(contrastRatio(hexToRgb(p.foreground), effSurface)).toBeGreaterThanOrEqual(7);
            expect(contrastRatio(effMuted, effSurface)).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(primary, effSurface)).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(onPrimary, primary)).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });

  test("packages/theme/theme.json matches buildNshThemeJson(250) with zero drift", () => {
    expect(themeJson).toEqual(buildNshThemeJson(250, "Lucent"));
  });
});
