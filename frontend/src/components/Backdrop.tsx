import type { ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { colors } from "../theme";

// A calm dark field with two soft glows (violet top-left, cyan bottom-right).
// intensity 1 = Welcome screen, lower = quieter behind forms.
export function Backdrop({ children, intensity = 1 }: { children: ReactNode; intensity?: number }) {
  const { width, height } = useWindowDimensions();

  return (
    <View style={styles.root}>
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <RadialGradient id="violetGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.violet} stopOpacity={0.55 * intensity} />
            <Stop offset="0.6" stopColor={colors.plum} stopOpacity={0.25 * intensity} />
            <Stop offset="1" stopColor={colors.ink} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="cyanGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.cyan} stopOpacity={0.22 * intensity} />
            <Stop offset="1" stopColor={colors.cyan} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={width * 0.1} cy={height * 0.05} r={width * 1.0} fill="url(#violetGlow)" />
        <Circle cx={width * 1.0} cy={height * 0.95} r={width * 0.75} fill="url(#cyanGlow)" />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
});
