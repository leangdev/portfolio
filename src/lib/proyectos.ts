import { getCollection } from "astro:content";

// Los proyectos en el orden en que se muestran
export async function proyectosOrdenados() {
  const todos = await getCollection("proyectos");
  return todos.sort((a, b) => a.data.orden - b.data.orden);
}
