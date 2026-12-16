import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const combinations = [
  { locale: 'en', theme: 'light' },
  { locale: 'en', theme: 'dark' },
  { locale: 'pt-BR', theme: 'light' },
  { locale: 'pt-BR', theme: 'dark' },
] as const

const settleReveal = async (
  page: Page,
): Promise<void> => {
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
}

for (const combination of combinations) {
  test(`axe reports no WCAG AA violations: ${combination.locale} ${combination.theme}`, async ({
    context,
    page,
  }) => {
    await context.addInitScript(
      ({ locale, theme }) => {
        localStorage.setItem('portfolio-locale', locale)
        localStorage.setItem('portfolio-theme', theme)
      },
      combination,
    )

    await page.goto('/')

    await page.getByTestId('hero-section').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('hero-title')).toBeVisible()

    await page.getByTestId('projects-section').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('projects-item-roadmap')).toHaveCSS('opacity', '1')

    await page.getByTestId('about-section').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('about-stat-location')).toHaveCSS('opacity', '1')

    await page.getByTestId('experience-section').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('experience-item-dosable')).toHaveCSS('opacity', '1')

    await page.getByTestId('skills-section').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('skills-category-frontend')).toHaveCSS('opacity', '1')

    await page.getByTestId('contact-section').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('contact-download-cv')).toHaveCSS('opacity', '1')

    await page.getByTestId('footer-root').scrollIntoViewIfNeeded()
    await settleReveal(page)

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()

    expect(results.violations).toEqual([])
  })
}
