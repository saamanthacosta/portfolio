<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../../i18n'
import BaseSection from './BaseSection.vue'
import TimelineItem from '../timeline/TimelineItem.vue'
import type { LocalizedExperienceRecord } from '../../data/experience'
import { experience } from '../../data/experience'
import { revealClasses } from '../../utils/reveal'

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
</script>

<template>
  <BaseSection
    id="experience"
    test-id="experience"
    bg="raised"
    :label="t('experience.label')"
    :title="t('experience.title')"
  >
    <template #default="{ isVisible }">
      <ol
        data-testid="experience-list"
        class="relative list-none space-y-6 transition-[opacity,transform] duration-500 ease-out"
        :class="revealClasses(isVisible)"
        :aria-label="t('experience.ariaLabel')"
      >
        <TimelineItem
          v-for="(item, index) in items"
          :key="item.id"
          :item="item"
          :index="index"
          :is-visible="isVisible"
          :total-items="totalItems"
        />
      </ol>
    </template>
  </BaseSection>
</template>
