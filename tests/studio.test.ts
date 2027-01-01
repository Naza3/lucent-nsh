import { describe, expect, test } from "bun:test";
import { buildGlassSurfaceSpecPure } from "../packages/glass/material-resolver.ts";
import {
  buildNshUiThemeJson,
  composeLucentTheme,
  decodeLucentLook,
  DEFAULT_STUDIO_CHOICES,
  deriveLucentPalette,
  encodeLucentLook,
  evaluateThemeContrast,
  extractThemeSpecFromFile,
  LOOK_CODEC_VERSION,
  LUCENT_PRESETS,
  mergeNshThemeVars,
  PRESET_STYLES,
  shuffleLucentLook,
  themeFromLucentLook,
  toPureNshUiTheme,
  type LucentStudioChoices,
} from "../packages/theme/index.ts";

describe("Lucent Unified Theme & Frosted-Glass Studio Engine", () => {
  test("BigInt Base62 look codec emits versioned l1-... codes and round-trips every curated preset, legacy v0 code, and URL", () => {
    for (const preset of LUCENT_PRESETS) {
      const code = encodeLucentLook(preset.choices);
      expect(code.startsWith(`l${LOOK_CODEC_VERSION}-`)).toBe(true);
      expect(code.length).toBeLessThanOrEqual(14);

      const decoded = decodeLucentLook(code);
      expect(decoded).not.toBeNull();
      expect(decoded).toEqual(preset.choices);

      // Backward compatibility: legacy unversioned `l<base62>` decodes identically
      const legacyCode = `l${code.slice(`l${LOOK_CODEC_VERSION}-`.length)}`;
      expect(decodeLucentLook(legacyCode)).toEqual(preset.choices);

      const fromUrl = decodeLucentLook(`https://naza3.github.io/lucent-nsh/customize?look=${code}&mode=dark`);
      expect(fromUrl).toEqual(preset.choices);
    }

    // Legacy hardcoded codes in docs & tests remain decodable
    expect(decodeLucentLook("l86MFOaIJU")).toEqual(DEFAULT_STUDIO_CHOICES);
    expect(decodeLucentLook("l9LUlXx6Iu")).not.toBeNull();
    // Unknown future codec version is rejected cleanly
    expect(decodeLucentLook("l99-86MFOaIJU")).toBeNull();
    expect(decodeLucentLook("l0-86MFOaIJU")).toBeNull();
  });

  test("default composed theme names never duplicate the Lucent prefix", () => {
    for (const style of PRESET_STYLES) {
      const composed = composeLucentTheme({ ...DEFAULT_STUDIO_CHOICES, preset: style.id });
      expect(composed.name.startsWith("Lucent Lucent")).toBe(false);
    }
    expect(composeLucentTheme(DEFAULT_STUDIO_CHOICES).name).toBe("Lucent Glass");
  });

  test("BigInt Base62 codec round-trips extreme boundary choices including 359° hue, 64px blur, 2.2 saturate", () => {
    const extreme: LucentStudioChoices = {
      preset: "contrast",
      surface: "glass",
      baseTone: "silver",
      hue: 359,
      accentPreset: "mono",
      chart: "sunset",
      headingFont: "mono",
      bodyFont: "serif",
      iconLibrary: "remix",
      radius: "pill",
      menuSurface: "inverted-glass",
      menuAccent: "bold",
      glassDensity: "dense",
      blurPx: 64,
      saturate: 2.2,
      liquidVariant: "clear",
      specularRim: false,
      effectsPack: "none",
      density: "compact",
      nestedPolicy: "allow",
    };

    const code = encodeLucentLook(extreme);
    const decoded = decodeLucentLook(code);
    expect(decoded).toEqual(extreme);

    const invalidCodes = ["", "b123", "l", "l!!!", "lZZZZZZZZZZZZZZZ"];
    for (const bad of invalidCodes) {
      expect(decodeLucentLook(bad)).toBeNull();
    }
  });

  test("every curated preset passes WCAG AA contrast audit and emits valid unified + pure nsh-ui theme JSON", () => {
    for (const preset of LUCENT_PRESETS) {
      const theme = composeLucentTheme(preset.choices, { name: preset.label });
      expect(theme.name).toBe(preset.label);
      expect(theme.look).toBe(encodeLucentLook(preset.choices));
      expect(theme.lucent.version).toBe(1);
      expect(Object.keys(theme.cssVars.light).length).toBeGreaterThan(50);
      expect(Object.keys(theme.cssVars.dark).length).toBeGreaterThan(50);

      const pure = toPureNshUiTheme(theme);
      expect("lucent" in pure).toBe(false);
      expect(pure.cssVars).toEqual(theme.cssVars);

      const audit = evaluateThemeContrast(theme);
      expect(audit.passesAA).toBe(true);
    }
  });

  test("shuffleLucentLook strictly preserves locked axes while varying unlocked axes", () => {
    let seed = 42;
    const prng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const base: LucentStudioChoices = {
      ...DEFAULT_STUDIO_CHOICES,
      hue: 185,
      blurPx: 44,
      liquidVariant: "clear",
    };
    const shuffled = shuffleLucentLook(base, ["hue", "blurPx", "liquidVariant"], prng);
    expect(shuffled.hue).toBe(185);
    expect(shuffled.blurPx).toBe(44);
    expect(shuffled.liquidVariant).toBe("clear");
    expect(encodeLucentLook(shuffled)).not.toBe(encodeLucentLook(base));
  });

  test("custom LucentGlassConfig controls material-resolver blur, saturate, Liquid Glass clear variant, and nested policy", () => {
    const appleTheme = themeFromLucentLook(encodeLucentLook(LUCENT_PRESETS[1].choices));
    expect(appleTheme).not.toBeNull();
    const gc = appleTheme!.lucent.material;
    const palette = deriveLucentPalette({
      seedHue: appleTheme!.lucent.seed.hue,
      mode: "dark",
      surfaceStyle: gc.surfaceStyle,
      baseTone: appleTheme!.lucent.seed.baseTone,
      tintDensity: gc.tintDensity,
      specularRim: gc.specularRim,
    });

    // macOS 26 Liquid Glass honors `clear` variant
    const liquidSpec = buildGlassSurfaceSpecPure({
      palette,
      role: "floating",
      radius: 24,
      interactive: true,
      env: { os: "macos", version: "26.0", desktop: true },
      glassConfig: gc,
    });
    expect(liquidSpec.tier).toBe("liquid");
    expect(liquidSpec.style.glassEffect).toBe("clear interactive");
    expect(liquidSpec.style.backgroundColor).toBe("transparent");

    // Web/GPUI within-blur honors custom blurPx (44px) and saturate (1.8)
    const webSpec = buildGlassSurfaceSpecPure({
      palette,
      role: "floating",
      radius: 24,
      env: { os: "web", version: "", desktop: true },
      glassConfig: gc,
    });
    expect(webSpec.tier).toBe("within-blur");
    expect(webSpec.style.backdropFilter).toBe("blur(44px) saturate(1.8)");

    // Nested policy "allow" overrides nested downgrade when explicitly opted in
    const nestedAllowSpec = buildGlassSurfaceSpecPure({
      palette,
      role: "floating",
      radius: 14,
      nested: true,
      env: { os: "web", version: "", desktop: true },
      glassConfig: { ...gc, nestedPolicy: "allow" },
    });
    expect(nestedAllowSpec.tier).toBe("within-blur");
  });

  test("mergeNshThemeVars preserves custom Studio cssVars and single-token overrides above base defaults", () => {
    const derived = buildNshUiThemeJson({ seedHue: 250 });
    const custom = composeLucentTheme({
      ...DEFAULT_STUDIO_CHOICES,
      preset: "sharp",
      radius: "none",
      density: "compact",
      menuSurface: "inverted-glass",
      menuAccent: "bold",
    });
    const merged = mergeNshThemeVars(derived, custom, {
      theme: { "control-height": "38px" },
      dark: { primary: "#38bdf8" },
    });

    expect(merged.cssVars.theme.radius).toBe("0px");
    expect(merged.cssVars.theme["button-radius"]).toBe("0px");
    expect(merged.cssVars.theme["control-height"]).toBe("38px");
    expect(merged.cssVars.dark.primary).toBe("#38bdf8");
    expect(merged.cssVars.dark["menu-item-focus"]).toBe(custom.cssVars.dark["menu-item-focus"]);
  });

  test("extractThemeSpecFromFile reconstructs every curated preset without loss and isolates hand-authored custom tokens", () => {
    for (const preset of LUCENT_PRESETS) {
      const composed = composeLucentTheme(preset.choices, { name: preset.label });
      const spec = extractThemeSpecFromFile(composed);
      expect(spec.name).toBe(preset.label);
      expect(spec.look).toBe(composed.look);
      expect(spec.customVars.theme).toBeUndefined();
      expect(spec.customVars.light).toBeUndefined();
      expect(spec.customVars.dark).toBeUndefined();

      // Mutating a single axis (e.g. specularRim or seedHue) keeps fonts, iconLibrary, charts, menus, and heights intact
      const mutated = buildNshUiThemeJson({
        name: spec.name,
        seedHue: 158,
        seedSaturation: composed.lucent.seed.saturation,
        surfaceStyle: composed.lucent.material.surfaceStyle,
        baseTone: composed.lucent.seed.baseTone,
        tintDensity: composed.lucent.material.tintDensity,
        specularRim: false,
        blurPx: composed.lucent.material.blurPx,
        motionPreset: composed.lucent.effects.motionPreset,
        radiusScale: composed.lucent.seed.density === "compact" ? "compact" : "lucent",
        radiusPx: spec.radiusPx,
        buttonShape: spec.buttonShape,
        controlHeightPx: spec.controlHeightPx,
        textControlPx: spec.textControlPx,
        fontSans: spec.fontSans,
        fontHeading: spec.fontHeading,
        iconLibrary: spec.iconLibrary,
        menuSurface: spec.menuSurface,
        menuAccent: spec.menuAccent,
        chartColors: spec.chartColors,
      });
      expect(mutated.cssVars.theme["font-sans"]).toBe(composed.cssVars.theme["font-sans"]);
      expect(mutated.cssVars.theme["font-heading"]).toBe(composed.cssVars.theme["font-heading"]);
      expect(mutated.cssVars.theme["icon-library"]).toBe(composed.cssVars.theme["icon-library"]);
      expect(mutated.cssVars.theme["control-height-md"]).toBe(composed.cssVars.theme["control-height-md"]);
    }

    // Hand-authored custom vars are preserved cleanly in spec.customVars
    const base = composeLucentTheme(LUCENT_PRESETS[0].choices, { name: "Custom Brand" });
    const withCustom = {
      ...base,
      cssVars: {
        ...base.cssVars,
        theme: { ...base.cssVars.theme, "brand-elevation": "12px" },
      },
    };
    const spec = extractThemeSpecFromFile(withCustom);
    expect(spec.customVars.theme?.["brand-elevation"]).toBe("12px");
  });
});
