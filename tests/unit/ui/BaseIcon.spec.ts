import { h } from 'vue'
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
      props: { name: 'sun' },
    })
    const svg = wrapper.get('svg')
    expect(svg.classes()).toContain('w-5')
    expect(svg.classes()).toContain('h-5')
    expect(svg.classes()).toContain('lucide-sun-icon')
    expect(svg.attributes('aria-hidden')).toBe('true')
    expect(svg.attributes('role')).toBeUndefined()
    expect(svg.attributes('stroke-width')).toBe('2')
    expect(svg.findAll('path').length).toBeGreaterThan(0)
  })

  it.each([
    ['xs', 'w-3'],
    ['sm', 'w-4'],
    ['lg', 'w-6'],
    ['xl', 'w-8'],
  ] as const)('applies the %s size', (size, token) => {
    const { wrapper } = mountComponent(BaseIcon, { props: { name: 'sun', size } })
    expect(wrapper.get('svg').classes()).toContain(token)
  })

  it('applies a numeric size as inline width and height', () => {
    const { wrapper } = mountComponent(BaseIcon, { props: { name: 'sun', size: 32 } })
    const svg = wrapper.get('svg')
    expect(svg.attributes('style')).toContain('width: 32px')
    expect(svg.attributes('style')).toContain('height: 32px')
    expect(svg.classes()).not.toContain('w-5')
  })

  it('uses label as the accessible name', () => {
    const { wrapper } = mountComponent(BaseIcon, {
      props: { name: 'sun', decorative: false, label: 'Star' },
    })
    const svg = wrapper.get('svg')
    expect(svg.attributes('role')).toBe('img')
    expect(svg.attributes('aria-label')).toBe('Star')
    expect(svg.attributes('aria-hidden')).toBeUndefined()
  })

  it('derives the title id from useId without Math.random and links it via aria-labelledby', () => {
    const random = vi.spyOn(Math, 'random')
    const { wrapper } = mountComponent(BaseIcon, {
      props: { name: 'sun', decorative: false, title: 'Star icon' },
    })
    const svg = wrapper.get('svg')
    const title = wrapper.get('title')

    expect(random).not.toHaveBeenCalled()
    expect(svg.attributes('role')).toBe('img')
    expect(title.text()).toBe('Star icon')
    expect(title.attributes('id')).toMatch(/^base-icon-v-\d+$/)
    expect(svg.attributes('aria-labelledby')).toBe(title.attributes('id'))
    expect(svg.attributes('aria-label')).toBeUndefined()
  })

  it('gives two mounted instances distinct title ids', () => {
    const { wrapper } = mountComponent({
      render: () =>
        h('div', [
          h(BaseIcon, { name: 'sun', decorative: false, title: 'First icon' }),
          h(BaseIcon, { name: 'sun', decorative: false, title: 'Second icon' }),
        ]),
    })
    const titles = wrapper.findAll('title')
    const svgs = wrapper.findAll('svg')

    expect(titles).toHaveLength(2)
    expect(titles[0]!.attributes('id')).not.toBe(titles[1]!.attributes('id'))
    expect(svgs[0]!.attributes('aria-labelledby')).toBe(titles[0]!.attributes('id'))
    expect(svgs[1]!.attributes('aria-labelledby')).toBe(titles[1]!.attributes('id'))
  })

  it('keeps label as the accessible name when both title and label are present', () => {
    const { wrapper } = mountComponent(BaseIcon, {
      props: { name: 'sun', decorative: false, title: 'Star icon', label: 'Star' },
    })
    const svg = wrapper.get('svg')

    expect(svg.attributes('aria-label')).toBe('Star')
    expect(svg.attributes('aria-labelledby')).toBeUndefined()
    expect(wrapper.get('title').text()).toBe('Star icon')
  })

  it('renders a title with img semantics even without the decorative flag', () => {
    const { wrapper } = mountComponent(BaseIcon, { props: { name: 'sun', title: 'Hidden' } })
    const svg = wrapper.get('svg')
    expect(svg.attributes('role')).toBe('img')
    expect(wrapper.get('title').text()).toBe('Hidden')
  })

  it('renders no title element by default', () => {
    const { wrapper } = mountComponent(BaseIcon, { props: { name: 'sun' } })
    expect(wrapper.find('title').exists()).toBe(false)
  })

  it('is not decorative without the decorative flag', () => {
    const { wrapper } = mountComponent(BaseIcon, {
      props: { name: 'sun', decorative: false },
    })
    const svg = wrapper.get('svg')
    expect(svg.attributes('role')).toBe('img')
    expect(svg.attributes('aria-label')).toBeUndefined()
  })

  it('applies a custom stroke width and forwards attributes', () => {
    const { wrapper } = mountComponent(BaseIcon, {
      props: { name: 'sun', strokeWidth: 1.5 },
      attrs: { 'data-testid': 'icon', class: 'text-red-500' },
    })
    const svg = wrapper.get('svg')
    expect(svg.attributes('stroke-width')).toBe('1.5')
    expect(svg.attributes('data-testid')).toBe('icon')
    expect(svg.classes()).toContain('text-red-500')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseIcon, {
      props: { name: 'sun', decorative: false, label: 'Star' },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
