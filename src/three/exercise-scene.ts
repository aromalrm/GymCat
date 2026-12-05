import * as THREE from "three";
import type { Exercise } from "../data/exercises";
import {
  barbell,
  cableHandle,
  cableLine,
  cableTower,
  dipStation,
  dumbbell,
  flatBench,
  pullupBar,
  seat,
  setLine,
  smithRack,
} from "./equipment";
import { buildMannequin, lerpPose, type Muscle } from "./mannequin";

export type ExerciseScene = {
  setPlaying: (v: boolean) => void;
  setHot: (hex: string) => void;
  dispose: () => void;
};

const SOLE = 0.0;

function floorTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,255,255,0.16)");
  grad.addColorStop(0.6, "rgba(255,255,255,0.05)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function createExerciseScene(host: HTMLElement, ex: Exercise, hot: string): ExerciseScene {
  const m = ex.motion;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none;cursor:grab;outline:none";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3d38, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2.5, 4.5, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -2.5;
  key.shadow.camera.right = key.shadow.camera.top = 2.5;
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd0ff, 1.0);
  rim.position.set(-3, 2.5, -3);
  scene.add(rim);

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2;
  scene.add(glow);
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.35 }));
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = 0.001;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);
  const grid = new THREE.GridHelper(4, 16, 0x4a4d47, 0x353833);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.35;
  scene.add(grid);

  const fig = buildMannequin();
  scene.add(fig.root);

  // --- Muscle colours
  const hotColor = new THREE.Color(hot);
  const base = new THREE.Color(0xd8d9de);
  const primary = new Set<Muscle>(ex.primary);
  const secondary = new Set<Muscle>(ex.secondary);
  const paint = (pulse: number) => {
    for (const [name, meshes] of Object.entries(fig.muscles) as [Muscle, THREE.Mesh[]][]) {
      for (const mesh of meshes) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (primary.has(name)) {
          mat.color.copy(hotColor);
          mat.emissive.copy(hotColor).multiplyScalar(0.25 + 0.25 * pulse);
        } else if (secondary.has(name)) {
          mat.color.copy(base).lerp(hotColor, 0.45);
          mat.emissive.setRGB(0, 0, 0);
        } else {
          mat.color.copy(base);
          mat.emissive.setRGB(0, 0, 0);
        }
      }
    }
  };
  paint(0);

  // --- Anchoring: keep feet or hands planted while the pose changes
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const worldOf = (o: THREE.Object3D, out: THREE.Vector3) => o.getWorldPosition(out);
  const anchorPoint = (out: THREE.Vector3) => {
    if (m.anchor === "feet") return worldOf(fig.feet.L, out).add(worldOf(fig.feet.R, tmp2)).multiplyScalar(0.5);
    if (m.anchor === "footL") return worldOf(fig.feet.L, out);
    return worldOf(fig.hands.L, out).add(worldOf(fig.hands.R, tmp2)).multiplyScalar(0.5);
  };

  fig.apply(m.a);
  fig.root.updateMatrixWorld(true);
  const ref = new THREE.Vector3();
  if (m.anchor === "feet" || m.anchor === "footL") {
    anchorPoint(ref);
    ref.set(0, SOLE, 0);
  } else if (m.anchor === "hands") {
    anchorPoint(ref);
  }

  const place = (phase: number) => {
    fig.apply(lerpPose(m.a, m.b, phase));
    fig.root.updateMatrixWorld(true);
    if (m.anchor !== "none") {
      anchorPoint(tmp);
      fig.root.position.add(ref.clone().sub(tmp));
      fig.root.updateMatrixWorld(true);
    }
  };

  // --- Implement & fixtures (placed from the start pose)
  place(0);
  const handL = worldOf(fig.hands.L, new THREE.Vector3());
  const handR = worldOf(fig.hands.R, new THREE.Vector3());
  const handsMid = handL.clone().add(handR).multiplyScalar(0.5);

  let implement: THREE.Object3D | null = null;
  let implement2: THREE.Object3D | null = null;
  if (m.implement === "barbell") implement = barbell();
  if (m.implement === "dumbbells") {
    implement = dumbbell();
    implement2 = dumbbell();
  }
  if (m.implement === "dumbbell") implement = dumbbell();
  if (m.implement === "handle") implement = cableHandle();
  if (implement) scene.add(implement);
  if (implement2) scene.add(implement2);

  const fixtures = new THREE.Group();
  scene.add(fixtures);
  let pulley: THREE.Vector3 | null = null;
  const towerZ = Math.max(0.75, handsMid.z + 0.55);
  for (const f of m.fixtures ?? []) {
    if (f === "bench") {
      const b = flatBench(1.3, 0.45);
      b.position.z = -0.4;
      fixtures.add(b);
    }
    if (f === "rearBench") {
      const foot = worldOf(fig.feet.R, new THREE.Vector3());
      const top = Math.max(0.3, foot.y + 0.03);
      const b = flatBench(0.55, top);
      b.position.set(foot.x, 0, foot.z - 0.05);
      fixtures.add(b);
    }
    if (f === "rack") fixtures.add(smithRack(m.hold === "back" ? -0.05 : handsMid.z));
    if (f === "towerLow" || f === "towerHigh") {
      const t = cableTower(towerZ, f === "towerLow" ? 0.25 : 2.15);
      fixtures.add(t.group);
      pulley = t.pulley;
    }
    if (f === "dip") fixtures.add(dipStation(handL, handR));
    if (f === "pullup") fixtures.add(pullupBar(handsMid));
    if (f === "seat") fixtures.add(seat(0.45));
    if (f === "seatLow") {
      const s = seat(0.34, 0.5);
      s.position.z = -0.05;
      fixtures.add(s);
    }
  }
  const cable = pulley ? cableLine() : null;
  if (cable) scene.add(cable);
  const railXZ = new THREE.Vector2();
  let railsSet = false;

  const placeImplement = () => {
    if (!implement) return;
    const L = worldOf(fig.hands.L, tmp);
    const R = worldOf(fig.hands.R, tmp2);
    if (m.implement === "dumbbells" && implement2) {
      implement.position.copy(L);
      implement2.position.copy(R);
      // Dumbbell handles run across the palm: align with each hand's local X axis.
      implement.quaternion.copy(fig.hands.L.getWorldQuaternion(new THREE.Quaternion()));
      implement2.quaternion.copy(fig.hands.R.getWorldQuaternion(new THREE.Quaternion()));
      return;
    }
    if (m.hold === "back") worldOf(fig.backAnchor, implement.position);
    else if (m.hold === "chest") {
      worldOf(fig.chestAnchor, implement.position);
      implement.rotation.set(0, 0, Math.PI / 2);
    } else implement.position.copy(L).add(R).multiplyScalar(0.5);
    if (m.implement === "barbell" && m.hold === "hands") implement.position.y = Math.max(implement.position.y, 0.2);
    if (m.rails) {
      if (!railsSet) {
        railXZ.set(implement.position.x, implement.position.z);
        railsSet = true;
      }
      implement.position.x = railXZ.x;
      implement.position.z = railXZ.y;
    }
    if (cable && pulley) setLine(cable, pulley, implement.position);
  };
  placeImplement();

  // --- Camera framing
  // Frame the body (and what it holds) across the whole rep, not the surrounding equipment.
  const box = new THREE.Box3();
  for (const ph of [0, 0.5, 1]) {
    place(ph);
    box.expandByObject(fig.root);
  }
  place(0);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const radius = Math.max(size.y, Math.hypot(size.x, size.z) * 0.8) * 0.47 + 0.15;
  let yaw = m.yaw ?? 0.8;
  let pitch = 0.22;
  const target = new THREE.Vector3(center.x, Math.max(0.75, center.y), center.z);
  let dist = 2;

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const fit = radius / Math.sin(fov / 2);
    dist = camera.aspect < 1 ? fit / camera.aspect : fit;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // --- Drag to orbit
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let idleSince = performance.now();
  const el = renderer.domElement;
  const down = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    yaw -= (e.clientX - lastX) * 0.008;
    pitch = THREE.MathUtils.clamp(pitch + (e.clientY - lastY) * 0.006, -0.1, 1.1);
    lastX = e.clientX;
    lastY = e.clientY;
    idleSince = performance.now();
  };
  const up = (e: PointerEvent) => {
    dragging = false;
    idleSince = performance.now();
    el.style.cursor = "grab";
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);

  // --- Loop
  let playing = true;
  let clock = 0;
  let last = performance.now();
  let raf = 0;
  const tempo = m.tempo ?? 2.5;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (playing) clock += dt;
    const phase = (1 - Math.cos((clock / tempo) * Math.PI * 2)) / 2;
    place(phase);
    placeImplement();
    paint(phase);
    if (!dragging && now - idleSince > 4000) yaw += dt * 0.15;
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      target.y + Math.sin(pitch) * dist,
      target.z + Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    camera.lookAt(target);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    setPlaying: (v) => {
      playing = v;
    },
    setHot: (hex) => {
      hotColor.set(hex);
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      el.remove();
    },
  };
}
