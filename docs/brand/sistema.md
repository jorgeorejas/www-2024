> **Retirado el 2026-12-12.** La web volvió al look de octubre (Instrument Serif, Ioskeley Mono, Flexoki) sobre la estructura de Margin. Se quedan el índice numerado, ◆/NUEVO, las anotaciones y las imágenes para compartir. Este documento queda como historia.

# Sistema de diseño: Náutico

Sale de la entrevista (`entrevista.md`). Sustituye a Margin.

## Idea

Clásico con desenfado, como una chaqueta de vela heredada: técnico, con pátina, nada de disfraz. Lo raro y bueno está en un detalle de sistema (las banderas), no en el decorado.

## Color

| Token | Valor | Uso |
|---|---|---|
| `papel` | `#fbfaf7` | fondo |
| `marino` | `#14213d` | texto y títulos |
| `azul` | `#1d3f8f` | enlaces, entradillas, números de la navegación |
| `gris` | `#5f6675` | metadatos (pasa AA sobre papel) |
| `rojo` | `#c8102e` | etiquetas (Nuevo, Favorito), punto de Spotify, banderas |
| `amarillo` | `#f2b705` | banderas y subrayado de anotaciones |
| `pluma` | `#205ea6` | correcciones y anotaciones a mano |

Rojo y amarillo no se usan en superficies grandes: viven en las banderas y en detalles pequeños.

## Letra

- **Unbounded** (600–700): nombre, títulos de página, títulos de sección y de cada fila.
- **Onest** (400–600): lectura, metadatos, navegación.
- **Caveat** (600) azul pluma: solo correcciones `~~typo~~(fix)` y comentarios de anotación.
- Código: la monoespaciada del sistema. Ioskeley Mono e Instrument Serif ya no están.

## Estructura

- Navegación numerada a la izquierda (00–06), alineada a la derecha, sticky. El activo en marino y negrita.
- Una columna de contenido (unos 800 px; la lectura a 680 px de medida).
- Sin margen con notas, sin regla, sin etiquetas verticales, sin libreta de puntos, sin firma.
- Debajo de 760 px la navegación pasa a una fila con scroll horizontal, como ahora.

## Banderas (código internacional de señales)

- Cada entrada lleva su **indicativo**: las iniciales de las tres primeras palabras con contenido del título (sin artículos ni preposiciones, sin tildes). «Entre la idea y la ejecución» → E I E.
- Tamaño icono: 12 px de ancho en filas de lista, 16–18 px en cabeceras de página. Sin borde ni filete: la bandera va tal cual sobre el papel.
- Monograma: J + O + R (Juliett, Oscar, Romeo), las iniciales de Jorge Orejas Rojo. En horizontal junto al nombre; **izado** (J, O y R una encima de otra, como se iza un indicativo de verdad) en el favicon.
- **Empavesado**: para piezas grandes, el nombre entero en banderas colgadas de un cabo (J O R G E · O R E J A S · R O J O), como se engalana un barco. Solo sobre marino y solo una vez por pieza.
- Se dibujan en SVG desde código: no hay que subir nada a Notion.

## Componentes

- **Fila de lista**: banderas + (etiqueta roja) + título en Unbounded · valor a la derecha (fecha, año, minutos) · descripción en Onest debajo. Separador de 1 px como sombra.
- **Cabecera de sección**: título en Unbounded 22 px + enlace azul «Todos →».
- **Spotify**: punto rojo + «Escuchando · canción — artista».
- **Artículo**: banderas + indicativo, título Unbounded grande, fecha y lectura, entradilla en azul, cuerpo Onest 18 px / 1.7.
- **Corrección**: tachado azul + corrección en Caveat azul.
- **Anotación**: subrayado amarillo en las palabras; el comentario de Notion en Caveat azul **debajo del párrafo**, con una raya azul a la izquierda.

## Contenido

- La frase de portada la escribo yo en Notion (Ajustes).
- Sin fotos personales.

## Fuera de la web

Todo sale de `docs/brand/kit/build.mjs` (`node docs/brand/kit/build.mjs`): plantillas HTML con las mismas fuentes y banderas que la web, convertidas a PNG y PDF con Chrome. Los ficheros quedan en `docs/brand/kit/out/`.

| Pieza | Tamaño | Fichero |
|---|---|---|
| Tarjeta de visita | 85 × 55 mm + 3 mm de sangrado, 2 caras | `tarjeta-de-visita.pdf` (imprenta), `tarjeta-frente.png`, `tarjeta-dorso.png` (600 ppp) |
| Banner de LinkedIn | 1584 × 396 | `linkedin-banner.png` |
| Cabecera de X | 1500 × 500 | `x-header.png` |
| Foto de perfil | 800 × 800 | `avatar-marino.png`, `avatar-papel.png` |
| Post de Instagram | 1080 × 1350 | `instagram-post.png` |
| Historia | 1080 × 1920 | `instagram-story.png` |
| Favicon | SVG, 64 px, 180 px | `public/favicon.svg`, `favicon.png`, `apple-touch-icon.png` |
| Tarjeta para compartir | 1200 × 630 | la genera la web (`/og/…`) |

Reglas:

- **Tarjeta de visita**: frente en papel (banderas J O R arriba, nombre en Unbounded, cargo en Onest, correo y web en azul); dorso entero en marino con J O R grandes y la web. Papel mate sin estucar, de 350 g o más; el marino a sangre.
- **Banners**: fondo marino, el empavesado arriba y la frase a la derecha. LinkedIn y X tapan la esquina de abajo a la izquierda con la foto de perfil: ahí no va nada.
- **Foto de perfil**: las banderas J O R, no una foto mía. Marino por defecto; papel donde el fondo de la red ya es oscuro.
- **Posts**: papel, membrete (J O R + nombre), indicativo de la entrada en banderas, título en Unbounded, entradilla en azul, la dirección abajo y la raya marino al pie, como la tarjeta para compartir.
- Nada de fotos mías ni de degradados, sombras o texturas: si una pieza pide algo más, son las banderas.

<img src="kit/out/tarjeta-frente.png" width="360"> <img src="kit/out/tarjeta-dorso.png" width="360">

<img src="kit/out/linkedin-banner.png" width="720">

<img src="kit/out/avatar-marino.png" width="180"> <img src="kit/out/instagram-post.png" width="200"> <img src="kit/out/instagram-story.png" width="150">

La versión navegable (tokens, banderas, componentes y aplicaciones) está en el sistema de diseño de Claude: https://claude.ai/artifact/8X4JSbBXeWwNtcUZFBVSS5 (privado).
