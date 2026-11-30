import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory } from 'vue-router'
import App from './App.vue'
import { createSiteRouter, routes } from './router'
import { getPageMetadata, siteUrl } from './seo.js'

export async function renderPage(path) {
  const router = createSiteRouter(createMemoryHistory())
  const app = createSSRApp(App).use(router)
  await router.push(path)
  const html = await renderToString(app)
  return { html, ...getPageMetadata(router.currentRoute.value.name) }
}

export const pagePaths = routes.filter(({ name }) => name !== 'not-found').map(({ path }) => path)
export { siteUrl }
