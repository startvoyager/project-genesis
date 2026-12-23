// Grows bodies away from the page's main thread: genome in, mesh out.
import { grow } from "./lib/morphogenesis/body.mjs";
import { rock } from "./lib/worlds/rocks.mjs";
onmessage = ({ data }) => {
  if (data.rock) { const m = rock(data.rock, 46), p = new Float32Array(m.positions), i = new Uint32Array(m.indices); postMessage({ key: data.key, positions: p, indices: i }, [p.buffer, i.buffer]); return; }
  const b = grow(data.genome, data.detail), n = b.positions.length / 3, walking = data.genome.stance > 0.55;
  // One pivot, one phase and one weight per vertex are enough to move limbs in
  // the vertex shader; the full rig lives in the GLB files.
  const pivot = new Float32Array(3 * n), swing = new Float32Array(3 * n);
  for (let v = 0; v < n; v++) for (let k = 0; k < 4; k++) {
    const w = b.weight[4 * v + k], bone = b.bones[b.joint[4 * v + k]];
    if (!w || bone.role !== "limb") continue;
    swing[3 * v] += w;
    if (swing[3 * v + 2] === 0) {
      const root = bone.name.endsWith("b") ? b.bones[bone.parent] : bone, o = bone.order ?? 0;
      pivot.set(root.head, 3 * v); swing[3 * v + 1] = walking ? Math.PI * (((o >> 1) + o) % 2) : (o >> 1) * 0.8; swing[3 * v + 2] = root.head[1] < 0 ? -1 : 1;
    }
  }
  const m = { key: data.key, positions: new Float32Array(b.positions), indices: new Uint32Array(b.indices), color: new Float32Array(b.color), pivot, swing, eyes: b.eyes.map((e) => ({ p: e.p, r: e.r })), low: 0, triangles: b.indices.length / 3, walking };
  for (let v = 0; v < n; v++) m.low = Math.min(m.low, m.positions[3 * v + 2]);
  postMessage(m, [m.positions.buffer, m.indices.buffer, m.color.buffer, pivot.buffer, swing.buffer]);
};
