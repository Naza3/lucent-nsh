import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, Text, View } from "nsh";
import {
  Accordion as BaseAccordion,
  AccordionItem as BaseAccordionItem,
  AccordionPanel as BaseAccordionPanel,
  AccordionTrigger as BaseAccordionTrigger,
  AlertDialog,
  Collapsible as BaseCollapsible,
  ContextMenu as BaseContextMenu,
  HoverCard as BaseHoverCard,
  Table as BaseTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type AlertDialogOptions,
  type AlertDialogResult,
  type ContextMenuProps as BaseContextMenuProps,
  type HoverCardProps as BaseHoverCardProps,
} from "nsh/base";
import { LucentIcon } from "../core/icons.tsx";
import { buildGlassSurfaceSpec } from "../core/material.ts";
import { useLucent } from "../core/provider.tsx";
import { LucentButton } from "./button.tsx";
import { LucentDialog } from "./overlays.tsx";

/* =========================================================
   ACCORDION & COLLAPSIBLE
   ========================================================= */
export interface LucentAccordionEntry {
  value: string;
  title: string;
  content: JSX.Element | string;
  disabled?: boolean;
}

export interface LucentAccordionProps {
  items: readonly LucentAccordionEntry[];
  value: string[];
  multiple?: boolean;
  onChange: (value: string[]) => void;
  style?: StyleProp<ViewStyle>;
}

/** Smooth spring-animated Accordion wrapping `nsh/base` `Accordion`. */
export function LucentAccordion(props: LucentAccordionProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  return (
    <BaseAccordion
      value={props.value}
      multiple={props.multiple}
      onChange={(e) => props.onChange(e.value)}
      style={[
        {
          borderRadius: lucent.radii().card,
          borderCurve: "continuous",
          backgroundColor: p().card,
          borderWidth: 1,
          borderColor: p().line,
          overflow: "hidden",
        },
        props.style,
      ]}
    >
      {props.items.map((item, idx) => {
        const isOpen = () => props.value.includes(item.value);
        return (
          <BaseAccordionItem
            value={item.value}
            disabled={item.disabled}
            style={{
              borderTopWidth: idx > 0 ? 1 : 0,
              borderTopColor: p().line,
            }}
          >
            <BaseAccordionTrigger
              testID={`accordion-trigger-${item.value}`}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: 11,
                paddingBottom: 11,
                paddingLeft: 14,
                paddingRight: 14,
              }}
              hoverStyle={platform.desktop ? { backgroundColor: p().cardHover } : undefined}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: p().foreground }}>
                {item.title}
              </Text>
              <LucentIcon
                name={isOpen() ? "chevronUp" : "chevronDown"}
                size={14}
                color={p().mutedForeground}
              />
            </BaseAccordionTrigger>
            <BaseAccordionPanel
              reveal
              revealSpring={lucent.isReducedMotion() ? null : lucent.motion().springParams}
              style={{ paddingLeft: 14, paddingRight: 14, paddingBottom: 12 }}
            >
              {typeof item.content === "string" ? (
                <Text style={{ fontSize: 12.5, color: p().mutedForeground }}>{item.content}</Text>
              ) : (
                item.content
              )}
            </BaseAccordionPanel>
          </BaseAccordionItem>
        );
      })}
    </BaseAccordion>
  );
}

export interface LucentCollapsibleProps {
  open: boolean;
  trigger: JSX.Element;
  children: JSX.Element;
  style?: StyleProp<ViewStyle>;
}

/** Smooth spring-reveal Collapsible wrapping `nsh/base` `Collapsible`. */
export function LucentCollapsible(props: LucentCollapsibleProps): JSX.Element {
  const lucent = useLucent();
  return (
    <BaseCollapsible
      open={props.open}
      reveal
      revealSpring={lucent.isReducedMotion() ? null : lucent.motion().springParams}
      content={props.children}
      style={props.style}
    >
      {props.trigger}
    </BaseCollapsible>
  );
}

/* =========================================================
   HOVER CARD & CONTEXT MENU
   ========================================================= */
export interface LucentHoverCardProps extends Omit<BaseHoverCardProps, "popupStyle"> {
  popupStyle?: StyleProp<ViewStyle>;
}

export function LucentHoverCard(props: LucentHoverCardProps): JSX.Element {
  const lucent = useLucent();
  const spec = () =>
    buildGlassSurfaceSpec({
      palette: lucent.palette(),
      role: "popover",
      radius: lucent.radii().card,
      materialOverride: lucent.materialOverride(),
    });
  return (
    <BaseHoverCard
      {...props}
      popupStyle={[spec().style, { padding: 14, width: 260 }, props.popupStyle]}
    />
  );
}

export interface LucentContextMenuProps extends Omit<BaseContextMenuProps, "popupStyle"> {
  popupStyle?: StyleProp<ViewStyle>;
}

export function LucentContextMenu(props: LucentContextMenuProps): JSX.Element {
  const lucent = useLucent();
  const spec = () =>
    buildGlassSurfaceSpec({
      palette: lucent.palette(),
      role: "popover",
      radius: lucent.radii().card,
      materialOverride: lucent.materialOverride(),
    });
  return (
    <BaseContextMenu
      {...props}
      popupStyle={[spec().style, { padding: 6, minWidth: 180 }, props.popupStyle]}
    />
  );
}

/* =========================================================
   SMOOTH DATA TABLE (Clean Structured Table)
   ========================================================= */
export interface LucentTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  width?: number;
  render: (row: T) => string | JSX.Element;
}

export interface LucentTableProps<T> {
  columns: readonly LucentTableColumn<T>[];
  rows: readonly T[];
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Clean Smooth hairline table wrapping `nsh/base` `Table` primitives. */
export function LucentTable<T>(props: LucentTableProps<T>): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  return (
    <BaseTable
      accessibilityLabel={props.accessibilityLabel ?? "Data table"}
      style={[
        {
          borderRadius: lucent.radii().card,
          borderCurve: "continuous",
          backgroundColor: p().card,
          borderWidth: 1,
          borderColor: p().line,
          overflow: "hidden",
        },
        props.style,
      ]}
    >
      <TableHeader>
        <TableRow
          style={{
            flexDirection: "row",
            backgroundColor: p().well,
            borderBottomWidth: 1,
            borderBottomColor: p().line,
          }}
        >
          {props.columns.map((col) => (
            <TableHead
              style={{
                flex: col.width ? 0 : 1,
                width: col.width,
                paddingTop: 8,
                paddingBottom: 8,
                paddingLeft: 12,
                paddingRight: 12,
                alignItems: col.align === "right" ? "flex-end" : "flex-start",
              }}
            >
              <Text style={{ fontSize: 11.5, fontWeight: "600", color: p().mutedForeground }}>
                {col.header}
              </Text>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {props.rows.map((row, rIdx) => (
          <TableRow
            style={{
              flexDirection: "row",
              borderTopWidth: rIdx > 0 ? 1 : 0,
              borderTopColor: p().line,
            }}
          >
            {props.columns.map((col) => {
              const cell = col.render(row);
              return (
                <TableCell
                  style={{
                    flex: col.width ? 0 : 1,
                    width: col.width,
                    paddingTop: 9,
                    paddingBottom: 9,
                    paddingLeft: 12,
                    paddingRight: 12,
                    alignItems: col.align === "right" ? "flex-end" : "flex-start",
                  }}
                >
                  {typeof cell === "string" ? (
                    <Text
                      style={{
                        fontSize: 12.5,
                        color: p().foreground,
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {cell}
                    </Text>
                  ) : (
                    cell
                  )}
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </BaseTable>
  );
}

/* =========================================================
   CONFIRM DIALOG & NATIVE ALERT BRIDGE
   ========================================================= */
export interface LucentConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Declarative glass confirmation dialog (or call `showNativeAlert()` for OS-native dialogs on iOS/Android). */
export function LucentConfirmDialog(props: LucentConfirmDialogProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  return (
    <LucentDialog
      testID="lucent-confirm-dialog"
      open={props.open}
      role="alertdialog"
      accessibilityLabel={props.title}
      onCancel={props.onCancel}
      onOpenChange={(e) => {
        if (!e.open) props.onCancel();
      }}
      width={380}
    >
      <View style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 16, fontWeight: "600", color: p().foreground }}>{props.title}</Text>
          {props.description ? (
            <Text style={{ fontSize: 13, color: p().mutedForeground }}>{props.description}</Text>
          ) : null}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
          <LucentButton
            testID="confirm-dialog-cancel"
            variant="soft"
            label={props.cancelLabel ?? "Cancel"}
            onPress={props.onCancel}
          />
          <LucentButton
            testID="confirm-dialog-ok"
            variant={props.destructive ? "danger" : "primary"}
            label={props.confirmLabel ?? "Confirm"}
            onPress={props.onConfirm}
          />
        </View>
      </View>
    </LucentDialog>
  );
}

/** Trigger the platform's native OS AlertDialog (`nsh/base` `AlertDialog.show`). */
export function showNativeAlert(options: AlertDialogOptions): Promise<AlertDialogResult> {
  return AlertDialog.show(options);
}
