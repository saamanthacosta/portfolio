import { expect, test } from '@playwright/test'

const navItems = ['projects', 'about', 'experience', 'skills', 'contact'] as const

test('keyboard-only journey works without any tabindex', async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === 'mobile-chromium'
  const expectNoTabindex = async (): Promise<void> => {
    expect(await page.evaluate(() => document.querySelectorAll('[tabindex]').length)).toBe(0)
  }

  await page.goto('/')
  await expect(page.getByTestId('hero-title')).toBeVisible()
  await expectNoTabindex()

  // The skip link is the first tab stop; the brand is the second.
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('app-skip-link')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('nav-brand')).toBeFocused()

  // Forward through the header in DOM order.
  if (isMobile) {
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('theme-toggle')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('language-toggle')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('nav-mobile-toggle')).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(page.getByTestId('language-toggle')).toBeFocused()
  } else {
    for (const key of navItems) {
      await page.keyboard.press('Tab')
      await expect(page.getByTestId(`nav-link-${key}`)).toBeFocused()
    }
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('theme-toggle')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('language-toggle')).toBeFocused()
  }

  // Enter opens the language menu and keeps focus on the trigger; Tab enters the options.
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('language-menu')).toBeVisible()
  await expect(page.getByTestId('language-toggle')).toBeFocused()
  await expectNoTabindex()

  await page.keyboard.press('Tab')
  await expect(page.getByTestId('language-option-en')).toBeFocused()
  await expect(page.getByTestId('language-menu')).toBeVisible()

  await page.keyboard.press('Tab')
  await expect(page.getByTestId('language-option-pt-br')).toBeFocused()
  await expect(page.getByTestId('language-menu')).toBeVisible()

  await page.keyboard.press('ArrowUp')
  await expect(page.getByTestId('language-option-en')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByTestId('language-option-pt-br')).toBeFocused()
  await page.keyboard.press('Home')
  await expect(page.getByTestId('language-option-en')).toBeFocused()
  await page.keyboard.press('End')
  await expect(page.getByTestId('language-option-pt-br')).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(page.getByTestId('language-menu')).toHaveCount(0)
  await expect(page.getByTestId('language-toggle')).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')

  // Reopen, Tab through both options, then Tab out: focusout closes the menu.
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('language-menu')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('language-option-en')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('language-option-pt-br')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('language-menu')).toHaveCount(0)

  if (isMobile) {
    await expect(page.getByTestId('nav-mobile-toggle')).toBeFocused()
  } else {
    await expect(page.getByTestId('hero-cta')).toBeFocused()
  }

  // Shift+Tab twice lands on the theme toggle from either next control.
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByTestId('language-toggle')).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByTestId('theme-toggle')).toBeFocused()

  // Enter opens the theme menu on the selected option; Home + Tab walk all three.
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('theme-menu')).toBeVisible()
  await expect(page.getByTestId('theme-option-system')).toBeFocused()
  await expectNoTabindex()

  await page.keyboard.press('Home')
  await expect(page.getByTestId('theme-option-light')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('theme-option-dark')).toBeFocused()
  await expect(page.getByTestId('theme-menu')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('theme-option-system')).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(page.getByTestId('theme-menu')).toHaveCount(0)
  await expect(page.getByTestId('theme-toggle')).toBeFocused()

  // Shift+Tab back through the same controls to the skip link.
  if (isMobile) {
    await page.keyboard.press('Shift+Tab')
    await expect(page.getByTestId('nav-brand')).toBeFocused()
  } else {
    for (const key of [...navItems].reverse()) {
      await page.keyboard.press('Shift+Tab')
      await expect(page.getByTestId(`nav-link-${key}`)).toBeFocused()
    }
    await page.keyboard.press('Shift+Tab')
    await expect(page.getByTestId('nav-brand')).toBeFocused()
  }
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByTestId('app-skip-link')).toBeFocused()

  // Fragment navigation replaces the removed tabindex: Enter then Tab lands on the hero CTA.
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('hero-cta')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('hero-contact-cta')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('hero-scroll-cue')).toBeFocused()
  await expectNoTabindex()
})
