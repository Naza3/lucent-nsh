import type { Accessor, JSX, StyleProp, ViewStyle } from "nsh";
import { signal, Text, View } from "nsh";
import { Progress as BaseProgress, ToastStack, type ProgressProps as BaseProgressProps } from "nsh/base";
import { GlassSurface, type GlassSurfaceProps } from "../core/glass-surface.tsx";
import { RenderIcon, type IconSource } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";
import { LucentToast } from "./overlays.tsx";

/* =========================================================
   STRUCTURED CARD (General Business App Container)
   ========================================================= */
export interface LucentCardProps extends Omit<GlassSurfaceProps, "radius"> {
  /** `"glass"` renders full Smooth GlassSurface; `"subtle"` renders inner card tint without double blur. */
  variant?: "glass" | "subtle";
}

export function LucentCard(props: LucentCardProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  if ((props.variant ?? "subtle") === "glass") {
    return (
      <GlassSurface
        surfaceRole={props.surfaceRole ?? "floating"}
        radius="card"
        padding={props.padding ?? 16}
        style={[{ gap: 10 }, props.style]}
        testID={props.testID}
      >
        {props.children}
      </GlassSurface>
    );
  }
  return (
    <View
      testID={props.testID}
      style={[
        {
          borderRadius: lucent.radii().card,
          borderCurve: "continuous",
          padding: props.padding ?? 16,
          backgroundColor: p().card,
          borderWidth: 1,
          borderColor: p().line,
          gap: 10,
        },
        props.style,
      ]}
    >
      {props.children}
    </View>
  );
}

export function CardHeader(props: { style?: StyleProp<ViewStyle>; children?: JSX.Element }): JSX.Element {
  return <View style={[{ gap: 3 }, props.style]}>{props.children}</View>;
}

export function CardTitle(props: { children: string }): JSX.Element {
  const lucent = useLucent();
  return (
    <Text style={{ fontSize: 15, fontWeight: "600", color: lucent.palette().foreground }}>
      {props.children}
    </Text>
  );
}

export function CardDescription(props: { children: string }): JSX.Element {
  const lucent = useLucent();
  return (
    <Text style={{ fontSize: 12.5, color: lucent.palette().mutedForeground }}>{props.children}</Text>
  );
}

export function CardContent(props: { style?: StyleProp<ViewStyle>; children?: JSX.Element }): JSX.Element {
  return <View style={[{ gap: 8 }, props.style]}>{props.children}</View>;
}

export function CardFooter(props: { style?: StyleProp<ViewStyle>; children?: JSX.Element }): JSX.Element {
  const lucent = useLucent();
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 8,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: lucent.palette().line,
        },
        props.style,
      ]}
    >
      {props.children}
    </View>
  );
}

/* =========================================================
   ALERT BANNER & HAIRLINE SEPARATOR
   ========================================================= */
export type LucentAlertTone = "info" | "success" | "warning" | "danger";

export interface LucentAlertProps {
  tone?: LucentAlertTone;
  title: string;
  description?: string;
  icon?: IconSource;
  action?: JSX.Element;
  style?: StyleProp<ViewStyle>;
}

export function LucentAlert(props: LucentAlertProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const tone = () => props.tone ?? "info";

  const accent = () => {
    switch (tone()) {
      case "success":
        return { color: p().good, icon: "check" as const };
      case "warning":
        return { color: p().warn, icon: "alertTriangle" as const };
      case "danger":
        return { color: p().bad, icon: "alertCircle" as const };
      case "info":
      default:
        return { color: p().primaryBright, icon: "info" as const };
    }
  };

  return (
    <View
      role="alert"
      style={[
        {
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 10,
          padding: 12,
          borderRadius: lucent.radii().control,
          borderCurve: "continuous",
          backgroundColor: p().card,
          borderWidth: 1,
          borderColor: p().line,
        },
        props.style,
      ]}
    >
      <View
        style={{
          width: 3,
          alignSelf: "stretch",
          borderRadius: 99,
          backgroundColor: accent().color,
        }}
      />
      <RenderIcon icon={props.icon ?? accent().icon} size={16} color={accent().color} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: p().foreground }}>{props.title}</Text>
        {props.description ? (
          <Text style={{ fontSize: 12, color: p().mutedForeground }}>{props.description}</Text>
        ) : null}
      </View>
      {props.action}
    </View>
  );
}

export interface LucentSeparatorProps {
  orientation?: "horizontal" | "vertical";
  style?: StyleProp<ViewStyle>;
}

export function LucentSeparator(props: LucentSeparatorProps): JSX.Element {
  const lucent = useLucent();
  const vertical = props.orientation === "vertical";
  return (
    <View
      accessibilityElementsHidden
      style={[
        {
          backgroundColor: lucent.palette().line,
          width: vertical ? 1 : "100%",
          height: vertical ? "100%" : 1,
        },
        props.style,
      ]}
    />
  );
}

/* =========================================================
   PROGRESS, SKELETON & SPINNER
   ========================================================= */
export interface LucentProgressProps extends Omit<BaseProgressProps, "trackStyle" | "indicatorStyle" | "style"> {
  /** Value 0..100 (clamped and passed directly to `nsh/base` `Progress`). */
  percent: number;
  tone?: "accent" | "good" | "warn" | "bad";
  height?: number;
  label?: string;
  showValue?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function LucentProgress(props: LucentProgressProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const clamped = () => Math.max(0, Math.min(100, props.percent));
  const h = props.height ?? 6;

  const fill = () => {
    switch (props.tone) {
      case "good":
        return p().good;
      case "warn":
        return p().warn;
      case "bad":
        return p().bad;
      default:
        return p().primary;
    }
  };

  return (
    <View style={[{ gap: 6 }, props.style]}>
      {props.label || props.showValue ? (
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontSize: 12, color: p().mutedForeground }}>{props.label ?? ""}</Text>
          {props.showValue ? (
            <Text style={{ fontSize: 12, fontWeight: "600", color: p().foreground, fontVariant: ["tabular-nums"] }}>
              {`${Math.round(clamped())}%`}
            </Text>
          ) : null}
        </View>
      ) : null}
      <BaseProgress
        value={clamped()}
        indeterminate={props.indeterminate}
        accessibilityLabel={props.accessibilityLabel ?? props.label ?? "Progress"}
        trackStyle={{
          height: h,
          borderRadius: 9999,
          backgroundColor: p().track,
          overflow: "hidden",
        }}
        indicatorStyle={{
          height: h,
          borderRadius: 9999,
          backgroundColor: fill(),
        }}
      />
    </View>
  );
}

export interface LucentSkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** Frosted loading skeleton respecting `reduceMotion()` and capped at 24Hz for low power draw. */
export function LucentSkeleton(props: LucentSkeletonProps): JSX.Element {
  const lucent = useLucent();
  return (
    <View
      accessibilityElementsHidden
      style={[
        {
          width: props.width ?? "100%",
          height: props.height ?? 14,
          borderRadius: props.radius ?? 8,
          borderCurve: "continuous",
          backgroundColor: lucent.palette().track,
          animationName: lucent.isReducedMotion() ? "none" : "pulse",
          animationDuration: 1500,
          animationIterationCount: "infinite",
          animationFrameRate: 24,
        },
        props.style,
      ]}
    />
  );
}

export interface LucentSpinnerProps {
  size?: number;
  color?: string;
  accessibilityLabel?: string;
}

/** Lightweight native UI-thread spinner (capped at 30Hz per NSH battery guidelines). */
export function LucentSpinner(props: LucentSpinnerProps): JSX.Element {
  const lucent = useLucent();
  const sz = props.size ?? 18;
  return (
    <View
      role="progressbar"
      accessibilityLabel={props.accessibilityLabel ?? "Loading"}
      style={{
        width: sz,
        height: sz,
        alignItems: "center",
        justifyContent: "center",
        animationName: "spin",
        animationDuration: 900,
        animationTimingFunction: "linear",
        animationIterationCount: "infinite",
        animationFrameRate: lucent.motion().telemetryFrameRate,
      }}
    >
      <RenderIcon icon="loader" size={sz} color={props.color ?? lucent.palette().primaryBright} />
    </View>
  );
}

/* =========================================================
   IMPERATIVE TOAST CONTROLLER + TOAST STACK
   ========================================================= */
export interface ToastRecord {
  id: string;
  message: string;
  tone: "good" | "warn" | "bad" | "neutral";
}

export interface ToastController {
  readonly items: Accessor<ToastRecord[]>;
  show: (message: string, tone?: ToastRecord["tone"], durationMs?: number) => string;
  success: (message: string, durationMs?: number) => string;
  warn: (message: string, durationMs?: number) => string;
  error: (message: string, durationMs?: number) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

/**
 * Create an imperative toast queue controller for any Smooth NSH app.
 * Pair with `<LucentToastHost controller={toast} />`.
 */
export function createToastController(maxVisible = 3): ToastController {
  const items = signal<ToastRecord[]>([]);
  let seq = 0;

  const dismiss = (id: string) => {
    items.set(items().filter((t) => t.id !== id));
  };

  const show = (message: string, tone: ToastRecord["tone"] = "good", durationMs = 2600): string => {
    const id = `lucent-toast-${++seq}`;
    const next = [...items(), { id, message, tone }].slice(-maxVisible);
    items.set(next);
    if (durationMs > 0) {
      setTimeout(() => dismiss(id), durationMs);
    }
    return id;
  };

  return {
    items,
    show,
    success: (m, ms) => show(m, "good", ms),
    warn: (m, ms) => show(m, "warn", ms),
    error: (m, ms) => show(m, "bad", ms),
    dismiss,
    clear: () => items.set([]),
  };
}

export interface LucentToastHostProps {
  controller: ToastController;
  placement?: "topRight" | "topLeft" | "bottomRight" | "bottomLeft";
  /** Explicit stack width required by `nsh/base` `ToastStack` (default `300`). */
  width?: number;
  style?: StyleProp<ViewStyle>;
}

/** Smooth ToastStack host wrapping `nsh/base` `ToastStack`. */
export function LucentToastHost(props: LucentToastHostProps): JSX.Element {
  return (
    <ToastStack
      placement={props.placement ?? "topRight"}
      onCancel={() => {
        const list = props.controller.items();
        const latest = list[list.length - 1];
        if (latest) props.controller.dismiss(latest.id);
      }}
      style={[{ width: props.width ?? 300, gap: 6 }, props.style]}
    >
      {props.controller.items().map((item) => (
        <LucentToast
          testID={`toast-${item.id}`}
          message={item.message}
          tone={item.tone}
          onDismissRequest={() => props.controller.dismiss(item.id)}
        />
      ))}
    </ToastStack>
  );
}
