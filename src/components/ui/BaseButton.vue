<script setup lang="ts">
import { computed, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon'
type ButtonSize = 'sm' | 'md' | 'lg'
type ButtonElement = 'button' | 'a'
type ButtonHoverEffect = 'lift' | 'calm'

interface BaseButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  element?: ButtonElement
  hoverEffect?: ButtonHoverEffect
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  static?: boolean
  href?: string
  target?: string
  rel?: string
  ariaLabel?: string
}

const props = withDefaults(defineProps<BaseButtonProps>(), {
  variant: 'primary',
  size: 'md',
  element: 'button',
  hoverEffect: 'lift',
  type: 'button',
  disabled: false,
  static: false,
  href: undefined,
  target: undefined,
  rel: undefined,
  ariaLabel: undefined,
})

const attrs = useAttrs()

const isLink = computed(() => props.element === 'a' || props.href !== undefined)

const variantClasses = computed<string>(() => {
  switch (props.variant) {
    case 'primary':
      return props.hoverEffect === 'calm'
        ? 'bg-musgo-700 hover:bg-musgo-800 text-white transition-[background-color,opacity,translate] duration-200 ease-out'
        : 'bg-musgo-700 hover:bg-musgo-800 text-white hover:shadow-lg transition-[background-color,box-shadow,transform] duration-200 motion-safe:hover:-translate-y-0.5'
    case 'secondary':
      return 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-50 transition-[background-color,transform] duration-150'
    case 'ghost':
      return 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-[background-color,transform] duration-150'
    case 'icon':
      return 'rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-[background-color,transform] duration-150'
  }
})

const sizeClasses = computed<string>(() => {
  if (props.variant === 'icon') {
    return 'w-11 h-11 flex items-center justify-center'
  }
  switch (props.size) {
    case 'sm':
      return 'px-3 py-1.5 text-sm'
    case 'lg':
      return 'px-8 py-4 text-base font-semibold'
    case 'md':
    default:
      return 'px-4 py-2.5 text-sm'
  }
})

const baseClasses = computed<string>(() => {
  const shape = props.variant === 'icon' ? 'rounded-lg' : 'inline-flex items-center justify-center gap-2 rounded-full font-medium'
  const motion = props.static ? '' : 'motion-safe:active:scale-[0.96]'
  return `cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-musgo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 ${motion} ${shape}`
})

const combinedClasses = computed<string>(() => [
  baseClasses.value,
  variantClasses.value,
  sizeClasses.value,
].join(' '))

const safeRel = computed<string | undefined>(() => {
  if (props.target === '_blank' && !props.rel) {
    return 'noopener noreferrer'
  }
  return props.rel
})
</script>

<template>
  <a
    v-if="isLink"
    :href="props.disabled ? undefined : props.href"
    :target="props.target"
    :rel="safeRel"
    :aria-label="props.ariaLabel"
    :aria-disabled="props.disabled ? 'true' : undefined"
    :class="combinedClasses"
    v-bind="attrs"
  >
    <slot />
  </a>
  <button
    v-else
    :type="props.type"
    :disabled="props.disabled"
    :aria-label="props.ariaLabel"
    :class="combinedClasses"
    v-bind="attrs"
  >
    <slot />
  </button>
</template>
