import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";
import {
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
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Select,
  Switch,
  ThemeScope,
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
 * Interactive showcase demonstrating `lucent-nsh` v0.2 driving `native-shell/nsh-ui` components:
 * - Automatic live `setTheme()` token sync across all 55 `nsh-ui` controls
 * - `useGlassStyle()` injecting cross-platform Liquid Glass / Acrylic directly into `DialogContent` & `AlertDialogContent`
 * - `LucentThemeScope` + `useLucentScopeTokens()` driving `nsh-ui` `<ThemeScope>`
 */
export function NshUiGlassShowcase(): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const dialogGlass = useGlassStyle({ role: "floating", radius: "panel" });

  const projectName = signal("Lucent Cloud");
  const region = signal<string | null>("tokyo");
  const agreed = signal(true);
  const autoSync = signal(true);

  const nameError = () =>
    projectName().trim().length < 3 ? "Project name must be at least 3 characters." : null;

  return (
    <GlassSurface
      testID="nsh-ui-showcase"
      surfaceRole="floating"
      radius="panel"
      padding={20}
      style={{ width: 880, maxWidth: "100%", gap: 16 }}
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
        <View style={{ flexDirection: "row", gap: 6 }}>
          <Badge>{`Hue ${Math.round(lucent.seedHue())}°`}</Badge>
          <Badge variant="secondary">{lucent.surfaceStyle()}</Badge>
          <Badge variant="outline">WCAG AA+</Badge>
        </View>
      </View>

      <Alert>
        <AlertTitle>Zero-Drift Live Synchronization</AlertTitle>
        <AlertDescription>
          Switch hue presets or Dark/Light mode in the top HUD — every nsh-ui Button, Input, Select, Switch,
          Dialog, and Toast below updates immediately alongside Lucent GlassSurface.
        </AlertDescription>
      </Alert>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, alignItems: "flex-start" }}>
        {/* Left Column: nsh-ui Form Controls inside Glass */}
        <View style={{ flex: 1, minWidth: 320, gap: 12 }}>
          <Card>
            <CardHeader>
              <CardTitle>Workspace Form (nsh-ui)</CardTitle>
              <CardDescription>Field, Input, Select, Switch, Checkbox & Buttons</CardDescription>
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
            <CardFooter style={{ gap: 8 }}>
              <Button
                testID="ui-btn-primary"
                onPress={() => void toast(`Saved ${projectName()} (${region()})`, { kind: "success" })}
              >
                Save Settings
              </Button>
              <Button
                variant="destructive"
                onPress={() => void toast("Destructive button passes 6.86:1 contrast in dark mode", { kind: "warning" })}
              >
                Delete
              </Button>
            </CardFooter>
          </Card>
        </View>

        {/* Right Column: Glass-injected nsh-ui Modals + Subtree ThemeScope */}
        <View style={{ flex: 1, minWidth: 320, gap: 12 }}>
          <Card>
            <CardHeader>
              <CardTitle>Native Glass Overlays</CardTitle>
              <CardDescription>
                Injecting useGlassStyle() into nsh-ui DialogContent & AlertDialogContent
              </CardDescription>
            </CardHeader>
            <CardContent style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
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

          <LucentThemeScope seedHue={36} surfaceStyle="glass">
            <ScopedAmberCard />
          </LucentThemeScope>
        </View>
      </View>
    </GlassSurface>
  );
}
