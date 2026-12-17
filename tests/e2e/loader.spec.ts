import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const blockAppScripts = async (page: Page): Promise<void> => {
  await page.route(/\.js$/, (route) => route.abort())
}

const runningLoaderAnimations = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === 'running')
      .filter((animation): animation is CSSAnimation => animation instanceof CSSAnimation)
      .map((animation) => animation.animationName)
      .filter((name) => name.startsWith('appLoader')),
  )

test('shows the loader while JS is delayed and removes it after mount', async ({ page }) => {
  let release: () => void = () => {}
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(/\.js$/, async (route) => {
    await gate
    await route.continue()
  })

  await page.goto('/', { waitUntil: 'commit' })

  const loader = page.getByTestId('app-loader')
  await expect(loader).toBeVisible()
  await expect(loader).toHaveAttribute('aria-hidden', 'true')

  const state = await page.evaluate(() => {
    const node = document.getElementById('app-loader')
    if (node === null) {
      return null
    }
    const rect = node.getBoundingClientRect()
    return {
      pointerEvents: getComputedStyle(node).pointerEvents,
      focusable: node.querySelectorAll(
        'a[href], button, input, select, textarea, [tabindex]',
      ).length,
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }
  })

  expect(state).not.toBeNull()
  expect(state?.pointerEvents).toBe('none')
  expect(state?.focusable).toBe(0)
  expect(state?.x).toBe(0)
  expect(state?.y).toBe(0)
  expect(state?.width).toBe(state?.viewportWidth)
  expect(state?.height).toBe(state?.viewportHeight)
  expect(state?.overflow).toBeLessThanOrEqual(0)

  release()

  await expect(loader).toHaveCount(0)
  await expect(page.getByTestId('hero-section')).toBeVisible()
  await expect(page.getByTestId('hero-title')).toBeVisible()

  await page.reload()
  await expect(page.getByTestId('app-loader')).toHaveCount(0)
  await expect(page.getByTestId('hero-section')).toBeVisible()
})

test('keeps the flower static under reduced motion', async ({ page }) => {
  await blockAppScripts(page)
  await page.goto('/')

  await expect(page.getByTestId('app-loader')).toBeVisible()
  expect(await runningLoaderAnimations(page)).toEqual([])

  const opacities = await page.evaluate(() =>
    [
      ...document.querySelectorAll('.app-loader__petal-shape, .app-loader__center'),
    ].map((node) => getComputedStyle(node).opacity),
  )
  expect(opacities).toHaveLength(8)
  expect(opacities.every((opacity) => opacity === '1')).toBe(true)
})

test.describe('with motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('runs the staggered spin, petal pop and center pop', async ({ page }) => {
    await blockAppScripts(page)
    await page.goto('/')

    await expect(page.getByTestId('app-loader')).toBeVisible()

    await expect.poll(() => runningLoaderAnimations(page)).toEqual(
      expect.arrayContaining(['appLoaderSpin', 'appLoaderPetal', 'appLoaderCenter']),
    )
  })
})

test('failsafe removes the loader when the app script never runs', async ({ page }) => {
  await page.clock.install()
  await blockAppScripts(page)
  await page.goto('/')

  const loader = page.getByTestId('app-loader')
  await expect(loader).toBeVisible()

  await page.clock.fastForward(5000)
  await expect(loader).toHaveCount(0)
})

const themes = [
  { theme: 'light', background: 'rgb(90, 138, 95)' },
  { theme: 'dark', background: 'rgb(26, 42, 27)' },
] as const

for (const { theme, background } of themes) {
  test(`loader palette and axe: ${theme}`, async ({ context, page }) => {
    await context.addInitScript((value) => {
      localStorage.setItem('portfolio-theme', value)
    }, theme)
    await page.clock.install()
    await blockAppScripts(page)
    await page.goto('/')

    const loader = page.getByTestId('app-loader')
    await expect(loader).toBeVisible()

    expect(
      await loader.evaluate((node) => getComputedStyle(node).backgroundColor),
    ).toBe(background)

    const colors = await page.evaluate(() => {
      const odd = document.querySelector(
        '.app-loader__petal:nth-child(odd) .app-loader__petal-shape',
      )
      const even = document.querySelector(
        '.app-loader__petal:nth-child(even) .app-loader__petal-shape',
      )
      const center = document.querySelector('.app-loader__center')
      if (odd === null || even === null || center === null) {
        return null
      }
      return {
        odd: getComputedStyle(odd).backgroundColor,
        even: getComputedStyle(even).backgroundColor,
        center: getComputedStyle(center).backgroundColor,
      }
    })

    expect(colors).toEqual({
      odd: 'rgb(243, 174, 174)',
      even: 'rgb(232, 138, 138)',
      center: 'rgb(245, 197, 66)',
    })

    const results = await new AxeBuilder({ page })
      .include('[data-testid="app-loader"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()

    expect(results.violations).toEqual([])
  })
}
