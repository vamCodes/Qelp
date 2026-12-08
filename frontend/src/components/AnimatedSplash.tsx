import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet } from "react-native";
import { colors } from "../theme";
import { Logo } from "./Logo";

// The opening animation: the logo eases in, holds for a moment, then the whole screen fades away.
// onShown: called once this overlay is on screen (hide the native splash then).
// onDone: called when the fade-out finishes (remove this component then).
export function AnimatedSplash({ onShown, onDone }: { onShown: () => void; onDone: () => void }) {
  const appear = useRef(new Animated.Value(0)).current;
  const leave = useRef(new Animated.Value(1)).current;
  // Keep the latest callback in a ref so a re-render of the parent never restarts the animation.
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(appear, { toValue: 1, duration: 750, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(650),
      Animated.timing(leave, { toValue: 0, duration: 450, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) doneRef.current();
    });
  }, [appear, leave]);

  const scale = appear.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });

  return (
    <Animated.View style={[styles.root, { opacity: leave }]} onLayout={onShown}>
      <Animated.View style={{ opacity: appear, transform: [{ scale }] }}>
        <Logo width={120} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
});
