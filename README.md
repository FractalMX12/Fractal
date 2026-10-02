# FRACTAL · Miel de Origen — sitio web

Landing page de marca y producto, construida como sitio estático (HTML + CSS + JS,
sin build step) y preparada para conectarse a Shopify cuando abra el e-commerce.

---

## Cómo verlo

Desde la carpeta `Fractal` (la que contiene `site/`):

```bash
python3 -m http.server 4173 --directory site
```

Y abre <http://localhost:4173>.

No hace falta Node ni instalar nada. Abrir `index.html` con doble clic **no** funciona:
los videos y las fuentes necesitan servirse por HTTP.

---

## Estructura

```
site/
├── index.html                  ← todo el contenido y el copy
├── assets/
│   ├── css/fractal.css         ← sistema de diseño completo (paleta, tipografía, secciones)
│   ├── js/config.js            ← ⭐ datos editables: contacto, redes, precio, Shopify
│   ├── js/fractal.js           ← motor de scroll narrativo, nav, FAQ, formularios
│   ├── fonts/                  ← Cormorant Garamond + Inter (self-hosted, subset latín)
│   ├── img/                    ← fotografía optimizada (WebP + JPG, 3 tamaños)
│   ├── brand/                  ← sello Save the Bees y abeja, en dorado y crema
│   └── video/                  ← hero.mp4 (horizontal) y product.mp4 (vertical) + posters
```

**Lo que vas a querer editar tú:** `assets/js/config.js` para datos, `index.html` para el copy.

---

## Secuencia narrativa (story scrolling)

El sitio está pensado para leerse de corrido, de arriba abajo:

| # | Sección | Qué hace al hacer scroll |
|---|---------|--------------------------|
| 01 | **Hero** | Video horizontal a pantalla completa. El encuadre se desplaza para que el lockup respire a la izquierda. Al bajar, el video se acerca y el logo se disuelve. |
| 02 | **Esencia** | «PUREZA / ORIGEN / EQUILIBRIO» entra línea por línea; la foto hace parallax y el hexágono rota con el scroll. |
| 03 | **Origen** | Escena pegada: el fondo hace crossfade entre cuatro imágenes mientras los cuatro pasos del proceso se van activando. |
| 04 | **El producto** | El video vertical se queda fijo mientras las cinco fichas del producto pasan al lado. Una capa de miel sube dentro del marco conforme avanzas. |
| — | **Packshot** | Botella recortada con puntos interactivos sobre corcho, sello, papel y vidrio. |
| 05 | **Notas de cata** | Las barras del perfil sensorial se llenan al entrar en pantalla. |
| 06 | **Certificaciones** | Franja con los cinco sellos del brand book. |
| 07 | **Save the Bees** | Sello girando lento sobre verde profundo. |
| 08 | **Preguntas** | Acordeón. |
| 09 | **Mayoreo** | CTA principal: formulario para restaurantes, hoteles y tiendas. |
| 10 | **Lista de espera** | Captura de correo + footer. |

**Cómo está hecho el scroll:** no se secuestra el scroll del sistema (la inercia del trackpad
sigue siendo la nativa). Lo que se suaviza es la *respuesta* de los elementos: un solo bucle
`requestAnimationFrame` calcula el progreso de cada sección, lo interpola con un lerp y lo
escribe como variables CSS (`--p`, `--sp`) que el CSS usa para transformar. Es fluido y no
rompe la accesibilidad ni el scroll del teclado.

Todo respeta `prefers-reduced-motion`: si el sistema lo pide, las animaciones se apagan.

---

## Datos pendientes de confirmar

Están marcados con ⚠️ en `assets/js/config.js`:

- **Correo de contacto** — ahora mismo `hola@fractalmieldeorigen.com` (supuesto a partir del dominio del brand book)
- **WhatsApp** — vacío; si lo llenas aparece el enlace en el footer
- **Instagram** — `@fractalmieldeorigen` (tomado del brand book)
- **Origen exacto** — puse «Campeche, México»; si hay región o apiario específico, cámbialo
- **Precio** — sin definir; en cuanto exista, se muestra solo con ponerlo

Y en `index.html`, el copy que escribí a partir del brand book pero **conviene que valides con producción**:
la sección **Origen** (los cuatro pasos), las **Notas de cata** (perfil sensorial y maridajes) y
el dato de **certificación Kosher**.

---

## Conectar Shopify

El diseño ya está preparado. Cuando abran la tienda:

### 1. Sacar las credenciales
En el admin de Shopify: **Settings → Apps and sales channels → Develop apps →
Create an app → Configure Storefront API scopes** y activa
`unauthenticated_read_product_listings` y `unauthenticated_write_checkouts`.
Copia el **Storefront API access token**.

> Es un token público, diseñado para ir en el front. **No** uses aquí el Admin API token.

### 2. Llenar la configuración

```js
// assets/js/config.js
shopify: {
  enabled: true,
  domain:  'fractal-miel.myshopify.com',
  token:   'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  apiVersion: '2025-07',
  productHandle: 'miel-de-origen-400g',
  variantId: 'gid://shopify/ProductVariant/000000'
}
```

### 3. Dos caminos, según qué tan lejos quieran llegar

**a) Rápido — Buy Button / checkout directo.** Basta con mandar al cliente a la URL de
checkout de Shopify:

```
https://<dominio>/cart/<numeroDeVariante>:1
```

Cambias el `href` de los botones «Quiero distribuirla» y listo. Sin carrito propio,
sin más código.

**b) Completo — Storefront API.** Pedir producto, precio e inventario en vivo y armar
el carrito en el sitio:

```js
const r = await fetch(`https://${C.domain}/api/${C.apiVersion}/graphql.json`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Shopify-Storefront-Access-Token': C.token
  },
  body: JSON.stringify({ query: `{
    product(handle: "${C.productHandle}") {
      title
      variants(first: 1) { nodes {
        id
        availableForSale
        price { amount currencyCode }
      } }
    }
  }` })
});
```

Después, `cartCreate` y `cartLinesAdd` para el carrito, y `cart.checkoutUrl` para
mandar al checkout de Shopify (el pago siempre lo procesa Shopify, nunca este sitio).

Los lugares del HTML donde entra el precio ya están marcados con `data-cfg`, así que
no hay que rehacer el diseño.

---

## Link compartible (versión de revisión)

Hay una copia publicada como Artifact privado de Claude, pensada para revisar el sitio
desde el celular sin levantar el servidor:

**<https://claude.ai/code/artifact/c54e9a63-1e30-48fc-9cee-8f409c31d90c>**

Solo la ve quien tenga la cuenta de Claude de Emilio, hasta que se comparta desde el menú
de la propia página. **No se actualiza sola:** el archivo `_preview.html` es una copia de
`index.html` sin las etiquetas `<!doctype>`, `<html>`, `<head>` y `<body>` (el Artifact pone
las suyas). Si cambias `index.html`, hay que regenerarlo y volver a publicar; pídeselo a
Claude en esta conversación y mantiene el mismo link.

Esto es solo para revisar. El sitio de verdad se publica como sigue.

## Publicar

Es un sitio estático: sirve cualquier hosting. **Netlify**, **Vercel** o **Cloudflare Pages**
funcionan arrastrando la carpeta `site/`, con HTTPS y CDN incluidos. Si más adelante se van a
Shopify Hydrogen, la fotografía, las fuentes y el CSS se llevan tal cual.

Antes de publicar, apunten el dominio `fractalmieldeorigen.com` y actualicen `og:image`
en el `<head>` a una URL absoluta, para que los previews de WhatsApp e Instagram carguen bien.

---

## Detalles técnicos

- **Fuentes:** el brand book pide Copperplate Gothic (títulos) y Avenir Next (cuerpo). Ninguna
  es licenciable para web sin costo. Los títulos usan **Cormorant Garamond**, que es el serif de
  alto contraste que el propio brand book usa en «PUREZA ORIGEN EQUILIBRIO» y en el logotipo.
  El cuerpo pide **Avenir Next** primero (existe en cualquier Mac) y cae en **Inter** en el resto,
  que es la tipografía de apoyo que el brand book ya contempla. Van self-hosted y en subset latín:
  ~17 KB cada peso, sin depender de Google Fonts.
- **Imágenes:** WebP + JPG de respaldo, en 1800/1200/760 px. En `assets/img/` quedaron
  fotos procesadas que el sitio no usa todavía —`logo-paper`, `logo-dark`, `tshirt`,
  `bottle-flowers`, `paper-comb`, `bottle-comb` y los recortes `g-*`— listas por si vuelven
  a hacer falta. No pesan en la carga: solo se descarga lo que el HTML referencia.
- **Video:** el vertical va en loop y reacciona al scroll con transformaciones. Si algún día
  quieren que el video avance *cuadro a cuadro* con el scroll, hay que reencodearlo con
  keyframes densos (`ffmpeg -i product.mp4 -g 1 -c:v libx264 product-scrub.mp4`); tal como está
  ahora, el scrub se vería a saltos.
- **Accesibilidad:** navegación por teclado, foco visible, `alt` descriptivos, contraste
  verificado en las secciones oscuras, y `prefers-reduced-motion` respetado.
