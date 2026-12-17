<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../../i18n'
import type en from '../../i18n/en.json'
import type { MessageKey } from '../../i18n/messages'
import { skills } from '../../data/experience'
import type { IconName } from '../ui/icons'
import { revealClasses, revealDelay } from '../../utils/reveal'
import { yearsOfExperience as countYearsOfExperience } from '../../utils/experience'
import BaseCard from '../ui/BaseCard.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseIconBox from '../ui/BaseIconBox.vue'
import BaseSection from '../ui/BaseSection.vue'
import BaseTypography from '../ui/BaseTypography.vue'

interface Highlight {
  key: keyof typeof en.about.highlights
  icon: IconName
}

interface Stat {
  key: string
  value: string
  icon: IconName
  label: MessageKey
  compact?: boolean
  wide?: boolean
}

defineOptions({ inheritAttrs: false })

const { t } = useI18n()

const highlights: Highlight[] = [
  { key: 'a11y', icon: 'accessibility' },
  { key: 'i18n', icon: 'languages' },
  { key: 'components', icon: 'boxes' },
  { key: 'performance', icon: 'zap' },
]

// Years since the earliest role start date, rounded down (e.g. Apr 2019 → 7 in late 2026).
const yearsOfExperience = computed<number>(() => countYearsOfExperience())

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
      icon: 'briefcase',
    },
    {
      key: 'technologies',
      value: technologies,
      label: 'about.stats.technologies',
      icon: 'layers',
    },
    {
      key: 'portuguese',
      value: t('about.languages.portugueseLevel'),
      label: 'about.languages.portuguese',
      icon: 'globe',
    },
    {
      key: 'english',
      value: t('about.languages.englishLevel'),
      label: 'about.languages.english',
      icon: 'globe',
    },
    {
      key: 'location',
      value: t('hero.location'),
      label: 'about.location',
      icon: 'mapPin',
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
        <div class="grid gap-12 md:gap-x-16 md:gap-y-12 md:grid-cols-2 items-stretch">
          <div class="flex flex-col md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-12">
            <div class="mb-12 space-y-6 md:mb-0">
              <BaseTypography as="large-body" variant="muted" class="leading-relaxed" data-testid="about-description">
                {{ t('about.description', { years: yearsOfExperience }) }}
              </BaseTypography>
              <BaseTypography as="large-body" variant="muted" class="leading-relaxed" data-testid="about-ai">
                {{ t('about.ai') }}
              </BaseTypography>
            </div>

            <div class="mt-auto grid grid-cols-1 sm:grid-cols-2 md:mt-0 md:grid-cols-1 lg:grid-cols-2 gap-4">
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
                  <BaseIconBox v-slot="{ iconSize }">
                    <BaseIcon :name="item.icon" :size="iconSize" decorative />
                  </BaseIconBox>
                  <BaseTypography as="small-body" variant="muted" class="font-medium min-w-0 break-words">
                    {{ t(`about.highlights.${item.key}`) }}
                  </BaseTypography>
                </div>
              </BaseCard>
            </div>
          </div>

          <div class="relative flex flex-col md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-12">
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
                  <BaseIconBox size="sm" v-slot="{ iconSize }">
                    <BaseIcon :name="stat.icon" :size="iconSize" decorative />
                  </BaseIconBox>
                </div>
                <BaseTypography as="small-body" variant="muted" class="mt-2 block">
                  {{ t(stat.label) }}
                </BaseTypography>
              </BaseCard>
            </div>

            <div class="relative z-10 mt-auto pt-3 sm:pt-4 md:mt-0 md:pt-0 md:h-full">
              <BaseCard
                variant="default"
                padding="sm"
                radius="sm"
                data-testid="about-education"
                class="transition-[opacity,transform] duration-300 md:h-full"
                :class="revealClasses(isVisible, 5)"
                :style="{ transitionDelay: revealDelay(0.2 + stats.length * 0.1) }"
              >
                <div class="flex items-start gap-3">
                  <BaseIconBox size="sm" v-slot="{ iconSize }">
                    <BaseIcon name="graduationCap" :size="iconSize" decorative />
                  </BaseIconBox>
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
