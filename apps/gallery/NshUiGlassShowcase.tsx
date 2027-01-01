import type { JSX } from "nsh";
import { keymap, signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertTitle,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Kbd,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  Separator,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  ThemeScope,
  Tooltip,
  toast,
} from "nsh-ui";
import {
  GlassSurface,
  LucentThemeScope,
  useGlassStyle,
  useLucent,
  useLucentScopeTokens,
} from "lucent-nsh/glass";

function ScopedAmberCard(): JSX.Element {
  const lucent = useLucent();
  const scopeTokens = useLucentScopeTokens({ lockMode: true });

  return (
    <ThemeScope tokens={scopeTokens()} appearance={lucent.mode()}>
      <GlassSurface radius="card" padding={14} allowNestedBlur style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: lucent.palette().foreground }}>
            Scoped Amber Island (36°)
          </Text>
          <Badge>Isolated Scope</Badge>
        </View>
        <Text style={{ fontSize: 12, color: lucent.palette().mutedForeground }}>
          Wrapped in LucentThemeScope + nsh-ui ThemeScope — independent from global hue.
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button
            size="sm"
            onPress={() => void toast("Triggered from scoped 36° Amber ThemeScope", { kind: "success" })}
          >
            Scoped Primary
          </Button>
          <Button size="sm" variant="destructive">
            WCAG Destructive
          </Button>
        </View>
      </GlassSurface>
    </ThemeScope>
  );
}

/**
 * Interactive kitchen-sink showcase demonstrating `lucent-nsh` driving `native-shell/nsh-ui`:
 * - Automatic live `setTheme()` token sync across forms, menus, tabs, sliders, progress, accordions, badges, and charts
 * - `useGlassStyle()` injecting cross-platform Liquid Glass / Acrylic directly into `DialogContent`, `AlertDialogContent`, `Popover`, and `SheetContent`
 * - `LucentThemeScope` + `useLucentScopeTokens()` driving `nsh-ui` `<ThemeScope>`
 */
export function NshUiGlassShowcase(): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const dialogGlass = useGlassStyle({ role: "floating", radius: "panel" });
  const sheetGlass = useGlassStyle({ role: "floating", radius: "card" });

  const projectName = signal("Lucent Cloud");
  const region = signal<string | null>("tokyo");
  const agreed = signal(true);
  const autoSync = signal(true);
  const tierPlan = signal("pro");
  const previewTab = signal("overview");
  const threshold = signal(72);
  const openFaq = signal<string[]>(["glass-sync"]);

  const nameError = () =>
    projectName().trim().length < 3 ? "Project name must be at least 3 characters." : null;

  const activeModeColors = () =>
    lucent.mode() === "dark" ? lucent.nshUiTheme().cssVars.dark : lucent.nshUiTheme().cssVars.light;

  return (
    <GlassSurface
      testID="nsh-ui-showcase"
      surfaceRole="floating"
      radius="panel"
      padding={20}
      style={{ width: 900, maxWidth: "100%", gap: 16 }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 17, fontWeight: "700", color: p().foreground }}>
            lucent-nsh × nsh-ui Live Companion Studio
          </Text>
          <Text style={{ fontSize: 12, color: p().mutedForeground }}>
            Official nsh-ui controls automatically re-themed by LucentProvider setTheme() & glass injection
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Avatar name="Lucent NSH" size="sm" />
          <Badge>{`Hue ${Math.round(lucent.seedHue())}°`}</Badge>
          <Badge variant="secondary">{`${lucent.surfaceStyle()} · ${lucent.glassConfig().blurPx}px`}</Badge>
          <Badge variant="outline">WCAG AA+</Badge>
        </View>
      </View>

      <Alert>
        <AlertTitle>Zero-Drift Live Synchronization</AlertTitle>
        <AlertDescription>
          Open the Studio drawer in the top HUD to tune 360° hue, frosted blur, Liquid Glass variant,
          control height, radius, menu surface, or individual nsh-ui tokens — every component below updates live.
        </AlertDescription>
      </Alert>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, alignItems: "flex-start" }}>
        {/* Left Column: nsh-ui Form Controls & Choice Inputs */}
        <View style={{ flex: 1, minWidth: 320, gap: 12 }}>
          <Card>
            <CardHeader>
              <CardTitle>Workspace Form (nsh-ui)</CardTitle>
              <CardDescription>Field, Input, Select, Switch, Checkbox, RadioGroup & Slider</CardDescription>
            </CardHeader>
            <CardContent style={{ gap: 12 }}>
              <Field invalid={Boolean(nameError())}>
                <FieldLabel>Project name</FieldLabel>
                <Input
                  testID="ui-project-input"
                  accessibilityLabel="Project name"
                  value={projectName()}
                  onChange={({ value }) => projectName.set(value)}
                  cleanable
                  placeholder="Enter workspace name…"
                />
                <FieldDescription>Synced to nsh-ui semantic ring and input tokens.</FieldDescription>
                {nameError() ? <FieldError>{nameError()}</FieldError> : null}
              </Field>

              <Field>
                <FieldLabel>Deploy region</FieldLabel>
                <Select
                  accessibilityLabel="Deploy region"
                  value={region()}
                  onChange={({ value }) => region.set(value)}
                  items={[
                    { value: "tokyo", title: "Tokyo (ap-northeast-1)" },
                    { value: "frankfurt", title: "Frankfurt (eu-central-1)" },
                    { value: "oregon", title: "Oregon (us-west-2)" },
                  ]}
                />
              </Field>

              <View style={{ gap: 6 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontSize: 12.5, fontWeight: "500", color: p().foreground }}>
                    Blur Intensity Quota
                  </Text>
                  <Text style={{ fontSize: 11.5, color: p().mutedForeground }}>{`${threshold()}%`}</Text>
                </View>
                <Slider
                  accessibilityLabel="Blur Intensity Quota"
                  min={0}
                  max={100}
                  step={1}
                  value={threshold()}
                  onChange={({ value }) => threshold.set(value as number)}
                />
                <Progress value={threshold()} />
              </View>

              <RadioGroup
                accessibilityLabel="Glass tier"
                value={tierPlan()}
                onChange={(e) => tierPlan.set(e.value)}
                style={{ gap: 8 }}
              >
                <Field orientation="horizontal">
                  <RadioGroupItem value="pro" accessibilityLabel="Native Liquid Glass" />
                  <FieldContent>
                    <FieldLabel>Native Liquid Glass</FieldLabel>
                    <FieldDescription>macOS 26 / iOS 26 regular & clear refraction</FieldDescription>
                  </FieldContent>
                </Field>
                <Field orientation="horizontal">
                  <RadioGroupItem value="universal" accessibilityLabel="Universal Backdrop" />
                  <FieldContent>
                    <FieldLabel>Universal Backdrop</FieldLabel>
                    <FieldDescription>Win11 HostBackdrop + Web backdropFilter</FieldDescription>
                  </FieldContent>
                </Field>
              </RadioGroup>

              <Switch
                testID="ui-switch-autosave"
                checked={autoSync()}
                onChange={({ checked }) => autoSync.set(checked)}
              >
                Live sync wallpaper tint to nsh-ui
              </Switch>

              <Checkbox
                testID="ui-checkbox-agree"
                checked={agreed()}
                onChange={({ checked }) => agreed.set(checked)}
              >
                Enforce WCAG AA contrast clamping
              </Checkbox>
            </CardContent>
            <CardFooter style={{ flexWrap: "wrap", gap: 8 }}>
              <Button
                testID="ui-btn-primary"
                onPress={() => void toast(`Saved ${projectName()} (${region()})`, { kind: "success" })}
              >
                Save Settings
              </Button>
              <Button variant="secondary" tooltip={<Tooltip>Secondary surface token</Tooltip>}>
                Secondary
              </Button>
              <Button variant="outline">Outline</Button>
              <Button
                variant="destructive"
                onPress={() => void toast("Destructive button passes 6.86:1 contrast in dark mode", { kind: "warning" })}
              >
                Delete
              </Button>
            </CardFooter>
          </Card>

          {/* Chart Token Swatches (--chart-1..5) + Badges + Kbd */}
          <Card>
            <CardHeader>
              <CardTitle>Semantic Status, Shortcuts & Chart Ramp</CardTitle>
              <CardDescription>Live --chart-1..5, --kbd, and semantic status tokens</CardDescription>
            </CardHeader>
            <CardContent style={{ gap: 10 }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="info">Info</Badge>
                <Badge variant="destructive">Destructive</Badge>
                <Kbd>{keymap.label("mod+k")}</Kbd>
              </View>
              <View style={{ flexDirection: "row", gap: 6, height: 22 }}>
                {(["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const).map((k) => (
                  <View
                    style={{
                      flex: 1,
                      borderRadius: 6,
                      backgroundColor: activeModeColors()[k] ?? p().primary,
                    }}
                  />
                ))}
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Right Column: Translucent Menus, Glass Overlays, Tabs, Accordion & ThemeScope */}
        <View style={{ flex: 1, minWidth: 320, gap: 12 }}>
          <Card>
            <CardHeader>
              <CardTitle>Translucent Menus & Glass Overlays</CardTitle>
              <CardDescription>
                Tests menu-backdrop-blur, menu-item-focus, and useGlassStyle() on Dialog, Popover & Sheet
              </CardDescription>
            </CardHeader>
            <CardContent style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              <DropdownMenu
                trigger={
                  <Button testID="ui-btn-menu" variant="outline">
                    Glass Menu
                  </Button>
                }
              >
                <DropdownMenuItem
                  icon="settings"
                  onSelect={() => void toast("Opened menu action (synced to menu tokens)", { kind: "info" })}
                >
                  <Text>Inspect Menu Blur</Text>
                </DropdownMenuItem>
                <DropdownMenuItem
                  icon="activity"
                  onSelect={() => void toast("Switched menu highlight", { kind: "success" })}
                >
                  <Text>Toggle Effects</Text>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  icon="trash-2"
                  variant="destructive"
                  onSelect={() => void toast("Destructive menu item", { kind: "warning" })}
                >
                  <Text>Reset Overrides</Text>
                </DropdownMenuItem>
              </DropdownMenu>

              <Popover
                class="w-64"
                trigger={<Button variant="outline">Glass Popover</Button>}
              >
                <PopoverHeader>
                  <PopoverTitle>
                    <Text>Synced Popover</Text>
                  </PopoverTitle>
                  <PopoverDescription>
                    <Text>Uses popover, popover-border, and popover-radius tokens from Studio.</Text>
                  </PopoverDescription>
                </PopoverHeader>
              </Popover>

              <Dialog trigger={<Button variant="outline">Glass Dialog</Button>}>
                <DialogContent style={dialogGlass().style}>
                  <DialogHeader>
                    <DialogTitle>Liquid Glass Dialog</DialogTitle>
                    <DialogDescription>
                      Focus trapping & keyboard escape come from nsh-ui; cross-platform blur &
                      continuous squircle corners come from lucent-nsh.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose>Close</DialogClose>
                    <DialogClose
                      variant="default"
                      onPress={() => void toast("Confirmed from glass dialog", { kind: "success" })}
                    >
                      Apply
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Sheet trigger={<Button variant="outline">Glass Sheet</Button>}>
                <SheetContent style={sheetGlass().style}>
                  <SheetHeader>
                    <SheetTitle>
                      <Text>Native Glass Sheet</Text>
                    </SheetTitle>
                    <SheetDescription>
                      <Text>Side drawer upgraded with useGlassStyle().</Text>
                    </SheetDescription>
                  </SheetHeader>
                  <SheetFooter>
                    <SheetClose variant="default">
                      <Text>Done</Text>
                    </SheetClose>
                  </SheetFooter>
                </SheetContent>
              </Sheet>

              <AlertDialog
                trigger={
                  <Button testID="ui-btn-confirm" variant="destructive">
                    Glass AlertDialog
                  </Button>
                }
              >
                <AlertDialogContent style={dialogGlass().style}>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete workspace snapshot?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes the cached wallpaper snapshot while preserving your live theme settings.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      testID="confirm-dialog-ok"
                      variant="destructive"
                      onPress={() => void toast("Snapshot deleted", { kind: "success" })}
                    >
                      Delete snapshot
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          {/* Tabs & Accordion */}
          <Card>
            <CardHeader>
              <CardTitle>Tabs & Accordion</CardTitle>
              <CardDescription>Verify tabs-list, tabs-trigger-selected & accordion spacing tokens</CardDescription>
            </CardHeader>
            <CardContent style={{ gap: 12 }}>
              <Tabs value={previewTab()} onChange={(e) => previewTab.set(e.value)}>
                <TabsList accessibilityLabel="Preview section tabs">
                  <TabsTrigger value="overview">
                    <Text>Overview</Text>
                  </TabsTrigger>
                  <TabsTrigger value="glass">
                    <Text>Glass Tier</Text>
                  </TabsTrigger>
                  <TabsTrigger value="wcag">
                    <Text>WCAG</Text>
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <Separator />

              <Accordion value={openFaq()} onChange={({ value }) => openFaq.set(value)}>
                <AccordionItem value="glass-sync">
                  <AccordionTrigger>
                    <Text>How does Studio sync both libraries?</Text>
                  </AccordionTrigger>
                  <AccordionPanel>
                    <Text class="text-muted-foreground">
                      LucentProvider calls NSH setTheme(cssVars) for all 55 nsh-ui components while feeding
                      lucent.material and lucent.effects into GlassSurface and visual effects.
                    </Text>
                  </AccordionPanel>
                </AccordionItem>
                <AccordionItem value="look-code">
                  <AccordionTrigger>
                    <Text>Can I paste a website ?look= code here?</Text>
                  </AccordionTrigger>
                  <AccordionPanel>
                    <Text class="text-muted-foreground">
                      Yes — open Studio → Presets, paste any l... code or URL from the website, and test
                      it immediately on real native OS frosted glass.
                    </Text>
                  </AccordionPanel>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

          <LucentThemeScope seedHue={36} surfaceStyle="glass">
            <ScopedAmberCard />
          </LucentThemeScope>
        </View>
      </View>
    </GlassSurface>
  );
}
