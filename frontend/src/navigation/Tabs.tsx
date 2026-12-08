import { useEffect, useRef, type ReactNode } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Avatar } from "../components/Avatar";
import { useProfile } from "../hooks/queries";
import { CommunityScreen } from "../screens/CommunityScreen";
import { DiscoverScreen } from "../screens/DiscoverScreen";
import { JournalScreen } from "../screens/JournalScreen";
import { ListsScreen } from "../screens/ListsScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { colors, fonts } from "../theme";
import type { TabParamList } from "./types";

const Tab = createBottomTabNavigator<TabParamList>();

type IconName = keyof typeof Ionicons.glyphMap;
// Outline when idle, filled when selected.
const ICONS: Record<Exclude<keyof TabParamList, "Profile">, { off: IconName; on: IconName }> = {
  Discover: { off: "compass-outline", on: "compass" },
  Lists: { off: "bookmarks-outline", on: "bookmarks" },
  Journal: { off: "journal-outline", on: "journal" },
  Community: { off: "chatbubbles-outline", on: "chatbubbles" },
};

// The icon springs up a little when its tab is selected.
function TabIcon({ focused, children }: { focused: boolean; children: ReactNode }) {
  const s = useRef(new Animated.Value(focused ? 1.12 : 1)).current;
  useEffect(() => {
    Animated.spring(s, { toValue: focused ? 1.12 : 1, friction: 5, tension: 160, useNativeDriver: true }).start();
  }, [focused, s]);
  return <Animated.View style={{ transform: [{ scale: s }] }}>{children}</Animated.View>;
}

// A hairline of rainbow across the top of the bar. Very quiet, but it is there.
function BarBackground() {
  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.ink }]} />
      <LinearGradient
        colors={colors.pride}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ height: 1.5, opacity: 0.55 }}
      />
    </View>
  );
}

export function Tabs() {
  const { data } = useProfile();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarBackground: () => <BarBackground />,
        tabBarStyle: { borderTopWidth: 0, elevation: 0, backgroundColor: colors.ink },
        tabBarActiveTintColor: colors.cyan,
        tabBarInactiveTintColor: colors.textDim,
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 10.5 },
        tabBarIcon: ({ color, focused }) =>
          route.name === "Profile" ? (
            <TabIcon focused={focused}>
              <View style={[styles.me, focused && styles.meOn]}>
                <Avatar name={data?.profile.avatar} ring={data?.profile.ring} size={focused ? 26 : 24} />
              </View>
            </TabIcon>
          ) : (
            <TabIcon focused={focused}>
              <Ionicons name={focused ? ICONS[route.name].on : ICONS[route.name].off} size={23} color={color} />
            </TabIcon>
          ),
      })}
    >
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Lists" component={ListsScreen} />
      <Tab.Screen name="Journal" component={JournalScreen} />
      <Tab.Screen name="Community" component={CommunityScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  me: { borderRadius: 16, padding: 1, borderWidth: 1.5, borderColor: "transparent" },
  meOn: { borderColor: colors.cyan },
});
