/**
 * Shared scroll-reveal helpers.
 *
 * Tailwind utilities stay literal in the templates so the compiler can scan
 * them; this module owns only the duplicated pieces: the hidden/visible class
 * pairs and the staggered `transition-delay` strings.
 */

/** Vertical travel of a fade-up reveal while hidden (`8` → `translate-y-8`). */
export type RevealDistance = 8 | 5 | 4

const HIDDEN_TRANSLATE: Record<RevealDistance, string> = {
  8: 'translate-y-8',
  5: 'translate-y-5',
  4: 'translate-y-4',
}

/** Hidden/visible classes for a fade-up reveal. */
export function revealClasses(isVisible: boolean, distance: RevealDistance = 8): string {
  return isVisible ? 'opacity-100 translate-y-0' : `opacity-0 ${HIDDEN_TRANSLATE[distance]}`
}

/** Hidden/visible classes for a fade-and-scale reveal (Projects empty state). */
export function revealScaleClasses(isVisible: boolean): string {
  return isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
}

/**
 * Transition property orders of the animated base components. They must stay in
 * sync with the `transition-[...]` utilities on `BaseCard` (calm) and
 * `BaseButton` (primary calm).
 */
export const CARD_REVEAL_PROPERTIES = [
  'opacity',
  'translate',
  'background-color',
  'border-color',
] as const

export const BUTTON_REVEAL_PROPERTIES = ['background-color', 'opacity', 'translate'] as const

const REVEAL_PROPERTIES = new Set(['opacity', 'transform', 'translate'])

/** A single `transition-delay` value in seconds. */
export function revealDelay(offset: number): string {
  return `${offset}s`
}

/**
 * Staggered `transition-delay` list following the element's transition property
 * order: reveal properties get the offset, the rest stay at `0s` so hover
 * feedback starts immediately.
 */
export function staggeredRevealDelay(offset: number, properties: readonly string[]): string {
  const delay = revealDelay(offset)
  return properties.map((property) => (REVEAL_PROPERTIES.has(property) ? delay : '0s')).join(', ')
}
