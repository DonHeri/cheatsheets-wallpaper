/* Datos del usuario: mi chuleta (cs-mine), comandos propios (cs-own), exportar e importar.
 * Sin interfaz: app.js la usa. Las listas `own` y `mine` son objetos vivos que nunca se reasignan,
 * para que app.js pueda guardar referencias. importar() valida todo antes de tocar nada. */
(function () {
'use strict';
var W = window;
var RIESGOS = { s: 1, a: 1, p: 1 };
var TOPE_C = 160, TOPE_D = 200, TOPE_CAT = 60, TOPE_S = 8;
var own = {}, mine = [];
var U = { own: own, mine: mine, catDefecto: '' };

function herramientas() { var m = {}; (W.CS_ORDEN || []).forEach(function (id) { m[id] = 1; }); m.ia = 1; return m; }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function lsJson(k, def) { try { var v = JSON.parse(lsGet(k)); return v === null || v === undefined ? def : v; } catch (e) { return def; } }
function vacia(o) { Object.keys(o).forEach(function (k) { delete o[k]; }); }
function esObjeto(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }

U.nuevoId = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };

/* un comando propio limpio, o null si no sirve */
function limpiarItem(x) {
  if (!esObjeto(x)) return null;
  if (typeof x.c !== 'string' || typeof x.d !== 'string') return null;
  var c = x.c.trim().slice(0, TOPE_C), d = x.d.trim().slice(0, TOPE_D);
  if (!c || !d) return null;
  if (x.cat !== undefined && x.cat !== null && typeof x.cat !== 'string') return null;
  var r = RIESGOS[x.r] ? x.r : 's';
  var cat = String(x.cat || '').trim().slice(0, TOPE_CAT) || U.catDefecto;
  return { id: U.nuevoId(), c: c, d: d, cat: cat, r: r, s: typeof x.s === 'string' ? x.s.slice(0, TOPE_S) : '' };
}
/* "<herramienta>:<comando>" con herramienta conocida */
function claveValida(k, tools) {
  if (typeof k !== 'string') return false;
  var i = k.indexOf(':');
  return i > 0 && i < k.length - 1 && tools[k.slice(0, i)] === 1;
}

U.cargar = function () {
  var tools = herramientas();
  vacia(own); mine.length = 0;
  var o = lsJson('cs-own', {});
  if (esObjeto(o)) Object.keys(o).forEach(function (t) {
    if (!tools[t] || !Array.isArray(o[t])) return;
    own[t] = o[t].filter(function (x) { return esObjeto(x) && typeof x.c === 'string' && x.c.trim() && typeof x.d === 'string' && x.d.trim(); });
  });
  var m = lsJson('cs-mine', []);
  if (Array.isArray(m)) m.forEach(function (k) { if (typeof k === 'string' && mine.indexOf(k) < 0) mine.push(k); });
};
U.guardar = function () {
  try { lsSet('cs-own', JSON.stringify(own)); lsSet('cs-mine', JSON.stringify(mine)); } catch (e) {}
};

U.exportar = function () {
  return JSON.stringify({ app: 'cheatsheets', tipo: 'comandos-propios', version: 1, own: own, mine: mine }, null, 2);
};

function fallo(codigo) { return { ok: false, nuevos: 0, mineNuevos: 0, repetidos: 0, invalidos: 0, error: codigo }; }

/* error: json | formato | app | tipo | version | herramienta */
U.importar = function (texto) {
  var j, tools = herramientas();
  try { j = JSON.parse(texto); } catch (e) { return fallo('json'); }
  if (!esObjeto(j)) return fallo('formato');
  if (j.app !== 'cheatsheets') return fallo('app');
  if (j.tipo !== 'comandos-propios') return fallo('tipo');
  if (j.version !== 1) return fallo('version');
  if (!esObjeto(j.own)) return fallo('formato');
  if (j.mine !== undefined && !Array.isArray(j.mine)) return fallo('formato');
  var ks = Object.keys(j.own), i;
  for (i = 0; i < ks.length; i++) {
    if (!tools[ks[i]]) return fallo('herramienta');
    if (!Array.isArray(j.own[ks[i]])) return fallo('formato');
  }
  /* todo validado: se calcula lo nuevo aparte y solo entonces se aplica */
  var nuevos = 0, repetidos = 0, invalidos = 0, anadir = {}, anadirMine = [];
  ks.forEach(function (t) {
    var vistos = {};
    (own[t] || []).forEach(function (y) { vistos[y.c] = 1; });
    j.own[t].forEach(function (x) {
      var o = limpiarItem(x);
      if (!o) { invalidos++; return; }
      if (vistos[o.c]) { repetidos++; return; }
      vistos[o.c] = 1; (anadir[t] = anadir[t] || []).push(o); nuevos++;
    });
  });
  (j.mine || []).forEach(function (k) {
    if (!claveValida(k, tools)) { invalidos++; return; }
    if (mine.indexOf(k) < 0 && anadirMine.indexOf(k) < 0) anadirMine.push(k);
  });
  Object.keys(anadir).forEach(function (t) { own[t] = (own[t] || []).concat(anadir[t]); });
  anadirMine.forEach(function (k) { mine.push(k); });
  if (nuevos || anadirMine.length) U.guardar();
  return { ok: true, nuevos: nuevos, mineNuevos: anadirMine.length, repetidos: repetidos, invalidos: invalidos };
};

/* Reparte los comandos propios de una herramienta entre los paneles que se pintan, para que ninguno quede invisible.
 *   items: lista own[herramienta]; nombres: categorias de la hoja (o de la subpestana actual en IA);
 *   cat0: «Mis comandos»; ia: true si es la hoja de IA; sid: subpestana actual; subIds: ids de todas las subpestanas.
 * Devuelve { porCat: [lista por cada nombre], mc: [«Mis comandos»], extras: [{n, c}] } (extras: una por categoria
 * desconocida, en orden de aparicion). En IA, un comando sin subpestana valida va a la primera subpestana. */
U.repartir = function (items, nombres, cat0, ia, sid, subIds) {
  var r = { porCat: nombres.map(function () { return []; }), mc: [], extras: [] };
  (items || []).forEach(function (o) {
    if (ia) {
      var s = subIds.indexOf(o.s) > -1 ? o.s : subIds[0];
      if (s !== sid) return;
    }
    var i = nombres.indexOf(o.cat);
    if (i > -1) { r.porCat[i].push(o); return; }
    if (o.cat === cat0 || !o.cat) { r.mc.push(o); return; }
    var j = -1;
    r.extras.forEach(function (e, k) { if (e.n === o.cat) j = k; });
    if (j < 0) { r.extras.push({ n: o.cat, c: [] }); j = r.extras.length - 1; }
    r.extras[j].c.push(o);
  });
  return r;
};

U.cargar();
W.CS_USUARIO = U;
})();
