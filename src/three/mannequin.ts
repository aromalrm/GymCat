import * as THREE from "three";

export type Muscle =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "abs"
  | "glutes"
  | "quads"
  | "hamstrings"
  | "calves";

export type Joint =
  | "spine"
  | "chest"
  | "neck"
  | "shoulderL"
  | "shoulderR"
  | "elbowL"
  | "elbowR"
  | "hipL"
  | "hipR"
  | "kneeL"
  | "kneeR"
  | "ankleL"
  | "ankleR";

/** Joint angles in radians, [x, y, z]. Unlisted joints stay at 0. */
export type Pose = {
  joints: Partial<Record<Joint, [number, number, number]>>;
  /** Root (pelvis) offset and tilt. */
  root?: { pos?: [number, number, number]; rot?: [number, number, number] };
};

const LEN = { thigh: 0.44, shin: 0.43, upper: 0.29, fore: 0.27, abdomen: 0.2, chest: 0.3 };

/** Named points on the figure that the renderer reads every frame. */
export type Mark =
  | "pelvis"
  | "spineTop"
  | "neckBase"
  | "head"
  | "earLTip"
  | "earLA"
  | "earLB"
  | "earRTip"
  | "earRA"
  | "earRB"
  | "shoulderL"
  | "shoulderR"
  | "elbowL"
  | "elbowR"
  | "handL"
  | "handR"
  | "hipL"
  | "hipR"
  | "kneeL"
  | "kneeR"
  | "ankleL"
  | "ankleR"
  | "toeL"
  | "toeR"
  | "soleL"
  | "soleR"
  | "tail0"
  | "tail1"
  | "tail2"
  | "tail3"
  | "chestAnchor"
  | "backAnchor";

export type Skeleton = {
  root: THREE.Group;
  joints: Record<Joint, THREE.Group>;
  marks: Record<Mark, THREE.Object3D>;
  apply: (pose: Pose) => void;
};

/** A jointed figure (no meshes) that faces +Z with its pelvis at the root's origin. */
export function buildSkeleton(): Skeleton {
  const root = new THREE.Group();
  const marks = {} as Record<Mark, THREE.Object3D>;
  const node = (parent: THREE.Object3D, x: number, y: number, z = 0, name?: Mark) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    if (name) marks[name] = g;
    return g;
  };

  marks.pelvis = root;
  const spine = node(root, 0, 0.06);
  const chest = node(spine, 0, LEN.abdomen, 0, "spineTop");
  const neck = node(chest, 0, LEN.chest, 0, "neckBase");
  const head = node(neck, 0, 0.17, 0, "head");
  for (const [s, k] of [
    [1, "L"],
    [-1, "R"],
  ] as const) {
    node(head, 0.075 * s, 0.135, 0, `ear${k}Tip`);
    node(head, 0.025 * s, 0.095, 0, `ear${k}A`);
    node(head, 0.1 * s, 0.05, 0, `ear${k}B`);
  }
  node(chest, 0, 0.2, 0.2, "chestAnchor");
  node(chest, 0, 0.29, -0.13, "backAnchor");

  // Tail: a soft curve off the back of the pelvis.
  node(root, 0, -0.02, -0.1, "tail0");
  node(root, 0, -0.12, -0.24, "tail1");
  node(root, 0, -0.06, -0.4, "tail2");
  node(root, 0, 0.08, -0.46, "tail3");

  const arm = (side: 1 | -1, k: "L" | "R") => {
    const shoulder = node(chest, 0.2 * side, 0.26, 0, `shoulder${k}`);
    const elbow = node(shoulder, 0, -LEN.upper, 0, `elbow${k}`);
    node(elbow, 0, -LEN.fore - 0.04, 0, `hand${k}`);
    return { shoulder, elbow };
  };
  const leg = (side: 1 | -1, k: "L" | "R") => {
    const hip = node(root, 0.1 * side, -0.03, 0, `hip${k}`);
    const knee = node(hip, 0, -LEN.thigh, 0, `knee${k}`);
    const ankle = node(knee, 0, -LEN.shin, 0, `ankle${k}`);
    node(ankle, 0, -0.05, 0.15, `toe${k}`);
    node(ankle, 0, -0.06, 0.05, `sole${k}`);
    return { hip, knee, ankle };
  };
  const L = arm(1, "L");
  const R = arm(-1, "R");
  const LL = leg(1, "L");
  const RL = leg(-1, "R");

  const joints: Record<Joint, THREE.Group> = {
    spine,
    chest,
    neck,
    shoulderL: L.shoulder,
    shoulderR: R.shoulder,
    elbowL: L.elbow,
    elbowR: R.elbow,
    hipL: LL.hip,
    hipR: RL.hip,
    kneeL: LL.knee,
    kneeR: RL.knee,
    ankleL: LL.ankle,
    ankleR: RL.ankle,
  };

  const apply = (pose: Pose) => {
    for (const k of Object.keys(joints) as Joint[]) {
      const a = pose.joints[k] ?? [0, 0, 0];
      joints[k].rotation.set(a[0], a[1], a[2]);
    }
    const p = pose.root?.pos ?? [0, 0, 0];
    const r = pose.root?.rot ?? [0, 0, 0];
    root.position.set(p[0], p[1], p[2]);
    root.rotation.set(r[0], r[1], r[2]);
  };

  return { root, joints, marks, apply };
}

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const joints: Pose["joints"] = {};
  const keys = new Set([...Object.keys(a.joints), ...Object.keys(b.joints)]) as Set<Joint>;
  for (const k of keys) {
    const x = a.joints[k] ?? [0, 0, 0];
    const y = b.joints[k] ?? [0, 0, 0];
    joints[k] = [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
  }
  const v = (p?: [number, number, number], q?: [number, number, number]): [number, number, number] => {
    const m = p ?? [0, 0, 0];
    const n = q ?? [0, 0, 0];
    return [m[0] + (n[0] - m[0]) * t, m[1] + (n[1] - m[1]) * t, m[2] + (n[2] - m[2]) * t];
  };
  return { joints, root: { pos: v(a.root?.pos, b.root?.pos), rot: v(a.root?.rot, b.root?.rot) } };
}
