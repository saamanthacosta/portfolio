import { afterEach, describe, expect, it } from 'vitest'
import HeroSection from '@/components/hero/HeroSection.vue'
import PetalLeaf from '@/components/hero/PetalLeaf.vue'
import RotatingFlower from '@/components/hero/RotatingFlower.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

const setWidth = (width: number): void => {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  })
}

const containerStyle = (component: { element: Element }): CSSStyleDeclaration =>
  (component.element.parentElement as HTMLElement).style

describe('HeroSection', () => {
  const originalWidth = window.innerWidth

  afterEach(() => {
    setWidth(originalWidth)
  })

  it('renders the mobile layout below 768px', async () => {
    setWidth(375)
    const { wrapper } = mountComponent(HeroSection)
    await wrapper.vm.$nextTick()

    const flowers = wrapper.findAllComponents(RotatingFlower)
    const leaves = wrapper.findAllComponents(PetalLeaf)
    expect(flowers).toHaveLength(2)
    expect(leaves).toHaveLength(2)

    expect(flowers[0]!.props()).toMatchObject({ variant: 1, size: 80, animationDelay: 200 })
    expect(containerStyle(flowers[0]!).bottom).toBe('8%')
    expect(containerStyle(flowers[0]!).left).toBe('2%')
    expect(flowers[1]!.props()).toMatchObject({ variant: 2, size: 60, animationDelay: 400 })
    expect(containerStyle(flowers[1]!).top).toBe('90px')
    expect(containerStyle(flowers[1]!).right).toBe('4%')

    expect(leaves[0]!.props()).toMatchObject({
      variant: 1,
      size: 56,
      animationDelay: 200,
      rotation: -16,
    })
    expect(containerStyle(leaves[0]!).top).toBe('80px')
    expect(containerStyle(leaves[0]!).left).toBe('6%')
    expect(leaves[1]!.props()).toMatchObject({
      variant: 2,
      size: 56,
      animationDelay: 350,
      rotation: 22,
    })
    expect(containerStyle(leaves[1]!).bottom).toBe('4%')
    expect(containerStyle(leaves[1]!).right).toBe('6%')
  })

  it('renders the tablet layout between 768 and 1023px', async () => {
    setWidth(800)
    const { wrapper } = mountComponent(HeroSection)
    await wrapper.vm.$nextTick()

    const flowers = wrapper.findAllComponents(RotatingFlower)
    const leaves = wrapper.findAllComponents(PetalLeaf)
    expect(flowers).toHaveLength(4)
    expect(leaves).toHaveLength(4)

    expect(flowers.map((flower) => flower.props('variant'))).toEqual([1, 2, 3, 4])
    expect(leaves.map((leaf) => leaf.props('variant'))).toEqual([1, 2, 3, 4])
    expect(leaves.map((leaf) => leaf.props('rotation'))).toEqual([-14, 18, -8, 12])
    expect(containerStyle(leaves[2]!).top).toBe('42%')
    expect(containerStyle(leaves[3]!).right).toBe('0.5%')
  })

  it('renders the desktop layout at 1024px and above', async () => {
    setWidth(1440)
    const { wrapper } = mountComponent(HeroSection)
    await wrapper.vm.$nextTick()

    const flowers = wrapper.findAllComponents(RotatingFlower)
    const leaves = wrapper.findAllComponents(PetalLeaf)
    expect(flowers).toHaveLength(4)
    expect(leaves).toHaveLength(6)

    const rotations = leaves.map((leaf) => leaf.props('rotation'))
    expect(new Set(rotations).size).toBeGreaterThanOrEqual(3)
    expect(leaves[5]!.props()).toMatchObject({ variant: 1, size: 60, rotation: -22 })
    expect(containerStyle(leaves[5]!).bottom).toBe('4%')
    expect(containerStyle(leaves[5]!).right).toBe('30%')
  })

  it('recomputes the layout on resize', async () => {
    setWidth(375)
    const { wrapper } = mountComponent(HeroSection)
    await wrapper.vm.$nextTick()
    expect(wrapper.findAllComponents(PetalLeaf)).toHaveLength(2)

    setWidth(1440)
    window.dispatchEvent(new Event('resize'))
    await wrapper.vm.$nextTick()

    expect(wrapper.findAllComponents(PetalLeaf)).toHaveLength(6)
    expect(wrapper.findAllComponents(RotatingFlower)).toHaveLength(4)
  })

  it('positions every decoration with the configured edges', () => {
    setWidth(1440)
    const { wrapper } = mountComponent(HeroSection)
    const edges = new Set<string>()

    const collect = (component: { element: Element }): void => {
      const style = containerStyle(component)
      if (style.top) edges.add('top')
      if (style.bottom) edges.add('bottom')
      if (style.left) edges.add('left')
      if (style.right) edges.add('right')
    }

    wrapper.findAllComponents(RotatingFlower).forEach(collect)
    wrapper.findAllComponents(PetalLeaf).forEach(collect)

    expect([...edges].sort()).toEqual(['bottom', 'left', 'right', 'top'])
  })

  it('renders the translated hero content and CTA', () => {
    const { wrapper } = mountComponent(HeroSection)
    expect(wrapper.get('[data-testid="hero-tag"]').text()).toBe('Full Stack Engineer')
    expect(wrapper.get('[data-testid="hero-title"]').text()).toContain('Samantha')
    expect(wrapper.get('[data-testid="hero-role"]').text()).toBe(
      'Crafting accessible, delightful experiences',
    )
    expect(wrapper.get('[data-testid="hero-location"]').text()).toBe('Rio de Janeiro, Brazil')
    for (const id of ['hero-title', 'hero-role', 'hero-location']) {
      expect(wrapper.get(`[data-testid="${id}"]`).classes()).toContain('text-center')
    }

    const cta = wrapper.get('[data-testid="hero-cta"]')
    expect(cta.element.tagName).toBe('A')
    expect(cta.attributes('href')).toBe('#about')
    expect(cta.text()).toBe('View my journey')
  })

  it('renders the Portuguese content', () => {
    const { wrapper } = mountComponent(HeroSection, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="hero-tag"]').text()).toBe('Engenheira Full Stack')
    expect(wrapper.get('[data-testid="hero-location"]').text()).toBe('Rio de Janeiro, Brasil')
    expect(wrapper.get('[data-testid="hero-cta"]').text()).toBe('Ver minha jornada')
  })

  it('has no a11y violations', async () => {
    setWidth(1440)
    const { wrapper } = mountComponent(HeroSection)
    await expectNoA11yViolations(wrapper.element)
  })
})
