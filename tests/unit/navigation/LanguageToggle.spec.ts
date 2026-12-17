import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LanguageToggle from '@/components/navigation/LanguageToggle.vue'
import { getLocale, type Locale } from '@/i18n'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

const mockState = vi.hoisted(() => ({ invalidLocale: false }))

vi.mock('@/i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/i18n')>()
  return {
    ...actual,
    getLocale: () => (mockState.invalidLocale ? ('xx' as Locale) : actual.getLocale()),
  }
})

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const triggerOf = (wrapper: Wrapper) => wrapper.get('[data-testid="language-toggle"]')
const menuOf = (wrapper: Wrapper) => wrapper.get('[data-testid="language-menu"]')
const optionOf = (wrapper: Wrapper, value: string) =>
  wrapper.get(`[data-testid="language-option-${value}"]`)

describe('LanguageToggle', () => {
  afterEach(() => {
    mockState.invalidLocale = false
    vi.restoreAllMocks()
  })

  it('shows the current locale on the trigger', () => {
    const { wrapper } = mountComponent(LanguageToggle)
    const trigger = triggerOf(wrapper)
    expect(trigger.attributes('aria-label')).toBe('Switch language: EN-US')
    expect(trigger.attributes('title')).toBe('Switch language')
    expect(trigger.attributes('aria-haspopup')).toBe('menu')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-controls')).toBe('language-menu')
    expect(trigger.text()).toBe('EN-US')
    expect(trigger.text()).not.toContain('🇺🇸')
    expect(trigger.text()).not.toContain('English')
    const code = trigger.get('span')
    expect(code.attributes('aria-hidden')).toBe('true')
    expect(code.classes()).toEqual(
      expect.arrayContaining(['text-xs', 'font-semibold', 'tracking-tight']),
    )
  })

  it('opens by click, marks the current option, and focuses it', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    const trigger = triggerOf(wrapper)

    await trigger.trigger('click')
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('true')
    const menu = menuOf(wrapper)
    expect(menu.attributes('aria-label')).toBe('Select language')
    expect(wrapper.findAll('[role="menuitemradio"]')).toHaveLength(2)
    expect(optionOf(wrapper, 'en').attributes('aria-checked')).toBe('true')
    expect(optionOf(wrapper, 'pt-br').attributes('aria-checked')).toBe('false')
    expect(optionOf(wrapper, 'pt-br').attributes('aria-label')).toBe('Português')
    expect(optionOf(wrapper, 'en').text()).toContain('🇺🇸')
    expect(optionOf(wrapper, 'en').text()).toContain('EN-US')
    expect(optionOf(wrapper, 'en').text()).toContain('English')
    expect(optionOf(wrapper, 'pt-br').text()).toContain('🇧🇷')
    expect(optionOf(wrapper, 'pt-br').text()).toContain('PT-BR')
    expect(optionOf(wrapper, 'pt-br').text()).toContain('Português')
    expect(optionOf(wrapper, 'en').attributes('role')).toBe('menuitemradio')
    expect(document.activeElement).toBe(optionOf(wrapper, 'en').element)
  })

  it('reflects the pt-BR locale', async () => {
    const { wrapper } = mountComponent(LanguageToggle, {
      locale: 'pt-BR',
      attachTo: document.body,
    })
    const trigger = triggerOf(wrapper)
    expect(trigger.text()).toBe('PT-BR')
    expect(trigger.text()).not.toContain('🇧🇷')
    expect(trigger.text()).not.toContain('Português')
    expect(trigger.attributes('aria-label')).toBe('Trocar idioma: PT-BR')
    expect(trigger.attributes('title')).toBe('Trocar idioma')

    await trigger.trigger('click')
    await nextTick()
    expect(optionOf(wrapper, 'pt-br').attributes('aria-checked')).toBe('true')
    expect(optionOf(wrapper, 'en').attributes('aria-checked')).toBe('false')
  })

  it('opens from the keyboard and closes with Escape', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    const trigger = triggerOf(wrapper)

    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    await trigger.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)

    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    await trigger.trigger('keydown', { key: ' ' })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    await trigger.trigger('keydown', { key: 'Escape' })
    await trigger.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)
  })

  it('keeps the menu open on trigger Tab after keyboard open so Tab enters the first option', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    const trigger = triggerOf(wrapper)

    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    await trigger.trigger('keydown', { key: 'Tab' })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)
  })

  it('navigates the menu with the keyboard', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    const trigger = triggerOf(wrapper)
    await trigger.trigger('click')
    await nextTick()

    const menu = menuOf(wrapper)
    await menu.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'pt-br').element)

    await menu.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'en').element)

    await menu.trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'pt-br').element)

    await menu.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'en').element)

    await optionOf(wrapper, 'pt-br').trigger('mouseenter')

    await menu.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)
  })

  it('leaves Tab to native traversal and closes on focusout', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    await triggerOf(wrapper).trigger('click')
    await nextTick()

    for (const value of ['en', 'pt-br']) {
      const option = optionOf(wrapper, value)
      expect(option.element.tagName).toBe('BUTTON')
      expect(option.attributes('tabindex')).toBeUndefined()
    }

    await menuOf(wrapper).trigger('keydown', { key: 'Tab' })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    await menuOf(wrapper).trigger('focusout', { relatedTarget: document.body })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)
  })

  it('selects a locale, persists it, and restores trigger focus', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    const trigger = triggerOf(wrapper)

    await trigger.trigger('click')
    await nextTick()
    await optionOf(wrapper, 'pt-br').trigger('click')
    await nextTick()

    expect(getLocale()).toBe('pt-BR')
    expect(localStorage.getItem('portfolio-locale')).toBe('pt-BR')
    expect(document.documentElement.lang).toBe('pt-BR')
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)
  })

  it('toggles closed from a second trigger click', async () => {
    const { wrapper } = mountComponent(LanguageToggle)
    const trigger = triggerOf(wrapper)

    await trigger.trigger('click')
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    await trigger.trigger('click')
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)
  })

  it('closes on an outside click', async () => {
    const { wrapper } = mountComponent(LanguageToggle)
    await triggerOf(wrapper).trigger('click')
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    document.body.click()
    await nextTick()
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)
  })

  it('ignores document clicks while closed or inside the menu', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })

    document.body.click()
    await nextTick()
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)

    await triggerOf(wrapper).trigger('click')
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    const menu = menuOf(wrapper).element as HTMLElement
    menu.click()
    await nextTick()
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)
  })

  it('closes on focusout to an outside target or null', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    const trigger = triggerOf(wrapper)

    await trigger.trigger('click')
    await menuOf(wrapper).trigger('focusout', { relatedTarget: trigger.element })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(true)

    await menuOf(wrapper).trigger('focusout', { relatedTarget: document.body })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)

    await trigger.trigger('click')
    await menuOf(wrapper).trigger('focusout', { relatedTarget: null })
    expect(wrapper.find('[data-testid="language-menu"]').exists()).toBe(false)
  })

  it('removes the document click listener on unmount', async () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const { wrapper } = mountComponent(LanguageToggle)
    await triggerOf(wrapper).trigger('click')
    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function))
  })

  it('falls back to the first option for an unknown locale', async () => {
    mockState.invalidLocale = true
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    const trigger = triggerOf(wrapper)
    expect(trigger.text()).toBe('EN-US')

    await trigger.trigger('click')
    await nextTick()

    expect(optionOf(wrapper, 'en').attributes('aria-checked')).toBe('false')
    expect(optionOf(wrapper, 'pt-br').attributes('aria-checked')).toBe('false')
    expect(document.activeElement).toBe(optionOf(wrapper, 'en').element)
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(LanguageToggle, { attachTo: document.body })
    await triggerOf(wrapper).trigger('click')
    await expectNoA11yViolations(wrapper.element)
  })
})
