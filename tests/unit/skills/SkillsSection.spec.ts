import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SkillsSection from '@/components/skills/SkillsSection.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { mountComponent } from '../helpers/mount'
import { mockIntersectionObserver, type IntersectionObserverMock } from '../helpers/observer'
import { expectNoA11yViolations } from '../helpers/a11y'

const categories = ['frontend', 'backend', 'cloud', 'database', 'testing', 'ai'] as const

describe('SkillsSection', () => {
  let observer: IntersectionObserverMock

  beforeEach(() => {
    observer = mockIntersectionObserver()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the six categories in order with translated labels', () => {
    const { wrapper } = mountComponent(SkillsSection)
    const cards = wrapper.findAll('[data-testid^="skills-category-"]')
    expect(cards.map((card) => card.attributes('data-testid'))).toEqual(
      categories.map((category) => `skills-category-${category}`),
    )
    expect(wrapper.get('[data-testid="skills-category-frontend"]').text()).toContain('Frontend')
    expect(wrapper.get('[data-testid="skills-category-testing"]').text()).toContain(
      'Testing & Performance',
    )
    expect(wrapper.get('[data-testid="skills-category-ai"]').text()).toContain('AI')
  })

  it('renders the category Lucide icons', () => {
    const { wrapper } = mountComponent(SkillsSection)
    const iconName = (category: string): unknown =>
      wrapper
        .get(`[data-testid="skills-category-${category}"]`)
        .findComponent(BaseIcon)
        .props('name')
    expect(iconName('frontend')).toBe('monitor')
    expect(iconName('backend')).toBe('settings')
    expect(iconName('cloud')).toBe('cloud')
    expect(iconName('database')).toBe('database')
    expect(iconName('testing')).toBe('listChecks')
    expect(iconName('ai')).toBe('sparkles')
  })

  it('renders every skill badge with a translated label', () => {
    const { wrapper } = mountComponent(SkillsSection)
    const badges = wrapper.findAll('[data-testid^="skills-badge-"]')
    expect(badges).toHaveLength(51)
    expect(wrapper.get('[data-testid="skills-badge-frontend-html-css"]').text()).toBe('HTML/CSS')
    expect(wrapper.get('[data-testid="skills-badge-backend-dotnet-core"]').text()).toBe(
      '.NET Core',
    )
    expect(wrapper.get('[data-testid="skills-badge-testing-a-b-testing"]').text()).toBe(
      'A/B Testing',
    )
  })

  it('staggers the reveal delays and wires the hover tint', () => {
    const { wrapper } = mountComponent(SkillsSection)
    const cards = wrapper.findAllComponents(BaseCard)
    expect(cards).toHaveLength(6)

    const expectedTints = ['blue', 'purple', 'amber', 'emerald', 'rose', 'cyan']
    cards.forEach((card, index) => {
      const tint = card.props('hoverTint') as string
      expect(tint).toContain(`hover:bg-${expectedTints[index]}-50`)
      const delay = Number((0.2 + index * 0.15).toFixed(2))
      const style = card.attributes('style') ?? ''
      expect(style).toContain(`transition-delay: ${delay}s, ${delay}s, 0s, 0s`)
    })
  })

  it('reveals the categories when intersecting', async () => {
    const { wrapper } = mountComponent(SkillsSection)
    const frontend = wrapper.get('[data-testid="skills-category-frontend"]')
    expect(frontend.classes()).toContain('opacity-0')
    expect(frontend.classes()).toContain('translate-y-5')

    await observer.intersect()

    expect(frontend.classes()).toContain('opacity-100')
    expect(frontend.classes()).toContain('translate-y-0')
  })

  it('renders the Portuguese copy', () => {
    const { wrapper } = mountComponent(SkillsSection, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="skills-category-database"]').text()).toContain(
      'Banco de Dados',
    )
    expect(wrapper.get('[data-testid="skills-badge-frontend-styled-components"]').text()).toBe(
      'Componentes Estilizados',
    )
    expect(wrapper.get('[data-testid="skills-badge-testing-a-b-testing"]').text()).toBe(
      'Testes A/B',
    )
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(SkillsSection)
    await observer.intersect()
    await expectNoA11yViolations(wrapper.element)
  })
})
