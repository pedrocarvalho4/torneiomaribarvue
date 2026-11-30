<template>
  <CalendarView v-if="calendar2027.fieldsWorkbook && calendar2027.matchesWorkbook" :preview="calendar2027" />
  <Container v-else>
    <SectionTitle :title="t('calendarPreview.title')" />
    <p>{{ t('calendarPreview.missingWorkbooks') }}</p>
    <RouterLink to="/calendarios-resultados">{{ t('calendarPreview.back') }}</RouterLink>
  </Container>
</template>

<script setup>
import CalendarView from './CalendarView.vue'
import Container from '../components/Container.vue'
import SectionTitle from '../components/SectionTitle.vue'
import { useI18n } from '../i18n'

const { t } = useI18n()

const calendar2027 = {
  fieldsWorkbook: import.meta.env.VITE_CALENDAR_2027_FIELDS_SHEET_ID,
  matchesWorkbook: import.meta.env.VITE_CALENDAR_2027_MATCHES_SHEET_ID,
  publishedCalendarUrl: import.meta.env.VITE_CALENDAR_2027_EMBED_URL,
}
</script>
