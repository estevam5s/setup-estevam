// Lê o painel de www.estevamsouza.com.br pelo MCP público (só leitura, sem chave).
// Ordem: memória recente, painel, última cópia boa, reserva.json que vai junto no deploy.
// Este arquivo é igual em blog, setup, artigos, currículo e portfólio.
import reserva from './reserva.json' with { type: 'json' }

export const ENDERECO_MCP = process.env.PAINEL_MCP || 'https://www.estevamsouza.com.br/api/mcp/publico'
const VALIDADE = 20_000
const guarda = globalThis.__painel ??= new Map()
let numero = 0

const chaveDe = (nome, args) => `${nome}:${JSON.stringify(args)}`

async function chamar(nome, args) {
  const r = await fetch(ENDERECO_MCP, {
    method: 'POST', signal: AbortSignal.timeout(6000),
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++numero, method: 'tools/call', params: { name: nome, arguments: args } }),
  })
  if (!r.ok) throw new Error(`MCP respondeu ${r.status}`)
  const j = await r.json()
  if (j.error) throw new Error(j.error.message)
  const texto = j.result?.content?.[0]?.text ?? ''
  if (j.result?.isError) {
    if (/encontrad/.test(texto)) return null
    throw new Error(texto)
  }
  return JSON.parse(texto)
}

/** Devolve { dados, fonte, em }. dados é null quando o item não existe ou não está publicado. */
export async function lerCom(nome, args = {}) {
  const chave = chaveDe(nome, args), g = guarda.get(chave)
  if (g && Date.now() - g.t < VALIDADE) return g.r
  try {
    const r = { dados: await chamar(nome, args), fonte: 'mcp', em: new Date().toISOString() }
    if (guarda.size > 300) guarda.clear()
    guarda.set(chave, { t: Date.now(), r })
    return r
  } catch (e) {
    console.error('[painel]', nome, e instanceof Error ? e.message : e)
    if (g) return { ...g.r, fonte: 'copia' }
    return { dados: reserva.chamadas[chave] ?? null, fonte: 'reserva', em: reserva.em }
  }
}
export const ler = async (nome, args) => (await lerCom(nome, args)).dados

/** Resposta de /api/estado, usada pela tela Sites ligados do painel. */
export async function estado(nome, args, contar = (d) => d?.length ?? 0) {
  const r = await lerCom(nome, args)
  return { fonte: r.fonte, itens: contar(r.dados), em: r.em }
}
