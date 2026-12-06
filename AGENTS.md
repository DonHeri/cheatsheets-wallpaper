# AGENTS.md — adaptar el tema «cheatsheets» para Wallpaper Engine y Lively

Este repositorio es un fondo de pantalla web (HTML, CSS y JavaScript plano, estilo ES5, sin dependencias ni paso de compilación) para Wallpaper Engine (WE) y para Lively Wallpaper. También se abre en un navegador. Si eres un agente de IA: lee este archivo entero antes de tocar nada. Habla con el usuario en español.

## 1. Estructura

El tema vive en dos carpetas con **el mismo código** y un envoltorio distinto cada una:

- `wallpaper-engine/`: el tema más `project.json` (el manifiesto de WE). Es la carpeta que carga WE. **Es la fuente: se edita aquí.**
- `lively/`: una copia del mismo código (sin `project.json`) más `LivelyInfo.json` (manifiesto de Lively: título, `FileName`, `Arguments: "--pause-event true"`) y `LivelyProperties.json` (las tres propiedades en formato Lively). Es la carpeta que carga Lively.

**Qué es común y qué es envoltorio.** Común: todo lo demás (`index.html`, `css/`, `js/`, `datos/`, `preview.jpg`, `LICENSE`). Envoltorio: `project.json` (solo en `wallpaper-engine/`) y `LivelyInfo.json` + `LivelyProperties.json` (solo en `lively/`). Tras cambiar algo común en `wallpaper-engine/`, ejecuta `sincronizar.ps1` (en la raíz): copia el código común a `lively/` y no toca los envoltorios. Nunca edites el código común en `lively/` a mano: se pisaría. Si cambias las propiedades o la lista de pestañas, cámbialo a la vez en `project.json` y en `LivelyProperties.json` (mismo orden en `starttab`) y en `CS_WP.pestanas` de `index.html`.

Las rutas de abajo se dan relativas a `wallpaper-engine/` (en `lively/` son las mismas).

- `index.html`: la página. En el `<head>` declara el listener de WE (`window.wallpaperPropertyListener`), los de Lively (`livelyPropertyListener` y `livelyWallpaperPlaybackChanged`) y el puente `CS_WP`. En el cuerpo, la ventana, las pestañas, el panel de ajustes (`#cfg`), la ventana de mejoras (`#pop`), el formulario de comandos propios y, al final, los `<script>` de datos y de código. El orden de los `<script>` importa.
- `project.json` (solo en `wallpaper-engine/`): manifiesto de WE (`type: web`, `file`, `preview`, título y las tres propiedades que ve el usuario en el panel de WE: `safeleft`, `safebottom` y `starttab`). En `lively/`, su equivalente es `LivelyProperties.json`.
- `preview.jpg` y `preview.gif`: vista previa del wallpaper. WE usa el GIF (`"preview"` en `project.json`, menos de 1 MB por el límite de Steam); el JPG lo usan Lively y el README.
- `css/temas.css`: un bloque `[data-tech="<id>"]{...}` por herramienta, solo variables de color (paleta de cada pestaña). Incluye también `mine` (la pestaña «mi chuleta»).
- `css/estilos.css`: el resto del estilo (maquetación, panel de ajustes, ventana, CRT...), siempre con las variables de `temas.css`.
- `js/i18n/es.js`: todos los textos de la interfaz, por clave (`CS_I18N.t(clave)`). El código no lleva cadenas visibles. Los datos de las hojas no pasan por aquí.
- `js/app.js`: la interfaz: pestañas, hoja, ajustes, mejoras, mi chuleta, comandos propios. Define los valores por defecto (`DEFAULTS`) y los valores válidos (`ENUM`). Expone `window.CS_APP`.
- `js/fondo.js`: el motor del fondo animado (terminales y código detrás de la ventana). Lee `CS_FONDOS`. Respeta el límite de FPS de WE.
- `js/usuario.js`: mi chuleta (`cs-mine`), comandos propios (`cs-own`), exportar e importar `.json`.
- `js/arrastre.js`: desplazar la lista pulsando y arrastrando (en WE no llega la rueda).
- `js/propiedades.js`: traduce las propiedades de WE (`safeleft`, `safebottom`, `starttab`) a `CS_APP.aplicar(clave, valor)`.
- `datos/<id>.js`: la hoja de una herramienta (comandos). Una por pestaña.
- `datos/orden.js`: lista y orden de las pestañas (`window.CS_ORDEN`).
- `datos/iconos.js`: iconos SVG (solo el interior de un `<svg viewBox="0 0 16 16">`), por id (`window.CS_ICONOS`).
- `datos/fondos/<id>.js`: escenas del fondo animado de cada herramienta (`window.CS_FONDOS`). `mine.js` es el de «mi chuleta».
- `instalar.ps1` (raíz): copia `wallpaper-engine/` a la carpeta de proyectos de WE (versión de Steam). `sincronizar.ps1` (raíz): pasa el código común a `lively/`. `capturas/`: imágenes del README.

## 2. Formato de los datos

**Hoja (`datos/<id>.js`).** Una asignación a una global: `(window.CS_DATA = window.CS_DATA || {})["git"] = { ... };`. Campos del objeto:

- `id`: el id de la pestaña (igual que el nombre del archivo y la clave de `CS_DATA`).
- `name`: nombre largo (cabecera). `slug`: etiqueta corta de la pestaña (se ve como `4:git`). `tag`: frase bajo el título.
- `icon`: clave de `CS_ICONOS`.
- `st`: tres textos para la barra de estado de abajo.
- `fk`: tipo de resaltado por defecto de los comandos: `cli`, `keys` (atajos de teclado), `py`, `sql`, `css`, `js` o `html`.
- `five`: «las 5 de siempre», lista de `[comando, descripción]`.
- `part`: `true` muestra un aviso de hoja parcial.
- `cats`: lista de categorías `{ "n": nombre, "k": tipo de resaltado, "c": [ [comando, descripción, riesgo], ... ] }`.
- **Riesgo** (tercer valor de cada comando): `s` seguro (sin marca), `a` atención (etiqueta «atención»), `p` peligroso (etiqueta «peligroso»).
- Opcionales: `aviso` (texto de aviso sobre las pestañas) y `subs` (subpestañas: lista de `{ id, n, kind?, note?, panels: [ {n, k, h?, c} ] }`; la hoja `ia.js` las usa, y con `kind: "eq"` hace una tabla de equivalencias). Cuando hay `subs`, `cats` se construye solo a partir de sus `panels`.
- Un comando puede llevar un cuarto valor opcional (tipo de resaltado propio: `cli`, `eq`, `w`…) y un quinto (objeto de opciones, p. ej. `{x:[…]}` en equivalencias), como en `['/clear', '…', 'a', 'cli', {}]` de `ia.js`. Mira `ia.js` antes de usarlos.
- Los textos con `</` deben escribirse `<\/` (el archivo es un `<script>`).

**`orden.js`**: `window.CS_ORDEN = ["vscode", "docker", ...];` El orden es el de las pestañas. La numeración `1:`, `2:`... sale de la posición.

**`iconos.js`**: `window.CS_ICONOS = { "id": "<path d=\"...\"/>", ... };`. Si falta el icono de una pestaña, añádelo.

**Fondos (`datos/fondos/<id>.js`)**: `(window.CS_FONDOS = window.CS_FONDOS || {})["id"] = [ escena, ... ];`. Cada escena es `{ "s": hueco, "k": tipo, ... }`. Huecos: `L1`, `L2`, `Lc`, `Ld`, `B1`, `B2`, `R`. Tipos: `type` (comando que se escribe y su salida), `code`, `frames`, `stream`. Dentro del texto se pueden usar etiquetas de color `<ac>`, `<ok>`, `<wn>`, `<er>`, `<dm>`. Copia una escena existente del mismo tipo para ver los campos. El fondo es opcional para una pestaña: una pestaña sin archivo de fondo funciona (comprobado con una pestaña de prueba, sin errores).

**Paletas (`css/temas.css`)**: cada bloque define `--bg --win --bar --fg --rfg --rd --dim --acc --acc2 --accT --acc2T --cmd --flag --str --cm --on --on2 --line --line2 --pline --g1 --g2 --g3 --glass`. Para una pestaña nueva, copia el bloque de otra y cambia los colores.

**Regla de contraste: mínimo 7:1 (WCAG)** para todo texto sobre el fondo de lectura. Los pares críticos son `--fg`, `--rfg`, `--rd`, `--dim`, `--cmd`, `--flag`, `--str`, `--cm`, `--accT` y `--acc2T` sobre `--win` (y sobre `--win` aclarado un poco, porque el código animado se ve detrás del cristal). Calcula la razón de contraste antes de dar un color por bueno; si no llega, aclara el texto u oscurece el fondo. No bajes de 7:1.

## 3. Recetas

**Cambiar los colores de una pestaña.** Edita su bloque `[data-tech="<id>"]` en `css/temas.css`. Cambia `--bg`, `--win`, `--bar` (fondos) y `--acc`, `--acc2`, `--accT`, `--acc2T` (acentos), y revisa el contraste 7:1 de los textos. `--accT` y `--acc2T` son los acentos usados como texto: tienen que cumplir el contraste.

**Añadir comandos a una hoja.** Abre `datos/<id>.js`, busca la categoría en `cats[].c` y añade `["comando", "qué hace", "s"]`. Usa `a` o `p` si el comando es delicado. Para una categoría nueva, añade `{ "n": "Nombre", "k": "cli", "c": [...] }`. Un comando repetido en la misma hoja comparte favorito con el otro (la clave de favoritos es `id:comando`).

**Añadir una pestaña nueva** (probado con una pestaña de prueba, sin errores; ejemplo: `rust`):
1. Crea `datos/rust.js` con el formato de hoja de arriba (`id`, `name`, `slug`, `icon`, `tag`, `st`, `fk`, `five`, `part`, `cats`).
2. Añade `"rust"` a `datos/orden.js` donde quieras la pestaña.
3. Añade el icono en `datos/iconos.js` con la clave `rust`.
4. En `index.html` añade `<script src="datos/rust.js"></script>` junto a los otros archivos de datos (antes de los fondos y del código).
5. En `css/temas.css` añade un bloque `[data-tech="rust"]{...}` copiando uno existente y cambiando colores (contraste 7:1).
6. En `project.json`, en `starttab`, añade `{ "label": "Rust", "value": "rust" }` a `options`, para poder elegirla como pestaña inicial. Haz lo mismo en el mismo orden en `items` de `starttab` de `LivelyProperties.json` (solo la etiqueta) y en `CS_WP.pestanas` de `index.html`; si no, Lively abrirá otra pestaña.
7. Opcional: `datos/fondos/rust.js` y su `<script>` en `index.html`, copiando uno parecido.
Quitar una pestaña es hacer lo mismo al revés. Renombrarla: cambia `slug` o `name` en su hoja; si cambias el `id`, cámbialo en todos los sitios de arriba y en el nombre del archivo.

**Traducir los textos.** Copia `js/i18n/es.js`, traduce los valores (no las claves) y cárgalo en `index.html` en lugar de `es.js`. Los comandos y descripciones están en `datos/*.js`; hay que traducirlos allí. Las fechas del reloj salen con `es-ES` en `app.js`.

**Cambiar valores por defecto de los ajustes.** Edita `DEFAULTS` en `js/app.js` (por ejemplo `bgintensity`, `bgspeed`, `mode`, `textscale`, `crt`, `react`, `copy`). Los valores válidos de los que son de lista están en `ENUM`. Los valores por defecto de las propiedades de WE (`safeleft`, `safebottom`, `starttab`) están en `project.json`. Quien ya ha cambiado un ajuste lo conserva (se guarda en `localStorage`, clave `cs-opts`).

## 4. Restricciones de Wallpaper Engine (no las rompas)

- El listener `window.wallpaperPropertyListener` va **global y en el `<head>`**, fuera de cualquier evento (`onload` incluido), o se pierde la primera llamada. No lo muevas.
- Dentro de WE **no llegan la rueda del ratón ni el teclado**: solo clics y arrastre. Todo lo que añadas tiene que poder usarse con clic y arrastre. Lo que necesite teclado (escribir, pegar) solo puede ir fuera de WE, y debe quedar oculto dentro (la clase `nown` y `ownOn()` lo gestionan).
- Las claves de propiedad de `project.json` solo llevan letras inglesas y números (sin tildes, guiones ni espacios).
- **Sin internet:** nada de CDN, fuentes web ni peticiones remotas. Todo local.
- Las propiedades de tipo `file` de WE no admiten `.json` (no se puede leer un `.json` desde el selector). No dependas de ellas.
- `localStorage` persiste (ajustes `cs-opts`, mi chuleta `cs-mine`, comandos propios `cs-own`). Todo acceso va en `try/catch`.
- Mantén el estilo ES5 (`var`, funciones normales) y no añadas dependencias ni paso de compilación.
- **Lively** (`livelyPropertyListener(nombre, valor)` y `livelyWallpaperPlaybackChanged(datos)`, globales en el `<head>`): llama al primero al cargar con cada propiedad y al cambiarla (slider = número, desplegable = índice desde 0, en el orden de `LivelyProperties.json`). Se traduce al mismo formato que WE y sigue el mismo camino (`CS_WP.hooks.user`), pero **sin marcar `enWE`**: en Lively, con «Entrada: Teclado», sí llegan ratón y teclado, así que los comandos propios siguen visibles. La rueda no llega (el arrastre sirve). No hay descargas: exportar copia el JSON al portapapeles (`CS_WP.enLively`). `localStorage` solo persiste si el usuario activa «Caché de disco duro» en Lively. La pausa llega por `--pause-event true` (campo `Arguments` de `LivelyInfo.json`); `datos` puede ser un objeto o un string JSON con `IsPaused`.
- WE solo manda tres propiedades; el resto de ajustes se hacen con el engranaje ⚙ de la página. Si añades una propiedad a `project.json`, recibe su valor en `js/propiedades.js`.

## 5. Cómo comprobar un cambio

1. Abre `index.html` en el navegador. Cada pestaña se abre con `index.html#git`, `#docker`, etc.
2. Con `index.html?prueba=1` la página cuenta los errores de script y de carga en `<body data-errores="N">`. Tiene que ser `0` (míralo en la consola del navegador o en las herramientas de desarrollo). Con `?prueba=1&enwe=1` se comporta como dentro de WE, y con `?prueba=1&lively=1` llama a los oyentes de Lively como lo haría Lively y vuelca el resultado en `<body data-lively-*>`.
3. Mira la pestaña que hayas tocado y comprueba que se lee y que nada se corta.
4. Si cambiaste código común en `wallpaper-engine/`, ejecuta `sincronizar.ps1` para pasarlo a `lively/`.
5. En WE, el editor **copia** la carpeta al importarla: vuelve a importar `index.html` (o ejecuta `instalar.ps1`) para ver el cambio; modificar el repositorio no actualiza la copia. En Lively, vuelve a comprimir el contenido de `lively/` (no la carpeta) y arrastra el zip a Lively.

## 6. Los datos se editan aquí

Los datos de `datos/*.js` se editan a mano directamente en este repositorio. El generador original de esos archivos no se publica (dependía de notas privadas del autor): no intentes regenerarlos, edita los `.js`.
