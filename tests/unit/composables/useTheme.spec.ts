import { defineComponent } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useTheme, type Theme } from '@/composables/useTheme'
import { mountComponent } from '../helpers/mount'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

interface ControlledMatchMedia {
  mql: { matches: boolean }
  matchMediaSpy: ReturnType<typeof vi.fn>
  setMatches: (matches: boolean) => void
  listenerCount: () => number
}

const createControlledMatchMedia = (initial: boolean): ControlledMatchMedia => {
  const listeners = new Set<(event: MediaQueryListEvent) => void>()
  const state = { matches: initial }

  const mql = {
    get matches() {
      return state.matches
    },
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject | null) => {
      if (typeof listener === 'function') {
        listeners.add(listener as (event: MediaQueryListEvent) => void)
      }
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject | null) => {
      if (typeof listener === 'function') {
        listeners.delete(listener as (event: MediaQueryListEvent) => void)
      }
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  }

  const matchMediaSpy = vi.fn(() => mql as unknown as MediaQueryList)
  vi.stubGlobal('matchMedia', matchMediaSpy)

  return {
    mql,
    matchMediaSpy,
    setMatches: (matches: boolean) => {
      state.matches = matches
      listeners.forEach((listener) => listener({ matches } as MediaQueryListEvent))
    },
    listenerCount: () => listeners.size,
  }
}

const Host = defineComponent({
  setup() {
    return { ...useTheme() }
  },
  template: '<div />',
})

interface ThemeVm {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const tracked: Wrapper[] = []

const mountTheme = () => {
  const { wrapper } = mountComponent(Host)
  tracked.push(wrapper)
  return { wrapper, vm: wrapper.vm as unknown as ThemeVm }
}

const unmount = (wrapper: Wrapper): void => {
  const index = tracked.indexOf(wrapper)
  if (index !== -1) {
    tracked.splice(index, 1)
  }
  wrapper.unmount()
}

describe('useTheme', () => {
  afterEach(() => {
    tracked.splice(0).forEach((wrapper) => wrapper.unmount())
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('defaults to system when nothing is stored', () => {
    createControlledMatchMedia(false)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('system')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('restores a stored light theme', () => {
    localStorage.setItem('portfolio-theme', 'light')
    createControlledMatchMedia(true)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('restores a stored dark theme', () => {
    localStorage.setItem('portfolio-theme', 'dark')
    createControlledMatchMedia(false)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('restores a stored system theme and follows the media query', () => {
    localStorage.setItem('portfolio-theme', 'system')
    createControlledMatchMedia(true)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('system')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('falls back to system for an invalid stored theme', () => {
    localStorage.setItem('portfolio-theme', 'sepia')
    createControlledMatchMedia(false)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('system')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('falls back to system when reading storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    createControlledMatchMedia(false)

    const { vm } = mountTheme()

    expect(vm.theme).toBe('system')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('setTheme applies the root class and persists the choice', () => {
    createControlledMatchMedia(false)
    const { vm } = mountTheme()

    vm.setTheme('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('portfolio-theme')).toBe('dark')

    vm.setTheme('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('portfolio-theme')).toBe('light')
  })

  it('applies the theme and updates the ref when writing storage throws', () => {
    const originalSetItem = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key === 'portfolio-theme') {
        throw new Error('quota exceeded')
      }
      originalSetItem.call(this, key, value)
    })
    createControlledMatchMedia(false)
    const { vm } = mountTheme()

    expect(() => vm.setTheme('dark')).not.toThrow()
    expect(vm.theme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('follows media query changes only while in system mode', () => {
    const media = createControlledMatchMedia(false)
    const { vm } = mountTheme()

    media.setMatches(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    media.setMatches(false)
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    vm.setTheme('light')
    media.setMatches(true)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('shares one media listener across consumers and re-applies once per change', () => {
    const media = createControlledMatchMedia(false)
    const { vm: first } = mountTheme()
    const { vm: second } = mountTheme()

    expect(first.theme).toBe('system')
    expect(second.theme).toBe('system')
    expect(media.listenerCount()).toBe(1)

    media.matchMediaSpy.mockClear()
    media.setMatches(true)

    expect(media.matchMediaSpy).toHaveBeenCalledTimes(1)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('removes the listener with the last consumer and re-attaches on a later mount', () => {
    const media = createControlledMatchMedia(false)
    const { wrapper } = mountTheme()
    expect(media.listenerCount()).toBe(1)

    unmount(wrapper)
    expect(media.listenerCount()).toBe(0)

    media.setMatches(true)
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    mountTheme()
    expect(media.listenerCount()).toBe(1)

    media.setMatches(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('keeps one listener while one of two consumers unmounts', () => {
    const media = createControlledMatchMedia(false)
    const { wrapper: first } = mountTheme()
    mountTheme()

    unmount(first)

    expect(media.listenerCount()).toBe(1)
    media.setMatches(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('leaves the same root class after repeated initialization', () => {
    localStorage.setItem('portfolio-theme', 'dark')
    createControlledMatchMedia(false)

    mountTheme()
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    const { vm } = mountTheme()
    expect(vm.theme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
