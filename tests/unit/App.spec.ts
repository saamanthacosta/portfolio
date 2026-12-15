import { describe, expect, it } from 'vitest'
import App from '@/App.vue'
import { mountComponent } from './helpers/mount'
import { expectNoA11yViolations } from './helpers/a11y'

const sectionIds = (wrapper: ReturnType<typeof mountComponent>['wrapper']): (string | undefined)[] =>
  wrapper.findAll('main section').map((section) => section.attributes('id'))

describe('App', () => {
  it('renders the skip link and main landmark target', () => {
    const { wrapper } = mountComponent(App)

    const skipLink = wrapper.get('[data-testid="app-skip-link"]')
    expect(skipLink.element.tagName).toBe('A')
    expect(skipLink.attributes('href')).toBe('#main-content')
    expect(skipLink.text()).toBe('Skip to content')

    const main = wrapper.get('[data-testid="app-main"]')
    expect(main.element.tagName).toBe('MAIN')
    expect(main.attributes('id')).toBe('main-content')
    expect(main.attributes('tabindex')).toBeUndefined()
    expect(wrapper.find('[data-testid="app-main"] #hero').exists()).toBe(true)
    expect(document.documentElement.lang).toBe('en')
  })

  it('renders the footer outside the main landmark', () => {
    const { wrapper } = mountComponent(App)
    expect(wrapper.get('[data-testid="footer-copyright"]').text()).toBe(
      '© 2025 Samantha Costa. Built with Vue.js.',
    )
    const main = wrapper.get('[data-testid="app-main"]').element
    expect((main.nextElementSibling as HTMLElement).getAttribute('data-testid')).toBe(
      'footer-root',
    )
    expect(wrapper.find('[data-testid="app-main"] [data-testid="footer-root"]').exists()).toBe(
      false,
    )
  })

  it('renders the Portuguese footer copyright', () => {
    const { wrapper } = mountComponent(App, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="footer-copyright"]').text()).toBe(
      '© 2025 Samantha Costa. Feito com Vue.js.',
    )
  })

  it('renders the sections in order', () => {
    const { wrapper } = mountComponent(App)
    expect(sectionIds(wrapper)).toEqual([
      'hero',
      'about',
      'experience',
      'skills',
      'projects',
      'contact',
    ])
  })

  it('alternates the section backgrounds', () => {
    const { wrapper } = mountComponent(App)
    const backgrounds = wrapper.findAll('main > section').map((section) => {
      const classes = section.classes()
      if (classes.includes('bg-white')) return 'raised'
      if (classes.includes('bg-zinc-50')) return 'default'
      return 'none'
    })

    expect(backgrounds).toEqual([
      'default',
      'raised',
      'default',
      'raised',
      'default',
      'raised',
    ])
  })

  it('renders the Portuguese skip link and document language', () => {
    const { wrapper } = mountComponent(App, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="app-skip-link"]').text()).toBe('Pular para o conteúdo')
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(App)
    await expectNoA11yViolations(wrapper.element, { fullPage: true })
  })
})
