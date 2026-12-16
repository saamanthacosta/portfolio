import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import en from '@/i18n/en.json'
import ptBR from '@/i18n/pt-BR.json'
import { experience, skills } from '@/data/experience'

const loadI18n = async () => {
  vi.resetModules()
  return import('@/i18n')
}

const setBrowserLanguage = (language: string): void => {
  Object.defineProperty(window.navigator, 'language', {
    configurable: true,
    value: language,
  })
}

const flattenKeys = (value: unknown, prefix = ''): string[] => {
  if (typeof value !== 'object' || value === null) {
    return [prefix]
  }
  return Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) =>
    flattenKeys(nested, prefix ? `${prefix}.${key}` : key),
  )
}

describe('i18n, locale persistence', () => {
  beforeEach(() => {
    localStorage.clear()
    setBrowserLanguage('en-US')
  })

  it('uses a stored valid locale over the browser language', async () => {
    localStorage.setItem('portfolio-locale', 'pt-BR')
    setBrowserLanguage('en-US')
    const mod = await loadI18n()
    expect(mod.getLocale()).toBe('pt-BR')
    expect(mod.i18n.global.locale.value).toBe('pt-BR')
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('falls back to the browser language when the stored locale is invalid', async () => {
    localStorage.setItem('portfolio-locale', 'fr')
    setBrowserLanguage('pt-BR')
    const mod = await loadI18n()
    expect(mod.getLocale()).toBe('pt-BR')
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('falls back to the browser language when storage is empty', async () => {
    setBrowserLanguage('pt-BR')
    const mod = await loadI18n()
    expect(mod.getLocale()).toBe('pt-BR')
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('defaults to English for other or absent browser languages', async () => {
    document.documentElement.setAttribute('lang', 'fr')
    setBrowserLanguage('de-DE')
    const german = await loadI18n()
    expect(german.getLocale()).toBe('en')
    expect(document.documentElement.lang).toBe('en')

    document.documentElement.setAttribute('lang', 'fr')
    localStorage.setItem('portfolio-locale', 'xx')
    setBrowserLanguage('en-US')
    const fallback = await loadI18n()
    expect(fallback.getLocale()).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('persists the locale and updates the html lang attribute', async () => {
    const mod = await loadI18n()

    mod.setLocale('pt-BR')
    expect(mod.getLocale()).toBe('pt-BR')
    expect(localStorage.getItem('portfolio-locale')).toBe('pt-BR')
    expect(document.documentElement.lang).toBe('pt-BR')

    mod.setLocale('en')
    expect(mod.getLocale()).toBe('en')
    expect(localStorage.getItem('portfolio-locale')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('falls back to English when the current locale is unknown', async () => {
    const mod = await loadI18n()
    Reflect.set(mod.i18n.global.locale, 'value', 'xx')
    expect(mod.getLocale()).toBe('en')
  })

  it('cycles between the two locales', async () => {
    const mod = await loadI18n()
    mod.setLocale('en')

    mod.cycleLocale()
    expect(mod.getLocale()).toBe('pt-BR')

    mod.cycleLocale()
    expect(mod.getLocale()).toBe('en')
  })
})

describe('i18n message parity', () => {
  it('has identical key sets in en and pt-BR', () => {
    const englishKeys = flattenKeys(en).sort()
    const portugueseKeys = flattenKeys(ptBR).sort()
    expect(englishKeys).toEqual(portugueseKeys)
  })

  it('defines a label for every skill and experience key used by the data', () => {
    const skillKeys = Object.keys(en.skills.items)
    Object.values(skills)
      .flat()
      .forEach((skill) => {
        expect(skillKeys).toContain(skill)
      })

    experience.forEach((item) => {
      expect(en.experience.items[item.id as keyof typeof en.experience.items]).toBeDefined()
      expect(
        ptBR.experience.items[item.id as keyof typeof ptBR.experience.items],
      ).toBeDefined()
      if (item.description !== null) {
        expect(
          en.experience.items[item.id as keyof typeof en.experience.items],
        ).toHaveProperty('description')
      }
    })
  })
})

afterEach(() => {
  localStorage.clear()
  setBrowserLanguage('en-US')
})
