import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../components/Button";
import { Card, ErrorNote, Header, Loading, Screen, Tag, formatDate, messageOf } from "../components/ui";
import { useDeleteEntry, useEntry } from "../hooks/queries";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, type } from "../theme";

type Props = NativeStackScreenProps<RootParamList, "JournalEntry">;

export function JournalEntryScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { data, isLoading, error, refetch } = useEntry(id);
  const del = useDeleteEntry();
  const entry = data?.entry;

  function confirmDelete() {
    Alert.alert("Delete this entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => del.mutate(id, { onSuccess: () => navigation.goBack() }) },
    ]);
  }

  return (
    <Screen>
      <Header title={entry ? formatDate(entry.entry_date) : "Entry"} onBack={() => navigation.goBack()} />

      {isLoading ? (
        <Loading />
      ) : error || !entry ? (
        <ErrorNote message={messageOf(error)} onRetry={refetch} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          <View style={styles.tags}>
            <Tag label={entry.mood} />
            <Tag label={`Entry #${entry.entry_no}`} />
          </View>
          <Text style={styles.content}>{entry.content}</Text>

          {entry.activities.length > 0 ? (
            <>
              <Text style={styles.section}>Activities</Text>
              {entry.activities.map((a, i) => (
                <Card key={i}>
                  <View style={styles.row}>
                    <Text style={styles.name}>{typeof a.activity_id === "string" ? "Activity" : a.activity_id.name}</Text>
                    <Text style={styles.minutes}>{a.duration_minutes} min</Text>
                  </View>
                </Card>
              ))}
            </>
          ) : null}

          <View style={{ marginTop: 20 }}>
            <Button label="Delete entry" variant="ghost" onPress={confirmDelete} loading={del.isPending} />
          </View>
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: "row", gap: 6, marginBottom: 14 },
  content: { color: colors.text, fontFamily: fonts.body, fontSize: 15.5, lineHeight: 24 },
  section: { marginTop: 24, marginBottom: 10, color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 15 },
  minutes: { color: colors.cyan, fontFamily: fonts.bodyMedium, fontSize: type.body },
});
