/* Copialo X Link — lógica del popup */

const TODAS = '__todas';
const FAVORITOS = '__favoritos';

const estado = {
  textos: [],
  busqueda: '',
  categoria: TODAS,
  editandoId: null
};

const $ = (selector) => document.querySelector(selector);
const el = {
  vistaLista: $('#vista-lista'),
  vistaForm: $('#vista-form'),
  pie: $('#pie'),
  btnNuevo: $('#btn-nuevo'),
  buscador: $('#buscador'),
  pista: $('#pista'),
  filtros: $('#filtros'),
  lista: $('#lista'),
  vacio: $('#vacio'),
  aviso: $('#aviso'),
  form: $('#form-texto'),
  formTitulo: $('#form-titulo'),
  campoTitulo: $('#campo-titulo'),
  campoAtajo: $('#campo-atajo'),
  campoCategoria: $('#campo-categoria'),
  campoContenido: $('#campo-contenido'),
  campoFavorito: $('#campo-favorito'),
  formError: $('#form-error'),
  listaCategorias: $('#lista-categorias'),
  dialogo: $('#dialogo-borrar'),
  dialogoTexto: $('#dialogo-texto')
};

const ICONOS = {
  estrella: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  mas: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>',
  copiar: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>',
  ok: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
};

/* ---------- Utilidades ---------- */

function normalizar(texto) {
  return (texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function categoriasExistentes() {
  const conjunto = new Set(estado.textos.map((t) => t.categoria).filter(Boolean));
  return [...conjunto].sort((a, b) => a.localeCompare(b, 'es'));
}

function esBusquedaPorAtajo() {
  return estado.busqueda.trim().startsWith('/');
}

function textosVisibles() {
  const consulta = normalizar(estado.busqueda.trim());

  // Búsqueda por atajo: "/li" muestra los textos cuyo atajo empieza con "li";
  // el atajo exacto queda primero.
  if (esBusquedaPorAtajo()) {
    const atajo = normalizarAtajo(consulta);
    return ordenarTextos(estado.textos)
      .filter((t) => t.atajo && t.atajo.startsWith(atajo))
      .sort((a, b) => Number(b.atajo === atajo) - Number(a.atajo === atajo));
  }

  return ordenarTextos(estado.textos).filter((t) => {
    if (estado.categoria === FAVORITOS && !t.favorito) return false;
    if (estado.categoria !== TODAS && estado.categoria !== FAVORITOS && t.categoria !== estado.categoria) return false;
    if (!consulta) return true;
    return normalizar(t.titulo).includes(consulta) || normalizar(t.contenido).includes(consulta) ||
      (t.atajo && t.atajo.includes(normalizarAtajo(consulta)));
  });
}

async function guardar() {
  try {
    await guardarTextos(estado.textos);
  } catch (error) {
    console.error(error);
    mostrarAviso('No se pudo guardar. Probá de nuevo.', true);
  }
}

let temporizadorAviso;
function mostrarAviso(mensaje, esError = false) {
  clearTimeout(temporizadorAviso);
  el.aviso.textContent = mensaje;
  el.aviso.classList.toggle('aviso-error', esError);
  el.aviso.classList.add('visible');
  temporizadorAviso = setTimeout(() => el.aviso.classList.remove('visible'), 1600);
}

/* ---------- Copiar ---------- */

async function copiarAlPortapapeles(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch (error) {
    // Plan B por si el navegador bloquea el método moderno
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

async function copiar(texto, tarjeta) {
  const ok = await copiarAlPortapapeles(texto.contenido);
  if (!ok) {
    mostrarAviso('No se pudo copiar. Probá de nuevo.', true);
    return;
  }
  mostrarAviso('¡Copiado!');
  if (tarjeta) {
    tarjeta.classList.add('copiada');
    const icono = tarjeta.querySelector('.tarjeta-estado');
    if (icono) icono.innerHTML = ICONOS.ok;
    setTimeout(() => {
      tarjeta.classList.remove('copiada');
      if (icono) icono.innerHTML = ICONOS.copiar;
    }, 1500);
  }
}

/* ---------- Menú de opciones de cada texto ---------- */

let menuAbierto = null;

function cerrarMenu(devolverFoco = false) {
  if (!menuAbierto) return;
  const { menu, disparador } = menuAbierto;
  menu.hidden = true;
  disparador.setAttribute('aria-expanded', 'false');
  menuAbierto = null;
  if (devolverFoco) disparador.focus();
}

function abrirMenu(menu, disparador) {
  cerrarMenu();
  menu.hidden = false;
  disparador.setAttribute('aria-expanded', 'true');
  const caja = disparador.getBoundingClientRect();
  const alto = menu.offsetHeight;
  let arriba = caja.bottom + 4;
  if (arriba + alto > window.innerHeight - 8) arriba = Math.max(8, caja.top - alto - 4);
  menu.style.top = `${arriba}px`;
  menu.style.right = `${window.innerWidth - caja.right}px`;
  menuAbierto = { menu, disparador };
  const primero = menu.querySelector('button:not(:disabled)');
  if (primero) primero.focus();
}

function manejarTecladoMenu(evento, menu) {
  const opciones = [...menu.querySelectorAll('button:not(:disabled)')];
  const indice = opciones.indexOf(document.activeElement);
  if (evento.key === 'ArrowDown') {
    evento.preventDefault();
    opciones[(indice + 1) % opciones.length].focus();
  } else if (evento.key === 'ArrowUp') {
    evento.preventDefault();
    opciones[(indice - 1 + opciones.length) % opciones.length].focus();
  } else if (evento.key === 'Escape') {
    evento.preventDefault();
    evento.stopPropagation();
    cerrarMenu(true);
  } else if (evento.key === 'Tab') {
    cerrarMenu();
  }
}

/* ---------- Dibujar la pantalla ---------- */

function renderFiltros() {
  const categorias = categoriasExistentes();
  const hayFavoritos = estado.textos.some((t) => t.favorito);

  if (estado.categoria === FAVORITOS && !hayFavoritos) estado.categoria = TODAS;
  if (![TODAS, FAVORITOS].includes(estado.categoria) && !categorias.includes(estado.categoria)) estado.categoria = TODAS;

  const opciones = [{ valor: TODAS, etiqueta: 'Todas' }];
  if (hayFavoritos) opciones.push({ valor: FAVORITOS, etiqueta: '★ Favoritos' });
  categorias.forEach((c) => opciones.push({ valor: c, etiqueta: c }));

  el.filtros.replaceChildren(...opciones.map((opcion) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'chip';
    boton.textContent = opcion.etiqueta;
    boton.setAttribute('aria-pressed', String(opcion.valor === estado.categoria));
    boton.addEventListener('click', () => {
      estado.categoria = opcion.valor;
      render();
    });
    return boton;
  }));
  el.filtros.hidden = opciones.length <= 1;
}

function crearBotonMenu(etiqueta, accion, { deshabilitado = false, peligro = false } = {}) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.setAttribute('role', 'menuitem');
  boton.className = peligro ? 'menu-opcion menu-peligro' : 'menu-opcion';
  boton.textContent = etiqueta;
  boton.disabled = deshabilitado;
  boton.addEventListener('click', (evento) => {
    evento.stopPropagation();
    cerrarMenu();
    accion();
  });
  return boton;
}

function crearTarjeta(texto, visibles, indice) {
  const item = document.createElement('li');
  item.className = 'tarjeta';
  item.dataset.id = texto.id;

  // Botón principal: copia el texto
  const copiarBtn = document.createElement('button');
  copiarBtn.type = 'button';
  copiarBtn.className = 'tarjeta-copiar';
  copiarBtn.title = `Copiar «${texto.titulo}»`;

  const cabecera = document.createElement('span');
  cabecera.className = 'tarjeta-cabecera';
  const titulo = document.createElement('span');
  titulo.className = 'tarjeta-titulo';
  titulo.textContent = texto.titulo;
  cabecera.append(titulo);
  if (texto.atajo) {
    const atajo = document.createElement('span');
    atajo.className = 'atajo';
    atajo.textContent = `/${texto.atajo}`;
    cabecera.append(atajo);
  }
  if (texto.categoria) {
    const etiqueta = document.createElement('span');
    etiqueta.className = 'etiqueta';
    etiqueta.textContent = texto.categoria;
    cabecera.append(etiqueta);
  }

  const vista = document.createElement('span');
  vista.className = 'tarjeta-vista';
  vista.textContent = texto.contenido;

  const icono = document.createElement('span');
  icono.className = 'tarjeta-estado';
  icono.setAttribute('aria-hidden', 'true');
  icono.innerHTML = ICONOS.copiar;

  copiarBtn.append(cabecera, vista, icono);
  copiarBtn.addEventListener('click', () => copiar(texto, item));

  // Acciones: favorito y menú
  const acciones = document.createElement('div');
  acciones.className = 'tarjeta-acciones';

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  favBtn.className = 'icono-btn btn-fav';
  favBtn.innerHTML = ICONOS.estrella;
  favBtn.setAttribute('aria-pressed', String(texto.favorito));
  favBtn.setAttribute('aria-label', `Favorito: ${texto.titulo}`);
  favBtn.title = texto.favorito ? 'Quitar de favoritos' : 'Marcar como favorito';
  favBtn.addEventListener('click', () => alternarFavorito(texto.id));

  const masBtn = document.createElement('button');
  masBtn.type = 'button';
  masBtn.className = 'icono-btn btn-mas';
  masBtn.innerHTML = ICONOS.mas;
  masBtn.setAttribute('aria-label', `Más opciones para ${texto.titulo}`);
  masBtn.setAttribute('aria-haspopup', 'menu');
  masBtn.setAttribute('aria-expanded', 'false');
  masBtn.title = 'Editar, mover o borrar';

  const anterior = visibles[indice - 1];
  const siguiente = visibles[indice + 1];
  const puedeSubir = Boolean(anterior && anterior.favorito === texto.favorito);
  const puedeBajar = Boolean(siguiente && siguiente.favorito === texto.favorito);

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', `Opciones para ${texto.titulo}`);
  menu.hidden = true;
  menu.append(
    crearBotonMenu('Editar', () => abrirFormulario(texto.id)),
    crearBotonMenu('Mover arriba', () => mover(texto.id, -1), { deshabilitado: !puedeSubir }),
    crearBotonMenu('Mover abajo', () => mover(texto.id, 1), { deshabilitado: !puedeBajar }),
    crearBotonMenu('Borrar', () => confirmarBorrado(texto.id), { peligro: true })
  );
  menu.addEventListener('keydown', (evento) => manejarTecladoMenu(evento, menu));

  masBtn.addEventListener('click', (evento) => {
    evento.stopPropagation();
    if (menuAbierto && menuAbierto.menu === menu) cerrarMenu();
    else abrirMenu(menu, masBtn);
  });

  acciones.append(favBtn, masBtn, menu);
  item.append(copiarBtn, acciones);
  return item;
}

function renderLista() {
  const visibles = textosVisibles();
  el.lista.replaceChildren(...visibles.map((t, i) => crearTarjeta(t, visibles, i)));

  if (estado.textos.length === 0) {
    el.vacio.textContent = 'Todavía no tenés textos guardados. Tocá «Nuevo» para agregar el primero.';
    el.vacio.hidden = false;
  } else if (visibles.length === 0) {
    el.vacio.textContent = esBusquedaPorAtajo()
      ? `No hay ningún texto con el atajo «${estado.busqueda.trim()}». Podés asignarlo desde ⋯ → Editar.`
      : estado.busqueda.trim()
      ? `No hay textos que coincidan con «${estado.busqueda.trim()}».`
      : 'No hay textos en esta categoría.';
    el.vacio.hidden = false;
  } else {
    el.vacio.hidden = true;
  }
}

function renderPista() {
  const consulta = estado.busqueda.trim();
  const primero = consulta ? textosVisibles()[0] : null;
  el.pista.replaceChildren();
  if (!primero) return;
  const tecla = document.createElement('kbd');
  tecla.textContent = 'Enter';
  el.pista.append(tecla, ` para copiar «${primero.titulo}»`);
}

function render() {
  cerrarMenu();
  renderFiltros();
  renderLista();
  renderPista();
}

/* ---------- Acciones ---------- */

async function alternarFavorito(id) {
  const texto = estado.textos.find((t) => t.id === id);
  if (!texto) return;
  texto.favorito = !texto.favorito;
  await guardar();
  render();
  enfocar(id, '.btn-fav');
  mostrarAviso(texto.favorito ? 'Agregado a favoritos' : 'Quitado de favoritos');
}

async function mover(id, direccion) {
  const visibles = textosVisibles();
  const indice = visibles.findIndex((t) => t.id === id);
  const actual = visibles[indice];
  const vecino = visibles[indice + direccion];
  if (!actual || !vecino || vecino.favorito !== actual.favorito) return;
  [actual.orden, vecino.orden] = [vecino.orden, actual.orden];
  renumerar(estado.textos);
  await guardar();
  render();
  enfocar(id, '.btn-mas');
}

function enfocar(id, selector) {
  const tarjeta = el.lista.querySelector(`[data-id="${CSS.escape(id)}"]`);
  const objetivo = tarjeta && tarjeta.querySelector(selector);
  if (objetivo) {
    objetivo.focus();
    tarjeta.scrollIntoView({ block: 'nearest' });
  }
}

function confirmarBorrado(id) {
  const texto = estado.textos.find((t) => t.id === id);
  if (!texto) return;
  el.dialogoTexto.textContent = `Vas a borrar «${texto.titulo}». Esta acción no se puede deshacer.`;
  el.dialogo.returnValue = '';
  el.dialogo.addEventListener('close', async () => {
    if (el.dialogo.returnValue !== 'borrar') {
      enfocar(id, '.btn-mas');
      return;
    }
    estado.textos = estado.textos.filter((t) => t.id !== id);
    renumerar(estado.textos);
    await guardar();
    render();
    el.buscador.focus();
    mostrarAviso('Texto borrado');
  }, { once: true });
  el.dialogo.showModal();
}

/* ---------- Formulario ---------- */

function mostrarVista(vista) {
  const esForm = vista === 'form';
  el.vistaLista.hidden = esForm;
  el.vistaForm.hidden = !esForm;
  el.pie.hidden = esForm;
  el.btnNuevo.hidden = esForm;
  el.aviso.classList.remove('visible');
}

function abrirFormulario(id = null) {
  estado.editandoId = id;
  const texto = id ? estado.textos.find((t) => t.id === id) : null;

  el.formTitulo.textContent = texto ? 'Editar texto' : 'Nuevo texto';
  el.campoTitulo.value = texto ? texto.titulo : '';
  el.campoAtajo.value = texto ? (texto.atajo || '') : '';
  el.campoCategoria.value = texto ? texto.categoria : (![TODAS, FAVORITOS].includes(estado.categoria) ? estado.categoria : '');
  el.campoContenido.value = texto ? texto.contenido : '';
  el.campoFavorito.checked = texto ? texto.favorito : false;
  el.formError.hidden = true;
  el.campoTitulo.removeAttribute('aria-invalid');
  el.campoContenido.removeAttribute('aria-invalid');
  el.campoAtajo.removeAttribute('aria-invalid');

  el.listaCategorias.replaceChildren(...categoriasExistentes().map((c) => {
    const opcion = document.createElement('option');
    opcion.value = c;
    return opcion;
  }));

  mostrarVista('form');
  el.campoTitulo.focus();
}

function cerrarFormulario() {
  const id = estado.editandoId;
  estado.editandoId = null;
  mostrarVista('lista');
  if (id) enfocar(id, '.btn-mas');
  else el.buscador.focus();
}

async function enviarFormulario(evento) {
  evento.preventDefault();
  const titulo = el.campoTitulo.value.trim();
  const contenido = el.campoContenido.value;
  const categoria = el.campoCategoria.value.trim();
  const favorito = el.campoFavorito.checked;
  const atajoEscrito = el.campoAtajo.value.trim().replace(/^\/+/, '');
  const atajo = normalizarAtajo(atajoEscrito);
  const atajoRepetido = atajo && estado.textos.find((t) => t.atajo === atajo && t.id !== estado.editandoId);

  let error = '';
  let campoConError = null;
  if (!titulo) {
    error = 'Poné un título para el texto.';
    campoConError = el.campoTitulo;
  } else if (atajoEscrito && !atajo) {
    error = 'El atajo tiene que tener al menos una letra o un número.';
    campoConError = el.campoAtajo;
  } else if (atajoRepetido) {
    error = `El atajo /${atajo} ya lo usa «${atajoRepetido.titulo}». Elegí otro.`;
    campoConError = el.campoAtajo;
  } else if (!contenido.trim()) {
    error = 'Escribí el texto que querés copiar.';
    campoConError = el.campoContenido;
  }

  [el.campoTitulo, el.campoAtajo, el.campoContenido].forEach((c) => c.toggleAttribute('aria-invalid', c === campoConError));
  if (error) {
    el.formError.textContent = error;
    el.formError.hidden = false;
    campoConError.focus();
    return;
  }

  let id = estado.editandoId;
  if (id) {
    const texto = estado.textos.find((t) => t.id === id);
    Object.assign(texto, { titulo, atajo, contenido, categoria, favorito });
  } else {
    id = crearId();
    // Los textos nuevos aparecen primero en su grupo
    const minimo = estado.textos.reduce((min, t) => Math.min(min, t.orden), 0);
    estado.textos.push({ id, titulo, atajo, contenido, categoria, favorito, orden: minimo - 1 });
    renumerar(estado.textos);
    estado.busqueda = '';
    el.buscador.value = '';
    estado.categoria = TODAS;
  }

  await guardar();
  const eraEdicion = Boolean(estado.editandoId);
  estado.editandoId = null;
  mostrarVista('lista');
  render();
  enfocar(id, '.tarjeta-copiar');
  mostrarAviso(eraEdicion ? 'Cambios guardados' : 'Texto guardado');
}

/* ---------- Eventos generales ---------- */

el.btnNuevo.addEventListener('click', () => abrirFormulario());
$('#btn-cancelar').addEventListener('click', cerrarFormulario);
el.form.addEventListener('submit', enviarFormulario);
el.campoAtajo.addEventListener('blur', () => {
  const limpio = normalizarAtajo(el.campoAtajo.value);
  if (limpio) el.campoAtajo.value = limpio;
});

el.buscador.addEventListener('input', () => {
  estado.busqueda = el.buscador.value;
  renderLista();
  renderPista();
});

// Enter en el buscador copia el primer resultado
el.buscador.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Enter') return;
  const primero = textosVisibles()[0];
  if (!primero) return;
  evento.preventDefault();
  copiar(primero, el.lista.querySelector(`[data-id="${CSS.escape(primero.id)}"]`));
});

el.vistaForm.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarFormulario();
  }
});

document.addEventListener('click', (evento) => {
  if (menuAbierto && !menuAbierto.menu.contains(evento.target)) cerrarMenu();
});
el.lista.addEventListener('scroll', () => cerrarMenu());

$('#btn-exportar').addEventListener('click', () => {
  if (estado.textos.length === 0) {
    mostrarAviso('No hay textos para exportar', true);
    return;
  }
  descargarCopia(estado.textos);
  mostrarAviso('Copia descargada');
});

// Importar se hace en una pestaña aparte: en algunos sistemas el popup
// se cierra al abrir el selector de archivos y se perdería la importación.
$('#btn-importar').addEventListener('click', async () => {
  await chrome.tabs.create({ url: chrome.runtime.getURL('respaldo.html') });
  window.close();
});

/* ---------- Inicio ---------- */

(async () => {
  try {
    estado.textos = await leerTextos();
  } catch (error) {
    console.error(error);
    mostrarAviso('No se pudieron cargar los textos', true);
  }
  render();
})();
