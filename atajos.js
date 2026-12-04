/*
 * Copialo X Link — atajos en cualquier página
 * ------------------------------------------
 * Si en un campo de texto escribís /atajo y apretás Espacio, Tab o Enter,
 * el atajo se reemplaza por el texto guardado.
 *
 * Privacidad: este script solo mira las últimas letras antes del cursor
 * cuando apretás esas teclas, para ver si escribiste un atajo.
 * No guarda ni envía nada de lo que escribís.
 */
(() => {
  if (window.__copialoXLinkAtajos) return;
  window.__copialoXLinkAtajos = true;

  const TECLAS = new Set([' ', 'Tab', 'Enter']);
  const PATRON = /(?:^|\s)\/([\p{L}\p{N}_-]{1,20})$/u;
  let atajos = new Map();

  function normalizarAtajo(texto) {
    return (texto || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().trim()
      .replace(/^\/+/, '')
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 20);
  }

  function cargar(lista) {
    const mapa = new Map();
    (Array.isArray(lista) ? lista : []).forEach((t) => {
      if (t && t.atajo && typeof t.contenido === 'string') mapa.set(t.atajo, t.contenido);
    });
    atajos = mapa;
  }

  try {
    chrome.storage.local.get('textos').then((datos) => cargar(datos.textos)).catch(() => {});
    chrome.storage.onChanged.addListener((cambios, area) => {
      if (area === 'local' && cambios.textos) cargar(cambios.textos.newValue);
    });
  } catch (error) {
    return; // la extensión se actualizó o se quitó: este script queda inactivo
  }

  function buscarAtajo(textoAntesDelCursor) {
    const coincidencia = textoAntesDelCursor.match(PATRON);
    if (!coincidencia) return null;
    const contenido = atajos.get(normalizarAtajo(coincidencia[1]));
    if (contenido == null) return null;
    return { largo: coincidencia[1].length + 1, contenido }; // +1 por la barra
  }

  /* ---------- <input> y <textarea> ---------- */

  function esCampoDeTexto(el) {
    if (!el || el.disabled || el.readOnly) return false;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName === 'INPUT') return ['text', 'search', ''].includes((el.getAttribute('type') || '').toLowerCase());
    return false;
  }

  function expandirEnCampo(campo) {
    const fin = campo.selectionEnd;
    if (fin == null || campo.selectionStart !== fin) return false;
    const encontrado = buscarAtajo(campo.value.slice(0, fin));
    if (!encontrado) return false;

    const inicio = fin - encontrado.largo;
    // Un <input> no admite saltos de línea: se reemplazan por espacios
    const texto = campo.tagName === 'INPUT'
      ? encontrado.contenido.replace(/\s*\n+\s*/g, ' ')
      : encontrado.contenido;

    campo.setSelectionRange(inicio, fin);
    // insertText avisa a la página del cambio, como si lo hubieras escrito
    if (!document.execCommand('insertText', false, texto)) {
      campo.setRangeText(texto, inicio, fin, 'end');
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    }
    return true;
  }

  /* ---------- Editores enriquecidos (WhatsApp Web, Gmail, Instagram…) ---------- */

  function expandirEnEditable(elemento) {
    const raiz = elemento.getRootNode();
    const seleccion = (raiz && typeof raiz.getSelection === 'function') ? raiz.getSelection() : window.getSelection();
    if (!seleccion || seleccion.rangeCount === 0 || !seleccion.isCollapsed) return false;

    const nodo = seleccion.anchorNode;
    const posicion = seleccion.anchorOffset;
    if (!nodo || nodo.nodeType !== Node.TEXT_NODE) return false;

    const encontrado = buscarAtajo(nodo.textContent.slice(0, posicion));
    if (!encontrado) return false;

    // Seleccionar "/atajo" para reemplazarlo
    const rango = document.createRange();
    rango.setStart(nodo, posicion - encontrado.largo);
    rango.setEnd(nodo, posicion);
    seleccion.removeAllRanges();
    seleccion.addRange(rango);

    // 1.º intento: simular un pegado. Los editores de WhatsApp, Gmail, etc.
    // lo procesan como un Cmd+V y respetan saltos de línea y emojis.
    const datos = new DataTransfer();
    datos.setData('text/plain', encontrado.contenido);
    const pegado = new ClipboardEvent('paste', {
      clipboardData: datos, bubbles: true, cancelable: true, composed: true
    });
    const destino = nodo.parentElement || elemento;
    const elEditorLoProceso = !destino.dispatchEvent(pegado);

    // 2.º intento: escribirlo directamente
    if (!elEditorLoProceso) document.execCommand('insertText', false, encontrado.contenido);
    return true;
  }

  /* ---------- Escucha de teclas ---------- */

  window.addEventListener('keydown', (evento) => {
    if (!TECLAS.has(evento.key) || atajos.size === 0) return;
    if (evento.isComposing || evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey) return;

    const objetivo = evento.composedPath()[0];
    let expandido = false;
    try {
      if (esCampoDeTexto(objetivo)) expandido = expandirEnCampo(objetivo);
      else if (objetivo && objetivo.isContentEditable) expandido = expandirEnEditable(objetivo);
    } catch (error) {
      expandido = false;
    }

    if (expandido) {
      // Evita que la tecla haga lo suyo (por ejemplo, que Enter envíe el mensaje)
      evento.preventDefault();
      evento.stopImmediatePropagation();
    }
  }, true);
})();
