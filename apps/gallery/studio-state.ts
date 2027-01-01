import { computed, signal } from "nsh";
import {
  composeLucentTheme,
  decodeLucentLook,
  DEFAULT_STUDIO_CHOICES,
  encodeLucentLook,
  evaluateThemeContrast,
  LUCENT_PRESETS,
  shuffleLucentLook,
  toPureNshUiTheme,
  type LucentContrastAudit,
  type LucentStudioChoices,
  type LucentStudioFineTune,
  type LucentThemeFile,
} from "lucent-nsh/theme";

/**
 * Shared reactive Studio state for `apps/gallery`.
 * Drives `<LucentProvider>` live via `applyTheme()` and keeps native desktop/web gallery controls
 * 100% synchronized with `packages/theme/studio.ts` and the website's `?look=l...` codes.
 */
export interface GalleryStudioStore {
  readonly choices: () => LucentStudioChoices;
  readonly fineTune: () => LucentStudioFineTune;
  readonly lookCode: () => string;
  readonly composedTheme: () => LucentThemeFile;
  readonly audit: () => LucentContrastAudit;
  patchChoices: (patch: Partial<LucentStudioChoices>, clearFineTune?: boolean) => LucentThemeFile;
  patchFineTune: (patch: Partial<LucentStudioFineTune>) => LucentThemeFile;
  applyPreset: (presetId: string) => LucentThemeFile | null;
  loadLook: (codeOrUrl: string) => LucentThemeFile | null;
  shuffle: () => LucentThemeFile;
  reset: () => LucentThemeFile;
  serializeJson: (pureNshUi: boolean, activeTheme?: LucentThemeFile) => string;
}

export function createGalleryStudioStore(): GalleryStudioStore {
  const choicesSig = signal<LucentStudioChoices>({ ...DEFAULT_STUDIO_CHOICES });
  const fineTuneSig = signal<LucentStudioFineTune>({});

  const lookCode = computed(() => encodeLucentLook(choicesSig()));
  const composedTheme = computed(() => composeLucentTheme(choicesSig(), fineTuneSig()));
  const audit = computed(() => evaluateThemeContrast(composedTheme()));

  return {
    choices: choicesSig,
    fineTune: fineTuneSig,
    lookCode,
    composedTheme,
    audit,
    patchChoices(patch, clearFineTune = false) {
      choicesSig.set({ ...choicesSig(), ...patch });
      if (clearFineTune) fineTuneSig.set({});
      return composedTheme();
    },
    patchFineTune(patch) {
      fineTuneSig.set({ ...fineTuneSig(), ...patch });
      return composedTheme();
    },
    applyPreset(presetId) {
      const found = LUCENT_PRESETS.find((p) => p.id === presetId);
      if (!found) return null;
      choicesSig.set({ ...found.choices });
      fineTuneSig.set({ name: found.label });
      return composedTheme();
    },
    loadLook(codeOrUrl) {
      const decoded = decodeLucentLook(codeOrUrl);
      if (!decoded) return null;
      choicesSig.set(decoded);
      fineTuneSig.set({});
      return composedTheme();
    },
    shuffle() {
      choicesSig.set(shuffleLucentLook(choicesSig()));
      fineTuneSig.set({});
      return composedTheme();
    },
    reset() {
      choicesSig.set({ ...DEFAULT_STUDIO_CHOICES });
      fineTuneSig.set({});
      return composedTheme();
    },
    serializeJson(pureNshUi, activeTheme) {
      const target = activeTheme ?? composedTheme();
      return JSON.stringify(pureNshUi ? toPureNshUiTheme(target) : target, null, 2);
    },
  };
}
