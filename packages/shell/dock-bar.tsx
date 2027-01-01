import type { JSX, MouseEvent, StyleProp, ViewStyle } from "nsh";
import { createAnimatedValue, platform, signal, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import {
  AppIcon,
  FLUENT_APP_ICONS,
  LucentIcon,
  RenderIcon,
  type FluentAppIconName,
  type IconSource,
} from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";
import { GlassIsland } from "./island-bar.tsx";

export type DockAppIcon = FluentAppIconName | IconSource;

export interface DockAppItem {
  id: string;
  name: string;
  /** Built-in `FluentAppIconName`, built-in `LucentIconName`, `{ src, tint? }`, or custom `JSX.Element`. */
  icon: DockAppIcon;
  running?: boolean;
  active?: boolean;
}

export interface DockBarProps {
  apps: readonly DockAppItem[];
  /** Optional leading Start / Launcher button click handler. */
  onStartPress?: () => void;
  startActive?: boolean;
  onAppPress?: (app: DockAppItem) => void;
  style?: StyleProp<ViewStyle>;
}

const ITEM_SLOT_WIDTH = 31;
const MAX_MAGNIFY_DIST = 86;

function isFluentAppIcon(icon: DockAppIcon): icon is FluentAppIconName {
  return typeof icon === "string" && icon in FLUENT_APP_ICONS;
}

/**
 * Lucent floating app dock inside a `GlassIsland`.
 * Implements macOS-style cosine-falloff pointer magnification on desktop (hovering scales the icon up to `1.26x`
 * and lifts neighbors proportionally), native spring launch "hop", keyboard accessibility via `nsh/base` `Button`,
 * and running/active bottom indicator dots.
 */
export function DockBar(props: DockBarProps): JSX.Element {
  const lucent = useLucent();
  const pointerX = signal<number | null>(null);
  let lastMoveMs = 0;
  let lastX = Number.NaN;
  const p = () => lucent.palette();

  const handleMove = (e: MouseEvent) => {
    if (
      !platform.desktop ||
      lucent.isReducedMotion() ||
      lucent.effectivePerformanceMode() === "performance"
    ) {
      return;
    }
    const now = performance.now();
    const minInterval = lucent.effectivePerformanceMode() === "balanced" ? 24 : 16;
    if (now - lastMoveMs < minInterval) return;
    const x = Math.round(e.position.x);
    if (Math.abs(x - lastX) < 2) return;
    lastMoveMs = now;
    lastX = x;
    pointerX.set(x);
  };

  const handleLeave = () => {
    lastX = Number.NaN;
    if (pointerX() !== null) {
      pointerX.set(null);
    }
  };

  const computeMagnification = (slotIndex: number): { scale: number; lift: number } => {
    const px = pointerX();
    if (px === null || !platform.desktop || lucent.isReducedMotion()) {
      return { scale: 1, lift: 0 };
    }
    const center = 10 + slotIndex * ITEM_SLOT_WIDTH + ITEM_SLOT_WIDTH / 2;
    const dist = Math.abs(px - center);
    if (dist >= MAX_MAGNIFY_DIST) return { scale: 1, lift: 0 };
    const ratio = Math.cos((dist / MAX_MAGNIFY_DIST) * (Math.PI / 2));
    return {
      scale: 1 + 0.26 * ratio,
      lift: -5.5 * ratio,
    };
  };

  const hasStart = () => Boolean(props.onStartPress);

  return (
    <GlassIsland
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={[
        {
          paddingLeft: 10,
          paddingRight: 10,
          gap: 2,
          overflow: "visible",
        },
        props.style,
      ]}
    >
      {hasStart() ? (
        <DockSlot
          label="Start Menu"
          testID="dock-start-btn"
          mag={computeMagnification(0)}
          active={props.startActive}
          onPress={() => props.onStartPress?.()}
        >
          <LucentIcon name="startGrid" size={19} color={p().primaryBright} />
        </DockSlot>
      ) : null}

      {props.apps.map((app, idx) => {
        const slotIndex = (hasStart() ? 1 : 0) + idx;
        return (
          <DockSlot
            label={app.name}
            testID={`dock-app-${app.id}`}
            mag={computeMagnification(slotIndex)}
            running={app.running}
            active={app.active}
            onPress={() => props.onAppPress?.(app)}
          >
            {isFluentAppIcon(app.icon) ? (
              <AppIcon app={app.icon} size={22} />
            ) : (
              <RenderIcon icon={app.icon} size={20} color={p().foreground} />
            )}
          </DockSlot>
        );
      })}
    </GlassIsland>
  );
}

interface DockSlotProps {
  label: string;
  testID?: string;
  mag: { scale: number; lift: number };
  running?: boolean;
  active?: boolean;
  onPress: () => void;
  children: JSX.Element;
}

function DockSlot(props: DockSlotProps): JSX.Element {
  const lucent = useLucent();
  const hopY = createAnimatedValue(0);
  const p = () => lucent.palette();

  const triggerLaunch = () => {
    if (!lucent.isReducedMotion()) {
      void hopY
        .spring(-8, { stiffness: 720, damping: 24, mass: 0.8 })
        .then(() => hopY.spring(0, { stiffness: 520, damping: 26, mass: 1 }));
    }
    props.onPress();
  };

  return (
    <BaseButton
      testID={props.testID}
      accessibilityLabel={props.label}
      hitSlop={platform.desktop ? undefined : 6}
      onPress={triggerLaunch}
      style={{
        position: "relative",
        width: ITEM_SLOT_WIDTH - 2,
        height: 36,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 10,
        backgroundColor: "transparent",
        scale: props.mag.scale,
        translate: [0, props.mag.lift],
        transitionProperty: "transform",
        transitionDuration: lucent.motion().durationFast,
        transitionTimingFunction: lucent.motion().springSnappyCss,
      }}
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
    >
      <View style={{ translate: [0, hopY] }}>{props.children}</View>
      {props.running || props.active ? (
        <View
          style={{
            position: "absolute",
            bottom: 1,
            width: props.active ? 10 : 4,
            height: 4,
            borderRadius: 99,
            backgroundColor: props.active ? p().primaryBright : p().mutedForeground,
          }}
        />
      ) : null}
    </BaseButton>
  );
}
