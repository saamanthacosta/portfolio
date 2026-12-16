import { describe, expect, it, vi } from 'vitest'
import { createTimeline, onScroll } from 'animejs'
import BaseTimeline from '@/components/ui/BaseTimeline.vue'
import TimelineItem from '@/components/timeline/TimelineItem.vue'
import { experience } from '@/data/experience'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

const mocks = vi.hoisted(() => {
  const timeline = {
    add: vi.fn(),
    seek: vi.fn(),
    revert: vi.fn(),
    duration: 1300,
  }
  timeline.add.mockReturnValue(timeline)
  return { timeline, observer: { revert: vi.fn() } }
})

vi.mock('animejs', () => ({
  animate: vi.fn(() => ({ cancel: vi.fn(), revert: vi.fn() })),
  createTimeline: vi.fn(() => mocks.timeline),
  onScroll: vi.fn(() => mocks.observer),
  stagger: vi.fn((value: number, params?: Record<string, number>) => ({ value, params })),
}))

const stubReducedMotion = (): void => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)',
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}

describe('BaseTimeline', () => {
  it('renders every experience record with translated copy', () => {
    const { wrapper } = mountComponent(BaseTimeline)
    expect(wrapper.findAllComponents(TimelineItem)).toHaveLength(5)
    expect(wrapper.get('[data-testid="experience-list"]').attributes('aria-label')).toBe(
      'Experience',
    )
    expect(wrapper.get('[data-testid="experience-label"]').text()).toBe('Experience')
    expect(wrapper.get('[data-testid="experience-title"]').text()).toBe('My journey')
    expect(wrapper.get('[data-testid="experience-item-dosable-company"]').text()).toBe('Dosable')
    expect(wrapper.get('[data-testid="experience-item-object-edge-company"]').text()).toBe(
      'Object Edge',
    )
    expect(wrapper.get('[data-testid="experience-item-primeup-intern-role"]').text()).toBe(
      'Full Stack Intern',
    )
  })

  it('renders the Portuguese copy', () => {
    const { wrapper } = mountComponent(BaseTimeline, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="experience-title"]').text()).toBe('Minha jornada')
    expect(wrapper.get('[data-testid="experience-item-dosable-company"]').text()).toBe('Dosable')
    expect(wrapper.get('[data-testid="experience-item-dosable-role"]').text()).toBe(
      'Engenheira Full Stack',
    )
  })

  it('leaves the description empty when a record has none', async () => {
    vi.resetModules()
    vi.doMock('@/data/experience', () => ({
      experience: [{ ...experience[0]!, description: null }],
    }))

    const { default: MockedTimeline } = await import('@/components/ui/BaseTimeline.vue')
    const { wrapper } = mountComponent(MockedTimeline)

    expect(wrapper.find('[data-testid="experience-item-dosable-description"]').exists()).toBe(
      false,
    )
    expect(wrapper.get('[data-testid="experience-item-dosable-period"]').text()).toBe(
      'February 2025 — Present',
    )

    vi.doUnmock('@/data/experience')
    vi.resetModules()
  })

  it('drives the list with a scroll-linked timeline', () => {
    const { wrapper } = mountComponent(BaseTimeline)
    const list = wrapper.get('[data-testid="experience-list"]').element

    expect(onScroll).toHaveBeenCalledWith({
      target: list,
      sync: true,
      enter: 'end start',
      leave: 'end end',
    })
    expect(createTimeline).toHaveBeenCalledTimes(1)

    wrapper.unmount()

    expect(mocks.timeline.revert).toHaveBeenCalledTimes(1)
    expect(mocks.observer.revert).toHaveBeenCalledTimes(1)
  })

  it('leaves the list static when reduced motion is preferred', () => {
    stubReducedMotion()
    const { wrapper } = mountComponent(BaseTimeline)
    const list = wrapper.get('[data-testid="experience-list"]')

    expect(createTimeline).not.toHaveBeenCalled()
    expect(onScroll).not.toHaveBeenCalled()
    expect(list.classes()).not.toContain('opacity-0')
    expect(wrapper.get('[data-testid="experience-item-dosable"]').attributes('style')).toBeUndefined()
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseTimeline)
    await expectNoA11yViolations(wrapper.element)
  })
})
