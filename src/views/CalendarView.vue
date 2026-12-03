<template>
  <Container>
    <SectionTitle :title="t(preview ? 'calendarPreview.title' : 'scheduleResults.title')" />

    <section class="schedule-header">
      <h2>{{ t(preview ? 'calendarPreview.calendarTitle' : 'testSchedule.title') }}</h2>
      <p>{{ t(preview ? 'calendarPreview.description' : 'testSchedule.description') }}</p>
    </section>

    <div class="actions">
      <button
        class="toggle-button"
        :class="{ active: activeSection === 'calendar' }"
        type="button"
        @click="activeSection = 'calendar'"
      >
        {{ t(preview ? 'calendarPreview.schedules' : 'testSchedule.calendars') }}
      </button>

      <button
        class="toggle-button"
        :class="{ active: activeSection === 'search' }"
        type="button"
        @click="activeSection = 'search'"
      >
        {{ t('testSchedule.search') }}
      </button>

      <button
        class="toggle-button"
        :class="{ active: activeSection === 'fields' }"
        type="button"
        @click="activeSection = 'fields'"
      >
        {{ t('testSchedule.gamesByField') }}
      </button>

      <button
        class="toggle-button"
        :class="{ active: activeSection === 'nextPending' }"
        type="button"
        @click="activeSection = 'nextPending'"
      >
        {{ t('testSchedule.nextPendingMatches') }}
      </button>
      <button
        class="toggle-button"
        :class="{ active: activeSection === 'rankings' }"
        type="button"
        @click="activeSection = 'rankings'"
      >
        {{ t('testSchedule.rankings') }}
      </button>
    </div>

    <section class="schedule-content">
      <p v-if="showLiveStatus && liveSchedule.statusUnavailable" class="live-status-note" role="status">
        {{ t('matchStatus.unavailable') }}
      </p>

      <ScheduleFullCalendarBoard
        v-if="activeSection === 'calendar'"
        :preview="preview"
      />

      <ScheduleSearchBoard
        v-else-if="activeSection === 'search'"
        :live-schedule="preview ? liveSchedule : undefined"
      />

      <ScheduleFieldsBoard
        v-else-if="activeSection === 'fields'"
        :live-schedule="preview ? liveSchedule : undefined"
      />

      <ScheduleNextPendingMatchesBoard
        v-else-if="activeSection === 'nextPending'"
        :live-schedule="preview ? liveSchedule : undefined"
      />
      <ScheduleRankingsBoard
        v-else-if="activeSection === 'rankings'"
        :published-calendar-url="preview?.publishedCalendarUrl"
      />
    </section>

    <RouterLink v-if="preview" class="schedule-preview-link" to="/calendarios-resultados/">
      {{ t('calendarPreview.back') }}
    </RouterLink>
    <RouterLink v-else class="schedule-preview-link" to="/calendario-2027/">
      {{ t('calendarPreview.link') }}
    </RouterLink>

    <SponsorsCarousel />
  </Container>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useI18n } from '../i18n'

import Container from '../components/Container.vue'
import SectionTitle from '../components/SectionTitle.vue'
import SponsorsCarousel from '../components/SponsorsCarousel.vue'

import ScheduleFullCalendarBoard from '../components/ScheduleFullCalendarBoard.vue'
import ScheduleSearchBoard from '../components/ScheduleSearchBoard.vue'
import ScheduleFieldsBoard from '../components/ScheduleFieldsBoard.vue'
import ScheduleNextPendingMatchesBoard from '../components/ScheduleNextPendingMatchesBoard.vue'
import ScheduleRankingsBoard from '../components/ScheduleRankingsBoard.vue'

const { t } = useI18n()
const props = defineProps({ preview: Object })

const activeSection = ref('calendar')
const showLiveStatus = computed(() => props.preview && ['search', 'fields', 'nextPending'].includes(activeSection.value))
const liveSchedule = reactive({ matches: [], loading: true, error: false, statusUnavailable: false })
const refreshInterval = 30_000
let loaded = false
let updating = false
let interval
let stopWatching

async function refreshLiveSchedule() {
  if (!showLiveStatus.value || updating) return

  updating = true
  liveSchedule.loading = !loaded
  try {
    Object.assign(liveSchedule, await props.preview.loadMatches(), { error: false })
    loaded = true
  } catch {
    liveSchedule.error = !loaded
    liveSchedule.statusUnavailable = loaded
    liveSchedule.matches = liveSchedule.matches.map((match) =>
      match.status === 'finished' ? match : { ...match, status: undefined }
    )
  } finally {
    updating = false
    liveSchedule.loading = false
  }
}

onMounted(() => {
  if (!props.preview) return

  stopWatching = watch(showLiveStatus, (show) => {
    if (interval !== undefined) window.clearInterval(interval)
    if (show) {
      refreshLiveSchedule()
      interval = window.setInterval(refreshLiveSchedule, refreshInterval)
    }
  }, { immediate: true })
})

onUnmounted(() => {
  stopWatching?.()
  if (interval !== undefined) window.clearInterval(interval)
})
</script>

<style scoped>
.schedule-preview-link {
  align-self: flex-start;
  color: var(--color-primary-dark, #0b4f99);
  font-size: 0.875rem;
}

.schedule-header {
  padding: 40px 32px;
  margin-bottom: 32px;
  border-radius: var(--radius-lg);
  background: linear-gradient(
    135deg,
    #0b4f99 0%,
    #0d6efd 60%,
    #1f7ae0 100%
  );
  color: white;
  text-align: center;
  box-shadow: var(--shadow-sm);
}

.schedule-header h2 {
  margin: 0 0 12px;
  color: white;
  font-size: clamp(26px, 3vw, 36px);
  font-weight: 800;
  line-height: 1.15;
}

.schedule-header p {
  max-width: 720px;
  margin: 0 auto;
  color: rgba(255, 255, 255, 0.92);
  font-size: 16px;
  font-weight: 500;
  line-height: 1.7;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 28px;
}

.toggle-button {
  padding: 12px 18px;
  border: 1px solid var(--color-primary-dark);
  border-radius: 999px;
  background: white;
  color: var(--color-primary-dark);
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.toggle-button:hover,
.toggle-button.active {
  border-color: #0b4f99;
  background: #0b4f99;
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(13, 79, 153, 0.18);
}

.schedule-content {
  width: 100%;
  margin-bottom: 40px;
}

.live-status-note {
  margin: 0 0 16px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  background: #fff4d7;
  color: #694500;
  font-size: 0.875rem;
}

@media (max-width: 600px) {
  .schedule-header {
    padding: 36px 20px;
  }

  .actions {
    flex-direction: column;
  }

  .toggle-button {
    width: 100%;
  }
}
</style>
