import { useEffect, useRef, type ComponentRef } from "react";
import { Platform, View } from "react-native";
import type { FoodCloud, FoodShape } from "../three/food-cloud";

/** Food item drawn as a rotating cloud of points; morphs when `shape` changes. */
export function FoodParticles({ shape, height = 300 }: { shape: FoodShape; height?: number }) {
  const host = useRef<ComponentRef<typeof View>>(null);
  const cloud = useRef<FoodCloud | null>(null);
  const latest = useRef(shape);
  latest.current = shape;

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = host.current as unknown as HTMLElement | null;
    if (!el) return;
    let cancelled = false;
    import("../three/food-cloud").then(({ createFoodCloud }) => {
      if (!cancelled) cloud.current = createFoodCloud(el, latest.current);
    });
    return () => {
      cancelled = true;
      cloud.current?.dispose();
      cloud.current = null;
    };
  }, []);

  useEffect(() => cloud.current?.show(shape), [shape]);

  return <View ref={host} style={{ height, width: "100%" }} />;
}
