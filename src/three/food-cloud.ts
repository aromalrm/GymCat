import * as THREE from "three";

export type FoodShape = "plate" | "bowl" | "shake" | "apple" | "toast";

const N = 5200;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Samples N points on the surface of a stylised food item, roughly 1 unit wide, resting on y = 0. */
function sample(shape: FoodShape): Float32Array {
  const out = new Float32Array(N * 3);
  const put = (i: number, x: number, y: number, z: number) => {
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  };
  for (let i = 0; i < N; i++) {
    const u = Math.random();
    const th = Math.random() * Math.PI * 2;
    if (shape === "plate") {
      if (u < 0.45) {
        // plate: flat disc with a raised rim
        const r = Math.sqrt(Math.random()) * 0.62;
        put(i, Math.cos(th) * r, r > 0.5 ? (r - 0.5) * 0.5 : 0.02, Math.sin(th) * r);
      } else {
        // three mounds of food
        const k = Math.floor(rand(0, 3));
        const cx = [-0.2, 0.18, 0.02][k];
        const cz = [0.08, 0.12, -0.22][k];
        const rr = [0.2, 0.17, 0.16][k];
        const h = [0.16, 0.22, 0.12][k];
        const r = Math.sqrt(Math.random()) * rr;
        put(i, cx + Math.cos(th) * r, 0.03 + h * Math.sqrt(1 - (r / rr) ** 2) * rand(0.92, 1.02), cz + Math.sin(th) * r);
      }
    } else if (shape === "bowl") {
      if (u < 0.6) {
        const phi = rand(Math.PI / 2, Math.PI);
        const R = 0.48;
        put(i, Math.sin(phi) * Math.cos(th) * R, 0.5 + Math.cos(phi) * R, Math.sin(phi) * Math.sin(th) * R);
      } else {
        const r = Math.sqrt(Math.random()) * 0.44;
        put(i, Math.cos(th) * r, 0.42 + Math.sin(r * 18 + th * 3) * 0.02 + rand(0, 0.05), Math.sin(th) * r);
      }
    } else if (shape === "shake") {
      if (u < 0.8) {
        const y = rand(0, 1.05);
        const r = 0.2 + y * 0.07;
        put(i, Math.cos(th) * r, y, Math.sin(th) * r);
      } else if (u < 0.9) {
        const r = Math.sqrt(Math.random()) * 0.26;
        put(i, Math.cos(th) * r, 0.92 + rand(0, 0.08), Math.sin(th) * r);
      } else {
        const t = Math.random();
        put(i, 0.08 + t * 0.12 + rand(-0.015, 0.015), 0.8 + t * 0.55, rand(-0.015, 0.015));
      }
    } else if (shape === "apple") {
      if (u < 0.92) {
        const phi = Math.acos(rand(-1, 1));
        const R = 0.38 * (1 - 0.18 * Math.exp(-((phi / 0.5) ** 2)) - 0.1 * Math.exp(-(((Math.PI - phi) / 0.5) ** 2)));
        put(i, Math.sin(phi) * Math.cos(th) * R * 1.05, 0.38 + Math.cos(phi) * R, Math.sin(phi) * Math.sin(th) * R * 1.05);
      } else if (u < 0.96) {
        const t = Math.random();
        put(i, t * 0.04, 0.72 + t * 0.14, 0);
      } else {
        const t = Math.random();
        const w = Math.sin(t * Math.PI) * 0.06;
        put(i, 0.04 + t * 0.2, 0.84 + t * 0.06 + rand(-w, w) * 0.4, rand(-w, w));
      }
    } else {
      // toast: two slices with a crust
      const s = u < 0.5 ? 0 : 1;
      const x = rand(-0.32, 0.32);
      const y = rand(0, 0.62);
      const top = y > 0.5 ? 0.5 + Math.sin(((x + 0.32) / 0.64) * Math.PI) * 0.12 : 0.5;
      const yy = Math.min(y, top);
      put(i, x + s * 0.12, yy + s * 0.05, -0.12 + s * 0.24 + rand(-0.02, 0.02));
    }
  }
  return out;
}

export type FoodCloud = { show: (s: FoodShape) => void; dispose: () => void };

export function createFoodCloud(host: HTMLElement, first: FoodShape, color = "#F5F5F5", floor = "#FF3B3B"): FoodCloud {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 1.25, 2.6);
  camera.lookAt(0, 0.35, 0);

  const dot = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.7)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  })();

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3);
  const from = new Float32Array(N * 3);
  let to = sample(first);
  pos.set(to);
  from.set(to);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.022, map: dot, color, transparent: true, depthWrite: false, opacity: 0.95 });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // Grainy floor
  const floorN = 2600;
  const fpos = new Float32Array(floorN * 3);
  for (let i = 0; i < floorN; i++) {
    const r = Math.sqrt(Math.random()) * 1.6;
    const th = Math.random() * Math.PI * 2;
    fpos[i * 3] = Math.cos(th) * r;
    fpos[i * 3 + 1] = -0.02;
    fpos[i * 3 + 2] = Math.sin(th) * r * 0.8;
  }
  const fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3));
  scene.add(new THREE.Points(fgeo, new THREE.PointsMaterial({ size: 0.014, map: dot, color: floor, transparent: true, opacity: 0.45, depthWrite: false })));

  const jitter = new Float32Array(N * 3).map(() => rand(-1, 1));
  let morph = 1;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const show = (s: FoodShape) => {
    from.set(pos);
    to = sample(s);
    morph = reduced ? 1 : 0;
  };

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let raf = 0;
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (morph < 1) {
      morph = Math.min(1, morph + dt / 1.6);
      const e = morph < 0.5 ? 4 * morph ** 3 : 1 - (-2 * morph + 2) ** 3 / 2;
      const burst = Math.sin(morph * Math.PI) * 0.55;
      for (let i = 0; i < N * 3; i++) {
        const lift = i % 3 === 1 ? 0.25 : 0;
        pos[i] = from[i] + (to[i] - from[i]) * e + (jitter[i] + lift) * burst;
      }
      geo.attributes.position.needsUpdate = true;
    }
    if (!reduced) points.rotation.y += dt * 0.25;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    show,
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geo.dispose();
      fgeo.dispose();
      mat.dispose();
      dot.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
