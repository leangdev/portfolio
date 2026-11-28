// Lata de aerosol 3D rasterizada en celdas ASCII. La usan el grafiti del hero y la lata tirada del footer.

export const TAU = Math.PI * 2;
export const INK_RAMP = " .,:;-=+*#%@";
export const PAINT_RAMP = " .:-=+*#";
export const SOLID = "#%@";

// ---------- Geometría de la lata ----------
export const BODY_BOTTOM = -1.6;
export const BODY_TOP = 1.15;
export const SHOULDER_TOP = 1.6;
export const NECK_R = 0.36;
export const NECK_TOP = 1.72;
export const ACT_R = 0.24;
export const ACT_TOP = 2.0;
export const LABEL_LOW = -0.75;
export const LABEL_HIGH = 0.55;
export const NOZZLE_LOCAL: [number, number, number] = [0, ACT_TOP + 0.05, 0];

// luz de arriba a la izquierda, hacia la cámara
const L = (() => {
  const v = [-0.5, 0.45, -0.75];
  const m = Math.hypot(v[0], v[1], v[2]);
  return v.map((c) => c / m);
})();

export type CanPose = {
  x: number; // centro de la lata en px
  y: number;
  scale: number; // px por unidad de la geometría
  spin: number; // giro sobre su eje
  tilt: number; // giro en el plano de la pantalla
  lean: number; // inclinación hacia la cámara
  yaw?: number; // giro sobre el eje vertical de la pantalla (negativo = la boca viene hacia el frente si apunta a la izquierda)
};

export type CanGrid = { cols: number; rows: number; cw: number; lineH: number };

/** Transforma un punto local de la lata a coordenadas de pantalla relativas a su centro. */
export const canTransform = (pose: CanPose) => {
  const cs = Math.cos(pose.spin), ss = Math.sin(pose.spin);
  const ct = Math.cos(pose.tilt), st = Math.sin(pose.tilt);
  const cl = Math.cos(pose.lean), sl = Math.sin(pose.lean);
  const cy = Math.cos(pose.yaw ?? 0), sy = Math.sin(pose.yaw ?? 0);
  return (x: number, y: number, z: number): [number, number, number] => {
    const x1 = x * cs + z * ss, z1 = -x * ss + z * cs, y1 = y;
    const x2 = x1 * ct - y1 * st, y2 = x1 * st + y1 * ct;
    const x3 = x2 * cy + z1 * sy, z3 = -x2 * sy + z1 * cy;
    return [x3, y2 * cl - z3 * sl, y2 * sl + z3 * cl];
  };
};

/**
 * Rasteriza la lata en la grilla. lb[i] es la oscuridad de la celda (-1 = vacía) y ab[i] = 1 si es etiqueta.
 */
export function rasterCan(grid: CanGrid, pose: CanPose, lb: Float32Array, ab: Uint8Array, zb: Float32Array) {
  const { cols, rows, cw, lineH } = grid;
  zb.fill(-1e9);
  lb.fill(-1);
  const xf = canTransform(pose);

  const plot = (x: number, y: number, z: number, nx: number, ny: number, nz: number, label: boolean, dark = 0) => {
    const [wx, wy, wz] = xf(x, y, z);
    const [qx, qy, qz] = xf(nx, ny, nz);
    if (qz > 0.25) return;
    const c = Math.floor((pose.x + wx * pose.scale) / cw), r = Math.floor((pose.y - wy * pose.scale) / lineH);
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    const i = r * cols + c;
    if (-wz <= zb[i]) return;
    zb[i] = -wz;
    const lit = Math.max(0, qx * L[0] + qy * L[1] + qz * L[2]);
    const spec = Math.pow(Math.max(0, 1 - Math.abs(qx + 0.35) * 2.2), 6) * 0.6;
    const edge = Math.pow(1 - Math.abs(qz), 3) * 0.45;
    lb[i] = Math.min(0.92, Math.max(0.18, 0.24 + 0.6 * (1 - lit) - spec * 0.7 + dark + edge));
    ab[i] = label ? 1 : 0;
  };

  const dPh = Math.min(0.05, 2.5 / (pose.scale * 1.2));
  const dY = Math.min(0.06, 4 / pose.scale);
  for (let y = BODY_BOTTOM; y <= BODY_TOP; y += dY) {
    const label = y > LABEL_LOW && y < LABEL_HIGH;
    const rim = y < BODY_BOTTOM + 0.12 ? 0.25 : 0;
    for (let ph = 0; ph < TAU; ph += dPh) {
      const cx = Math.cos(ph), sz = Math.sin(ph);
      const stripe = label && Math.sin(ph * 3 + y * 4) > 0.55 ? 0.3 : 0;
      plot(cx, y, sz, cx, 0, sz, label, rim + stripe);
    }
  }
  // fondo de la lata (se ve cuando está tirada)
  for (let rr = 0; rr <= 1; rr += 0.05)
    for (let ph = 0; ph < TAU; ph += dPh * 2) plot(rr * Math.cos(ph), BODY_BOTTOM, rr * Math.sin(ph), 0, -1, 0, false, 0.15);
  for (let t = 0; t <= 1; t += 0.05) {
    const y = BODY_TOP + t * (SHOULDER_TOP - BODY_TOP);
    const r = NECK_R + (1 - NECK_R) * Math.cos((t * Math.PI) / 2);
    const ny = 0.3 + Math.sin((t * Math.PI) / 2) * 0.7, nr = Math.sqrt(1 - ny * ny * 0.6);
    for (let ph = 0; ph < TAU; ph += dPh / Math.max(0.4, r)) {
      const cx = Math.cos(ph), sz = Math.sin(ph);
      plot(r * cx, y, r * sz, nr * cx, ny, nr * sz, false);
    }
  }
  for (let y = SHOULDER_TOP; y <= NECK_TOP; y += dY)
    for (let ph = 0; ph < TAU; ph += dPh * 2) {
      const cx = Math.cos(ph), sz = Math.sin(ph);
      plot(NECK_R * cx, y, NECK_R * sz, cx, 0, sz, false, 0.2);
    }
  for (let y = NECK_TOP; y <= ACT_TOP; y += dY)
    for (let ph = 0; ph < TAU; ph += dPh * 2) {
      const cx = Math.cos(ph), sz = Math.sin(ph);
      plot(ACT_R * cx, y, ACT_R * sz, cx, 0, sz, true);
    }
  for (let rr = 0; rr <= ACT_R; rr += 0.05)
    for (let ph = 0; ph < TAU; ph += dPh * 2) plot(rr * Math.cos(ph), ACT_TOP, rr * Math.sin(ph), 0, 1, 0, true);
}
