# AGENTS.md — adaptar el tema «cheatsheets» para Wallpaper Engine

Este repositorio es un fondo de pantalla web (HTML, CSS y JavaScript plano, estilo ES5, sin dependencias ni paso de compilación) para Wallpaper Engine (WE). También se abre en un navegador. Si eres un agente de IA: lee este archivo entero antes de tocar nada. Habla con el usuario en español.

## 1. Estructura

Todo el tema está en `cheatsheets/`. Es la carpeta que carga WE.

- `cheatsheets/index.html`: la página. En el `<head>` declara el listener de WE (`window.wallpaperPropertyListener`) y el puente `CS_WP`. En el cuerpo, la ventana, las pestañas, el panel de ajustes (`#cfg`), la ventana de mejoras (`#pop`), el formulario de comandos propios y, al final, los `<script>` de datos y de código. El orden de los `<script>` importa.
- `cheatsheets/project.json`: manifiesto de WE (`type: web`, `file`, `preview`, título y las tres propiedades que ve el usuario en el panel de WE: `safeleft`, `safebottom` y `starttab`).
- `cheatsheets/preview.jpg`: imagen de vista previa del wallpaper.
- `cheatsheets/css/temas.css`: un bloque `[data-tech="<id>"]{...}` por herramienta, solo variables de color (paleta de cada pestaña). Incluye también `mine` (la pestaña «mi chuleta»).
- `cheatsheets/css/estilos.css`: el resto del estilo (maquetación, panel de ajustes, ventana, CRT...), siempre con las variables de `temas.css`.
- `cheatsheets/js/i18n/es.js`: todos los textos de la interfaz, por clave (`CS_I18N.t(clave)`). El código no lleva cadenas visibles. Los datos de las hojas no pasan por aquí.
- `cheatsheets/js/app.js`: la interfaz: pestañas, hoja, ajustes, mejoras, mi chuleta, comandos propios. Define los valores por defecto (`DEFAULTS`) y los valores válidos (`ENUM`). Expone `window.CS_APP`.
- `cheatsheets/js/fondo.js`: el motor del fondo animado (terminales y código detrás de la ventana). Lee `CS_FONDOS`. Respeta el límite de FPS de WE.
- `cheatsheets/js/usuario.js`: mi chuleta (`cs-mine`), comandos propios (`cs-own`), exportar e importar `.json`.
- `cheatsheets/js/arrastre.js`: desplazar la lista pulsando y arrastrando (en WE no llega la rueda).
- `cheatsheets/js/propiedades.js`: traduce las propiedades de WE (`safeleft`, `safebottom`, `starttab`) a `CS_APP.aplicar(clave, valor)`.
- `cheatsheets/datos/<id>.js`: la hoja de una herramienta (comandos). Una por pestaña.
- `cheatsheets/datos/orden.js`: lista y orden de las pestañas (`window.CS_ORDEN`).
- `cheatsheets/datos/iconos.js`: iconos SVG (solo el interior de un `<svg viewBox="0 0 16 16">`), por id (`window.CS_ICONOS`).
- `cheatsheets/datos/fondos/<id>.js`: escenas del fondo animado de cada herramienta (`window.CS_FONDOS`). `mine.js` es el de «mi chuleta».
- `instalar.ps1` (raíz): copia el tema a la carpeta de proyectos de WE (versión de Steam). `capturas/`: imágenes del README.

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
6. En `project.json`, en `starttab`, añade `{ "label": "Rust", "value": "rust" }` a `options`, para poder elegirla como pestaña inicial.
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
- WE solo manda tres propiedades; el resto de ajustes se hacen con el engranaje ⚙ de la página. Si añades una propiedad a `project.json`, recibe su valor en `js/propiedades.js`.

## 5. Cómo comprobar un cambio

1. Abre `cheatsheets/index.html` en el navegador. Cada pestaña se abre con `index.html#git`, `#docker`, etc.
2. Con `index.html?prueba=1` la página cuenta los errores de script y de carga en `<body data-errores="N">`. Tiene que ser `0` (míralo en la consola del navegador o en las herramientas de desarrollo). Con `?prueba=1&enwe=1` se comporta como dentro de WE.
3. Mira la pestaña que hayas tocado y comprueba que se lee y que nada se corta.
4. En WE, el editor **copia** la carpeta al importarla: vuelve a importar `cheatsheets/index.html` (o ejecuta `instalar.ps1`) para ver el cambio; modificar el repositorio no actualiza la copia.

## 6. Los datos se editan aquí

Los datos de `datos/*.js` se editan a mano directamente en este repositorio. El generador original de esos archivos no se publica (dependía de notas privadas del autor): no intentes regenerarlos, edita los `.js`.
