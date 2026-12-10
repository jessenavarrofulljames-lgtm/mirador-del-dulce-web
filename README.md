# El Mirador del Dulce · web

Web del restaurante El Mirador del Dulce (Pelegrina, Guadalajara), publicada en Cloudflare Workers.

- `public/`: la web (HTML, CSS, JS e imágenes WebP en 400/800/1600 px).
- `src/index.js`: Worker. En `*.workers.dev` añade `noindex` y un robots.txt que bloquea Google;
  en el dominio definitivo permite indexar y enlaza `sitemap.xml`.
- Reservas: `public/js/main.js` (objeto `BOOK`) define días de apertura, festivos y cierres.
  La solicitud se envía por WhatsApp o email; no se guarda en ningún servidor.
- Analítica: pegar el ID de GA4 en `<meta name="ga4-id">` de cada página. Solo se carga con consentimiento.

Cada cambio en la rama `main` se publica solo en https://mirador-pruebas.agrogrow.workers.dev
