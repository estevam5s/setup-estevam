import type { APIRoute } from 'astro'
import { SITE_ID } from '../../config'
import { estado } from '../../lib/painel.mjs'

export const GET: APIRoute = async () => new Response(JSON.stringify(await estado('paginas', { site: SITE_ID })), {
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
})
