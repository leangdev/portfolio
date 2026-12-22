// Máscara de la transición entre proyectos: la página nueva aparece a través de una grilla de puntos.
// Cada punto nace, crece hasta ser un cuadrado y entre todos tapan la pantalla. Empiezan por el lado
// de la flecha que se tocó (--vt-dir: 1 desde la derecha, -1 desde la izquierda), con algo de azar.
// --vt-p va de 0 a 1 durante la transición (lo anima el CSS).

const CELL = 12;
const SPREAD = 0.5; // cuánto del recorrido se lleva el barrido de un lado al otro
const JITTER = 0.25; // azar por celda
const GROW = 0.25; // lo que tarda cada celda en llenarse

// azar fijo por celda: el mismo dibujo en cada cuadro
const hash = (i, j) => {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

registerPaint(
  "vt-dots",
  class {
    static get inputProperties() {
      return ["--vt-p", "--vt-dir"];
    }

    paint(ctx, size, props) {
      const p = parseFloat(props.get("--vt-p")) || 0;
      if (p <= 0) return;
      ctx.fillStyle = "#000";
      if (p >= 1) {
        ctx.fillRect(0, 0, size.width, size.height);
        return;
      }
      const dir = parseFloat(props.get("--vt-dir")) || 1;
      const cols = Math.ceil(size.width / CELL);
      const rows = Math.ceil(size.height / CELL);

      for (let i = 0; i < cols; i++) {
        const u = (i + 0.5) / cols;
        const lead = dir > 0 ? 1 - u : u; // 0 en el lado de la flecha
        for (let j = 0; j < rows; j++) {
          const delay = lead * SPREAD + hash(i, j) * JITTER;
          let t = (p - delay) / GROW;
          if (t <= 0) continue;
          if (t > 1) t = 1;
          const e = t * t * (3 - 2 * t);
          const cx = (i + 0.5) * CELL;
          const cy = (j + 0.5) * CELL;
          if (e < 0.3) {
            // primero un punto, como los del fondo
            ctx.beginPath();
            ctx.arc(cx, cy, (e / 0.3) * 1.8, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // después un cuadrado que crece hasta tocar a los vecinos
            const s = 3.6 + (CELL + 0.6 - 3.6) * ((e - 0.3) / 0.7);
            ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
          }
        }
      }
    }
  },
);
