import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ThemeToggle from '@/components/navigation/ThemeToggle.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const toggleOf = (wrapper: Wrapper) => wrapper.get('[data-testid="theme-toggle"]')
const optionOf = (wrapper: Wrapper, value: string) =>
  wrapper.get(`[data-testid="theme-option-${value}"]`)
const menuOf = (wrapper: Wrapper) => wrapper.get('[data-testid="theme-menu"]')

describe('ThemeToggle', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows the system label and monitor icon by default', () => {
    const { wrapper } = mountComponent(ThemeToggle)
    const toggle = toggleOf(wrapper)
    expect(toggle.attributes('aria-label')).toBe('System mode')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(toggle.attributes('aria-controls')).toBe('theme-menu')
    expect(toggle.attributes('aria-haspopup')).toBe('menu')
    expect(toggle.findComponent(BaseIcon).props('name')).toBe('monitor')
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)
  })

  it('opens from the keyboard and focuses the selected option', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)

    await toggle.trigger('click')
    await nextTick()

    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(menuOf(wrapper).attributes('aria-label')).toBe('Theme options')
    expect(wrapper.findAll('[role="menuitemradio"]')).toHaveLength(3)
    expect(optionOf(wrapper, 'light').attributes('aria-checked')).toBe('false')
    expect(optionOf(wrapper, 'system').attributes('aria-checked')).toBe('true')
    expect(optionOf(wrapper, 'light').findComponent(BaseIcon).props('name')).toBe('sun')
    expect(optionOf(wrapper, 'dark').findComponent(BaseIcon).props('name')).toBe('moon')
    expect(
      optionOf(wrapper, 'system')
        .findAllComponents(BaseIcon)
        .map((icon: { props: (name: string) => unknown }) => icon.props('name')),
    ).toEqual(['monitor', 'check'])
    expect(document.activeElement).toBe(optionOf(wrapper, 'system').element)
  })

  it('opens from a pointer without stealing focus', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)

    toggle.element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()

    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(true)
    expect(document.activeElement).not.toBe(optionOf(wrapper, 'system').element)

    await menuOf(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'light').element)
  })

  it('closes from a second toggle click', async () => {
    const { wrapper } = mountComponent(ThemeToggle)
    const toggle = toggleOf(wrapper)

    await toggle.trigger('click')
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(true)

    await toggle.trigger('click')
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })

  it('updates the label, icon, and theme on selection', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)
    const select = async (value: string): Promise<void> => {
      await toggle.trigger('click')
      await optionOf(wrapper, value).trigger('click')
      await nextTick()
    }

    await select('light')
    expect(toggle.attributes('aria-label')).toBe('Light mode')
    expect(toggle.findComponent(BaseIcon).props('name')).toBe('sun')
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    await select('dark')
    expect(toggle.attributes('aria-label')).toBe('Dark mode')
    expect(toggle.findComponent(BaseIcon).props('name')).toBe('moon')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('portfolio-theme')).toBe('dark')

    await select('system')
    expect(toggle.attributes('aria-label')).toBe('System mode')
    expect(toggle.findComponent(BaseIcon).props('name')).toBe('monitor')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('closes after selecting and restores trigger focus', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)

    await toggle.trigger('click')
    await optionOf(wrapper, 'dark').trigger('click')
    await nextTick()

    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(toggle.element)
  })

  it('navigates the menu with the keyboard and ignores a no-op move', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)
    await toggle.trigger('click')
    await nextTick()

    const menu = menuOf(wrapper)
    await menu.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'light').element)

    await menu.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'dark').element)

    await menu.trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'system').element)

    await menu.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'dark').element)

    await menu.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'light').element)

    await menu.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'light').element)

    await menu.trigger('keydown', { key: 'x' })
    expect(document.activeElement).toBe(optionOf(wrapper, 'light').element)
  })

  it('closes with Escape and restores trigger focus', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)
    await toggle.trigger('click')
    await nextTick()

    await menuOf(wrapper).trigger('keydown', { key: 'Escape' })
    await nextTick()

    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(toggle.element)
  })

  it('closes when Tab is pressed on the trigger', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)
    await toggle.trigger('click')
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(true)

    await toggle.trigger('keydown', { key: 'Tab' })
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)
  })

  it('leaves Tab to native traversal and closes on focusout', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)
    await toggle.trigger('click')
    await nextTick()

    for (const value of ['light', 'dark', 'system']) {
      const option = optionOf(wrapper, value)
      expect(option.element.tagName).toBe('BUTTON')
      expect(option.attributes('tabindex')).toBeUndefined()
    }

    await menuOf(wrapper).trigger('keydown', { key: 'Tab' })
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(true)

    await menuOf(wrapper).trigger('focusout', { relatedTarget: document.body })
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)
  })

  it('closes on an outside click', async () => {
    const { wrapper } = mountComponent(ThemeToggle)
    await toggleOf(wrapper).trigger('click')
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(true)

    document.body.click()
    await nextTick()
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)
  })

  it('closes on focusout to an outside target or null', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    const toggle = toggleOf(wrapper)

    await toggle.trigger('click')
    await menuOf(wrapper).trigger('focusout', { relatedTarget: toggle.element })
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(true)

    await menuOf(wrapper).trigger('focusout', { relatedTarget: document.body })
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)

    await toggle.trigger('click')
    await menuOf(wrapper).trigger('focusout', { relatedTarget: null })
    expect(wrapper.find('[data-testid="theme-menu"]').exists()).toBe(false)
  })

  it('removes the directive listener on unmount', () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const { wrapper } = mountComponent(ThemeToggle)
    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function))
    expect(() => document.body.click()).not.toThrow()
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(ThemeToggle, { attachTo: document.body })
    await toggleOf(wrapper).trigger('click')
    await expectNoA11yViolations(wrapper.element)
  })
})
