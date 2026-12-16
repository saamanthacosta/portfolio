<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../../i18n'
import type { SkillKey } from '../../data/experience'
import BaseBadge from '../ui/BaseBadge.vue'

interface SkillBadgeProps {
  label: SkillKey
  category?: string
}

const props = withDefaults(defineProps<SkillBadgeProps>(), {
  category: 'frontend',
})

const { t } = useI18n()

// Complete literal utilities so the Tailwind JIT emits every family.
const hoverClassesByCategory: Record<string, string> = {
  frontend:
    'hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300 dark:hover:bg-blue-900/30 dark:hover:text-blue-300 dark:hover:border-blue-700',
  backend:
    'hover:bg-purple-100 hover:text-purple-700 hover:border-purple-300 dark:hover:bg-purple-900/30 dark:hover:text-purple-300 dark:hover:border-purple-700',
  cloud:
    'hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300 dark:hover:bg-amber-900/30 dark:hover:text-amber-300 dark:hover:border-amber-700',
  database:
    'hover:bg-emerald-100 hover:text-emerald-700 hover:border-emerald-300 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-300 dark:hover:border-emerald-700',
  testing:
    'hover:bg-rose-100 hover:text-rose-700 hover:border-rose-300 dark:hover:bg-rose-900/30 dark:hover:text-rose-300 dark:hover:border-rose-700',
  ai: 'hover:bg-cyan-100 hover:text-cyan-700 hover:border-cyan-300 dark:hover:bg-cyan-900/30 dark:hover:text-cyan-300 dark:hover:border-cyan-700',
}

const resolvedLabel = computed<string>(() => t(`skills.items.${props.label}`))

const hoverClasses = computed<string>(() => hoverClassesByCategory[props.category] ?? '')
</script>

<template>
  <BaseBadge
    variant="neutral"
    size="regular"
    shape="rounded"
    :data-testid="`skills-badge-${category}-${label}`"
    :class="[hoverClasses, 'transition-colors duration-150 ease-out']"
  >
    {{ resolvedLabel }}
  </BaseBadge>
</template>
