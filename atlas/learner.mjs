// Fixed hyperparameters. Standardize from calibration examples only.
// Logistic regression with an unpenalized intercept and L2 weight decay.
const vector = (x) => [
  x.first === null ? 0 : 1,
  x.first ?? 121,
  Math.log1p(x.peak),
  Math.abs(x.deltaN),
  x.earlyTV ?? 0,
];
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const sigmoid = (x) => 1 / (1 + Math.exp(-x));

export function fit(examples) {
  const rows = examples.filter((x) => x.flip !== null);
  if (!rows.length) throw Error("Calibration needs resolved labels");
  const raw = rows.map(vector);
  const average = (fn) => raw.reduce((s, v) => s + fn(v), 0) / raw.length;
  const mu = raw[0].map((_, i) => average((v) => v[i]));
  const sd = mu.map((m, i) => Math.sqrt(average((v) => (v[i] - m) ** 2)) || 1);
  const normalize = (x) => [1, ...vector(x).map((v, i) => (v - mu[i]) / sd[i])];
  const X = rows.map(normalize);
  const beta = X[0].map(() => 0);
  for (let t = 0; t < 400; t++) {
    const residual = X.map(
      (r, i) => sigmoid(dot(r, beta)) - Number(rows[i].flip),
    );
    const grad = beta.map(
      (v, j) =>
        residual.reduce((s, e, i) => s + e * X[i][j], 0) / rows.length +
        (j ? 0.03 * v : 0),
    );
    grad.forEach((g, j) => {
      beta[j] -= 0.15 * g;
    });
  }
  return (x) => sigmoid(dot(normalize(x), beta));
}
