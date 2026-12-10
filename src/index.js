// El Mirador del Dulce · Worker que sirve la web estática (carpeta public/).
// - En el dominio de pruebas (*.workers.dev) la web no se indexa en Google.
// - En el dominio definitivo, robots.txt permite indexar y enlaza el sitemap.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isTest = url.hostname.endsWith('.workers.dev');

    if (url.pathname === '/robots.txt') {
      const body = isTest
        ? 'User-agent: *\nDisallow: /\n'
        : 'User-agent: *\nAllow: /\n\nSitemap: https://www.elmiradordeldulce.com/sitemap.xml\n';
      return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
    }

    // Redirección del dominio sin www al dominio con www (solo en producción)
    if (url.hostname === 'elmiradordeldulce.com') {
      url.hostname = 'www.elmiradordeldulce.com';
      return Response.redirect(url.toString(), 301);
    }

    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    const h = out.headers;
    if (isTest) h.set('X-Robots-Tag', 'noindex, nofollow');
    h.set('X-Content-Type-Options', 'nosniff');
    h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    h.set('X-Frame-Options', 'SAMEORIGIN');
    if (/^\/img\//.test(url.pathname)) h.set('Cache-Control', 'public, max-age=2592000');
    else if (/^\/(css|js|assets)\//.test(url.pathname)) h.set('Cache-Control', 'public, max-age=86400');
    return out;
  },
};
