import type { APIRoute } from 'astro'
import { LEGAL_LINKS } from '../lib/legal.mjs'
import { categorias, paginas } from '../lib/paginas'

export const GET: APIRoute = async ({ site }) => {
  const l = await paginas()
  const urls = ['/', ...l.map((p) => `/posts/${p.slug}`), ...categorias(l).map((c) => `/categories/${c.slug}`), '/legal', ...LEGAL_LINKS.map(([h]) => h)]
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${new URL(u, site)}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml' } })
}
