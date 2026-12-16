import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AboutSection from '@/components/about/AboutSection.vue'
import { mountComponent } from '../helpers/mount'
import { mockIntersectionObserver, type IntersectionObserverMock } from '../helpers/observer'
import { expectNoA11yViolations } from '../helpers/a11y'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const statIds = (wrapper: Wrapper): (string | undefined)[] =>
  wrapper
    .findAll('[data-testid^="about-stat-"]')
    .map((stat) => stat.attributes('data-testid'))

describe('AboutSection', () => {
  let observer: IntersectionObserverMock

  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 11, 14))
    observer = mockIntersectionObserver()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('derives years and technologies from the data', () => {
    const { wrapper } = mountComponent(AboutSection)
    expect(statIds(wrapper)).toEqual([
      'about-stat-years',
      'about-stat-technologies',
      'about-stat-portuguese',
      'about-stat-english',
      'about-stat-location',
    ])
    expect(wrapper.get('[data-testid="about-stat-years"]').text()).toContain('7+')
    expect(wrapper.get('[data-testid="about-stat-years"]').text()).toContain(
      'Years of experience',
    )
    expect(wrapper.get('[data-testid="about-stat-technologies"]').text()).toContain('50+')
  })

  it('interpolates the years into the description', () => {
    const { wrapper } = mountComponent(AboutSection)
    expect(wrapper.get('[data-testid="about-description"]').text()).toContain('7 years')
    expect(wrapper.get('[data-testid="about-ai"]').text()).toContain('MCP')
  })

  it('renders the language and location stats with compact styling', () => {
    const { wrapper } = mountComponent(AboutSection)
    expect(wrapper.get('[data-testid="about-stat-portuguese"]').text()).toContain('Portuguese')
    expect(wrapper.get('[data-testid="about-stat-portuguese"]').text()).toContain('Native')
    expect(wrapper.get('[data-testid="about-stat-english"]').text()).toContain('C1')

    const location = wrapper.get('[data-testid="about-stat-location"]')
    expect(location.text()).toContain('Location')
    expect(location.text()).toContain('Rio de Janeiro, Brazil')
    expect(location.classes()).toContain('col-span-2')

    const locationValue = location.get('[style*="1.25rem"]')
    expect(locationValue.attributes('style')).toContain('line-height: 1.2')

    const yearsValue = wrapper.get('[data-testid="about-stat-years"] [style*="1.875rem"]')
    expect(yearsValue.attributes('style')).toContain('line-height: 1')
  })

  it('renders four highlights with staggered delays', () => {
    const { wrapper } = mountComponent(AboutSection)
    const highlights = wrapper.findAll('[data-testid^="about-highlight-"]')
    expect(highlights).toHaveLength(4)
    expect(wrapper.find('[data-testid="about-highlight-a11y"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="about-highlight-performance"]').exists()).toBe(true)
    expect(highlights[0]!.attributes('style')).toContain('transition-delay: 0.4s')
    expect(highlights[3]!.attributes('style')).toContain('transition-delay: 0.7s')
  })

  it('renders the education card with both degrees and the last reveal delay', () => {
    const { wrapper } = mountComponent(AboutSection)
    const education = wrapper.get('[data-testid="about-education"]')
    expect(education.attributes('style')).toContain('transition-delay: 0.7s')
    expect(wrapper.get('[data-testid="about-education-masters"]').text()).toContain(
      'M.Sc. Systems and Information Engineering',
    )
    expect(wrapper.get('[data-testid="about-education-bachelors"]').text()).toContain(
      'B.S. Information Systems',
    )
  })

  it('renders the decorative gradient wash', () => {
    const { wrapper } = mountComponent(AboutSection)
    const wash = wrapper.get('.blur-3xl')
    expect(wash.classes()).toContain('blur-3xl')
  })

  it('reveals highlights and stats when intersecting', async () => {
    const { wrapper } = mountComponent(AboutSection)
    const highlight = wrapper.get('[data-testid="about-highlight-a11y"]')
    expect(highlight.classes()).toContain('opacity-0')
    expect(highlight.classes()).toContain('translate-y-5')

    await observer.intersect()

    expect(highlight.classes()).toContain('opacity-100')
    expect(highlight.classes()).toContain('translate-y-0')
    expect(wrapper.get('[data-testid="about-education"]').classes()).toContain('opacity-100')
    expect(wrapper.get('[data-testid="about-stat-years"]').classes()).toContain('opacity-100')
  })

  it('renders the Portuguese copy', () => {
    const { wrapper } = mountComponent(AboutSection, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="about-stat-years"]').text()).toContain(
      'Anos de experiência',
    )
    expect(wrapper.get('[data-testid="about-stat-years"]').text()).toContain('7+')
    expect(wrapper.get('[data-testid="about-stat-portuguese"]').text()).toContain('Nativo')
    expect(wrapper.get('[data-testid="about-stat-location"]').text()).toContain(
      'Rio de Janeiro, Brasil',
    )
    expect(wrapper.get('[data-testid="about-description"]').text()).toContain('7 anos')
  })

  it('prints the raw technology count when there are fewer than ten', async () => {
    vi.resetModules()
    vi.doMock('@/data/experience', async (importOriginal) => {
      const actual = await importOriginal<typeof import('@/data/experience')>()
      return {
        ...actual,
        skills: {
          frontend: ['vue', 'react'],
          backend: [],
          cloud: [],
          database: [],
          testing: [],
          ai: [],
        },
      }
    })

    const { default: MockedAbout } = await import('@/components/about/AboutSection.vue')
    const { wrapper } = mountComponent(MockedAbout)
    await nextTick()
    expect(wrapper.get('[data-testid="about-stat-technologies"]').text()).toContain('2')
    expect(wrapper.get('[data-testid="about-stat-technologies"]').text()).not.toContain('+')

    vi.doUnmock('@/data/experience')
    vi.resetModules()
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(AboutSection)
    await observer.intersect()
    await expectNoA11yViolations(wrapper.element)
  })
})
