/* ===== desplazar arrastrando =====
 * En Wallpaper Engine no llega la rueda del ratón, pero sí el botón pulsado con el ratón en movimiento.
 * CS_ARRASTRE.instalar(lista): pulsar y arrastrar en vertical sobre la lista mueve su scrollTop (como en el móvil).
 * - Hasta UMBRAL px de movimiento es un clic normal; al pasarlo empieza el arrastre.
 * - Si hubo arrastre, el click que lanza el navegador al soltar se anula (captura + stopPropagation + preventDefault).
 * - No arranca sobre inputs, textarea o select, ni sobre la barra de desplazamiento nativa (esa ya se arrastra sola).
 * - Se prueba en scripts/tests/arrastre.test.js con un DOM falso. */
(function () {
'use strict';
var UMBRAL = 5;

function instalar(lista, doc) {
  doc = doc || document;
  var est = null;   /* { y0, top0, esc, activo } mientras hay botón pulsado */

  /* escala visual de la lista (la ventana se escala con --k): píxeles de pantalla por píxel de CSS */
  function escala() {
    var r = lista.getBoundingClientRect ? lista.getBoundingClientRect() : null;
    var e = r && lista.offsetWidth ? r.width / lista.offsetWidth : 1;
    return e > 0 ? e : 1;
  }
  function esFormulario(t) {
    return !!(t && t.closest && t.closest('input,textarea,select,button'));
  }
  function enBarra(ev) {
    var r = lista.getBoundingClientRect ? lista.getBoundingClientRect() : null;
    if (!r || typeof lista.clientWidth !== 'number') return false;
    return ev.clientX - r.left >= lista.clientWidth * escala();
  }

  lista.addEventListener('mousedown', function (ev) {
    if (ev.button !== 0 || esFormulario(ev.target) || enBarra(ev)) return;
    est = { y0: ev.clientY, top0: lista.scrollTop, esc: escala(), activo: false };
  });
  /* sin ev.buttons: no está comprobado que Wallpaper Engine lo rellene; el arrastre acaba con mouseup o al perder el foco */
  function cancelar() { est = null; lista.classList.remove('arrastrando'); }
  if (doc.defaultView && doc.defaultView.addEventListener) doc.defaultView.addEventListener('blur', cancelar);
  (doc.documentElement || doc).addEventListener('mouseleave', cancelar);   /* soltar fuera de la ventana */
  doc.addEventListener('mousemove', function (ev) {
    if (!est) return;
    var dy = ev.clientY - est.y0;
    if (!est.activo) {
      if (Math.abs(dy) <= UMBRAL) return;
      est.activo = true;
      lista.classList.add('arrastrando');
    }
    lista.scrollTop = est.top0 - dy / est.esc;
    if (ev.preventDefault) ev.preventDefault();   /* sin selección de texto */
  });
  doc.addEventListener('mouseup', function () {
    var e = est; est = null;
    if (!e || !e.activo) return;
    lista.classList.remove('arrastrando');
    /* el click de después del arrastre no debe copiar ni marcar nada; si no llega a haber click, se retira solo */
    function tragar(c) { c.stopPropagation(); c.preventDefault(); }
    doc.addEventListener('click', tragar, true);
    setTimeout(function () { doc.removeEventListener('click', tragar, true); }, 0);
  });
  doc.addEventListener('selectstart', function (ev) { if (est && est.activo && ev.preventDefault) ev.preventDefault(); });
}

window.CS_ARRASTRE = { instalar: instalar, UMBRAL: UMBRAL };
})();
