import { expect, test, type Locator, type Page } from '@playwright/test'
import { experience, skills } from '../../src/data/experience'
import { projects } from '../../src/data/projects'
import { toKebabCase } from '../../src/utils/testId'

const expectNoClipping = async (
  locator: Locator,
  viewportWidth: number,
  label: string,
): Promise<void> => {
  const problems = await locator.evaluate((root) => {
    const results: string[] = []
    const nodes = [root, ...Array.from(root.querySelectorAll('*'))]
    for (const node of nodes) {
      if (!(node instanceof HTMLElement)) continue
      const display = getComputedStyle(node).display
      if (display === 'inline' || display === 'contents' || display === 'none') continue
      if (node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1) {
        results.push(
          `<${node.tagName.toLowerCase()} class="${node.className}"> scrollWidth=${node.scrollWidth} clientWidth=${node.clientWidth}`,
        )
      }
    }
    return results
  })
  expect(problems, `${label} has clipped descendants`).toEqual([])

  const box = await locator.boundingBox()
  expect(box, `${label} has no bounding box`).not.toBeNull()
  if (box) {
    expect(box.x, `${label} starts outside the viewport`).toBeGreaterThanOrEqual(-0.5)
    expect(box.x + box.width, `${label} ends outside the viewport`).toBeLessThanOrEqual(
      viewportWidth + 0.5,
    )
  }
}

const expectHeroElementsFit = async (page: Page, width: number): Promise<void> => {
  const heroTargets = [
    ['hero-badge', page.getByTestId('hero-badge')],
    ['hero-cta', page.getByTestId('hero-cta')],
    ['hero-contact-cta', page.getByTestId('hero-contact-cta')],
  ] as const
  for (const [id, element] of heroTargets) {
    await expect(element).toBeVisible()
    const box = await element.boundingBox()
    expect(box, `${id} has no bounding box`).not.toBeNull()
    if (box) {
      expect(box.x, `${id} starts outside the viewport`).toBeGreaterThanOrEqual(-0.5)
      expect(box.x + box.width, `${id} ends outside the viewport`).toBeLessThanOrEqual(
        width + 0.5,
      )
    }
  }
  const badgeClipped = await page
    .getByTestId('hero-badge')
    .evaluate((element) => element.scrollWidth > element.clientWidth + 1)
  expect(badgeClipped, 'hero-badge has clipped content').toBe(false)
}

const expectHeaderFits = async (page: Page, width: number): Promise<void> => {
  const headerLayout = await page.evaluate(() => {
    const row = document.querySelector('[data-testid="nav-root"] > div')
    if (row === null) return null
    const boxes = Array.from(row.children).map((child) => child.getBoundingClientRect())
    const rowBox = row.getBoundingClientRect()
    return {
      left: Math.min(rowBox.left, ...boxes.map((box) => box.left)),
      right: Math.max(rowBox.right, ...boxes.map((box) => box.right)),
      scrollWidth: row.scrollWidth,
      clientWidth: row.clientWidth,
    }
  })
  expect(headerLayout).not.toBeNull()
  expect(headerLayout!.left, 'header row starts outside the viewport').toBeGreaterThanOrEqual(-0.5)
  expect(headerLayout!.right, 'header row ends outside the viewport').toBeLessThanOrEqual(
    width + 0.5,
  )
  expect(headerLayout!.scrollWidth).toBeLessThanOrEqual(headerLayout!.clientWidth + 1)
}

const expectHero320Layout = async (page: Page): Promise<void> => {
  const width = 320
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    )
    .toBe(true)
  await expectHeaderFits(page, width)
  await expectHeroElementsFit(page, width)

  const layout = await page.evaluate(() => {
    const badge = document.querySelector('[data-testid="hero-badge"]')
    const intro = document.querySelector('[data-testid="hero-intro"]')
    const location = document.querySelector('[data-testid="hero-location"]')
    const locationRow = location?.parentElement ?? null
    const cta = document.querySelector('[data-testid="hero-cta"]')
    const ctaRow = cta?.parentElement ?? null
    const hero = document.querySelector('[data-testid="hero-section"]')
    const cue = document.querySelector('[data-testid="hero-scroll-cue"]')
    if (
      badge === null ||
      intro === null ||
      locationRow === null ||
      ctaRow === null ||
      hero === null ||
      cue === null
    ) {
      return null
    }
    const badgeBox = badge.getBoundingClientRect()
    const introBox = intro.getBoundingClientRect()
    const rowBox = locationRow.getBoundingClientRect()
    const ctaRowBox = ctaRow.getBoundingClientRect()
    const heroBox = hero.getBoundingClientRect()
    const cueBox = cue.getBoundingClientRect()
    return {
      gap: rowBox.top - introBox.bottom,
      contentCenter: (badgeBox.top + ctaRowBox.bottom) / 2,
      heroCenter: heroBox.top + heroBox.height / 2,
      ctaBottom: ctaRowBox.bottom,
      cueTop: cueBox.top,
      cueBottom: cueBox.bottom,
      heroBottom: heroBox.bottom,
    }
  })
  expect(layout).not.toBeNull()
  expect(layout!.gap).toBeGreaterThanOrEqual(11)
  expect(Math.abs(layout!.contentCenter - layout!.heroCenter)).toBeLessThanOrEqual(1)
  expect(layout!.cueTop, 'scroll cue overlaps the hero CTAs').toBeGreaterThanOrEqual(
    layout!.ctaBottom,
  )
  expect(layout!.cueBottom, 'scroll cue is clipped by the hero').toBeLessThanOrEqual(
    layout!.heroBottom + 0.5,
  )
}

const expectHeroLayout = async (page: Page, width: number): Promise<void> => {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(page.getByTestId('hero-title')).toBeVisible()

  const titleCenter = await page.evaluate(() => {
    const title = document.querySelector('[data-testid="hero-title"]')
    if (title === null) return null
    const boxes = Array.from(title.querySelectorAll('span')).map((span) =>
      span.getBoundingClientRect(),
    )
    if (boxes.length === 0) return null
    const left = Math.min(...boxes.map((box) => box.left))
    const right = Math.max(...boxes.map((box) => box.right))
    return { unionCenter: (left + right) / 2, viewportCenter: window.innerWidth / 2 }
  })
  expect(titleCenter).not.toBeNull()
  expect(Math.abs(titleCenter!.unionCenter - titleCenter!.viewportCenter)).toBeLessThanOrEqual(1)

  const introLayout = await page.evaluate(() => {
    const intro = document.querySelector('[data-testid="hero-intro"]')
    const location = document.querySelector('[data-testid="hero-location"]')
    const locationRow = location?.parentElement ?? null
    if (intro === null || location === null || locationRow === null) return null
    const introBox = intro.getBoundingClientRect()
    const rowBox = locationRow.getBoundingClientRect()
    const lines = Array.from(intro.querySelectorAll('[data-line]')).map((line) => ({
      height: line.getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(line).lineHeight),
    }))
    return { lines, gap: rowBox.top - introBox.bottom }
  })
  expect(introLayout).not.toBeNull()
  expect(introLayout!.gap).toBeGreaterThanOrEqual(width >= 768 ? 15 : 11)
  if (width >= 768) {
    for (const line of introLayout!.lines) {
      expect(line.height).toBeLessThanOrEqual(line.lineHeight + 0.5)
    }
  }

  await expectHeroElementsFit(page, width)

  const verticalCenter = await page.evaluate(() => {
    const badge = document.querySelector('[data-testid="hero-badge"]')
    const cta = document.querySelector('[data-testid="hero-cta"]')
    const ctaRow = cta?.parentElement ?? null
    const hero = document.querySelector('[data-testid="hero-section"]')
    if (badge === null || cta === null || ctaRow === null || hero === null) return null
    const badgeBox = badge.getBoundingClientRect()
    const ctaRowBox = ctaRow.getBoundingClientRect()
    const heroBox = hero.getBoundingClientRect()
    return {
      contentCenter: (badgeBox.top + ctaRowBox.bottom) / 2,
      heroCenter: heroBox.top + heroBox.height / 2,
    }
  })
  expect(verticalCenter).not.toBeNull()
  expect(
    Math.abs(verticalCenter!.contentCenter - verticalCenter!.heroCenter),
  ).toBeLessThanOrEqual(1)

  const cue = page.getByTestId('hero-scroll-cue')
  const cueLabel = cue.locator('span')
  await expect(cue).toBeVisible()
  await expect(cueLabel).toBeVisible()
  await expect(cueLabel).toHaveText('Scroll down')

  const cueBox = await cue.boundingBox()
  const heroBox = await page.getByTestId('hero-section').boundingBox()
  const viewportHeight = await page.evaluate(() => window.innerHeight)
  expect(cueBox).not.toBeNull()
  expect(heroBox).not.toBeNull()
  expect(cueBox!.x).toBeGreaterThanOrEqual(0)
  expect(cueBox!.x + cueBox!.width).toBeLessThanOrEqual(width + 0.5)
  expect(cueBox!.y).toBeGreaterThanOrEqual(heroBox!.y - 0.5)
  expect(cueBox!.y).toBeGreaterThanOrEqual(0)
  expect(cueBox!.y + cueBox!.height).toBeLessThanOrEqual(heroBox!.y + heroBox!.height + 0.5)
  expect(cueBox!.y + cueBox!.height).toBeLessThanOrEqual(viewportHeight + 0.5)
}

const checkLayout = async (page: Page, width: number): Promise<void> => {
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    )
    .toBe(true)

  await expectHeroLayout(page, width)
  await expectHeaderFits(page, width)

  const toggle = page.getByTestId('nav-mobile-toggle')
  const desktopNav = page.getByTestId('nav-desktop')
  if (width < 768) {
    await expect(toggle).toBeVisible()
    await expect(desktopNav).toBeHidden()
  } else {
    await expect(toggle).toBeHidden()
    await expect(desktopNav).toBeVisible()
  }

  for (const category of Object.keys(skills)) {
    const card = page.getByTestId(`skills-category-${category}`)
    await card.scrollIntoViewIfNeeded()
    await expect(card).toBeVisible()
    await expectNoClipping(card, width, `skills-category-${category}`)
  }

  for (const record of experience) {
    const key = toKebabCase(record.id)
    const item = page.getByTestId(`experience-item-${key}`)
    await item.scrollIntoViewIfNeeded()
    await expect(item).toBeVisible()
    await expectNoClipping(item, width, `experience-item-${key}`)
  }

  for (const project of projects) {
    const key = toKebabCase(project.id)
    const item = page.getByTestId(`projects-item-${key}`)
    await item.scrollIntoViewIfNeeded()
    await expect(item).toBeVisible()
    await expectNoClipping(item, width, `projects-item-${key}`)
  }

  const backgrounds = await page.evaluate(() =>
    [
      'hero-section',
      'projects-section',
      'about-section',
      'experience-section',
      'skills-section',
      'contact-section',
      'footer-root',
    ].map((id) => {
      const element = document.querySelector(`[data-testid="${id}"]`)
      return element === null ? null : getComputedStyle(element).backgroundColor
    }),
  )
  expect(backgrounds.every((color) => color !== null && color !== 'rgba(0, 0, 0, 0)')).toBe(
    true,
  )
  for (let index = 1; index < backgrounds.length; index += 1) {
    expect(backgrounds[index]).not.toBe(backgrounds[index - 1])
  }
}

test('layout stays inside the viewport at mobile, tablet, and desktop widths', async ({
  page,
}, testInfo) => {
  const isMobileProject = testInfo.project.name === 'mobile-chromium'
  const viewports = isMobileProject
    ? [{ width: 390, height: 844 }]
    : [
        { width: 1440, height: 900 },
        // Tablet is reached from the desktop project; no extra Playwright project.
        { width: 820, height: 1180 },
      ]

  await page.goto('/')

  for (const viewport of viewports) {
    if (page.viewportSize()?.width !== viewport.width) {
      await page.setViewportSize(viewport)
    }
    await checkLayout(page, viewport.width)
  }

  if (isMobileProject) {
    await page.setViewportSize({ width: 320, height: 568 })
    await expectHero320Layout(page)
    await page.getByTestId('language-toggle').click()
    await page.getByTestId('language-option-pt-br').click()
    await expectHero320Layout(page)
  }
})
