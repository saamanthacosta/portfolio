import { describe, expect, it } from 'vitest'
import BaseButton from '@/components/ui/BaseButton.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

describe('BaseButton', () => {
  it('renders a button by default with the primary lift styling', () => {
    const { wrapper } = mountComponent(BaseButton, { slots: { default: 'Save' } })
    const button = wrapper.get('button')
    expect(button.attributes('type')).toBe('button')
    expect(button.text()).toBe('Save')
    expect(button.classes()).toContain('bg-musgo-700')
    expect(button.classes()).toContain('hover:shadow-lg')
    expect(button.classes()).toContain('motion-safe:hover:-translate-y-0.5')
    expect(button.classes()).toContain('motion-safe:active:scale-[0.96]')
    expect(button.classes()).toContain('focus-visible:ring-focus-ring')
    expect(button.classes()).toContain('focus-visible:ring-offset-page')
    expect(button.classes()).toContain('px-4')
  })

  it('renders an anchor when element is "a"', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { element: 'a', href: '#about' },
      slots: { default: 'Go' },
    })
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.get('a').attributes('href')).toBe('#about')
  })

  it('renders an anchor when only href is provided', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { href: '/file.pdf' },
      slots: { default: 'Download' },
    })
    expect(wrapper.get('a').attributes('href')).toBe('/file.pdf')
  })

  it('renders a disabled button', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { disabled: true },
      slots: { default: 'Save' },
    })
    const button = wrapper.get('button')
    expect(button.attributes('disabled')).toBeDefined()
    expect(button.classes()).toContain('disabled:opacity-50')
  })

  it('renders a disabled link without href and with aria-disabled', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { element: 'a', href: '#x', disabled: true },
      slots: { default: 'Go' },
    })
    const link = wrapper.get('a')
    expect(link.attributes('href')).toBeUndefined()
    expect(link.attributes('aria-disabled')).toBe('true')
  })

  it('adds rel="noopener noreferrer" for target="_blank"', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { element: 'a', href: 'https://example.com', target: '_blank' },
      slots: { default: 'External' },
    })
    expect(wrapper.get('a').attributes('rel')).toBe('noopener noreferrer')
  })

  it('preserves an explicit rel for target="_blank"', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { element: 'a', href: 'https://example.com', target: '_blank', rel: 'nofollow' },
      slots: { default: 'External' },
    })
    expect(wrapper.get('a').attributes('rel')).toBe('nofollow')
  })

  it('does not add rel for a non-blank target', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { element: 'a', href: '#top', target: '_self' },
      slots: { default: 'Top' },
    })
    expect(wrapper.get('a').attributes('rel')).toBeUndefined()
  })

  it('applies ariaLabel', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { ariaLabel: 'Close menu' },
      slots: { default: 'X' },
    })
    expect(wrapper.get('button').attributes('aria-label')).toBe('Close menu')
  })

  it('uses the calm primary styling', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { hoverEffect: 'calm' },
      slots: { default: 'Calm' },
    })
    const classes = wrapper.get('button').classes()
    expect(classes).toContain('hover:bg-musgo-800')
    expect(classes).not.toContain('hover:shadow-lg')
  })

  it('renders the secondary variant', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { variant: 'secondary' },
      slots: { default: 'Secondary' },
    })
    const classes = wrapper.get('button').classes()
    expect(classes).toEqual(
      expect.arrayContaining([
        'border-transparent',
        'bg-musgo-600',
        'hover:bg-musgo-700',
        'text-white',
        'dark:bg-musgo-400',
        'dark:hover:bg-musgo-300',
        'dark:text-musgo-900',
      ]),
    )
    expect(classes).not.toContain('bg-surface-muted')
  })

  it('renders the outline variant with the pink pill styling', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { variant: 'outline', size: 'lg' },
      slots: { default: 'Outline' },
    })
    const classes = wrapper.get('button').classes()
    expect(classes).toEqual(
      expect.arrayContaining([
        'border',
        'border-pink-500',
        'bg-transparent',
        'text-pink-700',
        'hover:bg-pink-50',
        'dark:border-pink-400',
        'dark:text-pink-300',
        'dark:hover:bg-pink-900/30',
        'px-8',
        'py-4',
        'focus-visible:ring-2',
        'focus-visible:ring-focus-ring',
        'focus-visible:ring-offset-2',
        'motion-safe:active:scale-[0.96]',
      ]),
    )
    expect(classes).not.toContain('border-transparent')
  })

  it('keeps the other pill variants border-transparent and the icon variant borderless', () => {
    const primary = mountComponent(BaseButton, { slots: { default: 'Primary' } })
    const calm = mountComponent(BaseButton, {
      props: { hoverEffect: 'calm' },
      slots: { default: 'Calm' },
    })
    const secondary = mountComponent(BaseButton, {
      props: { variant: 'secondary' },
      slots: { default: 'Secondary' },
    })
    const ghost = mountComponent(BaseButton, {
      props: { variant: 'ghost' },
      slots: { default: 'Ghost' },
    })
    for (const result of [primary, calm, secondary, ghost]) {
      const classes = result.wrapper.get('button').classes()
      expect(classes).toContain('border')
      expect(classes).toContain('border-transparent')
      expect(classes).toContain('rounded-full')
    }

    const icon = mountComponent(BaseButton, {
      props: { variant: 'icon' },
      slots: { default: 'I' },
    })
    const iconClasses = icon.wrapper.get('button').classes()
    expect(iconClasses).not.toContain('border')
    expect(iconClasses).not.toContain('border-transparent')
  })

  it('renders the ghost variant', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { variant: 'ghost' },
      slots: { default: 'Ghost' },
    })
    expect(wrapper.get('button').classes()).toContain('text-text')
  })

  it('renders the icon variant regardless of size', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { variant: 'icon', size: 'lg' },
      slots: { default: 'I' },
    })
    const classes = wrapper.get('button').classes()
    expect(classes).toContain('w-11')
    expect(classes).toContain('h-11')
    expect(classes).toContain('rounded-lg')
    expect(classes).not.toContain('rounded-full')
  })

  it.each([
    ['sm', 'px-3'],
    ['lg', 'px-8'],
  ] as const)('applies the %s size', (size, token) => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { size },
      slots: { default: 'Sized' },
    })
    expect(wrapper.get('button').classes()).toContain(token)
  })

  it('forwards type and removes the active scale when static', () => {
    const { wrapper } = mountComponent(BaseButton, {
      props: { type: 'submit', static: true },
      slots: { default: 'Submit' },
    })
    const button = wrapper.get('button')
    expect(button.attributes('type')).toBe('submit')
    expect(button.classes()).not.toContain('motion-safe:active:scale-[0.96]')
  })

  it('forwards extra attributes and class', () => {
    const { wrapper } = mountComponent(BaseButton, {
      attrs: { 'data-testid': 'save', class: 'w-full' },
      slots: { default: 'Save' },
    })
    const button = wrapper.get('[data-testid="save"]')
    expect(button.classes()).toContain('w-full')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseButton, { slots: { default: 'Save' } })
    await expectNoA11yViolations(wrapper.element)
  })
})
