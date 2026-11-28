import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import AsciiGraffiti from "./AsciiGraffiti";

gsap.registerPlugin(useGSAP);

const NAME = "leangdev";
// la descripción va en partes para que "graph" sea un link
const DESC_PRE = "Desarrollador Full Stack, freelancer y co-founder de ";
const DESC_LINK = "graph";
const DESC_POST = ", consultora de software.";
const DESCRIPTION = DESC_PRE + DESC_LINK + DESC_POST;
const GRAPH_URL = "https://graph.uy/";
const GLYPHS = ".:-=+*#%@";

function useLocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const time = useLocalTime();

  useGSAP(
    () => {
      const html = document.documentElement;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        html.classList.remove("hero-intro");
        return;
      }

      const letters = gsap.utils.toArray<HTMLElement>(".hero-title .ch");
      const typed = root.current!.querySelector<HTMLElement>(".hero-text .typed")!;
      const buttons = gsap.utils.toArray<HTMLElement>(".hero-cta .btn");

      // Estados iniciales explícitos; recién ahí se saca la clase que ocultaba todo antes de hidratar
      gsap.set(letters, { "--reveal": 0 });
      gsap.set(buttons, { clipPath: "inset(0 100% 0 0)" });
      gsap.set([".hero-bottom", ".hero-top"], { opacity: 0 });
      const [typedPre, typedLink, typedPost] = Array.from(typed.children) as HTMLElement[];
      const setTyped = (n: number) => {
        typedPre.textContent = DESC_PRE.slice(0, n);
        typedLink.textContent = DESC_LINK.slice(0, Math.max(0, n - DESC_PRE.length));
        typedPost.textContent = DESC_POST.slice(0, Math.max(0, n - DESC_PRE.length - DESC_LINK.length));
      };
      setTyped(0);
      root.current!.classList.add("is-typing");
      html.classList.remove("hero-intro");

      const tl = gsap.timeline();

      // 1) Nombre: cada letra se decodifica por su cuenta, de izquierda a derecha
      letters.forEach((el, i) => {
        const glyph = el.querySelector<HTMLElement>(".ch-glyph")!;
        const state = { t: 0 };
        tl.to(
          state,
          {
            t: 1,
            duration: 0.38,
            ease: "none",
            onStart: () => el.classList.add("is-decoding"),
            onUpdate: () => {
              glyph.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
            },
            onComplete: () => {
              el.classList.remove("is-decoding");
              gsap.set(el, { "--reveal": 1 });
            },
          },
          i * 0.06,
        );
      });

      // 2) Descripción: se tipea con cursor
      const type = { n: 0 };
      tl.to(
        type,
        {
          n: DESCRIPTION.length,
          duration: 0.85,
          ease: "none",
          onUpdate: () => {
            setTyped(Math.round(type.n));
          },
          onComplete: () => {
            // deja el cursor un momento y lo saca
            gsap.delayedCall(0.45, () => root.current?.classList.remove("is-typing"));
          },
        },
        0.3,
      );

      // 3) Botones: barrido de izquierda a derecha
      tl.to(buttons, { clipPath: "inset(0 0% 0 0)", duration: 0.35, ease: "power3.out", stagger: 0.08 }, 0.9);

      // 4) Menú y pie
      tl.to([".hero-top", ".hero-bottom"], { opacity: 1, duration: 0.4 }, 1.0);
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero">
      <AsciiGraffiti className="hero-ascii" />
      <div className="hero-frame">
        <span className="reg" aria-hidden="true" />
        <header className="hero-top">
          <nav aria-label="Principal">
            <a href="#projects">Trabajo</a>
            <a href="#about">Sobre mí</a>
            <a href="#contact">Contacto</a>
          </nav>
        </header>

        <div className="hero-main">
          <h1 className="hero-title" aria-label={NAME}>
            {NAME.split("").map((ch, i) => (
              <span key={i} className="ch" aria-hidden="true">
                <span className="ch-final">{ch}</span>
                <span className="ch-glyph" />
              </span>
            ))}
          </h1>
          <p className="hero-text muted">
            {/* el texto completo reserva el espacio; encima se tipea la versión animada */}
            <span className="ghost">
              {DESC_PRE}
              <a className="hero-link" href={GRAPH_URL} target="_blank" rel="noopener">
                {DESC_LINK}
              </a>
              {DESC_POST}
            </span>
            <span className="typed" aria-hidden="true">
              <span>{DESC_PRE}</span>
              <span className="hero-link">{DESC_LINK}</span>
              <span>{DESC_POST}</span>
            </span>
          </p>
          <div className="hero-cta">
            <a className="btn" href="#projects">Ver proyectos</a>
            <a className="btn ghost" href="#contact">Escribime</a>
          </div>
        </div>

        <footer className="hero-bottom">
          <span>
            <span className="status-dot" aria-hidden="true" />
            Disponible para proyectos
          </span>
          <span>{time && `Hora local ${time}`}</span>
        </footer>
      </div>
    </section>
  );
}
