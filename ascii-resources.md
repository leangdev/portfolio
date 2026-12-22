# Recursos para ASCII art

Herramientas para crear o perfeccionar arte ASCII. No están probadas: la info sale de sus propias páginas y de listados (noviembre de 2026).

## Qué se puede mejorar con un editor y qué no

Casi nada del ASCII del sitio está dibujado a mano:

- La lata (hero y footer) es un modelo 3D calculado en el momento (`src/lib/asciiCan.ts`).
- El isotipo de graph sale de una imagen (`/imgs/graph-isologo.png`).
- Las manchas y el aerosol de Sobre mí se generan con código.

Un editor sirve para piezas fijas. Lo animado se mejora en el código: caracteres por tono, densidad, luz, bordes.

Qué usar en cada caso:

- **Isotipo de graph:** retocar la imagen de origen antes de pasarla a ASCII mejora más que editar los caracteres.
- **La lata:** ajustar `src/lib/asciiCan.ts`. Ningún editor sirve para esto.
- **Una pieza fija nueva** (separador, firma, logo): dibujarla en ASCII Draw Studio y pegar el texto en el proyecto.

## Editores para dibujar o retocar a mano

- [ASCII Draw Studio](https://asciiart.eu/ascii-draw-studio): editor web gratis, con selección, recorte, buscar y reemplazar y deshacer. Se puede usar en trabajos comerciales.
- [ASCII Art Paint](https://www.github.com/Kirilllive/ASCII_Art_Paint): editor en el navegador, open source (licencia MIT).
- [REXPaint](https://alternativeto.net/software/rexpaint): editor de escritorio muy usado en juegos con caracteres. Bueno para colores por carácter.
- Monodraw: solo para Mac. También convierte imágenes en texto editable.
- Charaster: editor de ASCII en el navegador.
- Moebius y PabloDraw: editores de ANSI/ASCII de escritorio, al estilo de los de DOS.

## Animación

- ASCII Motion: app web para animar ASCII y ANSI con fotogramas clave y capas. También tiene un modo de webcam a ASCII.

## Imagen o video a ASCII

- [txtfx](https://github.com/Wavefire5201/txtfx): convierte una imagen a ASCII, le suma efectos y exporta HTML o video.
- [asciify-engine](https://www.pkgstats.com/pkg:asciify-engine): convierte imágenes, video y GIFs a ASCII en canvas.
- asciify.art: conversión de imágenes en el navegador, con controles de densidad y tono.
- [ascii-animator](https://github.imc.re/bradysheridan/ascii-animator): pasa secuencias de imágenes a texto ASCII en `<pre>`.

## Fondos generativos animados (librerías)

- [ASCIIGround.js](https://www.cssscript.com/animated-ascii-backgrounds/): fondos animados con ruido Perlin, ondas, lluvia tipo Matrix y más. Licencia MIT.
- [Glyphloop](https://raw.githubusercontent.com/ideoshi/glyphloop/HEAD/AGENTS.md): animaciones ASCII generativas en loop para webs.
- [askey](https://github.com/kalmix/askey): formato de animación ASCII con un reproductor en JavaScript.

No conviene sumarlas al proyecto: lo que ya tenemos hace lo mismo sin dependencias. Antes de instalar cualquiera, revisar licencia y mantenimiento.

## Fuentes

- [ASCII Art Studio en AlternativeTo](https://alternativeto.net/software/ascii-art-studio)
- [21st.dev: introducing ascii art](https://21st.dev/blog/introducing-ascii-art)
- [Asciiville: Tools Ascii Art](https://github.com/doctorfree/Asciiville/wiki/Tools-Ascii-Art)
- [28 free and open source ascii art tools](https://www.linuxtoday.com/blog/28-delightful-free-and-open-source-ascii-art-tools/)
