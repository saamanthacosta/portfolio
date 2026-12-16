<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '../../i18n'
import BaseBadge from '../ui/BaseBadge.vue'
import BaseCard from '../ui/BaseCard.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseTypography from '../ui/BaseTypography.vue'
import type { LocalizedExperienceRecord } from '../../data/experience'
import { useAnimeHover } from '../../composables/useAnimeHover'
import { toKebabCase } from '../../utils/testId'

interface TimelineItemProps {
  item: LocalizedExperienceRecord
  index: number
  totalItems: number
}

const props = defineProps<TimelineItemProps>()

const { t } = useI18n()

const isConfidential = computed<boolean>(
  () => props.item.description === null && props.item.isCurrent,
)
const isLast = computed<boolean>(() => props.index >= props.totalItems - 1)
const isAccentDot = computed<boolean>(() => props.item.isCurrent || props.index === 0)
const testIdKey = computed<string>(() => toKebabCase(props.item.id))

const cardRef = ref<HTMLElement | null>(null)
const { onMouseEnter, onMouseLeave } = useAnimeHover(cardRef)
</script>

<template>
  <li
    :data-testid="`experience-item-${testIdKey}`"
    data-timeline-card
    class="relative"
  >
    <div class="flex gap-6 md:gap-8">
      <div class="relative flex flex-col items-center flex-shrink-0 w-8 md:w-10">
        <div
          class="w-4 h-4 rounded-full bg-white dark:bg-zinc-800 border-2 transition-[border-color,box-shadow] duration-200 z-10"
          :class="[
            isAccentDot
              ? 'border-pink-500 dark:border-pink-400 shadow-[0_0_0_3px_#ffffff] dark:shadow-[0_0_0_3px_#18181b]'
              : 'border-musgo-500 dark:border-musgo-400',
            item.isCurrent ? 'motion-safe:animate-pulse' : '',
          ]"
          data-timeline-dot
          :data-testid="`experience-item-${testIdKey}-dot`"
        />
        <div
          v-if="!isLast"
          class="absolute left-1/2 -translate-x-1/2 top-4 -bottom-6 w-0.5 origin-top"
          :class="index === 0 ? 'bg-gradient-to-b from-pink-500 to-musgo-500 dark:from-pink-400 dark:to-musgo-500' : 'bg-musgo-500 dark:bg-musgo-400'"
          data-timeline-line
          :data-testid="`experience-item-${testIdKey}-connector`"
        />
      </div>

      <div class="flex-1" :class="!isLast ? 'pb-10' : ''">
        <div
          ref="cardRef"
          class="rounded-2xl"
          @mouseenter="onMouseEnter"
          @mouseleave="onMouseLeave"
        >
          <BaseCard variant="solid" padding="md" radius="md">
            <div class="flex items-center gap-2 mb-3 flex-wrap">
              <BaseTypography as="mono" variant="muted" :data-testid="`experience-item-${testIdKey}-period`">
                {{ t(`experience.items.${item.id}.period`) }}
              </BaseTypography>
              <BaseBadge
                v-if="item.isCurrent"
                variant="accent"
                size="compact"
                shape="pill"
                class="ml-auto"
                :data-testid="`experience-item-${testIdKey}-current`"
              >
                {{ t('experience.currentlyHere') }}
              </BaseBadge>
            </div>

            <BaseTypography as="h3" class="mb-1" :data-testid="`experience-item-${testIdKey}-company`">
              {{ item.company }}
            </BaseTypography>
            <BaseTypography as="body" variant="primary" class="mb-4 font-medium" :data-testid="`experience-item-${testIdKey}-role`">
              {{ item.role }}
            </BaseTypography>

            <BaseTypography v-if="item.description" as="body" variant="muted" class="leading-relaxed mb-4" :data-testid="`experience-item-${testIdKey}-description`">
              {{ item.description }}
            </BaseTypography>

            <BaseTypography v-else-if="item.isCurrent" as="body" variant="muted" class="mb-4">
              {{ t('experience.confidentialDescription') }}
            </BaseTypography>

            <BaseCard
              v-if="isConfidential"
              variant="muted"
              padding="sm"
              radius="none"
              :bordered="false"
              class="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 mb-4"
            >
              <BaseIcon class="flex-shrink-0 text-pink-500 dark:text-pink-400" size="sm" decorative>
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </BaseIcon>
              <span>{{ t('experience.confidential') }}</span>
            </BaseCard>

            <div v-if="item.tech.length > 0" class="space-y-2" :data-testid="`experience-item-${testIdKey}-tech`">
              <BaseTypography as="caption" variant="muted" class="text-[10px]">
                {{ t('experience.techStack') }}
              </BaseTypography>
              <div class="flex flex-wrap gap-2">
                <BaseBadge
                  v-for="tech in item.tech"
                  :key="tech"
                  variant="muted"
                  size="compact"
                  shape="rounded"
                >
                  {{ tech }}
                </BaseBadge>
              </div>
            </div>
          </BaseCard>
        </div>
      </div>
    </div>
  </li>
</template>
