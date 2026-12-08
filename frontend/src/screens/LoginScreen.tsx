import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { login } from "../api/auth";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Backdrop } from "../components/Backdrop";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, type } from "../theme";

type Props = NativeStackScreenProps<RootParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const passwordRef = useRef<TextInput>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const next: { email?: string; password?: string } = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email address";
    if (password.length === 0) next.password = "Enter your password";
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const res = await login(email.trim().toLowerCase(), password);
      await signIn(res.token, res.user); // the navigator swaps to Home by itself
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setFormError("Email or password is incorrect.");
      else setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Backdrop intensity={0.6}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.page, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}
        >
          <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Log in to pick up where you left off.</Text>
          </View>

          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <Field
            ref={passwordRef}
            label="Password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            placeholder="Your password"
            secure
            autoCapitalize="none"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
          />

          {formError ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{formError}</Text>
            </View>
          ) : null}

          <View style={{ height: 6 }} />
          <Button label="Log in" onPress={submit} loading={busy} />

          <Pressable onPress={() => navigation.replace("Register")} style={styles.footer}>
            <Text style={styles.footerText}>
              New here? <Text style={styles.footerLink}>Create an account</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Backdrop>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 24 },
  back: { alignSelf: "flex-start", paddingVertical: 8 },
  backText: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.body },
  header: { marginTop: 28, marginBottom: 26 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: type.title },
  subtitle: { marginTop: 6, color: colors.textDim, fontFamily: fonts.body, fontSize: type.subtitle },
  banner: {
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,122,144,0.4)",
    backgroundColor: "rgba(255,122,144,0.08)",
  },
  bannerText: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small },
  footer: { marginTop: 22, alignItems: "center" },
  footerText: { color: colors.textDim, fontFamily: fonts.body, fontSize: type.body },
  footerLink: { color: colors.cyan, fontFamily: fonts.bodyMedium },
});
