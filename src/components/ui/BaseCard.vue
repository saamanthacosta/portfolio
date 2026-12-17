<script setup lang="ts">
import { computed, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

type CardVariant = 'default' | 'muted' | 'dashed' | 'solid'
type CardPadding = 'none' | 'sm' | 'md' | 'lg'
type CardRadius = 'none' | 'sm' | 'md' | 'lg' | 'full'
type CardElement = 'div' | 'section' | 'article' | 'aside'
type CardHoverEffect = 'lift' | 'calm'

interface BaseCardProps {
  variant?: CardVariant
  padding?: CardPadding
  radius?: CardRadius
  element?: CardElement
  hoverable?: boolean
  hoverEffect?: CardHoverEffect
  hoverTint?: string
  bordered?: boolean
}

const props = withDefaults(defineProps<BaseCardProps>(), {
  variant: 'default',
  padding: 'md',
  radius: 'md',
  element: 'div',
  hoverable: false,
  hoverEffect: 'lift',
  hoverTint: undefined,
  bordered: true,
})

const attrs = useAttrs()

const variantClasses = computed<string>(() => {
  switch (props.variant) {
    case 'default':
      return 'bg-surface-raised'
    case 'muted':
      return 'bg-surface-muted'
    case 'dashed':
      return 'bg-surface-muted'
    case 'solid':
      return 'bg-surface-raised'
  }
})

const paddingClasses = computed<string>(() => {
  switch (props.padding) {
    case 'none':
      return ''
    case 'sm':
      return 'p-4'
    case 'lg':
      return 'p-8'
    case 'md':
    default:
      return 'p-6'
  }
})

const radiusClasses = computed<string>(() => {
  switch (props.radius) {
    case 'none':
      return 'rounded-none'
    case 'sm':
      return 'rounded-xl'
    case 'md':
      return 'rounded-2xl'
    case 'lg':
      return 'rounded-3xl'
    case 'full':
      return 'rounded-full'
  }
})

const borderClasses = computed<string>(() => {
  if (!props.bordered) return ''
  if (props.variant === 'dashed') {
    return 'border-2 border-dashed border-border'
  }
  return 'border border-border'
})

const hoverClasses = computed<string>(() => {
  if (!props.hoverable) return ''
  if (props.hoverEffect === 'calm') {
    const tint =
      props.hoverTint ??
      'motion-safe:hover:border-musgo-300 motion-safe:hover:bg-musgo-50 dark:motion-safe:hover:border-musgo-400 dark:motion-safe:hover:bg-musgo-800/40'
    return `transition-[opacity,translate,background-color,border-color] ease-out ${tint}`
  }
  return 'transition-[opacity,transform,box-shadow] duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lg'
})

const combinedClasses = computed<string>(() =>
  [
    variantClasses.value,
    paddingClasses.value,
    radiusClasses.value,
    borderClasses.value,
    hoverClasses.value,
  ]
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <component :is="props.element" :class="combinedClasses" v-bind="attrs">
    <slot />
  </component>
</template>
