import { expect, test } from '@playwright/test'
import { experience, skills } from '../../src/data/experience'
import { toKebabCase } from '../../src/utils/testId'
import { yearsOfExperience } from '../../src/utils/experience'
import en from '../../src/i18n/en.json' with { type: 'json' }

const composeIntro = (messages: typeof en, years: number): string =>
  messages.hero.intro.prefix +
  messages.hero.intro.role +
  messages.hero.intro.middle.replace('{years}', String(years)) +
  messages.hero.intro.impact +
  messages.hero.intro.suffix

const sectionTestIds = [
  'hero-section',
  'projects-section',
  'about-section',
  'experience-section',
  'skills-section',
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
    page.getByTestId('projects-section'),
    page.getByTestId('projects-label'),
    page.getByTestId('projects-title'),
    page.getByTestId('projects-subtitle'),
    page.getByTestId('about-section'),
    page.getByTestId('about-label'),
    page.getByTestId('about-title'),
    page.getByTestId('experience-section'),
    page.getByTestId('experience-label'),
    page.getByTestId('experience-title'),
    page.getByTestId('skills-section'),
    page.getByTestId('skills-label'),
    page.getByTestId('skills-title'),
    page.getByTestId('contact-section'),
    page.getByTestId('contact-label'),
    page.getByTestId('contact-title'),
  ]
  for (const header of headers) {
    await expect(header).toBeVisible()
  }

  await expect(page.getByTestId('footer-root')).toBeVisible()

  // Hero copy, typed intro, and CTA.
  const intro = composeIntro(en, yearsOfExperience())
  await expect(page.getByTestId('hero-intro')).toHaveText(intro)
  await expect(page.getByTestId('hero-intro').locator('[data-line="2"]')).toHaveText(
    en.hero.intro.impact + en.hero.intro.suffix,
  )
  await expect(page.getByTestId('hero-intro-full')).toHaveText(intro)
  await expect(page.getByTestId('hero-title')).toBeVisible()
  await expect(page.getByTestId('hero-badge')).toBeVisible()
  await expect(page.getByTestId('hero-badge')).toHaveText(en.hero.availability)
  await expect(page.getByTestId('hero-location')).toBeVisible()
  await expect(page.getByTestId('hero-cta')).toBeVisible()
  await expect(page.getByTestId('hero-cta')).toHaveText(en.hero.cta)
  await expect(page.getByTestId('hero-contact-cta')).toBeVisible()
  await expect(page.getByTestId('hero-contact-cta')).toHaveText(en.hero.contactCta)
  await expect(page.getByTestId('hero-scroll-cue')).toBeVisible()
  await expect(page.getByTestId('hero-scroll-cue')).toContainText(en.hero.scrollCue)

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
    await expect(tech).toBeVisible()
    await expect(tech).toContainText(en.experience.techStack)
    for (const label of item.tech) {
      await expect(tech).toContainText(label)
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

  // Projects: carousel region with the single roadmap slide and its actions.
  await expect(page.getByTestId('projects-carousel')).toBeVisible()
  await expect(page.getByTestId('projects-carousel-slide-roadmap')).toBeVisible()
  await expect(page.getByTestId('projects-item-roadmap')).toBeVisible()
  await expect(page.getByTestId('projects-item-roadmap-name')).toHaveText(
    en.projects.items.roadmap.name,
  )
  await expect(page.getByTestId('projects-item-roadmap-description')).toHaveText(
    en.projects.items.roadmap.description,
  )
  await expect(page.getByTestId('projects-item-roadmap-tech')).toBeVisible()

  const live = page.getByTestId('projects-item-roadmap-live')
  await expect(live).toHaveAttribute('href', 'https://saamanthacosta.github.io/roadmap/')
  await expect(live).toHaveAttribute('target', '_blank')
  await expect(live).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(live).toHaveText(en.projects.viewLive)

  const repo = page.getByTestId('projects-item-roadmap-repo')
  await expect(repo).toHaveAttribute('href', 'https://github.com/saamanthacosta/roadmap')
  await expect(repo).toHaveAttribute('target', '_blank')
  await expect(repo).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(repo).toHaveText(en.projects.viewCode)

  // Single project: fallback and carousel controls are not rendered.
  await expect(page.getByTestId('projects-empty-state')).toHaveCount(0)
  await expect(page.getByTestId('projects-carousel-prev')).toHaveCount(0)
  await expect(page.getByTestId('projects-carousel-next')).toHaveCount(0)
  await expect(page.getByTestId('projects-carousel-autoplay')).toHaveCount(0)
  await expect(page.getByTestId('projects-carousel-dot-roadmap')).toHaveCount(0)

  // The demo video is deferred until the visitor scrolls away from the hero.
  const projectCard = page.getByTestId('projects-item-roadmap')
  await expect(projectCard.locator('video')).toHaveCount(0)
  await page.getByTestId('hero-section').evaluate((element) => {
    window.scrollTo(0, element.getBoundingClientRect().height)
  })
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0)
  await expect(projectCard.locator('video')).toHaveCount(1)
  await expect(projectCard.locator('video')).toHaveAttribute('src', /roadmap_example.*\.webm/)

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

test.describe('hero typing with motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('types the intro before revealing the highlights', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const intro = page.getByTestId('hero-intro')
    const fullIntro = composeIntro(en, yearsOfExperience())
    const title = page.getByTestId('hero-title')
    await expect(title).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const initial = (await intro.textContent()) ?? ''
    const titleBefore = await title.boundingBox()
    expect(titleBefore).not.toBeNull()

    expect(fullIntro.startsWith(initial)).toBe(true)
    expect(initial.length).toBeLessThan(fullIntro.length)
    const location = page.getByTestId('hero-location')
    await expect(location).toHaveText('')

    const highlights = intro.locator('.hero-highlight')
    await expect(highlights).toHaveCount(2)
    await expect(highlights.nth(0)).not.toHaveClass(/hero-highlight-visible/)
    await expect(highlights.nth(1)).not.toHaveClass(/hero-highlight-visible/)

    await expect
      .poll(async () => (await intro.textContent()) ?? '', { timeout: 10_000 })
      .toBe(fullIntro)
    await expect(highlights.nth(0)).toHaveClass(/hero-highlight-visible/)
    await expect(highlights.nth(1)).toHaveClass(/hero-highlight-visible/)
    await expect(page.getByTestId('hero-intro-full')).toHaveText(fullIntro)
    await expect(intro.locator('[data-line="2"]')).toHaveText(
      en.hero.intro.impact + en.hero.intro.suffix,
    )
    const titleAfter = await title.boundingBox()
    expect(titleAfter).not.toBeNull()
    expect(Math.abs(titleAfter!.x - titleBefore!.x)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(titleAfter!.y - titleBefore!.y)).toBeLessThanOrEqual(0.5)
    await expect
      .poll(async () => (await location.textContent()) ?? '', { timeout: 10_000 })
      .toBe(en.hero.location)
    const titleAfterLocation = await title.boundingBox()
    expect(titleAfterLocation).not.toBeNull()
    expect(Math.abs(titleAfterLocation!.x - titleBefore!.x)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(titleAfterLocation!.y - titleBefore!.y)).toBeLessThanOrEqual(0.5)
    await expect(page.getByTestId('hero-scroll-cue')).toContainText('Scroll down')
  })
})
