const SPANISH_COUNTRIES = new Set([
  'AR', 'BO', 'CL', 'CO', 'CR', 'CU', 'DO', 'EC', 'SV', 'GQ',
  'GT', 'HN', 'MX', 'NI', 'PA', 'PY', 'PE', 'PR', 'ES', 'UY', 'VE',
]);

const CF_ANALYTICS_TOKEN = '9f53e3f3c60047028655e8c2fcbffc82';
const BEACON_TAG = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${CF_ANALYTICS_TOKEN}"}'></script>`;

class BeaconInjector {
  element(element) {
    element.append(BEACON_TAG, { html: true });
  }
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const pair of cookieHeader.split(';')) {
    const [name, ...rest] = pair.trim().split('=');
    if (name) cookies[name.trim()] = rest.join('=').trim();
  }
  return cookies;
}

function prefersSpanish(acceptLanguage) {
  if (!acceptLanguage) return null;
  const langs = acceptLanguage
    .split(',')
    .map((part) => {
      const [lang, q] = part.trim().split(';q=');
      return { lang: lang.trim().toLowerCase(), q: q ? parseFloat(q) : 1.0 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { lang } of langs) {
    if (lang.startsWith('es')) return true;
    if (lang.startsWith('en')) return false;
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/') {
      let lang = null;

      const cookies = parseCookies(request.headers.get('Cookie'));
      const preferred = cookies['preferred-lang'];
      if (preferred === 'en' || preferred === 'es') {
        lang = preferred;
      }

      if (!lang && request.cf && request.cf.country) {
        lang = SPANISH_COUNTRIES.has(request.cf.country) ? 'es' : 'en';
      }

      if (!lang) {
        const acceptLang = request.headers.get('Accept-Language');
        const spanish = prefersSpanish(acceptLang);
        if (spanish !== null) {
          lang = spanish ? 'es' : 'en';
        }
      }

      if (!lang) {
        lang = 'en';
      }

      return new Response(null, {
        status: 302,
        headers: { Location: `/${lang}/` },
      });
    }

    const headers = new Headers(request.headers);
    headers.delete('Accept-Language');

    const response = await env.ASSETS.fetch(
      new Request(url.toString(), {
        method: request.method,
        headers,
      })
    );

    const contentType = response.headers.get('Content-Type') || '';
    if (contentType.includes('text/html')) {
      return new HTMLRewriter()
        .on('body', new BeaconInjector())
        .transform(response);
    }

    return response;
  },
};
