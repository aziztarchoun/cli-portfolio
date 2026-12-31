import { SHAPES } from "./shapes.js";
import { accent, dim, fg } from "./theme.js";

const RAMP = ".:-=+*o%$8";
const REACH = 1.3;
const LIGHT = [-0.62, 0.5, 0.6];
const TILT = { head: 0 };
const TONES = [dim, fg, accent];

/** Draws a 3D shape at time `t` with characters, dense where it is lit. */
export function renderObject(name, cols, rows, t) {
  const sdf = SHAPES[name];
  const yaw = Math.sin(t * 0.8) * 0.85 - 0.15;
  const pitch = TILT[name] ?? -0.25;
  // A character is about twice as tall as it is wide
  const scale = Math.min(cols / 2, rows) / 1.22;

  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const ox = (x, y, z) => x * cy - (y * sp + z * cp) * sy;
  const oy = (x, y, z) => y * cp - z * sp;
  const oz = (x, y, z) => x * sy + (y * sp + z * cp) * cy;
  const [dx, dy, dz] = [ox(0, 0, -1), oy(0, 0, -1), oz(0, 0, -1)];
  const [lx, ly, lz] = [ox(...LIGHT), oy(...LIGHT), oz(...LIGHT)];

  const brightness = (x, y) => {
    const gap = REACH * REACH - x * x - y * y;
    if (gap <= 0) return -1;
    const depth = Math.sqrt(gap);
    let px = ox(x, y, depth);
    let py = oy(x, y, depth);
    let pz = oz(x, y, depth);
    let travelled = 0;
    for (let i = 0; i < 56 && travelled < depth * 2; i++) {
      const d = sdf(px, py, pz);
      if (d < 0.008) {
        const e = 0.012;
        const nx = sdf(px + e, py, pz) - d;
        const ny = sdf(px, py + e, pz) - d;
        const nz = sdf(px, py, pz + e) - d;
        const length = Math.hypot(nx, ny, nz) || 1;
        return Math.max(0.04, (nx * lx + ny * ly + nz * lz) / length);
      }
      px += dx * d;
      py += dy * d;
      pz += dz * d;
      travelled += d;
    }
    return -1;
  };

  return Array.from({ length: rows }, (_, r) => {
    let line = "";
    let run = "";
    let tone = 0;
    for (let c = 0; c < cols; c++) {
      const level = brightness((c + 0.5 - cols / 2) / scale, ((rows / 2 - r - 0.5) * 2) / scale);
      const char = level < 0 ? " " : RAMP[Math.min(RAMP.length - 1, Math.floor(level * RAMP.length))];
      const next = level < 0 ? tone : level < 0.25 ? 0 : level < 0.7 ? 1 : 2;
      if (next !== tone) {
        line += TONES[tone](run);
        run = "";
        tone = next;
      }
      run += char;
    }
    return line + TONES[tone](run);
  });
}
