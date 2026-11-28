# Concepto visual - Portfolio

Referencias: `concepts/concept-image-1..4.jpg` + video de Instagram (`instagram.com/p/DgNM9rLIY1q`).

---

## 1. Lo que tienen en común las imágenes

Todas son **pósters de estética cyber / tech-brutalista**:

- **Retícula visible y estructura de "ficha técnica"**: cajas con borde fino, líneas divisorias, columnas, todo encuadrado como si fuera una interfaz o un documento.
- **Tipografía como elemento gráfico**: titulares enormes, condensados o pixelados, mezclados con texto mono chiquito tipo metadata (coordenadas, IDs, "LOG", "DATE RECORDED", números de serie).
- **Paletas reducidas y de alto contraste**: 2-3 colores planos, sin degradés suaves.
- **Elementos de "sistema"**: círculos en fila (indicadores de estado), barras/códigos de barra, cruces `+` de registro, flechas, rayas horizontales repetidas.
- **Imagen tratada, nunca "limpia"**: halftone, pixelado, glitch, duotono, wireframe.

## 2. Imagen por imagen

### concept-image-1 - "Marathon / Death must be so beautiful"
- Fondo claro casi blanco con **grilla de puntos y cruces `+`** muy sutil.
- **Glitch digital**: bloques de píxeles desplazados, rectángulos de color, ruido tipo compresión dañada.
- Paleta: **verde lima / amarillo neón (#d4ff3a aprox.)**, **azul ultramar/violeta (#3b2fd6 aprox.)**, negro, blanco.
- Frase principal en banda azul con tipografía **mono pixelada en mayúsculas**.
- Texto de metadata en mono chico (`[ SHELL DEATH LOG ]`, `THREAT ID`, `DATE RECORDED: [REDACTED]`).
- Footer en barra lima con logo condensado, código de barras e íconos circulares.

### concept-image-2 - Cerebro halftone en lima
- **Fondo verde lima saturado + negro**. Solo dos colores.
- Imagen central en **halftone de puntos** (cerebro), muy grande.
- **Tipografía bitmap/pixel** tanto para latín como para kanji.
- Layout de **grilla rígida**: columnas de texto vertical, una "X" de líneas, bloque de rayas horizontales, tres círculos apilados.
- Muy editorial: el texto ocupa tanto espacio como la imagen.

### concept-image-3 - "Chinese Rock"
- **Fondo marrón muy oscuro / casi negro**, líneas **rojo-coral** y texto **verde**.
- **Túnel en perspectiva de wireframe** (grilla 3D que converge al centro) → sensación de profundidad, ideal para un efecto de scroll.
- Globo terráqueo en wireframe, mini-gráfico de líneas, puntos de color como "LEDs".
- Titular gigante **bold condensado**, y texto vertical en los costados.
- Todo enmarcado en cajas con borde fino.

### concept-image-4 - "The Future is Bright"
- **Fondo negro**, duotono **rojo coral (#f0384a aprox.) + azul (#4a6fd6 aprox.)**.
- Letras **3D isométricas con rayado (hatching)**, outline + relleno a líneas.
- **Esferas con grilla deformada** (efecto ojo de pez / bulge).
- Estatua clásica en **duotono** → mezcla clásico + digital.
- Repetición tipográfica ("IS BRIGHT ×3", sólido → outline), barras verticales en degradé de altura, coordenadas lat/long como decoración, texto espejado.

## 3. El video - el efecto (lo importante)

El personaje es secundario; lo que interesa es **cómo se ve renderizado**:

- **Efecto "pantalla de puntos" / dot-matrix / LED**: toda la imagen está compuesta por una **grilla regular de celdas pequeñas** (puntos/cuadraditos), como si se viera un monitor o un panel LED de muy cerca. El fondo gris muestra la grilla vacía.
- **Cuantización de color**: cada celda toma un color plano; se nota que la imagen está "muestreada" a baja resolución y luego dibujada como puntos. Sin antialiasing suave.
- **Shading plano / toon (cel-shading)**: pocas tonalidades por material, sombras duras en bloques, sin texturas complejas. Combina muy bien con el efecto de puntos porque las áreas de color son grandes y legibles.
- **Modelo low-poly**: facetas visibles, siluetas simples.
- **Cámara en movimiento continuo**: órbita lenta alrededor del objeto + **close-ups** que entran y salen. Al acercarse, la grilla de puntos se mantiene del mismo tamaño en pantalla (es un efecto de *post-proceso*, no una textura del objeto), así que con zoom se revela más detalle y la trama se vuelve protagonista.
- Fondo **gris neutro** que deja ver la trama → el efecto se lee incluso donde no hay objeto.

### Cómo se podría implementar en la web
- **Three.js** (o react-three-fiber) con un modelo 3D low-poly y `MeshToonMaterial`.
- **Shader de post-proceso** (fragment shader en pantalla completa):
  1. Dividir la pantalla en celdas de N px.
  2. Samplear el color del render en el centro de cada celda (pixelado).
  3. Dibujar dentro de cada celda un punto/cuadrado (máscara circular o cuadrada) con ese color; el resto de la celda queda oscuro → efecto LED.
  4. Opcional: cuantizar el color a una paleta reducida (lima / azul / coral / negro) para atarlo a los pósters.
- Animación: órbita de cámara automática + reacción al scroll o al mouse (GSAP ya está en el proyecto).
- Alternativa más liviana sin 3D: aplicar el mismo shader a una imagen o video (p. ej. la foto de perfil) con WebGL/canvas.
- Fallback para `prefers-reduced-motion` y dispositivos débiles: imagen estática ya procesada.

## 4. Dirección propuesta para el portfolio

- **Hero**: objeto 3D (low-poly, toon) renderizado con el **efecto dot-matrix/LED** del video, rotando lento; responde al mouse/scroll.
- **Layout**: grilla editorial con cajas de borde fino, cruces `+` de registro, metadata en mono chico (fecha, versión, coordenadas, "STATUS: ONLINE").
- **Tipografía**: titulares grandes condensados/bold + **JetBrains Mono** (ya estaba en el proyecto anterior) para metadata y cuerpo; quizá una pixel/bitmap para acentos.
- **Paleta elegida: violeta Evangelion + zafiro / lapislázuli** (ver sección 5).
- **Detalles**: indicadores de círculos, códigos de barra, glitch sutil en hovers, túnel wireframe como transición entre secciones, tratamiento halftone/dot en las imágenes de proyectos.

## 5. Paleta - violeta Evangelion + zafiro lapislázuli

Decisión: los dos protagonistas son el **violeta tipo Evangelion (Unidad-01)** y un **azul zafiro / lapislázuli** muy saturado. Mismo esquema de los pósters: fondo oscuro + 2 colores fuertes y planos.

| Rol | Token | Hex | Notas |
|---|---|---|---|
| Fondo | `--bg` | `#0b0a12` | Casi negro con un toque violeta |
| Superficie | `--surface` | `#15122a` | Cajas, tarjetas |
| Línea / borde | `--line` | `#2b2650` | Bordes finos de la grilla |
| **Violeta Eva** | `--violet` | `#6b2fc4` | Color principal (titulares, bloques) |
| Violeta claro | `--violet-hi` | `#9b6bf2` | Hover, texto sobre oscuro |
| **Zafiro / lapislázuli** | `--sapphire` | `#1f47d1` | Segundo color (bandas, links, puntos LED) |
| Zafiro claro | `--sapphire-hi` | `#4f78ff` | Brillos, foco |
| Texto | `--fg` | `#ecebf5` | |
| Texto secundario | `--muted` | `#8a86a8` | Metadata mono |
| Acento (opcional) | `--eva-green` | `#9cff3a` | El verde lima de la Unidad-01: usar *muy* poco (un LED, un estado "ONLINE", un cursor). Conecta con concept-image-1, que ya combina violeta + lima. |

Uso:
- El **efecto dot-matrix** del hero cuantizado a esta paleta: sombras en `--bg`/`--violet`, luces en `--sapphire`/`--sapphire-hi` → el objeto se ve como un panel LED violeta-azul.
- Duotono violeta + zafiro para imágenes de proyectos (como la estatua de concept-image-4, pero en estos colores).
- Violeta y zafiro nunca como texto chico uno sobre otro (poco contraste); el texto va siempre en `--fg` o `--muted`.
- Una versión clara (opcional) invertiría: fondo `#eeecf6`, violeta y zafiro tal cual.

## 6. ASCII art

Se suma el **ASCII art** como segundo lenguaje visual. Encaja natural con el efecto del video: es el mismo pipeline (muestrear la imagen en una grilla de celdas), solo que en vez de dibujar un **punto** por celda se dibuja un **carácter** elegido por luminancia.

- **Rampa de caracteres** (oscuro → claro): ` .,:;-=+*#%@`
- **Color por celda** según la paleta: sombras en violeta oscuro, medios en violeta Eva, luces en zafiro / zafiro claro.
- **Celdas vacías** muestran un `.` tenue en `--line` → la grilla de fondo del video (panel LED apagado).
- **Mezcla de los dos efectos**: puntos LED para el fondo/estado "apagado", caracteres ASCII para lo que está "encendido". También se puede alternar (hover/scroll pasa de dots → ASCII).
- **Objeto del hero**: un planeta con anillo, la esfera con grilla de meridianos/paralelos (eco de las esferas de concept-image-4 y el globo de concept-image-3), rotando y reaccionando al mouse.
- **Otros usos**: separadores de sección en ASCII (`+----[ 02 / PROYECTOS ]----+`), marcos tipo terminal, texto que se "decodifica" carácter por carácter (scramble) al entrar en pantalla, imágenes de proyectos convertidas a ASCII en hover.

Implementación: `<canvas>` 2D + `fillText` por celda (sin dependencias) para empezar; si hace falta más resolución o 3D real, pasar a shader WebGL (Three.js) con atlas de caracteres.

## 7. Animación

- **GSAP** (ya instalado, con ScrollTrigger): entradas de sección, timelines del hero, scroll-driven (rotación/zoom del objeto ASCII según scroll), scramble de texto.
- **anime.js**: opción si algo resulta más simple ahí (stagger sobre grillas, animaciones SVG). Se suma solo si hace falta, para no cargar dos librerías que hacen lo mismo.
- Siempre respetar `prefers-reduced-motion` (frame estático).

## 8. Plan de diseño (v1)

**Tema**: portfolio personal de desarrollo web. Audiencia: reclutadores y clientes. Trabajo principal de la página: mostrar en 5 segundos que la persona tiene criterio visual y técnico, y llevar a los proyectos.

**Color**: `--bg #0b0a12` · `--violet #6b2fc4` · `--sapphire #1f47d1` · `--text #ecebf5` · `--muted #8a86a8` · `--line #2b2650` (verde Eva sólo como un píxel de estado).

**Tipografía** (dos familias, bien distintas):
- *Display*: **Big Shoulders Display** 800-900, condensada e industrial, como los titulares de los pósters (Marathon, Chinese Rock). Nombre en mayúsculas, gigante, interletrado apretado.
- *Texto y datos*: **JetBrains Mono** 400/500 (continúa el proyecto anterior y es el mismo lenguaje del ASCII).
- Escala ~1.333 (cuarta perfecta): 14 · 16 · 21 · 28 · 38 · 50 · y el display con `clamp()` hasta ~11rem.

**Layout del hero** (alineado a la izquierda, asimétrico):
```
+-[ marco fino con cruces + en las esquinas ]----------------+
| nombre (chico)                       trabajo   contacto    |
|                                                            |
|                       . . . . :;=+*#%@ . . . .             |
|  TU                 . . .  planeta ASCII  . . .            |
|  NOMBRE             . . . . . . . . . . . . . .            |
|  Desarrollo web - una línea                                |
|  [ ver proyectos ]                                         |
|                                                 hora local |
+------------------------------------------------------------+
```
- El planeta ASCII ocupa ~60% derecho y sangra fuera del marco; el texto lo pisa un poco.
- El fondo de todo el hero es la grilla de puntos LED apagada.

**Principios**:
1. Lo único "ruidoso" es el planeta ASCII. Todo lo demás es callado y disciplinado.
2. Metadata sólo si es información real (hora local, año, stack de cada proyecto). Nada de coordenadas inventadas ni labels en mayúsculas encima de cada título.
3. Un solo momento de animación al cargar (el planeta "enciende" celda por celda + el nombre se decodifica carácter por carácter). El resto, movimiento sólo como respuesta al usuario.
4. Accesible: contraste AA, foco visible, `prefers-reduced-motion` → frame estático.

**Revisión contra los defaults genéricos**: el riesgo era caer en "fondo casi negro + un acento ácido + mono para labels + eyebrows en mayúsculas". Cambios: dos colores cromáticos (violeta + zafiro) en vez de uno; se eliminó el eyebrow "Hola, soy"; la mono es la voz del texto (no un adorno de labels); los únicos datos chicos son reales.

## 9. Cambio de paleta (v2): blanco y negro + violeta

Se reemplaza el fondo oscuro violeta/zafiro por **blanco y negro, con un único violeta fuerte**.

| Token | Hex | Uso |
|---|---|---|
| `--bg` | `#ffffff` | Fondo |
| `--text` | `#000000` | Texto, tinta del ASCII |
| `--muted` | `#5c5c5c` | Texto secundario (contraste 6.6:1) |
| `--line` / `--ascii-grid` | `#d6d6d6` | Bordes y grilla de puntos de fondo |
| `--accent` | `#a400eb` | Violeta: botón principal, grilla de la esfera, selección, foco |
| `--accent-strong` | `#7a00b0` | Variante más oscura |

- El ASCII se lee como **impresión**: más tinta = más sombra (lado iluminado liviano, lado oscuro denso), en negro con 5 niveles de opacidad.
- El violeta aparece sólo en la grilla de meridianos/paralelos de la esfera y en el CTA → un solo acento.
- El zafiro queda fuera de la paleta.

## 10. Hero final (v3): graffiti ASCII

Reemplaza al planeta. Una **lata de aerosol 3D renderizada en ASCII** pinta el **isotipo de graph** (sólo el isotipo, sin la palabra) a la derecha del hero, al estilo de las intros de juegos donde la marca se graffitea en una pared:

1. La lata entra y se sacude.
2. Relleno violeta (`--accent`) con barridos diagonales rápidos en zigzag; la lata sigue el trazo e inclina la boquilla hacia el punto.
3. Contorno negro trazado siguiendo el borde (incluido el hueco interior), levantando la lata entre tramos.
4. Brillos, overspray gris alrededor y chorreaduras violetas/negras que bajan.
5. La lata sale de cuadro y el relleno se asienta.

Componente: `src/components/AsciiGraffiti.tsx` (canvas 2D, sin dependencias). Logo: `public/imgs/graph-isologo.png`. Respeta `prefers-reduced-motion` (muestra el logo ya pintado).
