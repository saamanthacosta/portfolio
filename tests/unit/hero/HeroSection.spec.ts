import { nextTick, type WritableComputedRef } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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

const stubReducedMotion = (reducedMotion: boolean): void => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)' && reducedMotion,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}

const englishLine1 =
  "Hi, I'm Samantha, a Full Stack Engineer with over 7 years of experience"
const englishLine2 = 'crafting accessible, delightful experiences.'
const englishIntro = `${englishLine1} ${englishLine2}`
const englishReserve = `${englishLine1} \n${englishLine2}`
const portugueseLine1 =
  'Oi, eu sou a Samantha, uma Engenheira Full Stack com mais de 7 anos de experiência'
const portugueseLine2 = 'criando experiências acessíveis e encantadoras.'
const portugueseIntro = `${portugueseLine1} ${portugueseLine2}`
const portugueseReserve = `${portugueseLine1} \n${portugueseLine2}`
const englishLocation = 'Rio de Janeiro, Brazil'
const portugueseLocation = 'Rio de Janeiro, Brasil'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

describe('HeroSection', () => {
  const originalWidth = window.innerWidth
  const tracked: Wrapper[] = []

  const mountHero = (options?: { locale?: 'en' | 'pt-BR' }) => {
    const result = mountComponent(HeroSection, options)
    tracked.push(result.wrapper)
    return result
  }

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 14))
  })

  afterEach(() => {
    tracked.splice(0).forEach((wrapper) => wrapper.unmount())
    vi.useRealTimers()
    vi.unstubAllGlobals()
    setWidth(originalWidth)
  })

  it('renders the mobile layout below 768px', async () => {
    setWidth(375)
    const { wrapper } = mountHero()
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
    const { wrapper } = mountHero()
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
    const { wrapper } = mountHero()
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
    const { wrapper } = mountHero()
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
    const { wrapper } = mountHero()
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

  it('renders the translated hero content, typed intro, and scroll cue', async () => {
    const { wrapper } = mountHero()
    expect(wrapper.findAll('[data-testid]').map((element) => element.attributes('data-testid'))).toEqual([
      'hero-section',
      'hero-title',
      'hero-intro',
      'hero-intro-full',
      'hero-location',
      'hero-cta',
      'hero-scroll-cue',
    ])
    const title = wrapper.get('[data-testid="hero-title"]')
    expect(title.text()).toContain('Samantha')
    expect(title.classes()).toEqual(
      expect.arrayContaining(['justify-center', 'items-center', 'text-center']),
    )
    const location = wrapper.get('[data-testid="hero-location"]')
    expect(location.attributes('aria-hidden')).toBe('true')
    expect(location.text()).toBe('')

    const intro = wrapper.get('[data-testid="hero-intro"]')
    expect(intro.element.tagName).toBe('P')
    expect(intro.attributes('aria-hidden')).toBe('true')
    expect(intro.attributes('data-reserve')).toBe(englishReserve)
    expect(intro.classes()).toContain('text-center')
    expect(intro.element.parentElement?.className).toContain('w-full')

    const lines = intro.findAll('[data-line]')
    expect(lines).toHaveLength(2)
    expect(lines[0]!.attributes('data-line')).toBe('1')
    expect(lines[1]!.attributes('data-line')).toBe('2')
    expect(lines[0]!.classes()).toContain('block')
    expect(lines[1]!.classes()).toContain('block')

    const full = wrapper.get('[data-testid="hero-intro-full"]')
    expect(full.element.tagName).toBe('SPAN')
    expect(full.classes()).toContain('sr-only')
    expect(full.text()).toBe(englishIntro)

    const initial = intro.text()
    expect(initial.length).toBeLessThan(englishIntro.length)
    expect(englishIntro.startsWith(initial)).toBe(true)

    const highlights = intro.findAll('.hero-highlight')
    expect(highlights).toHaveLength(2)
    for (const highlight of highlights) {
      expect(highlight.classes()).toContain('hero-highlight')
      expect(highlight.classes()).not.toContain('hero-highlight-visible')
    }

    vi.advanceTimersByTime(30 * 10)
    await nextTick()
    const partial = intro.text()
    expect(partial).toBe(englishIntro.slice(0, 10))
    expect(englishIntro.startsWith(partial)).toBe(true)
    expect(partial.length).toBeLessThan(englishIntro.length)
    for (const highlight of highlights) {
      expect(highlight.classes()).not.toContain('hero-highlight-visible')
    }

    vi.advanceTimersByTime(30 * (englishLine1.length - 10))
    await nextTick()
    expect(lines[0]!.text()).toBe(englishLine1)
    expect(lines[1]!.text()).toBe('')

    vi.advanceTimersByTime(30 * 6)
    await nextTick()
    expect(lines[0]!.text()).toBe(englishLine1)
    expect(lines[1]!.text()).toBe(englishLine2.slice(0, 5))
    for (const highlight of highlights) {
      expect(highlight.classes()).not.toContain('hero-highlight-visible')
    }

    vi.advanceTimersByTime(30 * (englishLine2.length - 5))
    await nextTick()
    expect(intro.text()).toBe(englishIntro)
    expect(lines[0]!.text()).toBe(englishLine1)
    expect(lines[1]!.text()).toBe(englishLine2)
    for (const highlight of highlights) {
      expect(highlight.classes()).toContain('hero-highlight')
      expect(highlight.classes()).toContain('hero-highlight-visible')
    }
    expect(location.text()).toBe('')
    expect(full.text()).toBe(englishIntro)

    vi.advanceTimersByTime(30 * 5)
    await nextTick()
    expect(location.text()).toBe(englishLocation.slice(0, 5))
    expect(intro.text()).toBe(englishIntro)

    vi.advanceTimersByTime(30 * (englishLocation.length - 5))
    await nextTick()
    expect(location.text()).toBe(englishLocation)

    for (const id of ['hero-title', 'hero-intro', 'hero-location']) {
      expect(wrapper.get(`[data-testid="${id}"]`).classes()).toContain('text-center')
    }

    const cta = wrapper.get('[data-testid="hero-cta"]')
    expect(cta.element.tagName).toBe('A')
    expect(cta.attributes('href')).toBe('#about')
    expect(cta.text()).toBe('View my journey')

    const cue = wrapper.get('[data-testid="hero-scroll-cue"]')
    expect(cue.element.tagName).toBe('A')
    expect(cue.attributes('href')).toBe('#projects')
    expect(cue.text()).toBe('Scroll down')
    expect(cue.find('.sr-only').exists()).toBe(false)
    const cueLabel = cue.get('span')
    expect(cueLabel.text()).toBe('Scroll down')
    expect(cueLabel.classes()).toContain('text-xs')
    expect(cue.classes()).toEqual(
      expect.arrayContaining(['absolute', 'bottom-8', 'left-1/2', '-translate-x-1/2', 'z-10']),
    )

    const icon = cue.get('svg')
    expect(icon.attributes('aria-hidden')).toBe('true')
    const rect = icon.get('rect')
    expect(rect.attributes()).toMatchObject({
      x: '7',
      y: '2',
      width: '10',
      height: '18',
      rx: '5',
    })
    const wheel = icon.get('path.animate-scroll-wheel')
    expect(wheel.attributes('d')).toBe('M12 6v2')
  })

  it('renders the Portuguese content', async () => {
    const { wrapper } = mountHero({ locale: 'pt-BR' })
    const intro = wrapper.get('[data-testid="hero-intro"]')
    expect(intro.attributes('data-reserve')).toBe(portugueseReserve)
    expect(wrapper.get('[data-testid="hero-intro-full"]').text()).toBe(portugueseIntro)

    vi.advanceTimersByTime(30 * portugueseIntro.length)
    await nextTick()

    expect(intro.text()).toBe(portugueseIntro)
    const lines = intro.findAll('[data-line]')
    expect(lines[0]!.text()).toBe(portugueseLine1)
    expect(lines[1]!.text()).toBe(portugueseLine2)
    const highlights = intro.findAll('.hero-highlight')
    expect(highlights).toHaveLength(2)
    for (const highlight of highlights) {
      expect(highlight.classes()).toContain('hero-highlight-visible')
    }
    const location = wrapper.get('[data-testid="hero-location"]')
    expect(location.text()).toBe('')
    vi.advanceTimersByTime(30 * portugueseLocation.length)
    await nextTick()
    expect(location.text()).toBe(portugueseLocation)
    expect(wrapper.get('[data-testid="hero-cta"]').text()).toBe('Ver minha jornada')
    const cue = wrapper.get('[data-testid="hero-scroll-cue"]')
    expect(cue.text()).toBe('Role para baixo')
    expect(cue.find('.sr-only').exists()).toBe(false)
  })

  it('restarts the typing when the locale changes', async () => {
    const { wrapper, i18n } = mountHero()

    vi.advanceTimersByTime(30 * 5)
    await nextTick()
    expect(wrapper.get('[data-testid="hero-intro"]').text()).toBe(englishIntro.slice(0, 5))

    ;(i18n.global.locale as WritableComputedRef<string>).value = 'pt-BR'
    await nextTick()

    const intro = wrapper.get('[data-testid="hero-intro"]')
    expect(intro.text()).toBe('')
    expect(intro.attributes('data-reserve')).toBe(portugueseReserve)
    expect(wrapper.get('[data-testid="hero-intro-full"]').text()).toBe(portugueseIntro)
    const location = wrapper.get('[data-testid="hero-location"]')
    expect(location.text()).toBe('')

    vi.advanceTimersByTime(30 * portugueseIntro.length)
    await nextTick()
    expect(intro.text()).toBe(portugueseIntro)
    expect(location.text()).toBe('')
    const lines = intro.findAll('[data-line]')
    expect(lines[0]!.text()).toBe(portugueseLine1)
    expect(lines[1]!.text()).toBe(portugueseLine2)

    vi.advanceTimersByTime(30 * portugueseLocation.length)
    await nextTick()
    expect(location.text()).toBe(portugueseLocation)
  })

  it('renders the intro complete and highlighted under reduced motion', async () => {
    stubReducedMotion(true)
    const { wrapper } = mountHero()
    await nextTick()

    const intro = wrapper.get('[data-testid="hero-intro"]')
    expect(intro.text()).toBe(englishIntro)
    expect(intro.attributes('data-reserve')).toBe(englishReserve)
    const lines = intro.findAll('[data-line]')
    expect(lines[0]!.text()).toBe(englishLine1)
    expect(lines[1]!.text()).toBe(englishLine2)
    const highlights = intro.findAll('.hero-highlight')
    expect(highlights).toHaveLength(2)
    for (const highlight of highlights) {
      expect(highlight.classes()).toContain('hero-highlight-visible')
    }
    expect(wrapper.get('[data-testid="hero-location"]').text()).toBe(englishLocation)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('has no a11y violations', async () => {
    vi.useRealTimers()
    setWidth(1440)
    const { wrapper } = mountHero()
    await expectNoA11yViolations(wrapper.element)
  })
})
