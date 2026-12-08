// Efecto esténcil: una niebla de caracteres ASCII rellena las letras y se asienta alrededor, como el
// rocío de pintura que deja una plantilla. Después la pintura sobre las letras se retira y queda la
// palabra real con un halo tenue alrededor. Se aplica a todo elemento con [data-stencil].

type Inst = { play: () => void; destroy: () => void };

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const HALO = ".:-=+*";
const FILL = "#%@*+";

function stencil(h: HTMLElement, seed: number): Inst {
  const rand = mulberry(seed);
  const text = h.dataset.stencilText!;
  // medidas sin transformar, por si el elemento está rotado (el canvas rota con él)
  const bw = h.offsetWidth;
  const bh = h.offsetHeight;
  const cs = getComputedStyle(h);
  const accent = cs.getPropertyValue("--accent").trim() || "#a400eb";

  const M = 30;
  const W = Math.ceil(bw) + M * 2;
  const H = Math.ceil(bh) + M * 2;

  // máscara de la palabra, en las mismas coordenadas que el texto real
  const mask = document.createElement("canvas");
  mask.width = W;
  mask.height = H;
  const mx = mask.getContext("2d", { willReadFrequently: true })!;
  mx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  (mx as any).letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
  const m = mx.measureText(text);
  const base = M + bh / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
  mx.fillText(text, M, base);
  const alpha = mx.getImageData(0, 0, W, H).data;

  const ch = 9;
  const FONT = `400 ${ch}px "JetBrains Mono", ui-monospace, monospace`;
  mx.font = FONT;
  const cw = mx.measureText("M").width;
  const cols = Math.floor(W / cw);
  const rows = Math.floor(H / ch);

  // cobertura de cada celda
  const cov = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      let sum = 0;
      let n = 0;
      for (let y = Math.floor(r * ch); y < (r + 1) * ch; y += 2)
        for (let x = Math.floor(c * cw); x < (c + 1) * cw; x += 2) {
          sum += alpha[(y * W + x) * 4 + 3];
          n++;
        }
      cov[r * cols + c] = sum / n / 255;
    }

  // Doto dibuja las letras con puntos: se ensancha la cobertura una celda para que el halo no se meta
  // entre ellos
  const solid = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      let hit = 0;
      for (let dy = -1; dy <= 1 && !hit; dy++)
        for (let dx = -1; dx <= 1 && !hit; dx++) {
          const rr = r + dy;
          const cc = c + dx;
          if (rr >= 0 && rr < rows && cc >= 0 && cc < cols && cov[rr * cols + cc] > 0.08) hit = 1;
        }
      solid[r * cols + c] = hit;
    }

  // qué tan cerca está cada celda de una letra (cobertura borroneada)
  let near = Float32Array.from(cov);
  const R = 3;
  for (let pass = 0; pass < 2; pass++) {
    const tmp = new Float32Array(near.length);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        let s = 0;
        for (let k = -R; k <= R; k++) s += near[r * cols + Math.min(cols - 1, Math.max(0, c + k))];
        tmp[r * cols + c] = s / (2 * R + 1);
      }
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        let s = 0;
        for (let k = -R; k <= R; k++) s += tmp[Math.min(rows - 1, Math.max(0, r + k)) * cols + c];
        near[r * cols + c] = s / (2 * R + 1);
      }
  }
  const peak = Math.max(...near) || 1;
  near = near.map((v) => v / peak);

  const u = Float32Array.from({ length: cols * rows }, () => rand());
  const settled = Float32Array.from({ length: cols * rows }, () => rand());

  const cv = document.createElement("canvas");
  cv.className = "stencil-canvas";
  cv.setAttribute("aria-hidden", "true");
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr;
  cv.height = H * dpr;
  Object.assign(cv.style, { left: `${-M}px`, top: `${-M}px`, width: `${W}px`, height: `${H}px` });
  h.append(cv);
  const ctx = cv.getContext("2d")!;
  ctx.scale(dpr, dpr);
  ctx.font = FONT;
  ctx.textBaseline = "top";
  ctx.fillStyle = accent;

  const draw = (p: number) => {
    ctx.clearRect(0, 0, W, H);
    const fill = Math.min(1, p / 0.5); // la pasada de pintura
    const fade = Math.max(0, Math.min(1, (p - 0.7) / 0.3)); // la pintura sobre las letras se retira
    const live = p < 0.85; // mientras pinta, los caracteres titilan
    for (let i = 0; i < cov.length; i++) {
      const c = i % cols;
      const r = (i / cols) | 0;
      let chr = "";
      let a = 0;
      if (cov[i] > 0.08) {
        if (u[i] < fill * 1.1 && fade < 1) {
          chr = FILL[((live ? Math.random() : settled[i]) * FILL.length) | 0];
          a = 1 - fade;
        }
      } else if (solid[i]) {
        continue; // pegado a una letra: ahí la plantilla tapaba
      } else {
        const v = near[i];
        if (v < 0.06) continue;
        const target = Math.min(0.85, Math.pow(v, 1.1) * 1.3);
        if (u[i] >= target * fill) continue;
        const lvl = Math.min(HALO.length - 1, (v * (0.5 + settled[i] * 0.9) * HALO.length) | 0);
        chr = live ? HALO[(Math.random() * (lvl + 1)) | 0] : HALO[lvl];
        a = live ? 0.4 + 0.6 * v : 0.25 + 0.55 * v; // al asentarse queda más tenue
      }
      if (!chr) continue;
      ctx.globalAlpha = a;
      ctx.fillText(chr, c * cw, r * ch);
    }
    ctx.globalAlpha = 1;
    h.classList.toggle("is-inked", p >= 0.65);
  };

  h.classList.add("is-stencil");
  let raf = 0;
  return {
    play: () => {
      if (still) return draw(1);
      const start = performance.now();
      const DUR = 1000;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / DUR);
        draw(p);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    },
    destroy: () => {
      cancelAnimationFrame(raf);
      h.classList.remove("is-stencil", "is-inked");
      h.textContent = text;
    },
  };
}

// Arma los esténciles cuando cargan las fuentes y los pinta al entrar en pantalla
export function mountStencils(root: ParentNode = document) {
  const els = [...root.querySelectorAll<HTMLElement>("[data-stencil]")];
  if (!els.length) return;
  els.forEach((h) => (h.dataset.stencilText = h.textContent ?? ""));

  let insts: Inst[] = [];
  const seen = new Set<HTMLElement>();

  const build = () => {
    insts.forEach((i) => i.destroy());
    insts = els.map((h, k) => stencil(h, 7 + k * 12));
    els.forEach((h, k) => seen.has(h) && insts[k].play());
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const h = e.target as HTMLElement;
        seen.add(h);
        insts[els.indexOf(h)]?.play();
        io.unobserve(h);
      }
    },
    { threshold: 0.8 },
  );

  document.fonts.ready.then(() => {
    build();
    els.forEach((h) => io.observe(h));

    // al cambiar el ancho se rearma ya pintado
    let lastW = innerWidth;
    let t = 0;
    addEventListener("resize", () => {
      if (innerWidth === lastW) return;
      lastW = innerWidth;
      clearTimeout(t);
      t = window.setTimeout(build, 200);
    });
  });
}
