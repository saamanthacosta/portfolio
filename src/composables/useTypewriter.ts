import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

interface TypewriterOptions {
  speed?: number
  pauseAt?: MaybeRefOrGetter<number>
  pauseDuration?: number
}

/**
 * Types `text` one character at a time.
 *
 * Exposes the number of visible characters so callers can slice their own
 * segments, and completes immediately for empty text or reduced motion.
 * Optionally pauses for `pauseDuration` ms once `pauseAt` characters are shown.
 */
export function useTypewriter(
  text: Ref<string>,
  options: TypewriterOptions = {},
): { visibleLength: Ref<number>; isComplete: ComputedRef<boolean> } {
  const speed = options.speed ?? 30
  const pauseDuration = options.pauseDuration ?? 0
  const visibleLength = ref(0)
  let interval: ReturnType<typeof setInterval> | null = null
  let timeout: ReturnType<typeof setTimeout> | null = null

  const stop = (): void => {
    if (interval !== null) {
      clearInterval(interval)
      interval = null
    }
    if (timeout !== null) {
      clearTimeout(timeout)
      timeout = null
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

    const tick = (): void => {
      visibleLength.value += 1
      if (visibleLength.value >= text.value.length) {
        stop()
        return
      }
      if (
        options.pauseAt !== undefined &&
        visibleLength.value === toValue(options.pauseAt)
      ) {
        clearInterval(interval!)
        interval = null
        timeout = setTimeout(() => {
          timeout = null
          interval = setInterval(tick, speed)
        }, pauseDuration)
      }
    }

    interval = setInterval(tick, speed)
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
