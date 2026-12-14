import { describe, expect, it } from 'vitest'
import RotatingFlower from '@/components/hero/RotatingFlower.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const petals = (wrapper: Wrapper) => wrapper.findAll('.rotating-flower__petal')
const center = (wrapper: Wrapper) => wrapper.findAll('span')[10]!
const centerInner = (wrapper: Wrapper) => wrapper.findAll('span')[11]!

describe('RotatingFlower', () => {
  it('renders the defaults', () => {
    const { wrapper } = mountComponent(RotatingFlower)
    const root = wrapper.get('.animate-flower-in')
    expect(root.attributes('style')).toContain('width: 100px')
    expect(root.attributes('style')).toContain('height: 100px')
    expect(root.attributes('style')).toContain('animation-delay: 0ms')
    expect(root.attributes('aria-hidden')).toBe('true')
    expect(root.classes()).toContain('pointer-events-none')
    expect(petals(wrapper)).toHaveLength(10)
  })

  it('accepts a CSS string size', () => {
    const { wrapper } = mountComponent(RotatingFlower, { props: { size: '6rem' } })
    const root = wrapper.get('.animate-flower-in')
    expect(root.attributes('style')).toContain('width: 6rem')
    expect(root.attributes('style')).toContain('height: 6rem')
  })

  it.each([
    [1, 'rgb(217, 168, 168)', 'rgb(232, 201, 201)', 'rgb(245, 197, 66)', 'rgb(245, 165, 66)'],
    [2, 'rgb(245, 232, 232)', 'rgb(232, 237, 233)', 'rgb(245, 197, 66)', 'rgb(245, 165, 66)'],
    [3, 'rgb(168, 195, 170)', 'rgb(201, 217, 204)', 'rgb(245, 197, 66)', 'rgb(232, 148, 26)'],
    [4, 'rgb(184, 112, 112)', 'rgb(217, 168, 168)', 'rgb(245, 197, 66)', 'rgb(245, 165, 66)'],
  ] as const)('uses the variant %s colors', (variant, petal, petalAlt, centerColor, centerAlt) => {
    const { wrapper } = mountComponent(RotatingFlower, { props: { variant } })
    const renderedPetals = petals(wrapper)
    // The v-for runs 1..10, so the first rendered petal is odd-indexed.
    expect(renderedPetals[0]!.attributes('style')).toContain(`background: ${petalAlt}`)
    expect(renderedPetals[1]!.attributes('style')).toContain(`background: ${petal}`)
    expect(center(wrapper).attributes('style')).toContain(`background: ${centerColor}`)
    expect(centerInner(wrapper).attributes('style')).toContain(`background: ${centerAlt}`)
  })

  it('spaces the petals by 36 degrees', () => {
    const { wrapper } = mountComponent(RotatingFlower)
    const angles = petals(wrapper).map((petal) => petal.attributes('style'))
    angles.forEach((style, index) => {
      expect(style).toContain(`--petal-angle: ${(index + 1) * 36}deg`)
    })
  })

  it('renders the last petal with a lighter shadow', () => {
    const { wrapper } = mountComponent(RotatingFlower)
    const rendered = petals(wrapper)
    expect(rendered[0]!.attributes('style')).toContain('2px 6px')
    expect(rendered[9]!.attributes('style')).toContain('1px 3px')
  })

  it('spins the bloom and sizes the center', () => {
    const { wrapper } = mountComponent(RotatingFlower)
    const bloom = wrapper.get('.animate-flower-in > div')
    expect(bloom.attributes('style')).toContain('flowerSpin')
    expect(bloom.attributes('style')).toContain('20s linear infinite')
    expect(bloom.attributes('style')).toContain('position: relative')
    expect(center(wrapper).attributes('style')).toContain('width: 30%')
    expect(center(wrapper).attributes('style')).toContain('height: 30%')
    expect(centerInner(wrapper).attributes('style')).toContain('width: 62%')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(RotatingFlower)
    await expectNoA11yViolations(wrapper.element)
  })
})
