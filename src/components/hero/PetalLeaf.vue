<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'

interface PetalLeafProps {
  size?: number | string
  variant?: 1 | 2 | 3 | 4 | 5
  animationDelay?: number
  rotation?: number
}

const props = withDefaults(defineProps<PetalLeafProps>(), {
  size: 80,
  variant: 1,
  animationDelay: 0,
  rotation: 0,
})

const sizeValue = computed<string>(() =>
  typeof props.size === 'number' ? `${props.size}px` : props.size,
)

interface ColorSet {
  fill: string
  stroke: string
}

const colors: Record<1 | 2 | 3 | 4 | 5, ColorSet> = {
  1: { fill: '#a8c3aa', stroke: '#7da682' },
  2: { fill: '#7da682', stroke: '#5a8a5f' },
  3: { fill: '#c9d9cc', stroke: '#a8c3aa' },
  4: { fill: '#5a8a5f', stroke: '#4a7250' },
  5: { fill: '#6b9a6f', stroke: '#5a8a5f' },
}

const colorSet = computed<ColorSet>(() => colors[props.variant])

const animationStyle = computed<CSSProperties>(() => ({
  animationDelay: `${props.animationDelay}ms`,
}))

const rotationTransform = computed<string>(() => `rotate(${props.rotation} 50 50)`)

interface Petal {
  x: number
  y: number
  rotation: number
}

/**
 * Geometry mirrors the CodePen reference (fbrusch, "CSS leaves"): five
 * 72x72 petals fanned around a cluster, then a curved stem and two branches.
 * Coordinates are in the reference's own pixel space and the whole group is
 * scaled into the 0 0 100 100 viewBox below.
 */
const petals: Petal[] = [
  { x: 64, y: 36, rotation: -45 },
  { x: 36, y: 66, rotation: -80 },
  { x: 92, y: 66, rotation: -10 },
  { x: 31, y: 106, rotation: -102 },
  { x: 97, y: 106, rotation: 12 },
]

const petalTransform = (petal: Petal): string =>
  `translate(${petal.x} ${petal.y}) rotate(${petal.rotation}) translate(-36 -36)`

// Asymmetric petal: one sharp tip (top right) and three rounded corners,
// matching the reference's `border-radius: 80% 0 55% 50% / 55% 0 80% 50%`.
const petalPath =
  'M0 37.71A54.86 37.71 0 0 1 54.86 0L72 0L72 17.14A37.71 54.86 0 0 1 34.29 72A34.29 34.29 0 0 1 0 37.71Z'

// Crescent stem: outer and inner arcs meeting at a tapered tip.
const stemPath = 'M58 42A9 60 0 0 1 58 162A3 57 0 0 0 58 48Z'
</script>

<template>
  <svg
    :width="sizeValue"
    :height="sizeValue"
    viewBox="0 0 100 100"
    aria-hidden="true"
    focusable="false"
    class="pointer-events-none"
  >
    <g :transform="rotationTransform">
      <g class="animate-petal-in" :style="animationStyle">
        <g transform="translate(15.25 10.09) scale(0.5427)">
          <path
            v-for="(petal, index) in petals"
            :key="index"
            :d="petalPath"
            :fill="colorSet.fill"
            :transform="petalTransform(petal)"
          />

          <path :d="stemPath" :fill="colorSet.stroke" />

          <path
            d="M24 97Q44 107 64 97"
            fill="none"
            :stroke="colorSet.stroke"
            stroke-width="3"
            stroke-linecap="round"
            transform="rotate(15 44 97)"
          />
          <path
            d="M59 67Q81.5 77 104 67"
            fill="none"
            :stroke="colorSet.stroke"
            stroke-width="3"
            stroke-linecap="round"
            transform="rotate(-30 81.5 67)"
          />
        </g>
      </g>
    </g>
  </svg>
</template>
