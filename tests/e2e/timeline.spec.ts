import { expect, test, type Locator, type Page } from '@playwright/test'
import { experience } from '../../src/data/experience'
import { toKebabCase } from '../../src/utils/testId'

/** Allowance for sub-pixel rounding in `getBoundingClientRect()`. */
const TOLERANCE = 1

const box = async (locator: Locator, label: string) => {
  const value = await locator.boundingBox()
  expect(value, `${label} has no bounding box`).not.toBeNull()
  return value!
}

const revealExperience = async (page: Page) => {
  await page.getByTestId('experience-section').scrollIntoViewIfNeeded()
  const last = experience[experience.length - 1]!
  // Reduced-motion runs skip the scroll timeline, so the items are static and
  // already at full opacity; waiting also settles their bounding boxes.
  await expect(page.getByTestId(`experience-item-${toKebabCase(last.id)}`)).toHaveCSS(
    'opacity',
    '1',
  )
}

test('timeline segments connect each dot to the next without gaps', async ({ page }) => {
  await page.goto('/')
  await revealExperience(page)

  const lastKey = toKebabCase(experience[experience.length - 1]!.id)

  for (const [index, record] of experience.slice(0, -1).entries()) {
    const key = toKebabCase(record.id)
    const nextKey = toKebabCase(experience[index + 1]!.id)

    const item = page.getByTestId(`experience-item-${key}`)
    const dot = page.getByTestId(`experience-item-${key}-dot`)
    const connector = page.getByTestId(`experience-item-${key}-connector`)
    const nextDot = page.getByTestId(`experience-item-${nextKey}-dot`)
    const card = item.locator('div.flex-1').first()

    await expect(connector).toBeVisible()

    const itemBox = await box(item, `${key} item`)
    const dotBox = await box(dot, `${key} dot`)
    const connectorBox = await box(connector, `${key} connector`)
    const nextDotBox = await box(nextDot, `${nextKey} dot`)
    const cardBox = await box(card, `${key} card`)

    const dotCenter = dotBox.x + dotBox.width / 2
    const connectorCenter = connectorBox.x + connectorBox.width / 2
    const connectorBottom = connectorBox.y + connectorBox.height

    expect(
      Math.abs(connectorCenter - dotCenter),
      `${key} connector is not centered on its dot`,
    ).toBeLessThanOrEqual(TOLERANCE)

    // `top-4` starts the segment at the 1rem dot's bottom edge.
    expect(
      Math.abs(connectorBox.y - (dotBox.y + dotBox.height)),
      `${key} connector does not start at the dot bottom`,
    ).toBeLessThanOrEqual(TOLERANCE)

    // `-bottom-6` reaches the next `<li>` dot top across the `space-y-6` gap.
    const gapToNextDot = nextDotBox.y - connectorBottom
    expect(gapToNextDot, `${key} connector leaves a gap before the next dot`).toBeLessThanOrEqual(
      TOLERANCE,
    )
    expect(gapToNextDot, `${key} connector overshoots the next dot`).toBeGreaterThanOrEqual(
      -TOLERANCE,
    )

    // The segment stays inside the left dot track and clear of the card.
    expect(connectorBox.x, `${key} connector escapes the item track`).toBeGreaterThanOrEqual(
      itemBox.x - TOLERANCE,
    )
    expect(
      connectorBox.x + connectorBox.width,
      `${key} connector overlaps the card`,
    ).toBeLessThanOrEqual(cardBox.x + TOLERANCE)
  }

  await expect(page.getByTestId(`experience-item-${lastKey}-connector`)).toHaveCount(0)
})

test.describe('scroll-driven reveal', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('scrubs connectors, dots and cards as the section scrolls', async ({ page }) => {
    await page.goto('/')

    const firstKey = toKebabCase(experience[0]!.id)
    const lastKey = toKebabCase(experience[experience.length - 1]!.id)
    const lastConnectorKey = toKebabCase(experience[experience.length - 2]!.id)
    const firstConnector = page.getByTestId(`experience-item-${firstKey}-connector`)
    const lastConnector = page.getByTestId(`experience-item-${lastConnectorKey}-connector`)
    const lastDot = page.getByTestId(`experience-item-${lastKey}-dot`)
    const lastCard = page.getByTestId(`experience-item-${lastKey}`)

    // At the top of the page the timeline is parked at its start. The first
    // dot is the current role's pulsing accent, so read a later dot instead.
    await expect(firstConnector).toHaveCSS('transform', 'matrix(1, 0, 0, 0, 0, 0)')
    await expect(lastDot).toHaveCSS('opacity', '0')
    await expect(lastCard).toHaveCSS('opacity', '0')

    // Scrolling the list through the viewport scrubs it to the end state.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))

    await expect(firstConnector).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
    await expect(lastConnector).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
    await expect(lastDot).toHaveCSS('opacity', '1')
    await expect(lastDot).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
    await expect(lastCard).toHaveCSS('opacity', '1')
    await expect(lastCard).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  })
})
