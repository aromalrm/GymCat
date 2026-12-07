import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

export const ob = {
  bg: "#0E0E0E",
  panel: "#1C1C1C",
  field: "#242424",
  line: "#3A3A3A",
  text: "#FFFFFF",
  muted: "#A7A7A7",
  red: "#FF3B3B",
  redPress: "#FF5C5C",
  error: "#FF8A8A",
};
const font = "Inter, system-ui, sans-serif";

const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="${ob.red}"/><path d="M17 44c0-8 3-14 7-17l-3-12 9 7h4l9-7-3 12c4 3 7 9 7 17 0 3-3 5-6 5H23c-3 0-6-2-6-5z" fill="#0E0E0E"/><circle cx="26.5" cy="37" r="2.2" fill="${ob.red}"/><circle cx="37.5" cy="37" r="2.2" fill="${ob.red}"/></svg>`;
export const markUri = `data:image/svg+xml;utf8,${encodeURIComponent(MARK)}`;

export function Mark({ size = 48 }: { size?: number }) {
  return <Image source={{ uri: markUri }} style={{ width: size, height: size }} accessibilityLabel="GymCat" />;
}

export function Pill({
  label,
  onPress,
  kind = "primary",
  disabled,
  icon,
}: {
  label: string;
  onPress?: () => void;
  kind?: "primary" | "outline" | "ghost" | "white";
  disabled?: boolean;
  icon?: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed, hovered }) =>
        StyleSheet.flatten([
          s.pill,
          kind === "primary" && { backgroundColor: pressed || hovered ? ob.redPress : ob.red },
          kind === "white" && { backgroundColor: "#fff" },
          kind === "outline" && { borderWidth: 1, borderColor: hovered ? "#fff" : "#7C7C7C" },
          kind === "ghost" && { paddingVertical: 10 },
          disabled && { backgroundColor: "#535353", borderColor: "#535353" },
          pressed && { transform: [{ scale: 0.98 }] },
        ])
      }
    >
      {icon ? <View style={s.pillIcon}>{icon}</View> : null}
      <Text style={[s.pillText, (kind === "primary" || kind === "white") && { color: "#000" }, disabled && { color: "#1A1A1A" }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, error, right, ...props }: TextInputProps & { label: string; hint?: string; error?: string | null; right?: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.fieldLabel}>{label}</Text>
      <View style={[s.field, !!error && { borderColor: ob.error }]}>
        <TextInput placeholderTextColor="#6F6F6F" style={s.input} accessibilityLabel={label} {...props} />
        {right}
      </View>
      {error ? <Text style={s.error}>⚠ {error}</Text> : hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

/** One question per screen, with a back arrow, a title and a thin progress bar. */
export function Step({
  title,
  step,
  total,
  onBack,
  children,
  footer,
}: {
  title: string;
  step?: number;
  total?: number;
  onBack: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <View style={s.screen}>
      <View style={s.head}>
        <Pressable onPress={onBack} style={s.back} accessibilityRole="button" accessibilityLabel="Back">
          <Text style={s.backText}>‹</Text>
        </Pressable>
        <Text style={s.headTitle}>{title}</Text>
        <View style={{ width: 40 }} />
      </View>
      {step !== undefined && total ? (
        <View style={s.track} accessibilityLabel={`Step ${step + 1} of ${total}`}>
          <View style={[s.bar, { width: `${((step + 1) / total) * 100}%` }]} />
        </View>
      ) : null}
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <View style={s.col}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={s.footer}>
          <View style={s.col}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: ob.bg, minHeight: "100%" as unknown as number },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 18, paddingBottom: 10 },
  back: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.06)" },
  backText: { color: ob.text, fontSize: 28, marginTop: -3 },
  headTitle: { color: ob.text, fontFamily: font, fontSize: 15, fontWeight: "700" },
  track: { height: 3, backgroundColor: "#262626", marginHorizontal: 16, borderRadius: 2, overflow: "hidden" },
  bar: { height: 3, backgroundColor: ob.red, borderRadius: 2 },
  body: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 40, alignItems: "center" },
  col: { width: "100%", maxWidth: 460, alignSelf: "center" },
  footer: { paddingHorizontal: 20, paddingVertical: 18, borderTopWidth: 1, borderTopColor: "#1E1E1E", backgroundColor: ob.bg },
  h1: { color: ob.text, fontFamily: font, fontSize: 32, fontWeight: "800", letterSpacing: -0.8, lineHeight: 38 },
  sub: { marginTop: 10, color: ob.muted, fontFamily: font, fontSize: 15, lineHeight: 22 },
  pill: { minHeight: 50, borderRadius: 999, paddingHorizontal: 24, paddingVertical: 14, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 10 },
  pillIcon: { position: "absolute", left: 20 },
  pillText: { color: ob.text, fontFamily: font, fontSize: 16, fontWeight: "700" },
  fieldLabel: { color: ob.text, fontFamily: font, fontSize: 15, fontWeight: "700" },
  field: { flexDirection: "row", alignItems: "center", backgroundColor: ob.field, borderRadius: 6, borderWidth: 1, borderColor: "transparent" },
  input: { flex: 1, color: ob.text, fontFamily: font, fontSize: 16, paddingHorizontal: 14, paddingVertical: 14, outlineStyle: "none" } as object,
  hint: { color: ob.muted, fontFamily: font, fontSize: 13 },
  error: { color: ob.error, fontFamily: font, fontSize: 13, fontWeight: "600" },
});
