/* ===== motor del fondo animado: DOM + un bucle rAF limitado por CS_WP.fps =====
 * Lee las escenas de CS_FONDOS (datos/fondos/<id>.js) y se maneja solo a traves de window.CS_FONDO. */
(function () {
'use strict';
var BG = window.CS_FONDOS || {};
var I18N = window.CS_I18N;
var WP = window.CS_WP || { fps: 24, paused: false, hooks: {} };
/* quien sabe que herramientas hay en "mi chuleta": app.js lo registra (lista de ids) */
var mineTools = function () { return []; };
var LH = 18;
var SLOTS = {
  L1: [168, 16, 236, 27], L2: [168, 520, 236, 27], Lc: [168, 520, 236, 13], Ld: [168, 774, 236, 13],
  B1: [410, 930, 800, 5], B2: [1230, 930, 490, 5], R: [1732, 16, 180, 56]
};
/* inmersivo: el codigo se reparte por toda la zona libre (x 168..1912) */
var SLOTS_I = {
  L1: [170, 12, 440, 27], L2: [170, 520, 440, 27], Lc: [650, 12, 520, 13], Ld: [650, 262, 520, 13],
  B1: [650, 520, 520, 27], B2: [1200, 12, 500, 27], R: [1730, 16, 180, 56]
};
var bgMode = 'win';
function geo(s) { return (bgMode === 'imm' ? SLOTS_I : SLOTS)[s]; }
var stats = { draws: 0, nodes: 0 };
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
var clk0 = (function () { var d = new Date(); return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(); })(), clk = 0;
function stamp() { clk += 0.3 + Math.random() * 1.4; var s = clk0 + Math.floor(clk); return pad2(Math.floor(s / 3600) % 24) + ':' + pad2(Math.floor(s / 60) % 60) + ':' + pad2(s % 60); }
function fill(s) {
  return s.replace(/\{(\w+)(?::([^}]*))?\}/g, function (m, k, a) {
    if (k === 't') return stamp();
    if (k === 'n') { var r = a.split('-'); return ri(+r[0], +r[1]); }
    if (k === 'h') { var o = '', i; for (i = 0; i < +a; i++) o += '0123456789abcdef'.charAt(ri(0, 15)); return o; }
    if (k === 'pick') { var p = a.split('|'); return p[ri(0, p.length - 1)]; }
    if (k === 'ip') return ri(10, 192) + '.' + ri(0, 255) + '.' + ri(0, 255) + '.' + ri(1, 254);
    return m;
  });
}
function rep(c, n) { var o = ''; while (n-- > 0) o += c; return o; }
function bar(label, p, w) { var f = Math.round(p * w); return label + ' <ac>' + rep('█', f) + '</ac><dm>' + rep('░', w - f) + '</dm> ' + Math.round(p * 100) + '%'; }

/* resaltado: kw por lenguaje */
function setOf(s) { var o = {}; s.split(' ').forEach(function (w) { o[w] = 1; }); return o; }
var KW = {
  py: setOf('from import def return if elif else for while in not and or class lambda with as try except raise pass break continue yield None True False is'),
  js: setOf('const let var function return if else for while of in new class import export from async await try catch throw true false null undefined default'),
  json: setOf('true false null'),
  sh: setOf('if then else elif fi for in do done while until case esac function local return set trap echo exit'),
  ps: setOf('function param try catch finally if else elseif foreach return begin process end'),
  docker: setOf('FROM AS WORKDIR COPY RUN CMD ENV EXPOSE USER ARG HEALTHCHECK ENTRYPOINT'),
  sql: setOf('SELECT FROM WHERE JOIN LEFT RIGHT INNER ON GROUP BY ORDER HAVING LIMIT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE ALTER ADD COLUMN INDEX DROP PRIMARY KEY NOT NULL AND OR IN AS DISTINCT LIKE ILIKE BEGIN COMMIT ROLLBACK WITH RETURNING DEFAULT CONFLICT DO NOTHING EXPLAIN ANALYZE ROLE DATABASE GRANT TO OWNER LOGIN PASSWORD ASC DESC IS COUNT INT TEXT GENERATED ALWAYS IDENTITY EXCLUDED BIGINT NUMERIC CHECK REFERENCES EXISTS OVER PARTITION ROW_NUMBER SUM COALESCE RECURSIVE UNION ALL CASE WHEN THEN ELSE END CONCURRENTLY CURRENT_DATE'),
  yaml: setOf('true false'), css: {}, html: {}
};
function sp(c, s) { return '<span class="k-' + c + '">' + esc(s) + '</span>'; }
function hlCss(s) {
  if (/^\s*\/\*/.test(s)) return sp('dim', s);
  if (/\{\s*$/.test(s)) return sp('cmd', s.replace(/\s*\{\s*$/, '')) + ' {';
  var m = /^(\s*)(--?[\w-]+)(\s*:\s*)(.*)$/.exec(s);
  if (m) return esc(m[1]) + sp('flag', m[2]) + esc(m[3]) + hlVal(m[4]);
  return esc(s);
}
function hlVal(v) { return esc(v); }
function hlHtml(s) {
  if (/^\s*<!--/.test(s)) return sp('dim', s);
  return esc(s).replace(/(&lt;\/?[\w!-]+)|(&gt;)|("[^"]*")|(\s[\w:-]+)(?==)/g, function (m, t, g, q, a) {
    if (t) return '<span class="k-cmd">' + t + '</span>';
    if (g) return '<span class="k-cmd">' + g + '</span>';
    if (q) return '<span class="k-str">' + q + '</span>';
    return ' <span class="k-flag">' + a.slice(1) + '</span>';
  });
}
function hlC(s, l) {
  if (l === 'diff') {
    var d0 = s.charAt(0);
    if (d0 === '+') return '<ok>' + esc(s) + '</ok>';
    if (d0 === '-') return '<dm>' + esc(s) + '</dm>';
    if (s.indexOf('@@') === 0) return '<ac>' + esc(s) + '</ac>';
    return esc(s);
  }
  if (l === 'html') return hlHtml(s);
  if (l === 'css') return hlCss(s);
  var cmk = (l === 'py' || l === 'yaml' || l === 'sh' || l === 'ps' || l === 'docker') ? '#' : (l === 'sql' ? '--' : '//');
  var cidx = -1;
  if (cmk) { var i = s.indexOf(cmk), q = 0, j; if (i > -1) { for (j = 0; j < i; j++) if (s.charAt(j) === '"' || s.charAt(j) === "'") q++; if (q % 2 === 0) cidx = i; } }
  var code = cidx > -1 ? s.slice(0, cidx) : s, com = cidx > -1 ? s.slice(cidx) : '';
  var kw = KW[l] || {};
  var re = /f?"(?:[^"\\]|\\.)*"|'[^']*'|`[^`]*`|\\[A-Za-z?]+|\d+(?:\.\d+)?|[A-Za-z_][\w]*|[\s\S]/g;
  var out = code.replace(re, function (m, off) {
    var c0 = m.charAt(0);
    if (c0 === '"' || c0 === "'" || c0 === '`' || (c0 === 'f' && m.charAt(1) === '"')) {
      if (l === 'json' && code.charAt(off + m.length) === ':') return sp('flag', m);
      return sp('str', m);
    }
    if (c0 === '\\' && m.length > 1) return sp('cmd', m);
    if (/^\d/.test(m)) return esc(m);
    if (/^[A-Za-z_]/.test(m)) {
      if (kw[m]) return sp('cmd', m);
      return esc(m);
    }
    return esc(m);
  });
  return out + (com ? sp('dim', com) : '');
}
function hlCli(s) {
  var toks = s.match(/"[^"]*"|'[^']*'|\S+/g) || [], first = true;
  return toks.map(function (t, i) {
    var c;
    if (t === '|' || t === '>' || t === '>>' || t === '&&' || t === '<') { first = true; return sp('dim', t); }
    if (first) { first = false; c = 'cmd'; }
    else if (t.charAt(0) === '-') c = 'flag';
    else if (t.charAt(0) === '"' || t.charAt(0) === "'") c = 'str';
    else if (i === 1 && /^[a-z][a-z-]*$/.test(t)) c = 'sub';
    else c = 'pl';
    return sp(c, t);
  }).join(' ');
}
function hlKeys(s) {
  return s.split(' / ').map(function (part) {
    return part.split(' ').map(function (ch) {
      var k = ch.split('+');
      return k.map(function (x, i) { return sp(i === k.length - 1 ? 'cmd' : 'flag', x); }).join(sp('dim', '+'));
    }).join(' ');
  }).join(sp('dim', ' / '));
}
function hl(s, k) {
  if (k === 'keys') return hlKeys(s);
  if (k === 'cli') return hlCli(s);
  return hlC(s, k);
}
function hlBg(s, k) { return hl(s, k); }

/* ---------- bloques ---------- */
function Blk(sp) {
  this.sp = sp; this.k = sp.k;
  var e = document.createElement('pre'); e.className = 'blk';
  if (sp.tech) e.setAttribute('data-tech', sp.tech);
  this.el = e; this.place(); this.L = []; this.last = null; this.ph = 0; this.i = 0; this.p = 0; this.wt = 0; this.o = 0; this.q = []; this.it = null;
  this.bp = -1; this.li = 0; this.ci = 0; this.done = []; this.fr = 0; this.acc = 0; this.cu = false; this.idle = false; this.tm = 0;
  if (sp.k === 'frames') this.L = sp.lines.map(fill);
  /* code con varios archivos (sp.files): rota entre ellos, empezando por uno al azar */
  this.fi = sp.files ? ri(0, sp.files.length - 1) : 0;
}
Blk.prototype.src = function () { return this.sp.files ? this.sp.files[this.fi] : this.sp.lines; };
Blk.prototype.place = function () {
  var g = geo(this.sp.s), e = this.el; this.n = g[3]; this.last = null;
  e.style.left = g[0] + 'px'; e.style.top = g[1] + 'px'; e.style.width = g[2] + 'px'; e.style.height = (g[3] * LH) + 'px';
};
Blk.prototype.step = function (dt) {
  var sp = this.sp, k = this.k, ps = sp.ps || '';
  if (k === 'type') {
    if (this.ph === 0) {
      this.it = this.q.length ? this.q.shift() : sp.items[this.i];
      if (!this.q.length && this.it === sp.items[this.i]) this.i = (this.i + 1) % sp.items.length;
      if (this.idle) this.idle = false; else this.L.push(ps);
      this.ph = 1; this.p = 0; this.cu = true;
    } else if (this.ph === 1) {
      this.p += dt * (20 + ri(0, 10)) * (sp.cps || 1);
      var c = this.it[0], n = Math.min(c.length, Math.floor(this.p));
      this.L[this.L.length - 1] = ps + hlBg(c.slice(0, n), sp.hl || 'cli');
      if (n >= c.length) { this.ph = 2; this.o = 0; this.wt = 0.3; this.cu = false; }
    } else if (this.ph === 2) {
      this.wt -= dt;
      if (this.wt > 0) return;
      var outs = this.it[1];
      if (this.o >= outs.length) { this.ph = 3; this.wt = 1.4 + Math.random() * 2.4; this.L.push(ps); this.idle = true; this.cu = true; return; }
      var o = outs[this.o];
      if (typeof o === 'string') { this.L.push(o); this.o++; this.wt = 0.05 + Math.random() * 0.17; }
      else if (o[0] === 'pause') { this.wt = o[1]; this.o++; }
      else if (o[0] === 'set') { this.L[this.L.length - 1] = o[1]; this.o++; this.wt = 0.05; }
      else {
        if (this.bp < 0) { this.bp = 0; this.L.push(''); }
        this.bp += dt / o[2]; var pr = Math.min(1, this.bp);
        this.L[this.L.length - 1] = bar(o[1], pr, sp.bw || 10);
        if (pr >= 1) { this.bp = -1; this.o++; this.wt = 0.12; }
      }
    } else {
      this.wt -= dt; if (this.wt <= 0) { this.ph = 0; }
    }
    if (this.L.length > this.n * 2) this.L.splice(0, this.L.length - this.n);
  } else if (k === 'code') {
    var lines = this.src(), lang = sp.lang;
    if (this.ph === 1) { this.wt -= dt; if (this.wt <= 0) { if (sp.files) this.fi = (this.fi + 1) % sp.files.length; this.ph = 0; this.li = 0; this.ci = 0; this.done = []; this.fr = 0; } this.compose(); return; }
    var kk = dt * (sp.cps || 28) + this.fr;
    while (kk >= 1 && this.li < lines.length) {
      var ln = lines[this.li];
      if (this.ci === 0) this.ci = /^ */.exec(ln)[0].length;
      if (this.ci >= ln.length) { this.done.push(hlBg(ln, lang)); this.li++; this.ci = 0; kk -= 4; }
      else { this.ci++; kk -= 1; }
    }
    this.fr = kk;
    if (this.li >= lines.length) { this.ph = 1; this.wt = sp.files ? 7 + Math.random() * 3 : 4 + Math.random() * 2; }
    this.compose();
  } else if (k === 'stream') {
    this.acc += dt * sp.rate;
    while (this.acc >= 1) { this.acc -= 1; this.L.push(fill(sp.tpl[ri(0, sp.tpl.length - 1)])); }
    if (this.L.length > this.n * 2) this.L.splice(0, this.L.length - this.n);
  } else if (k === 'frames') {
    this.tm -= dt; if (this.tm <= 0) { this.tm = sp.every; this.L = sp.lines.map(fill); }
  }
};
Blk.prototype.compose = function () {
  var lines = this.src(), out = [], j, d = this.done, num;
  for (j = 0; j < d.length; j++) { num = j + 1; out.push('<dm>' + (num < 10 ? ' ' : '') + num + '</dm> ' + d[j]); }
  if (this.li < lines.length) { num = this.li + 1; out.push('<dm>' + (num < 10 ? ' ' : '') + num + '</dm> ' + hlBg(lines[this.li].slice(0, this.ci), this.sp.lang)); this.cu = true; }
  else this.cu = false;
  this.L = out;
};
Blk.prototype.draw = function (blink) {
  var a = this.L, n = this.n;
  if (a.length > n) a = a.slice(a.length - n);
  var h = a.join('\n');
  if (this.cu && blink) h += '<span class="cu"></span>';
  if (h !== this.last) { this.last = h; this.el.innerHTML = h; stats.draws++; }
};
Blk.prototype.inject = function (cmd, desc, r) {
  if (this.k !== 'type') return;
  var outs = ['<dm># ' + esc(desc) + '</dm>'];
  outs.push(r === 'p' ? '<er>' + I18N.t('fondo.simPeligroso') + '</er>' : r === 'a' ? '<wn>' + I18N.t('fondo.simAtencion') + '</wn> <dm>' + I18N.t('fondo.sinCambios') + '</dm>' : '<ok>exit 0</ok> <dm>' + ri(3, 90) + ' ms</dm>');
  this.q.push([cmd, outs]);
  if (this.ph === 3) this.wt = 0;
};

/* Mi chuleta: mezcla un bloque de cada herramienta presente, cada uno con los colores de su herramienta */
function mineSpecs() {
  var tools = mineTools().filter(function (t) { return BG[t]; });
  if (!tools.length) return BG.mine;
  var slots = ['L1', 'Lc', 'Ld', 'B1', 'B2', 'R'], out = [];
  slots.forEach(function (slot, i) {
    var tool = tools[(i + Math.floor(Math.random() * tools.length)) % tools.length], list = BG[tool], pick = null, j;
    for (j = 0; j < list.length; j++) if (list[j].s === slot) pick = list[j];
    if (!pick) for (j = 0; j < list.length; j++) if (list[j].s.charAt(0) === slot.charAt(0)) pick = list[j];
    if (!pick) pick = list[0];
    var c = {}, k; for (k in pick) c[k] = pick[k];
    c.s = slot; c.tech = tool; out.push(c);
  });
  return out;
}
function Scene(id) {
  var sc = document.createElement('div'); sc.className = 'scene in'; sc.setAttribute('data-tech', id);
  sc.innerHTML = '<div class="sbg"></div><div class="sbk"></div>';
  this.el = sc; this.id = id; this.dead = false;
  this.blocks = (id === 'mine' ? mineSpecs() : BG[id]).map(function (s) { return new Blk(s); });
  var host = sc.lastChild, bs = this.blocks;
  bs.forEach(function (b) { host.appendChild(b.el); });
  var i; for (i = 0; i < 70; i++) bs.forEach(function (b) { b.step(0.12); });
  bs.forEach(function (b) { b.draw(true); });
}
Scene.prototype.step = function (dt, blink) {
  var bs = this.blocks, i;
  for (i = 0; i < bs.length; i++) { bs[i].step(dt); bs[i].draw(blink); }
};
Scene.prototype.react = function (cmd, desc, r) {
  var pri = ['B1', 'B2', 'Lc', 'L1', 'L2'], i, j, b;
  for (i = 0; i < pri.length; i++) for (j = 0; j < this.blocks.length; j++) {
    b = this.blocks[j]; if (b.sp.s === pri[i] && b.k === 'type') { b.inject(cmd, desc, r); return true; }
  }
  return false;
};

var Bg = (function () {
  var host = null, scenes = [], raf = 0, last = 0, speed = 1, first = true, paused = false, off = false;
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var lim = WP.fps > 0 ? 1000 / WP.fps : 0, d = ts - last;
    if (lim && d < lim - 1) return;
    last = ts;
    var dt = Math.min(d / 1000, 0.25) * speed, blink = Math.floor(ts / 500) % 2 === 0, i;
    for (i = 0; i < scenes.length; i++) scenes[i].step(dt, blink);
    stats.frames = (stats.frames || 0) + 1;
  }
  function update() {
    var want = !!host && !off && !WP.paused && !paused && !document.hidden;
    if (want && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!want && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  document.addEventListener('visibilitychange', update);
  WP.hooks.pause = update;
  var api = {
    iniciar: function (el) { host = el; host.setAttribute('data-int', 'med'); update(); },
    tema: function (id) {
      if (!host || !BG[id] && id !== 'mine') return;
      var s = new Scene(id), old = scenes.slice();
      host.appendChild(s.el); scenes.push(s);
      if (first) { first = false; s.el.className = 'scene'; }
      else {
        void s.el.offsetWidth; s.el.className = 'scene';
        old.forEach(function (o) { o.el.className = 'scene out'; });
        setTimeout(function () {
          old.forEach(function (o) { if (o.el.parentNode) o.el.parentNode.removeChild(o.el); var k = scenes.indexOf(o); if (k > -1) scenes.splice(k, 1); });
        }, 460);
      }
      update();
    },
    /* reaccionar(cmd, desc, riesgo): "ejecuta" el comando en el fondo (mejora «fondo que reacciona») */
    reaccionar: function (c, d, r) { var s = scenes[scenes.length - 1]; if (s) s.react(c, d, r); },
    /* intensidad('off'|'low'|'med'|'high'): 'off' tambien para el bucle */
    intensidad: function (v) {
      if (!host) return;
      if (v !== 'off' && v !== 'low' && v !== 'high') v = 'med';
      host.setAttribute('data-int', v); off = v === 'off'; update();
    },
    velocidad: function (v) { speed = v === 'slow' ? 0.5 : v === 'fast' ? 1.6 : 1; },
    /* modo('win'|'wide'|'imm'): recoloca los bloques de codigo segun el tamano de la ventana */
    modo: function (m) { bgMode = m === 'imm' ? 'imm' : 'win'; scenes.forEach(function (s) { s.blocks.forEach(function (b) { b.place(); }); }); },
    pausar: function (v) { paused = !!v; update(); },
    mineHerramientas: function (fn) { mineTools = fn; },
    stats: function () { var n = 0; scenes.forEach(function (s) { n += s.blocks.length; }); return { scenes: scenes.length, blocks: n, draws: stats.draws, frames: stats.frames || 0 }; },
    /* utilidades de resaltado que tambien usa app.js */
    util: { esc: esc, hl: hl, hlCli: hlCli, ri: ri }
  };
  return api;
})();
window.CS_FONDO = Bg;
})();
