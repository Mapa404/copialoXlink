/*
 * TEXTOS PRECARGADOS
 * ------------------
 * Estos textos aparecen solo la primera vez que se instala la extensión.
 * Después, cada persona los puede editar o borrar desde el popup.
 *
 * Para personalizar la extensión para otro cliente, cambiá los textos de abajo.
 * Cada texto tiene:
 *   titulo:    nombre corto que se ve en la lista
 *   categoria: grupo para filtrar (puede quedar vacío: '')
 *   contenido: el texto completo que se copia. Para un salto de línea usá \n
 *   atajo:     palabra para buscarlo rápido escribiendo /palabra (opcional,
 *              solo letras, números, - y _; sin la barra)
 *   favorito:  true para que aparezca arriba de todo (opcional)
 */
const TEXTOS_INICIALES = [
  {
    titulo: 'Saludo',
    atajo: 'hola',
    categoria: 'Atención',
    contenido: '¡Hola! Gracias por escribir a [nombre del negocio]. ¿En qué te puedo ayudar?'
  },
  {
    titulo: 'Alias de pago',
    atajo: 'alias',
    categoria: 'Pagos',
    contenido: 'Podés transferir al alias: [ALIAS]. Cuando lo hagas, mandame el comprobante 🙌'
  },
  {
    titulo: 'Horarios',
    atajo: 'horarios',
    categoria: 'Horarios',
    contenido: 'Atendemos de lunes a viernes de 9 a 18 hs y sábados de 10 a 14 hs.'
  },
  {
    titulo: 'Link de pedidos',
    atajo: 'link',
    categoria: 'Pedidos',
    contenido: 'Podés hacer tu pedido acá: [LINK]'
  },
  {
    titulo: 'Pedido confirmado',
    atajo: 'listo',
    categoria: 'Pedidos',
    contenido: '¡Listo! Tu pedido está confirmado. Te aviso cuando salga 🚚'
  }
];
