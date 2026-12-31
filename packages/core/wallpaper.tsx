import type { JSX, StyleProp, ViewStyle } from "nsh";
import { View } from "nsh";
import { useLucent } from "./provider.tsx";

export interface BackdropWallpaperProps {
  /** Override theme mode for wallpaper preview. */
  mode?: "dark" | "light";
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

const DARK_MESH = [
  "radial-gradient(54% 58% at 14% 22%, #3737c6 0%, rgba(55, 55, 198, 0) 68%)",
  "radial-gradient(48% 58% at 54% 88%, #1e4ed8 0%, rgba(30, 78, 216, 0) 70%)",
  "radial-gradient(52% 54% at 88% 24%, #cb4a7e 0%, rgba(203, 74, 126, 0) 68%)",
  "radial-gradient(44% 52% at 96% 62%, #eb8a52 0%, rgba(235, 138, 82, 0) 66%)",
  "radial-gradient(60% 56% at 56% 30%, #6531a8 0%, rgba(101, 49, 168, 0) 72%)",
  "linear-gradient(135deg, #161b52 0%, #2a1d5e 48%, #191522 100%)",
].join(", ");

const LIGHT_MESH = [
  "radial-gradient(55% 60% at 14% 18%, #f8cbb4 0%, rgba(248, 203, 180, 0) 70%)",
  "radial-gradient(52% 58% at 86% 18%, #c9d5fb 0%, rgba(201, 213, 251, 0) 70%)",
  "radial-gradient(56% 58% at 54% 88%, #cbe3f8 0%, rgba(203, 227, 248, 0) 72%)",
  "radial-gradient(48% 52% at 92% 76%, #f8bed0 0%, rgba(248, 190, 208, 0) 68%)",
  "linear-gradient(135deg, #f3d5d4 0%, #dfdcf7 50%, #f5d3e3 100%)",
].join(", ");

/**
 * Diffuse multi-orb gradient wallpaper surface matching Smooth's signature dark & light backdrops.
 */
export function BackdropWallpaper(props: BackdropWallpaperProps): JSX.Element {
  const lucent = useLucent();
  const mode = () => props.mode ?? lucent.mode();

  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: mode() === "dark" ? "#161b52" : "#ebe6f6",
          backgroundImage: mode() === "dark" ? DARK_MESH : LIGHT_MESH,
        },
        props.style,
      ]}
    >
      {props.children}
    </View>
  );
}
