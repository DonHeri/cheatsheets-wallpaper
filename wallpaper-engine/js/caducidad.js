/* Aviso de caducidad: si un trozo de la barra de estado lleva una fecha AAAA-MM-DD con más de
 * 90 días, app.js lo pinta en ámbar. Función pura, sin DOM: la prueba la carga con node. */
(function () {
'use strict';
var DIAS = 90;
function vieja(texto, hoy) {
  var m = /(\d{4})-(\d{2})-(\d{2})/.exec(String(texto));
  if (!m) return false;
  var d = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (isNaN(d)) return false;
  var ahora = hoy ? new Date(hoy) : new Date();
  var h = Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  return (h - d) / 86400000 > DIAS;
}
window.CS_CADUCIDAD = { vieja: vieja, DIAS: DIAS };
})();
