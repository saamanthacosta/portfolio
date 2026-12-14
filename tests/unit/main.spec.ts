import { describe, expect, it, vi } from 'vitest'

const { appStub, createAppMock } = vi.hoisted(() => {
  const appStub = {
    use: vi.fn(),
    directive: vi.fn(),
    mount: vi.fn(),
  }
  appStub.use.mockReturnValue(appStub)
  appStub.directive.mockReturnValue(appStub)
  return { appStub, createAppMock: vi.fn(() => appStub) }
})

vi.mock('vue', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue')>()
  return { ...actual, createApp: createAppMock }
})

vi.mock('@/App.vue', () => ({ default: { name: 'AppStub' } }))

describe('main entrypoint', () => {
  it('creates the app, registers i18n and click-outside, and mounts to #app', async () => {
    const appRoot = document.createElement('div')
    appRoot.id = 'app'
    document.body.appendChild(appRoot)
    const { i18n } = await import('@/i18n')

    await import('@/main')

    expect(createAppMock).toHaveBeenCalledTimes(1)
    expect(createAppMock).toHaveBeenCalledWith({ name: 'AppStub' })
    expect(appStub.use).toHaveBeenCalledWith(i18n)
    expect(appStub.directive).toHaveBeenCalledWith(
      'click-outside',
      expect.objectContaining({
        mounted: expect.any(Function),
        unmounted: expect.any(Function),
      }),
    )
    expect(appStub.mount).toHaveBeenCalledWith('#app')
  })
})
