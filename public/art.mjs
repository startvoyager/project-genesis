import { W, H } from "./world.mjs";
const tau = Math.PI * 2;
const { cos, sin } = Math;

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
}

function halo(ctx, x, y, r, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + "00");
  dot(ctx, x, y, r, gradient);
}

// Pre-render the water once. Decorative dust never draws from the simulation RNG.
export function water() {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1040;
  const g = canvas.getContext("2d");
  g.scale(1.6, 1.6);
  g.fillStyle = "#020813";
  g.fillRect(0, 0, W, H);
  halo(g, 310, 170, 490, "#063d56");
  halo(g, 785, 470, 510, "#13295f");
  for (let i = 1; i < 9500; i++) {
    const x = ((((sin(i * 415) * 4567) % 1) + 1) * W) % W;
    const y = ((((sin(i * 17) * 1234) % 1) + 1) * H) % H;
    dot(g, x, y, (i % 9) * 0.09, "#93d4ff32");
    if (i % 24 === 0) halo(g, x, y, 4 + (i % 11), "#3692cb13");
  }
  return canvas;
}

export function plankton(g, c, t) {
  const { size, speed, diet, sense } = c.dna;
  const color =
    diet > 0.72
      ? "#ff8264"
      : ["#56ffdc", "#5acfff", "#b5a0ff", "#82f8ac"][c.family % 4];
  const phase = t * 0.17 + c.id;
  g.save();
  g.rotate(c.angle);
  const r = 6 + size * 10;
  g.scale(r, r);
  halo(g, 0, 0, 3.8, color + "38");
  for (let j = -1; j <= 1; j++) {
    g.beginPath();
    for (let i = 0; i < 36; i++) {
      const u = i / 35;
      g.lineTo(
        -0.65 - u * (1.6 + speed * 2),
        j * (0.22 + 0.34 * u) + sin(phase - 7 * u + j * 0.4) * u * 0.5,
      );
    }
    g.strokeStyle = color + "ad";
    g.lineWidth = 0.055 * (1.2 - 0.8 * Math.abs(j));
    g.stroke();
  }
  const lobes = 3 + Math.floor(sense * 6);
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * tau;
      const length =
        (1 - k * 0.13) *
        (1 + 0.095 * sin(a * lobes + phase * 0.35) + 0.06 * cos(2 * a - phase));
      const x = cos(a) * length * 1.16,
        y = sin(a) * length * (0.6 + sense * 0.34);
      g.lineTo(x, y);
      if (!k && i % 4 === 0) {
        g.lineTo(x * 1.18, y * 1.18);
        g.lineTo(x, y);
      }
    }
    g.fillStyle = color + "23";
    g.fill();
    g.strokeStyle = color + (k ? "72" : "ed");
    g.lineWidth = k ? 0.027 : 0.06;
    g.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4 + phase * 0.04;
    dot(
      g,
      cos(a) * (0.25 + i / 35),
      sin(a) * (0.15 + i / 44),
      0.024 + (i % 3) * 0.016,
      color,
    );
  }
  halo(g, 0.12, 0, 0.68, color);
  dot(g, 0.12, 0, 0.24, "#0a1a39");
  dot(g, 0.16, -0.04, 0.14, "#f1ffff");
  g.restore();
}

export function draw(g, back, w, focus) {
  g.setTransform(1.6, 0, 0, 1.6, 0, 0);
  g.drawImage(back, 0, 0, W, H);
  for (const f of w.food) {
    halo(g, f.x, f.y, 6, "#80ff9990");
    dot(g, f.x, f.y, 1.45, "#c7ff9e");
  }
  for (const c of w.cells) {
    g.save();
    g.translate(c.x, c.y);
    if (focus && c.family === focus.family) {
      g.strokeStyle = c === focus ? "#ffffff" : "#ffffff65";
      g.lineWidth = c === focus ? 1.4 : 0.8;
      g.beginPath();
      g.arc(0, 0, 26, 0, tau);
      g.stroke();
    }
    plankton(g, c, w.tick);
    g.restore();
  }
}
