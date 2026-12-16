import { h, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BaseDropdown from '@/components/ui/BaseDropdown.vue'
import { mountComponent } from '../helpers/mount'
import { expectNoA11yViolations } from '../helpers/a11y'

interface TriggerAttrs {
  'aria-haspopup': string
  'aria-expanded': boolean
  'aria-controls': string
  onClick: (event: MouseEvent) => void
  onKeydown: (event: KeyboardEvent) => void
}

interface MenuAttrs {
  id: string
  role: string
  onClick: (event: MouseEvent) => void
  onKeydown: (event: KeyboardEvent) => void
  onFocusout: (event: FocusEvent) => void
}

interface DropdownSlotProps {
  isOpen: boolean
  triggerAttrs: TriggerAttrs
  menuAttrs: MenuAttrs
  open: () => void
  close: () => void
  closeAndRestoreFocus: () => void
}

type Wrapper = ReturnType<typeof mountComponent>['wrapper']

const mountDropdown = (props: Record<string, unknown> = {}) =>
  mountComponent(BaseDropdown, {
    attachTo: document.body,
    props: { id: 'test-menu', ...props },
    slots: {
      trigger: (slotProps: DropdownSlotProps) =>
        h(
          'button',
          {
            ...slotProps.triggerAttrs,
            type: 'button',
            'data-testid': 'test-trigger',
          },
          'Open',
        ),
      menu: (slotProps: DropdownSlotProps) =>
        h(
          'ul',
          {
            ...slotProps.menuAttrs,
            'data-testid': 'test-menu',
          },
          [
            h('li', { role: 'none' }, [
              h(
                'button',
                {
                  type: 'button',
                  role: 'menuitemradio',
                  'aria-checked': 'true',
                },
                'One',
              ),
            ]),
            h('li', { role: 'none' }, [
              h(
                'button',
                {
                  type: 'button',
                  role: 'menuitemradio',
                  'aria-checked': 'false',
                },
                'Two',
              ),
            ]),
            h('li', { role: 'none' }, [
              h(
                'button',
                {
                  type: 'button',
                  role: 'menuitemradio',
                  'aria-checked': 'false',
                },
                'Three',
              ),
            ]),
          ],
        ),
    },
  })

const triggerOf = (wrapper: Wrapper) => wrapper.get('[data-testid="test-trigger"]')
const menuOf = (wrapper: Wrapper) => wrapper.get('[data-testid="test-menu"]')
const optionsOf = (wrapper: Wrapper) => wrapper.findAll('[role="menuitemradio"]')

describe('BaseDropdown', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('wires closed trigger ARIA and omits the menu while closed', () => {
    const { wrapper } = mountDropdown()
    const trigger = triggerOf(wrapper)
    expect(trigger.attributes('aria-haspopup')).toBe('menu')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-controls')).toBe('test-menu')
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
  })

  it('opens and closes from the trigger and focuses the selected option for keyboard activation', async () => {
    const { wrapper } = mountDropdown({ selectedIndex: 1 })
    const trigger = triggerOf(wrapper)
    await trigger.trigger('click')
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('true')
    const menu = menuOf(wrapper)
    expect(menu.attributes('id')).toBe('test-menu')
    expect(menu.attributes('role')).toBe('menu')
    expect(menu.text()).toContain('One')
    expect(document.activeElement).toBe(optionsOf(wrapper)[1]!.element)

    await trigger.trigger('click')
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })

  it('does not steal focus on pointer open and starts arrow navigation from the selected option', async () => {
    const { wrapper } = mountDropdown({ selectedIndex: 2 })
    const trigger = triggerOf(wrapper)
    trigger.element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()

    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)
    expect(document.activeElement).not.toBe(optionsOf(wrapper)[2]!.element)

    await menuOf(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(optionsOf(wrapper)[0]!.element)
  })

  it('focuses the selected option on pointer open when focusOnOpen is always', async () => {
    const { wrapper } = mountDropdown({ selectedIndex: 1, focusOnOpen: 'always' })
    const trigger = triggerOf(wrapper)
    trigger.element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()

    expect(document.activeElement).toBe(optionsOf(wrapper)[1]!.element)
  })

  it('clamps a negative selected index to the first option', async () => {
    const { wrapper } = mountDropdown({ selectedIndex: -1, focusOnOpen: 'always' })
    await triggerOf(wrapper).trigger('click')
    await nextTick()

    expect(document.activeElement).toBe(optionsOf(wrapper)[0]!.element)
  })

  it('handles Escape on the trigger and ignores other keys by default', async () => {
    const { wrapper } = mountDropdown()
    const trigger = triggerOf(wrapper)

    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)

    await trigger.trigger('click')
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)
    await trigger.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)

    await trigger.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
  })

  it('opens from trigger keys without moving focus and closes on Escape when enabled', async () => {
    const { wrapper } = mountDropdown({ openOnTriggerKeys: true })
    const trigger = triggerOf(wrapper)
    const triggerElement = trigger.element as HTMLElement
    triggerElement.focus()

    await trigger.trigger('keydown', { key: 'Tab' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)

    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)
    expect(document.activeElement).toBe(trigger.element)

    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)

    await trigger.trigger('keydown', { key: ' ' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)

    await trigger.trigger('keydown', { key: 'Tab' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)

    await trigger.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)

    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)
    await trigger.trigger('keydown', { key: ' ' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)
    await trigger.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
  })

  it('moves focus through menu options with wrap and ignores other keys', async () => {
    const { wrapper } = mountDropdown({ selectedIndex: 0 })
    await triggerOf(wrapper).trigger('click')
    await nextTick()
    const menu = menuOf(wrapper)
    const options = optionsOf(wrapper)

    await menu.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(options[0]!.element)

    await menu.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(options[1]!.element)
    await menu.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(options[2]!.element)
    await menu.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(options[0]!.element)

    await menu.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(options[2]!.element)
    await menu.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(options[1]!.element)

    await menu.trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(options[2]!.element)
    await menu.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(options[0]!.element)
    await menu.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(options[0]!.element)

    await menu.trigger('keydown', { key: 'x' })
    expect(document.activeElement).toBe(options[0]!.element)
  })

  it('closes from the menu on Escape and restores trigger focus', async () => {
    const { wrapper } = mountDropdown()
    const trigger = triggerOf(wrapper)
    await trigger.trigger('click')
    await nextTick()

    await menuOf(wrapper).trigger('keydown', { key: 'Escape' })
    await nextTick()

    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)
  })

  it('keeps options as native tabbable buttons and does not intercept Tab in the menu', async () => {
    const { wrapper } = mountDropdown()
    await triggerOf(wrapper).trigger('click')
    await nextTick()

    for (const option of optionsOf(wrapper)) {
      expect(option.element.tagName).toBe('BUTTON')
      expect(option.attributes('tabindex')).toBeUndefined()
    }

    await menuOf(wrapper).trigger('keydown', { key: 'Tab' })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)
  })

  it('stays open on inside clicks and closes on option selection or outside click', async () => {
    const { wrapper } = mountDropdown()
    const trigger = triggerOf(wrapper)
    await trigger.trigger('click')
    await nextTick()

    await menuOf(wrapper).trigger('click')
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)

    await optionsOf(wrapper)[1]!.trigger('click')
    await nextTick()
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)

    await trigger.trigger('click')
    await nextTick()
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)
    document.body.click()
    await nextTick()
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
  })

  it('stays open on focusout inside the root and closes on outside or null focusout', async () => {
    const { wrapper } = mountDropdown()
    const trigger = triggerOf(wrapper)
    await trigger.trigger('click')
    await nextTick()

    await menuOf(wrapper).trigger('focusout', { relatedTarget: trigger.element })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)

    await trigger.trigger('focusout', { relatedTarget: optionsOf(wrapper)[0]!.element })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(true)

    await menuOf(wrapper).trigger('focusout', { relatedTarget: document.body })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)

    await trigger.trigger('click')
    await nextTick()
    await menuOf(wrapper).trigger('focusout', { relatedTarget: null })
    expect(wrapper.find('[data-testid="test-menu"]').exists()).toBe(false)
  })

  it('removes the click-outside listener on unmount', () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const { wrapper } = mountDropdown()
    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function))
    expect(() => document.body.click()).not.toThrow()
  })

  it('has no a11y violations with the menu open', async () => {
    const { wrapper } = mountDropdown()
    await triggerOf(wrapper).trigger('click')
    await nextTick()
    await expectNoA11yViolations(wrapper.element)
  })
})
