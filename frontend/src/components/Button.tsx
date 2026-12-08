import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";
import { colors, fonts, radius, type } from "../theme";

type Props = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "ghost";
};

// Flat and quiet, no glow. Primary = solid violet, ghost = hairline outline.
export function Button({ label, onPress, loading = false, disabled = false, variant = "primary" }: Props) {
  const inactive = disabled || loading;
  const primary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.ghost,
        inactive && { opacity: 0.6 },
        pressed && { opacity: 0.85 },
      ]}
    >
      {primary ? (
        <LinearGradient
          colors={[colors.violetBright, colors.violet]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fill}
        />
      ) : null}
      <View>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={[styles.text, { color: primary ? "#fff" : colors.lilac }]}>{label}</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { height: 48, borderRadius: radius.button, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  fill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  primary: { backgroundColor: colors.violet },
  ghost: { borderWidth: 1, borderColor: colors.line },
  text: { fontFamily: fonts.bodyMedium, fontSize: type.button },
});
