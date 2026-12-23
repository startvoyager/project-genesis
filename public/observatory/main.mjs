// The observatory: the experiment code, resumed from an archived population and
// drawn as it runs. Nothing on the page is a prerecorded animation.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Ecosystem } from "./lib/simulation3d/ecosystem.mjs";
import { phenotype } from "./lib/morphogenesis/phenotype.mjs";
import { BODY, BEHAVIOUR } from "./lib/morphogenesis/genome.mjs";
import { sample } from "./lib/worlds/terrain.mjs";
import { mulberry, fbm } from "./lib/worlds/random.mjs";

const $ = (s) => document.querySelector(s), NAMES = { abyss: "Abyss", eden: "Eden", exogenesis: "Exogenesis" };
const LOOK = {
  abyss: { fog: 0x05212b, far: 92, near: 2, sky: 0x2b8a9c, ground: 0x06161b, sun: 0x8fe6f2, power: 2.0, ambient: 1.5, from: [10, 14, 60], low: 0x101a1d, high: 0x3a4a4b, flat: 0x4b5752, eye: [-19, -40, 21], aim: [3, -14, 7], body: 1.15 },
  eden: { fog: 0xe2d6bb, far: 230, near: 26, sky: 0xaec9de, ground: 0x4b4a30, sun: 0xffdca8, power: 4.2, ambient: 1.9, from: [-60, 10, 44], low: 0x5d6a2c, high: 0x8b847a, flat: 0x7a7a35, eye: [-8, -50, 17], aim: [3, -14, 5], body: 0.85 },
  exogenesis: { fog: 0xb0715c, far: 170, near: 18, sky: 0x9a8aa8, ground: 0x4a2a22, sun: 0xffb98c, power: 4.0, ambient: 2.0, from: [50, -20, 40], low: 0x8a4a34, high: 0xb87a55, flat: 0xb98362, eye: [-26, -48, 22], aim: [0, 0, 9], body: 1.5 },
};
if (!document.createElement("canvas").getContext("webgl2")) { document.body.innerHTML = '<section id="title"><h1>The observatory needs WebGL.</h1><p>This browser has 3D graphics turned off. Try another browser or device, or <a href="https://github.com/startvoyager/project-genesis/blob/main/media/cinematic/worlds.mp4"><u>watch the film</u></a>.</p></section>'; throw new Error("WebGL 2 is not available"); }
const renderer = new THREE.WebGLRenderer({ canvas: $("#view"), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 600); camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxPolarAngle = 1.62; controls.minDistance = 2; controls.maxDistance = 130;
const clock = { value: 0 }, worker = new Worker(new URL("./worker.mjs", import.meta.url), { type: "module" });
const S = { layers: { food: true, trails: false, fertile: false, wire: false }, playing: true, speed: 1, back: 0, selected: null, follow: false };
let W = null;   // everything that belongs to the open world

// ------------------------------------------------------------ bodies
const waiting = new Map();
worker.onmessage = ({ data }) => { const f = waiting.get(data.key); waiting.delete(data.key); f?.(data); };
const ask = (message, f) => { waiting.set(message.key, f); worker.postMessage(message); };
function skin() {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: W.id === "eden" ? 0 : 0.5, clearcoatRoughness: 0.35 });
  m.onBeforeCompile = (s) => {
    s.uniforms.time = clock;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      uniform float time; attribute vec3 pivot; attribute vec3 swing; attribute vec2 gait; attribute float lamp; varying float vLamp; varying vec3 vBody;
      vec3 pose(vec3 p) {
        float t = time * gait.x;
        if (swing.x > 0.0) {
          vec3 q = p - pivot; float a = swing.x * (gait.y > 0.5 ? 0.42 * sin(t + swing.y) : 0.34 * sin(t - swing.y) * swing.z), c = cos(a), s = sin(a);
          p = pivot + (gait.y > 0.5 ? vec3(c * q.x + s * q.z, q.y, c * q.z - s * q.x) : vec3(q.x, c * q.y - s * q.z, s * q.y + c * q.z));
        }
        float u = clamp(0.35 - p.x * 0.45, 0.0, 2.0); p.y += (gait.y > 0.5 ? 0.035 : 0.13) * u * u * sin(t + p.x * 1.9);
        return p;
      }`).replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n vLamp = lamp; vBody = position;").replace("#include <begin_vertex>", "vec3 transformed = pose(position);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying float vLamp; varying vec3 vBody;
      float h31(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace("#include <color_fragment>", "#include <color_fragment>\n float grain = vn(vBody * 7.0) * 0.5 + vn(vBody * 19.0) * 0.3 + vn(vBody * 43.0) * 0.2; diffuseColor.rgb *= 0.45 + 0.95 * grain;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.45, 0.95, 1.0) * vLamp * 1.4;");
  };
  return m;
}
const eyeMaterial = new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.05, clearcoat: 1 }), ball = new THREE.SphereGeometry(1, 14, 10);
function dress(cell, detail, done) {
  const key = `${W.id}:${cell.id}:${detail}`; if (waiting.has(key)) return;
  const home = W;
  ask({ key, genome: cell.genome, detail }, (m) => {
    if (home !== W) return;
    const g = new THREE.BufferGeometry(), n = m.positions.length / 3, color = new Float32Array(3 * n), lamp = new Float32Array(n), gait = new Float32Array(2 * n);
    for (let v = 0; v < n; v++) { for (let k = 0; k < 3; k++) color[3 * v + k] = m.color[4 * v + k] * W.look.body; lamp[v] = m.color[4 * v + 3]; gait[2 * v] = 3 + 9 * cell.p.speed; gait[2 * v + 1] = m.walking ? 1 : 0; }
    for (const [k, a, s] of [["position", m.positions, 3], ["color", color, 3], ["lamp", lamp, 1], ["pivot", m.pivot, 3], ["swing", m.swing, 3], ["gait", gait, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, s));
    g.setIndex(new THREE.BufferAttribute(m.indices, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.2;
    const mesh = new THREE.Mesh(g, W.skin); mesh.castShadow = mesh.receiveShadow = true; mesh.userData = { id: cell.id, triangles: m.triangles, low: m.low, detail };
    for (const e of m.eyes) { const q = new THREE.Mesh(ball, eyeMaterial); q.position.fromArray(e.p); q.scale.setScalar(e.r); mesh.add(q); }
    const old = W.bodies.get(cell.id); if (old) { if (old.userData.detail > detail) return; W.scene.remove(old); old.geometry.dispose(); mesh.position.copy(old.position); mesh.quaternion.copy(old.quaternion); }
    W.bodies.set(cell.id, mesh); W.scene.add(mesh); done?.(mesh);
  });
}

// ------------------------------------------------------------ world
async function open(id) {
  const [meta, packed] = await Promise.all([fetch(new URL(`./${id}.json`, import.meta.url)).then((r) => r.json()), fetch(new URL(`./${id}.field.gz`, import.meta.url)).then((r) => { const s = r.body; return r.headers.get("content-encoding") === "gzip" ? new Response(s).arrayBuffer() : new Response(s.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); })]);
  const n = meta.n, u = new Uint16Array(packed), world = { config: meta.config, n, size: meta.size, landmarks: meta.landmarks };
  ["height", "water", "fertile"].forEach((k, i) => { const [lo, hi] = meta.fields[k]; world[k] = Float32Array.from(u.subarray(i * n * n, (i + 1) * n * n), (v) => lo + (v / 65535) * (hi - lo)); });
  const look = LOOK[id], scene = new THREE.Scene(); waiting.clear();
  scene.background = new THREE.Color(look.fog); scene.fog = new THREE.Fog(look.fog, look.near, look.far);
  // Resume: genomes, positions, energy and ages come from the archive.
  const eco = new Ecosystem(world, meta.seed + 9001, { founders: [] });
  eco.tick = meta.tick; eco.serial = meta.serial;
  eco.cells = meta.cells.map((c) => { const genome = Object.fromEntries(meta.genes.map((g, i) => [g, c.genome[i]])), [x, y, z, vx, vy, vz] = c.at; return { id: c.id, parent: c.parent, family: c.family, generation: c.generation, born: c.born, age: c.age, energy: c.energy, x, y, z, vx, vy, vz, rest: 0, genome, p: phenotype(genome, world.config.physics, world.config.habitat) }; });
  W?.scene.traverse((o) => o.geometry?.dispose());
  W = { id, meta, world, look, scene, eco, bodies: new Map(), frames: [], history: meta.history.map((h) => [h[0], h[1], h[2]]), trails: new Map() }; W.skin = skin();
  scene.add(new THREE.HemisphereLight(look.sky, look.ground, look.ambient));
  const sun = (W.sun = new THREE.DirectionalLight(look.sun, look.power)); sun.position.set(...look.from); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 170 }); scene.add(sun, sun.target);
  ground(); water(); landmarks(); plants(); food(); sky();
  controls.target.set(...look.aim); camera.position.set(...look.eye); S.selected = null; S.follow = false; S.back = 0; card();
  $("#title h1").textContent = NAMES[id]; $("#title p").textContent = meta.config.summary;
  for (const b of $("#worlds").children) b.classList.toggle("on", b.dataset.w === id);
  const [ex, ey, ez] = look.eye;
  for (const c of [...eco.cells].sort((a, b) => Math.hypot(a.x - ex, a.y - ey, a.z - ez) - Math.hypot(b.x - ex, b.y - ey, b.z - ez))) dress(c, 36);
  keep(); resize();
}
function ground() {
  const { world: w, look, scene } = W, n = w.n, g = new THREE.PlaneGeometry(w.size, w.size, n - 1, n - 1), p = g.attributes.position, col = new Float32Array(3 * n * n), d = w.size / (n - 1);
  const low = new THREE.Color(look.low), high = new THREE.Color(look.high), flat = new THREE.Color(look.flat), c = new THREE.Color(), snow = new THREE.Color(0xdfe3e6);
  W.base = new Float32Array(3 * n * n); W.habitat = new Float32Array(3 * n * n); const poor = new THREE.Color(0x141210), rich = new THREE.Color(0x9beedd);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const v = j * n + i, k = (n - 1 - j) * n + i, h = w.height[k], sx = (w.height[(n - 1 - j) * n + Math.min(n - 1, i + 1)] - w.height[(n - 1 - j) * n + Math.max(0, i - 1)]) / (2 * d), jj = n - 1 - j, sy = (w.height[Math.min(n - 1, jj + 1) * n + i] - w.height[Math.max(0, jj - 1) * n + i]) / (2 * d), s = Math.hypot(sx, sy);
    p.setZ(v, h); const x = i * d, y = j * d, t = fbm(3, x * 0.12, y * 0.12, 0, 4), f = fbm(7, x * 0.9, y * 0.9, 0, 3);
    c.copy(low).lerp(flat, Math.max(0, Math.min(1, 0.5 + t))).lerp(high, Math.max(0, Math.min(1, (s - 0.55 + 0.4 * f) * 2)));
    if (W.id === "eden" && h + 6 * t > 24 && s < 1.15) c.lerp(snow, 0.85);
    if (w.water[k] - h > -0.25) c.multiplyScalar(0.55);
    if (W.id === "exogenesis") c.multiplyScalar(0.86 + 0.28 * Math.sin(h * 3.1 + 2 * t));
    c.multiplyScalar(0.85 + 0.6 * f); c.toArray(W.base, 3 * v); c.copy(poor).lerp(rich, Math.min(1, w.fertile[k])); c.toArray(W.habitat, 3 * v);
  }
  g.setAttribute("color", new THREE.BufferAttribute(W.base.slice(), 3)); g.computeVertexNormals();
  W.ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); W.ground.receiveShadow = true; scene.add(W.ground);
}
function water() {
  if (W.id !== "eden") return;
  const { world: w } = W, n = w.n, pos = [], idx = [], at = new Int32Array(n * n).fill(-1), d = w.size / (n - 1), wet = (k) => w.water[k] > w.height[k] - 0.02;
  const put = (k) => { if (at[k] < 0) { at[k] = pos.length / 3; pos.push((k % n) * d - w.size / 2, Math.floor(k / n) * d - w.size / 2, wet(k) ? w.water[k] : w.height[k] - 0.2); } return at[k]; };
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = j * n + i; if (wet(k) || wet(k + 1) || wet(k + n) || wet(k + n + 1)) idx.push(put(k), put(k + 1), put(k + n + 1), put(k), put(k + n + 1), put(k + n)); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  W.scene.add(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x35504c, roughness: 0.12, transparent: true, opacity: 0.82 })));
}
function landmarks() {
  const home = W; home.world.landmarks.forEach((l, i) => ask({ key: `${home.id}:rock${i}:${performance.now()}`, rock: l }, (m) => {
    if (home !== W) return;
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(m.positions, 3)); g.setIndex(new THREE.BufferAttribute(m.indices, 1)); g.computeVertexNormals();
    const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: home.id === "abyss" ? 0x5b4a38 : 0xa8654a, roughness: 0.95 })); o.position.set(l.x, l.y, l.z); o.rotation.z = l.turn ?? 0; o.castShadow = o.receiveShadow = true; home.scene.add(o);
    if (l.type === "vent" && i < 9) { const p = new THREE.PointLight(0xff6a26, 60, 11, 1.8); p.position.set(l.x, l.y - 0.6, l.z + l.height + 0.8); home.scene.add(p); }
  }));
}
// Plants stand where the resource field allows them to.
function plants() {
  const { world: w, id } = W, r = mulberry(5), N = { abyss: 900, eden: 9000, exogenesis: 5200 }[id], blade = new THREE.BufferGeometry(), v = [], c = [], ix = [];
  const tint = { abyss: [[0.18, 0.05, 0.07], [0.5, 0.16, 0.16]], eden: [[0.12, 0.15, 0.03], [0.5, 0.45, 0.14]], exogenesis: [[0.2, 0.07, 0.06], [0.45, 0.2, 0.14]] }[id];
  for (let k = 0; k < 9; k++) { const a = r() * 6.28, h = 0.35 + 0.55 * r(), lean = 0.35 * r(), o = [0.16 * r.gauss(), 0.16 * r.gauss()], s = [-Math.sin(a), Math.cos(a)]; for (let q = 0; q < 4; q++) { const u = q / 3, m = lean * u * u, wd = 0.022 * (1 - u); for (const e of [-1, 1]) { v.push(o[0] + Math.cos(a) * m + s[0] * wd * e, o[1] + Math.sin(a) * m + s[1] * wd * e, h * u); c.push(...tint[0].map((x, i) => x + (tint[1][i] - x) * u)); } if (q) { const b = v.length / 3 - 4; ix.push(b, b + 1, b + 3, b, b + 3, b + 2); } } }
  blade.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); blade.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); blade.setAttribute("normal", new THREE.Float32BufferAttribute(v.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); blade.setIndex(ix);
  const m = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }), N), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1); let k = 0;
  for (let t = 0; t < N * 12 && k < N; t++) {
    let x = (r() - 0.5) * w.size, y = (r() - 0.5) * w.size;
    if (id === "abyss") { const l = w.landmarks[(r() * w.landmarks.length) | 0]; x = l.x + 3.4 * r.gauss(); y = l.y + 3.4 * r.gauss(); }
    if (Math.abs(x) > w.size / 2 || Math.abs(y) > w.size / 2) continue;
    const h = sample(w.height, w.n, w.size, x, y), wet = sample(w.water, w.n, w.size, x, y) - h, s = Math.abs(sample(w.height, w.n, w.size, x + 0.5, y) - h) + Math.abs(sample(w.height, w.n, w.size, x, y + 0.5) - h);
    if (s > 0.45 || (id === "eden" && (wet > -0.1 || sample(w.fertile, w.n, w.size, x, y) < r() * 0.5))) continue;
    const z = 0.7 + 1.1 * r(); m.setMatrixAt(k++, M.compose(new THREE.Vector3(x, y, h - 0.03), q.setFromAxisAngle(up, r() * 6.28), new THREE.Vector3(z, z, z * (id === "abyss" ? 1.8 : 1.1))));
  }
  m.count = k; m.receiveShadow = true; W.scene.add(m);
}
const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(0.45, "#fffc"); r.addColorStop(1, "#fff0"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function food() {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * 700), 3));
  W.food = new THREE.Points(g, new THREE.PointsMaterial({ color: { abyss: 0xffb27a, eden: 0xf2e08a, exogenesis: 0xffe0b0 }[W.id], size: 0.26, map: dot, depthWrite: false, transparent: true, opacity: 0.9 })); W.food.frustumCulled = false; W.food.visible = S.layers.food; W.scene.add(W.food);
  const t = new THREE.BufferGeometry(); t.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * 2 * 240 * 60), 3)); t.setAttribute("color", new THREE.BufferAttribute(new Float32Array(3 * 2 * 240 * 60), 3));
  W.lines = new THREE.LineSegments(t, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, fog: true })); W.lines.frustumCulled = false; W.lines.visible = S.layers.trails; W.scene.add(W.lines);
}
function sky() {
  const f = new THREE.Color(W.look.fog), top = new THREE.Color({ abyss: 0x0f5a6b, eden: 0x5b86ad, exogenesis: 0x342a4a }[W.id]);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, uniforms: { a: { value: f }, b: { value: top } }, vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec3 d; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(a, b, smoothstep(0.0, 0.7, normalize(d).z)), 1.0); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }" });
  W.dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), m); W.scene.add(W.dome);
}

// ------------------------------------------------------------ time
function keep() { const e = W.eco; W.frames.push({ tick: e.tick, cells: e.cells.map((c) => [c.id, c.x, c.y, c.z, c.vx, c.vy, c.vz, c]), food: e.food.map((f) => [f.x, f.y, f.z]) }); if (W.frames.length > 900) W.frames.shift(); $("#rewind").max = W.frames.length - 1; if (!S.back) $("#rewind").value = W.frames.length - 1; }
function advance() { if (!W || S.back) return; W.eco.step(); keep(); if (W.eco.tick % 25 === 0) { W.history.push([W.eco.tick, W.eco.cells.length, W.eco.cells.filter((c) => c.p.hunter).length]); chart(); } }
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), B = new THREE.Matrix4(), Q = new THREE.Quaternion();
function place(blend, dt) {
  const last = W.frames.length - 1, i = Math.max(0, last - S.back), now = W.frames[i], next = new Set();
  for (const [id, x, y, z, vx, vy, vz, c] of now.cells) {
    next.add(id); const o = W.bodies.get(id); if (!o) { dress(c, 36); continue; }
    o.visible = true; const lift = W.world.config.habitat === "walk" ? -o.userData.low * 0.97 : 0, k = 1 - Math.exp(-dt * 9);
    X.set(x, y, z + lift); if (o.position.lengthSq() === 0) o.position.copy(X); else o.position.lerp(X, k);
    X.set(vx, vy, W.world.config.habitat === "walk" ? 0 : vz * 0.6); if (X.lengthSq() > 1e-8) { X.normalize(); Y.set(0, 0, 1).cross(X).normalize(); Z.crossVectors(X, Y); Q.setFromRotationMatrix(B.makeBasis(X, Y, Z)); o.quaternion.slerp(Q, k * 0.7); }
  }
  for (const [id, o] of W.bodies) if (!next.has(id)) { o.visible = false; if (!S.back && W.bodies.size > 420) { W.scene.remove(o); o.geometry.dispose(); W.bodies.delete(id); } }
  const p = W.food.geometry.attributes.position; now.food.slice(0, 700).forEach((f, k) => p.setXYZ(k, ...f)); p.needsUpdate = true; W.food.geometry.setDrawRange(0, Math.min(700, now.food.length));
  if (S.layers.trails) trails(i);
  $("#alive").textContent = now.cells.length; const h = now.cells.filter((c) => c[7].p.hunter).length; $("#aliveNote").textContent = `alive, ${h || "no"} ${h === 1 ? "hunter" : "hunters"}`;
  $("#tick").textContent = `Tick ${now.tick.toLocaleString("en")}${S.back ? " (rewound)" : ""}`;
  return now;
}
function trails(i) {
  const p = W.lines.geometry.attributes.position, c = W.lines.geometry.attributes.color, from = Math.max(0, i - 240), at = new Map(); let k = 0;
  for (let f = from; f <= i; f += 4) for (const [id, x, y, z, , , , cell] of W.frames[f].cells) { const q = at.get(id); if (q && k < p.count - 2) { const fade = (f - from) / 240, col = cell.p.hunter ? [1, 0.34, 0.15] : [0.61, 0.93, 0.87]; p.setXYZ(k, ...q); c.setXYZ(k++, ...col.map((v) => v * fade)); p.setXYZ(k, x, y, z + 0.3); c.setXYZ(k++, ...col.map((v) => v * fade)); } at.set(id, [x, y, z + 0.3]); }
  p.needsUpdate = c.needsUpdate = true; W.lines.geometry.setDrawRange(0, k);
}
function chart() {
  const c = $("#chart"), g = c.getContext("2d"), H = W.history, t1 = H.at(-1)[0], max = Math.max(...H.map((h) => h[1])) * 1.1; g.clearRect(0, 0, 560, 150);
  const line = (k, color, w) => { g.beginPath(); H.forEach((h, i) => g[i ? "lineTo" : "moveTo"]((h[0] / t1) * 556 + 2, 146 - (h[k] / max) * 140)); g.strokeStyle = color; g.lineWidth = w; g.stroke(); };
  const x0 = (W.meta.tick / t1) * 556 + 2; g.fillStyle = "#efe6d81f"; g.fillRect(x0, 0, 1.5, 150); line(1, "#efe6d8", 3); line(2, "#ff5827", 3);
  $("#chartNote").textContent = `Archived to tick ${W.meta.tick.toLocaleString("en")}, live after it. Capped at ${W.world.config.ecology.limit}.`;
}

// ------------------------------------------------------------ selection
function card() {
  const a = $("#card"), c = S.selected; a.hidden = !c; if (!c) return;
  const alive = W.eco.cells.includes(c), p = c.p, o = W.bodies.get(c.id), n2 = (v) => v.toFixed(2), kin = W.eco.cells.filter((x) => x.family === c.family).length;
  const kind = p.hunter ? "Hunter" : "Grazer", limbs = c.genome.symmetry > 0.62 ? "radial" : "bilateral";
  const bar = (g, lo, cls) => { const v = c.genome[g], w = lo ? Math.abs(v) * 50 : v * 100, l = lo ? (v < 0 ? 50 - w : 50) : 0; return `<div class="gene ${cls}"><span>${g}</span><i><b style="left:${l}%;width:${w}%"></b></i></div>`; };
  a.innerHTML = `<h2>${kind} ${c.id}</h2><p>Generation ${c.generation} of family ${c.family}. ${alive ? `${kin} relatives alive.` : "Dead."}</p><div class="row"><button id="follow" class="${S.follow ? "on" : ""}">Follow</button><button id="close">Close</button></div>
  <dl><dt>Energy</dt><dd>${c.energy.toFixed(0)}</dd><dt>Age</dt><dd>${c.age} ticks</dd><dt>Parent</dt><dd>${c.parent || "founder"}</dd><dt>Mass</dt><dd>${n2(p.mass)}</dd><dt>Top speed</dt><dd>${n2(p.speed)}</dd><dt>Sight</dt><dd>${n2(p.sense)}</dd><dt>Body plan</dt><dd>${limbs}</dd><dt>Mesh</dt><dd>${(o?.userData.triangles ?? 0).toLocaleString("en")} triangles</dd></dl>
  ${Object.keys(BODY).map((g) => bar(g, false, "")).join("")}${Object.keys(BEHAVIOUR).map((g) => bar(g, true, "drive")).join("")}`;
  $("#follow").onclick = () => { S.follow = !S.follow; card(); }; $("#close").onclick = () => { S.selected = null; S.follow = false; card(); };
}
function select(id) { const c = W.frames.at(-1 - S.back)?.cells.find((x) => x[0] === id)?.[7]; if (!c) return; S.selected = c; S.follow = true; dress(c, 120, card); card(); const o = W.bodies.get(id); if (o) { const d = camera.position.clone().sub(controls.target).normalize().multiplyScalar(13); controls.target.copy(o.position); camera.position.copy(o.position).add(d); } }
let down = null; const ray = new THREE.Raycaster();
renderer.domElement.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
renderer.domElement.addEventListener("pointerup", (e) => { if (!W || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera); const v = new THREE.Vector3(); let best = null, d = Infinity; for (const o of W.bodies.values()) if (o.visible) { v.copy(o.position); const q = ray.ray.distanceToPoint(v), far = v.distanceTo(camera.position); if (q < Math.max(1.4, far * 0.025) && far < d) { best = o; d = far; } } if (best) select(best.userData.id); });

// ------------------------------------------------------------ controls
for (const id of Object.keys(NAMES)) { const b = document.createElement("button"); b.textContent = NAMES[id]; b.dataset.w = id; b.onclick = () => open(id); $("#worlds").append(b); }
const play = () => { S.playing = !S.playing; if (S.playing) S.back = 0; $("#play").textContent = S.playing ? "Pause" : "Play"; }; $("#play").onclick = play;
for (const b of $("#speeds").children) b.onclick = () => { S.speed = +b.dataset.s; for (const q of $("#speeds").children) q.classList.toggle("on", q === b); };
$("#rewind").oninput = (e) => { S.back = W.frames.length - 1 - +e.target.value; if (S.back && S.playing) play(); };
for (const b of $("#layers").children) b.onclick = () => { const l = b.dataset.l; S.layers[l] = !S.layers[l]; b.classList.toggle("on", S.layers[l]); W.food.visible = S.layers.food; W.lines.visible = S.layers.trails; W.skin.wireframe = S.layers.wire; W.ground.geometry.attributes.color.array.set(S.layers.fertile ? W.habitat : W.base); W.ground.geometry.attributes.color.needsUpdate = true; };
addEventListener("keydown", (e) => { if (e.code === "Space" && e.target === document.body) { e.preventDefault(); play(); } });
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); } addEventListener("resize", resize);

let before = performance.now(), debt = 0;
function frame(dt) {
  if (!W) return;
  if (S.playing) { debt += dt * 14 * S.speed; for (let k = 0; debt >= 1 && k < 24; k++, debt--) advance(); debt = Math.min(debt, 2); clock.value += dt; }
  place(0, dt); if (S.selected && Math.floor(before / 500) !== Math.floor((before + dt * 1000) / 500)) card();
  const o = S.selected && W.bodies.get(S.selected.id); if (o && S.follow) { const d = o.position.clone().sub(controls.target).multiplyScalar(Math.min(1, dt * 5)); controls.target.add(d); camera.position.add(d); }
  // A passer-by right in front of the lens steps aside.
  for (const [id, b] of W.bodies) if (b.visible && id !== S.selected?.id && b.position.distanceTo(camera.position) < 3.4) b.visible = false;
  controls.update(); const floor = sample(W.world.height, W.world.n, W.world.size, camera.position.x, camera.position.y); if (camera.position.z < floor + 0.8) camera.position.z = floor + 0.8;
  W.dome.position.copy(camera.position); W.sun.target.position.copy(controls.target); W.sun.position.copy(controls.target).add(X.set(...W.look.from)); renderer.render(W.scene, camera);
}
const manual = new URLSearchParams(location.search).has("step");   // the recorder advances the clock itself
function loop(t) { const dt = Math.min(0.1, (t - before) / 1000); frame(dt); before = t; requestAnimationFrame(loop); }
await open(Object.keys(NAMES).includes(location.hash.slice(1)) ? location.hash.slice(1) : "abyss"); chart();
globalThis.observatory = { S, select, open, frame, camera, controls, get W() { return W; }, get waiting() { return waiting.size; }, tick: (dt) => { frame(dt); before += dt * 1000; } };
if (!manual) requestAnimationFrame(loop);
