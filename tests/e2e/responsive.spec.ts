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
    if (intro === null || location === null) return null
    const introBox = intro.getBoundingClientRect()
    const locationBox = location.getBoundingClientRect()
    const lines = Array.from(intro.querySelectorAll('[data-line]')).map((line) => ({
      height: line.getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(line).lineHeight),
    }))
    return { lines, gap: locationBox.top - introBox.bottom }
  })
  expect(introLayout).not.toBeNull()
  expect(introLayout!.gap).toBeGreaterThanOrEqual(-0.5)
  if (width >= 768) {
    for (const line of introLayout!.lines) {
      expect(line.height).toBeLessThanOrEqual(line.lineHeight + 0.5)
    }
  }

  const verticalCenter = await page.evaluate(() => {
    const title = document.querySelector('[data-testid="hero-title"]')
    const cta = document.querySelector('[data-testid="hero-cta"]')
    const hero = document.querySelector('[data-testid="hero-section"]')
    if (title === null || cta === null || hero === null) return null
    const titleBox = title.getBoundingClientRect()
    const ctaBox = cta.getBoundingClientRect()
    const heroBox = hero.getBoundingClientRect()
    return {
      contentCenter: (titleBox.top + ctaBox.bottom) / 2,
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
})
