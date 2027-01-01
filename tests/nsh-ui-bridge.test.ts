import { describe, expect, test } from "bun:test";
import {
  buildNshUiThemeJson,
  contrastRatio,
  hexToRgb,
  themeJsonToScopeTokens,
  toNshUiScopeTokens,
  validateNshThemeTokenOverride,
} from "../packages/theme/index.ts";

describe("nsh-ui Token Bridge & ThemeScope Interop", () => {
  test("buildNshUiThemeJson emits complete glass, motion, radius, and surface tokens", () => {
    const glassTheme = buildNshUiThemeJson({
      seedHue: 158,
      surfaceStyle: "glass",
      motionPreset: "expressive",
      radiusScale: "lucent",
      buttonShape: "pill",
    });

    expect(glassTheme.cssVars.theme["menu-backdrop-blur"]).toBe("24px");
    expect(glassTheme.cssVars.theme["button-radius"]).toBe("9999px");
    expect(glassTheme.cssVars.theme["scale-active"]).toBe("0.94");
    expect(glassTheme.cssVars.theme["card-shadow"]).toBe("2");
    expect(glassTheme.cssVars.dark["destructive-foreground"]).toBe("#101014");
    expect(glassTheme.cssVars.light["destructive-foreground"]).toBe("#ffffff");

    // Verify dark & light destructive buttons exceed WCAG AA 4.5:1
    const darkDangerCR = contrastRatio(
      hexToRgb(glassTheme.cssVars.dark["destructive-foreground"]),
      hexToRgb(glassTheme.cssVars.dark.destructive),
    );
    const lightDangerCR = contrastRatio(
      hexToRgb(glassTheme.cssVars.light["destructive-foreground"]),
      hexToRgb(glassTheme.cssVars.light.destructive),
    );
    expect(darkDangerCR).toBeGreaterThanOrEqual(4.5);
    expect(lightDangerCR).toBeGreaterThanOrEqual(4.5);
  });

  test("solid, contrast, compact, and reducedMotion options adapt nsh-ui tokens accurately", () => {
    const contrastCompact = buildNshUiThemeJson({
      seedHue: 36,
      surfaceStyle: "contrast",
      radiusScale: "compact",
      buttonShape: "rounded",
      reducedMotion: true,
    });

    expect(contrastCompact.cssVars.theme["menu-backdrop-blur"]).toBe("0px");
    expect(contrastCompact.cssVars.theme["card-shadow"]).toBe("0");
    expect(contrastCompact.cssVars.theme["dialog-shadow"]).toBe("0");
    expect(contrastCompact.cssVars.theme["button-radius"]).toBe("8px");
    expect(contrastCompact.cssVars.theme.duration).toBe("0");
    expect(contrastCompact.cssVars.theme["scale-active"]).toBe("1");
  });

  test("toNshUiScopeTokens emits adaptive { light, dark } pairs by default and flat strings when mode is locked", () => {
    const adaptive = toNshUiScopeTokens({ seedHue: 36, surfaceStyle: "glass" });
    expect(adaptive["menu-backdrop-blur"]).toBe("24px");
    expect(typeof adaptive.primary).toBe("object");
    expect((adaptive.primary as { light: string; dark: string }).light).toMatch(/^#[0-9a-f]{6}$/);
    expect((adaptive.primary as { light: string; dark: string }).dark).toMatch(/^#[0-9a-f]{6}$/);

    const lockedDark = toNshUiScopeTokens({ seedHue: 36, mode: "dark", surfaceStyle: "glass" });
    expect(typeof lockedDark.primary).toBe("string");
    expect(lockedDark["destructive-foreground"]).toBe("#101014");
  });

  test("controlHeightPx emits nsh-ui 0.3 control-height-* and control-height-touch-* tokens alongside control-height", () => {
    const def = buildNshUiThemeJson({ seedHue: 250, controlHeightPx: 32 });
    expect(def.cssVars.theme["control-height"]).toBe("32px");
    expect(def.cssVars.theme["control-height-xs"]).toBe("24px");
    expect(def.cssVars.theme["control-height-sm"]).toBe("28px");
    expect(def.cssVars.theme["control-height-md"]).toBe("32px");
    expect(def.cssVars.theme["control-height-lg"]).toBe("36px");
    expect(def.cssVars.theme["control-height-touch-md"]).toBe("40px");

    const compact = buildNshUiThemeJson({ seedHue: 250, controlHeightPx: 28 });
    expect(compact.cssVars.theme["control-height-xs"]).toBe("20px");
    expect(compact.cssVars.theme["control-height-sm"]).toBe("24px");
    expect(compact.cssVars.theme["control-height-md"]).toBe("28px");
    expect(compact.cssVars.theme["control-height-lg"]).toBe("32px");

    const scopeFromTheme = themeJsonToScopeTokens(compact);
    expect(scopeFromTheme["control-height-md"]).toBe("28px");
    expect(typeof scopeFromTheme.primary).toBe("object");
  });

  test("validateNshThemeTokenOverride accepts valid colors/dimensions and rejects malformed values", () => {
    expect(validateNshThemeTokenOverride("dark", "primary", "#38bdf8").ok).toBe(true);
    expect(validateNshThemeTokenOverride("light", "card", "rgba(255, 255, 255, 0.76)").ok).toBe(true);
    expect(validateNshThemeTokenOverride("theme", "control-height-md", "28px").ok).toBe(true);
    expect(validateNshThemeTokenOverride("theme", "font-sans", '"Geist", sans-serif').ok).toBe(true);

    expect(validateNshThemeTokenOverride("dark", "primary", "not-a-color").ok).toBe(false);
    expect(validateNshThemeTokenOverride("light", "border", "#zzz").ok).toBe(false);
    expect(validateNshThemeTokenOverride("theme", "radius", "big").ok).toBe(false);
    expect(validateNshThemeTokenOverride("theme", "bad token!", "12px").ok).toBe(false);
  });
});
