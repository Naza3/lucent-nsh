import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";
import { GlassSurface, svgDataUri, useLucent } from "lucent-nsh/core";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  LucentAccordion,
  LucentAlert,
  LucentBadge,
  LucentButton,
  LucentCard,
  LucentCheckbox,
  LucentConfirmDialog,
  LucentInput,
  LucentMenu,
  LucentMenuItem,
  LucentPopover,
  LucentProgress,
  LucentRadioGroup,
  LucentSelect,
  LucentSeparator,
  LucentSkeleton,
  LucentSpinner,
  LucentSwitch,
  LucentTable,
  LucentTextarea,
  type ToastController,
} from "lucent-nsh/ui";

const CUSTOM_SPARKLE_SVG = svgDataUri(
  `<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/>`,
);

interface PlatformRow {
  os: string;
  tier: string;
  surface: string;
}

const PLATFORM_ROWS: readonly PlatformRow[] = [
  { os: "macOS 26+ / iOS 26+", tier: "liquid", surface: "Apple Liquid Glass" },
  { os: "Windows 11 (22000+)", tier: "host-blur", surface: "HostBackdropBrush" },
  { os: "Android 13+ (API 33+)", tier: "liquid", surface: "Refractive Glass" },
  { os: "Linux / Power Saver", tier: "opaque", surface: "Hue-Tinted Solid" },
];

export interface ComponentsShowcaseProps {
  toast: ToastController;
}

/**
 * Interactive general-purpose UI Kit showcase demonstrating all standard reusable `lucent-nsh/ui` components
 * suitable for any business desktop, mobile, or web NSH application.
 */
export function ComponentsShowcase(props: ComponentsShowcaseProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  const projectName = signal("Miravel Desktop");
  const notes = signal("Glass surfaces with automatic WCAG contrast clamping.");
  const region = signal<string | null>("tokyo");
  const preset = signal<"expressive" | "snappy" | "calm">("expressive");
  const agreed = signal(true);
  const autoSave = signal(true);
  const accordionOpen = signal<string[]>(["glass"]);
  const confirmOpen = signal(false);
  const popoverOpen = signal(false);
  const menuOpen = signal(false);

  const nameError = () =>
    projectName().trim().length < 3 ? "Project name must be at least 3 characters." : null;

  return (
    <GlassSurface
      testID="components-showcase"
      surfaceRole="floating"
      radius="panel"
      padding={18}
      style={{ width: 920, maxWidth: "100%", gap: 14 }}
    >
      {/* Header */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 18, fontWeight: "600", color: p().foreground }}>
            lucent-nsh · Standard UI Kit
          </Text>
          <Text style={{ fontSize: 12, color: p().mutedForeground }}>
            38+ reusable nsh/base components — dynamic wallpaper hue, WCAG auto-contrast, 4-tier glass
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <LucentBadge label="nsh >= 0.12" tone="accent" />
          <LucentBadge label="WCAG AA" tone="good" />
          <LucentBadge label="Zero Deps" tone="neutral" />
        </View>
      </View>

      <LucentSeparator />

      {/* Row 1: Buttons + Overlays | Form & Selection */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {/* Left Column */}
        <View style={{ flex: 1, minWidth: 340, gap: 12 }}>
          {/* Buttons & Custom IconSource */}
          <LucentCard>
            <CardHeader>
              <CardTitle>Buttons & Extensible Icons</CardTitle>
              <CardDescription>Built-in icons or external SVG / Lucide / JSX IconSource</CardDescription>
            </CardHeader>
            <CardContent>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                <LucentButton
                  testID="ui-btn-primary"
                  variant="primary"
                  icon={{ src: CUSTOM_SPARKLE_SVG }}
                  label="Custom SVG"
                  onPress={() => props.toast.success("Custom SVG IconSource pressed")}
                />
                <LucentButton variant="soft" label="Soft" onPress={() => props.toast.show("Soft action", "neutral")} />
                <LucentButton variant="outline" label="Outline" onPress={() => props.toast.warn("Outline warning")} />
                <LucentButton variant="ghost" label="Ghost" onPress={() => props.toast.show("Ghost clicked", "neutral")} />
                <LucentButton
                  testID="ui-btn-confirm"
                  variant="danger"
                  icon="trash"
                  label="Delete…"
                  onPress={() => confirmOpen.set(true)}
                />
              </View>
            </CardContent>
            <CardFooter>
              <LucentPopover
                open={popoverOpen()}
                onOpenChange={(e) => popoverOpen.set(e.open)}
                trigger={
                  <LucentButton
                    testID="ui-popover-trigger"
                    size="sm"
                    variant="outline"
                    icon="info"
                    label="Popover"
                    onPress={() => popoverOpen.set(!popoverOpen())}
                  />
                }
              >
                <View style={{ width: 220, gap: 4 }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: p().foreground }}>
                    Glass Popover
                  </Text>
                  <Text style={{ fontSize: 12, color: p().mutedForeground }}>
                    Uses near-opaque surface on Windows 11 to prevent partial-repaint blur ghosting.
                  </Text>
                </View>
              </LucentPopover>

              <LucentMenu
                open={menuOpen()}
                onOpenChange={(e) => menuOpen.set(e.open)}
                trigger={
                  <LucentButton
                    testID="ui-menu-trigger"
                    size="sm"
                    variant="soft"
                    icon="moreHorizontal"
                    label="Menu"
                    onPress={() => menuOpen.set(!menuOpen())}
                  />
                }
              >
                <LucentMenuItem
                  label="Copy theme tokens"
                  icon="copy"
                  shortcut="⌘C"
                  onSelect={() => props.toast.success("Copied Lucent theme tokens")}
                />
                <LucentMenuItem
                  label="Export theme.json"
                  icon="fileText"
                  onSelect={() => props.toast.show("Exported packages/theme/theme.json", "neutral")}
                />
                <LucentMenuItem
                  label="Reset preferences"
                  icon="trash"
                  destructive
                  onSelect={() => props.toast.error("Preferences reset")}
                />
              </LucentMenu>
            </CardFooter>
          </LucentCard>

          {/* Feedback: Alert, Progress, Skeleton, Spinner */}
          <LucentCard>
            <CardHeader>
              <CardTitle>Feedback & Loading</CardTitle>
              <CardDescription>Alerts, linear progress, battery-capped 30Hz spinner & skeleton</CardDescription>
            </CardHeader>
            <CardContent>
              <LucentAlert
                tone="success"
                title="WCAG Contrast Verified"
                description="All 24 hue slices pass ≥ 4.5:1 across dark, light, and high-contrast modes."
              />
              <LucentAlert
                tone="warning"
                title="Memory Pressure (84%)"
                description="27.0 GB / 32.0 GB allocated — consider closing idle tabs."
              />
              <LucentProgress label="Bundle optimization" percent={78} showValue />
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingTop: 4 }}>
                <LucentSpinner size={18} />
                <View style={{ flex: 1, gap: 6 }}>
                  <LucentSkeleton width="72%" height={10} />
                  <LucentSkeleton width="46%" height={10} />
                </View>
              </View>
            </CardContent>
          </LucentCard>
        </View>

        {/* Right Column: Form Controls + Accordion + Data Table */}
        <View style={{ flex: 1, minWidth: 340, gap: 12 }}>
          <LucentCard>
            <CardHeader>
              <CardTitle>Form & Selection Controls</CardTitle>
              <CardDescription>Accessible Field, Textarea, Select, RadioGroup, Checkbox & Switch</CardDescription>
            </CardHeader>
            <CardContent>
              <Field
                label="Project Name"
                required
                description="Updates validation error live when fewer than 3 characters."
                error={nameError()}
              >
                <LucentInput
                  testID="ui-project-input"
                  leadingIcon="folder"
                  value={projectName()}
                  clearable
                  onChange={(e) => projectName.set(e.value)}
                />
              </Field>

              <Field label="Deployment Region">
                <LucentSelect
                  testID="ui-region-select"
                  placeholder="Select a region…"
                  value={region()}
                  onChange={(e) => {
                    region.set(e.value);
                    if (e.value) props.toast.show(`Region changed to ${e.value}`, "neutral");
                  }}
                  items={[
                    { value: "tokyo", title: "Tokyo (ap-northeast-1)" },
                    { value: "frankfurt", title: "Frankfurt (eu-central-1)" },
                    { value: "oregon", title: "Oregon (us-west-2)" },
                  ]}
                />
              </Field>

              <Field label="Motion Personality">
                <LucentRadioGroup
                  value={preset()}
                  onChange={(v) => {
                    preset.set(v);
                    lucent.setMotionPreset(v);
                    props.toast.show(`Motion preset: ${v}`, "neutral");
                  }}
                  options={[
                    { value: "expressive", label: "Expressive", description: "Spring overshoot ~4.5%" },
                    { value: "snappy", label: "Snappy", description: "Fast crisp settle" },
                    { value: "calm", label: "Calm", description: "Critically damped, zero bounce" },
                  ]}
                />
              </Field>

              <Field label="Notes">
                <LucentTextarea
                  minHeight={58}
                  value={notes()}
                  onChange={(e) => notes.set(e.value)}
                  placeholder="Add release notes…"
                />
              </Field>

              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <LucentCheckbox
                  testID="ui-checkbox-agree"
                  checked={agreed()}
                  label="Auto WCAG clamp"
                  onChange={(e) => agreed.set(e.checked)}
                />
                <LucentSwitch
                  testID="ui-switch-autosave"
                  checked={autoSave()}
                  label="Auto-save"
                  onChange={(e) => autoSave.set(e.checked)}
                />
              </View>
            </CardContent>
          </LucentCard>

          <LucentAccordion
            value={accordionOpen()}
            onChange={(v) => accordionOpen.set(v)}
            items={[
              {
                value: "glass",
                title: "Cross-Platform Glass Architecture",
                content:
                  "Automatically selects Apple Liquid Glass, Windows 11 HostBackdropBrush, macOS NSVisualEffectView, or crisp opaque surfaces.",
              },
              {
                value: "install",
                title: "How to install in another NSH app",
                content:
                  "Run `nsh add --path /path/to/lucent-nsh` and import from `lucent-nsh/ui`, `lucent-nsh/core`, or `lucent-nsh/shell`.",
              },
            ]}
          />

          <LucentTable
            accessibilityLabel="Cross-platform material tiers"
            rows={PLATFORM_ROWS}
            columns={[
              { key: "os", header: "Platform", render: (r) => r.os },
              {
                key: "tier",
                header: "Tier",
                width: 96,
                render: (r) => (
                  <LucentBadge
                    label={r.tier}
                    tone={r.tier === "liquid" ? "accent" : r.tier === "host-blur" ? "good" : "neutral"}
                  />
                ),
              },
              { key: "surface", header: "Renderer", render: (r) => r.surface },
            ]}
          />
        </View>
      </View>

      {/* Declarative Flex-Centered Confirmation Dialog */}
      <LucentConfirmDialog
        open={confirmOpen()}
        title="Delete workspace snapshot?"
        description="This action permanently removes the cached snapshot. You can rebuild it anytime with nsh build."
        confirmLabel="Delete"
        cancelLabel="Keep"
        destructive
        onCancel={() => confirmOpen.set(false)}
        onConfirm={() => {
          confirmOpen.set(false);
          props.toast.error("Snapshot deleted");
        }}
      />
    </GlassSurface>
  );
}
