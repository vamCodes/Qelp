import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MOOD_GROUPS, type Mood } from "../api/types";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Chip, Header, Screen, messageOf } from "../components/ui";
import { useActivities, useCreateEntry } from "../hooks/queries";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, radius, type } from "../theme";

type Props = NativeStackScreenProps<RootParamList, "JournalEditor">;

function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function JournalEditorScreen({ navigation }: Props) {
  const create = useCreateEntry();
  const activities = useActivities();

  const [date, setDate] = useState(today());
  const [mood, setMood] = useState<Mood>("okay");
  const [content, setContent] = useState("");
  // activity id -> minutes (as text, so the keyboard can edit it)
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const all = activities.data?.activities ?? [];

  function toggle(id: string) {
    setSelected((s) => {
      const next = { ...s };
      if (id in next) delete next[id];
      else next[id] = "30";
      return next;
    });
  }

  function submit() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError("Use the date format YYYY-MM-DD.");
    if (content.trim() === "") return setError("Write a few words about your day.");

    const logged: { activity_id: string; duration_minutes: number }[] = [];
    for (const [activity_id, minutes] of Object.entries(selected)) {
      const n = Number(minutes);
      if (!Number.isInteger(n) || n < 1 || n > 1440) return setError("Minutes must be a whole number from 1 to 1440.");
      logged.push({ activity_id, duration_minutes: n });
    }

    setError(null);
    create.mutate(
      { entry_date: date, mood, content: content.trim(), activities: logged },
      { onSuccess: () => navigation.goBack(), onError: (err) => setError(messageOf(err)) }
    );
  }

  return (
    <Screen>
      <Header title="New entry" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
          <Field label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" autoCapitalize="none" autoCorrect={false} />

          <Text style={styles.label}>How was it?</Text>
          <View style={styles.wrap}>
           {MOOD_GROUPS.map((g) => (
  <View key={g.title} style={{ marginBottom: 12 }}>
    <Text style={styles.groupTitle}>{g.title}</Text>
    <View style={styles.wrap}>
      {g.moods.map((m) => (
        <Chip key={m} label={m} on={m === mood} onPress={() => setMood(m)} />
      ))}
    </View>
  </View>
))}
          </View>

          <Text style={styles.label}>Your notes</Text>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="What happened today?"
            placeholderTextColor={colors.textDim}
            selectionColor={colors.cyan}
            multiline
            textAlignVertical="top"
            style={styles.notes}
          />

          <Text style={styles.label}>Activities you did (optional)</Text>
          <View style={styles.wrap}>
            {all.map((a) => (
              <Chip key={a._id} label={a.name} on={a._id in selected} onPress={() => toggle(a._id)} />
            ))}
          </View>

          {all
            .filter((a) => a._id in selected)
            .map((a) => (
              <View key={a._id} style={styles.minutesRow}>
                <Text style={styles.minutesName}>{a.name}</Text>
                <TextInput
                  value={selected[a._id] ?? ""}
                  onChangeText={(v) => setSelected((s) => ({ ...s, [a._id]: v.replace(/[^0-9]/g, "") }))}
                  keyboardType="number-pad"
                  style={styles.minutesInput}
                  selectionColor={colors.cyan}
                />
                <Text style={styles.minutesUnit}>min</Text>
              </View>
            ))}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={{ height: 8 }} />
          <Button label="Save entry" onPress={submit} loading={create.isPending} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label, marginBottom: 8, marginTop: 4 },
    groupTitle: { color: colors.lilac, fontFamily: fonts.bodyMedium, fontSize: type.tiny, marginBottom: 6, opacity: 0.8 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  notes: {
    minHeight: 130,
    padding: 14,
    marginBottom: 16,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: type.input,
  },
  minutesRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  minutesName: { flex: 1, color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 14.5 },
  minutesInput: {
    width: 64,
    height: 40,
    textAlign: "center",
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
  },
  minutesUnit: { marginLeft: 8, color: colors.textDim, fontFamily: fonts.body, fontSize: type.body },
  error: { marginTop: 4, color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small },
});
