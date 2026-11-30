<template>
  <section class="schedule-board">
    <div class="schedule-header">
      <h2>{{ t(preview ? 'calendarPreview.schedules' : 'scheduleFullCalendar.title') }}</h2>
      <p>{{ t('scheduleFullCalendar.description') }}</p>
    </div>

    <div class="calendar-tabs">
      <button
        v-for="category in calendarCategories"
        :key="category.id"
        class="calendar-category-button"
        :class="{ active: selectedCategoryId === category.id }"
        type="button"
        @click="selectedCategoryId = category.id"
      >
        {{ category.label }}
      </button>
    </div>

    <div v-if="selectedCategory" class="calendar-frame-wrapper">
      <div class="calendar-frame-header">
        <h3>{{ selectedCategory.label }}</h3>
        <a :href="selectedCategory.url" target="_blank" rel="noopener">
          {{ t('scheduleFullCalendar.openFullCalendar') }}
        </a>
      </div>

      <iframe
        v-if="selectedCategory.embedUrl"
        :title="`${t(preview ? 'calendarPreview.calendarTitle' : 'scheduleFullCalendar.frameTitle')} ${selectedCategory.label}`"
        :src="selectedCategory.embedUrl"
        class="calendar-frame"
        loading="lazy"
      />
      <p v-else class="state-card">{{ t('calendarPreview.embeddedPending') }}</p>
    </div>

    <div v-else class="state-card">
      {{ t('scheduleFullCalendar.empty') }}
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from '../i18n'

const { t } = useI18n()
const props = defineProps({ preview: Object })

const publishedCalendar2026 = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRlt60NOmuEHBMR0dMMSe6N7U7bmFkvBPJ_UX1k7rAVTPqUoWnB7-wEKPtHl74Owm-zexTk5KepTTs0/pubhtml'
const categoryTabs = [
  ['sub16', 'sub16', 1946814567],
  ['parentChildMini', 'parentChildMini', 609455942],
  ['first-phase-mixed', 'firstPhaseMixed', 1057529267],
  ['first-phase-male', 'firstPhaseMale', 2067354137],
  ['first-phase-female', 'firstPhaseFemale', 381487257],
  ['second-phase-mixed', 'secondPhaseMixed', 109933911],
  ['second-phase-male', 'secondPhaseMale', 1992541591],
  ['second-phase-female', 'secondPhaseFemale', 108382013],
  ['cup-mixed', 'cupMixed', 1652358830],
  ['cup-male', 'cupMale', 1027930941],
  ['cup-female', 'cupFemale', 299876945],
]

const calendarCategories = computed(() => categoryTabs.map(([id, label, gid]) => {
  const publishedUrl = props.preview ? props.preview.publishedCalendarUrl : publishedCalendar2026
  const embedUrl = publishedUrl ? new URL(publishedUrl) : null
  embedUrl?.searchParams.set('gid', gid)
  embedUrl?.searchParams.set('single', 'true')
  const embedHref = embedUrl?.href
  return {
    id,
    label: t(`scheduleFullCalendar.categories.${label}`),
    embedUrl: embedHref,
    url: embedHref ?? `https://docs.google.com/spreadsheets/d/${props.preview.matchesWorkbook}/edit#gid=${gid}`,
  }
}))

const selectedCategoryId = ref(calendarCategories.value[0]?.id || '')

const selectedCategory = computed(() =>
  calendarCategories.value.find((category) => category.id === selectedCategoryId.value)
)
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

.calendar-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.calendar-category-button {
  padding: 12px 16px;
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
    box-shadow 0.2s ease;
}

  .calendar-category-button:hover,
  .calendar-category-button.active {
    background: #0b4f99;
    color: #ffffff;
    border-color: #0b4f99;
    transform: translateY(-1px);
    box-shadow: 0 8px 18px rgba(13, 79, 153, 0.18);
  }

.calendar-frame-wrapper {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.calendar-frame-header {
  padding: 18px 22px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-background);
}

.calendar-frame-header h3 {
  margin: 0;
  color: var(--color-primary-dark);
  font-size: 20px;
  font-weight: 800;
  line-height: 1.2;
}

.calendar-frame {
  display: block;
  width: 100%;
  min-height: 720px;
  border: 0;
  background: white;
}

.calendar-frame-header a {
  display: inline-block;
  margin-top: 4px;
  color: var(--color-primary-dark, #0b4f99);
  font-weight: 700;
}

.state-card {
  padding: 32px 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  box-shadow: var(--shadow-sm);
}

@media (max-width: 600px) {
  .calendar-tabs {
    flex-direction: column;
  }

  .calendar-category-button {
    width: 100%;
  }

  .calendar-frame {
    min-height: clamp(320px, 75dvh, 620px);
  }
}
</style>
