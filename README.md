# Cheat sheets para Wallpaper Engine

Un fondo de pantalla animado que muestra chuletas de comandos en español, con un tema de color distinto por herramienta: VS Code, Docker, Compose, Git, PowerShell, atajos de Windows, Ubuntu, Bash, PostgreSQL, SQL, FastAPI, Python, JavaScript, CSS, HTML e IA. Funciona sin internet, y también se puede abrir como una página normal en el navegador, sin Wallpaper Engine.

![Vista principal con la pestaña de Git](capturas/1-principal.jpg)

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

## Instalar en Wallpaper Engine

Hace falta la versión de Steam de Wallpaper Engine. Elige una de estas tres vías.

### a) Desde el Workshop

Cuando se publique, búscalo como «Cheat sheets» en el Workshop de Wallpaper Engine y pulsa **Suscribirse**. (Todavía no está publicado.)

### b) Con el zip de la release y el instalador

1. Descarga `cheatsheets-vX.Y.Z.zip` de la última *release* de este repositorio.
2. Descomprímelo en una carpeta.
3. Clic derecho sobre `instalar.ps1` → **Ejecutar con PowerShell**. Si prefieres una terminal, abre PowerShell en esa carpeta y escribe:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\instalar.ps1
   ```

4. En Wallpaper Engine, ve a **Instalados** y elige **cheatsheets**.

El instalador no necesita administrador. Localiza Steam por el registro de Windows y por `libraryfolders.vdf`, y solo escribe en `…\steamapps\common\wallpaper_engine\projects\myprojects\cheatsheets\`. Si ya había una instalación, la sustituye. Si Steam está en una ruta poco habitual: `.\instalar.ps1 -SteamPath "D:\Steam"`. También funciona desde una copia de este repositorio (usa la carpeta `cheatsheets/`).

### c) A mano, desde el editor

1. Descarga o clona este repositorio.
2. Abre Wallpaper Engine y entra en el editor (el botón **Create Wallpaper**).
3. Arrastra el archivo `cheatsheets/index.html` al botón **Create Wallpaper**.
4. Wallpaper Engine **copia** la carpeta; si después cambias archivos de este repositorio, los cambios no llegan solos a esa copia.

## Usarlo sin Wallpaper Engine

### a) En el navegador

Abre `cheatsheets/index.html` con doble clic (o arrástralo a una ventana de Chrome o Edge). No hace falta instalar nada.

### b) En una ventana propia, sin barras

Con Chrome o Edge puedes abrirlo como si fuera una aplicación, sin barra de direcciones ni pestañas:

```
chrome --app="file:///C:/RUTA/cheatsheets/index.html"
```

Cambia `C:/RUTA` por la carpeta donde lo tengas, con barras normales `/`. En Edge se escribe `msedge` en vez de `chrome`. Si Windows no encuentra el comando, usa la ruta completa del programa, por ejemplo `"C:\Program Files\Google\Chrome\Application\chrome.exe" --app="file:///C:/RUTA/cheatsheets/index.html"`.

**Acceso directo en el escritorio:**

1. Clic derecho en el escritorio → **Nuevo** → **Acceso directo**.
2. En «Ubicación del elemento», pega la línea con la ruta completa de Chrome (o Edge) seguida de `--app="file:///C:/RUTA/cheatsheets/index.html"`.
3. Ponle un nombre, por ejemplo «Cheat sheets», y pulsa **Finalizar**.

Fuera de Wallpaper Engine funcionan también la rueda del ratón, el teclado y los comandos propios (ver más abajo).

## Cómo se maneja dentro de Wallpaper Engine

Dentro de Wallpaper Engine llegan los clics y el arrastre, pero no la rueda del ratón ni el teclado. Por eso:

- **Clic** para cambiar de pestaña, abrir categorías, copiar un comando o marcar una estrella.
- **Arrastrar** pulsando y moviendo en vertical sobre la lista para desplazarla (o usar la barra lateral).
- **El engranaje ⚙** controla todos los ajustes y los guarda.
- **El panel de Wallpaper Engine** solo ofrece tres propiedades, que se cambian en vivo:
  - **Margen izquierdo** (px): deja libre la zona de los iconos del escritorio.
  - **Margen inferior** (px): deja libre la barra de tareas.
  - **Pestaña inicial:** la herramienta que se abre al arrancar.

## Comandos propios (solo fuera de Wallpaper Engine)

Con `index.html` abierto en un navegador puedes añadir tus propios comandos a cada hoja con el botón «+ añadir». Desde el engranaje ⚙ puedes exportarlos a un archivo `.json` e importarlos de nuevo, pegando el texto o eligiendo el archivo. El formato es este:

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

El tema no se conecta a internet ni envía nada a ningún sitio. Lo que guarda (ajustes, mi chuleta y comandos propios) se queda en el almacenamiento local del equipo: el de Wallpaper Engine, o el del navegador si lo abres en uno.

## Adaptarlo con tu agente de IA

El repositorio incluye un `AGENTS.md` que explica al agente cómo está montado el tema y qué no se puede romper. Para cambiarlo a tu gusto:

1. Clona el repositorio (o descárgalo y descomprímelo).
2. Abre tu agente de IA (Claude Code, Codex, Gemini, Cursor…) en esa carpeta. Lee `AGENTS.md` solo; Claude Code lo lee a través de `CLAUDE.md`.
3. Pídele lo que quieras, por ejemplo: «cambia los colores de la pestaña git», «añade una pestaña de Rust» o «añade estos diez comandos a la hoja de Docker».
4. Abre `cheatsheets/index.html` en el navegador para ver el resultado y, si lo usas en Wallpaper Engine, vuelve a importarlo (el editor copia la carpeta).

## Autor

DonHeri — https://github.com/DonHeri

## Licencia

MIT. Ver el archivo [`LICENSE`](LICENSE).

## Inspiración

La idea de unas chuletas como fondo de pantalla viene de «Dev-Sheets», un wallpaper del Workshop. Este proyecto está diseñado desde cero: no copia ni código ni datos de ese tema.
