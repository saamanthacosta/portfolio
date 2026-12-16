import { computed, onMounted, onUnmounted, ref, watch, type ComputedRef, type Ref } from 'vue'

/**
 * Types `text` one character at a time.
 *
 * Exposes the number of visible characters so callers can slice their own
 * segments, and completes immediately for empty text or reduced motion.
 */
export function useTypewriter(
  text: Ref<string>,
  options: { speed?: number } = {},
): { visibleLength: Ref<number>; isComplete: ComputedRef<boolean> } {
  const speed = options.speed ?? 30
  const visibleLength = ref(0)
  let interval: ReturnType<typeof setInterval> | null = null

  const stop = (): void => {
    if (interval !== null) {
      clearInterval(interval)
      interval = null
    }
  }

  const start = (): void => {
    stop()
    visibleLength.value = 0
    if (
      text.value.length === 0 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      visibleLength.value = text.value.length
      return
    }

    interval = setInterval(() => {
      visibleLength.value += 1
      if (visibleLength.value >= text.value.length) {
        stop()
      }
    }, speed)
  }

  onMounted(start)
  watch(text, start)
  onUnmounted(stop)

  const isComplete = computed<boolean>(() => visibleLength.value >= text.value.length)

  return {
    visibleLength,
    isComplete,
  }
}
