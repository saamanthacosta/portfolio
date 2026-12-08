<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { skills } from '../../data/experience'
import type { Skills } from '../../data/experience'
import BaseCard from '../ui/BaseCard.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseSection from '../ui/BaseSection.vue'
import BaseTypography from '../ui/BaseTypography.vue'
import SkillBadge from './SkillBadge.vue'

defineOptions({ inheritAttrs: false })

interface Category {
  key: keyof Skills
  icon: string
  color: string
  hover: string
}

const { t } = useI18n()

const categories: Category[] = [
  {
    key: 'frontend',
    icon: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    hover: 'motion-safe:hover:bg-blue-50 motion-safe:hover:border-blue-300 dark:motion-safe:hover:bg-blue-900/30 dark:motion-safe:hover:border-blue-700',
  },
  {
    key: 'backend',
    icon: 'M2 2h20v6H2zM2 10h20v6H2zM2 18h20',
    color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    hover: 'motion-safe:hover:bg-purple-50 motion-safe:hover:border-purple-300 dark:motion-safe:hover:bg-purple-900/30 dark:motion-safe:hover:border-purple-700',
  },
  {
    key: 'cloud',
    icon: 'M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z',
    color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    hover: 'motion-safe:hover:bg-amber-50 motion-safe:hover:border-amber-300 dark:motion-safe:hover:bg-amber-900/30 dark:motion-safe:hover:border-amber-700',
  },
  {
    key: 'database',
    icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM6 12a6 6 0 1 1 12 0',
    color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
    hover: 'motion-safe:hover:bg-emerald-50 motion-safe:hover:border-emerald-300 dark:motion-safe:hover:bg-emerald-900/30 dark:motion-safe:hover:border-emerald-700',
  },
  {
    key: 'testing',
    icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
    color: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',
    hover: 'motion-safe:hover:bg-rose-50 motion-safe:hover:border-rose-300 dark:motion-safe:hover:bg-rose-900/30 dark:motion-safe:hover:border-rose-700',
  },
  {
    key: 'ai',
    icon: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',
    color: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400',
    hover: 'motion-safe:hover:bg-cyan-50 motion-safe:hover:border-cyan-300 dark:motion-safe:hover:bg-cyan-900/30 dark:motion-safe:hover:border-cyan-700',
  },
]

const getCategoryIndex = (key: keyof Skills) =>
  categories.findIndex((c) => c.key === key)

// Calm BaseCard transitions property order: opacity, translate, background-color, border-color.
// Stagger only the reveal; the hover tint must start immediately and clear on mouse-out.
const revealTransitionDelay = (offset: number): string => {
  const delay = `${offset}s`
  return `${delay}, ${delay}, 0s, 0s`
}
</script>

<template>
  <BaseSection
    id="skills"
    bg="default"
    :label="t('skills.label')"
    :title="t('skills.title')"
  >
    <template #default="{ isVisible }">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <BaseCard
          v-for="(categorySkills, categoryKey) in skills"
          :key="categoryKey"
          variant="default"
          padding="md"
          radius="md"
          hoverable
          hover-effect="calm"
          :hover-tint="categories.find((c) => c.key === categoryKey)?.hover"
          class="duration-300"
          :style="{ transitionDelay: revealTransitionDelay(0.2 + getCategoryIndex(categoryKey) * 0.15) }"
          :class="isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'"
        >
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center" :class="categories.find((c) => c.key === categoryKey)?.color">
              <BaseIcon decorative>
                <path :d="categories.find((c) => c.key === categoryKey)?.icon" />
              </BaseIcon>
            </div>
            <BaseTypography as="h3" class="font-body text-base md:text-lg">
              {{ t(`skills.categories.${categoryKey}`) }}
            </BaseTypography>
          </div>

          <div class="flex flex-wrap gap-2">
            <SkillBadge
              v-for="skill in categorySkills"
              :key="skill"
              :label="skill"
              :category="categoryKey"
            />
          </div>
        </BaseCard>
      </div>
    </template>
  </BaseSection>
</template>
