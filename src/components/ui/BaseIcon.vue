<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue'
import { icons, type IconName } from './icons'

defineOptions({ inheritAttrs: false })

type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

interface BaseIconProps {
  name: IconName
  size?: IconSize | number
  decorative?: boolean
  label?: string
  title?: string
  strokeWidth?: number
}

const props = withDefaults(defineProps<BaseIconProps>(), {
  size: 'md',
  decorative: true,
  label: undefined,
  title: undefined,
  strokeWidth: 2,
})

const attrs = useAttrs()

const iconComponent = computed(() => icons[props.name])

const sizeClass = computed<string>(() => {
  if (typeof props.size === 'number') {
    return ''
  }
  switch (props.size) {
    case 'xs':
      return 'w-3 h-3'
    case 'sm':
      return 'w-4 h-4'
    case 'lg':
      return 'w-6 h-6'
    case 'xl':
      return 'w-8 h-8'
    case 'md':
    default:
      return 'w-5 h-5'
  }
})

const inlineStyle = computed<string>(() => {
  if (typeof props.size !== 'number') return ''
  return `width: ${props.size}px; height: ${props.size}px;`
})

const isDecorative = computed<boolean>(() => {
  return Boolean(props.decorative && !props.label && !props.title)
})

const ariaHidden = computed(() => (isDecorative.value ? 'true' : undefined))
const ariaRole = computed(() => (!isDecorative.value ? 'img' : undefined))
const ariaLabel = computed(() => (props.label ? props.label : undefined))
const titleId = `base-icon-${useId()}`
const titleVisible = computed<boolean>(() => Boolean(!isDecorative.value && props.title))
const ariaLabelledby = computed(() =>
  titleVisible.value && !props.label ? titleId : undefined,
)
</script>

<template>
  <component
    :is="iconComponent"
    :class="sizeClass"
    :style="inlineStyle"
    :stroke-width="props.strokeWidth"
    :aria-hidden="ariaHidden"
    :role="ariaRole"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="attrs"
  >
    <title v-if="titleVisible" :id="titleId">{{ props.title }}</title>
  </component>
</template>
