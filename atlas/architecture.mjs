import { PairWorld } from "./engine.mjs";
import { writeFileSync } from "node:fs";

const pool = new PairWorld(734);
const orange = "#ff5827",
  ink = "#181713";
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="920" viewBox="0 0 1600 920"><rect width="1600" height="920" fill="#efece5"/>';
function label(x, y, size, value, color = ink, bold = false) {
  svg +=
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" fill="' +
    color +
    '" font-family="' +
    (bold ? "Arial,sans-serif" : "monospace") +
    '" font-weight="' +
    (bold ? 700 : 400) +
    '">' +
    value +
    "</text>";
}
function line(a, b, stroke = ink, width = 1, dash = "") {
  svg +=
    '<path d="M' +
    a +
    " L" +
    b +
    '" fill="none" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '" stroke-dasharray="' +
    dash +
    '"/>';
}
function dot([x, y], r, fill) {
  svg +=
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>';
}
label(
  60,
  64,
  20,
  "PROJECT GENESIS    /    02                                          FIG. 04      +      EXPLODED VIEW",
);
line([60, 90], [1540, 90]);
label(56, 169, 61, "Anatomy of a fork", ink, true);
const project = (x, y, z) => [
  400 + 0.5 * x - 0.43 * y,
  215 + 0.14 * x + 0.15 * y + z * 205,
];
for (const [x, y] of [
  [0, 0],
  [1000, 0],
  [1000, 650],
  [0, 650],
])
  line(project(x, y, 0), project(x, y, 2), "#959087", 1, "5 5");
for (const layer of [2, 1, 0]) {
  const pt = (x, y) => project(x, y, layer);
  const corners = [pt(0, 0), pt(1000, 0), pt(1000, 650), pt(0, 650)];
  svg +=
    '<polygon points="' +
    corners.join(" ") +
    '" fill="#fffcf5" fill-opacity=".92" stroke="' +
    ink +
    '" stroke-width="1.8"/>';
  for (let i = 1; i < 10; i++) {
    line(pt(100 * i, 0), pt(100 * i, 650), "#ddd9d2");
    line(pt(0, 65 * i), pt(1000, 65 * i), "#ddd9d2");
  }
  if (layer === 0)
    for (const c of pool.cells) {
      dot(pt(c.x, c.y), 5, ink);
      const d = 19;
      line(
        pt(c.x, c.y),
        pt(c.x + d * Math.cos(c.angle), c.y + d * Math.sin(c.angle)),
        ink,
        2,
      );
    }
  if (layer === 1) for (const f of pool.food) dot(pt(f.x, f.y), 2.6, ink);
  if (layer === 2)
    pool.food.forEach((f, i) => {
      if (i !== 6) dot(pt(f.x, f.y), 2.6, "#97938e");
    });
  const y = pt(1000, 0)[1];
  line([900, y], [1010, y], ink, 1);
  dot([900, y], 4, ink);
  label(
    1040,
    y - 54,
    18,
    "0" + (layer + 1) + "   /   " + ["STATE", "CONTROL", "INTERVENTION"][layer],
  );
  label(
    1040,
    y + 1,
    36,
    ["64 founders", "320 particles", "319 particles"][layer],
    ink,
    true,
  );
  label(
    1040,
    y + 44,
    20,
    [
      "Shared traits and positions",
      "All initial food retained",
      "Remove P06 before tick 1",
    ][layer],
  );
}
const f = pool.food[6],
  a = project(f.x, f.y, 1),
  b = project(f.x, f.y, 2);
line(a, b, orange, 3, "7 5");
dot(a, 10, orange);
dot(b, 13, orange);
dot(b, 9, "#fffcf5");
label(b[0] + 22, b[1] + 6, 20, "P06", orange);
svg += "</svg>";
writeFileSync("plates/anatomy.svg", svg);
