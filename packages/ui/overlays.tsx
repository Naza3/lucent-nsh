import type { JSX, StyleProp, ViewStyle } from "nsh";
import { split, Text, View } from "nsh";
import {
  Dialog,
  Menu as BaseMenu,
  MenuItem as BaseMenuItem,
  Popover as BasePopover,
  Sheet as BaseSheet,
  Toast as BaseToast,
  Tooltip as BaseTooltip,
  type DialogProps,
  type MenuItemProps as BaseMenuItemProps,
  type MenuProps as BaseMenuProps,
  type PopoverProps as BasePopoverProps,
  type SheetProps as BaseSheetProps,
  type ToastProps as BaseToastProps,
  type TooltipProps as BaseTooltipProps,
} from "nsh/base";
import { GlassSurface } from "../core/glass-surface.tsx";
import { RenderIcon, LucentIcon, type IconSource } from "../core/icons.tsx";
import { buildGlassSurfaceSpec } from "../core/material.ts";
import { useLucent } from "../core/provider.tsx";

export interface LucentDialogProps extends Omit<DialogProps, "style" | "children"> {
  width?: number;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Smooth modal dialog wrapping NSH `<Dialog>`.
 * Strictly centered via Flex container (NEVER `translate(-50%)`, which desynchronizes hitboxes in NSH).
 */
export function LucentDialog(props: LucentDialogProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["open", "width", "style", "children"]);

  return (
    <Dialog
      {...rest}
      open={local.open}
      animation={rest.animation ?? "fade"}
      backdropStyle={{
        backgroundColor: lucent.mode() === "dark" ? "rgba(0,0,0,0.48)" : "rgba(18,16,32,0.24)",
      }}
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        backgroundColor: "transparent",
      }}
    >
      <GlassSurface
        surfaceRole="floating"
        radius="panel"
        padding={lucent.spacing.panelPad}
        style={[{ width: local.width ?? 420, maxWidth: "100%" }, local.style]}
      >
        {local.children}
      </GlassSurface>
    </Dialog>
  );
}

export interface LucentPopoverProps extends Omit<BasePopoverProps, "popupStyle"> {
  popupStyle?: StyleProp<ViewStyle>;
}

/** Smooth popover wrapping `nsh/base` `Popover` with Windows near-opaque protection (`role="popover"`). */
export function LucentPopover(props: LucentPopoverProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["popupStyle", "children"]);
  const spec = () =>
    buildGlassSurfaceSpec({
      palette: lucent.palette(),
      role: "popover",
      radius: lucent.radii().card,
      materialOverride: lucent.materialOverride(),
    });

  return (
    <BasePopover
      {...rest}
      popupStyle={[spec().style, { padding: 12 }, local.popupStyle]}
    >
      {local.children}
    </BasePopover>
  );
}

export interface LucentMenuProps extends Omit<BaseMenuProps, "popupStyle"> {
  popupStyle?: StyleProp<ViewStyle>;
}

/** Smooth context/dropdown menu wrapping `nsh/base` `Menu` (popover on desktop, native sheet on touch). */
export function LucentMenu(props: LucentMenuProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["popupStyle", "children"]);
  const spec = () =>
    buildGlassSurfaceSpec({
      palette: lucent.palette(),
      role: "popover",
      radius: lucent.radii().card,
      materialOverride: lucent.materialOverride(),
    });

  return (
    <BaseMenu
      {...rest}
      popupStyle={[spec().style, { padding: 6, minWidth: 180 }, local.popupStyle]}
    >
      {local.children}
    </BaseMenu>
  );
}

export interface LucentMenuItemProps extends Omit<BaseMenuItemProps, "children"> {
  label: string;
  icon?: IconSource;
  shortcut?: string;
}

export function LucentMenuItem(props: LucentMenuItemProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["label", "icon", "shortcut"]);
  const p = () => lucent.palette();
  const fg = () => (rest.destructive ? p().bad : p().foreground);

  return (
    <BaseMenuItem
      {...rest}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingTop: 7,
        paddingBottom: 7,
        paddingLeft: 10,
        paddingRight: 10,
        borderRadius: 8,
        borderCurve: "continuous",
      }}
      hoverStyle={{ backgroundColor: p().cardHover }}
    >
      {local.icon ? <RenderIcon icon={local.icon} size={14} color={fg()} /> : null}
      <Text style={{ flex: 1, fontSize: 13, color: fg() }}>{local.label}</Text>
      {local.shortcut ? (
        <Text style={{ fontSize: 11, color: p().faintForeground }}>{local.shortcut}</Text>
      ) : null}
    </BaseMenuItem>
  );
}

export interface LucentSheetProps extends Omit<BaseSheetProps, "popupStyle"> {
  popupStyle?: StyleProp<ViewStyle>;
}

/** Smooth adaptive bottom/side Sheet wrapping `nsh/base` `Sheet`. */
export function LucentSheet(props: LucentSheetProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["popupStyle", "children"]);
  const spec = () =>
    buildGlassSurfaceSpec({
      palette: lucent.palette(),
      role: "popover",
      radius: lucent.radii().panel,
      materialOverride: lucent.materialOverride(),
    });

  return (
    <BaseSheet
      {...rest}
      popupStyle={[spec().style, { padding: lucent.spacing.panelPad }, local.popupStyle]}
    >
      {local.children}
    </BaseSheet>
  );
}

export interface LucentTooltipProps extends Omit<BaseTooltipProps, "style"> {
  text: string;
  style?: StyleProp<ViewStyle>;
}

export function LucentTooltip(props: LucentTooltipProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["text", "style"]);
  const p = () => lucent.palette();
  return (
    <BaseTooltip
      {...rest}
      style={[
        {
          paddingTop: 5,
          paddingBottom: 5,
          paddingLeft: 10,
          paddingRight: 10,
          borderRadius: 8,
          borderCurve: "continuous",
          backgroundColor: p().popoverSurface,
          borderWidth: 1,
          borderColor: p().line,
          boxShadow: p().shadowIsland,
        },
        local.style,
      ]}
    >
      <Text style={{ fontSize: 12, color: p().foreground }}>{local.text}</Text>
    </BaseTooltip>
  );
}

export interface LucentToastProps extends Omit<BaseToastProps, "children"> {
  message: string;
  tone?: "good" | "warn" | "bad" | "neutral";
}

/** Floating frosted-pill toast notification wrapping `nsh/base` `Toast`. */
export function LucentToast(props: LucentToastProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["message", "tone"]);
  const p = () => lucent.palette();
  const iconColor = () => {
    switch (local.tone) {
      case "warn":
        return p().warn;
      case "bad":
        return p().bad;
      case "neutral":
        return p().primaryBright;
      case "good":
      default:
        return p().good;
    }
  };

  return (
    <BaseToast {...rest} accessibilityLabel={local.message}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingTop: 8,
          paddingBottom: 8,
          paddingLeft: 14,
          paddingRight: 14,
          borderRadius: 9999,
          borderCurve: "continuous",
          backgroundColor: p().popoverSurface,
          borderWidth: 1,
          borderColor: p().rimBorderColor,
          boxShadow: p().shadowIsland,
        }}
      >
        <LucentIcon name="check" size={14} color={iconColor()} />
        <Text style={{ fontSize: 12.5, fontWeight: "500", color: p().foreground }}>
          {local.message}
        </Text>
      </View>
    </BaseToast>
  );
}
