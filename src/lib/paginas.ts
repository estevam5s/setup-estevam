import { SITE_ID } from '../config'
import { ler } from './painel.mjs'
import { slugDe } from './markdown.mjs'

export interface Pagina { slug: string; titulo: string; descricao: string; capa: string; tags: string[]; destaque: boolean; data: string; atualizado: string; conteudo?: string }

export const paginas = async (): Promise<Pagina[]> => (await ler('paginas', { site: SITE_ID })) ?? []
export const pagina = (slug: string): Promise<Pagina | null> => ler('pagina', { site: SITE_ID, slug })
export const categorias = (l: Pagina[]) => [...new Map(l.flatMap((p) => p.tags).map((t) => [slugDe(t), t])).entries()].map(([slug, nome]) => ({ slug, nome }))
