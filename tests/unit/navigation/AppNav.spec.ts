import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AppNav from '@/components/navigation/AppNav.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

const setScrollY = (value: number): void => {
  Object.defineProperty(window, 'scrollY', { configurable: true, value })
}

const flushFrame = async (): Promise<void> => {
  await nextTick()
  await nextTick()
}

describe('AppNav', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('adds the header shadow once scrolled past 50px', async () => {
    const { wrapper } = mountComponent(AppNav)
    const header = wrapper.get('header')
    expect(header.classes()).not.toContain('shadow-sm')

    setScrollY(100)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(header.classes()).toContain('shadow-sm')

    setScrollY(0)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(header.classes()).not.toContain('shadow-sm')
  })

  it('renders the five translated desktop links', () => {
    const { wrapper } = mountComponent(AppNav)
    const nav = wrapper.get('[data-testid="nav-desktop"]')
    expect(nav.attributes('aria-label')).toBe('Main navigation')
    expect(nav.findAll('a')).toHaveLength(5)

    const expected = [
      ['projects', 'Projects', '#projects'],
      ['about', 'About', '#about'],
      ['experience', 'Experience', '#experience'],
      ['skills', 'Skills', '#skills'],
      ['contact', 'Contact', '#contact'],
    ] as const

    expect(nav.findAll('a').map((link) => link.attributes('data-testid'))).toEqual(
      expected.map(([key]) => `nav-link-${key}`),
    )

    expected.forEach(([key, label, href]) => {
      const link = nav.get(`[data-testid="nav-link-${key}"]`)
      expect(link.text()).toBe(label)
      expect(link.attributes('href')).toBe(href)
    })
  })

  it('renders the Portuguese links', () => {
    const { wrapper } = mountComponent(AppNav, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="nav-link-about"]').text()).toBe('Sobre')
    expect(wrapper.get('[data-testid="nav-desktop"]').attributes('aria-label')).toBe(
      'Navegação principal',
    )
  })

  it('opens and closes the mobile menu from the toggle', async () => {
    const { wrapper } = mountComponent(AppNav)
    const toggle = wrapper.get('[data-testid="nav-mobile-toggle"]')

    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(toggle.attributes('aria-label')).toBe('Open navigation menu')
    expect(toggle.attributes('aria-controls')).toBe('mobile-menu')
    expect(wrapper.find('[data-testid="nav-mobile"]').exists()).toBe(false)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(toggle.attributes('aria-label')).toBe('Close navigation menu')

    const menu = wrapper.get('[data-testid="nav-mobile"]')
    expect(menu.attributes('aria-label')).toBe('Mobile navigation')
    expect(menu.findAll('a')).toHaveLength(5)
    expect(menu.findAll('a').map((link) => link.attributes('href'))).toEqual([
      '#projects',
      '#about',
      '#experience',
      '#skills',
      '#contact',
    ])
    expect(wrapper.get('[data-testid="nav-mobile-link-about"]').text()).toBe('About')

    await toggle.trigger('click')
    expect(wrapper.find('[data-testid="nav-mobile"]').exists()).toBe(false)
  })

  it('closes the mobile menu and restores toggle focus on link click', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0)
      return 1
    })
    const { wrapper } = mountComponent(AppNav, { attachTo: document.body })
    const toggle = wrapper.get('[data-testid="nav-mobile-toggle"]')

    await toggle.trigger('click')
    await wrapper.get('[data-testid="nav-mobile-link-skills"]').trigger('click')
    await flushFrame()

    expect(wrapper.find('[data-testid="nav-mobile"]').exists()).toBe(false)
    expect(document.activeElement).toBe(toggle.element)
  })

  it('closes the mobile menu and restores focus on Escape from the toggle', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0)
      return 1
    })
    const { wrapper } = mountComponent(AppNav, { attachTo: document.body })
    const toggle = wrapper.get('[data-testid="nav-mobile-toggle"]')

    await toggle.trigger('click')
    await toggle.trigger('keydown', { key: 'Escape' })
    await flushFrame()

    expect(wrapper.find('[data-testid="nav-mobile"]').exists()).toBe(false)
    expect(document.activeElement).toBe(toggle.element)
  })

  it('closes the mobile menu on Escape inside the menu', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0)
      return 1
    })
    const { wrapper } = mountComponent(AppNav, { attachTo: document.body })
    const toggle = wrapper.get('[data-testid="nav-mobile-toggle"]')

    await toggle.trigger('click')
    await wrapper.get('[data-testid="nav-mobile"]').trigger('keydown', { key: 'Escape' })
    await flushFrame()

    expect(wrapper.find('[data-testid="nav-mobile"]').exists()).toBe(false)
    expect(document.activeElement).toBe(toggle.element)
  })

  it('renders a decorative separator between the theme and language toggles', () => {
    const { wrapper } = mountComponent(AppNav)
    const theme = wrapper.get('[data-testid="theme-toggle"]').element
    const language = wrapper.get('[data-testid="language-toggle"]').element
    const group = language.parentElement!.parentElement!
    const children = Array.from(group.children)
    const themeIndex = children.findIndex((child) => child.contains(theme))
    const languageIndex = children.findIndex((child) => child.contains(language))
    expect(themeIndex).toBeGreaterThanOrEqual(0)
    expect(languageIndex).toBe(themeIndex + 2)
    const separator = children[themeIndex + 1]! as HTMLElement
    expect(separator.tagName).toBe('SPAN')
    expect(separator.getAttribute('aria-hidden')).toBe('true')
    expect(separator.className).toContain('bg-border')
    expect(separator.className).toContain('w-px')
    expect(separator.className).toContain('h-5')
    expect(separator.hasAttribute('tabindex')).toBe(false)
    expect(separator.querySelector('a, button, input')).toBeNull()
    expect(wrapper.get('header > div').classes()).toEqual(
      expect.arrayContaining(['px-4', 'sm:px-6']),
    )
  })

  it('removes the scroll listener on unmount', async () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { wrapper } = mountComponent(AppNav)
    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function))

    setScrollY(200)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(removeSpy).toHaveBeenCalledTimes(1)
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(AppNav)
    await expectNoA11yViolations(wrapper.element)
  })
})
