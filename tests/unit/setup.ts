import { afterEach } from 'vitest'

type ChangeListener = (event: MediaQueryListEvent) => void

const createMediaQueryList = (query: string): MediaQueryList => {
  const listeners = new Set<ChangeListener>()

  const addEventListener = (
    _type: string,
    listener: EventListenerOrEventListenerObject | null,
  ): void => {
    if (typeof listener === 'function') {
      listeners.add(listener as ChangeListener)
    }
  }

  const removeEventListener = (
    _type: string,
    listener: EventListenerOrEventListenerObject | null,
  ): void => {
    if (typeof listener === 'function') {
      listeners.delete(listener as ChangeListener)
    }
  }

  const addListener = (
    callback: ((this: MediaQueryList, ev: MediaQueryListEvent) => unknown) | null,
  ): void => {
    if (typeof callback === 'function') {
      listeners.add(callback as unknown as ChangeListener)
    }
  }

  const removeListener = (
    callback: ((this: MediaQueryList, ev: MediaQueryListEvent) => unknown) | null,
  ): void => {
    if (typeof callback === 'function') {
      listeners.delete(callback as unknown as ChangeListener)
    }
  }

  return {
    matches: false,
    media: query,
    onchange: null,
    addEventListener,
    removeEventListener,
    addListener,
    removeListener,
    dispatchEvent: (event: Event): boolean => {
      listeners.forEach((listener) => listener(event as MediaQueryListEvent))
      return true
    },
  } as MediaQueryList
}

Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  writable: true,
  value: (query: string): MediaQueryList => createMediaQueryList(query),
})

const mockIntersectionObserver = class {
  root: Element | Document | null = null
  rootMargin = ''
  thresholds: number[] = []

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return []
  }
}

Object.defineProperty(globalThis, 'IntersectionObserver', {
  configurable: true,
  writable: true,
  value: mockIntersectionObserver,
})

const mockResizeObserver = class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

Object.defineProperty(globalThis, 'ResizeObserver', {
  configurable: true,
  writable: true,
  value: mockResizeObserver,
})

if (typeof window.requestAnimationFrame !== 'function') {
  window.requestAnimationFrame = (callback: FrameRequestCallback): number =>
    window.setTimeout(() => callback(performance.now()), 0)
  window.cancelAnimationFrame = (handle: number): void => {
    window.clearTimeout(handle)
  }
}

Object.defineProperty(window, 'scrollTo', {
  configurable: true,
  writable: true,
  value: (): void => {},
})

afterEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
  document.body.className = ''
  document.documentElement.classList.remove('dark')
  document.documentElement.lang = 'en'
})
