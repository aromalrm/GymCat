import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type { Exercise } from "../data/exercises";
import { usePrefs } from "../lib/prefs";
import type { ExerciseScene } from "../three/exercise-scene";
import { colors, font } from "../theme";

/** Rotatable 3D demo of an exercise. Web only; native shows a note. */
export function ExerciseViewer({ exercise, height = 380 }: { exercise: Exercise; height?: number }) {
  const host = useRef<ComponentRef<typeof View>>(null);
  const scene = useRef<ExerciseScene | null>(null);
  const [playing, setPlaying] = useState(true);
  const { theme } = usePrefs();

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = host.current as unknown as HTMLElement | null;
    if (!el) return;
    let cancelled = false;
    import("../three/exercise-scene").then(({ createExerciseScene }) => {
      if (cancelled) return;
      scene.current = createExerciseScene(el, exercise, theme.hot);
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
          <Text style={styles.nativeText}>3D demo is available on the web app.</Text>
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
  wrap: { backgroundColor: colors.dark, borderRadius: 18, overflow: "hidden", position: "relative" },
  native: { flex: 1, alignItems: "center", justifyContent: "center" },
  nativeText: { fontFamily: font, color: "#C9CDC4" },
  hud: { position: "absolute", left: 14, right: 14, bottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  hint: { fontFamily: font, fontSize: 12, color: "#8C9088" },
  play: { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  playText: { fontFamily: font, fontSize: 12, fontWeight: "600", color: "#fff" },
});
