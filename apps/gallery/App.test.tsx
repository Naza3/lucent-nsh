import { expect, open, test } from "nsh/test";

const DESKTOP = { width: 1440, height: 900 } as const;

test("renders Lucent HomeHub, DynamicPill, and all 8 floating islands on desktop", async () => {
  const app = await open("./App.tsx", DESKTOP);
  expect(app.shows("Good afternoon, Ada")).toBe(true);
  expect(app.shows("Northern Lights")).toBe(true);
  expect(app.shows("482 913")).toBe(true);
  expect(app.shows("296 GB")).toBe(true);
  expect(app.shows("41%")).toBe(true);
  expect(app.shows("84%")).toBe(true);
});

test("DynamicPill toggles HomeHub collapse and re-expand cleanly", async () => {
  const app = await open("./App.tsx", DESKTOP);
  expect(app.shows("id:dynamic-pill-panel")).toBe(true);

  await app.press("id:dynamic-pill-trigger");
  expect(app.shows("id:dynamic-pill-panel")).toBe(false);

  await app.press("id:dynamic-pill-trigger");
  expect(app.shows("id:dynamic-pill-panel")).toBe(true);
});

test("Quick Settings panel toggles Dark/Light theme and Calm motion", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:hud-quick");
  expect(app.shows("id:quick-settings-panel")).toBe(true);
  expect(app.shows("Lighthouse")).toBe(true);

  await app.press("id:qs-dark-tile");
  expect(app.shows("Light")).toBe(true);

  await app.press("id:qs-calm-tile");
  expect(app.shows("Calm motion enabled")).toBe(true);
});

test("LauncherPalette filters apps and computes inline arithmetic safely", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:hud-start");
  expect(app.shows("id:launcher-palette")).toBe(true);

  await app.type("id:launcher-search-input", "128 * 4");
  expect(app.shows("id:launcher-calc-result")).toBe(true);
  expect(app.shows("512")).toBe(true);
});

test("ClipboardSplit selects items and triggers paste notification", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:hud-clipboard");
  expect(app.shows("id:clipboard-split")).toBe(true);
  expect(app.shows("rust-lang.org/learn")).toBe(true);

  await app.press("id:clip-row-c4");
  expect(app.shows("#2f7cf6")).toBe(true);

  await app.press("id:clip-paste-btn");
  expect(app.shows("Pasted: #2f7cf6")).toBe(true);
});

test("Standard UI Kit showcase: custom IconSource, Form validation, RadioGroup, Accordion, Table, ConfirmDialog & Toast", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:hud-uikit");
  expect(app.shows("id:components-showcase")).toBe(true);
  expect(app.shows("lucent-nsh · Standard UI Kit")).toBe(true);

  // Custom SVG IconSource button -> imperative ToastStack
  await app.press("id:ui-btn-primary");
  expect(app.shows("Custom SVG IconSource pressed")).toBe(true);

  // Live form validation on Field + LucentInput
  await app.clear("id:ui-project-input");
  await app.type("id:ui-project-input", "Hi");
  expect(app.shows("Project name must be at least 3 characters.")).toBe(true);

  // LucentSelect default trigger shows active option title
  expect(app.shows("Tokyo (ap-northeast-1)")).toBe(true);

  // RadioGroup interaction
  await app.press("id:radio-snappy");
  expect(app.shows("Motion preset: snappy")).toBe(true);

  // Checkbox & Switch toggles
  await app.press("id:ui-checkbox-agree");
  await app.press("id:ui-switch-autosave");

  // Accordion expand second item
  await app.press("id:accordion-trigger-install");
  expect(app.texts().some((t) => t.includes("nsh add --path"))).toBe(true);

  // Data Table renders platform tiers
  expect(app.shows("Apple Liquid Glass")).toBe(true);
  expect(app.shows("HostBackdropBrush")).toBe(true);

  // Flex-centered LucentConfirmDialog opens & confirms cleanly
  await app.press("id:ui-btn-confirm");
  expect(app.shows("Delete workspace snapshot?")).toBe(true);
  await app.press("id:confirm-dialog-ok");
  expect(app.shows("Snapshot deleted")).toBe(true);
});

test("Dynamic wallpaper hue and surface modes switch cleanly at runtime", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:hud-hue-158");
  expect(app.shows("Theme hue: Emerald (158°)")).toBe(true);

  await app.press("id:hud-surface-toggle");
  expect(app.shows("Surface mode: solid")).toBe(true);

  await app.press("id:hud-surface-toggle");
  expect(app.shows("Surface mode: contrast")).toBe(true);
});

test("Adapts cleanly on mobile viewport (390x844) and respects OS reducedMotion", async () => {
  const app = await open("./App.tsx", { width: 390, height: 844, reducedMotion: true });
  expect(app.shows("Good afternoon, Ada")).toBe(true);
  await app.press("id:hud-quick");
  expect(app.shows("id:quick-settings-panel")).toBe(true);
  expect(app.shows("Calm motion")).toBe(true);
});
