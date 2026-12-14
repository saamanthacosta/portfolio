import { expect, test } from '@playwright/test'
import { experience, skills } from '../../src/data/experience'
import { toKebabCase } from '../../src/utils/testId'
import en from '../../src/i18n/en.json' with { type: 'json' }

const sectionTestIds = [
  'hero-section',
  'about-section',
  'experience-section',
  'skills-section',
  'projects-section',
  'contact-section',
] as const

const skillLabels = en.skills.items as Record<string, string>

test('page renders every section with valid metadata and no runtime errors', async ({ page }) => {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text())
    }
  })
  page.on('pageerror', (error) => {
    pageErrors.push(error.message)
  })

  await page.goto('/')

  expect(await page.title()).toBe('Samantha Costa | Full Stack Engineer')
  expect(
    await page.evaluate(
      () => document.querySelector('meta[name="description"]')?.getAttribute('content') ?? null,
    ),
  ).toBe(
    'Samantha Costa - Full Stack Engineer portfolio. Creating accessible, delightful web experiences.',
  )
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en')

  await expect(page.getByTestId('app-main')).toHaveAttribute('id', 'main-content')

  // Six sections in order inside <main>; the footer is a page-level sibling.
  const order = await page.getByTestId('app-main').evaluate((main) =>
    Array.from(main.querySelectorAll('[data-testid]'))
      .map((element) => element.getAttribute('data-testid'))
      .filter((id): id is string => id !== null && id.endsWith('-section')),
  )
  expect(order).toEqual([...sectionTestIds])

  const footerPlacement = await page.evaluate(() => {
    const main = document.querySelector('[data-testid="app-main"]')
    const footer = document.querySelector('[data-testid="footer-root"]')
    return {
      sibling: main?.nextElementSibling?.getAttribute('data-testid') ?? null,
      insideMain: footer?.closest('main') !== null,
    }
  })
  expect(footerPlacement).toEqual({ sibling: 'footer-root', insideMain: false })

  const headers = [
    page.getByTestId('about-section'),
    page.getByTestId('about-label'),
    page.getByTestId('about-title'),
    page.getByTestId('experience-section'),
    page.getByTestId('experience-label'),
    page.getByTestId('experience-title'),
    page.getByTestId('skills-section'),
    page.getByTestId('skills-label'),
    page.getByTestId('skills-title'),
    page.getByTestId('projects-section'),
    page.getByTestId('projects-label'),
    page.getByTestId('projects-title'),
    page.getByTestId('projects-subtitle'),
    page.getByTestId('contact-section'),
    page.getByTestId('contact-label'),
    page.getByTestId('contact-title'),
  ]
  for (const header of headers) {
    await expect(header).toBeVisible()
  }

  await expect(page.getByTestId('footer-root')).toBeVisible()

  // Hero copy and CTA.
  await expect(page.getByTestId('hero-tag')).toHaveText(en.hero.tag)
  await expect(page.getByTestId('hero-title')).toBeVisible()
  await expect(page.getByTestId('hero-role')).toBeVisible()
  await expect(page.getByTestId('hero-location')).toBeVisible()
  await expect(page.getByTestId('hero-cta')).toBeVisible()

  // About intro, highlights, stats, and education.
  await expect(page.getByTestId('about-description')).toBeVisible()
  await expect(page.getByTestId('about-ai')).toBeVisible()
  for (const key of ['a11y', 'i18n', 'components', 'performance']) {
    await expect(page.getByTestId(`about-highlight-${key}`)).toBeVisible()
  }
  for (const key of ['years', 'technologies', 'portuguese', 'english', 'location']) {
    await expect(page.getByTestId(`about-stat-${key}`)).toBeVisible()
  }
  await expect(page.getByTestId('about-education')).toBeVisible()
  await expect(page.getByTestId('about-education-masters')).toBeVisible()
  await expect(page.getByTestId('about-education-bachelors')).toBeVisible()

  // Experience: every record with its conditional parts.
  await expect(page.getByTestId('experience-list')).toBeAttached()
  for (const item of experience) {
    await expect(page.getByTestId(`experience-item-${toKebabCase(item.id)}`)).toBeVisible()
    await expect(
      page.getByTestId(`experience-item-${toKebabCase(item.id)}-period`),
    ).toBeVisible()
    await expect(
      page.getByTestId(`experience-item-${toKebabCase(item.id)}-company`),
    ).toBeVisible()
    await expect(page.getByTestId(`experience-item-${toKebabCase(item.id)}-role`)).toBeVisible()
    await expect(
      page.getByTestId(`experience-item-${toKebabCase(item.id)}-description`),
    ).toBeVisible()

    const tech = page.getByTestId(`experience-item-${toKebabCase(item.id)}-tech`)
    if (item.tech.length > 0) {
      await expect(tech).toBeVisible()
    } else {
      await expect(tech).toHaveCount(0)
    }

    const current = page.getByTestId(`experience-item-${toKebabCase(item.id)}-current`)
    await expect(current).toHaveCount(item.isCurrent ? 1 : 0)
  }

  // Skills: six categories and every badge with its English label.
  for (const [category, categorySkills] of Object.entries(skills)) {
    await expect(page.getByTestId(`skills-category-${category}`)).toBeVisible()
    for (const skill of categorySkills) {
      await expect(page.getByTestId(`skills-badge-${category}-${skill}`)).toHaveText(
        skillLabels[skill] ?? skill,
      )
    }
  }

  await expect(page.getByTestId('projects-empty-state')).toBeVisible()

  // No horizontal scrollbar.
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true)

  expect(consoleErrors).toEqual([])
  expect(pageErrors).toEqual([])
})

test('decorative animations only run when motion is allowed', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('load')

  // The config runs this project with `reducedMotion: 'reduce'`; every
  // entrance animation and the 20s spin must have finished immediately.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((animation) => animation.playState === 'running').length,
      ),
    )
    .toBe(0)

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  await page.waitForLoadState('load')

  await expect
    .poll(() =>
      page.evaluate(() =>
        document.getAnimations().some((animation) => {
          if (!(animation instanceof CSSAnimation)) return false
          if (animation.animationName !== 'flowerSpin') return false
          if (animation.playState !== 'running') return false
          const timing = animation.effect?.getComputedTiming()
          return timing?.iterations === Infinity && timing.duration === 20000
        }),
      ),
    )
    .toBe(true)
})
