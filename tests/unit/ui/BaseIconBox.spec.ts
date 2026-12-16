import { h } from 'vue'
import { describe, expect, it } from 'vitest'
import BaseIconBox from '@/components/ui/BaseIconBox.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

const renderIconSize = (slotProps: { iconSize: string }) =>
  h('span', { 'data-testid': 'icon-box-slot-size' }, slotProps.iconSize)

describe('BaseIconBox', () => {
  it('renders the default md box with the tinted icon-chip classes', () => {
    const { wrapper } = mountComponent(BaseIconBox, {
      slots: { default: renderIconSize },
    })
    const box = wrapper.get('span')

    expect(box.classes()).toEqual(
      expect.arrayContaining([
        'flex',
        'items-center',
        'justify-center',
        'flex-shrink-0',
        'bg-musgo-100',
        'dark:bg-musgo-900',
        'text-musgo-600',
        'dark:text-musgo-400',
        'w-10',
        'h-10',
        'rounded-lg',
      ]),
    )
    expect(box.get('[data-testid="icon-box-slot-size"]').text()).toBe('md')
  })

  it.each([
    ['md', 'w-10', 'h-10', 'rounded-lg', 'md'],
    ['sm', 'w-9', 'h-9', 'rounded-lg', 'sm'],
    ['lg', 'w-12', 'h-12', 'rounded-xl', 'lg'],
  ] as const)(
    'applies the %s size and exposes the matching icon size to the slot',
    (size, width, height, radius, iconSize) => {
      const { wrapper } = mountComponent(BaseIconBox, {
        props: { size },
        slots: { default: renderIconSize },
      })
      const box = wrapper.get('span')

      expect(box.classes()).toContain(width)
      expect(box.classes()).toContain(height)
      expect(box.classes()).toContain(radius)
      expect(box.get('[data-testid="icon-box-slot-size"]').text()).toBe(iconSize)
    },
  )

  it('renders default slot content and forwards attributes', () => {
    const { wrapper } = mountComponent(BaseIconBox, {
      attrs: { 'data-testid': 'icon-box', class: 'ml-2', 'aria-hidden': 'true' },
      slots: { default: '<svg data-testid="icon-box-icon" />' },
    })
    const box = wrapper.get('[data-testid="icon-box"]')

    expect(box.classes()).toContain('ml-2')
    expect(box.attributes('aria-hidden')).toBe('true')
    expect(box.find('[data-testid="icon-box-icon"]').exists()).toBe(true)
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseIconBox, {
      slots: { default: '<span>Icon</span>' },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
