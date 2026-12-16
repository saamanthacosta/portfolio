<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '../../i18n'
import BaseSection from './BaseSection.vue'
import TimelineItem from '../timeline/TimelineItem.vue'
import type { LocalizedExperienceRecord } from '../../data/experience'
import { experience } from '../../data/experience'
import { useTimelineScrollAnimation } from '../../composables/useTimelineScrollAnimation'

defineOptions({ inheritAttrs: false })

const { t } = useI18n()

const items = computed<LocalizedExperienceRecord[]>(() =>
  experience.map((item) => ({
    ...item,
    company: t(item.company),
    role: t(item.role),
    description: item.description ? t(item.description) : null,
  })),
)

const totalItems = computed<number>(() => experience.length)

const list = ref<HTMLElement | null>(null)
useTimelineScrollAnimation(list)
</script>

<template>
  <BaseSection
    id="experience"
    test-id="experience"
    bg="raised"
    :label="t('experience.label')"
    :title="t('experience.title')"
  >
    <ol
      ref="list"
      data-testid="experience-list"
      class="relative list-none space-y-6"
      :aria-label="t('experience.ariaLabel')"
    >
      <TimelineItem
        v-for="(item, index) in items"
        :key="item.id"
        :item="item"
        :index="index"
        :total-items="totalItems"
      />
    </ol>
  </BaseSection>
</template>
