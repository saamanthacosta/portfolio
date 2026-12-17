import { expect, test, type Page } from '@playwright/test'

const isDark = (page: Page) =>
  page.evaluate(() => document.documentElement.classList.contains('dark'))

const blockAppScripts = async (page: Page): Promise<void> => {
  await page.route(/\.js$/, (route) => route.abort())
}

interface FirstPaintSnapshot {
  mounted: boolean
  htmlDark: boolean
  backgroundColor: string
  color: string
  headingColor: string
  selectionColor: string
  colorScheme: string
}

const takeFirstPaintSnapshot = (page: Page): Promise<FirstPaintSnapshot> =>
  page.evaluate(() => {
    const heading = document.createElement('h1')
    heading.textContent = 'Probe heading'
    const link = document.createElement('a')
    link.href = '#probe-link'
    link.textContent = 'Probe link'
    link.style.cssText = 'position: fixed; top: 0; left: 0; padding: 16px; z-index: 9999'
    document.body.append(heading, link)

    const bodyStyle = getComputedStyle(document.body)
    const rootStyle = getComputedStyle(document.documentElement)

    return {
      mounted: (document.getElementById('app')?.childElementCount ?? 0) > 0,
      htmlDark: document.documentElement.classList.contains('dark'),
      backgroundColor: bodyStyle.backgroundColor,
      color: bodyStyle.color,
      headingColor: getComputedStyle(heading).color,
      selectionColor: getComputedStyle(heading, '::selection').backgroundColor,
      colorScheme: rootStyle.colorScheme,
    }
  })

test('selects light and dark themes and persists the choice', async ({ page }) => {
  await page.goto('/')

  const toggle = page.getByTestId('theme-toggle')
  await expect(toggle).toHaveAttribute('aria-label', 'System mode')

  await toggle.click()
  await expect(page.getByTestId('theme-menu')).toBeVisible()
  await expect(page.getByTestId('theme-option-dark')).toHaveAttribute('aria-checked', 'false')

  await page.getByTestId('theme-option-dark').click()
  await expect.poll(() => isDark(page)).toBe(true)
  await expect(toggle).toHaveAttribute('aria-label', 'Dark mode')
  await expect(page.getByTestId('theme-menu')).toHaveCount(0)

  await toggle.click()
  await expect(page.getByTestId('theme-option-dark')).toHaveAttribute('aria-checked', 'true')
  await page.getByTestId('theme-option-light').click()
  await expect.poll(() => isDark(page)).toBe(false)
  await expect(toggle).toHaveAttribute('aria-label', 'Light mode')

  await toggle.click()
  await page.getByTestId('theme-option-dark').click()
  await expect.poll(() => isDark(page)).toBe(true)
  expect(await page.evaluate(() => localStorage.getItem('portfolio-theme'))).toBe('dark')

  await page.reload()
  await expect.poll(() => isDark(page)).toBe(true)
  expect(await page.evaluate(() => localStorage.getItem('portfolio-theme'))).toBe('dark')
  await expect(page.getByTestId('theme-toggle')).toHaveAttribute('aria-label', 'Dark mode')
})

test('theme menu works from the keyboard', async ({ page }) => {
  await page.goto('/')

  const toggle = page.getByTestId('theme-toggle')
  await toggle.focus()
  await page.keyboard.press('Enter')

  await expect(page.getByTestId('theme-menu')).toBeVisible()
  await expect(page.getByTestId('theme-option-system')).toBeFocused()

  await page.keyboard.press('ArrowDown')
  await expect(page.getByTestId('theme-option-light')).toBeFocused()

  await page.keyboard.press('ArrowUp')
  await expect(page.getByTestId('theme-option-system')).toBeFocused()

  await page.keyboard.press('Home')
  await expect(page.getByTestId('theme-option-light')).toBeFocused()

  await page.keyboard.press('End')
  await expect(page.getByTestId('theme-option-system')).toBeFocused()

  await page.keyboard.press('ArrowUp')
  await expect(page.getByTestId('theme-option-dark')).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(page.getByTestId('theme-menu')).toHaveCount(0)
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAttribute('aria-label', 'Dark mode')

  await page.keyboard.press('Enter')
  await expect(page.getByTestId('theme-menu')).toBeVisible()
  await expect(page.getByTestId('theme-option-dark')).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(page.getByTestId('theme-menu')).toHaveCount(0)
  await expect(toggle).toBeFocused()
})

test('system mode follows prefers-color-scheme changes', async ({ page }) => {
  await page.goto('/')

  const toggle = page.getByTestId('theme-toggle')
  await toggle.click()
  await page.getByTestId('theme-option-system').click()

  await expect(toggle).toHaveAttribute('aria-label', 'System mode')
  expect(await page.evaluate(() => localStorage.getItem('portfolio-theme'))).toBe('system')

  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(() => isDark(page)).toBe(true)

  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(() => isDark(page)).toBe(false)
})

test('alternates the section backgrounds in light and dark themes', async ({
  context,
  page,
}) => {
  await context.addInitScript(() => {
    localStorage.setItem('portfolio-theme', 'light')
  })
  await page.goto('/')

  const sectionIds = [
    'hero-section',
    'projects-section',
    'about-section',
    'experience-section',
    'skills-section',
    'contact-section',
    'footer-root',
  ]

  const readBackgrounds = (): Promise<(string | null)[]> =>
    page.evaluate((ids) => {
      return ids.map((id) => {
        const element = document.querySelector(`[data-testid="${id}"]`)
        return element === null ? null : getComputedStyle(element).backgroundColor
      })
    }, sectionIds)

  const light = await readBackgrounds()
  expect(light).toHaveLength(sectionIds.length)
  expect(light.every((color) => color !== null && color !== 'rgba(0, 0, 0, 0)')).toBe(true)
  for (let index = 1; index < light.length; index += 1) {
    expect(light[index]).not.toBe(light[index - 1])
  }

  await page.getByTestId('theme-toggle').click()
  await page.getByTestId('theme-option-dark').click()
  await expect.poll(() => isDark(page)).toBe(true)

  // Reduced-motion CSS gives every element a 0.01ms universal transition, so
  // poll until the dark class has settled into the computed backgrounds.
  let dark: (string | null)[] = []
  await expect
    .poll(async () => {
      dark = await readBackgrounds()
      return dark.every(
        (color, index) =>
          color !== null &&
          color !== 'rgba(0, 0, 0, 0)' &&
          color !== light[index] &&
          (index === 0 || color !== dark[index - 1]),
      )
    })
    .toBe(true)
  expect(dark).toHaveLength(sectionIds.length)
})

test('first paint is dark for a stored dark theme before Vue mounts', async ({
  context,
  page,
}) => {
  await context.addInitScript(() => {
    localStorage.setItem('portfolio-theme', 'dark')
  })
  await page.emulateMedia({ colorScheme: 'light' })
  await blockAppScripts(page)
  await page.goto('/')

  const snapshot = await takeFirstPaintSnapshot(page)
  expect(snapshot.mounted).toBe(false)
  expect(snapshot.htmlDark).toBe(true)
  expect(snapshot.backgroundColor).toBe('rgb(24, 24, 27)')
  expect(snapshot.color).toBe('rgb(212, 212, 216)')
  expect(snapshot.headingColor).toBe('rgb(228, 228, 231)')
  expect(snapshot.selectionColor).toBe('rgb(61, 93, 66)')
  expect(snapshot.colorScheme).toBe('dark')

  await page.mouse.move(8, 8)
  await expect
    .poll(() =>
      page.evaluate(() => {
        const link = document.querySelector('a[href="#probe-link"]')
        return link === null ? null : getComputedStyle(link).color
      }),
    )
    .toBe('rgb(168, 195, 170)')
})

test('first paint is dark for system dark when no theme is stored', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await blockAppScripts(page)
  await page.goto('/')

  const snapshot = await takeFirstPaintSnapshot(page)
  expect(snapshot.mounted).toBe(false)
  expect(snapshot.htmlDark).toBe(true)
  expect(snapshot.backgroundColor).toBe('rgb(24, 24, 27)')
  expect(snapshot.color).toBe('rgb(212, 212, 216)')
  expect(snapshot.headingColor).toBe('rgb(228, 228, 231)')
  expect(snapshot.selectionColor).toBe('rgb(61, 93, 66)')
  expect(snapshot.colorScheme).toBe('dark')
})

test('first paint stays light for a stored light theme under system dark', async ({
  context,
  page,
}) => {
  await context.addInitScript(() => {
    localStorage.setItem('portfolio-theme', 'light')
  })
  await page.emulateMedia({ colorScheme: 'dark' })
  await blockAppScripts(page)
  await page.goto('/')

  const snapshot = await takeFirstPaintSnapshot(page)
  expect(snapshot.mounted).toBe(false)
  expect(snapshot.htmlDark).toBe(false)
  expect(snapshot.backgroundColor).toBe('rgb(244, 244, 245)')
  expect(snapshot.colorScheme).toBe('light')
})

test('first paint falls back to system dark when reading storage throws', async ({
  context,
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.emulateMedia({ colorScheme: 'dark' })
  await context.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('storage blocked')
    }
  })
  await blockAppScripts(page)
  await page.goto('/')

  const snapshot = await takeFirstPaintSnapshot(page)
  expect(snapshot.mounted).toBe(false)
  expect(snapshot.htmlDark).toBe(true)
  expect(snapshot.backgroundColor).toBe('rgb(24, 24, 27)')
  expect(snapshot.colorScheme).toBe('dark')
  expect(errors).toEqual([])
})
