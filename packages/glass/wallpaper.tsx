import type { JSX, StyleProp, ViewProps, ViewStyle } from "nsh";
import { computed, split, View } from "nsh";
import { deriveBackdropMesh, type LucentBackdropIntensity } from "../theme/derive.ts";
import { useLucent } from "./provider.tsx";

export interface BackdropWallpaperProps extends Omit<ViewProps, "style"> {
  /** Override color mode for wallpaper preview. Defaults to active `LucentProvider` mode. */
  mode?: "dark" | "light";
  /** Override hue (0..360°) for wallpaper orbs. Defaults to active `LucentProvider` `seedHue()`. */
  seedHue?: number;
  /** Ambient orb vibrancy. Default: `"balanced"`. */
  intensity?: LucentBackdropIntensity;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

/**
 * Diffuse multi-orb gradient wallpaper surface that dynamically tracks `seedHue` and `mode`
 * from `LucentProvider` / `LucentThemeScope`.
 */
export function BackdropWallpaper(props: BackdropWallpaperProps): JSX.Element {
  const lucent = useLucent();
  const [local, rest] = split(props, ["mode", "seedHue", "intensity", "style", "children"]);

  const mesh = computed(() =>
    deriveBackdropMesh(
      local.seedHue ?? lucent.seedHue(),
      local.mode ?? lucent.mode(),
      local.intensity ?? "balanced",
    ),
  );

  return (
    <View
      {...rest}
      style={[
        {
          flex: 1,
          backgroundColor: mesh().backgroundColor,
          backgroundImage: mesh().backgroundImage,
        },
        local.style,
      ]}
    >
      {local.children}
    </View>
  );
}
