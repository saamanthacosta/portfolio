<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import BaseButton from '../ui/BaseButton.vue'
import BaseDropdown from '../ui/BaseDropdown.vue'
import { getLocale, setLocale, type Locale } from '../../i18n'

defineOptions({ inheritAttrs: false })

interface LocaleOption {
  value: Locale
  flag: string
  code: string
  label: string
}

const { t } = useI18n()

const options: readonly LocaleOption[] = [
  { value: 'en', flag: '🇺🇸', code: 'EN-US', label: 'English' },
  { value: 'pt-BR', flag: '🇧🇷', code: 'PT-BR', label: 'Português' },
] as const

const currentLocale = computed<Locale>(() => getLocale())
const currentIndex = computed<number>(() =>
  options.findIndex((o) => o.value === currentLocale.value),
)
const currentOption = computed<LocaleOption>(
  () => options.find((o) => o.value === currentLocale.value) ?? options[0]!,
)

const triggerLabel = computed<string>(() => t('accessibility.languageToggle'))
const menuLabel = computed<string>(() => t('accessibility.selectLanguage'))

const select = (locale: Locale): void => {
  setLocale(locale)
}
</script>

<template>
  <BaseDropdown
    id="language-menu"
    :selected-index="currentIndex"
    focus-on-open="always"
    open-on-trigger-keys
  >
    <template #trigger="{ triggerAttrs }">
      <BaseButton
        v-bind="triggerAttrs"
        variant="icon"
        data-testid="language-toggle"
        :aria-label="triggerLabel"
        :title="triggerLabel"
      >
        <span class="text-xl leading-none" aria-hidden="true">{{ currentOption.flag }}</span>
        <span class="sr-only">{{ currentOption.label }}</span>
      </BaseButton>
    </template>

    <template #menu="{ menuAttrs }">
      <ul
        v-bind="menuAttrs"
        data-testid="language-menu"
        :aria-label="menuLabel"
        class="absolute right-0 mt-2 w-44 bg-white dark:bg-zinc-800 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-700 py-2 z-50 focus:outline-none"
      >
        <li
          v-for="option in options"
          :key="option.value"
          role="none"
        >
          <button
            type="button"
            role="menuitemradio"
            :data-testid="`language-option-${option.value.toLowerCase()}`"
            :aria-checked="option.value === currentLocale"
            :aria-label="option.label"
            @click="select(option.value)"
            class="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-[background-color,color] duration-100 cursor-pointer focus:outline-none focus-visible:bg-zinc-100 dark:focus-visible:bg-zinc-700"
            :class="option.value === currentLocale
              ? 'text-musgo-600 dark:text-musgo-400 bg-musgo-50 dark:bg-musgo-900/30'
              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'"
          >
            <span class="text-xl leading-none" aria-hidden="true">{{ option.flag }}</span>
            <span class="font-medium">{{ option.code }}</span>
            <span class="ml-auto text-xs text-zinc-500 dark:text-zinc-400">{{ option.label }}</span>
          </button>
        </li>
      </ul>
    </template>
  </BaseDropdown>
</template>
