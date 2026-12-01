/* ============================================================================
   FRACTAL — Configuración editable
   Todo lo que cambia sin tocar el diseño vive aquí.

   Importante: de este archivo el sitio solo LEE cinco datos — email, whatsapp,
   whatsappTexto, whatsappMensaje, instagramUsuario, instagram y origen. Son los
   que viajan al HTML por los atributos data-cfg / data-cfg-href. El resto queda
   abajo como referencia escrita y está marcado como tal.
   ========================================================================== */
window.FRACTAL_CONFIG = {

  /* --- Contacto y redes  (esto sí se lee y se pinta en la página) --- */
  email:     'contacto@fractalfoods.com.mx',
  whatsapp:  '525526669258',           // lada país + número, sin + ni espacios
  whatsappTexto: '+52 55 2666 9258',   // como se muestra en pantalla
  whatsappMensaje: 'Hola, los contacto desde el sitio de Fractal. Me interesa Miel de Origen.',
  instagramUsuario: '@fractal.foods',
  instagram: 'https://instagram.com/fractal.foods',

  /* --- Producto --- */
  origen:  'Campeche, México',         // se lee: aparece en la ficha y en el sello de certificaciones
                                       // ⚠️ PENDIENTE: confirmar si hay región o apiario más específico

  /* --- Referencia, no se lee ---------------------------------------------
     Quedan anotados porque son los datos canónicos de la marca, pero ningún
     script los consume: en el HTML las direcciones van escritas directas.
  --------------------------------------------------------------------- */
  sitio:  'https://fractalfoods.com.mx',          // dominio canónico, el que sirve Vercel hoy.
                                                 // Sin «www»: ese subdominio existe en el DNS pero el
                                                 // certificado TLS no lo cubre todavía (ver DESPLIEGUE-VERCEL.txt).
  tienda: 'https://fractalfoods.store/productos/' // tienda en línea; ahí viven los precios y el inventario
};
