<script setup lang="ts">
import { useI18n } from '../../i18n'
import { skills } from '../../data/experience'
import type { IconName } from '../ui/icons'
import type { Skills } from '../../data/experience'
import { CARD_REVEAL_PROPERTIES, revealClasses, staggeredRevealDelay } from '../../utils/reveal'
import BaseCard from '../ui/BaseCard.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseSection from '../ui/BaseSection.vue'
import BaseTypography from '../ui/BaseTypography.vue'
import SkillBadge from './SkillBadge.vue'

defineOptions({ inheritAttrs: false })

interface Category {
  key: keyof Skills
  icon: IconName
  color: string
  hover: string
}

const { t } = useI18n()

const categories: Category[] = [
  {
    key: 'frontend',
    icon: 'monitor',
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    hover: 'motion-safe:hover:bg-blue-50 motion-safe:hover:border-blue-300 dark:motion-safe:hover:bg-blue-900/30 dark:motion-safe:hover:border-blue-700',
  },
  {
    key: 'backend',
    icon: 'settings',
    color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    hover: 'motion-safe:hover:bg-purple-50 motion-safe:hover:border-purple-300 dark:motion-safe:hover:bg-purple-900/30 dark:motion-safe:hover:border-purple-700',
  },
  {
    key: 'cloud',
    icon: 'cloud',
    color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    hover: 'motion-safe:hover:bg-amber-50 motion-safe:hover:border-amber-300 dark:motion-safe:hover:bg-amber-900/30 dark:motion-safe:hover:border-amber-700',
  },
  {
    key: 'database',
    icon: 'database',
    color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
    hover: 'motion-safe:hover:bg-emerald-50 motion-safe:hover:border-emerald-300 dark:motion-safe:hover:bg-emerald-900/30 dark:motion-safe:hover:border-emerald-700',
  },
  {
    key: 'testing',
    icon: 'listChecks',
    color: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',
    hover: 'motion-safe:hover:bg-rose-50 motion-safe:hover:border-rose-300 dark:motion-safe:hover:bg-rose-900/30 dark:motion-safe:hover:border-rose-700',
  },
  {
    key: 'ai',
    icon: 'sparkles',
    color: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400',
    hover: 'motion-safe:hover:bg-cyan-50 motion-safe:hover:border-cyan-300 dark:motion-safe:hover:bg-cyan-900/30 dark:motion-safe:hover:border-cyan-700',
  },
]

const categoriesByKey: Record<string, Category> = Object.fromEntries(
  categories.map((category) => [category.key, category]),
)

const categoryMeta = (key: string): Category => categoriesByKey[key]!

const getCategoryIndex = (key: keyof Skills) =>
  categories.findIndex((c) => c.key === key)
</script>

<template>
  <BaseSection
    id="skills"
    test-id="skills"
    bg="default"
    :label="t('skills.label')"
    :title="t('skills.title')"
  >
    <template #default="{ isVisible }">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <BaseCard
          v-for="(categorySkills, categoryKey) in skills"
          :key="categoryKey"
          :data-testid="`skills-category-${categoryKey}`"
          variant="default"
          padding="md"
          radius="md"
          hoverable
          hover-effect="calm"
          :hover-tint="categoryMeta(categoryKey).hover"
          class="duration-300"
          :style="{ transitionDelay: staggeredRevealDelay(0.2 + getCategoryIndex(categoryKey) * 0.15, CARD_REVEAL_PROPERTIES) }"
          :class="revealClasses(isVisible, 5)"
        >
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center" :class="categoryMeta(categoryKey).color">
              <BaseIcon :name="categoryMeta(categoryKey).icon" decorative />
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
