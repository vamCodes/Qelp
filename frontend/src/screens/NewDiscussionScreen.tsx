import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Chip, Header, Screen, messageOf } from "../components/ui";
import { useCreateDiscussion, useTopics } from "../hooks/queries";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, radius, type } from "../theme";

type Props = NativeStackScreenProps<RootParamList, "NewDiscussion">;

export function NewDiscussionScreen({ route, navigation }: Props) {
  const topics = useTopics();
  const create = useCreateDiscussion();
  const [topicId, setTopicId] = useState<string | undefined>(route.params?.topicId);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit() {
    if (!topicId) return setError("Pick a topic first.");
    if (title.trim() === "") return setError("Add a title.");
    if (body.trim() === "") return setError("Write a few words.");
    setError(null);
    create.mutate(
      { topic_id: topicId, title: title.trim(), body: body.trim() },
      {
        onSuccess: (res) => navigation.replace("Discussion", { id: res.discussion._id }),
        onError: (e) => setError(messageOf(e)),
      }
    );
  }

  return (
    <Screen>
      <Header title="New discussion" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
          <Text style={styles.label}>Topic</Text>
          <View style={styles.wrap}>
            {(topics.data?.topics ?? []).map((t) => (
              <Chip key={t._id} label={t.name} on={t._id === topicId} onPress={() => setTopicId(t._id)} />
            ))}
          </View>

          <Field label="Title" value={title} onChangeText={setTitle} maxLength={200} placeholder="What's on your mind?" />

          <Text style={styles.label}>Details</Text>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Share as much or as little as you like."
            placeholderTextColor={colors.textDim}
            selectionColor={colors.cyan}
            multiline
            textAlignVertical="top"
            style={styles.body}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={{ height: 8 }} />
          <Button label="Post" onPress={submit} loading={create.isPending} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label, marginBottom: 8, marginTop: 4 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  body: {
    minHeight: 140,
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
  error: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small },
});
