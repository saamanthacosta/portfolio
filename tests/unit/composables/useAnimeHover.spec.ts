import { defineComponent, ref, type Component } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { animate } from 'animejs'
import { useAnimeHover } from '@/composables/useAnimeHover'
import { mountComponent } from '../helpers/mount'

vi.mock('animejs', () => ({
  animate: vi.fn(() => ({ cancel: vi.fn(), revert: vi.fn() })),
}))

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const HOVER_SHADOW = '0 16px 32px -16px rgba(0, 0, 0, 0.3)'
const REST_SHADOW = '0 0px 0px 0px rgba(0, 0, 0, 0)'

interface HoverVm {
  onMouseEnter: () => void
  onMouseLeave: () => void
}

const Host = defineComponent({
  setup() {
    const target = ref<HTMLElement | null>(null)
    return { target, ...useAnimeHover(target) }
  },
  template: '<div ref="target" data-testid="card" />',
})

const NullHost = defineComponent({
  setup() {
    const target = ref<HTMLElement | null>(null)
    return { ...useAnimeHover(target) }
  },
  template: '<div />',
})

interface MediaOptions {
  hover?: boolean
  reducedMotion?: boolean
}

/** Stub both capability queries used by the composable. */
const stubMatchMedia = ({ hover = true, reducedMotion = false }: MediaOptions = {}): void => {
  const matches = (query: string): boolean => {
    if (query === '(hover: hover)') return hover
    if (query === '(prefers-reduced-motion: reduce)') return reducedMotion
    return false
  }

  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matches(query),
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

const mountHover = (component: Component = Host) => {
  const { wrapper } = mountComponent(component)
  tracked.push(wrapper)
  return { wrapper, vm: wrapper.vm as unknown as HoverVm }
}

const unmount = (wrapper: Wrapper): void => {
  const index = tracked.indexOf(wrapper)
  if (index !== -1) {
    tracked.splice(index, 1)
  }
  wrapper.unmount()
}

const cardElement = (wrapper: Wrapper): HTMLElement =>
  wrapper.get('[data-testid="card"]').element as HTMLElement

describe('useAnimeHover', () => {
  afterEach(() => {
    tracked.splice(0).forEach((wrapper) => wrapper.unmount())
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('lifts the card on enter and settles it back on leave', () => {
    stubMatchMedia()
    const { wrapper, vm } = mountHover()
    const el = cardElement(wrapper)

    vm.onMouseEnter()
    expect(animate).toHaveBeenCalledTimes(1)
    expect(animate).toHaveBeenLastCalledWith(el, {
      translateY: -4,
      boxShadow: HOVER_SHADOW,
      duration: 300,
      ease: 'outCubic',
    })

    vm.onMouseLeave()
    expect(animate).toHaveBeenCalledTimes(2)
    expect(animate).toHaveBeenLastCalledWith(el, {
      translateY: 0,
      boxShadow: REST_SHADOW,
      duration: 300,
      ease: 'outCubic',
    })
  })

  it('cancels the in-flight animation before starting the next one', () => {
    stubMatchMedia()
    const { vm } = mountHover()

    vm.onMouseEnter()
    vm.onMouseEnter()

    const results = vi.mocked(animate).mock.results
    expect(results[0]!.value.cancel).toHaveBeenCalledTimes(1)
    expect(results[1]!.value.cancel).not.toHaveBeenCalled()
  })

  it('does nothing when the target ref is empty', () => {
    stubMatchMedia()
    const { vm } = mountHover(NullHost)

    vm.onMouseEnter()
    vm.onMouseLeave()

    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing without a hover-capable pointer', () => {
    stubMatchMedia({ hover: false })
    const { vm } = mountHover()

    vm.onMouseEnter()
    vm.onMouseLeave()

    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing when reduced motion is preferred', () => {
    stubMatchMedia({ reducedMotion: true })
    const { vm } = mountHover()

    vm.onMouseEnter()
    vm.onMouseLeave()

    expect(animate).not.toHaveBeenCalled()
  })

  it('seeds the rest shadow on mount only when the ref is bound', () => {
    stubMatchMedia()
    const { wrapper } = mountHover()
    // jsdom normalizes the serialized box-shadow value.
    expect(cardElement(wrapper).style.boxShadow).toBe('rgba(0, 0, 0, 0) 0px 0px')

    const nullHost = mountHover(NullHost)
    expect(nullHost.wrapper.html()).not.toContain('box-shadow')
  })

  it('cancels and reverts the active animation and clears the shadow on unmount', () => {
    stubMatchMedia()
    const { wrapper, vm } = mountHover()
    const el = cardElement(wrapper)
    vm.onMouseEnter()
    const animation = vi.mocked(animate).mock.results[0]!.value

    unmount(wrapper)

    expect(animation.cancel).toHaveBeenCalledTimes(1)
    expect(animation.revert).toHaveBeenCalledTimes(1)
    expect(el.style.boxShadow).toBe('')
  })

  it('clears the shadow on unmount without an active animation', () => {
    stubMatchMedia()
    const { wrapper } = mountHover()
    const el = cardElement(wrapper)

    unmount(wrapper)

    expect(animate).not.toHaveBeenCalled()
    expect(el.style.boxShadow).toBe('')
  })

  it('unmounts safely when the ref is empty', () => {
    stubMatchMedia()
    const { wrapper } = mountHover(NullHost)

    expect(() => unmount(wrapper)).not.toThrow()
  })
})
