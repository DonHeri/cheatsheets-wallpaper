/* ===== propiedades de Wallpaper Engine -> API de la interfaz (CS_APP) =====
 * Wallpaper Engine manda las propiedades de usuario a window.wallpaperPropertyListener (declarado en el <head>).
 * Aquí se instala CS_WP.hooks.user, que traduce cada propiedad que llega a CS_APP.aplicar(clave, valor).
 * En la primera llamada llegan todas; después, solo las que cambian: por eso un `if (p.clave)` por propiedad.
 * Solo quedan tres propiedades: safeleft, safebottom y starttab. */
(function () {
'use strict';
var WP = window.CS_WP;
var NUM = ['safeleft', 'safebottom'];

/* pestaña a mostrar al arrancar: la pedida si está visible; si no, la primera visible; si no hay, mi chuleta */
function pestanaInicial(start, visiblesIds) {
  visiblesIds = visiblesIds || [];
  if (visiblesIds.indexOf(start) > -1) return start;
  return visiblesIds.length ? visiblesIds[0] : 'mine';
}

/* valor de Wallpaper Engine -> valor JS: combo = .value (texto), slider = número, bool = booleano, color = "r g b" */
function normalizar(p) {
  var out = {};
  Object.keys(p || {}).forEach(function (k) {
    var e = p[k]; if (!e || typeof e !== 'object') return;
    var v = e.value;
    if (typeof v === 'boolean') out[k] = v;
    else if (typeof v === 'number') out[k] = NUM.indexOf(k) > -1 ? v : !!v;   /* un 0/1 en una casilla es un booleano */
    else if (typeof v === 'string') out[k] = (NUM.indexOf(k) > -1 && /^-?\d+(\.\d+)?$/.test(v.trim())) ? +v : v;
  });
  return out;
}

/* Solo llegan por propiedad los márgenes y la pestaña inicial; el resto lo gestiona el panel ⚙ y se guarda en localStorage.
 * Una clave vieja (de una copia importada antes) simplemente no se mira. */
function usuario(p) {
  if (!p || !window.CS_APP) return;
  var n = normalizar(p);
  function A(k) { if (typeof n[k] !== 'undefined') window.CS_APP.aplicar(k, n[k]); }
  if (p.safeleft) A('safeleft');
  if (p.safebottom) A('safebottom');
  if (p.starttab) { if (typeof n.starttab === 'string') window.CS_APP.seleccionar(n.starttab); }   /* si no está visible, la app elige la primera visible */
}

WP.hooks.user = usuario;
WP.hooks.pause = function () { if (window.CS_FONDO) window.CS_FONDO.pausar(WP.paused); };

var L = window.wallpaperPropertyListener = window.wallpaperPropertyListener || {};
L.applyGeneralProperties = function (g) { if (g && typeof g.fps !== 'undefined') WP.fps = +g.fps || 0; };
L.setPaused = function (x) { WP.paused = !!x; WP.hooks.pause(); };

/* lo que llegó antes de cargar este archivo */
var pend = WP.pendientes || [];
while (pend.length) usuario(pend.shift());

window.CS_PROPS = { normalizar: normalizar, pestanaInicial: pestanaInicial };
})();
