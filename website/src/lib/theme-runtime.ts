/**
 * Browser-side Single-Source Theme, Glass Material, Appearance, and Bilingual Runtime.
 * Directly executes `packages/theme/studio.ts` in the browser — zero duplicated color/glass math.
 */

import {
  composeLucentTheme,
  decodeLucentLook,
  DEFAULT_STUDIO_CHOICES,
  deriveBackdropMesh,
  deriveHueAccent,
  deriveLucentPalette,
  encodeLucentLook,
  evaluateThemeContrast,
  LUCENT_PRESETS,
  resolveFontFamily,
  shuffleLucentLook,
  toPureNshUiTheme,
  type LockableStudioAxis,
  type LucentColorMode,
  type LucentContrastAudit,
  type LucentPalette,
  type LucentStudioChoices,
  type LucentStudioFineTune,
  type LucentThemeFile,
} from "../../../packages/theme/index.ts";
import { runAppearanceSweep } from "./theme-sweep.ts";

export type AppearancePref = "system" | "light" | "dark";
export type SiteLang = "en" | "zh";
export type WallpaperPresetId = "aurora" | "obsidian" | "sunrise" | "ocean" | "high-detail" | "solid";

export interface RuntimeSnapshot {
  choices: LucentStudioChoices;
  fineTune: LucentStudioFineTune;
  look: string;
  appearance: AppearancePref;
  resolvedMode: LucentColorMode;
  lang: SiteLang;
  wallpaper: WallpaperPresetId;
  theme: LucentThemeFile;
  palette: LucentPalette;
  audit: LucentContrastAudit;
}

const KEY_LOOK = "lucent-nsh:look";
const KEY_APPEARANCE = "lucent-nsh:appearance";
const KEY_LANG = "lucent-nsh:lang";
const KEY_WALLPAPER = "lucent-nsh:wallpaper";

let stateChoices: LucentStudioChoices = { ...DEFAULT_STUDIO_CHOICES };
let stateFineTune: LucentStudioFineTune = {};
let stateAppearance: AppearancePref = "dark";
let stateLang: SiteLang = "zh";
let stateWallpaper: WallpaperPresetId = "aurora";
let initialized = false;

const listeners = new Set<(snap: RuntimeSnapshot) => void>();

function resolveMode(pref: AppearancePref): LucentColorMode {
  if (pref === "light" || pref === "dark") return pref;
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return "dark";
}

function hydrateFromStorage() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const params = new URLSearchParams(window.location.search);
  const urlLook = params.get("look");
  const savedLook = window.localStorage.getItem(KEY_LOOK);
  const decoded =
    (urlLook && decodeLucentLook(urlLook)) ||
    (savedLook && decodeLucentLook(savedLook));
  if (decoded) {
    stateChoices = decoded;
  }

  const savedApp = window.localStorage.getItem(KEY_APPEARANCE) as AppearancePref | null;
  if (savedApp === "system" || savedApp === "light" || savedApp === "dark") {
    stateAppearance = savedApp;
  }

  const savedLang = window.localStorage.getItem(KEY_LANG) as SiteLang | null;
  if (savedLang === "en" || savedLang === "zh") {
    stateLang = savedLang;
  } else if (typeof navigator !== "undefined") {
    stateLang = navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
  }

  const savedWall = window.localStorage.getItem(KEY_WALLPAPER) as WallpaperPresetId | null;
  if (
    savedWall &&
    ["aurora", "obsidian", "sunrise", "ocean", "high-detail", "solid"].includes(savedWall)
  ) {
    stateWallpaper = savedWall;
  }

  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (stateAppearance === "system") emit(false);
  });

  document.addEventListener(
    "pointermove",
    (ev) => {
      const card = (ev.target as HTMLElement | null)?.closest<HTMLElement>(".lucent-spotlight");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${Math.round(ev.clientX - rect.left)}px`);
      card.style.setProperty("--my", `${Math.round(ev.clientY - rect.top)}px`);
    },
    { passive: true },
  );
}

export function getSnapshot(): RuntimeSnapshot {
  hydrateFromStorage();
  const resolvedMode = resolveMode(stateAppearance);
  const theme = composeLucentTheme(stateChoices, stateFineTune);
  const palette = deriveLucentPalette({
    seedHue: theme.lucent.seed.hue,
    seedSaturation: theme.lucent.seed.saturation,
    mode: resolvedMode,
    surfaceStyle: theme.lucent.material.surfaceStyle,
    baseTone: theme.lucent.seed.baseTone,
    tintDensity: theme.lucent.material.tintDensity,
    specularRim: theme.lucent.material.specularRim,
    rimOpacity: theme.lucent.material.rimOpacity,
  });
  const audit = evaluateThemeContrast(theme);
  return {
    choices: { ...stateChoices },
    fineTune: { ...stateFineTune },
    look: encodeLucentLook(stateChoices),
    appearance: stateAppearance,
    resolvedMode,
    lang: stateLang,
    wallpaper: stateWallpaper,
    theme,
    palette,
    audit,
  };
}

function applyLanguageToDom(lang: SiteLang) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.documentElement.dataset.lang = lang;
  document.querySelectorAll<HTMLElement>("[data-en][data-zh]").forEach((el) => {
    const val = lang === "zh" ? el.dataset.zh : el.dataset.en;
    if (val !== undefined) el.textContent = val;
  });
  document.querySelectorAll<HTMLInputElement>("[data-ph-en][data-ph-zh]").forEach((el) => {
    const val = lang === "zh" ? el.dataset.phZh : el.dataset.phEn;
    if (val !== undefined) el.placeholder = val;
  });
}

function applySnapshotToDom(snap: RuntimeSnapshot, syncUrl = false) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const { theme, palette, resolvedMode, choices } = snap;
  const colorVars = resolvedMode === "dark" ? theme.cssVars.dark : theme.cssVars.light;
  const themeVars = theme.cssVars.theme;
  const mat = theme.lucent.material;
  const fx = theme.lucent.effects;

  root.dataset.appearance = resolvedMode;
  root.dataset.surface = mat.surfaceStyle;
  root.dataset.fxSpotlight = fx.spotlight.enabled ? "on" : "off";
  root.dataset.fxBeam = fx.borderBeam.enabled ? "on" : "off";
  root.dataset.fxAurora = fx.aurora.enabled ? "on" : "off";
  root.style.colorScheme = resolvedMode;

  for (const [k, v] of Object.entries(colorVars)) {
    root.style.setProperty(`--${k}`, v);
  }
  for (const [k, v] of Object.entries(themeVars)) {
    root.style.setProperty(`--${k}`, v);
  }

  const mesh = deriveBackdropMesh(theme.lucent.seed.hue, resolvedMode, fx.aurora.intensity);
  const bodyFont = resolveFontFamily(choices.bodyFont);
  const headingFont =
    choices.headingFont === "match" ? bodyFont : resolveFontFamily(choices.headingFont);

  const menuInverted =
    choices.menuSurface === "inverted" || choices.menuSurface === "inverted-glass";
  const menuPalette = menuInverted
    ? deriveLucentPalette({
        seedHue: theme.lucent.seed.hue,
        seedSaturation: theme.lucent.seed.saturation,
        mode: resolvedMode === "dark" ? "light" : "dark",
        surfaceStyle: theme.lucent.material.surfaceStyle,
        baseTone: theme.lucent.seed.baseTone,
        tintDensity: theme.lucent.material.tintDensity,
        specularRim: theme.lucent.material.specularRim,
        rimOpacity: theme.lucent.material.rimOpacity,
      })
    : palette;

  root.style.setProperty("--lucent-hue", String(theme.lucent.seed.hue));
  root.style.setProperty("--lucent-blur", `${mat.blurPx}px`);
  root.style.setProperty("--lucent-saturate", String(mat.saturate));
  root.style.setProperty("--lucent-menu-blur", themeVars["menu-backdrop-blur"] ?? "24px");
  root.style.setProperty("--lucent-menu-solid", menuPalette.solidSurface);
  root.style.setProperty("--lucent-menu-accent", menuPalette.primary);
  root.style.setProperty("--lucent-menu-accent-foreground", menuPalette.primaryForeground);
  root.style.setProperty("--lucent-glass-top", palette.glassTop);
  root.style.setProperty("--lucent-glass-bot", palette.glassBot);
  root.style.setProperty("--lucent-island-top", palette.islandTop);
  root.style.setProperty("--lucent-island-bot", palette.islandBot);
  root.style.setProperty("--lucent-solid-surface", palette.solidSurface);
  root.style.setProperty("--lucent-card-nested", palette.card);
  root.style.setProperty("--lucent-well", palette.well);
  root.style.setProperty("--lucent-raised", palette.raised);
  root.style.setProperty("--lucent-track", palette.track);
  root.style.setProperty("--lucent-line", palette.line);
  root.style.setProperty("--lucent-rim-top", palette.rimTop);
  root.style.setProperty("--lucent-rim-border", palette.rimBorderColor);
  root.style.setProperty("--lucent-shadow-panel", palette.shadowPanel);
  root.style.setProperty("--lucent-shadow-island", palette.shadowIsland);
  root.style.setProperty("--lucent-aurora-bg", mesh.backgroundColor);
  root.style.setProperty("--lucent-aurora-image", mesh.backgroundImage);

  root.style.setProperty("--lucent-radius", themeVars.radius ?? "11px");
  root.style.setProperty("--lucent-radius-sm", themeVars["radius-sm"] ?? "9px");
  root.style.setProperty("--lucent-radius-card", themeVars["radius-lg"] ?? "14px");
  root.style.setProperty("--lucent-radius-panel", themeVars["radius-xl"] ?? "24px");
  root.style.setProperty("--lucent-button-radius", themeVars["button-radius"] ?? "9999px");
  root.style.setProperty(
    "--lucent-control-h",
    themeVars["control-height-md"] ?? themeVars["control-height"] ?? "32px",
  );
  root.style.setProperty("--lucent-text-ctrl", themeVars["text-control"] ?? "14px");
  root.style.setProperty("--lucent-duration", `${themeVars.duration ?? "160"}ms`);
  root.style.setProperty("--lucent-press-scale", themeVars["scale-active"] ?? "0.94");
  root.style.setProperty("--lucent-font-sans", bodyFont);
  root.style.setProperty("--lucent-font-heading", headingFont);
  root.style.setProperty("--lucent-beam-duration", `${fx.borderBeam.durationMs || 4600}ms`);
  root.style.setProperty("--lucent-beam-opacity", String(fx.borderBeam.opacity));
  root.style.setProperty("--lucent-spotlight-opacity", String(fx.spotlight.intensity));
  root.style.setProperty("--lucent-spotlight-radius", `${fx.spotlight.radius}px`);

  // Sync wallpaper stage attribute across any live stages on the page
  document.querySelectorAll<HTMLElement>("[data-lucent-stage]").forEach((el) => {
    el.dataset.wallpaper = snap.wallpaper;
  });

  // Propagate active ?look= across links that opt in
  const defaultCode = encodeLucentLook(DEFAULT_STUDIO_CHOICES);
  document.querySelectorAll<HTMLAnchorElement>("a[data-keep-look]").forEach((a) => {
    try {
      const url = new URL(a.href, window.location.origin);
      if (snap.look !== defaultCode) url.searchParams.set("look", snap.look);
      else url.searchParams.delete("look");
      a.href = url.pathname + url.search + url.hash;
    } catch {
      // ignore malformed links
    }
  });

  if (syncUrl && typeof window !== "undefined") {
    try {
      const url = new URL(window.location.href);
      if (snap.look !== defaultCode) url.searchParams.set("look", snap.look);
      else url.searchParams.delete("look");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    } catch {
      // ignore
    }
  }

  applyLanguageToDom(snap.lang);
}

function emit(syncUrl = false) {
  const snap = getSnapshot();
  applySnapshotToDom(snap, syncUrl);
  for (const fn of listeners) fn(snap);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("lucent:theme", { detail: snap }));
  }
}

export function initLucentRuntime(): RuntimeSnapshot {
  const snap = getSnapshot();
  applySnapshotToDom(snap, false);
  return snap;
}

export function subscribeLucent(fn: (snap: RuntimeSnapshot) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function updateChoices(
  patch: Partial<LucentStudioChoices>,
  opts?: { syncUrl?: boolean; clearFineTune?: boolean },
) {
  stateChoices = { ...stateChoices, ...patch };
  if (opts?.clearFineTune) stateFineTune = {};
  const code = encodeLucentLook(stateChoices);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY_LOOK, code);
  }
  emit(opts?.syncUrl ?? window.location.pathname.includes("/customize"));
}

export function updateFineTune(patch: Partial<LucentStudioFineTune>) {
  stateFineTune = { ...stateFineTune, ...patch };
  emit(false);
}

export function applyPreset(presetId: string, syncUrl = false) {
  const found = LUCENT_PRESETS.find((p) => p.id === presetId);
  if (!found) return;
  stateChoices = { ...found.choices };
  stateFineTune = { name: found.label };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY_LOOK, encodeLucentLook(stateChoices));
  }
  emit(syncUrl || window.location.pathname.includes("/customize"));
}

export function applyLookCode(codeOrUrl: string): boolean {
  const decoded = decodeLucentLook(codeOrUrl);
  if (!decoded) return false;
  stateChoices = decoded;
  stateFineTune = {};
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY_LOOK, encodeLucentLook(stateChoices));
  }
  emit(true);
  return true;
}

export function shuffleActiveChoices(locked: readonly LockableStudioAxis[]) {
  stateChoices = shuffleLucentLook(stateChoices, locked);
  stateFineTune = {};
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY_LOOK, encodeLucentLook(stateChoices));
  }
  emit(true);
}

export function resetActiveChoices() {
  stateChoices = { ...DEFAULT_STUDIO_CHOICES };
  stateFineTune = {};
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY_LOOK, encodeLucentLook(stateChoices));
  }
  emit(true);
}

export function setAppearance(pref: AppearancePref, triggerEl?: Element | null) {
  const prevMode = resolveMode(stateAppearance);
  const nextMode = resolveMode(pref);
  const apply = () => {
    stateAppearance = pref;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(KEY_APPEARANCE, pref);
    }
    emit(false);
  };

  if (prevMode !== nextMode && typeof window !== "undefined") {
    const snap = getSnapshot();
    const secondary = deriveHueAccent(snap.theme.lucent.seed.hue + 48, nextMode).bright;
    runAppearanceSweep(apply, triggerEl ?? null, nextMode === "dark", snap.palette.primary, secondary);
  } else {
    apply();
  }
}

export function setSiteLang(lang: SiteLang) {
  stateLang = lang;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY_LANG, lang);
  }
  emit(false);
}

export function setWallpaperPreset(wall: WallpaperPresetId) {
  stateWallpaper = wall;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY_WALLPAPER, wall);
  }
  emit(false);
}

export function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true, () => false);
  }
  return Promise.resolve(false);
}

export {
  composeLucentTheme,
  DEFAULT_STUDIO_CHOICES,
  encodeLucentLook,
  LUCENT_PRESETS,
  toPureNshUiTheme,
};
