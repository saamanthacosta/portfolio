import { describe, expect, it, vi, afterEach } from 'vitest'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

describe('BaseIcon', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the md size and is decorative by default', () => {
    const { wrapper } = mountComponent(BaseIcon, {
      slots: { default: '<path d="M0 0" />' },
    })
    const svg = wrapper.get('svg')
    expect(svg.classes()).toContain('w-5')
    expect(svg.classes()).toContain('h-5')
    expect(svg.attributes('aria-hidden')).toBe('true')
    expect(svg.attributes('role')).toBeUndefined()
    expect(svg.attributes('stroke-width')).toBe('2')
    expect(svg.findAll('path')).toHaveLength(1)
  })

  it.each([
    ['xs', 'w-3'],
    ['sm', 'w-4'],
    ['lg', 'w-6'],
    ['xl', 'w-8'],
  ] as const)('applies the %s size', (size, token) => {
    const { wrapper } = mountComponent(BaseIcon, { props: { size } })
    expect(wrapper.get('svg').classes()).toContain(token)
  })

  it('applies a numeric size as inline width and height', () => {
    const { wrapper } = mountComponent(BaseIcon, { props: { size: 32 } })
    const svg = wrapper.get('svg')
    expect(svg.attributes('style')).toContain('width: 32px')
    expect(svg.attributes('style')).toContain('height: 32px')
    expect(svg.classes()).not.toContain('w-5')
  })

  it('uses label as the accessible name', () => {
    const { wrapper } = mountComponent(BaseIcon, {
      props: { decorative: false, label: 'Star' },
    })
    const svg = wrapper.get('svg')
    expect(svg.attributes('role')).toBe('img')
    expect(svg.attributes('aria-label')).toBe('Star')
    expect(svg.attributes('aria-hidden')).toBeUndefined()
  })

  it('renders a deterministic title id when a title is provided', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const { wrapper } = mountComponent(BaseIcon, {
      props: { decorative: false, title: 'Star icon' },
    })
    const title = wrapper.get('title')
    expect(title.text()).toBe('Star icon')
    expect(title.attributes('id')).toBe('base-icon-i')
  })

  it('renders a title with img semantics even without the decorative flag', () => {
    const { wrapper } = mountComponent(BaseIcon, { props: { title: 'Hidden' } })
    const svg = wrapper.get('svg')
    expect(svg.attributes('role')).toBe('img')
    expect(wrapper.get('title').text()).toBe('Hidden')
  })

  it('renders no title element by default', () => {
    const { wrapper } = mountComponent(BaseIcon)
    expect(wrapper.find('title').exists()).toBe(false)
  })

  it('is not decorative without the decorative flag', () => {
    const { wrapper } = mountComponent(BaseIcon, { props: { decorative: false } })
    const svg = wrapper.get('svg')
    expect(svg.attributes('role')).toBe('img')
    expect(svg.attributes('aria-label')).toBeUndefined()
  })

  it('applies a custom stroke width and forwards attributes', () => {
    const { wrapper } = mountComponent(BaseIcon, {
      props: { strokeWidth: 1.5 },
      attrs: { 'data-testid': 'icon', class: 'text-red-500' },
    })
    const svg = wrapper.get('svg')
    expect(svg.attributes('stroke-width')).toBe('1.5')
    expect(svg.attributes('data-testid')).toBe('icon')
    expect(svg.classes()).toContain('text-red-500')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseIcon, {
      props: { decorative: false, label: 'Star' },
      slots: { default: '<path d="M0 0" />' },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
