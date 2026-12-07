import * as THREE from "three";
import { muscleLabel, type Exercise } from "../data/exercises";
import { buildSkeleton, lerpPose, type Mark, type Muscle, type Skeleton } from "./mannequin";

/*
 * Chalkboard renderer. The skeleton is posed in 3D (three.js maths only, no WebGL),
 * then every limb, prop and note is hand-drawn on a 2D canvas: wobbly chalk strokes
 * that "boil" a few times a second, red-chalk hatching on the working muscles and
 * coach-style labels.
 */

type V3 = THREE.Vector3;
type Shape = { pts: V3[]; closed?: boolean; fill?: boolean };

const SLATE = "#27302B";
const CHALK = "rgba(242,240,232,";
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------------------
// Sketch kit: equipment as 3D polylines

function circle(c: V3, r: number, axis: V3, n = 22): Shape {
  const a = Math.abs(axis.y) < 0.9 ? v(0, 1, 0) : v(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(axis, a).normalize();
  const w = new THREE.Vector3().crossVectors(axis, u).normalize();
  const pts: V3[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    pts.push(c.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r));
  }
  return { pts, closed: true, fill: true };
}

const line = (a: V3, b: V3): Shape => ({ pts: [a, b] });

function box(w: number, h: number, d: number, x: number, y: number, z: number): Shape[] {
  const X = [x - w / 2, x + w / 2];
  const Y = [y - h / 2, y + h / 2];
  const Z = [z - d / 2, z + d / 2];
  const out: Shape[] = [];
  for (const yy of Y) out.push({ pts: [v(X[0], yy, Z[0]), v(X[1], yy, Z[0]), v(X[1], yy, Z[1]), v(X[0], yy, Z[1])], closed: true });
  for (const xx of X) for (const zz of Z) out.push(line(v(xx, Y[0], zz), v(xx, Y[1], zz)));
  return out;
}

function bench(len: number, height: number, cx: number, cz: number): Shape[] {
  const out = box(0.3, 0.07, len, cx, height - 0.035, cz);
  for (const dz of [-len / 2 + 0.12, len / 2 - 0.12]) {
    out.push(line(v(cx, 0, cz + dz), v(cx, height - 0.07, cz + dz)));
    out.push(line(v(cx - 0.17, 0, cz + dz), v(cx + 0.17, 0, cz + dz)));
  }
  return out;
}

function seat(height: number, depth: number, cz: number): Shape[] {
  return [...box(0.36, 0.07, depth, 0, height - 0.035, cz), line(v(0, 0, cz), v(0, height - 0.07, cz)), line(v(-0.2, 0, cz), v(0.2, 0, cz))];
}

function smithRack(cz: number): Shape[] {
  const h = 2.2;
  const out: Shape[] = [];
  for (const x of [-0.78, 0.78]) {
    for (const z of [-0.4, 0.4]) out.push(line(v(x, 0, cz + z), v(x, h, cz + z)));
    out.push(line(v(x, h, cz - 0.4), v(x, h, cz + 0.4)));
    out.push(line(v(x, 0, cz - 0.4), v(x, 0, cz + 0.4)));
    out.push(line(v(x * 0.92, 0.05, cz), v(x * 0.92, h - 0.05, cz)));
  }
  out.push(line(v(-0.78, h, cz - 0.4), v(0.78, h, cz - 0.4)), line(v(-0.78, h, cz + 0.4), v(0.78, h, cz + 0.4)));
  return out;
}

function cableTower(z: number, pulleyY: number): { shapes: Shape[]; pulley: V3 } {
  const h = 2.25;
  const shapes: Shape[] = [line(v(-0.12, 0, z), v(-0.12, h, z)), line(v(0.12, 0, z), v(0.12, h, z)), line(v(-0.16, h, z), v(0.16, h, z)), ...box(0.2, 0.45, 0.12, 0, 0.3, z), line(v(-0.25, 0, z), v(0.25, 0, z))];
  for (let i = 1; i < 6; i++) shapes.push(line(v(-0.1, 0.08 + i * 0.07, z + 0.061), v(0.1, 0.08 + i * 0.07, z + 0.061)));
  const pulley = v(0, pulleyY, z - 0.08);
  shapes.push(circle(pulley, 0.05, v(1, 0, 0), 12));
  return { shapes, pulley };
}

function dipStation(L: V3, R: V3): Shape[] {
  const out: Shape[] = [];
  for (const p of [L, R]) {
    out.push(line(v(p.x, p.y - 0.03, p.z - 0.25), v(p.x, p.y - 0.03, p.z + 0.35)));
    for (const dz of [-0.2, 0.3]) out.push(line(v(p.x, 0, p.z + dz), v(p.x, p.y - 0.03, p.z + dz)));
  }
  out.push(line(v(L.x, L.y * 0.35, L.z + 0.3), v(R.x, R.y * 0.35, R.z + 0.3)));
  return out;
}

function pullupBar(c: V3): Shape[] {
  const y = c.y + 0.03;
  return [line(v(-0.8, y, c.z), v(0.8, y, c.z)), line(v(-0.8, 0, c.z), v(-0.8, y + 0.1, c.z)), line(v(0.8, 0, c.z), v(0.8, y + 0.1, c.z))];
}

function barbellShapes(c: V3): Shape[] {
  const X = v(1, 0, 0);
  const out: Shape[] = [line(c.clone().addScaledVector(X, -0.95), c.clone().addScaledVector(X, 0.95))];
  for (const s of [-1, 1]) {
    out.push(circle(c.clone().addScaledVector(X, 0.72 * s), 0.2, X));
    out.push(circle(c.clone().addScaledVector(X, 0.8 * s), 0.15, X, 18));
  }
  return out;
}

function dumbbellShapes(c: V3, axis: V3): Shape[] {
  return [line(c.clone().addScaledVector(axis, -0.16), c.clone().addScaledVector(axis, 0.16)), circle(c.clone().addScaledVector(axis, -0.12), 0.065, axis, 14), circle(c.clone().addScaledVector(axis, 0.12), 0.065, axis, 14)];
}

// ---------------------------------------------------------------------------
// Rig: poses the skeleton for an exercise and keeps track of its props

type Segment = { a: Mark; b: Mark; r: number; muscles: Muscle[]; key: string };

const SEGMENTS: Segment[] = [
  { key: "pelvis", a: "hipL", b: "hipR", r: 0.1, muscles: ["glutes"] },
  { key: "abdomen", a: "pelvis", b: "spineTop", r: 0.12, muscles: ["abs"] },
  { key: "chest", a: "spineTop", b: "neckBase", r: 0.155, muscles: ["chest", "back"] },
  { key: "neck", a: "neckBase", b: "head", r: 0.04, muscles: [] },
  { key: "thighL", a: "hipL", b: "kneeL", r: 0.072, muscles: ["quads", "hamstrings"] },
  { key: "thighR", a: "hipR", b: "kneeR", r: 0.072, muscles: ["quads", "hamstrings"] },
  { key: "shinL", a: "kneeL", b: "ankleL", r: 0.052, muscles: ["calves"] },
  { key: "shinR", a: "kneeR", b: "ankleR", r: 0.052, muscles: ["calves"] },
  { key: "footL", a: "ankleL", b: "toeL", r: 0.034, muscles: [] },
  { key: "footR", a: "ankleR", b: "toeR", r: 0.034, muscles: [] },
  { key: "shoulderL", a: "shoulderL", b: "shoulderL", r: 0.066, muscles: ["shoulders"] },
  { key: "shoulderR", a: "shoulderR", b: "shoulderR", r: 0.066, muscles: ["shoulders"] },
  { key: "upperArmL", a: "shoulderL", b: "elbowL", r: 0.048, muscles: ["biceps", "triceps"] },
  { key: "upperArmR", a: "shoulderR", b: "elbowR", r: 0.048, muscles: ["biceps", "triceps"] },
  { key: "forearmL", a: "elbowL", b: "handL", r: 0.042, muscles: ["forearms"] },
  { key: "forearmR", a: "elbowR", b: "handR", r: 0.042, muscles: ["forearms"] },
];

const LABEL_AT: Record<Muscle, string> = {
  chest: "chest",
  back: "chest",
  shoulders: "shoulderL",
  biceps: "upperArmL",
  triceps: "upperArmL",
  forearms: "forearmL",
  abs: "abdomen",
  glutes: "pelvis",
  quads: "thighL",
  hamstrings: "thighL",
  calves: "shinL",
};

export type Rig = {
  ex: Exercise;
  skel: Skeleton;
  place: (phase: number) => void;
  fixtures: Shape[];
  implement: () => { shapes: Shape[]; center: V3 } | null;
  pulley: V3 | null;
  path: V3[];
  target: V3;
  radius: number;
};

export function buildRig(ex: Exercise): Rig {
  const m = ex.motion;
  const skel = buildSkeleton();
  const mk = skel.marks;
  const w = (o: THREE.Object3D, out = new THREE.Vector3()) => o.getWorldPosition(out);
  const t1 = new THREE.Vector3();
  const t2 = new THREE.Vector3();

  const anchorPoint = (out: V3) => {
    if (m.anchor === "feet") return w(mk.soleL, out).add(w(mk.soleR, t2)).multiplyScalar(0.5);
    if (m.anchor === "footL") return w(mk.soleL, out);
    return w(mk.handL, out).add(w(mk.handR, t2)).multiplyScalar(0.5);
  };

  skel.apply(m.a);
  skel.root.updateMatrixWorld(true);
  const ref = new THREE.Vector3();
  if (m.anchor === "hands") anchorPoint(ref);

  const place = (phase: number) => {
    skel.apply(lerpPose(m.a, m.b, phase));
    skel.root.updateMatrixWorld(true);
    if (m.anchor !== "none") {
      anchorPoint(t1);
      skel.root.position.add(ref.clone().sub(t1));
      skel.root.updateMatrixWorld(true);
    }
  };

  place(0);
  const handL = w(mk.handL);
  const handR = w(mk.handR);
  const handsMid = handL.clone().add(handR).multiplyScalar(0.5);

  const fixtures: Shape[] = [];
  let pulley: V3 | null = null;
  for (const f of m.fixtures ?? []) {
    if (f === "bench") fixtures.push(...bench(1.3, 0.45, 0, -0.4));
    if (f === "rearBench") {
      const foot = w(mk.soleR);
      fixtures.push(...bench(0.55, Math.max(0.3, foot.y + 0.03), foot.x, foot.z - 0.05));
    }
    if (f === "rack") fixtures.push(...smithRack(m.hold === "back" ? -0.05 : handsMid.z));
    if (f === "towerLow" || f === "towerHigh") {
      const t = cableTower(Math.max(0.75, handsMid.z + 0.55), f === "towerLow" ? 0.25 : 2.15);
      fixtures.push(...t.shapes);
      pulley = t.pulley;
    }
    if (f === "dip") fixtures.push(...dipStation(handL, handR));
    if (f === "pullup") fixtures.push(...pullupBar(handsMid));
    if (f === "seat") fixtures.push(...seat(0.45, 0.4, 0));
    if (f === "seatLow") fixtures.push(...seat(0.34, 0.5, -0.05));
  }

  let railXZ: THREE.Vector2 | null = null;
  const implement = () => {
    if (!m.implement) return null;
    const L = w(mk.handL, t1);
    const R = w(mk.handR, t2);
    if (m.implement === "dumbbells") {
      const ax = (o: THREE.Object3D) => v(1, 0, 0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));
      return { shapes: [...dumbbellShapes(L.clone(), ax(mk.handL)), ...dumbbellShapes(R.clone(), ax(mk.handR))], center: L.clone().add(R).multiplyScalar(0.5) };
    }
    const c = new THREE.Vector3();
    if (m.hold === "back") w(mk.backAnchor, c);
    else if (m.hold === "chest") w(mk.chestAnchor, c);
    else c.copy(L).add(R).multiplyScalar(0.5);
    if (m.implement === "barbell" && m.hold === "hands") c.y = Math.max(c.y, 0.2);
    if (m.rails) {
      railXZ ??= new THREE.Vector2(c.x, c.z);
      c.x = railXZ.x;
      c.z = railXZ.y;
    }
    if (m.implement === "dumbbell") return { shapes: dumbbellShapes(c, v(0, 1, 0)), center: c };
    if (m.implement === "handle") return { shapes: [line(c.clone().add(v(-0.21, 0, 0)), c.clone().add(v(0.21, 0, 0)))], center: c };
    return { shapes: barbellShapes(c), center: c };
  };

  // Range of motion: whatever travels most (the weight, or the body on fixed bars).
  const track = () => {
    if (m.anchor === "hands") return w(mk.spineTop);
    const imp = implement();
    if (imp) return imp.center.clone();
    if (ex.id === "calf-raise") return w(mk.head);
    return w(mk.handL).add(w(mk.handR)).multiplyScalar(0.5);
  };
  const path: V3[] = [];
  const box = new THREE.Box3();
  for (let i = 0; i <= 12; i++) {
    place(i / 12);
    path.push(track());
    for (const k of Object.keys(mk) as Mark[]) box.expandByPoint(w(mk[k]));
  }
  railXZ = null;
  place(0);
  if (path[0].distanceTo(path[path.length - 1]) < 0.12) path.length = 0;

  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  return {
    ex,
    skel,
    place,
    fixtures,
    implement,
    pulley,
    path,
    target: v(center.x, Math.max(0.7, center.y), center.z),
    radius: Math.max(size.y, Math.hypot(size.x, size.z) * 0.8) * 0.5 + 0.25,
  };
}

// ---------------------------------------------------------------------------
// Drawing

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type P = { x: number; y: number };

/** A hand-drawn stroke: wobbles, doubles up and occasionally skips like chalk does. */
function chalkPath(ctx: CanvasRenderingContext2D, pts: P[], closed: boolean, seed: number, dpr: number, alpha = 0.92, width = 2.3) {
  if (pts.length < 2) return;
  const all = closed ? [...pts, pts[0]] : pts;
  for (let pass = 0; pass < 2; pass++) {
    const r = rng(seed * 7 + pass * 101);
    const amp = (pass ? 1.6 : 1.1) * dpr;
    const ox = (r() - 0.5) * 1.4 * dpr;
    const oy = (r() - 0.5) * 1.4 * dpr;
    ctx.lineWidth = (pass ? width * 0.55 : width) * dpr;
    ctx.strokeStyle = `${CHALK}${pass ? alpha * 0.55 : alpha})`;
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i < all.length - 1; i++) {
      const a = all[i];
      const b = all[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const n = Math.max(1, Math.round(len / (13 * dpr)));
      const nx = -(b.y - a.y) / (len || 1);
      const ny = (b.x - a.x) / (len || 1);
      for (let k = 0; k <= n; k++) {
        if (k === 0 && i > 0) continue;
        const t = k / n;
        const j = (r() - 0.5) * amp;
        const x = a.x + (b.x - a.x) * t + nx * j + ox;
        const y = a.y + (b.y - a.y) * t + ny * j + oy;
        if (r() < 0.035) {
          pen = false;
          continue;
        }
        if (pen) ctx.lineTo(x, y);
        else {
          ctx.moveTo(x, y);
          pen = true;
        }
      }
    }
    ctx.stroke();
  }
}

function tracePath(ctx: CanvasRenderingContext2D, pts: P[]) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
}

function capsule(a: P, b: P, r: number): P[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy);
  const pts: P[] = [];
  if (L < r * 0.15) {
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      pts.push({ x: (a.x + b.x) / 2 + Math.cos(t) * r, y: (a.y + b.y) / 2 + Math.sin(t) * r });
    }
    return pts;
  }
  const th = Math.atan2(dy, dx);
  for (let i = 0; i <= 7; i++) {
    const t = th - Math.PI / 2 + (i / 7) * Math.PI;
    pts.push({ x: b.x + Math.cos(t) * r, y: b.y + Math.sin(t) * r });
  }
  for (let i = 0; i <= 7; i++) {
    const t = th + Math.PI / 2 + (i / 7) * Math.PI;
    pts.push({ x: a.x + Math.cos(t) * r, y: a.y + Math.sin(t) * r });
  }
  return pts;
}

function hatch(ctx: CanvasRenderingContext2D, outline: P[], color: string, gap: number, seed: number, dpr: number) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of outline) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  ctx.save();
  tracePath(ctx, outline);
  ctx.clip();
  const r = rng(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8 * dpr;
  ctx.beginPath();
  const span = x1 - x0 + (y1 - y0);
  for (let s = 0; s < span; s += gap * dpr) {
    const j = (r() - 0.5) * 2 * dpr;
    ctx.moveTo(x0 + s + j, y0 - 2);
    ctx.lineTo(x0 + s - (y1 - y0) - 4 + j, y1 + 2);
  }
  ctx.stroke();
  ctx.restore();
}

function arrowHead(ctx: CanvasRenderingContext2D, tip: P, from: P, size: number) {
  const th = Math.atan2(tip.y - from.y, tip.x - from.x);
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x - Math.cos(th + s * 0.5) * size, tip.y - Math.sin(th + s * 0.5) * size);
  }
  ctx.stroke();
}

export type Surfaces = { bg: HTMLCanvasElement; layer: HTMLCanvasElement; grain: CanvasPattern | null };

/** Slate background with eraser smudges and ghosts of old notes. */
function paintSlate(c: HTMLCanvasElement, dpr: number, transparent: boolean) {
  const g = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  g.clearRect(0, 0, W, H);
  if (transparent) return;
  g.fillStyle = SLATE;
  g.fillRect(0, 0, W, H);
  const r = rng(W * 31 + H);
  const big = Math.max(W, H);
  for (let i = 0; i < 22; i++) {
    const x = r() * W;
    const y = r() * H;
    const rad = (0.05 + r() * 0.16) * big;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, "rgba(255,255,255,0.045)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.strokeStyle = "rgba(255,255,255,0.035)";
  g.lineWidth = Math.max(4, big * 0.02);
  g.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    const y = r() * H;
    g.moveTo(r() * W * 0.3, y);
    g.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 80 * dpr, W * 0.6, y + (r() - 0.5) * 80 * dpr, W * (0.6 + r() * 0.4), y + (r() - 0.5) * 60 * dpr);
    g.stroke();
  }
  for (let i = 0; i < (W * H) / 900; i++) {
    g.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
    g.fillRect(r() * W, r() * H, dpr, dpr);
  }
}

function grainPattern(ctx: CanvasRenderingContext2D) {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d")!;
  const img = g.createImageData(96, 96);
  const r = rng(7);
  for (let i = 0; i < 96 * 96; i++) img.data[i * 4 + 3] = r() < 0.3 ? 60 + r() * 195 : 0;
  g.putImageData(img, 0, 0);
  return ctx.createPattern(c, "repeat");
}

export function makeSurfaces(W: number, H: number, dpr: number, transparent = false): Surfaces {
  const bg = document.createElement("canvas");
  bg.width = W;
  bg.height = H;
  paintSlate(bg, dpr, transparent);
  const layer = document.createElement("canvas");
  layer.width = W;
  layer.height = H;
  return { bg, layer, grain: grainPattern(layer.getContext("2d")!) };
}

export type View = { yaw: number; pitch: number; zoom?: number };

export type DrawOpts = {
  hot: string;
  boil: number;
  labels: boolean;
  path: boolean;
  dpr: number;
  /** -1 or 1 while animating, so the range arrow points the way the weight moves. */
  direction?: number;
};

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

/** Draws one frame of a posed rig onto ctx. Call rig.place() first. */
export function drawRig(ctx: CanvasRenderingContext2D, rig: Rig, view: View, s: Surfaces, o: DrawOpts) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const { dpr } = o;
  camera.aspect = W / H;
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const fit = rig.radius / Math.sin(fov / 2);
  const dist = (camera.aspect < 1 ? fit / camera.aspect : fit) * (view.zoom ?? 1);
  const t = rig.target;
  camera.position.set(t.x + Math.sin(view.yaw) * Math.cos(view.pitch) * dist, t.y + Math.sin(view.pitch) * dist, t.z + Math.cos(view.yaw) * Math.cos(view.pitch) * dist);
  camera.lookAt(t);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const focal = H / 2 / Math.tan(fov / 2);
  const tmp = new THREE.Vector3();
  const proj = (p: V3): P & { z: number } => {
    tmp.copy(p).project(camera);
    const z = p.clone().applyMatrix4(camera.matrixWorldInverse).z;
    return { x: ((tmp.x + 1) / 2) * W, y: ((1 - tmp.y) / 2) * H, z };
  };
  const rpx = (r: number, z: number) => (r * focal) / Math.max(0.2, -z);

  const hot = new THREE.Color(o.hot).lerp(new THREE.Color("#ffffff"), 0.22);
  const hotChalk = (a: number) => `rgba(${Math.round(hot.r * 255)},${Math.round(hot.g * 255)},${Math.round(hot.b * 255)},${a})`;

  const L = s.layer.getContext("2d")!;
  L.clearRect(0, 0, W, H);
  L.lineCap = "round";
  L.lineJoin = "round";
  const boil = o.boil;

  // Floor: a rough circle and a scribble of shadow under the feet.
  const floor: P[] = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    floor.push(proj(v(t.x + Math.cos(a) * 0.85, 0, t.z + Math.sin(a) * 0.85)));
  }
  chalkPath(L, floor, true, 11 + boil, dpr, 0.28, 2);

  // Fixtures, drawn faint so the figure reads first.
  rig.fixtures.forEach((f, i) => {
    const pts = f.pts.map(proj);
    if (f.fill) {
      L.fillStyle = SLATE;
      tracePath(L, pts);
      L.fill();
    }
    chalkPath(L, pts, !!f.closed, 300 + i * 13 + boil, dpr, 0.5, 2);
  });

  const w = (k: Mark) => rig.skel.marks[k].getWorldPosition(new THREE.Vector3());
  const primary = new Set(rig.ex.primary);
  const secondary = new Set(rig.ex.secondary);

  type Item = { z: number; draw: () => void };
  const items: Item[] = [];
  const outlines: Record<string, P[]> = {};

  SEGMENTS.forEach((seg, i) => {
    const a = proj(w(seg.a));
    const b = proj(w(seg.b));
    const z = (a.z + b.z) / 2;
    const outline = capsule(a, b, rpx(seg.r, z));
    outlines[seg.key] = outline;
    const isPrimary = seg.muscles.some((m) => primary.has(m));
    const isSecondary = !isPrimary && seg.muscles.some((m) => secondary.has(m));
    items.push({
      z,
      draw: () => {
        L.fillStyle = SLATE;
        tracePath(L, outline);
        L.fill();
        if (isPrimary) hatch(L, outline, hotChalk(0.9), 4.2, 50 + i + boil, dpr);
        else if (isSecondary) hatch(L, outline, hotChalk(0.45), 8, 50 + i + boil, dpr);
        chalkPath(L, outline, true, 100 + i * 17 + boil, dpr);
      },
    });
  });

  // Head with cat ears, eyes when it faces us, and a tail.
  const head = proj(w("head"));
  const headR = rpx(0.105, head.z);
  items.push({
    z: head.z,
    draw: () => {
      for (const k of ["L", "R"] as const) {
        const ear = [proj(w(`ear${k}A`)), proj(w(`ear${k}Tip`)), proj(w(`ear${k}B`))];
        L.fillStyle = SLATE;
        tracePath(L, ear);
        L.fill();
        chalkPath(L, ear, true, 500 + (k === "L" ? 1 : 2) + boil, dpr);
      }
      const ring = capsule(head, head, headR);
      L.fillStyle = SLATE;
      tracePath(L, ring);
      L.fill();
      chalkPath(L, ring, true, 520 + boil, dpr);
      const hd = rig.skel.marks.head;
      const fwd = v(0, 0, 1).applyQuaternion(hd.getWorldQuaternion(new THREE.Quaternion()));
      const toCam = camera.position.clone().sub(w("head")).normalize();
      if (fwd.dot(toCam) > 0.25) {
        L.fillStyle = `${CHALK}0.95)`;
        for (const s2 of [-1, 1]) {
          const e = proj(hd.localToWorld(v(0.038 * s2, 0.01, 0.09)));
          L.beginPath();
          L.arc(e.x, e.y, Math.max(1.4 * dpr, headR * 0.09), 0, Math.PI * 2);
          L.fill();
        }
      }
    },
  });
  const tail = (["tail0", "tail1", "tail2", "tail3"] as const).map((k) => proj(w(k)));
  items.push({ z: tail[1].z - 0.05, draw: () => chalkPath(L, tail, false, 540 + boil, dpr, 0.85, 2.6) });

  const imp = rig.implement();
  if (imp) {
    const c = proj(imp.center);
    items.push({
      z: c.z + 0.02,
      draw: () => {
        if (rig.pulley) chalkPath(L, [proj(rig.pulley), c], false, 600 + boil, dpr, 0.6, 1.4);
        imp.shapes.forEach((sh, i) => {
          const pts = sh.pts.map(proj);
          if (sh.fill) {
            L.fillStyle = SLATE;
            tracePath(L, pts);
            L.fill();
          }
          chalkPath(L, pts, !!sh.closed, 620 + i * 7 + boil, dpr, 0.95, 2.4);
        });
      },
    });
  }

  items.sort((a, b) => a.z - b.z).forEach((it) => it.draw());

  // Range of motion: a dashed arc with a head on the end the weight is moving to.
  if (o.path && rig.path.length > 2) {
    const off = v(0.22, 0, 0);
    const pts = rig.path.map((p) => proj(p.clone().add(off)));
    L.setLineDash([7 * dpr, 7 * dpr]);
    chalkPath(L, pts, false, 700 + boil, dpr, 0.6, 1.8);
    L.setLineDash([]);
    L.strokeStyle = `${CHALK}0.75)`;
    L.lineWidth = 2 * dpr;
    const fwd = (o.direction ?? 1) >= 0;
    const tip = fwd ? pts[pts.length - 1] : pts[0];
    const from = fwd ? pts[pts.length - 3] : pts[2];
    arrowHead(L, tip, from, 10 * dpr);
  }

  // Coach notes: the working muscles, written in red chalk with arrows.
  if (o.labels) {
    const fs = Math.max(15 * dpr, Math.min(26 * dpr, H * 0.06));
    L.font = `700 ${fs}px Caveat, "Segoe Print", "Comic Sans MS", cursive`;
    L.textBaseline = "middle";
    const used: number[] = [];
    rig.ex.primary.slice(0, 3).forEach((m, i) => {
      const outline = outlines[LABEL_AT[m]];
      if (!outline) return;
      const ax = outline.reduce((s2, p) => s2 + p.x, 0) / outline.length;
      const ay = outline.reduce((s2, p) => s2 + p.y, 0) / outline.length;
      const text = muscleLabel[m].toLowerCase();
      const tw = L.measureText(text).width;
      const left = ax > W / 2;
      let ty = Math.min(H - fs, Math.max(fs, ay - H * 0.12 + i * fs * 1.6));
      while (used.some((u) => Math.abs(u - ty) < fs * 1.2)) ty += fs * 1.25;
      used.push(ty);
      const tx = left ? Math.max(12 * dpr, ax - W * 0.3 - tw) : Math.min(W - tw - 12 * dpr, ax + W * 0.3);
      L.fillStyle = hotChalk(0.95);
      L.fillText(text, tx, ty);
      const sx = left ? tx + tw + 6 * dpr : tx - 6 * dpr;
      const cx = (sx + ax) / 2;
      const cy = Math.min(ty, ay) - 18 * dpr;
      L.strokeStyle = hotChalk(0.85);
      L.lineWidth = 2 * dpr;
      L.beginPath();
      L.moveTo(sx, ty);
      L.quadraticCurveTo(cx, cy, ax, ay);
      L.stroke();
      arrowHead(L, { x: ax, y: ay }, { x: cx, y: cy }, 9 * dpr);
    });
  }

  // Break the strokes up like real chalk, then lay them on the slate.
  if (s.grain) {
    L.globalCompositeOperation = "destination-out";
    L.fillStyle = s.grain;
    L.fillRect(0, 0, W, H);
    L.globalCompositeOperation = "source-over";
  }
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(s.bg, 0, 0);
  ctx.drawImage(s.layer, 0, 0);
}

// ---------------------------------------------------------------------------
// Live scene and stills

export type ChalkScene = { setPlaying: (v: boolean) => void; setHot: (hex: string) => void; dispose: () => void };

export function createChalkScene(host: HTMLElement, ex: Exercise, hot: string): ChalkScene {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "width:100%;height:100%;display:block;touch-action:none;cursor:grab";
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const rig = buildRig(ex);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let surfaces: Surfaces | null = null;
  let color = hot;

  const resize = () => {
    canvas.width = Math.max(1, Math.round(host.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(host.clientHeight * dpr));
    surfaces = makeSurfaces(canvas.width, canvas.height, dpr);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const view: View = { yaw: ex.motion.yaw ?? 0.8, pitch: 0.18, zoom: 1.3 };
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  const down = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    view.yaw -= (e.clientX - lastX) * 0.008;
    view.pitch = THREE.MathUtils.clamp(view.pitch + (e.clientY - lastY) * 0.006, -0.1, 1.0);
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const up = (e: PointerEvent) => {
    dragging = false;
    canvas.style.cursor = "grab";
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  let playing = true;
  let clock = 0;
  let last = performance.now();
  let raf = 0;
  const tempo = ex.motion.tempo ?? 2.5;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (playing && !reduced) clock += dt;
    const ang = (clock / tempo) * Math.PI * 2;
    rig.place((1 - Math.cos(ang)) / 2);
    if (surfaces)
      drawRig(ctx, rig, view, surfaces, {
        hot: color,
        boil: reduced ? 0 : Math.floor(now / 120),
        labels: true,
        path: true,
        dpr,
        direction: Math.sin(ang) >= 0 ? 1 : -1,
      });
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    setPlaying: (p) => (playing = p),
    setHot: (h) => (color = h),
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.remove();
    },
  };
}

const rigCache = new Map<string, Rig>();

/** One still frame, for thumbnails and onboarding art. */
export function drawChalkStill(canvas: HTMLCanvasElement, ex: Exercise, opts: { hot: string; phase?: number; zoom?: number; transparent?: boolean }) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const H = Math.max(1, Math.round(canvas.clientHeight * dpr));
  canvas.width = W;
  canvas.height = H;
  let rig = rigCache.get(ex.id);
  if (!rig) {
    rig = buildRig(ex);
    rigCache.set(ex.id, rig);
  }
  rig.place(opts.phase ?? 0.6);
  const s = makeSurfaces(W, H, dpr, opts.transparent);
  drawRig(canvas.getContext("2d")!, rig, { yaw: ex.motion.yaw ?? 0.8, pitch: 0.18, zoom: opts.zoom ?? 1.1 }, s, { hot: opts.hot, boil: 0, labels: false, path: false, dpr: Math.max(1, dpr * (W < 200 ? 0.7 : 1)) });
}
