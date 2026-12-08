import { Image, type StyleProp, type ImageStyle } from "react-native";

// The Qelp mark (assets/logo.png, transparent background).
// Use it ONLY on the splash and the Welcome screen. Not on every screen.
const ASPECT = 744 / 720; // width / height of the image

export function Logo({ width = 96, style }: { width?: number; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={require("../../assets/logo.png")}
      style={[{ width, height: width / ASPECT }, style]}
      resizeMode="contain"
      accessibilityLabel="Qelp logo"
    />
  );
}
