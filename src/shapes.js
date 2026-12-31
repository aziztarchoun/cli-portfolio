// Signed distance functions: each returns the distance from a point to the
// surface of a shape that fits in a sphere of radius ~1.2. y is up, z faces you.

const { hypot, max, min, abs } = Math;

const smin = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
const cut = (a, b, k) => -smin(-a, b, k);

const ellipsoid = (x, y, z, a, b, c) => {
  const k0 = hypot(x / a, y / b, z / c);
  const k1 = hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-6 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1;
};

const capsule = (x, y, z, ax, ay, bx, by, r) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return hypot(x - ax - dx * t, y - ay - dy * t, z) - r;
};

const cylinder = (x, y, z, r, half) => {
  const a = hypot(x, z) - r;
  const b = abs(y) - half;
  return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0));
};

const leaf = (x, y, z, side) => {
  const px = x * side - 0.42;
  const py = y - 0.42;
  const c = 0.82;
  const s = 0.57;
  return ellipsoid(px * c + py * s, py * c - px * s, z, 0.52, 0.23, 0.1);
};

export const SHAPES = {
  head(x, y, z) {
    const ax = abs(x);
    let d = ellipsoid(x, y - 0.32, z + 0.08, 0.62, 0.7, 0.76);
    d = smin(d, ellipsoid(x, y + 0.28, z - 0.14, 0.43, 0.52, 0.5), 0.22);
    d = smin(d, cylinder(x, y + 0.85, z + 0.18, 0.27, 0.32), 0.18);
    d = cut(d, ellipsoid(ax - 0.24, y - 0.12, z - 0.74, 0.17, 0.11, 0.16), 0.12);
    d = smin(d, ellipsoid(x, y + 0.06, z - 0.68, 0.09, 0.22, 0.17), 0.09);
    d = cut(d, ellipsoid(x, y + 0.42, z - 0.66, 0.2, 0.035, 0.14), 0.05);
    return smin(d, ellipsoid(ax - 0.61, y - 0.08, z + 0.06, 0.07, 0.19, 0.12), 0.05);
  },
  pin(x, y, z) {
    const t = max(0, min(1, (0.35 - y) / 1.35));
    const body = (hypot(x, y - 0.35 + 1.35 * t, z) - 0.62 * (1 - t) - 0.02) * 0.8;
    return cut(body, hypot(x, y - 0.38) - 0.25, 0.04);
  },
  sprout(x, y, z) {
    const pot = cylinder(x, y + 0.78, z, 0.42 + (y + 0.78) * 0.25, 0.26) * 0.9;
    const stem = capsule(x, y, z, 0, -0.6, 0, 0.18, 0.06);
    const leaves = min(leaf(x, y, z, 1), leaf(x, y + 0.12, z, -1));
    return min(pot, smin(stem, leaves, 0.08));
  },
  prompt(x, y, z) {
    return min(
      capsule(x, y, z, -0.8, 0.55, -0.15, 0, 0.16),
      capsule(x, y, z, -0.15, 0, -0.8, -0.55, 0.16),
      capsule(x, y, z, 0.15, -0.55, 0.8, -0.55, 0.16),
    );
  },
};
