import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type { Exercise } from "../data/exercises";
import { usePrefs } from "../lib/prefs";
import type { ChalkScene } from "../three/chalk";
import { colors, font } from "../theme";

/** Rotatable chalkboard demo of an exercise. Web only; native shows a note. */
export function ExerciseViewer({ exercise, height = 380 }: { exercise: Exercise; height?: number }) {
  const host = useRef<ComponentRef<typeof View>>(null);
  const scene = useRef<ChalkScene | null>(null);
  const [playing, setPlaying] = useState(true);
  const { theme } = usePrefs();

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = host.current as unknown as HTMLElement | null;
    if (!el) return;
    let cancelled = false;
    import("../three/chalk").then(({ createChalkScene }) => {
      if (cancelled) return;
      scene.current = createChalkScene(el, exercise, theme.hot);
    });
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
    // The scene is rebuilt per exercise; colour and play state are pushed in below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);

  useEffect(() => scene.current?.setHot(theme.hot), [theme.hot]);
  useEffect(() => scene.current?.setPlaying(playing), [playing]);

  return (
    <View style={[styles.wrap, { height }]}>
      {Platform.OS === "web" ? (
        <View ref={host} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={styles.native}>
          <Text style={styles.nativeText}>The chalkboard demo is available on the web app.</Text>
        </View>
      )}
      <View style={styles.hud} pointerEvents="box-none">
        <Text style={styles.hint}>Drag to rotate</Text>
        <Pressable style={styles.play} onPress={() => setPlaying((v) => !v)} accessibilityRole="button" accessibilityLabel={playing ? "Pause demo" : "Play demo"}>
          <Text style={styles.playText}>{playing ? "Pause" : "Play"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: "#161616", borderRadius: 18, overflow: "hidden", position: "relative" },
  native: { flex: 1, alignItems: "center", justifyContent: "center" },
  nativeText: { fontFamily: font, color: "#BDBDBD" },
  hud: { position: "absolute", left: 14, right: 14, bottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  hint: { fontFamily: "Caveat, cursive", fontSize: 17, color: "rgba(242,240,232,0.6)" },
  play: { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  playText: { fontFamily: font, fontSize: 12, fontWeight: "600", color: "#fff" },
});
