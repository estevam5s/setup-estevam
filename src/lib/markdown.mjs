// Markdown do painel para HTML: limpa marcação perigosa, colore o código e monta o sumário.
import { Marked } from 'marked'
import sanitizeHtml from 'sanitize-html'
import { codeToHtml } from 'shiki'

const semMarcas = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
export const slugDe = (s) => semMarcas(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export async function markdown(texto, classes = {}) {
  const blocos = [], sumario = [], usados = new Map()
  const m = new Marked({ gfm: true })
  m.use({ renderer: {
    code({ text, lang }) { blocos.push({ text, lang: (lang || 'text').trim().split(/\s+/)[0].toLowerCase() }); return `<pre>BLOCO${blocos.length - 1}FIM</pre>\n` },
    heading({ tokens, depth }) {
      const dentro = this.parser.parseInline(tokens), base = slugDe(dentro) || 'parte', n = usados.get(base) ?? 0
      usados.set(base, n + 1)
      const id = n ? `${base}-${n}` : base
      sumario.push({ nivel: depth, texto: semMarcas(dentro), slug: id })
      return `<h${depth} id="${id}">${dentro}</h${depth}>\n`
    },
  } })
  let html = sanitizeHtml(await m.parse(texto ?? ''), {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2', 'del', 'details', 'summary', 'input', 'video', 'source'],
    allowedAttributes: { a: ['href', 'title', 'target', 'rel'], img: ['src', 'alt', 'title', 'width', 'height', 'loading'], input: ['type', 'checked', 'disabled'], video: ['src', 'controls', 'poster'], source: ['src', 'type'], '*': ['id', 'align', 'class'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'], allowedClasses: Object.fromEntries(Object.entries(classes).map(([t, c]) => [t, c.split(' ')])),
    transformTags: {
      '*': (tagName, attribs) => ({ tagName, attribs: { ...attribs, ...(classes[tagName] ? { class: classes[tagName] } : {}), ...(tagName === 'img' ? { loading: 'lazy' } : {}), ...(tagName === 'a' && /^https?:/.test(attribs.href ?? '') ? { target: '_blank', rel: 'noopener' } : {}) } }),
    },
  })
  const prontos = await Promise.all(blocos.map(async (b) => {
    const opcoes = { theme: 'github-dark' }
    try { return await codeToHtml(b.text, { ...opcoes, lang: b.lang }) } catch { return codeToHtml(b.text, { ...opcoes, lang: 'text' }) }
  }))
  html = html.replace(/<pre[^>]*>BLOCO(\d+)FIM<\/pre>/g, (_t, i) => prontos[Number(i)])
  return { html, sumario }
}
