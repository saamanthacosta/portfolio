import { describe, expect, it } from 'vitest'
import BaseInput from '@/components/ui/BaseInput.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

describe('BaseInput', () => {
  it('links the label to a generated input id', () => {
    const { wrapper } = mountComponent(BaseInput, { props: { label: 'Name' } })
    const label = wrapper.get('label')
    const input = wrapper.get('input')
    expect(label.text()).toContain('Name')
    expect(input.attributes('id')).toMatch(/^base-input-/)
    expect(label.attributes('for')).toBe(input.attributes('id'))
  })

  it('uses an explicit id when provided', () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Name', id: 'custom-id' },
    })
    expect(wrapper.get('input').attributes('id')).toBe('custom-id')
    expect(wrapper.get('label').attributes('for')).toBe('custom-id')
  })

  it('renders the model value and emits updates', async () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Name', modelValue: 'Ada' },
    })
    const input = wrapper.get('input')
    expect(input.element.value).toBe('Ada')
    await input.setValue('Grace')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Grace']])
  })

  it('emits focus and blur', async () => {
    const { wrapper } = mountComponent(BaseInput, { props: { label: 'Name' } })
    const input = wrapper.get('input')
    await input.trigger('focus')
    await input.trigger('blur')
    expect(wrapper.emitted('focus')).toHaveLength(1)
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })

  it('renders a hint and describes the input with it', () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Email', hint: 'We never share it' },
    })
    const hint = wrapper.get('p')
    expect(hint.text()).toBe('We never share it')
    expect(wrapper.get('input').attributes('aria-describedby')).toBe(hint.attributes('id'))
    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
  })

  it('renders an error alone, hides the hint, and marks the input invalid', () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Email', error: 'Required' },
    })
    const error = wrapper.get('[role="alert"]')
    expect(error.text()).toBe('Required')
    expect(wrapper.findAll('p')).toHaveLength(1)
    const input = wrapper.get('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(error.attributes('id'))
    expect(input.classes()).toContain('border-pink-500')
  })

  it('hides the hint when an error is present', () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Email', hint: 'Hint', error: 'Required' },
    })
    expect(wrapper.text()).not.toContain('Hint')
  })

  it('describes the input with both hint and error ids', () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Email', hint: 'Hint', error: 'Required' },
    })
    const describedBy = wrapper.get('input').attributes('aria-describedby') ?? ''
    expect(describedBy.split(' ')).toHaveLength(2)
  })

  it('marks required fields and renders the asterisk', () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Email', required: true },
    })
    expect(wrapper.get('input').attributes('aria-required')).toBe('true')
    expect(wrapper.get('input').attributes('required')).toBeDefined()
    expect(wrapper.get('label').text()).toContain('*')
  })

  it('renders a disabled input', () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Email', disabled: true },
    })
    expect(wrapper.get('input').attributes('disabled')).toBeDefined()
  })

  it('forwards input attributes', () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: {
        label: 'Email',
        type: 'email',
        placeholder: 'you@example.com',
        autocomplete: 'email',
        inputmode: 'email',
        name: 'email',
      },
    })
    const input = wrapper.get('input')
    expect(input.attributes('type')).toBe('email')
    expect(input.attributes('placeholder')).toBe('you@example.com')
    expect(input.attributes('autocomplete')).toBe('email')
    expect(input.attributes('inputmode')).toBe('email')
    expect(input.attributes('name')).toBe('email')
  })

  it('has no a11y violations', async () => {
    const { wrapper } = mountComponent(BaseInput, {
      props: { label: 'Email', hint: 'We never share it' },
    })
    await expectNoA11yViolations(wrapper.element)
  })
})
