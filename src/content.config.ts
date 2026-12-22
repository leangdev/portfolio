import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Un archivo .md por proyecto; el nombre del archivo es su dirección: /proyectos/<nombre>
const proyectos = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/proyectos" }),
  schema: ({ image }) =>
    z.object({
    titulo: z.string(),
    resumen: z.string(), // una o dos líneas para la ficha de la grilla
    tipo: z.string(),
    anio: z.number(),
    rol: z.string(),
    stack: z.array(z.string()),
    link: z.string().optional(),
    orden: z.number(), // posición en la grilla y en las flechas del visor
    codigo: z.string(), // 2 a 4 letras para la portada cuando no hay captura
    tono: z.enum(["violeta", "oscuro", "claro"]).default("claro"),
    ejemplo: z.boolean().default(false), // proyecto de muestra, se borra al cargar los reales
    imagen: image().optional(), // captura para la portada, junto al .md; sin ella se usa el código
  }),
});

export const collections = { proyectos };
