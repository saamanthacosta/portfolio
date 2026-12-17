import { expect, test, type Page } from '@playwright/test'

const navItems = ['projects', 'about', 'experience', 'skills', 'contact'] as const
const locales = ['en', 'pt-BR'] as const

const MIN_GAP = 24
const MAX_GAP = 48

const clickNavTarget = async (page: Page, key: string, isMobile: boolean): Promise<void> => {
  if (isMobile) {
    await page.getByTestId('nav-mobile-toggle').click()
    await page.getByTestId(`nav-mobile-link-${key}`).click()
  } else {
    await page.getByTestId(`nav-link-${key}`).click()
  }
}

const readGap = (page: Page, key: string): Promise<number> =>
  page.evaluate((sectionKey) => {
    const nav = document.querySelector('[data-testid="nav-root"]')!.getBoundingClientRect()
    const label = document
      .querySelector(`[data-testid="${sectionKey}-label"]`)!
      .getBoundingClientRect()
    return label.top - nav.bottom
  }, key)

/**
 * Sample window.scrollY on every animation frame until the position has been
 * stable for a few frames (or the timeout fires).
 */
const sampleScrollUntilSettled = (page: Page): Promise<number[]> =>
  page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const samples: number[] = []
        let last = window.scrollY
        let stableFrames = 0
        const started = performance.now()
        const tick = () => {
          const y = window.scrollY
          samples.push(y)
          if (y === last) {
            stableFrames += 1
          } else {
            last = y
            stableFrames = 0
          }
          if (stableFrames >= 12 || performance.now() - started > 4000) {
            resolve(samples)
          } else {
            requestAnimationFrame(tick)
          }
        }
        requestAnimationFrame(tick)
      }),
  )

const expectAnchorGeometry = async (page: Page, key: string): Promise<void> => {
  // Header reveal starts hidden and fades in over 500ms; wait for it to settle
  // before measuring final geometry.
  await expect
    .poll(() =>
      page.evaluate((sectionKey) => {
        const label = document.querySelector(`[data-testid="${sectionKey}-label"]`)!
        const header = label.closest('header')!
        return getComputedStyle(header).opacity
      }, key),
    )
    .toBe('1')

  const gap = await readGap(page, key)
  expect(gap, `${key} label sits ${gap}px below the navbar`).toBeGreaterThanOrEqual(MIN_GAP)
  expect(gap, `${key} label sits ${gap}px below the navbar`).toBeLessThanOrEqual(MAX_GAP)
}

test('skip link is the first tab stop and hands focus to main content', async ({ page }) => {
  await page.goto('/')

  const skipLink = page.getByTestId('app-skip-link')
  await expect(skipLink).toHaveAttribute('href', '#main-content')
  await expect(page.getByTestId('app-main')).toHaveAttribute('id', 'main-content')

  await page.keyboard.press('Tab')
  await expect(skipLink).toBeFocused()

  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('hero-cta')).toBeFocused()
})

test('navigation links, mobile menu, and hero CTA', async ({ page }, testInfo) => {
  await page.goto('/')

  const isMobile = testInfo.project.name === 'mobile-chromium'

  await expect(page.getByTestId('nav-root')).toBeVisible()
  await expect(page.getByTestId('nav-brand')).toHaveAttribute('href', '#')

  if (isMobile) {
    await expect(page.getByTestId('nav-desktop')).toBeHidden()

    const toggle = page.getByTestId('nav-mobile-toggle')
    await expect(toggle).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(toggle).toHaveAttribute('aria-controls', 'mobile-menu')
    await expect(page.getByTestId('nav-mobile')).toBeVisible()
    await expect(page.getByTestId('nav-mobile')).toHaveAttribute('id', 'mobile-menu')

    for (const key of navItems) {
      await expect(page.getByTestId(`nav-mobile-link-${key}`)).toHaveAttribute(
        'href',
        `#${key}`,
      )
    }

    // Clicking a link closes the menu and restores focus to the toggle.
    await page.getByTestId('nav-mobile-link-about').click()
    await expect(page.getByTestId('nav-mobile')).toHaveCount(0)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()

    // Escape closes the menu and returns focus to the toggle.
    await toggle.click()
    await expect(page.getByTestId('nav-mobile')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('nav-mobile')).toHaveCount(0)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()
  } else {
    await expect(page.getByTestId('nav-desktop')).toBeVisible()
    await expect(page.getByTestId('nav-mobile-toggle')).toBeHidden()

    for (const key of navItems) {
      await expect(page.getByTestId(`nav-link-${key}`)).toHaveAttribute('href', `#${key}`)
    }

    await page.getByTestId('nav-link-about').click()
    await expect(page.getByTestId('about-section')).toBeInViewport()
  }

  await expect(page.getByTestId('hero-cta')).toHaveAttribute('href', '#projects')
  await expect(page.getByTestId('hero-contact-cta')).toHaveAttribute('href', '#contact')
  await page.getByTestId('hero-cta').click()
  await expect(page.getByTestId('projects-section')).toBeInViewport()
})

for (const locale of locales) {
  test(`anchor targets align with section headers (${locale})`, async ({ page }, testInfo) => {
    await page.addInitScript((value) => {
      localStorage.setItem('portfolio-locale', value)
    }, locale)
    await page.goto('/')

    const isMobile = testInfo.project.name === 'mobile-chromium'

    // The default Playwright config runs with reduced motion: anchors must jump
    // immediately to the final offset without animating.
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe('auto')

    for (const key of navItems) {
      await clickNavTarget(page, key, isMobile)
      await expect.poll(() => page.evaluate(() => window.location.hash)).toBe(`#${key}`)

      // Reduced motion jumps straight to the target: the scroll position is
      // already final and never changes across subsequent frames.
      const y1 = await page.evaluate(
        () => new Promise<number>((resolve) => requestAnimationFrame(() => resolve(window.scrollY))),
      )
      const y2 = await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            let frames = 0
            const tick = () => {
              frames += 1
              if (frames >= 5) resolve(window.scrollY)
              else requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
          }),
      )
      expect(y1).toBeGreaterThan(0)
      expect(y2).toBe(y1)

      await expectAnchorGeometry(page, key)
    }

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.getByTestId('hero-cta').click()
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#projects')
    await expectAnchorGeometry(page, 'projects')

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.getByTestId('hero-contact-cta').click()
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#contact')
    await expectAnchorGeometry(page, 'contact')

    const cue = page.getByTestId('hero-scroll-cue')
    await expect(cue).toHaveAttribute('href', '#projects')
    await page.evaluate(() => window.scrollTo(0, 0))
    await cue.click()
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#projects')

    const cueY1 = await page.evaluate(
      () => new Promise<number>((resolve) => requestAnimationFrame(() => resolve(window.scrollY))),
    )
    const cueY2 = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let frames = 0
          const tick = () => {
            frames += 1
            if (frames >= 5) resolve(window.scrollY)
            else requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }),
    )
    expect(cueY1).toBeGreaterThan(0)
    expect(cueY2).toBe(cueY1)
    await expectAnchorGeometry(page, 'projects')
  })

  test(`navigation links scroll smoothly and end at the aligned offset (${locale})`, async ({
    page,
  }, testInfo) => {
    await page.addInitScript((value) => {
      localStorage.setItem('portfolio-locale', value)
    }, locale)
    await page.goto('/')

    const isMobile = testInfo.project.name === 'mobile-chromium'
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe('smooth')

    if (isMobile) {
      await page.getByTestId('nav-mobile-toggle').click()
      await expect(page.getByTestId('nav-mobile')).toBeVisible()
    }

    const sampling = sampleScrollUntilSettled(page)
    await clickNavTarget(page, 'experience', isMobile)
    const samples = await sampling

    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#experience')

    const distinctPositions = new Set(samples).size
    expect(
      distinctPositions,
      `expected a gradual smooth scroll, got scroll positions ${JSON.stringify(samples)}`,
    ).toBeGreaterThan(1)

    await expectAnchorGeometry(page, 'experience')

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const contactSampling = sampleScrollUntilSettled(page)
    await page.getByTestId('hero-contact-cta').click()
    const contactSamples = await contactSampling
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#contact')
    expect(
      new Set(contactSamples).size,
      `expected a gradual smooth scroll, got scroll positions ${JSON.stringify(contactSamples)}`,
    ).toBeGreaterThan(1)
    await expectAnchorGeometry(page, 'contact')

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const cue = page.getByTestId('hero-scroll-cue')
    await expect(cue).toHaveAttribute('href', '#projects')
    const cueSampling = sampleScrollUntilSettled(page)
    await cue.click()
    const cueSamples = await cueSampling
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#projects')
    expect(new Set(cueSamples).size).toBeGreaterThan(1)
    await expectAnchorGeometry(page, 'projects')
  })
}
