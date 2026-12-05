import { Platform } from "react-native";

const web = Platform.OS === "web";
// On web, accent colours read CSS variables so the theme picker can swap them live.
const v = (name: string, hex: string) => (web ? `var(--${name}, ${hex})` : hex);

export const colors = {
  canvas: "#1E1E1E",
  page: "#F7F6F2",
  sidebar: "#F0F0E9",
  navActive: v("accent-tint", "#E1E6D4"),
  card: "#FFFFFF",
  ink: "#1A1C16",
  dark: "#20231F",
  muted: "#6E726B",
  faint: "#8C9088",
  line: "#E6E4DC",
  lime: v("accent", "#D4F084"),
  red: v("hot", "#D94B25"),
  track: "#E7E4DA",
  setDone: "#E4EED4",
  setNext: "#F6E4D8",
  orange: v("hot-deep", "#C45A24"),
  greenLabel: "#7A8F2A",
  deficit: "#5A7A1E",
  surplus: "#D9862B",
};

export const font = "Inter, system-ui, sans-serif";

export type AppTheme = {
  id: string;
  name: string;
  line: string;
  accent: string;
  accentTint: string;
  hot: string;
  hotDeep: string;
  tile: string;
  mark: string;
};

export const themes: AppTheme[] = [
  { id: "lime", name: "Lime", line: "The original. Lime on gym-floor black.", accent: "#D4F084", accentTint: "#E1E6D4", hot: "#D94B25", hotDeep: "#C45A24", tile: "#20231F", mark: "#D4F084" },
  { id: "blueprint", name: "Blueprint", line: "The mark as drawn, on blue grid paper.", accent: "#A9C8FF", accentTint: "#DDE6F5", hot: "#2F5BEA", hotDeep: "#2448B8", tile: "#2F5BEA", mark: "#FFFFFF" },
  { id: "chalk", name: "Chalk", line: "GymCat, pressed into gym chalk.", accent: "#FFFFFF", accentTint: "#E8E7E1", hot: "#3B3E38", hotDeep: "#20231F", tile: "#F4F3EE", mark: "#20231F" },
  { id: "kettlebell", name: "Kettlebell", line: "Cast iron, with the mark in gold.", accent: "#F2C14E", accentTint: "#F1E6C8", hot: "#C45A24", hotDeep: "#9E4519", tile: "#2A2B28", mark: "#F2C14E" },
  { id: "titanium", name: "Titanium", line: "A white mark on brushed grey.", accent: "#D6DADF", accentTint: "#E3E6E9", hot: "#4A5562", hotDeep: "#343C46", tile: "#8D949C", mark: "#FFFFFF" },
  { id: "ember", name: "Ember", line: "Warm-up colours. Peach on charcoal.", accent: "#FFB38A", accentTint: "#F6E0D3", hot: "#D94B25", hotDeep: "#B23A1B", tile: "#2B2321", mark: "#FFB38A" },
];

export const themeById = (id: string) => themes.find((t) => t.id === id) ?? themes[0];
