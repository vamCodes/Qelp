import { FlatList, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ActionPill, Card, Empty, ErrorNote, Header, Loading, Screen, Tag, formatDate, messageOf } from "../components/ui";
import { useEntries } from "../hooks/queries";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, type } from "../theme";

export function JournalScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootParamList>>();
  const { data, isLoading, error, refetch, isRefetching } = useEntries();

  return (
    <Screen>
      <Header
        title="Journal"
        subtitle="Private to you."
        right={<ActionPill label="+ New" onPress={() => navigation.navigate("JournalEditor")} />}
      />

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={messageOf(error)} onRetry={refetch} />
      ) : (
        <FlatList
          data={data?.entries ?? []}
          keyExtractor={(e) => e._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 }}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={<Empty title="Nothing written yet" hint="Tap New to log how today went." />}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate("JournalEntry", { id: item._id })}>
              <View style={styles.row}>
                <Text style={styles.date}>{formatDate(item.entry_date)}</Text>
                <Tag label={item.mood} />
              </View>
              <Text style={styles.preview} numberOfLines={2}>
                {item.content}
              </Text>
              {item.activities.length > 0 ? (
                <Text style={styles.meta}>
                  {item.activities.length} {item.activities.length === 1 ? "activity" : "activities"} logged
                </Text>
              ) : null}
            </Card>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  date: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 15 },
  preview: { marginTop: 8, color: colors.textDim, fontFamily: fonts.body, fontSize: type.body, lineHeight: 20 },
  meta: { marginTop: 8, color: colors.lilac, fontFamily: fonts.body, fontSize: type.small },
});
