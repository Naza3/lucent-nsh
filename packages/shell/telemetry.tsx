import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Canvas, View } from "nsh";
import { clamp } from "../theme/contrast.ts";
import { useLucent } from "../core/provider.tsx";

export interface TelemetryRingProps {
  /** Outer ring fill fraction (0..1). */
  value: number;
  /** Optional inner concentric ring fraction (0..1), used for Smooth's dual AI session/week quota ring. */
  innerValue?: number;
  /** Ring box diameter in points. Default: `22`. */
  size?: number;
  /** Explicit ring color or semantic tone. */
  tone?: "accent" | "good" | "warn" | "bad";
  style?: StyleProp<ViewStyle>;
}

/**
 * Native 2D Canvas single or dual-concentric circular progress ring (Memory 84%, AI Plan Quota).
 */
export function TelemetryRing(props: TelemetryRingProps): JSX.Element {
  const lucent = useLucent();
  const size = props.size ?? 22;

  const ringColor = () => {
    const p = lucent.palette();
    switch (props.tone) {
      case "good":
        return p.good;
      case "warn":
        return p.warn;
      case "bad":
        return p.bad;
      case "accent":
      default:
        return p.primaryBright;
    }
  };

  return (
    <Canvas
      accessibilityElementsHidden
      style={[{ width: size, height: size }, props.style]}
      draw={(cx, dim) => {
        const p = lucent.palette();
        const midX = dim.width / 2;
        const midY = dim.height / 2;
        const stroke = props.innerValue !== undefined ? 2.4 : 2.6;
        const rOuter = Math.min(midX, midY) - stroke;
        const start = -Math.PI / 2;

        cx.clearRect(0, 0, dim.width, dim.height);
        cx.lineCap = "round";

        // Outer track
        cx.beginPath();
        cx.arc(midX, midY, rOuter, 0, Math.PI * 2);
        cx.strokeStyle = p.track;
        cx.lineWidth = stroke;
        cx.stroke();

        // Outer arc
        const v1 = clamp(props.value, 0, 1);
        if (v1 > 0.005) {
          cx.beginPath();
          cx.arc(midX, midY, rOuter, start, start + Math.PI * 2 * v1);
          cx.strokeStyle = ringColor();
          cx.lineWidth = stroke;
          cx.stroke();
        }

        // Optional inner concentric ring
        if (props.innerValue !== undefined) {
          const rInner = Math.max(3, rOuter - stroke - 2.2);
          cx.beginPath();
          cx.arc(midX, midY, rInner, 0, Math.PI * 2);
          cx.strokeStyle = p.track;
          cx.lineWidth = 2.1;
          cx.stroke();

          const v2 = clamp(props.innerValue, 0, 1);
          if (v2 > 0.005) {
            cx.beginPath();
            cx.arc(midX, midY, rInner, start, start + Math.PI * 2 * v2);
            cx.strokeStyle = p.primaryBright;
            cx.lineWidth = 2.1;
            cx.stroke();
          }
        }
      }}
    />
  );
}

export interface SparklineProps {
  /** Normalized series values (0..100). */
  values: readonly number[];
  width?: number;
  height?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Native 2D Canvas mini telemetry sparkline (e.g., CPU load waveform inside a GlassIsland).
 */
export function Sparkline(props: SparklineProps): JSX.Element {
  const lucent = useLucent();
  const w = props.width ?? 36;
  const h = props.height ?? 16;

  return (
    <Canvas
      accessibilityElementsHidden
      style={[{ width: w, height: h }, props.style]}
      draw={(cx, dim) => {
        const pts = props.values;
        cx.clearRect(0, 0, dim.width, dim.height);
        if (pts.length < 2) return;

        const padY = 2;
        const stepX = (dim.width - 2) / (pts.length - 1);
        cx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const x = 1 + i * stepX;
          const y = dim.height - padY - (clamp(pts[i], 0, 100) / 100) * (dim.height - padY * 2);
          if (i === 0) cx.moveTo(x, y);
          else cx.lineTo(x, y);
        }
        cx.strokeStyle = props.color ?? lucent.palette().primaryBright;
        cx.lineWidth = 1.7;
        cx.lineCap = "round";
        cx.lineJoin = "round";
        cx.stroke();
      }}
    />
  );
}

export interface ActivityHeatmapProps {
  /** Intensity levels `0..4` per day cell (default 7 cells). */
  levels: readonly number[];
  cellSize?: number;
  style?: StyleProp<ViewStyle>;
}

/** Smooth 7-day activity intensity strip (`{} 4 today ▪▪▪▪▪▪▪`). */
export function ActivityHeatmap(props: ActivityHeatmapProps): JSX.Element {
  const lucent = useLucent();
  const size = props.cellSize ?? 9;
  const p = () => lucent.palette();

  const opacityFor = (lvl: number) => {
    if (lvl <= 0) return 0;
    if (lvl === 1) return 0.34;
    if (lvl === 2) return 0.54;
    if (lvl === 3) return 0.78;
    return 1;
  };

  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 3 }, props.style]}>
      {props.levels.map((lvl) => {
        const op = opacityFor(lvl);
        return (
          <View
            style={{
              width: size,
              height: size,
              borderRadius: 3,
              backgroundColor: op === 0 ? p().track : p().primary,
              opacity: op === 0 ? 0.65 : op,
            }}
          />
        );
      })}
    </View>
  );
}
