/* The hero's 3D molar. Its shape is a signed distance field (rounded crown, four cusps,
   occlusal grooves, two tapering roots), turned into a mesh once with marching cubes, then
   drawn glossy with a clearcoat and a studio environment. Moving the pointer swings it
   around its centre on a damped spring, within a limited angle. */
import * as THREE from 'three';
import { MarchingCubes } from './vendor/MarchingCubes.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

/* ---------- shape ---------- */
const { hypot, max, min, abs, sign, sqrt } = Math;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const sphere = (x, y, z, cx, cy, cz, r) => hypot(x - cx, y - cy, z - cz) - r;
function ellipsoid(x, y, z, cx, cy, cz, rx, ry, rz) {
  const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz;
  const k0 = hypot(px, py, pz), k1 = hypot(px / rx, py / ry, pz / rz);
  return k0 * (k0 - 1) / k1;
}
function roundBox(x, y, z, cx, cy, cz, hx, hy, hz, r) {
  const qx = abs(x - cx) - hx, qy = abs(y - cy) - hy, qz = abs(z - cz) - hz;
  return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, max(qy, qz)), 0) - r;
}
function capsule(x, y, z, ax, ay, az, bx, by, bz, r) {
  const pax = x - ax, pay = y - ay, paz = z - az, bax = bx - ax, bay = by - ay, baz = bz - az;
  const h = max(0, min(1, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)));
  return hypot(pax - bax * h, pay - bay * h, paz - baz * h) - r;
}
// Cone with rounded ends, radius r1 at a and r2 at b (Inigo Quilez).
function roundCone(x, y, z, a, b, r1, r2) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = x - a[0], pay = y - a[1], paz = z - a[2];
  const yy = pax * bax + pay * bay + paz * baz, zz = yy - l2;
  const xvx = pax * l2 - bax * yy, xvy = pay * l2 - bay * yy, xvz = paz * l2 - baz * yy;
  const x2 = xvx * xvx + xvy * xvy + xvz * xvz, y2 = yy * yy * l2, z2 = zz * zz * l2;
  const k = sign(rr) * rr * rr * x2;
  if (sign(zz) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(yy) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
}
// Each root: two tapering segments, bending slightly toward the other root at the tip.
const ROOTS = [
  [[-0.27, 0.05, 0], [-0.33, -0.58, 0], [-0.2, -1.3, 0.02], 0.25, 0.17, 0.055],
  [[0.27, 0.05, 0], [0.31, -0.55, 0], [0.23, -1.2, -0.02], 0.24, 0.16, 0.055],
];
function tooth(x, y, z) {
  // crown: a rounded block with four cusps on top
  let d = roundBox(x, y, z, 0, 0.47, 0, 0.36, 0.2, 0.3, 0.24);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) d = smin(d, sphere(x, y, z, sx * 0.26, 0.74, sz * 0.23, 0.26), 0.2);
  // occlusal grooves: a cross with a central pit
  const groove = min(
    capsule(x, y, z, -0.42, 0.97, 0, 0.42, 0.97, 0, 0.07),
    capsule(x, y, z, 0, 0.97, -0.36, 0, 0.97, 0.36, 0.07),
    sphere(x, y, z, 0, 1.0, 0, 0.15));
  d = smax(d, -groove, 0.08);
  // neck, narrower than the crown
  d = smin(d, ellipsoid(x, y, z, 0, 0.08, 0, 0.47, 0.26, 0.42), 0.22);
  // roots: wider front-to-back than side-to-side, so z is squeezed before measuring
  const rz = z * 0.62;
  for (const [a, b, c, r1, r2, r3] of ROOTS) {
    const root = min(roundCone(x, y, rz, a, b, r1, r2), roundCone(x, y, rz, b, c, r2, r3));
    d = smin(d, root * 0.8, 0.2);
  }
  return d;
}

/* ---------- mesh ---------- */
const RES = 96, HALF = 1.32, CY = -0.17;   // sampling cube: side 2 × HALF, centred at y = CY
function buildGeometry() {
  const mc = new MarchingCubes(RES, new THREE.MeshBasicMaterial(), false, false, 90000);
  mc.isolation = 0;
  const f = mc.field, h = RES / 2;
  for (let k = 0; k < RES; k++) {
    const z = (k - h) / h * HALF;
    for (let j = 0; j < RES; j++) {
      const y = (j - h) / h * HALF + CY, row = k * RES * RES + j * RES;
      for (let i = 0; i < RES; i++) f[row + i] = -tooth((i - h) / h * HALF, y, z);
    }
  }
  mc.update();
  const n = mc.count;
  const pos = mc.positionArray.slice(0, n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  // enamel white on the crown, warmer cementum on the roots
  const enamel = new THREE.Color('#eee9df'), cementum = new THREE.Color('#ddc9a6'), c = new THREE.Color();
  const e = 0.004;
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3] *= HALF, y = (pos[v * 3 + 1] *= HALF) + CY, z = pos[v * 3 + 2] *= HALF;
    // smooth normals straight from the shape: the gradient of the distance field, pointing out
    const nx = tooth(x + e, y, z) - tooth(x - e, y, z), ny = tooth(x, y + e, z) - tooth(x, y - e, z), nz = tooth(x, y, z + e) - tooth(x, y, z - e);
    const l = hypot(nx, ny, nz) || 1;
    nor[v * 3] = nx / l; nor[v * 3 + 1] = ny / l; nor[v * 3 + 2] = nz / l;
    c.copy(cementum).lerp(enamel, THREE.MathUtils.smoothstep(y, -0.25, 0.12));
    col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b;
  }
  // Triangles must wind counter-clockwise seen from outside, or their fronts face inward and
  // get culled. Check the first triangles against the outward normals; flip them all if needed.
  let agree = 0;
  for (let t = 0; t < Math.min(n, 3000); t += 3) {
    const o = t * 3, ax = pos[o + 3] - pos[o], ay = pos[o + 4] - pos[o + 1], az = pos[o + 5] - pos[o + 2];
    const bx = pos[o + 6] - pos[o], by = pos[o + 7] - pos[o + 1], bz = pos[o + 8] - pos[o + 2];
    agree += sign((ay * bz - az * by) * nor[o] + (az * bx - ax * bz) * nor[o + 1] + (ax * by - ay * bx) * nor[o + 2]);
  }
  if (agree < 0) for (const a of [pos, nor, col]) for (let t = 0; t < n * 3; t += 9) for (let i = 3; i < 6; i++) {
    const tmp = a[t + i]; a[t + i] = a[t + i + 3]; a[t + i + 3] = tmp;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.normalizeNormals();
  mc.geometry.dispose();
  return g;
}

/* ---------- scene ---------- */
export function mountTooth(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch { return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0.15, 9.6);

  scene.add(new THREE.HemisphereLight('#ffffff', '#222222', 0.3));
  const key = new THREE.DirectionalLight('#fff6ea', 1.6); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', 0.6); rim.position.set(4, 1.5, -4); scene.add(rim);
  const rim2 = new THREE.DirectionalLight('#ffffff', 0.4); rim2.position.set(-4, -2, -3); scene.add(rim2);

  const material = new THREE.MeshPhysicalMaterial({
    // enamel: a soft ivory body under a thin, sharp clearcoat, so it reads as glossy, not chrome
    vertexColors: true, roughness: 0.22, metalness: 0, envMapIntensity: 1,
    clearcoat: 1, clearcoatRoughness: 0.05, ior: 1.62,
  });
  const mesh = new THREE.Mesh(buildGeometry(), material);
  const pivot = new THREE.Group();   // turns with the pointer; the mesh inside only floats
  pivot.add(mesh); scene.add(pivot);

  // Pointer → target angles, within a limited swing either side of the rest pose (never a
  // full turn). Leaving the window sends it back to rest.
  const REST = { x: 0.15, y: -0.3 }, SWING = { x: 0.4, y: 0.75 };
  const target = { ...REST };
  addEventListener('pointermove', e => {
    const nx = Math.max(-1, Math.min(1, e.clientX / innerWidth * 2 - 1));
    const ny = Math.max(-1, Math.min(1, e.clientY / innerHeight * 2 - 1));
    target.y = REST.y + nx * SWING.y; target.x = REST.x + ny * SWING.x;
  }, { passive: true });
  const rest = () => Object.assign(target, REST);
  document.documentElement.addEventListener('pointerleave', rest);
  addEventListener('blur', rest);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole tooth in view on tall, narrow screens
    camera.position.z = camera.aspect < 0.75 ? 9.6 / Math.max(camera.aspect / 0.75, 0.62) : 9.6;
    camera.updateProjectionMatrix();
    // Where the root tips sit, as a fraction of the canvas height, for the page's scroll
    // timing (the tooth should leave the screen together with the text below it).
    const tip = new THREE.Vector3(0, mesh.geometry.boundingBox.min.y, 0).project(camera);
    canvas.dataset.bottom = ((1 - tip.y) / 2).toFixed(4);
    canvas.dispatchEvent(new Event('toothresize'));
  }
  mesh.geometry.computeBoundingBox();
  new ResizeObserver(resize).observe(canvas); resize();

  pivot.rotation.set(REST.x, REST.y, 0);
  const vel = { x: 0, y: 0 }, STIFF = 30, DAMP = 6;   // damping ratio ≈ 0.55
  let visible = true, prev = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { prev = performance.now(); requestAnimationFrame(frame); } }).observe(canvas);
  function frame(now) {
    if (!visible) return;
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    // damped spring on each axis: it lags, overshoots a little, then settles
    for (let i = 0, h = dt / 4; i < 4; i++) for (const k of ['x', 'y']) {
      vel[k] += ((target[k] - pivot.rotation[k]) * STIFF - vel[k] * DAMP) * h;
      pivot.rotation[k] += vel[k] * h;
    }
    if (!reduced) { const t = now / 1000; mesh.position.y = Math.sin(t * 0.9) * 0.06; mesh.rotation.z = Math.sin(t * 0.6) * 0.04; }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  canvas.classList.add('ready');
  return true;
}
