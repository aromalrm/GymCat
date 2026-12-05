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
export const STAND_HEIGHT = LEN.thigh + LEN.shin + 0.07;

export type Mannequin = {
  root: THREE.Group;
  joints: Record<Joint, THREE.Group>;
  hands: { L: THREE.Object3D; R: THREE.Object3D };
  feet: { L: THREE.Object3D; R: THREE.Object3D };
  chestAnchor: THREE.Object3D;
  backAnchor: THREE.Object3D;
  muscles: Record<Muscle, THREE.Mesh[]>;
  bodyMaterial: THREE.MeshStandardMaterial;
  apply: (pose: Pose) => void;
};

function capsule(r: number, len: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 14), mat);
  m.position.y = -len / 2;
  m.castShadow = true;
  return m;
}

function blob(rx: number, ry: number, rz: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat);
  m.scale.set(rx, ry, rz);
  m.castShadow = true;
  return m;
}

/** Builds a stylised figure that faces +Z with its pelvis at the root's origin. */
export function buildMannequin(): Mannequin {
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xd8d9de, roughness: 0.55, metalness: 0.05 });
  const muscles = {} as Record<Muscle, THREE.Mesh[]>;
  const add = (m: Muscle, mesh: THREE.Mesh) => {
    mesh.material = bodyMaterial.clone();
    (muscles[m] ??= []).push(mesh);
    return mesh;
  };

  const root = new THREE.Group();
  const group = (parent: THREE.Object3D, x: number, y: number, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  // Pelvis
  const pelvis = blob(0.15, 0.1, 0.1, bodyMaterial);
  pelvis.position.y = 0.02;
  root.add(pelvis);
  for (const s of [-1, 1]) {
    const glute = add("glutes", blob(0.075, 0.08, 0.05, bodyMaterial));
    glute.position.set(0.065 * s, -0.01, -0.07);
    root.add(glute);
  }

  // Spine → chest → neck
  const spine = group(root, 0, 0.06);
  const abdomen = blob(0.12, 0.13, 0.085, bodyMaterial);
  abdomen.position.y = 0.1;
  spine.add(abdomen);
  const abs = add("abs", blob(0.075, 0.11, 0.03, bodyMaterial));
  abs.position.set(0, 0.1, 0.07);
  spine.add(abs);

  const chest = group(spine, 0, LEN.abdomen);
  const torso = blob(0.17, 0.19, 0.11, bodyMaterial);
  torso.position.y = 0.15;
  chest.add(torso);
  for (const s of [-1, 1]) {
    const pec = add("chest", blob(0.075, 0.06, 0.04, bodyMaterial));
    pec.position.set(0.075 * s, 0.21, 0.085);
    pec.rotation.z = 0.25 * s;
    chest.add(pec);
    const lat = add("back", blob(0.07, 0.15, 0.05, bodyMaterial));
    lat.position.set(0.085 * s, 0.14, -0.075);
    lat.rotation.z = -0.25 * s;
    chest.add(lat);
  }
  const traps = add("back", blob(0.1, 0.05, 0.05, bodyMaterial));
  traps.position.set(0, 0.29, -0.04);
  chest.add(traps);

  const neck = group(chest, 0, LEN.chest);
  const neckMesh = capsule(0.045, 0.1, bodyMaterial);
  neckMesh.position.y = 0.04;
  neck.add(neckMesh);
  const head = blob(0.095, 0.115, 0.105, bodyMaterial);
  head.position.y = 0.17;
  neck.add(head);

  const chestAnchor = group(chest, 0, 0.2, 0.2);
  const backAnchor = group(chest, 0, 0.29, -0.13);

  // Arms
  const arm = (side: 1 | -1) => {
    const shoulder = group(chest, 0.2 * side, 0.26);
    const delt = add("shoulders", blob(0.07, 0.07, 0.07, bodyMaterial));
    delt.position.y = -0.02;
    shoulder.add(delt);
    shoulder.add(capsule(0.048, LEN.upper, bodyMaterial));
    const bi = add("biceps", blob(0.04, 0.085, 0.035, bodyMaterial));
    bi.position.set(0, -0.14, 0.03);
    shoulder.add(bi);
    const tri = add("triceps", blob(0.04, 0.09, 0.035, bodyMaterial));
    tri.position.set(0, -0.13, -0.03);
    shoulder.add(tri);
    const elbow = group(shoulder, 0, -LEN.upper);
    const fore = add("forearms", capsule(0.042, LEN.fore, bodyMaterial));
    elbow.add(fore);
    const hand = group(elbow, 0, -LEN.fore - 0.04);
    const handMesh = blob(0.04, 0.05, 0.03, bodyMaterial);
    hand.add(handMesh);
    return { shoulder, elbow, hand };
  };
  const L = arm(1);
  const R = arm(-1);

  // Legs
  const leg = (side: 1 | -1) => {
    const hip = group(root, 0.1 * side, -0.03);
    hip.add(capsule(0.075, LEN.thigh, bodyMaterial));
    const quad = add("quads", blob(0.06, 0.16, 0.045, bodyMaterial));
    quad.position.set(0, -0.2, 0.04);
    hip.add(quad);
    const ham = add("hamstrings", blob(0.055, 0.15, 0.04, bodyMaterial));
    ham.position.set(0, -0.21, -0.04);
    hip.add(ham);
    const knee = group(hip, 0, -LEN.thigh);
    knee.add(capsule(0.055, LEN.shin, bodyMaterial));
    const calf = add("calves", blob(0.045, 0.1, 0.045, bodyMaterial));
    calf.position.set(0, -0.14, -0.035);
    knee.add(calf);
    const ankle = group(knee, 0, -LEN.shin);
    const foot = blob(0.045, 0.035, 0.11, bodyMaterial);
    foot.position.set(0, -0.025, 0.05);
    ankle.add(foot);
    const sole = group(ankle, 0, -0.06, 0.05);
    return { hip, knee, ankle, sole };
  };
  const LL = leg(1);
  const RL = leg(-1);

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

  return {
    root,
    joints,
    hands: { L: L.hand, R: R.hand },
    feet: { L: LL.sole, R: RL.sole },
    chestAnchor,
    backAnchor,
    muscles,
    bodyMaterial,
    apply,
  };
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
