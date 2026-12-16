import { defineComponent, ref, type Component } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createTimeline, onScroll, stagger } from 'animejs'
import { useTimelineScrollAnimation } from '@/composables/useTimelineScrollAnimation'
import { mountComponent } from '../helpers/mount'

const mocks = vi.hoisted(() => {
  const timeline = {
    add: vi.fn(),
    seek: vi.fn(),
    revert: vi.fn(),
    duration: 1300,
  }
  timeline.add.mockReturnValue(timeline)
  return { timeline, observer: { revert: vi.fn() } }
})

vi.mock('animejs', () => ({
  createTimeline: vi.fn(() => mocks.timeline),
  onScroll: vi.fn(() => mocks.observer),
  stagger: vi.fn((value: number, params?: Record<string, number>) => ({ value, params })),
}))

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const Host = defineComponent({
  setup() {
    const list = ref<HTMLElement | null>(null)
    useTimelineScrollAnimation(list)
    return { list }
  },
  template: `
    <ol ref="list" data-testid="timeline">
      <li data-timeline-card>
        <span data-timeline-dot></span>
        <span data-timeline-line></span>
      </li>
      <li data-timeline-card>
        <span data-timeline-dot></span>
      </li>
    </ol>
  `,
})

const NullHost = defineComponent({
  setup() {
    const list = ref<HTMLElement | null>(null)
    useTimelineScrollAnimation(list)
  },
  template: '<ol data-testid="timeline"></ol>',
})

const NoLinesHost = defineComponent({
  setup() {
    const list = ref<HTMLElement | null>(null)
    useTimelineScrollAnimation(list)
    return { list }
  },
  template: `
    <ol ref="list" data-testid="timeline">
      <li data-timeline-card><span data-timeline-dot></span></li>
    </ol>
  `,
})

const NoDotsHost = defineComponent({
  setup() {
    const list = ref<HTMLElement | null>(null)
    useTimelineScrollAnimation(list)
    return { list }
  },
  template: `
    <ol ref="list" data-testid="timeline">
      <li data-timeline-card><span data-timeline-line></span></li>
    </ol>
  `,
})

const NoCardsHost = defineComponent({
  setup() {
    const list = ref<HTMLElement | null>(null)
    useTimelineScrollAnimation(list)
    return { list }
  },
  template: `
    <ol ref="list" data-testid="timeline">
      <li><span data-timeline-dot></span><span data-timeline-line></span></li>
    </ol>
  `,
})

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

const tracked: Wrapper[] = []

const mountHost = (component: Component = Host) => {
  const { wrapper } = mountComponent(component)
  tracked.push(wrapper)
  return wrapper
}

const unmount = (wrapper: Wrapper): void => {
  const index = tracked.indexOf(wrapper)
  if (index !== -1) {
    tracked.splice(index, 1)
  }
  wrapper.unmount()
}

const listElement = (wrapper: Wrapper): HTMLElement =>
  wrapper.get('[data-testid="timeline"]').element as HTMLElement

const targets = (wrapper: Wrapper, selector: string): HTMLElement[] =>
  Array.from(listElement(wrapper).querySelectorAll<HTMLElement>(selector))

describe('useTimelineScrollAnimation', () => {
  afterEach(() => {
    tracked.splice(0).forEach((wrapper) => wrapper.unmount())
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('scrubs connectors, dots and cards with the list scroll', () => {
    const wrapper = mountHost()
    const list = listElement(wrapper)

    expect(onScroll).toHaveBeenCalledWith({
      target: list,
      sync: true,
      enter: 'end start',
      leave: 'end end',
    })
    expect(createTimeline).toHaveBeenCalledWith({
      autoplay: mocks.observer,
      defaults: { ease: 'outCubic' },
    })

    expect(vi.mocked(stagger).mock.calls).toEqual([
      [50],
      [50, { start: 100 }],
      [200, { start: 200 }],
    ])
    expect(mocks.timeline.add.mock.calls).toEqual([
      [
        targets(wrapper, '[data-timeline-line]'),
        { scaleY: [0, 1], duration: 200 },
        { value: 50, params: undefined },
      ],
      [
        targets(wrapper, '[data-timeline-dot]'),
        { scale: [0, 1], opacity: [0, 1], duration: 150 },
        { value: 50, params: { start: 100 } },
      ],
      [
        targets(wrapper, '[data-timeline-card]'),
        { opacity: [0, 1], translateY: [16, 0], duration: 300 },
        { value: 200, params: { start: 200 } },
      ],
    ])
    expect(mocks.timeline.seek.mock.calls).toEqual([[1300], [0]])
  })

  it('skips the animation when reduced motion is preferred', () => {
    stubReducedMotion(true)
    mountHost()

    expect(createTimeline).not.toHaveBeenCalled()
    expect(onScroll).not.toHaveBeenCalled()
    expect(mocks.timeline.seek).not.toHaveBeenCalled()
  })

  it('does nothing without a list element', () => {
    mountHost(NullHost)

    expect(createTimeline).not.toHaveBeenCalled()
    expect(onScroll).not.toHaveBeenCalled()
  })

  it('does nothing without connectors', () => {
    mountHost(NoLinesHost)

    expect(createTimeline).not.toHaveBeenCalled()
    expect(onScroll).not.toHaveBeenCalled()
  })

  it('does nothing without dots', () => {
    mountHost(NoDotsHost)

    expect(createTimeline).not.toHaveBeenCalled()
    expect(onScroll).not.toHaveBeenCalled()
  })

  it('does nothing without cards', () => {
    mountHost(NoCardsHost)

    expect(createTimeline).not.toHaveBeenCalled()
    expect(onScroll).not.toHaveBeenCalled()
  })

  it('reverts the timeline and observer on unmount', () => {
    const wrapper = mountHost()

    unmount(wrapper)

    expect(mocks.timeline.revert).toHaveBeenCalledTimes(1)
    expect(mocks.observer.revert).toHaveBeenCalledTimes(1)
  })

  it('unmounts safely when no animation was created', () => {
    stubReducedMotion(true)
    const wrapper = mountHost()

    expect(() => unmount(wrapper)).not.toThrow()
    expect(mocks.timeline.revert).not.toHaveBeenCalled()
    expect(mocks.observer.revert).not.toHaveBeenCalled()
  })
})
