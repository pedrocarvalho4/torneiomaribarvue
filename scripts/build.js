import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { build } from 'vite'

const { values } = parseArgs({ options: { outDir: { type: 'string' }, emptyOutDir: { type: 'boolean' } } })
const outDir = resolve(values.outDir ?? 'dist')
const modulesDir = resolve('node_modules')
const ssrDir = await mkdtemp(join(modulesDir, '.maribar-prerender-'))

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escapeHtml = (value) => value.replace(/[&<>"]/g, (character) => htmlEntities[character])

try {
  await build({ build: { outDir, emptyOutDir: values.emptyOutDir } })
  await build({ build: { ssr: 'src/entry-server.js', outDir: ssrDir, emptyOutDir: false, copyPublicDir: false } })
  const { pagePaths, renderPage, siteUrl } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)
  const template = await readFile(join(outDir, 'index.html'), 'utf8')

  async function writePage(path, filename) {
    const { html, title, description, canonical, noindex, event } = await renderPage(path)
    const tags = [`<meta name="description" content="${escapeHtml(description)}">`]
    if (canonical) tags.push(`<link rel="canonical" href="${escapeHtml(canonical)}">`)
    if (noindex) tags.push('<meta name="robots" content="noindex, follow">')
    if (event) tags.push(`<script id="event-data" type="application/ld+json">${JSON.stringify(event).replaceAll('<', '\\u003c')}</script>`)

    await mkdir(dirname(filename), { recursive: true })
    await writeFile(filename, template
      .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
      .replace('<!--page-meta-->', () => tags.join('\n    '))
      .replace('<div id="app"></div>', () => `<div id="app">${html}</div>`))
    return canonical
  }

  const urls = []
  for (const path of pagePaths) {
    const canonical = await writePage(path, join(outDir, path.slice(1), 'index.html'))
    if (canonical) urls.push(`  <url><loc>${escapeHtml(canonical)}</loc></url>`)
  }
  await writePage('/404', join(outDir, '404.html'))
  await writeFile(join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
  await writeFile(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`)
  console.log(`Pré-renderizadas ${pagePaths.length} páginas e a página 404.`)
} finally {
  if (dirname(ssrDir) === modulesDir) await rm(ssrDir, { recursive: true, force: true })
}
