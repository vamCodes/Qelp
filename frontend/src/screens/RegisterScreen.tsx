// Onboarding, one question per screen (Hinge-style):
// name -> hello -> email + password -> pronouns -> sexuality (optional) -> avatar -> level.
// Nothing is sent until the last step. Then: register, save the profile, sign in.
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { register } from "../api/auth";
import { ApiError } from "../api/client";
import { patchProfile } from "../api/profile";
import { useAuth } from "../auth/AuthContext";
import { PopAvatar } from "../components/Avatar";
import { AvatarPicker } from "../components/AvatarPicker";
import { ringForSexuality, type AvatarKey, type RingKey } from "../components/avatars";
import { Backdrop } from "../components/Backdrop";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Pop, Reveal } from "../components/Motion";
import { PronounPicker, SexualityPicker } from "../components/Pickers";
import { PrideLine } from "../components/PrideLine";
import { Chip } from "../components/ui";
import type { RootParamList } from "../navigation/types";
import { colors, fonts, type } from "../theme";

type Props = NativeStackScreenProps<RootParamList, "Register">;

const STEPS = ["name", "hello", "account", "pronouns", "sexuality", "avatar", "level"] as const;
type Step = (typeof STEPS)[number];
const LEVELS = ["beginner", "intermediate", "advanced"] as const;

// Usernames must be unique, so we build one from the name plus a few digits.
function makeUsername(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 18);
  const safe = base.length >= 3 ? base : `${base}qelp`;
  return `${safe}_${Math.floor(1000 + Math.random() * 9000)}`;
}

export function RegisterScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const passwordRef = useRef<TextInput>(null);

  const [i, setI] = useState(0);
  const step: Step = STEPS[i] ?? "name";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [sexuality, setSexuality] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<AvatarKey>("orb");
  const [ring, setRing] = useState<RingKey>("none");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("beginner");

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const first = name.trim();

  function next() {
    setError(null);
    if (step === "name" && first === "") return setError("Tell us what to call you.");
    if (step === "account") {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
      if (password.length < 8 || password.length > 72) return setError("Use 8 to 72 characters for your password.");
    }
    if (step === "level") return void finish();
    setI((n) => Math.min(n + 1, STEPS.length - 1));
  }

  function back() {
    setError(null);
    if (i === 0) navigation.goBack();
    else setI((n) => n - 1);
  }

  function chooseSexuality(v: string | null) {
    setSexuality(v);
    setRing(ringForSexuality(v)); // the rainbow appears only when you pick one
  }

  async function finish() {
    setBusy(true);
    setError(null);
    try {
      let res: Awaited<ReturnType<typeof register>> | null = null;
      for (let attempt = 0; attempt < 3 && !res; attempt++) {
        try {
          res = await register({
            username: makeUsername(first),
            email: email.trim().toLowerCase(),
            password,
            fitness_level: level,
          });
        } catch (e) {
          // 409 on a clashing generated username: try another. A taken email fails every time.
          if (!(e instanceof ApiError && e.status === 409) || attempt === 2) throw e;
        }
      }
      if (!res) throw new Error("Could not create your account.");

      // Save the extra profile details. If the backend has not been updated yet, sign in anyway.
      try {
        await patchProfile(res.token, {
          display_name: first,
          pronouns: pronouns.trim() === "" ? null : pronouns.trim(),
          sexuality,
          avatar,
          ring,
        });
      } catch {
        /* the account exists; details can be edited later from Profile */
      }
      await signIn(res.token, res.user);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setError("That email is already in use. Try logging in.");
      else setError(e instanceof ApiError ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const sexualityLabel = sexuality ? "Continue" : "Skip for now";

  return (
    <Backdrop intensity={0.6}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={[styles.page, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.top}>
            <Pressable onPress={back} hitSlop={12}>
              <Text style={styles.back}>‹ Back</Text>
            </Pressable>
            <View style={styles.dots}>
              {STEPS.map((s, n) => (
                <View key={s} style={[styles.dot, n <= i && styles.dotOn]} />
              ))}
            </View>
            <View style={{ width: 44 }} />
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
          >
            {/* key={step} replays the entrance animation on every step */}
            <Reveal key={step}>
              {step === "name" && (
                <>
                  <Text style={styles.title}>Hey, what should we call you?</Text>
                  <Text style={styles.subtitle}>A first name or a nickname is perfect.</Text>
                  <Field
                    label="Name"
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                    autoFocus
                    autoCorrect={false}
                    maxLength={40}
                    returnKeyType="next"
                    onSubmitEditing={next}
                  />
                </>
              )}

              {step === "hello" && (
                <View style={{ alignItems: "center", paddingTop: 40 }}>
                  <Pop>
                    <Text style={styles.hello}>Hey {first}</Text>
                  </Pop>
                  <View style={{ height: 14 }} />
                  <PrideLine width={96} height={3} animate />
                  <Reveal delay={500}>
                    <Text style={[styles.subtitle, { textAlign: "center", marginTop: 22 }]}>
                      Let us know a few details about you.
                    </Text>
                  </Reveal>
                </View>
              )}

              {step === "account" && (
                <>
                  <Text style={styles.title}>Your login</Text>
                  <Text style={styles.subtitle}>We only use your email to sign you in.</Text>
                  <Field
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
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
                    hint="At least 8 characters"
                    placeholder="Choose a password"
                    secure
                    autoCapitalize="none"
                    textContentType="newPassword"
                    returnKeyType="done"
                    onSubmitEditing={next}
                  />
                </>
              )}

              {step === "pronouns" && (
                <>
                  <Text style={styles.title}>Your pronouns</Text>
                  <Text style={styles.subtitle}>Shown next to your name in Community. You can change them any time.</Text>
                  <PronounPicker value={pronouns} onChange={setPronouns} />
                </>
              )}

              {step === "sexuality" && (
                <>
                  <View style={{ alignItems: "center", marginBottom: 18 }}>
                    <PopAvatar name={avatar} ring={ring} size={88} />
                  </View>
                  <Text style={styles.title}>How do you identify?</Text>
                  <Text style={styles.subtitle}>
                    Optional. If you choose one, your avatar gets a matching ring. Skip it and your avatar stays plain.
                  </Text>
                  <SexualityPicker value={sexuality} onChange={chooseSexuality} />
                </>
              )}

              {step === "avatar" && (
                <>
                  <Text style={styles.title}>Pick your character</Text>
                  <Text style={styles.subtitle}>This is how you will show up. You can switch it later.</Text>
                  <AvatarPicker
                    avatar={avatar}
                    ring={ring}
                    onChange={(v) => {
                      setAvatar(v.avatar);
                      setRing(v.ring);
                    }}
                  />
                </>
              )}

              {step === "level" && (
                <>
                  <Text style={styles.title}>Where are you starting from?</Text>
                  <Text style={styles.subtitle}>Last one. This helps us suggest the right activities.</Text>
                  <View style={styles.row}>
                    {LEVELS.map((l) => (
                      <Chip key={l} label={l} on={l === level} onPress={() => setLevel(l)} />
                    ))}
                  </View>
                </>
              )}
            </Reveal>
          </ScrollView>

          {error ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{error}</Text>
            </View>
          ) : null}

          <Button
            label={step === "level" ? "Create my space" : step === "sexuality" ? sexualityLabel : step === "hello" ? "Let's go" : "Continue"}
            onPress={next}
            loading={busy}
          />

          {i === 0 ? (
            <Pressable onPress={() => navigation.replace("Login")} style={styles.footer}>
              <Text style={styles.footerText}>
                Already have an account? <Text style={styles.footerLink}>Log in</Text>
              </Text>
            </Pressable>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Backdrop>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 24 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: 36 },
  back: { width: 44, color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.body },
  dots: { flexDirection: "row", gap: 5 },
  dot: { width: 14, height: 3, borderRadius: 3, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.cyan },
  body: { flexGrow: 1, paddingTop: 28, paddingBottom: 16 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: type.title },
  subtitle: { marginTop: 6, marginBottom: 22, color: colors.textDim, fontFamily: fonts.body, fontSize: type.subtitle, lineHeight: 21 },
  hello: { color: colors.text, fontFamily: fonts.display, fontSize: 40, textAlign: "center" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  banner: {
    padding: 11,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,122,144,0.4)",
    backgroundColor: "rgba(255,122,144,0.08)",
  },
  bannerText: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small },
  footer: { marginTop: 14, alignItems: "center" },
  footerText: { color: colors.textDim, fontFamily: fonts.body, fontSize: type.body },
  footerLink: { color: colors.cyan, fontFamily: fonts.bodyMedium },
});
