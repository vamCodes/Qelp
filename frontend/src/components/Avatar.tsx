import { useEffect, useRef } from "react";
import { Animated } from "react-native";
import { SvgXml } from "react-native-svg";
import { avatarXml, type AvatarKey, type RingKey } from "./avatars";

type Props = { name?: string | null; ring?: string | null; size?: number };

// <Avatar name="bloom" ring="trans" size={64} />. Unknown or missing values fall back safely.
export function Avatar({ name, ring, size = 48 }: Props) {
  return <SvgXml xml={avatarXml((name || "orb") as AvatarKey, (ring || "none") as RingKey)} width={size} height={size} />;
}

// Same avatar, but it does a small springy pop whenever the character or ring changes.
export function PopAvatar({ name, ring, size = 96 }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    scale.setValue(0.8);
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 150, useNativeDriver: true }).start();
  }, [name, ring, scale]);
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Avatar name={name} ring={ring} size={size} />
    </Animated.View>
  );
}
