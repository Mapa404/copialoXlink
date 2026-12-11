# Copialo X Link

**by Pedilo X Link**

Extensión para Chrome (y Edge, Brave, Dia y otros navegadores basados en Chromium) que guarda los textos que usás seguido. Se usan de dos formas:

- **Con un clic:** se copian y los pegás con **Cmd+V** (Mac) o **Ctrl+V** (Windows).
- **Con un atajo:** escribís `/link` en cualquier campo de texto (WhatsApp Web, Instagram, Gmail…) y al apretar Espacio, Tab o Enter se reemplaza por el texto completo.

Los textos quedan guardados **solo en tu computadora**. No hay cuentas, servidores ni conexión a internet.

---

## Qué hay en la carpeta

```
copialo-x-link/
├── manifest.json          ← la "ficha técnica" de la extensión
├── popup.html             ← la ventanita que se abre al tocar el ícono
├── popup.js               ← lo que hace la ventanita (copiar, buscar, editar…)
├── estilos.css            ← colores y diseño (acá se cambian los colores)
├── datos-iniciales.js     ← los 5 textos de ejemplo (acá se cambian)
├── comun.js               ← funciones compartidas
├── atajos.js              ← hace funcionar los /atajos en cualquier página
├── respaldo.html          ← página para exportar e importar copias
├── respaldo.js            ← lo que hace esa página
├── icons/
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
├── LEEME.md               ← este archivo
└── POLITICA-DE-PRIVACIDAD.md
```

---

## Cómo instalarla (paso a paso)

1. **Descomprimí el archivo** `copialo-x-link.zip`. Te queda una carpeta llamada `copialo-x-link`. Guardala en un lugar donde no la vayas a borrar (por ejemplo, en Documentos). **Si borrás o movés la carpeta, la extensión deja de funcionar.**
2. Abrí Chrome y escribí en la barra de direcciones: `chrome://extensions` y apretá Enter.
   - En Edge: `edge://extensions` · En Brave: `brave://extensions` · En Dia: `chrome://extensions`
3. Arriba a la derecha, activá el interruptor **Modo de desarrollador** (en Edge está abajo a la izquierda).
4. Aparecen botones nuevos arriba. Hacé clic en **Cargar descomprimida**.
5. Elegí la carpeta `copialo-x-link` (la carpeta, no un archivo de adentro) y tocá **Seleccionar**.
6. Listo: aparece la tarjeta de “Copialo X Link”.
7. **Recargá las pestañas que ya tenías abiertas** (WhatsApp Web, Gmail…) para que los atajos empiecen a funcionar ahí.
8. Para tenerla siempre a mano: hacé clic en el ícono de pieza de rompecabezas 🧩 (arriba a la derecha de Chrome) y tocá el pin 📌 al lado de “Copialo X Link”. Ahora el ícono naranja “CX” queda fijo en la barra.

**Si Chrome muestra un aviso** sobre extensiones en modo desarrollador al abrirse, es normal: tocá “Mantener” o cerrá el aviso.

### Cómo se usa

- **Copiar:** tocá el ícono CX y hacé clic en cualquier texto. Aparece “¡Copiado!”. Después pegalo con Cmd+V o Ctrl+V.
- **Buscar:** escribí en la barra de arriba. Si apretás **Enter**, se copia el primer resultado.
- **Atajos en cualquier página:** cada texto puede tener un atajo, por ejemplo `/link`. En cualquier campo de texto (un chat de WhatsApp Web, un mail en Gmail, un DM de Instagram) escribí `/link` y apretá **Espacio, Tab o Enter**: el atajo se reemplaza por el texto completo, con sus saltos de línea y emojis. El Enter que activa el atajo no envía el mensaje: lo revisás y lo mandás con otro Enter. También funciona en el buscador del popup (`/link` + Enter lo copia). Se asigna desde **⋯ → Editar** (campo “Atajo”). Los textos de ejemplo vienen con `/hola`, `/alias`, `/horarios`, `/link` y `/listo`.
- **Abrir con el teclado:** **Cmd+Shift+Y** (Mac) o **Ctrl+Shift+Y** (Windows). Así el flujo completo es: Cmd+Shift+Y → `/link` → Enter → Cmd+V, sin tocar el mouse. Si esa combinación no funciona (otra extensión ya la usa), se cambia en `chrome://extensions/shortcuts`.
- **Filtrar:** tocá una categoría (“Pedidos”, “Pagos”…) o “★ Favoritos”.
- **Categorías:** botón **Categorías** (abajo) o el chip **+ Categoría** al final de los filtros. Ahí podés crear categorías (aunque todavía no tengan textos), renombrarlas ✎, cambiar su orden con las flechas y borrarlas. Si borrás una categoría, sus textos no se borran: quedan sin categoría. Al crear o editar un texto también podés elegir **+ Nueva categoría…** en la lista.
- **Favorito:** tocá la estrella ☆ de un texto y pasa arriba de todo.
- **Editar, mover o borrar:** tocá los tres puntos **⋯** de cada texto.
- **Agregar:** botón **+ Nuevo**. Elegís una categoría de la lista o creás una nueva desde ahí.
- **Copia de seguridad:** abajo, **Exportar** descarga un archivo `.json` con todos los textos. **Importar** abre una pestaña donde elegís ese archivo (sirve para pasar los textos a otra computadora).

### Cómo actualizarla si te paso una versión nueva

Reemplazá los archivos dentro de la misma carpeta, entrá a `chrome://extensions` y tocá la flechita circular ↻ de la tarjeta de Copialo X Link. Después recargá las pestañas abiertas donde uses los atajos. **Tus textos no se pierden.**

> Ojo: si **quitás** la extensión (botón “Quitar”), Chrome borra sus textos. Antes de quitarla, exportá una copia.

---

## Cómo personalizarla para otro cliente

### Cambiar los textos de ejemplo

Abrí `datos-iniciales.js` con cualquier editor de texto (Bloc de notas, TextEdit en modo texto plano, VS Code). Cada texto se ve así:

```js
{
  titulo: 'Alias de pago',
  atajo: 'alias',
  categoria: 'Pagos',
  contenido: 'Podés transferir al alias: [ALIAS]. Cuando lo hagas, mandame el comprobante 🙌'
},
```

- Cambiá lo que está entre comillas simples `' '`.
- Para un **salto de línea** dentro del texto escribí `\n`. Ejemplo: `'Hola!\nTe paso el menú'`.
- Si el texto lleva un apóstrofo (`'`), escribilo como `\'`.
- `atajo` va sin la barra y solo con letras, números, `-` o `_`. No puede repetirse entre dos textos.
- Para que un texto arranque como favorito, agregá `favorito: true`.
- Podés sumar o quitar textos: cada uno va entre `{ }` y separado por una coma.

**Importante:** estos textos solo se cargan **la primera vez** que se instala. Si ya la habías instalado, para ver los nuevos ejemplos tenés que quitar la extensión y volver a cargarla (o importar un archivo con los textos nuevos).

### Cambiar los colores

Abrí `estilos.css`. Al principio están los colores de marca:

```css
--color-principal: #FF5A1F;          /* botones, logo, detalles */
--color-principal-hover: #E8490F;    /* el mismo color, un poco más oscuro */
--texto-sobre-principal: #1A1A1A;    /* texto encima del color principal */
--color-secundario: #1E2A3A;         /* filtro activo, etiquetas, subtítulo */
--texto-sobre-secundario: #FFFFFF;
```

- Reemplazá los códigos hexadecimales (`#…`) por los del cliente.
- **Texto sobre el color principal:** si el color principal es **claro o vivo** (naranja, amarillo, verde claro), dejá el texto oscuro `#1A1A1A`. Si es **oscuro** (azul marino, bordó, negro), cambialo a `#FFFFFF`. Así el texto de los botones se lee bien (contraste accesible).
- **Modo oscuro:** un poco más abajo, dentro de `@media (prefers-color-scheme: dark)`, está otra vez `--color-secundario`. Ahí va una **versión clara** del color secundario, porque sobre fondo oscuro un color oscuro no se ve.

### Cambiar el nombre y los íconos

- **Nombre y descripción:** en `manifest.json` (`name`, `short_name`, `description`) y en `popup.html` / `respaldo.html` (el título y el subtítulo “by Pedilo X Link”).
- **Íconos:** reemplazá los tres PNG de la carpeta `icons/` manteniendo los mismos nombres y tamaños exactos: 16×16, 48×48 y 128×128 píxeles. Si el cliente tiene logo, usá una versión cuadrada y simple; a 16 px se ve muy chico.
- Las iniciales “CX” del encabezado están en `popup.html` y `respaldo.html` (`<span class="marca-logo">CX</span>`).

Después de cualquier cambio: `chrome://extensions` → flechita ↻ en la tarjeta.

---

## Publicarla en la Chrome Web Store

Para que tus clientes la instalen con un clic, sin modo desarrollador:

1. **Cuenta de desarrollador:** se crea en https://chrome.google.com/webstore/devconsole con una cuenta de Google. Tiene un **pago único de USD 5**. Conviene usar un mail del negocio (por ejemplo, de Pedilo X Link) y verificarlo.
2. **Archivo ZIP:** comprimí el **contenido** de la carpeta (que `manifest.json` quede en la raíz del zip, no dentro de una subcarpeta). Podés dejar afuera `LEEME.md` y `POLITICA-DE-PRIVACIDAD.md`.
3. **Ficha de la tienda:**
   - Nombre y descripción corta (hasta 132 caracteres) + descripción larga. Contá qué hace en concreto: “Guarda textos frecuentes y los copia con un clic para pegarlos en WhatsApp Web, Instagram o Gmail”.
   - Categoría sugerida: Productividad / Herramientas.
   - Ícono 128×128 (ya está en `icons/`).
   - **Al menos 1 captura** de 1280×800 o 640×400 px (hasta 5). Ideal: la lista, el “¡Copiado!” y el formulario.
   - Opcional: imagen promocional chica de 440×280 px.
4. **Privacidad (pestaña “Prácticas de privacidad”):**
   - Propósito único: “Guardar textos frecuentes y copiarlos al portapapeles”.
   - Justificación de permisos:
     - `storage`: “Guarda en la computadora del usuario la lista de textos que crea, para que no se pierda al cerrar el navegador”.
     - `clipboardWrite`: “Copia al portapapeles el texto que el usuario elige con un clic, para que lo pegue donde quiera”.
     - Acceso a todos los sitios (script de contenido `atajos.js`): “Cuando el usuario escribe /atajo en un campo de texto de cualquier sitio y aprieta Espacio, Tab o Enter, reemplaza el atajo por el texto que guardó. Solo lee las letras inmediatamente anteriores al cursor en ese momento; no guarda ni envía nada de lo que se escribe”. Al instalarla, Chrome avisa que puede “leer y cambiar los datos de los sitios web”: es por esta función. Esta justificación tiene que ser clara porque es lo que más revisa Google, y la revisión puede tardar más.
   - Uso de datos: marcar que **no recopila** datos del usuario.
   - **URL de política de privacidad:** es obligatoria. Ya está publicada en https://pediporlink.vercel.app/copialo-x-link/privacidad/
5. **Enviar a revisión.** Suele tardar entre unos días y un par de semanas. Una vez aprobada, te dan un link para compartir con los clientes.
6. **Actualizaciones:** subí un número de `version` en `manifest.json` (por ejemplo, 1.0.1) y subí el nuevo ZIP. Los usuarios la reciben solos.

Visibilidad: si solo la van a usar tus clientes, podés publicarla como **“No listada”**: no aparece en las búsquedas, pero se instala con el link.

---

Diseñado por Mapa Bianchi
