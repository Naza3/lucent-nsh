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

test("EffectsShowcase renders GlassSidebar, BorderBeam, SpotlightCard, FloatingToolbar & nested glass depth", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:hud-effects");
  expect(app.shows("id:effects-showcase")).toBe(true);
  expect(app.shows("BorderBeam + SpotlightCard")).toBe(true);
  expect(app.shows("id:demo-glass-sidebar")).toBe(true);
  expect(app.shows("id:demo-floating-toolbar")).toBe(true);

  await app.press("id:sidebar-collapse-btn");
  expect(app.shows("Lucent OS")).toBe(false);
});

test("NshUiGlassShowcase demonstrates live nsh-ui form validation, glass AlertDialog, and ThemeScope", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:hud-nsh-ui");
  expect(app.shows("id:nsh-ui-showcase")).toBe(true);
  expect(app.shows("lucent-nsh × nsh-ui Live Companion Studio")).toBe(true);

  await app.clear("id:ui-project-input");
  await app.type("id:ui-project-input", "Hi");
  expect(app.shows("Project name must be at least 3 characters.")).toBe(true);

  expect(app.shows("Tokyo (ap-northeast-1)")).toBe(true);
  expect(app.shows("Scoped Amber Island (36°)")).toBe(true);

  await app.press("id:ui-checkbox-agree");
  await app.press("id:ui-switch-autosave");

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

test("Native Studio Drawer opens alongside any view, applies curated glass presets, and loads ?look= codes", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:hud-nsh-ui");
  await app.press("id:hud-studio");
  expect(app.shows("id:studio-drawer")).toBe(true);
  expect(app.shows("Native Theme & Glass Studio")).toBe(true);

  await app.press("id:studio-preset-apple-liquid");
  expect(app.shows("Applied Apple Liquid (44px blur)")).toBe(true);

  await app.clear("id:studio-look-input");
  await app.type("id:studio-look-input", "l9LUlXx6Iu");
  await app.press("id:studio-look-load");
  expect(app.shows("Loaded look l1-9LUlXx6Iu")).toBe(true);
});
