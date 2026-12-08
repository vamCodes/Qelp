import { useState } from "react";
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Avatar } from "../components/Avatar";
import { ErrorNote, Header, Loading, Screen, Tag, messageOf, timeAgo } from "../components/ui";
import { useCreateReply, useDeleteDiscussion, useDiscussion } from "../hooks/queries";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, radius, type } from "../theme";

type Props = NativeStackScreenProps<RootParamList, "Discussion">;

export function DiscussionScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { data, isLoading, error, refetch } = useDiscussion(id);
  const reply = useCreateReply(id);
  const del = useDeleteDiscussion();
  const [text, setText] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);

  const d = data?.discussion;
  const closed = d?.status === "closed";

  function send() {
    if (text.trim() === "") return;
    setSendError(null);
    reply.mutate(text.trim(), { onSuccess: () => setText(""), onError: (e) => setSendError(messageOf(e)) });
  }

  function confirmDelete() {
    Alert.alert("Delete this discussion?", "Its replies will be deleted too.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => del.mutate(id, { onSuccess: () => navigation.goBack() }) },
    ]);
  }

  return (
    <Screen>
      <Header
        title="Discussion"
        onBack={() => navigation.goBack()}
        right={
          d?.mine ? (
            <Pressable onPress={confirmDelete} hitSlop={10}>
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
            </Pressable>
          ) : undefined
        }
      />

      {isLoading ? (
        <Loading />
      ) : error || !d ? (
        <ErrorNote message={messageOf(error)} onRetry={refetch} />
      ) : (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <FlatList
            data={data?.replies ?? []}
            keyExtractor={(r) => r._id}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
            ListHeaderComponent={
              <View style={styles.post}>
                <View style={styles.who}>
                  <Avatar name={d.author.avatar} ring={d.author.ring} size={40} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{d.author.name}</Text>
                    <Text style={styles.meta}>
                      {d.author.pronouns ? `${d.author.pronouns}  ·  ` : ""}
                      {timeAgo(d.created_at)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.title}>{d.title}</Text>
                <Text style={styles.body}>{d.body}</Text>
                <View style={{ flexDirection: "row", gap: 6, marginTop: 12 }}>
                  {d.topic ? <Tag label={d.topic.name} /> : null}
                  {closed ? <Tag label="closed" /> : null}
                </View>
                <Text style={styles.section}>
                  {(data?.replies.length ?? 0) === 0 ? "No replies yet" : `${data?.replies.length} replies`}
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.reply}>
                <Avatar name={item.author.avatar} ring={item.author.ring} size={30} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.replyName}>
                    {item.author.name}
                    <Text style={styles.meta}>
                      {item.author.pronouns ? `  ${item.author.pronouns}` : ""}  ·  {timeAgo(item.created_at)}
                    </Text>
                  </Text>
                  <Text style={styles.replyBody}>{item.body}</Text>
                </View>
              </View>
            )}
          />

          {closed ? (
            <Text style={styles.closed}>This discussion is closed.</Text>
          ) : (
            <View style={styles.composer}>
              {sendError ? <Text style={styles.error}>{sendError}</Text> : null}
              <View style={styles.inputRow}>
                <TextInput
                  value={text}
                  onChangeText={setText}
                  placeholder="Write a reply"
                  placeholderTextColor={colors.textDim}
                  selectionColor={colors.cyan}
                  multiline
                  maxLength={5000}
                  style={styles.input}
                />
                <Pressable
                  onPress={send}
                  disabled={reply.isPending || text.trim() === ""}
                  style={[styles.send, (reply.isPending || text.trim() === "") && { opacity: 0.4 }]}
                >
                  <Ionicons name="arrow-up" size={20} color="#fff" />
                </Pressable>
              </View>
            </View>
          )}
        </KeyboardAvoidingView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  post: { paddingBottom: 6 },
  who: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  name: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 15 },
  meta: { color: colors.textDim, fontFamily: fonts.body, fontSize: type.small },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 22, lineHeight: 28 },
  body: { marginTop: 10, color: colors.text, fontFamily: fonts.body, fontSize: 15.5, lineHeight: 24 },
  section: { marginTop: 22, marginBottom: 6, color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label },
  reply: {
    flexDirection: "row",
    gap: 10,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  replyName: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: type.body },
  replyBody: { marginTop: 3, color: colors.text, fontFamily: fonts.body, fontSize: type.body, lineHeight: 21 },
  composer: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14, borderTopWidth: 1, borderTopColor: colors.line },
  inputRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  input: {
    flex: 1,
    maxHeight: 110,
    minHeight: 42,
    paddingHorizontal: 14,
    paddingTop: 11,
    paddingBottom: 11,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: type.input,
  },
  send: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.violet, alignItems: "center", justifyContent: "center" },
  error: { marginBottom: 6, color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small },
  closed: { textAlign: "center", padding: 18, color: colors.textDim, fontFamily: fonts.body, fontSize: type.body },
});
