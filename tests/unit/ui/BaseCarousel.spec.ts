import { h, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BaseCarousel from '@/components/ui/BaseCarousel.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]

const defaultSlot = {
  default: ({ item, index }: { item: { id: string }; index: number }) =>
    h('span', { class: 'slide-content' }, `${index}:${item.id}`),
}

const mountCarousel = (
  props: Record<string, unknown> = {},
  options: {
    locale?: 'en' | 'pt-BR'
    attrs?: Record<string, unknown>
    withSlot?: boolean
  } = {},
) =>
  mountComponent(BaseCarousel, {
    locale: options.locale,
    attrs: options.attrs,
    props: { items, label: 'Gallery', ...props },
    ...(options.withSlot === false ? {} : { slots: defaultSlot }),
  })

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const activeSlide = (wrapper: Wrapper) =>
  wrapper
    .findAll('[role="group"]')
    .find((slide) => slide.attributes('inert') === undefined)!

const dispatchTouch = async (
  element: Element,
  type: 'touchstart' | 'touchend',
  touch: { clientX: number; clientY: number },
): Promise<void> => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const property = type === 'touchstart' ? 'touches' : 'changedTouches'
  Object.defineProperty(event, property, { value: [touch] })
  element.dispatchEvent(event)
  await nextTick()
}

describe('BaseCarousel', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('renders the slot with item and index and forwards attrs to the root', () => {
    const { wrapper } = mountCarousel(
      { testId: 'demo', autoplay: false },
      { attrs: { id: 'my-carousel', 'data-custom': 'yes' } },
    )
    const root = wrapper.get('[data-testid="demo-carousel"]')
    expect(root.attributes('id')).toBe('my-carousel')
    expect(root.attributes('data-custom')).toBe('yes')
    expect(root.attributes('role')).toBe('region')
    expect(root.attributes('aria-roledescription')).toBe('carousel')
    expect(root.attributes('aria-label')).toBe('Gallery')
    expect(wrapper.findAll('.slide-content').map((node) => node.text())).toEqual([
      '0:a',
      '1:b',
      '2:c',
    ])
  })

  it('omits every test id when testId is not provided', () => {
    vi.useFakeTimers()
    const { wrapper } = mountCarousel()
    expect(wrapper.findAll('[data-testid]')).toHaveLength(0)
    expect(wrapper.findAll('button')).toHaveLength(6)
    wrapper.unmount()
  })

  it('renders no controls and starts no interval with a single slide', () => {
    vi.useFakeTimers()
    const intervalSpy = vi.spyOn(globalThis, 'setInterval')
    const { wrapper } = mountCarousel({ items: [{ id: 'only' }] })
    expect(wrapper.findAll('button')).toHaveLength(0)
    expect(wrapper.findAll('.slide-content').map((node) => node.text())).toEqual(['0:only'])
    expect(intervalSpy).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('renders no slides, controls, or interval when items is empty', async () => {
    vi.useFakeTimers()
    const intervalSpy = vi.spyOn(globalThis, 'setInterval')
    const { wrapper } = mountCarousel({ items: [] })
    expect(wrapper.findAll('button')).toHaveLength(0)
    expect(wrapper.findAll('.slide-content')).toHaveLength(0)
    expect(intervalSpy).not.toHaveBeenCalled()
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.findAll('.slide-content')).toHaveLength(0)
  })

  it('wraps slides with prev/next, jumps with dots, and marks the active slide', async () => {
    const { wrapper } = mountCarousel({ testId: 'demo', autoplay: false })
    const track = wrapper.get('div[style*="translateX"]')

    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')
    expect(track.attributes('style')).toContain('translateX(0%)')
    expect(wrapper.get('[data-testid="demo-carousel-slide-a"]').attributes('aria-label')).toBe(
      'Slide 1 of 3',
    )
    expect(wrapper.get('[data-testid="demo-carousel-slide-b"]').attributes('inert')).toBeDefined()
    expect(wrapper.get('[data-testid="demo-carousel-slide-c"]').attributes('inert')).toBeDefined()

    const prev = wrapper.get('[data-testid="demo-carousel-prev"]')
    const next = wrapper.get('[data-testid="demo-carousel-next"]')
    expect(prev.attributes('aria-label')).toBe('Previous slide')
    expect(next.attributes('aria-label')).toBe('Next slide')

    const dotA = wrapper.get('[data-testid="demo-carousel-dot-a"]')
    const dotB = wrapper.get('[data-testid="demo-carousel-dot-b"]')
    const dotC = wrapper.get('[data-testid="demo-carousel-dot-c"]')
    expect(dotA.attributes('aria-label')).toBe('Go to slide 1')
    expect(dotA.attributes('aria-current')).toBe('true')
    expect(dotB.attributes('aria-current')).toBeUndefined()
    expect(dotA.get('span').classes()).toContain('bg-musgo-600')
    expect(dotB.get('span').classes()).toContain('bg-muted/50')
    expect(dotA.classes()).toContain('h-11')
    expect(dotA.classes()).toContain('w-11')
    expect(dotA.classes()).toContain('focus-visible:ring-focus-ring')
    expect(dotA.classes()).toContain('focus-visible:ring-offset-page')

    await prev.trigger('click')
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-c')
    expect(track.attributes('style')).toContain('translateX(-200%)')
    expect(dotC.attributes('aria-current')).toBe('true')
    expect(dotA.attributes('aria-current')).toBeUndefined()

    await next.trigger('click')
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')

    await next.trigger('click')
    await next.trigger('click')
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-c')

    await dotB.trigger('click')
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')
    expect(dotB.attributes('aria-current')).toBe('true')

    await dotA.trigger('click')
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')
  })

  it('renders localized slide and control labels in pt-BR', () => {
    const { wrapper } = mountCarousel(
      { testId: 'demo', items: [{ id: 'a' }, { id: 'b' }], autoplay: false },
      { locale: 'pt-BR' },
    )
    expect(wrapper.get('[data-testid="demo-carousel-slide-a"]').attributes('aria-label')).toBe(
      'Slide 1 de 2',
    )
    expect(wrapper.get('[data-testid="demo-carousel-slide-b"]').attributes('aria-label')).toBe(
      'Slide 2 de 2',
    )
    expect(wrapper.get('[data-testid="demo-carousel-prev"]').attributes('aria-label')).toBe(
      'Slide anterior',
    )
    expect(wrapper.get('[data-testid="demo-carousel-next"]').attributes('aria-label')).toBe(
      'Próximo slide',
    )
    expect(wrapper.get('[data-testid="demo-carousel-dot-a"]').attributes('aria-label')).toBe(
      'Ir para o slide 1',
    )
  })

  it('moves slides with ArrowRight and ArrowLeft keydown', async () => {
    const { wrapper } = mountCarousel({ testId: 'demo', autoplay: false })
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-c')
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')
  })

  it('changes slides on horizontal touch swipes and ignores small or vertical deltas', async () => {
    const { wrapper } = mountCarousel({ testId: 'demo', autoplay: false })
    const viewport = wrapper.get('.touch-pan-y').element

    await dispatchTouch(viewport, 'touchend', { clientX: 100, clientY: 100 })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')

    await dispatchTouch(viewport, 'touchstart', { clientX: 100, clientY: 100 })
    await dispatchTouch(viewport, 'touchend', { clientX: 40, clientY: 100 })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    await dispatchTouch(viewport, 'touchstart', { clientX: 40, clientY: 100 })
    await dispatchTouch(viewport, 'touchend', { clientX: 100, clientY: 100 })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')

    await dispatchTouch(viewport, 'touchstart', { clientX: 100, clientY: 100 })
    await dispatchTouch(viewport, 'touchend', { clientX: 70, clientY: 100 })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')

    await dispatchTouch(viewport, 'touchstart', { clientX: 100, clientY: 100 })
    await dispatchTouch(viewport, 'touchend', { clientX: 50, clientY: 200 })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')

    await dispatchTouch(viewport, 'touchstart', { clientX: 100, clientY: 100 })
    await dispatchTouch(viewport, 'touchend', { clientX: 100, clientY: 40 })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')
  })

  it('autoplays on the default interval and clears the timer on unmount', async () => {
    vi.useFakeTimers()
    const { wrapper } = mountCarousel({ testId: 'demo' })
    const toggle = wrapper.get('[data-testid="demo-carousel-autoplay"]')
    expect(toggle.attributes('aria-label')).toBe('Pause slideshow')
    expect(toggle.findComponent(BaseIcon).props('name')).toBe('pause')

    vi.advanceTimersByTime(4999)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')

    vi.advanceTimersByTime(1)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-c')

    expect(vi.getTimerCount()).toBe(1)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('pauses autoplay while hovered and resumes on mouseleave', async () => {
    vi.useFakeTimers()
    const { wrapper } = mountCarousel({ testId: 'demo' })
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    await wrapper.trigger('mouseenter')
    vi.advanceTimersByTime(10000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    await wrapper.trigger('mouseleave')
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-c')
    wrapper.unmount()
  })

  it('pauses autoplay while focused and resumes on focusout', async () => {
    vi.useFakeTimers()
    const { wrapper } = mountCarousel({ testId: 'demo' })
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    await wrapper.trigger('focusin')
    vi.advanceTimersByTime(10000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    await wrapper.trigger('focusout')
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-c')
    wrapper.unmount()
  })

  it('toggles pause and play from the autoplay button', async () => {
    vi.useFakeTimers()
    const { wrapper } = mountCarousel({ testId: 'demo' })
    const toggle = wrapper.get('[data-testid="demo-carousel-autoplay"]')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-label')).toBe('Play slideshow')
    expect(toggle.findComponent(BaseIcon).props('name')).toBe('play')
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-label')).toBe('Pause slideshow')
    expect(toggle.findComponent(BaseIcon).props('name')).toBe('pause')
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')
    wrapper.unmount()
  })

  it('does not start a timer or render the toggle under reduced motion', async () => {
    vi.useFakeTimers()
    const intervalSpy = vi.spyOn(globalThis, 'setInterval')
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
        }) as MediaQueryList,
    )

    const { wrapper } = mountCarousel({ testId: 'demo' })
    expect(wrapper.find('[data-testid="demo-carousel-autoplay"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="demo-carousel-prev"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="demo-carousel-dot-a"]').exists()).toBe(true)
    expect(intervalSpy).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)

    vi.advanceTimersByTime(10000)
    await nextTick()
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')
    wrapper.unmount()
  })

  it('resets activeIndex when items shrink out of range', async () => {
    const { wrapper } = mountCarousel({ testId: 'demo', autoplay: false })
    await wrapper.get('[data-testid="demo-carousel-next"]').trigger('click')
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    await wrapper.setProps({ items: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }] })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    await wrapper.setProps({ items: [{ id: 'a' }, { id: 'b' }] })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-b')

    await wrapper.setProps({ items: [{ id: 'a' }] })
    expect(activeSlide(wrapper).attributes('data-testid')).toBe('demo-carousel-slide-a')
    expect(wrapper.find('[data-testid="demo-carousel-prev"]').exists()).toBe(false)
  })

  it('has no a11y violations with multiple slides', async () => {
    const { wrapper } = mountCarousel({
      testId: 'gallery',
      label: 'Project gallery',
      autoplay: false,
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
