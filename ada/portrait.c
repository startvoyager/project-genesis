// Sphere-traced portrait of one genome. Writes a binary PPM to stdout.
//   gcc -O3 -march=native -ffast-math ada/portrait.c -lm -o /tmp/portrait
//   /tmp/portrait W H speed sense size diet flock threshold [yaw] > cell.ppm
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
typedef struct { float x, y, z; } v3;
static float G[6];
static _Thread_local int MAT;
static inline v3 V(float x, float y, float z) { v3 r = {x, y, z}; return r; }
static inline v3 add(v3 a, v3 b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline v3 mul(v3 a, float s) { return V(a.x * s, a.y * s, a.z * s); }
static inline float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline v3 norm(v3 a) { return mul(a, 1.f / sqrtf(dot(a, a) + 1e-12f)); }
static float map(v3 p) {
  float speed = G[0], sense = G[1], size = G[2], diet = G[3], flock = G[4], thr = G[5];
  float a = 0.95f + 0.75f * speed, b = 0.42f + 0.45f * size;
  v3 q = V(p.x / a, p.y / b, p.z / b);
  float k0 = sqrtf(dot(q, q)), k1 = sqrtf(q.x * q.x / (a * a) + q.y * q.y / (b * b) + q.z * q.z / (b * b));
  float d = k0 * (k0 - 1.f) / (k1 + 1e-6f);
  float th = atan2f(p.z, p.y), u = fmaxf(-1.f, fminf(1.f, p.x / a)), taper = 1.f - u * u;
  float ribs = 5.f + roundf(14.f * flock);
  d -= 0.05f * b * cosf(ribs * th + 4.f * sense * u) * taper;          // ribs: flock, twist: sense
  d += 0.018f * sinf(11.f * p.x) * sinf(11.f * p.y) * sinf(11.f * p.z); // pores
  float hs = fminf(1.f, fmaxf(0.f, (diet - thr + 0.03f) / 0.06f)); hs = hs * hs * (3.f - 2.f * hs);
  float hunter = hs * (0.35f + 1.6f * fmaxf(0.f, diet - thr));
  float s1 = powf(0.5f + 0.5f * cosf(6.f * th + 3.f * u), 14.f) * powf(0.5f + 0.5f * cosf(9.f * u), 10.f);
  d -= (0.07f * sense + hunter) * b * s1 * taper;                        // cilia, or spines on a hunter
  // The body is a thin shell cut into lace by a gyroid, around a solid nucleus.
  float k = 10.5f;
  float g = sinf(k * p.x) * cosf(k * p.y) + sinf(k * p.y) * cosf(k * p.z) + sinf(k * p.z) * cosf(k * p.x);
  float lace = (fabsf(g) - 0.78f) / k * 0.8f;
  float shell = fmaxf(fabsf(d + 0.03f) - 0.03f, lace);
  if (s1 * taper > 0.02f) shell = fminf(shell, d);                        // spines stay solid
  float core = sqrtf(dot(p, p)) - 0.26f * b - 0.08f;
  MAT = core < shell;
  return fminf(shell, core) * 0.3f;
}
static v3 normal(v3 p) {
  float e = 0.002f;
  return norm(V(map(V(p.x + e, p.y, p.z)) - map(V(p.x - e, p.y, p.z)), map(V(p.x, p.y + e, p.z)) - map(V(p.x, p.y - e, p.z)),
                map(V(p.x, p.y, p.z + e)) - map(V(p.x, p.y, p.z - e))));
}
int main(int c, char **v) {
  int W = atoi(v[1]), H = atoi(v[2]), S = 3;
  for (int i = 0; i < 6; i++) G[i] = atof(v[3 + i]);
  float hb = fminf(1.f, fmaxf(0.f, (G[3] - G[5] + 0.03f) / 0.06f)); hb = hb * hb * (3.f - 2.f * hb);
  v3 glow = add(mul(V(0.35f, 0.95f, 0.82f), 1.f - hb), mul(V(1.f, 0.27f, 0.08f), hb));
  float yaw = c > 9 ? atof(v[9]) : 0.62f;
  float cy = cosf(yaw), sy = sinf(yaw), cp = cosf(0.42f), sp = sinf(0.42f);
  unsigned char *img = malloc(W * H * 3);
  #pragma omp parallel for
  for (int j = 0; j < H; j++)
    for (int i = 0; i < W; i++) {
      v3 acc = V(0, 0, 0);
      for (int sj = 0; sj < S; sj++)
        for (int si = 0; si < S; si++) {
          float x = ((i + (si + .5f) / S) / W - .5f) * 5.2f * W / H * H / W * ((float)W / H), y = (.5f - (j + (sj + .5f) / S) / H) * 3.7f;
          x = ((i + (si + .5f) / S) / W - .5f) * 3.7f * ((float)W / H);
          // Orthographic camera, rotated into body space.
          v3 ro = V(x, y, 6.f), rd = V(0, 0, -1.f);
          #define ROT(a) { float t = a.y * cp - a.z * sp; a.z = a.y * sp + a.z * cp; a.y = t; t = a.x * cy + a.z * sy; a.z = -a.x * sy + a.z * cy; a.x = t; }
          ROT(ro) ROT(rd)
          float t = 0, near = 1e9f; int hit = 0; v3 p = ro;
          for (int k = 0; k < 500 && t < 12.f; k++) {
            p = add(ro, mul(rd, t));
            float d = map(p);
            float r2 = dot(p, p); if (r2 < near) near = r2;
            if (d < 0.0015f) { hit = 1; break; }
            t += d;
          }
          v3 col = V(0, 0, 0);
          if (hit && MAT) {
            v3 n = normal(p);
            float f = powf(fmaxf(0.f, -dot(n, rd)), 0.6f);
            col = add(mul(glow, 2.2f * f), mul(V(1.f, 0.9f, 0.7f), 0.9f * f * f * f));
          } else if (hit) {
            v3 n = normal(p), key = norm(V(-0.5f, 0.75f, 0.45f)), fill = norm(V(0.7f, -0.2f, 0.5f));
            #define ROTV(a) ROT(a)
            ROTV(key) ROTV(fill)
            float ao = 0; for (int k = 1; k <= 5; k++) { float h = 0.06f * k; ao += (h - map(add(p, mul(n, h))) / 0.3f) / (float)(1 << k); }
            ao = fmaxf(0.f, 1.f - 2.2f * ao);
            float dif = fmaxf(0.f, dot(n, key)), fl = fmaxf(0.f, dot(n, fill));
            float fres = powf(1.f - fmaxf(0.f, -dot(n, rd)), 3.f);
            v3 hv = norm(add(key, mul(rd, -1.f)));
            float spec = powf(fmaxf(0.f, dot(n, hv)), 48.f);
            v3 bone = V(0.80f, 0.73f, 0.60f);
            col = mul(bone, (0.05f + 0.85f * dif + 0.12f * fl) * ao);
            col = add(col, mul(V(1.f, 0.96f, 0.88f), 0.55f * spec * ao));
            col = add(col, mul(V(0.55f, 0.7f, 0.75f), 0.35f * fres));
            // Light from the nucleus shows through the thin shell and in the hollows.
            float thin = expf(-2.4f * sqrtf(dot(p, p)));
            col = add(col, mul(glow, 1.5f * thin * (1.2f - ao)));
          }
          col = add(col, mul(glow, (hit ? 0.15f : 0.42f) * expf(-near * (hit ? 3.5f : 1.3f))));
          acc = add(acc, col);
        }
      acc = mul(acc, 1.f / (S * S));
      float ch[3] = {acc.x, acc.y, acc.z};
      for (int k = 0; k < 3; k++) { float f = ch[k] / (1.f + 0.35f * ch[k]); img[(j * W + i) * 3 + k] = (unsigned char)(255.f * powf(fminf(1.f, fmaxf(0.f, f)), 1.f / 2.2f)); }
    }
  printf("P6\n%d %d\n255\n", W, H);
  fwrite(img, 1, W * H * 3, stdout);
  return 0;
}
