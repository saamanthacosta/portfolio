import { defineComponent } from 'vue'
import { describe, expect, it } from 'vitest'
import TimelineItem from '@/components/timeline/TimelineItem.vue'
import type { LocalizedExperienceRecord } from '@/data/experience'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const makeItem = (
  overrides: Partial<LocalizedExperienceRecord> = {},
): LocalizedExperienceRecord => ({
  id: 'dosable',
  company: 'Dosable',
  role: 'Full Stack Engineer',
  startDate: '2025-02',
  endDate: '2026-09',
  description: 'Built accessible features.',
  tech: ['Vue.js'],
  isCurrent: false,
  ...overrides,
})

const mountItem = (
  overrides: Partial<LocalizedExperienceRecord> = {},
  props: { index?: number; totalItems?: number; isVisible?: boolean } = {},
) =>
  mountComponent(TimelineItem, {
    props: {
      item: makeItem(overrides),
      index: props.index ?? 0,
      isVisible: props.isVisible ?? true,
      totalItems: props.totalItems ?? 3,
    },
  })

const connectors = (wrapper: Wrapper) =>
  wrapper.findAll('div').filter((node) => node.classes().includes('w-0.5'))

describe('TimelineItem', () => {
  it('renders the first item with the accent dot and gradient connector', () => {
    const { wrapper } = mountItem()
    const dot = wrapper.get('.rounded-full')
    expect(dot.classes()).toContain('border-pink-500')
    expect(dot.classes()).not.toContain('motion-safe:animate-pulse')
    const connector = connectors(wrapper)[0]!
    expect(connector.classes()).toContain('from-pink-500')
    expect(wrapper.attributes('style')).toContain('transition-delay: 0.2s')
  })

  it('renders later items with the musgo dot and connector', () => {
    const { wrapper } = mountItem({}, { index: 1, totalItems: 3 })
    const dot = wrapper.get('.rounded-full')
    expect(dot.classes()).toContain('border-musgo-500')
    expect(dot.classes()).not.toContain('border-pink-500')
    const connector = connectors(wrapper)[0]!
    expect(connector.classes()).toContain('bg-musgo-500')
    expect(connector.classes()).not.toContain('from-pink-500')
    expect(wrapper.attributes('style')).toContain('transition-delay: 0.35s')
  })

  it('omits the connector on the last item', () => {
    const { wrapper } = mountItem({}, { index: 2, totalItems: 3 })
    expect(connectors(wrapper)).toHaveLength(0)
    expect(wrapper.findAll('div').filter((node) => node.classes().includes('pb-10'))).toHaveLength(0)
  })

  it('adds bottom padding between items', () => {
    const { wrapper } = mountItem({}, { index: 0, totalItems: 2 })
    expect(wrapper.findAll('div').filter((node) => node.classes().includes('pb-10'))).toHaveLength(1)
  })

  it('renders the localized period, company, role, description, and tech stack', () => {
    const { wrapper } = mountItem()
    expect(wrapper.get('[data-testid="experience-item-dosable-period"]').text()).toBe(
      'February 2025 — Present',
    )
    expect(wrapper.get('[data-testid="experience-item-dosable-company"]').text()).toBe('Dosable')
    expect(wrapper.get('[data-testid="experience-item-dosable-role"]').text()).toBe(
      'Full Stack Engineer',
    )
    expect(wrapper.get('[data-testid="experience-item-dosable-description"]').text()).toBe(
      'Built accessible features.',
    )
    expect(wrapper.get('[data-testid="experience-item-dosable-tech"]').text()).toContain(
      'Tech stack',
    )
    expect(wrapper.get('[data-testid="experience-item-dosable-tech"]').text()).toContain('Vue.js')
  })

  it('renders the Portuguese period and tech label', () => {
    const { wrapper } = mountComponent(TimelineItem, {
      locale: 'pt-BR',
      props: { item: makeItem(), index: 0, isVisible: true, totalItems: 1 },
    })
    expect(wrapper.get('[data-testid="experience-item-dosable-period"]').text()).toBe(
      'Fevereiro 2025 — Atual',
    )
    expect(wrapper.get('[data-testid="experience-item-dosable-tech"]').text()).toContain(
      'Tecnologias',
    )
  })

  it('renders the current badge and pulse for a current role with a description', () => {
    const { wrapper } = mountItem({ isCurrent: true }, { index: 1, totalItems: 3 })
    expect(wrapper.get('[data-testid="experience-item-dosable-current"]').text()).toBe(
      'Currently here',
    )
    const dot = wrapper.get('.rounded-full')
    expect(dot.classes()).toContain('border-pink-500')
    expect(dot.classes()).toContain('motion-safe:animate-pulse')
    expect(wrapper.find('[data-testid="experience-item-dosable-description"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('Project details are confidential')
  })

  it('falls back to the confidential copy and card when a current role has no description', () => {
    const { wrapper } = mountItem({ isCurrent: true, description: null })
    expect(wrapper.find('[data-testid="experience-item-dosable-current"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="experience-item-dosable-description"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Currently working on confidential projects.')
    expect(wrapper.text()).toContain('Project details are confidential')
  })

  it('renders nothing in place of a description for a non-current role without one', () => {
    const { wrapper } = mountItem({ isCurrent: false, description: null })
    expect(wrapper.find('[data-testid="experience-item-dosable-description"]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('confidential')
  })

  it('hides the tech stack when empty', () => {
    const { wrapper } = mountItem({ tech: [] })
    expect(wrapper.find('[data-testid="experience-item-dosable-tech"]').exists()).toBe(false)
  })

  it('renders hidden reveal classes when not visible', () => {
    const { wrapper } = mountItem({}, { isVisible: false })
    expect(wrapper.classes()).toContain('opacity-0')
    expect(wrapper.classes()).toContain('translate-y-4')
  })

  it('has no a11y violations', async () => {
    const Host = defineComponent({
      components: { TimelineItem },
      props: { item: { type: Object, required: true } },
      template:
        '<ol class="list-none"><TimelineItem :item="item" :index="0" :is-visible="true" :total-items="1" /></ol>',
    })
    const { wrapper } = mountComponent(Host, { props: { item: makeItem() } })
    await expectNoA11yViolations(wrapper.element)
  })
})
