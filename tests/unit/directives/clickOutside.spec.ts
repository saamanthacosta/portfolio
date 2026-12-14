import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { clickOutside } from '@/directives/clickOutside'

const Host = defineComponent({
  directives: { clickOutside },
  setup() {
    const onOutside = vi.fn()
    return { onOutside }
  },
  template: `
    <div data-testid="target" v-click-outside="onOutside">
      <button data-testid="child" type="button">Child</button>
    </div>
  `,
})

const mountHost = () => {
  const wrapper = mount(Host, {
    attachTo: document.body,
    global: { directives: { 'click-outside': clickOutside } },
  })
  const onOutside = (wrapper.vm as unknown as { onOutside: ReturnType<typeof vi.fn> }).onOutside
  return { wrapper, onOutside }
}

describe('clickOutside directive', () => {
  it('ignores a click on the element itself', async () => {
    const { wrapper, onOutside } = mountHost()
    await wrapper.get('[data-testid="target"]').trigger('click')
    expect(onOutside).not.toHaveBeenCalled()
  })

  it('ignores a click on a descendant', async () => {
    const { wrapper, onOutside } = mountHost()
    await wrapper.get('[data-testid="child"]').trigger('click')
    expect(onOutside).not.toHaveBeenCalled()
  })

  it('calls the binding on an outside click', () => {
    const { onOutside } = mountHost()
    document.body.click()
    expect(onOutside).toHaveBeenCalledTimes(1)
    expect(onOutside.mock.calls[0]![0]).toBeInstanceOf(MouseEvent)
  })

  it('removes the document listener on unmount', () => {
    const { wrapper, onOutside } = mountHost()
    wrapper.unmount()
    document.body.click()
    expect(onOutside).not.toHaveBeenCalled()
  })
})
