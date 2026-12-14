import { expect, test, type Page } from '@playwright/test'

const isDark = (page: Page) =>
  page.evaluate(() => document.body.classList.contains('dark'))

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
