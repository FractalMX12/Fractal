/* ============================================================================
   FRACTAL — Configuración editable
   Todo lo que cambia sin tocar el diseño vive aquí.
   ========================================================================== */
window.FRACTAL_CONFIG = {

  /* --- Contacto y redes --- */
  email:     'contacto@fractalfoods.com.mx',
  whatsapp:  '525526669258',           // lada país + número, sin + ni espacios
  whatsappTexto: '+52 55 2666 9258',   // como se muestra en pantalla
  whatsappMensaje: 'Hola, los contacto desde el sitio de Fractal. Me interesa Miel de Origen.',
  instagramUsuario: '@fractal.foods',
  instagram: 'https://instagram.com/fractal.foods',
  sitio:     'https://www.fractalmieldeorigen.com',   // ⚠️ PENDIENTE: confirmar dominio

  /* --- Producto  ⚠️ PENDIENTE: confirmar precio y región exacta --- */
  origen:  'Campeche, México',
  precio:  null,                       // ej. 480  → se muestra si se define
  moneda:  'MXN',

  /* --- Destino de los formularios ---------------------------------------
     Mientras no haya backend, los formularios abren el cliente de correo.
     Opciones:
       'mailto'  → abre correo con los datos prellenados (default)
       'endpoint'→ hace POST al valor de formEndpoint (Formspree, Basin, etc.)
       'shopify' → alta de contacto en Shopify (requiere shopify.* configurado)
  --------------------------------------------------------------------- */
  formMode: 'mailto',
  formEndpoint: '',

  /* --- Shopify (para cuando se conecte el e-commerce) --------------------
     Solo hay que llenar esto y poner shopify.enabled = true.
     El dominio y el token se sacan de:
       Shopify admin → Settings → Apps → Develop apps → Storefront API
     Nunca pongas aquí el Admin API token: solo el Storefront (público).
  --------------------------------------------------------------------- */
  shopify: {
    enabled:  false,
    domain:   '',                      // 'fractal-miel.myshopify.com'
    token:    '',                      // Storefront API access token (público)
    apiVersion: '2025-07',
    productHandle: 'miel-de-origen-400g',
    variantId: ''                      // gid://shopify/ProductVariant/000000
  }
};
