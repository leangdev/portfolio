# Portfolio

Mi portfolio personal. Soy Leandro Gómez, desarrollador full stack.

Está hecho con [Astro](https://astro.build), React y [GSAP](https://gsap.com). La lata de aerosol de la portada es un modelo 3D dibujado con caracteres ASCII, calculado en el momento.

## Cómo correrlo

Hace falta Node y pnpm.

```sh
pnpm install
pnpm dev
```

Queda andando en `http://localhost:4321`.

Para generar el sitio final en `dist/` y verlo antes de subirlo:

```sh
pnpm build
pnpm preview
```

## Agregar un proyecto

Cada proyecto es un archivo `.md` en `src/content/proyectos/`. El nombre del archivo es la dirección: `luz-y-vida.md` se ve en `/proyectos/luz-y-vida`.

Lo más fácil es copiar uno que ya esté y cambiarle los datos. Algunos campos que conviene conocer:

- `orden`: la posición en la lista. El número más bajo va primero.
- `imagen`: la captura de la portada, guardada junto al `.md`. Es opcional.
- `codigo`: 2 a 4 letras que se muestran en la portada si no hay imagen.
- `ejemplo`: en `true` si es un proyecto de muestra y no uno real.

La lista completa de campos está en `src/content.config.ts`.

## Dónde está cada cosa

- `src/pages/`: la página principal y la de cada proyecto
- `src/components/`: las secciones del sitio
- `src/content/proyectos/`: los textos y capturas de los proyectos
- `src/lib/`: la lata ASCII, el efecto esténcil de los títulos y el orden de los proyectos
- `src/styles/global.css`: colores, tipografías y estilos generales

## Licencia

El código se puede usar, modificar y compartir. Las imágenes propias no, salvo que me pidas permiso. El detalle está en [license.md](license.md).
