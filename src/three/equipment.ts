import * as THREE from "three";

const metal = () => new THREE.MeshStandardMaterial({ color: 0x5b5f58, roughness: 0.35, metalness: 0.7 });
const iron = () => new THREE.MeshStandardMaterial({ color: 0x2b2d29, roughness: 0.6, metalness: 0.3 });
const pad = () => new THREE.MeshStandardMaterial({ color: 0x3a3d38, roughness: 0.8 });

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);

/** A bar along X between two points in the group, with a round section. */
function rod(len: number, r: number, mat: THREE.Material, axis: "x" | "y" | "z") {
  const m = mesh(new THREE.CylinderGeometry(r, r, len, 12), mat);
  if (axis === "x") m.rotation.z = Math.PI / 2;
  if (axis === "z") m.rotation.x = Math.PI / 2;
  return m;
}

export function barbell(plateRadius = 0.2) {
  const g = new THREE.Group();
  g.add(rod(1.9, 0.014, metal(), "x"));
  for (const s of [-1, 1]) {
    const plate = rod(0.06, plateRadius, iron(), "x");
    plate.position.x = 0.72 * s;
    g.add(plate);
    const plate2 = rod(0.04, plateRadius * 0.75, iron(), "x");
    plate2.position.x = 0.79 * s;
    g.add(plate2);
    const collar = rod(0.03, 0.03, metal(), "x");
    collar.position.x = 0.66 * s;
    g.add(collar);
  }
  return g;
}

export function dumbbell() {
  const g = new THREE.Group();
  g.add(rod(0.3, 0.014, metal(), "x"));
  for (const s of [-1, 1]) {
    const head = rod(0.07, 0.065, iron(), "x");
    head.position.x = 0.12 * s;
    g.add(head);
  }
  return g;
}

export function cableHandle() {
  const g = new THREE.Group();
  g.add(rod(0.42, 0.013, metal(), "x"));
  return g;
}

export function flatBench(len = 1.25, height = 0.45) {
  const g = new THREE.Group();
  g.add(box(0.3, 0.08, len, pad(), 0, height - 0.04, 0));
  for (const z of [-len / 2 + 0.12, len / 2 - 0.12]) {
    g.add(box(0.05, height - 0.08, 0.05, metal(), 0, (height - 0.08) / 2, z));
    g.add(box(0.36, 0.04, 0.06, metal(), 0, 0.02, z));
  }
  return g;
}

export function seat(height = 0.45, depth = 0.4) {
  const g = new THREE.Group();
  g.add(box(0.36, 0.08, depth, pad(), 0, height - 0.04, 0));
  g.add(box(0.06, height - 0.08, 0.06, metal(), 0, (height - 0.08) / 2, 0));
  g.add(box(0.4, 0.04, 0.4, metal(), 0, 0.02, 0));
  return g;
}

/** Smith machine frame; the bar itself is the moving implement. */
export function smithRack(centerZ: number) {
  const g = new THREE.Group();
  const h = 2.2;
  for (const x of [-0.78, 0.78]) {
    for (const z of [-0.4, 0.4]) g.add(box(0.06, h, 0.06, metal(), x, h / 2, centerZ + z));
    g.add(box(0.05, h - 0.1, 0.03, metal(), x * 0.92, h / 2, centerZ));
    g.add(box(0.08, 0.04, 0.9, metal(), x, h, centerZ));
    g.add(box(0.08, 0.04, 0.9, metal(), x, 0.02, centerZ));
  }
  g.add(box(1.62, 0.05, 0.05, metal(), 0, h, centerZ - 0.4));
  g.add(box(1.62, 0.05, 0.05, metal(), 0, h, centerZ + 0.4));
  return g;
}

/** Cable tower in front of the figure. Returns the group and the pulley point (world). */
export function cableTower(z: number, pulleyY: number) {
  const g = new THREE.Group();
  const h = 2.25;
  for (const x of [-0.12, 0.12]) g.add(box(0.06, h, 0.06, metal(), x, h / 2, z));
  g.add(box(0.32, 0.05, 0.1, metal(), 0, h, z));
  g.add(box(0.5, 0.05, 0.5, metal(), 0, 0.025, z));
  g.add(box(0.2, 0.45, 0.12, iron(), 0, 0.3, z));
  const pulley = mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 16), metal(), 0, pulleyY, z - 0.06);
  pulley.rotation.y = Math.PI / 2;
  g.add(pulley);
  return { group: g, pulley: new THREE.Vector3(0, pulleyY, z - 0.08) };
}

export function dipStation(handL: THREE.Vector3, handR: THREE.Vector3) {
  const g = new THREE.Group();
  for (const p of [handL, handR]) {
    const bar = rod(0.6, 0.02, metal(), "z");
    bar.position.set(p.x, p.y - 0.03, p.z + 0.05);
    g.add(bar);
    for (const dz of [-0.2, 0.3]) g.add(box(0.05, p.y - 0.03, 0.05, metal(), p.x, (p.y - 0.03) / 2, p.z + dz));
  }
  const y = handL.y;
  g.add(box(Math.abs(handL.x - handR.x) + 0.1, 0.04, 0.05, metal(), (handL.x + handR.x) / 2, y * 0.35, handL.z + 0.3));
  g.add(box(Math.abs(handL.x - handR.x) + 0.4, 0.04, 0.7, metal(), (handL.x + handR.x) / 2, 0.02, handL.z));
  return g;
}

export function pullupBar(hands: THREE.Vector3) {
  const g = new THREE.Group();
  const y = hands.y + 0.03;
  const bar = rod(1.6, 0.017, metal(), "x");
  bar.position.set(0, y, hands.z);
  g.add(bar);
  for (const x of [-0.8, 0.8]) {
    g.add(box(0.06, y, 0.06, metal(), x, y / 2, hands.z));
    g.add(box(0.08, 0.04, 0.9, metal(), x, 0.02, hands.z));
  }
  return g;
}

export function cableLine() {
  const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x9a9d96 }));
}

export function setLine(line: THREE.Line, a: THREE.Vector3, b: THREE.Vector3) {
  const pos = line.geometry.getAttribute("position") as THREE.BufferAttribute;
  pos.setXYZ(0, a.x, a.y, a.z);
  pos.setXYZ(1, b.x, b.y, b.z);
  pos.needsUpdate = true;
  line.geometry.computeBoundingSphere();
}
