import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import vercel from '@astrojs/vercel'

// As páginas são montadas no servidor, com o conteúdo lido do painel pelo MCP.
export default defineConfig({
  site: 'https://setup-estevam.vercel.app',
  output: 'server',
  adapter: vercel(),
  integrations: [react()],
  // Embutidos na montagem: soltos, a função da Vercel responde 500 (o sanitize-html chama um pacote que só existe como módulo).
  vite: { ssr: { noExternal: ['sanitize-html', 'escape-string-regexp', 'htmlparser2', 'domelementtype', 'domhandler', 'domutils', 'dom-serializer', 'entities', 'is-plain-object', 'launder', 'dayjs', 'postcss', 'nanoid', 'picocolors', 'source-map-js'] } },
})
