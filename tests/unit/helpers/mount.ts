import { mount } from '@vue/test-utils'
import { createI18n, type I18n } from 'vue-i18n'
import type { Component } from 'vue'
import en from '@/i18n/en.json'
import ptBR from '@/i18n/pt-BR.json'
import { setLocale, type Locale } from '@/i18n'
import { clickOutside } from '@/directives/clickOutside'

/** Fresh `vue-i18n` instance per mount so locale state never leaks between tests. */
export const createTestI18n = (locale: Locale = 'en'): I18n =>
  createI18n({
    legacy: false,
    locale,
    fallbackLocale: 'en',
    messages: { en, 'pt-BR': ptBR },
  })

export interface MountComponentOptions {
  /** Locale for both the injected instance and the `src/i18n` singleton. */
  locale?: Locale
  props?: Record<string, unknown>
  slots?: Record<string, unknown>
  attrs?: Record<string, unknown>
  /** Attach the mounted tree to a live element (needed for focus assertions). */
  attachTo?: Element
}

export interface MountedComponent {
  wrapper: ReturnType<typeof mount>
  i18n: I18n
}

/**
 * Mounts a component with a fresh i18n instance and the real `click-outside`
 * directive. Also resets the module-level locale singleton (`getLocale`), which
 * `LanguageToggle` and `App` read directly.
 */
const mountWithGlobals = mount as unknown as (
  component: Component,
  options: Record<string, unknown>,
) => ReturnType<typeof mount>

export const mountComponent = (
  component: Component,
  { locale = 'en', ...options }: MountComponentOptions = {},
): MountedComponent => {
  setLocale(locale)
  const i18n = createTestI18n(locale)
  const wrapper = mountWithGlobals(component, {
    ...options,
    global: {
      plugins: [i18n],
      directives: { 'click-outside': clickOutside },
    },
  })
  return { wrapper, i18n }
}
