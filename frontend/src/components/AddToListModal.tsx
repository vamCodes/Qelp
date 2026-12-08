import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Activity } from "../api/types";
import { useAddItem, useLists } from "../hooks/queries";
import { colors, fonts, type } from "../theme";
import { Button } from "./Button";
import { Card, Loading, messageOf } from "./ui";

// A bottom sheet: pick one of your lists to add this activity to.
export function AddToListModal({ activity, onClose }: { activity: Activity | null; onClose: () => void }) {
  const lists = useLists();
  const add = useAddItem();
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  function close() {
    setMessage(null);
    onClose();
  }

  function pick(listId: string) {
    if (!activity) return;
    setMessage(null);
    add.mutate(
      { listId, activityId: activity._id },
      {
        onSuccess: () => setMessage({ text: "Added to your list.", ok: true }),
        onError: (err) => setMessage({ text: messageOf(err), ok: false }),
      }
    );
  }

  const items = lists.data?.lists ?? [];

  return (
    <Modal visible={activity !== null} transparent animationType="slide" onRequestClose={close}>
      <View style={styles.wrap}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <View style={styles.sheet}>
          <Text style={styles.title}>Add to a list</Text>
          <Text style={styles.sub}>{activity?.name}</Text>

          {lists.isLoading ? (
            <View style={{ height: 80 }}>
              <Loading />
            </View>
          ) : items.length === 0 ? (
            <Text style={styles.hint}>You have no lists yet. Create one in the Lists tab first.</Text>
          ) : (
            <ScrollView style={{ maxHeight: 260 }}>
              {items.map((l) => (
                <Card key={l._id} onPress={() => pick(l._id)}>
                  <Text style={styles.listName}>{l.list_name}</Text>
                  <Text style={styles.hint}>{l.items.length} activities</Text>
                </Card>
              ))}
            </ScrollView>
          )}

          {message ? (
            <Text style={[styles.message, { color: message.ok ? colors.cyan : colors.danger }]}>{message.text}</Text>
          ) : null}
          <View style={{ height: 10 }} />
          <Button label="Done" variant="ghost" onPress={close} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 20 },
  sub: { marginTop: 2, marginBottom: 14, color: colors.textDim, fontFamily: fonts.body, fontSize: type.subtitle },
  listName: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 15 },
  hint: { color: colors.textDim, fontFamily: fonts.body, fontSize: type.small, marginTop: 2 },
  message: { marginTop: 8, fontFamily: fonts.bodyMedium, fontSize: type.body },
});
