<script setup lang="ts">
import { computed } from 'vue'
import { useTheme, type Theme } from '../../composables/useTheme'
import { useI18n } from '../../i18n'
import BaseButton from '../ui/BaseButton.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseDropdown from '../ui/BaseDropdown.vue'
import { icons } from '../ui/icons'

type ThemeIcon = 'sun' | 'moon' | 'monitor'

interface ThemeOption {
  value: Theme
  label: string
  icon: ThemeIcon
}

const { theme, setTheme } = useTheme()
const { t } = useI18n()

const icon = computed<ThemeIcon>(() => {
  switch (theme.value) {
    case 'light':
      return 'sun'
    case 'dark':
      return 'moon'
    default:
      return 'monitor'
  }
})

const label = computed<string>(() => {
  switch (theme.value) {
    case 'light':
      return t('accessibility.lightMode')
    case 'dark':
      return t('accessibility.darkMode')
    default:
      return t('accessibility.systemMode')
  }
})

const options = computed<ThemeOption[]>(() => [
  { value: 'light', label: t('accessibility.light'), icon: 'sun' },
  { value: 'dark', label: t('accessibility.dark'), icon: 'moon' },
  { value: 'system', label: t('accessibility.system'), icon: 'monitor' },
])

const selectedIndex = computed<number>(() =>
  options.value.findIndex((option) => option.value === theme.value),
)

const selectTheme = (themeValue: Theme) => {
  setTheme(themeValue)
}
</script>

<template>
  <BaseDropdown id="theme-menu" :selected-index="selectedIndex">
    <template #trigger="{ triggerAttrs, close }">
      <BaseButton
        v-bind="triggerAttrs"
        variant="icon"
        data-testid="theme-toggle"
        :aria-label="label"
        :title="label"
        @keydown.tab="close"
      >
      <BaseIcon size="md" decorative>
        <path v-for="(d, pathIndex) in icons[icon]" :key="pathIndex" :d="d" />
      </BaseIcon>
      </BaseButton>
    </template>

    <template #menu="{ menuAttrs }">
      <div
        v-bind="menuAttrs"
        data-testid="theme-menu"
        :aria-label="t('accessibility.themeOptions')"
        class="absolute right-0 mt-2 w-40 bg-white dark:bg-zinc-800 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-700 py-2 z-50"
      >

        <button
          v-for="option in options"
          :key="option.value"
          type="button"
          role="menuitemradio"
          :data-testid="`theme-option-${option.value}`"
          :aria-checked="theme === option.value"
          @click="selectTheme(option.value)"
          class="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-100 cursor-pointer"
          :class="theme === option.value
            ? 'text-musgo-600 dark:text-musgo-400 bg-musgo-50 dark:bg-musgo-900/30'
            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'"
        >
          <BaseIcon size="sm" decorative>
            <path v-for="(d, pathIndex) in icons[option.icon]" :key="pathIndex" :d="d" />
          </BaseIcon>
          <span>{{ option.label }}</span>
          <BaseIcon v-if="theme === option.value" size="sm" class="ml-auto text-musgo-500" decorative>
            <path v-for="(d, pathIndex) in icons.check" :key="pathIndex" :d="d" />
          </BaseIcon>
        </button>
      </div>
    </template>
  </BaseDropdown>
</template>
