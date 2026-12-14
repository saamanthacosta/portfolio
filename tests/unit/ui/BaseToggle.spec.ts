import { describe, expect, it } from 'vitest'
import BaseToggle from '@/components/ui/BaseToggle.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

describe('BaseToggle', () => {
  it('renders the unchecked state with a generated id', () => {
    const { wrapper } = mountComponent(BaseToggle, { props: { modelValue: false } })
    const input = wrapper.get('input')
    expect(input.attributes('role')).toBe('switch')
    expect(input.attributes('id')).toMatch(/^base-toggle-/)
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    const spans = wrapper.findAll('span')
    expect(spans[0]!.classes()).toContain('bg-zinc-300')
    expect(spans[1]!.classes()).toContain('translate-x-1')
  })

  it('renders the checked state', () => {
    const { wrapper } = mountComponent(BaseToggle, { props: { modelValue: true } })
    const spans = wrapper.findAll('span')
    expect(spans[0]!.classes()).toContain('bg-musgo-500')
    expect(spans[1]!.classes()).toContain('translate-x-6')
  })

  it('renders the disabled state even when checked', () => {
    const { wrapper } = mountComponent(BaseToggle, {
      props: { modelValue: true, disabled: true },
    })
    const track = wrapper.findAll('span')[0]!
    expect(track.classes()).toContain('opacity-50')
    expect(track.classes()).toContain('cursor-not-allowed')
    expect(wrapper.get('input').attributes('disabled')).toBeDefined()
  })

  it('renders the label text and accessible name', () => {
    const { wrapper } = mountComponent(BaseToggle, {
      props: { modelValue: false, label: 'Enable alerts' },
    })
    expect(wrapper.text()).toContain('Enable alerts')
    expect(wrapper.get('input').attributes('aria-label')).toBe('Enable alerts')
  })

  it('forwards name, id, and required', () => {
    const { wrapper } = mountComponent(BaseToggle, {
      props: { modelValue: false, name: 'alerts', id: 'alerts-toggle', required: true },
    })
    const input = wrapper.get('input')
    expect(input.attributes('name')).toBe('alerts')
    expect(input.attributes('id')).toBe('alerts-toggle')
    expect(input.attributes('required')).toBeDefined()
  })

  it('emits update:modelValue and change', async () => {
    const { wrapper } = mountComponent(BaseToggle, { props: { modelValue: false } })
    const input = wrapper.get('input')
    ;(input.element as HTMLInputElement).checked = true
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
    expect(wrapper.emitted('change')).toEqual([[true]])
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseToggle, {
      props: { modelValue: true, label: 'Enable alerts' },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
