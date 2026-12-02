<template>
  <ul v-if="showCards" class="match-cards">
    <li v-for="match in matches" :key="match.key" class="match-card" :class="{ 'first-pending': match.isFirstPending }">
      <div class="match-meta">
        <span v-if="match.number">{{ t('scheduleFields.table.matchNumber') }} {{ match.number }}</span>
        <strong>{{ match.field }}</strong>
        <span>{{ [match.day, match.time].filter(Boolean).join(' · ') }}</span>
      </div>
      <span v-if="match.status" class="match-status" :class="match.status">
        {{ t(`matchStatus.${match.status}`) }}
      </span>
      <div class="match-team">
        <span>{{ match.teamA || '–' }}</span>
        <strong v-if="match.resultA || match.resultB">{{ match.resultA || '–' }}</strong>
      </div>
      <div class="match-team">
        <span>{{ match.teamB || '–' }}</span>
        <strong v-if="match.resultA || match.resultB">{{ match.resultB || '–' }}</strong>
      </div>
    </li>
  </ul>

  <div v-else class="table-wrapper">
    <table>
      <thead>
        <tr>
          <th scope="col">{{ t('scheduleFields.table.matchNumber') }}</th>
          <th scope="col">{{ t('scheduleFields.table.day') }}</th>
          <th scope="col">{{ t('scheduleFields.table.time') }}</th>
          <th scope="col">{{ t('scheduleFields.table.field') }}</th>
          <th v-if="showStatus" scope="col">{{ t('matchStatus.label') }}</th>
          <th scope="col">{{ t('scheduleFields.table.teamA') }}</th>
          <th></th>
          <th>X</th>
          <th></th>
          <th scope="col">{{ t('scheduleFields.table.teamB') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="match in matches" :key="match.key" :class="{ 'first-pending': match.isFirstPending }">
          <td>{{ match.number }}</td>
          <td>{{ match.day }}</td>
          <td>{{ match.time }}</td>
          <td>{{ match.field }}</td>
          <td v-if="showStatus">
            <span v-if="match.status" class="match-status" :class="match.status">
              {{ t(`matchStatus.${match.status}`) }}
            </span>
          </td>
          <td>{{ match.teamA }}</td>
          <td>{{ match.resultA }}</td>
          <td>X</td>
          <td>{{ match.resultB }}</td>
          <td>{{ match.teamB }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from '../i18n'

const props = defineProps({ matches: { type: Array, required: true } })

const { t } = useI18n()
const showCards = ref(false)
const showStatus = computed(() => props.matches.some((match) => match.status))
let smallScreen

function updateLayout() {
  showCards.value = smallScreen.matches
}

onMounted(() => {
  smallScreen = window.matchMedia('(max-width: 900px)')
  updateLayout()
  smallScreen.addEventListener('change', updateLayout)
})

onBeforeUnmount(() => {
  smallScreen?.removeEventListener('change', updateLayout)
})
</script>

<style scoped>
.match-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: 12px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.match-card,
.table-wrapper {
  border: 1px solid var(--color-border, #d5dfed);
  border-radius: var(--radius-lg, 12px);
  background: var(--color-surface, #fff);
  box-shadow: var(--shadow-sm);
}

.match-card {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 14px;
  overflow-wrap: anywhere;
}

.match-meta,
.match-team {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.match-meta {
  flex-wrap: wrap;
  color: var(--color-primary-dark, #0b4f99);
  font-size: 14px;
}

.match-team {
  border-top: 1px solid var(--color-border, #d5dfed);
  padding-top: 8px;
  line-height: 1.4;
}

.match-team strong {
  flex-shrink: 0;
}

.match-status {
  display: inline-block;
  justify-self: start;
  padding: 3px 9px;
  border-radius: 999px;
  background: #eaf0f6;
  color: #35485c;
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
}

.match-status.called {
  background: #fff0c7;
  color: #694500;
}

.match-status.inProgress {
  background: #dcf4e7;
  color: #125638;
}

.match-status.next {
  background: #e3efff;
  color: #174e8b;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 850px;
  border-collapse: collapse;
}

th,
td {
  padding: 12px 14px;
  border-bottom: 1px solid var(--color-border, #d5dfed);
  text-align: left;
  font-size: 14px;
  line-height: 1.4;
}

th {
  background: var(--color-background);
  color: var(--color-primary-dark);
  font-weight: 800;
}

td {
  color: var(--color-text);
  font-weight: 500;
}

tbody tr:hover {
  background: #f8fbff;
}

.first-pending {
  background: #eaf4ff;
  font-weight: 800;
}
</style>
