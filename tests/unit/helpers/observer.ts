import { nextTick } from 'vue'
import { vi } from 'vitest'

type ObserverCallback = (entries: IntersectionObserverEntry[]) => void

export interface ObserverInstance {
  callback: ObserverCallback
  elements: Element[]
  observe: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
}

export interface IntersectionObserverMock {
  instances: ObserverInstance[]
  /** Fires every captured observer callback, then waits for the DOM update. */
  intersect: (entries?: IntersectionObserverEntry[]) => Promise<void>
}

const intersectingEntry = { isIntersecting: true } as IntersectionObserverEntry

/**
 * Replaces the setup's inert `IntersectionObserver` stub with one whose
 * callbacks can be triggered on demand, to assert section reveal behavior.
 */
export const mockIntersectionObserver = (): IntersectionObserverMock => {
  const instances: ObserverInstance[] = []

  class MockIntersectionObserver {
    callback: ObserverCallback
    elements: Element[] = []
    observe = vi.fn((element: Element) => {
      this.elements.push(element)
    })
    disconnect = vi.fn()
    unobserve = vi.fn()
    takeRecords = (): IntersectionObserverEntry[] => []
    root = null
    rootMargin = ''
    thresholds: number[] = []

    constructor(callback: ObserverCallback) {
      this.callback = callback
      instances.push(this as unknown as ObserverInstance)
    }
  }

  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)

  return {
    instances,
    intersect: async (entries = [intersectingEntry]) => {
      instances.forEach((instance) => instance.callback(entries))
      await nextTick()
    },
  }
}
