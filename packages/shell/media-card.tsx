import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, Text, View } from "nsh";
import { Button as BaseButton, Slider } from "nsh/base";
import { ContextTintCard } from "../glass/glass-surface.tsx";
import { LucentIcon, type LucentIconName } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";
import { deriveHueAccent } from "../theme/derive.ts";

export interface MediaTrack {
  title: string;
  artist: string;
  durationSec: number;
  /** Dominant hue of the album artwork used to tint the card & scrub track. */
  artworkHue: number;
  artworkGradient: string;
}

export interface MediaCardProps {
  track: MediaTrack;
  elapsedSec: number;
  playing: boolean;
  onTogglePlay: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeek?: (seconds: number) => void;
  onOutputPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

function fmtSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function MediaIconAction(props: {
  icon: LucentIconName;
  size: number;
  iconSize: number;
  accessibilityLabel: string;
  onPress: () => void;
}): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  return (
    <BaseButton
      accessibilityLabel={props.accessibilityLabel}
      hitSlop={platform.desktop ? 2 : 10}
      onPress={props.onPress}
      style={{
        width: props.size,
        height: props.size,
        borderRadius: lucent.radii().badge,
        borderCurve: "continuous",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
        transitionProperty: "transform, background-color, opacity",
        transitionDuration: lucent.motion().durationFast,
        transitionTimingFunction: lucent.motion().springSnappyCss,
      }}
      hoverStyle={platform.desktop ? { backgroundColor: p().cardHover } : undefined}
      activeStyle={lucent.isReducedMotion() ? { opacity: 0.78 } : { scale: lucent.motion().pressScale }}
      focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring, outlineOffset: 1 }}
    >
      <LucentIcon name={props.icon} size={props.iconSize} color={p().mutedForeground} />
    </BaseButton>
  );
}

/**
 * Lucent album-tinted music player card with interactive artwork-hue seek scrubber,
 * solid inverted play/pause orb, and tabular timestamps.
 */
export function MediaCard(props: MediaCardProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  const artworkAccent = () => deriveHueAccent(props.track.artworkHue, lucent.mode());

  return (
    <ContextTintCard
      hue={props.track.artworkHue}
      padding={12}
      style={[{ flexDirection: "row", alignItems: "center", gap: 13 }, props.style]}
    >
      <View
        style={{
          width: 68,
          height: 68,
          borderRadius: 10,
          borderCurve: "continuous",
          backgroundImage: props.track.artworkGradient,
          boxShadow: "0 6px 18px rgba(0, 0, 0, 0.25)",
        }}
      />

      <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: p().foreground,
                numberOfLines: 1,
                textOverflow: "ellipsis",
              }}
            >
              {props.track.title}
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: p().mutedForeground,
                marginTop: 1,
                numberOfLines: 1,
                textOverflow: "ellipsis",
              }}
            >
              {props.track.artist}
            </Text>
          </View>
          {props.onOutputPress ? (
            <MediaIconAction
              icon="cast"
              size={26}
              iconSize={14}
              accessibilityLabel="Audio output"
              onPress={props.onOutputPress}
            />
          ) : null}
        </View>

        <Slider
          value={props.elapsedSec}
          min={0}
          max={Math.max(1, props.track.durationSec)}
          accessibilityLabel="Playback position"
          onChange={(e) => {
            const v = Array.isArray(e.value) ? e.value[0] : e.value;
            props.onSeek?.(Math.round(v));
          }}
          style={{ height: 14, justifyContent: "center" }}
          trackStyle={{ height: 3.5, borderRadius: 99, backgroundColor: p().track }}
          rangeStyle={{ height: 3.5, borderRadius: 99, backgroundColor: artworkAccent().primary }}
          thumbStyle={{
            width: 10,
            height: 10,
            borderRadius: 99,
            backgroundColor: artworkAccent().bright,
          }}
        />

        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 11, color: p().faintForeground, fontVariant: ["tabular-nums"] }}>
            {fmtSec(props.elapsedSec)}
          </Text>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <MediaIconAction
              icon="prev"
              size={28}
              iconSize={14}
              accessibilityLabel="Previous track"
              onPress={() => props.onPrev?.()}
            />
            <BaseButton
              testID="media-play-btn"
              accessibilityLabel={props.playing ? "Pause" : "Play"}
              onPress={props.onTogglePlay}
              style={{
                width: 34,
                height: 34,
                borderRadius: 9999,
                backgroundColor: p().playBg,
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.22)",
              }}
              activeStyle={lucent.isReducedMotion() ? { opacity: 0.85 } : { scale: 0.92 }}
              focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring, outlineOffset: 2 }}
            >
              <LucentIcon name={props.playing ? "pause" : "play"} size={14} color={p().playFg} />
            </BaseButton>
            <MediaIconAction
              icon="next"
              size={28}
              iconSize={14}
              accessibilityLabel="Next track"
              onPress={() => props.onNext?.()}
            />
          </View>

          <Text style={{ fontSize: 11, color: p().faintForeground, fontVariant: ["tabular-nums"] }}>
            {fmtSec(props.track.durationSec)}
          </Text>
        </View>
      </View>
    </ContextTintCard>
  );
}
