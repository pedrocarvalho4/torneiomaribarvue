<template>
  <CalendarView :preview="calendar2027" />
</template>

<script setup>
import CalendarView from './CalendarView.vue'
import { createCalendar2027 } from '../data/calendar2027.js'

const calendar2027 = createCalendar2027()
</script>
