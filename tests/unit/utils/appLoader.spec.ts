import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { APP_LOADER_FADE_MS, dismissAppLoader } from '@/utils/appLoader'

describe('dismissAppLoader', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('is a no-op when the loader is absent', () => {
    expect(document.getElementById('app-loader')).toBeNull()
    dismissAppLoader()
    vi.advanceTimersByTime(APP_LOADER_FADE_MS)
    expect(document.getElementById('app-loader')).toBeNull()
  })

  it('adds the leaving class and removes the loader after the fade', () => {
    const loader = document.createElement('div')
    loader.id = 'app-loader'
    document.body.appendChild(loader)

    dismissAppLoader()
    expect(loader.classList.contains('app-loader--leaving')).toBe(true)
    expect(loader.isConnected).toBe(true)

    vi.advanceTimersByTime(APP_LOADER_FADE_MS - 1)
    expect(document.getElementById('app-loader')).toBe(loader)

    vi.advanceTimersByTime(1)
    expect(document.getElementById('app-loader')).toBeNull()
  })
})
