<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'

type DropdownFocusOnOpen = 'keyboard' | 'always'

interface BaseDropdownProps {
  id: string
  selectedIndex?: number
  focusOnOpen?: DropdownFocusOnOpen
  openOnTriggerKeys?: boolean
}

interface DropdownTriggerAttrs {
  'aria-haspopup': 'menu'
  'aria-expanded': boolean
  'aria-controls': string
  onClick: (event: MouseEvent) => void
  onKeydown: (event: KeyboardEvent) => void
}

interface DropdownMenuAttrs {
  id: string
  role: 'menu'
  onClick: (event: MouseEvent) => void
  onKeydown: (event: KeyboardEvent) => void
  onFocusout: (event: FocusEvent) => void
}

interface DropdownSlotProps {
  isOpen: boolean
  triggerAttrs: DropdownTriggerAttrs
  menuAttrs: DropdownMenuAttrs
  open: () => void
  close: () => void
  closeAndRestoreFocus: () => void
}

const props = withDefaults(defineProps<BaseDropdownProps>(), {
  selectedIndex: 0,
  focusOnOpen: 'keyboard',
  openOnTriggerKeys: false,
})

defineSlots<{
  trigger(props: DropdownSlotProps): unknown
  menu(props: DropdownSlotProps): unknown
}>()

const isOpen = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const focusedOptionIndex = ref(0)

const getOptionButtons = () =>
  Array.from(
    rootRef.value!.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'),
  )

const focusOption = (index: number) => {
  focusedOptionIndex.value = index
  getOptionButtons()[index]!.focus()
}

const open = () => {
  focusedOptionIndex.value = Math.max(0, props.selectedIndex)
  isOpen.value = true
}

const close = () => {
  isOpen.value = false
}

const closeAndRestoreFocus = () => {
  isOpen.value = false
  void nextTick(() => {
    rootRef.value!.querySelector<HTMLElement>('[aria-expanded]')!.focus()
  })
}

const toggle = (event: MouseEvent) => {
  if (isOpen.value) {
    close()
    return
  }
  open()
  if (props.focusOnOpen === 'always' || event.detail === 0) {
    void nextTick(() => focusOption(focusedOptionIndex.value))
  }
}

const handleTriggerKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    if (isOpen.value) {
      event.preventDefault()
      closeAndRestoreFocus()
    }
    return
  }
  if (!props.openOnTriggerKeys) return
  if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (!isOpen.value) {
      open()
    }
  }
}

const handleMenuKeydown = (event: KeyboardEvent) => {
  const optionButtons = getOptionButtons()
  if (event.key === 'Escape') {
    event.preventDefault()
    closeAndRestoreFocus()
    return
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const currentIndex = optionButtons.indexOf(document.activeElement as HTMLButtonElement)
  const startIndex = currentIndex >= 0 ? currentIndex : focusedOptionIndex.value
  let nextIndex = startIndex
  if (event.key === 'ArrowDown') nextIndex = (startIndex + 1) % optionButtons.length
  if (event.key === 'ArrowUp') nextIndex = (startIndex - 1 + optionButtons.length) % optionButtons.length
  if (event.key === 'Home') nextIndex = 0
  if (event.key === 'End') nextIndex = optionButtons.length - 1
  if (nextIndex !== startIndex) {
    focusOption(nextIndex)
  }
}

const handleFocusout = (event: FocusEvent) => {
  const nextTarget = event.relatedTarget as Node | null
  if (!nextTarget || !rootRef.value!.contains(nextTarget)) {
    close()
  }
}

const handleMenuClick = (event: MouseEvent) => {
  if ((event.target as Element).closest('[role="menuitemradio"]')) {
    closeAndRestoreFocus()
  }
}

const triggerAttrs = computed<DropdownTriggerAttrs>(() => ({
  'aria-haspopup': 'menu',
  'aria-expanded': isOpen.value,
  'aria-controls': props.id,
  onClick: toggle,
  onKeydown: handleTriggerKeydown,
}))

const menuAttrs = computed<DropdownMenuAttrs>(() => ({
  id: props.id,
  role: 'menu',
  onClick: handleMenuClick,
  onKeydown: handleMenuKeydown,
  onFocusout: handleFocusout,
}))

const slotProps = computed<DropdownSlotProps>(() => ({
  isOpen: isOpen.value,
  triggerAttrs: triggerAttrs.value,
  menuAttrs: menuAttrs.value,
  open,
  close,
  closeAndRestoreFocus,
}))
</script>

<template>
  <div ref="rootRef" class="relative" v-click-outside="close">
    <slot name="trigger" v-bind="slotProps" />

    <Transition
      enter-active-class="transition-[opacity,transform] duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-[opacity,transform] duration-100 ease-out"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <slot v-if="isOpen" name="menu" v-bind="slotProps" />
    </Transition>
  </div>
</template>
