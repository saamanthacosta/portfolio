import type { Directive } from 'vue'

export type ClickOutsideBinding = (event: MouseEvent) => void

type ClickOutsideElement = HTMLElement & {
  _clickOutside: (event: MouseEvent) => void
}

/**
 * Calls the bound handler when a click happens outside the element.
 * Registered globally as `v-click-outside` in `src/main.ts`.
 */
export const clickOutside: Directive<ClickOutsideElement, ClickOutsideBinding> = {
  mounted(el, binding) {
    el._clickOutside = (event: MouseEvent) => {
      if (!(el === event.target || el.contains(event.target as Node))) {
        binding.value(event)
      }
    }
    document.addEventListener('click', el._clickOutside)
  },
  unmounted(el) {
    document.removeEventListener('click', el._clickOutside)
  },
}
