import { forwardRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { colors, fonts, radius, type } from "../theme";

type Props = Omit<TextInputProps, "style"> & {
  label: string;
  error?: string | undefined;
  hint?: string;
  secure?: boolean; // password field with a Show/Hide toggle
};

export const Field = forwardRef<TextInput, Props>(function Field({ label, error, hint, secure, ...input }, ref) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && styles.boxFocused, !!error && styles.boxError]}>
        <TextInput
          ref={ref}
          {...input}
          secureTextEntry={secure ? hidden : false}
          placeholderTextColor={colors.textDim}
          selectionColor={colors.cyan}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={styles.input}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Text style={styles.toggle}>{hidden ? "Show" : "Hide"}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label, marginBottom: 6 },
  box: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    paddingHorizontal: 14,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  boxFocused: { borderColor: colors.cyan },
  boxError: { borderColor: colors.danger },
  input: { flex: 1, color: colors.text, fontFamily: fonts.body, fontSize: type.input },
  toggle: { color: colors.cyan, fontFamily: fonts.bodyMedium, fontSize: type.small },
  error: { color: colors.danger, fontFamily: fonts.body, fontSize: type.small, marginTop: 5 },
  hint: { color: colors.textDim, fontFamily: fonts.body, fontSize: type.small, marginTop: 5 },
});
