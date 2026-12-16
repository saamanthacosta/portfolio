import { onMounted, onUnmounted, type Ref } from 'vue'
import { createTimeline, onScroll, stagger, type ScrollObserver, type Timeline } from 'animejs'

/** Hooks rendered by `TimelineItem.vue`. */
const LINE_SELECTOR = '[data-timeline-line]'
const DOT_SELECTOR = '[data-timeline-dot]'
const CARD_SELECTOR = '[data-timeline-card]'

/** Timeline timings in milliseconds; scroll progress maps to the total. */
const LINE_DURATION = 200
const LINE_STAGGER = 50
const DOT_DURATION = 150
const DOT_STAGGER = 50
const CARD_DURATION = 300
const CARD_STAGGER = 200
const DOTS_START = 100
const CARDS_START = 200
const CARD_OFFSET = 16

/**
 * Scroll-driven reveal for the journey timeline.
 *
 * Connectors draw top-to-bottom, dots pop in and cards fade up, all scrubbed
 * by the list's travel through the viewport. Reduced-motion users keep the
 * static markup: no timeline is created and no inline styles are written.
 */
export function useTimelineScrollAnimation(list: Ref<HTMLElement | null>) {
  let timeline: Timeline | null = null
  let observer: ScrollObserver | null = null

  const revert = (): void => {
    if (timeline) {
      timeline.revert()
      timeline = null
    }

    if (observer) {
      observer.revert()
      observer = null
    }
  }

  onMounted(() => {
    const element = list.value
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lines = Array.from(element.querySelectorAll<HTMLElement>(LINE_SELECTOR))
    const dots = Array.from(element.querySelectorAll<HTMLElement>(DOT_SELECTOR))
    const cards = Array.from(element.querySelectorAll<HTMLElement>(CARD_SELECTOR))
    if (lines.length === 0) return
    if (dots.length === 0) return
    if (cards.length === 0) return

    // Thresholds are `<container> <target>`: progress 0 when the list top
    // reaches the viewport bottom, 1 when the list bottom reaches it.
    observer = onScroll({
      target: element,
      sync: true,
      enter: 'end start',
      leave: 'end end',
    })

    timeline = createTimeline({
      autoplay: observer,
      defaults: { ease: 'outCubic' },
    })
      .add(lines, { scaleY: [0, 1], duration: LINE_DURATION }, stagger(LINE_STAGGER))
      .add(
        dots,
        { scale: [0, 1], opacity: [0, 1], duration: DOT_DURATION },
        stagger(DOT_STAGGER, { start: DOTS_START }),
      )
      .add(
        cards,
        { opacity: [0, 1], translateY: [CARD_OFFSET, 0], duration: CARD_DURATION },
        stagger(CARD_STAGGER, { start: CARDS_START }),
      )

    // Run every tween once so elements that start later in the timeline get
    // their hidden state, then park the timeline at its start until scrolling.
    timeline.seek(timeline.duration)
    timeline.seek(0)
  })

  onUnmounted(revert)
}
