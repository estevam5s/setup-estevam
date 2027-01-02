// Guarda uma cópia do conteúdo publicado em reserva.json, usada só se o painel estiver fora do ar.
// Uso: node scripts/reserva.mjs   (rodar antes de publicar)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const DESTINO = new URL('../src/lib/reserva.json', import.meta.url)
if (!existsSync(DESTINO)) writeFileSync(DESTINO, '{"em":null,"chamadas":{}}\n')
const { lerCom } = await import('../src/lib/painel.mjs')
const pedidos = JSON.parse(readFileSync(new URL('./pedidos.json', import.meta.url), 'utf8'))
const chamadas = {}
const guardar = async (nome, args = {}) => {
  const r = await lerCom(nome, args)
  if (r.fonte !== 'mcp') throw new Error(`O painel não respondeu a ${nome}. A reserva antiga foi mantida.`)
  chamadas[`${nome}:${JSON.stringify(args)}`] = r.dados
  return r.dados
}
for (const p of pedidos) {
  const lista = await guardar(p.nome, p.args)
  if (p.cada) for (const x of lista) await guardar(p.cada, { ...p.args, slug: x.slug })
}
writeFileSync(DESTINO, JSON.stringify({ em: new Date().toISOString(), chamadas }) + '\n')
console.log('reserva:', Object.keys(chamadas).length, 'consultas')
