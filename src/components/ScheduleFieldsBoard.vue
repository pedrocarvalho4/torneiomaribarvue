<template>
  <section class="schedule-board">
    <div class="schedule-header">
      <h2>{{ t('scheduleFields.title') }}</h2>
      <p>{{ t('scheduleFields.subtitle') }}</p>
    </div>

    <section class="filters-card">
      <h3>{{ t('scheduleFields.filtersTitle') }}</h3>

      <label>
        {{ t('scheduleFields.selectField') }}
        <select v-model="fieldFilter">
          <option value="">{{ t('scheduleFields.allFields') }}</option>
          <option v-for="field in fields" :key="field.name" :value="field.name">
            {{ field.name }}
          </option>
        </select>
      </label>
    </section>

    <div v-if="loading" class="state-card">
      {{ t('scheduleFields.loading') }}
    </div>

    <div v-else-if="error" class="state-card error">
      {{ t('scheduleFields.loadError') }}
    </div>

    <template v-else>
      <ScheduleMatchList v-if="matchesByField.length" :matches="matchesByField" />

      <div v-else class="state-card">
        {{ t('scheduleFields.empty') }}
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from '../i18n'
import ScheduleMatchList from './ScheduleMatchList.vue'
import { fieldsWorkbook2026, scheduleFields } from '../data/scheduleFields.js'

const { t } = useI18n()

const props = defineProps({ liveSchedule: Object })
const fields = scheduleFields

const rows = ref([])
const historicalLoading = ref(false)
const historicalError = ref(false)
const loading = computed(() => props.liveSchedule?.loading ?? historicalLoading.value)
const error = computed(() => props.liveSchedule?.error ?? historicalError.value)
const fieldFilter = ref('')

function formatTime(cell) {
  if (!cell?.v) return ''

  const match = /Date\((\d+),(\d+),(\d+),(\d+),(\d+)/.exec(cell.v)
  if (!match) return cell.v

  return `${String(match[4]).padStart(2, '0')}:${String(match[5]).padStart(2, '0')}`
}

function normalizeRow(row, field) {
  return {
    key: `${row.c[0]?.v || ''}-${field}-${row.c[2]?.v || ''}`,
    number: row.c[0]?.v || '',
    day: row.c[1]?.v || '',
    time: formatTime(row.c[2]),
    field,
    teamA: row.c[4]?.v || '',
    resultA: row.c[5]?.v?.toString().trim() || '',
    resultB: row.c[7]?.v?.toString().trim() || '',
    teamB: row.c[8]?.v || '',
  }
}

async function fetchField(field) {
  const url = `https://docs.google.com/spreadsheets/d/${fieldsWorkbook2026}/gviz/tq?tqx=out:json&gid=${field.gid}&_=${Date.now()}`
  const response = await fetch(url)
  const text = await response.text()
  const json = JSON.parse(text.substring(47).slice(0, -2))

  return json.table.rows.map((row) => normalizeRow(row, field.name))
}

async function loadSchedule() {
  if (props.liveSchedule) return

  historicalLoading.value = true
  historicalError.value = false

  try {
    const results = await Promise.allSettled(fields.map((field) => fetchField(field)))
    rows.value = results
      .filter((result) => result.status === 'fulfilled')
      .flatMap((result) => result.value)
  } catch {
    historicalError.value = true
  } finally {
    historicalLoading.value = false
  }
}

function sortMatches(a, b) {
  const dayA = Number(a.day) || 0
  const dayB = Number(b.day) || 0

  if (dayA !== dayB) return dayA - dayB

  const [hourA = 0, minuteA = 0] = a.time.split(':').map(Number)
  const [hourB = 0, minuteB = 0] = b.time.split(':').map(Number)

  if (hourA !== hourB) return hourA - hourB
  if (minuteA !== minuteB) return minuteA - minuteB

  const fieldA = Number(a.field.replace(/\D/g, '')) || 0
  const fieldB = Number(b.field.replace(/\D/g, '')) || 0

  return fieldA - fieldB
}

const allMatches = computed(() => [...(props.liveSchedule?.matches ?? rows.value)].sort(sortMatches))

const matchesByField = computed(() => {
  const filtered = allMatches.value.filter((match) => !fieldFilter.value || match.field === fieldFilter.value)
  if (props.liveSchedule) return filtered

  let firstPendingMarked = false

  return filtered.map((match) => {
    const isPending = !match.resultA && !match.resultB
    const isFirstPending = isPending && !firstPendingMarked
    if (isFirstPending) firstPendingMarked = true

    return { ...match, isFirstPending }
  })
})

onMounted(() => {
  loadSchedule()
})
</script>

<style scoped>
.schedule-board {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.schedule-header {
  padding: 28px;
  border-radius: var(--radius-lg);
  background: linear-gradient(
    135deg,
    var(--color-primary-dark) 0%,
    var(--color-primary) 100%
  );
  color: var(--color-text-light);
  box-shadow: var(--shadow-sm);
}

.schedule-header h2 {
  margin: 0 0 8px;
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.schedule-header p {
  margin: 0;
  max-width: 760px;
  color: rgba(255, 255, 255, 0.88);
  font-size: 15px;
  font-weight: 500;
  line-height: 1.6;
}

.filters-card {
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.filters-card h3 {
  margin: 0 0 16px;
  color: var(--color-primary-dark);
  font-size: 20px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: var(--color-primary-dark);
  font-size: 14px;
  font-weight: 800;
  line-height: 1.2;
}

select {
  width: 100%;
  max-width: 360px;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 14px;
  font-weight: 500;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

select:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.12);
}

.state-card {
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  text-align: center;
  box-shadow: var(--shadow-sm);
}

.error {
  border-color: #f2b8b5;
  background: #fff5f5;
  color: #8a1c16;
}
</style>
