import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { Visibility } from "../api/types";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import {
  ActionPill,
  Card,
  Chip,
  Empty,
  ErrorNote,
  Header,
  Loading,
  Screen,
  Tag,
  messageOf,
} from "../components/ui";
import { useCreateList, useLists } from "../hooks/queries";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, type } from "../theme";

export function ListsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootParamList>>();
  const { data, isLoading, error, refetch, isRefetching } = useLists();
  const [creating, setCreating] = useState(false);

  return (
    <Screen>
      <Header title="My lists" subtitle="Your own collections of activities." right={<ActionPill label="+ New" onPress={() => setCreating(true)} />} />

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={messageOf(error)} onRetry={refetch} />
      ) : (
        <FlatList
          data={data?.lists ?? []}
          keyExtractor={(l) => l._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 }}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={<Empty title="No lists yet" hint="Tap New to make your first one, like Morning routine." />}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate("ListDetail", { id: item._id, name: item.list_name })}>
              <View style={styles.row}>
                <Text style={styles.name}>{item.list_name}</Text>
                <Tag label={item.visibility} />
              </View>
              <Text style={styles.meta}>
                {item.items.length} {item.items.length === 1 ? "activity" : "activities"}
              </Text>
            </Card>
          )}
        />
      )}

      <NewListModal visible={creating} onClose={() => setCreating(false)} />
    </Screen>
  );
}

function NewListModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const create = useCreateList();
  const [name, setName] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [error, setError] = useState<string | null>(null);

  function close() {
    setName("");
    setVisibility("private");
    setError(null);
    onClose();
  }

  function submit() {
    if (name.trim() === "") {
      setError("Give your list a name.");
      return;
    }
    setError(null);
    create.mutate(
      { list_name: name.trim(), visibility },
      {
        onSuccess: close,
        onError: (err) => setError(messageOf(err)),
      }
    );
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView style={styles.wrap} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>New list</Text>
          <Field label="Name" value={name} onChangeText={setName} placeholder="Morning routine" returnKeyType="done" onSubmitEditing={submit} />
          <Text style={styles.label}>Who can see it?</Text>
          <View style={styles.chips}>
            <Chip label="private" on={visibility === "private"} onPress={() => setVisibility("private")} />
            <Chip label="public" on={visibility === "public"} onPress={() => setVisibility("public")} />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button label="Create list" onPress={submit} loading={create.isPending} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { flex: 1, color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 16 },
  meta: { marginTop: 6, color: colors.textDim, fontFamily: fonts.body, fontSize: type.body },
  wrap: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(8,1,33,0.7)" },
  sheet: {
    padding: 20,
    paddingBottom: 34,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: "#12073A",
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  sheetTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 20, marginBottom: 14 },
  label: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label, marginBottom: 8 },
  chips: { flexDirection: "row", gap: 8, marginBottom: 16 },
  error: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small, marginBottom: 10 },
});
