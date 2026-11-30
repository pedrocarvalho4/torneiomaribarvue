import { createRouter } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'
import PastEditionsView from '../views/PastEditionsView.vue'
import InfoView from '../views/InfoView.vue'
import CalendarView from '../views/CalendarView.vue'
import GalleryView from '../views/GalleryView.vue'
import RulesView from '../views/RulesView.vue'
import TestScheduleView from '../views/TestScheduleView.vue'
import NotFoundView from '../views/NotFoundView.vue'

export const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/sobre', name: 'about', component: AboutView },
  { path: '/edicoes-passadas', name: 'past-editions', component: PastEditionsView },
  { path: '/informacoes-inscricoes', name: 'info', component: InfoView },
  { path: '/calendarios-resultados', name: 'calendar', component: CalendarView },
  { path: '/galeria', name: 'gallery', component: GalleryView },
  { path: '/regulamento', name: 'rules', component: RulesView },
  {
    path: '/calendario-testes',
    name: 'test-schedule',
    component: TestScheduleView,
  },
  ...(import.meta.env.DEV ? [{
    path: '/calendario-2027',
    name: 'calendar-2027-preview',
    component: () => import('../views/CalendarPreview2027View.vue'),
  }] : []),
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]

export function createSiteRouter(history) {
  return createRouter({ history, routes })
}
