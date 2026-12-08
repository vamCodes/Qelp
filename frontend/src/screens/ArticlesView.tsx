import { useState } from "react";
import { FlatList, Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card, Chip, Empty, ErrorNote, Loading, Tag, messageOf } from "../components/ui";
import { useArticles, useArticleTopics } from "../hooks/queries";
import { colors, fonts, radius, type } from "../theme";

// The "Read" half of Discover: articles and guides, filtered by topic or search.
export function ArticlesView() {
  const [topic, setTopic] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const topics = useArticleTopics();
  const { data, isLoading, error, refetch, isRefetching } = useArticles(topic, search);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={16} color={colors.textDim} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search articles"
          placeholderTextColor={colors.textDim}
          selectionColor={colors.cyan}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={styles.search}
        />
      </View>

      <FlatList
        horizontal
        data={[{ _id: "", name: "all" }, ...(topics.data?.topics ?? [])]}
        keyExtractor={(t) => t._id || "all"}
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 14, gap: 8 }}
        renderItem={({ item }) => (
          <Chip label={item.name} on={(topic ?? "") === item._id} onPress={() => setTopic(item._id || undefined)} />
        )}
      />

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={messageOf(error)} onRetry={refetch} />
      ) : (
        <FlatList
          data={data?.articles ?? []}
          keyExtractor={(a) => a._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 }}
          refreshing={isRefetching}
          onRefresh={refetch}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Empty title="Nothing found" hint="Try another topic or search." />}
          renderItem={({ item }) => (
            <Card onPress={() => Linking.openURL(item.url).catch(() => {})}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.summary} numberOfLines={3}>
                {item.summary}
              </Text>
              <View style={styles.foot}>
                <View style={styles.tags}>
                  <Tag label={item.type} />
                  {item.topics.slice(0, 2).map((t) => (
                    <Tag key={t._id} label={t.name} />
                  ))}
                </View>
                <Ionicons name="arrow-up-outline" size={16} color={colors.cyan} style={{ transform: [{ rotate: "45deg" }] }} />
              </View>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 12,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  search: { flex: 1, color: colors.text, fontFamily: fonts.body, fontSize: type.input },
  title: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 15.5, lineHeight: 21 },
  summary: { marginTop: 6, color: colors.textDim, fontFamily: fonts.body, fontSize: type.body, lineHeight: 20 },
  foot: { marginTop: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, flex: 1 },
});
