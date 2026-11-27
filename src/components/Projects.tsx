import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const projects = [
  { title: "Lorem ipsum", description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.", tags: ["Lorem", "Ipsum"] },
  { title: "Dolor sit amet", description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.", tags: ["Dolor", "Amet"] },
  { title: "Consectetur elit", description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.", tags: ["Sed", "Tempor"] },
];

export default function Projects() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;

      gsap.from(".card", {
        y: 50,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.15,
        scrollTrigger: { trigger: ".cards", start: "top 80%" },
      });
    },
    { scope: root },
  );

  return (
    <section id="projects" ref={root}>
      <div className="container">
        <h2>Proyectos</h2>
        <div
          className="cards"
          style={{ display: "grid", gap: "1.2rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}
        >
          {projects.map((p) => (
            <article
              key={p.title}
              className="card"
              style={{ background: "var(--surface)", borderRadius: "var(--radius)", padding: "1.5rem" }}
            >
              <h3>{p.title}</h3>
              <p className="muted">{p.description}</p>
              <p style={{ fontSize: "0.85rem", color: "var(--accent)", margin: 0 }}>{p.tags.join(" · ")}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
