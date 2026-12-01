# FRACTAL FOODS — sitio web

Tres páginas estáticas (HTML + CSS + JS, **sin build step y sin dependencias**) para la
marca y sus productos. Las ventas se hacen en la tienda en línea; este sitio es la cara
de marca y el canal de mayoreo.

| Ruta | Archivo | Qué es |
|---|---|---|
| `/` | `index.html` | Miel de Origen — la página principal |
| `/tisanas` | `tisanas/index.html` | Xunáan — tisana artesanal |
| `/aviso-de-privacidad` | `aviso-de-privacidad/index.html` | Aviso de privacidad integral |

El enrutado sin extensión lo resuelve `vercel.json` con `cleanUrls`.

---

## Cómo verlo

Desde la carpeta que contiene `site/`:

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
├── index.html                  ← miel: contenido y copy
├── tisanas/index.html          ← Xunáan
├── aviso-de-privacidad/index.html
├── vercel.json                 ← cleanUrls (rutas sin .html)
├── assets/
│   ├── css/fractal.css         ← sistema de diseño completo + secciones
│   ├── css/tisanas.css         ← solo Xunáan, bajo [data-pagina="tisanas"]
│   ├── css/legal.css           ← solo el aviso, bajo [data-pagina="legal"]
│   ├── js/config.js            ← ⭐ datos editables: contacto y redes
│   ├── js/fractal.js           ← motor de scroll, nav, FAQ, video
│   ├── fonts/                  ← Cormorant Garamond + Inter (self-hosted, subset latín)
│   ├── img/                    ← fotografía optimizada (WebP + JPG)
│   ├── brand/                  ← sellos, favicon y hexágono
│   └── video/                  ← 4 videos + sus posters
```

**Lo que vas a querer editar tú:** `assets/js/config.js` para contacto, los `.html` para el copy.

Dos reglas al tocar el CSS:

1. En `fractal.css`, el bloque **AJUSTES PARA MÓVIL** tiene que seguir siendo el último
   del archivo. Está al final a propósito: varias de sus reglas sobrescriben la versión de
   escritorio por orden de cascada, no por especificidad. Si se mueve, el móvil se rompe
   en silencio.
2. `tisanas.css` y `legal.css` están acotados con `[data-pagina="…"]`, así que no pueden
   filtrarse a la página principal. Mantén ese prefijo.

---

## Secuencia narrativa (story scrolling)

La página principal está pensada para leerse de corrido:

| # | Sección | Qué hace al hacer scroll |
|---|---------|--------------------------|
| 01 | **Hero** | Video horizontal a pantalla completa. El encuadre se desplaza para que el lockup respire. Al bajar, el video se acerca y el logo se disuelve. |
| 02 | **Esencia** (`#esencia`) | «PUREZA / ORIGEN / EQUILIBRIO» entra línea por línea; el hexágono rota con el scroll y el video de la selva entra en diferido. |
| 03 | **El producto** (`#producto`) | El video vertical se queda fijo mientras las fichas pasan al lado. Una capa de miel sube dentro del marco. |
| — | **Packshot** | Botella recortada con puntos interactivos. Dos botones: mayoreo y tienda. |
| 04 | **Certificaciones** | Franja con los sellos del brand book. |
| 05 | **Tisana** (`#xunaan`) | Presentación de Xunáan con enlace a `/tisanas`. |
| 06 | **Conócenos** (`#conocenos`) | Fondo negro: mapa del local en Mérida y collage de Instagram. |
| 07 | **Save the Bees** (`#abejas`) | Sello girando lento sobre verde profundo. |
| 08 | **Preguntas** (`#preguntas`) | Acordeón. |
| 09 | **Mayoreo** (`#mayoreo`) | CTA de WhatsApp para restaurantes, hoteles y tiendas. |

**Cómo está hecho el scroll:** no se secuestra el scroll del sistema (la inercia del trackpad
sigue siendo la nativa). Lo que se suaviza es la *respuesta* de los elementos: un solo bucle
`requestAnimationFrame` calcula el progreso de cada sección, lo interpola con un lerp y lo
escribe como variables CSS (`--p`, `--sp`) que el CSS usa para transformar. Es fluido y no
rompe la accesibilidad ni el scroll del teclado.

Las apariciones (`data-reveal`) las dispara un `IntersectionObserver`, y están detrás de la
clase `js` que pone un script en línea en el `<head>` de cada página. Sin esa clase el
contenido se queda visible y estático, que es el comportamiento correcto si falla el JS.

Todo respeta `prefers-reduced-motion`: si el sistema lo pide, las animaciones se apagan.

---

## Ventas y contacto

El sitio **no toma pedidos ni datos**. No hay formularios, ni funciones de servidor, ni
integración de correo:

- **Venta al público** → `fractalfoods.store/productos/`. Es el botón blanco «Comprar ahora»
  del nav, el dorado «Cómprala ya» del packshot y el cierre de la página de tisanas.
- **Mayoreo** → WhatsApp, con el mensaje ya redactado en el enlace.
- **Dudas generales** → correo e Instagram en el pie.

Si en el futuro hiciera falta un formulario, el historial de esta carpeta tiene la
implementación con Resend que se retiró en noviembre de 2026.

---

## Publicar

Está en **Vercel**, servido desde el dominio propio. Lo único que no es obvio:

- **Root Directory = `site/`** en la configuración del proyecto. Si se deja en la raíz del
  repositorio, Vercel no encuentra `index.html`.
- `vercel.json` vive dentro de `site/` y es el que da las rutas limpias.
- Si quedó una variable `RESEND_API_KEY` en el entorno del proyecto, se puede borrar: ya
  no hay nada que la lea.

Es un sitio estático, así que Netlify o Cloudflare Pages funcionan igual arrastrando `site/`.

---

## Detalles técnicos

- **Fuentes:** el brand book pide Copperplate Gothic (títulos) y Avenir Next (cuerpo). Ninguna
  es licenciable para web sin costo. Los títulos usan **Cormorant Garamond**, que es el serif de
  alto contraste que el propio brand book usa en «PUREZA ORIGEN EQUILIBRIO» y en el logotipo.
  El cuerpo pide **Avenir Next** primero (existe en cualquier Mac) y cae en **Inter** en el resto,
  que es la tipografía de apoyo que el brand book ya contempla. Van self-hosted y en subset latín:
  ~17 KB cada peso, sin depender de Google Fonts.
- **Imágenes:** WebP con JPG de respaldo. Las ilustraciones de los ingredientes de Xunáan
  (`ing-higo`, `ing-panela`, `ing-naranja`) están recortadas de la foto de la etiqueta, con el
  fondo igualado al color de la ficha.
- **Video:** cuatro archivos, 17 MB en total. `selva.mp4` es el más pesado (8 MB) y por eso
  carga con `preload="none"` y `data-defer`: solo se descarga al acercarse a Esencia. El de
  Xunáan no hace loop: se congela en su último cuadro, y `fractal.js` tiene una guarda para
  no re-reproducirlo (`if (v.ended) return`).
- **Nav:** seis enlaces más el botón de tienda necesitan ~1180 px, así que el menú de
  hamburguesa aparece por debajo de **1200 px**. Si se agrega otro enlace, hay que volver a
  medir ese breakpoint.
- **Accesibilidad:** navegación por teclado, foco visible, `alt` descriptivos, contraste
  verificado contra los cuadros reales de los videos en las secciones oscuras, y
  `prefers-reduced-motion` respetado.

---

## Qué sigue pendiente

- `og:image` está en ruta relativa: al compartir el enlace por WhatsApp o Instagram no sale
  la foto de vista previa. Necesita URL absoluta con el dominio final.
- Faltan `canonical` y `og:url` en las tres páginas.
- Sigue sin confirmarse el **precio** (hoy vive solo en la tienda).
- La hoja de higo es látex de la familia de la morera: conviene decidir con producción si
  la etiqueta y el sitio deben llevar una advertencia de alergia.

---

## Datos de la empresa

- **Razón social:** CONSUAGRO, S.A. de C.V.
- **Nombre comercial:** FRACTAL FOODS
- **Domicilio:** Calle 37A 303, Plaza Macau, Local 1, San Ramón Norte, C.P. 97117, Mérida, Yucatán
- **Correo:** contacto@fractalfoods.com.mx
- **Sitio:** www.fractalfoods.com.mx · **Tienda:** www.fractalfoods.store

Contacto y redes son editables en `assets/js/config.js`.
