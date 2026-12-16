<script lang="ts">
export interface CarouselSlide {
  id: string
}
</script>

<script setup lang="ts" generic="T extends CarouselSlide">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from '../../i18n'
import BaseButton from './BaseButton.vue'
import BaseIcon from './BaseIcon.vue'

defineOptions({ inheritAttrs: false })

interface BaseCarouselProps {
  items: T[]
  label: string
  testId?: string
  autoplay?: boolean
  interval?: number
}

const props = withDefaults(defineProps<BaseCarouselProps>(), {
  testId: undefined,
  autoplay: true,
  interval: 5000,
})

const { t } = useI18n()

const activeIndex = ref(0)
const isPaused = ref(false)
const isHovered = ref(false)
const isFocused = ref(false)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const showControls = computed<boolean>(() => props.items.length > 1)
const showAutoplay = computed<boolean>(
  () => props.autoplay && props.items.length > 1 && !reducedMotion,
)
const shouldAutoplay = computed<boolean>(
  () => showAutoplay.value && !isPaused.value && !isHovered.value && !isFocused.value,
)

let timer: ReturnType<typeof setInterval> | undefined

const stopAutoplay = (): void => {
  if (timer !== undefined) {
    clearInterval(timer)
    timer = undefined
  }
}

const next = (): void => {
  if (props.items.length === 0) return
  activeIndex.value = (activeIndex.value + 1) % props.items.length
}

const prev = (): void => {
  if (props.items.length === 0) return
  activeIndex.value = (activeIndex.value - 1 + props.items.length) % props.items.length
}

const goTo = (index: number): void => {
  activeIndex.value = index
}

const toggleAutoplay = (): void => {
  isPaused.value = !isPaused.value
}

watch(
  shouldAutoplay,
  (enabled) => {
    stopAutoplay()
    if (enabled) {
      timer = setInterval(next, props.interval)
    }
  },
  { immediate: true },
)

watch(
  () => props.items.length,
  (length) => {
    if (activeIndex.value >= length) {
      activeIndex.value = 0
    }
  },
)

onUnmounted(stopAutoplay)

let touchStartX: number | null = null
let touchStartY = 0

const onTouchStart = (event: TouchEvent): void => {
  const touch = event.touches[0]!
  touchStartX = touch.clientX
  touchStartY = touch.clientY
}

const onTouchEnd = (event: TouchEvent): void => {
  if (touchStartX === null) return
  const touch = event.changedTouches[0]!
  const dx = touch.clientX - touchStartX
  const dy = touch.clientY - touchStartY
  touchStartX = null
  if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) {
      next()
    } else {
      prev()
    }
  }
}
</script>

<template>
  <div
    v-bind="$attrs"
    role="region"
    aria-roledescription="carousel"
    :aria-label="label"
    :data-testid="testId ? `${testId}-carousel` : undefined"
    @keydown.left.prevent="prev"
    @keydown.right.prevent="next"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @focusin="isFocused = true"
    @focusout="isFocused = false"
  >
    <div
      class="overflow-hidden touch-pan-y"
      @touchstart="onTouchStart"
      @touchend="onTouchEnd"
    >
      <div
        class="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
        :style="{ transform: `translateX(-${activeIndex * 100}%)` }"
      >
        <div
          v-for="(item, index) in items"
          :key="item.id"
          class="w-full shrink-0"
          role="group"
          aria-roledescription="slide"
          :aria-label="t('accessibility.carouselSlide', { current: index + 1, total: items.length })"
          :data-testid="testId ? `${testId}-carousel-slide-${item.id}` : undefined"
          :inert="index !== activeIndex || undefined"
        >
          <slot :item="item" :index="index" />
        </div>
      </div>
    </div>

    <div v-if="showControls" class="mt-4 flex flex-wrap items-center justify-center gap-2">
      <BaseButton
        variant="icon"
        :aria-label="t('accessibility.carouselPrevious')"
        :data-testid="testId ? `${testId}-carousel-prev` : undefined"
        @click="prev"
      >
        <BaseIcon decorative>
          <path d="M15 18l-6-6 6-6" />
        </BaseIcon>
      </BaseButton>

      <div class="flex items-center">
        <button
          v-for="(item, index) in items"
          :key="item.id"
          type="button"
          class="inline-flex h-11 w-11 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-musgo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
          :aria-label="t('accessibility.carouselGoToSlide', { index: index + 1 })"
          :aria-current="index === activeIndex ? 'true' : undefined"
          :data-testid="testId ? `${testId}-carousel-dot-${item.id}` : undefined"
          @click="goTo(index)"
        >
          <span
            class="block h-2.5 w-2.5 rounded-full transition-colors duration-200"
            :class="index === activeIndex ? 'bg-musgo-600 dark:bg-musgo-400' : 'bg-zinc-400 dark:bg-zinc-500'"
          />
        </button>
      </div>

      <BaseButton
        variant="icon"
        :aria-label="t('accessibility.carouselNext')"
        :data-testid="testId ? `${testId}-carousel-next` : undefined"
        @click="next"
      >
        <BaseIcon decorative>
          <path d="M9 18l6-6-6-6" />
        </BaseIcon>
      </BaseButton>

      <BaseButton
        v-if="showAutoplay"
        variant="icon"
        :aria-label="isPaused ? t('accessibility.carouselPlay') : t('accessibility.carouselPause')"
        :data-testid="testId ? `${testId}-carousel-autoplay` : undefined"
        @click="toggleAutoplay"
      >
        <BaseIcon decorative>
          <path :d="isPaused ? 'M6 4l14 8-14 8z' : 'M10 4H6v16h4zM18 4h-4v16h4z'" />
        </BaseIcon>
      </BaseButton>
    </div>
  </div>
</template>
