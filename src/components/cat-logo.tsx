import { Image } from "expo-image";
import type React from "react";
import { StyleSheet, Text, View, type ImageStyle, type StyleProp, type TextStyle } from "react-native";
import { catUri, type CatVariant } from "../lib/cat-svg";
import { usePrefs } from "../lib/prefs";

const INK = "#0E0E0E";

/** The cat logo as an image. Decorative unless `label` is given. */
export function CatLogo({ size = 32, variant = "badge", accent, label, style }: { size?: number; variant?: CatVariant; accent?: string; label?: string; style?: StyleProp<ImageStyle> }) {
  // Ears and nose follow the chosen theme unless a colour is given.
  const { theme } = usePrefs();
  return (
    <Image
      source={{ uri: catUri(variant, accent ?? theme.accent) }}
      style={[{ width: size, height: size }, style]}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? "auto" : "no-hide-descendants"}
    />
  );
}

/**
 * A section label led by the cat. `on` is the surface it sits on, which picks
 * the cat that stays visible there.
 */
export function Kicker({ children, on = "light", style, size = 16 }: { children: React.ReactNode; on?: "light" | "dark" | "red"; style?: StyleProp<TextStyle>; size?: number }) {
  // Outer margins belong to the row, so the cat lines up with the text.
  const { marginTop, marginBottom, ...text } = StyleSheet.flatten(style) ?? {};
  return (
    <View style={[kickerStyles.row, { marginTop, marginBottom }]}>
      <CatLogo size={size} variant={on === "dark" ? "light" : "ink"} accent={on === "red" ? INK : undefined} />
      <Text style={text}>{children}</Text>
    </View>
  );
}

const kickerStyles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", gap: 7 } });
