import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import AsciiGraffiti from "./AsciiGraffiti";

gsap.registerPlugin(useGSAP);

const NAME = ["leangdev"];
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
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;

      // El nombre se "decodifica": cada letra pasa por glifos ASCII antes de fijarse
      const words = gsap.utils.toArray<HTMLElement>(".hero-title span");
      words.forEach((el, w) => {
        const final = el.dataset.text ?? "";
        const state = { p: 0 };
        gsap.to(state, {
          p: 1,
          duration: 1.1,
          delay: 0.25 + w * 0.2,
          ease: "power2.out",
          onUpdate: () => {
            const fixed = Math.floor(state.p * final.length);
            el.textContent = final
              .split("")
              .map((ch, i) => (i < fixed ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
              .join("");
          },
          onComplete: () => {
            el.textContent = final;
          },
        });
      });

      gsap.from([".hero-text", ".hero-cta"], {
        opacity: 0,
        duration: 0.6,
        delay: 1.1,
        stagger: 0.1,
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero">
      <AsciiGraffiti className="hero-ascii" />
      <div className="hero-frame">
        <span className="reg" aria-hidden="true" />
        <header className="hero-top">
          <a className="hero-mark" href="#">leangdev</a>
          <nav aria-label="Principal">
            <a href="#projects">Trabajo</a>
            <a href="#about">Sobre mí</a>
            <a href="#contact">Contacto</a>
          </nav>
        </header>

        <div className="hero-main">
          <h1 className="hero-title" aria-label={NAME.join(" ")}>
            {NAME.map((w) => (
              <span key={w} data-text={w} aria-hidden="true">
                {w}
              </span>
            ))}
          </h1>
          <p className="hero-text muted">
            Desarrollador Full Stack, freelancer y co-founder de Graph, consultora de software.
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
