import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Backdrop } from "../components/Backdrop";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";
import { Pop, Reveal } from "../components/Motion";
import { PrideLine } from "../components/PrideLine";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, type } from "../theme";

type Props = NativeStackScreenProps<RootParamList, "Welcome">;

// The only screen (besides the splash) that shows the logo.
export function WelcomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Backdrop>
      <View style={[styles.page, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.hero}>
          <Pop>
            <Logo width={96} />
          </Pop>
          <Reveal delay={250} style={{ alignItems: "center" }}>
            <Text style={styles.wordmark}>qelp</Text>
            <Text style={styles.tagline}>move, rest, reflect.</Text>
            <View style={{ height: 14 }} />
            <PrideLine width={72} animate />
          </Reveal>
          <Reveal delay={500}>
            <Text style={styles.blurb}>
              A quiet, queer-friendly place for your wellbeing. Build activity lists, keep a private journal, read
              what matters, and talk with people who get it.
            </Text>
          </Reveal>
        </View>

        <View>
          <Text style={styles.areas}>Move  ·  Read  ·  Journal  ·  Community</Text>
          <Button label="Get started" onPress={() => navigation.navigate("Register")} />
          <View style={{ height: 10 }} />
          <Button label="I already have an account" variant="ghost" onPress={() => navigation.navigate("Login")} />
        </View>
      </View>
    </Backdrop>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 24, justifyContent: "space-between" },
  hero: { flex: 1, alignItems: "center", justifyContent: "center" },
  wordmark: { marginTop: 18, color: colors.text, fontFamily: fonts.display, fontSize: type.wordmark, letterSpacing: 1 },
  tagline: { marginTop: 2, color: colors.cyan, fontFamily: fonts.displayItalic, fontSize: 14.5 },
  blurb: {
    marginTop: 14,
    maxWidth: 280,
    textAlign: "center",
    color: colors.textDim,
    fontFamily: fonts.body,
    fontSize: type.body,
    lineHeight: 21,
  },
  areas: {
    textAlign: "center",
    marginBottom: 18,
    color: colors.lilac,
    opacity: 0.8,
    fontFamily: fonts.bodyMedium,
    fontSize: type.tiny,
    letterSpacing: 0.5,
  },
});
