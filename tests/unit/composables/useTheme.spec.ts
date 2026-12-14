import { defineComponent } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useTheme, type Theme } from '@/composables/useTheme'
import { mountComponent } from '../helpers/mount'

interface ControlledMatchMedia {
  mql: { matches: boolean }
  setMatches: (matches: boolean) => void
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

  vi.stubGlobal('matchMedia', () => mql as unknown as MediaQueryList)

  return {
    mql,
    setMatches: (matches: boolean) => {
      state.matches = matches
      listeners.forEach((listener) => listener({ matches } as MediaQueryListEvent))
    },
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
  cycleTheme: () => void
  isDark: () => boolean
  getSystemTheme: () => 'light' | 'dark'
}

const mountTheme = () => {
  const { wrapper } = mountComponent(Host)
  return { wrapper, vm: wrapper.vm as unknown as ThemeVm }
}

describe('useTheme', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
    document.body.classList.remove('dark')
  })

  it('defaults to system when nothing is stored', () => {
    createControlledMatchMedia(false)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('system')
    expect(document.body.classList.contains('dark')).toBe(false)
  })

  it('restores a stored light theme', () => {
    localStorage.setItem('portfolio-theme', 'light')
    createControlledMatchMedia(true)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('light')
    expect(document.body.classList.contains('dark')).toBe(false)
  })

  it('restores a stored dark theme', () => {
    localStorage.setItem('portfolio-theme', 'dark')
    createControlledMatchMedia(false)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('dark')
    expect(document.body.classList.contains('dark')).toBe(true)
  })

  it('restores a stored system theme and follows the media query', () => {
    localStorage.setItem('portfolio-theme', 'system')
    createControlledMatchMedia(true)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('system')
    expect(document.body.classList.contains('dark')).toBe(true)
  })

  it('falls back to system for an invalid stored theme', () => {
    localStorage.setItem('portfolio-theme', 'sepia')
    createControlledMatchMedia(false)
    const { vm } = mountTheme()
    expect(vm.theme).toBe('system')
    expect(document.body.classList.contains('dark')).toBe(false)
  })

  it('setTheme applies the body class and persists the choice', () => {
    createControlledMatchMedia(false)
    const { vm } = mountTheme()

    vm.setTheme('dark')
    expect(document.body.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('portfolio-theme')).toBe('dark')

    vm.setTheme('light')
    expect(document.body.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('portfolio-theme')).toBe('light')
  })

  it('follows media query changes only while in system mode', () => {
    const media = createControlledMatchMedia(false)
    const { vm } = mountTheme()

    media.setMatches(true)
    expect(document.body.classList.contains('dark')).toBe(true)

    media.setMatches(false)
    expect(document.body.classList.contains('dark')).toBe(false)

    vm.setTheme('light')
    media.setMatches(true)
    expect(document.body.classList.contains('dark')).toBe(false)
  })

  it('cycles light → dark → system → light', () => {
    localStorage.setItem('portfolio-theme', 'light')
    createControlledMatchMedia(false)
    const { vm } = mountTheme()

    vm.cycleTheme()
    expect(vm.theme).toBe('dark')
    expect(localStorage.getItem('portfolio-theme')).toBe('dark')

    vm.cycleTheme()
    expect(vm.theme).toBe('system')
    expect(localStorage.getItem('portfolio-theme')).toBe('system')

    vm.cycleTheme()
    expect(vm.theme).toBe('light')
    expect(localStorage.getItem('portfolio-theme')).toBe('light')
  })

  it('reports isDark for every mode', () => {
    const media = createControlledMatchMedia(true)
    const { vm } = mountTheme()
    expect(vm.isDark()).toBe(true)

    media.setMatches(false)
    expect(vm.isDark()).toBe(false)

    vm.setTheme('dark')
    expect(vm.isDark()).toBe(true)

    vm.setTheme('light')
    expect(vm.isDark()).toBe(false)
  })

  it('returns the system theme for both matches values', () => {
    const media = createControlledMatchMedia(true)
    const { vm } = mountTheme()
    expect(vm.getSystemTheme()).toBe('dark')

    media.setMatches(false)
    expect(vm.getSystemTheme()).toBe('light')
  })
})
