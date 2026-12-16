<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../../i18n'
import type en from '../../i18n/en.json'
import type { MessageKey } from '../../i18n/messages'
import { experience, skills } from '../../data/experience'
import { revealClasses, revealDelay } from '../../utils/reveal'
import BaseCard from '../ui/BaseCard.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseSection from '../ui/BaseSection.vue'
import BaseTypography from '../ui/BaseTypography.vue'

interface Highlight {
  key: keyof typeof en.about.highlights
  icon: string
}

interface Stat {
  key: string
  value: string
  icon: string[]
  label: MessageKey
  compact?: boolean
  wide?: boolean
}

defineOptions({ inheritAttrs: false })

const { t } = useI18n()

const highlights: Highlight[] = [
  { key: 'a11y', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
  { key: 'i18n', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4' },
  {
    key: 'components',
    icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
  },
  { key: 'performance', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
]

const globeIcon = [
  'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
  'M2 12h20',
  'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
]

const locationIcon = [
  'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z',
  'M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
]

const graduationCapIcon = [
  'M22 10 12 5 2 10l10 5 10-5Z',
  'M6 12v5c0 1.657 2.686 3 6 3s6-1.343 6-3v-5',
  'M22 10v6',
]

// Years since the earliest role start date, rounded down (e.g. Apr 2019 → 7 in late 2026).
const yearsOfExperience = computed<number>(() => {
  const earliestStart = [...experience].map((item) => item.startDate).sort()[0]!
  const year = Number(earliestStart.slice(0, 4))
  const month = Number(earliestStart.slice(5, 7))
  const start = new Date(year, month - 1, 1)
  const now = new Date()
  const months =
    (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())
  return Math.max(0, Math.floor(months / 12))
})

const stats = computed<Stat[]>(() => {
  const technologyCount = new Set(Object.values(skills).flat()).size
  const technologies =
    technologyCount < 10
      ? `${technologyCount}`
      : `${Math.floor(technologyCount / 10) * 10}+`

  return [
    {
      key: 'years',
      value: `${yearsOfExperience.value}+`,
      label: 'about.stats.years',
      icon: [
        'M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2',
        'M20 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z',
      ],
    },
    {
      key: 'technologies',
      value: technologies,
      label: 'about.stats.technologies',
      icon: [
        'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z',
        'm22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65',
        'm22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65',
      ],
    },
    {
      key: 'portuguese',
      value: t('about.languages.portugueseLevel'),
      label: 'about.languages.portuguese',
      icon: globeIcon,
    },
    {
      key: 'english',
      value: t('about.languages.englishLevel'),
      label: 'about.languages.english',
      icon: globeIcon,
    },
    {
      key: 'location',
      value: t('hero.location'),
      label: 'about.location',
      icon: locationIcon,
      compact: true,
      wide: true,
    },
  ]
})
</script>

<template>
  <BaseSection
    id="about"
    test-id="about"
    bg="default"
    :label="t('about.label')"
    :title="t('about.title')"
  >
    <template #default="{ isVisible }">
      <div
        class="transition-[opacity,transform] duration-500 ease-out"
        :class="revealClasses(isVisible)"
        :style="{ transitionDelay: revealDelay(0.15) }"
      >
        <div class="grid md:grid-cols-2 gap-12 md:gap-16 items-stretch">
          <div class="flex flex-col">
            <div class="mb-12 space-y-6">
              <BaseTypography as="large-body" variant="muted" class="leading-relaxed" data-testid="about-description">
                {{ t('about.description', { years: yearsOfExperience }) }}
              </BaseTypography>
              <BaseTypography as="large-body" variant="muted" class="leading-relaxed" data-testid="about-ai">
                {{ t('about.ai') }}
              </BaseTypography>
            </div>

            <div class="mt-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-4">
              <BaseCard
                v-for="(item, index) in highlights"
                :key="item.key"
                variant="default"
                padding="sm"
                radius="sm"
                :data-testid="`about-highlight-${item.key}`"
                class="transition-[opacity,transform] duration-300"
                :class="revealClasses(isVisible, 5)"
                :style="{ transitionDelay: revealDelay(0.4 + index * 0.1) }"
              >
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg bg-musgo-100 dark:bg-musgo-900 flex items-center justify-center flex-shrink-0">
                    <BaseIcon class="text-musgo-600 dark:text-musgo-400" decorative>
                      <path :d="item.icon" />
                    </BaseIcon>
                  </div>
                  <BaseTypography as="small-body" variant="muted" class="font-medium min-w-0 break-words">
                    {{ t(`about.highlights.${item.key}`) }}
                  </BaseTypography>
                </div>
              </BaseCard>
            </div>
          </div>

          <div class="relative flex flex-col">
            <div
              aria-hidden="true"
              class="pointer-events-none absolute inset-0 hidden rounded-[3rem] bg-gradient-to-br from-musgo-50 to-pink-50 blur-3xl transition-[opacity,transform] duration-700 ease-out md:block dark:from-musgo-900/40 dark:to-pink-900/20"
              :class="isVisible ? 'opacity-60 scale-100 dark:opacity-50' : 'opacity-0 scale-90'"
            />

            <div class="relative z-10 grid grid-cols-2 gap-3 sm:gap-4">
              <BaseCard
                v-for="(stat, index) in stats"
                :key="stat.key"
                variant="default"
                padding="sm"
                radius="sm"
                :data-testid="`about-stat-${stat.key}`"
                class="transition-[opacity,transform] duration-300"
                :class="[revealClasses(isVisible, 5), stat.wide ? 'col-span-2' : '']"
                :style="{ transitionDelay: revealDelay(0.2 + index * 0.1) }"
              >
                <div class="flex items-start justify-between gap-3">
                  <BaseTypography
                    as="span"
                    variant="primary"
                    class="block tabular-nums"
                    :style="
                      stat.compact
                        ? { fontSize: '1.25rem', lineHeight: '1.2' }
                        : { fontSize: '1.875rem', lineHeight: '1' }
                    "
                  >
                    {{ stat.value }}
                  </BaseTypography>
                  <div class="w-9 h-9 rounded-lg bg-musgo-100 dark:bg-musgo-900 flex items-center justify-center flex-shrink-0">
                    <BaseIcon size="sm" class="text-musgo-600 dark:text-musgo-400" decorative>
                      <path v-for="(d, pathIndex) in stat.icon" :key="pathIndex" :d="d" />
                    </BaseIcon>
                  </div>
                </div>
                <BaseTypography as="small-body" variant="muted" class="mt-2 block">
                  {{ t(stat.label) }}
                </BaseTypography>
              </BaseCard>
            </div>

            <div class="relative z-10 mt-auto pt-3 sm:pt-4">
              <BaseCard
                variant="default"
                padding="sm"
                radius="sm"
                data-testid="about-education"
                class="transition-[opacity,transform] duration-300"
                :class="revealClasses(isVisible, 5)"
                :style="{ transitionDelay: revealDelay(0.2 + stats.length * 0.1) }"
              >
                <div class="flex items-start gap-3">
                  <div class="w-9 h-9 rounded-lg bg-musgo-100 dark:bg-musgo-900 flex items-center justify-center flex-shrink-0">
                    <BaseIcon size="sm" class="text-musgo-600 dark:text-musgo-400" decorative>
                      <path v-for="(d, pathIndex) in graduationCapIcon" :key="pathIndex" :d="d" />
                    </BaseIcon>
                  </div>
                  <div class="min-w-0">
                    <BaseTypography as="caption" variant="muted">
                      {{ t('about.education.label') }}
                    </BaseTypography>
                    <div class="mt-2 space-y-2">
                      <div data-testid="about-education-masters">
                        <BaseTypography as="small-body" class="font-medium">
                          {{ t('about.education.masters') }}
                        </BaseTypography>
                        <BaseTypography as="small-body" variant="muted" class="block">
                          {{ t('about.education.mastersSchool') }}
                        </BaseTypography>
                      </div>
                      <div data-testid="about-education-bachelors">
                        <BaseTypography as="small-body" class="font-medium">
                          {{ t('about.education.bachelors') }}
                        </BaseTypography>
                        <BaseTypography as="small-body" variant="muted" class="block">
                          {{ t('about.education.bachelorsSchool') }}
                        </BaseTypography>
                      </div>
                    </div>
                  </div>
                </div>
              </BaseCard>
            </div>
          </div>
        </div>
      </div>
    </template>
  </BaseSection>
</template>
