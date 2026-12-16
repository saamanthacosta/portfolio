import { createI18n, useI18n as useVueI18n } from 'vue-i18n'
import type { MessageKey } from './messages'
import en from './en.json'
import ptBR from './pt-BR.json'

const STORAGE_KEY = 'portfolio-locale'
const VALID_LOCALES = ['en', 'pt-BR'] as const
export type Locale = (typeof VALID_LOCALES)[number]

const isLocale = (value: string): value is Locale =>
  (VALID_LOCALES as readonly string[]).includes(value)

const getDefaultLocale = (): Locale => {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored && isLocale(stored)) {
    return stored
  }

  const browserLang = navigator.language
  if (browserLang.startsWith('pt')) {
    return 'pt-BR'
  }
  return 'en'
}

const setDocumentLang = (locale: Locale): void => {
  document.documentElement.setAttribute('lang', locale === 'pt-BR' ? 'pt-BR' : 'en')
}

const defaultLocale = getDefaultLocale()

export const i18n = createI18n({
  legacy: false,
  locale: defaultLocale,
  fallbackLocale: 'en',
  messages: {
    en,
    'pt-BR': ptBR,
  },
})

setDocumentLang(defaultLocale)

export const useI18n = (): { t: (key: MessageKey, named?: Record<string, unknown>) => string } => {
  const { t } = useVueI18n()
  return {
    t: (key, named) => t(key, named ?? {}),
  }
}

export const setLocale = (locale: Locale): void => {
  i18n.global.locale.value = locale
  localStorage.setItem(STORAGE_KEY, locale)
  setDocumentLang(locale)
}

export const getLocale = (): Locale => {
  const current = i18n.global.locale.value
  return isLocale(current) ? current : 'en'
}

export const cycleLocale = (): void => {
  const currentIndex = VALID_LOCALES.indexOf(getLocale())
  const nextIndex = (currentIndex + 1) % VALID_LOCALES.length
  setLocale(VALID_LOCALES[nextIndex]!)
}
