import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProjectsSection from '@/components/projects/ProjectsSection.vue'
import { mountComponent } from '../helpers/mount'
import { mockIntersectionObserver, type IntersectionObserverMock } from '../helpers/observer'
import { expectNoA11yViolations } from '../helpers/a11y'

describe('ProjectsSection', () => {
  let observer: IntersectionObserverMock

  beforeEach(() => {
    observer = mockIntersectionObserver()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the translated header', () => {
    const { wrapper } = mountComponent(ProjectsSection)
    expect(wrapper.get('[data-testid="projects-label"]').text()).toBe('Projects')
    expect(wrapper.get('[data-testid="projects-title"]').text()).toBe('Coming soon')
    expect(wrapper.get('[data-testid="projects-subtitle"]').text()).toBe(
      "I'm working on showcasing some projects. Stay tuned!",
    )
  })

  it('renders the empty-state card with a dashed border and reveal delay', () => {
    const { wrapper } = mountComponent(ProjectsSection)
    const card = wrapper.get('[data-testid="projects-empty-state"]')
    expect(card.classes()).toContain('border-dashed')
    expect(card.classes()).toContain('min-h-[300px]')
    expect(card.attributes('style')).toContain('transition-delay: 0.3s')
    expect(card.classes()).toContain('opacity-0')
    expect(card.classes()).toContain('scale-95')
  })

  it('renders the decorative icon', () => {
    const { wrapper } = mountComponent(ProjectsSection)
    const card = wrapper.get('[data-testid="projects-empty-state"]')
    const svg = card.get('svg')
    expect(svg.attributes('style')).toContain('width: 80px')
    expect(svg.attributes('aria-hidden')).toBe('true')
    expect(card.findAll('rect')).toHaveLength(1)
    expect(card.findAll('circle')).toHaveLength(1)
  })

  it('reveals the empty state when intersecting', async () => {
    const { wrapper } = mountComponent(ProjectsSection)
    const card = wrapper.get('[data-testid="projects-empty-state"]')
    await observer.intersect()
    expect(card.classes()).toContain('opacity-100')
    expect(card.classes()).toContain('scale-100')
  })

  it('renders the Portuguese copy', () => {
    const { wrapper } = mountComponent(ProjectsSection, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="projects-title"]').text()).toBe('Em breve')
    expect(wrapper.get('[data-testid="projects-label"]').text()).toBe('Projetos')
    expect(wrapper.get('[data-testid="projects-subtitle"]').text()).toContain(
      'Estou preparando alguns projetos',
    )
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(ProjectsSection)
    await observer.intersect()
    await expectNoA11yViolations(wrapper.element)
  })
})
