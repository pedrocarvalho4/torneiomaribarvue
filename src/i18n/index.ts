import { ref } from 'vue'
import { about } from './about'
import { common } from './common'
import { filteredSchedule } from './filteredSchedule'
import { finalResults } from './finalResults'
import { footer } from './footer'
import { gallery } from './gallery'
import { home } from './home'
import { instagramFeed } from './instagramFeed'
import { language } from './language'
import { matches } from './matches'
import { nav } from './nav'
import { pastEditions } from './pastEditions'
import { registrationInfo } from './registrationInfo'
import { registrationsBoard } from './registrationsBoard'
import { rules } from './rules'
import { scheduleResults } from './scheduleResults'
import { sponsors } from './sponsors'
import { registrationsFromSheet } from './registrationsFromSheet'
import { testSchedule } from './testSchedule'
import { scheduleFullCalendar } from './scheduleFullCalendar'
import { scheduleSearch } from './scheduleSearch'
import { scheduleFields } from './scheduleFields'
import { scheduleNextPendingMatches } from './scheduleNextPendingMatches'
import { rankings } from './scheduleRankings'

export type Language = 'pt' | 'en' | 'es'

export const translations = {
  about,
  common,
  filteredSchedule,
  finalResults,
  footer,
  gallery,
  home,
  instagramFeed,
  language,
  matches,
  nav,
  pastEditions,
  registrationInfo,
  registrationsBoard,
  rules,
  scheduleResults,
  sponsors,
  registrationsFromSheet,
  testSchedule,
  scheduleFullCalendar,
  scheduleSearch,
  scheduleFields,
  scheduleNextPendingMatches,
  rankings,
  calendarPreview: {
    link: { pt: 'Pré-visualização 2027', en: '2027 preview', es: 'Vista previa 2027' },
    title: { pt: 'Calendário de 2027 — Pré-visualização', en: '2027 Schedule — Preview', es: 'Calendario de 2027 — Vista previa' },
    calendarTitle: { pt: 'Calendário de 2027', en: '2027 Schedule', es: 'Calendario de 2027' },
    description: {
      pt: 'Pré-visualização local dos calendários, jogos e classificações da edição de 2027.',
      en: 'Local preview of the 2027 schedules, matches and standings.',
      es: 'Vista previa local de los calendarios, partidos y clasificaciones de 2027.',
    },
    schedules: { pt: 'Calendários de 2027', en: '2027 Schedules', es: 'Calendarios de 2027' },
    openSheet: { pt: 'Abrir ficheiro de 2027 no Google Sheets', en: 'Open the 2027 spreadsheet in Google Sheets', es: 'Abrir la hoja de 2027 en Google Sheets' },
    missingWorkbooks: {
      pt: 'Configura os dois ficheiros de 2027 em .env.development.local para abrir esta pré-visualização.',
      en: 'Configure the two 2027 spreadsheets in .env.development.local to open this preview.',
      es: 'Configura las dos hojas de cálculo de 2027 en .env.development.local para abrir esta vista previa.',
    },
    embeddedPending: {
      pt: 'A incorporação deste calendário está pendente. Podes abrir o separador no Google Sheets com uma conta que tenha acesso.',
      en: 'The embedded schedule is pending. You can open the tab in Google Sheets with an account that has access.',
      es: 'La vista integrada está pendiente. Puedes abrir la pestaña en Google Sheets con una cuenta que tenga acceso.',
    },
    back: { pt: 'Voltar aos calendários de 2026', en: 'Back to the 2026 schedules', es: 'Volver a los calendarios de 2026' },
  },
  notFound: {
    title: { pt: 'Página não encontrada', en: 'Page not found', es: 'Página no encontrada' },
    back: { pt: 'Voltar ao início', en: 'Back to home', es: 'Volver al inicio' },
  },
}

const currentLanguage = ref<Language>('pt')

function getNestedValue(obj: unknown, path: string) {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) {
      return (acc as Record<string, unknown>)[key]
    }

    return undefined
  }, obj)
}

function interpolate(text: string, params?: Record<string, string | number>) {
  if (!params) {
    return text
  }

  return Object.entries(params).reduce((result, [key, value]) => {
    return result.replaceAll(`{${key}}`, String(value))
  }, text)
}

export function useI18n() {
  function t(key: string, params?: Record<string, string | number>) {
    const value = getNestedValue(translations, key)

    if (!value || typeof value !== 'object') {
      return key
    }

    const translatedValue = (value as Partial<Record<Language, unknown>>)[currentLanguage.value]

    if (typeof translatedValue !== 'string') {
      return key
    }

    return interpolate(translatedValue, params)
  }

  function setLanguage(language: Language) {
    currentLanguage.value = language
  }

  return {
    t,
    currentLanguage,
    setLanguage,
  }
}
