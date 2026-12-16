import { expect, test } from '@playwright/test'

const navItems = ['projects', 'about', 'experience', 'skills', 'contact'] as const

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

  await expect(page.getByTestId('hero-cta')).toHaveAttribute('href', '#about')
  await page.getByTestId('hero-cta').click()
  await expect(page.getByTestId('about-section')).toBeInViewport()
})
