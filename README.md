# Cheat sheets para Wallpaper Engine y Lively

Un fondo de pantalla animado que muestra chuletas de comandos en español, con un tema de color distinto por herramienta: VS Code, Docker, Compose, Git, PowerShell, atajos de Windows, Ubuntu, Bash, PostgreSQL, SQL, FastAPI, Python, JavaScript, CSS, HTML e IA. Funciona sin internet con **Wallpaper Engine** o con **Lively Wallpaper**, y también se puede abrir como una página normal en el navegador. En macOS funciona como fondo con **Plash** (ver «Instalar en macOS»).

![Vista principal con la pestaña de Git](capturas/1-principal.jpg)

## ¿Wallpaper Engine o Lively?

Elige el programa que ya tengas o el que prefieras: el tema es el mismo y hay una carpeta para cada uno.

| | Lively Wallpaper | Wallpaper Engine |
| --- | --- | --- |
| Precio | Gratis y de código abierto | De pago, en Steam |
| Teclado y ratón | Llegan si pones «Entrada: Teclado» | Llega el ratón (clics y arrastre), no el teclado |
| Comandos propios (añadir, importar) | **Sí** | No (sin teclado no se puede escribir ni pegar) |
| Rueda del ratón | No llega (se arrastra) | No llega (se arrastra) |
| Workshop | No | Sí |
| Carpeta de este repositorio | `lively/` | `wallpaper-engine/` |

Con Lively puedes usar el teclado y los comandos propios; con Wallpaper Engine tienes el Workshop. Las instrucciones de cada uno están más abajo.

## Qué hace

- **Una pestaña por herramienta**, cada una con su paleta, su icono y un detalle propio (por ejemplo, la barra azul de VS Code o la ballena de Docker). Los comandos están agrupados por categorías y marcados cuando son delicados («atención», «peligroso»).
- **Copiar con un clic:** pulsas un comando y se copia al portapapeles.
- **Mi chuleta:** la estrella ☆ de cada fila lo guarda en la pestaña «★ mi chuleta», agrupado por herramienta.
- **Ajustes en el engranaje ⚙** de la barra de abajo: modo de ventana, tamaño del texto, interlineado, intensidad y velocidad del fondo, efecto de pantalla antigua (CRT), mejoras que se activan o desactivan y qué pestañas se ven. Todo se guarda solo.
- **Fondo animado** con terminales y código detrás de las ventanas.
- **Sin internet:** todo va dentro de la carpeta, sin servidores ni fuentes remotas.

| Engranaje ⚙ y ventana de mejoras | Mi chuleta |
| --- | --- |
| ![Panel de ajustes abierto con la ventana de mejoras](capturas/2-ajustes.jpg) | ![Pestaña mi chuleta con favoritos](capturas/3-mi-chuleta.jpg) |

La pestaña `ia` reúne comandos de Claude Code y términos de IA:

![Pestaña de IA](capturas/4-ia.jpg)

## Instalar en Lively Wallpaper

Lively es gratis: se instala desde la Microsoft Store (busca «Lively Wallpaper»).

### a) Con el zip de la release

1. Descarga `cheatsheets-lively-vX.Y.Z.zip` de la última *release* de este repositorio. No lo descomprimas.
2. Abre Lively y arrastra el zip a su ventana. Aparece «Cheat sheets» en tu biblioteca; púlsalo para ponerlo de fondo.
3. **Activa la caché de disco y el teclado** (pasos en «Dos ajustes que conviene activar», más abajo). Si te lo saltas, el tema funciona, pero pierde tus ajustes cada vez que cierras Lively.

### b) Desde la carpeta del repositorio

1. Descarga o clona este repositorio.
2. Entra en la carpeta `lively/`, selecciona **todo su contenido** (no la carpeta) y comprímelo en un zip: `LivelyInfo.json` tiene que quedar en la raíz del zip.
3. Arrastra ese zip a la ventana de Lively, como en la opción a.

También puedes arrastrar `lively/index.html` directamente a Lively: el tema funciona, pero Lively quizá no lea su título ni sus propiedades (no está comprobado). El zip es la vía segura.

### Dos ajustes que conviene activar

**Sin la caché de disco, Lively olvida al cerrarse tus ajustes, tus favoritos de «mi chuleta» y tus comandos propios.** Viene desactivada. Se hace una sola vez:

1. En la ventana de Lively, pulsa el **engranaje** de arriba a la derecha (Ajustes).
2. Entra en la pestaña **Fondo de pantalla**.
3. En **Entrada**, abre el desplegable (dice «Ratón») y elige **Teclado**. Con «Teclado» llegan el ratón y el teclado; sin él no puedes escribir comandos propios.
4. Baja hasta **Navegador web** y activa **Caché de disco duro**.
5. Cierra Lively del todo (clic derecho en su icono de la bandeja → salir) y vuelve a abrirlo, para que la caché empiece a funcionar.

Para comprobarlo: cambia algo en el ⚙, cierra y abre Lively, y mira que sigue igual.

### Cómo se maneja en Lively

- **Clic** para cambiar de pestaña, copiar un comando o marcar una estrella. Con el teclado puedes escribir y pegar, así que **los comandos propios sí funcionan** (botón «+ añadir», importar pegando el texto).
- **La rueda del ratón no llega**: para desplazar la lista, pulsa y arrastra en vertical sobre ella, o usa la barra lateral.
- **Las descargas no funcionan en Lively**, así que «exportar» copia el texto al portapapeles y avisa («copiado: pégalo en un archivo .json»). Pégalo en un archivo nuevo y guárdalo con extensión `.json`. Si el portapapeles falla, el texto aparece en un cuadro para copiarlo a mano.
- **Propiedades** (en Lively, desde las opciones de personalización del fondo en tu biblioteca): margen izquierdo, margen inferior y pestaña inicial, que se cambian en vivo.
- Cuando Lively pausa el fondo (según lo que tengas configurado en sus ajustes), el tema detiene sus animaciones para no gastar procesador.

## Instalar en Wallpaper Engine

Hace falta la versión de Steam de Wallpaper Engine. Elige una de estas tres vías. (Usa la carpeta `wallpaper-engine/` de este repositorio, no `lively/`.)

### a) Desde el Workshop

Abre [«Cheat sheets code» en el Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3851961073) y pulsa **Suscribirse**.

### b) Con el zip de la release y el instalador

1. Descarga `cheatsheets-wallpaper-engine-vX.Y.Z.zip` de la última *release* de este repositorio.
2. Descomprímelo en una carpeta.
3. Clic derecho sobre `instalar.ps1` → **Ejecutar con PowerShell**. Si prefieres una terminal, abre PowerShell en esa carpeta y escribe:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\instalar.ps1
   ```

4. En Wallpaper Engine, ve a **Instalados** y elige **Cheat sheets**.

El instalador no necesita administrador. Localiza Steam por el registro de Windows y por `libraryfolders.vdf`, y solo escribe en `…\steamapps\common\wallpaper_engine\projects\myprojects\cheatsheets\` (y en una carpeta temporal que borra al acabar). Si ya había una instalación, la sustituye. Si la ventana se cierra antes de que leas un error, ejecútalo desde una ventana de PowerShell abierta, con el comando de arriba. Si Steam está en una ruta poco habitual: `.\instalar.ps1 -SteamPath "D:\Steam"`. También funciona desde una copia de este repositorio: déjalo junto a la carpeta `wallpaper-engine/` y ejecútalo.

### c) A mano, desde el editor

1. Descarga o clona este repositorio.
2. Abre Wallpaper Engine y entra en el editor (el botón **Create Wallpaper**).
3. Arrastra el archivo `wallpaper-engine/index.html` al botón **Create Wallpaper**.
4. Wallpaper Engine **copia** la carpeta; si después cambias archivos de este repositorio, los cambios no llegan solos a esa copia.

## Instalar en macOS (con Plash)

Wallpaper Engine y Lively son solo para Windows. En macOS, el tema se pone de fondo con **Plash**, una app gratuita que muestra una página web como fondo de escritorio. Estos pasos los probó un usuario en macOS:

1. Clona el repositorio:

   ```sh
   git clone https://github.com/DonHeri/cheatsheets-wallpaper.git
   ```

2. Instala **Plash** desde la App Store (es gratis; la versión actual pide macOS 26.4 o superior).
3. En el icono de Plash de la barra de menús: **Add Website…** → **Local Website…** y elige la carpeta `wallpaper-engine/` del repositorio.
4. Para hacer clic en los comandos, activa **Browsing Mode** en ese mismo menú.

**Atajos de teclado:** las hojas los muestran en formato Windows (`Ctrl`, `Alt`, `Win`). En macOS, la mayoría de `Ctrl` corresponde a `Cmd`, pero no todos; la pestaña «Atajos de Windows» no aplica.

## Usarlo sin Wallpaper Engine ni Lively

### a) En el navegador

Abre `wallpaper-engine/index.html` (o `lively/index.html`, es lo mismo) con doble clic (o arrástralo a una ventana de Chrome o Edge). No hace falta instalar nada.

### b) En una ventana propia, sin barras

Con Chrome o Edge puedes abrirlo como si fuera una aplicación, sin barra de direcciones ni pestañas:

```
chrome --app="file:///C:/RUTA/wallpaper-engine/index.html"
```

Cambia `C:/RUTA` por la carpeta donde lo tengas, con barras normales `/`. En Edge se escribe `msedge` en vez de `chrome`. Si Windows no encuentra el comando, usa la ruta completa del programa, por ejemplo `"C:\Program Files\Google\Chrome\Application\chrome.exe" --app="file:///C:/RUTA/wallpaper-engine/index.html"`.

**Acceso directo en el escritorio:**

1. Clic derecho en el escritorio → **Nuevo** → **Acceso directo**.
2. En «Ubicación del elemento», pega la línea con la ruta completa de Chrome (o Edge) seguida de `--app="file:///C:/RUTA/wallpaper-engine/index.html"`.
3. Ponle un nombre, por ejemplo «Cheat sheets», y pulsa **Finalizar**.

Fuera de Wallpaper Engine funcionan también la rueda del ratón, el teclado y los comandos propios (ver más abajo). En Lively, el teclado y los comandos propios funcionan, pero no la rueda.

## Cómo se maneja dentro de Wallpaper Engine

Dentro de Wallpaper Engine llegan los clics y el arrastre, pero no la rueda del ratón ni el teclado. Por eso:

- **Clic** para cambiar de pestaña, copiar un comando o marcar una estrella.
- **Arrastrar** pulsando y moviendo en vertical sobre la lista para desplazarla (o usar la barra lateral).
- **El engranaje ⚙** controla todos los ajustes y los guarda.
- **El panel de Wallpaper Engine** solo ofrece tres propiedades, que se cambian en vivo:
  - **Margen izquierdo** (px): deja libre la zona de los iconos del escritorio.
  - **Margen inferior** (px): deja libre la barra de tareas.
  - **Pestaña inicial:** la herramienta que se abre al arrancar.

## Comandos propios (no en Wallpaper Engine)

Con `index.html` abierto en un navegador, o en Lively, puedes añadir tus propios comandos a cada hoja con el botón «+ añadir». Desde el engranaje ⚙ puedes exportarlos a un archivo `.json` (en Lively se copian al portapapeles, porque no hay descargas) e importarlos de nuevo, pegando el texto o eligiendo el archivo. El formato es este:

```json
{
  "app": "cheatsheets",
  "tipo": "comandos-propios",
  "version": 1,
  "own": { "git": [ ... ] },
  "mine": [ ... ]
}
```

`own` agrupa los comandos por herramienta (`vscode`, `docker`, `compose`, `git`, `pwsh`, `win`, `ubuntu`, `bash`, `postgres`, `sql`, `fastapi`, `python`, `js`, `css`, `html`, `ia`) y `mine` es tu chuleta personal. Lo más fácil es exportar uno desde el propio wallpaper y editarlo. Un comando cuya categoría no exista en la hoja aparece en un panel con el nombre de esa categoría.

**Dentro de Wallpaper Engine no hay comandos propios:** no llega el teclado (no se puede escribir ni pegar) y no se puede leer un archivo `.json`, así que el botón de añadir y la importación están ocultos. Exportar y «mi chuleta» (que se marca con clics) sí funcionan. Los comandos que tuvieras guardados siguen en el almacenamiento local, pero no se ven.

## Privacidad

El tema no se conecta a internet ni envía nada a ningún sitio. Lo que guarda (ajustes, mi chuleta y comandos propios) se queda en el almacenamiento local del equipo: el de Wallpaper Engine, el de Lively (con la «Caché de disco duro» activada) o el del navegador si lo abres en uno.

## Adaptarlo con tu agente de IA

El repositorio incluye un `AGENTS.md` que explica al agente cómo está montado el tema y qué no se puede romper. Para cambiarlo a tu gusto:

1. Clona el repositorio (o descárgalo y descomprímelo).
2. Abre tu agente de IA (Claude Code, Codex, Gemini, Cursor…) en esa carpeta. Lee `AGENTS.md` solo; Claude Code lo lee a través de `CLAUDE.md`.
3. Pídele lo que quieras, por ejemplo: «cambia los colores de la pestaña git», «añade una pestaña de Rust» o «añade estos diez comandos a la hoja de Docker».
4. Abre `wallpaper-engine/index.html` en el navegador para ver el resultado. Cuando el cambio esté en `wallpaper-engine/`, ejecuta `sincronizar.ps1` para pasarlo a `lively/`. Si lo usas en Wallpaper Engine, vuelve a importarlo (el editor copia la carpeta); en Lively, vuelve a comprimir el contenido de `lively/` (no la carpeta) y arrastra el zip a Lively.

## Autor

DonHeri — https://github.com/DonHeri

## Licencia

MIT. Ver el archivo [`LICENSE`](LICENSE).

## Inspiración

La idea de unas chuletas como fondo de pantalla viene de «Dev-Sheets», un wallpaper del Workshop. Este proyecto está diseñado desde cero: no copia ni código ni datos de ese tema.
