<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'

interface RotatingFlowerProps {
  size?: number | string
  variant?: 1 | 2 | 3 | 4
  animationDelay?: number
}

const props = withDefaults(defineProps<RotatingFlowerProps>(), {
  size: 100,
  variant: 1,
  animationDelay: 0,
})

const sizeValue = computed<string>(() =>
  typeof props.size === 'number' ? `${props.size}px` : props.size,
)

interface ColorSet {
  petal: string
  petalAlt: string
  center: string
  centerAlt: string
}

const colors: Record<1 | 2 | 3 | 4, ColorSet> = {
  1: { petal: '#d9a8a8', petalAlt: '#e8c9c9', center: '#f5c542', centerAlt: '#f5a542' },
  2: { petal: '#f5e8e8', petalAlt: '#e8ede9', center: '#f5c542', centerAlt: '#f5a542' },
  3: { petal: '#a8c3aa', petalAlt: '#c9d9cc', center: '#f5c542', centerAlt: '#e8941a' },
  4: { petal: '#b87070', petalAlt: '#d9a8a8', center: '#f5c542', centerAlt: '#f5a542' },
}

const colorSet = computed<ColorSet>(() => colors[props.variant])

const rootStyle = computed<CSSProperties>(() => ({
  width: sizeValue.value,
  height: sizeValue.value,
  animationDelay: `${props.animationDelay}ms`,
}))

const bloomStyle: CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100%',
  animation: 'flowerSpin 20s linear infinite',
}

const petalStyle = (index: number): CSSProperties & Record<string, string> => ({
  '--petal-angle': `${index * 36}deg`,
  background: index % 2 === 0 ? colorSet.value.petal : colorSet.value.petalAlt,
  boxShadow:
    index === 10 ? '0 1px 3px rgb(0 0 0 / 0.08)' : '0 2px 6px rgb(0 0 0 / 0.12)',
})

const centerStyle = computed<CSSProperties>(() => ({
  position: 'absolute',
  inset: 0,
  margin: 'auto',
  width: '30%',
  height: '30%',
  borderRadius: '50%',
  background: colorSet.value.center,
  boxShadow: '0 2px 8px rgb(0 0 0 / 0.18)',
}))

const centerInnerStyle = computed<CSSProperties>(() => ({
  position: 'absolute',
  inset: 0,
  margin: 'auto',
  width: '62%',
  height: '62%',
  borderRadius: '50%',
  background: colorSet.value.centerAlt,
  boxShadow: '0 1px 4px rgb(0 0 0 / 0.12)',
}))
</script>

<template>
  <div
    class="animate-flower-in pointer-events-none"
    :style="rootStyle"
    aria-hidden="true"
  >
    <div :style="bloomStyle">
      <span
        v-for="index in 10"
        :key="index"
        class="rotating-flower__petal"
        :style="petalStyle(index)"
      />

      <span :style="centerStyle">
        <span :style="centerInnerStyle" />
      </span>
    </div>
  </div>
</template>

<style scoped>
.rotating-flower__petal {
  position: absolute;
  top: 40%;
  left: 50%;
  width: 20%;
  height: 41.667%;
  border-radius: 45%;
  transform-origin: 51% 125%;
  transform: translate(-50%, -100%) rotate(var(--petal-angle));
}
</style>
