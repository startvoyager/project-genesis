import { PairWorld, endpoint, compare } from "./engine.mjs";
import { emitKeypressEvents } from "node:readline";

const [seed = 734, missing = 6] = process.argv.slice(2).map(Number);
if (
  !Number.isInteger(seed) ||
  seed < 0 ||
  seed > 4294967295 ||
  !Number.isInteger(missing) ||
  missing < 0 ||
  missing >= 320
)
  throw Error("Expected unsigned seed and particle 0..319");
const a = new PairWorld(seed),
  b = new PairWorld(seed, missing);
const frames = [];
for (let tick = 0; tick <= 5000; tick++) {
  if (tick % 10 === 0) frames.push([a.counts(), b.counts()]);
  if (tick < 5000) {
    a.step();
    b.step();
  }
}

const interactive = process.stdin.isTTY && process.stdout.isTTY;
let index = interactive ? 0 : 500;
const pad = (x) => String(x).padStart(3);
function draw() {
  const [l, r] = frames[index],
    { tv } = compare(l, r);
  const top = l
    .map((v, i) => [i + 1, v, r[i]])
    .filter(([, x, y]) => x + y)
    .sort((a, b) => b[1] + b[2] - a[1] - a[2])
    .slice(0, 10);
  const width = Math.min(
    24,
    Math.max(3, Math.floor(((process.stdout.columns || 80) - 24) / 2)),
  );
  const high = Math.max(...l, ...r, 1);
  const bar = (n) => "━".repeat(Math.round((n * width) / high));
  const label = (s, color) =>
    interactive ? "\x1b[38;5;" + color + "m" + s + "\x1b[0m" : s;
  const totals = [l, r].map(endpoint);
  const lines = [
    "PROJECT GENESIS    /    " +
      seed +
      "   − P" +
      missing +
      "     /    T + " +
      index * 10,
    "Control " +
      totals[0].n +
      "     Edited " +
      totals[1].n +
      "     TV " +
      (tv ?? "n/a"),
    "",
  ];
  for (const [id, x, y] of top) {
    lines.push(
      label(bar(x).padStart(width) + " " + pad(x), 230) +
        "   F" +
        pad(id) +
        "   " +
        label(pad(y) + " " + bar(y), 202),
    );
  }
  if (interactive)
    lines.push("", "← → 10 ticks    ↑ ↓ 500 ticks    Home / End    Q quit");
  process.stdout.write(
    (interactive ? "\x1b[2J\x1b[H" : "") + lines.join("\n") + "\n",
  );
}
if (interactive) {
  emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdout.write("\x1b[?1049h");
  process.on("exit", () => {
    process.stdin.setRawMode(false);
    process.stdout.write("\x1b[?1049l");
  });
  process.stdin.on("keypress", (_, key) => {
    if (
      key.name === "q" ||
      key.name === "escape" ||
      (key.ctrl && key.name === "c")
    )
      process.exit();
    index = Math.max(
      0,
      Math.min(
        500,
        index +
          ({ left: -1, right: 1, up: 50, down: -50, home: -500, end: 500 }[
            key.name
          ] ?? 0),
      ),
    );
    draw();
  });
}
draw();
