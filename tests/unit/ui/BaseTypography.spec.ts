import { describe, expect, it } from 'vitest'
import BaseTypography from '@/components/ui/BaseTypography.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const tagOf = (wrapper: Wrapper): string => wrapper.element.tagName.toLowerCase()

describe('BaseTypography', () => {
  it('renders a paragraph body by default', () => {
    const { wrapper } = mountComponent(BaseTypography, { slots: { default: 'Text' } })
    expect(tagOf(wrapper)).toBe('p')
    expect(wrapper.text()).toBe('Text')
    expect(wrapper.classes()).toContain('text-base')
    expect(wrapper.classes()).toContain('text-zinc-900')
    expect(wrapper.classes()).toContain('text-left')
  })

  it.each(['h1', 'h2', 'h3', 'h4'] as const)(
    'renders %s as a heading with heading font',
    (as) => {
      const { wrapper } = mountComponent(BaseTypography, {
        props: { as },
        slots: { default: 'Text' },
      })
      expect(tagOf(wrapper)).toBe(as)
      expect(wrapper.classes()).toContain('font-heading')
    },
  )

  it.each(['h5', 'h6'] as const)(
    'renders %s as a heading with body font',
    (as) => {
      const { wrapper } = mountComponent(BaseTypography, {
        props: { as },
        slots: { default: 'Text' },
      })
      expect(tagOf(wrapper)).toBe(as)
      expect(wrapper.classes()).toContain('font-body')
    },
  )

  it.each(['large-body', 'body', 'small-body'] as const)(
    'renders %s as a paragraph',
    (as) => {
      const { wrapper } = mountComponent(BaseTypography, {
        props: { as },
        slots: { default: 'Text' },
      })
      expect(tagOf(wrapper)).toBe('p')
    },
  )

  it.each(['caption', 'mono', 'span'] as const)('renders %s as a span', (as) => {
    const { wrapper } = mountComponent(BaseTypography, {
      props: { as },
      slots: { default: 'Text' },
    })
    expect(tagOf(wrapper)).toBe('span')
  })

  it.each(['p', 'div', 'label'] as const)('renders %s as itself', (as) => {
    const { wrapper } = mountComponent(BaseTypography, {
      props: { as },
      slots: { default: 'Text' },
    })
    expect(tagOf(wrapper)).toBe(as)
  })

  it('applies the mono font family', () => {
    const { wrapper } = mountComponent(BaseTypography, { props: { as: 'mono' } })
    expect(wrapper.classes()).toContain('font-mono')
  })

  it('applies the caption styling', () => {
    const { wrapper } = mountComponent(BaseTypography, { props: { as: 'caption' } })
    expect(wrapper.classes()).toContain('uppercase')
    expect(wrapper.classes()).toContain('tracking-wider')
  })

  it.each([
    ['muted', 'text-zinc-500'],
    ['primary', 'text-musgo-600'],
    ['accent', 'text-pink-700'],
    ['inverse', 'text-white'],
  ] as const)('applies the %s variant', (variant, token) => {
    const { wrapper } = mountComponent(BaseTypography, { props: { variant } })
    expect(wrapper.classes()).toContain(token)
  })

  it.each([
    ['center', 'text-center'],
    ['right', 'text-right'],
  ] as const)('applies the %s alignment', (align, token) => {
    const { wrapper } = mountComponent(BaseTypography, { props: { align } })
    expect(wrapper.classes()).toContain(token)
  })

  it('applies truncation', () => {
    const { wrapper } = mountComponent(BaseTypography, { props: { truncate: true } })
    expect(wrapper.classes()).toContain('truncate')
    expect(wrapper.classes()).toContain('whitespace-nowrap')
  })

  it('forwards attributes and class', () => {
    const { wrapper } = mountComponent(BaseTypography, {
      attrs: { 'data-testid': 'text', class: 'mb-4' },
      slots: { default: 'Text' },
    })
    expect(wrapper.attributes('data-testid')).toBe('text')
    expect(wrapper.classes()).toContain('mb-4')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseTypography, {
      props: { as: 'h2' },
      slots: { default: 'Heading' },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
