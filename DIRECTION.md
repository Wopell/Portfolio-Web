# DIRECTION — «Archivo» (revisión: un recorrido continuo)

Dirección visual de `/` y `/works` (wopell · Tomy Powell). Fuente de verdad para las próximas sesiones.
Revisada el 18 nov 2026 tras el pedido del cliente: letra más grande y con más peso, sin
redundancias, una sola forma de llegar a cada cosa, jerarquía clara y un recorrido continuo.
Menos es más: solo el texto, los botones y los filtros necesarios.

## Idea

Un archivo editorial sobre un mismo papel, sin cortes. El planeta es la entrada; después,
el trabajo grande y al alcance; al final, el contacto. El diseño se calla y las piezas ponen el color.

Público: marcas, agencias y emprendedores que contratan motion, 3D y post.
Acción principal: elegir una pieza → ver el proyecto → escribir.

## Tipografía (solo self-hosted, `public/fonts/`; sin Google Fonts)

| Rol | Fuente | Tamaño | Uso |
|---|---|---|---|
| Display | Instrument Serif 400 | 56–96px (máx. 6rem) | «MY WORKS», «PORTFOLIO» |
| Llamado a contacto | Inter 800, mayúsculas, tracking −0.03em | 44–84px (36px en teléfonos de pantalla baja) | «Let’s work together» (placa de contacto) |
| Siglas del software | Inter 800 (sigla 28px), nivel en cifras tabulares 15px | 14–28px | Casillas de software de «Sobre mí» |
| Título de pieza en pantalla | Instrument Serif | 40–64px | Pieza elegida, título de la ficha |
| Título de pieza en grilla | Instrument Serif | 24–28px | Cada tarjeta |
| Etiqueta | Inter 600, mayúsculas, tracking 0.08em | 14px | Cliente, «Clientes», pie |
| Datos | Inter 500 | 15px | Tipo · duración |
| Botones y filtros | Inter 600 | 15–16px | «Ver proyecto», filtros, navbar |

- Instrument Serif nunca por debajo de 24px (solo existe en 400 y es de trazo fino).
- Nada por debajo de 14px. Tamaños en `rem` (respetan el tamaño de letra del navegador).
- Excepción congelada: la regla del hero (Inter).
- Excepción pedida por Tomy (15 dic 2026): las plaquitas del planeta, en 12px, para que las
  etiquetas sean chicas.
- Fuera: JetBrains Mono, Caveat, Jost, Bodoni, Outfit, Silkscreen y cualquier otra.

## Color

| Rol | Hex | Dónde |
|---|---|---|
| Papel | `#f2efe6` | Fondo de todo el recorrido, marco de la intro |
| Tinta | `#191510` | Texto, cierre, filtro activo, botón principal |
| Blanco | `#ffffff` | Hero, resplandor de la intro |
| Acento único | `#2f6f6b` | Pieza activa, foco, hover del botón principal y de las plaquitas del planeta, selección; en «Sobre mí», los años del historial y el hover de los canales |
| Turquesa profundo | `#234f4c` | Solo la banda del personaje en «Sobre mí» |
| Marrón | `#4a3425` (banda), `#7a5b42` (texto) | Banda de la misión y números de logros en «Sobre mí» |

## Layout

- En todas las páginas, arriba a la derecha y fijo: el CV para bajar (`CvButton`). Lo más sutil
  posible, por pedido de Tomy: la flecha de descarga y «CV», sin la palabra «descargar», en una
  píldora blanca de 44px de alto como la casita (hover en tinta, la flecha baja 2px con mouse,
  press 0.97, la misma entrada que la navbar). Desde 640px va
  en la fila de la navbar, a la altura de la casita; más angosto, justo debajo de la navbar sobre el
  borde derecho, porque al lado no entra sin achicar las pestañas. Es el único lugar del CV. La
  ficha y la pantalla de carga lo tapan, como a la navbar. Baja el PDF del idioma en que está el sitio.
- Arriba a la izquierda, su espejo: el idioma (`LangButton`), «ES EN» con el que está puesto en
  tinta y el otro apagado. Misma píldora, misma altura y mismos saltos que el CV. Un clic cambia
  todo en el lugar, sin recargar ni perder el scroll. Es la única forma de cambiarlo.
- `/`: intro de fotogramas en la máscara escalonada. En el recorte: «PORTFOLIO», tu nombre,
  la oferta con las mismas palabras que los filtros («Animación · 3D · IA · Postproducción») y
  «Deslizá ↓». Una sola forma de entrar: el scroll (la navbar es navegación, no atajo).
  Toda visita empieza acá, también con un enlace directo a /works (`src/lib/entrada.ts`). Quien
  ya pasó la intro y recarga, o vuelve con Atrás, sigue en /works; ahí la casita está siempre.
  Al final, el resplandor blanco y /works en el mismo blanco.
  Sin pantalla de carga: el papel, el texto y el primer fotograma se ven enseguida (la foto entra
  con un fundido de 600 ms); los otros 53 cargan atrás, en orden, y mientras tanto se dibuja el
  fotograma más cercano. Se guardan comprimidos y se abren aparte, unos pocos alrededor del que
  se ve: abrirlos al dibujarlos trababa el zoom ~20 ms con cada foto. El lienzo se dibuja a la resolución real de la pantalla (hasta 2x).
- `/works`, de corrido sobre el mismo papel:
  1. Hero (congelado).
  2. Planeta: el globo de puntos está congelado (look y giro). Va más abajo, con aire arriba y
     abajo: ninguna órbita pasa por debajo del hero. Alrededor giran nueve etiquetas, sin
     previews de proyectos (pedido de Tomy, 15 dic 2026): cada una es una forma animada con su
     nombre en una plaquita de tinta. Son chicas: 56 px en escritorio, 36 px en el teléfono (el
     área para tocarlas es más grande). Estilo: degradados que se mueven y pasan de la sombra a la
     luz con grano o semitono, nunca con un fundido liso; el grano cambia 8 veces por segundo.
     · Motion: bola negra que cambia de forma, con ondas de color por dentro y por fuera.
     · Animación: un keyframe naranja sobre una bola índigo, con sus manijas de curva.
     · 3D: cubo calado que gira, con una esfera adentro. · IA: chispa de cuatro puntas con halo
     rojo y azul. · Post: rueda de color alrededor de un diafragma.
     · Diseño: satélite que gotea pintura; las manchas quedan en la órbita y se deshacen.
     · Edición: disco cortado en clips que se corren con el cabezal. · Sonido: ecualizador.
     · Arte (dirección de arte): un ojo que sigue al cursor y parpadea.
     Clic filtra la grilla: Motion y Animación → Animación; 3D; IA; Post y Edición → Post;
     Diseño, Sonido y Arte → Todo. Todas las órbitas tardan lo mismo (48 s) para que las
     etiquetas nunca se toquen, ni en escritorio ni en el teléfono. Las órbitas no se
     dibujan: detrás de cada forma queda un rastro punteado que se desvanece (108°), con los
     puntos fijos en la órbita. Lo de atrás lo tapa el disco del globo. Cada 9–16 s un cometa
     cruza por detrás. Datos en `src/data/planet-tags.ts`; dibujo en `planetTagsGL.ts` (WebGL2;
     sin él, bolas de color plano con su nombre).
     Entre las etiquetas, y siempre por debajo de ellas, pasan cuatro objetos decorativos en
     tinta, cada uno a su velocidad: una luna, una sonda, un planetita con anillo y una luna chica.
     Misceláneas (FloatingMarks.tsx): los +, ×, asteriscos y puntos del papel flotan y giran muy
     lento por todo /works, del hero a la galería, a distintas profundidades. Cada tanto un + se
     abre en estrella de cuatro puntas, un asterisco estira sus brazos y un punto se abre en aro.
     Son fondo: se desvanecen cerca de un texto o de una pieza y antes del piso de CREATIVE.
  2b. Agujero negro (transición, CSS 3D real): un piso de papel cuadriculado en isométrico, que se
     funde con la página a lo lejos, con un pozo cuadrado sin ventanas (paredes en sombra y fondo
     negro). Encima se lee CREATIVE en una línea. Atado al scroll con el mismo
     resorte que el zoom de la intro (src/lib/scrollSpring.ts): va unos cuadros detrás y lo alcanza
     sin saltos: las letras caen una por una
     dentro del pozo; la cámara gira hasta mirarlo de frente y entra en él (las paredes pasan en
     perspectiva) hasta que el fondo ocupa toda la pantalla; ese fondo es una losa con canto que
     bascula desde su borde de arriba hacia el fondo y debajo aparece la galería, que se aclara
     mientras la losa se va. Con reduced-motion, el piso quieto con el pozo y la palabra.
  3. Trabajos: dos grupos de filtros, de dónde viene la pieza («Todo · Trabajo · Universidad ·
     Webs») y, más callado, la disciplina («Animación · Post · 3D · Diseño · IA»); se elige uno
     solo. Debajo, una galería masonry (3 columnas, 2 en tablet, 1 en mobile) con cada pieza en su
     formato real (16:9, 9:16 o 1:1). Las piezas salen de las redes y de las webs publicadas
     («De dónde salen las piezas»). Cada tarjeta muestra la portada y, encima, un clip corto del
     video, sin audio (Preview.tsx); las que no tienen clip pasan otros momentos de la pieza,
     fundidos (Frames.tsx). Clic abre la ficha.
  4. Footer, debajo de los trabajos y antes de la placa: «Clientes» y una tira que se mueve sola
     con los 30 logos (Clients.tsx), de borde a borde, sobre papel liso entre dos filetes y con
     los bordes fundidos; con mouse frena en 300 ms mientras se la mira y después vuelve a arrancar. Un solo gris (tinta al
     70 %), cada logo recortado a su contorno y pasado a tinta (public/logos/ink) con el mismo
     peso visual: misma superficie, corregida por la densidad de tinta. Los logos se cargan
     todos juntos cuando la tira se acerca a la pantalla. Sin hover: no son links. Debajo, la
     firma · el lugar · el año.
  5. Placa de contacto, al final de todo, que entra por transición atada al scroll: apenas
     asoma, el papel cuadriculado se desarma en sus propios cuadritos (los mismos de la
     cuadrícula de la página, alineados): cada uno pasa a tinta, después a un píxel grande con
     el color de la pieza y después a la pieza; primero los del centro, en desorden. Con la
     escena ya fija, cuando no queda papel, entra el bloque de contacto. En la placa pasan
     los clips de siete piezas horizontales, uno tras otro y enteros (unos 6 s cada uno,
     finaleReel.ts), con su color, grano fino y viñeta suave; sin tubo curvo ni líneas de barrido
     (finaleGL.ts). El mouse arrastra la imagen como un
     líquido (donde arrastra fuerte, bloques y color separado); en el teléfono, el dedo hace lo
     mismo aunque la página scrollee. El scroll la ondula abajo y cada pieza entra en bloques
     que se resuelven. Nunca fotos quietas que se turnan, salvo que el navegador no deje correr
     el video.
     El bloque de contacto, en blanco y negro sobre un vidrio oscuro que desenfoca la pieza
     (los títulos de las piezas nunca compiten): «● Mis redes & contacto directo», «Let’s work
     together», un filete y una tarjeta blanca por canal (ícono en tinta, nombre y usuario):
     Instagram, Telegram, Email (más ancha, con botón para copiar el mail), Behance y LinkedIn.
     Cinco en fila en desktop; donde no entran, el mail primero y solo en su fila. Abajo de la
     placa, qué pieza está en pantalla. En teléfonos de pantalla baja (hasta 800px) el bloque se
     compacta para quedar entero debajo del idioma y del CV. Es el único lugar de contacto (además de «Sobre mí»).
     Efecto del video tomado de una referencia; el contenido es solo propio.
- `/about`: revista con algo de pantalla de videojuego en lo visual (el personaje sobre los
  anillos, las casillas de software), pero con palabras normales en los textos: nada de «misión»,
  «gremio», «inventario» ni «desbloquear». Solo datos reales de Tomy (el CV y la versión anterior
  de esta página); nada inventado. Cada pantalla tiene una sola cosa que manda y todo lo demás es
  letra chica entre corchetes («[ Sobre mí ]», misma etiqueta en toda la página, nunca arriba de
  un título grande). Papel beige con dos bandas de color: turquesa (`#234f4c`) y marrón
  (`#4a3425`). Las imágenes van con bordes redondeados (foto 16–20px, video 16px, polaroids 10px,
  casillas 10px).
  1. Portada: a la izquierda la foto del CV, cuadrada y entera, tal como está (public/about/
     portada.webp: blanco y negro con la laptop, círculo amarillo y «This is me right now»); a la
     derecha, «TOMY POWELL» enorme (Inter 800, del ancho de su columna), arriba los datos chicos
     (artista multimedial, motion · 3D · IA · post, Buenos Aires y sus coordenadas) y abajo la
     presentación del CV.
  2. Alias (banda turquesa): «WOPELL», el personaje dibujado de Tomy (sacado del .ai del CV;
     public/about/personaje.webp) con contorno de sticker, parado sobre los anillos de tinta; a la
     izquierda «Artista multimedial · cofundador de XamWell», «Me mueven la belleza, la física y
     la curiosidad» y las habilidades técnicas y blandas; a la derecha el software: cada programa
     es una casilla con su sigla (Ae, Ai, Ps…), su nivel y una barra de 10 segmentos, en 4
     columnas. Dominio (80 o más): After Effects, Illustrator y Photoshop 100; Blender e IA
     generativa 90; Premiere y Diseño web 85; Substance Painter 80. En aprendizaje: DaVinci 60,
     Unity 40, ComfyUI 40, Nuke 20. Lo próximo: Unreal Engine 5 y Houdini (casilla punteada).
     «Niveles de 0 a 100, según mi propia evaluación» (niveles actualizados por Tomy el
     26 nov 2026).
  3. Experiencia: tres trabajos como polaroids con cinta (Naldo, Footy y un trabajo de
     posproducción de Da Vinci), encimadas y torcidas (en el teléfono, en escalera); al lado, los años
     en turquesa y XamWell, South, freelance y Da Vinci.
  4. Intereses (banda marrón): «Mi meta: trabajar algún día en estudios como Fortiche…» en
     Instrument Serif grande, escenas del proyecto Arcane («Parallax practice» en el canal) y abajo, a todo el
     ancho, los intereses y hobbies entre corchetes: Animación 2.5D, Hand painted, Arte de
     videojuegos, 3D estilizado, Arcane, Fortiche, League of Legends, Videojuegos, Vóley,
     CrossFit, Física, Computadoras y máquinas.
  5. Logros («Hitos»): 2022 · 2025 · 30, números enormes en marrón, en tres columnas.
  6. Hablemos: Email, Instagram, LinkedIn y Telegram en letra enorme (hover turquesa, flecha) y
     el usuario de cada uno. Cierra el piso de anillos de tinta, visto como horizonte.
- Una sola vista de detalle: la ficha (modal). Sin catálogo, sin carpetas en caja.
- Sin eyebrows, sin numeraciones decorativas, sin notas a mano. Estadísticas solo en «Sobre mí»
  y solo las de Tomy.

## Movimiento

- Momentos: el resplandor de la intro, el planeta, el agujero negro y la placa de contacto (el
  papel que se desarma en cuadritos). Además, solo la tira de clientes (70 s la vuelta en el
  teléfono, 90 s en pantallas grandes) y las barras de stats de «Sobre mí».
- Lo que va atado al scroll (zoom de la intro, CREATIVE y la placa de contacto) usa un solo
  resorte (`src/lib/scrollSpring.ts`). Si la página salta más de pantalla y media de una vez
  (teclado, un ancla), la escena salta con ella en vez de recorrer todo.
- Lo que se hace con el teclado no se anima (`src/lib/inputMode.ts`): filtros, ficha, bajar desde
  una etiqueta, volver arriba y el indicador de la navbar.
- El bloque de contacto entra cuando la placa llena la pantalla: el vidrio solo funde (400 ms;
  moverlo obligaría a recalcular su desenfoque en cada cuadro, y el desenfoque es de 16px) y
  sus partes suben 12 px en 500 ms, escalonadas 0 · 50 · 90 · 130 ms; si se sube, se va todo junto
  en 180 ms. La placa se vuelve a medir cada vez que cambia el alto de la página (filtrar la
  acorta). El nombre de la pieza en pantalla entra en 240 ms cuando cambia.
  Tarjetas: hover sube 2px, press 0.98; el botón de copiar, press 0.96; copiar el mail cambia el
  ícono por un tilde 1,8 s.
- El clip de cada pieza (galería, ficha y «Sobre mí») entra fundido sobre la portada en 240 ms y
  se repite. En las que no tienen clip, los momentos se funden en 400 ms, cada 2,6 s, desfasados
  entre tarjetas; con el mouse encima, cada 0,9 s. Los dos se piden recién cuando la pieza está en
  pantalla y el scroll descansa 140 ms (`src/lib/scrollRest.ts`), y corren solo mientras se ven;
  igual la placa, que mientras pasa un clip ya va bajando el siguiente. El reproductor de la ficha entra fundido (240 ms) cuando ya
  cargó. Con reduced-motion queda la portada.
- «Sobre mí»: las barras del software se llenan segmento a segmento al entrar en pantalla
  (26 ms por segmento, 70 ms entre casillas); polaroids, experiencia y logros entran con opacidad
  (400 ms) y 12 px (500 ms), como la placa; las tres polaroids y los tres hitos, escalonados
  0 · 60 · 110 ms. Los canales de «Hablemos» ceden a 0.98 al apretar (160 ms, desde la
  izquierda). Con reduced-motion, barras llenas, solo fundidos y la portada
  quieta.
- Curvas (iguales en CSS y GSAP; en CSS viven solo en `src/index.css`): entrar/salir
  `cubic-bezier(0.23, 1, 0.32, 1)` (`--arch-ease`, `EASE.ui`); moverse a la vista
  `cubic-bezier(0.77, 0, 0.175, 1)` (`--arch-move`, `EASE.move`); color `ease`.
  Nunca `ease-in` en la interfaz.
- Duraciones: press 160 ms; color 150–200 ms; ficha: entra en 300 ms, sale en 180 ms (con
  transiciones de CSS: si se cierra o se reabre en el medio, sigue desde donde quedó; el fondo no
  se corre al abrirla); volver arriba < 300 ms; la navbar cambia de
  página al instante y su indicador se mueve en 250 ms; cuando aparece la casita, las pestañas se
  deslizan a su lugar en 200 ms; la foto de la intro entra en 600 ms.
- Hover (solo mouse): la miniatura escala 1.03 en 240 ms; botones y tarjetas de contacto suben
  2px. Press: 0.97
  (miniatura 0.98).
- Al cambiar de filtro la grilla entra con 200 ms, escalonada 0 · 40 · 70 · 100 ms (300 ms en
  total); nunca al cargar, ni si se vuelve a cambiar antes de que termine.
- En motion (v12) nada de atajos x/y/scale en lo que se anima mientras la página carga o cambia
  de ruta: strings de transform (WAAPI).
- `prefers-reduced-motion`: la intro no hace zoom (primer fotograma quieto en su marco, sin imán,
  sin parallax ni inercia): el scroll funde el texto y después el blanco, y /works arranca en ese
  blanco. En el resto, sin escalas ni desplazamientos; quedan los cambios de color y fundidos
  cortos. En el planeta: etiquetas y objetos quietos en un lugar fijo, sin estelas, manchas ni cometa, y no crecen. Las misceláneas, quietas y pegadas a la página. En el
  cierre (placa de contacto): sin transición ni escena fija; el póster de la primera pieza,
  quieto, con la viñeta hecha en CSS y el bloque a la vista. En el footer, la tira no se
  mueve: los 30 logos bajan a varias filas.
- Planeta: el hover es solo con mouse (o foco de teclado): las órbitas frenan todas juntas en
  300 ms, la forma crece 1.35 y se acelera por dentro, y su plaquita baja con ella en 200 ms y se
  pinta con el acento en 150 ms. Al apretar, la forma cede a 0.95; con reduced-motion, nada.
- Página 404: el botón cede a 0.97 al apretar (160 ms), el color cambia en 200 ms.
- Clic en una etiqueta del planeta: filtra y baja a la grilla con GSAP (ease-in-out, hasta 1 s;
  la rueda la corta), no con el scroll suave del navegador, que se cortaba si ScrollTrigger se
  recalculaba en el medio (recién cargada la página). Con reduced-motion, salta.
- Datos de «Sobre mí» en `src/data/about.ts`; en desarrollo `?data=worst|empty|one` los cambia
  (mismo selector que /works). Lo vacío no deja títulos sueltos y una foto que no carga deja
  papel con trama.

## Carga y pantallas chicas

- Intro: en el teléfono usa su propio juego de 54 cuadros verticales (`public/scroll/m/`,
  864×1080, recorte al centro del original): 2,3 MB en vez de 6. Si cambian los cuadros de
  `public/scroll/`, hay que volver a sacar esos. Al girar el teléfono se conserva el lugar.
- `/works` es un archivo aparte (`src/lib/worksPage.tsx`) que la intro pide de antemano; si
  falla la descarga, recarga una vez y si no, ofrece «Probar de nuevo». El fondo mientras carga
  es papel, nunca negro.
- La placa de contacto se prepara dos pantallas antes de llegar. Mide una pantalla, o más si el
  bloque no entra (teléfono chico, zoom): nada queda tapado.
- La ficha nunca es más alta que la pantalla: si no entra, scrollea adentro y la X queda fija.
- Textos largos: el mail parte después de la arroba, nunca se corta. Solo se cortan con «…» el
  nombre de la pieza en la placa (una línea) y los epígrafes de las polaroids (dos líneas en el
  teléfono, una en escritorio).
- En el teléfono todo lo que se toca mide al menos 44px, también las etiquetas del planeta (el
  área invisible es más grande que el dibujo).

## De dónde salen las piezas

Nada se carga a mano desde archivos propios. Las piezas salen de las redes de Tomy y de las webs
que publicó; `src/data/display-works.ts` las junta y `WorksHub.tsx` las ordena (`ORDER`): primero
los trabajos de cliente, con las webs y las verticales repartidas. Un «- W» nuevo que no está en
esa lista va primero; el resto, al final.

- **YouTube** (youtube.com/@wopellart), `scripts/sync-youtube.mjs` → `youtube-works.json`. Lee el
  feed público, sin claves. Las reglas están en `api/_reglas.js`:
  - El final del título dice de dónde viene: «- W [Wopell]», trabajo; «- DV [Wopell]», universidad
    (firma «Escuela Da Vinci»). Sin ninguna, «Proyecto personal», que aparece en «Todo» y en su
    disciplina.
  - Disciplina: un hashtag en la descripción o el título manda (`#animacion`, `#3d`, `#ia`,
    `#post`, `#vfx`…); si no hay, el rol que dice la descripción («as the animator») y, si no, el título.
  - Cliente: una línea `Cliente: Nombre` en la descripción; si no está, la marca que se reconoce en
    el título. `#oculto` en la descripción saca el video del portfolio.
  - Portada y hasta tres momentos, de los fotogramas que saca YouTube, guardados en
    `public/works/yt/`. Los Shorts entran verticales o cuadrados, según el original.
  - Clip corto: un tramo de unos 6 s del original del mismo video publicado, sin audio. Se corta a
    mano, `node scripts/clip.mjs yt-<id> <video> <inicio> <segundos>`, porque YouTube no deja bajar
    los videos; con `--hd` suma la versión grande para la placa. Quedan en `public/works/clips/` y
    en `src/data/clips.json`, que la actualización diaria no toca. Un video nuevo entra con sus
    momentos hasta que se le corte el clip.
- **Behance** (behance.net/tomypowell) e **Instagram** (instagram.com/wopell.art),
  `scripts/sync-redes.mjs` → `redes-works.json`. De Instagram entran las publicaciones cuyo texto
  dice qué son y que no estén ya en YouTube. Instagram no deja leer desde un servidor: ese script se
  corre a mano desde una computadora (`node scripts/sync-redes.mjs`).
- **Webs**, `src/data/webs.ts`: XamWell, ARKVA, Aura, Reset Studio y el portfolio de desarrollo, con
  capturas propias en `public/works/web/`.
- Ficha: con video en YouTube, la portada lleva un botón «Reproducir» (círculo beige de 64px, hover
  1.04, presión 0.97) y recién al tocarlo se carga el reproductor (youtube-nocookie) en el mismo
  lugar; debajo del título, «Ver en YouTube ↗». Sin video, el link es el botón: «Abrir la web»,
  «Ver en Behance» o «Ver en Instagram».

## Publicación

- **Vercel**, proyecto `wopell-motion` (wopell-motion.vercel.app), aparte del portfolio de
  desarrollo (`tomypowell`) y sin conexión con el repositorio: se publica desde esta carpeta con
  `vercel deploy --prod`. Sube solo lo que nombra `.vercelignore`. `api/nuevos.js` busca cada media
  hora lo nuevo de YouTube y Behance y la galería lo suma sola (`src/lib/nuevos.ts`), sin volver a
  publicar; sus portadas pasan por el propio sitio (`vercel.json`).
- **GitHub Pages**, `.github/workflows/pages.yml`: con cada push a `main`, todos los días a las 6:17
  (Argentina) y a mano desde Actions. Trae los videos nuevos, arma el sitio y lo publica. Los ya
  bajados se guardan entre corridas, porque el feed solo trae los últimos 15. Un video se quita solo
  si YouTube confirma que ya no es público. Ahí el sitio vive en una subcarpeta (`/Portfolio-Web/`):
  toda ruta de `public/` escrita en código pasa por `asset()` (`src/lib/asset.ts`) y el router usa
  esa base.
- En los dos, `scripts/rutas.mjs` deja un `index.html` en `/works` y `/about`, y `404.html` para el resto.
- **El CV** que se baja es `public/cv/Tomy_Powell_CV_Motion.pdf`: una copia del PDF de Illustrator
  sin el celular y sin la miniatura ni las rutas de archivos que Illustrator guarda adentro, porque
  queda público. En inglés es `Tomy_Powell_CV_Motion_EN.pdf`: la misma hoja con los textos traducidos
  (DM Sans y Patrick Hand, incrustadas en el PDF; el sitio no las carga). Los dos llevan el texto
  también en una capa invisible, para que se pueda buscar, copiar y leer con un programa. Si el CV
  cambia, exportarlo sin el número y reemplazar esos archivos (los nombres están en `src/data/cv.ts`).
  Ojo: el título de Da Vinci (2022 — 2026) y el LinkedIn se corrigieron en el PDF, no en el .ai.

## Idiomas

- Español e inglés. Arranca en español, recuerda lo que eligió cada visitante, y un enlace con
  `?lang=en` abre directo en inglés (`src/lib/idioma.ts`).
- Cada texto se escribe con sus dos versiones juntas: `t('Sobre mí', 'About me')` en un componente,
  `{ es, en }` en los datos. Nunca un texto en un solo idioma, salvo nombres propios.
- Los trabajos: `src/data/works-en.ts`. Los títulos de campaña no se traducen («Sedes de tu
  pasión»), y un video nuevo sale con su título original hasta que se le agregue el inglés ahí.
- Inglés estadounidense, corto y directo. «Motion grapher» es «motion designer».
- Los dos CV dicen lo mismo y tienen el mismo diseño. Si cambia uno, cambia el otro.

## Nunca

- Corporativo, recargado, stock.
- Letra fina y chica: nada por debajo de 14px, serif nunca por debajo de 24px.
- Más de una forma de llegar al mismo lugar o de abrir lo mismo.
- Mostrar las mismas piezas en más de un lugar (además de la ficha).
- Cortes en el recorrido: cajas, tarjetas con márgenes, numeraciones de sección.
- Datos inventados presentados como reales.
- Scroll que arrastra al usuario o que navega solo más de una vez.
