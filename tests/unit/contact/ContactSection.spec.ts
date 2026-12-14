import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ContactSection from '@/components/contact/ContactSection.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import { contact } from '@/data/experience'
import { mountComponent } from '../helpers/mount'
import { mockIntersectionObserver, type IntersectionObserverMock } from '../helpers/observer'
import { expectNoA11yViolations } from '../helpers/a11y'

describe('ContactSection', () => {
  let observer: IntersectionObserverMock

  beforeEach(() => {
    observer = mockIntersectionObserver()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the three social links with translated labels and hrefs', () => {
    const { wrapper } = mountComponent(ContactSection)
    const links = wrapper.findAll('[data-testid^="contact-link-"]')
    expect(links.map((link) => link.attributes('data-testid'))).toEqual([
      'contact-link-email',
      'contact-link-linkedin',
      'contact-link-github',
    ])
    expect(wrapper.get('[data-testid="contact-link-email"]').text()).toBe('Email')
    expect(wrapper.get('[data-testid="contact-link-email"]').attributes('href')).toBe(
      `mailto:${contact.email}`,
    )
    expect(wrapper.get('[data-testid="contact-link-linkedin"]').text()).toBe('LinkedIn')
    expect(wrapper.get('[data-testid="contact-link-linkedin"]').attributes('href')).toBe(
      contact.linkedin,
    )
    expect(wrapper.get('[data-testid="contact-link-github"]').text()).toBe('GitHub')
    expect(wrapper.get('[data-testid="contact-link-github"]').attributes('href')).toBe(
      contact.github,
    )
  })

  it('opens external links in a new tab safely', () => {
    const { wrapper } = mountComponent(ContactSection)
    wrapper.findAll('[data-testid^="contact-link-"]').forEach((link) => {
      expect(link.attributes('target')).toBe('_blank')
      expect(link.attributes('rel')).toBe('noopener noreferrer')
    })
  })

  it('renders the CV download as a calm single link', () => {
    const { wrapper } = mountComponent(ContactSection)
    const download = wrapper.get('[data-testid="contact-download-cv"]')
    expect(download.element.tagName).toBe('A')
    expect(download.attributes('href')).toBe('/SamanthaCostaCurriculum.pdf')
    expect(download.attributes('download')).toBe('')
    expect(download.attributes('target')).toBeUndefined()
    expect(download.text()).toBe('Download CV')
    expect(download.classes()).toContain('hover:bg-musgo-800')
    expect(download.classes()).not.toContain('hover:shadow-lg')
    expect(download.classes()).toContain('w-full')
  })

  it('staggers the card and button reveal delays', () => {
    const { wrapper } = mountComponent(ContactSection)
    const cards = wrapper.findAllComponents(BaseCard)
    expect(cards[0]!.attributes('style')).toContain('transition-delay: 0.4s, 0.4s, 0s, 0s')
    expect(cards[2]!.attributes('style')).toContain('transition-delay: 0.7s, 0.7s, 0s, 0s')
    expect(wrapper.get('[data-testid="contact-download-cv"]').attributes('style')).toContain(
      'transition-delay: 0s, 0.85s, 0.85s',
    )
  })

  it('reveals the links and download when intersecting', async () => {
    const { wrapper } = mountComponent(ContactSection)
    const firstCard = wrapper.findAllComponents(BaseCard)[0]!
    const download = wrapper.get('[data-testid="contact-download-cv"]')
    expect(firstCard.classes()).toContain('opacity-0')
    expect(download.classes()).toContain('opacity-0')

    await observer.intersect()

    expect(firstCard.classes()).toContain('opacity-100')
    expect(firstCard.classes()).toContain('translate-y-0')
    expect(download.classes()).toContain('opacity-100')
  })

  it('renders the footer copyright', () => {
    const { wrapper } = mountComponent(ContactSection)
    expect(wrapper.find('[data-testid="footer-root"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="footer-copyright"]').text()).toBe(
      '© 2025 Samantha Costa. Built with Vue.js.',
    )
  })

  it('renders the Portuguese copy', () => {
    const { wrapper } = mountComponent(ContactSection, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="contact-download-cv"]').text()).toBe('Baixar CV')
    expect(wrapper.get('[data-testid="contact-link-email"]').text()).toBe('Email')
    expect(wrapper.get('[data-testid="footer-copyright"]').text()).toBe(
      '© 2025 Samantha Costa. Feito com Vue.js.',
    )
    expect(wrapper.get('[data-testid="contact-title"]').text()).toBe('Vamos nos conectar')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(ContactSection)
    await observer.intersect()
    await expectNoA11yViolations(wrapper.element)
  })
})
