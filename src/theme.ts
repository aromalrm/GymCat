import { Platform } from "react-native";

const web = Platform.OS === "web";
// On web, accent colours read CSS variables so the theme picker can swap them live.
const v = (name: string, hex: string) => (web ? `var(--${name}, ${hex})` : hex);

export const colors = {
  canvas: "#0E0E0E",
  page: "#F4F4F4",
  sidebar: "#0E0E0E",
  navActive: v("accent-tint", "#FFE5E5"),
  card: "#FFFFFF",
  ink: "#0E0E0E",
  dark: "#0E0E0E",
  muted: "#666666",
  faint: "#8A8A8A",
  line: "#E5E5E5",
  /** The bright accent: buttons and highlights on black. Text on it is black. */
  lime: v("accent", "#FF3B3B"),
  /** The deeper accent: readable as text on white. */
  red: v("hot", "#E11D24"),
  track: "#E8E8E8",
  setDone: "#F0F0F0",
  setNext: v("accent-tint", "#FFE5E5"),
  orange: v("hot-deep", "#C8141B"),
  greenLabel: v("hot", "#E11D24"),
  deficit: "#0E0E0E",
  surplus: v("hot", "#E11D24"),
  board: "#161616",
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
  { id: "red", name: "GymCat Red", line: "Red, white and black. The house colours.", accent: "#FF3B3B", accentTint: "#FFE5E5", hot: "#E11D24", hotDeep: "#C8141B", tile: "#0E0E0E", mark: "#FF3B3B" },
  { id: "lime-classic", name: "Lime", line: "The first GymCat look. Lime on gym-floor black.", accent: "#D4F084", accentTint: "#E1E6D4", hot: "#D94B25", hotDeep: "#C45A24", tile: "#20231F", mark: "#D4F084" },
  { id: "blueprint", name: "Blueprint", line: "The mark as drawn, on blue grid paper.", accent: "#A9C8FF", accentTint: "#DDE6F5", hot: "#2F5BEA", hotDeep: "#2448B8", tile: "#2F5BEA", mark: "#FFFFFF" },
  { id: "chalk", name: "Chalk", line: "GymCat, pressed into gym chalk.", accent: "#FFFFFF", accentTint: "#E8E7E1", hot: "#3B3E38", hotDeep: "#20231F", tile: "#F4F3EE", mark: "#20231F" },
  { id: "kettlebell", name: "Kettlebell", line: "Cast iron, with the mark in gold.", accent: "#F2C14E", accentTint: "#F1E6C8", hot: "#C45A24", hotDeep: "#9E4519", tile: "#2A2B28", mark: "#F2C14E" },
  { id: "titanium", name: "Titanium", line: "A white mark on brushed grey.", accent: "#D6DADF", accentTint: "#E3E6E9", hot: "#4A5562", hotDeep: "#343C46", tile: "#8D949C", mark: "#FFFFFF" },
  { id: "ember", name: "Ember", line: "Warm-up colours. Peach on charcoal.", accent: "#FFB38A", accentTint: "#F6E0D3", hot: "#D94B25", hotDeep: "#B23A1B", tile: "#2B2321", mark: "#FFB38A" },
];

export const themeById = (id: string) => themes.find((t) => t.id === id) ?? themes[0];
