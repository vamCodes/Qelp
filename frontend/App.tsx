import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Fraunces_400Regular_Italic, Fraunces_600SemiBold } from "@expo-google-fonts/fraunces";
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from "@expo-google-fonts/dm-sans";
import { AuthProvider } from "./src/auth/AuthContext";
import { AnimatedSplash } from "./src/components/AnimatedSplash";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { colors } from "./src/theme";

// Keep the native splash up until our own animated splash is on screen.
SplashScreen.preventAutoHideAsync().catch(() => {});

// One cache for the whole app: data stays fresh for 30 seconds, one retry on failure.
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 } } });

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: { ...DefaultTheme.colors, background: colors.ink, card: colors.ink, text: colors.text, primary: colors.cyan },
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Fraunces_400Regular_Italic,
    Fraunces_600SemiBold,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });
  const [splashDone, setSplashDone] = useState(false);

  const hideNativeSplash = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);
  const finishSplash = useCallback(() => setSplashDone(true), []);

  // Safety net: never leave the native splash stuck if something goes wrong.
  useEffect(() => {
    const t = setTimeout(hideNativeSplash, 6000);
    return () => clearTimeout(t);
  }, [hideNativeSplash]);

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <View style={{ flex: 1, backgroundColor: colors.ink }}>
            <NavigationContainer theme={navTheme}>
              <StatusBar style="light" />
              <RootNavigator />
            </NavigationContainer>
            {splashDone ? null : <AnimatedSplash onShown={hideNativeSplash} onDone={finishSplash} />}
          </View>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
