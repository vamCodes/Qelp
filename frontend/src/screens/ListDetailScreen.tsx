import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../components/Button";
import { Card, Chip, Empty, ErrorNote, Header, Loading, Screen, Tag, messageOf } from "../components/ui";
import { useDeleteList, useList, useRemoveItem, useUpdateList } from "../hooks/queries";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, type } from "../theme";

type Props = NativeStackScreenProps<RootParamList, "ListDetail">;

export function ListDetailScreen({ route, navigation }: Props) {
  const { id, name } = route.params;
  const { data, isLoading, error, refetch } = useList(id);
  const remove = useRemoveItem();
  const update = useUpdateList(id);
  const del = useDeleteList();

  const list = data?.list;

  function confirmDelete() {
    Alert.alert("Delete this list?", "The activities themselves are not deleted.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => del.mutate(id, { onSuccess: () => navigation.goBack() }) },
    ]);
  }

  return (
    <Screen>
      <Header title={list?.list_name ?? name} subtitle={list?.description} onBack={() => navigation.goBack()} />

      {isLoading ? (
        <Loading />
      ) : error || !list ? (
        <ErrorNote message={messageOf(error)} onRetry={refetch} />
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={(i) => i.activity_id._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 }}
          ListHeaderComponent={
            <View style={styles.visibility}>
              <Text style={styles.label}>Visible to</Text>
              <Chip label="private" on={list.visibility === "private"} onPress={() => update.mutate({ visibility: "private" })} />
              <Chip label="public" on={list.visibility === "public"} onPress={() => update.mutate({ visibility: "public" })} />
            </View>
          }
          ListEmptyComponent={<Empty title="This list is empty" hint="Add activities from the Discover tab." />}
          ListFooterComponent={
            <View style={{ marginTop: 16 }}>
              <Button label="Delete list" variant="ghost" onPress={confirmDelete} loading={del.isPending} />
              {remove.error ? <Text style={styles.error}>{messageOf(remove.error)}</Text> : null}
            </View>
          }
          renderItem={({ item }) => (
            <Card>
              <View style={styles.row}>
                <Text style={styles.name}>{item.activity_id.name}</Text>
                <Pressable onPress={() => remove.mutate({ listId: id, activityId: item.activity_id._id })} hitSlop={8}>
                  <Text style={styles.remove}>Remove</Text>
                </Pressable>
              </View>
              <View style={styles.tags}>
                <Tag label={item.activity_id.category} />
                <Tag label={item.activity_id.difficulty_level} />
              </View>
            </Card>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  visibility: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  label: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label, marginRight: 2 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { flex: 1, color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 16 },
  remove: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small },
  tags: { flexDirection: "row", gap: 6, marginTop: 8 },
  error: { marginTop: 10, textAlign: "center", color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small },
});
