/* ===== interfaz: pestañas, hoja, ajustes y mejoras =====
 * Lee los datos de las globales CS_DATA / CS_ORDEN / CS_ICONOS (datos/*.js) y los textos de CS_I18N.
 * Se maneja desde fuera con window.CS_APP: aplicar(clave, valor) con las claves de los ajustes (mode, textscale,
 * linespacing, bgintensity, bgspeed, crt, statusbar, vscodebar, safeleft, safebottom, react, copy, feat, typing,
 * rotate, mine, focus, tab<id>, starttab; `own` solo fuera de Wallpaper Engine). Wallpaper Engine solo manda por
 * propiedad safeleft, safebottom y starttab; el resto se ajusta con el panel ⚙ (igual dentro y fuera de Wallpaper
 * Engine) y se guarda en localStorage ('cs-opts'). La lista de mi chuleta ('cs-mine'), los comandos propios ('cs-own') y la
 * subpestaña de IA ('cs-sub') tambien viven alli. Dentro de Wallpaper Engine no hay comandos propios
 * (no llega el teclado ni se puede leer un archivo): ownOn() es falso y el CSS oculta sus controles. Todo acceso a localStorage va en try/catch.
 */
(function () {
'use strict';
var WP = window.CS_WP, T = window.CS_I18N.t, FONDO = window.CS_FONDO, U = FONDO.util;
var esc = U.esc, hl = U.hl, hlCli = U.hlCli, ri = U.ri;
var QS = location.search;

/* ---------- modo de prueba: ?prueba=1 cuenta errores; &sinstorage=1 rompe localStorage ---------- */
var PRUEBA = /[?&]prueba=1(&|$)/.test(QS);
if (/[?&]sinstorage=1(&|$)/.test(QS)) {
  var roto = function () { throw new Error('localStorage roto (prueba)'); };
  try {
    Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { return { getItem: roto, setItem: roto, removeItem: roto, clear: roto, key: roto, length: 0 }; } });
  } catch (e) {}
}
function volcarErrores() { if (PRUEBA) document.body.setAttribute('data-errores', String(WP.errores || 0)); }
if (PRUEBA) {
  WP.hooks.errores = volcarErrores;
  window.CS_I18N.falta = function () { WP.errores = (WP.errores || 0) + 1; volcarErrores(); };
  volcarErrores();
  try { localStorage.getItem('cs-prueba'); document.body.setAttribute('data-storage', 'ok'); } catch (e) { document.body.setAttribute('data-storage', 'roto'); }
}

/* ---------- almacenamiento tolerante ---------- */
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function lsJson(k, def) { try { var v = JSON.parse(lsGet(k)); return v === null || v === undefined ? def : v; } catch (e) { return def; } }

/* ---------- datos ---------- */
var $ = function (s) { return document.querySelector(s); };
var ICONS = window.CS_ICONOS;
var DATA = window.CS_ORDEN.map(function (id) { return window.CS_DATA[id]; });
var stage = $('#stage'), body = $('#body'), byId = {};
DATA.forEach(function (t) { byId[t.id] = t; });
var cur = null, hidden = {}, lastMove = Date.now();
var USR = window.CS_USUARIO, mine = USR.mine, IDX = {};   /* mi chuleta y comandos propios: listas vivas de usuario.js */
/* IA: las cajas de todas las subpestañas, aplanadas, para que las estrellas y el destacado las encuentren */
DATA.forEach(function (t) { if (t.subs) { t.cats = []; t.subs.forEach(function (s) { s.panels.forEach(function (p) { t.cats.push(p); }); }); } });
var own = USR.own, subCur = 'cc', editId = null;
{ var sc = lsGet('cs-sub'); if (typeof sc === 'string' && sc) subCur = sc; }

/* ---------- opciones (las mismas claves que las propiedades de Wallpaper Engine) ---------- */
var DEFAULTS = {
  mode: 'imm', statusbar: 'thin', bgintensity: 'med', bgspeed: 'normal', crt: false, vscodebar: 'gray',
  textscale: 100, linespacing: 'normal', safeleft: 0, safebottom: 0,
  react: true, copy: true, feat: false, typing: false, rotate: false, mine: true, own: true, focus: true
};
var ENUM = {
  mode: ['win', 'wide', 'imm'], statusbar: ['full', 'thin', 'hidden'], bgintensity: ['off', 'low', 'med', 'high'],
  bgspeed: ['slow', 'normal', 'fast'], vscodebar: ['gray', 'blue'], linespacing: ['tight', 'normal', 'loose']
};
var LN = { tight: 'ln0', normal: 'ln1', loose: 'ln2' };
var opciones = {};
Object.keys(DEFAULTS).forEach(function (k) { opciones[k] = DEFAULTS[k]; });
DATA.forEach(function (t) { opciones['tab' + t.id] = true; });
/* devuelve el valor valido para la clave, o undefined si no es una clave conocida / el valor no sirve */
function limpiar(k, v) {
  if (!(k in opciones)) return undefined;
  if (ENUM[k]) return ENUM[k].indexOf(v) > -1 ? v : undefined;
  if (k === 'textscale') { v = +v; return isNaN(v) ? undefined : Math.max(80, Math.min(150, Math.round(v / 10) * 10)); }
  if (k === 'safeleft' || k === 'safebottom') { v = +v; return isNaN(v) ? undefined : Math.max(0, Math.min(400, Math.round(v))); }
  return !!v;
}
{ var saved = lsJson('cs-opts', {});
  if (saved && typeof saved === 'object') Object.keys(saved).forEach(function (k) { var v = limpiar(k, saved[k]); if (v !== undefined) opciones[k] = v; });
}
function guardarOpciones() { lsSet('cs-opts', JSON.stringify(opciones)); }

var newId = USR.nuevoId;
var MINE_T = { id: 'mine', name: T('mine.nombre'), slug: T('mine.slug'), icon: 'star', tag: T('mine.tag'), cats: [] };
byId.mine = MINE_T;
var ROT_MS = 300000, FEAT_MS = 30000;
var CAT0 = T('own.categoria0');
USR.catDefecto = CAT0;
function saveMine() { USR.guardar(); }
function saveOwn() { USR.guardar(); }
function mineKeys() { return mine.filter(function (k) { return IDX[k]; }); }
function ownKind(t) { return t.fk || 'cli'; }
function ownRow(t, o) { return [o.c, o.d, o.r, t.id === 'ia' ? 'cli' : '', { own: o.id }]; }
function ownOn() { return opciones.own && !WP.enWE; }
function ownOf(tid) { return ownOn() ? (own[tid] || []) : []; }
function rebuildIdx() {
  IDX = {};
  DATA.forEach(function (t) {
    t.cats.forEach(function (c) { c.c.forEach(function (m) { var k = t.id + ':' + m[0]; if (!IDX[k]) IDX[k] = { t: t, k: c.k, m: m }; }); });
    ownOf(t.id).forEach(function (o) { var k = t.id + ':' + o.c; if (!IDX[k]) IDX[k] = { t: t, k: ownKind(t), m: ownRow(t, o) }; });
  });
}
rebuildIdx();
FONDO.mineHerramientas(function () {
  var tools = [], seen = {};
  mineKeys().forEach(function (k) { var id = IDX[k].t.id; if (!seen[id]) { seen[id] = 1; tools.push(id); } });
  return tools;
});

function icon(t, sz) { return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[t.icon] + '</svg>'; }

function buildTabs() {
  $('#tabs').innerHTML = '<button class="tab mine" role="tab" data-id="mine" title="' + esc(T('tab.mineTitulo')) + '"><span class="tstar">★</span> ' + esc(T('tab.mine')) + ' <span id="mcount"></span></button>' + DATA.map(function (t, i) {
    return '<button class="tab" role="tab" data-id="' + t.id + '" title="' + esc(t.name) + '">' + (i + 1) + ':' + t.slug + '<span class="tstar"></span></button>';
  }).join('');
  $('#tv').innerHTML = DATA.map(function (t) {
    return '<label><input type="checkbox" data-tab="' + t.id + '" checked>' + esc(t.slug) + '</label>';
  }).join('');
}
/* texto con `trozos de codigo` resaltados */
function inl(s) { return String(s).split('`').map(function (p, i) { return i % 2 ? hlCli(p) : esc(p); }).join(''); }
function plain(s) { return String(s).replace(/`/g, ''); }
function dTxt(m) {
  if (m[3] === 'eq') { var x = (m[4] || {}).x || ['', '']; return T('eq.claude') + plain(m[1]) + T('eq.codex') + plain(x[0]) + T('eq.gemini') + plain(x[1]); }
  return m[1];
}
function cHtml(m, k) { var kd = m[3] || k; return kd === 'eq' ? esc(m[0]) : kd === 'w' ? inl(m[0]) : hl(m[0], kd); }
function chips(m) {
  var o = m[4] || {};
  return (m[2] !== 's' ? '<span class="chip">' + esc(T('risk.' + m[2])) + '</span>' : '') + (o.u ? '<span class="chip u">' + esc(T('chip.noOficial')) + '</span>' : '') + (o.own ? '<span class="chip o">' + esc(T('chip.propio')) + '</span>' : '');
}
function oaHtml(id) { return '<button class="oa-e" data-oid="' + id + '" title="' + esc(T('fila.editar')) + '" aria-label="' + esc(T('fila.editar')) + '">✎</button><button class="oa-d" data-oid="' + id + '" title="' + esc(T('fila.borrar')) + '" aria-label="' + esc(T('fila.borrar')) + '">✕</button>'; }
function starTitle(on) { return esc(T(on ? 'fila.quitar' : 'fila.anadir')); }
function rowHtml(m, k, tid, noact) {
  var kd = m[3] || k, o = m[4] || {};
  var cls = 'rw' + (kd === 'keys' ? ' kk' : '') + (m[2] !== 's' ? ' r-' + m[2] : '');
  var key = tid + ':' + m[0], on = mine.indexOf(key) > -1;
  var dH = kd === 'eq' ? esc(dTxt(m)) : (tid === 'ia' ? inl(m[1]) : esc(m[1]));
  return '<div class="' + cls + '" data-r="' + m[2] + '"><button class="sbtn' + (on ? ' on' : '') + '" data-key="' + esc(key) + '" title="' + starTitle(on) + '">' + (on ? '★' : '☆') + '</button>' +
    (o.own && !noact ? '<span class="oa">' + oaHtml(o.own) + '</span>' : '') +
    '<div class="c">' + cHtml(m, k) + '</div><div class="d">' + dH + chips(m) + '</div></div>';
}
function cell(s) { return s === '—' ? '<span class="nil">—</span>' : inl(s); }
function eqRow(m, tid) {
  var key = tid + ':' + m[0], on = mine.indexOf(key) > -1, x = (m[4] || {}).x || ['', ''];
  return '<div class="er' + (m[2] !== 's' ? ' r-' + m[2] : '') + '" data-r="' + m[2] + '" data-cp="' + esc(plain(m[1])) + '" data-ds="' + esc(m[0]) + '"><button class="sbtn' + (on ? ' on' : '') + '" data-key="' + esc(key) + '" title="' + starTitle(on) + '">' + (on ? '★' : '☆') + '</button>' +
    '<div class="q0">' + esc(m[0]) + chips(m) + '</div><div class="q">' + cell(m[1]) + '</div><div class="q">' + cell(x[0]) + '</div><div class="q">' + cell(x[1]) + '</div></div>';
}
function eqHtml(sub, t) {
  var p = sub.panels[0];
  return '<div class="cols one"><section class="pn eq"><h2>' + esc(p.n) + '</h2><div class="eqh">' + sub.eqh.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' +
    p.c.map(function (m) { return eqRow(m, t.id); }).join('') + '</section></div>';
}
/* ancho de la columna de comando de un panel: el comando mas largo, con tope de 24 caracteres */
function colN(list) { var n = 8; list.forEach(function (m) { n = Math.max(n, Math.min(24, m[0].length)); }); return n; }
/* ancho minimo de columna de paneles (em): columna de comando + descripcion util + margenes */
function colW(n) { return (0.544 * n + 19.5).toFixed(1) + 'em'; }
function colNw(list) { var n = 8; list.forEach(function (m) { n = Math.max(n, Math.min(34, plain(m[0]).length)); }); return n; }
function curSub(t) { if (!t.subs) return null; var f = t.subs.filter(function (x) { return x.id === subCur; })[0] || t.subs[0]; subCur = f.id; return f; }
function renderBody(t) {
  var sub = curSub(t), sid = sub && sub.id, eq = sub && sub.kind === 'eq';
  var h = '<div class="five"><span class="fl">' + esc(T('five.label')) + '</span>' + t.five.map(function (f) {
    return '<span class="f"><span class="c">' + hl(f[0], t.fk) + '</span><span class="d">' + esc(f[1]) + '</span></span>';
  }).join('') + '</div>';
  if (sub && sub.note) h += '<div class="snote">' + inl(sub.note) + '</div>';
  if (eq) h += eqHtml(sub, t);
  var base = eq ? [] : (sub ? sub.panels : t.cats);
  var subIds = t.subs ? t.subs.map(function (x) { return x.id; }) : [];
  var rep = USR.repartir(ownOf(t.id), base.map(function (c) { return c.n; }), CAT0, t.id === 'ia', sid, subIds);
  var list = base.map(function (c, i) { return { n: c.n, k: c.k, h: c.h, c: c.c.concat(rep.porCat[i].map(function (o) { return ownRow(t, o); })) }; });
  if (rep.mc.length) list.push({ n: CAT0, k: ownKind(t), h: null, c: rep.mc.map(function (o) { return ownRow(t, o); }) });
  rep.extras.forEach(function (e) { list.push({ n: e.n, k: ownKind(t), h: null, c: e.c.map(function (o) { return ownRow(t, o); }) }); });
  var w = sub ? colNw : colN, nmax = 8;
  list.forEach(function (c) { nmax = Math.max(nmax, w(c.c)); });
  if (list.length) h += '<div class="cols" style="column-width:' + colW(nmax) + '">' + list.map(function (c) {
    var n = w(c.c);
    return '<section class="pn" style="--n:' + n + '"><h2>' + esc(c.n) + '</h2>' +
      (c.h ? '<div class="chd"><span>' + esc(c.h[0]) + '</span><span>' + esc(c.h[1]) + '</span></div>' : '') +
      c.c.map(function (m) { return rowHtml(m, c.k, t.id); }).join('') + '</section>';
  }).join('') + '</div>';
  if (t.part) h += '<p class="part">' + esc(T('part.aviso')) + '</p>';
  body.innerHTML = h;
  body.scrollTop = 0;
}
function renderMine() {
  var keys = mineKeys(), h = '';
  if (!keys.length) h = '<div class="empty"><p class="e1">' + esc(T('mine.vacio1')) + '</p><p>' + esc(T('mine.vacio2')) + '</p></div>';
  else {
    var nm = 8; keys.forEach(function (k) { nm = Math.max(nm, colN([IDX[k].m])); });
    h = '<div class="cols" style="column-width:' + colW(nm) + '">';
    DATA.forEach(function (t) {
      var mine_t = keys.filter(function (k) { return IDX[k].t === t; });
      if (!mine_t.length) return;
      h += '<section class="pn tp" data-tech="' + t.id + '" style="--n:' + colN(mine_t.map(function (k) { return IDX[k].m; })) + '"><h2>' + icon(t, 14) + ' ' + esc(t.name) + ' <span class="n">' + mine_t.length + '</span></h2>' +
        mine_t.map(function (k) { var e = IDX[k]; return rowHtml(e.m, e.k, t.id, true); }).join('') + '</section>';
    });
    h += '</div>';
  }
  var st = body.scrollTop; body.innerHTML = h; body.scrollTop = st;
}
function mineSegs() {
  var keys = mineKeys(), tools = {}; keys.forEach(function (k) { tools[IDX[k].t.id] = 1; });
  return [T('mine.seg1'), T('mine.seg2', { n: keys.length }), T('mine.seg3', { n: Object.keys(tools).length })];
}
function updateMine() {
  var n = mineKeys().length;
  $('#mcount').textContent = n ? n : '';
  if (cur && cur.id === 'mine') { renderMine(); $('#segs').innerHTML = segs({ st: mineSegs() }); }
}
function segs(t) {
  return t.st.map(function (s, i) {
    var viejo = window.CS_CADUCIDAD.vieja(s);
    return '<span class="seg s' + i + '"' + (viejo ? ' style="background:var(--warn);color:#0b0b0b" title="' + T('estado.vieja') + '"' : '') + '>' + (i === 0 && t.icon ? icon(t, 13) + ' ' : '') + esc(s) + '</span>';
  }).join('');
}

function typeTitle(txt) {
  var el = $('#ttl'), n = 0;
  if (typeTitle.t) clearInterval(typeTitle.t);
  if (!opciones.typing) { el.textContent = txt; return; }
  typeTitle.t = setInterval(function () {
    n++; el.textContent = txt.slice(0, n) + (n < txt.length ? '█' : '');
    if (n >= txt.length) { clearInterval(typeTitle.t); }
  }, 22);
}
function buildSubs(t) {
  var sb = $('#subs'), av = $('#aviso');
  if (t.aviso) { av.hidden = false; av.innerHTML = inl(t.aviso); } else { av.hidden = true; av.innerHTML = ''; }
  if (!t.subs) { sb.hidden = true; sb.innerHTML = ''; return; }
  sb.hidden = false;
  sb.innerHTML = t.subs.map(function (x) { return '<button class="pill' + (x.id === subCur ? ' on' : '') + '" role="tab" data-sub="' + x.id + '" aria-selected="' + (x.id === subCur ? 'true' : 'false') + '">' + esc(x.n) + '</button>'; }).join('');
}
function setSub(id) {
  subCur = id; lsSet('cs-sub', id);
  buildSubs(cur); renderBody(cur); closeOwn(); pickFeat();
  body.classList.remove('swap', 'swp'); void body.offsetWidth; body.classList.add('swap');
}
function select(id) {
  var t = byId[id]; if (!t) return;
  closeOwn();
  cur = t; stage.setAttribute('data-tech', id);
  document.title = T('doc.titulo', { nombre: t.name });
  document.querySelectorAll('.tab').forEach(function (b) {
    var on = b.getAttribute('data-id') === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    if (b.getAttribute('data-id') !== 'mine') b.querySelector('.tstar').textContent = on ? '*' : '';
  });
  FONDO.tema(id);
  $('#hicon').innerHTML = icon(t, 34); $('#hname').textContent = t.name; $('#htag').textContent = t.tag;
  $('#segs').innerHTML = segs(id === 'mine' ? { st: mineSegs() } : t);
  buildSubs(t); $('#b-add').hidden = (id === 'mine' || !ownOn());
  typeTitle(T('term.titulo', { slug: t.slug }));
  if (id === 'mine') renderMine(); else renderBody(t);
  var cb = $('#cb');
  body.classList.remove('swap', 'swp'); cb.classList.remove('go'); void body.offsetWidth;
  if (opciones.typing) { body.classList.add('swp'); cb.classList.add('go'); } else body.classList.add('swap');
  pickFeat();
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
}
function visibleIds() { return DATA.filter(function (t) { return !hidden[t.id]; }).map(function (t) { return t.id; }); }
/* pestaña a mostrar si la pedida no se puede: la primera visible; si no hay, mi chuleta; si no, la primera de todas */
function primeraVisible() {
  var v = visibleIds(); if (opciones.mine) v.push('mine');
  var r = window.CS_PROPS ? window.CS_PROPS.pestanaInicial('', v) : (v.length ? v[0] : 'mine');
  return (r === 'mine' && !opciones.mine) ? DATA[0].id : r;
}
function seleccionar(id) {
  if (id === 'mine' ? !opciones.mine : (!byId[id] || hidden[id])) id = primeraVisible();
  select(id);
}

/* ---------- mejora 3: comando destacado ---------- */
function pickFeat() {
  if (!cur) return;
  var all = [];
  if (cur.id === 'mine') mineKeys().forEach(function (k) { all.push([IDX[k].m, IDX[k].k]); });
  else { cur.cats.forEach(function (c) { c.c.forEach(function (m) { all.push([m, c.k]); }); }); ownOf(cur.id).forEach(function (o) { all.push([ownRow(cur, o), ownKind(cur)]); }); }
  if (!all.length) { $('#featc').textContent = ''; $('#featd').textContent = T('feat.nada'); return; }
  var p = all[ri(0, all.length - 1)];
  $('#featc').innerHTML = cHtml(p[0], p[1]); $('#featd').textContent = plain(dTxt(p[0]));
}
setInterval(function () { if (opciones.feat) pickFeat(); }, FEAT_MS);

/* ---------- mejora 1: el fondo reacciona; mejora 2: copiar ---------- */
var hoverT = 0;
body.addEventListener('mouseover', function (e) {
  if (e.target.closest && e.target.closest('.sbtn')) return;
  var r = e.target.closest ? e.target.closest('.rw,.er') : null;
  if (!r || !opciones.react) return;
  if (hoverT) clearTimeout(hoverT);
  hoverT = setTimeout(function () {
    FONDO.reaccionar(rowCmd(r), r.getAttribute('data-ds') || r.querySelector('.d').textContent, r.getAttribute('data-r'));
  }, 350);
});
body.addEventListener('mouseout', function () { if (hoverT) { clearTimeout(hoverT); hoverT = 0; } });
function rowCmd(r) { return r.getAttribute('data-cp') || r.querySelector('.c').textContent; }
function toast(clave, vars, ms) { var t = $('#toast'); t.textContent = T(clave, vars); t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, ms || 1100); }
function copyText(s) {
  function bien() { toast('toast.copiado'); }
  function mal() { if (!WP.enWE) abrirDatos('copy', s); }   /* sin portapapeles: el comando queda seleccionado para Ctrl+C */
  function fb() {
    var a = document.createElement('textarea'), ok = false; a.value = s; a.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.appendChild(a);
    a.select(); try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(a);
    if (ok) bien(); else mal();
  }
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(bien, fb); else fb(); } catch (e) { fb(); }
}
body.addEventListener('click', function (e) {
  var sb = e.target.closest('.sbtn');
  if (sb) {
    e.stopPropagation();
    var key = sb.getAttribute('data-key'), i = mine.indexOf(key);
    if (i > -1) mine.splice(i, 1); else mine.push(key);
    saveMine();
    var on = mine.indexOf(key) > -1;
    if (cur && cur.id === 'mine') updateMine();
    else { document.querySelectorAll('.sbtn').forEach(function (b) { if (b.getAttribute('data-key') === key) { b.classList.toggle('on', on); b.textContent = on ? '★' : '☆'; b.title = T(on ? 'fila.quitar' : 'fila.anadir'); } }); updateMine(); }
    return;
  }
  var oe = e.target.closest('.oa-e');
  if (oe) { e.stopPropagation(); openOwn(oe.getAttribute('data-oid')); return; }
  var od = e.target.closest('.oa-d');
  if (od) { var oa = od.parentNode, id = od.getAttribute('data-oid'); oa.classList.add('cf'); oa.innerHTML = '<span>' + esc(T('fila.confirmar')) + '</span><button class="oa-y" data-oid="' + id + '">' + esc(T('fila.si')) + '</button><button class="oa-n" data-oid="' + id + '">' + esc(T('fila.no')) + '</button>'; return; }
  var on_ = e.target.closest('.oa-n');
  if (on_) { var oa2 = on_.parentNode; oa2.classList.remove('cf'); oa2.innerHTML = oaHtml(on_.getAttribute('data-oid')); return; }
  var oy = e.target.closest('.oa-y');
  if (oy) { delOwn(oy.getAttribute('data-oid')); return; }
  if (!opciones.copy) return;
  var r = e.target.closest('.rw,.er'); if (r) copyText(rowCmd(r));
});

/* ---------- desplazar arrastrando (en Wallpaper Engine no llega la rueda) ---------- */
if (window.CS_ARRASTRE) window.CS_ARRASTRE.instalar(body);

/* ---------- mejora 5: rotación ---------- */
['mousemove', 'mousedown', 'wheel'].forEach(function (ev) { document.addEventListener(ev, function () { lastMove = Date.now(); }, { passive: true }); });
setInterval(function () {
  if (!opciones.rotate || !cur || Date.now() - lastMove < ROT_MS) return;
  var v = visibleIds(), i = v.indexOf(cur.id); if (v.length) select(v[(i + 1) % v.length]);
}, 10000);

/* ---------- comandos propios (por herramienta, en localStorage) ---------- */
var RK = { s: 1, a: 1, p: 1 };
function closeOwn() { var f = $('#own'); if (f) f.hidden = true; editId = null; var b = $('#b-add'); if (b) b.setAttribute('aria-expanded', 'false'); }
function ownCats() {
  var sub = curSub(cur), names = [];
  if (!(sub && sub.kind === 'eq')) (sub ? sub.panels : cur.cats).forEach(function (c) { names.push(c.n); });
  names.push(CAT0); return names;
}
function openOwn(id) {
  if (!cur || cur.id === 'mine' || !ownOn()) return;
  var o = null; if (id) (own[cur.id] || []).forEach(function (x) { if (x.id === id) o = x; });
  editId = o ? o.id : null;
  var cats = ownCats(); if (o && cats.indexOf(o.cat) < 0) cats.push(o.cat);
  $('#o-cat').innerHTML = cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  $('#o-t').textContent = T(o ? 'own.tituloEditar' : 'own.tituloNuevo') + ' · ' + cur.name;
  $('#o-c').value = o ? o.c : ''; $('#o-d').value = o ? o.d : '';
  $('#o-cat').value = o ? o.cat : CAT0; $('#o-r').value = o ? o.r : 's';
  $('#own').hidden = false; $('#b-add').setAttribute('aria-expanded', 'true');
  toggleCfg(false); setTimeout(function () { $('#o-c').focus(); }, 0);
}
function saveOwnForm() {
  var c = $('#o-c').value.trim(), d = $('#o-d').value.trim();
  if (!c) { $('#o-c').focus(); return; }
  var r = $('#o-r').value; if (!RK[r]) r = 's';
  var list = own[cur.id] = own[cur.id] || [], o = null, oldKey = null;
  if (editId) list.forEach(function (x) { if (x.id === editId) o = x; });
  if (o) oldKey = cur.id + ':' + o.c; else { o = { id: newId() }; list.push(o); }
  o.c = c.slice(0, 160); o.d = d.slice(0, 200); o.cat = $('#o-cat').value; o.r = r; o.s = (cur.id === 'ia') ? subCur : '';
  var nk = cur.id + ':' + o.c;
  if (oldKey && oldKey !== nk) { var i = mine.indexOf(oldKey); if (i > -1) mine[i] = nk; saveMine(); }
  saveOwn(); rebuildIdx(); closeOwn();
  var st = body.scrollTop; renderBody(cur); body.scrollTop = st; updateMine(); toast('toast.guardado');
}
function delOwn(id) {
  var list = own[cur.id] || [], k = null;
  own[cur.id] = list.filter(function (x) { if (x.id === id) { k = cur.id + ':' + x.c; return false; } return true; });
  if (k) { var i = mine.indexOf(k); if (i > -1) { mine.splice(i, 1); saveMine(); } }
  saveOwn(); rebuildIdx();
  var st = body.scrollTop; renderBody(cur); body.scrollTop = st; updateMine(); toast('toast.borrado');
}
/* panel de datos (#datos): exportar (JSON seleccionado), importar (archivo o texto pegado) y copia a mano */
function closeDatos() { var d = $('#datos'); if (d) d.hidden = true; }
function abrirDatos(modo, texto) {
  var ta = $('#d-txt'), imp = modo === 'imp';
  closeOwn(); toggleCfg(false);
  $('#d-t').textContent = T('datos.titulo.' + modo);
  ta.value = texto || ''; ta.readOnly = !imp;
  $('#d-file').hidden = !imp; $('#d-go').hidden = !imp;
  $('#datos').hidden = false;
  setTimeout(function () { ta.focus(); if (!imp) ta.select(); }, 0);
}
function exportOwn() {
  var txt = USR.exportar();
  if (WP.enLively) { exportarLively(txt); return; }
  try {
    var blob = new Blob([txt], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'mis-comandos.json'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 500);
    toast('toast.exportado');
  } catch (e) {}
  if (!WP.enWE) abrirDatos('exp', txt);   /* en Wallpaper Engine el cuadro de texto va oculto: basta la descarga */
}
/* Lively no descarga archivos: se copia el JSON al portapapeles; si falla, se muestra el texto para copiarlo a mano */
function exportarLively(txt) {
  function bien() { toast('toast.exportadoPortapapeles', null, 3500); }
  function mal() { abrirDatos('exp', txt); }
  function fb() {
    var a = document.createElement('textarea'), ok = false; a.value = txt; a.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.appendChild(a);
    a.select(); try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(a);
    if (ok) bien(); else mal();
  }
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(bien, fb); else fb(); } catch (e) { fb(); }
}
/* resultado de importar(): refresca la hoja y avisa */
function mostrarImport(r) {
  if (!r.ok) { toast('import.error.' + r.error, null, 3000); return; }
  if (r.nuevos || r.mineNuevos || r.invalidos) refrescar();
  toast(r.invalidos ? 'toast.importadoInv' : 'toast.importado', { n: r.nuevos, r: r.repetidos, i: r.invalidos }, 3000);
}
function importarTexto(texto) { var r = USR.importar(texto); mostrarImport(r); if (r.ok) closeDatos(); }

/* ---------- ajustes: cada clave de `opciones` tiene su efecto ---------- */
function toggleCfg(force) {
  var c = $('#cfg'), open = typeof force === 'boolean' ? force : c.hidden;
  c.hidden = !open; $('#b-cfg').setAttribute('aria-expanded', open ? 'true' : 'false');
  if (!open) { $('#pop').hidden = true; $('#b-mej').setAttribute('aria-pressed', 'false'); }
}
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target.closest && e.target.closest('#own') && e.target.tagName === 'INPUT') { saveOwnForm(); return; }
  if (e.key === 'Escape' && !$('#own').hidden) { closeOwn(); return; }
  if (e.key === 'Escape' && !$('#datos').hidden) { closeDatos(); return; }
  if (e.key === 'Escape') { if (!$('#pop').hidden) { $('#pop').hidden = true; $('#b-mej').setAttribute('aria-pressed', 'false'); } else toggleCfg(false); }
});
function applyHidden() {
  document.querySelectorAll('.tab').forEach(function (b) {
    var id = b.getAttribute('data-id');
    b.classList.toggle('off', id === 'mine' ? !opciones.mine : !!hidden[id]);
  });
}
/* efecto de una opcion ya validada sobre la pagina (sin guardar) */
function efecto(k, v) {
  opciones[k] = v;
  if (k.indexOf('tab') === 0) { hidden[k.slice(3)] = !v; return; }
  if (k === 'mode') { stage.classList.remove('m-win', 'm-wide', 'm-imm'); stage.classList.add('m-' + v); FONDO.modo(v); }
  else if (k === 'textscale') { stage.style.setProperty('--ts', v / 100); $('#t-val').textContent = v + '%'; }
  else if (k === 'linespacing') { stage.classList.remove('ln0', 'ln1', 'ln2'); stage.classList.add(LN[v]); }
  else if (k === 'bgintensity') FONDO.intensidad(v);
  else if (k === 'bgspeed') FONDO.velocidad(v);
  else if (k === 'crt') stage.classList.toggle('crt-on', v);
  /* 'full' ya no se ofrece (se veia igual que 'thin'); se acepta como sinonimo de 'thin' por si queda guardado */
  else if (k === 'statusbar') stage.classList.toggle('bar-hide', v === 'hidden');
  else if (k === 'vscodebar') stage.classList.toggle('vsb-blue', v === 'blue');
  else if (k === 'safeleft') stage.style.setProperty('--sl', v + 'px');
  else if (k === 'safebottom') stage.style.setProperty('--sb', v + 'px');
  else if (k === 'copy') body.classList.toggle('copyon', v);
  else if (k === 'feat') { $('#feat').hidden = !v; pickFeat(); }
  else if (k === 'focus') stage.classList.toggle('foc', v);
  else if (k === 'rotate') lastMove = Date.now();
  else if (k === 'mine') stage.classList.toggle('mineon', v);
  else if (k === 'own') { rebuildIdx(); closeOwn(); }
}
/* despues de cambiar opciones que afectan a lo que se ve: pestaña actual y tabs */
function reajustar(k) {
  applyHidden();
  if (!cur) return;
  if (cur.id === 'mine' ? !opciones.mine : hidden[cur.id]) { seleccionar(cur.id); return; }
  if (k === 'own' || k === 'typing') { $('#b-add').hidden = (cur.id === 'mine' || !ownOn()); }
  if (k === 'own') refrescar();
}
function syncUI() {
  document.querySelectorAll('[data-g]').forEach(function (b) { b.setAttribute('aria-pressed', opciones[b.getAttribute('data-g')] === b.getAttribute('data-v') ? 'true' : 'false'); });
  document.querySelectorAll('[data-opt]').forEach(function (c) { c.checked = !!opciones[c.getAttribute('data-opt')]; });
  document.querySelectorAll('[data-tab]').forEach(function (c) { c.checked = !hidden[c.getAttribute('data-tab')]; });
  $('#bar-hide').checked = opciones.statusbar === 'hidden';
  $('#b-crt').setAttribute('aria-pressed', opciones.crt ? 'true' : 'false');
  $('#t-val').textContent = opciones.textscale + '%';
}
/* API publica: la usan los controles de aqui y propiedades.js */
function aplicar(k, v) {
  if (k === 'starttab') { seleccionar(v); return; }
  var limpio = limpiar(k, v);
  if (limpio === undefined) return;
  efecto(k, limpio); reajustar(k); syncUI(); guardarOpciones();
}
function visibles(ids) {
  ids = ids || [];
  DATA.forEach(function (t) { efecto('tab' + t.id, ids.indexOf(t.id) > -1); });
  reajustar('tabs'); syncUI(); guardarOpciones();
}
function refrescar() {
  rebuildIdx(); applyHidden(); syncUI();
  if (!cur) return;
  buildSubs(cur);
  if (cur.id === 'mine') renderMine(); else renderBody(cur);
  updateMine(); pickFeat();
}

document.addEventListener('click', function (e) {
  if (e.target.closest('#b-add')) { closeDatos(); if ($('#own').hidden) openOwn(); else closeOwn(); return; }
  if (e.target.closest('#o-save')) { saveOwnForm(); return; }
  if (e.target.closest('#o-cancel')) { closeOwn(); return; }
  if (e.target.closest('#b-exp')) { exportOwn(); return; }
  if (e.target.closest('#b-imp')) { abrirDatos('imp'); return; }
  if (e.target.closest('#d-file')) { $('#o-file').click(); return; }
  if (e.target.closest('#d-go')) { importarTexto($('#d-txt').value); return; }
  if (e.target.closest('#d-close')) { closeDatos(); return; }
  if (!$('#own').hidden && !e.target.closest('#own,.oa-e')) closeOwn();
  if (!$('#datos').hidden && !e.target.closest('#datos,.rw,.er')) closeDatos();
  var pl = e.target.closest('.pill'); if (pl) { setSub(pl.getAttribute('data-sub')); return; }
  if (e.target.closest('#b-cfg,#b-cfgf')) { toggleCfg(); return; }
  if (!e.target.closest('#cfg,#pop')) toggleCfg(false);
  var tab = e.target.closest('.tab'); if (tab) { seleccionar(tab.getAttribute('data-id')); return; }
  if (e.target.closest('#t-dec')) { aplicar('textscale', opciones.textscale - 10); return; }
  if (e.target.closest('#t-inc')) { aplicar('textscale', opciones.textscale + 10); return; }
  var g = e.target.closest('[data-g]'); if (g) { aplicar(g.getAttribute('data-g'), g.getAttribute('data-v')); return; }
  if (e.target.closest('#b-crt')) { aplicar('crt', !opciones.crt); return; }
  var bg = e.target.closest('#b-guides');
  if (bg) { var on = stage.classList.toggle('show-guides'); bg.setAttribute('aria-pressed', on ? 'true' : 'false'); return; }
  if (e.target.closest('#b-mej')) { var p = $('#pop'); p.hidden = !p.hidden; $('#b-mej').setAttribute('aria-pressed', p.hidden ? 'false' : 'true'); return; }
  if (!e.target.closest('#pop')) { $('#pop').hidden = true; $('#b-mej').setAttribute('aria-pressed', 'false'); }
});
document.addEventListener('change', function (e) {
  if (e.target.id === 'o-file') {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var rd = new FileReader(); rd.onload = function () { importarTexto(String(rd.result)); }; rd.onerror = function () { toast('import.error.lectura', null, 3000); }; rd.readAsText(f); e.target.value = ''; return;
  }
  if (e.target.id === 'bar-hide') { aplicar('statusbar', e.target.checked ? 'hidden' : 'thin'); return; }
  var o = e.target.getAttribute('data-opt');
  if (o) { aplicar(o, e.target.checked); return; }
  var tb = e.target.getAttribute('data-tab');
  if (tb) {
    var v = visibleIds().filter(function (id) { return id !== tb || e.target.checked; });
    if (!v.length) { e.target.checked = true; return; }   /* siempre queda una pestaña visible */
    aplicar('tab' + tb, e.target.checked);
  }
});

function fit() { stage.style.setProperty('--k', Math.min(innerWidth / 1920, innerHeight / 1080)); }
function tick() {
  var d = new Date();
  var s = d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }) + '  ' + d.toLocaleTimeString('es-ES', { hour12: false });
  document.querySelector('.clock').textContent = s;
}
var weVisto = false;
WP.hooks.enWE = function () {
  stage.classList.add('we');
  if (weVisto) return;
  weVisto = true;
  if (cur) { closeOwn(); closeDatos(); $('#b-add').hidden = true; refrescar(); }   /* los comandos propios guardados dejan de verse */
};

/* ---------- arranque ---------- */
window.CS_APP = { opciones: opciones, aplicar: aplicar, seleccionar: seleccionar, visibles: visibles, refrescar: refrescar };
window.CS_I18N.aplicar();
$('#d-txt').setAttribute('placeholder', T('datos.pegar'));
fit(); addEventListener('resize', fit);
buildTabs();
FONDO.iniciar($('#bg'));
Object.keys(opciones).forEach(function (k) { efecto(k, opciones[k]); });
if (WP.enWE) WP.hooks.enWE();
syncUI(); applyHidden(); updateMine(); tick(); setInterval(tick, 1000);
if (/[?&]captura=1(&|$)/.test(QS)) document.body.classList.add('captura');   /* para scripts/hacer_preview.ps1: sin transiciones ni animaciones de la ventana */
/* solo para scripts/hacer_capturas.ps1 (con ?captura=1): &sembrar=1 marca unos favoritos sin guardarlos; &abrir=cfg abre el panel de ajustes y &abrir=mejoras tambien la ventana de mejoras. Sin estos parametros no cambia nada. */
if (/[?&]captura=1(&|$)/.test(QS)) {
  if (/[?&]sembrar=1(&|$)/.test(QS)) {
    ['git', 'docker', 'python', 'bash', 'ia'].forEach(function (tid) { var t = byId[tid]; if (t && t.five) t.five.slice(0, 3).forEach(function (m) { var k = tid + ':' + m[0]; if (mine.indexOf(k) < 0) mine.push(k); }); });
    updateMine();
  }
  if (/[?&]abrir=(cfg|mejoras)(&|$)/.test(QS)) {
    toggleCfg(true);
    if (/[?&]abrir=mejoras(&|$)/.test(QS)) { $('#pop').hidden = false; $('#b-mej').setAttribute('aria-pressed', 'true'); }
  }
}
{ var h0 = location.hash.slice(1); seleccionar(byId[h0] ? h0 : 'vscode'); }
/* prueba (?prueba=1&enwe=1): se comporta como dentro de Wallpaper Engine y vuelca en <body data-we-visibles> cuales de estos controles se ven */
if (PRUEBA && /[?&]enwe=1(&|$)/.test(QS)) {
  window.wallpaperPropertyListener.applyUserProperties({});
  var vis = ['b-add', 'b-imp', 'b-exp', 'd-txt', 'd-go', 'd-file', 'opt-own'].filter(function (id) { var el = document.getElementById(id); return el && getComputedStyle(el).display !== 'none'; });
  document.body.setAttribute('data-we-visibles', vis.join(','));
  /* con el panel abierto: que se vean los grupos de vista, fondo y mejoras y siga oculto lo de comandos propios */
  toggleCfg(true);
  var cfgIds = ['b-crt', 'b-mej', 'bar-hide', 't-dec'];
  function visible(el) { return !!el && getComputedStyle(el).display !== 'none'; }
  var cfgVis = cfgIds.filter(function (id) { return visible(document.getElementById(id)); });
  ['mode', 'linespacing', 'bgintensity', 'bgspeed', 'vscodebar'].forEach(function (g) { if (visible(document.querySelector('#cfg [data-g="' + g + '"]'))) cfgVis.push(g); });
  { var pp = $('#pop'); pp.hidden = false; if (visible(pp) && visible(pp.querySelector('[data-opt="react"]')) && visible($('#tv'))) cfgVis.push('pop'); pp.hidden = true; }
  document.body.setAttribute('data-we-cfg', cfgVis.join(','));
  /* un cambio desde el panel se guarda en cs-opts, tambien en Wallpaper Engine */
  var fast = document.querySelector('#cfg [data-g="bgspeed"][data-v="fast"]'); if (fast) fast.click();
  try { document.body.setAttribute('data-we-guardado', (JSON.parse(localStorage.getItem('cs-opts')) || {}).bgspeed || ''); } catch (e) { document.body.setAttribute('data-we-guardado', 'error'); }
  /* con la barra oculta, el engranaje flotante sigue visible para volver a mostrarla */
  var bh = $('#bar-hide'); bh.checked = true; bh.dispatchEvent(new Event('change', { bubbles: true }));
  document.body.setAttribute('data-we-flotante', visible($('#b-cfgf')) ? 'si' : 'no');
}
/* prueba (?prueba=1&lively=1): llama a los oyentes de Lively como lo haria Lively y vuelca el resultado en <body data-lively-*> */
if (PRUEBA && /[?&]lively=1(&|$)/.test(QS)) {
  setTimeout(function () {
    function visible(el) { return !!el && getComputedStyle(el).display !== 'none'; }
    window.livelyPropertyListener('safeleft', 40);
    window.livelyPropertyListener('safebottom', '60');
    window.livelyPropertyListener('starttab', 4);   /* indice 4 = git */
    var b = document.body;
    b.setAttribute('data-lively-sl', stage.style.getPropertyValue('--sl'));
    b.setAttribute('data-lively-sb', stage.style.getPropertyValue('--sb'));
    b.setAttribute('data-lively-tab', cur ? cur.id : '');
    b.setAttribute('data-lively-flags', [WP.enLively ? 'lively' : '', WP.enWE ? 'we' : '', stage.classList.contains('we') ? 'clase-we' : ''].join(','));
    toggleCfg(true);
    b.setAttribute('data-lively-visibles', ['b-add', 'b-imp', 'b-exp', 'd-txt', 'opt-own'].filter(function (id) { return visible(document.getElementById(id)); }).join(','));
    toggleCfg(false);
    window.livelyWallpaperPlaybackChanged('{"IsPaused":true}');
    var p1 = WP.paused;
    window.livelyWallpaperPlaybackChanged({ IsPaused: false });
    b.setAttribute('data-lively-pausa', (p1 && !WP.paused) ? 'ok' : 'mal');
    /* exportar: en Lively copia al portapapeles (aviso) o, si falla, muestra el texto; nunca descarga */
    $('#b-exp').click();
    setTimeout(function () {
      var t = $('#toast');
      b.setAttribute('data-lively-export', (t.classList.contains('show') && /\.json/.test(t.textContent)) ? 'portapapeles' : (visible($('#datos')) && $('#d-txt').value.indexOf('comandos-propios') > -1 ? 'texto' : 'nada'));
    }, 600);
  }, 300);
}
})();
