/*
 * Funciones compartidas entre el popup y la página de copias de seguridad.
 * Los datos se guardan solo en esta computadora (chrome.storage.local).
 */
const CLAVE_TEXTOS = 'textos';
const CLAVE_CATEGORIAS = 'categorias';
const LIMITE_TITULO = 60;
const LIMITE_CATEGORIA = 40;
const LIMITE_ATAJO = 20;

/* Atajo: sin barra, en minúsculas, sin tildes ni espacios. "/Envío Gratis" → "envio-gratis" */
function normalizarAtajo(texto) {
  return (texto || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim()
    .replace(/^\/+/, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, LIMITE_ATAJO);
}

function crearId() {
  if (self.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/* Devuelve un texto válido y limpio, o null si le falta título o contenido. */
function limpiarTexto(dato, orden) {
  if (!dato || typeof dato !== 'object') return null;
  const titulo = typeof dato.titulo === 'string' ? dato.titulo.trim().slice(0, LIMITE_TITULO) : '';
  const contenido = typeof dato.contenido === 'string' ? dato.contenido : '';
  if (!titulo || !contenido.trim()) return null;
  return {
    id: crearId(),
    titulo,
    contenido, // se guarda tal cual: respeta saltos de línea y emojis
    categoria: typeof dato.categoria === 'string' ? dato.categoria.trim().slice(0, LIMITE_CATEGORIA) : '',
    atajo: normalizarAtajo(typeof dato.atajo === 'string' ? dato.atajo : ''),
    favorito: dato.favorito === true,
    orden
  };
}

/* Quita atajos repetidos: si dos textos tienen el mismo, se queda el primero. */
function quitarAtajosRepetidos(lista) {
  const usados = new Set();
  lista.forEach((t) => {
    if (!t.atajo) return;
    if (usados.has(t.atajo)) t.atajo = '';
    else usados.add(t.atajo);
  });
  return lista;
}

/* Favoritos primero; dentro de cada grupo, según el orden elegido. */
function ordenarTextos(lista) {
  return [...lista].sort((a, b) => (Number(b.favorito) - Number(a.favorito)) || (a.orden - b.orden));
}

/* Vuelve a numerar el orden 0, 1, 2… manteniendo la posición relativa. */
function renumerar(lista) {
  [...lista].sort((a, b) => a.orden - b.orden).forEach((t, i) => { t.orden = i; });
  return lista;
}

async function guardarTextos(lista) {
  await chrome.storage.local.set({ [CLAVE_TEXTOS]: lista });
}

/* Lee los textos. Si es la primera vez, carga los textos de ejemplo. */
async function leerTextos() {
  const datos = await chrome.storage.local.get(CLAVE_TEXTOS);
  if (Array.isArray(datos[CLAVE_TEXTOS])) return datos[CLAVE_TEXTOS];
  const iniciales = quitarAtajosRepetidos(TEXTOS_INICIALES.map((t, i) => limpiarTexto(t, i)).filter(Boolean));
  await guardarTextos(iniciales);
  return iniciales;
}

/* Compara nombres de categoría sin importar mayúsculas ni tildes. */
function mismaCategoria(a, b) {
  const llevar = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  return llevar(a) === llevar(b);
}

/* Devuelve la lista sin repetidos y con todas las categorías que usan los textos. */
function completarCategorias(categorias, textos) {
  const resultado = [];
  const agregar = (nombre) => {
    const limpio = typeof nombre === 'string' ? nombre.trim().slice(0, LIMITE_CATEGORIA) : '';
    if (limpio && !resultado.some((c) => mismaCategoria(c, limpio))) resultado.push(limpio);
  };
  (Array.isArray(categorias) ? categorias : []).forEach(agregar);
  // Las que aparecen en textos pero no en la lista se suman en orden alfabético
  const faltantes = textos.map((t) => t.categoria).filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));
  faltantes.forEach(agregar);
  return resultado;
}

async function guardarCategorias(lista) {
  await chrome.storage.local.set({ [CLAVE_CATEGORIAS]: lista });
}

/* Lee las categorías. La primera vez las arma a partir de los textos guardados. */
async function leerCategorias(textos) {
  const datos = await chrome.storage.local.get(CLAVE_CATEGORIAS);
  const guardadas = datos[CLAVE_CATEGORIAS];
  const lista = completarCategorias(guardadas, textos);
  if (!Array.isArray(guardadas) || lista.length !== guardadas.length) await guardarCategorias(lista);
  return lista;
}

/* Arma el archivo JSON de copia de seguridad y lo descarga. */
function descargarCopia(lista, categorias = []) {
  const fecha = new Date().toISOString().slice(0, 10);
  const contenido = {
    app: 'copialo-x-link',
    version: 2,
    exportado: new Date().toISOString(),
    categorias: completarCategorias(categorias, lista),
    textos: ordenarTextos(lista).map(({ titulo, contenido, categoria, atajo = '', favorito }) => ({ titulo, atajo, contenido, categoria, favorito }))
  };
  const blob = new Blob([JSON.stringify(contenido, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `copialo-x-link-${fecha}.json`;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
