import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { PRONOUNS, SEXUALITIES } from "../api/types";
import { colors, fonts, radius, type } from "../theme";
import { Chip } from "./ui";

// Shared by onboarding and the profile editor.

export function PronounPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const known = (PRONOUNS as readonly string[]).includes(value);
  const [custom, setCustom] = useState(value !== "" && !known);
  return (
    <View>
      <View style={styles.wrap}>
        {PRONOUNS.map((p) => (
          <Chip
            key={p}
            label={p}
            on={!custom && value === p}
            onPress={() => {
              setCustom(false);
              onChange(value === p ? "" : p);
            }}
          />
        ))}
        <Chip label="other" on={custom} onPress={() => { setCustom(true); onChange(known ? "" : value); }} />
      </View>
      {custom ? (
        <TextInput
          value={value}
          onChangeText={(t) => onChange(t.slice(0, 40))}
          placeholder="Type your pronouns"
          placeholderTextColor={colors.textDim}
          selectionColor={colors.cyan}
          autoCapitalize="none"
          style={styles.input}
        />
      ) : null}
    </View>
  );
}

// Optional. Tapping the chosen one again clears it.
export function SexualityPicker({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  return (
    <View style={styles.wrap}>
      {SEXUALITIES.map((s) => (
        <Chip key={s} label={s} on={value === s} onPress={() => onChange(value === s ? null : s)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  input: {
    marginTop: 12,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: type.input,
  },
});
