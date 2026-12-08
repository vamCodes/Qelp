import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { DiscussionScreen } from "../screens/DiscussionScreen";
import { NewDiscussionScreen } from "../screens/NewDiscussionScreen";
import { JournalEditorScreen } from "../screens/JournalEditorScreen";
import { JournalEntryScreen } from "../screens/JournalEntryScreen";
import { ListDetailScreen } from "../screens/ListDetailScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { RegisterScreen } from "../screens/RegisterScreen";
import { WelcomeScreen } from "../screens/WelcomeScreen";
import { colors } from "../theme";
import { Tabs } from "./Tabs";
import type { RootParamList } from "./types";

const Stack = createNativeStackNavigator<RootParamList>();

export function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.cyan} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, animation: "fade", contentStyle: { backgroundColor: colors.ink } }}
    >
      {user ? (
        <>
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="ListDetail" component={ListDetailScreen} options={{ animation: "slide_from_right" }} />
          <Stack.Screen name="JournalEntry" component={JournalEntryScreen} options={{ animation: "slide_from_right" }} />
          <Stack.Screen name="JournalEditor" component={JournalEditorScreen} options={{ presentation: "modal" }} />
          <Stack.Screen name="Discussion" component={DiscussionScreen} options={{ animation: "slide_from_right" }} />
          <Stack.Screen name="NewDiscussion" component={NewDiscussionScreen} options={{ presentation: "modal" }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
