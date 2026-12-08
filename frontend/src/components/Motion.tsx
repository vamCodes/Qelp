import { useEffect, useRef, type ReactNode } from "react";
import { Animated, type StyleProp, type ViewStyle } from "react-native";

// Fades and slides its children up a few pixels when they first appear.
// Use delay to stagger several of them. Give it a new `key` to replay the animation.
export function Reveal({
  children,
  delay = 0,
  distance = 14,
  style,
}: {
  children: ReactNode;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 380, delay, useNativeDriver: true }).start();
  }, [t, delay]);
  return (
    <Animated.View
      style={[
        style,
        { opacity: t, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// Springs from small to full size. Used for the big "Hey, name" greeting.
export function Pop({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const s = useRef(new Animated.Value(0.6)).current;
  const o = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(s, { toValue: 1, friction: 5, tension: 90, delay, useNativeDriver: true }),
      Animated.timing(o, { toValue: 1, duration: 300, delay, useNativeDriver: true }),
    ]).start();
  }, [s, o, delay]);
  return <Animated.View style={{ opacity: o, transform: [{ scale: s }] }}>{children}</Animated.View>;
}
