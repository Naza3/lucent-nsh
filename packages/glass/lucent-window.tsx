import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, View } from "nsh";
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
 */
export function LucentWindow(props: LucentWindowProps): JSX.Element {
  const lucent = useLucent();
  const kind = (): WindowKind => props.kind ?? "normal";
  const pointerEvents = (): WindowPointerEvents =>
    props.pointerEvents ?? (kind() === "overlay" ? "box-none" : "auto");
  const isWin = platform.os === "windows";
  const isMac = platform.os === "macos";

  if (!desktopAvailable && props.inlineFallback !== false) {
    return (
      <View
        style={[
          { flex: 1, pointerEvents: kind() === "overlay" ? "box-none" : "auto" },
          props.style,
        ]}
      >
        {props.children}
      </View>
    );
  }

  return (
    <Window
      id={props.id ?? "lucent-window"}
      open={props.open ?? true}
      kind={kind()}
      frame={kind() === "overlay" || kind() === "popup" ? "none" : (props.frame ?? "default")}
      transparent={props.transparent ?? (isMac || kind() === "overlay" || kind() === "popup")}
      backdrop={props.backdrop ?? (isWin && kind() !== "overlay" ? "popover" : "none")}
      pointerEvents={pointerEvents()}
      workspaces={props.workspaces ?? (kind() === "overlay" || kind() === "popup" ? "all" : "current")}
      level={props.level ?? (kind() === "overlay" ? "aboveDock" : kind() === "popup" ? "floating" : "normal")}
      taskbar={props.taskbar ?? kind() === "normal"}
      shadow={props.shadow ?? kind() !== "overlay"}
      onOpenChange={props.onOpenChange}
      title={props.title ?? "Lucent"}
      defaultSize={props.defaultSize}
      defaultPosition={props.defaultPosition}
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
          props.style,
        ]}
      >
        {props.children}
      </View>
    </Window>
  );
}
