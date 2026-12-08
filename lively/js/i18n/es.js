/* Textos de interfaz en español. El código no lleva cadenas visibles: pide la clave a CS_I18N.t(clave, vars).
 * Los datos de las hojas (comandos, descripciones, avisos) viven en datos/ y no pasan por aquí.
 * Marcadores como {n} se sustituyen con el objeto vars. Si falta una clave devuelve la propia clave
 * y avisa a CS_I18N.falta (app.js lo cuenta como error en el modo de prueba). */
(function () {
'use strict';
var T = {
  /* ventana y cabecera */
  'ui.herramientas': 'Herramientas',
  'ui.subpestanas': 'Subpestañas',
  'tab.mine': 'mi chuleta',
  'tab.mineTitulo': 'Mi chuleta',
  'doc.titulo': '{nombre} - cheat sheets',
  'term.titulo': 'dev@escritorio: ~/hojas/{slug}',
  'feat.label': 'destacado',
  'feat.nada': 'nada que destacar todavía',
  'add.btn': '+ añadir',
  'add.title': 'añadir un comando propio a esta hoja',
  'five.label': 'las 5 de siempre',
  'part.aviso': 'hoja parcial: faltan categorías de esta herramienta.',

  /* filas y chips */
  'risk.s': 'seguro',
  'risk.a': 'atención',
  'risk.p': 'peligroso',
  'chip.noOficial': 'no oficial',
  'chip.propio': 'propio',
  'eq.claude': 'Claude Code: ',
  'eq.codex': ' · Codex: ',
  'eq.gemini': ' · Gemini: ',
  'fila.quitar': 'quitar de mi chuleta',
  'fila.anadir': 'añadir a mi chuleta',
  'fila.editar': 'editar',
  'fila.borrar': 'borrar',
  'fila.confirmar': '¿borrar?',
  'fila.si': 'sí',
  'fila.no': 'no',

  /* mi chuleta */
  'fondo.simPeligroso': 'peligroso: simulado, no se ejecuta',
  'fondo.simAtencion': 'atención: simulado',
  'fondo.sinCambios': '0 cambios',

  'mine.nombre': 'Mi chuleta',
  'mine.slug': 'chuleta',
  'mine.tag': 'Los comandos que has marcado, agrupados por herramienta.',
  'mine.vacio1': '☆ Aún no hay comandos en tu chuleta.',
  'mine.vacio2': 'Pasa el ratón por un comando y pulsa ☆ para añadirlo aquí.',
  'estado.vieja': 'Comprobado hace más de 3 meses: conviene revisarla',
  'mine.seg1': 'mi chuleta',
  'mine.seg2': '{n} comandos',
  'mine.seg3': '{n} herramientas',

  /* comandos propios */
  'own.categoria0': 'Mis comandos',
  'own.tituloNuevo': 'añadir comando',
  'own.tituloEditar': 'editar comando',
  'own.comando': 'comando o atajo',
  'own.queHace': 'qué hace',
  'own.categoria': 'categoría',
  'own.riesgo': 'riesgo',
  'own.guardar': 'guardar',
  'own.cancelar': 'cancelar',
  'toast.copiado': 'copiado',
  'toast.guardado': 'guardado',
  'toast.borrado': 'borrado',
  'toast.exportado': 'exportado',
  'toast.exportadoPortapapeles': 'copiado: pégalo en un archivo .json',
  'toast.importado': '{n} nuevos, {r} repetidos',
  'toast.importadoInv': '{n} nuevos, {r} repetidos, {i} descartados',
  'import.error.json': 'importar: no es un JSON válido',
  'import.error.formato': 'importar: formato no reconocido',
  'import.error.app': 'importar: el archivo no es de cheatsheets',
  'import.error.tipo': 'importar: el archivo no es de comandos propios',
  'import.error.version': 'importar: versión de archivo no admitida',
  'import.error.herramienta': 'importar: hay una herramienta desconocida',
  'import.error.lectura': 'importar: no se pudo leer el archivo',
  'datos.titulo.exp': 'mis comandos · copia este texto (Ctrl+C) y guárdalo en un archivo .json',
  'datos.titulo.imp': 'importar comandos · elige un archivo o pega su contenido',
  'datos.titulo.copy': 'no se pudo copiar solo · copia a mano con Ctrl+C',
  'datos.elegirArchivo': 'elegir archivo',
  'datos.importar': 'importar',
  'datos.cerrar': 'cerrar',
  'datos.pegar': 'pega aquí el contenido del archivo .json',

  /* ajustes */
  'cfg.ajustes': 'ajustes',
  'cfg.ajustesOculta': 'ajustes (barra oculta)',
  'cfg.vista': 'vista',
  'cfg.modo': 'modo',
  'cfg.modo.win': 'ventana',
  'cfg.modo.wide': 'amplia',
  'cfg.modo.imm': 'inmersivo',
  'cfg.texto': 'texto',
  'cfg.texto.menos': 'A−',
  'cfg.texto.mas': 'A+',
  'cfg.texto.menosAria': 'texto más pequeño',
  'cfg.texto.masAria': 'texto más grande',
  'cfg.interlineado': 'interlineado',
  'cfg.interlineado.tight': 'compacto',
  'cfg.interlineado.normal': 'normal',
  'cfg.interlineado.loose': 'amplio',
  'cfg.fondo': 'fondo',
  'cfg.intensidad': 'intensidad',
  'cfg.intensidad.off': 'apagado',
  'cfg.intensidad.low': 'sutil',
  'cfg.intensidad.med': 'medio',
  'cfg.intensidad.high': 'vivo',
  'cfg.velocidad': 'velocidad',
  'cfg.velocidad.slow': 'lenta',
  'cfg.velocidad.normal': 'normal',
  'cfg.velocidad.fast': 'rápida',
  'cfg.crt': 'crt',
  'cfg.otros': 'otros',
  'cfg.margenes': 'márgenes',
  'cfg.vscode': 'barra VS Code',
  'cfg.vscode.blue': 'azul clásica',
  'cfg.vscode.gray': 'gris actual',
  'cfg.misComandos': 'mis comandos',
  'cfg.exportar': 'exportar mis comandos',
  'cfg.importar': 'importar',
  'cfg.mejoras': 'mejoras',
  'cfg.mejoras.abrir': 'abrir mejoras ◂',
  'cfg.ocultarBarra': 'ocultar barra',
  'cfg.ocultarBarra.d': 'deja solo el botón de ajustes, abajo a la derecha',
  'cfg.firma': 'hecho por DonHeri · github.com/DonHeri',
  'cfg.pestanasVisibles': 'pestañas visibles',
  'guides.izq': 'iconos del escritorio',
  'guides.abajo': 'barra de tareas',

  /* mejoras */
  'opt.react': 'fondo que reacciona',
  'opt.react.d': 'al pasar el ratón por un comando, se «ejecuta» abajo en el fondo',
  'opt.copy': 'clic copia el comando',
  'opt.copy.d': 'lo deja en el portapapeles y avisa «copiado»',
  'opt.feat': 'comando destacado',
  'opt.feat.d': 'franja que cambia cada 30 s',
  'opt.typing': 'transición de terminal',
  'opt.typing.d': 'barrido con cursor en vez de fundido',
  'opt.rotate': 'rotación automática',
  'opt.rotate.d': 'sin ratón durante 5 min, pasa a la siguiente pestaña',
  'opt.focus': 'foco de panel',
  'opt.focus.d': 'al pasar por un panel, los demás se apagan',
  'opt.mine': 'mi chuleta',
  'opt.mine.d': 'pasa el ratón por un comando y pulsa ☆; se agrupan en la pestaña ★ mi chuleta',
  'opt.own': 'comandos propios',
  'opt.own.d': 'botón «+ añadir» en cada hoja; se guardan en este equipo'
};
function t(clave, vars) {
  var s = T[clave];
  if (typeof s !== 'string') { if (CS_I18N.falta) CS_I18N.falta(clave); return clave; }
  return vars ? s.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; }) : s;
}
/* rellena los elementos marcados en index.html: data-i18n (texto), data-i18n-title, data-i18n-aria */
function aplicar(raiz) {
  var r = raiz || document, i, els, k;
  els = r.querySelectorAll('[data-i18n]');
  for (i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i18n'));
  els = r.querySelectorAll('[data-i18n-title]');
  for (i = 0; i < els.length; i++) els[i].setAttribute('title', t(els[i].getAttribute('data-i18n-title')));
  els = r.querySelectorAll('[data-i18n-aria]');
  for (i = 0; i < els.length; i++) els[i].setAttribute('aria-label', t(els[i].getAttribute('data-i18n-aria')));
}
var CS_I18N = window.CS_I18N = { t: t, aplicar: aplicar, claves: function () { return Object.keys(T); }, falta: null };
})();
