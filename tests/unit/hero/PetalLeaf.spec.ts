import { describe, expect, it } from 'vitest'
import PetalLeaf from '@/components/hero/PetalLeaf.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const petalPaths = (wrapper: Wrapper) =>
  wrapper.get('g.animate-petal-in').findAll('g')[0]!.findAll('path')

describe('PetalLeaf', () => {
  it('renders the defaults', () => {
    const { wrapper } = mountComponent(PetalLeaf)
    const svg = wrapper.get('svg')
    expect(svg.attributes('width')).toBe('80px')
    expect(svg.attributes('height')).toBe('80px')
    expect(svg.attributes('viewBox')).toBe('0 0 100 100')
    expect(svg.attributes('aria-hidden')).toBe('true')
    expect(svg.attributes('focusable')).toBe('false')
    expect(svg.classes()).toContain('pointer-events-none')
    expect(svg.text()).toBe('')

    const rotationGroup = wrapper.get('svg > g')
    expect(rotationGroup.attributes('transform')).toBe('rotate(0 50 50)')

    const animated = wrapper.get('g.animate-petal-in')
    expect(animated.attributes('style')).toContain('animation-delay: 0ms')

    const paths = petalPaths(wrapper)
    expect(paths[0]!.attributes('fill')).toBe('#a8c3aa')
    expect(paths[5]!.attributes('fill')).toBe('#7da682')
  })

  it.each([
    [1, '#a8c3aa', '#7da682'],
    [2, '#7da682', '#5a8a5f'],
    [3, '#c9d9cc', '#a8c3aa'],
    [4, '#5a8a5f', '#4a7250'],
    [5, '#6b9a6f', '#5a8a5f'],
  ] as const)('uses the variant %s colors', (variant, fill, stroke) => {
    const { wrapper } = mountComponent(PetalLeaf, { props: { variant } })
    const paths = petalPaths(wrapper)
    expect(paths[0]!.attributes('fill')).toBe(fill)
    expect(paths[5]!.attributes('fill')).toBe(stroke)
    const branches = paths.slice(6)
    expect(branches).toHaveLength(2)
    branches.forEach((branch) => {
      expect(branch.attributes('stroke')).toBe(stroke)
      expect(branch.attributes('fill')).toBe('none')
    })
  })

  it('accepts a CSS string size', () => {
    const { wrapper } = mountComponent(PetalLeaf, { props: { size: '4rem' } })
    expect(wrapper.get('svg').attributes('width')).toBe('4rem')
    expect(wrapper.get('svg').attributes('height')).toBe('4rem')
  })

  it('applies the rotation and animation delay', () => {
    const { wrapper } = mountComponent(PetalLeaf, {
      props: { rotation: -22, animationDelay: 450 },
    })
    expect(wrapper.get('svg > g').attributes('transform')).toBe('rotate(-22 50 50)')
    expect(wrapper.get('g.animate-petal-in').attributes('style')).toContain(
      'animation-delay: 450ms',
    )
  })

  it('renders five petals, a stem, and two branches', () => {
    const { wrapper } = mountComponent(PetalLeaf)
    const paths = petalPaths(wrapper)
    expect(paths).toHaveLength(8)
    expect(paths[0]!.attributes('transform')).toContain('rotate(-45)')
    expect(paths[5]!.attributes('d')).toContain('A9 60')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(PetalLeaf)
    await expectNoA11yViolations(wrapper.element)
  })
})
