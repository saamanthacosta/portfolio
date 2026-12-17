import { defineComponent, h, nextTick, ref, type ComputedRef, type Ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTypewriter } from '@/composables/useTypewriter'
import { mountComponent } from '../helpers/mount'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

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

interface TypewriterSetup {
  wrapper: Wrapper
  text: Ref<string>
  visibleLength: Ref<number>
  isComplete: ComputedRef<boolean>
}

interface TypewriterTestOptions {
  speed?: number
  pauseAt?: number | (() => number)
  pauseDuration?: number
}

const mountTypewriter = (initial: string, options?: TypewriterTestOptions): TypewriterSetup => {
  const text = ref(initial)
  const captured: {
    visibleLength?: Ref<number>
    isComplete?: ComputedRef<boolean>
  } = {}

  const Host = defineComponent({
    setup() {
      const result = useTypewriter(text, options)
      captured.visibleLength = result.visibleLength
      captured.isComplete = result.isComplete
      return () => h('div')
    },
  })

  const { wrapper } = mountComponent(Host)
  return {
    wrapper,
    text,
    visibleLength: captured.visibleLength!,
    isComplete: captured.isComplete!,
  }
}

describe('useTypewriter', () => {
  const tracked: TypewriterSetup[] = []

  const mount = (initial: string, options?: TypewriterTestOptions): TypewriterSetup => {
    const setup = mountTypewriter(initial, options)
    tracked.push(setup)
    return setup
  }

  const unmount = (wrapper: Wrapper): void => {
    const index = tracked.findIndex((setup) => setup.wrapper === wrapper)
    if (index !== -1) {
      tracked.splice(index, 1)[0]!.wrapper.unmount()
    }
  }

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    tracked.splice(0).forEach((setup) => setup.wrapper.unmount())
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('types one character every 30ms until complete', () => {
    const { visibleLength, isComplete } = mount('abc')

    expect(visibleLength.value).toBe(0)
    expect(isComplete.value).toBe(false)

    vi.advanceTimersByTime(29)
    expect(visibleLength.value).toBe(0)

    vi.advanceTimersByTime(1)
    expect(visibleLength.value).toBe(1)
    expect(isComplete.value).toBe(false)

    vi.advanceTimersByTime(60)
    expect(visibleLength.value).toBe(3)
    expect(isComplete.value).toBe(true)

    vi.advanceTimersByTime(300)
    expect(visibleLength.value).toBe(3)
  })

  it('uses a custom speed when provided', () => {
    const { visibleLength, isComplete } = mount('ab', { speed: 10 })

    vi.advanceTimersByTime(9)
    expect(visibleLength.value).toBe(0)

    vi.advanceTimersByTime(1)
    expect(visibleLength.value).toBe(1)

    vi.advanceTimersByTime(10)
    expect(visibleLength.value).toBe(2)
    expect(isComplete.value).toBe(true)
  })

  it('pauses after the configured character count before continuing', () => {
    const { visibleLength, isComplete } = mount('abcdef', {
      speed: 10,
      pauseAt: () => 3,
      pauseDuration: 50,
    })

    vi.advanceTimersByTime(30)
    expect(visibleLength.value).toBe(3)
    expect(isComplete.value).toBe(false)

    vi.advanceTimersByTime(49)
    expect(visibleLength.value).toBe(3)

    vi.advanceTimersByTime(1)
    expect(visibleLength.value).toBe(3)

    vi.advanceTimersByTime(10)
    expect(visibleLength.value).toBe(4)

    vi.advanceTimersByTime(20)
    expect(visibleLength.value).toBe(6)
    expect(isComplete.value).toBe(true)
  })

  it('clears a pending pause on unmount', () => {
    const setup = mount('abcdef', {
      speed: 10,
      pauseAt: 3,
      pauseDuration: 100,
    })

    vi.advanceTimersByTime(30)
    expect(setup.visibleLength.value).toBe(3)
    expect(vi.getTimerCount()).toBe(1)

    unmount(setup.wrapper)
    vi.advanceTimersByTime(200)

    expect(setup.visibleLength.value).toBe(3)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('completes empty text immediately without an interval', () => {
    const { visibleLength, isComplete } = mount('')

    expect(visibleLength.value).toBe(0)
    expect(isComplete.value).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('completes immediately when reduced motion is preferred', () => {
    stubReducedMotion(true)
    const { visibleLength, isComplete } = mount('abc')

    expect(visibleLength.value).toBe(3)
    expect(isComplete.value).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('restarts from zero when the text changes', async () => {
    const { text, visibleLength, isComplete } = mount('ab')

    vi.advanceTimersByTime(30)
    expect(visibleLength.value).toBe(1)

    text.value = 'abcd'
    await nextTick()

    expect(visibleLength.value).toBe(0)
    expect(isComplete.value).toBe(false)

    vi.advanceTimersByTime(120)
    expect(visibleLength.value).toBe(4)
    expect(isComplete.value).toBe(true)
  })

  it('clears the interval on unmount', () => {
    const setup = mount('abc')

    vi.advanceTimersByTime(30)
    expect(setup.visibleLength.value).toBe(1)

    unmount(setup.wrapper)
    vi.advanceTimersByTime(300)

    expect(setup.visibleLength.value).toBe(1)
    expect(vi.getTimerCount()).toBe(0)
  })
})
