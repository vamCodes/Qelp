import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../auth/AuthContext";
import { PopAvatar } from "../components/Avatar";
import { AvatarPicker } from "../components/AvatarPicker";
import { ringForSexuality, type AvatarKey, type RingKey } from "../components/avatars";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Reveal } from "../components/Motion";
import { PronounPicker, SexualityPicker } from "../components/Pickers";
import { PrideLine } from "../components/PrideLine";
import { Header, Screen, Tag, messageOf } from "../components/ui";
import { useProfile, useUpdateProfile } from "../hooks/queries";
import { colors, fonts, type } from "../theme";

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();
  const { data } = useProfile();
  const profile = data?.profile;
  const [editing, setEditing] = useState(false);

  function confirmSignOut() {
    Alert.alert("Sign out?", "You can log back in any time.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          queryClient.clear(); // forget the previous user's lists, entries and avatar
          await signOut();
        },
      },
    ]);
  }

  const shownName = profile?.display_name || user?.username || "";

  return (
    <Screen>
      <Header title="Profile" />
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        <Reveal style={styles.hero}>
          <PopAvatar name={profile?.avatar} ring={profile?.ring} size={112} />
          <Text style={styles.name}>{shownName}</Text>
          {profile?.pronouns ? <Text style={styles.pronouns}>{profile.pronouns}</Text> : null}
          <View style={{ height: 12 }} />
          <PrideLine width={64} />
          <View style={styles.tags}>
            {profile?.sexuality ? <Tag label={profile.sexuality} /> : null}
            <Tag label={user?.role ?? "member"} />
          </View>
          <Text style={styles.email}>{user?.email}</Text>
        </Reveal>

        <View style={{ marginTop: 28 }}>
          <Button label="Edit profile and avatar" onPress={() => setEditing(true)} />
        </View>

        <View style={{ flex: 1 }} />
        <Pressable onPress={confirmSignOut} style={({ pressed }) => [styles.signOut, pressed && { opacity: 0.7 }]}>
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </View>

      <EditModal visible={editing} onClose={() => setEditing(false)} />
    </Screen>
  );
}

function EditModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { data } = useProfile();
  const save = useUpdateProfile();
  const p = data?.profile;

  const [name, setName] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [sexuality, setSexuality] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<AvatarKey>("orb");
  const [ring, setRing] = useState<RingKey>("none");
  const [error, setError] = useState<string | null>(null);

  // Load the current values every time the sheet opens.
  useEffect(() => {
    if (!visible) return;
    setName(p?.display_name ?? "");
    setPronouns(p?.pronouns ?? "");
    setSexuality(p?.sexuality ?? null);
    setAvatar((p?.avatar ?? "orb") as AvatarKey);
    setRing((p?.ring ?? "none") as RingKey);
    setError(null);
  }, [visible, p]);

  function submit() {
    if (name.trim() === "") return setError("Name can't be empty.");
    setError(null);
    save.mutate(
      {
        display_name: name.trim(),
        pronouns: pronouns.trim() === "" ? null : pronouns.trim(),
        sexuality,
        avatar,
        ring,
      },
      { onSuccess: onClose, onError: (e) => setError(messageOf(e)) }
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.sheet}>
        <View style={styles.sheetBar}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.sheetTitle}>Edit profile</Text>
          <View style={{ width: 52 }} />
        </View>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
            <View style={{ alignItems: "center", marginBottom: 8 }}>
              <PopAvatar name={avatar} ring={ring} size={96} />
            </View>
            <AvatarPicker showPreview={false} avatar={avatar} ring={ring} onChange={(v) => { setAvatar(v.avatar); setRing(v.ring); }} />

            <View style={{ height: 18 }} />
            <Field label="Name" value={name} onChangeText={setName} maxLength={40} autoCorrect={false} />

            <Text style={styles.label}>Pronouns</Text>
            <PronounPicker value={pronouns} onChange={setPronouns} />

            <Text style={[styles.label, { marginTop: 18 }]}>How you identify (optional)</Text>
            <SexualityPicker
              value={sexuality}
              onChange={(v) => {
                setSexuality(v);
                setRing(ringForSexuality(v)); // a matching ring; change it above if you like
              }}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={{ height: 22 }} />
            <Button label="Save" onPress={submit} loading={save.isPending} />
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: 10 },
  name: { marginTop: 14, color: colors.text, fontFamily: fonts.display, fontSize: 26 },
  pronouns: { marginTop: 2, color: colors.lilac, fontFamily: fonts.bodyMedium, fontSize: type.subtitle },
  tags: { flexDirection: "row", gap: 6, marginTop: 14 },
  email: { marginTop: 10, color: colors.textDim, fontFamily: fonts.body, fontSize: type.small },
  signOut: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 46,
    paddingHorizontal: 26,
    marginBottom: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,122,144,0.45)",
    backgroundColor: "rgba(255,122,144,0.06)",
  },
  signOutText: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.button },
  sheet: { flex: 1, backgroundColor: colors.ink },
  sheetBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 18 },
  sheetTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 18 },
  cancel: { width: 52, color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.body },
  label: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.label, marginBottom: 8 },
  error: { marginTop: 12, color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.small },
});
