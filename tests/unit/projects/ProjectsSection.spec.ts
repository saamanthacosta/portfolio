import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProjectsSection from '@/components/projects/ProjectsSection.vue'
import { mountComponent } from '../helpers/mount'
import { mockIntersectionObserver, type IntersectionObserverMock } from '../helpers/observer'
import { expectNoA11yViolations } from '../helpers/a11y'

const setScrollY = (value: number): void => {
  Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value })
}

describe('ProjectsSection', () => {
  let observer: IntersectionObserverMock

  beforeEach(() => {
    observer = mockIntersectionObserver()
    setScrollY(0)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    setScrollY(0)
  })

  it('renders the translated header', () => {
    const { wrapper } = mountComponent(ProjectsSection)
    expect(wrapper.get('[data-testid="projects-label"]').text()).toBe('Projects')
    expect(wrapper.get('[data-testid="projects-title"]').text()).toBe('Selected work')
    expect(wrapper.get('[data-testid="projects-subtitle"]').text()).toBe(
      "Some of the things I've been building.",
    )
  })

  it('renders the project carousel region and roadmap slide', () => {
    const { wrapper } = mountComponent(ProjectsSection)
    const carousel = wrapper.get('[data-testid="projects-carousel"]')
    expect(carousel.attributes('role')).toBe('region')
    expect(carousel.attributes('aria-roledescription')).toBe('carousel')
    expect(carousel.attributes('aria-label')).toBe('Selected work')

    const slide = wrapper.get('[data-testid="projects-carousel-slide-roadmap"]')
    expect(slide.attributes('role')).toBe('group')
    expect(slide.attributes('aria-roledescription')).toBe('slide')
    expect(slide.attributes('aria-label')).toBe('Slide 1 of 1')
    expect(slide.attributes('inert')).toBeUndefined()
    expect(wrapper.find('[data-testid="projects-empty-state"]').exists()).toBe(false)
  })

  it('renders the roadmap card with name, description, tech badges, and calm reveal', async () => {
    const { wrapper } = mountComponent(ProjectsSection)
    const card = wrapper.get('[data-testid="projects-item-roadmap"]')

    expect(card.classes()).toContain('opacity-0')
    expect(card.classes()).toContain('translate-y-5')
    expect(card.classes()).toContain('duration-300')
    expect(card.classes()).toContain('transition-[opacity,translate,background-color,border-color]')
    expect(card.classes()).toContain('motion-safe:hover:bg-musgo-50')
    expect(card.classes()).toContain('motion-safe:hover:border-musgo-300')
    expect(card.classes()).not.toContain('motion-safe:hover:-translate-y-1')
    expect(card.attributes('style')).toContain('transition-delay: 0.3s, 0.3s, 0s, 0s')

    expect(card.find('svg').exists()).toBe(true)
    expect(wrapper.get('[data-testid="projects-item-roadmap-name"]').text()).toBe(
      'Study Roadmap Generator',
    )
    expect(wrapper.get('[data-testid="projects-item-roadmap-description"]').text()).toBe(
      'A chat interface where you describe a study topic and an LLM streams a validated roadmap you can explore as an interactive graph, with clickable study cards and JPEG/PDF export.',
    )

    const techWrapper = wrapper.get('[data-testid="projects-item-roadmap-tech"]')
    expect(techWrapper.classes()).toContain('flex-wrap')
    const badges = techWrapper.findAll('span')
    expect(badges.map((badge) => badge.text())).toEqual([
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'AWS Lambda',
    ])
    badges.forEach((badge) => {
      expect(badge.classes()).toContain('bg-surface-muted')
      expect(badge.classes()).toContain('border-border')
      expect(badge.classes()).toContain('font-medium')
    })

    await observer.intersect()

    expect(card.classes()).toContain('opacity-100')
    expect(card.classes()).toContain('translate-y-0')
    expect(card.classes()).not.toContain('opacity-0')
  })

  it('renders the live and source actions as safe external links', () => {
    const { wrapper } = mountComponent(ProjectsSection)
    const live = wrapper.get('[data-testid="projects-item-roadmap-live"]')
    const repo = wrapper.get('[data-testid="projects-item-roadmap-repo"]')

    expect(live.element.tagName).toBe('A')
    expect(live.attributes('href')).toBe('https://saamanthacosta.github.io/roadmap/')
    expect(live.attributes('target')).toBe('_blank')
    expect(live.attributes('rel')).toBe('noopener noreferrer')
    expect(live.attributes('aria-disabled')).toBeUndefined()
    expect(live.attributes('disabled')).toBeUndefined()
    expect(live.classes()).toContain('focus-visible:ring-2')
    expect(live.classes()).toContain('focus-visible:ring-focus-ring')
    expect(live.text()).toContain('Live demo')

    expect(repo.element.tagName).toBe('A')
    expect(repo.attributes('href')).toBe('https://github.com/saamanthacosta/roadmap')
    expect(repo.attributes('target')).toBe('_blank')
    expect(repo.attributes('rel')).toBe('noopener noreferrer')
    expect(repo.attributes('aria-disabled')).toBeUndefined()
    expect(repo.attributes('disabled')).toBeUndefined()
    expect(repo.classes()).toContain('focus-visible:ring-2')
    expect(repo.classes()).toContain('focus-visible:ring-focus-ring')
    expect(repo.classes()).toEqual(
      expect.arrayContaining([
        'bg-musgo-600',
        'hover:bg-musgo-700',
        'text-white',
        'dark:bg-musgo-400',
        'dark:hover:bg-musgo-300',
        'dark:text-musgo-900',
        'border-transparent',
      ]),
    )
    expect(repo.text()).toContain('Source code')
  })

  it('only loads the project video after scrolling away from the hero', async () => {
    const { wrapper } = mountComponent(ProjectsSection)

    expect(wrapper.find('video').exists()).toBe(false)
    const poster = wrapper.get('[data-testid="projects-item-roadmap"] img')
    expect(poster.attributes('src')).toContain('roadmap_example_poster')
    expect(poster.attributes('loading')).toBe('lazy')

    setScrollY(240)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()

    const video = wrapper.get('video')
    expect(video.attributes('src')).toContain('roadmap_example.webm')
    expect(video.attributes('poster')).toContain('roadmap_example_poster')
    expect(video.attributes('autoplay')).toBeDefined()
    expect((video.element as HTMLVideoElement).muted).toBe(true)
    expect(video.attributes('loop')).toBeDefined()
    expect(video.attributes('playsinline')).toBeDefined()
  })

  it('removes the scroll listener on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { wrapper } = mountComponent(ProjectsSection)

    wrapper.unmount()

    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function))
    removeSpy.mockRestore()
  })

  it('hides carousel controls when there is a single project', () => {
    const { wrapper } = mountComponent(ProjectsSection)
    for (const id of [
      'projects-carousel-prev',
      'projects-carousel-next',
      'projects-carousel-autoplay',
      'projects-carousel-dot-roadmap',
    ]) {
      expect(wrapper.find(`[data-testid="${id}"]`).exists()).toBe(false)
    }
  })

  it('renders the Portuguese copy', () => {
    const { wrapper } = mountComponent(ProjectsSection, { locale: 'pt-BR' })
    expect(wrapper.get('[data-testid="projects-title"]').text()).toBe('Trabalhos selecionados')
    expect(wrapper.get('[data-testid="projects-label"]').text()).toBe('Projetos')
    expect(wrapper.get('[data-testid="projects-subtitle"]').text()).toBe(
      'Algumas coisas que venho construindo.',
    )
    expect(wrapper.get('[data-testid="projects-carousel"]').attributes('aria-label')).toBe(
      'Trabalhos selecionados',
    )
    expect(wrapper.get('[data-testid="projects-carousel-slide-roadmap"]').attributes('aria-label')).toBe(
      'Slide 1 de 1',
    )
    expect(wrapper.get('[data-testid="projects-item-roadmap-name"]').text()).toBe(
      'Study Roadmap Generator',
    )
    expect(wrapper.get('[data-testid="projects-item-roadmap-description"]').text()).toContain(
      'Uma interface de chat em que você descreve um tema de estudo',
    )
    expect(wrapper.get('[data-testid="projects-item-roadmap-live"]').text()).toContain(
      'Demonstração',
    )
    expect(wrapper.get('[data-testid="projects-item-roadmap-repo"]').text()).toContain(
      'Código-fonte',
    )
  })

  it('falls back to the empty state when the projects list is empty', async () => {
    vi.resetModules()
    vi.doMock('@/data/projects', () => ({ projects: [] }))

    const { default: EmptyProjectsSection } = await import(
      '@/components/projects/ProjectsSection.vue'
    )
    const { wrapper } = mountComponent(EmptyProjectsSection)
    await nextTick()

    const card = wrapper.get('[data-testid="projects-empty-state"]')
    expect(card.classes()).toContain('border-dashed')
    expect(card.classes()).toContain('min-h-[300px]')
    expect(card.attributes('style')).toContain('transition-delay: 0.3s')
    expect(card.classes()).toContain('opacity-0')
    expect(card.classes()).toContain('scale-95')
    expect(card.get('svg').attributes('style')).toContain('width: 80px')
    expect(wrapper.find('[data-testid="projects-carousel"]').exists()).toBe(false)

    await observer.intersect()
    expect(card.classes()).toContain('opacity-100')
    expect(card.classes()).toContain('scale-100')

    vi.doUnmock('@/data/projects')
    vi.resetModules()
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(ProjectsSection)
    await observer.intersect()
    await expectNoA11yViolations(wrapper.element)
  })
})
