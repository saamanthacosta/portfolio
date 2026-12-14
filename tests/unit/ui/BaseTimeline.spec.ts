import { describe, expect, it, vi } from 'vitest'
import BaseTimeline from '@/components/ui/BaseTimeline.vue'
import TimelineItem from '@/components/timeline/TimelineItem.vue'
import { experience } from '@/data/experience'
import { mountComponent } from '../helpers/mount'
import { mockIntersectionObserver } from '../helpers/observer'
import { expectNoA11yViolations } from '../helpers/a11y'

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
      'February 2025 — September 2026',
    )

    vi.doUnmock('@/data/experience')
    vi.resetModules()
  })

  it('reveals the list only after intersecting', async () => {
    const observer = mockIntersectionObserver()
    const { wrapper } = mountComponent(BaseTimeline)
    const list = wrapper.get('[data-testid="experience-list"]')

    expect(list.classes()).toContain('opacity-0')
    expect(list.classes()).toContain('translate-y-8')

    await observer.intersect()

    expect(list.classes()).toContain('opacity-100')
    expect(list.classes()).toContain('translate-y-0')
    expect(list.classes()).not.toContain('opacity-0')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseTimeline)
    await expectNoA11yViolations(wrapper.element)
  })
})
