/* Copialo X Link — página de copias de seguridad (exportar / importar) */

const TAMANIO_MAXIMO = 5 * 1024 * 1024; // 5 MB

const campoArchivo = document.getElementById('archivo');
const resultado = document.getElementById('resultado');
const resumen = document.getElementById('resumen');
const dialogo = document.getElementById('dialogo-reemplazar');

function mostrarResultado(mensaje, tipo) {
  resultado.textContent = mensaje;
  resultado.className = `resultado ${tipo}`;
}

async function actualizarResumen() {
  const textos = await leerTextos();
  const cantidad = textos.length;
  resumen.textContent = `Tenés ${cantidad} ${cantidad === 1 ? 'texto guardado' : 'textos guardados'}. ` +
    'Descargá un archivo con todos para guardarlo o pasarlo a otra computadora.';
}

function extraerLista(json) {
  if (Array.isArray(json)) return json;
  if (json && Array.isArray(json.textos)) return json.textos;
  return null;
}

function extraerCategorias(json) {
  return json && Array.isArray(json.categorias) ? json.categorias.filter((c) => typeof c === 'string') : [];
}

function claveDe(texto) {
  return `${texto.titulo.trim().toLowerCase()}\u0000${texto.contenido.trim()}`;
}

function confirmarReemplazo(cantidadActual, cantidadNueva) {
  return new Promise((resolver) => {
    document.getElementById('dialogo-texto').textContent =
      `Se van a borrar tus ${cantidadActual} textos actuales y quedarán los ${cantidadNueva} del archivo. Esta acción no se puede deshacer.`;
    dialogo.returnValue = '';
    dialogo.addEventListener('close', () => resolver(dialogo.returnValue === 'reemplazar'), { once: true });
    dialogo.showModal();
  });
}

document.getElementById('btn-exportar').addEventListener('click', async () => {
  const textos = await leerTextos();
  if (textos.length === 0) {
    mostrarResultado('No hay textos para exportar.', 'error');
    return;
  }
  descargarCopia(textos, await leerCategorias(textos));
});

document.getElementById('btn-importar').addEventListener('click', async () => {
  const archivo = campoArchivo.files[0];
  if (!archivo) {
    mostrarResultado('Primero elegí un archivo .json.', 'error');
    campoArchivo.focus();
    return;
  }
  if (archivo.size > TAMANIO_MAXIMO) {
    mostrarResultado('El archivo es demasiado grande (máximo 5 MB).', 'error');
    return;
  }

  let lista;
  try {
    lista = extraerLista(JSON.parse(await archivo.text()));
  } catch (error) {
    lista = null;
  }
  if (!lista) {
    mostrarResultado('Ese archivo no es una copia válida de Copialo X Link.', 'error');
    return;
  }

  const validos = lista.map((dato, i) => limpiarTexto(dato, i)).filter(Boolean);
  const descartados = lista.length - validos.length;
  if (validos.length === 0) {
    mostrarResultado('El archivo no tiene textos válidos para importar.', 'error');
    return;
  }

  const modo = document.querySelector('input[name="modo"]:checked').value;
  const actuales = await leerTextos();
  const categoriasActuales = await leerCategorias(actuales);
  let categoriasArchivo = [];
  try { categoriasArchivo = extraerCategorias(JSON.parse(await archivo.text())); } catch (error) { categoriasArchivo = []; }
  let final;
  let sumados;

  if (modo === 'reemplazar') {
    if (actuales.length > 0) {
      const confirmado = await confirmarReemplazo(actuales.length, validos.length);
      if (!confirmado) {
        mostrarResultado('No se cambió nada.', '');
        return;
      }
    }
    final = validos.map((t, i) => ({ ...t, orden: i }));
    sumados = validos.length;
  } else {
    const existentes = new Set(actuales.map(claveDe));
    const ultimo = actuales.reduce((max, t) => Math.max(max, t.orden), -1);
    const nuevos = validos
      .filter((t) => {
        const clave = claveDe(t);
        if (existentes.has(clave)) return false;
        existentes.add(clave);
        return true;
      })
      .map((t, i) => ({ ...t, orden: ultimo + 1 + i }));
    final = [...actuales, ...nuevos];
    sumados = nuevos.length;
  }

  try {
    const textosFinales = renumerar(quitarAtajosRepetidos(final));
    // Respeta el nombre exacto de las categorías que ya existían
    const base = modo === 'reemplazar' ? categoriasArchivo : [...categoriasActuales, ...categoriasArchivo];
    const categoriasFinales = completarCategorias(base, textosFinales);
    textosFinales.forEach((t) => {
      const igual = categoriasFinales.find((c) => mismaCategoria(c, t.categoria));
      if (igual) t.categoria = igual;
    });
    await guardarTextos(textosFinales);
    await guardarCategorias(categoriasFinales);
  } catch (error) {
    console.error(error);
    mostrarResultado('No se pudo guardar. Probá de nuevo.', 'error');
    return;
  }

  let mensaje = sumados === 1 ? 'Se importó 1 texto.' : `Se importaron ${sumados} textos.`;
  if (modo === 'agregar' && sumados < validos.length) mensaje += ` ${validos.length - sumados} ya estaban y no se repitieron.`;
  if (descartados > 0) mensaje += ` ${descartados} no tenían título o texto y se omitieron.`;
  mensaje += ' Ya podés cerrar esta pestaña y abrir la extensión.';
  mostrarResultado(mensaje, 'ok');
  campoArchivo.value = '';
  actualizarResumen();
});

actualizarResumen();
