import { h } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BaseSection from '@/components/ui/BaseSection.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

type ObserverCallback = (entries: IntersectionObserverEntry[]) => void

interface ObserverInstance {
  callback: ObserverCallback
  observe: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
}

const observers: ObserverInstance[] = []

class MockIntersectionObserver {
  callback: ObserverCallback
  observe = vi.fn()
  disconnect = vi.fn()
  unobserve = vi.fn()
  takeRecords = () => []
  root = null
  rootMargin = ''
  thresholds: number[] = []

  constructor(callback: ObserverCallback) {
    this.callback = callback
    observers.push(this as unknown as ObserverInstance)
  }
}

describe('BaseSection', () => {
  beforeEach(() => {
    observers.length = 0
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders label, title and subtitle with test ids', () => {
    const { wrapper } = mountComponent(BaseSection, {
      props: { testId: 'demo', label: 'Label', title: 'Title', subtitle: 'Subtitle' },
    })
    expect(wrapper.find('[data-testid="demo-section"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="demo-label"]').text()).toBe('Label')
    const title = wrapper.get('[data-testid="demo-title"]')
    expect(title.text()).toBe('Title')
    expect(title.classes()).toContain('mb-4')
    expect(wrapper.get('[data-testid="demo-subtitle"]').text()).toBe('Subtitle')
  })

  it('omits the subtitle margin when there is no subtitle', () => {
    const { wrapper } = mountComponent(BaseSection, {
      props: { title: 'Title' },
    })
    expect(wrapper.get('h2').classes()).not.toContain('mb-4')
  })

  it('renders a label-only header', () => {
    const { wrapper } = mountComponent(BaseSection, { props: { label: 'Label' } })
    expect(wrapper.find('header').exists()).toBe(true)
    expect(wrapper.find('h2').exists()).toBe(false)
  })

  it('renders a subtitle-only header', () => {
    const { wrapper } = mountComponent(BaseSection, { props: { subtitle: 'Subtitle' } })
    expect(wrapper.find('header').exists()).toBe(true)
    expect(wrapper.text()).toContain('Subtitle')
  })

  it('omits the header and test ids without props', () => {
    const { wrapper } = mountComponent(BaseSection)
    expect(wrapper.find('header').exists()).toBe(false)
    expect(wrapper.get('section').attributes('data-testid')).toBeUndefined()
  })

  it('applies the raised background', () => {
    const { wrapper } = mountComponent(BaseSection, { props: { bg: 'raised' } })
    expect(wrapper.get('section').classes()).toContain('bg-section-pink')
  })

  it('applies the default background and the section id', () => {
    const { wrapper } = mountComponent(BaseSection, { props: { id: 'about' } })
    const section = wrapper.get('section')
    expect(section.attributes('id')).toBe('about')
    expect(section.classes()).toContain('bg-section-green')
  })

  it('marks the section as an anchor target with a navbar-relative offset', () => {
    const { wrapper } = mountComponent(BaseSection, { props: { id: 'about' } })
    const section = wrapper.get('section')
    expect(section.classes()).toContain('section-anchor')
    expect(section.classes()).toContain('py-24')
    expect(section.classes()).toContain('md:py-32')
  })

  it('reveals the header when the section intersects', async () => {
    const { wrapper } = mountComponent(BaseSection, {
      props: { title: 'Title' },
      slots: {
        default: (slotProps: { isVisible: boolean }) =>
          h('p', { 'data-testid': 'slot' }, String(slotProps.isVisible)),
      },
    })
    const header = wrapper.get('header')
    expect(header.classes()).toContain('opacity-0')
    expect(wrapper.get('[data-testid="slot"]').text()).toBe('false')

    const observer = observers[0]!
    expect(observer.observe).toHaveBeenCalledWith(wrapper.get('section').element)

    observer.callback([])
    observer.callback([{ isIntersecting: false } as IntersectionObserverEntry])
    await wrapper.vm.$nextTick()
    expect(wrapper.get('header').classes()).toContain('opacity-0')

    observer.callback([{ isIntersecting: true } as IntersectionObserverEntry])
    await wrapper.vm.$nextTick()
    expect(wrapper.get('header').classes()).toContain('opacity-100')
    expect(wrapper.get('[data-testid="slot"]').text()).toBe('true')
    expect(observer.disconnect).toHaveBeenCalled()
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseSection, {
      props: { testId: 'demo', label: 'Label', title: 'Title', subtitle: 'Subtitle' },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
