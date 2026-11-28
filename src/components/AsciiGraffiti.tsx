import { useEffect, useRef } from "react";

const FONT_SIZE = 11;
const LINE_H = 12;
const LOGO_SRC = "/imgs/graph-isologo.png";

const INK_RAMP = " .,:;-=+*#%@";
const PAINT_RAMP = " .:-=+*#";
const SOLID = "#%@";
const OUTLINE = "@#";
const MIST = ".·:'";
const TAU = Math.PI * 2;

// Tipos de celda pintada
const K_NONE = 0, K_FILL = 1, K_LINE = 2, K_SHINE = 3, K_MIST = 4;

type Pt = { c: number; r: number };
type Stroke = { pts: Pt[]; kind: "fill" | "line" | "shine"; speed: number };
type Drip = { c: number; r: number; len: number; max: number; ink: boolean; rate: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; mist: boolean };

// ---------- Geometría de la lata ----------
const BODY_BOTTOM = -1.6;
const BODY_TOP = 1.15;
const SHOULDER_TOP = 1.6;
const NECK_R = 0.36;
const NECK_TOP = 1.72;
const ACT_R = 0.24;
const ACT_TOP = 2.0;
const LABEL_LOW = -0.75;
const LABEL_HIGH = 0.55;
const NOZZLE_LOCAL: [number, number, number] = [0, ACT_TOP + 0.05, 0];

type Props = { className?: string };

export default function AsciiGraffiti({ className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const tok = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
    const INK = tok("--ascii-ink", "#000");
    const ACCENT = tok("--ascii-accent", "#a400eb");
    const MUTED = tok("--muted", "#5c5c5c");
    const BG = tok("--bg", "#ffffff");
    const ALPHAS = [0.3, 0.5, 0.7, 0.88, 1];

    let cw = 7, cols = 0, rows = 0, W = 0, H = 0;
    let logoC = 0, logoR = 0, logoW = 0, logoH = 0;
    let mask = new Uint8Array(0);
    let img: HTMLImageElement | null = null;
    let crop = { x: 0, y: 0, w: 1, h: 1 };

    let paint = new Float32Array(0);
    let kind = new Uint8Array(0);
    let seed = new Uint8Array(0);
    let drips: Drip[] = [];
    let particles: Particle[] = [];

    let strokes: Stroke[] = [];
    let si = 0; // trazo actual
    let pi = 0; // punto dentro del trazo (fraccional)
    let phase: "idle" | "stencil" | "shake" | "paint" | "lift" | "exit" | "done" = "idle";
    let phaseT = 0;

    // Molde (stencil): un cartón con el isotipo recortado, apoyado sobre la pared
    let plate = { c0: 0, r0: 0, c1: 0, r1: 0 };
    let plateOn = false;
    let plateAlpha = 0;
    let plateTheta = 0; // giro sobre la bisagra de arriba (0 = apoyado en la pared, >90° = se ve el dorso)
    let plateOffX = 0, plateOffY = 0; // traslado en px mientras se lo llevan
    let plateSpray = new Float32Array(0); // pintura que quedó sobre el cartón
    let fillEnd = 0; // índice del primer trazo que no es relleno
    let lifted = false;
    const inPlate = (c: number, r: number) => c >= plate.c0 && c <= plate.c1 && r >= plate.r0 && r <= plate.r1;

    // Lata
    let canX = 0, canY = 0, canScale = 40;
    let spin = 0, tilt = 0.6;
    const lean = -0.3;
    let time = 0;
    let canAlpha = 1;
    let spinExtra = 0; // vueltas extra sobre su eje al irse
    let exitX0 = 0, exitY0 = 0, exitTilt0 = 0; // dónde quedó la lata al terminar de pintar
    let zb = new Float32Array(0);
    let lb = new Float32Array(0);
    let ab = new Uint8Array(0);

    const idx = (c: number, r: number) => r * cols + c;
    const inMask = (c: number, r: number) => {
      const x = c - logoC, y = r - logoR;
      return x >= 0 && y >= 0 && x < logoW && y < logoH && mask[y * logoW + x] === 1;
    };

    // ---------- Logo ----------
    const isBlue = (d: Uint8ClampedArray, p: number) => d[p + 3] > 110 && d[p + 2] > d[p] + 60;

    const findCrop = (im: HTMLImageElement) => {
      const off = document.createElement("canvas");
      off.width = im.width;
      off.height = im.height;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.drawImage(im, 0, 0);
      const d = o.getImageData(0, 0, im.width, im.height).data;
      let x0 = im.width, y0 = im.height, x1 = 0, y1 = 0;
      for (let y = 0; y < im.height; y++)
        for (let x = 0; x < im.width; x++)
          if (isBlue(d, (y * im.width + x) * 4)) {
            if (x < x0) x0 = x;
            if (y < y0) y0 = y;
            if (x > x1) x1 = x;
            if (y > y1) y1 = y;
          }
      crop = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    };

    const buildMask = () => {
      if (!img) return;
      const aspect = crop.h / crop.w;
      const narrow = W < 760;
      // alto máximo: que el molde (2 filas extra arriba y abajo) no pise el menú ni el pie del hero
      const reserved = 240;
      logoH = Math.floor(Math.min(rows * (narrow ? 0.36 : 0.56), narrow ? Infinity : (H - reserved) / LINE_H));
      logoW = Math.round((logoH / aspect) * (LINE_H / cw));
      const maxW = Math.floor(cols * (narrow ? 0.8 : 0.42));
      if (logoW > maxW) {
        logoW = maxW;
        logoH = Math.round(logoW * aspect * (cw / LINE_H));
      }
      const S = 4;
      const off = document.createElement("canvas");
      off.width = logoW * S;
      off.height = logoH * S;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.imageSmoothingQuality = "high";
      o.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, off.width, off.height);
      const data = o.getImageData(0, 0, off.width, off.height).data;
      mask = new Uint8Array(logoW * logoH);
      for (let y = 0; y < logoH; y++)
        for (let x = 0; x < logoW; x++) {
          let n = 0;
          for (let sy = 0; sy < S; sy++)
            for (let sx = 0; sx < S; sx++) if (isBlue(data, ((y * S + sy) * off.width + (x * S + sx)) * 4)) n++;
          if (n >= (S * S) / 2) mask[y * logoW + x] = 1;
        }
      logoC = narrow ? Math.round((cols - logoW) / 2) : Math.round(cols * 0.66 - logoW / 2);
      logoR = narrow ? Math.round(rows * 0.14) : Math.round((rows - logoH) / 2);
    };

    // ---------- Trazos ----------
    const buildStrokes = () => {
      strokes = [];
      // 1) Relleno con molde: barridos diagonales de punta a punta del cartón, sin cortar.
      //    Lo que cae fuera del recorte queda en el cartón.
      plate = { c0: logoC - 4, r0: logoR - 2, c1: logoC + logoW + 3, r1: logoR + logoH + 1 };
      const slope = -0.5; // filas por columna (sube hacia la derecha)
      const spacing = 3;
      let dir = 1;
      const pw = plate.c1 - plate.c0, ph = plate.r1 - plate.r0;
      for (let k = 0; k < ph - slope * pw; k += spacing) {
        const pts: Pt[] = [];
        for (let x = 0; x <= pw; x++) {
          const y = Math.round(k + slope * x);
          if (y < 0 || y > ph) continue;
          pts.push({ c: plate.c0 + x, r: plate.r0 + y });
        }
        // recorta el barrido a donde hay agujero cerca (pasa de largo por el puente del medio)
        const near = (q: Pt) => {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inMask(q.c + dx, q.r + dy)) return true;
          return false;
        };
        let a = 0, b = pts.length - 1;
        while (a <= b && !near(pts[a])) a++;
        while (b >= a && !near(pts[b])) b--;
        if (b - a < 1) continue;
        pts.splice(b + 1);
        pts.splice(0, a);
        if (dir < 0) pts.reverse();
        strokes.push({ pts, kind: "fill", speed: 850 });
        dir *= -1;
      }
      fillEnd = strokes.length;

      // 2) Contorno: bordes ordenados por vecino más cercano; un salto grande = trazo nuevo
      const border: Pt[] = [];
      for (let y = 0; y < logoH; y++)
        for (let x = 0; x < logoW; x++) {
          if (!mask[y * logoW + x]) continue;
          const c = logoC + x, r = logoR + y;
          if (!inMask(c + 1, r) || !inMask(c - 1, r) || !inMask(c, r + 1) || !inMask(c, r - 1)) border.push({ c, r });
        }
      if (border.length) {
        const used = new Uint8Array(border.length);
        let cur = border.reduce((best, p, i) => (p.r < border[best].r ? i : best), 0);
        let pts: Pt[] = [];
        for (let n = 0; n < border.length; n++) {
          used[cur] = 1;
          pts.push(border[cur]);
          let best = -1, bd = Infinity;
          const p = border[cur];
          for (let i = 0; i < border.length; i++) {
            if (used[i]) continue;
            const dx = (border[i].c - p.c) * (cw / LINE_H), dy = border[i].r - p.r;
            const d = dx * dx + dy * dy;
            if (d < bd) {
              bd = d;
              best = i;
            }
          }
          if (best < 0) break;
          if (bd > 4) {
            if (pts.length > 3) strokes.push({ pts, kind: "line", speed: 320 });
            pts = [];
          }
          cur = best;
        }
        if (pts.length > 3) strokes.push({ pts, kind: "line", speed: 320 });
      }

      // 3) Brillos: rayitas diagonales cortas dentro del relleno, arriba a la izquierda
      let shines = 0;
      for (let y = 2; y < logoH && shines < 2; y += Math.max(3, Math.floor(logoH / 4))) {
        for (let x = 0; x < logoW; x++) {
          if (!mask[y * logoW + x]) continue;
          const c = logoC + x + 3, r = logoR + y + 2;
          if (inMask(c, r) && inMask(c + 4, r - 2)) {
            strokes.push({ pts: [0, 1, 2, 3].map((k) => ({ c: c + k, r: r - Math.floor(k / 2) })), kind: "shine", speed: 40 });
            shines++;
          }
          break;
        }
      }
    };

    // ---------- Pintura ----------
    const spray = (s: Stroke, p: Pt) => {
      if (s.kind === "shine") {
        if (inMask(p.c, p.r)) {
          const i = idx(p.c, p.r);
          kind[i] = K_SHINE;
          paint[i] = 1;
        }
        return;
      }
      const RX = s.kind === "fill" ? 3 : 1, RY = s.kind === "fill" ? 1.6 : 1;
      for (let r = Math.floor(p.r - RY - 2); r <= p.r + RY + 2; r++)
        for (let c = Math.floor(p.c - RX - 3); c <= p.c + RX + 3; c++) {
          if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
          const dx = (c - p.c) / RX, dy = (r - p.r) / RY;
          const d = dx * dx + dy * dy;
          const i = idx(c, r);
          const inside = inMask(c, r);
          if (plateOn && inPlate(c, r)) {
            // con el molde puesto, la pared sólo recibe pintura por el recorte
            if (d > 2.2) continue;
            if (inside) {
              if (d > 1.2) continue;
              kind[i] = K_FILL;
              paint[i] = Math.min(1, paint[i] + 0.5 * (1.2 - d) * (0.6 + Math.random()));
            } else {
              const amt = d <= 1.2 ? 0.3 * (1.2 - d) * (0.6 + Math.random()) : 0.04 * (2.2 - d) * Math.random();
              plateSpray[i] = Math.min(1, plateSpray[i] + amt);
            }
            continue;
          }
          if (d <= 1.2 && inside) {
            if (s.kind === "line") {
              kind[i] = K_LINE;
              paint[i] = 1;
            } else if (kind[i] !== K_LINE && kind[i] !== K_SHINE) {
              kind[i] = K_FILL;
              paint[i] = Math.min(1, paint[i] + 0.5 * (1.2 - d) * (0.6 + Math.random()));
            }
            // chorreadura si estamos en un borde inferior
            if (paint[i] >= 1 && !inMask(c, r + 1) && Math.random() < (s.kind === "line" ? 0.03 : 0.05) && !drips.some((q) => Math.abs(q.c - c) < 2))
              drips.push({ c, r: r + 1, len: 0, max: 3 + ((Math.random() * 10) | 0), ink: s.kind === "line", rate: 2 + Math.random() * 4 });
          } else if (!inside && d < 6 && kind[i] === K_NONE && Math.random() < 0.05 / (1 + d)) {
            kind[i] = K_MIST; // niebla del spray alrededor
            paint[i] = 0.15;
          }
        }
    };

    const resetPaint = () => {
      paint = new Float32Array(cols * rows);
      kind = new Uint8Array(cols * rows);
      seed = new Uint8Array(cols * rows).map(() => (Math.random() * 255) | 0);
      drips = [];
      particles = [];
      plateSpray = new Float32Array(cols * rows);
    };

    // Al levantar el molde, la pintura fresca chorrea desde los bordes de abajo del recorte
    const revealDrips = () => {
      for (let i = 0; i < kind.length; i++) {
        if (kind[i] !== K_FILL) continue;
        const c = i % cols, r = (i / cols) | 0;
        if (inMask(c, r + 1) || Math.random() > 0.14 || drips.some((q) => Math.abs(q.c - c) < 2)) continue;
        drips.push({ c, r: r + 1, len: 0, max: 3 + ((Math.random() * 11) | 0), ink: false, rate: 2 + Math.random() * 4 });
      }
    };

    // avisa que la pintura ya chorrea (las manchas de "Sobre mí" esperan esto)
    const announceDrips = () => {
      document.documentElement.dataset.graffiti = "drips";
      window.dispatchEvent(new Event("graffiti:drips"));
    };

    const finishInstantly = () => {
      resetPaint();
      plateOn = true;
      for (let k = 0; k < fillEnd; k++) for (const p of strokes[k].pts) spray(strokes[k], p);
      plateOn = false;
      plateAlpha = 0;
      plateSpray.fill(0);
      for (let i = 0; i < paint.length; i++) if (kind[i] === K_FILL) paint[i] = 1;
      revealDrips();
      for (let k = fillEnd; k < strokes.length; k++) for (const p of strokes[k].pts) spray(strokes[k], p);
      for (const d of drips) d.len = d.max;
      announceDrips();
      phase = "done";
      canAlpha = 0;
    };

    // ---------- Lata 3D ----------
    const L = (() => {
      const v = [-0.5, 0.45, -0.75];
      const m = Math.hypot(v[0], v[1], v[2]);
      return v.map((c) => c / m);
    })();

    const xf = (x: number, y: number, z: number): [number, number, number] => {
      const cs = Math.cos(spin), ss = Math.sin(spin);
      const x1 = x * cs + z * ss, z1 = -x * ss + z * cs, y1 = y;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const x2 = x1 * ct - y1 * st, y2 = x1 * st + y1 * ct;
      const cl = Math.cos(lean), sl = Math.sin(lean);
      return [x2, y2 * cl - z1 * sl, y2 * sl + z1 * cl];
    };

    const plot = (x: number, y: number, z: number, nx: number, ny: number, nz: number, label: boolean, dark = 0) => {
      const [wx, wy, wz] = xf(x, y, z);
      const [qx, qy, qz] = xf(nx, ny, nz);
      if (qz > 0.25) return;
      const c = Math.floor((canX + wx * canScale) / cw), r = Math.floor((canY - wy * canScale) / LINE_H);
      if (c < 0 || r < 0 || c >= cols || r >= rows) return;
      const i = idx(c, r);
      if (-wz <= zb[i]) return;
      zb[i] = -wz;
      const lit = Math.max(0, qx * L[0] + qy * L[1] + qz * L[2]);
      const spec = Math.pow(Math.max(0, 1 - Math.abs(qx + 0.35) * 2.2), 6) * 0.6;
      const edge = Math.pow(1 - Math.abs(qz), 3) * 0.45;
      lb[i] = Math.min(0.92, Math.max(0.18, 0.24 + 0.6 * (1 - lit) - spec * 0.7 + dark + edge));
      ab[i] = label ? 1 : 0;
    };

    const renderCan = () => {
      zb.fill(-1e9);
      lb.fill(-1);
      if (canAlpha <= 0) return;
      const dPh = Math.min(0.05, 2.5 / (canScale * 1.2));
      const dY = Math.min(0.06, 4 / canScale);
      for (let y = BODY_BOTTOM; y <= BODY_TOP; y += dY) {
        const label = y > LABEL_LOW && y < LABEL_HIGH;
        const rim = y < BODY_BOTTOM + 0.12 ? 0.25 : 0;
        for (let ph = 0; ph < TAU; ph += dPh) {
          const cx = Math.cos(ph), sz = Math.sin(ph);
          const stripe = label && Math.sin(ph * 3 + y * 4) > 0.55 ? 0.3 : 0;
          plot(cx, y, sz, cx, 0, sz, label, rim + stripe);
        }
      }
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
    };

    const nozzlePx = () => {
      const [x, y] = xf(...NOZZLE_LOCAL);
      return { x: canX + x * canScale, y: canY - y * canScale };
    };

    // La mano: lleva la lata abajo a la derecha del punto, con la boquilla apuntándolo
    const aimAt = (tx: number, ty: number, dt: number, follow = 14) => {
      const off = canScale * 2.5;
      const gx = tx + off * 0.55, gy = ty + off * 0.85;
      const k = Math.min(1, dt * follow);
      canX += (gx - canX) * k;
      canY += (gy - canY) * k;
      const want = Math.atan2(canX - tx, canY - ty);
      tilt += (want - tilt) * Math.min(1, dt * 10);
    };

    // ---------- Layout ----------
    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      ctx.font = `${FONT_SIZE}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
      cw = ctx.measureText("M").width;
      cols = Math.floor(W / cw);
      rows = Math.floor(H / LINE_H);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${FONT_SIZE}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
      ctx.textBaseline = "top";
      buildMask();
      canScale = Math.max(26, (logoH * LINE_H * 0.5) / (ACT_TOP - BODY_BOTTOM));
      zb = new Float32Array(cols * rows);
      lb = new Float32Array(cols * rows);
      ab = new Uint8Array(cols * rows);
      buildStrokes();
    };

    // ---------- Animación ----------
    const step = (dt: number) => {
      time += dt;
      phaseT += dt;
      spin = Math.sin(time * 1.3) * 0.6 + spinExtra;

      // Lugar de descanso de la lata: a la derecha del logo, a media altura
      const restX = (logoC + logoW + 2) * cw + canScale * 1.4;
      const restY = (logoR + logoH * 0.55) * LINE_H;

      if (phase === "stencil") {
        // se apoya el molde mientras la lata llega
        // el molde baja girando sobre la bisagra de arriba hasta apoyarse en la pared
        const t = Math.min(1, phaseT / 0.4);
        plateAlpha = Math.min(1, t * 2);
        plateTheta = 1.35 * (1 - t) * (1 - t);
        plateOffX = 0;
        plateOffY = 0;
        const k = Math.min(1, dt * 9);
        canX += (restX - canX) * k;
        canY += (restY - canY) * k;
        tilt += (0.15 - tilt) * k;
        // ya viene sacudiéndose mientras se apoya el molde
        const amp0 = Math.min(1, phaseT / 0.15);
        canY += Math.sin(phaseT * 62) * LINE_H * 1.8 * amp0 * k;
        tilt += Math.sin(phaseT * 31) * 0.22 * amp0 * k;
        if (phaseT > 0.4) {
          phase = "shake";
          phaseT = 0;
        }
      } else if (phase === "shake") {
        // sacudida fuerte, quieta en su lugar
        const amp = 1 - Math.min(1, phaseT / 0.5); // sigue la sacudida y se frena
        canX = restX + Math.sin(phaseT * 31) * cw * 0.8 * amp;
        canY = restY + Math.sin(phaseT * 62) * LINE_H * 1.8 * amp;
        tilt = 0.15 + Math.sin(phaseT * 31) * 0.22 * amp;
        if (phaseT > 0.5) {
          phase = "paint";
          phaseT = 0;
        }
      } else if (phase === "paint") {
        if (si === fillEnd && !lifted) {
          phase = "lift";
          phaseT = 0;
          particles = [];
          return;
        }
        const s = strokes[si];
        if (!s) {
          phase = "exit";
          phaseT = 0;
          exitX0 = canX;
          exitY0 = canY;
          exitTilt0 = tilt;
        } else {
          const prev = Math.floor(pi);
          pi += s.speed * dt;
          const upto = Math.min(s.pts.length, Math.floor(pi) + 1);
          for (let k = prev; k < upto; k++) spray(s, s.pts[k]);
          const p = s.pts[Math.min(s.pts.length - 1, Math.floor(pi))];
          const tx = (p.c + 0.5) * cw, ty = (p.r + 0.5) * LINE_H;
          aimAt(tx, ty, dt);
          if (s.kind !== "shine") {
            const nz = nozzlePx();
            const n = s.kind === "fill" ? 16 : 8;
            const spread = s.kind === "fill" ? 6 : 3;
            for (let k = 0; k < n; k++) {
              const life = 0.08 + Math.random() * 0.1;
              const jx = (Math.random() - 0.5) * cw * spread;
              const jy = (Math.random() - 0.5) * LINE_H * spread * 0.6;
              particles.push({ x: nz.x, y: nz.y, vx: (tx + jx - nz.x) / life, vy: (ty + jy - nz.y) / life, life, mist: Math.random() < 0.3 });
            }
          }
          if (pi >= s.pts.length) {
            si++;
            pi = 0;
          }
        }
      } else if (phase === "lift") {
        // se levanta el molde (con la pintura que le quedó encima) y aparece el isotipo limpio
        // se despega desde abajo hacia la cámara, muestra el dorso y se lo llevan
        const t = Math.min(1, phaseT / 0.6);
        const e = t * t * (3 - 2 * t);
        plateTheta = e * 2.3;
        plateOffX = e * e * W * 0.12;
        plateOffY = -e * e * H * 0.35;
        plateAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
        const k = Math.min(1, dt * 5);
        canX += (restX - canX) * k;
        canY += (restY - canY) * k;
        tilt += (0.15 - tilt) * k;
        if (t >= 1) {
          plateOn = false;
          lifted = true;
          plateSpray.fill(0);
          revealDrips();
          announceDrips();
          phase = "paint";
          phaseT = 0;
        }
      } else if (phase === "exit") {
        // al terminar: se aparta de la pared, una última sacudida, se sacude girando sobre su eje y se va en curva
        const ease = (u: number) => u * u * (3 - 2 * u);
        const T_BACK = 0.3, T_SHAKE = 0.85, T_LEAVE = 1.5;
        if (phaseT < T_BACK) {
          const e = ease(phaseT / T_BACK);
          canX = exitX0 + (restX - exitX0) * e;
          canY = exitY0 + (restY - exitY0) * e;
          tilt = exitTilt0 + (0.15 - exitTilt0) * e;
        } else if (phaseT < T_SHAKE) {
          // se sacude y gira sobre su eje a la vez
          const u = (phaseT - T_BACK) / (T_SHAKE - T_BACK);
          const amp = Math.min(1, u * 6) * (1 - u * 0.6); // arranca de golpe y afloja un poco
          const t = phaseT - T_BACK;
          canX = restX + Math.sin(t * 31) * cw * 0.8 * amp;
          canY = restY + Math.sin(t * 62) * LINE_H * 1.8 * amp;
          tilt = 0.15 + Math.sin(t * 31) * 0.22 * amp;
          spinExtra = TAU * 1.5 * u * u; // va tomando velocidad
        } else {
          // se va en curva (sube un poco y cae abajo a la derecha), acelerando y girando cada vez más rápido
          const u = Math.min(1, (phaseT - T_SHAKE) / (T_LEAVE - T_SHAKE));
          const x0 = restX, y0 = restY;
          const x2 = W + canScale * 3, y2 = H + canScale * 3;
          const x1 = x0 + (x2 - x0) * 0.6, y1 = y0 - canScale * 2.2; // punto de control: arriba a la derecha
          const a = u * u * 0.6 + u * 0.4;
          const m = 1 - a;
          canX = m * m * x0 + 2 * m * a * x1 + a * a * x2;
          canY = m * m * y0 + 2 * m * a * y1 + a * a * y2;
          // la boca de la lata se inclina siguiendo la curva
          tilt = 0.15 + 1.1 * a;
          spinExtra = TAU * 1.5 + TAU * 3 * (u * 0.6 + u * u * 0.4);
          if (u >= 1) canAlpha = 0;
        }
        if (phaseT > T_LEAVE && particles.length === 0 && drips.every((d) => d.len >= d.max)) phase = "done";
      }

      // después de sacar el molde, el relleno se asienta (de trazo parcial a sólido)
      if (lifted) for (let i = 0; i < paint.length; i++) if (kind[i] === K_FILL && paint[i] > 0.2) paint[i] = Math.min(1, paint[i] + dt * 0.9);

      particles = particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });
      for (const d of drips) if (d.len < d.max && Math.random() < dt * d.rate) d.len++;
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      renderCan();
      const X = (i: number) => (i % cols) * cw;
      const Y = (i: number) => ((i / cols) | 0) * LINE_H;

      // La grilla de puntos es el fondo CSS de toda la página (mismo paso que estas celdas).
      // Donde hay pintura o lata, se tapa el punto para que no se vea debajo.
      ctx.fillStyle = BG;
      for (let r = 0; r < rows; r += 2)
        for (let c = 0; c < cols; c += 2) {
          const i = idx(c, r);
          if (kind[i] !== K_NONE || lb[i] >= 0) ctx.fillRect(c * cw + 1.5, r * LINE_H + 5.8, 3.7, 3.8);
        }

      // niebla
      ctx.fillStyle = MUTED;
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < kind.length; i++) if (kind[i] === K_MIST) ctx.fillText(MIST[seed[i] % MIST.length], X(i), Y(i));
      ctx.globalAlpha = 1;

      // relleno violeta
      ctx.fillStyle = ACCENT;
      for (let i = 0; i < kind.length; i++) {
        if (kind[i] !== K_FILL) continue;
        const v = paint[i];
        const ch = v >= 1 ? SOLID[seed[i] % SOLID.length] : PAINT_RAMP[Math.min(PAINT_RAMP.length - 1, 1 + Math.floor(v * (PAINT_RAMP.length - 1)))];
        ctx.fillText(ch, X(i), Y(i));
      }
      // brillos: rayitas claras dentro del violeta
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < kind.length; i++) if (kind[i] === K_SHINE) ctx.fillText("/", X(i), Y(i));
      ctx.globalAlpha = 1;
      // contorno negro
      ctx.fillStyle = INK;
      for (let i = 0; i < kind.length; i++) if (kind[i] === K_LINE) ctx.fillText(OUTLINE[seed[i] % OUTLINE.length], X(i), Y(i));

      // chorreaduras
      for (const d of drips) {
        ctx.fillStyle = d.ink ? INK : ACCENT;
        for (let k = 0; k < d.len; k++) ctx.fillText(k === d.len - 1 ? (d.len === d.max ? "." : ":") : "|", d.c * cw, (d.r + k) * LINE_H);
      }

      // molde: cartón con el recorte, cinta arriba y abajo y la pintura que le cayó encima.
      // Gira sobre su borde de arriba (bisagra) con perspectiva.
      if (plateAlpha > 0) {
        const cosT = Math.cos(plateTheta), sinT = Math.sin(plateTheta);
        const back = cosT < 0;
        const flat = plateTheta < 0.001 && plateOffX === 0 && plateOffY === 0;
        const hingeY = plate.r0 * LINE_H;
        const midX = ((plate.c0 + plate.c1 + 1) / 2) * cw;
        const D = Math.max(W, H) * 1.2; // distancia de cámara
        const isTape = (c: number, r: number) =>
          (r === plate.r0 + 1 || r === plate.r1 - 1) && (c - plate.c0 <= 3 || plate.c1 - c <= 3) && c !== plate.c0 && c !== plate.c1;
        const glyphFor = (c: number, r: number) => {
          if (back) return { ch: ((c * 7 + r * 13) % 9 === 0 ? ":" : "."), color: MUTED };
          if (isTape(c, r)) return { ch: "=", color: MUTED };
          const sp = plateSpray[idx(c, r)] || 0;
          if (sp > 0.08) return { ch: PAINT_RAMP[Math.min(PAINT_RAMP.length - 1, 1 + Math.floor(sp * (PAINT_RAMP.length - 1)))], color: ACCENT };
          const edgeR = r === plate.r0 || r === plate.r1, edgeC = c === plate.c0 || c === plate.c1;
          if (edgeR || edgeC) return { ch: edgeR && edgeC ? "+" : edgeR ? "-" : "|", color: INK };
          const cut = inMask(c + 1, r) || inMask(c - 1, r) || inMask(c, r + 1) || inMask(c, r - 1);
          if (cut) return { ch: ":", color: INK };
          const h = ((c * 73856093) ^ (r * 19349663)) >>> 0;
          return { ch: h % 7 === 0 ? "/" : ".", color: MUTED };
        };
        // filas de arriba a abajo: las de abajo quedan más cerca de la cámara al despegarse
        for (let r = plate.r0; r <= plate.r1; r++) {
          const y = (r - plate.r0) * LINE_H + LINE_H / 2;
          const z = y * sinT; // hacia la cámara
          const sc = D / (D - z);
          const rowH = LINE_H * Math.abs(cosT) * sc;
          const sy = hingeY + y * cosT * sc + plateOffY;
          // un poco más oscuro cuanto más inclinado (le cambia la luz)
          ctx.globalAlpha = plateAlpha * (flat ? 1 : 0.65 + 0.35 * Math.abs(cosT));
          for (let c = plate.c0; c <= plate.c1; c++) {
            if (inMask(c, r)) continue; // recorte
            const x = c * cw + cw / 2 - midX;
            const sx = midX + x * sc + plateOffX;
            const g = glyphFor(c, r);
            if (flat) {
              ctx.fillStyle = BG;
              ctx.fillRect(c * cw, r * LINE_H, cw + 0.5, LINE_H + 0.5);
              ctx.fillStyle = g.color;
              ctx.fillText(g.ch, c * cw, r * LINE_H);
              continue;
            }
            ctx.fillStyle = BG;
            ctx.fillRect(sx - (cw * sc) / 2 - 0.5, sy - rowH / 2 - 0.5, cw * sc + 1, rowH + 1);
            if (rowH < 3) continue; // de canto: sólo el borde
            ctx.save();
            ctx.translate(sx, sy);
            ctx.scale(sc, Math.abs(cosT) * sc * (back ? -1 : 1));
            ctx.fillStyle = g.color;
            ctx.fillText(g.ch, -cw / 2, -LINE_H / 2);
            ctx.restore();
          }
        }
        ctx.globalAlpha = 1;
      }

      // lata
      if (canAlpha > 0) {
        const n = ALPHAS.length;
        for (const label of [0, 1]) {
          ctx.fillStyle = label ? ACCENT : INK;
          for (let b = 0; b < n; b++) {
            ctx.globalAlpha = (label ? Math.min(1, ALPHAS[b] + 0.35) : ALPHAS[b]) * canAlpha;
            for (let i = 0; i < lb.length; i++) {
              const l = lb[i];
              if (l < 0 || ab[i] !== label || Math.min(n - 1, Math.floor(l * n)) !== b) continue;
              ctx.fillText(INK_RAMP[Math.min(INK_RAMP.length - 1, 1 + Math.floor(l * (INK_RAMP.length - 1)))], X(i), Y(i));
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      // partículas del spray
      ctx.globalAlpha = 0.7;
      for (const p of particles) {
        ctx.fillStyle = p.mist ? MUTED : ACCENT;
        ctx.fillText(MIST[(Math.abs(p.x * 7 + p.y) | 0) % MIST.length], p.x, p.y);
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let last = 0;
    let visible = true;

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || phase === "done" || phase === "idle") {
        last = 0;
        return;
      }
      if (last && t - last < 30) return; // ~30fps
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      step(dt);
      draw();
    };

    const start = () => {
      resetPaint();
      si = 0;
      pi = 0;
      time = 0;
      canAlpha = 1;
      spinExtra = 0;
      canX = W - canScale * 0.5;
      canY = H * 0.75;
      tilt = 0.6;
      plateOn = true;
      lifted = false;
      plateAlpha = 0;
      plateTheta = 1.35;
      plateOffX = 0;
      plateOffY = 0;
      if (reduce) {
        finishInstantly();
        draw();
        return;
      }
      phase = "stencil";
      phaseT = 0;
    };

    let lastW = 0;
    const onResize = () => {
      const w = canvas.getBoundingClientRect().width;
      if (w === lastW) return; // ignora cambios sólo de alto
      lastW = w;
      const painting = phase !== "done" && phase !== "idle";
      layout();
      if (painting) start();
      else {
        finishInstantly();
        draw();
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });

    let alive = true;
    const image = new Image();
    image.src = LOGO_SRC;
    Promise.all([image.decode(), document.fonts.ready]).then(() => {
      if (!alive) return;
      img = image;
      findCrop(image);
      layout();
      lastW = W;
      resetPaint();
      draw();
      io.observe(canvas);
      window.addEventListener("resize", onResize);
      raf = requestAnimationFrame(loop);
      start();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} role="img" aria-label="Lata de aerosol en ASCII pintando el isotipo de graph" />;
}
