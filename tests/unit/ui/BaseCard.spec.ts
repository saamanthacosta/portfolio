import { describe, expect, it } from 'vitest'
import BaseCard from '@/components/ui/BaseCard.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

describe('BaseCard', () => {
  it('renders the default variant with md padding and radius', () => {
    const { wrapper } = mountComponent(BaseCard, { slots: { default: 'Body' } })
    const card = wrapper.get('div')
    expect(card.text()).toBe('Body')
    expect(card.classes()).toContain('bg-surface-raised')
    expect(card.classes()).toContain('p-6')
    expect(card.classes()).toContain('rounded-2xl')
    expect(card.classes()).toContain('border')
    expect(card.classes()).not.toContain('border-2')
    expect(card.classes()).not.toContain('motion-safe:hover:-translate-y-1')
  })

  it.each([
    ['muted', 'bg-surface-muted'],
    ['dashed', 'border-dashed'],
    ['solid', 'border-border'],
  ] as const)('renders the %s variant', (variant, token) => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { variant },
      slots: { default: 'Body' },
    })
    expect(wrapper.get('div').classes()).toContain(token)
  })

  it('uses a 2px dashed border for the dashed variant', () => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { variant: 'dashed' },
      slots: { default: 'Body' },
    })
    expect(wrapper.get('div').classes()).toContain('border-2')
  })

  it.each([
    ['none', 'p-6', false],
    ['sm', 'p-4', true],
    ['lg', 'p-8', true],
  ] as const)('applies the %s padding', (padding, token, expected) => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { padding },
      slots: { default: 'Body' },
    })
    expect(wrapper.get('div').classes().includes(token)).toBe(expected)
  })

  it.each([
    ['none', 'rounded-none'],
    ['sm', 'rounded-xl'],
    ['md', 'rounded-2xl'],
    ['lg', 'rounded-3xl'],
    ['full', 'rounded-full'],
  ] as const)('applies the %s radius', (radius, token) => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { radius },
      slots: { default: 'Body' },
    })
    expect(wrapper.get('div').classes()).toContain(token)
  })

  it('omits the border when not bordered', () => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { bordered: false },
      slots: { default: 'Body' },
    })
    expect(wrapper.get('div').classes()).not.toContain('border')
  })

  it('applies the lift hover effect', () => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { hoverable: true },
      slots: { default: 'Body' },
    })
    const classes = wrapper.get('div').classes()
    expect(classes).toContain('motion-safe:hover:-translate-y-1')
    expect(classes).toContain('motion-safe:hover:shadow-lg')
  })

  it('applies the default calm hover tint', () => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { hoverable: true, hoverEffect: 'calm' },
      slots: { default: 'Body' },
    })
    const classes = wrapper.get('div').classes()
    expect(classes).toContain('motion-safe:hover:border-musgo-300')
    expect(classes).toContain('motion-safe:hover:bg-musgo-50')
    expect(classes).toContain('dark:motion-safe:hover:border-musgo-400')
    expect(classes).toContain('dark:motion-safe:hover:bg-musgo-800/40')
  })

  it('applies a custom calm hover tint', () => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { hoverable: true, hoverEffect: 'calm', hoverTint: 'custom-tint' },
      slots: { default: 'Body' },
    })
    const classes = wrapper.get('div').classes()
    expect(classes).toContain('custom-tint')
    expect(classes).not.toContain('motion-safe:hover:border-musgo-300')
  })

  it('renders a custom element and forwards attributes', () => {
    const { wrapper } = mountComponent(BaseCard, {
      props: { element: 'article' },
      attrs: { 'data-testid': 'card', class: 'custom' },
      slots: { default: 'Body' },
    })
    const card = wrapper.get('article')
    expect(card.classes()).toContain('custom')
    expect(card.attributes('data-testid')).toBe('card')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseCard, { slots: { default: 'Body' } })
    await expectNoA11yViolations(wrapper.element)
  })
})
