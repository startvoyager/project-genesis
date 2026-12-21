import { World, W, H, traits } from "./world.mjs";
import { water, draw, plankton } from "./art.mjs";

const $ = (id) => document.getElementById(id);
const ctx = (id) => $(id).getContext("2d");
const back = water();
const params = new URLSearchParams(location.search);
let w = new World(Number(params.get("seed") ?? 731));
let paused = params.has("pause"),
  speed = 1,
  focus = null;
let changes = [];
let shared = !params.has("seed") && !paused;
function fork() {
  shared = false;
  $("join").disabled = false;
}
function sync() {
  const now = Date.now();
  const seed = Math.floor(now / 900000);
  const target = Math.floor(((now % 900000) * 15) / 1000);
  if (seed !== w.seed || target < w.tick) {
    w = new World(seed);
    changes = [];
    focus = null;
  }
  while (w.tick < target) w.step();
}
$("join").onclick = () => location.assign(location.pathname);
$("join").disabled = shared;
const row = (key, value) =>
  '<div class="row">' + key + "<span>" + value + "</span></div>";

function overview(s) {
  $("metrics").innerHTML = Object.entries({
    Living: s.living,
    Families: s.families,
    Births: s.births,
    Deaths: s.deaths,
  })
    .map(([k, v]) => "<div><label>" + k + "</label><b>" + v + "</b></div>")
    .join("");
  $("counts").innerHTML =
    row("Deepest generation", s.generation) +
    row("Mutations", s.mutations) +
    row("Predation events", s.kills);
  const g = ctx("graph");
  g.clearRect(0, 0, 600, 146);
  const h = w.history;
  $("span").textContent = h[0].tick + " – " + s.tick + " ticks";
  const high = Math.max(...h.map((x) => x.living), s.living, 1);
  g.beginPath();
  for (const p of [...h, s]) {
    g.lineTo(
      ((p.tick - h[0].tick) * 600) / Math.max(1, s.tick - h[0].tick),
      142 - (136 * p.living) / high,
    );
  }
  g.strokeStyle = "#89fada";
  g.lineWidth = 3;
  g.stroke();
  if (!s.tick) return;
  g.lineTo(600, 146);
  g.lineTo(0, 146);
  const shade = g.createLinearGradient(0, 0, 0, 146);
  shade.addColorStop(0, "#5de4be50");
  shade.addColorStop(1, "#5de4be00");
  g.fillStyle = shade;
  g.fill();
}

function specimen(c) {
  const g = ctx("portrait");
  g.clearRect(0, 0, 600, 310);
  if (!c) {
    $("genes").textContent = "No living cells remain.";
    return;
  }
  g.save();
  g.translate(380, 155);
  const scale = 106 / (6 + 10 * c.dna.size);
  g.scale(scale, scale);
  g.rotate(-c.angle - 0.3);
  plankton(g, c, w.tick);
  g.restore();
  $("genes").innerHTML =
    row(
      c.dna.diet > 0.72 ? "Hunter" : "Grazer",
      "#" + c.id + " / F" + c.family,
    ) +
    row("Parent", c.parent ?? "Founder") +
    row("Generation", c.generation) +
    row("Energy", c.energy.toFixed(1)) +
    traits
      .map((k) => row(k[0].toUpperCase() + k.slice(1), c.dna[k].toFixed(3)))
      .join("");
}

function render() {
  const detail = !$("detail").hidden;
  if (detail && !w.cells.includes(focus)) {
    focus = w.cells.find((c) => c.family === focus?.family) ?? w.cells[0];
  }
  draw(ctx("ocean"), back, w, detail ? focus : null);
  if (detail) specimen(focus);
  else overview(w.stats());
  $("seed").textContent = "Seed " + w.seed;
  $("clock").textContent = "Tick " + String(w.tick).padStart(6, "0");
  $("status").textContent = !w.cells.length
    ? "Extinct"
    : paused
      ? "Paused"
      : shared
        ? "● Live"
        : "● Local";
  $("pause").textContent = paused ? "Play" : "Pause";
  $("supply").textContent = w.rain + "%";
  $("rate").textContent = w.mutation + "%";
}

function tab(detail) {
  $("overview").classList.toggle("on", !detail);
  $("inspect").classList.toggle("on", detail);
  $("summary").hidden = detail;
  $("detail").hidden = !detail;
  render();
}

$("ocean").onclick = (e) => {
  const box = e.currentTarget.getBoundingClientRect();
  const dist = (c) =>
    Math.hypot(
      c.x - (e.offsetX * W) / box.width,
      c.y - (e.offsetY * H) / box.height,
    );
  focus = w.cells.slice().sort((a, b) => dist(a) - dist(b))[0];
  tab(true);
};
$("overview").onclick = () => tab(false);
$("inspect").onclick = () => tab(true);
$("next").onclick = () => {
  focus = w.cells[(w.cells.indexOf(focus) + 1) % w.cells.length];
  render();
};
$("pause").onclick = () => {
  fork();
  paused = !paused;
  render();
};
$("speed").onclick = () => {
  fork();
  speed = speed === 16 ? 1 : speed * 4;
  $("speed").textContent = speed + "×";
};
function configure() {
  fork();
  w.rain = Number($("rain").value);
  w.mutation = Number($("mutation").value);
  changes.push({ tick: w.tick, rain: w.rain, mutation: w.mutation });
  render();
}
$("rain").oninput = $("mutation").oninput = configure;
function start(seed) {
  w = new World(seed);
  changes = [];
  configure();
  tab(false);
  const url = new URL(location.href);
  url.searchParams.set("seed", w.seed);
  history.replaceState(null, "", url);
}
$("reset").onclick = () => start(w.seed);
$("fresh").onclick = () => start(crypto.getRandomValues(new Uint32Array(1))[0]);
$("guide").onclick = () => document.querySelector("dialog").showModal();
$("save").onclick = () => {
  const link = document.createElement("a");
  link.download = "genesis-" + w.seed + "-" + w.tick + ".json";
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify({ world: w, changes })], {
      type: "application/json",
    }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
if (shared) sync();
render();
setInterval(() => {
  if (paused || document.hidden) return;
  if (shared) {
    const previous = w.tick;
    sync();
    if (previous === w.tick) return;
  } else {
    if (!w.cells.length) return;
    for (let i = 0; i < speed; i++) w.step();
  }
  render();
}, 1000 / 15);
