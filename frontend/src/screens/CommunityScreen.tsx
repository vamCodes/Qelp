import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Avatar } from "../components/Avatar";
import { Reveal } from "../components/Motion";
import { ActionPill, Card, Chip, Empty, ErrorNote, Header, Loading, Screen, Tag, messageOf, timeAgo } from "../components/ui";
import { useDiscussions, useTopics } from "../hooks/queries";
import type { RootParamList, TabParamList } from "../navigation/types";
import { colors, fonts, type } from "../theme";

type Props = CompositeScreenProps<BottomTabScreenProps<TabParamList, "Community">, NativeStackScreenProps<RootParamList>>;

export function CommunityScreen({ navigation }: Props) {
  const [topic, setTopic] = useState<string | undefined>(undefined);
  const topics = useTopics();
  const { data, isLoading, error, refetch, isRefetching } = useDiscussions(topic);

  return (
    <Screen>
      <Header
        title="Community"
        subtitle="Talk it through with people who get it."
        right={<ActionPill label="New" onPress={() => navigation.navigate("NewDiscussion", { topicId: topic })} />}
      />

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
          data={data?.discussions ?? []}
          keyExtractor={(d) => d._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 }}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={<Empty title="No conversations yet" hint="Start one with the New button." />}
          renderItem={({ item, index }) => (
            <Reveal delay={Math.min(index, 6) * 50}>
              <Card onPress={() => navigation.navigate("Discussion", { id: item._id })}>
                <View style={styles.who}>
                  <Avatar name={item.author.avatar} ring={item.author.ring} size={34} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name} numberOfLines={1}>
                      {item.author.name}
                      {item.author.pronouns ? <Text style={styles.pronouns}>  {item.author.pronouns}</Text> : null}
                    </Text>
                  </View>
                  <Text style={styles.time}>{timeAgo(item.created_at)}</Text>
                </View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.preview} numberOfLines={2}>
                  {item.preview}
                </Text>
                <View style={styles.foot}>
                  {item.topic ? <Tag label={item.topic.name} /> : <View />}
                  <View style={styles.replies}>
                    <Ionicons name="chatbubble-outline" size={14} color={colors.textDim} />
                    <Text style={styles.count}>{item.reply_count}</Text>
                  </View>
                </View>
              </Card>
            </Reveal>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  who: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  name: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: type.body },
  pronouns: { color: colors.textDim, fontFamily: fonts.body, fontSize: type.small },
  time: { color: colors.textDim, fontFamily: fonts.body, fontSize: type.small },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 17, lineHeight: 23 },
  preview: { marginTop: 4, color: colors.textDim, fontFamily: fonts.body, fontSize: type.body, lineHeight: 20 },
  foot: { marginTop: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  replies: { flexDirection: "row", alignItems: "center", gap: 5 },
  count: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.small },
});
