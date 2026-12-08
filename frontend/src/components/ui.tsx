// Small building blocks shared by every screen, so the whole app looks the same.
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, type } from "../theme";
import { Backdrop } from "./Backdrop";

export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Backdrop intensity={0.5}>
      <View style={{ flex: 1, paddingTop: insets.top + 8 }}>{children}</View>
    </Backdrop>
  );
}

export function Header({
  title,
  subtitle,
  right,
  onBack,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onBack?: () => void;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={12} style={{ alignSelf: "flex-start", paddingVertical: 6 }}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
      ) : null}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
    </View>
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, on && styles.chipOn]}>
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function Card({
  children,
  onPress,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style, pressed && { opacity: 0.8 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

// A small solid button for header actions like "New".
export function ActionPill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pill, pressed && { opacity: 0.8 }]}>
      <Text style={styles.pillText}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label }: { label: string }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{label}</Text>
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.cyan} />
    </View>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.center}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint ? <Text style={styles.emptyHint}>{hint}</Text> : null}
    </View>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.error}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} style={{ marginTop: 10 }}>
          <Text style={styles.retry}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// Turns a thrown value into a short message for the screen.
export function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong.";
}

// Dates come from the server as UTC midnight, so format them in UTC to avoid showing the day before.
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

// "3m", "2h", "5d", or a short date for anything older.
export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Two or three options in one rounded track, like iOS segmented controls.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segTrack}>
      {options.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[styles.segItem, o === value && styles.segOn]}>
          <Text style={[styles.segText, o === value && styles.segTextOn]}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  segTrack: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 3,
    borderRadius: radius.button,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  segItem: { flex: 1, height: 34, alignItems: "center", justifyContent: "center", borderRadius: radius.button - 3 },
  segOn: { backgroundColor: "rgba(105,224,232,0.12)" },
  segText: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: 13.5, textTransform: "capitalize" },
  segTextOn: { color: colors.cyan },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  back: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: type.body },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: type.title },
  subtitle: { marginTop: 4, color: colors.textDim, fontFamily: fonts.body, fontSize: type.subtitle },
  chip: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  chipOn: { borderColor: colors.cyan, backgroundColor: "rgba(105,224,232,0.1)" },
  chipText: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: 13, textTransform: "capitalize" },
  chipTextOn: { color: colors.cyan },
  card: {
    padding: 14,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  pill: { paddingHorizontal: 14, height: 34, borderRadius: radius.chip, backgroundColor: colors.violet, alignItems: "center", justifyContent: "center" },
  pillText: { color: "#fff", fontFamily: fonts.bodyMedium, fontSize: 13 },
  tag: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "rgba(196,181,253,0.12)",
  },
  tagText: { color: colors.lilac, fontFamily: fonts.bodyMedium, fontSize: 11.5, textTransform: "capitalize" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  emptyTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 18, textAlign: "center" },
  emptyHint: { marginTop: 6, color: colors.textDim, fontFamily: fonts.body, fontSize: type.body, textAlign: "center" },
  error: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: type.body, textAlign: "center" },
  retry: { color: colors.cyan, fontFamily: fonts.bodyMedium, fontSize: type.body },
});
