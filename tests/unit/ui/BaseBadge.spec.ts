import { describe, expect, it } from 'vitest'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

const classesOf = (wrapper: ReturnType<typeof mountComponent>['wrapper']): string[] =>
  wrapper.get('span').classes()

describe('BaseBadge', () => {
  it('renders the neutral regular rounded inline defaults', () => {
    const { wrapper } = mountComponent(BaseBadge, { slots: { default: 'Tag' } })
    const classes = classesOf(wrapper)
    expect(wrapper.text()).toBe('Tag')
    expect(classes).toContain('bg-surface-muted')
    expect(classes).toContain('border-border')
    expect(classes).toContain('px-3')
    expect(classes).toContain('py-1.5')
    expect(classes).toContain('rounded-lg')
    expect(classes).toContain('inline-flex')
    expect(classes).toContain('items-center')
    expect(classes).toContain('border')
    expect(classes).toContain('font-medium')
  })

  it.each([
    ['primary', 'bg-musgo-100'],
    ['accent', 'bg-pink-100'],
    ['success', 'bg-emerald-100'],
    ['warning', 'bg-amber-100'],
    ['muted', 'border-transparent'],
  ] as const)('applies the %s variant', (variant, token) => {
    const { wrapper } = mountComponent(BaseBadge, {
      props: { variant },
      slots: { default: 'Tag' },
    })
    expect(classesOf(wrapper)).toContain(token)
  })

  it('uses the accessible accent foreground token', () => {
    const { wrapper } = mountComponent(BaseBadge, {
      props: { variant: 'accent' },
      slots: { default: 'Current' },
    })
    const classes = classesOf(wrapper)
    expect(classes).toContain('text-pink-700')
    expect(classes).not.toContain('text-pink-600')
    expect(classes).toContain('bg-pink-100')
    expect(classes).toContain('dark:bg-pink-900/40')
    expect(classes).toContain('dark:text-pink-300')
  })

  it('applies compact sizing', () => {
    const { wrapper } = mountComponent(BaseBadge, {
      props: { size: 'compact' },
      slots: { default: 'Tag' },
    })
    expect(classesOf(wrapper)).toContain('px-2.5')
    expect(classesOf(wrapper)).toContain('py-1')
  })

  it('applies pill shape', () => {
    const { wrapper } = mountComponent(BaseBadge, {
      props: { shape: 'pill' },
      slots: { default: 'Tag' },
    })
    expect(classesOf(wrapper)).toContain('rounded-full')
    expect(classesOf(wrapper)).not.toContain('rounded-lg')
  })

  it('switches to block display when not inline', () => {
    const { wrapper } = mountComponent(BaseBadge, {
      props: { inline: false },
      slots: { default: 'Tag' },
    })
    const classes = classesOf(wrapper)
    expect(classes).toContain('flex')
    expect(classes).not.toContain('inline-flex')
  })

  it('merges classes and forwards attributes', () => {
    const { wrapper } = mountComponent(BaseBadge, {
      attrs: { class: 'custom-class', 'data-testid': 'badge' },
      slots: { default: 'Tag' },
    })
    expect(wrapper.get('[data-testid="badge"]').classes()).toContain('custom-class')
    expect(wrapper.get('[data-testid="badge"]').classes()).toContain('bg-surface-muted')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseBadge, { slots: { default: 'Tag' } })
    await expectNoA11yViolations(wrapper.element)
  })
})
