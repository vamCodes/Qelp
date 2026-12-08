import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme";

// A thin rainbow line. `animate` makes it draw itself from left to right once.
export function PrideLine({ width = 56, height = 3, animate = false }: { width?: number; height?: number; animate?: boolean }) {
  const t = useRef(new Animated.Value(animate ? 0 : 1)).current;
  useEffect(() => {
    if (animate) Animated.timing(t, { toValue: 1, duration: 900, useNativeDriver: false }).start();
  }, [animate, t]);
  return (
    <View style={{ width, height, borderRadius: height, overflow: "hidden", backgroundColor: "transparent" }}>
      <Animated.View style={{ width: t.interpolate({ inputRange: [0, 1], outputRange: [0, width] }), height }}>
        <LinearGradient
          colors={colors.pride}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFill, { width }]}
        />
      </Animated.View>
    </View>
  );
}
