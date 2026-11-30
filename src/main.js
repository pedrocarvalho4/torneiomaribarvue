import { createApp, createSSRApp, watchEffect } from 'vue'
import { createWebHistory } from 'vue-router'
import App from './App.vue'
import { useI18n } from './i18n'
import { createSiteRouter } from './router'
import { getPageMetadata } from './seo.js'

const root = document.getElementById('app')
const router = createSiteRouter(createWebHistory())
const app = root.hasChildNodes() ? createSSRApp(App) : createApp(App)
const { currentLanguage } = useI18n()

for (const [tag, attribute, value] of [
  ['meta', 'name', 'description'],
  ['meta', 'name', 'robots'],
  ['link', 'rel', 'canonical'],
]) {
  if (document.head.querySelector(`${tag}[${attribute}="${value}"]`)) continue
  const element = document.createElement(tag)
  element.setAttribute(attribute, value)
  document.head.append(element)
}

router.afterEach((route) => {
  const { title, description, canonical, noindex, event } = getPageMetadata(route.name)
  document.title = title
  document.querySelector('meta[name="description"]').content = description
  document.querySelector('meta[name="robots"]').content = noindex ? 'noindex, follow' : 'index, follow'
  const canonicalLink = document.querySelector('link[rel="canonical"]')
  if (canonical) canonicalLink.href = canonical
  else canonicalLink.removeAttribute('href')

  document.getElementById('event-data')?.remove()
  if (event) {
    const script = document.createElement('script')
    script.id = 'event-data'
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify(event)
    document.head.append(script)
  }
})

watchEffect(() => { document.documentElement.lang = currentLanguage.value })
app.use(router)
router.isReady().then(() => app.mount(root))
