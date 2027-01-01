import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, split, View } from "nsh";
import {
  isAvailable as desktopAvailable,
  Window,
  type Backdrop,
  type WindowKind,
  type WindowPointerEvents,
  type WindowProps,
} from "nsh/desktop";
import { useLucent } from "./provider.tsx";

export interface LucentWindowProps extends Omit<WindowProps, "id" | "children"> {
  /** Stable window identifier (required by `nsh/desktop` `<Window>`). Default: `"lucent-window"`. */
  id?: string;
  /**
   * Window role:
   * - `"overlay"`: transparent frameless click-through (`box-none`) window across all virtual desktops
   * - `"popup"`: frameless floating launcher/panel closing on Escape / blur
   * - `"panel"`: floating utility panel
   * - `"normal"`: standard app window pre-configured for Acrylic/transparent glass on first frame
   */
  kind?: WindowKind;
  /** Pointer hit-testing policy. Defaults to `"box-none"` for `"overlay"` so gaps between glass islands pass clicks through. */
  pointerEvents?: WindowPointerEvents;
  /** First-frame OS backdrop material. Defaults to `"popover"` (Win11 Acrylic) on Windows. */
  backdrop?: Backdrop;
  /** When `true` (default), renders children inline on non-desktop / headless targets where secondary OS windows are unavailable. */
  inlineFallback?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * First-frame glass-ready desktop window wrapper for Lucent NSH apps.
 * Configures `transparent` (macOS), `backdrop: "popover"` (Windows 11 Acrylic), and `pointerEvents: "box-none"`
 * at creation time so runtime Glass <-> Solid switching never requires rebuilding the native window.
 * Note: Standalone desktop apps using `<LucentWindow>` should include `"application": true` alongside
 * `"windows"` in `nsh.json` `"capabilities"` so closing the last window cleanly exits the process.
 */
export function LucentWindow(props: LucentWindowProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, [
    "id",
    "open",
    "defaultOpen",
    "kind",
    "frame",
    "transparent",
    "backdrop",
    "pointerEvents",
    "workspaces",
    "level",
    "taskbar",
    "shadow",
    "onOpenChange",
    "title",
    "defaultSize",
    "defaultPosition",
    "inlineFallback",
    "style",
    "children",
  ]);
  const kind = (): WindowKind => local.kind ?? "normal";
  const pointerEvents = (): WindowPointerEvents =>
    local.pointerEvents ?? (kind() === "overlay" ? "box-none" : "auto");
  const isWin = platform.os === "windows";
  const isMac = platform.os === "macos";

  if (!desktopAvailable && local.inlineFallback !== false) {
    return (
      <View
        style={[
          { flex: 1, pointerEvents: kind() === "overlay" ? "box-none" : "auto" },
          local.style,
        ]}
      >
        {local.children}
      </View>
    );
  }

  return (
    <Window
      {...rest}
      id={local.id ?? "lucent-window"}
      {...(local.open !== undefined
        ? { open: local.open }
        : { defaultOpen: local.defaultOpen ?? true })}
      kind={kind()}
      frame={kind() === "overlay" || kind() === "popup" ? "none" : (local.frame ?? "default")}
      transparent={local.transparent ?? (isMac || kind() === "overlay" || kind() === "popup")}
      backdrop={
        local.backdrop ??
        (isWin &&
        kind() !== "overlay" &&
        lucent.effectivePerformanceMode() !== "performance"
          ? "popover"
          : "none")
      }
      pointerEvents={pointerEvents()}
      workspaces={local.workspaces ?? (kind() === "overlay" || kind() === "popup" ? "all" : "current")}
      level={local.level ?? (kind() === "overlay" ? "aboveDock" : kind() === "popup" ? "floating" : "normal")}
      taskbar={local.taskbar ?? kind() === "normal"}
      shadow={local.shadow ?? kind() !== "overlay"}
      onOpenChange={local.onOpenChange}
      title={local.title ?? "Lucent"}
      defaultSize={local.defaultSize}
      defaultPosition={local.defaultPosition}
    >
      <View
        style={[
          {
            flex: 1,
            pointerEvents: kind() === "overlay" ? "box-none" : "auto",
            backgroundColor:
              (lucent.surfaceStyle() === "solid" || lucent.surfaceStyle() === "contrast") &&
              kind() === "normal"
                ? lucent.palette().solidSurface
                : "transparent",
          },
          local.style,
        ]}
      >
        {local.children}
      </View>
    </Window>
  );
}
