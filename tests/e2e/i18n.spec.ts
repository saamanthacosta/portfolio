import { expect, test, type Page } from '@playwright/test'
import { experience } from '../../src/data/experience'
import { toKebabCase } from '../../src/utils/testId'
import { yearsOfExperience } from '../../src/utils/experience'
import en from '../../src/i18n/en.json' with { type: 'json' }
import ptBR from '../../src/i18n/pt-BR.json' with { type: 'json' }

const copyTargets = (page: Page) =>
  [
    [page.getByTestId('hero-location'), 'hero.location'],
    [page.getByTestId('nav-link-about'), 'nav.about'],
    [page.getByTestId('about-title'), 'about.title'],
    [page.getByTestId('experience-title'), 'experience.title'],
    [page.getByTestId('skills-title'), 'skills.title'],
    [page.getByTestId('projects-title'), 'projects.title'],
    [page.getByTestId('projects-subtitle'), 'projects.description'],
    [page.getByTestId('projects-item-roadmap-name'), 'projects.items.roadmap.name'],
    [
      page.getByTestId('projects-item-roadmap-description'),
      'projects.items.roadmap.description',
    ],
    [page.getByTestId('projects-item-roadmap-live'), 'projects.viewLive'],
    [page.getByTestId('projects-item-roadmap-repo'), 'projects.viewCode'],
    [page.getByTestId('contact-title'), 'contact.title'],
    [page.getByTestId('footer-copyright'), 'footer.copyright'],
  ] as const

const valueAt = (messages: Record<string, unknown>, path: string): string => {
  let current: unknown = messages
  for (const part of path.split('.')) {
    current = (current as Record<string, unknown>)[part]
  }
  return String(current)
}

const expectCopy = async (
  page: Page,
  messages: Record<string, unknown>,
): Promise<void> => {
  for (const [element, key] of copyTargets(page)) {
    await expect(element).toHaveText(valueAt(messages, key))
  }
}

const expectHeroIntro = async (
  page: Page,
  messages: typeof en | typeof ptBR,
): Promise<void> => {
  const intro = messages.hero.intro
  const full =
    intro.prefix +
    intro.role +
    intro.middle.replace('{years}', String(yearsOfExperience())) +
    intro.impact +
    intro.suffix
  await expect(page.getByTestId('hero-intro')).toHaveText(full)
  await expect(page.getByTestId('hero-intro-full')).toHaveText(full)
  await expect(page.getByRole('link', { name: messages.hero.scrollCue })).toBeVisible()
}

const expectTechStacks = async (
  page: Page,
  messages: Record<string, unknown>,
): Promise<void> => {
  const caption = valueAt(messages, 'experience.techStack')
  for (const item of experience) {
    const tech = page.getByTestId(`experience-item-${toKebabCase(item.id)}-tech`)
    await expect(tech).toBeVisible()
    await expect(tech).toContainText(caption)
    for (const label of item.tech) {
      await expect(tech).toContainText(label)
    }
  }
}

test('switches to pt-BR, persists across reload, and switches back to English', async ({
  page,
}) => {
  await page.goto('/')

  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en')
  await expectCopy(page, en)
  await expectHeroIntro(page, en)

  await page.getByTestId('language-toggle').click()
  await expect(page.getByTestId('language-menu')).toBeVisible()
  await page.getByTestId('language-option-pt-br').click()
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('pt-BR')
  await expectCopy(page, ptBR)
  await expectHeroIntro(page, ptBR)
  await expectTechStacks(page, ptBR)
  expect(await page.evaluate(() => localStorage.getItem('portfolio-locale'))).toBe('pt-BR')

  await page.reload()
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('pt-BR')
  await expectCopy(page, ptBR)
  await expectHeroIntro(page, ptBR)
  expect(await page.evaluate(() => localStorage.getItem('portfolio-locale'))).toBe('pt-BR')

  await page.getByTestId('language-toggle').click()
  await expect(page.getByTestId('language-menu')).toBeVisible()
  await expect(page.getByTestId('language-option-pt-br')).toHaveAttribute('aria-checked', 'true')
  await page.getByTestId('language-option-en').click()

  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en')
  await expectCopy(page, en)
  await expectHeroIntro(page, en)
  await expectTechStacks(page, en)
  expect(await page.evaluate(() => localStorage.getItem('portfolio-locale'))).toBe('en')
})
