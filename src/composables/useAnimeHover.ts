import { onMounted, onUnmounted, type Ref } from 'vue'
import { animate, type JSAnimation } from 'animejs'

const LIFT = -4
const HOVER_SHADOW = '0 16px 32px -16px rgba(0, 0, 0, 0.3)'
const REST_SHADOW = '0 0px 0px 0px rgba(0, 0, 0, 0)'
const DURATION = 300
const EASE = 'outCubic'

/**
 * anime.js hover lift for a single card.
 *
 * Writes inline `transform` and `box-shadow` only, so the surrounding layout
 * never shifts. Hover and reduced-motion capabilities are checked per pointer
 * event, so a change in either preference is picked up without re-mounting.
 */
export function useAnimeHover(target: Ref<HTMLElement | null>) {
  let animation: JSAnimation | null = null
  // Vue resets template refs before `onUnmounted` runs, so keep the mounted
  // element to clear its inline shadow on teardown.
  let mountedElement: HTMLElement | null = null

  const play = (translateY: number, boxShadow: string): void => {
    const el = target.value
    if (
      !el ||
      !window.matchMedia('(hover: hover)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    if (animation) {
      animation.cancel()
    }

    animation = animate(el, { translateY, boxShadow, duration: DURATION, ease: EASE })
  }

  const onMouseEnter = (): void => {
    play(LIFT, HOVER_SHADOW)
  }

  const onMouseLeave = (): void => {
    play(0, REST_SHADOW)
  }

  onMounted(() => {
    mountedElement = target.value
    // anime.js cannot interpolate from the computed `box-shadow: none`, so the
    // rest shadow has to exist before the first animation starts.
    if (mountedElement) {
      mountedElement.style.boxShadow = REST_SHADOW
    }
  })

  onUnmounted(() => {
    if (animation) {
      animation.cancel()
      animation.revert()
      animation = null
    }

    if (mountedElement) {
      mountedElement.style.boxShadow = ''
    }
    mountedElement = null
  })

  return {
    onMouseEnter,
    onMouseLeave,
  }
}
