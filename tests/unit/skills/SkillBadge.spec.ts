import { describe, expect, it } from 'vitest'
import SkillBadge from '@/components/skills/SkillBadge.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

describe('SkillBadge', () => {
  it('renders the neutral resting classes, translated label, and test id', () => {
    const { wrapper } = mountComponent(SkillBadge, {
      props: { label: 'html-css', category: 'frontend' },
    })
    const badge = wrapper.get('[data-testid="skills-badge-frontend-html-css"]')
    expect(badge.element.tagName).toBe('SPAN')
    expect(badge.attributes('tabindex')).toBeUndefined()
    expect(badge.text()).toBe('HTML/CSS')
    expect(badge.classes()).toContain('bg-surface-muted')
    expect(badge.classes()).toContain('rounded-lg')
    expect(badge.classes()).toContain('transition-colors')
  })

  it('defaults to the frontend category', () => {
    const { wrapper } = mountComponent(SkillBadge, { props: { label: 'vue' } })
    const badge = wrapper.get('[data-testid="skills-badge-frontend-vue"]')
    expect(badge.classes()).toContain('hover:bg-blue-100')
  })

  it.each([
    ['frontend', 'blue'],
    ['backend', 'purple'],
    ['cloud', 'amber'],
    ['database', 'emerald'],
    ['testing', 'rose'],
    ['ai', 'cyan'],
  ] as const)('applies the %s hover family', (category, color) => {
    const { wrapper } = mountComponent(SkillBadge, {
      props: { label: 'vue', category },
    })
    const badge = wrapper.get(`[data-testid="skills-badge-${category}-vue"]`)
    expect(badge.classes()).toContain(`hover:bg-${color}-100`)
    expect(badge.classes()).toContain(`hover:text-${color}-700`)
  })

  it('falls back to no hover family for an unknown category', () => {
    const { wrapper } = mountComponent(SkillBadge, {
      props: { label: 'vue', category: 'unknown' },
    })
    const badge = wrapper.get('[data-testid="skills-badge-unknown-vue"]')
    expect(badge.classes()).toContain('bg-surface-muted')
    expect(badge.classes().some((token) => token.startsWith('hover:bg-'))).toBe(false)
  })

  it('renders the Portuguese label', () => {
    const { wrapper } = mountComponent(SkillBadge, {
      locale: 'pt-BR',
      props: { label: 'styled-components', category: 'frontend' },
    })
    expect(wrapper.get('[data-testid="skills-badge-frontend-styled-components"]').text()).toBe(
      'Componentes Estilizados',
    )
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(SkillBadge, {
      props: { label: 'html-css', category: 'frontend' },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
