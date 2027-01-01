import type { JSX } from "nsh";
import { Clipboard, Scroll, signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  Input,
  Select,
  Separator,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  toast,
} from "nsh-ui";
import {
  ACCENT_PRESETS,
  BASE_TONE_OPTIONS,
  CHART_SCHEME_OPTIONS,
  DENSITY_OPTIONS,
  EFFECTS_PACK_OPTIONS,
  GLASS_DENSITY_OPTIONS,
  ICON_LIBRARY_OPTIONS,
  LIQUID_VARIANT_OPTIONS,
  LUCENT_FONTS,
  LUCENT_PRESETS,
  MENU_ACCENT_OPTIONS,
  MENU_SURFACE_OPTIONS,
  NESTED_POLICY_OPTIONS,
  PRESET_STYLES,
  SURFACE_OPTIONS,
  type LucentAccentPresetId,
  type LucentBaseTone,
  type LucentChartSchemeId,
  type LucentDensity,
  type LucentEffectsPackId,
  type LucentFontId,
  type LucentIconLibrary,
  type LucentLiquidVariant,
  type LucentMenuAccent,
  type LucentMenuSurface,
  type LucentNestedPolicy,
  type LucentPresetStyleId,
  type LucentSurfaceStyle,
  type LucentTintDensity,
} from "lucent-nsh/theme";
import { GlassSurface, useLucent, type ResolvedMaterialTier } from "lucent-nsh/glass";
import type { GalleryStudioStore } from "./studio-state.ts";

export interface StudioDrawerProps {
  store: GalleryStudioStore;
  onClose?: () => void;
}

type StudioTab = "presets" | "glass" | "tokens" | "export";

const OVERRIDE_TOKEN_SUGGESTIONS: Record<"theme" | "dark" | "light", { value: string; title: string }[]> = {
  theme: [
    { value: "radius", title: "radius (e.g. 16px)" },
    { value: "control-height-md", title: "control-height-md (e.g. 36px)" },
    { value: "control-height-sm", title: "control-height-sm (e.g. 28px)" },
    { value: "control-height", title: "control-height (legacy alias)" },
    { value: "text-control", title: "text-control (e.g. 15px)" },
    { value: "button-radius", title: "button-radius (e.g. 8px)" },
    { value: "menu-backdrop-blur", title: "menu-backdrop-blur (e.g. 32px)" },
    { value: "card-shadow", title: "card-shadow (0..4)" },
    { value: "dialog-radius", title: "dialog-radius (e.g. 24px)" },
    { value: "scale-active", title: "scale-active (e.g. 0.96)" },
  ],
  dark: [
    { value: "primary", title: "primary (e.g. #38bdf8)" },
    { value: "primary-foreground", title: "primary-foreground (e.g. #0b0b0f)" },
    { value: "card", title: "card (e.g. rgba(18,22,36,0.72))" },
    { value: "border", title: "border (e.g. rgba(255,255,255,0.16))" },
    { value: "menu", title: "menu (e.g. rgba(16,18,28,0.85))" },
    { value: "ring", title: "ring (e.g. #60a5fa)" },
  ],
  light: [
    { value: "primary", title: "primary (e.g. #2563eb)" },
    { value: "primary-foreground", title: "primary-foreground (e.g. #ffffff)" },
    { value: "card", title: "card (e.g. rgba(255,255,255,0.76))" },
    { value: "border", title: "border (e.g. rgba(0,0,0,0.12))" },
    { value: "menu", title: "menu (e.g. rgba(255,255,255,0.88))" },
    { value: "ring", title: "ring (e.g. #3b82f6)" },
  ],
};

const MATERIAL_TIER_ITEMS: { value: string; title: string }[] = [
  { value: "auto", title: "Auto (Real OS Native Tier)" },
  { value: "liquid", title: "Force: Apple / Android Liquid Glass" },
  { value: "host-blur", title: "Force: OS Host Backdrop Blur" },
  { value: "within-blur", title: "Force: Within-App backdropFilter" },
  { value: "nested", title: "Force: Nested Card (No Double Blur)" },
  { value: "opaque", title: "Force: Opaque Tinted Surface" },
  { value: "contrast", title: "Force: WCAG AAA High Contrast" },
];

async function copyToClipboard(text: string, label: string) {
  try {
    await Clipboard.writeText(text);
    void toast(`Copied ${label}`, { kind: "success" });
  } catch {
    void toast(`Clipboard unavailable — copy from Export preview`, { kind: "info" });
  }
}

function SectionLabel(props: { text: string; value?: string }): JSX.Element {
  const lucent = useLucent();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Text style={{ fontSize: 12, fontWeight: "600", color: lucent.palette().foreground }}>
        {props.text}
      </Text>
      {props.value !== undefined ? (
        <Text
          style={{
            fontSize: 11,
            color: lucent.palette().mutedForeground,
            fontVariant: ["tabular-nums"],
          }}
        >
          {props.value}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * Interactive native NSH Theme, Frosted-Glass & Token Studio Drawer.
 * Mounts beside any gallery view so developers can tune every `lucent-nsh` glass/effect parameter
 * and `nsh-ui` token live on real OS native surfaces, inspect WCAG contrast, load/share `?look=l...`
 * codes with the website, and copy unified `theme.json` straight to the clipboard.
 */
export function StudioDrawer(props: StudioDrawerProps): JSX.Element {
  const lucent = useLucent();
  const { store } = props;
  const p = () => lucent.palette();

  const activeTab = signal<StudioTab>("presets");
  const lookDraft = signal<string>(store.lookCode());
  const exportPure = signal<boolean>(false);

  // Single-token override editor state
  const overrideSection = signal<"theme" | "dark" | "light">("theme");
  const overrideTokenName = signal<string>("radius");
  const overrideTokenValue = signal<string>("16px");

  const syncToProvider = (theme = store.composedTheme()) => {
    lucent.applyTheme(theme);
    lookDraft.set(store.lookCode());
  };

  const overrideCount = () => {
    const ov = lucent.tokenOverrides();
    return (
      Object.keys(ov.theme ?? {}).length +
      Object.keys(ov.light ?? {}).length +
      Object.keys(ov.dark ?? {}).length
    );
  };

  const activeRadiusPx = () => {
    const raw = lucent.nshUiTheme().cssVars.theme.radius ?? "11px";
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : 11;
  };

  const activeControlHeightPx = () => {
    const tv = lucent.nshUiTheme().cssVars.theme;
    const raw = tv["control-height-md"] ?? tv["control-height"] ?? "32px";
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : 32;
  };

  const activeTextControlPx = () => {
    const raw = lucent.nshUiTheme().cssVars.theme["text-control"] ?? "14px";
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : 14;
  };

  return (
    <GlassSurface
      testID="studio-drawer"
      surfaceRole="floating"
      radius="panel"
      padding={14}
      style={{ width: 368, maxWidth: "100%", height: "100%", gap: 10 }}
    >
      {/* Drawer Header */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: p().foreground }}>
            Native Theme & Glass Studio
          </Text>
          <Text style={{ fontSize: 11, color: p().mutedForeground }}>
            {`look: ${store.lookCode()} · ${lucent.surfaceStyle()} · ${lucent.glassConfig().blurPx}px`}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Button
            testID="studio-shuffle-btn"
            size="xs"
            variant="outline"
            onPress={() => {
              syncToProvider(store.shuffle());
              void toast(`Shuffled look: ${store.lookCode()}`, { kind: "info" });
            }}
          >
            Shuffle
          </Button>
          <Button
            testID="studio-reset-btn"
            size="xs"
            variant="ghost"
            onPress={() => {
              lucent.clearTokenOverrides();
              lucent.setMaterialOverride(undefined);
              syncToProvider(store.reset());
              void toast("Reset to Lucent Aurora defaults", { kind: "info" });
            }}
          >
            Reset
          </Button>
          {props.onClose ? (
            <Button
              testID="studio-close-btn"
              size="xs"
              variant="ghost"
              onPress={props.onClose}
            >
              ×
            </Button>
          ) : null}
        </View>
      </View>

      {/* 4-Tab Switcher */}
      <Tabs value={activeTab()} onChange={(e) => activeTab.set(e.value as StudioTab)}>
        <TabsList size="xs" accessibilityLabel="Studio control tabs">
          <TabsTrigger value="presets">
            <Text>Presets</Text>
          </TabsTrigger>
          <TabsTrigger value="glass">
            <Text>Glass & FX</Text>
          </TabsTrigger>
          <TabsTrigger value="tokens">
            <Text>{overrideCount() > 0 ? `Tokens (${overrideCount()})` : "Tokens"}</Text>
          </TabsTrigger>
          <TabsTrigger value="export">
            <Text>Export</Text>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Separator />

      {/* Scrollable Tab Content */}
      <Scroll style={{ flex: 1, minHeight: 0 }}>
        <View style={{ gap: 12, paddingBottom: 8 }}>
          {/* TAB 1: PRESETS & LOOK CODE */}
          {activeTab() === "presets" ? (
            <View style={{ gap: 12 }}>
              <SectionLabel text="Paste ?look=l... from Website" value="Bidirectional" />
              <View style={{ flexDirection: "row", gap: 6 }}>
                <View style={{ flex: 1 }}>
                  <Input
                    testID="studio-look-input"
                    accessibilityLabel="Look short code or website URL"
                    value={lookDraft()}
                    onChange={({ value }) => lookDraft.set(value)}
                    placeholder="l1-86MFOaIJU or ?look=..."
                  />
                </View>
                <Button
                  testID="studio-look-load"
                  size="sm"
                  onPress={() => {
                    const loaded = store.loadLook(lookDraft());
                    if (!loaded) {
                      void toast("Invalid look code (expected l...)", { kind: "error" });
                      return;
                    }
                    lucent.clearTokenOverrides();
                    syncToProvider(loaded);
                    void toast(`Loaded look ${store.lookCode()}`, { kind: "success" });
                  }}
                >
                  Load
                </Button>
              </View>

              <SectionLabel text="Appearance" value={lucent.mode()} />
              <View style={{ flexDirection: "row", gap: 6 }}>
                {(["system", "dark", "light"] as const).map((m) => (
                  <Button
                    size="xs"
                    variant={lucent.mode() === m ? "default" : "outline"}
                    onPress={() => lucent.setMode(m)}
                  >
                    {m}
                  </Button>
                ))}
              </View>

              <Separator />

              <SectionLabel text="8 Curated Glass Presets" value="Single Source" />
              <View style={{ gap: 6 }}>
                {LUCENT_PRESETS.map((preset) => (
                  <Button
                    testID={`studio-preset-${preset.id}`}
                    size="sm"
                    variant={store.composedTheme().name === preset.label ? "default" : "secondary"}
                    onPress={() => {
                      const next = store.applyPreset(preset.id);
                      if (next) {
                        lucent.clearTokenOverrides();
                        syncToProvider(next);
                        void toast(`Applied ${preset.label} (${preset.choices.blurPx}px blur)`, {
                          kind: "success",
                        });
                      }
                    }}
                  >
                    {`${preset.label} · ${preset.choices.surface === "contrast" ? "AAA 0px" : `${preset.choices.blurPx}px`}`}
                  </Button>
                ))}
              </View>
            </View>
          ) : null}

          {/* TAB 2: GLASS MATERIAL & VISUAL EFFECTS */}
          {activeTab() === "glass" ? (
            <View style={{ gap: 12 }}>
              <SectionLabel text="Surface Tier" value={store.choices().surface} />
              <Select
                accessibilityLabel="Surface Material Tier"
                value={store.choices().surface}
                onChange={({ value }) => {
                  if (!value) return;
                  syncToProvider(store.patchChoices({ surface: value as LucentSurfaceStyle }));
                }}
                items={SURFACE_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
              />

              <SectionLabel text="Glass Opacity Density" value={store.choices().glassDensity} />
              <Select
                accessibilityLabel="Glass Opacity Density"
                value={store.choices().glassDensity}
                onChange={({ value }) => {
                  if (!value) return;
                  syncToProvider(store.patchChoices({ glassDensity: value as LucentTintDensity }));
                }}
                items={GLASS_DENSITY_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
              />

              <SectionLabel text="Backdrop Blur (blurPx)" value={`${store.choices().blurPx}px`} />
              <Slider
                accessibilityLabel="Backdrop Blur"
                min={0}
                max={64}
                step={2}
                value={store.choices().blurPx}
                onChange={({ value }) => {
                  const px = value as number;
                  syncToProvider(
                    store.patchChoices({ blurPx: px, surface: px === 0 ? "solid" : "glass" }),
                  );
                }}
              />

              <SectionLabel text="Backdrop Saturation" value={`${store.choices().saturate.toFixed(1)}x`} />
              <Slider
                accessibilityLabel="Backdrop Saturation"
                min={1.0}
                max={2.2}
                step={0.1}
                value={store.choices().saturate}
                onChange={({ value }) => {
                  syncToProvider(store.patchChoices({ saturate: +(value as number).toFixed(1) }));
                }}
              />

              <SectionLabel text="Apple Liquid Glass Variant" value={store.choices().liquidVariant} />
              <Select
                accessibilityLabel="Liquid Glass Variant"
                value={store.choices().liquidVariant}
                onChange={({ value }) => {
                  if (!value) return;
                  syncToProvider(store.patchChoices({ liquidVariant: value as LucentLiquidVariant }));
                }}
                items={LIQUID_VARIANT_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
              />

              <Switch
                testID="studio-rim-switch"
                checked={store.choices().specularRim}
                onChange={({ checked }) => syncToProvider(store.patchChoices({ specularRim: checked }))}
              >
                1px Top-Lit Specular Glass Rim
              </Switch>

              <SectionLabel text="Nested-Blur Guard" value={store.choices().nestedPolicy} />
              <Select
                accessibilityLabel="Nested Blur Policy"
                value={store.choices().nestedPolicy}
                onChange={({ value }) => {
                  if (!value) return;
                  syncToProvider(store.patchChoices({ nestedPolicy: value as LucentNestedPolicy }));
                }}
                items={NESTED_POLICY_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
              />

              <SectionLabel text="Visual Effects Pack" value={store.choices().effectsPack} />
              <Select
                accessibilityLabel="Visual Effects Pack"
                value={store.choices().effectsPack}
                onChange={({ value }) => {
                  if (!value) return;
                  syncToProvider(store.patchChoices({ effectsPack: value as LucentEffectsPackId }));
                }}
                items={EFFECTS_PACK_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
              />

              <Separator />

              <SectionLabel
                text="OS Material Tier Simulator"
                value={lucent.materialOverride() ?? "auto"}
              />
              <Select
                accessibilityLabel="Simulate OS Material Tier"
                value={lucent.materialOverride() ?? "auto"}
                onChange={({ value }) => {
                  if (!value || value === "auto") lucent.setMaterialOverride(undefined);
                  else lucent.setMaterialOverride(value as ResolvedMaterialTier);
                }}
                items={MATERIAL_TIER_ITEMS}
              />
            </View>
          ) : null}

          {/* TAB 3: NSH-UI TOKENS & SINGLE-TOKEN OVERRIDES */}
          {activeTab() === "tokens" ? (
            <View style={{ gap: 12 }}>
              <SectionLabel text="360° Wallpaper Seed Hue" value={`${Math.round(lucent.seedHue())}°`} />
              <Slider
                accessibilityLabel="360 degree seed hue"
                min={0}
                max={359}
                step={1}
                value={Math.round(lucent.seedHue())}
                onChange={({ value }) => {
                  syncToProvider(
                    store.patchChoices({ accentPreset: "hue", hue: Math.round(value as number) }),
                  );
                }}
              />

              <SectionLabel text="Style Architecture" value={store.choices().preset} />
              <Select
                accessibilityLabel="Style Architecture"
                value={store.choices().preset}
                onChange={({ value }) => {
                  if (!value) return;
                  syncToProvider(store.patchChoices({ preset: value as LucentPresetStyleId }));
                }}
                items={PRESET_STYLES.map((o) => ({ value: o.id, title: `${o.label} — ${o.hint}` }))}
              />

              <SectionLabel text="Base Neutral & Accent" value={`${store.choices().baseTone} / ${store.choices().accentPreset}`} />
              <View style={{ flexDirection: "row", gap: 6 }}>
                <View style={{ flex: 1 }}>
                  <Select
                    accessibilityLabel="Base Neutral"
                    value={store.choices().baseTone}
                    onChange={({ value }) => {
                      if (!value) return;
                      syncToProvider(store.patchChoices({ baseTone: value as LucentBaseTone }));
                    }}
                    items={BASE_TONE_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Select
                    accessibilityLabel="Accent Preset"
                    value={store.choices().accentPreset}
                    onChange={({ value }) => {
                      if (!value) return;
                      syncToProvider(store.patchChoices({ accentPreset: value as LucentAccentPresetId }));
                    }}
                    items={ACCENT_PRESETS.map((o) => ({ value: o.id, title: o.label }))}
                  />
                </View>
              </View>

              <SectionLabel text="Chart Palette & Density" value={`${store.choices().chart} · ${store.choices().density}`} />
              <View style={{ flexDirection: "row", gap: 6 }}>
                <View style={{ flex: 1 }}>
                  <Select
                    accessibilityLabel="Chart Scheme"
                    value={store.choices().chart}
                    onChange={({ value }) => {
                      if (!value) return;
                      syncToProvider(store.patchChoices({ chart: value as LucentChartSchemeId }));
                    }}
                    items={CHART_SCHEME_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Select
                    accessibilityLabel="Density"
                    value={store.choices().density}
                    onChange={({ value }) => {
                      if (!value) return;
                      syncToProvider(store.patchChoices({ density: value as LucentDensity }));
                    }}
                    items={DENSITY_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
                  />
                </View>
              </View>

              <SectionLabel text="Corner Radius (--radius)" value={`${activeRadiusPx()}px`} />
              <Slider
                accessibilityLabel="Corner Radius"
                min={0}
                max={22}
                step={1}
                value={activeRadiusPx()}
                onChange={({ value }) => {
                  syncToProvider(store.patchFineTune({ radiusPx: value as number }));
                }}
              />

              <SectionLabel text="Control Height (--control-height)" value={`${activeControlHeightPx()}px`} />
              <Slider
                accessibilityLabel="Control Height"
                min={26}
                max={42}
                step={2}
                value={activeControlHeightPx()}
                onChange={({ value }) => {
                  syncToProvider(store.patchFineTune({ controlHeightPx: value as number }));
                }}
              />

              <SectionLabel text="Control Font Size (--text-control)" value={`${activeTextControlPx()}px`} />
              <Slider
                accessibilityLabel="Control Font Size"
                min={12}
                max={16}
                step={1}
                value={activeTextControlPx()}
                onChange={({ value }) => {
                  syncToProvider(store.patchFineTune({ textControlPx: value as number }));
                }}
              />

              <SectionLabel text="Menu Surface & Accent" value={`${store.choices().menuSurface} / ${store.choices().menuAccent}`} />
              <View style={{ flexDirection: "row", gap: 6 }}>
                <View style={{ flex: 1 }}>
                  <Select
                    accessibilityLabel="Menu Surface"
                    value={store.choices().menuSurface}
                    onChange={({ value }) => {
                      if (!value) return;
                      syncToProvider(store.patchChoices({ menuSurface: value as LucentMenuSurface }));
                    }}
                    items={MENU_SURFACE_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Select
                    accessibilityLabel="Menu Accent"
                    value={store.choices().menuAccent}
                    onChange={({ value }) => {
                      if (!value) return;
                      syncToProvider(store.patchChoices({ menuAccent: value as LucentMenuAccent }));
                    }}
                    items={MENU_ACCENT_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
                  />
                </View>
              </View>

              <SectionLabel text="Typography & Icons" value={`${store.choices().bodyFont} · ${store.choices().iconLibrary}`} />
              <View style={{ flexDirection: "row", gap: 6 }}>
                <View style={{ flex: 1 }}>
                  <Select
                    accessibilityLabel="Body Font"
                    value={store.choices().bodyFont}
                    onChange={({ value }) => {
                      if (!value) return;
                      syncToProvider(store.patchChoices({ bodyFont: value as LucentFontId }));
                    }}
                    items={LUCENT_FONTS.map((o) => ({ value: o.id, title: o.label }))}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Select
                    accessibilityLabel="Icon Library"
                    value={store.choices().iconLibrary}
                    onChange={({ value }) => {
                      if (!value) return;
                      syncToProvider(store.patchChoices({ iconLibrary: value as LucentIconLibrary }));
                    }}
                    items={ICON_LIBRARY_OPTIONS.map((o) => ({ value: o.id, title: o.label }))}
                  />
                </View>
              </View>

              <Separator />

              {/* Arbitrary Single-Token Override Editor */}
              <SectionLabel
                text="Single-Token Override (nsh-ui)"
                value={overrideCount() > 0 ? `${overrideCount()} active` : "0 active"}
              />
              <Tabs
                value={overrideSection()}
                onChange={(e) => {
                  const sec = e.value as "theme" | "dark" | "light";
                  overrideSection.set(sec);
                  overrideTokenName.set(OVERRIDE_TOKEN_SUGGESTIONS[sec][0].value);
                }}
              >
                <TabsList size="xs" accessibilityLabel="Token section">
                  <TabsTrigger value="theme">
                    <Text>theme</Text>
                  </TabsTrigger>
                  <TabsTrigger value="dark">
                    <Text>dark</Text>
                  </TabsTrigger>
                  <TabsTrigger value="light">
                    <Text>light</Text>
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <Select
                accessibilityLabel="Token Name"
                value={overrideTokenName()}
                onChange={({ value }) => {
                  if (value) overrideTokenName.set(value);
                }}
                items={OVERRIDE_TOKEN_SUGGESTIONS[overrideSection()]}
              />

              <View style={{ flexDirection: "row", gap: 6 }}>
                <View style={{ flex: 1 }}>
                  <Input
                    testID="studio-token-value-input"
                    accessibilityLabel="Token override value"
                    value={overrideTokenValue()}
                    onChange={({ value }) => overrideTokenValue.set(value)}
                    placeholder="e.g. 16px or #38bdf8"
                  />
                </View>
                <Button
                  testID="studio-token-apply-btn"
                  size="sm"
                  onPress={() => {
                    const ok = lucent.setTokenOverride(
                      overrideSection(),
                      overrideTokenName(),
                      overrideTokenValue(),
                    );
                    if (!ok) {
                      void toast(
                        lucent.lastThemeError() ?? `Invalid value for ${overrideTokenName()}`,
                        { kind: "error" },
                      );
                      return;
                    }
                    void toast(
                      `Set cssVars.${overrideSection()}.${overrideTokenName()} = ${overrideTokenValue()}`,
                      { kind: "success" },
                    );
                  }}
                >
                  Set
                </Button>
              </View>

              {overrideCount() > 0 ? (
                <Button
                  testID="studio-token-clear-btn"
                  size="xs"
                  variant="outline"
                  onPress={() => {
                    lucent.clearTokenOverrides();
                    void toast("Cleared all single-token overrides", { kind: "info" });
                  }}
                >
                  {`Clear ${overrideCount()} Override(s)`}
                </Button>
              ) : null}
            </View>
          ) : null}

          {/* TAB 4: WCAG AUDIT & EXPORT */}
          {activeTab() === "export" ? (
            <View style={{ gap: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <SectionLabel text="Live WCAG Contrast Audit" />
                <Badge variant={store.audit().passesAA ? "default" : "destructive"}>
                  {store.audit().passesAA
                    ? `AA PASS (${store.audit().minRatio}:1)`
                    : `WARN (${store.audit().minRatio}:1)`}
                </Badge>
              </View>

              <View style={{ gap: 4 }}>
                {(lucent.mode() === "dark" ? store.audit().dark : store.audit().light).map((row) => (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingLeft: 10,
                      paddingRight: 10,
                      paddingTop: 6,
                      paddingBottom: 6,
                      borderRadius: 10,
                      backgroundColor: p().card,
                      borderWidth: 1,
                      borderColor: p().line,
                    }}
                  >
                    <Text style={{ fontSize: 11.5, color: p().foreground }}>{row.label}</Text>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: p().mutedForeground }}>
                      {`${row.ratio}:1 · ${row.level}`}
                    </Text>
                  </View>
                ))}
              </View>

              <Separator />

              <Switch
                checked={exportPure()}
                onChange={({ checked }) => exportPure.set(checked)}
              >
                Export pure nsh-ui cssVars only (omit lucent)
              </Switch>

              <View style={{ gap: 6 }}>
                <Button
                  testID="studio-copy-json"
                  size="sm"
                  onPress={() => {
                    const json = store.serializeJson(exportPure(), lucent.exportTheme());
                    void copyToClipboard(json, exportPure() ? "pure nsh-ui theme.json" : "unified theme.json");
                  }}
                >
                  {exportPure() ? "Copy Pure nsh-ui theme.json" : "Copy Unified theme.json"}
                </Button>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  <Button
                    testID="studio-copy-look"
                    size="xs"
                    variant="secondary"
                    style={{ flex: 1 }}
                    onPress={() => void copyToClipboard(store.lookCode(), `look code (${store.lookCode()})`)}
                  >
                    Copy ?look= Code
                  </Button>
                  <Button
                    testID="studio-copy-jsx"
                    size="xs"
                    variant="outline"
                    style={{ flex: 1 }}
                    onPress={() =>
                      void copyToClipboard(
                        `<LucentProvider look="${store.lookCode()}" mode="${lucent.mode()}">`,
                        "LucentProvider JSX",
                      )
                    }
                  >
                    Copy JSX
                  </Button>
                </View>
              </View>

              <View
                style={{
                  padding: 10,
                  borderRadius: 12,
                  backgroundColor: p().well,
                  borderWidth: 1,
                  borderColor: p().line,
                }}
              >
                <Text
                  style={{
                    fontSize: 10.5,
                    color: p().mutedForeground,
                  }}
                >
                  {store.serializeJson(exportPure(), lucent.exportTheme()).slice(0, 1100)}
                  {"\n... (click Copy button above for full JSON)"}
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      </Scroll>
    </GlassSurface>
  );
}
