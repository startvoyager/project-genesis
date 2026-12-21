import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync, readFileSync } from "node:fs";
import { pair } from "./record.mjs";
import { once } from "node:events";
const ivory = "#f5ecd8",
  red = "#ff5827",
  gray = "#aba79f",
  muted = "#534e49",
  black = "#0c0c0d";
const data = JSON.parse(readFileSync("evidence/pairs.json"));
const canvas = createCanvas(1600, 900),
  g = canvas.getContext("2d");
function text(s, x, y, size, color = ivory, font = "mono", align = "left") {
  g.textAlign = align;
  g.fillStyle = color;
  g.font =
    font === "mono"
      ? size + 'px "DejaVu Sans Mono", monospace'
      : "bold " + size + 'px "Inter", sans-serif';
  g.fillText(String(s), x, y);
}
function line(x, y, a, b, color = muted, width = 1) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(a, b);
  g.stroke();
}
function dot(x, y, r, c) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
function clear() {
  g.fillStyle = black;
  g.fillRect(0, 0, 1600, 900);
}
function header(title, code) {
  clear();
  text("G   /   02     +     GENESIS", 54, 53, 20, ivory);
  text("ATTRACTOR AI     /     " + code, 1546, 53, 19, gray, "mono", "right");
  line(54, 80, 1546, 80);
  text(title, 52, 157, 58, ivory, "sans");
}
function axis(x, y, w, h) {
  for (let i = 0; i <= 10; i++)
    line(x + (i * w) / 10, y, x + (i * w) / 10, y + h, "#262629");
  for (let i = 0; i <= 6; i++)
    line(x, y + (h * i) / 6, x + w, y + (h * i) / 6, "#262629");
  for (const u of [x, x + w])
    for (const v of [y, y + h]) {
      line(u - 6, v, u + 6, v, gray);
      line(u, v - 6, u, v + 6, gray);
    }
}
function map() {
  header(
    "One particle. 1,024 alternate histories.",
    "01   /   INTERVENTION MATRIX",
  );
  const X = 168,
    Y = 239,
    dx = 29,
    dy = 18;
  text("REMOVED PARTICLE INDEX", X, 202, 16, gray);
  for (let j = 0; j < 32; j += 4)
    text(String(j).padStart(2, "0"), X + j * dx, Y - 9, 16);
  data.rows.forEach(({ seed, trials }, i) => {
    if (i % 2 === 0 || seed === 734)
      text(
        seed,
        X - 18,
        Y + 14 + i * dy,
        16,
        seed === 734 ? red : gray,
        "mono",
        "right",
      );
    for (const t of trials) {
      const x = X + t.missing * dx,
        y = Y + i * dy;
      g.fillStyle = t.flip === null ? "#44444a" : t.flip ? red : "#ded6c6";
      g.fillRect(x, y, dx - 3, dy - 3);
      if (seed === 734 && t.missing === 6) dot(x + 13, y + 7, 5, black);
    }
  });
  const trials = data.rows.flatMap((r) => r.trials);
  const flips = trials.filter((t) => t.flip).length,
    eligible = trials.filter((t) => t.flip !== null).length;
  text(((flips * 100) / eligible).toFixed(1) + "%", 1155, 326, 90, red, "sans");
  text("of decisive pairs", 1160, 368, 27, ivory, "sans");
  for (const [i, n, label, c] of [
    [0, flips, "Leader changed", red],
    [1, eligible - flips, "Leader held", ivory],
    [2, trials.length - eligible, "Unresolved", gray],
  ]) {
    const y = 460 + 64 * i;
    line(1160, y - 32, 1535, y - 32);
    dot(1168, y - 7, 6, c);
    text(label, 1189, y, 20, c);
    text(n, 1535, y, 21, c, "mono", "right");
  }
  text("●   734 / 06", 1160, 710, 23, red);
  text("Selected replay", 1160, 747, 20, gray);
  text("32 SEEDS     ×     32 DELETIONS PER SEED", 54, 868, 18, gray);
  text("ENDPOINT    /    T + 5,000", 1546, 868, 18, gray, "mono", "right");
}
function scope(k) {
  header("The missing particle", "02   /   PAIRED REPLAY");
  text(
    "SEED 734     /     T + " + String(k * 10).padStart(4, "0"),
    1546,
    149,
    22,
    gray,
    "mono",
    "right",
  );
  pair.forEach((world, i) => {
    const x = 56 + i * 766,
      y = 255,
      w = 720,
      h = 468,
      c = i ? red : ivory;
    const f = world.frames[k];
    text(
      i ? "B    /    PARTICLE 06 REMOVED" : "A    /    CONTROL",
      x,
      221,
      20,
      c,
    );
    axis(x, y, w, h);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.globalCompositeOperation = "lighter";
    const last = new Map();
    for (let j = Math.max(0, k - 33); j <= k; j++) {
      for (const [id, a, b, family] of world.frames[j].cells) {
        const u = x + a * 0.72,
          v = y + b * 0.72;
        if (last.has(id)) {
          g.globalAlpha = (1 - (k - j) / 34) ** 2 * 0.74;
          line(
            ...last.get(id),
            u,
            v,
            family === world.leaders[0] ? c : gray,
            1.7,
          );
        }
        last.set(id, [u, v]);
      }
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    for (const [, a, b, family] of f.cells) {
      const u = x + a * 0.72,
        v = y + b * 0.72;
      dot(u, v, 9, c + "22");
      dot(u, v, 3.8, c);
      dot(u, v, 1.6, black);
    }
    g.restore();
    const lead = f.counts.indexOf(Math.max(...f.counts)) + 1;
    text(f.cells.length + " cells", x, 798, 38, c, "sans");
    text(
      f.counts.filter(Boolean).length +
        (f.counts.filter(Boolean).length === 1 ? " family" : " families"),
      x + 253,
      798,
      23,
      gray,
    );
    text(
      "F" + lead + "  /  " + Math.max(...f.counts),
      x + w,
      798,
      24,
      c,
      "mono",
      "right",
    );
  });
  line(55, 846, 1545, 846);
  line(55, 846, 55 + (1490 * k) / 500, 846, red, 4);
}
function sculpture(theta) {
  header("A fossil of motion", "03   /   SPACE–TIME PROJECTION");
  text("SEED   734", 1546, 145, 21, gray, "mono", "right");
  for (const [i, world] of pair.entries()) {
    const c = i ? red : ivory,
      cy = 350 + 323 * i;
    const project = ([t, x, y]) => {
      const u = (x - 500) * 0.23,
        v = (y - 325) * 0.31;
      const z = u * Math.cos(theta) - v * Math.sin(theta);
      return [
        228 + t * 0.22 + z * 0.87,
        cy + (u * Math.sin(theta) + v * Math.cos(theta)) * 0.9 - z * 0.16,
      ];
    };
    for (let t = 0; t <= 5000; t += 1000) {
      for (const [a, b] of [
        [
          [0, 0],
          [1000, 0],
        ],
        [
          [1000, 0],
          [1000, 650],
        ],
        [
          [1000, 650],
          [0, 650],
        ],
        [
          [0, 650],
          [0, 0],
        ],
      ])
        line(...project([t, ...a]), ...project([t, ...b]), "#363538");
    }
    g.globalCompositeOperation = "lighter";
    for (const { points, family } of world.paths) {
      g.beginPath();
      for (const p of points) g.lineTo(...project(p));
      g.lineWidth = family === world.leaders[0] ? 1.12 : 0.87;
      g.strokeStyle = c + (family === world.leaders[0] ? "9a" : "4d");
      g.stroke();
      if (points.at(-1)[0] === 5000) dot(...project(points.at(-1)), 2, c);
    }
    g.globalCompositeOperation = "source-over";
    text(i ? "B" : "A", 55, cy + 8, 29, c, "sans");
    text("F" + world.leaders[0], 1546, cy, 31, c, "sans", "right");
    text(world.n + " CELLS", 1546, cy + 31, 16, gray, "mono", "right");
  }
  line(55, 842, 1545, 842);
  text("TIME   →    0 TO 5,000 TICKS", 55, 878, 17, gray);
  text("ONE THREAD PER SAMPLED CELL", 1545, 878, 17, gray, "mono", "right");
}
const png = (name) =>
  writeFileSync("plates/" + name + ".png", canvas.toBuffer("image/png"));
if (process.argv.includes("--film")) {
  for (let i = 0; i < 432; i++) {
    if (i < 54) map();
    else if (i < 318) scope(Math.min(500, Math.round(((i - 54) * 500) / 238)));
    else sculpture(0.32 + (i - 318) * 0.016);
    g.fillStyle = "#0c0c0d";
    const distance = Math.min(i, Math.abs(i - 54), Math.abs(i - 318), 432 - i);
    g.globalAlpha = Math.max(0, 1 - distance / 7);
    g.fillRect(0, 0, 1600, 900);
    g.globalAlpha = 1;
    if (!process.stdout.write(canvas.toBuffer("image/jpeg", 92)))
      await once(process.stdout, "drain");
  }
} else {
  map();
  png("matrix");
  scope(500);
  png("terminal");
  sculpture(0.72);
  png("space-time");
}
