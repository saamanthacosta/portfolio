<script setup lang="ts">
import { computed } from 'vue'

type IconBoxSize = 'sm' | 'md' | 'lg'
type IconBoxIconSize = 'sm' | 'md' | 'lg'

interface BaseIconBoxProps {
  size?: IconBoxSize
}

const props = withDefaults(defineProps<BaseIconBoxProps>(), {
  size: 'md',
})

const sizeClasses = computed<string>(() => {
  switch (props.size) {
    case 'sm':
      return 'w-9 h-9 rounded-lg'
    case 'lg':
      return 'w-12 h-12 rounded-xl'
    case 'md':
    default:
      return 'w-10 h-10 rounded-lg'
  }
})

const iconSize = computed<IconBoxIconSize>(() => props.size)
</script>

<template>
  <span
    class="flex items-center justify-center flex-shrink-0 bg-musgo-100 dark:bg-musgo-900 text-musgo-600 dark:text-musgo-300"
    :class="sizeClasses"
  >
    <slot :icon-size="iconSize" />
  </span>
</template>
