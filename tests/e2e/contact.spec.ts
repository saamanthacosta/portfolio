import { expect, test } from '@playwright/test'
import { contact } from '../../src/data/experience'
import en from '../../src/i18n/en.json' with { type: 'json' }

const socialLinks = [
  { key: 'email', href: `mailto:${contact.email}` },
  { key: 'linkedin', href: contact.linkedin },
  { key: 'github', href: contact.github },
] as const

test('contact links, CV download, and footer', async ({ page }) => {
  await page.goto('/')

  for (const link of socialLinks) {
    const element = page.getByTestId(`contact-link-${link.key}`)
    await expect(element).toHaveAttribute('href', link.href)
    await expect(element).toHaveAttribute('target', '_blank')
    await expect(element).toHaveAttribute('rel', 'noopener noreferrer')
  }

  const cv = page.getByTestId('contact-download-cv')
  await expect(cv).toHaveRole('link')
  await expect(cv).toHaveAttribute('href', '/SamanthaCostaCurriculum.pdf')
  await expect(cv).toHaveText(en.contact.downloadCv)
  expect(await cv.evaluate((element) => element.hasAttribute('download'))).toBe(true)
  expect(await cv.getAttribute('target')).toBeNull()

  await expect(page.getByTestId('footer-root')).toBeVisible()
  await expect(page.getByTestId('footer-copyright')).toHaveText(en.footer.copyright)
})
