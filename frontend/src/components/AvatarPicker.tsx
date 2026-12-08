import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Avatar, PopAvatar } from "./Avatar";
import { AVATAR_KEYS, RING_KEYS, type AvatarKey, type RingKey } from "./avatars";
import { colors, fonts, type } from "../theme";

type Props = {
  avatar: AvatarKey;
  ring: RingKey;
  onChange: (next: { avatar: AvatarKey; ring: RingKey }) => void;
  showPreview?: boolean; // the big preview on top (turn off if the screen already shows one)
};

export function AvatarPicker({ avatar, ring, onChange, showPreview = true }: Props) {
  return (
    <View>
      {showPreview ? (
        <View style={styles.preview}>
          <PopAvatar name={avatar} ring={ring} size={96} />
        </View>
      ) : null}

      <Text style={styles.label}>Character</Text>
      <View style={styles.grid}>
        {AVATAR_KEYS.map((k) => (
          <Pressable key={k} onPress={() => onChange({ avatar: k, ring })} style={[styles.cell, k === avatar && styles.on]}>
            <Avatar name={k} ring={ring} size={56} />
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Pride ring</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {RING_KEYS.map((r) => (
          <Pressable key={r} onPress={() => onChange({ avatar, ring: r })} style={[styles.ringCell, r === ring && styles.on]}>
            <Avatar name={avatar} ring={r} size={44} />
            <Text style={styles.ringName}>{r}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { alignItems: "center", marginVertical: 12 },
  label: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label, marginTop: 8, marginBottom: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  cell: { padding: 4, borderRadius: 999, borderWidth: 2, borderColor: "transparent" },
  on: { borderColor: colors.cyan },
  ringCell: { alignItems: "center", padding: 6, borderRadius: 14, borderWidth: 2, borderColor: "transparent" },
  ringName: { marginTop: 4, color: colors.textDim, fontFamily: fonts.body, fontSize: type.tiny },
});
