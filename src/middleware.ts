import { defineMiddleware } from 'astro:middleware'

// O conteúdo do painel já chega limpo; estes cabeçalhos seguram o que passar.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://sistemas.estevamsouza.com.br; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: https:; media-src 'self' https:; connect-src 'self' https://sistemas.estevamsouza.com.br; object-src 'none'; frame-src https://www.youtube-nocookie.com https://www.youtube.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
const CABECALHOS = {
  'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=63072000', 'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

// A Vercel guarda a página por 30 segundos: o que muda no painel aparece em menos de um minuto.
export const onRequest = defineMiddleware(async ({ url }, next) => {
  const r = await next()
  if (r.status === 200 && url.pathname !== '/api/estado') r.headers.set('cache-control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=30')
  for (const [k, v] of Object.entries(CABECALHOS)) r.headers.set(k, v)
  return r
})
