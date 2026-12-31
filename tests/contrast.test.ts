import { describe, expect, test } from "bun:test";
import {
  buildNshThemeJson,
  contrastRatio,
  deriveLucentPalette,
  evaluateSimpleArithmetic,
  extractHueFromCssColor,
  hexToRgb,
  toNshBaseThemeTokens,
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

          // 5. nsh/base token bridge contains all required keys
          const baseTokens = toNshBaseThemeTokens(p);
          expect(baseTokens.background).toBeTruthy();
          expect(baseTokens.foreground).toBeTruthy();
          expect(baseTokens.primary).toBeTruthy();
          expect(baseTokens["primary-foreground"]).toBeTruthy();
        }
      });
    }
  }

  test("extractHueFromCssColor parses hex and rgb accurately", () => {
    expect(Math.round(extractHueFromCssColor("#8B7CF6") ?? -1)).toBe(247);
    expect(Math.round(extractHueFromCssColor("rgb(47, 124, 246)") ?? -1)).toBe(217);
    expect(extractHueFromCssColor("#ffffff")).toBeNull();
  });

  test("safe arithmetic evaluator handles valid expressions and rejects invalid input", () => {
    expect(evaluateSimpleArithmetic("128 * 4")).toBe(512);
    expect(evaluateSimpleArithmetic("(10 + 5) / 3")).toBe(5);
    expect(evaluateSimpleArithmetic("1 / 0")).toBeNull();
    expect(evaluateSimpleArithmetic("alert(1)")).toBeNull();
  });

  test("packages/theme/theme.json matches buildNshThemeJson(250) with zero drift", () => {
    expect(themeJson).toEqual(buildNshThemeJson(250, "Lucent"));
  });
});
