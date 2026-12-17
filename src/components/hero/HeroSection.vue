<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from '../../i18n'
import { useTypewriter } from '../../composables/useTypewriter'
import { yearsOfExperience } from '../../utils/experience'
import BaseButton from '../ui/BaseButton.vue'
import BaseIcon from '../ui/BaseIcon.vue'
import BaseTypography from '../ui/BaseTypography.vue'
import PetalLeaf from './PetalLeaf.vue'
import RotatingFlower from './RotatingFlower.vue'

interface FlowerPosition {
  variant: 1 | 2 | 3 | 4
  size: number
  top?: string
  left?: string
  right?: string
  bottom?: string
  delay: number
}

interface LeafPosition {
  variant: 1 | 2 | 3 | 4 | 5
  size: number
  top?: string
  left?: string
  right?: string
  bottom?: string
  delay: number
  rotation?: number
}

const { t } = useI18n()
const isMobile = ref(false)
const isTablet = ref(false)

onMounted(() => {
  const checkSize = () => {
    isMobile.value = window.innerWidth < 768
    isTablet.value = window.innerWidth >= 768 && window.innerWidth < 1024
  }
  checkSize()
  window.addEventListener('resize', checkSize)
})

const flowers = computed<FlowerPosition[]>(() => {
  if (isMobile.value) {
    return [
      { variant: 1, size: 80, bottom: '8%', left: '2%', delay: 200 },
      { variant: 2, size: 60, top: '90px', right: '4%', delay: 400 },
    ]
  }
  if (isTablet.value) {
    return [
      { variant: 1, size: 90, top: '90px', left: '2%', delay: 200 },
      { variant: 2, size: 70, top: '90px', right: '4%', delay: 400 },
      { variant: 3, size: 80, bottom: '8%', left: '3%', delay: 300 },
      { variant: 4, size: 75, bottom: '10%', right: '5%', delay: 500 },
    ]
  }
  return [
    { variant: 1, size: 90, top: '90px', left: '2%', delay: 200 },
    { variant: 2, size: 70, top: '90px', right: '4%', delay: 400 },
    { variant: 3, size: 80, bottom: '8%', left: '3%', delay: 300 },
    { variant: 4, size: 75, bottom: '10%', right: '5%', delay: 500 },
  ]
})

const leaves = computed<LeafPosition[]>(() => {
  if (isMobile.value) {
    return [
      { variant: 1, size: 56, top: '80px', left: '6%', delay: 200, rotation: -16 },
      { variant: 2, size: 56, bottom: '4%', right: '6%', delay: 350, rotation: 22 },
    ]
  }
  if (isTablet.value) {
    return [
      { variant: 1, size: 60, top: '88px', left: '26%', delay: 200, rotation: -14 },
      { variant: 2, size: 56, top: '88px', right: '24%', delay: 350, rotation: 18 },
      { variant: 3, size: 52, top: '42%', left: '0.5%', delay: 400, rotation: -8 },
      { variant: 4, size: 52, top: '44%', right: '0.5%', delay: 250, rotation: 12 },
    ]
  }
  return [
    { variant: 1, size: 64, top: '96px', left: '30%', delay: 200, rotation: -16 },
    { variant: 2, size: 58, top: '96px', right: '28%', delay: 350, rotation: 20 },
    { variant: 3, size: 52, top: '44%', left: '0.5%', delay: 400, rotation: -10 },
    { variant: 4, size: 56, top: '46%', right: '0.5%', delay: 250, rotation: 12 },
    { variant: 5, size: 64, bottom: '4%', left: '28%', delay: 300, rotation: 28 },
    { variant: 1, size: 60, bottom: '4%', right: '30%', delay: 450, rotation: -22 },
  ]
})

const getPosition = (config: FlowerPosition | LeafPosition): Record<string, string> => {
  const pos: Record<string, string> = {}
  if (config.top) pos.top = config.top
  if (config.bottom) pos.bottom = config.bottom
  if (config.left) pos.left = config.left
  if (config.right) pos.right = config.right
  return pos
}

const years = computed(() => yearsOfExperience())

const introSegments = computed<{ text: string; highlight: boolean; line: 1 | 2 }[]>(() => [
  { text: t('hero.intro.prefix'), highlight: false, line: 1 },
  { text: t('hero.intro.role'), highlight: true, line: 1 },
  { text: t('hero.intro.middle', { years: years.value }), highlight: false, line: 1 },
  { text: t('hero.intro.impact'), highlight: true, line: 2 },
  { text: t('hero.intro.suffix'), highlight: false, line: 2 },
])

const introText = computed(() => introSegments.value.map((segment) => segment.text).join(''))
const introReserve = computed(() =>
  [1, 2]
    .map((line) =>
      introSegments.value
        .filter((segment) => segment.line === line)
        .map((segment) => segment.text)
        .join(''),
    )
    .join('\n'),
)
const locationText = computed(() => t('hero.location'))
const typedText = computed(() => introText.value + locationText.value)
const { visibleLength } = useTypewriter(typedText, {
  pauseAt: () => introText.value.length,
  pauseDuration: 300,
})
const isIntroComplete = computed(() => visibleLength.value >= introText.value.length)

const displayedLocation = computed(() => {
  const start = introText.value.length
  const visible = Math.min(
    Math.max(visibleLength.value - start, 0),
    locationText.value.length,
  )
  return locationText.value.slice(0, visible)
})

const displayedSegments = computed(() => {
  let offset = 0
  return introSegments.value.map((segment) => {
    const start = offset
    offset += segment.text.length
    const visible = Math.min(Math.max(visibleLength.value - start, 0), segment.text.length)
    return {
      text: segment.text.slice(0, visible),
      isHighlight: segment.highlight,
      active: segment.highlight && isIntroComplete.value,
      line: segment.line,
    }
  })
})

const displayedLines = computed(() =>
  [1, 2].map((line) => displayedSegments.value.filter((segment) => segment.line === line)),
)
</script>

<template>
  <section id="hero" data-testid="hero-section" class="min-h-dvh flex items-center justify-center relative overflow-hidden bg-section-green">
    <div
      v-for="(flower, index) in flowers"
      :key="`flower-${index}`"
      class="absolute pointer-events-none opacity-85 dark:opacity-75"
      :style="getPosition(flower)"
    >
      <RotatingFlower
        :variant="flower.variant"
        :size="flower.size"
        :animation-delay="flower.delay"
      />
    </div>

    <div
      v-for="(leaf, index) in leaves"
      :key="`leaf-${index}`"
      class="absolute pointer-events-none opacity-70 dark:opacity-60"
      :style="getPosition(leaf)"
    >
      <PetalLeaf
        :variant="leaf.variant"
        :size="leaf.size"
        :animation-delay="leaf.delay"
        :rotation="leaf.rotation"
      />
    </div>
    <div class="relative text-center z-10 w-full max-w-3xl px-6 py-28 md:py-40">
      <span data-testid="hero-badge" class="inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-musgo-200 bg-musgo-50/80 px-4 py-1.5 mb-4 md:mb-5 text-xs sm:text-sm font-medium text-musgo-800 dark:border-musgo-700 dark:bg-musgo-900/40 dark:text-musgo-200 text-center">
        <span aria-hidden="true" class="h-2 w-2 shrink-0 rounded-full bg-musgo-500 dark:bg-musgo-400 motion-safe:animate-pulse" />
        {{ t('hero.availability') }}
      </span>
      <BaseTypography as="h1" align="center" data-testid="hero-title" class="flex flex-col md:flex-row justify-center items-center gap-2">
        <span class="block">{{ t('hero.name') }}</span>
        <span class="block text-pink-600 dark:text-pink-400">{{ t('hero.lastName') }}</span>
      </BaseTypography>

      <BaseTypography as="large-body" align="center" variant="muted" data-testid="hero-intro" aria-hidden="true" :data-reserve="introReserve" class="hero-intro relative mt-4 md:mt-2 font-medium text-center">
        <span class="absolute inset-0 block">
          <span
            v-for="(line, lineIndex) in displayedLines"
            :key="lineIndex"
            :data-line="lineIndex + 1"
            class="block"
          >
            <span
              v-for="(segment, index) in line"
              :key="index"
              :class="{ 'hero-highlight italic': segment.isHighlight, 'hero-highlight-visible': segment.active }"
            >{{ segment.text }}</span>
          </span>
        </span>
      </BaseTypography>
      <span class="sr-only" data-testid="hero-intro-full">{{ introText }}</span>

      <div class="mt-3 md:mt-4 flex min-h-5 items-center justify-center gap-1.5 sm:gap-2">
        <BaseIcon
          name="mapPin"
          size="sm"
          class="shrink-0 text-muted transition-[opacity,transform,visibility] duration-300 ease-out"
          :class="isIntroComplete ? 'visible opacity-100 scale-100' : 'invisible opacity-0 scale-75'"
          decorative
        />
        <BaseTypography as="small-body" align="center" variant="muted" data-testid="hero-location" aria-hidden="true">
          {{ displayedLocation }}
        </BaseTypography>
      </div>
      <span class="sr-only">{{ locationText }}</span>

      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <BaseButton
          element="a"
          href="#projects"
          data-testid="hero-cta"
          variant="primary"
          size="lg"
        >
          {{ t('hero.cta') }}
          <BaseIcon name="arrowRight" size="md" decorative />
        </BaseButton>
        <BaseButton
          element="a"
          href="#contact"
          data-testid="hero-contact-cta"
          variant="outline"
          size="lg"
        >
          {{ t('hero.contactCta') }}
        </BaseButton>
      </div>
    </div>

    <a
      href="#projects"
      data-testid="hero-scroll-cue"
      class="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 rounded-full p-2 text-muted transition-colors hover:text-musgo-600 dark:hover:text-musgo-300"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="w-6 h-6"
        aria-hidden="true"
      >
        <rect x="7" y="2" width="10" height="18" rx="5" />
        <path d="M12 6v2" class="animate-scroll-wheel" />
      </svg>
      <span class="text-xs font-medium">{{ t('hero.scrollCue') }}</span>
    </a>
  </section>
</template>

<style scoped>
.hero-intro::before {
  content: attr(data-reserve);
  display: block;
  white-space: pre-line;
  visibility: hidden;
}
</style>
