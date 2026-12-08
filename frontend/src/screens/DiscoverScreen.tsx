import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { Activity } from "../api/types";
import { AddToListModal } from "../components/AddToListModal";
import { Card, Chip, Empty, ErrorNote, Header, Loading, Screen, Segmented, Tag, messageOf } from "../components/ui";
import { ArticlesView } from "./ArticlesView";
import { useActivities } from "../hooks/queries";
import { colors, fonts, type } from "../theme";

const CATEGORIES = ["all", "strength", "stretching", "yoga", "walking", "cardio", "mobility", "other"];

const MODES = ["move", "read"] as const;

export function DiscoverScreen() {
  const [mode, setMode] = useState<(typeof MODES)[number]>("move");
  const [category, setCategory] = useState("all");
  const [picked, setPicked] = useState<Activity | null>(null);
  const { data, isLoading, error, refetch, isRefetching } = useActivities(category === "all" ? undefined : category);

  return (
    <Screen>
      <Header
        title="Discover"
        subtitle={mode === "move" ? "Find something to try today." : "Reading for your body, mind and community."}
      />
      <Segmented options={MODES} value={mode} onChange={setMode} />

      {mode === "read" ? (
        <ArticlesView />
      ) : (
        <>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={(c) => c}
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 14, gap: 8 }}
        renderItem={({ item }) => <Chip label={item} on={item === category} onPress={() => setCategory(item)} />}
      />

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={messageOf(error)} onRetry={refetch} />
      ) : (
        <FlatList
          data={data?.activities ?? []}
          keyExtractor={(a) => a._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 }}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={<Empty title="Nothing here yet" hint="Try another category." />}
          renderItem={({ item }) => (
            <Card>
              <View style={styles.row}>
                <Text style={styles.name}>{item.name}</Text>
                <Pressable onPress={() => setPicked(item)} hitSlop={8} style={styles.add}>
                  <Text style={styles.addText}>+ List</Text>
                </Pressable>
              </View>
              <View style={styles.tags}>
                <Tag label={item.category} />
                <Tag label={item.difficulty_level} />
              </View>
              <Text style={styles.desc} numberOfLines={2}>
                {item.description}
              </Text>
              {item.equipment.length > 0 ? <Text style={styles.gear}>Needs: {item.equipment.join(", ")}</Text> : null}
            </Card>
          )}
        />
      )}

        </>
      )}

      <AddToListModal activity={picked} onClose={() => setPicked(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { flex: 1, color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 16 },
  add: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: colors.cyan },
  addText: { color: colors.cyan, fontFamily: fonts.bodyMedium, fontSize: 12.5 },
  tags: { flexDirection: "row", gap: 6, marginTop: 8 },
  desc: { marginTop: 8, color: colors.textDim, fontFamily: fonts.body, fontSize: type.body, lineHeight: 20 },
  gear: { marginTop: 6, color: colors.lilac, fontFamily: fonts.body, fontSize: type.small },
});
